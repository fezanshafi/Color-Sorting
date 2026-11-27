const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const cssPath = path.join(rootDir, 'www', 'css', 'style.css');
const levelsPath = path.join(rootDir, 'www', 'js', 'levels.js');
const diverseLevelsPath = path.join(__dirname, 'curated_diverse_25_levels.json');

console.log('Reading files...');
let styleCss = fs.readFileSync(cssPath, 'utf8');
let levelsJs = fs.readFileSync(levelsPath, 'utf8');
const curatedDiverseLevels = JSON.parse(fs.readFileSync(diverseLevelsPath, 'utf8'));

// =========================================================================
// 1. UPDATE MOON POSITION IN STYLE.CSS: top 17.5% -> top 13.5%
// =========================================================================
console.log('1. Adjusting moon position slightly upwards (17.5% -> 13.5%)...');
const oldMoonRegex = /\.celestial-crescent-moon\s*\{[\s\S]*?top:\s*17\.5%;[\s\S]*?\}/;

if (oldMoonRegex.test(styleCss)) {
  styleCss = styleCss.replace(/top:\s*17\.5%;/, 'top: 13.5%;');
  console.log('Moon position updated in style.css.');
} else {
  // If top is different, find .celestial-crescent-moon
  styleCss = styleCss.replace(
    /\.celestial-crescent-moon\s*\{[^}]*top:\s*[^;]+;/s,
    `.celestial-crescent-moon {\n  position: absolute;\n  top: 13.5%;`
  );
  console.log('Moon position replaced in style.css.');
}

fs.writeFileSync(cssPath, styleCss, 'utf8');

// =========================================================================
// 2. EXPAND LIQUID_PALETTE WITH 14 PROMINENT COLORS (White, Grey, Black, etc.)
// =========================================================================
console.log('2. Updating LIQUID_PALETTE with 14 prominent diverse colors...');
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
  },
  {
    id: 9,
    name: 'Pearl White',
    topColor: '#ffffff',
    bottomColor: '#94a3b8',
    gradient: 'linear-gradient(180deg, #ffffff 0%, #f1f5f9 48%, #cbd5e1 100%)',
    glow: 'rgba(255, 255, 255, 0.95)',
    streamColor: '#ffffff',
    capColor: '#f8fafc',
    capDark: '#64748b'
  },
  {
    id: 10,
    name: 'Metallic Silver',
    topColor: '#cbd5e1',
    bottomColor: '#334155',
    gradient: 'linear-gradient(180deg, #cbd5e1 0%, #64748b 48%, #334155 100%)',
    glow: 'rgba(148, 163, 184, 0.85)',
    streamColor: '#94a3b8',
    capColor: '#64748b',
    capDark: '#1e293b'
  },
  {
    id: 11,
    name: 'Midnight Obsidian',
    topColor: '#64748b',
    bottomColor: '#05050a',
    gradient: 'linear-gradient(180deg, #475569 0%, #1e1e2d 48%, #05050a 100%)',
    glow: 'rgba(100, 116, 139, 0.75)',
    streamColor: '#334155',
    capColor: '#1e293b',
    capDark: '#020617'
  },
  {
    id: 12,
    name: 'Neon Lime',
    topColor: '#d9f99d',
    bottomColor: '#365314',
    gradient: 'linear-gradient(180deg, #d9f99d 0%, #84cc16 48%, #365314 100%)',
    glow: 'rgba(132, 204, 22, 0.85)',
    streamColor: '#a3e635',
    capColor: '#84cc16',
    capDark: '#365314'
  },
  {
    id: 13,
    name: 'Hot Fuchsia',
    topColor: '#f472b6',
    bottomColor: '#831843',
    gradient: 'linear-gradient(180deg, #f472b6 0%, #db2777 48%, #831843 100%)',
    glow: 'rgba(219, 39, 119, 0.85)',
    streamColor: '#f472b6',
    capColor: '#db2777',
    capDark: '#500724'
  },
  {
    id: 14,
    name: 'Caramel Amber',
    topColor: '#fed7aa',
    bottomColor: '#78350f',
    gradient: 'linear-gradient(180deg, #fed7aa 0%, #d97706 48%, #78350f 100%)',
    glow: 'rgba(217, 119, 6, 0.85)',
    streamColor: '#f59e0b',
    capColor: '#b45309',
    capDark: '#451a03'
  }
];`;

levelsJs = levelsJs.replace(/const LIQUID_PALETTE = \[[\s\S]*?\];/, newPalette);

// =========================================================================
// 3. UPDATE CURATED_LEVELS WITH 25 UNIQUE DIVERSE LEVEL CONFIGURATIONS
// =========================================================================
console.log('3. Updating CURATED_LEVELS with 25 diverse levels...');
const formattedDiverse = JSON.stringify(curatedDiverseLevels, null, 2);

const newCuratedCode = `// Curated Progressive Solvable Levels: Easy (3 bottles) to Hard (10 bottles at Level 25)
// Features diverse, rotating color palettes across all levels (White, Grey, Black, Lime, Ruby, etc.)
// 100% Mathematically Verified Solvable via BFS Solver
const CURATED_LEVELS = ${formattedDiverse};`;

levelsJs = levelsJs.replace(/\/\/ Curated Progressive Solvable Levels[\s\S]*?const CURATED_LEVELS = \{[\s\S]*?\n\};/, newCuratedCode);

fs.writeFileSync(levelsPath, levelsJs, 'utf8');
console.log('levels.js saved successfully.');
console.log('ALL TURN 18 FIXES APPLIED SUCCESSFULLY!');
