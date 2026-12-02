import * as CP from '@scheduleopt/optalcp'
import * as fs from 'fs'
import * as path from 'path'

const directory = "../../instances/json"
const bks_directory  = "../../solutions"
const bks = new Map(JSON.parse(fs.readFileSync("../../solutions/bks.json")).map(r => [r.instance, r]))

const solver = "OptalCP"
const version = "2026-11-0"
const date = "2026-11-30"
const hardware = "Intel 11th Gen Core i7-1185G7"

const logs = "./optalcp_test_log"
const result_file = `results_${solver}_${version}_${date}.json`

const params = {
    // Default parameters are usually fine, but if you want to change some parameters
    // You shouldn't need to change any other parameters than these
    timeLimit: 600,
    //logLevel: 0,
    //preset : "Default", // "Large"
    //lnsMode : "Robust", // "Focused"
    //noOverlapPropagationLevel : 4,
    //cumulPropagationLevel: 3,
    //integralPropagationLevel : 2,
    //positionPropagationLevel : 2,
    //reservoirPropagationLevel: 2,
    //usePrecedenceEnergy : 1,
    //fdsDualStrategy : "Split", // "Minimum", "Random"
    //workers: [{ searchType  : "LNS"}, { searchType  : "LNS"}, { searchType  : "FDS"}, { searchType  : "FDSDual" }]
}

const load = file => {
    try { 
        return JSON.parse(fs.readFileSync(file, "utf8").trim())
    }
    catch (err) { if (err?.code === "ENOENT") return []; throw err; }
}

const create_model = async instance => {
    const json = load(`${directory}/${instance}.json`)
    const operations = json.operations

    const last = new Map()
    const machines = new Map()

    const model = new CP.Model(instance)

    for (const { job, machine, duration } of operations) {
        const task = model.intervalVar({ length : duration })
        if (last.has(job)) model.endBeforeStart(last.get(job), task)

        if (!machines.has(machine)) machines.set(machine, [])
        machines.get(machine).push(task)

        last.set(job, task)
    }

    for (const tasks of machines.values()) model.noOverlap(tasks)

    const a = [...last.values()].map(v => v.end())
    model.minimize(model.max(a))

    return model
}

const run_once = async instance => {
    const model = await create_model(instance)
    await model.solve(params)
}

const run_benchmark = async () => {

    const bks = new Map(load(`${bks_directory}/bks.json`).map(r => [r.instance, r]))
    const results = new Map(load(result_file).map(r => [r.instance, r]))
    
    const instances = fs.readdirSync(directory, { recursive : true })
        .filter(v => v.endsWith("json"))
        .map(v => v.split(".")[0])
        .filter(v => bks.get(v).type != "legacy")
        .filter(v => { if (results.has(v)) { console.log(`Skipping already completed: ${v}`) ; return false } else return true })
    instances.forEach(i => console.log(`${i},`))

    fs.mkdirSync(logs, { recursive: true })

    for (const instance of instances) {
        const model = await create_model(instance)

        const fd = fs.openSync(path.join(logs, `${instance}.log`), "w")

        console.log(`Running ${instance}...`)
        const engine = new CP.Solver()
        engine.onLog = msg => fs.writeSync(fd, msg)
        const result = await engine.solve(model, { ...params, printLog: false, logPeriod: 10000000})

        const lb = result.objectiveBound ?? null
        const ub = result.objective ?? null
        const time = Math.round(result.duration / 60)

        fs.closeSync(fd)
        results.set(instance, {
            instance,
            lb : { value : lb, date, solver, hardware, time, certificate : "no" },
            ub : { value : ub, date, solver, hardware, time, certificate : "no" }
        })
        const tmp = `${instance}.tmp`
        fs.writeFileSync(tmp, `[${Array.from(results.values().map(JSON.stringify)).join(",\n")}\n]\n`)
        fs.renameSync(tmp, result_file)

        console.log(`${instance} ${lb} .. ${ub} in ${time} minutes`)
    }
}

if (process.argv[2]) await run_once(process.argv[2])
else await run_benchmark()