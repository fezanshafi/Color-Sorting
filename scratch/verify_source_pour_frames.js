const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const tmpDir = path.join(__dirname, 'edge_prof_frames');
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
    '--remote-debugging-port=9233',
    '--user-data-dir=' + tmpDir,
    '--window-size=412,915',
    'http://localhost:3000'
  ], { stdio: 'ignore' });

  await new Promise(r => setTimeout(r, 2600));

  const listJson = await new Promise((res, rej) => {
    http.get('http://127.0.0.1:9233/json', r => {
      let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d)));
    }).on('error', rej);
  });

  const target = listJson.find(t => t.type === 'page' && t.url.includes('localhost:3000')) || listJson.find(t => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));

  let id = 1;
  await cdpCall(ws, id++, 'Page.enable');
  await cdpCall(ws, id++, 'Runtime.enable');
  await cdpCall(ws, id++, 'Page.navigate', { url: 'http://localhost:3000' });
  await new Promise(r => setTimeout(r, 1200));

  async function captureAtDelay(delayMs, filename) {
    await cdpCall(ws, id++, 'Runtime.evaluate', {
      expression: `(() => {
        const g = window.colorSortGameEngine;
        g.isBusy = false;
        g.playLevel(5);
        g.tubes[0] = [1, 4, 2, 2]; // Coral, Purple, 2 Cyan
        g.tubes[1] = [3, 3, 4, 1];
        g.tubes[2] = [2, 2, 3, 3];
        g.tubes[3] = [1, 4];
        g.tubes[4] = [];
        g._renderBottles();
        g.handleBottleClick(0);
      })()`
    });
    await new Promise(r => setTimeout(r, 250));
    await cdpCall(ws, id++, 'Runtime.evaluate', {
      expression: `window.colorSortGameEngine.handleBottleClick(4)`
    });
    await new Promise(r => setTimeout(r, delayMs));
    const shot = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(__dirname, filename), Buffer.from(shot.data, 'base64'));
    await new Promise(r => setTimeout(r, 1200));
  }

  // 260ms tilt + 95ms emerge = 355ms start of 880ms (2-unit) transfer
  await captureAtDelay(460, 'pour_frame_early.png'); // ~15% drained
  await captureAtDelay(760, 'pour_frame_mid.png');   // ~50% drained
  await captureAtDelay(1060, 'pour_frame_late.png'); // ~85% drained

  console.log('Captured all 3 stages cleanly!');
  ws.close();
  proc.kill();
  process.exit(0);
})();
