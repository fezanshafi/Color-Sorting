const fs = require('fs');
const { TubePuzzleSolver3X, generateLevel3X } = require('./solve_3x_levels.js');

// Level configurations for 26 to 50
// Standard tube capacity: 4
// Giant bottle capacity: 12 (3X size)
// Gradually increasing number of small bottles as levels progress

const configs = [
  // Levels 26-33: 1 Giant Bottle in center (increasing small bottles from 4 up to 8)
  { level: 26, giantCount: 1, stdColorCount: 2, emptyStdCount: 2, shuffleMoves: 14, seed: 1001 }, // 5 tubes (4 small)
  { level: 27, giantCount: 1, stdColorCount: 2, emptyStdCount: 2, shuffleMoves: 16, seed: 1002 }, // 5 tubes (4 small)
  { level: 28, giantCount: 1, stdColorCount: 3, emptyStdCount: 2, shuffleMoves: 18, seed: 1003 }, // 6 tubes (5 small)
  { level: 29, giantCount: 1, stdColorCount: 3, emptyStdCount: 2, shuffleMoves: 20, seed: 1004 }, // 6 tubes (5 small)
  { level: 30, giantCount: 1, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 22, seed: 1005 }, // 7 tubes (6 small)
  { level: 31, giantCount: 1, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 24, seed: 1006 }, // 7 tubes (6 small)
  { level: 32, giantCount: 1, stdColorCount: 5, emptyStdCount: 2, shuffleMoves: 26, seed: 1007 }, // 8 tubes (7 small)
  { level: 33, giantCount: 1, stdColorCount: 6, emptyStdCount: 2, shuffleMoves: 28, seed: 1008 }, // 9 tubes (8 small)

  // Levels 34-41: 2 Giant Bottles in center (increasing small bottles from 5 up to 8)
  { level: 34, giantCount: 2, stdColorCount: 3, emptyStdCount: 2, shuffleMoves: 24, seed: 2001 }, // 7 tubes (5 small)
  { level: 35, giantCount: 2, stdColorCount: 3, emptyStdCount: 2, shuffleMoves: 26, seed: 2002 }, // 7 tubes (5 small)
  { level: 36, giantCount: 2, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 28, seed: 2003 }, // 8 tubes (6 small)
  { level: 37, giantCount: 2, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 30, seed: 2004 }, // 8 tubes (6 small)
  { level: 38, giantCount: 2, stdColorCount: 5, emptyStdCount: 2, shuffleMoves: 32, seed: 2005 }, // 9 tubes (7 small)
  { level: 39, giantCount: 2, stdColorCount: 5, emptyStdCount: 2, shuffleMoves: 34, seed: 2006 }, // 9 tubes (7 small)
  { level: 40, giantCount: 2, stdColorCount: 6, emptyStdCount: 2, shuffleMoves: 36, seed: 2007 }, // 10 tubes (8 small)
  { level: 41, giantCount: 2, stdColorCount: 6, emptyStdCount: 2, shuffleMoves: 38, seed: 2008 }, // 10 tubes (8 small)

  // Levels 42-50: 3 Giant Bottles in center (increasing small bottles from 5 up to 8)
  { level: 42, giantCount: 3, stdColorCount: 3, emptyStdCount: 2, shuffleMoves: 26, seed: 3001 }, // 8 tubes (5 small)
  { level: 43, giantCount: 3, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 28, seed: 3002 }, // 9 tubes (6 small)
  { level: 44, giantCount: 3, stdColorCount: 4, emptyStdCount: 2, shuffleMoves: 30, seed: 3003 }, // 9 tubes (6 small)
  { level: 45, giantCount: 3, stdColorCount: 5, emptyStdCount: 2, shuffleMoves: 32, seed: 3004 }, // 10 tubes (7 small)
  { level: 46, giantCount: 3, stdColorCount: 5, emptyStdCount: 2, shuffleMoves: 34, seed: 3005 }, // 10 tubes (7 small)
  { level: 47, giantCount: 3, stdColorCount: 6, emptyStdCount: 2, shuffleMoves: 36, seed: 3006 }, // 11 tubes (8 small)
  { level: 48, giantCount: 3, stdColorCount: 6, emptyStdCount: 2, shuffleMoves: 38, seed: 3007 }, // 11 tubes (8 small)
  { level: 49, giantCount: 3, stdColorCount: 6, emptyStdCount: 2, shuffleMoves: 40, seed: 3008 }, // 11 tubes (8 small)
  { level: 50, giantCount: 3, stdColorCount: 6, emptyStdCount: 2, shuffleMoves: 42, seed: 3009 }  // 11 tubes (8 small - Master finale)
];

const generatedLevels = {};

for (const cfg of configs) {
  let solved = false;
  let attempts = 0;
  let resultLevel = null;
  let solutionSteps = 0;

  while (!solved && attempts < 100) {
    const seed = cfg.seed + attempts * 77;
    const lvl = generateLevel3X(cfg, seed);
    const solver = new TubePuzzleSolver3X(lvl.tubes, lvl.capacities);
    const res = solver.solve(45000);

    if (res.solvable && res.steps >= 6) {
      solved = true;
      solutionSteps = res.steps;
      resultLevel = {
        tubes: lvl.tubes,
        tubeCapacities: lvl.capacities,
        giantIndices: lvl.giantIndices,
        steps: res.steps
      };
      console.log(`Level ${cfg.level}: Solved in ${res.steps} steps! (Tubes: ${lvl.tubes.length}, Giants: ${cfg.giantCount}, Small: ${lvl.tubes.length - cfg.giantCount})`);
    }
    attempts++;
  }

  if (!solved) {
    console.error(`FAILED to generate solvable level ${cfg.level}`);
    process.exit(1);
  }

  generatedLevels[cfg.level] = {
    tubes: resultLevel.tubes,
    tubeCapacities: resultLevel.tubeCapacities,
    giantIndices: resultLevel.giantIndices
  };
}

fs.writeFileSync('scratch/levels_3x_26_50.json', JSON.stringify(generatedLevels, null, 2));
console.log('Successfully generated and verified all 25 levels (26-50) with 3X Giant Bottles!');
