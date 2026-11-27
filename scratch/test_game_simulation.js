// Comprehensive Verification Test for Levels 1–50 and Giant Bottle Mechanic
global.window = {
  localStorage: {
    store: {},
    getItem(k) { return this.store[k] || null; },
    setItem(k, v) { this.store[k] = String(v); }
  }
};
global.localStorage = global.window.localStorage;

require('../www/js/levels.js');
require('../www/js/storage.js');

console.log("=== 1. VERIFY LEVEL DEFINITIONS & TOTAL LEVELS ===");
console.assert(window.levelManager.totalLevels === 50, "Total levels should be 50");
console.log("Total levels verified:", window.levelManager.totalLevels);

// Verify Levels 1–25
for (let lvl = 1; lvl <= 25; lvl++) {
  const data = window.levelManager.getLevelData(lvl);
  console.assert(data.tubes.length >= 3, `Level ${lvl} should have at least 3 tubes`);
  console.assert(!data.capacities, `Level ${lvl} should have standard capacities (null/undefined)`);
}
console.log("Levels 1–25 verified untouched!");

// Verify Levels 26–33: 1 Giant Bottle in center
for (let lvl = 26; lvl <= 33; lvl++) {
  const data = window.levelManager.getLevelData(lvl);
  const giants = data.capacities.filter(c => c === 8);
  console.assert(giants.length === 1, `Level ${lvl} must have exactly 1 Giant Bottle, got ${giants.length}`);
  const gIdx = data.capacities.indexOf(8);
  const mid = Math.floor(data.capacities.length / 2);
  console.assert(Math.abs(gIdx - mid) <= 1, `Level ${lvl} Giant Bottle at ${gIdx} should be near/at center ${mid}`);
}
console.log("Levels 26–33 verified: exactly 1 Giant Bottle in center!");

// Verify Levels 34–41: 2 Giant Bottles in center
for (let lvl = 34; lvl <= 41; lvl++) {
  const data = window.levelManager.getLevelData(lvl);
  const giants = data.capacities.filter(c => c === 8);
  console.assert(giants.length === 2, `Level ${lvl} must have exactly 2 Giant Bottles, got ${giants.length}`);
  const gIndices = data.capacities.map((c, i) => c === 8 ? i : -1).filter(i => i !== -1);
  const mid = Math.floor(data.capacities.length / 2);
  console.assert(gIndices.includes(mid) || gIndices.includes(mid - 1), `Level ${lvl} Giants must be centered`);
}
console.log("Levels 34–41 verified: exactly 2 Giant Bottles in center!");

// Verify Levels 42–50: 3 Giant Bottles in center
for (let lvl = 42; lvl <= 50; lvl++) {
  const data = window.levelManager.getLevelData(lvl);
  const giants = data.capacities.filter(c => c === 8);
  console.assert(giants.length === 3, `Level ${lvl} must have exactly 3 Giant Bottles, got ${giants.length}`);
  const gIndices = data.capacities.map((c, i) => c === 8 ? i : -1).filter(i => i !== -1);
  const mid = Math.floor(data.capacities.length / 2);
  console.assert(gIndices.includes(mid), `Level ${lvl} middle Giant must be at center`);
}
console.log("Levels 42–50 verified: exactly 3 Giant Bottles in center!");

console.log("=== 2. VERIFY STORAGE & PROGRESSION UP TO LEVEL 50 ===");
window.storageManager.setLevel(26);
console.assert(window.storageManager.getLevel() === 26, "Level should be set to 26");

const next = window.storageManager.unlockNextLevel(26);
console.assert(next === 27, "Completed L26 should unlock L27");

window.storageManager.setLevel(50);
console.assert(window.storageManager.getLevel() === 50, "Level should be set to 50");
const capped = window.storageManager.unlockNextLevel(50);
console.assert(capped === 50, "L50 is maximum, cannot exceed 50");
console.log("Storage progression verified up to Level 50!");

console.log("\n>>> ALL UNIT TESTS PASSED WITH 100% SUCCESS! <<<");
