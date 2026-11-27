const fs = require('fs');
const path = require('path');

const gamePath = path.resolve(__dirname, '..', 'www', 'js', 'game.js');
let gameJs = fs.readFileSync(gamePath, 'utf8');

console.log('Adding _splitBezier and upgrading animateTactilePour in game.js...');

const newMethods = `  _splitBezier(p0, p1, p2, p3, t0, t1) {
    function lerp(a, b, t) {
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    const q1 = lerp(p0, p1, t1);
    const q2 = lerp(p1, p2, t1);
    const q3 = lerp(p2, p3, t1);
    const r1 = lerp(q1, q2, t1);
    const r2 = lerp(q2, q3, t1);
    const s1 = lerp(r1, r2, t1);
    if (t0 <= 0) {
      return { p0, p1: q1, p2: r1, p3: s1 };
    }
    const u = Math.min(1, Math.max(0, t0 / Math.max(0.001, t1)));
    const a1 = lerp(p0, q1, u);
    const a2 = lerp(q1, r1, u);
    const a3 = lerp(r1, s1, u);
    const b1 = lerp(a1, a2, u);
    const b2 = lerp(a2, a3, u);
    const c1 = lerp(b1, b2, u);
    return { p0: c1, p1: b2, p2: a3, p3: s1 };
  }

  async animateTactilePour(sourceIdx, destIdx, colorData, transferCount, prevDestCount) {
    const sEl = this.hud.bottlesContainer.querySelector(\`.glass-milk-bottle[data-index="\${sourceIdx}"]\`);
    const dEl = this.hud.bottlesContainer.querySelector(\`.glass-milk-bottle[data-index="\${destIdx}"]\`);

    if (!sEl || !dEl) return;

    const sRect = sEl.getBoundingClientRect();
    const dRect = dEl.getBoundingClientRect();
    const isPouringRight = dRect.left >= sRect.left;

    const destMouthX = dRect.left + (dRect.width / 2);
    const destMouthY = dRect.top;
    const sourceSpoutX = sRect.left + (sRect.width / 2);
    const sourceSpoutY = sRect.top + 8;

    // Angle and offset for natural pouring: mouth hovers above and slightly to the side
    const angle = isPouringRight ? 52 : -52;
    const targetSpoutX = isPouringRight ? (destMouthX - 26) : (destMouthX + 26);
    const targetSpoutY = destMouthY - 38;
    const deltaX = targetSpoutX - sourceSpoutX;
    const deltaY = targetSpoutY - sourceSpoutY;

    // 1. Tilt source bottle smoothly into pouring position
    sEl.style.transformOrigin = '50% 8px';
    sEl.style.transition = 'transform 0.30s cubic-bezier(0.25, 1, 0.5, 1)';
    sEl.style.zIndex = '60';
    sEl.style.transform = \`translate(\${deltaX}px, \${deltaY}px) rotate(\${angle}deg)\`;

    await new Promise(r => setTimeout(r, 260));

    const arenaEl = document.querySelector('.game-arena');
    const arenaRect = arenaEl ? arenaEl.getBoundingClientRect() : this.hud.bottlesContainer.getBoundingClientRect();
    const splash = this.hud.pourSplash;
    const waterfallSvg = this.hud.pourWaterfallSvg;
    const outerPath = this.hud.waterfallOuterPath;
    const innerStream = this.hud.waterfallInnerStream;
    const glintLine = this.hud.waterfallGlintLine;

    // Physical lower rim lip of tilted source tube
    const dCenterX = destMouthX - arenaRect.left;
    const sLipX = isPouringRight ? (dCenterX - 18) : (dCenterX + 18);
    const sLipY = (destMouthY - arenaRect.top) - 18;

    // Natural hydrodynamic curve control points:
    // Curves outward with tilt momentum, then aligns straight into mouth center
    const cp1X = isPouringRight ? (sLipX + 14) : (sLipX - 14);
    const cp1Y = sLipY + 8;
    const cp2X = dCenterX;
    const cp2Y = sLipY + 24;

    // Set stream colors
    if (outerPath) {
      outerPath.style.stroke = colorData.streamColor || colorData.topColor;
      outerPath.style.color = colorData.glow;
    }
    if (innerStream) {
      innerStream.style.stroke = colorData.streamColor || colorData.topColor;
      innerStream.style.color = colorData.glow;
    }
    if (splash) {
      splash.style.color = colorData.streamColor || colorData.topColor;
    }

    const sBody = sEl.querySelector('.bottle-body-section');
    const dBody = dEl.querySelector('.bottle-body-section');
    const bodyHeight = dRect.height - 24;
    const layerHeightPx = bodyHeight / this.maxCapacity;

    const initialSurfaceY = (dRect.bottom - 12 - (prevDestCount * layerHeightPx)) - arenaRect.top;

    // 2. Stream Emergence Phase: Stream shoots out from lip and plunges onto surface
    if (waterfallSvg) waterfallSvg.style.opacity = '1';

    await new Promise(resolve => {
      const emergeDuration = 100;
      const tStart = performance.now();
      const self = this;
      function emergeFrame(now) {
        const elap = now - tStart;
        const rawT = Math.min(1, elap / emergeDuration);
        const headProgress = 1 - Math.pow(1 - rawT, 2);
        const c = self._splitBezier(
          { x: sLipX, y: sLipY },
          { x: cp1X, y: cp1Y },
          { x: cp2X, y: cp2Y },
          { x: dCenterX, y: initialSurfaceY },
          0,
          Math.max(0.04, headProgress)
        );
        const pathD = \`M \${c.p0.x} \${c.p0.y} C \${c.p1.x} \${c.p1.y}, \${c.p2.x} \${c.p2.y}, \${c.p3.x} \${c.p3.y}\`;
        if (outerPath) outerPath.setAttribute('d', pathD);
        if (innerStream) innerStream.setAttribute('d', pathD);
        if (glintLine) glintLine.setAttribute('d', pathD);

        if (rawT < 1) {
          requestAnimationFrame(emergeFrame);
        } else {
          resolve();
        }
      }
      requestAnimationFrame(emergeFrame);
    });

    // Instant impact: ripples expand, sound & haptic activate
    if (splash) {
      splash.style.left = \`\${dCenterX}px\`;
      splash.style.top = \`\${initialSurfaceY - 6}px\`;
      splash.classList.add('active');
    }

    const fillRatio = (prevDestCount + transferCount) / this.maxCapacity;
    window.soundEngine.playPour(fillRatio, 0.5 + transferCount * 0.15);
    window.hapticsEngine.pour();

    let finalSurfaceY = initialSurfaceY;

    // 3. Synchronized Liquid Transfer Phase per Unit
    for (let k = 0; k < transferCount; k++) {
      const startFillCount = prevDestCount + k;
      const endFillCount = prevDestCount + k + 1;
      const startSurfaceY = (dRect.bottom - 12 - (startFillCount * layerHeightPx)) - arenaRect.top;
      const endSurfaceY = (dRect.bottom - 12 - (endFillCount * layerHeightPx)) - arenaRect.top;
      finalSurfaceY = endSurfaceY;

      // Source layer currently draining
      const sLayer = sBody ? sBody.lastElementChild : null;

      // Destination layer currently filling
      let dLayer = null;
      let dMeniscus = null;
      if (dBody) {
        dBody.querySelectorAll('.liquid-surface-meniscus').forEach(m => m.remove());
        dLayer = document.createElement('div');
        dLayer.className = 'liquid-layer';
        dLayer.style.background = colorData.gradient;
        dLayer.style.height = '0%';
        dLayer.style.transition = 'none';

        dMeniscus = document.createElement('div');
        dMeniscus.className = 'liquid-surface-meniscus rippling';
        dMeniscus.style.background = colorData.topColor;
        dLayer.appendChild(dMeniscus);

        dBody.appendChild(dLayer);
      }

      // Execute smooth 440ms synchronized draining and filling
      const unitDuration = 440;
      const startTime = performance.now();

      await new Promise(resolve => {
        function frame(now) {
          const elapsed = now - startTime;
          const rawT = Math.min(1, elapsed / unitDuration);
          const progress = 0.5 - 0.5 * Math.cos(rawT * Math.PI);

          // Synchronized layer heights
          if (sLayer) {
            sLayer.style.height = \`\${(1 - progress) * 23.5}%\`;
            sLayer.style.opacity = \`\${Math.max(0.15, 1 - progress * 0.85)}\`;
          }
          if (dLayer) {
            dLayer.style.height = \`\${progress * 23.5}%\`;
          }

          // Real-time rising surface point
          const currentSurfaceY = startSurfaceY + (endSurfaceY - startSurfaceY) * progress;

          // Living hydrodynamic stream with subtle fluid shimmer
          const shimmer = Math.sin(now * 0.016) * 1.2;
          const pathD = \`M \${sLipX} \${sLipY} C \${cp1X + shimmer} \${cp1Y}, \${cp2X} \${cp2Y}, \${dCenterX} \${currentSurfaceY}\`;
          if (outerPath) outerPath.setAttribute('d', pathD);
          if (innerStream) innerStream.setAttribute('d', pathD);
          if (glintLine) glintLine.setAttribute('d', pathD);

          // Impact ripple & splash riding the rising surface
          if (splash) {
            splash.style.left = \`\${dCenterX}px\`;
            splash.style.top = \`\${currentSurfaceY - 6}px\`;
          }

          if (rawT < 1) {
            requestAnimationFrame(frame);
          } else {
            resolve();
          }
        }
        requestAnimationFrame(frame);
      });

      // Cleanup drained source layer
      if (sLayer && sLayer.parentNode) {
        sLayer.remove();
      }

      if (dLayer) {
        dLayer.style.height = '23.5%';
      }
      if (dMeniscus) {
        dMeniscus.classList.remove('rippling');
      }

      // Ensure remaining source layer has a meniscus
      if (sBody && sBody.lastElementChild && !sBody.querySelector('.liquid-surface-meniscus')) {
        const sourceTubeColors = this.tubes[sourceIdx];
        const remainingIdx = (sourceTubeColors ? sourceTubeColors.length : 0) - 1 - (k + 1);
        if (remainingIdx >= 0 && sourceTubeColors) {
          const remainingColorId = sourceTubeColors[remainingIdx];
          if (remainingColorId) {
            const rColorData = window.getLiquidColorById(remainingColorId);
            const m = document.createElement('div');
            m.className = 'liquid-surface-meniscus';
            m.style.background = rColorData.topColor;
            sBody.lastElementChild.appendChild(m);
          }
        }
      }
    }

    // 4. Stream Cutoff Phase: Tail detaches from lip and drops into destination tube
    await new Promise(resolve => {
      const cutoffDuration = 80;
      const tStart = performance.now();
      const self = this;
      function cutoffFrame(now) {
        const elap = now - tStart;
        const rawT = Math.min(1, elap / cutoffDuration);
        const tailProgress = rawT * rawT;
        const c = self._splitBezier(
          { x: sLipX, y: sLipY },
          { x: cp1X, y: cp1Y },
          { x: cp2X, y: cp2Y },
          { x: dCenterX, y: finalSurfaceY },
          tailProgress,
          1
        );
        const pathD = \`M \${c.p0.x} \${c.p0.y} C \${c.p1.x} \${c.p1.y}, \${c.p2.x} \${c.p2.y}, \${c.p3.x} \${c.p3.y}\`;
        if (outerPath) outerPath.setAttribute('d', pathD);
        if (innerStream) innerStream.setAttribute('d', pathD);
        if (glintLine) glintLine.setAttribute('d', pathD);

        if (rawT < 1) {
          requestAnimationFrame(cutoffFrame);
        } else {
          resolve();
        }
      }
      requestAnimationFrame(cutoffFrame);
    });

    if (waterfallSvg) waterfallSvg.style.opacity = '0';
    if (splash) splash.classList.remove('active');

    // 5. Return source bottle upright smoothly
    sEl.style.transition = 'transform 0.32s cubic-bezier(0.34, 1.35, 0.64, 1)';
    sEl.style.transform = 'translate(0px, 0px) rotate(0deg)';
    sEl.style.zIndex = '1';

    await new Promise(r => setTimeout(r, 320));
    sEl.style.transition = '';
    sEl.style.transform = '';
  }`;

// Replace animateTactilePour
const oldRegex = /async animateTactilePour\(sourceIdx, destIdx, colorData, transferCount, prevDestCount\) \{[\s\S]*?\n  \}/;

if (oldRegex.test(gameJs)) {
  gameJs = gameJs.replace(oldRegex, newMethods);
  fs.writeFileSync(gamePath, gameJs, 'utf8');
  console.log('Successfully updated game.js!');
} else {
  console.error('Failed to match old animateTactilePour!');
}
