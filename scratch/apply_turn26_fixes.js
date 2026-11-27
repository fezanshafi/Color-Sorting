const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const indexPath = path.join(rootDir, 'www', 'index.html');
const cssPath = path.join(rootDir, 'www', 'css', 'style.css');
const levelsPath = path.join(rootDir, 'www', 'js', 'levels.js');
const gamePath = path.join(rootDir, 'www', 'js', 'game.js');

console.log('Loading project files...');
let indexHtml = fs.readFileSync(indexPath, 'utf8');
let styleCss = fs.readFileSync(cssPath, 'utf8');
let levelsJs = fs.readFileSync(levelsPath, 'utf8');
let gameJs = fs.readFileSync(gamePath, 'utf8');

// =========================================================================
// 1. UPDATE INDEX.HTML: COIN CAPSULE & WATERFALL PATHS
// =========================================================================
console.log('1. Updating index.html coin capsule & waterfall SVG...');

// Header coins pill: replace .coin-3d-icon and remove right .coin-pill-plus-btn
const oldHeaderCoinsPillRegex = /<div id="btn-header-coins-pill" class="coins-pill-inset coins-pill-interactive"[^>]*>[\s\S]*?<\/div>\s*<span id="header-coins-text" class="coin-amount-bold">[^<]*<\/span>\s*<div class="coin-pill-plus-btn"[^>]*>[\s\S]*?<\/div>\s*<\/div>/;

const newHeaderCoinsPill = `<div id="btn-header-coins-pill" class="coins-pill-inset coins-pill-interactive" title="Tap to get +50 Free Coins" role="button" tabindex="0">
            <div class="coin-3d-icon">
              <svg viewBox="0 0 38 38" class="coin-svg-3d">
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
              </svg>
              <div class="coin-plus-badge" title="Watch Ad for +50 Free Coins">+</div>
            </div>
            <span id="header-coins-text" class="coin-amount-bold">1,800</span>
          </div>`;

if (oldHeaderCoinsPillRegex.test(indexHtml)) {
  indexHtml = indexHtml.replace(oldHeaderCoinsPillRegex, newHeaderCoinsPill);
  console.log('Replaced header coins pill in index.html.');
} else {
  console.warn('Warning: oldHeaderCoinsPillRegex not matched in index.html!');
}

// Game top bar coins pill: replace .coin-3d-icon and remove right .coin-pill-plus-btn
const oldGameCoinsPillRegex = /<div id="btn-game-coins-pill" class="coins-pill-inset coins-pill-interactive"[^>]*>[\s\S]*?<\/div>\s*<span id="game-coins-text" class="coin-amount-bold">[^<]*<\/span>\s*<div class="coin-pill-plus-btn"[^>]*>[\s\S]*?<\/div>\s*<\/div>/;

