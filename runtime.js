// Design System owns the versioned values and validation. Drafts stay in this browser.
// Scope them to the current environment. Never interpret imported values as arbitrary CSS.
(() => {
  const stage = location.pathname.match(/^\/[a-z0-9-]+\/(development|staging)\//)?.[1] || 'production'
  const key = 'woodblock.design.v1.' + stage
  /* FOUNDATIONS */
  /* DESIGN_RULES */
  const defaults = Object.freeze(/* DESIGN_VALUES */)
  const schema = Object.fromEntries(Object.entries(rules).map(([k,[label,...range]])=>[k,[label,defaults[k],...range]]))
  function normalize(data) {
    // Earlier v1 exports have no interaction family.
    if(data?.version===1 && data.values && !Object.hasOwn(data.values,'motion'))
      return {...data, values:{...data.values, motion:defaults.motion}}
    return data
  }
  function read() {
    try {
      const data = normalize(JSON.parse(localStorage.getItem(key)))
      if(validFile(data)) return data.values
    } catch {}
    return defaults
  }
  function apply(values) {
    const root = document.documentElement
    const set = (name,value)=>root.style.setProperty('--wb-'+name, value)
    for(const [name,def] of Object.entries(schema)) set(name, values[name]+(def[5] || ''))
    set('font',{System:'system-ui', Georgia:'Georgia,serif'}[values.font] || '"'+values.font+'", sans-serif')
    for(const [name,value] of Object.entries(base)) set(name,value)
    set('interaction',families.find(t=>t.id===values.motion).ms+'ms')
    set('ease',ease)
    set('navigation',values.accent)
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
  window.designSystem = {schema,defaults,read,save,stage,validFile,normalize,families,palettes}
  apply(read())
  addEventListener('storage',e=>{if(!e.key || e.key===key) apply(read())})
  addEventListener('pageshow',e=>{if(e.persisted) apply(read())})
})()
