// Color roles are hand-picked. Only "action" carries small text on white.
const families = [
  {
    id: 'water',
    name: 'Water',
    icon: 'water',
    example: 'Water level',
    motion: 'change',
    ms: 180,
    action: '#1647CB',
    core: '#1955FF',
    light: '#50ECFF',
    spark: '#7664FF',
    note: 'One swell travels across the surface. Its movement fades with depth, from cyan to cobalt.',
  },
  {
    id: 'land',
    name: 'Land',
    icon: 'pier',
    example: 'Pier map',
    motion: 'slide',
    ms: 280,
    action: '#007351',
    core: '#00AB78',
    light: '#C8F952',
    spark: '#00DBCD',
    note: 'Two folds open around the pier. The pin lands where sea green meets chartreuse.',
  },
  {
    id: 'services',
    name: 'Services',
    icon: 'parking',
    example: 'Parking permit',
    motion: 'check',
    ms: 360,
    action: '#B2174B',
    core: '#F02665',
    light: '#FFBC39',
    spark: '#FF6346',
    note: 'Two tickets turn apart. A white P appears across the overlap of rose and tangerine.',
  },
];
const modes = ['Luminous', 'Flat', 'One ink'];
const duration = 1200;

const ease = 'cubic-bezier(.2,.72,.16,1)';
function colorVars(i, m) {
  const c = families[i],
    mono = m === 2;
  return `--action:${mono ? '#202220' : c.action};--core:${mono ? '#202220' : c.core};--light:${mono ? '#bbb' : m === 1 ? c.core : c.light};--spark:${mono ? '#202220' : m === 1 ? c.action : c.spark};`;
}
// Sample one travelling wave at three depths. All contours share the same
// phase. Deeper water moves less, so the base of the mark stays grounded.
function waterContours(progress, cloud) {
  const cycle = progress === 1 ? 0 : progress;
  // Start and end at rest. Keep the crest speed constant through the middle.
  const ramp = 0.15;
  const t = Math.min(cycle, 1 - cycle);
  const distance =
    (t < ramp ? (t * t) / (2 * ramp) : t - ramp / 2) / (1 - ramp);
  const phase = 2 * Math.PI * (cycle <= 0.5 ? distance : 1 - distance);
  const k = (2 * Math.PI) / 182;
  const bands = cloud
    ? [
        [107, 16],
        [136, 11],
        [164, 6],
      ]
    : [
        [69, 21],
        [114, 14],
        [155, 8],
      ];
  return bands.map(([level, height], index) => {
    function sample(x) {
      const angle = k * (x - 64) - phase;
      const y = level - height * (Math.cos(angle) + 0.16 * Math.cos(2 * angle));
      const slope = height * k * (Math.sin(angle) + 0.32 * Math.sin(2 * angle));
      return [y, slope];
    }
    // Cubic Hermite segments preserve the tangent through every join.
    const n = (v) => +v.toFixed(2);
    const rounded = index === 0;
    const left = rounded ? 25 : 7;
    const right = 224 - left;
    const step = (right - left) / 10;
    let [y, slope] = sample(left);
    let path = rounded
      ? 'M16 ' + n(y + 10) + 'Q16 ' + n(y - 9 * slope) + ' 25 ' + n(y)
      : 'M7 ' + n(y);
    for (let j = 1; j <= 10; j++) {
      const x = left + step * j;
      const [next, tangent] = sample(x);
      path +=
        'C' +
        [
          n(x - (step * 2) / 3),
          n(y + (step * slope) / 3),
          n(x - step / 3),
          n(next - (step * tangent) / 3),
          n(x),
          n(next),
        ].join(' ');
      y = next;
      slope = tangent;
    }
    if (rounded) path += 'Q208 ' + n(y + 9 * slope) + ' 208 ' + n(y + 10);
    return path + 'V215H' + (rounded ? 16 : 7) + 'Z';
  });
}

