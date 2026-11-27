const fs = require('fs');

// Standard 4-unit Solver (BFS + heuristic priority queue for 11-15 bottle puzzles)
class StandardPuzzleSolver {
  constructor(initialTubes) {
    this.initialTubes = initialTubes.map(t => [...t]);
  }

  isSolved(state) {
    for (const t of state) {
      if (t.length === 0) continue;
      if (t.length !== 4) return false;
      const c0 = t[0];
      if (!t.every(c => c === c0)) return false;
    }
    return true;
  }

  canonicalKey(state) {
    return state.map(t => t.join(',')).slice().sort().join('|');
  }

  heuristic(state) {
    // Lower is closer to solved: count color transitions inside tubes + non-pure tubes
    let score = 0;
    for (const t of state) {
      if (t.length === 0) continue;
      let transitions = 0;
      for (let i = 1; i < t.length; i++) {
        if (t[i] !== t[i - 1]) transitions++;
      }
      if (transitions === 0 && t.length === 4) {
        score -= 4; // completed bonus
      } else {
        score += transitions * 3 + (4 - t.length);
      }
    }
    return score;
  }

  getValidMoves(state) {
    const moves = [];
    for (let from = 0; from < state.length; from++) {
      const s = state[from];
      if (s.length === 0) continue;
      const topColor = s[s.length - 1];
      let topCount = 0;
      for (let i = s.length - 1; i >= 0; i--) {
        if (s[i] === topColor) topCount++;
        else break;
      }
      // Don't break apart already completed pure bottle
      if (topCount === 4) continue;

      let usedEmpty = false;
      for (let to = 0; to < state.length; to++) {
        if (to === from) continue;
        const d = state[to];
        const space = 4 - d.length;
        if (space <= 0) continue;
        if (d.length > 0 && d[d.length - 1] !== topColor) continue;
        if (d.length === 0) {
          if (topCount === s.length) continue; // pointless pure-to-empty move
          if (usedEmpty) continue; // symmetry pruning across multiple empty tubes
          usedEmpty = true;
        }
        const count = Math.min(topCount, space);
        // Prefer completing or merging over empty moves
        const priority = d.length > 0 ? 0 : 1;
        moves.push({ from, to, count, priority });
      }
    }
    moves.sort((a, b) => a.priority - b.priority);
    return moves;
  }

  solve(maxNodes = 60000) {
    if (this.isSolved(this.initialTubes)) return { solvable: true, steps: 0 };

    // Min-heap greedy best-first search for fast exact solvability proof on 11-15 tubes
    const buckets = new Map();
    let minH = Infinity;
    const startH = this.heuristic(this.initialTubes);
    buckets.set(startH, [{ state: this.initialTubes, steps: 0 }]);
    minH = startH;

    const visited = new Set([this.canonicalKey(this.initialTubes)]);
    let nodes = 0;

    while (nodes < maxNodes) {
      let bucket = buckets.get(minH);
      while ((!bucket || bucket.length === 0) && buckets.size > 0) {
        buckets.delete(minH);
        minH = Math.min(...buckets.keys());
        bucket = buckets.get(minH);
      }
      if (!bucket || bucket.length === 0) break;

      const { state, steps } = bucket.pop();
      nodes++;

      const moves = this.getValidMoves(state);
      for (const m of moves) {
        const next = state.map(t => [...t]);
        const moving = next[m.from].splice(next[m.from].length - m.count, m.count);
        next[m.to].push(...moving);

        if (this.isSolved(next)) {
          return { solvable: true, steps: steps + 1, nodesChecked: nodes };
        }

        const key = this.canonicalKey(next);
        if (!visited.has(key)) {
          visited.add(key);
          const h = this.heuristic(next) + Math.floor((steps + 1) * 0.25);
          if (!buckets.has(h)) buckets.set(h, []);
          buckets.get(h).push({ state: next, steps: steps + 1 });
          if (h < minH) minH = h;
        }
      }
    }

    return { solvable: false, nodesChecked: nodes };
  }
}

