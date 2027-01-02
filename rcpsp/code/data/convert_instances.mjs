// Converts PSPLIB instances: <folder>/**/*.rcp -> instances/json/*.json
//
// Usage: node convert_instances.mjs <folder>
//
// The .rcp files are not in the repository, only the json files made from them.
//
// The .rcp format is a list of integers
//   <tasks> <resources>
//   <capacity of each resource>
//   <duration> <demand on each resource> <number of successors> <successors>    for each task
// Tasks are numbered from 1; the first and the last one are a dummy source and a dummy sink.
// The json files don't contain the dummy tasks: operation k is the task k + 2 of the .rcp file.

import * as fs from 'fs'
import * as path from 'path'
import { JSON_DIR, heads_and_tails, natural } from './instance.mjs'

// Parameters of the ProGen generator (Kolisch, Sprecher and Drexl 1995). In <set>_<p>_<i>, p goes
// through all the combinations, NC first and RS last, and there are 10 instances of each.
const NC = [1.5, 1.8, 2.1]
const RF = [0.25, 0.5, 0.75, 1]
const RS = { j30: [0.2, 0.5, 0.7, 1], j60: [0.2, 0.5, 0.7, 1], j90: [0.2, 0.5, 0.7, 1], j120: [0.1, 0.2, 0.3, 0.4, 0.5] }

const parameters = (family, name) => {
  const rs = RS[family]
  const p = Number(name.split('_')[1]) - 1
  return { NC: NC[Math.floor(p / (RF.length * rs.length))], RF: RF[Math.floor(p / rs.length) % RF.length], RS: rs[p % rs.length] }
}

const read_rcp = text => {
  const values = text.trim().split(/\s+/).map(Number)
  if (values.some(v => !Number.isInteger(v) || v < 0)) throw new Error('unexpected value, only integers are allowed')
  let k = 0
  const next = () => {
    if (k >= values.length) throw new Error('the file is truncated')
    return values[k++]
  }
  const list = n => Array.from({ length: n }, next)

  const nb_tasks = next()
  const nb_resources = next()
  const capacities = list(nb_resources)
  const tasks = Array.from({ length: nb_tasks }, () => {
    const duration = next()
    const demands = list(nb_resources)
    return { duration, demands, successors: list(next()) }
  })
  if (k != values.length) throw new Error('unexpected values at the end of the file')
  for (const dummy of [tasks[0], tasks[nb_tasks - 1]]) {
    if (dummy.duration > 0 || dummy.demands.some(d => d > 0)) throw new Error('the first and last tasks must be dummies')
  }

  return {
    resources: capacities.map((capacity, resource) => ({ resource, capacity })),
    operations: tasks.slice(1, -1).map(({ duration, demands }, operation) => ({ operation, duration, demands })),
    precedences: tasks.slice(1, -1).flatMap(({ successors }, before) =>
      successors.filter(s => s < nb_tasks).map(s => ({ before, after: s - 2 })))
  }
}

const lines = list => list.map(v => JSON.stringify(v)).join(',\n')

const format = (header, { resources, operations, precedences }) => `{
${Object.entries(header).map(([key, value]) => `"${key}": ${JSON.stringify(value)},`).join('\n')}
"resources":[
${lines(resources)}
],
"operations":[
${lines(operations)}
],
"precedences":[
${lines(precedences)}
]
}
`

const folder = process.argv[2]
if (!folder || !fs.existsSync(folder)) {
  console.error('Usage: node convert_instances.mjs <folder with .rcp files>')
  process.exit(1)
}

fs.mkdirSync(JSON_DIR, { recursive: true })
const files = fs.readdirSync(folder, { recursive: true }).filter(f => f.endsWith('.rcp')).sort(natural)
const count = {}
for (const file of files) {
  const name = path.basename(file, '.rcp')
  try {
    const instance = read_rcp(fs.readFileSync(path.join(folder, file), 'utf8'))
    heads_and_tails(instance) // no cycle
    for (const { operation, demands } of instance.operations) {
      if (demands.some((d, r) => d > instance.resources[r].capacity)) throw new Error(`operation ${operation} needs more than the capacity`)
    }
    const family = name.split('_')[0]
    const header = {
      instance: name,
      family,
      family_long: 'KolischSprecher',
      year: '1997',
      format: 'rcpsp',
      parameters: parameters(family, name)
    }
    fs.writeFileSync(path.join(JSON_DIR, `${name}.json`), format(header, instance), 'utf8')
    count[family] = (count[family] || 0) + 1
  } catch (e) {
    console.error(`❌ ${file}: ${e.message}`)
    process.exitCode = 1
  }
}
console.log(`✅ ${Object.entries(count).map(([family, n]) => `${n} ${family}`).join(', ')}`)
