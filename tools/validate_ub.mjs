// Validates the upper bounds submitted to JSPLib and FJSPLib.
//
//   node tools/validate_ub.mjs <solutions.txt>       check solutions on your computer (or .zip)
//   node tools/validate_ub.mjs --issue <comment.md>  GitHub workflow: a submission
//   node tools/validate_ub.mjs --rebuild             GitHub workflow: bks.json or
//                                                    submissions/ changed
//
// A solution is the name of the instance, then each machine m<machine> followed by the
// operations it processes, in order. A text can contain any number of solutions
//
//   ft06 m0 1 19 15 33 10 28 m1 6 18 30 2 25 16 m2 ... la01 m0 ...
//
// Machines and operations have the numbers (from 0) of the json file of the instance. Line
// breaks are spaces. In a flexible jobshop an operation is assigned to the machine it follows.
// The operations start as early as the order allows, and the makespan is computed from that.
//
// Files written, bks.json is only read
//   submissions/issue_<n>_<instance>.json    a validated upper bound and its solution
//   submissions/latest.json                  all of them without the solutions, for the web page
//   <library>/solutions/bks_pending.json     bks.json with the validated upper bounds added,
//                                            exists only when there is something to review
// The last two are always rebuilt from bks.json and submissions/issue_*.json. To reject an
// upper bound, delete its file.

import * as fs from 'fs'
import * as path from 'path'
import * as zlib from 'zlib'
import { fileURLToPath } from 'url'

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SUBMISSIONS = path.join(ROOT_DIR, 'submissions')
const LIBRARIES = ['jobshop', 'flexible-jobshop']
const PAGE = 'https://scheduleopt.github.io/benchmarks/validated-ub'

// Labels of the issue form. The workflow also looks for the last one
const FIELDS = {
  authors: 'Authors',
  code: 'Code',
  solutions: 'Solutions (instance m0 op op op m1 op op op)'
}

const MAX_BYTES = 30e6 // GitHub accepts attachments of 25MB
const MAX_FILES = 10
const MAX_ZIP_ENTRIES = 1000
const MAX_TEXT = 150e6 // in total, unzipped. The solutions of all the instances take about 90MB
const MAX_SOLUTIONS = 1000 // in total. There are about 830 instances
const MAX_SAME = 5 // solutions of the same instance. Loading a large instance takes 1s
const MAX_ERRORS = 20 // in a comment
const MAX_TABLE = 50000 // characters. GitHub accepts comments of 65536
const MAX_ROWS = 300 // in a comment

const read_json = file => JSON.parse(fs.readFileSync(file, 'utf8'))
const write_json = (file, data, indent = 2) => fs.writeFileSync(file, JSON.stringify(data, null, indent) + '\n', 'utf8')

// Text of a submission shown in a comment: no markdown, no @mention, no html
const safe = v => String(v).replace(/[^\p{L}\p{N}_ .,+-]/gu, '?').slice(0, 60)

// ---------------------------------------------------------------- instances

const bks_file = library => path.join(ROOT_DIR, library, 'solutions', 'bks.json')

// instance -> { library, lower_bound, upper_bound }
const load_bks = () => {
  const bks = new Map()
  for (const library of LIBRARIES) {
    for (const b of read_json(bks_file(library))) {
      bks.set(b.instance, { library, lower_bound: b.lower_bound, upper_bound: b.upper_bound })
    }
  }
  return bks
}

// The first file of a zip archive of the repository. For the ones sent by users see read_zip
const unzip = file => {
  const z = fs.readFileSync(file)
  const directory = z.readUInt32LE(z.lastIndexOf('PK\x05\x06', undefined, 'latin1') + 16)
  const method = z.readUInt16LE(directory + 10)
  const size = z.readUInt32LE(directory + 20)
  const local = z.readUInt32LE(directory + 42)
  const start = local + 30 + z.readUInt16LE(local + 26) + z.readUInt16LE(local + 28)
  const data = z.subarray(start, start + size)
  return (method == 0 ? data : zlib.inflateRawSync(data)).toString('utf8')
}

