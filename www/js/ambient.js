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
    this.ctx = this.canvas.getContext('2d');
    this.tubes = [];
    this.bubbles = [];
    this.stars = [];
    this.nebulas = [];
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.lastTime = performance.now();

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());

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
      // Alternate: Some empty (true), some with soft light pastel colors (false)
      const isEmpty = (i % 2 === 0);
      const colorData = lightColors[i % lightColors.length];
      const fillLevel = 0.35 + (i % 3) * 0.18; // 35%, 53%, 71% fill

      this.tubes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vy: 12 + Math.random() * 12, // 12 to 24 px/s (slow gentle descent)
        swaySpeed: 0.001 + Math.random() * 0.001,
        swayAmp: 14 + Math.random() * 16,
        swayOffset: Math.random() * Math.PI * 2,
        angle: (Math.random() - 0.5) * 1.3, // -37 to +37 deg
        vAngle: (Math.random() - 0.5) * 0.003,
        scale: 0.42 + Math.random() * 0.26,
        alpha: 0.34 + Math.random() * 0.22,
        w: 38,
        h: 132,
        isEmpty: isEmpty,
        colorData: colorData,
        fillLevel: fillLevel
      });
    }

    // 3. Floating Translucent Iridescent Bubbles (With soft pastel tints)
    const bubbleCount = 28;
    const bubbleTints = [
      'rgba(100, 210, 255, 0.15)', // soft cyan
      'rgba(244, 114, 182, 0.15)', // soft pink
      'rgba(251, 191, 36, 0.15)',  // soft gold
      'rgba(192, 132, 252, 0.15)', // soft purple
      'rgba(52, 211, 153, 0.15)'   // soft green
    ];

    this.bubbles = [];
    for (let i = 0; i < bubbleCount; i++) {
      this.bubbles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 6 + Math.random() * 16,
        vy: 16 + Math.random() * 16, // 16 to 32 px/s
        swaySpeed: 0.0014 + Math.random() * 0.0014,
        swayAmp: 10 + Math.random() * 14,
        swayOffset: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.38,
        tint: bubbleTints[i % bubbleTints.length]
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
        vy: 9 + Math.random() * 13, // 9 to 22 px/s
        color: starColors[Math.floor(Math.random() * starColors.length)],
        twinkleSpeed: 0.002 + Math.random() * 0.003,
        twinkleOffset: Math.random() * Math.PI * 2
      });
    }

    this.animate();
  }

  resize() {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    this.width = rect.width || 390;
    this.height = rect.height || 844;
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(this.dpr, this.dpr);
  }

  drawDiamondStar(x, y, r, color, alpha) {
    this.ctx.save();
    this.ctx.globalAlpha = alpha;
    this.ctx.fillStyle = color;
    this.ctx.shadowColor = color;
    this.ctx.shadowBlur = r * 1.6;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y - r);
    this.ctx.quadraticCurveTo(x, y, x + r, y);
    this.ctx.quadraticCurveTo(x, y, x, y + r);
    this.ctx.quadraticCurveTo(x, y, x - r, y);
    this.ctx.quadraticCurveTo(x, y, x, y - r);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.restore();
  }

  drawBubble(x, y, r, alpha, tint) {
    this.ctx.save();
    this.ctx.globalAlpha = alpha;

    // Iridescent translucent bubble fill with optional soft color tint
    const grad = this.ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.08, x, y, r);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
    grad.addColorStop(0.55, tint || 'rgba(100, 210, 255, 0.12)');
    grad.addColorStop(1, 'rgba(168, 85, 247, 0.24)');

    this.ctx.beginPath();
    this.ctx.arc(x, y, r, 0, Math.PI * 2);
    this.ctx.fillStyle = grad;
    this.ctx.fill();

    this.ctx.lineWidth = 1.3;
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    this.ctx.stroke();

    // Specular crescent highlight
    this.ctx.beginPath();
    this.ctx.arc(x, y, r * 0.74, -Math.PI * 0.78, -Math.PI * 0.28);
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    this.ctx.lineWidth = 1.6;
    this.ctx.stroke();

    this.ctx.restore();
  }

  drawTestTube(x, y, w, h, angle, scale, alpha, tube) {
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate(angle);
    this.ctx.scale(scale, scale);
    this.ctx.globalAlpha = alpha;

    const halfW = w / 2;
    const radius = halfW;
    const bodyH = h - radius;

    // 1. Clear glass body background fill
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    this.ctx.beginPath();
    this.ctx.moveTo(-halfW, 0);
    this.ctx.lineTo(halfW, 0);
    this.ctx.lineTo(halfW, bodyH);
    this.ctx.arc(0, bodyH, radius, 0, Math.PI, false);
    this.ctx.lineTo(-halfW, 0);
    this.ctx.closePath();
    this.ctx.fill();

    // 2. If tube is NOT empty, render light glowing liquid inside the tube (Matching Request #3)
    if (tube && !tube.isEmpty && tube.colorData) {
      const fillH = (bodyH + radius) * tube.fillLevel;
      const liquidTopY = bodyH + radius - fillH;

      this.ctx.save();
      // Clip to rounded test tube interior
      this.ctx.beginPath();
      this.ctx.moveTo(-halfW + 1.5, 0);
      this.ctx.lineTo(halfW - 1.5, 0);
      this.ctx.lineTo(halfW - 1.5, bodyH);
      this.ctx.arc(0, bodyH, radius - 1.5, 0, Math.PI, false);
      this.ctx.lineTo(-halfW + 1.5, 0);
      this.ctx.closePath();
      this.ctx.clip();

      // Liquid Gradient
      const liquidGrad = this.ctx.createLinearGradient(0, liquidTopY, 0, bodyH + radius);
      liquidGrad.addColorStop(0, tube.colorData.top);
      liquidGrad.addColorStop(1, tube.colorData.base);

      this.ctx.fillStyle = liquidGrad;
      this.ctx.fillRect(-halfW + 1, liquidTopY, w - 2, fillH + 2);

      // Curved Liquid Surface Meniscus
      this.ctx.fillStyle = tube.colorData.top;
      this.ctx.beginPath();
      this.ctx.ellipse(0, liquidTopY, halfW - 2.5, 3.5, 0, 0, Math.PI * 2);
      this.ctx.fill();

      // Subtle bubble inside liquid
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      this.ctx.beginPath();
      this.ctx.ellipse(-halfW + 7, liquidTopY + 8, 2, 3.5, 0.2, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.restore();
    }

    // 3. Glass walls outline
    this.ctx.lineWidth = 2.2;
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    this.ctx.stroke();

    // 4. Flared 3D Glass Toroidal Lip Rim at top (Matching Image 1)
    const rimW = w + 12;
    const rimH = 8;
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    this.ctx.lineWidth = 1.8;
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, rimW / 2, rimH / 2, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    // Inner rim mouth
    this.ctx.fillStyle = 'rgba(10, 15, 28, 0.45)';
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, halfW - 2, (rimH / 2) - 1.5, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // 5. Specular White Highlight Streak down left wall
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    this.ctx.lineWidth = 1.8;
    this.ctx.lineCap = 'round';
    this.ctx.beginPath();
    this.ctx.moveTo(-halfW + 3.5, 4);
    this.ctx.lineTo(-halfW + 3.5, bodyH - 4);
    this.ctx.stroke();

    // 6. Rounded bottom specular curve
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    this.ctx.lineWidth = 1.4;
    this.ctx.beginPath();
    this.ctx.arc(0, bodyH, radius - 3, Math.PI * 0.4, Math.PI * 0.85);
    this.ctx.stroke();

    this.ctx.restore();
  }

  animate() {
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;

    this.ctx.clearRect(0, 0, this.width, this.height);

    // 1. Draw Chromatic Nebulas / Glow Clouds (Matching Image 3)
    this.nebulas.forEach(neb => {
      neb.pulse += neb.speed * dt * 1000;
      const pulseFactor = 0.88 + Math.sin(neb.pulse) * 0.12;
      const currentR = neb.r * pulseFactor;
      const px = neb.x * this.width;
      const py = neb.y * this.height;

      const g = this.ctx.createRadialGradient(px, py, 0, px, py, currentR);
      g.addColorStop(0, neb.color);
      g.addColorStop(1, 'transparent');

      this.ctx.save();
      this.ctx.fillStyle = g;
      this.ctx.beginPath();
      this.ctx.arc(px, py, currentR, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    });

    // 2. Update and Draw Twinkling Stars (descending slowly)
    this.stars.forEach(star => {
      star.y += star.vy * dt;
      if (star.y > this.height + 25) {
        star.y = -25;
        star.x = Math.random() * this.width;
      }
      star.twinkleOffset += star.twinkleSpeed * dt * 1000;
      const alpha = 0.25 + (Math.sin(star.twinkleOffset) + 1) * 0.35;
      this.drawDiamondStar(star.x, star.y, star.size, star.color, alpha);
    });

    // 3. Update and Draw Bubbles (descending slowly)
    this.bubbles.forEach(b => {
      b.y += b.vy * dt;
      b.swayOffset += b.swaySpeed * dt * 1000;
      const currentX = b.x + Math.sin(b.swayOffset) * b.swayAmp;
      if (b.y > this.height + 35) {
        b.y = -35;
        b.x = Math.random() * this.width;
      }
      this.drawBubble(currentX, b.y, b.r, b.alpha, b.tint);
    });

    // 4. Update and Draw Glass Test Tubes (Some empty, some filled with light colors)
    this.tubes.forEach(t => {
      t.y += t.vy * dt;
      t.angle += t.vAngle;
      t.swayOffset += t.swaySpeed * dt * 1000;
      const currentX = t.x + Math.sin(t.swayOffset) * t.swayAmp;
      if (t.y > this.height + 140) {
        t.y = -140;
        t.x = Math.random() * this.width;
        t.angle = (Math.random() - 0.5) * 1.3;
        // Re-randomize empty vs light color on recycle
        t.isEmpty = Math.random() < 0.45;
      }
      this.drawTestTube(currentX, t.y, t.w, t.h, t.angle, t.scale, t.alpha, t);
    });

    requestAnimationFrame(() => this.animate());
  }
}

// Automatically start when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.ambientBackground = new AmbientMagicalBackground('ambient-magical-canvas');
});

