// The guide and simulator paths fix the edition. Only the two shared legal
// pages take their edition and return destination from the incoming link.
(() => {
  const root = new URL('../', document.currentScript.src)
  const {body} = document
  const page = body.dataset.sitePage
  const params = new URLSearchParams(location.search)
  const brand = body.dataset.brand || (params.get('brand') === 'ct' ? 'ct' : 'fcs')
  body.classList.add(brand)
  const index = root.protocol === 'file:' ? 'index.html' : ''
  const guide = new URL(brand + '/', root)
  const labels = {
    start: 'Getting started', connect: 'Connect a controller', menu: 'Device menu',
    modes: 'Display modes', pictures: 'Pictures', 'timeline-editor': 'Timeline editor',
    tools: 'Firmware & add-ons', 'ai-usage': 'AI Usage', more: 'Simulator & help'
  }
  const valid = id => Object.hasOwn(labels, id)
  let chapter = valid(params.get('chapter')) ? params.get('chapter') : 'start'
  const previous = params.get('from')
  const logo = brand === 'ct' ? ['ct.jpg', 'Creative Technology'] : ['fcs.png', 'Faber Creative Services']
  body.insertAdjacentHTML('afterbegin', `
    <header class="top"><div class="bar"><strong>FCSnano</strong>
      <nav class="tabs" aria-label="Main">
        <a data-tab="guide">Guide</a><a data-tab="simulator">Simulator</a><a data-tab="downloads">Downloads</a>
      </nav>
      <img class="brand-mark" src="${root}assets/${logo[0]}" alt="${logo[1]}">
    </div></header>`)
  body.insertAdjacentHTML('beforeend', `
    <footer class="foot"><div class="bottom"><span>FCSnano</span>
      <a data-privacy>Privacy</a><a data-imprint lang="de">Impressum</a>
      <a href="mailto:hello@faber-cs.com">Contact support</a>
    </div></footer>`)

  const pane = document.querySelector('#pane')
  const contents = document.querySelector('.contents')
  const picker = document.querySelector('#chapter')
  const positions = new Map()
  let current
  if (page === 'guide') {
    for (const [id, label] of Object.entries(labels)) {
      const link = document.createElement('a')
      link.href = '#' + id
      link.textContent = label
      contents.append(link)
      picker.add(new Option(label, id))
    }
    picker.addEventListener('change', () => { location.hash = picker.value })
  }

  function mark(link, active) {
    if (active) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }

  function render(event) {
    const fragment = location.hash.slice(1)
    const subpage = /^(tools\/(lite|companion|(mac|windows)(\/(firmware|companion))?)|ai-usage\/(codex|claude|windows|lite))$/.test(fragment)
    const hash = subpage ? fragment.split('/')[0] : fragment
    let active = page
    if (page === 'guide') {
      if (current) positions.set(current, pane.scrollTop)
      current = valid(hash) || hash === 'downloads' ? hash : 'start'
      const downloads = current === 'downloads'
      if (downloads) active = 'downloads'
      else chapter = current
      for (const section of pane.querySelectorAll('.chapter')) {
        section.hidden = section.getAttribute('aria-labelledby') !== current
      }
      for (const link of contents.querySelectorAll('a')) mark(link, link.hash === '#' + current)
      contents.hidden = picker.hidden = downloads
      picker.value = chapter
      pane.classList.toggle('solo', downloads)
      pane.scrollTop = positions.get(current) || 0
      if (event) document.getElementById(current).focus({preventScroll: true})
    } else if (page === 'privacy') {
      const section = document.getElementById(['website','contact','lite'].includes(hash) ? hash : 'app')
      section.open = true
      if (event) section.scrollIntoView({block: 'start'})
    }

    const context = chapter === 'start' ? '' : '?chapter=' + chapter
    const destinations = {
      guide: page === 'guide' ? '#' + chapter : guide + index + '#' + chapter,
      simulator: guide + 'simulator/' + index + context,
      downloads: page === 'guide' ? '#downloads' : guide + index + context + '#downloads'
    }
    for (const link of document.querySelectorAll('[data-tab]')) {
      const tab = link.dataset.tab
      link.href = destinations[tab]
      mark(link, active === tab)
    }
    const from = page === 'guide' || page === 'simulator' ? active :
      (previous === 'simulator' || previous === 'downloads' ? previous : 'guide')
    const query = '?' + new URLSearchParams({brand, from, chapter})
    document.querySelector('[data-privacy]').href = root + index + query + '#website'
    document.querySelector('[data-imprint]').href = root + 'impressum/' + index + query
    const details = document.querySelector('.site-statistics a[data-details]')
    if (details) details.href = document.querySelector('[data-privacy]').href
    const back = document.querySelector('[data-back]')
    if (back) {
      const target = page === 'simulator' ? 'guide' : from
      back.href = destinations[target]
      back.textContent = '← Back to ' + ({simulator:'Simulator', downloads:'Downloads'}[target] || labels[chapter])
    }
  }

  render()
  window.addEventListener('hashchange', render)
})()