// The large instances are only available as .zip. The name must come from bks.json
const load_instance = (library, name) => {
  const file = path.join(ROOT_DIR, library, 'instances', 'json', `${name}.json`)
  return fs.existsSync(file) ? read_json(file) : JSON.parse(unzip(file.replace(/json$/, 'zip')))
}

// ---------------------------------------------------------------- solutions

// "ft06 m0 1 2 m3 4 la01 m0 ..." -> [{ name: 'ft06', machines: Map(0 -> [1, 2], 3 -> [4]) }, ...]
// A solution with a syntax error has an error instead of machines, the others are still read
export const parse_solutions = (text, max = MAX_SOLUTIONS) => {
  const solutions = []
  let solution = null
  let operations = null
  const fail = message => {
    if (!solution.error) solution.error = message
  }
  // a machine (m0, but not mt06), a name, a number, or anything else
  const tokens = /m\s*(\d+)(?![\w-])|([a-z][\w-]*)|(\d+)|\S/gi
  for (const [token, machine, name, number] of text.replace(/^\uFEFF/, '').matchAll(tokens)) {
    if (name !== undefined) {
      if (solutions.length >= max) throw new Error(`more than ${MAX_SOLUTIONS} solutions`)
      solution = { name: name.slice(0, 100), machines: new Map() } // longer than all the instances
      solutions.push(solution)
      operations = null
      continue
    }
    if (!solution) throw new Error('the text must start with the name of an instance, like ft06 m0 1 19 ...')
    if (machine !== undefined) {
      const m = Number(machine)
      if (solution.machines.has(m)) fail(`machine m${m} appears twice`)
      operations = []
      solution.machines.set(m, operations)
    } else if (number === undefined) {
      fail(`unexpected character "${safe(token)}"`)
    } else if (operations) {
      operations.push(Number(number))
    } else fail('the name of the instance must be followed by a machine, like m0')
  }
  return solutions
}

export const format_solution = machines =>
  [...machines]
    .filter(([, operations]) => operations.length > 0)
    .sort((a, b) => a[0] - b[0])
    .map(([m, operations]) => `m${m} ${operations.join(' ')}`)
    .join(' ')

// Throws when the machine sequences are not a schedule of the instance
export const compute_makespan = (instance, machines) => {
  const options = [] // operation -> [machine, duration, machine, duration...]
  let last_machine = 0
  for (const { operation, machine, duration } of instance.operations) {
    if (!options[operation]) options[operation] = []
    options[operation].push(machine, duration)
    last_machine = Math.max(last_machine, machine)
  }
  const n = options.length

  const duration = new Array(n).fill(-1)
  const next = new Int32Array(n).fill(-1) // next operation on the machine
  const waiting = new Int32Array(n) // number of predecessors not scheduled yet
  let scheduled = 0
  for (const [m, operations] of machines) {
    if (m > last_machine) throw new Error(`there is no machine m${m}, they go from m0 to m${last_machine}`)
    let previous = -1
    for (const o of operations) {
      if (o >= n) throw new Error(`there is no operation ${o}, they go from 0 to ${n - 1}`)
      if (duration[o] >= 0) throw new Error(`operation ${o} appears more than once`)
      let k = 0
      while (k < options[o].length && options[o][k] != m) k += 2
      if (k == options[o].length) throw new Error(`operation ${o} cannot be processed by machine m${m}`)
      duration[o] = options[o][k + 1]
      if (previous >= 0) {
        next[previous] = o
        waiting[o]++
      }
      previous = o
      scheduled++
    }
  }
  if (scheduled < n) {
    throw new Error(`${n - scheduled} operation(s) missing, the first one is ${duration.indexOf(-1)}`)
  }

  const successors = Array.from({ length: n }, () => [])
  for (const { before, after } of instance.precedences) {
    successors[before].push(after)
    waiting[after]++
  }

  // Longest path, in topological order
  const start = new Array(n).fill(0)
  const ready = []
  for (let o = 0; o < n; o++) if (waiting[o] == 0) ready.push(o)
  let makespan = 0
  let done = 0
  while (ready.length > 0) {
    const o = ready.pop()
    done++
    const end = start[o] + duration[o]
    if (end > makespan) makespan = end
    const release = s => {
      if (end > start[s]) start[s] = end
      if (--waiting[s] == 0) ready.push(s)
    }
    for (const s of successors[o]) release(s)
    if (next[o] >= 0) release(next[o])
  }
  if (done < n) throw new Error('the order on the machines contradicts the order in the jobs (cycle)')
  return makespan
}

