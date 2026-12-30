// WoodBlock tool kit v1. Connects any Town tool to the WoodBlock shell.
//
//   <script src="/design-system/kit/v1/tool.js" data-tool="my-tool"
//           data-section="home" data-views="list map"></script>
//
// data-tool     The ID in woodblock.json and in WoodBlock's tools.json.
// data-section  The section this document shows. Defaults to home.
// data-views    Other sections shown by this same document, chosen by #hash.
//
// data-opens-in="woodblock"  Opens WoodBlock at the same section when a person
//               opens this page by itself. Leave it out to keep the page.
//
// Links to another section keep a normal href for standalone use and add
// data-section="map" for use inside the shell.
//
// ?embed=woodblock is for the shell only. Another site, such as Notion, frames
// the page with ?embed=page: the same look, with no messages to the shell.
(() => {
  const script = document.currentScript
  const params = new URLSearchParams(location.search)
  const embed = params.get('embed')
  const embedded = embed === 'woodblock'
  const valid = path => typeof path === 'string' && path.length <= 2000 &&
    /^[a-z0-9-]+(?:\/[a-z0-9-]+){0,2}$/i.test(path)

  if (embedded || embed === 'page') {
    const root = document.documentElement
    root.dataset.embed = embed
    root.style.colorScheme = 'only light'
    const hide = document.createElement('style')
    hide.textContent = 'html[data-embed] [data-standalone]{display:none!important}'
    const shared = document.createElement('link')
    shared.rel = 'stylesheet'
    shared.href = new URL('../../shared.css', script.src).href
    document.head.append(hide, shared)
  }

  // route() names the current screen. go(path) shows another one in this
  // document without adding browser history, or returns false if it cannot.
  // follow(url) can name the section for a link without data-section.
  function connect({id, route, go, follow = () => null}) {
    if (!embedded) return
    const origin = location.origin
    const send = (type, fields = {}) => {
      if (parent !== window) parent.postMessage({version:1, tool:id, type, ...fields}, origin)
    }
    const notify = (path, mode = 'push') => { if (valid(path)) send('tool.location', {path, mode}) }
    // A screen in this document changes at once. Another document waits for
    // the shell, which loads it in a fresh frame.
    const visit = path => {
      if (!valid(path)) return
      go(path)
      notify(path)
    }
    window.woodblock = {visit, notify}

    document.addEventListener('click', e => {
      const a = e.target.closest?.('a[href]')
      if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      if (a.hasAttribute('download') || (a.target && a.target !== '_self')) return
      const url = new URL(a.href)
      const path = a.dataset.section || follow(url)
      if (path) {
        e.preventDefault()
        visit(path)
      } else if (/^https?:$/.test(url.protocol) &&
          (url.origin !== origin || url.pathname !== location.pathname)) {
        // Another site or tool belongs in the whole window, not in this frame.
        a.target = '_top'
      }
    }, true)
    for (const event of ['pointerdown', 'focusin']) {
      document.addEventListener(event, () => send('tool.interact'), true)
    }
    document.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        send('tool.shortcut', {action:'search'})
      }
    }, true)
    window.addEventListener('message', e => {
      const m = e.data
      if (parent === window || e.source !== parent || e.origin !== origin ||
          m?.version !== 1 || m.tool !== id || m.type !== 'tool.navigate' ||
          !valid(m.path) || !Number.isSafeInteger(m.request)) return
      if (go(m.path) === false) return
      send('tool.location', {path:route(), mode:'ack', request:m.request})
    })
    const ready = () => send('tool.ready', {path:route()})
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready)
    else ready()
  }

  // Change the hash without adding browser history. The shell owns history.
  function replaceHash(hash) {
    const next = hash ? '#' + hash : ''
    if (next === location.hash) return
    history.replaceState(history.state, '', location.pathname + location.search + next)
    window.dispatchEvent(new Event('hashchange'))
  }

  window.woodblockKit = {embedded, valid, connect, replaceHash}

  const id = script.dataset.tool
  if (!id) return
  const section = script.dataset.section || 'home'
  const views = (script.dataset.views || '').split(/\s+/).filter(Boolean)
  const route = () => {
    const hash = location.hash.slice(1)
    // A hash the shell cannot carry, such as map coordinates, is private.
    if (!valid(hash)) return section
    if (section !== 'home') return valid(section + '/' + hash) ? section + '/' + hash : section
    return views.includes(hash.split('/')[0]) ? hash : section
  }
  const go = path => {
    const [first, ...detail] = path.split('/')
    if (first !== section && !views.includes(first)) return false
    if (path !== route()) replaceHash(first === section ? detail.join('/') : path)
    return true
  }
  // Only a published page that a person opened by itself moves. A framed page,
  // a preview copy, a downloaded file and a local server all stay.
  if (script.dataset.opensIn === 'woodblock' && !embed && window.top === window &&
      location.hostname === 'town-of-provincetown.github.io' &&
      !/\/(?:staging|development)\//.test(location.pathname)) {
    const path = route()
    location.replace('/woodblock/#/' + id + (path === 'home' ? '' : '/' + path))
    return
  }
  // Let an in-page link such as #map work without extra markup.
  const follow = url => {
    const hash = url.hash.slice(1)
    if (url.origin !== location.origin || url.pathname !== location.pathname || !valid(hash)) return null
    const first = hash.split('/')[0]
    return first === section || views.includes(first) ? hash : null
  }
  connect({id, route, go, follow})
})()
