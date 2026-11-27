const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const indexPath = path.join(rootDir, 'www', 'index.html');
const cssPath = path.join(rootDir, 'www', 'css', 'style.css');
const gamePath = path.join(rootDir, 'www', 'js', 'game.js');

console.log('Reading files...');
let indexHtml = fs.readFileSync(indexPath, 'utf8');
let styleCss = fs.readFileSync(cssPath, 'utf8');
let gameJs = fs.readFileSync(gamePath, 'utf8');

// =========================================================================
// 1. CHANGE LEVEL COMPLETE AWARD FROM 50$ TO 25$
// =========================================================================
console.log('1. Updating level complete award to 25$ in game.js and index.html...');

// In game.js: change baseRewardCoins = 50 to 25
gameJs = gameJs.replace(/this\.baseRewardCoins\s*=\s*50;/g, 'this.baseRewardCoins = 25;');
gameJs = gameJs.replace(/\/\/ Add base 50 coins to player account/, '// Add base 25 coins to player account');
gameJs = gameJs.replace(/\/\/ Add extra 50 coins \(doubling from 50 to 100\)/, '// Add extra 25 coins (doubling from 25 to 50)');

// In index.html: update win modal reward text from +50 Coins to +25 Coins
indexHtml = indexHtml.replace(
  /<span id="win-reward-text" class="win-reward-amount coin-amount-bold">\+50 Coins<\/span>/,
  '<span id="win-reward-text" class="win-reward-amount coin-amount-bold">+25 Coins</span>'
);

// =========================================================================
// 2. SELECTED TUBE BLUE/CYAN GLOW ACROSS ENTIRE BOTTLE (TOP MOUTH & BODY)
// =========================================================================
console.log('2. Updating style.css for consistent cyan glow on selected bottle (mouth + body)...');

const oldSelectedCssRegex = /\.glass-milk-bottle\.selected\s*\{[\s\S]*?\.glass-milk-bottle\.shake\s*\{/;

const newSelectedCss = `.glass-milk-bottle.selected {
  transform: translateY(-28px);
  filter: drop-shadow(0 0 16px rgba(0, 242, 254, 0.85));
  z-index: 35;
}

/* Entire Tube Mouth Rim Glows Electric Cyan when Selected */
.glass-milk-bottle.selected .tube-glass-rim {
  border-color: #00f2fe;
  background: linear-gradient(180deg, rgba(0, 242, 254, 0.5) 0%, rgba(0, 242, 254, 0.18) 100%);
  box-shadow: 
    0 0 16px rgba(0, 242, 254, 0.75), 
    0 0 8px rgba(0, 242, 254, 0.9),
    inset 0 1px 3px rgba(255, 255, 255, 0.9),
    inset 0 0 6px rgba(0, 242, 254, 0.6);
}

/* Entire Tube Body Section Glows Electric Cyan when Selected */
.glass-milk-bottle.selected .bottle-body-section {
  border-color: #00f2fe;
  box-shadow: 
    inset 0 0 14px rgba(0, 242, 254, 0.45), 
    0 0 20px rgba(0, 242, 254, 0.65),
    0 0 35px rgba(0, 242, 254, 0.35);
}

.glass-milk-bottle.shake {`;

if (oldSelectedCssRegex.test(styleCss)) {
  styleCss = styleCss.replace(oldSelectedCssRegex, newSelectedCss);
  console.log('Updated selected bottle glow in style.css.');
} else {
  console.error('Could not find oldSelectedCssRegex in style.css!');
}

// =========================================================================
// 3. MAKE THE COIN LOGO PERFECT (Golden 3D Medallion with Gold Dollar Emblem)
// =========================================================================
console.log('3. Updating 3D Gold Coin SVG across index.html...');

const perfectCoinSvg = `<svg viewBox="0 0 38 38" class="coin-svg-3d">
              <defs>
                <linearGradient id="coin-gold-outer-bevel" x1="20%" y1="0%" x2="80%" y2="100%">
                  <stop offset="0%" stop-color="#fffde7"/>
                  <stop offset="20%" stop-color="#fde047"/>
                  <stop offset="50%" stop-color="#f59e0b"/>
                  <stop offset="85%" stop-color="#d97706"/>
                  <stop offset="100%" stop-color="#92400e"/>
                </linearGradient>
                <radialGradient id="coin-gold-inner-face" cx="36%" cy="32%" r="65%">
                  <stop offset="0%" stop-color="#fff59d"/>
                  <stop offset="28%" stop-color="#facc15"/>
                  <stop offset="65%" stop-color="#f59e0b"/>
                  <stop offset="100%" stop-color="#b45309"/>
                </radialGradient>
                <linearGradient id="coin-dollar-gold" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#fffde7"/>
                  <stop offset="35%" stop-color="#fde047"/>
                  <stop offset="70%" stop-color="#f59e0b"/>
                  <stop offset="100%" stop-color="#b45309"/>
                </linearGradient>
                <filter id="coin-soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#000000" flood-opacity="0.65"/>
                </filter>
              </defs>
              <g filter="url(#coin-soft-shadow)">
                <circle cx="19" cy="19" r="17" fill="url(#coin-gold-outer-bevel)"/>
                <circle cx="19" cy="19" r="16.5" fill="none" stroke="#fffde7" stroke-width="0.8" opacity="0.9"/>
                <circle cx="19" cy="19" r="13.2" fill="#78350f"/>
                <circle cx="19" cy="19" r="12.5" fill="url(#coin-gold-inner-face)"/>
                <circle cx="19" cy="19" r="12.5" fill="none" stroke="#fde047" stroke-width="0.75" opacity="0.85"/>
                <text x="19" y="24.4" font-family="system-ui, -apple-system, 'Arial Black', Impact, sans-serif" font-weight="900" font-size="16.5" fill="#78350f" text-anchor="middle">$</text>
                <text x="19" y="23.4" font-family="system-ui, -apple-system, 'Arial Black', Impact, sans-serif" font-weight="900" font-size="16.5" fill="url(#coin-dollar-gold)" text-anchor="middle">$</text>
              </g>
            </svg>`;

// Update in roadmap header (first occurrence)
indexHtml = indexHtml.replace(
  /<div class="coin-3d-icon">\s*<svg viewBox="0 0 38 38" class="coin-svg-3d">[\s\S]*?<\/svg>\s*<\/div>/,
  `<div class="coin-3d-icon">\n              ${perfectCoinSvg}\n            </div>`
);

// Update in game top bar (second occurrence)
indexHtml = indexHtml.replace(
  /<div class="coin-3d-icon">\s*<svg viewBox="0 0 38 38" class="coin-svg-3d">[\s\S]*?<\/svg>\s*<\/div>/,
  `<div class="coin-3d-icon">\n            ${perfectCoinSvg}\n          </div>`
);

// Update in win modal (third occurrence)
indexHtml = indexHtml.replace(
  /<div class="win-coins-display coins-pill-inset">\s*<div class="coin-3d-icon">\s*<svg viewBox="0 0 38 38" class="coin-svg-3d">[\s\S]*?<\/svg>\s*<\/div>/,
  `<div class="win-coins-display coins-pill-inset">\n          <div class="coin-3d-icon">\n            ${perfectCoinSvg}\n          </div>`
);

fs.writeFileSync(indexPath, indexHtml, 'utf8');
fs.writeFileSync(cssPath, styleCss, 'utf8');
fs.writeFileSync(gamePath, gameJs, 'utf8');

console.log('All Turn 19 fixes applied cleanly!');
