// Design System owns the versioned values and validation. Drafts stay in this browser.
// Scope them to the current environment. Never interpret imported values as arbitrary CSS.
(() => {
  const stage = location.pathname.match(/^\/[a-z0-9-]+\/(development|staging)\//)?.[1] || 'production'
  const key = 'woodblock.design.v1.' + stage
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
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
    const palette = palettes.find(t=>accentOf(t)===values.accent)
    const type = themes.findIndex(t=>t.head===values.font)
    const family = families.find(t=>t.id===values.motion)
    const p = palettes.indexOf(palette)
    const base = themes.findIndex(t=>t.art==='town-tools')
    const t = tokens(p<0 ? base : p<themes.length ? p : p+1, type<0 ? base : type, base)
    const font = {System:'system-ui', Georgia:'Georgia,serif'}[values.font]
    const set = (name,value)=>root.style.setProperty('--wb-'+name, value)
    for(const [name,def] of Object.entries(schema)) set(name, values[name]+(def[5] || ''))
    set('font',font || t.body)
    set('head',font || t.head)
    set('weight',t.weight)
    set('tracking',t.tracking)
    set('label',font || t.label)
    set('ink',t.ink)
    set('surface',t.paper)
    set('on-action',t['on-accent'])
    set('interaction',family.ms+'ms')
    set('ease',ease)
    // WoodBlock navigation stays on white, including around night charts.
    const night = palette?.art==='soundings'
    set('navigation',night ? palette.colors[1] : values.accent)
    root.toggleAttribute('data-night',night)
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
  window.designSystem = {
    schema,defaults,read,save,local,stage,validFile,normalize,
    themes,families,duration,ease,paletteFor,tokens,palettes,accentOf,selection
  }
  apply(read())
  addEventListener('storage',e=>{if(!e.key || e.key===key) apply(read())})
  addEventListener('pageshow',e=>{if(e.persisted) apply(read())})
})()
