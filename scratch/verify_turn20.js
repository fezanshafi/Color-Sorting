const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
const cssPath = path.join(rootDir, 'www', 'css', 'style.css');
const levelsPath = path.join(rootDir, 'www', 'js', 'levels.js');
const gamePath = path.join(rootDir, 'www', 'js', 'game.js');

const styleCss = fs.readFileSync(cssPath, 'utf8');
const levelsJs = fs.readFileSync(levelsPath, 'utf8');
const gameJs = fs.readFileSync(gamePath, 'utf8');

const errors = [];

// 1. Check LIQUID_PALETTE in levels.js
const sandbox = {};
sandbox.window = sandbox;
vm.runInNewContext(levelsJs, sandbox);
const palette = sandbox.LIQUID_PALETTE;

if (!palette || palette.length !== 10) {
  errors.push(`LIQUID_PALETTE should have exactly 10 colors, found ${palette ? palette.length : 0}!`);
} else {
  console.log(`LIQUID_PALETTE has exactly 10 colors:`);
  palette.forEach(c => console.log(` - [${c.id}] ${c.name}: Top=${c.topColor}, Base=${c.bottomColor}, Stream=${c.streamColor}`));

  const expectedColors = [
    { id: 1, name: 'Coral Pink', top: '#FFB3B3', bottom: '#FF6B6B' },
    { id: 2, name: 'Electric Cyan', top: '#66E0FF', bottom: '#0072FF' },
    { id: 3, name: 'Vibrant Yellow', top: '#FFF566', bottom: '#FFB800' },
    { id: 4, name: 'Luminous Purple', top: '#C77DFF', bottom: '#6E48AA' },
    { id: 5, name: 'Emerald Green', top: '#69F0AE', bottom: '#00A152' },
    { id: 6, name: 'Fiery Orange', top: '#FFAB40', bottom: '#FF3D00' },
    { id: 7, name: 'Hot Magenta', top: '#FF80AB', bottom: '#C2185B' },
    { id: 8, name: 'Royal Indigo', top: '#82B1FF', bottom: '#2962FF' },
    { id: 9, name: 'Aqua Mint', top: '#64FFDA', bottom: '#00BFA5' },
    { id: 10, name: 'Crimson Ruby', top: '#FF5252', bottom: '#B71C1C' }
  ];

  for (const exp of expectedColors) {
    const found = palette.find(p => p.id === exp.id);
    if (!found) {
      errors.push(`Missing color ID ${exp.id} (${exp.name})!`);
    } else {
      if (found.topColor.toUpperCase() !== exp.top.toUpperCase()) {
        errors.push(`Color ${exp.name} topColor expected ${exp.top}, got ${found.topColor}!`);
      }
      if (found.bottomColor.toUpperCase() !== exp.bottom.toUpperCase()) {
        errors.push(`Color ${exp.name} bottomColor expected ${exp.bottom}, got ${found.bottomColor}!`);
      }
    }
  }
}

// 2. Check 3D Meniscus highlights and inner glow in style.css
if (!styleCss.includes('.liquid-surface-meniscus')) {
  errors.push('style.css missing .liquid-surface-meniscus!');
}
if (!styleCss.includes('border-top: 2px solid rgba(255, 255, 255, 0.95)')) {
  errors.push('style.css missing bright 2px cylindrical meniscus highlight!');
}
if (!styleCss.includes('.liquid-layer::before')) {
  errors.push('style.css missing .liquid-layer::before cylindrical lighting!');
}

// 3. Check cork stopper with golden collar ring and sparkles
if (!styleCss.includes('.tube-cork-stopper')) {
  errors.push('style.css missing .tube-cork-stopper!');
}
if (!styleCss.includes('.tube-gold-collar')) {
  errors.push('style.css missing .tube-gold-collar!');
}
if (!styleCss.includes('.tube-sparkles-aura')) {
  errors.push('style.css missing .tube-sparkles-aura!');
}
if (!gameJs.includes('animateBottleCapSeal')) {
  errors.push('game.js missing animateBottleCapSeal!');
}

// 4. Check Level Variety across 25 levels
const mgr = sandbox.window.levelManager;
if (mgr) {
  const lvl1Data = mgr.getLevelData(1);
  const lvl25Data = mgr.getLevelData(25);
  console.log(`Level 1 bottles: ${lvl1Data.tubes.length} (Colors: [${[...new Set(lvl1Data.tubes.flat())].join(',')}])`);
  console.log(`Level 2 bottles: ${mgr.getLevelData(2).tubes.length} (Colors: [${[...new Set(mgr.getLevelData(2).tubes.flat())].join(',')}])`);
  console.log(`Level 3 bottles: ${mgr.getLevelData(3).tubes.length} (Colors: [${[...new Set(mgr.getLevelData(3).tubes.flat())].join(',')}])`);
  console.log(`Level 25 bottles: ${lvl25Data.tubes.length} (Colors: [${[...new Set(lvl25Data.tubes.flat())].join(',')}])`);

  if (lvl1Data.tubes.length !== 3) errors.push(`Level 1 should have 3 bottles, got ${lvl1Data.tubes.length}`);
  if (lvl25Data.tubes.length !== 10) errors.push(`Level 25 should have 10 bottles, got ${lvl25Data.tubes.length}`);
}

if (errors.length > 0) {
  console.error('VERIFICATION FAILED:');
  errors.forEach(e => console.error(' - ' + e));
  process.exit(1);
} else {
  console.log('ALL VERIFICATIONS PASSED 100%! Ready to deliver.');
}
