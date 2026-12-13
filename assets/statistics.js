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
    panel.setAttribute('aria-label', 'Optional website statistics')
    panel.innerHTML = `
      <span>Allow GoatCounter to count guide views, simulator visits and download clicks?
        <a href="${root}#website">Privacy details</a></span>
      <span><button type="button" value="allow">Allow</button>
        <button type="button" value="decline">Decline</button></span>`
    if (settings) settings.append(panel)
    else document.body.prepend(panel)

    let counted = false
    function update() {
      const choice = preference()
      panel.hidden = !settings && (choice === 'allow' || choice === 'decline')
      for (const button of panel.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(choice === button.value))
      }
      if (route && choice === 'allow' && !counted) {
        count(page)
        counted = true
      }
    }

    panel.addEventListener('click', event => {
      if (!event.target.matches('button')) return
      try {
        localStorage.setItem(key, event.target.value)
      } catch {
        panel.textContent = 'Browser storage is unavailable. Statistics are off.'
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
