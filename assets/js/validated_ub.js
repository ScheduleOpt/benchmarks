// Table of the latest validated upper bounds. The data is read from the repository when the
// page is opened, the site doesn't have to be rebuilt.
(async () => {
  const REPO = 'https://github.com/ScheduleOpt/benchmarks'
  // With "jekyll serve" the local files are used, to test without GitHub
  const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname)
  const RAW = LOCAL
    ? new URL('../..', document.currentScript.src).href.replace(/\/$/, '')
    : 'https://raw.githubusercontent.com/ScheduleOpt/benchmarks/main'
  const LIBRARIES = { jobshop: 'JSPLib', 'flexible-jobshop': 'FJSPLib' }
  const root = document.getElementById('validated-ub')

  const get = async file => {
    const response = await fetch(`${RAW}/${file}`, LOCAL ? { cache: 'no-store' } : {})
    if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`)
    return response.json()
  }

  // The content is always set as text, never as html
  const element = (tag, content, properties = {}) => {
    const e = Object.assign(document.createElement(tag), properties)
    e.append(...[].concat(content))
    return e
  }

  const COLUMNS = [
    ['Validated', b => b.validated.slice(0, 10), b => b.validated],
    ['Library', b => LIBRARIES[b.library]],
    ['Instance', b => b.instance],
    ['Upper bound', b => element('strong', String(b.upper_bound)), b => b.upper_bound],
    ['Previous', b => String(b.previous_upper_bound), b => b.previous_upper_bound],
    ['Code', b => b.code],
    ['Status', b => b.status],
    ['Submission', b => element('a', `#${b.issue}`, { href: `${REPO}/issues/${b.issue}` }), b => b.issue]
  ]

  const compare = (a, b) =>
    typeof a == 'number' ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true })

  try {
    const bounds = await get('submissions/latest.json')
    if (bounds.length == 0) {
      root.textContent = 'No upper bound has been validated yet.'
      return
    }

    // Reviewed or not: compare with the current best known solutions
    const best = new Map()
    for (const library of new Set(bounds.map(b => b.library))) {
      for (const b of await get(`${library}/solutions/bks.json`)) best.set(b.instance, b.upper_bound)
    }
    for (const b of bounds) {
      const ub = best.get(b.instance)
      b.status = b.upper_bound < ub ? 'under review' : b.upper_bound == ub ? 'best known' : 'improved since'
    }

    let sorted = 0
    let direction = -1
    const filter = element('input', [], { type: 'search', size: 40, placeholder: 'Filter: dmu, FJSPLib, DOFP2026...' })
    filter.setAttribute('aria-label', 'Filter')
    const table = element('table', [])

    const draw = () => {
      const words = filter.value.toLowerCase().split(/\s+/).filter(Boolean)
      const text = b => [LIBRARIES[b.library], b.instance, b.code, b.status, b.validated, `#${b.issue}`].join(' ').toLowerCase()
      const key = COLUMNS[sorted][2] || COLUMNS[sorted][1]
      const rows = bounds
        .filter(b => words.every(w => text(b).includes(w)))
        .sort((a, b) => direction * compare(key(a), key(b)))
      const header = COLUMNS.map(([name], i) => {
        const arrow = i == sorted ? (direction > 0 ? ' \u25b2' : ' \u25bc') : ''
        const button = element('button', name + arrow, {
          type: 'button',
          onclick: () => {
            direction = i == sorted ? -direction : 1
            sorted = i
            draw()
            table.querySelectorAll('button')[i].focus()
          }
        })
        button.style.cssText = 'all:unset;cursor:pointer;font-weight:bold;outline:revert;white-space:nowrap'
        return element('th', button)
      })
      table.replaceChildren(
        element('tr', header),
        ...rows.map(b => element('tr', COLUMNS.map(([, cell]) => element('td', cell(b)))))
      )
    }

    filter.addEventListener('input', draw)
    draw()
    root.replaceChildren(element('p', filter), table)
  } catch (e) {
    root.replaceChildren(
      'The list could not be loaded, it is also available ',
      element('a', 'on GitHub', { href: `${REPO}/blob/main/submissions/latest.json` }),
      '.'
    )
    console.error(e)
  }
})()
