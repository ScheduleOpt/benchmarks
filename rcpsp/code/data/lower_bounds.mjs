// Computes the analytic lower bounds of all the instances -> solutions/lb.json
//
// Usage: node lower_bounds.mjs
//
// They are described in the "Analytic lower bounds" section of the README.

import * as fs from 'fs'
import * as path from 'path'
import { SOLUTIONS_DIR, heads_and_tails, instance_names, load_instance } from './instance.mjs'

const lower_bounds = instance => {
  const { operations, resources } = instance
  const { head, tail, successors } = heads_and_tails(instance)
  const all = operations.map((_, i) => i)
  const duration = i => operations[i].duration
  const demand = (i, r) => operations[i].demands[r]

  const critical_path = Math.max(...all.map(i => head[i] + duration(i) + tail[i]))

  // Work on a resource, divided by its capacity
  let resource_bound = 0
  // Same thing for the operations with head >= h and tail >= t, which cannot use the first h
  // and the last t units of time
  let energy_bound = 0
  for (const { resource: r, capacity } of resources) {
    const users = all.filter(i => demand(i, r) > 0)
    const work = i => duration(i) * demand(i, r)
    resource_bound = Math.max(resource_bound, Math.ceil(users.reduce((w, i) => w + work(i), 0) / capacity))
    for (const h of new Set(users.map(i => head[i]))) {
      // by decreasing tail, the work accumulates
      let w = 0
      const late = users.filter(i => head[i] >= h).sort((a, b) => tail[b] - tail[a])
      late.forEach((i, k) => {
        w += work(i)
        const last = k + 1 == late.length || tail[late[k + 1]] < tail[i]
        if (last) energy_bound = Math.max(energy_bound, h + Math.ceil(w / capacity) + tail[i])
      })
    }
  }

  // Critical sequence (Stinson, Davis and Khumawala 1978): the operations of one critical path are
  // fixed, any other operation needs an uninterrupted time slot with the resources they leave
  const left = new Array(critical_path)
  const is_critical = i => head[i] + duration(i) + tail[i] == critical_path
  const on_path = new Set()
  for (let i = all.find(i => head[i] == 0 && is_critical(i)); i !== undefined;) {
    on_path.add(i)
    const free = resources.map(({ resource: r, capacity }) => capacity - demand(i, r))
    left.fill(free, head[i], head[i] + duration(i))
    i = successors[i].find(s => is_critical(s) && head[s] == head[i] + duration(i))
  }
  let extension = 0
  for (const i of all.filter(i => !on_path.has(i))) {
    let longest = 0
    let current = 0
    for (let t = head[i]; t < critical_path - tail[i]; t++) {
      current = left[t].every((free, r) => demand(i, r) <= free) ? current + 1 : 0
      longest = Math.max(longest, current)
    }
    extension = Math.max(extension, duration(i) - longest)
  }

  return { 'critical path': critical_path, resource: resource_bound, energy: energy_bound, 'critical sequence': critical_path + extension }
}

const rows = instance_names().map(name => {
  const instance = load_instance(name)
  return { instance: name, 'n x m': `${instance.operations.length}x${instance.resources.length}`, ...lower_bounds(instance) }
})
fs.writeFileSync(path.join(SOLUTIONS_DIR, 'lb.json'), `[\n${rows.map(r => JSON.stringify(r)).join(',\n')}\n]\n`, 'utf8')
console.log(`✅ lb.json, ${rows.length} instances`)