const newGameCoinsPill = `<div id="btn-game-coins-pill" class="coins-pill-inset coins-pill-interactive" title="Tap to get +50 Free Coins" role="button" tabindex="0">
          <div class="coin-3d-icon">
            <svg viewBox="0 0 38 38" class="coin-svg-3d">
              <defs>
                <linearGradient id="coin-gold-outer-bevel-game" x1="20%" y1="0%" x2="80%" y2="100%">
                  <stop offset="0%" stop-color="#fffde7"/>
                  <stop offset="20%" stop-color="#fef08a"/>
                  <stop offset="50%" stop-color="#f59e0b"/>
                  <stop offset="85%" stop-color="#b45309"/>
                  <stop offset="100%" stop-color="#78350f"/>
                </linearGradient>
                <radialGradient id="coin-gold-inner-face-game" cx="38%" cy="32%" r="65%">
                  <stop offset="0%" stop-color="#fffde7"/>
                  <stop offset="30%" stop-color="#fde047"/>
                  <stop offset="65%" stop-color="#f59e0b"/>
                  <stop offset="100%" stop-color="#b45309"/>
                </radialGradient>
                <filter id="coin-soft-shadow-game" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000000" flood-opacity="0.6"/>
                </filter>
              </defs>
              <g filter="url(#coin-soft-shadow-game)">
                <circle cx="19" cy="19" r="17" fill="url(#coin-gold-outer-bevel-game)"/>
                <circle cx="19" cy="19" r="16.5" fill="none" stroke="#fffde7" stroke-width="0.8" opacity="0.9"/>
                <circle cx="19" cy="19" r="13.2" fill="#92400e"/>
                <circle cx="19" cy="19" r="12.5" fill="url(#coin-gold-inner-face-game)"/>
                <circle cx="19" cy="19" r="12.5" fill="none" stroke="#fef08a" stroke-width="0.6" opacity="0.8"/>
                <text x="19" y="24.5" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="16.5" fill="#78350f" text-anchor="middle">$</text>
                <text x="19" y="23.8" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="16.5" fill="#b45309" text-anchor="middle">$</text>
                <text x="19" y="23.0" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="16.5" fill="#ffe082" text-anchor="middle">$</text>
                <text x="19" y="22.4" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="16.5" fill="#fffde7" text-anchor="middle">$</text>
              </g>
            </svg>
            <div class="coin-plus-badge" title="Watch Ad for +50 Free Coins">+</div>
          </div>
          <span id="game-coins-text" class="coin-amount-bold">1,800</span>
        </div>`;

if (oldGameCoinsPillRegex.test(indexHtml)) {
  indexHtml = indexHtml.replace(oldGameCoinsPillRegex, newGameCoinsPill);
  console.log('Replaced game coins pill in index.html.');
} else {
  console.warn('Warning: oldGameCoinsPillRegex not matched in index.html!');
}

// Pour waterfall SVG: update paths so no white dotted lines appear
const oldWaterfallSvgRegex = /<svg id="pour-waterfall-svg" class="pour-waterfall-svg">[\s\S]*?<\/svg>/;
const newWaterfallSvg = `<svg id="pour-waterfall-svg" class="pour-waterfall-svg">
          <defs>
            <filter id="waterfall-liquid-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="currentColor" flood-opacity="0.9"/>
            </filter>
          </defs>
          <!-- Outer deep liquid jet -->
          <path id="waterfall-outer-path" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" filter="url(#waterfall-liquid-glow)"/>
          <!-- Inner core stream -->
          <path id="waterfall-inner-stream" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"/>
          <!-- Flowing fluid stream texture (pure color match, no white lines) -->
          <path id="waterfall-glint-line" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>
        </svg>`;

if (oldWaterfallSvgRegex.test(indexHtml)) {
  indexHtml = indexHtml.replace(oldWaterfallSvgRegex, newWaterfallSvg);
  console.log('Updated waterfall SVG in index.html.');
}

fs.writeFileSync(indexPath, indexHtml, 'utf8');

// =========================================================================
// 2. UPDATE STYLE.CSS: COIN BADGE, TOP BAR SPACING, LIQUID & WATERFALL
// =========================================================================
console.log('2. Updating style.css...');

// Update .coins-pill-inset and add .coin-plus-badge
const oldCoinsPillCss = `.coins-pill-inset {
  display: inline-flex;
  align-items: center;
  background: #1a2334;
  border-radius: 24px;
  padding: 2px 18px 2px 2px;
  box-shadow: inset 0 3px 6px rgba(0, 0, 0, 0.8), inset 0 1px 2px rgba(0, 0, 0, 0.95), 0 1px 1px rgba(255, 255, 255, 0.08);
  border: 1.5px solid rgba(255, 255, 255, 0.06);
  gap: 10px;
  height: 42px;
  box-sizing: border-box;
}`;

const newCoinsPillCss = `.coins-pill-inset {
  display: inline-flex;
  align-items: center;
  background: #1a2334;
  border-radius: 22px;
  padding: 2px 14px 2px 2px;
  box-shadow: inset 0 3px 6px rgba(0, 0, 0, 0.8), inset 0 1px 2px rgba(0, 0, 0, 0.95), 0 1px 1px rgba(255, 255, 255, 0.08);
  border: 1.5px solid rgba(255, 255, 255, 0.08);
  gap: 8px;
  height: 38px;
  box-sizing: border-box;
  flex-shrink: 0;
}`;

