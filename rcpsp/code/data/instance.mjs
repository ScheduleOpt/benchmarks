// What the data scripts share: where the files are, and how an instance is read.

import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

export const RCPSP_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
export const JSON_DIR = path.join(RCPSP_DIR, 'instances', 'json')
export const SOLUTIONS_DIR = path.join(RCPSP_DIR, 'solutions')

export const read_json = file => JSON.parse(fs.readFileSync(file, 'utf8'))

// j60_9_10 comes after j60_9_2
export const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true })

export const instance_names = () =>
  fs.readdirSync(JSON_DIR).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, '')).sort(natural)

export const load_instance = name => read_json(path.join(JSON_DIR, `${name}.json`))

// Length of the longest path before (head) and after (tail) each operation
export const heads_and_tails = ({ operations, precedences }) => {
  const n = operations.length
  const successors = Array.from({ length: n }, () => [])
  const waiting = new Array(n).fill(0)
  for (const { before, after } of precedences) {
    successors[before].push(after)
    waiting[after]++
  }
  const order = []
  for (let i = 0; i < n; i++) if (waiting[i] == 0) order.push(i)
  for (let k = 0; k < order.length; k++) {
    for (const s of successors[order[k]]) if (--waiting[s] == 0) order.push(s)
  }
  if (order.length < n) throw new Error('the precedences contain a cycle')

  const head = new Array(n).fill(0)
  const tail = new Array(n).fill(0)
  for (const i of order) {
    for (const s of successors[i]) head[s] = Math.max(head[s], head[i] + operations[i].duration)
  }
  for (const i of order.toReversed()) {
    for (const s of successors[i]) tail[i] = Math.max(tail[i], operations[s].duration + tail[s])
  }
  return { head, tail, successors }
}

// Makespan of a schedule given by its start times. Throws when it is not feasible
export const compute_makespan = ({ operations, precedences, resources }, start) => {
  if (start.length != operations.length) throw new Error(`${start.length} start times for ${operations.length} operations`)
  for (const s of start) if (!Number.isInteger(s) || s < 0) throw new Error(`invalid start time ${s}`)
  const end = operations.map((o, i) => start[i] + o.duration)
  for (const { before, after } of precedences) {
    if (start[after] < end[before]) throw new Error(`operation ${after} starts before the end of operation ${before}`)
  }
  // the usage of a resource only increases when an operation starts
  for (const t of new Set(start)) {
    for (const { resource, capacity } of resources) {
      const usage = operations.reduce((u, o, i) => (start[i] <= t && t < end[i] ? u + o.demands[resource] : u), 0)
      if (usage > capacity) throw new Error(`resource ${resource} exceeds its capacity at time ${t}`)
    }
  }
  return Math.max(...end)
}
