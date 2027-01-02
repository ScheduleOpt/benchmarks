import * as fs from "fs"
import * as path from "path"
import { spawn, spawnSync } from "child_process"

const directory = "../../instances/json"
const bks_directory = "../../solutions"

const solver = "CP Optimizer"
const version = "22.2.0"
const date = new Date().toISOString().slice(0, 10)
const hardware = "Intel 11th Gen Core i7-1185G7"
const timeLimit = 600

const OPLRUN = process.env.OPLRUN_BIN || "oplrun"
const MODEL = path.resolve("./rcpsp.mod")
const logs = path.resolve("./opl_log")
// no date in the name, so that an interrupted benchmark can be resumed another day
const result_file = path.resolve(`./results_CPO_${version}.json`)
const PROCESS_TIMEOUT_MS = (timeLimit + 600) * 1000   // safety net only, not reported

let stopping = false
let current = null   // the oplrun child currently running

// Kill a child and its descendants
const kill = child => {
    try {
        if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"])
        else child.kill("SIGKILL")
    } catch {}
}

// Ctrl-C: stop the current run now, resume later by rerunning
process.on("SIGINT", () => {
    if (stopping) process.exit(1)
    stopping = true
    console.log("\nCtrl-C received: stopping. The instance in progress will be redone on resume.")
    if (current) kill(current)
})

const load = file => {
    try {
        return JSON.parse(fs.readFileSync(file, "utf8").trim())
    }
    catch (err) { if (err?.code === "ENOENT") return []; throw err; }
}

// Convert the instance JSON into a flat .dat file for OPL
const create_dat = instance => {
    const { operations, precedences, resources } = JSON.parse(fs.readFileSync(`${directory}/${instance}.json`, "utf8"))
    const dat = path.join(logs, `${instance}.dat`)
    fs.writeFileSync(dat, [
        `N=${operations.length};`,
        `R=${resources.length};`,
        `timeLimit=${timeLimit};`,
        `dur=[${operations.map(o => o.duration).join(",")}];`,
        `demand=[${operations.map(o => `[${o.demands.join(",")}]`).join(",")}];`,
        `capacity=[${resources.map(r => r.capacity).join(",")}];`,
        `precedences={${precedences.map(p => `<${p.before},${p.after}>`).join(",")}};`
    ].join("\n") + "\n")
    return dat
}

// Runs oplrun, on_text receives what it prints. Resolves with the reason it ended
const oplrun = (dat, on_text) => new Promise(resolve => {
    const child = spawn(OPLRUN, [MODEL, dat], { stdio: ["ignore", "pipe", "pipe"] })
    current = child
    const timer = setTimeout(() => kill(child), PROCESS_TIMEOUT_MS)
    const end = why => {
        clearTimeout(timer)
        current = null
        resolve(why)
    }
    child.stdout.on("data", d => on_text(d.toString()))
    child.stderr.on("data", d => on_text(d.toString()))
    child.on("error", e => end(`could not run ${OPLRUN}: ${e.code}`))
    child.on("close", (code, signal) => end(`exit ${code ?? signal}`))
})

const run_once = async instance => {
    const dat = create_dat(instance)
    console.log(await oplrun(dat, text => process.stdout.write(text)))
    fs.rmSync(dat, { force: true })
}

const run_benchmark = async () => {
    const bks = new Map(load(`${bks_directory}/bks.json`).map(r => [r.instance, r]))
    const results = new Map(load(result_file).map(r => [r.instance, r]))

    const instances = fs.readdirSync(directory)
        .filter(v => v.endsWith(".json"))
        .map(v => v.split(".")[0])
        .filter(v => bks.get(v)?.type != "legacy")
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

    for (const instance of instances) {
        if (stopping) break
        if (results.has(instance)) { console.log(`Skipping already completed: ${instance}`); continue }

        console.log(`Running ${instance}...`)
        const dat = create_dat(instance)
        let output = ""
        const how = await oplrun(dat, text => { output += text })
        fs.rmSync(dat, { force: true })
        fs.writeFileSync(path.join(logs, `${instance}.log`), output)

        const m = output.match(/^RESULT (\S+) (\S+) (\S+)/m)
        if (!m) {
            if (!stopping) console.error(`${instance}: no result (${how}), see its log`)
            continue
        }
        const number = s => (Number.isFinite(Number(s)) ? Number(s) : null)
        const [lb, ub] = [number(m[1]), number(m[2])]
        // in minutes, rounded up: 1 means solved within a minute
        const time = Math.min(Math.max(1, Math.ceil(Number(m[3]) / 60)), Math.ceil(timeLimit / 60))
        const info = { date, time, solver, hardware, certificate: "no" }
        results.set(instance, { instance, lb: { value: lb, ...info }, ub: { value: ub, ...info } })
        fs.writeFileSync(`${result_file}.tmp`, `[${[...results.values()].map(r => JSON.stringify(r)).join(",\n")}\n]\n`)
        fs.renameSync(`${result_file}.tmp`, result_file)

        console.log(`${instance} ${lb} .. ${ub} in ${time} minutes`)
    }
    console.log(stopping ? "Interrupted. Run again to resume." : "Done.")
}

fs.mkdirSync(logs, { recursive: true })
if (process.argv[2]) await run_once(process.argv[2])
else await run_benchmark()
