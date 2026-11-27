const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const tmpDir = path.join(__dirname, 'edge_prof_spacing');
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
    '--remote-debugging-port=9235',
    '--user-data-dir=' + tmpDir,
    '--window-size=412,915',
    'http://localhost:3000'
  ], { stdio: 'ignore' });

  let listJson = null;
  for (let attempt = 0; attempt < 15; attempt++) {
    await new Promise(r => setTimeout(r, 600));
    try {
      listJson = await new Promise((res, rej) => {
        http.get('http://127.0.0.1:9235/json', r => {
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

  for (const [lvl, fname] of [[1, 'spacing_l1.png'], [15, 'spacing_l15.png'], [25, 'spacing_l25.png'], [50, 'spacing_l50.png']]) {
    const info = await cdpCall(ws, id++, 'Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const g = window.colorSortGameEngine;
        g.isBusy = false;
        g.playLevel(${lvl});
        const grid = document.getElementById('bottles-grid');
        const rows = Array.from(grid.querySelectorAll('.bottles-row'));
        const arena = document.querySelector('.game-arena').getBoundingClientRect();
        const gRect = grid.getBoundingClientRect();
        return {
          viewport: window.innerWidth + 'x' + window.innerHeight,
          level: ${lvl},
          tubes: g.tubes.length,
          colGap: getComputedStyle(rows[0]).gap,
          rowGap: getComputedStyle(grid).gap,
          fitsWidth: gRect.left >= arena.left && gRect.right <= arena.right,
          fitsHeight: gRect.top >= arena.top && gRect.bottom <= arena.bottom,
          gridW: Math.round(gRect.width),
          gridH: Math.round(gRect.height),
          arenaW: Math.round(arena.width),
          arenaH: Math.round(arena.height)
        };
      })()`
    });
    console.log(info.result.value);
    await new Promise(r => setTimeout(r, 150));
    const shot = await cdpCall(ws, id++, 'Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(__dirname, fname), Buffer.from(shot.data, 'base64'));
  }

  // Also test compact mobile viewport (360x740) across L1, L25, L50, and L50+2 extra tubes (17 tubes)
  await cdpCall(ws, id++, 'Emulation.setDeviceMetricsOverride', {
    width: 360, height: 740, deviceScaleFactor: 2, mobile: true
  });
  for (const [lvl, extra] of [[1, 0], [25, 0], [50, 0], [50, 2]]) {
    const info = await cdpCall(ws, id++, 'Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const g = window.colorSortGameEngine;
        g.isBusy = false;
        g.playLevel(${lvl});
        for (let e = 0; e < ${extra}; e++) g.tubes.push([]);
        g._renderBottles();
        const grid = document.getElementById('bottles-grid');
        const rows = Array.from(grid.querySelectorAll('.bottles-row'));
        const arena = document.querySelector('.game-arena').getBoundingClientRect();
        const gRect = grid.getBoundingClientRect();
        const firstRowBottles = Array.from(rows[0].querySelectorAll('.glass-milk-bottle'));
        const leftEdge = firstRowBottles[0].getBoundingClientRect().left - 5;
        const rightEdge = firstRowBottles[firstRowBottles.length - 1].getBoundingClientRect().right + 5;
        return {
          viewport: window.innerWidth + 'x' + window.innerHeight,
          level: ${lvl},
          tubes: g.tubes.length,
          colGap: getComputedStyle(rows[0]).gap,
          rowGap: getComputedStyle(grid).gap,
          bottlesFitWidth: leftEdge >= arena.left && rightEdge <= arena.right,
          fitsHeight: gRect.top >= arena.top && gRect.bottom <= arena.bottom,
          gridH: Math.round(gRect.height),
          arenaH: Math.round(arena.height)
        };
      })()`
    });
    console.log(info.result.value);
  }

  ws.close();
  proc.kill();
  process.exit(0);
})();
