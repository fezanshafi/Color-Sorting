const fs = require('fs');

const gameContent = fs.readFileSync('www/js/game.js', 'utf8');
const lines = gameContent.split('\n');

const startIdx = lines.findIndex(l => l.includes('REALISTIC TILTED SOURCE TUBE FLUID SIMULATION'));
const endIdx = lines.findIndex(l => l.includes('async animateBottleCapSeal'));

console.log('Replacing from line', startIdx + 1, 'to line', endIdx);

const newPourCode = `  /* ==========================================================================
     REALISTIC TACTILE POURING SIMULATION WITH DYNAMIC SOURCE BOTTLE LIFT
     - Liquid remains 100% visible inside source bottle with rich 3D gradients
     - As liquid empties, the source bottle dynamically tilts steeper & lifts higher
     - Destination tube filling, ripples, splash, and sounds 100% preserved
     ========================================================================== */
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

    const sourceCapacity = this.getTubeCapacity(sourceIdx);
    const sourceTotalLayers = this.tubes[sourceIdx].length;
    const isGiant = this.isGiantTube(sourceIdx);
    const sourceLayerPct = isGiant ? 8.15 : 23.5;

    // Calculate initial tilt angle based on how full the source bottle is
    const initialEmptyRatio = Math.max(0, (sourceCapacity - sourceTotalLayers) / sourceCapacity);
    const initialTiltDeg = 48 + initialEmptyRatio * 26;
    const initialAngle = (isPouringRight ? 1 : -1) * initialTiltDeg;

    // Target hover position above destination mouth
    const targetSpoutX = isPouringRight ? (destMouthX - 22) : (destMouthX + 22);
    const targetSpoutY = destMouthY - 36;
    const deltaX = targetSpoutX - sourceSpoutX;
    const deltaY = targetSpoutY - sourceSpoutY;

    // Add glowing fluid crest at the pouring mouth lip
    let spoutCrest = sEl.querySelector('.tube-pour-spout-crest');
    if (!spoutCrest) {
      spoutCrest = document.createElement('div');
      spoutCrest.className = \`tube-pour-spout-crest \${isPouringRight ? 'pouring-right' : 'pouring-left'}\`;
      sEl.appendChild(spoutCrest);
    }
    spoutCrest.style.background = colorData.streamColor || colorData.topColor;
    spoutCrest.style.color = colorData.glow;
    spoutCrest.style.opacity = '1';

    // 1. Tilt source bottle smoothly into pouring position
    sEl.style.transformOrigin = '50% 8px';
    sEl.style.transition = 'transform 0.28s cubic-bezier(0.25, 1, 0.5, 1)';
    sEl.style.zIndex = '60';
    sEl.style.transform = \`translate(\${deltaX}px, \${deltaY}px) rotate(\${initialAngle}deg)\`;

    await new Promise(r => setTimeout(r, 280));
    sEl.style.transition = 'none'; // frame-by-frame during transfer

    const arenaEl = document.querySelector('.game-arena');
    const arenaRect = arenaEl ? arenaEl.getBoundingClientRect() : this.hud.bottlesContainer.getBoundingClientRect();
    const splash = this.hud.pourSplash;
    const waterfallSvg = this.hud.pourWaterfallSvg;
    const outerPath = this.hud.waterfallOuterPath;
    const innerStream = this.hud.waterfallInnerStream;

    const dCenterX = destMouthX - arenaRect.left;
    const sLipBaseY = (destMouthY - arenaRect.top) - 20;

    // Dynamic physical rim lip position as bottle tilts steeper
    const self = this;
    function getRimLip(angleDeg) {
      const rad = (angleDeg * Math.PI) / 180;
      const rimRadius = (sRect.width / 2) * 0.85;
      const lipOffsetX = (isPouringRight ? 1 : -1) * (rimRadius * Math.sin(rad * 0.45));
      const lipOffsetY = rimRadius * Math.sin(rad * 0.8);
      const lipX = (isPouringRight ? (dCenterX - 18) : (dCenterX + 18)) + lipOffsetX;
      const lipY = sLipBaseY + lipOffsetY;
      return { x: lipX, y: lipY };
    }

    const initialLip = getRimLip(initialTiltDeg);
    const cp1X = isPouringRight ? (initialLip.x + 14) : (initialLip.x - 14);
    const cp1Y = initialLip.y + 8;
    const cp2X = dCenterX;
    const cp2Y = initialLip.y + 24;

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
    const destCapacity = this.getTubeCapacity(destIdx);
    const bodyHeight = dRect.height - 24;
    const layerHeightPx = bodyHeight / destCapacity;
    const destPct = destCapacity > 4 ? 8.15 : 23.5;

    const initialSurfaceY = (dRect.bottom - 12 - (prevDestCount * layerHeightPx)) - arenaRect.top;

    // 2. Stream Emergence Phase: Stream shoots out from lip and plunges onto surface
    if (waterfallSvg) waterfallSvg.style.opacity = '1';

    await new Promise(resolve => {
      const emergeDuration = 100;
      const tStart = performance.now();
      function emergeFrame(now) {
        const elap = now - tStart;
        const rawT = Math.min(1, elap / emergeDuration);
        const headProgress = 1 - Math.pow(1 - rawT, 2);
        const c = self._splitBezier(
          { x: initialLip.x, y: initialLip.y },
          { x: cp1X, y: cp1Y },
          { x: cp2X, y: cp2Y },
          { x: dCenterX, y: initialSurfaceY },
          0,
          Math.max(0.04, headProgress)
        );
        const pathD = \`M \${c.p0.x} \${c.p0.y} C \${c.p1.x} \${c.p1.y}, \${c.p2.x} \${c.p2.y}, \${c.p3.x} \${c.p3.y}\`;
        if (outerPath) outerPath.setAttribute('d', pathD);
        if (innerStream) innerStream.setAttribute('d', pathD);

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

    const fillRatio = (prevDestCount + transferCount) / destCapacity;
    window.soundEngine.playPour(fillRatio, 0.5 + transferCount * 0.15);
    window.hapticsEngine.pour();

    let finalSurfaceY = initialSurfaceY;
    let lastLip = initialLip;

    // 3. Synchronized Liquid Transfer Phase per Unit
    for (let k = 0; k < transferCount; k++) {
      const startFillCount = prevDestCount + k;
      const endFillCount = prevDestCount + k + 1;
      const startSurfaceY = (dRect.bottom - 12 - (startFillCount * layerHeightPx)) - arenaRect.top;
      const endSurfaceY = (dRect.bottom - 12 - (endFillCount * layerHeightPx)) - arenaRect.top;
      finalSurfaceY = endSurfaceY;

      // Source layer currently draining (top layer in sBody)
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

      // Execute smooth 440ms synchronized draining and filling with dynamic bottle lift
      const unitDuration = 440;
      const startTime = performance.now();

      await new Promise(resolve => {
        function frame(now) {
          const elapsed = now - startTime;
          const rawT = Math.min(1, elapsed / unitDuration);
          const progress = 0.5 - 0.5 * Math.cos(rawT * Math.PI);

          // 1. DRAIN SOURCE LAYER SMOOTHLY INSIDE TUBE
          if (sLayer) {
            sLayer.style.height = \`\${Math.max(0, (1 - progress) * sourceLayerPct)}%\`;
          }

          // 2. DYNAMICALLY LIFT/TILT SOURCE BOTTLE HIGHER AS COLOR EMPTIES
          const currentRemaining = sourceTotalLayers - (k + progress);
          const emptyRatio = Math.max(0, Math.min(1, (sourceCapacity - currentRemaining) / sourceCapacity));
          const currentAngleDeg = 48 + emptyRatio * 38; // 48 deg -> up to 86 deg
          const currentAngle = (isPouringRight ? 1 : -1) * currentAngleDeg;
          sEl.style.transform = \`translate(\${deltaX}px, \${deltaY}px) rotate(\${currentAngle}deg)\`;

          // 3. FILL DESTINATION LAYER SMOOTHLY
          if (dLayer) {
            dLayer.style.height = \`\${progress * destPct}%\`;
          }

          // 4. REAL-TIME RISING SURFACE & DYNAMIC STREAM ANCHOR
          const currentSurfaceY = startSurfaceY + (endSurfaceY - startSurfaceY) * progress;
          const lip = getRimLip(currentAngleDeg);
          lastLip = lip;

          const shimmer = Math.sin(now * 0.016) * 1.2;
          const pathD = \`M \${lip.x} \${lip.y} C \${cp1X + shimmer} \${cp1Y}, \${cp2X} \${cp2Y}, \${dCenterX} \${currentSurfaceY}\`;
          if (outerPath) outerPath.setAttribute('d', pathD);
          if (innerStream) innerStream.setAttribute('d', pathD);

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

      // Cleanup drained source layer in DOM
      if (sLayer && sLayer.parentNode) {
        sLayer.remove();
      }

      if (dLayer) {
        dLayer.style.height = \`\${destPct}%\`;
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
      function cutoffFrame(now) {
        const elap = now - tStart;
        const rawT = Math.min(1, elap / cutoffDuration);
        const tailProgress = rawT * rawT;
        const c = self._splitBezier(
          { x: lastLip.x, y: lastLip.y },
          { x: cp1X, y: cp1Y },
          { x: cp2X, y: cp2Y },
          { x: dCenterX, y: finalSurfaceY },
          tailProgress,
          1
        );
        const pathD = \`M \${c.p0.x} \${c.p0.y} C \${c.p1.x} \${c.p1.y}, \${c.p2.x} \${c.p2.y}, \${c.p3.x} \${c.p3.y}\`;
        if (outerPath) outerPath.setAttribute('d', pathD);
        if (innerStream) innerStream.setAttribute('d', pathD);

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

    // Fade out spout crest
    if (spoutCrest) {
      spoutCrest.style.opacity = '0';
      setTimeout(() => spoutCrest.remove(), 250);
    }

    // 5. Return source bottle upright smoothly
    sEl.style.transition = 'transform 0.32s cubic-bezier(0.34, 1.35, 0.64, 1)';
    sEl.style.transform = 'translate(0px, 0px) rotate(0deg)';
    sEl.style.zIndex = '1';

    await new Promise(r => setTimeout(r, 320));

    sEl.style.transition = '';
    sEl.style.transform = '';
    sEl.style.transformOrigin = '';
    sEl.style.zIndex = '';
  }
`;

const before = lines.slice(0, startIdx).join('\n');
const after = lines.slice(endIdx).join('\n');

const newGameContent = before + '\n' + newPourCode + '\n' + after;

fs.writeFileSync('www/js/game.js', newGameContent);
console.log('Successfully updated www/js/game.js!');
