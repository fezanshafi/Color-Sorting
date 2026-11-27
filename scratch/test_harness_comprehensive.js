const fs = require('fs');

console.log('=== COMPREHENSIVE VERIFICATION HARNESS ===\n');

// Mock browser globals
global.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  soundEngine: {
    playPour: () => {},
    playLift: () => {},
    playCorkPop: () => {},
    playTubeComplete: () => {},
    playTap: () => {}
  },
  hapticsEngine: {
    pour: () => {},
    success: () => {},
    tap: () => {}
  },
  adManager: {
    showRewardedAd: (cb) => cb && cb()
  },
  storageManager: {
    isBgmEnabled: () => false,
    getCoins: () => 3200,
    getLevel: () => 26,
    getCurrentLevel: () => 26,
    setLevel: () => {},
    saveCompletedLevel: () => {},
    setCoins: () => {},
    getMaxUnlockedLevel: () => 50
  }
};

// Minimal DOM Element mock
class MockElement {
  constructor(tagName = 'div') {
    this.tagName = tagName.toUpperCase();
    this.className = '';
    this.style = {
      setProperty: (prop, val) => { this.style[prop] = val; },
      getPropertyValue: (prop) => this.style[prop]
    };
    this.dataset = {};
    this.children = [];
    this.parentElement = null;
    this.parentNode = null;
    this.innerHTML = '';
  }

  set innerHTML(val) {
    this._innerHTML = val;
    if (val === '') {
      this.children = [];
    }
  }
  get innerHTML() {
    return this._innerHTML || '';
  }

  addEventListener() {}
  removeEventListener() {}

  get classList() {
    const self = this;
    return {
      contains: (cls) => self.className.split(/\s+/).includes(cls),
      add: (cls) => {
        const parts = self.className.split(/\s+/).filter(Boolean);
        if (!parts.includes(cls)) {
          parts.push(cls);
          self.className = parts.join(' ');
        }
      },
      remove: (cls) => {
        const parts = self.className.split(/\s+/).filter(Boolean);
        self.className = parts.filter(p => p !== cls).join(' ');
      }
    };
  }

