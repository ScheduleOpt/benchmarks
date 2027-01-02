// Updates the best known solutions (solutions/bks.json) with
//   - the results of the engines: solutions/results*.json
//   - the bound files of PSPLIB:  solutions/psplib/<set>hrs.sm, <set>opt.sm and <set>lb.sm
//                                 (they can be deleted afterwards, bks.json keeps their bounds)
//   - the schedules:              solutions/solution_files/<instance>.txt
//
// Usage: node update_bks.mjs [--dry-run]
//
// Can be run any number of times. What is already in bks.json is kept, including what was added by
// hand; a bound is added to the history when it improves the best known one, when it is a better
// reference for it, or when its source is not in the history yet.
//
// The first bound of a history is the one credited in the web page:
//   1. the best value
//   2. a single run that proves optimality (in the fewest minutes)
//   3. an engine, because anyone can reproduce its result
//   4. the earliest
//
// The format is the one of JSPLib and FJSPLib. Certificates:
//   - an upper bound has the certificate "yes" when the schedule in solution_files has that makespan.
//     These files contain the start time of each operation, in the order of the json file.
//   - a lower bound has the name of the first analytic bound of lb.json that gives the same value
//     ("critical path", "resource", "energy" or "critical sequence"), otherwise "no".

import * as fs from 'fs'
import * as path from 'path'
import { SOLUTIONS_DIR, compute_makespan, instance_names, load_instance, read_json } from './instance.mjs'

const BKS = path.join(SOLUTIONS_DIR, 'bks.json')
const PSPLIB = path.join(SOLUTIONS_DIR, 'psplib')
const SCHEDULES = path.join(SOLUTIONS_DIR, 'solution_files')
const ENGINES = ['OptalCP', 'CP Optimizer', 'CP-SAT', 'Cplex']
// Sets that are too easy for modern engines
const LEGACY = ['j30']

const dry_run = process.argv.includes('--dry-run')

const warnings = []
const warn = message => warnings.push(message)

// ---------------------------------------------------------------- PSPLIB

// "T.Baar, P.Brucker, S.Knust" 1997 -> BBK1997, "Soenke Hartmann" 1997 -> Hartmann1997
const make_key = (authors, year) => {
  const names = authors.split(/,|&|\band\b/).map(a => a.trim().split(/[\s.]+/).pop()).filter(Boolean)
  if (names.length == 0) return 'PSPLIB'
  return (names.length == 1 ? names[0] : names.map(n => n[0]).join('')) + (year || '')
}

// The lower bounds have no date in the PSPLIB files. These are the publications the files mention,
// or the ones that are easily recognized. The first match is used.
// - Laborie: 2019 is the date of the upper bounds he reported to PSPLIB
// - no author: 1998 is the date of the header of the files
const LB_SOURCES = [
  [/Brucker/, 'BK1998', '1998-01-01'],
  [/Heilmann/, 'HS1997', '1997-01-01'],
  [/Schutt/, 'SFSW2011', '2011-01-01'],
  [/Laborie/, 'Laborie2019', '2019-01-01'],
  [/^$/, 'PSPLIB', '1998-01-01']
]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const bound = (value, date, solver) => ({ value, date, solver, hardware: null, time: null, certificate: 'no' })

// <parameter> <instance> <makespan> [Tue Aug 12 04:00:59 1997  T.Baar, P.Brucker, S.Knust]
const read_upper_bounds = (set, text) => {
  const bounds = []
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*(\d+)\s+(\d+)\s+(\d+)(?:\s+(.*))?$/)
    if (!m) continue
    const d = (m[4] || '').match(/^\w{3}\s+(\w{3})\s+(\d+)\s+[\d:]+\s+(\d{4})\s*(.*)$/)
    const date = d ? `${d[3]}-${String(MONTHS.indexOf(d[1]) + 1).padStart(2, '0')}-${d[2].padStart(2, '0')}` : null
    bounds.push([`${set}_${m[1]}_${m[2]}`, 'ub', bound(Number(m[3]), date, d ? make_key(d[4], d[3]) : 'PSPLIB')])
  }
  return bounds
}

