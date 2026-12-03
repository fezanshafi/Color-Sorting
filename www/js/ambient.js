(function (reg) {
  'use strict';

/**
 * Color Sort Master: Ambient Falling Background Engine
 * Renders atmospheric chromatic nebulas, tumbling empty glass test tubes,
 * translucent iridescent bubbles, and twinkling 4-point diamond stars
 * slowly descending from top to bottom (Matching Reference Image 3).
 */

class AmbientMagicalBackground {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d', { alpha: true });
    this.tubes = [];
    this.bubbles = [];
    this.stars = [];
    this.nebulas = [];
    this.starSprites = {};
    this.bubbleSprites = [];
    this.nebulaSprites = [];
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.lastTime = performance.now();
    this.isPaused = false;
    this.rafId = null;

    this.init();
  }

  _makeOffscreen(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w * this.dpr));
    c.height = Math.max(1, Math.ceil(h * this.dpr));
    const g = c.getContext('2d');
    if (g) g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    return { canvas: c, ctx: g };
  }

  _buildSprites(starColors, bubbleTints) {
    // Pre-render diamond star sprites once (eliminates 52 shadowBlur passes per frame!)
    const starSize = 24;
    const starHalf = starSize / 2;
    const starR = 7.5;
    starColors.forEach(color => {
      const { canvas, ctx } = this._makeOffscreen(starSize, starSize);
      if (!ctx) return;
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = starR * 1.4;
      ctx.beginPath();
      ctx.moveTo(starHalf, starHalf - starR);
      ctx.quadraticCurveTo(starHalf, starHalf, starHalf + starR, starHalf);
      ctx.quadraticCurveTo(starHalf, starHalf, starHalf, starHalf + starR);
      ctx.quadraticCurveTo(starHalf, starHalf, starHalf - starR, starHalf);
      ctx.quadraticCurveTo(starHalf, starHalf, starHalf, starHalf - starR);
      ctx.closePath();
      ctx.fill();
      this.starSprites[color] = canvas;
    });

    // Pre-render iridescent bubble sprites once (eliminates 28 radial gradient allocations per frame!)
    const bDim = 56;
    const bR = 22;
    const bMid = bDim / 2;
    this.bubbleSprites = bubbleTints.map(tint => {
      const { canvas, ctx } = this._makeOffscreen(bDim, bDim);
      if (!ctx) return canvas;
      const grad = ctx.createRadialGradient(bMid - bR * 0.35, bMid - bR * 0.35, bR * 0.08, bMid, bMid, bR);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
      grad.addColorStop(0.55, tint || 'rgba(100, 210, 255, 0.12)');
      grad.addColorStop(1, 'rgba(168, 85, 247, 0.24)');

      ctx.beginPath();
      ctx.arc(bMid, bMid, bR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(bMid, bMid, bR * 0.74, -Math.PI * 0.78, -Math.PI * 0.28);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 1.7;
      ctx.stroke();
      return canvas;
    });

    // Pre-render chromatic nebula glow clouds once
    this.nebulaSprites = this.nebulas.map(neb => {
      const size = Math.ceil(neb.r * 2);
      const half = size / 2;
      const { canvas, ctx } = this._makeOffscreen(size, size);
      if (!ctx) return canvas;
      const g = ctx.createRadialGradient(half, half, 0, half, half, neb.r);
      g.addColorStop(0, neb.color);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(half, half, neb.r, 0, Math.PI * 2);
      ctx.fill();
      return canvas;
    });
  }

  _buildTubeSprite(tube) {
    const padX = 12;
    const padTop = 8;
    const padBot = 6;
    const cW = tube.w + padX * 2;
    const cH = tube.h + padTop + padBot;
    const { canvas, ctx } = this._makeOffscreen(cW, cH);
    if (!ctx) return null;

    ctx.translate(cW / 2, padTop);
    const w = tube.w;
    const h = tube.h;
    const halfW = w / 2;
    const radius = halfW;
    const bodyH = h - radius;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.beginPath();
    ctx.moveTo(-halfW, 0);
    ctx.lineTo(halfW, 0);
    ctx.lineTo(halfW, bodyH);
    ctx.arc(0, bodyH, radius, 0, Math.PI, false);
    ctx.lineTo(-halfW, 0);
    ctx.closePath();
    ctx.fill();

    if (!tube.isEmpty && tube.colorData) {
      const fillH = (bodyH + radius) * tube.fillLevel;
      const liquidTopY = bodyH + radius - fillH;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-halfW + 1.5, 0);
      ctx.lineTo(halfW - 1.5, 0);
      ctx.lineTo(halfW - 1.5, bodyH);
      ctx.arc(0, bodyH, radius - 1.5, 0, Math.PI, false);
      ctx.lineTo(-halfW + 1.5, 0);
      ctx.closePath();
      ctx.clip();

      const liquidGrad = ctx.createLinearGradient(0, liquidTopY, 0, bodyH + radius);
      liquidGrad.addColorStop(0, tube.colorData.top);
      liquidGrad.addColorStop(1, tube.colorData.base);
      ctx.fillStyle = liquidGrad;
      ctx.fillRect(-halfW + 1, liquidTopY, w - 2, fillH + 2);

      ctx.fillStyle = tube.colorData.top;
      ctx.beginPath();
      ctx.ellipse(0, liquidTopY, halfW - 2.5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-halfW + 7, liquidTopY + 8, 2, 3.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.lineWidth = 2.2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.beginPath();
    ctx.moveTo(-halfW, 0);
    ctx.lineTo(halfW, 0);
    ctx.lineTo(halfW, bodyH);
    ctx.arc(0, bodyH, radius, 0, Math.PI, false);
    ctx.lineTo(-halfW, 0);
    ctx.closePath();
    ctx.stroke();

    const rimW = w + 12;
    const rimH = 8;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, rimW / 2, rimH / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(10, 15, 28, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 0, halfW - 2, (rimH / 2) - 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-halfW + 3.5, 4);
    ctx.lineTo(-halfW + 3.5, bodyH - 4);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, bodyH, radius - 3, Math.PI * 0.4, Math.PI * 0.85);
    ctx.stroke();

    return { canvas, w: cW, h: cH, halfW: cW / 2, padTop };
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => {
      this.isPaused = document.hidden;
      if (!this.isPaused) {
        this.lastTime = performance.now();
      }
    });

    // 1. Atmospheric Chromatic Nebulas / Glowing Clouds (Matching Image 3)
    this.nebulas = [
      { x: 0.22, y: 0.32, r: 170, color: 'rgba(236, 72, 153, 0.18)', pulse: 0, speed: 0.001 },
      { x: 0.76, y: 0.26, r: 185, color: 'rgba(6, 182, 212, 0.20)', pulse: 1.5, speed: 0.0012 },
      { x: 0.78, y: 0.68, r: 175, color: 'rgba(16, 185, 129, 0.18)', pulse: 3.0, speed: 0.0009 },
      { x: 0.26, y: 0.72, r: 195, color: 'rgba(168, 85, 247, 0.18)', pulse: 4.5, speed: 0.0011 }
    ];

    // 2. Falling & Tumbling Glass Laboratory Test Tubes (Some empty, some filled with light pastel liquids)
    const tubeCount = 7;
    const lightColors = [
      { name: 'cyan', top: 'rgba(56, 189, 248, 0.52)', base: 'rgba(14, 165, 233, 0.30)', glow: 'rgba(56, 189, 248, 0.4)' },
      { name: 'pink', top: 'rgba(244, 114, 182, 0.52)', base: 'rgba(236, 72, 153, 0.30)', glow: 'rgba(244, 114, 182, 0.4)' },
      { name: 'emerald', top: 'rgba(52, 211, 153, 0.52)', base: 'rgba(16, 185, 129, 0.30)', glow: 'rgba(52, 211, 153, 0.4)' },
      { name: 'purple', top: 'rgba(192, 132, 252, 0.52)', base: 'rgba(168, 85, 247, 0.30)', glow: 'rgba(192, 132, 252, 0.4)' },
      { name: 'amber', top: 'rgba(251, 191, 36, 0.52)', base: 'rgba(245, 158, 11, 0.30)', glow: 'rgba(251, 191, 36, 0.4)' },
      { name: 'coral', top: 'rgba(251, 146, 60, 0.52)', base: 'rgba(249, 115, 22, 0.30)', glow: 'rgba(251, 146, 60, 0.4)' }
    ];

    this.tubes = [];
    for (let i = 0; i < tubeCount; i++) {
      const isEmpty = (i % 2 === 0);
      const colorData = lightColors[i % lightColors.length];
      const fillLevel = 0.35 + (i % 3) * 0.18;
      const tubeObj = {
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vy: 12 + Math.random() * 12,
        swaySpeed: 0.001 + Math.random() * 0.001,
        swayAmp: 14 + Math.random() * 16,
        swayOffset: Math.random() * Math.PI * 2,
        angle: (Math.random() - 0.5) * 1.3,
        vAngle: (Math.random() - 0.5) * 0.003,
        scale: 0.42 + Math.random() * 0.26,
        alpha: 0.34 + Math.random() * 0.22,
        w: 38,
        h: 132,
        isEmpty: isEmpty,
        colorData: colorData,
        fillLevel: fillLevel,
        spriteEmpty: null,
        spriteFilled: null
      };
      tubeObj.isEmpty = true;
      tubeObj.spriteEmpty = this._buildTubeSprite(tubeObj);
      tubeObj.isEmpty = false;
      tubeObj.spriteFilled = this._buildTubeSprite(tubeObj);
      tubeObj.isEmpty = isEmpty;
      this.tubes.push(tubeObj);
    }

    // 3. Floating Translucent Iridescent Bubbles (With soft pastel tints)
    const bubbleCount = 28;
    const bubbleTints = [
      'rgba(100, 210, 255, 0.15)',
      'rgba(244, 114, 182, 0.15)',
      'rgba(251, 191, 36, 0.15)',
      'rgba(192, 132, 252, 0.15)',
      'rgba(52, 211, 153, 0.15)'
    ];

    this.bubbles = [];
    for (let i = 0; i < bubbleCount; i++) {
      this.bubbles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 6 + Math.random() * 16,
        vy: 16 + Math.random() * 16,
        swaySpeed: 0.0014 + Math.random() * 0.0014,
        swayAmp: 10 + Math.random() * 14,
        swayOffset: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.38,
        tintIdx: i % bubbleTints.length
      });
    }

    // 4. Twinkling 4-Point Diamond Stars & Stardust
    const starCount = 52;
    this.stars = [];
    const starColors = ['#ffd700', '#00f0ff', '#ff69b4', '#ffffff', '#a855f7'];
    for (let i = 0; i < starCount; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: 2.8 + Math.random() * 5.5,
        vy: 9 + Math.random() * 13,
        color: starColors[Math.floor(Math.random() * starColors.length)],
        twinkleSpeed: 0.002 + Math.random() * 0.003,
        twinkleOffset: Math.random() * Math.PI * 2
      });
    }

    this._buildSprites(starColors, bubbleTints);
    this._boundAnimate = () => this.animate();
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.setPaused(true);
        } else {
          this.setPaused(false);
        }
      });
    }
    this.rafId = requestAnimationFrame(this._boundAnimate);
  }

  setPaused(paused) {
    this.isPaused = Boolean(paused);
    if (this.isPaused) {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    } else if (!this.rafId && this._boundAnimate) {
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this._boundAnimate);
    }
  }

  resize() {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    this.width = rect.width || 390;
    this.height = rect.height || 844;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(this.dpr, this.dpr);
  }

  animate() {
    if (this.isPaused || (typeof document !== 'undefined' && document.hidden)) {
      this.rafId = null;
      return;
    }
    const now = performance.now();

    const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;

    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.clearRect(0, 0, w, h);

    // 1. Draw cached Chromatic Nebulas / Glow Clouds
    for (let i = 0; i < this.nebulas.length; i++) {
      const neb = this.nebulas[i];
      const sprite = this.nebulaSprites[i];
      if (!sprite) continue;
      neb.pulse += neb.speed * dt * 1000;
      const pulseFactor = 0.88 + Math.sin(neb.pulse) * 0.12;
      const drawR = neb.r * pulseFactor;
      const px = neb.x * w - drawR;
      const py = neb.y * h - drawR;
      ctx.drawImage(sprite, px, py, drawR * 2, drawR * 2);
    }

    // 2. Draw cached Twinkling Diamond Stars (0 shadowBlur calls per frame!)
    for (let i = 0; i < this.stars.length; i++) {
      const star = this.stars[i];
      star.y += star.vy * dt;
      if (star.y > h + 25) {
        star.y = -25;
        star.x = Math.random() * w;
      }
      star.twinkleOffset += star.twinkleSpeed * dt * 1000;
      const alpha = 0.25 + (Math.sin(star.twinkleOffset) + 1) * 0.35;
      const sprite = this.starSprites[star.color];
      if (!sprite) continue;
      const drawDim = (star.size / 7.5) * 24;
      ctx.globalAlpha = alpha;
      ctx.drawImage(sprite, star.x - drawDim * 0.5, star.y - drawDim * 0.5, drawDim, drawDim);
    }

    // 3. Draw cached Translucent Bubbles
    for (let i = 0; i < this.bubbles.length; i++) {
      const b = this.bubbles[i];
      b.y += b.vy * dt;
      b.swayOffset += b.swaySpeed * dt * 1000;
      const currentX = b.x + Math.sin(b.swayOffset) * b.swayAmp;
      if (b.y > h + 35) {
        b.y = -35;
        b.x = Math.random() * w;
      }
      const sprite = this.bubbleSprites[b.tintIdx];
      if (!sprite) continue;
      const drawDim = (b.r / 22) * 56;
      ctx.globalAlpha = b.alpha;
      ctx.drawImage(sprite, currentX - drawDim * 0.5, b.y - drawDim * 0.5, drawDim, drawDim);
    }

    // 4. Draw cached Glass Test Tubes
    const frameScale = dt * 60;
    for (let i = 0; i < this.tubes.length; i++) {
      const t = this.tubes[i];
      t.y += t.vy * dt;
      t.angle += t.vAngle * frameScale;
      t.swayOffset += t.swaySpeed * dt * 1000;
      const currentX = t.x + Math.sin(t.swayOffset) * t.swayAmp;
      if (t.y > h + 140) {
        t.y = -140;
        t.x = Math.random() * w;
        t.angle = (Math.random() - 0.5) * 1.3;
        t.isEmpty = Math.random() < 0.45;
      }
      const sp = t.isEmpty ? t.spriteEmpty : t.spriteFilled;
      if (!sp) continue;
      ctx.save();
      ctx.translate(currentX, t.y);
      ctx.rotate(t.angle);
      ctx.scale(t.scale, t.scale);
      ctx.globalAlpha = t.alpha;
      ctx.drawImage(sp.canvas, -sp.halfW, -sp.padTop, sp.w, sp.h);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    this.rafId = requestAnimationFrame(this._boundAnimate);
  }
}

// Automatically start when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const bg = new AmbientMagicalBackground('ambient-magical-canvas');
  if (reg) reg.ambientBackground = bg;
});
})(typeof __csmReg !== 'undefined' ? __csmReg : window.__csmReg);