if (styleCss.includes(oldCoinsPillCss)) {
  styleCss = styleCss.replace(oldCoinsPillCss, newCoinsPillCss);
  console.log('Updated .coins-pill-inset in style.css.');
}

// Add .coin-plus-badge css if not present
if (!styleCss.includes('.coin-plus-badge')) {
  const coinPlusBadgeCss = `
/* Small Glowing Green (+) Badge Positioned Directly on Top of Coin Icon */
.coin-plus-badge {
  position: absolute;
  top: -2px;
  right: -3px;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 50%, #15803d 100%);
  border: 1.5px solid #ffffff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.6), 0 0 8px rgba(34, 197, 94, 0.7);
  color: #ffffff;
  font-family: system-ui, -apple-system, sans-serif;
  font-weight: 900;
  font-size: 0.82rem;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 5;
  transition: transform 0.15s ease;
  animation: coinPlusPulse 2.4s infinite ease-in-out;
}

@keyframes coinPlusPulse {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.6), 0 0 6px rgba(34, 197, 94, 0.6);
  }
  50% {
    transform: scale(1.12);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.7), 0 0 12px rgba(74, 222, 128, 0.95);
  }
}
`;
  styleCss = styleCss.replace('.coin-3d-icon {', coinPlusBadgeCss + '\n.coin-3d-icon {');
  console.log('Added .coin-plus-badge CSS.');
}

// Update .coin-3d-icon to position: relative
styleCss = styleCss.replace(
  /\.coin-3d-icon\s*\{[\s\S]*?width:\s*38px;[\s\S]*?height:\s*38px;[\s\S]*?\}/,
  `.coin-3d-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  position: relative;
  margin-left: -1px;
}`
);

