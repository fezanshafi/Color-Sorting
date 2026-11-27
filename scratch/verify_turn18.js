const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
const cssPath = path.join(rootDir, 'www', 'css', 'style.css');
const levelsPath = path.join(rootDir, 'www', 'js', 'levels.js');

const styleCss = fs.readFileSync(cssPath, 'utf8');
const levelsJs = fs.readFileSync(levelsPath, 'utf8');

const errors = [];

// 1. Moon position check
const moonMatch = styleCss.match(/\.celestial-crescent-moon\s*\{[^}]*top:\s*([^;]+);/s);
if (!moonMatch) {
  errors.push('.celestial-crescent-moon not found in style.css!');
} else {
  console.log(`Moon top position: ${moonMatch[1].trim()} (Expected: 13.5%)`);
  if (!moonMatch[1].includes('13.5%')) {
    errors.push(`Moon top position expected 13.5% but got ${moonMatch[1]}!`);
  }
}

// 2. Palette and Level check in sandbox
const sandbox = {};
sandbox.window = sandbox;
vm.runInNewContext(levelsJs, sandbox);
const mgr = sandbox.window.levelManager;
const palette = sandbox.LIQUID_PALETTE;

if (!palette || palette.length < 14) {
  errors.push(`LIQUID_PALETTE should have at least 14 colors, found ${palette ? palette.length : 0}!`);
} else {
  console.log(`LIQUID_PALETTE has ${palette.length} colors:`);
  palette.forEach(c => console.log(` - ID ${c.id}: ${c.name} (${c.topColor})`));

  // Check required colors
  const names = palette.map(c => c.name.toLowerCase());
  const hasWhite = names.some(n => n.includes('white'));
  const hasGrey = names.some(n => n.includes('silver') || n.includes('grey') || n.includes('gray'));
  const hasBlack = names.some(n => n.includes('obsidian') || n.includes('black') || n.includes('onyx'));
  const hasRed = names.some(n => n.includes('crimson') || n.includes('ruby') || n.includes('red'));
  const hasGreen = names.some(n => n.includes('emerald') || n.includes('mint') || n.includes('green'));
  const hasYellow = names.some(n => n.includes('gold') || n.includes('yellow'));
  const hasPink = names.some(n => n.includes('pink') || n.includes('fuchsia'));

  if (!hasWhite) errors.push('Missing White color in palette!');
  if (!hasGrey) errors.push('Missing Grey color in palette!');
  if (!hasBlack) errors.push('Missing Black color in palette!');
  if (!hasRed) errors.push('Missing Red color in palette!');
  if (!hasGreen) errors.push('Missing Green color in palette!');
  if (!hasYellow) errors.push('Missing Yellow color in palette!');
  if (!hasPink) errors.push('Missing Pink color in palette!');
}

// 3. Level color diversity check
if (mgr) {
  const level1Colors = [...new Set(mgr.getLevelData(1).tubes.flat())].sort().join(',');
  const level2Colors = [...new Set(mgr.getLevelData(2).tubes.flat())].sort().join(',');
  const level3Colors = [...new Set(mgr.getLevelData(3).tubes.flat())].sort().join(',');
  const level4Colors = [...new Set(mgr.getLevelData(4).tubes.flat())].sort().join(',');
  const level5Colors = [...new Set(mgr.getLevelData(5).tubes.flat())].sort().join(',');

  console.log(`Level 1 colors: [${level1Colors}]`);
  console.log(`Level 2 colors: [${level2Colors}]`);
  console.log(`Level 3 colors: [${level3Colors}]`);
  console.log(`Level 4 colors: [${level4Colors}]`);
  console.log(`Level 5 colors: [${level5Colors}]`);

  if (level1Colors === level2Colors) {
    errors.push('Level 1 and Level 2 should not use the same color set!');
  }
  if (level2Colors === level3Colors) {
    errors.push('Level 2 and Level 3 should not use the same color set!');
  }

  const lvl1Bottles = mgr.getLevelData(1).tubes.length;
  const lvl25Bottles = mgr.getLevelData(25).tubes.length;
  console.log(`Level 1 bottle count: ${lvl1Bottles}`);
  console.log(`Level 25 bottle count: ${lvl25Bottles}`);

  if (lvl1Bottles !== 3) errors.push(`Level 1 should have 3 bottles, got ${lvl1Bottles}`);
  if (lvl25Bottles !== 10) errors.push(`Level 25 should have 10 bottles, got ${lvl25Bottles}`);
}

if (errors.length > 0) {
  console.error('VERIFICATION FAILED:');
  errors.forEach(e => console.error(' - ' + e));
  process.exit(1);
} else {
  console.log('ALL TESTS PASSED 100%! Verification clean.');
}
