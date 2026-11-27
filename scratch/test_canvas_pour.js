const fs = require('fs');

console.log('=== CANVAS HYDRODYNAMIC POUR END-TO-END TEST ===\n');

let simNow = 1000;
global.performance = { now: () => simNow };
global.requestAnimationFrame = (cb) => {
  simNow += 45;
  setImmediate(() => cb(simNow));
};

const gradMock = { addColorStop: (offset, color) => {
  if (typeof offset !== 'number' || Number.isNaN(offset)) throw new Error('Invalid gradient offset: ' + offset);
  if (!color || typeof color !== 'string') throw new Error('Invalid gradient color: ' + color);
}};

function checkNums(...vals) {
  for (const v of vals) {
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      throw new Error('Non-finite canvas coordinate detected: ' + v);
    }
  }
}

class MockCanvasCtx {
  constructor() {
    this.calls = 0;
  }
  setTransform(...a) { checkNums(...a); this.calls++; }
  clearRect(...a) { checkNums(...a); this.calls++; }
  save() { this.calls++; }
  restore() { this.calls++; }
  beginPath() { this.calls++; }
  closePath() { this.calls++; }
  clip() { this.calls++; }
  moveTo(x, y) { checkNums(x, y); this.calls++; }
  lineTo(x, y) { checkNums(x, y); this.calls++; }
  quadraticCurveTo(cpx, cpy, x, y) { checkNums(cpx, cpy, x, y); this.calls++; }
  bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y) { checkNums(cp1x, cp1y, cp2x, cp2y, x, y); this.calls++; }
  arc(x, y, r, s, e) { checkNums(x, y, r, s, e); this.calls++; }
  ellipse(x, y, rx, ry, rot, s, e) { checkNums(x, y, rx, ry, rot, s, e); this.calls++; }
  rect(x, y, w, h) { checkNums(x, y, w, h); this.calls++; }
  fillRect(x, y, w, h) { checkNums(x, y, w, h); this.calls++; }
  fill() { this.calls++; }
  stroke() { this.calls++; }
  createLinearGradient(x0, y0, x1, y1) { checkNums(x0, y0, x1, y1); return gradMock; }
}

class MockElement {
  constructor(tag = 'div', rect = { left: 50, top: 200, width: 46, height: 190 }) {
    this.tagName = tag.toUpperCase();
    this.className = '';
    this.style = { setProperty: () => {} };
    this.dataset = {};
    this.children = [];
    this.parentElement = null;
    this.parentNode = null;
    this._rect = rect;
    this.clientWidth = rect.width;
    this.clientHeight = rect.height;
    this._ctx = tag === 'canvas' ? new MockCanvasCtx() : null;
  }
  getContext(type) {
    return type === '2d' ? this._ctx : null;
  }
  set innerHTML(val) {
    this._innerHTML = val;
    if (val === '') this.children = [];
  }
  get innerHTML() { return this._innerHTML || ''; }
  get classList() {
    const self = this;
    return {
      contains: (c) => self.className.split(/\s+/).includes(c),
      add: (c) => {
        const p = self.className.split(/\s+/).filter(Boolean);
        if (!p.includes(c)) { p.push(c); self.className = p.join(' '); }
      },
      remove: (c) => {
        self.className = self.className.split(/\s+/).filter(Boolean).filter(x => x !== c).join(' ');
      }
    };
  }
  appendChild(c) { c.parentElement = this; c.parentNode = this; this.children.push(c); return c; }
  insertBefore(c, r) { c.parentElement = this; c.parentNode = this; this.children.push(c); return c; }
  remove() {
    if (this.parentElement) {
      const idx = this.parentElement.children.indexOf(this);
      if (idx !== -1) this.parentElement.children.splice(idx, 1);
      this.parentElement = null;
      this.parentNode = null;
    }
  }
  get offsetWidth() { return this.clientWidth; }
  addEventListener() {}
  getBoundingClientRect() {
    return {
      left: this._rect.left,
      top: this._rect.top,
      width: this._rect.width,
      height: this._rect.height,
      bottom: this._rect.top + this._rect.height,
      right: this._rect.left + this._rect.width
    };
  }
  get lastElementChild() { return this.children[this.children.length - 1] || null; }
  querySelector(sel) {
    if (sel.includes('[data-index="')) {
      const idx = sel.match(/data-index="(\d+)"/)[1];
      for (const row of this.children) {
        for (const b of row.children) {
          if (String(b.dataset.index) === idx) return b;
        }
      }
    }
    const cls = sel.startsWith('.') ? sel.slice(1).split(':')[0] : null;
    for (const c of this.children) {
      if (cls && c.classList.contains(cls)) return c;
      const found = c.querySelector(sel);
      if (found) return found;
    }
    return null;
  }
  querySelectorAll(sel) {
    const cls = sel.startsWith('.') ? sel.slice(1) : sel;
    const out = [];
    const walk = (n) => {
      for (const c of n.children) {
        if (c.classList.contains(cls)) out.push(c);
        walk(c);
      }
    };
    walk(this);
    return out;
  }
}

