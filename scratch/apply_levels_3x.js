const fs = require('fs');

const origLevels = fs.readFileSync('www/js/levels.js', 'utf8');
const lines = origLevels.split('\n');

const line25EndIdx = lines.findIndex(l => l.includes('"25":'));
console.log('Line 25 starts at line:', line25EndIdx + 1);

// Find where Level 26 begins
const line26StartIdx = lines.findIndex(l => l.trim() === '"26": {');
console.log('Line 26 starts at line:', line26StartIdx + 1);

// Find where CURATED_LEVELS ends
const curatedEndIdx = lines.findIndex((l, i) => i > line26StartIdx && l.trim() === '};');
console.log('CURATED_LEVELS ends at line:', curatedEndIdx + 1);

const before26 = lines.slice(0, line26StartIdx).join('\n');
const after50 = lines.slice(curatedEndIdx).join('\n');

const levels3xFormatted = fs.readFileSync('scratch/levels_3x_formatted.js', 'utf8');

const newLevelsFile = before26 + '\n' + levels3xFormatted + after50;

fs.writeFileSync('www/js/levels.js', newLevelsFile);
console.log('Successfully wrote updated www/js/levels.js!');
