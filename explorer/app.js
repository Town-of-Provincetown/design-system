// IDs are stable deep links. Each entry names the production source behind its sample.
const studies = [
  [
    'chart',
    'pierkeeper',
    'Harbor chart',
    chart,
    'Select a mooring or filter by status. Compare inactive and expired rings in grayscale.',
    'web/src/map',
    '#0ea5e9',
  ],
  [
    'permit',
    'pierkeeper',
    'Permit renewal',
    permit,
    'Change the town color, confirm the vessel and try a sample payment.',
    'web/src/ui',
    '#0ea5e9',
  ],
  [
    'tracker',
    'pierkeeper',
    'Work tracker',
    tracker,
    'Open a row to complete a review. The proposed view reserves emphasis for overdue work and actions.',
    'web/src/tracker',
    '#c8197c',
  ],
  [
    'tokens',
    'design-system',
    'Color tokens',
    tokens,
    'Compare the original Water, Land and Services families with the proposed role tokens. Small text needs at least 4.5:1 contrast.',
    'tokens.css',
    '#1647cb',
  ],
  [
    'marks',
    'design-system',
    'Icon families',
    workshop,
    'Compare Water, Land and Services in three treatments. One ink tests each silhouette.',
    'identity.js',
    '#1647cb',
  ],
  [
    'parking',
    'design-system',
    'Parking checklist',
    parking,
    'Try the Services checklist and watch the completion count change.',
    'workshop.js',
    '#b2174b',
  ],
  [
    'pier',
    'macmillan',
    'MacMillan Pier',
    pier,
    'Choose a pier section and vary the tide. This simplified profile illustrates the digital twin’s inspection tools.',
    'src',
    '#007351',
  ],
  [
    'reader',
    'lex',
    'Lex reader',
    reader,
    'Browse sample sections, open a source and compare editions.',
    'prototype',
    '#1d3fb8',
  ],
  [
    'catalog',
    'data-catalog',
    'Catalog browser',
    catalog,
    'Follow a dataset to its source or open a study that uses it.',
    'browser',
    '#175ea8',
  ],
  [
    'regional',
    'data-catalog',
    'Regional forecast',
    () => graph('regional'),
    'Scrub the forecast to compare station readings and check the sample freshness window.',
    'browser/forecast',
    '#175ea8',
  ],
  [
    'portal',
    'tools',
    'Harbor Tools',
    portal,
    'Filter by task and open a related study.',
    'index.html',
    '#006d83',
  ],
  [
    'water',
    'tools',
    'Water Level',
    () => graph('water'),
    'Switch units and move the time slider to inspect a sample tide cycle.',
    'water-level',
    '#1d3fb8',
  ],
  [
    'forecast',
    'tools',
    'Harbormaster Forecast',
    () => graph('forecast'),
    'Select a measurement or scrub the forecast. Compare the two example models.',
    'harbormaster-forecast',
    '#006d83',
  ],
  [
    'models',
    'tools',
    'Forecast models',
    () => graph('models'),
    'Follow the solid and dashed lines to compare two forecasts at the same hour.',
    'harbormaster-forecast/models.html',
    '#006d83',
  ],
  [
    'wind',
    'tools',
    'Wind and Tide',
    () =>
      sample(
        'Legacy address',
        row(
          'Wind and Tide',
          'The original tool redirects to Harbormaster Forecast.',
          '<a href="#forecast">Follow sample redirect →</a>',
        ),
      ),
    'Try the old route without leaving this explorer.',
    'wind-and-tide',
    '#006d83',
  ],
  [
    'bid',
    'tools',
    'Bid Manager',
    bid,
    'Choose a solicitation, open its vendor question and reveal the sample addendum.',
    'bid-manager',
    '#1d3fb8',
  ],
  [
    'lean',
    'tools',
    'Lex Lean',
    lean,
    'Run two sample checks and inspect their traces.',
    'lex-lean',
    '#006d83',
  ],
  [
    'board',
    'tools',
    'Bigboard',
    () => release(false),
    'Filter the sample pipelines and trace a change through three environments.',
    'bigboard',
    '#175ea8',
  ],
  [
    'policy',
    '.github',
    'Release policy',
    () => release(true),
    'Compare the Town’s three release levels. This repository contains policy and workflows. The simulator is an explorer concept.',
    'CI-CD-standard.md',
    '#175ea8',
  ],
];
const $ = (s) => document.querySelector(s);
const repos = [...new Set(studies.map((s) => s[1]))];
let active;
function library() {
  const query = $('.library input').value.toLowerCase().trim();
  const matches = studies.filter(([id, repo, title]) =>
    [id, repo, title].join(' ').toLowerCase().includes(query),
  );
  $('#count').textContent = matches.length + ' studies';
  $('#catalog').innerHTML =
    repos
      .map((repo) => {
        const links = matches
          .filter((s) => s[1] === repo)
          .map(
            ([id, , title]) =>
              `<a href="#${id}" ${id === active[0] ? 'aria-current="page"' : ''}>${title}</a>`,
          )
          .join('');
        return links ? '<h4>' + repo + '</h4>' + links : '';
      })
      .join('') || '<p>No examples found.</p>';
}
$('#picker').innerHTML = repos
  .map(
    (repo) =>
      `<optgroup label="${repo}">${studies
        .filter((s) => s[1] === repo)
        .map(([id, , t]) => `<option value="${id}">${t}</option>`)
        .join('')}</optgroup>`,
  )
  .join('');