const arenaMock = new MockElement('main', { left: 0, top: 80, width: 390, height: 520 });
const fxCanvasMock = new MockElement('canvas', { left: 0, top: 80, width: 390, height: 520 });

global.window = {
  devicePixelRatio: 2,
  addEventListener: () => {},
  soundEngine: { playPour: () => {}, playLift: () => {}, playTap: () => {}, playCorkPop: () => {}, playTubeComplete: () => {} },
  hapticsEngine: { pour: () => {}, success: () => {}, tap: () => {} },
  storageManager: { isBgmEnabled: () => false, getCoins: () => 1800, getLevel: () => 2, setLevel: () => {}, getMaxUnlockedLevel: () => 50 }
};
global.document = {
  createElement: (t) => new MockElement(t, { left: 0, top: 0, width: 46, height: 180 }),
  getElementById: (id) => id === 'pour-fx-canvas' ? fxCanvasMock : new MockElement('div'),
  querySelector: (s) => s === '.game-arena' ? arenaMock : new MockElement('div')
};

eval(fs.readFileSync('www/js/levels.js', 'utf8'));
eval(fs.readFileSync('www/js/game.js', 'utf8'));

async function runTests() {
  const g = window.colorSortGameEngine;
  g.screens = { levels: new MockElement('div'), game: new MockElement('div') };
  g.hud = {
    bottlesContainer: new MockElement('div', { left: 10, top: 180, width: 370, height: 300 }),
    pourFxCanvas: fxCanvasMock,
    levelText: new MockElement('div'),
    btnRestart: new MockElement('button'),
    btnHint: new MockElement('button'),
    btnExtraTube: new MockElement('button')
  };

  // Test 1: Pour RIGHT on Level 2 (standard -> standard) with .selected active
  g.playLevel(2);
  g.selectedTubeIndex = 0;
  g._renderBottles();

  const b0 = g.hud.bottlesContainer.querySelector('.glass-milk-bottle[data-index="0"]');
  const b1 = g.hud.bottlesContainer.querySelector('.glass-milk-bottle[data-index="1"]');
  b0._rect = { left: 60, top: 200, width: 46, height: 190 };
  b0.querySelector('.bottle-body-section')._rect = { left: 60, top: 207, width: 46, height: 180 };
  b0.querySelector('.bottle-body-section').clientWidth = 46;
  b0.querySelector('.bottle-body-section').clientHeight = 180;

  b1._rect = { left: 150, top: 200, width: 46, height: 190 };
  b1.querySelector('.bottle-body-section')._rect = { left: 150, top: 207, width: 46, height: 180 };

  const col = window.getLiquidColorById(g.tubes[0][g.tubes[0].length - 1]);
  await g.animateTactilePour(0, 1, col, 2, g.tubes[1].length);

  if (b0.classList.contains('selected')) throw new Error('.selected should be removed after pour');
  if (b0.style.transform !== '') throw new Error('Transform should be reset cleanly after pour');
  if (b0.querySelector('.source-fluid-canvas')) throw new Error('Temporary source-fluid-canvas must be cleaned up');
  if (fxCanvasMock._ctx.calls < 50) throw new Error('Expected rich arena canvas drawing calls, got ' + fxCanvasMock._ctx.calls);

  console.log('1. Standard Pour RIGHT (Selected -> Rest): OK! Canvas calls =', fxCanvasMock._ctx.calls);

  // Test 2: Pour LEFT from 3X Giant Bottle (Level 26 center tube)
  fxCanvasMock._ctx.calls = 0;
  g.playLevel(26);
  g._renderBottles();
  const giantEl = g.hud.bottlesContainer.querySelector('.glass-milk-bottle[data-index="2"]');
  const leftEl = g.hud.bottlesContainer.querySelector('.glass-milk-bottle[data-index="1"]');
  giantEl._rect = { left: 170, top: 150, width: 46, height: 315 };
  giantEl.querySelector('.bottle-body-section').clientWidth = 46;
  giantEl.querySelector('.bottle-body-section').clientHeight = 305;
  leftEl._rect = { left: 110, top: 285, width: 46, height: 180 };

  const gCol = window.getLiquidColorById(g.tubes[2][g.tubes[2].length - 1]);
  await g.animateTactilePour(2, 1, gCol, 1, g.tubes[1].length);

  if (giantEl.style.transform !== '') throw new Error('Giant bottle transform should reset cleanly');
  if (fxCanvasMock._ctx.calls < 40) throw new Error('Expected Giant bottle arena canvas drawing calls');

  console.log('2. 3X Giant Bottle Pour LEFT: OK! Canvas calls =', fxCanvasMock._ctx.calls);
  console.log('\n=== CANVAS POUR END-TO-END TESTS PASSED 100%! ===');
}

runTests().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
