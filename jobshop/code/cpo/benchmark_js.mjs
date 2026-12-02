import * as fs from "fs"
import * as path from "path"
import { spawn, spawnSync } from "child_process"

const directory = "../../instances/json"
const bks = new Map(JSON.parse(fs.readFileSync("../../solutions/bks.json")).map(r => [r.instance, r]))

const OPLRUN = process.env.OPLRUN_BIN || "oplrun"
const MODEL = path.resolve("./jobshop_benchmark_js.mod")
const TMP = path.resolve("./.opl_tmp")
const RECORDS = path.resolve("./results_CPO_22_2.txt")
const FINAL = path.resolve("./results_CPO_22_2.json")
const PROCESS_TIMEOUT_MS = 3600 * 1000   // safety net only, not reported

let stopping = false
let current = null   // the oplrun child currently running

// Kill a child and its descendants
const kill = child => {
    try {
        if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"])
        else child.kill("SIGKILL")
    } catch {}
}

// Ctrl-C: stop the current run now, write the final json, resume later by rerunning.
// A second Ctrl-C exits immediately.
process.on("SIGINT", () => {
    if (stopping) process.exit(1)
    stopping = true
    console.log("\nCtrl-C received: stopping. The instance in progress will be redone on resume. Press Ctrl-C again to exit immediately.")
    if (current) kill(current)
})

// Records file is one JSON object per line; keep only the lines that are complete, valid JSON
const validLines = () => fs.readFileSync(RECORDS, "utf8")
    .split("\n")
    .map(l => l.trim())
    .filter(l => {
        if (!l) return false
        try { JSON.parse(l); return true } catch { return false }
    })

const recorded = instance => validLines().some(l => JSON.parse(l).instance === instance)

// Convert the instance JSON into a flat .dat file for OPL
const create_dat = async instance => {
    const json = JSON.parse(fs.readFileSync(`${directory}/${instance}.json`, { encoding: "utf-8" }))

    const dur = [], pred = [], machines = new Map(), last = new Map()

    for (const { operation, job, machine, duration } of json.operations) {
        dur[operation] = duration
        pred[operation] = last.has(job) ? last.get(job) : -1

        if (!machines.has(machine)) machines.set(machine, [])
        machines.get(machine).push(operation)

        last.set(job, operation)
    }

    const nMachines = Math.max(...machines.keys()) + 1
    const opsOn = Array.from({ length: nMachines }, (_, m) => machines.get(m) ?? [])

    const dat = path.join(TMP, `${instance}.dat`)
    const ws = fs.createWriteStream(dat)
    ws.write(`N=${dur.length};\nM=${nMachines};\ninstanceName="${instance}";\n`)
    ws.write(`dur=[${dur.join(",")}];\n`)
    ws.write(`pred=[${pred.join(",")}];\n`)
    ws.write(`lastOps={${[...last.values()].join(" ")}};\n`)
    ws.write(`opsOnMachine=[${opsOn.map(a => `{${a.join(" ")}}`).join(",")}];\n`)
    await new Promise(r => ws.end(r))
    return dat
}

// Build the final valid JSON array from the records
const finalize = () => fs.writeFileSync(FINAL, `[${validLines().join(",\n")}\n]\n`)

const run_once = async instance => {
    const dat = await create_dat(instance)
    if (stopping) { fs.rmSync(dat, { force: true }); return }

    const logPath = path.join(TMP, `${instance}.log`)
    const fd = fs.openSync(logPath, "w")
    console.log(`Running ${instance}...`)

    const how = await new Promise(resolve => {
        const child = spawn(OPLRUN, [MODEL, dat], { stdio: ["ignore", fd, fd] })
        current = child
        let reason = null
        let over = false

        const end = why => {
            if (over) return
            over = true
            clearInterval(poll)
            clearTimeout(timer)
            resolve(reason ?? why)
        }

        // The record is written and closed before OPL starts freeing the model,
        // so once it is there, killing oplrun loses nothing and skips the slow teardown
        const poll = setInterval(() => {
            if (!reason && recorded(instance)) { reason = "record written, oplrun stopped"; kill(child) }
        }, 1000)

        const timer = setTimeout(() => {
            if (!reason) { reason = "timeout"; kill(child) }
        }, PROCESS_TIMEOUT_MS)

        child.on("error", e => end(`could not run ${OPLRUN}: ${e.code}`))
        child.on("exit", (code, signal) => end(`exit ${code ?? signal}`))
    })

    fs.closeSync(fd)
    current = null
    fs.rmSync(dat, { force: true })

    if (recorded(instance)) console.log(`${instance}: done (${how})`)
    else console.error(`${instance}: no record written (${how}), see ${logPath}`)
}

const run_benchmark = async () => {
    const instances = fs.readdirSync(directory, { recursive: true })
        .filter(v => v.endsWith("json"))
        .map(v => v.split(".")[0])
        .filter(v => bks.get(v).type != "legacy")
    for (const i of instances) console.log(`"${i}",`)

    for (const instance of instances) {
        if (stopping) break
        if (recorded(instance)) { console.log(`${instance}: already done, skipping`); continue }
        await run_once(instance)
    }
}

fs.mkdirSync(TMP, { recursive: true })

if (process.argv.includes("--fresh") || !fs.existsSync(RECORDS)) fs.writeFileSync(RECORDS, "")
else {
    // Drop a half-written last line left by an interrupted run
    const lines = validLines()
    fs.writeFileSync(RECORDS, lines.length ? lines.join("\n") + "\n" : "")
}

await run_benchmark()
finalize()
console.log(stopping ? "Interrupted. Run again to resume." : "Done.")