function mark(i, m = 0, prefix = 'ppc', cloud = true) {
  const t = families[i],
    one = m === 2,
    ink = '#202220';
  const id = prefix + t.icon;
  let defs = '';
  function paint(key, colors, flat = 0, dir = 'x1="0" y1="1" x2=".8" y2="0"') {
    if (one) return ink;
    if (m === 1) return colors[flat];
    defs +=
      '<linearGradient id="' +
      id +
      key +
      '" ' +
      dir +
      '>' +
      colors
        .map(
          (c, k) =>
            `<stop offset="${k / (colors.length - 1)}" stop-color="${c}"/>`,
        )
        .join('') +
      '</linearGradient>';
    return 'url(#' + id + key + ')';
  }
  const edge = one
    ? 'stroke="white" stroke-width="5" stroke-linejoin="round"'
    : '';
  const across = 'x1="0" y1="0" x2="1" y2=".4"';
  let art;
  if (i === 0) {
    const sky = cloud
      ? `<path d="M106 76a18 18 0 0 1 0-36h1a29 29 0 0 1 56-4a20 20 0 0 1 1 40Z" fill="${paint('cloud', ['#6FA7FA', '#BCEFFF', '#78CFFF'], 0)}"/>`
      : '';
    defs += `<clipPath id="${id}basin"><path d="M16 15H208V113C208 165 166 204 112 204S16 165 16 113Z"/></clipPath>`;
    const fills = [
      paint('surface', ['#0084FA', '#00BEFF', t.light, '#00AAFF'], 1, across),
      paint('middle', ['#303BFF', t.core, '#008BFF', '#04DAFC'], 1, across),
      paint('deep', ['#5038E9', '#172DDB', '#145CFF'], 0, across),
    ];
    const bands = waterContours(1, cloud)
      .map(
        (d, j) =>
          `<path data-part="water${j}" d="${d}" fill="${fills[j]}" ${j === 0 ? '' : edge}/>`,
      )
      .join('');
    art = `${sky}<g clip-path="url(#${id}basin)">${bands}</g>`;
  } else if (i === 1) {
    art = `<g data-part="fold"><path d="M81 52L144 78V203L81 177Z" fill="${paint('middle', ['#008974', '#01C582', '#79F763'], 1)}"/>
  <path d="M81 52L31 72Q17 77 17 94V187Q17 204 34 197L81 177Z" fill="${paint('left', ['#00775A', t.core, '#22F19A'], 0)}" ${edge}/>
  <path d="M144 78L190 59Q207 52 207 72V162Q207 177 193 183L144 203Z" fill="${paint('right', ['#008750', '#09C35A', t.light], 1)}" ${edge}/>
  <path d="M17 126L81 91L144 128L207 106V128L144 154L81 119L17 154Z" fill="${one ? 'white' : paint('cross', [t.spark, '#83FFD0', t.light], 1, across)}" opacity="${one ? 1 : 0.8}"/>
  <path d="M42 163L81 143L112 158" stroke="white" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-dasharray="1 14"/></g>
  <g data-part="pin"><path fill="${paint('pin', ['#014D56', '#008C73', '#00C897', '#73FDD0'], 1)}" ${edge} d="M113 15C81 15 58 38 58 68C58 98 88 126 106 147Q113 155 120 147C139 125 168 99 168 68C168 38 145 15 113 15Z"/>
  <path d="M65 94Q112 60 161 94C151 115 133 132 120 147Q113 155 106 147C88 127 75 115 65 94Z" fill="${paint('tip', ['#005850', '#007E6A', '#03A383'], 0)}"/>
  <circle cx="113" cy="68" r="22" fill="white"/></g>`;
  } else {
    const ticket =
      'M63 31H161Q180 31 180 50V137A14 14 0 0 0 180 165V176Q180 195 161 195H63Q44 195 44 176V165A14 14 0 0 0 44 137V50Q44 31 63 31Z';
    art = `<g data-part="rear"><path transform="translate(-11 -4) rotate(-16 112 112)" d="${ticket}" fill="${paint('rear', ['#AB1362', '#FF3A93', '#FF9346', t.light], 3)}"/></g>
  <g data-part="ticket"><g transform="translate(10 4) rotate(12 112 112)">
  <path d="${ticket}" fill="${paint('ticket', ['#DE0B61', t.core, t.spark, t.light], 1)}" ${edge}/>
  <path d="M44 50Q44 31 63 31H105L165 148L165 164L111 195H63Q44 195 44 176V165A14 14 0 0 0 44 137Z" fill="${paint('overlap', ['#C71478', '#FF2563', '#FF6C3F'], 1)}"/>
  <path d="M71 151H157" stroke="white" stroke-width="6" stroke-linecap="round" stroke-dasharray="6 13" opacity=".9"/>
  <path data-part="letter" d="M92 123V62H118C149 62 149 104 118 104H93" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="17" fill="none" pathLength="1"/></g></g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 224 224" role="img" aria-label="${t.example}"><defs>${defs}</defs>${art}</svg>`;
}
function motionTokens() {
  const roles = ['action', 'core', 'light', 'spark'];
  const colors = families.flatMap((t) =>
    roles.map((k) => `  --ppc-${t.id}-${k}: ${t[k]};`),
  );
  // Preserve the original app-specific properties for existing consumers.
  const aliases = families
    .filter((t) => t.icon !== t.id)
    .flatMap((t) =>
      roles.map((k) => `  --ppc-${t.icon}-${k}: var(--ppc-${t.id}-${k});`),
    );
  const times = families.map((t) => `  --ppc-${t.motion}: ${t.ms}ms;`);
  const timing = families.map(
    (t) => `  --ppc-${t.id}-duration: var(--ppc-${t.motion});`,
  );
  const reducedTimes = families.map((t) => `    --ppc-${t.motion}: 0ms;`);
  return [
    ':root {',
    ...colors,
    '  --ppc-town: #0EA5E9;',
    '  --ppc-on-town: #000000;',
    '  --ppc-action: #C8197C;',
    '  --ppc-action-hover: #A8146A;',
    '  --ppc-action-pressed: #861052;',
    '  --ppc-on-action: #FFFFFF;',
    '  --ppc-text-primary: #0D1B1E;',
    '  --ppc-text-secondary: #3F5157;',
    '  --ppc-text-muted: #5F7075;',
    '  --ppc-surface-page: #EDF0EF;',
    '  --ppc-surface-card: #FBFCFB;',
    '  --ppc-border-default: #D9E0E0;',
    '  --ppc-focus: #096480;',
    ...times,
    ...timing,
    `  --ppc-ident: ${duration}ms;`,
    `  --ppc-ease: ${ease};`,
    '  /* Legacy app names */',
    ...aliases,
    '}',
    '@media (prefers-reduced-motion: reduce) {',
    '  :root {',
    ...reducedTimes,
    '    --ppc-ident: 0ms;',
    '  }',
    '}',
    '',
  ].join('\n');
}

if (typeof module !== 'undefined')
  module.exports = { families, modes, mark, motionTokens };