// -> { instance, library, lower_bound, upper_bound (best known), makespan, solution }
//    or { instance, error }
// seen counts the solutions of each instance
const check = (bks, { name, machines, error }, seen) => {
  const known = bks.get(name)
  if (!known) {
    const start = name.toLowerCase()
    const similar = [...bks.keys()].filter(i => i.toLowerCase().startsWith(start)).slice(0, 5)
    return { instance: `\`${safe(name)}\``, error: `unknown instance${similar.length > 0 ? `, did you mean ${similar.join(', ')}?` : ''}` }
  }
  const r = { instance: name, ...known }
  if (error) return { ...r, error }
  seen.set(name, (seen.get(name) || 0) + 1)
  if (seen.get(name) > MAX_SAME) return { ...r, error: `more than ${MAX_SAME} solutions of this instance` }
  if (machines.size == 0) return { ...r, error: 'there is no solution after the name' }
  try {
    const makespan = compute_makespan(load_instance(known.library, name), machines)
    return { ...r, makespan, solution: format_solution(machines) }
  } catch (e) {
    return { ...r, error: e.message }
  }
}

// ---------------------------------------------------------------- generated files

const submission_file = (issue, instance) => path.join(SUBMISSIONS, `issue_${issue}_${instance}.json`)

const load_submissions = () =>
  !fs.existsSync(SUBMISSIONS) ? [] : fs.readdirSync(SUBMISSIONS)
    .filter(f => /^issue_\d+_.+\.json$/.test(f))
    .map(f => read_json(path.join(SUBMISSIONS, f)))
    .sort((a, b) => a.issue - b.issue || a.instance.localeCompare(b.instance, undefined, { numeric: true }))

const rebuild = () => {
  const submissions = load_submissions()
  fs.mkdirSync(SUBMISSIONS, { recursive: true })
  write_json(
    path.join(SUBMISSIONS, 'latest.json'),
    submissions.map(({ solution, ...s }) => s).sort((a, b) => b.validated.localeCompare(a.validated))
  )

  for (const library of LIBRARIES) {
    const text = fs.readFileSync(bks_file(library), 'utf8')
    const bks = new Map(JSON.parse(text).map(b => [b.instance, b]))
    let added = 0
    // decreasing values, so that all the improvements of an instance are in its history
    for (const s of submissions.toSorted((a, b) => b.upper_bound - a.upper_bound)) {
      const b = s.library == library && bks.get(s.instance)
      if (!b || s.upper_bound >= b.upper_bound) continue
      b.upper_bound = s.upper_bound
      b.status = b.lower_bound < b.upper_bound ? 'open' : 'closed'
      b.history.ub.unshift({
        value: s.upper_bound,
        date: s.validated.slice(0, 10),
        solver: s.code,
        hardware: null,
        time: null,
        certificate: 'yes'
      })
      added++
    }
    const file = path.join(path.dirname(bks_file(library)), 'bks_pending.json')
    // same indentation as bks.json, to compare the two files
    if (added > 0) write_json(file, [...bks.values()], text.match(/\n( +)/)[1].length)
    else fs.rmSync(file, { force: true })
    console.log(`${library}: ${added} upper bound(s) to review`)
  }
}

// ---------------------------------------------------------------- issue

const read_fields = body => {
  const text = body.replace(/\r\n/g, '\n')
  const fields = {}
  let position = 0
  for (const [name, label] of Object.entries(FIELDS)) {
    const heading = `### ${label}\n`
    const start = text.indexOf(heading, position)
    if (start < 0) throw new Error(`the field "${label}" is missing, please use the form`)
    position = start + heading.length
    fields[name] = position
  }
  const names = Object.keys(FIELDS)
  names.forEach((name, i) => {
    const end = i + 1 < names.length ? text.lastIndexOf('### ', fields[names[i + 1]]) : text.length
    fields[name] = [fields[name], end]
  })
  return Object.fromEntries(names.map(name => [name, text.slice(...fields[name]).trim()]))
}

