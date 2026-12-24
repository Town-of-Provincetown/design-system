// Load with defer. Observe the tool's own values and selection state.
// Motion never determines a value, handles a click, or delays an update.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  // Initial checks and restored form state should be immediately legible.
  document.addEventListener('change', event => {
    const box = event.target
    if (box.matches('input[data-wb-check]'))
      box.toggleAttribute('data-wb-draw', box.checked && !reduced.matches)
  }, true)
  for (const value of document.querySelectorAll('[data-wb-reading]')) {
    let previous = value.textContent
    new MutationObserver(() => {
      const before = previous
      previous = value.textContent
      if (before === previous) return
      value.removeAttribute('data-wb-before')
      if (!before || !previous || reduced.matches || !value.getClientRects().length) return
      value.dataset.wbBefore = before
    }).observe(value, {childList:true, characterData:true, subtree:true})
    value.addEventListener('animationend', e => {
      if (e.animationName === 'wb-in') value.removeAttribute('data-wb-before')
    })
  }
  for (const group of document.querySelectorAll('[data-wb-slide]')) {
    const selected = () => group.querySelector(':scope > button[aria-pressed=true]')
    let current = selected()
    new MutationObserver(() => {
      const old = current
      current = selected()
      if (old === current) return
      old?.removeAttribute('data-wb-from')
      if (!old || !current || reduced.matches) return
      const a = old.getBoundingClientRect()
      const b = current.getBoundingClientRect()
      // Wrapped choices change immediately instead of crossing another row.
      if (!a.width || !b.width || Math.abs(a.top-b.top) > 2) return
      current.style.setProperty('--wb-from', (a.left-b.left+(a.width-b.width)/2)+'px')
      current.style.setProperty('--wb-scale', a.width/b.width)
      current.setAttribute('data-wb-from','')
    }).observe(group, {attributes:true, attributeFilter:['aria-pressed'], subtree:true})
  }
})()
