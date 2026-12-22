// Design System owns the versioned values and validation. Drafts stay in this browser.
// Scope them to the current environment. Never interpret imported values as arbitrary CSS.
(() => {
  const stage = location.pathname.match(/^\/(?:woodblock|design-system)\/(development|staging)\//)?.[1] || 'production'
  const key = 'woodblock.design.v1.' + stage
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
  /* DESIGN_RULES */
  const defaults = Object.freeze(/* DESIGN_VALUES */)
  const schema = Object.fromEntries(Object.entries(rules).map(([k,[label,...range]])=>[k,[label,defaults[k],...range]]))
  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(key))
      if(validFile(data)) return data.values
    } catch {}
    return defaults
  }
  function apply(values) {
    const root = document.documentElement
    for(const [name,def] of Object.entries(schema)) {
      const value = values[name]
      root.style.setProperty('--wb-'+name, name==='font' ?
        ({System:'system-ui',Inter:'Inter,system-ui,sans-serif',Georgia:'Georgia,serif'})[value] :
        value+(def[5] || ''))
    }
    root.toggleAttribute('data-still', values.speed===0)
    window.dispatchEvent(new Event('designchange'))
  }
  function save(values) {
    if(!valid(values)) throw Error('Invalid preview settings')
    const clean = Object.fromEntries(Object.keys(schema).map(k=>[k,values[k]]))
    if(Object.keys(schema).every(k=>clean[k]===defaults[k])) localStorage.removeItem(key)
    else localStorage.setItem(key,JSON.stringify({version:1,values:clean}))
    apply(clean)
  }
  window.designSystem = {schema,defaults,read,save,local,stage,validFile}
  apply(read())
  addEventListener('storage',e=>{if(!e.key || e.key===key) apply(read())})
  addEventListener('pageshow',e=>{if(e.persisted) apply(read())})
})()
