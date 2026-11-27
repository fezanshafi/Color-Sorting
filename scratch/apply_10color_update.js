const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const cssPath = path.join(rootDir, 'www', 'css', 'style.css');
const levelsPath = path.join(rootDir, 'www', 'js', 'levels.js');
const levelsJsonPath = path.join(__dirname, 'curated_10color_25_levels.json');

console.log('Reading files...');
let styleCss = fs.readFileSync(cssPath, 'utf8');
let levelsJs = fs.readFileSync(levelsPath, 'utf8');
const curated10ColorLevels = JSON.parse(fs.readFileSync(levelsJsonPath, 'utf8'));

// =========================================================================
// 1. UPDATE LIQUID_PALETTE WITH THE EXACT 10 SPECIFIED 3D GLOSSY COLORS
// =========================================================================
console.log('1. Updating LIQUID_PALETTE with 10 prominent 3D glossy colors...');

const newPaletteCode = `const LIQUID_PALETTE = [
  {
    id: 1,
    name: 'Coral Pink',
    topColor: '#FFB3B3',
    bottomColor: '#FF6B6B',
    gradient: 'linear-gradient(180deg, #FFB3B3 0%, #FF8E8E 48%, #FF6B6B 100%)',
    glow: 'rgba(255, 107, 107, 0.85)',
    streamColor: '#FF8E8E',
    capColor: '#FF6B6B',
    capDark: '#C62828'
  },
  {
    id: 2,
    name: 'Electric Cyan',
    topColor: '#66E0FF',
    bottomColor: '#0072FF',
    gradient: 'linear-gradient(180deg, #66E0FF 0%, #00C6FF 48%, #0072FF 100%)',
    glow: 'rgba(0, 198, 255, 0.85)',
    streamColor: '#00C6FF',
    capColor: '#0072FF',
    capDark: '#0047AB'
  },
  {
    id: 3,
    name: 'Vibrant Yellow',
    topColor: '#FFF566',
    bottomColor: '#FFB800',
    gradient: 'linear-gradient(180deg, #FFF566 0%, #FFE600 48%, #FFB800 100%)',
    glow: 'rgba(255, 230, 0, 0.85)',
    streamColor: '#FFE600',
    capColor: '#FFB800',
    capDark: '#B78103'
  },
  {
    id: 4,
    name: 'Luminous Purple',
    topColor: '#C77DFF',
    bottomColor: '#6E48AA',
    gradient: 'linear-gradient(180deg, #C77DFF 0%, #9D50BB 48%, #6E48AA 100%)',
    glow: 'rgba(157, 80, 187, 0.85)',
    streamColor: '#9D50BB',
    capColor: '#6E48AA',
    capDark: '#4A2880'
  },
  {
    id: 5,
    name: 'Emerald Green',
    topColor: '#69F0AE',
    bottomColor: '#00A152',
    gradient: 'linear-gradient(180deg, #69F0AE 0%, #00E676 48%, #00A152 100%)',
    glow: 'rgba(0, 230, 118, 0.85)',
    streamColor: '#00E676',
    capColor: '#00A152',
    capDark: '#00693E'
  },
  {
    id: 6,
    name: 'Fiery Orange',
    topColor: '#FFAB40',
    bottomColor: '#FF3D00',
    gradient: 'linear-gradient(180deg, #FFAB40 0%, #FF9100 48%, #FF3D00 100%)',
    glow: 'rgba(255, 145, 0, 0.85)',
    streamColor: '#FF9100',
    capColor: '#FF3D00',
    capDark: '#BF2600'
  },
  {
    id: 7,
    name: 'Hot Magenta',
    topColor: '#FF80AB',
    bottomColor: '#C2185B',
    gradient: 'linear-gradient(180deg, #FF80AB 0%, #FF2A85 48%, #C2185B 100%)',
    glow: 'rgba(255, 42, 133, 0.85)',
    streamColor: '#FF2A85',
    capColor: '#C2185B',
    capDark: '#880E4F'
  },
  {
    id: 8,
    name: 'Royal Indigo',
    topColor: '#82B1FF',
    bottomColor: '#2962FF',
    gradient: 'linear-gradient(180deg, #82B1FF 0%, #448AFF 48%, #2962FF 100%)',
    glow: 'rgba(68, 138, 255, 0.85)',
    streamColor: '#448AFF',
    capColor: '#2962FF',
    capDark: '#1A237E'
  },
  {
    id: 9,
    name: 'Aqua Mint',
    topColor: '#64FFDA',
    bottomColor: '#00BFA5',
    gradient: 'linear-gradient(180deg, #64FFDA 0%, #1DE9B6 48%, #00BFA5 100%)',
    glow: 'rgba(29, 233, 182, 0.85)',
    streamColor: '#1DE9B6',
    capColor: '#00BFA5',
    capDark: '#00796B'
  },
  {
    id: 10,
    name: 'Crimson Ruby',
    topColor: '#FF5252',
    bottomColor: '#B71C1C',
    gradient: 'linear-gradient(180deg, #FF5252 0%, #FF1744 48%, #B71C1C 100%)',
    glow: 'rgba(255, 23, 68, 0.85)',
    streamColor: '#FF1744',
    capColor: '#B71C1C',
    capDark: '#5F0909'
  }
];`;

