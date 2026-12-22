// Example records only. Replace with your tool's data source.
const requests = [
  {name:'Example Boat A', slip:'C-12', received:'2026-12-18', status:'New'},
  {name:'Example Boat B', slip:'A-03', received:'2026-12-17', status:'Waiting'},
  {name:'Example Boat C', slip:'C-07', received:'2026-12-15', status:'Approved'},
  {name:'Example Boat D', slip:'B-21', received:'2026-12-14', status:'New'}
]
const kinds = {New:'', Waiting:'warn', Approved:'ok'}
const $ = selector => document.querySelector(selector)
const editor = $('#editor'), form = editor.querySelector('form')
let status = '', editing = null

const make = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}
const cell = (label, content) => {
  const td = make('td', {}, content)
  td.dataset.label = label
  return td
}
function render() {
  const text = $('#search').value.trim().toLowerCase()
  const shown = requests.filter(r => (!status || r.status === status) &&
    (r.name + ' ' + r.slip).toLowerCase().includes(text))
  $('#rows').replaceChildren(...shown.map(r => {
    const badge = make('span', {className:'wb-status', textContent:r.status})
    badge.dataset.kind = kinds[r.status]
    const name = make('th', {scope:'row'}, make('button', {className:'wb-link', textContent:r.name, onclick:() => edit(r)}))
    const day = new Date(r.received + 'T12:00').toLocaleDateString('en-US', {month:'short', day:'numeric'})
    return make('tr', {}, name, cell('Slip', r.slip), cell('Received', day), cell('Status', badge))
  }))
  $('#count').textContent = `${shown.length} of ${requests.length} requests`
  $('#empty').hidden = shown.length > 0
}
function edit(request) {
  editing = request
  $('#editor-title').textContent = request ? 'Update request' : 'New request'
  for (const key of ['name', 'slip', 'status']) form.elements[key].value = request?.[key] ?? (key === 'status' ? 'New' : '')
  editor.returnValue = ''
  editor.showModal()
}
editor.addEventListener('close', () => {
  if (editor.returnValue !== 'save') return
  const values = Object.fromEntries(new FormData(form))
  if (editing) Object.assign(editing, values)
  else requests.unshift({...values, received:new Date().toLocaleDateString('en-CA')})
  render()
})
$('#add').onclick = () => edit(null)
$('#search').oninput = render
$('#filter').onclick = e => {
  const button = e.target.closest('button')
  if (!button) return
  status = button.value
  for (const b of $('#filter').children) b.setAttribute('aria-pressed', b === button)
  render()
}
// One document, two sections. The address after # picks which to show.
function show() {
  const about = location.hash === '#about'
  $('#about').hidden = !about
  $('#requests').hidden = about
}
addEventListener('hashchange', show)
show()
render()
