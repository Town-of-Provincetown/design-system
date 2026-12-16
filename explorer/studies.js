// Every scenario is local. No operational feed, applicant or repository is contacted.
let values = {};
function choose(k, v) {
  values[k] = v;
  render();
}
function choices(key, labels) {
  return (
    '<div class="group">' +
    labels
      .map(
        (l, i) =>
          `<button aria-pressed="${(values[key] ?? 0) === i}" onclick="choose('${key}',${i})">${l}</button>`,
      )
      .join('') +
    '</div>'
  );
}
function sample(title, body) {
  return `<div class="showcase"><h2>${title}</h2>${body}</div>`;
}
function row(title, detail, action = '') {
  return `<div class="studyrow"><div><strong>${title}</strong><p>${detail}</p></div>${action}</div>`;
}
function step(label, key, next) {
  return `<button class="primary" onclick="choose('${key}',${next})">${label}</button>`;
}
function slider(key, label, max, value) {
  return `<input aria-label="${label}" type="range" min="0" max="${max}" value="${value}" onchange="choose('${key}',Number(this.value))">`;
}
function graph(type) {
  const hour = values.hour ?? 8,
    series = values.series || 0;
  const fc = type === 'models',
    water = type === 'water';
  const labels = water
    ? ['Feet', 'Meters']
    : ['Water level', 'Wind', 'Waves', 'Pressure'];
  const unit = water ? ['ft', 'm'][series] : ['ft', 'kn', 'ft', 'hPa'][series];
  const read = (h, j = 0) => {
    const tide = 5 + 4 * Math.cos((h - 3) / 2) + 0.2 * Math.sin(h) + j * 0.5;
    return (
      water
        ? series
          ? tide * 0.3048
          : tide
        : [
            tide,
            11 + 6 * Math.sin(h / 5) + j,
            2 + Math.sin(h / 3) + j * 0.3,
            1012 + 4 * Math.cos(h / 5) + j,
          ][series]
    ).toFixed(1);
  };
  const vals = Array.from({ length: 25 }, (_, i) => +read(i)),
    low = Math.min(...vals),
    high = Math.max(...vals) + 2;
  const y = (v) => Math.round(182 - ((v - low) * 152) / (high - low)),
    x = (h) => 36 + 27 * h;
  const path = (j) =>
    vals.map((_, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(read(i, j))).join(' ');
  const time = ((hour % 24) + '').padStart(2, '0') + ':00 ET';
  return sample(
    {
      water: 'Water level · PVHM3',
      models: 'MacMillan Pier forecast models',
      forecast: 'Harbormaster Forecast',
      regional: 'Regional forecast and tide alignment',
    }[type],
    `<div class="between">${choices('series', labels)}<span class="badge">Simulated · ${time}</span></div>
<div class="art">${row((fc ? 'Model A · ' : '') + '<span class="metric">' + read(hour) + ' ' + unit + '</span>', water || !series ? 'Height above MLLW' : 'Harbor station', fc ? 'Model B · ' + read(hour, 1) + ' ' + unit : '')}
<svg viewBox="0 0 720 230" role="img" aria-label="24-hour example trend. Use the time slider for values.">
${[0, 6, 12, 18, 24].map((h) => `<path d="M${x(h)} 10V194" stroke="#d9e0e0"/><text x="${x(h)}" y="217" text-anchor="middle" font-size="17" fill="#3f5157">${h}h</text>`).join('')}
<path d="${path(0)}V192H36Z" fill="${old ? '#e8edff' : '#d2e4eb'}" opacity=".7"/>
<path d="${path(0)}" stroke="${old ? '#1d3fb8' : '#124963'}" fill="none" stroke-width="4"/>
${fc ? '<path d="' + path(1) + '" stroke="#79558e" fill="none" stroke-width="3" stroke-dasharray="9 5"/>' : ''}
<path d="M${x(hour)} 5V192" stroke="currentColor" stroke-dasharray="4 5"/><circle cx="${x(hour)}" cy="${y(read(hour))}" r="8" fill="var(--action)" stroke="white" stroke-width="3"/></svg>
${slider('hour', 'Forecast hour', 24, hour)}</div>
${type === 'regional' ? row('Feed freshness', hour > 16 ? '! Expired · Use an updated run' : '✓ Within the sample coverage window', choices('feed', ['Wind', 'Tide'])) + '<p>' + ['Wind run · 06:00 ET', 'Tide run · 05:45 ET'][values.feed || 0] + '</p>' : type === 'forecast' ? row('Wind at 10 m', readWind(hour) + ' kn · NW', '<a href="#models">Compare models →</a>') : water ? row('Next six hours', hour > 18 ? 'Partial window' : 'Full window', 'Peak ' + Math.max(...vals.slice(hour, hour + 7)).toFixed(1) + ' ' + unit) : row('Line key', 'Solid · Model A / Dashed · Model B', 'Difference ' + Math.abs(read(hour) - read(hour, 1)).toFixed(1) + ' ' + unit)}`,
  );
}
function readWind(h) {
  return (11 + 6 * Math.sin(h / 5)).toFixed(1);
}
function pier() {
  const zone = values.zone || 0,
    height = values.height ?? 4;
  return sample(
    'MacMillan Pier · section view',
    choices('zone', ['Approach', 'Mid-pier', 'Pier head']) +
      `<div class="art">
<svg viewBox="0 0 740 285" aria-label="Illustrative pier profile" role="img">
<rect width="740" height="285" fill="#eaf3f6"/><path d="M0 160L85 110L133 190L740 273V285H0Z" fill="#c9c8b7"/>
${Array.from({ length: 16 }, (_, i) => '<rect x="' + (68 + i * 40) + '" y="104" width="9" height="147" fill="#696357"/>').join('')}
<path d="M0 ${240 - height * 12}H740V285H0Z" fill="#498da8" opacity=".74"/>
${[0, 1, 2].map((i) => `<g fill="${zone === i ? 'var(--action)' : '#344b54'}"><rect x="${44 + i * 216}" y="90" width="214" height="22" rx="3"/><text x="${149 + i * 216}" y="68" text-anchor="middle" font-size="21">${zone === i ? '▼ ' : ''}${['Approach', 'Mid-pier', 'Pier head'][i]}</text></g>`).join('')}
<path d="M650 90V38L682 13L714 38V90Z" fill="#fff" stroke="#475764" stroke-width="4"/></svg>
${row('Simulated tide', height + ' ft · ' + (height >= 11 ? 'Water reaches the deck' : 'Below the deck'))}${slider('height', 'Tide height', 14, height)}</div>
${row(['Approach ramp', 'Deck supports', 'Terminal landing'][zone], values.inspect ? ['Check the ramp joint.', 'Review the bracing.', 'Inspect the landing edge.'][zone] : 'Illustrative inspection zone', step(values.inspect ? 'Hide note' : 'Inspect zone', 'inspect', !values.inspect))}`,
  );
}
function reader() {
  const chapter = values.chapter || 0;
  return sample(
    'Lex · Code reader',
    choices('chapter', ['Harbor', 'Access', 'Notices']) +
      `<div class="art">${row('§ ' + (chapter + 1) + ' · ' + ['Harbor records', 'Public access', 'Posted notices'][chapter], 'Example text · Unreviewed', step(values.source ? 'Hide source' : 'Show source', 'source', !values.source))}
<article class="panel" style="font:1.4rem/1.6 Georgia">${['The clerk keeps a register of seasonal moorings.', 'The public walkway remains open during posted hours.', 'The office posts schedule changes at the pier entrance.'][chapter]}</article>
${values.source ? row('Source comparison', 'Sample archive · page ' + (12 + chapter) + ' · No legal authority', choices('edition', ['Original', 'Revised'])) + '<p class="panel">' + (values.edition ? 'Revision adds a publication date.' : 'Original page has no publication date.') + '</p>' : ''}</div>`,
  );
}
function catalog() {
  const i = values.dataset || 0,
    tool = ['Water Level', 'MacMillan Pier', 'Harbormaster Forecast'][i];
  return sample(
    'Data Catalog Browser',
    choices('dataset', ['Tide station', 'Pier survey', 'Wind forecast']) +
      '<div class="art">' +
      row(
        ['PVHM3', 'Pier geometry', 'Wind at 10 m'][i],
        'Illustrative record · ' + ['Station', 'Survey', 'Model'][i],
        step(
          values.meta ? 'Hide lineage' : 'Trace source',
          'meta',
          !values.meta,
        ),
      ) +
      row(
        'Used by',
        tool,
        '<a href="#' + ['water', 'pier', 'forecast'][i] + '">Try mock →</a>',
      ) +
      (values.meta
        ? row(
            'Source → product',
            [
              'Gauge → water levels',
              'Survey → pier profile',
              'Weather model → wind series',
            ][i],
          ) + row('Units', ['Feet above MLLW', 'Meters', 'Knots'][i])
        : '') +
      '</div>',
  );
}
function release(policy) {
  const level = values.level || 0,
    phase = values.phase || 0;
  if (policy)
    return sample(
      'Release policy simulator',
      choices('level', ['Alpha', 'Beta', 'GA']) +
        '<div class=art>' +
        ['Development', 'Staging', 'Production']
          .map((stage, i) =>
            row(
              stage,
              [
                [
                  'Build and verify',
                  'Automatic after development',
                  'Automatic after staging',
                ],
                [
                  'Fast checks',
                  'Checked promotion PR',
                  'Agent may merge a checked PR',
                ],
                [
                  'Fast checks',
                  'Integration and migration checks',
                  'Human approval required',
                ],
              ][level][i],
              i === 0 || values.pass ? '✓ Eligible' : '— Waiting',
            ),
          )
          .join('') +
        '</div>' +
        step(
          values.pass ? 'Simulate failed checks' : 'Simulate passing checks',
          'pass',
          !values.pass,
        ) +
        '<p>Eligibility still requires the approvals shown. No deployment runs.</p>',
    );
  return sample(
    'Bigboard · Trace a change',
    choices('phase', ['All work', 'Needs attention']) +
      '<div class=art>' +
      ['design-system', 'tools', 'macmillan']
        .map((r, i) =>
          phase && i !== 1
            ? ''
            : row(
                r + ' #' + (72 + i),
                ['✓ Published', '! Staging failed', '◷ Verifying development'][
                  i
                ],
                step(
                  values.trace === i ? 'Close' : 'Trace change',
                  'trace',
                  values.trace === i ? -1 : i,
                ),
              ) +
              (values.trace === i
                ? row(
                    'Development → Staging → Production',
                    [
                      'Passed → Passed → Passed',
                      'Passed → Failed → Waiting',
                      'Running → Waiting → Waiting',
                    ][i],
                  )
                : ''),
        )
        .join('') +
      '</div>',
  );
}
function bid() {
  const lot = values.lot || 0,
    expanded = values.open;
  return sample(
    'Bid Manager',
    choices('lot', ['Pier lighting', 'Dock repairs']) +
      '<div class=art>' +
      row(
        'IFB–0' + (lot + 1),
        lot
          ? 'Dock repairs · Site visit pending'
          : 'Pier lighting · Questions open',
        step(
          expanded ? 'Close details' : 'View solicitation',
          'open',
          !expanded,
        ),
      ) +
      (expanded
        ? row(
            'Vendor question',
            lot ? 'Where do we meet?' : 'Is the fixture schedule available?',
            step('Show answer', 'answer', true),
          ) +
          (values.answer
            ? row(
                'Sample addendum',
                lot
                  ? 'Meet at the pier entrance.'
                  : 'See the lighting schedule in Appendix A.',
              )
            : '')
        : '') +
      '</div>',
  );
}
function lean() {
  const rule = values.rule || 0;
  return sample(
    'Lex Lean · Shellfish pilot',
    choices('rule', ['Permit record', 'Date range']) +
      '<div class=art>' +
      row(
        'Research example',
        'No harvest decision or legal advice',
        step('Check fixture', 'run', true),
      ) +
      row(
        'Sample input',
        rule ? 'Date outside the example range' : 'Permit field present',
        values.run ? (rule ? '! Unresolved' : '✓ Field found') : 'Waiting',
      ) +
      (values.run
        ? row(
            'Trace',
            rule
              ? 'Outside archived coverage. Review the source.'
              : 'The sample contains a permit reference.',
          )
        : '') +
      '</div>',
  );
}
function workshop() {
  const family = values.family || 0,
    mode = values.mode || 0;
  return sample(
    'Color & motion',
    choices(
      'family',
      families.map((f) => f.name),
    ) +
      '<div class=art><div style="max-width:230px;margin:24px auto">' +
      mark(family, mode, 'study') +
      '</div>' +
      row(families[family].example, families[family].note) +
      '</div>' +
      choices('mode', ['Luminous', 'Flat', 'One ink']),
  );
}
function parking() {
  return sample(
    'Parking permit study',
    '<p>Practice checklist · No official requirements</p><div class=art>' +
      ['Confirm address', 'Add a vehicle', 'Review details']
        .map((t, i) =>
          row(
            t,
            values[i] ? '✓ Complete' : 'Open',
            step(values[i] ? 'Undo' : 'Mark done', i, !values[i]),
          ),
        )
        .join('') +
      '</div><output>' +
      [0, 1, 2].filter((i) => values[i]).length +
      ' of 3 complete</output>',
  );
}
function portal() {
  return sample(
    'Harbor Tools',
    choices('category', ['All', 'Water', 'Land']) +
      '<div class=art>' +
      [
        ['water', 'Water Level'],
        ['forecast', 'Harbormaster Forecast'],
        ['pier', 'MacMillan Pier'],
      ]
        .map(([id, name], i) =>
          values.category && values.category !== (i === 2 ? 2 : 1)
            ? ''
            : row(
                name,
                i === 2 ? 'Land' : 'Water',
                '<a href="#' + id + '">Open study →</a>',
              ),
        )
        .join('') +
      '</div>',
  );
}
