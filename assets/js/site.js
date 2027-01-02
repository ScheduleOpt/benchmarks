// Completes the pages when they are opened: navigation between the sections, summary of the tables,
// jobs of the schedule. Without it everything is still readable.
(() => {
  const main = document.getElementById('content')
  const all = (selector, root = main) => [...root.querySelectorAll(selector)]
  const element = (tag, className, ...content) => {
    const e = document.createElement(tag)
    if (className) e.className = className
    e.append(...content)
    return e
  }

  // ---------------------------------------------------------------- schedule

  // The other operations of a job are highlighted with the one under the mouse. In a project
  // there are no jobs, only operations
  for (const schedule of document.querySelectorAll('.hero figure .schedule')) {
    const follow = job => {
      for (const op of all('.op', schedule)) op.classList.toggle('followed', op.dataset.job === job)
      schedule.classList.toggle('following', job !== undefined)
    }
    const operations = all('.op', schedule)
    if (new Set(operations.map(op => op.dataset.job)).size == operations.length) continue
    schedule.addEventListener('pointerover', e => follow(e.target.closest('.op')?.dataset.job))
    schedule.addEventListener('pointerleave', () => follow(undefined))
  }

  // ---------------------------------------------------------------- sections

  const headings = all('h2, h3').filter(h => h.id && h.textContent.trim() != 'Table of Contents')
  const contents = all('h3, h2').find(h => h.textContent.trim() == 'Table of Contents')
  const nav = document.querySelector('.sections')
  if (headings.filter(h => h.tagName == 'H2').length > 2) {
    if (contents) {
      contents.classList.add('contents')
      if (contents.nextElementSibling?.tagName == 'UL') contents.nextElementSibling.classList.add('contents')
    }
    const list = element('ul')
    const links = new Map()
    let section = null
    for (const h of headings) {
      const link = element('a', '', h.textContent)
      link.href = `#${h.id}`
      const item = element('li', '', link)
      links.set(h, { link, item: h.tagName == 'H2' ? item : section || item })
      if (h.tagName == 'H2' || !section) {
        section = item
        list.append(item)
      } else {
        if (!section.querySelector('ul')) section.append(element('ul'))
        section.querySelector('ul').append(item)
      }
    }
    nav.append(list)
    nav.hidden = false
    nav.parentElement.classList.add('with-sections')

    let current = null
    const update = () => {
      const h = headings.findLast(h => h.getBoundingClientRect().top < 120) || headings[0]
      if (h == current) return
      if (current) {
        links.get(current).link.removeAttribute('aria-current')
        links.get(current).item.classList.remove('current')
      }
      current = h
      links.get(h).link.setAttribute('aria-current', 'true')
      links.get(h).item.classList.add('current')
    }
    let waiting = false
    addEventListener('scroll', () => {
      if (waiting) return
      waiting = true
      requestAnimationFrame(() => { waiting = false; update() })
    }, { passive: true })
    update()
  }

  // ---------------------------------------------------------------- tables

  const STATUS = ['trivial', 'easy', 'medium', 'hard', 'closed', 'open']
  const COLOR = { cornflowerblue: 'trivial', green: 'easy', orange: 'medium', red: 'hard', purple: 'closed', gray: 'open' }

  // { open: 3, easy: 2 } -> a bar with one part for each status
  const strip = counts => {
    const bar = element('span', 'strip')
    bar.setAttribute('aria-hidden', 'true')
    for (const s of STATUS.filter(s => counts[s])) {
      const part = element('i', s)
      part.style.setProperty('--n', counts[s])
      bar.append(part)
    }
    return bar
  }

  const is_number = text => /^([-+]?[\d.,]+|NaN)%?$/.test(text)

  for (const table of all('table')) {
    const wrapper = element('div', 'table')
    table.replaceWith(wrapper)
    wrapper.append(table)

    const [header, ...rows] = table.rows
    // a colored cell in most columns, or shades of a color: grid
    if (rows[0]?.querySelectorAll('[style*="background-color"]').length > 3 || table.querySelector('[style*="rgba"]')) table.classList.add('grid')
    const spans = rows.some(r => r.querySelector('[rowspan]'))
    if (!header || table.classList.contains('grid')) continue

    ;[...header.cells].forEach((th, i) => {
      // cells of the column, a cell with a rowspan shifts the next rows by one
      const cells = rows.map(r => (spans ? r.cells[r.cells.length - header.cells.length + i] : r.cells[i])).filter(Boolean)
      if (cells.length == 0) return
      if (th.textContent == 'opt') {
        for (const td of cells) {
          td.classList.add('share')
          td.style.setProperty('--share', parseFloat(td.textContent) / 100)
        }
      } else if (cells.every(td => is_number(td.textContent.trim()) || td.textContent.trim() == '-')) {
        for (const c of [th, ...cells]) c.classList.add('number')
      }
    })
  }

  for (const details of all('details')) {
    const summary = details.querySelector('summary')
    const title = element('span', 'title', ...summary.childNodes)
    summary.replaceChildren(title)
    const counts = {}
    for (const td of all('td[style*="color:white"]', details)) {
      const s = COLOR[td.style.backgroundColor]
      if (s) counts[s] = (counts[s] || 0) + 1
    }
    const total = Object.values(counts).reduce((a, b) => a + b, 0)
    if (total > 0) {
      const text = counts.open ? `${counts.open} open of ${total}` : `${total} solved`
      summary.append(element('span', 'count', text), strip(counts))
    }
  }

  // "- `ta`: 5 trivial, 12 open" -> name, bar, text
  for (const list of all('ul')) {
    const parsed = [...list.children].map(li => {
      const m = li.textContent.match(/^\s*([\w-]+)\s*:\s*((?:\d+ (?:trivial|easy|medium|hard|closed|open)(?:, )?)+)\s*$/)
      return m && [li, m[1], m[2]]
    })
    if (parsed.length == 0 || !parsed.every(Boolean)) continue
    list.classList.add('statuses')
    for (const [li, name, text] of parsed) {
      const counts = Object.fromEntries([...text.matchAll(/(\d+) (\w+)/g)].map(m => [m[2], Number(m[1])]))
      li.replaceChildren(element('code', '', name), strip(counts), element('span', '', text))
    }
  }
})()
