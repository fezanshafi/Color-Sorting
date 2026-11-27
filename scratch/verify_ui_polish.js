const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const tmpDir = path.join(__dirname, 'edge_prof_ui');
fs.mkdirSync(tmpDir, { recursive: true });

function cdpCall(ws, id, method, params = {}) {
  return new Promise((resolve, reject) => {
    const handler = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id === id) {
        ws.removeEventListener('message', handler);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

(async () => {
  const proc = spawn(edge, [
    '--headless=new',
    '--remote-debugging-port=9236',
    '--user-data-dir=' + tmpDir,
    '--window-size=412,915',
    'http://localhost:3000'
  ], { stdio: 'ignore' });

  let listJson = null;
  for (let attempt = 0; attempt < 15; attempt++) {
    await new Promise(r => setTimeout(r, 1100));
    try {
      listJson = await new Promise((res, rej) => {
        http.get('http://127.0.0.1:9236/json', r => {
          let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d)));
        }).on('error', rej);
      });
      if (listJson && listJson.length > 0) break;
    } catch (e) {}
  }

  const target = listJson.find(t => t.type === 'page' && t.url.includes('localhost:3000')) || listJson.find(t => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));

  let id = 1;
  await cdpCall(ws, id++, 'Network.enable');
  await cdpCall(ws, id++, 'Network.setCacheDisabled', { cacheDisabled: true });
  await cdpCall(ws, id++, 'Page.enable');
  await cdpCall(ws, id++, 'Runtime.enable');
  // Warm up headless compositor before navigation so splash capture runs in <100ms
  await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  await cdpCall(ws, id++, 'Page.navigate', { url: 'http://localhost:3000/?t=' + Date.now() });
  await new Promise(r => setTimeout(r, 1100));

  const diag0 = await cdpCall(ws, id++, 'Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const s = document.getElementById('screen-loading');
      const r = s ? s.getBoundingClientRect() : null;
      const topEl = document.elementFromPoint(206, 450);
      const fill = document.getElementById('loading-progress-fill');
      return {
        exists: !!s,
        parentId: s && s.parentElement ? s.parentElement.id : null,
        display: s ? getComputedStyle(s).display : null,
        opacity: s ? getComputedStyle(s).opacity : null,
        zIndex: s ? getComputedStyle(s).zIndex : null,
        cls: s ? s.className : null,
        w: r ? r.width : null,
        h: r ? r.height : null,
        topEl: topEl ? topEl.tagName + '#' + topEl.id + '.' + topEl.className : null,
        hasSplashFn: !!(window.colorSortGameEngine && window.colorSortGameEngine._runLoadingSplash),
        fillW: fill ? fill.style.width : null
      };
    })()`
  });
  console.log('DIAG0:', diag0.result && diag0.result.value);

  // 0. Initial Loading Splash Screen (mid-progress)
  const s0 = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(__dirname, 'ui_0_loading_screen.png'), Buffer.from(s0.data, 'base64'));

  // Wait for splash fade-out into Roadmap Screen
  await new Promise(r => setTimeout(r, 1900));

  // 1. Roadmap Screen
  const s1 = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(__dirname, 'ui_1_roadmap.png'), Buffer.from(s1.data, 'base64'));

  // 2. Main Settings Modal (with Name focused via pencil)
  await cdpCall(ws, id++, 'Runtime.evaluate', {
    expression: `(() => {
      document.getElementById('btn-open-roadmap-settings').click();
      setTimeout(() => document.getElementById('btn-focus-player-name').click(), 200);
    })()`
  });
  await new Promise(r => setTimeout(r, 500));
  const s2 = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(__dirname, 'ui_2_main_settings.png'), Buffer.from(s2.data, 'base64'));

  // 3. In-Game Screen + In-Game Settings Modal
  await cdpCall(ws, id++, 'Runtime.evaluate', {
    expression: `(() => {
      const g = window.colorSortGameEngine;
      g.closeModal(g.modals.mainSettings);
      g.playLevel(12);
      g.openInGameSettings();
    })()`
  });
  await new Promise(r => setTimeout(r, 1100));
  const diag3 = await cdpCall(ws, id++, 'Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const m = document.getElementById('modal-ingame-settings');
      const c = m.querySelector('.ingame-modal-card');
      const hit = document.elementFromPoint(206, 480);
      return {
        parent: m.parentElement.id,
        mZ: getComputedStyle(m).zIndex,
        mOp: getComputedStyle(m).opacity,
        mClass: m.className,
        hitTag: hit ? hit.tagName + '.' + hit.className : 'null'
      };
    })()`
  });
  console.log('DIAG3:', diag3.result.value);
  const s3 = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(__dirname, 'ui_3_ingame_settings.png'), Buffer.from(s3.data, 'base64'));

  // 4. Completed tube cork + rising sparkle motes
  await cdpCall(ws, id++, 'Runtime.evaluate', {
    expression: `(() => {
      const g = window.colorSortGameEngine;
      g.closeInGameSettings();
      g.tubes[0] = [2, 2, 2, 2];
      g._renderBottles();
    })()`
  });
  await new Promise(r => setTimeout(r, 700));
  const s5 = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(__dirname, 'ui_5_completed_tube_sparkles.png'), Buffer.from(s5.data, 'base64'));

  // 5. Full-screen Patakhy Fireworks (pre-modal) + Victory Modal with Perimeter Finale
  await cdpCall(ws, id++, 'Runtime.evaluate', {
    expression: `(() => {
      const g = window.colorSortGameEngine;
      g.handleLevelComplete();
    })()`
  });
  await new Promise(r => setTimeout(r, 1250));
  const s4a = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(__dirname, 'ui_4a_fireworks_premodal.png'), Buffer.from(s4a.data, 'base64'));
  await new Promise(r => setTimeout(r, 1400));
  const s4 = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(__dirname, 'ui_4_victory_fireworks.png'), Buffer.from(s4.data, 'base64'));

  // 6. No More Moves! (Stuck Modal) Buttons & Icons
  await cdpCall(ws, id++, 'Runtime.evaluate', {
    expression: `(() => {
      const g = window.colorSortGameEngine;
      g.closeModal(g.modals.win);
      g.stopConfetti();
      g.openModal(g.modals.stuck);
    })()`
  });
  await new Promise(r => setTimeout(r, 400));
  const s6 = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(__dirname, 'ui_6_stuck_modal.png'), Buffer.from(s6.data, 'base64'));

  // Also check console errors and layout integrity
  const diag = await cdpCall(ws, id++, 'Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const g = window.colorSortGameEngine;
      const winActive = document.getElementById('modal-win').classList.contains('active');
      const cardVisible = !document.getElementById('modal-win').classList.contains('fireworks-intro');
      const hasAudioLaunch = typeof window.soundEngine.playFireworkLaunch === 'function';
      const hasAudioCracker = typeof window.soundEngine.playFirecracker === 'function';
      return { winActive, cardVisible, hasAudioLaunch, hasAudioCracker, particles: g.confettiParticles.length };
    })()`
  });
  console.log('DIAG:', diag.result.value);

  ws.close();
  proc.kill();
  process.exit(0);
})();
