// Fill the Design System's own pages from the two records.
(async () => {
  const root = new URL('.', document.currentScript.src)
  const $ = s => document.querySelector(s)
  const make = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props)
    node.append(...children)
    return node
  }
  const list = names => new Intl.ListFormat('en', {type:'conjunction'}).format(names)

  const level = $('#level')
  if (level) $('#update').onclick = () => { level.textContent = level.textContent === '8.42' ? '8.47' : '8.42' }
  const crumb = $('#crumb')
  if (crumb) $('#turn').onclick = () => {
    const change = () => { crumb.textContent = crumb.textContent === 'Home' ? 'Rule Lab' : 'Home' }
    if (document.startViewTransition) document.startViewTransition(change)
    else change()
  }
  for (const group of document.querySelectorAll('[data-wb-slide]')) group.onclick = e => {
    if (e.target.tagName !== 'BUTTON') return
    for (const b of group.children) b.setAttribute('aria-pressed', b === e.target)
  }
  if ($('#motion')) {
    const speed = () => { $('#speed').textContent = designSystem.read().speed }
    const show = () => {
      const motion = location.hash.startsWith('#motion')
      $('#motion').hidden = !motion
      $('#home').hidden = motion
    }
    addEventListener('designchange', speed)
    addEventListener('hashchange', show)
    speed()
    show()
  }

  const [live, coverage] = await Promise.all(['live.json', 'coverage.json'].map(async name => (await fetch(new URL(name, root))).json()))
  for (const el of document.querySelectorAll('[data-used]')) el.textContent = list(live.parts[el.dataset.used] ?? ['no tool yet'])
  if (!$('#motion')) return
  $('#families').append(...designSystem.families.map(f => {
    const ramp = make('div', {className:'ramp', ariaHidden:'true'}, ...['action','core','light'].map(k => {
      const color = make('i')
      color.style.background = f[k]
      return color
    }))
    return make('div', {className:'wb-card'}, ramp, make('h3', {textContent:f.name}), make('p', {textContent:f.use}),
      make('p', {className:'wb-muted', textContent:list(live.families[f.id] ?? ['No tool yet'])}))
  }))
  const meter = (label, share) => {
    const bar = make('i', {ariaHidden:'true'})
    bar.style.setProperty('--share', share + '%')
    const cell = make('td', {}, make('span', {className:'meter'}, bar, make('b', {textContent:share + '%'})))
    cell.dataset.label = label
    return cell
  }
  $('#coverage').append(...coverage.tools.map(t => make('tr', {}, make('th', {scope:'row', textContent:t.name}),
    meter('Buttons, fields and tables', t.controls), meter('Everything on the page', t.look))))
  const day = new Date(coverage.measured + 'T12:00').toLocaleDateString('en-US', {dateStyle:'long'})
  $('#measured').textContent = `Measured on the live pages on ${day}. Charts, maps and drawings belong to each tool and aren’t counted.`
})()