// <parameter> <instance> <upper bound> <lower bound> [*] [author of the lower bound]
// The upper bounds are ignored, they are older than the ones of <set>hrs.sm
const read_lower_bounds = (set, text) => {
  const bounds = []
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s*\*?\s*(.*?)\s*$/)
    if (!m) continue
    const [, solver, date] = LB_SOURCES.find(([pattern]) => pattern.test(m[5])) || [null, make_key(m[5]), null]
    bounds.push([`${set}_${m[1]}_${m[2]}`, 'lb', bound(Number(m[4]), date, solver)])
  }
  return bounds
}

const read_psplib = () => {
  const bounds = []
  for (const file of fs.existsSync(PSPLIB) ? fs.readdirSync(PSPLIB).sort() : []) {
    const m = file.match(/^(j\d+)(hrs|opt|lb)\.sm$/)
    if (!m) {
      warn(`psplib/${file} ignored, expected names are j60hrs.sm, j60lb.sm, j30opt.sm`)
      continue
    }
    const text = fs.readFileSync(path.join(PSPLIB, file), 'utf8')
    const read = m[2] == 'lb' ? read_lower_bounds(m[1], text) : read_upper_bounds(m[1], text)
    // optimal values are upper and lower bounds
    if (m[2] == 'opt') read.push(...read.map(([instance, , b]) => [instance, 'lb', { ...b }]))
    console.log(`📖 psplib/${file}  (${read.length} bounds)`)
    bounds.push(...read)
  }
  return bounds
}

// ---------------------------------------------------------------- engines and schedules

const read_results = () => {
  const bounds = []
  for (const file of fs.readdirSync(SOLUTIONS_DIR).filter(f => /^results.*\.json$/.test(f)).sort()) {
    const results = read_json(path.join(SOLUTIONS_DIR, file))
    console.log(`📖 ${file}  (${results.length} instances)`)
    for (const { instance, lb, ub } of results) {
      if (Number.isFinite(lb.value)) bounds.push([instance, 'lb', { ...lb, certificate: 'no' }])
      if (Number.isFinite(ub.value)) bounds.push([instance, 'ub', { ...ub, certificate: 'no' }])
    }
  }
  return bounds
}

const ANALYTIC = ['critical path', 'resource', 'energy', 'critical sequence']
const LB = path.join(SOLUTIONS_DIR, 'lb.json')
const analytic = new Map(fs.existsSync(LB) ? read_json(LB).map(l => [l.instance, l]) : [])

const lower_bound_certificate = (name, value) => ANALYTIC.find(method => analytic.get(name)?.[method] == value) || 'no'

const verified_makespan = name => {
  const file = path.join(SCHEDULES, `${name}.txt`)
  if (!fs.existsSync(file)) return null
  const [first, ...start] = fs.readFileSync(file, 'utf8').trim().split(/\s+/)
  if (first != name) throw new Error(`the file starts with ${first}`)
  return compute_makespan(load_instance(name), start.map(Number))
}

// ---------------------------------------------------------------- history

// The fields in the same order as in the other libraries
const format = ({ value, date, solver, hardware, time, certificate }) => ({ value, date, solver, hardware, time, certificate })

const same = (a, b) => a.value == b.value && a.solver == b.solver && a.date == b.date && a.time == b.time
const run = b => `${b.solver} ${b.date} ${b.time}`

