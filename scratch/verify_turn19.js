const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const indexPath = path.join(rootDir, 'www', 'index.html');
const cssPath = path.join(rootDir, 'www', 'css', 'style.css');
const gamePath = path.join(rootDir, 'www', 'js', 'game.js');

const indexHtml = fs.readFileSync(indexPath, 'utf8');
const styleCss = fs.readFileSync(cssPath, 'utf8');
const gameJs = fs.readFileSync(gamePath, 'utf8');

const errors = [];

// 1. Level Complete Award Check
if (!indexHtml.includes('+25 Coins')) {
  errors.push('index.html does not contain "+25 Coins"!');
}
if (indexHtml.includes('+50 Coins')) {
  errors.push('index.html still contains "+50 Coins" in win modal!');
}
if (!gameJs.includes('this.baseRewardCoins = 25;')) {
  errors.push('game.js baseRewardCoins is not 25!');
}

// 2. Selected Tube Glow Check
if (!styleCss.includes('.glass-milk-bottle.selected .tube-glass-rim')) {
  errors.push('style.css missing .glass-milk-bottle.selected .tube-glass-rim!');
}
if (!styleCss.includes('.glass-milk-bottle.selected .bottle-body-section')) {
  errors.push('style.css missing .glass-milk-bottle.selected .bottle-body-section!');
}

// 3. Perfect Coin Logo Check
const coinCount = (indexHtml.match(/coin-dollar-gold/g) || []).length;
console.log(`coin-dollar-gold definitions found: ${coinCount}`);
if (coinCount < 3) {
  errors.push(`Expected at least 3 unified gold coin SVGs, found ${coinCount}!`);
}

if (errors.length > 0) {
  console.error('VERIFICATION FAILED:');
  errors.forEach(e => console.error(' - ' + e));
  process.exit(1);
} else {
  console.log('ALL VERIFICATIONS PASSED 100%! Ready to deliver.');
}