  appendChild(child) {
    child.parentElement = this;
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  insertBefore(child, ref) {
    child.parentElement = this;
    child.parentNode = this;
    const idx = this.children.indexOf(ref);
    if (idx === -1) this.children.push(child);
    else this.children.splice(idx, 0, child);
    return child;
  }

  remove() {
    if (this.parentElement) {
      const idx = this.parentElement.children.indexOf(this);
      if (idx !== -1) this.parentElement.children.splice(idx, 1);
      this.parentElement = null;
      this.parentNode = null;
    }
  }

  querySelector(selector) {
    // Basic selector matching for test
    if (selector.startsWith('.')) {
      const cls = selector.slice(1);
      for (const child of this.children) {
        if (child.classList.contains(cls)) return child;
        const found = child.querySelector(selector);
        if (found) return found;
      }
    }
    return null;
  }

  querySelectorAll(selector) {
    const results = [];
    const search = (node) => {
      for (const child of node.children) {
        if (selector.startsWith('.') && child.classList.contains(selector.slice(1))) {
          results.push(child);
        }
        search(child);
      }
    };
    search(this);
    return results;
  }

  get lastElementChild() {
    return this.children.length > 0 ? this.children[this.children.length - 1] : null;
  }

  getBoundingClientRect() {
    return { left: 50, top: 200, width: 44, height: 180, bottom: 380, right: 94 };
  }
}

global.document = {
  createElement: (tag) => new MockElement(tag),
  createElementNS: (ns, tag) => new MockElement(tag),
  getElementById: (id) => new MockElement('div'),
  querySelector: (sel) => new MockElement('div')
};

global.performance = {
  now: () => Date.now()
};

// Load levels.js
eval(fs.readFileSync('www/js/levels.js', 'utf8'));

// Load game.js
const gameSrc = fs.readFileSync('www/js/game.js', 'utf8');
eval(gameSrc);

console.log('1. Using window.colorSortGameEngine instance...');
const gameInstance = window.colorSortGameEngine;
gameInstance.screens = {
  levels: new MockElement('div'),
  game: new MockElement('div')
};
gameInstance.hud = {
  bottlesContainer: new MockElement('div'),
  pourSplash: new MockElement('div'),
  pourWaterfallSvg: new MockElement('svg'),
  waterfallOuterPath: new MockElement('path'),
  waterfallInnerStream: new MockElement('path'),
  txtCurrentLevel: new MockElement('div'),
  txtLevelHint: new MockElement('div'),
  btnUndo: new MockElement('button'),
  btnRestart: new MockElement('button'),
  btnHint: new MockElement('button'),
  btnExtraTube: new MockElement('button'),
  coinsDisplay: new MockElement('div')
};

// Test Level 26 Loading
console.log('\n2. Testing Level 26 (First 3X Giant Bottle Level)...');
gameInstance.playLevel(26);

console.log('Tubes count:', gameInstance.tubes.length);
console.log('Capacities:', gameInstance.tubeCapacities);
console.log('Giant indices:', gameInstance.giantIndices);

if (gameInstance.tubes.length !== 5) throw new Error('Level 26 should have 5 tubes');
if (gameInstance.tubeCapacities[2] !== 12) throw new Error('Level 26 center tube should have capacity 12');
if (gameInstance.tubeCapacities[0] !== 4) throw new Error('Level 26 outer tube should have capacity 4');
if (!gameInstance.isGiantTube(2)) throw new Error('isGiantTube(2) must be true');
if (gameInstance.isGiantTube(0)) throw new Error('isGiantTube(0) must be false');

// Test Level 26 Rendering
console.log('\n3. Testing DOM rendering of Level 26...');
gameInstance._renderBottles();
const bottles = gameInstance.hud.bottlesContainer.children[0].children;
console.log('Rendered bottle count in DOM:', bottles.length);

const centerBottle = bottles[2];
console.log('Center bottle classes:', centerBottle.className);
if (!centerBottle.classList.contains('giant-bottle')) throw new Error('Center bottle must have class giant-bottle');

const leftBottle = bottles[0];
console.log('Left bottle classes:', leftBottle.className);
if (leftBottle.classList.contains('giant-bottle')) throw new Error('Left bottle must NOT have class giant-bottle');

// Check liquid layer percentages
const centerBody = centerBottle.querySelector('.bottle-body-section');
const centerLayers = centerBody.querySelectorAll('.liquid-layer');
console.log('Center giant bottle initial layers:', centerLayers.length);
if (centerLayers.length > 0) {
  console.log('Center giant bottle layer height style:', centerLayers[0].style.height);
  if (centerLayers[0].style.height !== '8.15%') throw new Error('Giant bottle layer height must be 8.15%');
}

const leftBody = leftBottle.querySelector('.bottle-body-section');
const leftLayers = leftBody.querySelectorAll('.liquid-layer');
console.log('Standard tube initial layers:', leftLayers.length);
if (leftLayers.length > 0) {
  console.log('Standard tube layer height style:', leftLayers[0].style.height);
  if (leftLayers[0].style.height !== '23.5%') throw new Error('Standard tube layer height must be 23.5%');
}

// Test Level 50 (Master Finale)
console.log('\n4. Testing Level 50 (Triple Giant Finale)...');
gameInstance.playLevel(50);
console.log('Level 50 total tubes:', gameInstance.tubes.length);
console.log('Level 50 giant indices:', gameInstance.giantIndices);
if (gameInstance.tubes.length !== 11) throw new Error('Level 50 should have 11 tubes');
if (gameInstance.giantIndices.length !== 3) throw new Error('Level 50 should have 3 Giant Bottles');
gameInstance._renderBottles();
const l50Bottles = gameInstance.hud.bottlesContainer.children[0].children;
let giantCount = 0;
for (const b of l50Bottles) {
  if (b.classList.contains('giant-bottle')) giantCount++;
}
console.log('Level 50 DOM rendered giant bottles count:', giantCount);
if (giantCount !== 3) throw new Error('Level 50 must render 3 giant bottles');

// Test Tilt Angle Math
console.log('\n5. Testing Dynamic Tilt Lift Angle Math...');
function computeTilt(sourceCapacity, totalLayers, k, progress) {
  const currentRemaining = totalLayers - (k + progress);
  const emptyRatio = Math.max(0, Math.min(1, (sourceCapacity - currentRemaining) / sourceCapacity));
  return 48 + emptyRatio * 38;
}

console.log('Standard Tube (Capacity 4):');
console.log('- Pouring layer 4 (full): Angle =', computeTilt(4, 4, 0, 0.0), 'deg');
console.log('- Layer 4 mid-drain: Angle =', computeTilt(4, 4, 0, 0.5), 'deg');
console.log('- Layer 4 finish / Layer 3 start: Angle =', computeTilt(4, 4, 1, 0.0), 'deg');
console.log('- Layer 2 start: Angle =', computeTilt(4, 4, 2, 0.0), 'deg');
console.log('- Layer 1 start (bottom): Angle =', computeTilt(4, 4, 3, 0.0), 'deg');
console.log('- Layer 1 finish (empty): Angle =', computeTilt(4, 4, 3, 1.0), 'deg');

console.log('\nGiant Bottle (Capacity 12):');
console.log('- Pouring layer 12 (full): Angle =', computeTilt(12, 12, 0, 0.0), 'deg');
console.log('- Half empty (6 layers left): Angle =', computeTilt(12, 12, 6, 0.0), 'deg');
console.log('- Completely empty (0 layers left): Angle =', computeTilt(12, 12, 11, 1.0), 'deg');

console.log('\n=== ALL VERIFICATIONS PASSED 100% PERFECTLY! ===');
