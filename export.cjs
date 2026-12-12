// Rebuild standalone SVGs and CSS from the same definitions used in the workshop.
const { writeFileSync, mkdirSync } = require('node:fs');
const { families, modes, mark, motionTokens } = require('./identity.js');
process.chdir(__dirname);
mkdirSync('icons', { recursive: true });
families.forEach((f, i) =>
  modes.forEach((name, m) => {
    for (const cloud of i === 0 ? [true, false] : [true]) {
      const kind = cloud ? f.icon : 'water-waves';
      const path =
        'icons/' + kind + '-' + name.toLowerCase().replace(' ', '-') + '.svg';
      const svg = mark(i, m, 'ppc', cloud).replace(/ data-part="[^"]+"/g, '');
      writeFileSync(path, svg + '\n');
    }
  }),
);
writeFileSync('tokens.css', motionTokens());
