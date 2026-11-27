const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const indexPath = path.join(rootDir, 'www', 'index.html');
const cssPath = path.join(rootDir, 'www', 'css', 'style.css');
const levelsPath = path.join(rootDir, 'www', 'js', 'levels.js');
const gamePath = path.join(rootDir, 'www', 'js', 'game.js');

console.log('Reading files...');
let indexHtml = fs.readFileSync(indexPath, 'utf8');
let styleCss = fs.readFileSync(cssPath, 'utf8');
let levelsJs = fs.readFileSync(levelsPath, 'utf8');
let gameJs = fs.readFileSync(gamePath, 'utf8');

// =========================================================================
// 1. UPDATE INDEX.HTML: Remove white dotted lines & white core from waterfall
// =========================================================================
console.log('Updating index.html waterfall...');
const oldWaterfallRegex = /<!-- Realistic Curved Liquid Waterfall SVG.*?<\/svg>/s;
const newWaterfallSvg = `<!-- Realistic Curved Liquid Waterfall SVG (Exact Pic 2 Reference - Pure Smooth Liquid, No White Dotted Lines) -->
        <svg id="pour-waterfall-svg" class="pour-waterfall-svg">
          <defs>
            <filter id="waterfall-liquid-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="3.5" flood-color="currentColor" flood-opacity="0.85"/>
            </filter>
          </defs>
          <path id="waterfall-outer-path" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" filter="url(#waterfall-liquid-glow)"/>
          <path id="waterfall-inner-stream" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
        </svg>`;

if (!oldWaterfallRegex.test(indexHtml)) {
  console.error('Could not find waterfall in index.html');
} else {
  indexHtml = indexHtml.replace(oldWaterfallRegex, newWaterfallSvg);
  console.log('Waterfall updated in index.html!');
}

// Ensure coin in index.html has embossed 3D gold '$' symbol
const oldCoinText = `<text x="19" y="24.6" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="16.5" fill="#78350f" text-anchor="middle">$</text>
                <text x="19" y="24.0" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="16.5" fill="#92400e" text-anchor="middle">$</text>
                <text x="19" y="23.2" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="16.5" fill="#fffde7" text-anchor="middle">$</text>`;

const newCoinText = `<text x="19" y="24.5" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="16.5" fill="#78350f" text-anchor="middle">$</text>
                <text x="19" y="23.8" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="16.5" fill="#b45309" text-anchor="middle">$</text>
                <text x="19" y="23.0" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="16.5" fill="#ffe082" text-anchor="middle">$</text>
                <text x="19" y="22.4" font-family="'Arial Black', Impact, sans-serif" font-weight="900" font-size="16.5" fill="#fffde7" text-anchor="middle">$</text>`;

indexHtml = indexHtml.split(oldCoinText).join(newCoinText);

fs.writeFileSync(indexPath, indexHtml, 'utf8');
console.log('index.html saved successfully.');

// =========================================================================
// 2. UPDATE STYLE.CSS: Remove #waterfall-ripple-path, add 3D cylindrical liquid sheen
// =========================================================================
console.log('Updating style.css...');

// Remove #waterfall-ripple-path and @keyframes streamFlowDash
const oldRippleCss = `#waterfall-ripple-path {
  animation: streamFlowDash 0.18s linear infinite;
}

@keyframes streamFlowDash {
  from { stroke-dashoffset: 16; }
  to { stroke-dashoffset: 0; }
}`;

if (styleCss.includes(oldRippleCss)) {
  styleCss = styleCss.replace(oldRippleCss, `/* Smooth continuous liquid waterfall - pure vibrant color */
#waterfall-inner-stream {
  opacity: 0.85;
}`);
  console.log('Removed #waterfall-ripple-path from style.css');
}

