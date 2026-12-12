// Rebuild standalone SVGs and CSS from the same definitions used in the workshop.
const { writeFileSync, mkdirSync } = require('node:fs');
const { families, modes, mark, motionTokens } = require('./identity.js');
process.chdir(__dirname);
mkdirSync('icons', { recursive: true });
families.forEach((f, i) =>
  modes.forEach((name, m) => {
    const path =
      'icons/' + f.id + '-' + name.toLowerCase().replace(' ', '-') + '.svg';
    writeFileSync(path, mark(i, m).replace(/ data-part="[^"]+"/g, '') + '\n');
  }),
);
writeFileSync('tokens.css', motionTokens());