$('#picker').onchange = (e) => window.woodblock ? window.woodblock.visit('explorer/' + e.target.value) : (location.hash = e.target.value);
$('.library input').oninput = library;
function reset() {
  values = {};
  confirmed = paid = false;
  email = 'alex@example.com';
  tasks = structuredClone(seedTasks);
  scope = 'All work';
  item = filter = -1;
  chosen = 8;
  zoom = 1;
  bg = '#fbfcfb';
}
function route() {
  active = studies.find((s) => s[0] === location.hash.slice(1)) || studies[0];
  reset();
  library();
  $('#picker').value = active[0];
  render();
  window.scrollTo(0, 0);
}
function render() {
  const [id, repo, title, body, guide, path, accent] = active;
  const focus = document.activeElement;
  const controls = () => [...demo.querySelectorAll('button,select,input,a')];
  const index = controls().indexOf(focus);
  const action = old
    ? id === 'permit' || id === 'chart'
      ? brand
      : id === 'marks'
        ? families[values.family || 0].action
        : accent
    : token('action');
  const ink = townInk(brand);
  $('h1').textContent = title;
  document.title = title + ' · Design explorer';
  $('#guide').textContent = guide;
  $('#source').textContent = repo + ' / ' + path + '';
  $('#source').href =
    'https://github.com/Town-of-Provincetown/' +
    repo +
    (/\.[a-z]+$/.test(path) ? '/blob/' : '/tree/') +
    'production/' +
    path;
  document
    .querySelectorAll('.modes .group button')
    .forEach((b, i) => (b.ariaPressed = i ? !old : old));
  demo.classList.toggle('old', old);
  demo.style.setProperty('--brand', brand);
  demo.style.setProperty('--sample', action);
  demo.innerHTML = identity() + body();
  if ($('input[type=email]')) $('input[type=email]').value = email;
  if (index >= 0) {
    const next =
      controls().find((e) => e.outerHTML === focus.outerHTML) ||
      controls().find(
        (e) =>
          e.tagName === focus.tagName &&
          e.textContent === focus.textContent &&
          e.title === focus.title,
      ) ||
      controls()[index];
    next?.focus({ preventScroll: true });
  }
  $('.note').innerHTML =
    icon('M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18M12 11v5m0-9v1') +
    '<div>' +
    (old
      ? '<b>Current study.</b> Simplified from source patterns. Layouts and example colors are illustrative.'
      : '<b>Proposed system.</b> The town owns the banner. Chart magenta marks actions and important decisions.') +
    '</div>';
  const pairs = old
    ? [['Sample action', '#ffffff', action]]
    : [
        ['Town banner', ink, brand],
        ['Primary action', '#ffffff', action],
        ['Hover', '#ffffff', token('action-hover')],
        ['Pressed', '#ffffff', token('action-pressed')],
        ['Secondary text', token('text-secondary'), token('surface-card')],
      ];
  $('#pairs').innerHTML =
    pairs
      .map(
        ([name, fg, bg]) =>
          `<div class="sample between"><strong>${name}</strong><code style="background:${bg};color:${fg};padding:8px">${fg} on ${bg}</code>${contrast(fg, bg)}</div>`,
      )
      .join('') +
    '<p>Normal text · 4.5:1 minimum. Ratios use the original colors before grayscale.</p>';
  $('#download').hidden = old;
  $('#download').onclick = () => {
    const keys = [
      'action',
      'action-hover',
      'action-pressed',
      'on-action',
      'text-primary',
      'text-secondary',
      'text-muted',
      'surface-page',
      'surface-card',
      'border-default',
      'focus',
    ];
    const css =
      ':root {\n  --ppc-town: ' +
      brand +
      ';\n  --ppc-on-town: ' +
      ink +
      ';\n' +
      keys.map((k) => '  --ppc-' + k + ': ' + token(k) + ';').join('\n') +
      '\n}\n';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([css], { type: 'text/css' }));
    a.download = 'town-colors.css';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}
$('#reset').onclick = () => {
  brand = token('town');
  reset();
  render();
};
window.addEventListener('hashchange', route);
route();
