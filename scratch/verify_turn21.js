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

// 1. 2X Double reward check
if (gameJs.includes('+100 Coins')) {
  errors.push('game.js still contains hardcoded "+100 Coins"!');
}
if (!gameJs.includes('${this.baseRewardCoins * 2} Coins')) {
  errors.push('game.js does not compute 2X reward as this.baseRewardCoins * 2!');
}

// 2. Deadlock / Stuck modal visual check
if (!indexHtml.includes('stuck-modal-card')) {
  errors.push('index.html missing stuck-modal-card!');
}
if (!indexHtml.includes('btn-stuck-gold-pill')) {
  errors.push('index.html missing btn-stuck-gold-pill!');
}
if (!indexHtml.includes('btn-stuck-glass-pill')) {
  errors.push('index.html missing btn-stuck-glass-pill!');
}
if (!indexHtml.includes('stuck-hero-badge')) {
  errors.push('index.html missing stuck-hero-badge!');
}

// 3. Style.css checks
if (!styleCss.includes('.btn-stuck-gold-pill')) {
  errors.push('style.css missing .btn-stuck-gold-pill!');
}
if (!styleCss.includes('.btn-stuck-glass-pill')) {
  errors.push('style.css missing .btn-stuck-glass-pill!');
}
if (!styleCss.includes('.stuck-modal-title')) {
  errors.push('style.css missing .stuck-modal-title!');
}

if (errors.length > 0) {
  console.error('VERIFICATION FAILED:');
  errors.forEach(e => console.error(' - ' + e));
  process.exit(1);
} else {
  console.log('ALL VERIFICATIONS PASSED 100%! Ready to deliver.');
}
