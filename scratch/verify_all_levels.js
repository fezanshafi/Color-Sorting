const { TubePuzzleSolver, generateLevel } = require('./generate_and_solve_levels.js');

const configs = [
  // Levels 26–33: 1 Giant Bottle in center (capacities symmetric around center)
  { lvl: 26, giantCount: 1, stdColorCount: 2, emptyStdCount: 2, shuffleMoves: 22, hint: "Meet the Giant Bottle! Fill it with 8 units of the same color." },
  { lvl: 27, giantCount: 1, stdColorCount: 2, emptyStdCount: 2, shuffleMoves: 28, hint: "1 Giant Bottle in the center + standard tubes surrounding it." },
  { lvl: 28, giantCount: 1, stdColorCount: 2, emptyStdCount: 2, shuffleMoves: 34, hint: "Use the Giant Bottle's double volume as a strategic buffer!" },
  { lvl: 29, giantCount: 1, stdColorCount: 3, emptyStdCount: 2, shuffleMoves: 36, hint: "Sort 4 vibrant colors across standard and giant flasks." },
  { lvl: 30, giantCount: 1, stdColorCount: 3, emptyStdCount: 2, shuffleMoves: 42, hint: "Carefully plan each pour around the central Giant Bottle." },
  { lvl: 31, giantCount: 1, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 46, hint: "5 unique colors! Group the 8-unit color into the Giant Bottle." },
  { lvl: 32, giantCount: 1, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 50, hint: "Deep color layers—clear space before committing liquid." },
  { lvl: 33, giantCount: 1, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 55, hint: "Mastering the single Giant Bottle challenge!" },

  // Levels 34–41: 2 Giant Bottles in center
  { lvl: 34, giantCount: 2, stdColorCount: 2, emptyStdCount: 2, shuffleMoves: 32, hint: "Double Trouble! 2 Giant Bottles now stand in the center." },
  { lvl: 35, giantCount: 2, stdColorCount: 2, emptyStdCount: 2, shuffleMoves: 38, hint: "Two 8-unit Giant Bottles and two 4-unit standard tubes." },
  { lvl: 36, giantCount: 2, stdColorCount: 2, emptyStdCount: 2, shuffleMoves: 44, hint: "Alternate pours between the twin Giant Bottles." },
  { lvl: 37, giantCount: 2, stdColorCount: 3, emptyStdCount: 2, shuffleMoves: 48, hint: "5 colors total: 2 giant colors (8 units each) and 3 standard." },
  { lvl: 38, giantCount: 2, stdColorCount: 3, emptyStdCount: 2, shuffleMoves: 54, hint: "Prioritize opening one of the twin Giant Bottles first!" },
  { lvl: 39, giantCount: 2, stdColorCount: 3, emptyStdCount: 2, shuffleMoves: 58, hint: "Twin Giant Bottles demand multi-step strategic buffering." },
  { lvl: 40, giantCount: 2, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 62, hint: "Precision sorting with two towering Giant Bottles." },
  { lvl: 41, giantCount: 2, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 66, hint: "Final dual-giant test: complex multi-step color flow." },

  // Levels 42–50: 3 Giant Bottles in center
  { lvl: 42, giantCount: 3, stdColorCount: 2, emptyStdCount: 2, shuffleMoves: 38, hint: "Triple Giant Titans! 3 Giant Bottles command the center." },
  { lvl: 43, giantCount: 3, stdColorCount: 2, emptyStdCount: 2, shuffleMoves: 45, hint: "Three 8-unit Giant Bottles and two 4-unit standard tubes." },
  { lvl: 44, giantCount: 3, stdColorCount: 2, emptyStdCount: 2, shuffleMoves: 52, hint: "Keep track of which color belongs in each Giant Bottle." },
  { lvl: 45, giantCount: 3, stdColorCount: 3, emptyStdCount: 2, shuffleMoves: 56, hint: "6 colors: three 8-unit giant colors and three 4-unit standard." },
  { lvl: 46, giantCount: 3, stdColorCount: 3, emptyStdCount: 2, shuffleMoves: 60, hint: "Strategic chain reactions across all three Giant Bottles." },
  { lvl: 47, giantCount: 3, stdColorCount: 3, emptyStdCount: 2, shuffleMoves: 64, hint: "Plan 3 steps ahead to avoid deadlocks across the giant trio." },
  { lvl: 48, giantCount: 3, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 68, hint: "Advanced master puzzle with 3 towering center flasks." },
  { lvl: 49, giantCount: 3, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 72, hint: "7 colors total! 3 Giant Bottles demand flawless sorting." },
  { lvl: 50, giantCount: 3, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 76, hint: "The Grand Finale! 3 Giant Bottles, ultimate sorting mastery." }
];

const results = {};
let allPassed = true;

for (const cfg of configs) {
  let solved = false;
  let attempts = 0;
  let bestLevel = null;
  let bestSteps = 0;

  while (!solved && attempts < 100) {
    attempts++;
    const level = generateLevel(cfg, cfg.lvl * 2000 + attempts * 53);

    const mixedCount = level.tubes.filter(t => {
      if (t.length <= 1) return false;
      const first = t[0];
      return t.some(c => c !== first);
    }).length;

    const totalFilled = level.tubes.filter(t => t.length > 0).length;
    if (mixedCount < Math.floor(totalFilled * 0.7)) continue;

    const solver = new TubePuzzleSolver(level.tubes, level.capacities);
    const res = solver.solve(35000);

    if (res.solvable && res.steps >= 6) {
      solved = true;
      bestLevel = level;
      bestSteps = res.steps;
    }
  }

  if (solved) {
    results[cfg.lvl] = {
      tubes: bestLevel.tubes,
      capacities: bestLevel.capacities,
      giantIndices: bestLevel.giantIndices,
      hint: cfg.hint,
      solvedSteps: bestSteps
    };
    console.log(`✓ Level ${cfg.lvl}: Solvable in ${bestSteps} moves (capacities: [${bestLevel.capacities.join(',')}])`);
  } else {
    allPassed = false;
    console.error(`✗ Level ${cfg.lvl}: FAILED to find solvable level!`);
  }
}

if (allPassed) {
  console.log("\n>>> ALL LEVELS 26 TO 50 100% SOLVABLE & SYMMETRICALLY CENTERED! <<<");
  const fs = require('fs');
  fs.writeFileSync('scratch/levels_26_50.json', JSON.stringify(results, null, 2));
}
