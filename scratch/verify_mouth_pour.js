const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const tmpDir = path.join(__dirname, 'edge_prof_mouth');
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
    '--remote-debugging-port=9234',
    '--user-data-dir=' + tmpDir,
    '--window-size=412,915',
    'http://localhost:3000'
  ], { stdio: 'ignore' });

  let listJson = null;
  for (let attempt = 0; attempt < 15; attempt++) {
    await new Promise(r => setTimeout(r, 600));
    try {
      listJson = await new Promise((res, rej) => {
        http.get('http://127.0.0.1:9234/json', r => {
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
  await cdpCall(ws, id++, 'Page.navigate', { url: 'http://localhost:3000/?t=' + Date.now() });
  await new Promise(r => setTimeout(r, 1200));

  // 1. Exact replica of User's screenshot: Pouring LEFT with Yellow on top of Obsidian Slate ([10, 3, 3] pouring left into [3])
  await cdpCall(ws, id++, 'Runtime.evaluate', {
    expression: `(() => {
      const g = window.colorSortGameEngine;
      g.isBusy = false;
      g.playLevel(15);
      // Bottle 7 (Row 2, right) pouring LEFT into Bottle 6 (Row 2, middle)
      g.tubes[4] = [1, 1];
      g.tubes[5] = [4];
      g.tubes[6] = [3];
      g.tubes[7] = [10, 3, 3];
      g._renderBottles();
      g.handleBottleClick(7);
    })()`
  });
  await new Promise(r => setTimeout(r, 250));
  await cdpCall(ws, id++, 'Runtime.evaluate', {
    expression: `window.colorSortGameEngine.handleBottleClick(6)`
  });
  await new Promise(r => setTimeout(r, 620));
  const shotLeft = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(__dirname, 'mouth_pour_left_yellow.png'), Buffer.from(shotLeft.data, 'base64'));

  await new Promise(r => setTimeout(r, 1200));

  // 2. Pouring RIGHT with Cyan ([1, 4, 2, 2] pouring right into empty)
  await cdpCall(ws, id++, 'Runtime.evaluate', {
    expression: `(() => {
      const g = window.colorSortGameEngine;
      g.isBusy = false;
      g.playLevel(5);
      g.tubes[0] = [1, 4, 2, 2];
      g.tubes[4] = [];
      g._renderBottles();
      g.handleBottleClick(0);
    })()`
  });
  await new Promise(r => setTimeout(r, 250));
  await cdpCall(ws, id++, 'Runtime.evaluate', {
    expression: `window.colorSortGameEngine.handleBottleClick(4)`
  });
  await new Promise(r => setTimeout(r, 560));
  const shotRight = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(__dirname, 'mouth_pour_right_cyan.png'), Buffer.from(shotRight.data, 'base64'));

  console.log('Captured mouth_pour_left_yellow.png and mouth_pour_right_cyan.png!');
  ws.close();
  proc.kill();
  process.exit(0);
})();
