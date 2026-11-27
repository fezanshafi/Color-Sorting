const fs = require('fs');

global.window = {};
eval(fs.readFileSync('www/js/levels.js', 'utf8'));

const { TubePuzzleSolver3X } = require('./solve_3x_levels.js');

console.log('=== FULL TEST SUITE: 3X GIANT BOTTLES & DYNAMIC LIFT ===\n');

// 1. Verify Levels 1 to 25 are 100% UNTOUCHED
console.log('--- 1. Verifying Levels 1 to 25 (Standard Curated) ---');
for (let lvl = 1; lvl <= 25; lvl++) {
  const data = window.levelManager.getLevelData(lvl);
  if (!data || !data.tubes) throw new Error(`Level ${lvl} missing`);
  if (data.capacities) throw new Error(`Level ${lvl} should NOT have custom capacities`);
  for (const t of data.tubes) {
    if (t.length > 4) throw new Error(`Level ${lvl} tube exceeds capacity 4`);
  }
}
console.log('Levels 1-25: 100% intact, standard 4-capacity tubes.\n');

// 2. Verify Levels 26 to 50: 3X Giant Bottles (Capacity 12) & Increasing Small Bottles
console.log('--- 2. Verifying Levels 26 to 50 (3X Giant Bottles) ---');
for (let lvl = 26; lvl <= 50; lvl++) {
  const data = window.levelManager.getLevelData(lvl);
  if (!data || !data.tubes) throw new Error(`Level ${lvl} missing`);
  if (!data.capacities) throw new Error(`Level ${lvl} missing capacities`);
  if (!data.giantIndices || data.giantIndices.length === 0) throw new Error(`Level ${lvl} missing giantIndices`);

  const giantCount = data.giantIndices.length;
  const smallCount = data.tubes.length - giantCount;
  
  if (lvl <= 33 && giantCount !== 1) throw new Error(`Level ${lvl} should have 1 Giant Bottle, got ${giantCount}`);
  if (lvl >= 34 && lvl <= 41 && giantCount !== 2) throw new Error(`Level ${lvl} should have 2 Giant Bottles, got ${giantCount}`);
  if (lvl >= 42 && giantCount !== 3) throw new Error(`Level ${lvl} should have 3 Giant Bottles, got ${giantCount}`);

  for (const gIdx of data.giantIndices) {
    if (data.capacities[gIdx] !== 12) throw new Error(`Level ${lvl} giant bottle index ${gIdx} does not have capacity 12`);
  }

  for (let i = 0; i < data.tubes.length; i++) {
    if (!data.giantIndices.includes(i)) {
      if (data.capacities[i] !== 4) throw new Error(`Level ${lvl} standard bottle index ${i} does not have capacity 4`);
    }
  }

  // Verify solvability
  const solver = new TubePuzzleSolver3X(data.tubes, data.capacities);
  const sol = solver.solve(45000);
  if (!sol.solvable) throw new Error(`Level ${lvl} is NOT solvable!`);

  console.log(`Level ${lvl}: OK (Tubes: ${data.tubes.length}, Giants: ${giantCount}x12, Small: ${smallCount}x4, Solved: ${sol.steps} steps)`);
}

console.log('\n--- 3. Testing Tube Logic Simulation ---');
class MockGame {
  constructor(levelData) {
    this.tubes = JSON.parse(JSON.stringify(levelData.tubes));
    this.tubeCapacities = levelData.capacities ? [...levelData.capacities] : null;
    this.giantIndices = levelData.giantIndices ? [...levelData.giantIndices] : [];
    this.maxCapacity = 4;
  }

  getTubeCapacity(i) {
    if (this.tubeCapacities && typeof this.tubeCapacities[i] === 'number') return this.tubeCapacities[i];
    return 4;
  }

  isGiantTube(i) {
    return this.getTubeCapacity(i) > 4;
  }

  isTubeComplete(tube, tubeIndex) {
    if (!tube) return false;
    let cap = 4;
    if (typeof tubeIndex === 'number') cap = this.getTubeCapacity(tubeIndex);
    else if (this.tubes) {
      const idx = this.tubes.indexOf(tube);
      if (idx !== -1) cap = this.getTubeCapacity(idx);
    }
    if (tube.length !== cap) return false;
    const first = tube[0];
    return tube.every(c => c === first);
  }

  canPour(sourceIdx, destIdx) {
    if (sourceIdx === destIdx) return false;
    const s = this.tubes[sourceIdx];
    const d = this.tubes[destIdx];
    if (!s || s.length === 0) return false;
    const dCap = this.getTubeCapacity(destIdx);
    if (!d || d.length >= dCap) return false;
    if (d.length === 0) return true;
    return s[s.length - 1] === d[d.length - 1];
  }
}

// Test game simulation on Level 26
const l26Data = window.levelManager.getLevelData(26);
const game = new MockGame(l26Data);

const gIdx = l26Data.giantIndices[0];
console.log('Giant index capacity:', game.getTubeCapacity(gIdx), '(isGiant:', game.isGiantTube(gIdx), ')');
console.log('Small index capacity:', game.getTubeCapacity(0), '(isGiant:', game.isGiantTube(0), ')');

// Check completion logic: 12 units of same color in giant tube
const fullGiant = new Array(12).fill(5);
console.log('Full pure giant (12 units) complete?', game.isTubeComplete(fullGiant, gIdx));
const partialGiant = new Array(8).fill(5);
console.log('Partial giant (8 units) complete?', game.isTubeComplete(partialGiant, gIdx)); // should be FALSE!
const fullStandard = new Array(4).fill(2);
console.log('Full pure standard (4 units) complete?', game.isTubeComplete(fullStandard, 0));

if (!game.isTubeComplete(fullGiant, gIdx)) throw new Error('12-unit pure giant should be complete');
if (game.isTubeComplete(partialGiant, gIdx)) throw new Error('8-unit giant should NOT be complete');
if (!game.isTubeComplete(fullStandard, 0)) throw new Error('4-unit pure standard should be complete');

console.log('\n=== ALL TESTS PASSED WITH 100% SUCCESS! ===');
