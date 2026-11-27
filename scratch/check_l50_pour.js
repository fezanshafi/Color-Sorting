const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const tmpDir = path.join(__dirname, 'ep3');

function cdpCall(ws, id, method, params = {}) {
  return new Promise((resolve, reject) => {
    const h = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id === id) {
        ws.removeEventListener('message', h);
        resolve(msg.result);
      }
    };
    ws.addEventListener('message', h);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

(async () => {
  const proc = spawn(edge, ['--headless=new', '--remote-debugging-port=9231', '--user-data-dir=' + tmpDir, '--window-size=412,915', 'http://localhost:3000'], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 2500));
  const list = await new Promise(res => http.get('http://127.0.0.1:9231/json', r => { let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d))); }));
  const target = list.find(t => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));

  let id = 1;
  await cdpCall(ws, id++, 'Page.enable');
  await cdpCall(ws, id++, 'Runtime.enable');
  await cdpCall(ws, id++, 'Page.navigate', { url: 'http://localhost:3000' });
  await new Promise(r => setTimeout(r, 1000));

  await cdpCall(ws, id++, 'Runtime.evaluate', {
    expression: `(() => {
      const g = window.colorSortGameEngine;
      const origDraw = g._drawSourceFluidFrame.bind(g);
      window.__drawLogs = [];
      g._drawSourceFluidFrame = function(fluid, params) {
        window.__drawLogs.push({
          W: fluid ? fluid.W : null,
          H: fluid ? fluid.H : null,
          baseCount: params.baseCount,
          currentTotalUnits: params.currentTotalUnits,
          angleDeg: params.angleDeg,
          tiltFactor: params.tiltFactor,
          isPouringRight: params.isPouringRight,
          topCol: params.pourColorData ? params.pourColorData.topColor : null
        });
        return origDraw(fluid, params);
      };
      g.playLevel(50);
      g.handleBottleClick(0);
    })()`
  });
  await new Promise(r => setTimeout(r, 300));
  await cdpCall(ws, id++, 'Runtime.evaluate', { expression: `window.colorSortGameEngine.handleBottleClick(13)` });
  await new Promise(r => setTimeout(r, 500));

  const logs = await cdpCall(ws, id++, 'Runtime.evaluate', {
    returnByValue: true,
    expression: `({ count: window.__drawLogs.length, sample: window.__drawLogs.slice(-5) })`
  });
  console.log('Draw logs:', JSON.stringify(logs.result.value, null, 2));

  ws.close();
  proc.kill();
  process.exit(0);
})();