// The .txt files of a zip archive sent by a user -> { texts: [{ name, text }], ignored, size }
// The archive is not trusted: nothing is written on the disk, the names it contains are only
// displayed, and the decompression stops at max_bytes whatever the sizes it declares
export const read_zip = (z, max_bytes) => {
  const texts = []
  let ignored = 0
  let size = 0
  try {
    const end = z.lastIndexOf('PK\x05\x06', undefined, 'latin1')
    const entries = z.readUInt16LE(end + 10)
    if (end < 0) throw new RangeError()
    if (entries > MAX_ZIP_ENTRIES) throw new Error(`more than ${MAX_ZIP_ENTRIES} files`)
    let p = z.readUInt32LE(end + 16)
    for (let i = 0; i < entries; i++) {
      if (z.readUInt32LE(p) != 0x02014b50) throw new RangeError()
      const encrypted = z.readUInt16LE(p + 8) & 1
      const method = z.readUInt16LE(p + 10)
      const crc = z.readUInt32LE(p + 16)
      const compressed = z.readUInt32LE(p + 20)
      const name_end = p + 46 + z.readUInt16LE(p + 28)
      const local = z.readUInt32LE(p + 42)
      const name = z.toString('utf8', p + 46, name_end)
      p = name_end + z.readUInt16LE(p + 30) + z.readUInt16LE(p + 32)

      // folders, and the hidden files that macOS adds
      if (/[\\/]$|(^|[\\/])(__MACOSX[\\/]|\.[^\\/]*$)/.test(name)) continue
      if (!/\.txt$/i.test(name)) {
        ignored++
        continue
      }
      if (encrypted) throw new Error('it has a password')
      if (method != 0 && method != 8) throw new Error('unknown compression, use a standard zip')
      if (z.readUInt32LE(local) != 0x04034b50) throw new RangeError()
      const start = local + 30 + z.readUInt16LE(local + 26) + z.readUInt16LE(local + 28)
      if (start + compressed > z.length) throw new RangeError()
      const raw = z.subarray(start, start + compressed)
      const data = method == 0 ? raw : zlib.inflateRawSync(raw, { maxOutputLength: max_bytes - size + 1 })
      size += data.length
      if (size > max_bytes) throw new Error('it is too large once unzipped')
      if (zlib.crc32 && zlib.crc32(data) != crc) throw new RangeError() // Node.js 20.15 or later
      texts.push({ name: safe(name.split(/[\\/]/).pop()), text: data.toString('utf8') })
    }
  } catch (e) {
    if (e.code == 'ERR_BUFFER_TOO_LARGE') throw new Error('it is too large once unzipped')
    // read outside of the file, or invalid compressed data
    if (e instanceof RangeError || e.code) throw new Error('it is not a valid zip file')
    throw e
  }
  if (texts.length == 0) throw new Error('there is no .txt file in it')
  return { texts, ignored, size }
}

