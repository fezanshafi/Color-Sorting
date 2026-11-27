const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const indexPath = path.join(rootDir, 'www', 'index.html');
const cssPath = path.join(rootDir, 'www', 'css', 'style.css');
const levelsPath = path.join(rootDir, 'www', 'js', 'levels.js');
const gamePath = path.join(rootDir, 'www', 'js', 'game.js');

console.log('Loading files for Turn 27 exact art fixes...');
let indexHtml = fs.readFileSync(indexPath, 'utf8');
let styleCss = fs.readFileSync(cssPath, 'utf8');
let levelsJs = fs.readFileSync(levelsPath, 'utf8');
let gameJs = fs.readFileSync(gamePath, 'utf8');

// =========================================================================
// 1. INDEX.HTML: MOVE (+) BADGE TO TOP-RIGHT END OF COINS CAPSULE
// =========================================================================
console.log('1. Moving (+) badge to end (top-right) of coins capsule in index.html...');

// Header coins pill in index.html
const oldHeaderCoinsPillRegex = /<div id="btn-header-coins-pill" class="coins-pill-inset coins-pill-interactive"[^>]*>[\s\S]*?<\/div>\s*<\/div>/;

// Let's replace the whole #btn-header-coins-pill cleanly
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
            </div>
            <span id="header-coins-text" class="coin-amount-bold">1,800</span>
            <div class="coin-plus-badge" title="Watch Ad for +50 Free Coins">+</div>
          </div>`;

// Game top bar coins pill in index.html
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
          </div>
          <span id="game-coins-text" class="coin-amount-bold">1,800</span>
          <div class="coin-plus-badge" title="Watch Ad for +50 Free Coins">+</div>
        </div>`;

// Update #btn-header-coins-pill
indexHtml = indexHtml.replace(/<div id="btn-header-coins-pill" class="coins-pill-inset coins-pill-interactive"[\s\S]*?<\/span>\s*<\/div>/, newHeaderCoinsPill);
// Update #btn-game-coins-pill
indexHtml = indexHtml.replace(/<div id="btn-game-coins-pill" class="coins-pill-inset coins-pill-interactive"[\s\S]*?<\/span>\s*<\/div>/, newGameCoinsPill);

