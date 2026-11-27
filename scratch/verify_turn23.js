const fs = require('fs');
const path = require('path');
const vm = require('vm');

console.log('--- STARTING VERIFICATION FOR TURN 23 ---');

// 1. Verify HTML: Separate 100 coin button removed, +50 (Ad) badge on coins capsule
const html = fs.readFileSync(path.join(__dirname, '../www/index.html'), 'utf8');

if (html.includes('id="btn-roadmap-free-coins"')) {
  console.error('FAIL: Old #btn-roadmap-free-coins should be removed');
  process.exit(1);
}
console.log('PASS: Separate +100 Free button removed from HTML');

if (!html.includes('id="btn-header-coins-ad"')) {
  console.error('FAIL: Missing #btn-header-coins-ad');
  process.exit(1);
}
console.log('PASS: #btn-header-coins-ad exists');

if (!html.includes('+50 (Ad)')) {
  console.error('FAIL: Missing "+50 (Ad)" text in badge');
  process.exit(1);
}
console.log('PASS: "+50 (Ad)" badge exists on coins capsule');

// 2. Verify CSS
const css = fs.readFileSync(path.join(__dirname, '../www/css/style.css'), 'utf8');
if (!css.includes('.coins-clickable-ad') || !css.includes('.coin-pill-ad-badge')) {
  console.error('FAIL: style.css missing .coins-clickable-ad or .coin-pill-ad-badge');
  process.exit(1);
}
console.log('PASS: style.css has .coins-clickable-ad and .coin-pill-ad-badge');

// 3. Verify Liquid Palette: 10 distinct, prominent, non-confusing colors
const levelsCode = fs.readFileSync(path.join(__dirname, '../www/js/levels.js'), 'utf8');
const sandbox = {
  window: {},
  console
};
vm.runInNewContext(levelsCode, sandbox);

const palette = sandbox.window.LIQUID_PALETTE;
if (!palette || palette.length !== 10) {
  console.error('FAIL: LIQUID_PALETTE does not have 10 colors');
  process.exit(1);
}

const names = palette.map(p => p.name);
console.log('PASS: LIQUID_PALETTE colors:', names);

// Verify no two colors share the same color family (e.g. Cyan + Blue, Magenta + Pink, etc.)
const colorFamilies = ['Red', 'Blue', 'Yellow', 'Purple', 'Green', 'Orange', 'Pink', 'White', 'Brown', 'Charcoal'];
colorFamilies.forEach(family => {
  const matching = names.filter(n => n.includes(family) || n.includes(family.toLowerCase()));
  if (matching.length !== 1) {
    console.error(`FAIL: Expected exactly 1 color for ${family}, got ${matching.length}:`, matching);
    process.exit(1);
  }
});
console.log('PASS: All 10 colors are strictly distinct, prominent, non-overlapping color categories!');

// 4. Verify Game Engine Logic for +Tube Multi-Use and Coins Capsule
const gameCode = fs.readFileSync(path.join(__dirname, '../www/js/game.js'), 'utf8');

if (!gameCode.includes('this.extraTubesAddedCount = 0')) {
  console.error('FAIL: game.js missing extraTubesAddedCount reset');
  process.exit(1);
}
console.log('PASS: game.js tracks extraTubesAddedCount');

if (!gameCode.includes('window.storageManager.addCoins(50)')) {
  console.error('FAIL: game.js should add 50 coins on ad reward');
  process.exit(1);
}
console.log('PASS: game.js awards +50 coins on watching ad');

console.log('--- ALL TURN 23 VERIFICATION CHECKS PASSED! ---');
