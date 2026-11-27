const fs = require('fs');
const levelsData = JSON.parse(fs.readFileSync('scratch/levels_26_50.json', 'utf8'));

let out = '';
for (let lvl = 26; lvl <= 50; lvl++) {
  const d = levelsData[lvl];
  out += `  "${lvl}": {\n`;
  out += `    "tubes": ${JSON.stringify(d.tubes, null, 6).replace(/\n/g, '\n    ')},\n`;
  out += `    "capacities": ${JSON.stringify(d.capacities)},\n`;
  out += `    "giantIndices": ${JSON.stringify(d.giantIndices)},\n`;
  out += `    "hint": "${d.hint}"\n`;
  out += `  }${lvl < 50 ? ',' : ''}\n`;
}

fs.writeFileSync('scratch/levels_snippet.js', out);
console.log('Snippet generated. Size:', out.length);
