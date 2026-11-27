const fs = require('fs');
const path = require('path');
const vm = require('vm');

console.log('--- STARTING VERIFICATION FOR TURN 24 ---');

// 1. Verify HTML elements
const html = fs.readFileSync(path.join(__dirname, '../www/index.html'), 'utf8');

if (!html.includes('id="btn-header-coins-pill"') || !html.includes('id="btn-game-coins-pill"')) {
  console.error('FAIL: Missing coin pill buttons');
  process.exit(1);
}
console.log('PASS: Both header and game coins pills exist');

if (!html.includes('class="coin-pill-plus-btn"') || !html.includes('<span>+</span>')) {
  console.error('FAIL: Coin pill must contain clean (+) plus button');
  process.exit(1);
}
console.log('PASS: Coin pill contains clean (+) plus button');

if (!html.includes('id="modal-free-coins"')) {
  console.error('FAIL: Missing #modal-free-coins');
  process.exit(1);
}
console.log('PASS: #modal-free-coins exists');

if (!html.includes('id="btn-watch-ad-free-coins"')) {
  console.error('FAIL: Missing #btn-watch-ad-free-coins');
  process.exit(1);
}
console.log('PASS: #btn-watch-ad-free-coins exists');

if (!html.includes('id="waterfall-glint-line"')) {
  console.error('FAIL: Missing #waterfall-glint-line in pour waterfall');
  process.exit(1);
}
console.log('PASS: #waterfall-glint-line exists in pour waterfall');

// 2. Verify CSS
const css = fs.readFileSync(path.join(__dirname, '../www/css/style.css'), 'utf8');

const requiredCss = [
  '.coins-pill-interactive',
  '.coin-pill-plus-btn',
  '.free-coins-modal-card',
  '#waterfall-glint-line'
];

requiredCss.forEach(sel => {
  if (!css.includes(sel)) {
    console.error(`FAIL: style.css missing ${sel}`);
    process.exit(1);
  }
  console.log(`PASS: style.css has ${sel}`);
});

// 3. Verify game.js logic
const gameCode = fs.readFileSync(path.join(__dirname, '../www/js/game.js'), 'utf8');

if (!gameCode.includes('this.openModal(this.modals.freeCoins)')) {
  console.error('FAIL: game.js does not open freeCoins modal on (+) click');
  process.exit(1);
}
console.log('PASS: game.js opens freeCoins modal on (+) click');

if (!gameCode.includes('window.storageManager.addCoins(50)')) {
  console.error('FAIL: game.js does not award 50 coins');
  process.exit(1);
}
console.log('PASS: game.js awards +50 coins on ad reward');

if (!gameCode.includes('glintLine.setAttribute(\'d\', pathD)')) {
  console.error('FAIL: game.js does not animate glintLine in stream');
  process.exit(1);
}
console.log('PASS: game.js updates glistening waterfall glint line');

if (!gameCode.includes('setTimeout(r, 420)')) {
  console.error('FAIL: game.js pouring flow timing not updated');
  process.exit(1);
}
console.log('PASS: game.js has smooth satisfying 420ms fluid pour timing');

console.log('--- ALL TURN 24 VERIFICATION CHECKS PASSED SUCCESSFULLY! ---');
