const contents = document.querySelector('.contents')
const toggle = contents.querySelector('button')
const links = [...contents.querySelectorAll('a')]
const chapters = [...document.querySelectorAll('.chapter')]
const article = document.querySelector('article')

function selectChapter(moveFocus) {
  const active = chapters.find(chapter => '#' + chapter.getAttribute('aria-labelledby') === location.hash) || chapters[0]
  const id = active.getAttribute('aria-labelledby')
  for (const chapter of chapters) chapter.classList.toggle('inactive', chapter !== active)
  for (const link of links) {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  toggle.setAttribute('aria-expanded', 'false')
  article.scrollTop = 0
  if (moveFocus) {
    const heading = document.getElementById(id)
    heading.tabIndex = -1
    heading.focus({preventScroll: true})
    window.scrollTo(0, 0)
  }
}

contents.classList.add('enhanced')
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'))
})
contents.addEventListener('click', event => {
  if (event.target.closest('a')?.hash === location.hash) selectChapter(true)
})
window.addEventListener('hashchange', () => selectChapter(true))
selectChapter(false)
