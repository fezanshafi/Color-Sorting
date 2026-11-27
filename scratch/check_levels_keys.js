const fs = require('fs');
const content = fs.readFileSync('www/js/levels.js', 'utf8');
const lines = content.split('\n');
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^\s*"(\d+)":\s*\{/);
  if (m) {
    console.log(`Level ${m[1]} starts at line ${i + 1}`);
  }
}