const download = async url => {
  const response = await fetch(url, { signal: AbortSignal.timeout(60000) })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const chunks = []
  let size = 0
  for await (const chunk of response.body) {
    size += chunk.length
    if (size > MAX_BYTES) throw new Error('it is too large')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

// The solutions are pasted, or attached as .txt or .zip files
// -> { texts: [{ name, text }], errors, complete }
const read_texts = async field => {
  // Only files uploaded to GitHub, so that the workflow never contacts another server
  const urls = [...new Set(field.match(/https:\/\/github\.com\/user-attachments\/files\/\d+\/[\w.%+-]+/g) || [])]
  if (urls.length == 0) return { texts: [{ text: field.replace(/^```\w*$/gm, '') }], errors: [], complete: true }

  const texts = []
  const errors = []
  let complete = true
  let size = 0
  if (urls.length > MAX_FILES) errors.push(`only the first ${MAX_FILES} files are read`)
  for (const url of urls.slice(0, MAX_FILES)) {
    const name = `\`${safe(url.split('/').pop())}\`` // as code, so that GitHub makes no link
    if (!/\.(txt|zip)$/i.test(url)) {
      errors.push(`${name} ignored, only .txt and .zip files are accepted`)
      continue
    }
    try {
      const data = await download(url)
      if (/\.txt$/i.test(url)) {
        size += data.length
        if (size > MAX_TEXT) throw new Error('the files are too large')
        texts.push({ name, text: data.toString('utf8') })
        continue
      }
      const zip = read_zip(data, Math.max(0, MAX_TEXT - size))
      size += zip.size
      for (const t of zip.texts) texts.push({ name: `${name} / \`${t.name}\``, text: t.text })
      if (zip.ignored > 0) errors.push(`${name}: ${zip.ignored} file(s) ignored, only the .txt files are read`)
    } catch (e) {
      complete = false
      errors.push(`${name} could not be read: ${safe(e.message)}`)
    }
  }
  return { texts, errors, complete }
}

// "DOFP" + the year of the submission. The year is removed if it was typed
const make_code = (field, date) => {
  const code = field.replace(/(19|20)\d\d$/, '')
  if (!/^[A-Za-z]{2,16}$/.test(code)) {
    throw new Error(`the code "${safe(field)}" must be 2 to 16 letters from A to Z, without spaces or accents (the year is added automatically)`)
  }
  return code + date.slice(0, 4)
}

// Instances for which this code is already in a bks.json
const code_used_in = code => {
  const instances = []
  for (const library of LIBRARIES) {
    for (const b of read_json(bks_file(library))) {
      if ([...b.history.lb, ...b.history.ub].some(h => h.solver == code)) instances.push(b.instance)
    }
  }
  return instances
}

const bibtex = (code, authors, url) => [
  '```bibtex',
  `@misc{${code},`,
  // copied by hand in a web page: no html, no markdown, no invisible characters
  `  author = {{${authors.replace(/\s+/g, ' ').replace(/[^\p{L}\p{M}\p{N} .,;'’&()/-]/gu, '').slice(0, 500)}}},`,
  `  year = {${code.slice(-4)}},`,
  '  howpublished = {Personal communication},',
  `  url = {${url}}`,
  '}',
  '```'
]

// Saves the new upper bounds of an issue and removes the ones it doesn't contain any more.
// Adds a message to each result, returns the new upper bounds
const save = (issue, code, results, complete) => {
  const submissions = load_submissions()
  const before = new Map(submissions.filter(s => s.issue == issue).map(s => [s.instance, s]))
  const saved = new Map()
  fs.mkdirSync(SUBMISSIONS, { recursive: true })

  // the best first, in case an instance is submitted several times
  for (const r of results.filter(r => !r.error).sort((a, b) => a.makespan - b.makespan)) {
    const other = submissions
      .filter(s => s.issue != issue && s.instance == r.instance && s.upper_bound <= r.makespan)
      .sort((a, b) => a.upper_bound - b.upper_bound)[0]
    // An upper bound that is now in bks.json isn't new any more, but it must be kept
    const known = before.get(r.instance)
    const same = known && known.upper_bound == r.makespan

    if (saved.has(r.instance)) r.message = 'submitted several times, the best one is used'
    else if (same || (r.makespan < r.upper_bound && !other)) {
      r.message = '**new upper bound**'
      if (r.makespan < r.lower_bound) r.message += `, ⚠️ below the best known lower bound, ${r.lower_bound} must be wrong`
      saved.set(r.instance, r)
      write_json(submission_file(issue, r.instance), {
        issue,
        library: r.library,
        instance: r.instance,
        upper_bound: r.makespan,
        previous_upper_bound: same ? known.previous_upper_bound : r.upper_bound,
        code,
        validated: same ? known.validated : new Date().toISOString().replace(/\.\d+/, ''),
        solution: r.solution
      })
    } else if (r.makespan < r.upper_bound) r.message = `improves the best known upper bound, but #${other.issue} already has ${other.upper_bound}`
    else if (r.makespan == r.upper_bound) r.message = 'equals the best known upper bound'
    else r.message = 'does not improve the best known upper bound'
  }

  // When a file could not be downloaded, what it contained before is not withdrawn
  if (complete) {
    for (const instance of before.keys()) {
      if (!saved.has(instance)) fs.rmSync(submission_file(issue, instance), { force: true })
    }
  }
  return [...saved.keys()]
}

const answer = ({ results, errors, saved, code, authors, url }) => {
  const r = []
  if (results.length > 0) {
    r.push('| | Instance | Makespan | Best known LB / UB | |', '|---|---|---|---|---|')
    let shown = 0
    let length = 0
    for (const x of results.slice(0, MAX_ROWS)) {
      const known = x.library ? `${x.lower_bound} / ${x.upper_bound}` : '-'
      const row = `| ${x.error ? '❌' : '✅'} | ${x.instance} | ${x.makespan ?? '-'} | ${known} | ${x.error || x.message} |`
      length += row.length
      if (length > MAX_TABLE) break
      r.push(row)
      shown++
    }
    if (results.length > shown) r.push('', `... and ${results.length - shown} more`)
    r.push('')
  }
  for (const e of errors.slice(0, MAX_ERRORS)) r.push(`❌ ${e}`, '')
  if (errors.length > MAX_ERRORS) r.push(`... and ${errors.length - MAX_ERRORS} more errors`, '')
  if (errors.length > 0 || results.some(x => x.error)) {
    r.push('To correct the submission, edit the issue: it will be validated again.', '')
  }
  if (saved.length > 0) {
    r.push(
      `${saved.length} new upper bound(s) added to the [latest validated upper bounds](${PAGE}) as \`${code}\`. ` +
      'They will become best known solutions after a review.', '', 'For the maintainers:', '')
    const used = code_used_in(code)
    if (used.length > 0) {
      r.push(`⚠️ \`${code}\` is already used in bks.json (${used.slice(0, 5).join(', ')}${used.length > 5 ? '...' : ''}). Is it the same work?`, '')
    }
    r.push(...bibtex(code, authors, url))
  }
  return r.join('\n') + '\n'
}

const validate_issue = async output => {
  const { issue } = read_json(process.env.GITHUB_EVENT_PATH)
  const errors = []
  let results = []
  let complete = true
  let code = null
  let authors = null
  try {
    const fields = read_fields(issue.body || '')
    authors = fields.authors
    code = make_code(fields.code, issue.created_at)
    const read = await read_texts(fields.solutions)
    errors.push(...read.errors)
    complete = read.complete
    const bks = load_bks()
    const seen = new Map()
    for (const { name, text } of read.texts) {
      try {
        const solutions = parse_solutions(text, MAX_SOLUTIONS - results.length)
        if (solutions.length == 0) throw new Error('there is no solution')
        results.push(...solutions.map(s => check(bks, s, seen)))
      } catch (e) {
        errors.push(name ? `${name}: ${e.message}` : e.message)
      }
    }
  } catch (e) {
    errors.push(e.message)
    results = []
  }
  const saved = save(issue.number, code, results, complete)
  rebuild()
  const text = answer({ results, errors, saved, code, authors, url: issue.html_url })
  fs.writeFileSync(output, text, 'utf8')
  console.log(text)
}

// ---------------------------------------------------------------- driver

if (process.argv[1] && path.resolve(process.argv[1]) == fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  if (args[0] == '--issue' && args.length == 2) await validate_issue(args[1])
  else if (args[0] == '--rebuild') rebuild()
  else if (args.length == 1 && !args[0].startsWith('--')) {
    try {
      const bks = load_bks()
      const data = fs.readFileSync(args[0])
      const texts = /\.zip$/i.test(args[0]) ? read_zip(data, MAX_TEXT).texts : [{ text: data.toString('utf8') }]
      const solutions = texts.flatMap(t => parse_solutions(t.text))
      if (solutions.length == 0) throw new Error('there is no solution')
      const seen = new Map()
      for (const s of solutions) {
        const c = check(bks, s, seen)
        if (c.error) {
          console.log(`❌ ${c.instance}: ${c.error}`)
          process.exitCode = 1
        } else console.log(`✅ ${c.instance}: makespan ${c.makespan} (best known bounds ${c.lower_bound} / ${c.upper_bound})`)
      }
    } catch (e) {
      console.error(`❌ ${e.message}`)
      process.exitCode = 1
    }
  } else {
    console.error('Usage: node tools/validate_ub.mjs <solutions.txt or .zip>')
    process.exitCode = 1
  }
}
