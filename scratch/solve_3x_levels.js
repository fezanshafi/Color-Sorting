// Solver and Generator for Levels 26 to 50 with 3X Giant Bottles (Capacity = 12)
// Standard tube capacity = 4
// Giant tube capacity = 12

class TubePuzzleSolver3X {
  constructor(tubes, capacities) {
    this.initialTubes = tubes.map(t => [...t]);
    this.capacities = [...capacities];
  }

  isSolved(state) {
    for (let i = 0; i < state.length; i++) {
      const tube = state[i];
      if (tube.length === 0) continue;
      const cap = this.capacities[i];
      if (tube.length !== cap) return false;
      const first = tube[0];
      if (!tube.every(c => c === first)) return false;
    }
    return true;
  }

  serialize(state) {
    return state.map(t => t.join(',')).join('|');
  }

  getValidMoves(state) {
    const moves = [];
    for (let from = 0; from < state.length; from++) {
      const sTube = state[from];
      if (sTube.length === 0) continue;

      const capFrom = this.capacities[from];
      // If tube is already complete and pure, don't move from it
      if (sTube.length === capFrom && sTube.every(c => c === sTube[0])) continue;

      const topColor = sTube[sTube.length - 1];
      let topCount = 0;
      for (let i = sTube.length - 1; i >= 0; i--) {
        if (sTube[i] === topColor) topCount++;
        else break;
      }

      for (let to = 0; to < state.length; to++) {
        if (to === from) continue;
        const dTube = state[to];
        const capTo = this.capacities[to];
        const space = capTo - dTube.length;
        if (space <= 0) continue;

        if (dTube.length > 0 && dTube[dTube.length - 1] !== topColor) continue;

        // Don't pour into an empty tube if sTube is already pure
        if (dTube.length === 0 && topCount === sTube.length) continue;

        const count = Math.min(topCount, space);
        moves.push({ from, to, count });
      }
    }
    return moves;
  }

  solve(maxNodes = 40000) {
    const startKey = this.serialize(this.initialTubes);
    if (this.isSolved(this.initialTubes)) return { solvable: true, steps: 0 };

    const queue = [{ state: this.initialTubes, path: [] }];
    const visited = new Set([startKey]);

    let nodes = 0;
    while (queue.length > 0 && nodes < maxNodes) {
      nodes++;
      const { state, path } = queue.shift();

      const moves = this.getValidMoves(state);
      for (const m of moves) {
        const nextState = state.map(t => [...t]);
        const moving = nextState[m.from].splice(nextState[m.from].length - m.count, m.count);
        nextState[m.to].push(...moving);

        if (this.isSolved(nextState)) {
          return { solvable: true, steps: path.length + 1, path: [...path, m] };
        }

        const key = this.serialize(nextState);
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({ state: nextState, path: [...path, m] });
        }
      }
    }

    return { solvable: false, nodesChecked: nodes };
  }
}

// Generate 3X Giant Bottle Levels
function generateLevel3X(config, seed = 1) {
  const { giantCount, stdColorCount, emptyStdCount, shuffleMoves } = config;
  
  const palette = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  let s = seed;
  function rnd() {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  }

  for (let i = palette.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [palette[i], palette[j]] = [palette[j], palette[i]];
  }

  const giantColors = palette.slice(0, giantCount);
  const stdColors = palette.slice(giantCount, giantCount + stdColorCount);

  const totalColored = giantCount + stdColorCount;
  const totalTubes = totalColored + emptyStdCount;

  const capacities = new Array(totalTubes).fill(4);
  let giantIndices = [];
  if (giantCount === 1) {
    giantIndices = [Math.floor(totalTubes / 2)];
  } else if (giantCount === 2) {
    const mid = Math.floor(totalTubes / 2);
    giantIndices = [mid - 1, mid];
  } else if (giantCount === 3) {
    const mid = Math.floor(totalTubes / 2);
    giantIndices = [mid - 1, mid, mid + 1];
  }

  giantIndices.forEach(idx => {
    capacities[idx] = 12; // 3X Capacity!
  });

  // Assign solved state
  const solvedTubes = new Array(totalTubes).fill(null).map(() => []);
  let gPtr = 0;
  let sPtr = 0;

  for (let i = 0; i < totalTubes; i++) {
    if (capacities[i] === 12) {
      const col = giantColors[gPtr++];
      solvedTubes[i] = new Array(12).fill(col);
    } else {
      if (sPtr < stdColors.length) {
        const col = stdColors[sPtr++];
        solvedTubes[i] = new Array(4).fill(col);
      } else {
        solvedTubes[i] = []; // empty buffer
      }
    }
  }

  // Reverse scramble from solved state
  let currentTubes = solvedTubes.map(t => [...t]);
  let lastMove = null;

  for (let step = 0; step < shuffleMoves; step++) {
    const revMoves = [];
    for (let from = 0; from < totalTubes; from++) {
      const sTube = currentTubes[from];
      if (sTube.length === 0) continue;

      const topCol = sTube[sTube.length - 1];
      let topCount = 0;
      for (let k = sTube.length - 1; k >= 0; k--) {
        if (sTube[k] === topCol) topCount++;
        else break;
      }

      const allowedCounts = [];
      for (let c = 1; c <= topCount; c++) allowedCounts.push(c);

      for (let to = 0; to < totalTubes; to++) {
        if (to === from) continue;
        if (lastMove && lastMove.from === from && lastMove.to === to) continue;
        const dTube = currentTubes[to];
        const cap = capacities[to];
        const space = cap - dTube.length;
        if (space <= 0) continue;

        for (const count of allowedCounts) {
          if (count <= space) {
            revMoves.push({ from, to, count });
          }
        }
      }
    }

    if (revMoves.length === 0) break;
    const move = revMoves[Math.floor(rnd() * revMoves.length)];
    const items = currentTubes[move.from].splice(currentTubes[move.from].length - move.count, move.count);
    currentTubes[move.to].push(...items);
    lastMove = { from: move.to, to: move.from };
  }

  return {
    tubes: currentTubes,
    capacities,
    giantIndices
  };
}

module.exports = { TubePuzzleSolver3X, generateLevel3X };
