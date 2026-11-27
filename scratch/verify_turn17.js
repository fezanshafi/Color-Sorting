const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
const indexPath = path.join(rootDir, 'www', 'index.html');
const cssPath = path.join(rootDir, 'www', 'css', 'style.css');
const levelsPath = path.join(rootDir, 'www', 'js', 'levels.js');
const gamePath = path.join(rootDir, 'www', 'js', 'game.js');

const indexHtml = fs.readFileSync(indexPath, 'utf8');
const styleCss = fs.readFileSync(cssPath, 'utf8');
const levelsJs = fs.readFileSync(levelsPath, 'utf8');
const gameJs = fs.readFileSync(gamePath, 'utf8');

const errors = [];

// 1. Settings gear white line check
if (indexHtml.includes('d="M 10 9 A 19 19 0 0 1 34 9"')) {
  errors.push('index.html still contains the white curved line under the gear outer circle!');
}

// 2. Support email check
if (!gameJs.includes('colorsortmaster.support@gmail.com')) {
  errors.push('game.js does not contain colorsortmaster.support@gmail.com!');
}
if (!gameJs.includes('mailto:colorsortmaster.support@gmail.com')) {
  errors.push('game.js does not have mailto link for support email!');
}
if (!gameJs.includes("btn-privacy")) {
  errors.push('game.js does not handle btn-privacy!');
}
if (!gameJs.includes("btn-terms")) {
  errors.push('game.js does not handle btn-terms!');
}

// 3. Levels progression check via LevelManager
const sandbox = {};
sandbox.window = sandbox;
vm.runInNewContext(levelsJs, sandbox);
const mgr = sandbox.window.levelManager;

if (!mgr) {
  errors.push('levelManager not initialized on window!');
} else {
  const lvl1Data = mgr.getLevelData(1);
  const lvl25Data = mgr.getLevelData(25);

  console.log(`Level 1 bottle count: ${lvl1Data.tubes.length} (Expected: 3)`);
  console.log(`Level 25 bottle count: ${lvl25Data.tubes.length} (Expected: 10)`);

  for (let i = 1; i <= 25; i++) {
    const data = mgr.getLevelData(i);
    if (!data || !data.tubes || data.tubes.length === 0) {
      errors.push(`Level ${i} returned invalid data!`);
    }
  }

  if (lvl1Data.tubes.length !== 3) {
    errors.push(`Level 1 should have 3 bottles, but has ${lvl1Data.tubes.length}!`);
  }
  if (lvl25Data.tubes.length < 8 || lvl25Data.tubes.length > 10) {
    errors.push(`Level 25 should have 8-10 bottles, but has ${lvl25Data.tubes.length}!`);
  }
}

if (errors.length > 0) {
  console.error('VERIFICATION FAILED:');
  errors.forEach(e => console.error(' - ' + e));
  process.exit(1);
} else {
  console.log('ALL TESTS PASSED! Verification 100% Successful.');
}