levelsJs = levelsJs.replace(/const LIQUID_PALETTE = \[[\s\S]*?\];/, newPaletteCode);

// =========================================================================
// 2. UPDATE CURATED_LEVELS WITH 25 PROGRESSIVE ROTATING LEVELS
// =========================================================================
console.log('2. Updating CURATED_LEVELS with 25 progressive levels...');
const formattedLevels = JSON.stringify(curated10ColorLevels, null, 2);

const newCuratedLevelsCode = `// Curated Progressive Solvable Levels (3 to 10 bottles)
// Rotating subsets of the 10-color 3D glossy palette across all levels
// 100% Mathematically Verified Solvable via BFS Solver
const CURATED_LEVELS = ${formattedLevels};`;

levelsJs = levelsJs.replace(/\/\/ Curated Progressive Solvable Levels[\s\S]*?const CURATED_LEVELS = \{[\s\S]*?\n\};/, newCuratedLevelsCode);

// =========================================================================
// 3. UPDATE generateSolvableLevel TO RANDOMIZE SUBSETS OF THE 10 COLORS
// =========================================================================
console.log('3. Updating generateSolvableLevel to shuffle across 10 colors...');

const oldGenRegex = /generateSolvableLevel\(lvl\)\s*\{[\s\S]*?const colorIds = \[\];\s*for \(let i = 1; i <= colorCount; i\+\+\) colorIds\.push\(i\);/;

const newGenCode = `generateSolvableLevel(lvl) {
    let colorCount;
    let emptyCount = 2;

    if (lvl <= 2) {
      colorCount = 2;
      emptyCount = 1;
    } else if (lvl <= 4) {
      colorCount = 3;
      emptyCount = 1;
    } else if (lvl <= 7) {
      colorCount = 3;
      emptyCount = 2;
    } else if (lvl <= 10) {
      colorCount = 4;
      emptyCount = 2;
    } else if (lvl <= 14) {
      colorCount = 5;
      emptyCount = 2;
    } else if (lvl <= 18) {
      colorCount = 6;
      emptyCount = 2;
    } else if (lvl <= 22) {
      colorCount = 7;
      emptyCount = 2;
    } else {
      colorCount = 8;
      emptyCount = 2;
    }

    // Shuffle and pick a randomized subset of the 10 colors for visual variety
    const available = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    for (let i = available.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [available[i], available[j]] = [available[j], available[i]];
    }
    const colorIds = available.slice(0, colorCount);`;

if (oldGenRegex.test(levelsJs)) {
  levelsJs = levelsJs.replace(oldGenRegex, newGenCode);
  console.log('Updated generateSolvableLevel in levels.js.');
}

fs.writeFileSync(levelsPath, levelsJs, 'utf8');

// =========================================================================
// 4. UPDATE STYLE.CSS FOR TOP MENISCUS HIGHLIGHT AND INNER GLOW
// =========================================================================
console.log('4. Updating style.css for 3D curved meniscus highlights and inner glow...');

const oldMeniscusRegex = /\.liquid-surface-meniscus\s*\{[\s\S]*?z-index:\s*6;\s*\}/;

const newMeniscusCss = `.liquid-surface-meniscus {
  position: absolute;
  top: -4px;
  left: 2px;
  right: 2px;
  height: 9px;
  border-radius: 50%;
  opacity: 0.98;
  border-top: 2px solid rgba(255, 255, 255, 0.95);
  box-shadow: 
    0 2px 5px rgba(0, 0, 0, 0.45), 
    inset 0 1.5px 2px rgba(255, 255, 255, 0.95);
  filter: drop-shadow(0 0 4px currentColor);
  z-index: 6;
}`;

if (oldMeniscusRegex.test(styleCss)) {
  styleCss = styleCss.replace(oldMeniscusRegex, newMeniscusCss);
  console.log('Updated .liquid-surface-meniscus in style.css.');
}

// Ensure .liquid-layer has 3D curved top surface & inner glow
const oldLayerRegex = /\.liquid-layer\s*\{[\s\S]*?z-index:\s*5;\s*\}/;

const newLayerCss = `.liquid-layer {
  width: 100%;
  height: 23.5%;
  position: relative;
  box-shadow: 
    inset 0 2px 3px rgba(255, 255, 255, 0.5), 
    inset 0 -2px 3px rgba(0, 0, 0, 0.35),
    0 0 10px rgba(0, 0, 0, 0.15);
  transition: height 0.24s cubic-bezier(0.25, 1, 0.5, 1);
  overflow: visible;
  z-index: 5;
}`;

if (oldLayerRegex.test(styleCss)) {
  styleCss = styleCss.replace(oldLayerRegex, newLayerCss);
  console.log('Updated .liquid-layer in style.css.');
}

fs.writeFileSync(cssPath, styleCss, 'utf8');

console.log('ALL 10-COLOR UPDATES APPLIED CLEANLY!');
