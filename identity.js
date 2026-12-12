// Color roles are hand-picked. Only "action" carries small text on white.
const families = [
  {
    id: 'water',
    name: 'Water level',
    palette: 'Atlantic blue',
    action: '#1647CB',
    core: '#1955FF',
    light: '#50ECFF',
    spark: '#7664FF',
    note: 'A crest rolls over the sun. Cobalt lifts into cyan, with violet in the deepest fold.',
  },
  {
    id: 'pier',
    name: 'Pier map',
    palette: 'Dune grass',
    action: '#007351',
    core: '#00AB78',
    light: '#C8F952',
    spark: '#00DBCD',
    note: 'Two folds open around the pier. The pin lands where sea green meets chartreuse.',
  },
  {
    id: 'parking',
    name: 'Parking permit',
    palette: 'Beach rose',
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
function mark(i, m = 0, prefix = 'ppc') {
  const t = families[i],
    one = m === 2,
    ink = '#202220';
  const id = prefix + t.id;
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
    art = `<circle data-part="sun" cx="142" cy="76" r="48" fill="${paint('sun', ['#7052F9', '#298AFF', t.light], 2)}"/>
  <g data-part="crest"><path d="M20 124C20 80 55 40 103 40C145 40 163 74 155 102C151 117 138 126 126 124C140 108 130 90 109 91C79 92 74 143 106 159L58 174C35 164 20 146 20 124Z" fill="${paint('crest', ['#3431DC', t.core, '#00C5FF', t.light], 1)}" ${edge}/>
  <path d="M20 124C21 86 52 62 85 63C111 63 130 74 133 104C124 86 100 88 90 104C79 121 87 145 110 151L71 179C44 177 20 156 20 124Z" fill="${paint('curl', ['#1B38D3', '#134DFA', '#1CACFF'], 0)}"/></g>
  <g data-part="foam"><path d="M20 118C56 93 87 139 126 134C157 130 169 106 197 107C203 107 205 112 204 120C200 168 160 203 112 203C62 203 22 165 20 118Z" fill="${paint('foam', ['#3A39F3', '#0075FF', '#00DBFF', '#66F6FF'], 2, across)}" ${edge}/>
  <path d="M20 118C48 87 78 122 105 131C142 144 176 131 204 115C201 166 162 203 112 203C63 203 23 166 20 118Z" fill="${paint('swell', [t.spark, '#1B4CFC', '#039BFF', '#1BE8FF'], 1)}"/>
  <path d="M24 139C62 110 107 183 189 162C172 187 144 203 112 203C72 203 38 176 24 139Z" fill="${paint('deep', ['#4732DE', '#123DFA', '#008BFF'], 0, across)}" ${edge}/></g>`;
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
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 224 224" role="img" aria-label="${t.name}"><defs>${defs}</defs>${art}</svg>`;
}
function motionTokens() {
  return (
    ':root {\n' +
    families
      .map((t) =>
        ['action', 'core', 'light', 'spark']
          .map((k) => '  --ppc-' + t.id + '-' + k + ': ' + t[k] + ';')
          .join('\n'),
      )
      .join('\n') +
    '\n  --ppc-change: 180ms;\n  --ppc-slide: 280ms;\n  --ppc-check: 360ms;\n  --ppc-ident: 1200ms;\n  --ppc-ease: ' +
    ease +
    ';\n}\n@media (prefers-reduced-motion: reduce) {\n  :root {\n    --ppc-change: 0ms;\n    --ppc-slide: 0ms;\n    --ppc-check: 0ms;\n    --ppc-ident: 0ms;\n  }\n}\n'
  );
}

if (typeof module !== 'undefined')
  module.exports = { families, modes, mark, motionTokens };