// Update pour waterfall SVG in index.html (Solid smooth laminar stream, exact Pic 2)
const newWaterfallSvg = `<svg id="pour-waterfall-svg" class="pour-waterfall-svg">
          <defs>
            <filter id="waterfall-liquid-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="currentColor" flood-opacity="0.9"/>
            </filter>
          </defs>
          <!-- Outer luminous deep liquid jet (Exact Pic 2) -->
          <path id="waterfall-outer-path" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" filter="url(#waterfall-liquid-glow)"/>
          <!-- Inner solid fluid column matching Pic 2 (100% smooth, pure color) -->
          <path id="waterfall-inner-stream" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity="1"/>
          <!-- Specular cylindrical reflection glint down the column (solid, no dotted lines) -->
          <path id="waterfall-glint-line" fill="none" stroke="rgba(255, 255, 255, 0.75)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;

indexHtml = indexHtml.replace(/<svg id="pour-waterfall-svg" class="pour-waterfall-svg">[\s\S]*?<\/svg>/, newWaterfallSvg);

fs.writeFileSync(indexPath, indexHtml, 'utf8');
console.log('Updated index.html successfully.');

// =========================================================================
// 2. STYLE.CSS: COIN BADGE POSITION AT TOP-RIGHT END, LIQUID LAYERS, MENISCUS & TUBE
// =========================================================================
console.log('2. Updating style.css...');

// Update .coins-pill-inset padding and position
styleCss = styleCss.replace(
  /\.coins-pill-inset\s*\{[\s\S]*?border-radius:\s*22px;[\s\S]*?padding:\s*2px 14px 2px 2px;/,
  `.coins-pill-inset {
  position: relative;
  display: inline-flex;
  align-items: center;
  background: #1a2334;
  border-radius: 22px;
  padding: 2px 18px 2px 2px;`
);

// Update .coin-plus-badge to attach to the top-right corner of the coins pill
const newCoinPlusBadgeCss = `.coin-plus-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 50%, #15803d 100%);
  border: 2px solid #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.7), 0 0 10px rgba(34, 197, 94, 0.85);
  color: #ffffff;
  font-family: system-ui, -apple-system, sans-serif;
  font-weight: 900;
  font-size: 0.88rem;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 15;
  transition: transform 0.15s ease;
  animation: coinPlusPulse 2.4s infinite ease-in-out;
}`;

styleCss = styleCss.replace(/\.coin-plus-badge\s*\{[\s\S]*?animation:\s*coinPlusPulse 2\.4s infinite ease-in-out;\s*\}/, newCoinPlusBadgeCss);

// Remove stroke-dasharray and dash animation from #waterfall-glint-line (User explicitly requested NO DOTTED LINES)
const oldWaterfallGlintCss = /#waterfall-glint-line\s*\{[\s\S]*?animation:\s*waterfallFlowRush 0\.28s linear infinite;\s*\}/;
const newWaterfallGlintCss = `#waterfall-glint-line {
  opacity: 0.85;
}`;
if (oldWaterfallGlintCss.test(styleCss)) {
  styleCss = styleCss.replace(oldWaterfallGlintCss, newWaterfallGlintCss);
}

// Tube Body Section: Rounded U-tube bottom matching Pic 1
styleCss = styleCss.replace(
  /\.bottle-body-section\s*\{[\s\S]*?border-radius:\s*0 0 22px 22px;/,
  `.bottle-body-section {
  width: 100%;
  height: calc(100% - 12px);
  position: relative;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0.03) 40%, rgba(0, 0, 0, 0.45) 100%);
  border: 2.2px solid rgba(255, 255, 255, 0.28);
  border-top: none;
  border-radius: 0 0 26px 26px;`
);

// Liquid Layer: First child rounded bottom (fills U-tube bottom cleanly like Pic 1)
const liquidLayerFirstChild = `
/* First liquid layer fills the rounded U-tube bottom (Exact Pic 1 Reference) */
.liquid-layer:first-child {
  border-radius: 0 0 23px 23px;
}
`;
if (!styleCss.includes('.liquid-layer:first-child')) {
  styleCss = styleCss.replace('.liquid-layer {', liquidLayerFirstChild + '\n.liquid-layer {');
}

// 3D Liquid Layer Cylindrical Lighting Sheen (Matching Pic 1)
styleCss = styleCss.replace(
  /\.liquid-layer::before\s*\{[\s\S]*?z-index:\s*2;\s*\}/,
  `.liquid-layer::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.48) 0%,
    rgba(255, 255, 255, 0.2) 15%,
    transparent 35%,
    transparent 72%,
    rgba(0, 0, 0, 0.18) 88%,
    rgba(0, 0, 0, 0.32) 100%
  );
  pointer-events: none;
  z-index: 2;
  border-radius: inherit;
}`
);

// 3D Curved Meniscus on topmost liquid surface (Matching Pic 1)
styleCss = styleCss.replace(
  /\.liquid-surface-meniscus\s*\{[\s\S]*?z-index:\s*6;\s*\}/,
  `.liquid-surface-meniscus {
  position: absolute;
  top: -5px;
  left: 2px;
  right: 2px;
  height: 10px;
  border-radius: 50%;
  opacity: 0.98;
  border-top: 1.8px solid rgba(255, 255, 255, 0.95);
  box-shadow: 
    0 2px 4px rgba(0, 0, 0, 0.38), 
    inset 0 1.2px 2px rgba(255, 255, 255, 0.9);
  filter: drop-shadow(0 0 4px currentColor);
  z-index: 6;
}`
);

// Pour Stream Splash Crown & Bubbles (Matching Pic 2)
styleCss = styleCss.replace(
  /\.splash-foam\s*\{[\s\S]*?width:\s*40px;[\s\S]*?height:\s*10px;/,
  `.splash-foam {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 44px;
  height: 14px;
  border-radius: 50%;
  background: radial-gradient(ellipse, #ffffff 30%, currentColor 70%, transparent 92%);
  box-shadow: 0 0 10px currentColor, inset 0 1px 2px #ffffff;`
);

fs.writeFileSync(cssPath, styleCss, 'utf8');
console.log('Updated style.css successfully.');

// =========================================================================
// 3. LEVELS.JS: EXACT COLORS SAMPLED DIRECTLY FROM USER ATTACHED PIC 1
// =========================================================================
console.log('3. Updating liquid palette in levels.js from Pic 1...');

const pic1LiquidPaletteCode = `const LIQUID_PALETTE = [
  {
    id: 1,
    name: 'Coral Peach Pink',
    topColor: '#FFAAA0',
    bottomColor: '#D93B47',
    gradient: 'linear-gradient(180deg, #FFAAA0 0%, #FE7C84 48%, #D93B47 100%)',
    glow: 'rgba(254, 124, 132, 0.85)',
    streamColor: '#FE7C84',
    capColor: '#FF6B75',
    capDark: '#5E0C14'
  },
  {
    id: 2,
    name: 'Electric Sky Cyan',
    topColor: '#66E5FF',
    bottomColor: '#0077B6',
    gradient: 'linear-gradient(180deg, #66E5FF 0%, #10C0F2 48%, #0077B6 100%)',
    glow: 'rgba(16, 192, 242, 0.85)',
    streamColor: '#10C0F2',
    capColor: '#0099DE',
    capDark: '#00335A'
  },
  {
    id: 3,
    name: 'Vibrant Sunny Yellow',
    topColor: '#FFF885',
    bottomColor: '#E69500',
    gradient: 'linear-gradient(180deg, #FFF885 0%, #FCDC25 48%, #E69500 100%)',
    glow: 'rgba(252, 220, 37, 0.85)',
    streamColor: '#FCDC25',
    capColor: '#F59E0B',
    capDark: '#5E3800'
  },
  {
    id: 4,
    name: 'Royal Orchid Purple',
    topColor: '#D49EEA',
    bottomColor: '#5E1BA8',
    gradient: 'linear-gradient(180deg, #D49EEA 0%, #8E43DE 48%, #5E1BA8 100%)',
    glow: 'rgba(142, 67, 222, 0.85)',
    streamColor: '#8E43DE',
    capColor: '#7E22CE',
    capDark: '#35065E'
  },
  {
    id: 5,
    name: 'Emerald Mint Green',
    topColor: '#6AF1B7',
    bottomColor: '#007D4C',
    gradient: 'linear-gradient(180deg, #6AF1B7 0%, #01AF70 48%, #007D4C 100%)',
    glow: 'rgba(1, 175, 112, 0.85)',
    streamColor: '#01AF70',
    capColor: '#05963E',
    capDark: '#003B1E'
  },
  {
    id: 6,
    name: 'Tangerine Orange',
    topColor: '#FFD180',
    bottomColor: '#C23800',
    gradient: 'linear-gradient(180deg, #FFD180 0%, #FF7E00 48%, #C23800 100%)',
    glow: 'rgba(255, 126, 0, 0.85)',
    streamColor: '#FF7E00',
    capColor: '#EA580C',
    capDark: '#5E1800'
  },
  {
    id: 7,
    name: 'Hot Magenta',
    topColor: '#FFA1D8',
    bottomColor: '#9C004E',
    gradient: 'linear-gradient(180deg, #FFA1D8 0%, #FF1493 48%, #9C004E 100%)',
    glow: 'rgba(255, 20, 147, 0.85)',
    streamColor: '#FF1493',
    capColor: '#C2185B',
    capDark: '#540026'
  },
  {
    id: 8,
    name: 'Pearl Diamond White',
    topColor: '#FFFFFF',
    bottomColor: '#94A3B8',
    gradient: 'linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 48%, #94A3B8 100%)',
    glow: 'rgba(255, 255, 255, 0.95)',
    streamColor: '#F8FAFC',
    capColor: '#E2E8F0',
    capDark: '#475569'
  },
  {
    id: 9,
    name: 'Toffee Caramel Brown',
    topColor: '#FFE082',
    bottomColor: '#6B3200',
    gradient: 'linear-gradient(180deg, #FFE082 0%, #D97706 48%, #6B3200 100%)',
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
    gradient: 'linear-gradient(180deg, #94A3B8 0%, #334155 48%, #0F172A 100%)',
    glow: 'rgba(100, 116, 139, 0.85)',
    streamColor: '#475569',
    capColor: '#334155',
    capDark: '#020617'
  }
];`;

levelsJs = levelsJs.replace(/const LIQUID_PALETTE = \[[\s\S]*?\n\];/, pic1LiquidPaletteCode);
fs.writeFileSync(levelsPath, levelsJs, 'utf8');
console.log('Updated levels.js with exact Pic 1 palette.');

// =========================================================================
// 4. GAME.JS: AUTHENTIC REAL-LIFE POUR STREAM DYNAMICS (EXACT PIC 2)
// =========================================================================
console.log('4. Updating game.js pour stream dynamics to match Pic 2...');

// Replace animateTactilePour with exact hydrodynamic vertical waterfall column matching Pic 2
const oldAnimateTactilePourRegex = /async animateTactilePour\(sourceIdx, destIdx, colorData, transferCount, prevDestCount\) \{[\s\S]*?\n  \}/;

const newAnimateTactilePour = `async animateTactilePour(sourceIdx, destIdx, colorData, transferCount, prevDestCount) {
    const sEl = this.hud.bottlesContainer.querySelector(\`.glass-milk-bottle[data-index="\${sourceIdx}"]\`);
    const dEl = this.hud.bottlesContainer.querySelector(\`.glass-milk-bottle[data-index="\${destIdx}"]\`);

    if (!sEl || !dEl) return;

    const sRect = sEl.getBoundingClientRect();
    const dRect = dEl.getBoundingClientRect();
    const isPouringRight = dRect.left >= sRect.left;

    const destMouthX = dRect.left + (dRect.width / 2);
    const destMouthY = dRect.top;
    const sourceSpoutX = sRect.left + (sRect.width / 2);
    const sourceSpoutY = sRect.top + 8;

    // Angle and offset matching Pic 2 reference (~52 deg pour, mouth hovering right above dest mouth)
    const angle = isPouringRight ? 52 : -52;
    const targetSpoutX = isPouringRight ? (destMouthX - 16) : (destMouthX + 16);
    const targetSpoutY = destMouthY - 42;
    const deltaX = targetSpoutX - sourceSpoutX;
    const deltaY = targetSpoutY - sourceSpoutY;

    // 1. Tilt source bottle smoothly into pouring position (Pic 2)
    sEl.style.transformOrigin = '50% 8px';
    sEl.style.transition = 'transform 0.32s cubic-bezier(0.25, 1, 0.5, 1)';
    sEl.style.zIndex = '60';
    sEl.style.transform = \`translate(\${deltaX}px, \${deltaY}px) rotate(\${angle}deg)\`;

    await new Promise(r => setTimeout(r, 260));

    // ASMR Realistic Water Rush sound
    const fillRatio = (prevDestCount + transferCount) / this.maxCapacity;
    window.soundEngine.playPour(fillRatio, 0.5 + transferCount * 0.15);
    window.hapticsEngine.pour();

    const arenaEl = document.querySelector('.game-arena');
    const arenaRect = arenaEl ? arenaEl.getBoundingClientRect() : this.hud.bottlesContainer.getBoundingClientRect();
    const splash = this.hud.pourSplash;
    const waterfallSvg = this.hud.pourWaterfallSvg;
    const outerPath = this.hud.waterfallOuterPath;
    const innerStream = this.hud.waterfallInnerStream;
    const glintLine = this.hud.waterfallGlintLine;

    // Spout emission coordinates relative to arena:
    // Exits precisely from the lower rim lip of the tilted bottle mouth directly above destination tube
    const dCenterX = destMouthX - arenaRect.left;
    const sLipX = isPouringRight ? (dCenterX - 3) : (dCenterX + 3);
    const sLipY = (destMouthY - arenaRect.top) - 18;

    // 2. Liquid drainage from source & filling destination
    const sBody = sEl.querySelector('.bottle-body-section');
    const dBody = dEl.querySelector('.bottle-body-section');

    for (let k = 0; k < transferCount; k++) {
      const currentFillCount = prevDestCount + k + 1;
      const bodyHeight = dRect.height - 24;
      const liquidSurfaceY = (dRect.bottom - 12 - (currentFillCount * bodyHeight / this.maxCapacity)) - arenaRect.top;

      // Hydrodynamic parabolic waterfall stream (Exact Pic 2 Reference):
      // Emerges smoothly from tilted bottle mouth, curves with slight fluid inertia, then plunges in a straight vertical column into target tube center
      const cp1X = isPouringRight ? (dCenterX + 2) : (dCenterX - 2);
      const cp1Y = sLipY + 14;
      const cp2X = dCenterX;
      const cp2Y = sLipY + 28;
      const pathD = \`M \${sLipX} \${sLipY} C \${cp1X} \${cp1Y}, \${cp2X} \${cp2Y}, \${dCenterX} \${liquidSurfaceY}\`;

      if (outerPath) {
        outerPath.setAttribute('d', pathD);
        outerPath.style.stroke = colorData.streamColor || colorData.topColor;
        outerPath.style.color = colorData.glow;
      }
      if (innerStream) {
        innerStream.setAttribute('d', pathD);
        innerStream.style.stroke = colorData.streamColor || colorData.topColor;
        innerStream.style.color = colorData.glow;
      }
      if (glintLine) {
        glintLine.setAttribute('d', pathD);
      }
      if (waterfallSvg) {
        waterfallSvg.style.opacity = '1';
      }

      // Dynamic bubbling splash crown & droplets at destination liquid surface (Exact Pic 2)
      if (splash) {
        splash.style.left = \`\${dCenterX}px\`;
        splash.style.top = \`\${liquidSurfaceY - 6}px\`;
        splash.style.color = colorData.streamColor || colorData.topColor;
        splash.classList.add('active');
      }

      // Smooth draining of source top layer
      if (sBody && sBody.lastElementChild) {
        sBody.lastElementChild.style.transition = 'height 0.42s ease, opacity 0.42s ease';
        sBody.lastElementChild.style.height = '0%';
        sBody.lastElementChild.style.opacity = '0';
        setTimeout(() => {
          if (sBody.lastElementChild) sBody.lastElementChild.remove();
        }, 380);
      }

      // Smooth rising of destination new layer
      if (dBody) {
        const newLayer = document.createElement('div');
        newLayer.className = 'liquid-layer';
        newLayer.style.background = colorData.gradient;
        newLayer.style.height = '0%';
        newLayer.style.transition = 'height 0.42s cubic-bezier(0.2, 0.9, 0.3, 1)';

        // If topmost layer, add the 3D curved meniscus
        const meniscus = document.createElement('div');
        meniscus.className = 'liquid-surface-meniscus';
        meniscus.style.background = colorData.topColor;
        newLayer.appendChild(meniscus);

        dBody.appendChild(newLayer);

        requestAnimationFrame(() => {
          newLayer.style.height = '23.5%';
        });
      }

      await new Promise(r => setTimeout(r, 450));
    }

    await new Promise(r => setTimeout(r, 120));

    if (waterfallSvg) waterfallSvg.style.opacity = '0';
    if (splash) splash.classList.remove('active');

    // 4. Return source bottle upright smoothly
    sEl.style.transition = 'transform 0.32s cubic-bezier(0.34, 1.4, 0.64, 1)';
    sEl.style.transform = 'translate(0px, 0px) rotate(0deg)';
    sEl.style.zIndex = '1';

    await new Promise(r => setTimeout(r, 320));
    sEl.style.transition = '';
    sEl.style.transform = '';
  }`;

if (oldAnimateTactilePourRegex.test(gameJs)) {
  gameJs = gameJs.replace(oldAnimateTactilePourRegex, newAnimateTactilePour);
  console.log('Replaced animateTactilePour in game.js.');
} else {
  console.error('Could not match oldAnimateTactilePourRegex in game.js!');
}

fs.writeFileSync(gamePath, gameJs, 'utf8');
console.log('Updated game.js successfully.');
console.log('ALL TURN 27 FIXES APPLIED SUCCESSFULLY!');
