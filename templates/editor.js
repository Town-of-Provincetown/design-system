(() => {
  const ds=window.designSystem
  const $=id=>document.getElementById(id)
  const types=[
    ['Home','split','','Tool cards size independently of the introduction and updates. On phones the directory uses two columns.'],
    ['Tool home','columns','#/design-system','A tool’s introduction and feature tiles.'],
    ['Content','measure','about.html','Reading pages with sections and supporting navigation.'],
    ['Workspace','rail','#/design-system/kit','Interactive tools with an optional sidebar.'],
    ['Browse','rail','./browse/','Search a collection, narrow it with filters, and switch between cards and lists.']
  ]
  const names={'#08716c':'Teal','#864020':'Rust','#633795':'Violet'}
  for(const t of ds.palettes) names[ds.accentOf(t)] = t.name
  for(const t of ds.families) names[t.id] = t.name+' · '+t.ms+' ms'
  const direction = $('direction')
  ds.themes.forEach((t,i)=>direction.add(new Option(t.name,i)))
  direction.onchange=()=>{
    const i=Number(direction.value)
    commit({...ds.read(), ...ds.selection(i,i,i)})
  }
  const history=[]
  let frame=document.querySelector('iframe')
  new ResizeObserver(()=>{frame.style.transform='scale('+ $('screen').clientWidth/1280 +')'}).observe($('screen'))
  const status=text=>{$('status').textContent=text}
  function commit(next,remember=true){
    const previous=ds.read()
    try{ds.save(next)}catch{status('Could not save. Check browser storage or the settings file.');sync();return false}
    if(remember)history.push(previous)
    if(history.length>50)history.shift()
    sync()
    status($('diff-title').textContent)
    return true
  }
  function sync(){
    const values=ds.read()
    direction.value=ds.themes.findIndex((t,i)=>
      Object.entries(ds.selection(i,i,i)).every(([k,v])=>values[k]===v))
    for(const el of document.querySelectorAll('[data-key]')){
      const key=el.dataset.key
      el.value=values[key]
      if(el.type==='range')el.previousElementSibling.textContent=el.value+' '+ds.schema[key][5]
    }
    $('undo').disabled=!history.length
    const keys=Object.keys(ds.schema)
    const changed=keys.filter(k=>values[k]!==ds.defaults[k])
    $('diff-title').textContent=changed.length
      ? changed.length+' draft change'+(changed.length===1?'':'s')
      : 'Using shared defaults'
    $('comparison').replaceChildren(...(changed.length?changed:keys).map(k=>{
      const row=document.createElement('tr')
      const [label,,,,,unit='']=ds.schema[k]
      const format=v=>names[v]||String(v)+unit
      for(const text of [label,format(ds.defaults[k]),format(values[k])]){
        const cell=row.insertCell()
        cell.textContent=text
      }
      return row
    }))
  }
  function control(id){
    const [name,,min,max,step]=ds.schema[id]
    const label=document.createElement('label')
    label.textContent=name
    const options=Array.isArray(min)
    const field=document.createElement(options?'select':'input')
    field.dataset.key=id
    field.setAttribute('aria-label',name)
    if(options)label.classList.add('wb-field')
    if(options)for(const value of min)field.add(new Option(names[value]||value,value))
    else{
      Object.assign(field,{type:'range',min,max,step})
      label.append(document.createElement('output'))
    }
    let dragging=false
    field.oninput=()=>{
      if(commit({...ds.read(),[id]:options?field.value:field.valueAsNumber},!dragging))dragging=true
    }
    field.onchange=field.onblur=()=>{dragging=false}
    label.append(field)
    return label
  }
  $('spacing').append(...['sides','vertical','gap'].map(control))
  $('visual').append(...['accent','font','radius','motion','speed'].map(control))
  for(const [name,key,path,description] of types){
    const button=document.createElement('button')
    button.className='wb-button'
    button.textContent=name
    button.onclick=()=>{
      for(const el of $('types').children)el.setAttribute('aria-pressed',String(el===button))
      $('custom').textContent=name+' layout'
      $('layout').replaceChildren(control(key))
      $('description').textContent=description
      if(key==='split' || path==='./browse/')$('layout').append(control('columns'))
      const url=path.startsWith('./') ? new URL(path,location.href) : new URL('/woodblock/'+(ds.stage==='production'?'':ds.stage+'/')+path,location.origin)
      $('visit').href=url
      // Replace the example so switching previews never adds browser history.
      const next=frame.cloneNode(false)
      next.src=url
      frame.replaceWith(next)
      frame=next
      sync()
    }
    $('types').append(button)
  }
  $('types').firstElementChild.click()
  $('reset').onclick=()=>commit(ds.defaults)
  $('undo').onclick=()=>{const last=history.pop();if(last&&!commit(last,false))history.push(last)}
  $('export').onclick=()=>{
    const file=new Blob([JSON.stringify({version:1,values:ds.read()},null,2)],{type:'application/json'})
    const a=document.createElement('a')
    a.href=URL.createObjectURL(file);a.download='design-system.json';a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  $('import').onclick=()=>$('file').click()
  $('file').onchange=async()=>{
    const file=$('file').files[0]
    if(!file)return
    $('file').value=''
    try{
      if(file.size>16384)throw Error()
      const data=ds.normalize(JSON.parse(await file.text()))
      if(!ds.validFile(data)||Object.keys(data).length!==2||!commit(data.values))throw Error()
    }catch{status('Choose a valid WoodBlock design JSON file.')}
  }
  addEventListener('designchange',sync)
})()
