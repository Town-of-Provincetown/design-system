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
const duration = 1200;

const ease = 'cubic-bezier(.2,.72,.16,1)';
function paletteFor(i, study) {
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
function tokens(p, f = p, s = p, study) {
  const t = paletteFor(p, study),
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

// Template selections refer to the same palette and typography used by the mixer.
const palettes = [...themes, ...families.map((_, i) => paletteFor(themes.length + 1 + i))]
const accentOf = t => t.colors[t.accent].toLowerCase()
function selection(p, f, s, study) {
  const t = tokens(p, f, s, study)
  return {accent:t.accent.toLowerCase(), font:themes[f].head, radius:themes[s].radius}
}
if(typeof module !== 'undefined') module.exports = {themes,families,duration,ease,paletteFor,tokens,palettes,accentOf,selection}
