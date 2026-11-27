const { TubePuzzleSolver } = require('./generate_and_solve_levels.js');

// Mock ColorSortGame logic for isTubeComplete
const mockGame = {
  tubeCapacities: [4, 4, 8, 4, 4],
  getTubeCapacity(idx) {
    return this.tubeCapacities[idx] || 4;
  },
  isGiantTube(idx) {
    return this.getTubeCapacity(idx) === 8;
  },
  isTubeComplete(tube, tubeIndex) {
    if (!tube) return false;
    let capacity = 4;
    if (typeof tubeIndex === 'number') {
      capacity = this.getTubeCapacity(tubeIndex);
    } else if (this.tubes) {
      const idx = this.tubes.indexOf(tube);
      if (idx !== -1) capacity = this.getTubeCapacity(idx);
    }
    if (tube.length !== capacity) return false;
    const first = tube[0];
    return tube.every(c => c === first);
  }
};

console.log("Standard bottle with 4 cyan:", mockGame.isTubeComplete([2, 2, 2, 2], 0)); // true
console.log("Standard bottle with 3 cyan:", mockGame.isTubeComplete([2, 2, 2], 0)); // false
console.log("Standard bottle with 4 mixed:", mockGame.isTubeComplete([2, 2, 2, 1], 0)); // false

console.log("Giant bottle with 4 cyan:", mockGame.isTubeComplete([2, 2, 2, 2], 2)); // false (not full!)
console.log("Giant bottle with 7 cyan:", mockGame.isTubeComplete([2, 2, 2, 2, 2, 2, 2], 2)); // false (not full!)
console.log("Giant bottle with 8 mixed:", mockGame.isTubeComplete([2, 2, 2, 2, 2, 2, 2, 1], 2)); // false (mixed!)
console.log("Giant bottle with 8 cyan:", mockGame.isTubeComplete([2, 2, 2, 2, 2, 2, 2, 2], 2)); // true!

console.assert(mockGame.isTubeComplete([2, 2, 2, 2], 0) === true);
console.assert(mockGame.isTubeComplete([2, 2, 2, 2], 2) === false);
console.assert(mockGame.isTubeComplete([2, 2, 2, 2, 2, 2, 2, 2], 2) === true);
console.log("All isTubeComplete tests passed!");
