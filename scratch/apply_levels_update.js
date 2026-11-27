const fs = require('fs');

const levelsJsPath = 'www/js/levels.js';
let content = fs.readFileSync(levelsJsPath, 'utf8');

const snippet = fs.readFileSync('scratch/levels_snippet.js', 'utf8');

// Replace Level 25 ending
const target = `    "hint": "Sort all 8 unique colors into their own flasks!"
  }
};`;

const replacement = `    "hint": "Sort all 8 unique colors into their own flasks!"
  },
${snippet}};`;

if (!content.includes(target)) {
  console.error("Target not found!");
  process.exit(1);
}

content = content.replace(target, replacement);

// Update LevelManager constructor and getLevelData
const targetLM = `class LevelManager {
  constructor() {
    this.maxCapacity = 4;
    this.totalLevels = 25;
  }

  getLevelData(levelNumber) {
    const lvl = Math.max(1, Math.min(this.totalLevels, levelNumber));

    if (CURATED_LEVELS[lvl]) {
      return {
        level: lvl,
        tubes: JSON.parse(JSON.stringify(CURATED_LEVELS[lvl].tubes)),
        hint: CURATED_LEVELS[lvl].hint
      };
    }`;

const replacementLM = `class LevelManager {
  constructor() {
    this.maxCapacity = 4;
    this.totalLevels = 50;
  }

  getLevelData(levelNumber) {
    const lvl = Math.max(1, Math.min(this.totalLevels, levelNumber));

    if (CURATED_LEVELS[lvl]) {
      return {
        level: lvl,
        tubes: JSON.parse(JSON.stringify(CURATED_LEVELS[lvl].tubes)),
        capacities: CURATED_LEVELS[lvl].capacities ? [...CURATED_LEVELS[lvl].capacities] : null,
        giantIndices: CURATED_LEVELS[lvl].giantIndices ? [...CURATED_LEVELS[lvl].giantIndices] : null,
        hint: CURATED_LEVELS[lvl].hint
      };
    }`;

if (!content.includes(targetLM)) {
  console.error("Target LM not found!");
  process.exit(1);
}

content = content.replace(targetLM, replacementLM);

fs.writeFileSync(levelsJsPath, content, 'utf8');
console.log("Successfully updated www/js/levels.js!");
