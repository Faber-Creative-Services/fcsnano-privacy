const contents = document.querySelector('.contents')
const toggle = contents.querySelector('button')
const links = [...contents.querySelectorAll('a')]
const sections = links.map(link => document.getElementById(link.hash.slice(1)))

contents.classList.add('enhanced')
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'))
})

function reveal(target) {
  const panel = target.closest('details')
  if (panel) panel.open = true
}

for (const [index, link] of links.entries()) {
  link.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false')
    reveal(sections[index])
    sections[index].setAttribute('tabindex', '-1')
    sections[index].focus({preventScroll: true})
    sections[index].scrollIntoView()
  })
}
const destination = sections.find(section => '#' + section.id === location.hash)
if (destination) reveal(destination)

function markSection() {
  let active = sections[0]
  for (const section of sections) {
    if (section.getClientRects().length && section.getBoundingClientRect().top <= 56) active = section
  }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) active = sections.at(-1)
  for (const [index, link] of links.entries()) {
    if (sections[index] === active) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll', markSection, {passive: true})
window.addEventListener('resize', markSection)
markSection()