function generateStandardLevel(lvl, filledCount, emptyCount, seed) {
  let s = seed;
  function rnd() {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  }

  // Pick filled colors strictly from the 10-color ultra-distinct palette
  const palette = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  for (let i = palette.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [palette[i], palette[j]] = [palette[j], palette[i]];
  }

  const assignedColors = [];
  for (let i = 0; i < Math.min(filledCount, 10); i++) {
    assignedColors.push(palette[i]);
  }
  // For 11..13 filled tubes (13..15 bottles total), pair additional tubes with distinct colors from palette
  for (let i = 10; i < filledCount; i++) {
    assignedColors.push(palette[i - 10]);
  }

  // Build solved tubes + empty buffers, then reverse-shuffle deeply + redistribute into final empty tubes cleanly
  const tubes = [];
  for (const col of assignedColors) {
    tubes.push([col, col, col, col]);
  }
  for (let e = 0; e < emptyCount; e++) {
    tubes.push([]);
  }

  const shuffleMoves = 45 + (lvl - 25) * 4;
  let lastMove = null;
  for (let step = 0; step < shuffleMoves; step++) {
    const revMoves = [];
    for (let from = 0; from < tubes.length; from++) {
      const src = tubes[from];
      if (src.length === 0) continue;
      const topCol = src[src.length - 1];
      let topCount = 0;
      for (let i = src.length - 1; i >= 0; i--) {
        if (src[i] === topCol) topCount++;
        else break;
      }
      const allowed = [];
      if (topCount === src.length) {
        for (let c = 1; c <= topCount; c++) allowed.push(c);
      } else {
        for (let c = 1; c < topCount; c++) allowed.push(c);
      }
      for (let to = 0; to < tubes.length; to++) {
        if (to === from) continue;
        if (lastMove && lastMove.from === from && lastMove.to === to) continue;
        const space = 4 - tubes[to].length;
        if (space <= 0) continue;
        for (const c of allowed) {
          if (c <= space) revMoves.push({ from, to, count: c });
        }
      }
    }
    if (revMoves.length === 0) break;
    const m = revMoves[Math.floor(rnd() * revMoves.length)];
    const moved = tubes[m.from].splice(tubes[m.from].length - m.count, m.count);
    tubes[m.to].push(...moved);
    lastMove = { from: m.to, to: m.from };
  }

  // Compact partial tubes so exactly `emptyCount` empty tubes remain cleanly at the end
  // Wait: if we move liquid during compaction, we could break solvability unless done via valid moves OR random reverse swaps!
  // Instead, just pick valid forward/reverse pour steps to move blocks out of the last `emptyCount` slots into partially empty slots!
  // Or simpler: only reverse-pour from ANY tube into tubes[0..filledCount-1] if needed, or even cleaner: ensure emptyCount buffers exist naturally by using emptyCount buffers at start and compacting ONLY by checking BFS!
  // Wait: in reverse shuffle, tubes can stay partially filled, OR we check that the final empty count == emptyCount!
  // Actually, standard Color Sort games also have exactly 2 empty tubes at start and all filled tubes full (length 4)!
  // How do we ensure all `filledCount` tubes have length 4 and `emptyCount` tubes are empty AND 100% solvable?
  // 1. Start with a well-mixed random distribution of `filledCount * 4` color blocks across `filledCount` tubes + `emptyCount` empty tubes, with NO already-solved tube!
  // 2. Verify with StandardPuzzleSolver that it solves cleanly!
  // Let's do THAT! Random well-mixed full tubes + solver guarantee = EVERY tube full (4 units), exact `emptyCount` empty tubes, AND 100% mathematically proven solvable!
  const pool = [];
  for (const col of assignedColors) {
    pool.push(col, col, col, col);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const finalTubes = [];
  for (let i = 0; i < filledCount; i++) {
    const t = pool.slice(i * 4, i * 4 + 4);
    // Reject if all 4 are identical
    if (t.every(c => c === t[0])) return null;
    finalTubes.push(t);
  }
  for (let e = 0; e < emptyCount; e++) {
    finalTubes.push([]);
  }
  return finalTubes;
}

const specs = [
  // L26-29: 11 bottles (9 colors + 2 empty)
  { lvl: 26, filled: 9, empty: 2 },
  { lvl: 27, filled: 9, empty: 2 },
  { lvl: 28, filled: 9, empty: 2 },
  { lvl: 29, filled: 9, empty: 2 },
  // L30-34: 12 bottles (10 colors + 2 empty)
  { lvl: 30, filled: 10, empty: 2 },
  { lvl: 31, filled: 10, empty: 2 },
  { lvl: 32, filled: 10, empty: 2 },
  { lvl: 33, filled: 10, empty: 2 },
  { lvl: 34, filled: 10, empty: 2 },
  // L35-39: 13 bottles (11 filled + 2 empty)
  { lvl: 35, filled: 11, empty: 2 },
  { lvl: 36, filled: 11, empty: 2 },
  { lvl: 37, filled: 11, empty: 2 },
  { lvl: 38, filled: 11, empty: 2 },
  { lvl: 39, filled: 11, empty: 2 },
  // L40-44: 14 bottles (12 filled + 2 empty)
  { lvl: 40, filled: 12, empty: 2 },
  { lvl: 41, filled: 12, empty: 2 },
  { lvl: 42, filled: 12, empty: 2 },
  { lvl: 43, filled: 12, empty: 2 },
  { lvl: 44, filled: 12, empty: 2 },
  // L45-50: 15 bottles (13 filled + 2 empty)
  { lvl: 45, filled: 13, empty: 2 },
  { lvl: 46, filled: 13, empty: 2 },
  { lvl: 47, filled: 13, empty: 2 },
  { lvl: 48, filled: 13, empty: 2 },
  { lvl: 49, filled: 13, empty: 2 },
  { lvl: 50, filled: 13, empty: 2 }
];

const results = {};

for (const sp of specs) {
  let found = null;
  let steps = 0;
  let tries = 0;
  while (!found && tries < 400) {
    tries++;
    const seed = sp.lvl * 1009 + tries * 37;
    const candidate = generateStandardLevel(sp.lvl, sp.filled, sp.empty, seed);
    if (!candidate) continue;

    // Ensure healthy mixing (no tubes with 3 identical stacked unless unavoidable)
    const overlyEasy = candidate.filter(t => t.length === 4 && t[0] === t[1] && t[1] === t[2]).length;
    if (overlyEasy > 1) continue;

    const solver = new StandardPuzzleSolver(candidate);
    const res = solver.solve(55000);
    if (res.solvable && res.steps >= 18) {
      found = candidate;
      steps = res.steps;
    }
  }
  if (!found) {
    throw new Error('Could not generate solvable level ' + sp.lvl);
  }
  results[sp.lvl] = {
    tubes: found,
    hint: `Sort ${sp.filled} flasks (${sp.filled + sp.empty} bottles total)!`
  };
  console.log(`Level ${sp.lvl}: ${found.length} bottles (${sp.filled} filled + ${sp.empty} empty) - Verified solvable in ${steps} moves (tries: ${tries})`);
}

results[50].hint = 'Grand Master Finale! Sort all 15 luminous flasks!';

// Inject into www/js/levels.js preserving Levels 1-25 completely
const origLevels = fs.readFileSync('www/js/levels.js', 'utf8');
const lines = origLevels.split('\n');
const line26StartIdx = lines.findIndex(l => l.trim() === '"26": {');
const curatedEndIdx = lines.findIndex((l, i) => i > line26StartIdx && l.trim() === '};');

if (line26StartIdx === -1 || curatedEndIdx === -1) {
  throw new Error('Could not locate CURATED_LEVELS 26-50 bounds in levels.js');
}

let formatted = '';
for (let lvl = 26; lvl <= 50; lvl++) {
  formatted += `  "${lvl}": ${JSON.stringify(results[lvl], null, 2)}${lvl < 50 ? ',' : ''}\n`;
}

const before = lines.slice(0, line26StartIdx).join('\n');
const after = lines.slice(curatedEndIdx).join('\n');
fs.writeFileSync('www/js/levels.js', before + '\n' + formatted + after);
console.log('\nUpdated www/js/levels.js with standard 11-to-15 bottle levels (26-50)!');