// The history sorted by preference (see the header). The sort is stable
const sort_history = ({ lb, ub }) => {
  const upper = Math.min(...ub.map(b => b.value))
  const lower = Math.max(...lb.map(b => b.value))
  const runs = list => new Set(list.filter(b => b.time != null && b.value == upper).map(run))
  const [lb_runs, ub_runs] = [runs(lb), runs(ub)]
  const proof = b => (lower == upper && lb_runs.has(run(b)) && ub_runs.has(run(b)) ? b.time : Infinity)
  const compare = sign => (a, b) =>
    sign * (a.value - b.value) ||
    (proof(a) == proof(b) ? 0 : proof(a) - proof(b)) ||
    ENGINES.includes(b.solver) - ENGINES.includes(a.solver) ||
    (a.date || '9999').localeCompare(b.date || '9999')
  return { lb: lb.toSorted(compare(-1)), ub: ub.toSorted(compare(1)) }
}

const add = (history, side, b) => {
  const list = history[side]
  if (list.some(other => same(other, b))) return history
  const sorted = sort_history({ ...history, [side]: [...list, b] })
  return sorted[side][0] === b || !list.some(other => other.solver == b.solver) ? sorted : history
}

// ---------------------------------------------------------------- main

const names = instance_names()
const before = new Map(fs.existsSync(BKS) ? read_json(BKS).map(b => [b.instance, b]) : [])

const bounds = new Map(names.map(name => [name, []]))
for (const [name, side, b] of [...read_results(), ...read_psplib()]) {
  if (bounds.has(name)) bounds.get(name).push([side, b])
  else warn(`unknown instance ${name} (${b.solver})`)
}

const bks = []
let changed = 0
for (const name of names) {
  const known = before.get(name)
  let history = known ? known.history : { lb: [], ub: [] }
  // all the lower and upper bounds first, a proof needs both
  for (const [side, b] of bounds.get(name)) history = add(history, side, b)
  // a run may have become a proof with its second bound
  if (history.lb.length > 0 && history.ub.length > 0) history = sort_history(history)
  else {
    warn(`${name}: no ${history.lb.length == 0 ? 'lower' : 'upper'} bound, left out of bks.json`)
    continue
  }

  const [lb, ub] = [history.lb[0], history.ub[0]]
  if (lb.value > ub.value) {
    warn(`${name}: the lower bound ${lb.value} (${lb.solver}) is above the upper bound ${ub.value} (${ub.solver}), one of them is wrong. Not updated`)
    if (known) bks.push(known)
    continue
  }
  try {
    const makespan = verified_makespan(name)
    if (makespan != null) {
      history = { ...history, ub: history.ub.map(b => (b.value == makespan ? { ...b, certificate: 'yes' } : b)) }
      if (makespan < ub.value) warn(`${name}: the schedule in solution_files has a makespan of ${makespan}, better than the best known upper bound ${ub.value}`)
    }
  } catch (e) {
    warn(`solution_files/${name}.txt: ${e.message}`)
  }

  history = {
    lb: history.lb.map(b => format({ ...b, certificate: lower_bound_certificate(name, b.value) })),
    ub: history.ub.map(format)
  }
  for (const b of [...history.lb, ...history.ub]) if (!b.date) warn(`${name}: the bound ${b.value} of ${b.solver} has no date`)

  const { operations, resources, family } = load_instance(name)
  const entry = {
    instance: name,
    size: `${operations.length} x ${resources.length}`,
    family,
    family_long: 'Kolisch and Sprecher 1997',
    type: known ? known.type : LEGACY.includes(family) ? 'legacy' : 'rcpsp',
    status: lb.value < ub.value ? 'open' : 'closed',
    lower_bound: lb.value,
    upper_bound: ub.value,
    history
  }
  if (JSON.stringify(entry) != JSON.stringify(known)) changed++
  bks.push(entry)
}

for (const w of warnings.slice(0, 20)) console.warn(`⚠️ ${w}`)
if (warnings.length > 20) console.warn(`... and ${warnings.length - 20} more warnings`)
if (!dry_run && changed > 0) fs.writeFileSync(BKS, JSON.stringify(bks, null, 2) + '\n', 'utf8')
console.log(`${dry_run ? 'dry run, ' : ''}${bks.length} instances, ${changed} changed, ${bks.filter(b => b.status == 'open').length} open`)
