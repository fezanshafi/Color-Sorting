const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const indexPath = path.join(rootDir, 'www', 'index.html');
const cssPath = path.join(rootDir, 'www', 'css', 'style.css');
const levelsPath = path.join(rootDir, 'www', 'js', 'levels.js');
const gamePath = path.join(rootDir, 'www', 'js', 'game.js');

const indexHtml = fs.readFileSync(indexPath, 'utf8');
const styleCss = fs.readFileSync(cssPath, 'utf8');
const levelsJs = fs.readFileSync(levelsPath, 'utf8');
const gameJs = fs.readFileSync(gamePath, 'utf8');

let errors = [];

// Check 1: White dotted lines in waterfall
if (indexHtml.includes('waterfall-ripple-path') || indexHtml.includes('stroke-dasharray')) {
  errors.push('index.html still contains waterfall-ripple-path or stroke-dasharray!');
}
if (indexHtml.includes('waterfall-core-path')) {
  errors.push('index.html still contains waterfall-core-path!');
}
if (styleCss.includes('#waterfall-ripple-path') || styleCss.includes('streamFlowDash')) {
  errors.push('style.css still contains #waterfall-ripple-path or streamFlowDash!');
}
if (gameJs.includes('waterfallRipplePath') || gameJs.includes('waterfallCorePath')) {
  errors.push('game.js still references old waterfall ripple/core paths!');
}

// Check 2: Pure colored waterfall stream present
if (!indexHtml.includes('waterfall-outer-path') || !indexHtml.includes('waterfall-inner-stream')) {
  errors.push('index.html is missing waterfall-outer-path or waterfall-inner-stream!');
}
if (!gameJs.includes('innerStream')) {
  errors.push('game.js is missing innerStream handling!');
}

// Check 3: Liquid 3D cylindrical lighting and premium palette
if (!styleCss.includes('.liquid-layer::before')) {
  errors.push('style.css is missing .liquid-layer::before 3D cylindrical lighting!');
}
if (!styleCss.includes('.liquid-surface-meniscus')) {
  errors.push('style.css is missing .liquid-surface-meniscus!');
}
if (!levelsJs.includes('LIQUID_PALETTE')) {
  errors.push('levels.js is missing LIQUID_PALETTE!');
}

// Check 4: Coin & Settings Button
if (!indexHtml.includes('coins-pill-inset') || !indexHtml.includes('btn-settings-metallic')) {
  errors.push('index.html is missing coins-pill-inset or btn-settings-metallic!');
}
if (!indexHtml.includes('gear-3d-svg')) {
  errors.push('index.html is missing gear-3d-svg!');
}

// Check 5: Embossed 3D gold '$' in coin
if (!indexHtml.includes('fill="#ffe082"')) {
  errors.push('index.html coin is missing golden dollar bevel!');
}

if (errors.length > 0) {
  console.error('VERIFICATION FAILED:');
  errors.forEach(e => console.error(' - ' + e));
  process.exit(1);
} else {
  console.log('ALL VERIFICATIONS PASSED! 100% CLEAN & VERIFIED.');
}
