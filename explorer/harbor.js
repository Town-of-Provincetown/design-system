const token = (name) =>
  getComputedStyle(document.documentElement)
    .getPropertyValue('--ppc-' + name)
    .trim()
    .toLowerCase();
let old = false,
  brand = token('town'),
  chosen = 8,
  filter = -1,
  zoom = 1,
  confirmed = false,
  paid = false,
  email = 'alex@example.com',
  item = -1,
  scope = 'All work',
  bg = '#fbfcfb';
const demo = document.querySelector('#demo'),
  icon = (d) =>
    '<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="' +
    d +
    '"/></svg>';
const names = [
    'Available',
    'Applied for',
    'Assigned',
    'Inactive',
    'Expired',
    'In grace',
    'Derelict',
  ],
  colors = [
    '#22c55e',
    '#f59e0b',
    '#2563eb',
    '#94a3b8',
    '#9ca3af',
    '#f97316',
    '#7c2d12',
  ],
  inks = [
    '#147249',
    '#955800',
    '#2057a4',
    '#455b64',
    '#455b64',
    '#994700',
    '#9d2822',
  ];
function marker(i) {
  let c = old ? colors[i] : inks[i],
    ring = '<circle cx="12" cy="12" r="7" fill="white"/>',
    dot = '<circle cx="12" cy="12" r="7" fill="currentColor"/>';
  return (
    '<svg width="24" height="24" viewBox="0 0 24 24" style="color:' +
    c +
    ';filter:drop-shadow(0 1px 1px #17363e22)" stroke="currentColor" stroke-width="2.3" fill="white" aria-hidden="true">' +
    (old
      ? [ring, dot, dot, ring, ring, ring + dot.replace('r="7"', 'r="3"'), dot][
          i
        ]
      : [
          ring,
          ring + '<path fill="currentColor" d="M12 5a7 7 0 0 0 0 14z"/>',
          dot,
          '<g stroke-dasharray="5 2.33">' + ring + '</g>',
          ring + '<path d="M7 17L17 7"/>',
          ring + '<circle cx="12" cy="12" r="2" fill="currentColor"/>',
          '<path d="M12 2L22 20H2Z" stroke-linejoin="round"/><path d="M12 8v6m0 1v2"/>',
        ][i]) +
    '</svg>'
  );
}
const spots = [
  [14, 51, 0],
  [27, 43, 2],
  [40, 33, 1],
  [56, 24, 0],
  [70, 19, 2],
  [22, 64, 3],
  [35, 56, 0],
  [48, 46, 2],
  [61, 38, 4],
  [76, 32, 5],
  [30, 78, 2],
  [44, 69, 1],
  [57, 59, 3],
  [71, 52, 0],
  [86, 45, 2],
  [49, 84, 5],
  [64, 74, 2],
  [78, 65, 6],
];
function chart() {
  let blocks = '',
    sound = '';
  for (let j = 0; j < 6; j++)
    for (let k = 0; k < 11; k++) {
      let x = k * 95 - 90 + (j % 2) * 26,
        y = j * 41 - 100;
      blocks +=
        '<rect x="' +
        x +
        '" y="' +
        y +
        '" width="88" height="34" rx="4" fill="#e4e6df"/>';
      for (let a = 0; a < 5; a++)
        blocks +=
          '<rect x="' +
          (x + 5 + a * 16) +
          '" y="' +
          (y + 5 + ((a * k) % 7)) +
          '" width="' +
          (9 + (a % 4)) +
          '" height="' +
          (12 + ((k * a) % 12)) +
          '" fill="#ced4cc"/>';
    }
  for (let i = 1; i < 55; i++)
    sound +=
      '<text x="' +
      ((i * 139) % 870) +
      '" y="' +
      (((i * 87) % 460) + 24) +
      '">' +
      (2 + (i % 11)) +
      '<tspan font-size="8" dy="2">' +
      (i % 9) +
      '</tspan></text>';
  let shore = 'M-40 236Q120 180 236 121T540 19L720 -50H-40Z';
  return `<div class=chart><div class=water><div class=sea style="transform:scale(${zoom});transform-origin:${spots[chosen][0]}% ${spots[chosen][1]}%"><svg viewBox="0 0 880 500" preserveAspectRatio="none" aria-hidden="true">
<defs><clipPath id=land><path d="${shore}"/></clipPath><pattern id="grid" width="110" height="100" patternUnits="userSpaceOnUse"><path d="M110 0H0V100" fill="none" stroke="#6d929d" opacity=".22"/></pattern></defs>
<rect width="880" height="500" fill="#f6f9f9"/><path d="M-10 510V-10H900V118Q821 172 719 228T464 350Q194 432 188 520Z" fill="#e4eff2" stroke="#b6d1dc"/>
<path d="M-10 415V-10H900Q780 96 608 172T250 290Q88 339 -10 415Z" fill="#d2e4eb" stroke="#a9c8d4"/>
<path d="M-10 320V-10H760Q484 101 218 206T-10 320Z" fill="#bdd9e3" stroke="#97becb"/>
<g fill="#577d8b" opacity=".62" font-size="12" font-style="italic">${sound}</g><rect width="880" height="500" fill="url(#grid)"/>
<path d="${shore}" fill="#fff" stroke="#a9b5a9" stroke-width="7"/><g clip-path="url(#land)"><g transform="rotate(-21 235 120)">${blocks}</g><path d="M-20 181L346 20L490 -22" stroke="#c1c6ba" stroke-width="14" fill="none"/><path d="M-20 181L346 20L490 -22" stroke="white" stroke-width="10" fill="none"/></g>
<g transform="translate(140 165) rotate(-24)" stroke="#798686" fill="#f9f8f1"><path d="M0 -6h12v88h-12zM-8 72h29v13h-29zM-40 -4h7v62h-7z"/><path d="M-57 15h24m-24 10h24m-24 10h24m-24 10h24"/></g>
<path d="M25 360Q325 199 517 150T820 60L856 255L632 417L278 466Z" fill="none" stroke="#577d8b" stroke-width="1.4" stroke-dasharray="7 6"/>
<text x="90" y="118" transform="rotate(-22 90 118)" fill="#56645f" font-size="13" letter-spacing="3">PROVINCETOWN</text><text x="405" y="465" font-family="Georgia" font-size="22" letter-spacing="3" font-style="italic" fill="#567785">Provincetown Harbor</text></svg>
${spots.map(([x, y, i], n) => (filter < 0 || filter === i ? `<button title="M-${101 + n} · ${names[i]}" aria-label="M-${101 + n} · ${names[i]}" class=mapbtn aria-pressed="${chosen === n}" style="left:${x}%;top:${y}%" onclick="chosen=${n};render()">${marker(i)}</button>` : '')).join('')}</div>
<div class="tag row">${icon('M12 2v20M5 9h14M3 14q9 15 18 0M10 4a2 2 0 1 0 4 0a2 2 0 1 0-4 0')} West mooring field</div><div class=scale>Illustrative chart</div><div class=zoom><button aria-label="Zoom in" onclick="zoom=1.45;render()" ${zoom > 1 ? 'disabled' : ''}>+</button><button aria-label="Zoom out" onclick="zoom=1;render()" ${zoom === 1 ? 'disabled' : ''}>−</button></div></div>
<aside><div class=between><h2>Moorings</h2><button class=badge onclick="filter=-1;zoom=1;render()">All 18</button></div><p>Filter by status or select a marker.</p><div class=legend>${names.map((s, i) => `<button class=row aria-pressed="${filter === i}" onclick="filter=filter===${i}?-1:${i};chosen=spots.findIndex(x=>x[2]===${i});zoom=1;render()">${marker(i)}${s}<span class=num>${spots.filter((x) => x[2] === i).length}</span></button>`).join('')}</div><div class=detail aria-live=polite><div class=tiny>Selected mooring</div><h3 class=row>M-${101 + chosen} <span class=badge>${marker(spots[chosen][2])}${names[spots[chosen][2]]}</span></h3></div></aside></div>`;
}
function lum(s) {
  return (
    0.05 +
    s
      .slice(1)
      .match(/../g)
      .reduce((sum, x, i) => {
        let v = parseInt(x, 16) / 255;
        return (
          sum +
          [0.2126, 0.7152, 0.0722][i] *
            (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        );
      }, 0)
  );
}
function townInk(color) {
  return lum(color) >= 0.225 ? '#000000' : '#ffffff';
}
function contrast(a, b) {
  let r = lum(a) / lum(b);
  r = Math.max(r, 1 / r);
  return (
    '<span class="badge ' +
    (r < 4.5 ? 'alert' : '') +
    '">' +
    r.toFixed(2) +
    ':1 · ' +
    (r < 4.5 ? 'Fail' : 'Pass') +
    '</span>'
  );
}
function town() {
  return `<label class=row>Town color <input type=color value="${brand}" onchange="brand=this.value;render()"><code>${brand}</code></label>`;
}
function permit() {
  return `<div class="panel split"><div>${old ? '<div class="tiny row"><span style="width:14px;height:14px;border-radius:50%;background:var(--brand)"></span>Provincetown Harbor</div>' : '<div class=tiny>Permit renewal</div>'}<h2>${paid ? 'Permit renewed' : 'Renew mooring permit'}</h2>
<dl><div><dt>Vessel</dt><dd>North Star</dd></div><div><dt>Mooring</dt><dd>M-103</dd></div><div><dt>Permit term</dt><dd>2027 season</dd></div><div><dt>Renewal fee</dt><dd>$240.00</dd></div></dl>
${paid ? '<p role=status>✓ Sample payment complete. No money changed hands.</p><div class=actions><button onclick="paid=confirmed=false;render()">Try again</button></div>' : `<form onsubmit="event.preventDefault();paid=true;render()"><label>Sample email<input type=email autocomplete=off required oninput="email=this.value"></label><label class=check><input type=checkbox ${confirmed ? 'checked' : ''} onchange="confirmed=this.checked;document.querySelector('.primary').disabled=!confirmed">I confirm the vessel and mooring.</label><div class=actions><button class=primary ${confirmed ? '' : 'disabled'}>Pay $240.00</button><span class=sub>Simulation only</span></div></form>`}</div>
<div><h3>Primary button states</h3><p>Change the town color and compare the button contrast.</p><div class="sample between">${old ? town() : 'Town banner ' + contrast(brand, townInk(brand))}</div><div class="sample between">White label ${contrast('#ffffff', old ? brand : token('action'))}</div><div class=stack>${['Default', 'Hover', 'Pressed', 'Focus', 'Disabled'].map((s, i) => `<div class=between>${s}<button inert class="primary ${['', 'hover', 'pressed', old ? '' : 'focus', 'disabled'][i]}">Pay $240.00</button></div>`).join('')}</div></div></div>`;
}
const seedTasks = [
  ['Review spring permit fees', 'In review', 'P1', 12],
  ['Update the dock inspection form', 'In progress', 'P1', 3],
  ['Publish the harbor notice', 'Ready', 'P2', 2],
  ['Check the waitlist export', 'In review', 'P2', 4],
  ['Archive seasonal permits', 'Done', 'P3', 1],
];
let tasks = structuredClone(seedTasks);
function tracker() {
  return `<div class=panel><div class=between><h2>Work tracker</h2><div class=group>${['All work', 'Needs review'].map((x) => `<button aria-pressed="${scope === x}" onclick="scope='${x}';item=-1;render()">${x}</button>`).join('')}</div></div><div class=board>${tasks.map(([title, state, p, d], i) => (scope === 'All work' || state === 'In review' ? `<button class=task aria-expanded="${item === i}" onclick="item=item===${i}?-1:${i};render()"><small>#${412 - i}</small><b>${title}</b><span class="badge ${state === 'In review' ? 'loud' : ''}">${{ 'In review': '◇', 'In progress': '◐', Ready: '○', Done: '✓' }[state]} ${state}</span><span class="badge ${p === 'P1' ? 'loud' : ''}">${p}</span><span class="badge ${d > 7 ? 'alert' : ''}">${d > 7 ? '! Late · ' : ''}${d}d</span></button>${item === i ? `<div class=detail style="padding:16px 6px 24px"><h3>${title}</h3><p>${d} days in this status. ${d > 7 ? 'The review limit is 7 days.' : ''}</p><div class=actions>${state === 'In review' ? `<button class="primary"  onclick="tasks[${i}][1]='Done';tasks[${i}][3]=0;item=-1;render()">Complete review</button>` : ''}<button onclick="item=-1;render()">Close</button></div></div>` : ''}` : '')).join('') || '<p>All reviews complete.</p>'}</div><div class="between sample"><span class=sub>Select a row to inspect it.</span><button onclick="tasks[0][1]=tasks[3][1]='In review';tasks[0][3]=12;tasks[3][3]=4;item=-1;render()">Reset sample</button></div></div>`;
}
function tokens() {
  const roles = old
    ? families.flatMap((f) =>
        ['action', 'core', 'light', 'spark'].map((k) => f.id + '-' + k),
      )
    : [
        'action',
        'action-hover',
        'action-pressed',
        'text-primary',
        'text-secondary',
        'text-muted',
        'focus',
        'border-default',
        'surface-page',
        'surface-card',
      ];
  const rows = roles.map((role) => [role, token(role)]);
  return `<div class=panel><div class=between><h2>Contrast checker</h2><select aria-label="Surface" onchange="bg=this.value;render()">${Object.entries(
    {
      '#fbfcfb': 'Paper',
      '#edf0ef': 'Fog',
      '#d2e4eb': 'Shoal',
      '#ffffff': 'White',
    },
  )
    .map(
      ([v, t]) =>
        `<option value="${v}" ${bg === v ? 'selected' : ''}>${t} · ${v}</option>`,
    )
    .join(
      '',
    )}</select></div><p>Each swatch is tested as normal text on the selected surface. Keep low-contrast colors for artwork and backgrounds.</p><div class=grid>${rows.map(([n, c]) => `<div style="background:${bg};padding:18px;border:1px solid var(--line);border-radius:12px"><div class=between><b>${n}</b>${contrast(c, bg)}</div><div class="row" style="margin-top:18px"><i class=sw style="background:${c}"></i><span style="color:${c}">Mooring M-103</span><code style="margin-left:auto">${c}</code></div></div>`).join('')}</div></div>`;
}
function identity() {
  const ink = townInk(brand);
  demo.style.setProperty('--on-town', ink);
  return old
    ? ''
    : `<div class="town between"><strong class=row>${icon('M12 2v17M5 9h14M3 14q9 15 18 0M10 4a2 2 0 1 0 4 0a2 2 0 1 0-4 0M2 21q2-2 5 0t5 0t5 0t5 0')}${active[1] === 'pierkeeper' ? 'Provincetown Harbor' : 'Town of Provincetown'}</strong>${town()}</div>`;
}
