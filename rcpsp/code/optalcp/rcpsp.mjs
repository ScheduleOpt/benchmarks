import * as CP from '@scheduleopt/optalcp'
import * as fs from 'fs'
import * as path from 'path'

const directory = "../../instances/json"
const bks_directory = "../../solutions"

const solver = "OptalCP"
const version = CP.Version
const date = new Date().toISOString().slice(0, 10)
const hardware = "Intel 11th Gen Core i7-1185G7"

const logs = "./optalcp_log"
// no date in the name, so that an interrupted benchmark can be resumed another day
const result_file = `results_${solver}_${version}.json`

const params = {
    // Default parameters are usually fine, but if you want to change some parameters
    // You shouldn't need to change any other parameters than these
    timeLimit: 600,
    //logLevel: 0,
    //preset : "Default", // "Large"
    //lnsMode : "Robust", // "Focused"
    //cumulPropagationLevel: 3,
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

const create_model = instance => {
    const json = JSON.parse(fs.readFileSync(`${directory}/${instance}.json`, "utf8"))

    const model = new CP.Model(instance)

    const tasks = json.operations.map(({ duration }) => model.intervalVar({ length : duration }))

    for (const { before, after } of json.precedences) model.endBeforeStart(tasks[before], tasks[after])

    for (const { resource, capacity } of json.resources) {
        const pulses = json.operations
            .filter(({ demands }) => demands[resource] > 0)
            .map(({ operation, demands }) => tasks[operation].pulse(demands[resource]))
        if (pulses.length > 0) model.sum(pulses).le(capacity)
    }

    model.minimize(model.max(tasks.map(t => t.end())))

    return model
}

const run_once = async instance => {
    await create_model(instance).solve(params)
}

const run_benchmark = async () => {

    const bks = new Map(load(`${bks_directory}/bks.json`).map(r => [r.instance, r]))
    const results = new Map(load(result_file).map(r => [r.instance, r]))

    const instances = fs.readdirSync(directory)
        .filter(v => v.endsWith(".json"))
        .map(v => v.split(".")[0])
        .filter(v => bks.get(v)?.type != "legacy")
        .filter(v => { if (results.has(v)) { console.log(`Skipping already completed: ${v}`) ; return false } else return true })
        .sort((a, b) => a.localeCompare(b, undefined, { numeric : true }))

    fs.mkdirSync(logs, { recursive: true })

    for (const instance of instances) {
        const model = create_model(instance)

        const fd = fs.openSync(path.join(logs, `${instance}.log`), "w")

        console.log(`Running ${instance}...`)
        const engine = new CP.Solver()
        engine.onLog = msg => fs.writeSync(fd, msg)
        const result = await engine.solve(model, { ...params, printLog: false, logPeriod: 10000000})

        const lb = result.objectiveBound ?? null
        const ub = result.objective ?? null
        // in minutes, rounded up: 1 means solved within a minute
        const time = Math.min(Math.max(1, Math.ceil(result.duration / 60)), Math.ceil(params.timeLimit / 60))

        fs.closeSync(fd)
        results.set(instance, {
            instance,
            lb : { value : lb, date, solver, hardware, time, certificate : "no" },
            ub : { value : ub, date, solver, hardware, time, certificate : "no" }
        })
        const tmp = `${result_file}.tmp`
        fs.writeFileSync(tmp, `[${[...results.values()].map(r => JSON.stringify(r)).join(",\n")}\n]\n`)
        fs.renameSync(tmp, result_file)

        console.log(`${instance} ${lb} .. ${ub} in ${time} minutes`)
    }
}

if (process.argv[2]) await run_once(process.argv[2])
else await run_benchmark()
