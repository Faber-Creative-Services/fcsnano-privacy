(() => {
  // Use only the public counting endpoint. Dashboard credentials never belong here.
  const endpoint = 'https://fcs.goatcounter.com/count'
  if (location.origin !== 'https://faber-creative-services.github.io') return

  // The simulator replaces window.fetch with its virtual device API after this script.
  const send = window.fetch.bind(window)
  const key = 'fcsnano.website.statistics.v1'
  const root = '/fcsnano-privacy/'
  const page = location.pathname.replace(/index\.html$/, '')
  const route = page.match(/^\/fcsnano-privacy\/(ct|fcs)\/(simulator\/)?$/)
  if (!route && page !== root) return

  function preference() {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }

  function count(path, event = false) {
    if (preference() !== 'allow') return
    const url = new URL(endpoint)
    url.searchParams.set('p', path)
    if (event) url.searchParams.set('e', '1')
    send(url, {
      mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer',
      cache: 'no-store', keepalive: true
    }).catch(() => {}) // A blocked request must never interrupt a download.
  }

  function trackDownload(event) {
    if (event.type === 'auxclick' && event.button !== 1) return
    const link = event.target.closest('a[data-download]')
    if (link) count(route[1] + '-download-' + link.dataset.download, true)
  }

  document.addEventListener('DOMContentLoaded', () => {
    const settings = document.getElementById('statistics-settings')
    const panel = document.createElement('aside')
    panel.className = 'site-statistics'
    panel.setAttribute('aria-labelledby', 'privacy-heading')
    panel.innerHTML = `
      <div>
        <strong id="privacy-heading">Cookies &amp; privacy</strong>
        <p>We use local storage to remember your choice and simulator settings.
          With your permission, GoatCounter counts page views and download clicks without cookies.</p>
      </div>
      <div class="privacy-actions">
        <button type="button" value="decline">Essential only</button>
        <button type="button" value="allow">Accept all</button>
      </div>`
    if (settings) {
      settings.append(panel)
    } else {
      const details = document.createElement('a')
      details.dataset.details = ''
      details.href = document.querySelector('[data-privacy]')?.href || root + '#website'
      details.textContent = 'Privacy details'
      panel.querySelector('p').append(' ', details)
      const close = document.createElement('button')
      close.type = 'button'
      close.className = 'privacy-close'
      close.setAttribute('aria-label', 'Close without accepting')
      close.textContent = '×'
      close.addEventListener('click', () => panel.remove())
      panel.append(close)
      document.body.append(panel)
    }

    let counted = false
    function update() {
      const choice = preference()
      panel.hidden = !settings && (choice === 'allow' || choice === 'decline')
      for (const button of panel.querySelectorAll('button[value]')) {
        button.setAttribute('aria-pressed', String(choice === button.value))
      }
      if (route && choice === 'allow' && !counted) {
        count(page)
        counted = true
      }
    }

    panel.addEventListener('click', event => {
      if (!event.target.matches('button[value]')) return
      try {
        localStorage.setItem(key, event.target.value)
      } catch {
        panel.querySelector('p').textContent = 'Could not save your choice. Statistics are off while storage is unavailable.'
        return
      }
      update()
    })
    window.addEventListener('storage', event => {
      if (event.key === key || event.key === null) update()
    })
    window.addEventListener('pageshow', update)
    if (route && !route[2]) {
      document.addEventListener('click', trackDownload)
      document.addEventListener('auxclick', trackDownload)
    }
    update()
  })
})()
