// The choice is kept only for this page visit. Changing chapters keeps the same controller.
(() => {
  const pane = document.getElementById('pane')
  const switches = [...pane.querySelectorAll('button[data-controller]')]
  let desktop = 'mac'
  function choose(kind) {
    if (kind === 'usb') desktop = 'windows'
    if (kind === 'apple') desktop = 'mac'
    for (const button of switches) {
      button.setAttribute('aria-pressed', String(kind === button.dataset.controller))
    }
    for (const text of pane.querySelectorAll('[data-for]')) {
      text.hidden = !text.dataset.for.split(' ').includes(kind)
    }
  }
  for (const button of switches) button.addEventListener('click', () => choose(button.dataset.controller))
  for (const link of pane.querySelectorAll('a[data-setup]')) link.addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return
    window.addEventListener('hashchange', () => {
      if (location.hash !== '#connect') return
      choose(link.dataset.setup)
      pane.scrollTop = 0
    }, {once:true})
  })
  choose('apple')

  // Preserve the computer choice across chapters. Explicit links from the Mac app
  // always open the intended provider, even after reading the Windows guide.
  function showDesktop() {
    const [page, variant, detail] = location.hash.slice(1).split('/')
    if (page !== 'tools' && page !== 'ai-usage') return
    const section = pane.querySelector('.chapter[aria-labelledby="' + page + '"]')
    if (variant === 'windows') choose('usb')
    // Both desktop platforms support Lite. Keep the last computer choice.
    if (['mac','codex','claude'].includes(variant)) choose('apple')
    const active = page === 'tools' && variant === 'lite' ? 'lite' : desktop
    for (const link of section.querySelectorAll('[data-system]')) {
      if (link.dataset.system === active) link.setAttribute('aria-current','true')
      else link.removeAttribute('aria-current')
    }
    for (const view of section.querySelectorAll('[data-desktop]')) {
      view.hidden = view.dataset.desktop !== active
    }
    const topic = variant === 'companion' ? variant : detail
    if (page === 'tools' && (topic === 'firmware' || topic === 'companion')) {
      const target = section.querySelector('[data-desktop]:not([hidden]) [data-topic="' + topic + '"]')
      if (target) {
        for (const lesson of target.parentElement.querySelectorAll('details.lesson')) lesson.open = lesson === target
      }
    }
    if (variant || page === 'ai-usage') pane.scrollTop = 0
  }
  showDesktop()
  window.addEventListener('hashchange', showDesktop)

  // Keep the selected tool and the beginning of its instructions in view.
  for (const info of pane.querySelectorAll('.instructions')) {
    info.addEventListener('toggle', () => {
      if (!info.open || location.hash !== '#downloads') return
      const box = info.closest('.utility').getBoundingClientRect()
      const frame = pane.getBoundingClientRect()
      if (box.bottom > frame.bottom || box.top < frame.top) pane.scrollTop += box.top - frame.top - 8
    })
  }

  const viewer = document.getElementById('visual')
  const title = viewer.querySelector('.title')
  const original = viewer.querySelector('a')
  const enlarged = viewer.querySelector('img')
  function display(event) {
    const link = event.target.closest('.capture a, .mode-shot')
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey ||
        event.button !== 0 || !viewer.showModal) return
    const picture = link.querySelector('img')
    if (!picture) return
    event.preventDefault()
    title.textContent = link.parentElement.querySelector('figcaption')?.textContent || picture.alt
    original.href = link.href
    enlarged.src = link.href
    enlarged.alt = picture.alt
    viewer.showModal()
  }
  pane.addEventListener('click', display)
  viewer.querySelector('button').addEventListener('click', () => viewer.close())
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return
    const rect = viewer.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) viewer.close()
  })
  window.addEventListener('hashchange', () => { if (viewer.open) viewer.close() })

  for (const group of pane.querySelectorAll('[data-steps]')) {
    const lessons = [...group.querySelectorAll(':scope > details')]
    for (const lesson of lessons) {
      lesson.addEventListener('toggle', () => {
        if (!lesson.open || !lesson.getClientRects().length) return
        const hasOthers = lessons.some(other => other !== lesson && other.open)
        for (const other of lessons) if (other !== lesson) other.open = false
        if (!hasOthers) return
        const top = lesson.getBoundingClientRect().top - pane.getBoundingClientRect().top
        if (top < 0 || top > pane.clientHeight * 0.66) pane.scrollTop += top - 8
      })
    }
  }
  if (location.protocol === 'file:') {
    for (const target of pane.querySelectorAll('a[href="simulator/"]')) target.href = 'simulator/index.html'
  }
})()

// Both editions share the same instructions. The provider is a local fragment.
;(() => {
  const guide = document.querySelector('.usage-guide[data-desktop="mac"]')
  if (!guide) return
  const pick = () => {
    const source = location.hash === '#ai-usage/claude' ? 'claude' : 'codex'
    for (const link of guide.querySelectorAll('[data-provider]')) {
      if (link.dataset.provider === source) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    }
    for (const item of guide.querySelectorAll('[data-instructions]')) {
      item.hidden = item.dataset.instructions !== source
      if (item.hidden) {
        const panel = item.querySelector('details')
        if (panel) panel.open = false
      }
    }
    for (const result of guide.querySelectorAll('.copy-result')) result.textContent = ''
  }
  pick()
  window.addEventListener('hashchange', pick)
  for (const button of guide.querySelectorAll('.copy-example')) {
    button.addEventListener('click', async () => {
      const code = button.parentElement.querySelector('pre code')
      const result = button.parentElement.querySelector('.copy-result')
      try {
        await navigator.clipboard.writeText(code.textContent)
        result.textContent = 'Copied'
      } catch {
        const range = document.createRange()
        range.selectNodeContents(code)
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        result.textContent = 'Text selected. Use Copy on your device.'
      }
    })
  }
})()
