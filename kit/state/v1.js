// Optional extension to kit/v1/tool.js. Only the shell writes browser history.
const record = x => x && Object.getPrototypeOf(x) === Object.prototype
const token = x => typeof x === 'string' && /^[a-z][a-z0-9-]{0,39}$/.test(x)
const utc = x => /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(x) &&
  Number.isFinite(Date.parse(x)) && new Date(x).toISOString() === x.slice(0,-1) + '.000Z'

// Both peers install a trusted, local schema. Never learn fields from a message.
export function publicState(schema) {
  const fields = new Map(Object.entries(schema))
  function encode(view) {
    if (!record(view)) return null
    const params = new URLSearchParams()
    for (const key of Object.keys(view).sort()) {
      const value = view[key], allowed = fields.get(key)
      if (!token(key) || typeof value !== 'string') return null
      if (allowed === 'time') {
        if (value !== 'now' && !utc(value)) return null
      } else if (!token(value) || !Array.isArray(allowed) || !allowed.includes(value)) return null
      params.set(key, value)
    }
    const query = params.toString()
    return query.length <= 512 ? query : null
  }
  function decode(query) {
    if (typeof query !== 'string' || query.length > 512) return null
    const view = Object.fromEntries(new URLSearchParams(query))
    return encode(view) === query ? view : null
  }
  return {encode, decode}
}

function channel({tool, path}, peer, receive) {
  if (!peer || peer === window || !token(tool) || typeof path !== 'string' ||
      path.length > 160 || !/^[a-z0-9-]+(?:\/[a-z0-9-]+){0,2}$/i.test(path) ||
      location.origin === 'null') throw new TypeError('Invalid state endpoint')
  const common = {version:1, capability:'public-state-v1', tool, path}
  function listener(event) {
    if (event.origin !== location.origin || event.source !== peer) return
    const m = event.data
    if (!record(m) || !Object.keys(common).every(key => m[key] === common[key])) return
    const fields = {
      'state.probe':[], 'state.ready':[], 'state.apply':['request','query'],
      'state.ack':['request'], 'state.change':['request','query','mode']
    }
    if (typeof m.type !== 'string' || !Object.hasOwn(fields, m.type)) return
    const names = fields[m.type]
    if (Object.keys(m).length !== 5 + names.length || !names.every(k => Object.hasOwn(m,k))) return
    if (names.includes('request') && (typeof m.request !== 'string' || !/^[a-f0-9-]{36}$/.test(m.request))) return
    receive(m)
  }
  window.addEventListener('message', listener)
  return {
    send(type, data) { peer.postMessage({...common, type, ...data}, location.origin) },
    close() { window.removeEventListener('message', listener) }
  }
}

export function shellState(options) {
  const {frame, codec, commit, initial = ''} = options
  if (!codec.decode(initial)) throw new TypeError('Invalid initial view')
  let query = initial, connected = false, acknowledged = false, request
  function apply() {
    acknowledged = false
    request = crypto.randomUUID()
    link.send('state.apply', {request, query})
  }
  const link = channel(options, frame.contentWindow, m => {
    if (m.type === 'state.ready') {
      connected = true
      apply()
    } else if (connected && m.request === request) {
      if (m.type === 'state.ack') acknowledged = true
      if (m.type !== 'state.change' || !acknowledged) return
      if (['push','replace'].includes(m.mode) && codec.decode(m.query) && m.query !== query) {
        // A declined write restores the last committed view.
        if (commit(m.query, m.mode) !== false) query = m.query
      }
      apply()
    }
  })
  link.send('state.probe')
  return {
    close:link.close,
    ready:() => acknowledged,
    restore(next) {
      if (!codec.decode(next)) return false
      query = next
      if (connected) apply()
      return true
    }
  }
}

export function childState(options) {
  const {codec, render} = options
  if (window.parent === window || new URLSearchParams(location.search).get('embed') !== 'woodblock') return null
  let request, current, pending = false
  const link = channel(options, window.parent, m => {
    if (m.type === 'state.probe') link.send('state.ready')
    if (m.type !== 'state.apply') return
    const view = codec.decode(m.query)
    if (!view) return
    pending = true
    if (render(view) === false) return
    current = m.query
    request = m.request
    link.send('state.ack', {request})
    pending = false
  })
  link.send('state.ready')
  return {
    close:link.close,
    change(view, mode = 'push') {
      const query = codec.encode(view)
      if (!request || pending || query === null || query === current || !['push','replace'].includes(mode)) return false
      pending = true
      link.send('state.change', {request, query, mode})
      return true
    }
  }
}
