const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const tmpDir = path.join(__dirname, 'edge_prof');
fs.mkdirSync(tmpDir, { recursive: true });

async function cdpCall(ws, id, method, params = {}) {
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
    '--remote-debugging-port=9229',
    '--user-data-dir=' + tmpDir,
    '--window-size=412,915',
    'http://localhost:3000'
  ], { stdio: 'ignore' });

  await new Promise(r => setTimeout(r, 2600));

  const listJson = await new Promise((res, rej) => {
    http.get('http://127.0.0.1:9229/json', r => {
      let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d)));
    }).on('error', rej);
  });

  const target = listJson.find(t => t.type === 'page' && t.url.includes('localhost:3000')) || listJson.find(t => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));

  const errors = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.method === 'Runtime.exceptionThrown') errors.push(JSON.stringify(msg.params));
  });

  let id = 1;
  await cdpCall(ws, id++, 'Page.enable');
  await cdpCall(ws, id++, 'Runtime.enable');
  await cdpCall(ws, id++, 'Page.navigate', { url: 'http://localhost:3000' });
  await new Promise(r => setTimeout(r, 1200));

  // 1. Capture Mid-Pour on Level 10
  await cdpCall(ws, id++, 'Runtime.evaluate', {
    expression: `(() => {
      const g = window.colorSortGameEngine;
      g.playLevel(10);
      for (let s = 0; s < g.tubes.length; s++) {
        for (let d = 0; d < g.tubes.length; d++) {
          if (s !== d && g.tubes[s].length > 0 && g.canPour(s, d)) {
            window.__m1 = { s, d };
            g.handleBottleClick(s);
            return;
          }
        }
      }
    })()`
  });
  await new Promise(r => setTimeout(r, 280));
  await cdpCall(ws, id++, 'Runtime.evaluate', { expression: `window.colorSortGameEngine.handleBottleClick(window.__m1.d)` });
  await new Promise(r => setTimeout(r, 520));
  const shot1 = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(__dirname, 'diag_mid_pour_fixed.png'), Buffer.from(shot1.data, 'base64'));

  await new Promise(r => setTimeout(r, 600));

  // 2. Capture Level 50 (15 bottles, 3 rows of 5) & check row counts + bounds
  const l50Info = await cdpCall(ws, id++, 'Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const g = window.colorSortGameEngine;
      g.playLevel(50);
      const rows = Array.from(g.hud.bottlesContainer.querySelectorAll('.bottles-row')).map(r => r.children.length);
      const arenaRect = document.querySelector('.game-arena').getBoundingClientRect().toJSON();
      const gridRect = g.hud.bottlesContainer.getBoundingClientRect().toJSON();
      return { totalTubes: g.tubes.length, rows, arenaRect, gridRect };
    })()`
  });
  console.log('Level 50 Layout Info:', JSON.stringify(l50Info.result.value, null, 2));

  await new Promise(r => setTimeout(r, 250));
  const shot2 = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(__dirname, 'diag_level50.png'), Buffer.from(shot2.data, 'base64'));

  // 3. Trigger Mid-Pour on Level 50
  await cdpCall(ws, id++, 'Runtime.evaluate', {
    expression: `(() => {
      const g = window.colorSortGameEngine;
      for (let s = 0; s < g.tubes.length; s++) {
        for (let d = 0; d < g.tubes.length; d++) {
          if (s !== d && g.tubes[s].length > 0 && g.canPour(s, d)) {
            window.__m50 = { s, d };
            g.handleBottleClick(s);
            return;
          }
        }
      }
    })()`
  });
  await new Promise(r => setTimeout(r, 280));
  await cdpCall(ws, id++, 'Runtime.evaluate', { expression: `window.colorSortGameEngine.handleBottleClick(window.__m50.d)` });
  await new Promise(r => setTimeout(r, 520));
  const shot3 = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(__dirname, 'diag_level50_pour.png'), Buffer.from(shot3.data, 'base64'));

  console.log('Runtime JS exceptions:', errors.length);
  if (errors.length) console.error(errors);

  ws.close();
  proc.kill();
  process.exit(0);
})();