// Update .coin-amount-bold to font-size: 1.25rem
styleCss = styleCss.replace(
  /\.coin-amount-bold\s*\{[\s\S]*?font-size:\s*1\.35rem;/,
  `.coin-amount-bold {\n  font-family: inherit;\n  font-size: 1.24rem;`
);

// Ensure .brand-title-gold has white-space: nowrap
styleCss = styleCss.replace(
  /\.brand-title-gold\s*\{[\s\S]*?font-size:\s*1\.05rem;[\s\S]*?font-weight:\s*900;/,
  `.brand-title-gold {\n  font-size: 1.05rem;\n  font-weight: 900;\n  white-space: nowrap;`
);

// Update .brand-name-wrap
styleCss = styleCss.replace(
  /\.brand-name-wrap\s*\{[\s\S]*?flex-direction:\s*column;/,
  `.brand-name-wrap {\n  display: flex;\n  flex-direction: column;\n  white-space: nowrap;\n  min-width: 0;`
);

// Update .game-top-bar and .game-sub-pill-level
styleCss = styleCss.replace(
  /\.game-top-bar\s*\{[\s\S]*?padding:\s*12px 16px 8px;[\s\S]*?min-height:\s*50px;/,
  `.game-top-bar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 10px 14px 6px;\n  position: relative;\n  min-height: 48px;`
);

styleCss = styleCss.replace(
  /\.game-sub-pill-level\s*\{[\s\S]*?position:\s*absolute;[\s\S]*?left:\s*50%;[\s\S]*?transform:\s*translateX\(-50%\);[\s\S]*?padding:\s*6px 16px;/,
  `.game-sub-pill-level {\n  position: absolute;\n  left: 50%;\n  transform: translateX(-50%);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 7px;\n  background: #1a2334;\n  border-radius: 20px;\n  padding: 5px 14px;`
);

// Update waterfall animation in style.css: fluid rush animation
const oldWaterfallCssRegex = /\/\* Smooth continuous liquid waterfall - pure vibrant color \*\/[\s\S]*?#waterfall-glint-line\s*\{[\s\S]*?\}/;
const newWaterfallCss = `/* Smooth continuous flowing liquid waterfall - pure rich color stream */
#waterfall-outer-path {
  filter: drop-shadow(0 0 8px currentColor);
}

#waterfall-inner-stream {
  opacity: 0.95;
  filter: drop-shadow(0 0 4px currentColor);
}

#waterfall-glint-line {
  opacity: 0.8;
  stroke-dasharray: 20 8;
  animation: waterfallFlowRush 0.28s linear infinite;
}

@keyframes waterfallFlowRush {
  0% { stroke-dashoffset: 28; }
  100% { stroke-dashoffset: 0; }
}`;

if (oldWaterfallCssRegex.test(styleCss)) {
  styleCss = styleCss.replace(oldWaterfallCssRegex, newWaterfallCss);
  console.log('Updated waterfall CSS in style.css.');
}

fs.writeFileSync(cssPath, styleCss, 'utf8');

// =========================================================================
// 3. UPDATE LEVELS.JS: PROMINENT & PERFECT 10-COLOR LIQUID PALETTE
// =========================================================================
console.log('3. Updating liquid palette in levels.js...');

const newLiquidPaletteCode = `const LIQUID_PALETTE = [
  {
    id: 1,
    name: 'Ruby Red',
    topColor: '#FF6B81',
    bottomColor: '#B70928',
    gradient: 'linear-gradient(180deg, #FF6B81 0%, #FF1744 45%, #B70928 100%)',
    glow: 'rgba(255, 23, 68, 0.85)',
    streamColor: '#FF1744',
    capColor: '#D50000',
    capDark: '#4A0000'
  },
  {
    id: 2,
    name: 'Electric Cyan',
    topColor: '#66E5FF',
    bottomColor: '#0055D4',
    gradient: 'linear-gradient(180deg, #66E5FF 0%, #00A3FF 45%, #0055D4 100%)',
    glow: 'rgba(0, 163, 255, 0.85)',
    streamColor: '#00A3FF',
    capColor: '#0077E6',
    capDark: '#0A2558'
  },
  {
    id: 3,
    name: 'Sunny Gold',
    topColor: '#FFF885',
    bottomColor: '#E69500',
    gradient: 'linear-gradient(180deg, #FFF885 0%, #FFD000 45%, #E69500 100%)',
    glow: 'rgba(255, 208, 0, 0.85)',
    streamColor: '#FFD000',
    capColor: '#F59E0B',
    capDark: '#663C00'
  },
  {
    id: 4,
    name: 'Royal Purple',
    topColor: '#E4B5FF',
    bottomColor: '#6B11B2',
    gradient: 'linear-gradient(180deg, #E4B5FF 0%, #A855F7 45%, #6B11B2 100%)',
    glow: 'rgba(168, 85, 247, 0.85)',
    streamColor: '#A855F7',
    capColor: '#7E22CE',
    capDark: '#35065E'
  },
  {
    id: 5,
    name: 'Emerald Green',
    topColor: '#7CFFB0',
    bottomColor: '#008736',
    gradient: 'linear-gradient(180deg, #7CFFB0 0%, #10C955 45%, #008736 100%)',
    glow: 'rgba(16, 201, 85, 0.85)',
    streamColor: '#10C955',
    capColor: '#05963E',
    capDark: '#004218'
  },
  {
    id: 6,
    name: 'Tangerine Orange',
    topColor: '#FFC77A',
    bottomColor: '#C23800',
    gradient: 'linear-gradient(180deg, #FFC77A 0%, #FF6E00 45%, #C23800 100%)',
    glow: 'rgba(255, 110, 0, 0.85)',
    streamColor: '#FF6E00',
    capColor: '#EA580C',
    capDark: '#5E1800'
  },
  {
    id: 7,
    name: 'Hot Magenta',
    topColor: '#FFA1D8',
    bottomColor: '#9C004E',
    gradient: 'linear-gradient(180deg, #FFA1D8 0%, #FF1493 45%, #9C004E 100%)',
    glow: 'rgba(255, 20, 147, 0.85)',
    streamColor: '#FF1493',
    capColor: '#C2185B',
    capDark: '#540026'
  },
  {
    id: 8,
    name: 'Pearl Diamond',
    topColor: '#FFFFFF',
    bottomColor: '#94A3B8',
    gradient: 'linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 45%, #94A3B8 100%)',
    glow: 'rgba(255, 255, 255, 0.95)',
    streamColor: '#F8FAFC',
    capColor: '#E2E8F0',
    capDark: '#475569'
  },
  {
    id: 9,
    name: 'Toffee Caramel Brown',
    topColor: '#FFD799',
    bottomColor: '#6B3200',
    gradient: 'linear-gradient(180deg, #FFD799 0%, #D97706 45%, #6B3200 100%)',
    glow: 'rgba(217, 119, 6, 0.85)',
    streamColor: '#D97706',
    capColor: '#B45309',
    capDark: '#3D1B00'
  },
  {
    id: 10,
    name: 'Obsidian Slate',
    topColor: '#94A3B8',
    bottomColor: '#0F172A',
    gradient: 'linear-gradient(180deg, #94A3B8 0%, #334155 45%, #0F172A 100%)',
    glow: 'rgba(100, 116, 139, 0.85)',
    streamColor: '#475569',
    capColor: '#334155',
    capDark: '#020617'
  }
];`;

levelsJs = levelsJs.replace(/const LIQUID_PALETTE = \[[\s\S]*?\n\];/, newLiquidPaletteCode);
fs.writeFileSync(levelsPath, levelsJs, 'utf8');
console.log('Updated LIQUID_PALETTE in levels.js.');

// =========================================================================
// 4. UPDATE GAME.JS: TACTILE POUR & STREAM ANIMATION
// =========================================================================
console.log('4. Updating game.js pour animation...');

// In animateTactilePour, calibrate sLipX, sLipY, Bézier curve, and stream colors
gameJs = gameJs.replace(
  /if \(glintLine\) \{\s*glintLine\.setAttribute\('d', pathD\);\s*\}/,
  `if (glintLine) {
        glintLine.setAttribute('d', pathD);
        glintLine.style.stroke = colorData.topColor;
        glintLine.style.color = colorData.glow;
      }`
);

// Ensure the Bézier curve has natural arching parabolic flow:
gameJs = gameJs.replace(
  /const cp1X = isPouringRight \? \(sLipX \+ 16\) : \(sLipX - 16\);[\s\S]*?const pathD = `M \$\{sLipX\} \$\{sLipY\} C \$\{cp1X\} \$\{cp1Y\}, \$\{cp2X\} \$\{cp2Y\}, \$\{dCenterX\} \$\{liquidSurfaceY\}`;/,
  `// Dynamic parabolic fluid arch
      const cp1X = isPouringRight ? (sLipX + 18) : (sLipX - 18);
      const cp1Y = sLipY + 20;
      const cp2X = dCenterX;
      const cp2Y = sLipY + Math.max(28, (liquidSurfaceY - sLipY) * 0.45);
      const pathD = \`M \${sLipX} \${sLipY} C \${cp1X} \${cp1Y}, \${cp2X} \${cp2Y}, \${dCenterX} \${liquidSurfaceY}\`;`
);

// Keep + Tube button enabled in ad mode:
gameJs = gameJs.replace(
  /const isMaxReached = \(this\.extraTubesAddedCount >= this\.maxExtraTubes\) \|\| \(this\.tubes\.length >= 12\);/,
  `const isMaxReached = (this.extraTubesAddedCount >= 3) || (this.tubes.length >= 12);`
);

fs.writeFileSync(gamePath, gameJs, 'utf8');
console.log('Updated game.js.');

console.log('ALL FIXES COMPLETED SUCCESSFULLY!');