// Remove repeating white gradient in #vertical-pour-stream::after
styleCss = styleCss.replace(
  /background:\s*repeating-linear-gradient\([\s\S]*?animation:\s*liquidStreamFlow 0\.18s linear infinite;/g,
  'background: currentColor;\n  opacity: 0.9;'
);

// Enhance .liquid-layer with 3D cylindrical lighting and specular gloss
const oldLiquidLayerRegex = /\.liquid-layer\s*\{[\s\S]*?z-index:\s*5;\s*\}/;
const newLiquidLayerCss = `.liquid-layer {
  width: 100%;
  height: 23.5%;
  position: relative;
  box-shadow: 
    inset 0 1.5px 2px rgba(255, 255, 255, 0.45), 
    inset 0 -1.5px 2px rgba(0, 0, 0, 0.32),
    0 1px 3px rgba(0, 0, 0, 0.2);
  transition: height 0.24s cubic-bezier(0.25, 1, 0.5, 1);
  overflow: visible;
  z-index: 5;
}

/* 3D Cylindrical lighting sheen across every liquid layer (Matching Game Logo) */
.liquid-layer::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.42) 0%,
    rgba(255, 255, 255, 0.18) 12%,
    transparent 30%,
    transparent 72%,
    rgba(0, 0, 0, 0.2) 88%,
    rgba(0, 0, 0, 0.4) 100%
  );
  pointer-events: none;
  z-index: 2;
}`;

if (oldLiquidLayerRegex.test(styleCss)) {
  styleCss = styleCss.replace(oldLiquidLayerRegex, newLiquidLayerCss);
  console.log('Updated .liquid-layer in style.css');
}

// Enhance .liquid-surface-meniscus
const oldMeniscusRegex = /\.liquid-surface-meniscus\s*\{[\s\S]*?z-index:\s*6;\s*\}/;
const newMeniscusCss = `.liquid-surface-meniscus {
  position: absolute;
  top: -4px;
  left: 2px;
  right: 2px;
  height: 8px;
  border-radius: 50%;
  opacity: 0.96;
  border-top: 1.5px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 1.5px 4px rgba(0, 0, 0, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.9);
  z-index: 6;
}`;

if (oldMeniscusRegex.test(styleCss)) {
  styleCss = styleCss.replace(oldMeniscusRegex, newMeniscusCss);
  console.log('Updated .liquid-surface-meniscus in style.css');
}

// Ensure coin amount text styling is crisp and warm gold
styleCss = styleCss.replace(
  /\.coin-amount-bold\s*\{[\s\S]*?\}/,
  `.coin-amount-bold {
  font-family: inherit;
  font-size: 1.35rem;
  font-weight: 900;
  color: #f6be42;
  letter-spacing: 0.5px;
  text-shadow: 0 1.5px 3px rgba(0, 0, 0, 0.85);
  line-height: 1;
}`
);

fs.writeFileSync(cssPath, styleCss, 'utf8');
console.log('style.css saved successfully.');

// =========================================================================
// 3. UPDATE LEVELS.JS: Premium vibrant colors matching game logo
// =========================================================================
console.log('Updating levels.js LIQUID_PALETTE...');
const newPalette = `const LIQUID_PALETTE = [
  {
    id: 1,
    name: 'Emerald Mint',
    topColor: '#5dfec0',
    bottomColor: '#00a844',
    gradient: 'linear-gradient(180deg, #5dfec0 0%, #00e676 48%, #00a844 100%)',
    glow: 'rgba(0, 230, 118, 0.85)',
    streamColor: '#00f5a0',
    capColor: '#00e676',
    capDark: '#00693e'
  },
  {
    id: 2,
    name: 'Royal Purple',
    topColor: '#d8b4fe',
    bottomColor: '#6b21a8',
    gradient: 'linear-gradient(180deg, #d8b4fe 0%, #a855f7 48%, #6b21a8 100%)',
    glow: 'rgba(168, 85, 247, 0.85)',
    streamColor: '#c084fc',
    capColor: '#a855f7',
    capDark: '#581c87'
  },
  {
    id: 3,
    name: 'Coral Pink',
    topColor: '#ffb3ba',
    bottomColor: '#d81b60',
    gradient: 'linear-gradient(180deg, #ffb3ba 0%, #ff6b81 48%, #d81b60 100%)',
    glow: 'rgba(255, 107, 129, 0.85)',
    streamColor: '#ff758c',
    capColor: '#ff6b81',
    capDark: '#9f1239'
  },
  {
    id: 4,
    name: 'Electric Cyan',
    topColor: '#67e8f9',
    bottomColor: '#0284c7',
    gradient: 'linear-gradient(180deg, #67e8f9 0%, #00d2ff 48%, #0284c7 100%)',
    glow: 'rgba(0, 210, 255, 0.85)',
    streamColor: '#00d2ff',
    capColor: '#00d2ff',
    capDark: '#0369a1'
  },
  {
    id: 5,
    name: 'Sunshine Gold',
    topColor: '#fff9a6',
    bottomColor: '#eab308',
    gradient: 'linear-gradient(180deg, #fff9a6 0%, #ffd600 48%, #f57f17 100%)',
    glow: 'rgba(255, 214, 0, 0.85)',
    streamColor: '#ffd600',
    capColor: '#ffd600',
    capDark: '#b45309'
  },
  {
    id: 6,
    name: 'Sunset Orange',
    topColor: '#ffe0b2',
    bottomColor: '#e65100',
    gradient: 'linear-gradient(180deg, #ffe0b2 0%, #ff9100 48%, #e65100 100%)',
    glow: 'rgba(255, 145, 0, 0.85)',
    streamColor: '#ff9100',
    capColor: '#ff9100',
    capDark: '#9a3412'
  },
  {
    id: 7,
    name: 'Ruby Crimson',
    topColor: '#ff8a80',
    bottomColor: '#b71c1c',
    gradient: 'linear-gradient(180deg, #ff8a80 0%, #ff1744 48%, #b71c1c 100%)',
    glow: 'rgba(255, 23, 68, 0.85)',
    streamColor: '#ff1744',
    capColor: '#ff1744',
    capDark: '#880e4f'
  },
  {
    id: 8,
    name: 'Cobalt Blue',
    topColor: '#c7d2fe',
    bottomColor: '#312e81',
    gradient: 'linear-gradient(180deg, #c7d2fe 0%, #4f46e5 48%, #312e81 100%)',
    glow: 'rgba(99, 102, 241, 0.85)',
    streamColor: '#6366f1',
    capColor: '#4f46e5',
    capDark: '#1e1b4b'
  }
];`;

levelsJs = levelsJs.replace(/const LIQUID_PALETTE = \[[\s\S]*?\];/, newPalette);
fs.writeFileSync(levelsPath, levelsJs, 'utf8');
console.log('levels.js saved successfully.');

// =========================================================================
// 4. UPDATE GAME.JS: Handle waterfallInnerStream without white dotted lines
// =========================================================================
console.log('Updating game.js waterfall references...');

// Update HUD initialization
gameJs = gameJs.replace(
  /waterfallOuterPath:\s*document\.getElementById\('waterfall-outer-path'\),\s*waterfallCorePath:\s*document\.getElementById\('waterfall-core-path'\),\s*waterfallRipplePath:\s*document\.getElementById\('waterfall-ripple-path'\),/,
  `waterfallOuterPath: document.getElementById('waterfall-outer-path'),
      waterfallInnerStream: document.getElementById('waterfall-inner-stream'),`
);

// Update animateTactilePour
gameJs = gameJs.replace(
  /const outerPath = this\.hud\.waterfallOuterPath;\s*const corePath = this\.hud\.waterfallCorePath;\s*const ripplePath = this\.hud\.waterfallRipplePath;/,
  `const outerPath = this.hud.waterfallOuterPath;
    const innerStream = this.hud.waterfallInnerStream;`
);

gameJs = gameJs.replace(
  /if \(outerPath\) \{[\s\S]*?if \(ripplePath\) \{[\s\S]*?ripplePath\.setAttribute\('d', pathD\);\s*\}/,
  `if (outerPath) {
        outerPath.setAttribute('d', pathD);
        outerPath.style.stroke = colorData.streamColor || colorData.topColor;
        outerPath.style.color = colorData.glow;
      }
      if (innerStream) {
        innerStream.setAttribute('d', pathD);
        innerStream.style.stroke = colorData.topColor;
        innerStream.style.color = colorData.glow;
      }`
);

fs.writeFileSync(gamePath, gameJs, 'utf8');
console.log('game.js saved successfully.');
console.log('All updates applied cleanly!');
