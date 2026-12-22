const themes = [
  {
    name: 'Town Press',
    art: 'press',
    alt: 'A two-ink print of sails below the Pilgrim Monument and an orange sun.',
    desc: 'Warm paper, editorial type, and the texture of a local print shop.',
    colors: ['#103E38', '#598875', '#ED562E', '#E7D8B5', '#FBF5E6'],
    ink: 0,
    paper: 4,
    accent: 0,
    dot: 2,
    head: 'Newsreader',
    weight: 560,
    tracking: '-.046em',
    radius: 4,
    idea: 'Treat a town service like a well-edited public notice. Give the next step a strong headline and divide the details with fine rules.',
    keep: 'Use for resident letters, applications, and public notices. Use the serif for titles and keep forms in DM Sans.',
    watch:
      'Reserve vermilion for illustration. Small orange text on the cream paper is difficult to read.',
  },
  {
    name: 'Signal',
    art: 'signal',
    alt: 'A geometric Long Point Light in cobalt, yellow, and white, with a red pennant.',
    desc: 'Bold color and simple shapes inspired by waterfront wayfinding.',
    colors: ['#081D45', '#1646E8', '#FF572E', '#FFCF26', '#FFFFFF'],
    ink: 0,
    paper: 4,
    accent: 1,
    dot: 1,
    head: 'Archivo',
    weight: 815,
    tracking: '-.055em',
    radius: 12,
    idea: 'Make a short instruction as easy to spot as a sign at the pier. Use a heavy headline, one blue action, and plenty of space.',
    keep: 'Use for daily services and quick phone tasks. Keep the blue action in the same place as a person moves through a form.',
    watch:
      'Large fields of saturated color compete with alerts. Save yellow and orange for artwork and pair every status with words.',
  },
  {
    name: 'Soundings',
    art: 'soundings',
    alt: 'A conceptual night chart of the hook of Cape Cod with cyan depth contours and a plotted orange route.',
    desc: 'Fine chart lines, luminous data, and the precision of marine instruments.',
    colors: ['#091D30', '#154160', '#66F6D4', '#FF9850', '#E8F6F9'],
    ink: 4,
    paper: 0,
    accent: 2,
    dot: 2,
    head: 'Space Grotesk',
    weight: 620,
    tracking: '-.055em',
    radius: 2,
    idea: 'Put readings, time, and units in a stable grid. Use bright lines sparingly to guide the eye across the chart.',
    keep: 'Use for staff tools, water levels, and maps in dim light. Keep a text version of each plotted observation close by.',
    watch:
      'Test the dark background in full sun. Provide a light option before using this direction on the dock.',
  },
  {
    name: 'Town Tools',
    art: 'town-tools',
    alt: 'The Pilgrim Monument and Provincetown waterfront in blue linework from Lex.',
    desc: 'Compact Inter type, white panels, and blue actions drawn from Lex.',
    colors: ['#14181F', '#1D3FB8', '#DFE4EC', '#F6F7F9', '#FFFFFF'],
    ink: 0,
    paper: 4,
    accent: 1,
    dot: 1,
    extras: {
      bg: '#F6F7F9', surface: '#FFFFFF', 'surface-subtle': '#F1F3F7',
      mute: '#5B6472', border: '#DFE4EC', 'border-strong': '#C6CEDB',
      'primary-hover': '#163296', 'primary-tint': '#EEF2FC',
    },
    head: 'Inter',
    body: 'Inter',
    weight: 650,
    tracking: '-.035em',
    radius: 6,
    idea: 'Lex keeps the index, search, and reading pane close together. Fine borders separate records and blue marks the next action.',
    keep: 'Use for code libraries, bid lists, and permit reviews where staff scan many records and open one for detail.',
    watch: 'Check long titles and wrapped rows on a phone. Keep the selected record in view when returning from a detail page.',
  },
];
const icons = {
  heart:
    '<path d="M20.5 4.9a5.5 5.5 0 0 0-7.8 0l-.7.8-.8-.8a5.5 5.5 0 0 0-7.8 7.8l8.6 8.4 8.5-8.4a5.5 5.5 0 0 0 0-7.8Z"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  book: '<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  up: '<path d="M5 19 19 5M6 5h13v13"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  wave: '<path d="M2 6q5-3 10 0t10 0M2 12q5-3 10 0t10 0M2 18q5-3 10 0t10 0"/>',
};
const icon = (n) =>
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`;
const $ = (s) => document.querySelector(s),
  main = $('#main'),
  modal = $('#modal');
let memory = true;
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('ppc-' + key)) ?? fallback;
  } catch {
    memory = false;
    return fallback;
  }
}
function store(key, val) {
  try {
    localStorage.setItem('ppc-' + key, JSON.stringify(val));
  } catch {
    memory = false;
  }
}
function readMix() {
  const current = read('mix-v2', null);
  if (current) return current;
  // Before Town Tools, palette slots 3–6 held Auto, Water, Land and Services.
  const legacy = read('mix', null);
  if (!legacy) return [themes.length, 1, 1];
  if (legacy[0] >= 3) legacy[0] += 1;
  return legacy;
}
let saved = read('saved', []),
  notes = read('notes', ''),
  mix = readMix(),
  study = 0,
  metric = false,
  table = false,
  place = 0,
  step = 0;
const views = families.map((t) => t.example);
const art = (t) =>
  `<div class="art"><img src="assets/${t.art}.svg" alt="${t.alt}"></div>`;
function paletteFor(i) {
  if (i < themes.length) return themes[i];
  const auto = i === themes.length;
  const t = families[auto ? study : i - themes.length - 1];
  return {
    name: auto ? 'Auto · ' + t.name : t.name,
    colors: ['#152135', t.action, t.core, t.spark, t.light, '#FFFFFF'],
    ink: 0,
    accent: 1,
    dot: 2,
    paper: 5,
    watch: auto
      ? 'Switch apps to see the suggested palette for each one. Choose Water, Land, or Services to keep that palette across apps.'
      : 'Switch apps to try the same palette on a different task. Select Auto to follow each app’s suggested palette.',
  };
}
function tokens(p, f = p, s = p) {
  const t = paletteFor(p),
    h = themes[f],
    body = '"' + (h.body || 'DM Sans') + '", sans-serif',
    c = t.colors;
  return {
    ink: c[t.ink],
    paper: c[t.paper],
    accent: c[t.accent],
    dot: c[t.dot],
    'on-accent': c[t.paper],
    head: '"' + h.head + (f === 0 ? '", serif' : '", sans-serif'),
    weight: h.weight,
    tracking: h.tracking,
    radius: themes[s].radius + 'px',
    body,
    label: f === 2 ? '"IBM Plex Mono", monospace' : body,
    ...t.extras,
    ...Object.fromEntries(c.map((v, i) => ['color-' + (i + 1), v])),
  };
}
function vars(arr) {
  return Object.entries(tokens(...arr))
    .map(([k, v]) => '--' + k + ':' + v + ';')
    .join('');
}
const theme = (p, f = p, s = p) =>
  `data-palette="${p}" data-type="${f}" data-shape="${s}" style='${vars([p, f, s])}'`;
const colors = (t) =>
  `<div class="palette" aria-label="Color palette">${t.colors.map((c) => `<span class="sw" title="${c}" style="background:${c}"></span>`).join('')}</div>`;
const fav = (i) =>
  `<button class="fav" data-fav="${i}" aria-pressed="${saved.includes(i)}" aria-label="Save ${themes[i].name}">${icon('heart')}</button>`;
const kicker = (i) => `<div class="kicker">Direction 0${i + 1}</div>`;
function updateSaved() {
  $('#saved').innerHTML =
    icon('heart') + 'Saved <span>' + saved.length + '</span>';
  document
    .querySelectorAll('[data-fav]')
    .forEach((b) =>
      b.setAttribute('aria-pressed', saved.includes(+b.dataset.fav)),
    );
}
function intro(title, desc, extra = '') {
  return `<div class="intro" data-slot="heading"><div><h1>${title}</h1><p>${desc}</p></div>${extra}</div>`;
}
function board() {
  return (
    intro(
      'Visual directions',
      'Four starting points for Provincetown’s civic apps.',
      `<button class="guide" data-act="guide">${icon('book')}Charrette guide</button>`,
    ) +
    `<div class="grid">${themes
      .map(
        (t, i) => `<article class="card theme" ${theme(i)}>
 ${art(t)}<div class="body">${kicker(i)}<h2 class="title">${t.name}</h2><p class="desc">${t.desc}</p>${colors(t)}</div>
 <div class="cardfoot"><button class="explore" data-detail="${i}" aria-label="Explore ${t.name}">Explore direction ${icon('arrow')}</button>${fav(i)}</div>
 </article>`,
      )
      .join('')}</div>`
  );
}
function dialog(title, content, wide = false) {
  modal.className = wide ? 'wide' : '';
  modal.innerHTML =
    `<div class="spread modalbar"><h2 id="modal-title">${title}</h2><button class="close" data-act="close" aria-label="Close">${icon('close')}</button></div>` +
    content;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function detail(i) {
  const t = themes[i];
  dialog(
    'Direction 0' + (i + 1),
    `<div class="detail"><div class="theme" ${theme(i)}><div class="body">${art(t)}
 <div class="spread"><h3 class="title">${t.name}</h3>${fav(i)}</div><p class="desc">${t.idea}</p>
 <div class="actions"><a class="primary" href="#studies">See app studies ${icon('arrow')}</a><button class="secondary" data-use="${i}">Remix</button></div></div></div>
 <div class="specs stack">
 <div><h4 class="cap">Type</h4><div class="themed sampletype" ${theme(i)}>${t.head}</div><p>${t.body || 'DM Sans'} for text${i === 2 ? ' · IBM Plex Mono for labels' : ''}</p></div>
 <div><h4 class="cap">Palette</h4><div class="legend">${t.colors.map((c) => `<div><i style="background:${c}"></i>${c}</div>`).join('')}</div></div>
 <div><h4 class="cap">Where it works</h4><p>${t.keep}</p></div><div><h4 class="cap">Watch for</h4><p>${t.watch}</p></div>
 </div></div>`,
    true,
  );
}
function guide() {
  dialog(
    'Charrette guide',
    `<div class="pad stack">
 <p>Set aside 12 minutes. Work alone first, then compare picks with someone who uses the apps.</p>
 <section><h3>1. Choose a first impression · 2 min</h3><p>Which direction feels like Provincetown in February? Save it with the heart. Name one detail that makes it feel local.</p></section>
 <section><h3>2. Try a task · 5 min</h3><p>In App studies, read the next high tide, locate a pier stop, and find the permit requirements. Which screen slows you down?</p></section>
 <section><h3>3. Make one combination · 5 min</h3><p>In Mix &amp; match, change one choice at a time. Decide what should stay the same across all three apps.</p></section>
 <label style="display:block">Workshop notes<textarea id="notes" rows="4" placeholder="Keep…&#10;Change…&#10;Test next…"></textarea></label>
 <p>${memory ? 'Notes and picks are stored in this browser.' : 'Download your notes before closing this page.'}</p>
 <div class="actions"><button class="btn dark" data-act="notes">${icon('download')}Export notes</button><button class="btn" data-act="close">Done</button></div></div>`,
  );
  $('#notes').value = notes;
  $('#notes').oninput = (e) => {
    notes = e.target.value;
    store('notes', notes);
  };
}
function savedList() {
  dialog(
    'Saved directions',
    `<div class="pad stack">${saved.length ? saved.map((i) => `<div class="saveditem"><img alt="" src="assets/${themes[i].art}.svg"><button class="explore" data-detail="${i}">${themes[i].name}${icon('arrow')}</button>${fav(i)}</div>`).join('') : '<p>Use the heart on a direction to keep it here for discussion.</p>'}
 <div class="actions"><a href="#directions" class="btn">All directions</a><button class="btn dark" data-act="guide">Workshop notes</button></div></div>`,
  );
}
function download(name, content) {
  const url = URL.createObjectURL(
    new Blob([content], { type: 'text/plain;charset=utf-8' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function exportNotes() {
  download(
    'provincetown-charrette.txt',
    [
      'Provincetown Public Code · Design charrette',
      'Saved directions — ' +
        (saved.map((i) => themes[i].name).join(', ') || 'None'),
      'Icon treatment — ' + modes[mode],
      'Reduced motion — ' + (still ? 'yes' : 'no'),
      'Current mix',
      ...mix.map(
        (x, i) => ['Color', 'Type', 'Controls'][i] + ' — ' + paletteFor(x).name,
      ),
      '',
      notes,
    ].join('\n'),
  );
}
const seg = () =>
  `<div class="seg" role="group" aria-label="App study">${views.map((t, i) => `<button data-study="${i}" aria-pressed="${study === i}">${t}</button>`).join('')}</div>`;
const catalogMeta =
  typeof catalogPin !== 'undefined'
    ? {
        release_version: catalogPin.release_version,
        canonical_edition: catalogPin.canonical_edition,
        record_id: 'demo.workshop',
        synthetic: true,
      }
    : {
        release_version: 'v1.0.0',
        canonical_edition: '2026-12-14.1',
        record_id: 'demo.workshop',
        synthetic: true,
      };
const defaultExamples = [
  { study_domain: 'Water', label: '6 AM', value_ft: 0.86, series_kind: 'Observed', synthetic: true, is_official_requirement: false },
  { study_domain: 'Water', label: '8 AM', value_ft: 3.21, series_kind: 'Observed', synthetic: true, is_official_requirement: false },
  { study_domain: 'Water', label: '10 AM', value_ft: 8.42, series_kind: 'Observed', synthetic: true, is_official_requirement: false },
  { study_domain: 'Water', label: 'Noon', value_ft: 10.26, series_kind: 'Forecast', synthetic: true, is_official_requirement: false },
  { study_domain: 'Water', label: '2 PM', value_ft: 8.04, series_kind: 'Forecast', synthetic: true, is_official_requirement: false },
  { study_domain: 'Water', label: '4 PM', value_ft: 3.61, series_kind: 'Forecast', synthetic: true, is_official_requirement: false },
  { study_domain: 'Water', label: '6 PM', value_ft: 1.16, series_kind: 'Forecast', synthetic: true, is_official_requirement: false },
  { study_domain: 'Land', label: 'Town landing', description: 'At the shore end of the pier.', pos_top_pct: 20, pos_left_pct: 38, synthetic: true, is_official_requirement: false },
  { study_domain: 'Land', label: 'Harbor office', description: 'Halfway along the east side.', pos_top_pct: 44, pos_left_pct: 56, synthetic: true, is_official_requirement: false },
  { study_domain: 'Land', label: 'Ferry dock', description: 'At the outer end of the pier.', pos_top_pct: 84, pos_left_pct: 69, synthetic: true, is_official_requirement: false },
  { study_domain: 'Services', record_kind: 'permit_step', label: 'Check what you need', synthetic: true, is_official_requirement: false },
  { study_domain: 'Services', record_kind: 'permit_step', label: 'Add your vehicle', synthetic: true, is_official_requirement: false },
  { study_domain: 'Services', record_kind: 'permit_step', label: 'Review your request', synthetic: true, is_official_requirement: false },
  { study_domain: 'Services', record_kind: 'permit_requirement', label: 'Vehicle registration', synthetic: true, is_official_requirement: false },
  { study_domain: 'Services', record_kind: 'permit_requirement', label: 'Proof of residency', synthetic: true, is_official_requirement: false },
];
const activeExamples =
  typeof catalogExamples !== 'undefined' ? catalogExamples : defaultExamples;
const waterRows = activeExamples.filter((r) => r.study_domain === 'Water');
const landRows = activeExamples.filter((r) => r.study_domain === 'Land');
const serviceSteps = activeExamples
  .filter((r) => r.study_domain === 'Services' && r.record_kind === 'permit_step')
  .map((r) => r.label);
const serviceReqs = activeExamples
  .filter((r) => r.study_domain === 'Services' && r.record_kind === 'permit_requirement')
  .map((r) => r.label);
function readings() {
  const unit = metric ? 'm' : 'ft',
    val = (n) => (n * (metric ? 0.3048 : 1)).toFixed(2);
  const times = waterRows.map((r) => r.label);
  const data = waterRows.map((r) => r.value_ft);
  const current = waterRows[2].value_ft;
  const peak = waterRows[3].value_ft;
  return `<div class="spread"><div class="tag">Provincetown Harbor</div><button class="units" data-act="unit" aria-label="Switch to ${metric ? 'feet' : 'meters'}">${unit} ⇄</button></div>
 <h3 class="themed">Water level</h3>
 <div class="reading"><strong>${val(current)} <small>${unit}</small></strong><span>${icon('up')}Rising</span></div>
 <div class="caption">${waterRows[2].label} ET · Above mean lower low water</div>
 ${
   table
     ? `<table><thead><tr><th>Time (ET)</th><th>Level (${unit})</th><th>Series</th></tr></thead><tbody>${times.map((t, i) => `<tr><td>${t}</td><td>${val(data[i])}</td><td>${waterRows[i].series_kind}</td></tr>`).join('')}</tbody></table>`
     : `
 <div class="plot">
 <svg viewBox="0 0 330 135" role="img" aria-label="Observed level rises to ${val(current)} ${unit} at 10 AM. Forecast peak at noon.">
 <path d="M6 15H324M6 62H324M6 109H324M112 5V109" stroke="var(--hair)" fill="none"/>
 <path d="M6 102C46 102 69 62 112 37V109H6Z" fill="var(--accent)" opacity=".11"/>
 <g fill="none" stroke="var(--accent)" stroke-width="3"><path d="M6 102C46 102 69 62 112 37"/><path d="M112 37C131 25 146 21 165 21C234 21 252 99 324 99" stroke-dasharray="6 4"/></g>
 <circle cx="112" cy="37" r="6" fill="var(--accent)" stroke="var(--paper)" stroke-width="2.5"/>
 <g font-size="13" fill="currentColor"><text x="6" y="130">6 AM</text><text x="165" text-anchor="middle" y="130">Noon</text><text x="324" text-anchor="end" y="130">6 PM</text></g></svg>
 <div class="key"><span>Observed</span><span>Forecast</span></div></div>`
 }
 <div class="fact spread"><span>Next high tide</span><b>Noon · ${val(peak)} ${unit}</b></div>
 <button class="primary" data-act="table">${table ? 'View chart' : 'View readings'} ${icon('arrow')}</button>`;
}
const stops = landRows.map((r) => [
  r.label,
  r.description.startsWith('Fictional pier stop ')
    ? r.description.replace(/^Fictional pier stop /, '').replace(/ \(workshop\.js stops\[\d+\]\)\.$/, '.').replace(/^./, (c) => c.toUpperCase())
    : r.description,
]);
function pier() {
  return `<div class="tag">Provincetown Harbor</div><h3 class="themed">MacMillan Pier</h3>
 <div class="caption">Choose a stop on the diagram.</div>
 <div class="map">
 <svg viewBox="0 0 340 240" preserveAspectRatio="none" role="img" aria-label="Pier diagram. Landing at the top, office in the middle and ferry at the bottom.">
 <path d="M-5 0V86L44 65L48 70L97 57L107 68L128 54L185 46L221 31L242 37L300 25L337 36L350 23V0Z" fill="var(--ink)" opacity=".15"/>
 <path d="M0 60L155 23L284 -2M46 28L55 66M65 0L79 39M112 0L124 26M201 0L211 33M265 0L268 29M40 66L63 146L75 142L52 61M272 29L280 109L290 107L283 29" stroke="var(--paper)" fill="none" stroke-width="7"/>
 <path d="M128 42L185 212L255 193M154 117L196 103M168 159L127 172" stroke="var(--ink)" fill="none" stroke-width="15"/>
 <path d="M128 42L185 212L255 193M154 117L196 103M168 159L127 172" stroke="var(--paper)" fill="none" stroke-width="2" stroke-dasharray="5 5"/>
 <text x="16" y="215" font-size="13" fill="currentColor">Harbor</text></svg>
 ${stops.map(([n], i) => `<button data-place="${i}" style="top:${landRows[i].pos_top_pct}%;left:${landRows[i].pos_left_pct}%" aria-label="${n}" aria-pressed="${place === i}">${i + 1}</button>`).join('')}</div>
 <section class="fact"><b>${place + 1}. ${stops[place][0]}</b><p>${stops[place][1]}</p></section>
 <button class="primary" data-act="next">Next stop ${icon('arrow')}</button>`;
}
function permit() {
  const list = step ? serviceReqs : serviceSteps;
  return `<div class="tag">Resident services</div><h3 class="themed">Parking permit</h3>
 <div class="caption">${step ? 'Step 1 of 3' : 'Resident vehicle · Annual permit'}</div>
 <div class="formbody"><h4>${step ? 'What you’ll need' : 'How to apply'}</h4><p>${step ? 'Have these documents ready before you add your vehicle.' : 'You can apply for a permit in three steps.'}</p>
 ${list.map((s, i) => `<div class="item"><span>${step ? icon('check') : i + 1}</span>${s}</div>`).join('')}</div>
 <button class="primary" data-act="step">${step ? icon('back') + ' Back to overview' : 'Check requirements ' + icon('arrow')}</button>`;
}
function app(arr) {
  return `<div class="demo theme" ${theme(...arr)}>${[readings, pier, permit][study]()}</div>`;
}
function studies() {
  return (
    intro(
      'App studies',
      'Try the same task across all four directions.',
      seg(),
    ) +
    `<div class="grid">${themes.map((t, i) => `<section class="study theme" ${theme(i)}><div class="spread strip"><h2>${t.name}</h2>${fav(i)}</div>${app([i])}</section>`).join('')}</div>` +
    disclaimer()
  );
}
function disclaimer() {
  return `<p class="quiet disclaimer">Design study only. ${['Readings and times are illustrative.', 'The pier diagram and stops are fictional.', 'Requirements are examples. This form collects no information.'][study]} Changes appear in all previews.</p>`;
}
function mixer() {
  const auto = themes.length;
  const palettes = [...themes, paletteFor(auto), ...families];
  return (
    intro(
      'Mix & match',
      'Try any palette, typeface, and control shape on each app.',
      seg(),
    ) +
    `<div class="mixgrid"><section class="panel stack"><h2>Build a direction</h2>
 ${['Color palette', 'Typography', 'Control shape'].map((k, j) => `<label style="display:block">${k}<select data-mix="${j}">${(j === 0 ? palettes : themes).map((t, i) => `<option value="${i}" ${i === mix[j] ? 'selected' : ''}>${t.name}${j === 1 ? ' · ' + t.head : j === 2 ? ' · ' + t.radius + ' px' : ''}</option>`).join('')}</select></label>`).join('')}
 <div class="actions"><button class="btn dark" data-act="css">${icon('download')}Export CSS</button><button class="btn" data-act="reset">Reset</button></div></section>
 <div class="study">${app(mix)}</div>
 <div class="panel stack"><h2>Design notes</h2>
 <div><h3 class="cap">Colors</h3>${colors(paletteFor(mix[0]))}</div>
 <div><h3 class="cap">Contrast</h3><p>${contrast()} Text / background<br>${contrast(true)} Button label / fill</p></div>
 <div><h3 class="cap">Shared rules</h3><p>Keep units beside values. Pair icons with words. Allow at least 44 px for a tap. Use a 4 px spacing scale.</p></div>
 <div><h3 class="cap">Try next</h3><p>${paletteFor(mix[0]).watch}</p></div>
 <button class="btn" data-act="guide">${icon('book')}Workshop notes</button></div></div>
 <p class="quiet disclaimer">Sample content only. Your mix stays in this browser. CSS includes color, type, shape, and spacing variables.</p>`
  );
}
function contrast(button = false) {
  const t = tokens(...mix);
  function light(s) {
    return s
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16) / 255)
      .reduce(
        (n, v, i) =>
          n +
          [0.2126, 0.7152, 0.0722][i] *
            (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
        0,
      );
  }
  const a = light(button ? t.accent : t.ink),
    b = light(t.paper);
  return ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(1) + ':1';
}
function exportCSS() {
  const t = tokens(...mix);
  const css =
    '/* Provincetown Public Code — exploratory tokens\n   Palette, type, controls: ' +
    mix.map((i) => paletteFor(i).name).join(' / ') +
    '\n   Load the named typefaces separately. */\n:root {\n' +
    Object.entries({ ...t, target: '44px', space: '4px' })
      .map(([k, v]) => '  --ppc-' + k + ': ' + v + ';')
      .join('\n') +
    '\n}\n';
  download('provincetown-tokens.css', css);
}
function render() {
  const route = location.hash.slice(1);
  stopPlayer();
  const page = ['home', 'directions', 'studies', 'mix'].includes(route)
    ? route
    : 'motion';
  document.querySelectorAll('nav a').forEach((a) => {
    if (a.hash === '#' + page) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  main.innerHTML = {
    home: designHome,
    motion: motionBoard,
    directions: board,
    studies,
    mix: mixer,
  }[page]();
  if (page === 'motion') initPlayer();
  const family = families.findIndex((t) => t.id === route);
  if (family !== -1) markDetails(family);
  updateSaved();
}
let timer;
function notify(s) {
  clearTimeout(timer);
  $('#notice').innerText = s;
  $('#notice').className = 'visible';
  timer = setTimeout(() => ($('#notice').className = ''), 1600);
}
function refresh(el) {
  const key = ['act', 'study', 'place', 'mix'].find(
    (k) => el.dataset[k] !== undefined,
  );
  const sel = '[data-' + key + '="' + el.dataset[key] + '"]';
  const idx = Array.from(main.querySelectorAll(sel)).indexOf(el);
  const previous = $('.seg [aria-pressed="true"]')?.getBoundingClientRect();
  render();
  main.querySelectorAll(sel)[idx]?.focus({ preventScroll: true });
  if (still) return;
  if (key === 'study' && previous) {
    const active = $('.seg [aria-pressed="true"]');
    const delta = previous.x - active.getBoundingClientRect().x;
    const indicator = document.createElement('div');
    indicator.className = 'indicator';
    active.prepend(indicator);
    indicator.animate(
      [
        { transform: 'translateX(' + delta + 'px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 280, easing: ease },
    ).onfinish = () => indicator.remove();
  }
  const targets =
    key === 'study'
      ? '.demo'
      : ({
          unit: '.reading strong',
          step: '.formbody',
          table: '.plot,table',
          next: '.fact',
        }[el.dataset.act] ?? (key === 'place' ? '.fact' : null));
  if (targets)
    main.querySelectorAll(targets).forEach((n) =>
      n.animate([{ opacity: 0.25 }, { opacity: 1 }], {
        duration: 180,
        easing: ease,
      }),
    );
}
$('#saved').onclick = savedList;
modal.addEventListener('close', () => {
  if (families.some((t) => location.hash === '#' + t.id) && !modal.open)
    { history.replaceState(null, '', '#motion'); window.woodblock?.notify('motion', 'replace'); }
});
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    const b = modal.getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      modal.close();
  }
});
window.addEventListener('hashchange', () => {
  modal.close();
  render();
  window.scrollTo(0, 0);
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.mix !== undefined) {
    mix[+el.dataset.mix] = +el.value;
    store('mix-v2', mix);
    refresh(el);
  }
});
document.addEventListener('click', (e) => {
  const el = e.target.closest('button,a');
  if (!el) return;
  if (el.tagName === 'A') {
    modal.close();
    return;
  }
  const d = el.dataset;
  if ('saved' in d) return savedList();
  if ('detail' in d) return detail(+d.detail);
  if ('use' in d) {
    mix = Array(3).fill(+d.use);
    store('mix-v2', mix);
    modal.close();
    if (window.woodblock) window.woodblock.visit('mix');
    else location.hash = 'mix';
    return;
  }
  if ('fav' in d) {
    const i = +d.fav;
    saved = saved.includes(i) ? saved.filter((x) => x !== i) : [...saved, i];
    store('saved', saved);
    updateSaved();
    if (el.closest('.saveditem')) savedList();
    if (!modal.open)
      notify((saved.includes(i) ? 'Saved ' : 'Removed ') + themes[i].name);
    return;
  }
  if ('study' in d) study = +d.study;
  else if ('place' in d) place = +d.place;
  else
    switch (d.act) {
      case 'close':
        return modal.close();
      case 'guide':
        return guide();
      case 'notes':
        return exportNotes();
      case 'css':
        return exportCSS();
      case 'unit':
        metric = !metric;
        break;
      case 'table':
        table = !table;
        break;
      case 'next':
        place = (place + 1) % stops.length;
        break;
      case 'step':
        step = 1 - step;
        break;
      case 'reset':
        mix = [themes.length, 1, 1];
        store('mix-v2', mix);
        break;
      default:
        return;
    }
  refresh(el);
});
render();

function designHome() {
  return intro('Design System', 'Explore how Provincetown’s public tools look, move, and work.') +
    `<div class="workshop-home" data-slot="features">
      <a href="#motion">
        <svg viewBox="0 0 120 60"><circle cx="26" cy="30" r="24" fill="#203e60"/><circle cx="52" cy="30" r="24" fill="#087b78"/><circle cx="78" cy="30" r="24" fill="#e85137"/><path d="M58 30h40M78 10v40" stroke="#fff2da" stroke-width="2"/></svg>
        <h2>Color and Motion</h2><p>Try different color palettes and see how the Town’s symbols move.</p>
      </a>
      <a href="#directions">
        <svg viewBox="0 0 120 60"><path d="M2 30 48 5l46 25-46 25Z" fill="#194d4c"/><path d="M2 30h92L48 5Z" fill="#e85137"/><path d="M48 5v50L25 30Z" fill="#f8db9d"/></svg>
        <h2>Directions</h2><p>Compare four visual styles and save your favorites.</p>
      </a>
      <a href="#studies">
        <svg viewBox="0 0 120 60"><rect x="2" y="6" width="70" height="46" rx="4" fill="#203e60"/><path fill="#fae0c9" d="M8 14h58v30H8z"/><path d="M8 44 29 22l21 22" fill="#087b78"/><rect x="57" y="20" width="37" height="37" rx="4" fill="#e85137"/><circle cx="76" cy="38" r="10" fill="#fff2da"/></svg>
        <h2>App Studies</h2><p>Try the same task in each style, from reading tides to finding a permit.</p>
      </a>
      <a href="#mix">
        <svg viewBox="0 0 120 60"><path d="M2 11h95M2 30h95M2 49h95" stroke="#203e60" stroke-width="3"/><circle cx="25" cy="11" r="10" fill="#e85137"/><circle cx="76" cy="30" r="10" fill="#087b78"/><circle cx="47" cy="49" r="10" fill="#203e60"/></svg>
        <h2>Mix &amp; Match</h2><p>Combine colors, type, and shapes to build and export a custom theme.</p>
      </a>
      <a href="explorer/">
        <svg viewBox="0 0 120 60" aria-hidden="true"><path fill="#087b78" d="M2 6h22v22H2zM2 32h22v22H2zM28 32h22v22H28z"/><path fill="#e85137" d="M28 6h22v22H28z"/><path stroke="#203e60" stroke-width="9" d="m76 38 19 18"/><circle cx="63" cy="25" r="20" fill="#fff2da" stroke="#203e60" stroke-width="6"/><circle cx="63" cy="25" r="9" fill="#e85137"/></svg>
        <h2>Explorer</h2><p>Compare current and proposed designs in interactive examples.</p>
      </a>
      <a href="review/">
        <svg viewBox="0 0 120 60" aria-hidden="true"><rect x="2" y="5" width="74" height="46" rx="4" fill="#203e60"/><path fill="#fff2da" d="M8 13h62v31H8z"/><path stroke="#087b78" stroke-width="4" d="M14 21h36M14 29h24M14 37h18"/><rect x="58" y="13" width="38" height="44" rx="5" fill="#087b78"/><circle cx="77" cy="34" r="16" fill="#e85137"/><path fill="none" stroke="#fff2da" stroke-width="4" d="m68 34 6 6 12-13"/></svg>
        <h2>Review App Screens</h2><p>Browse captured screens from Town applications.</p>
      </a>
    </div>
    <div class="home-links">
      <a href="kit/"><strong>Tool Kit</strong><span>Build a new Town tool from shared layouts and controls.</span><span aria-hidden="true">→</span></a>
      <a href="templates/"><strong>Templates</strong><span>Edit page layouts, typography, color, and motion across WoodBlock.</span><span aria-hidden="true">→</span></a>
      <button type="button" data-saved><strong>Saved</strong><span>Revisit your favorite directions.</span>${icon('heart')}</button>
    </div>`;
}
