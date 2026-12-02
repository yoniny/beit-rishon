// nav-zoom-rotate (2.12.2026): the touchpad's pinch (Ctrl + wheel, small deltaY) and a plain wheel notch in the UNIFIED plugin -
// through the choice screen and the house's iframe, as in Otzaria - for each house: the camera's distance before and after, at the
// middle of the picture and at a few more points; and what stands under each point (the element the event goes to).
//   node tools/nav-zoom-rotate/pinch-unified.mjs <a built unified plugin folder> <out.json> [--port 18796]
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import puppeteer from 'puppeteer-core';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const ROOT = path.resolve(args[0] || '.');
const OUT = path.resolve(args[1] || 'pinch-unified.json');
const PORT = +opt('--port', 18796);
const W = 1000, H = 640;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, '127.0.0.1');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome', headless: true, timeout: 120000, protocolTimeout: 600000,
  args: ['--no-sandbox', '--no-proxy-server', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist', '--disable-background-networking', '--disable-sync', '--no-first-run', '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows']
});
const out = { root: ROOT, houses: {}, errors: [] };
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(120000);
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => out.errors.push('pageerror: ' + String(e && e.message || e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error' && !/404|favicon|Failed to load resource/.test(m.text())) out.errors.push(m.text().slice(0, 240)); });
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('tm.unified.note', '1'); } catch (_) {} });
  await page.goto('http://127.0.0.1:' + PORT + '/index.html', { waitUntil: 'domcontentloaded' });
  await sleep(1500);
  const SEQ = (opt('--seq', 'rishon,sheni')).split(',');
  for (let vi = 0; vi < SEQ.length; vi++) {
    const house = SEQ[vi];
    const R = { points: [] };
    await page.evaluate(() => { const n = document.getElementById('uni-note-ok'); if (n && n.offsetParent) n.click(); });
    await sleep(700);
    await page.evaluate((h) => { const b = document.getElementById('pick-' + h); if (b) b.click(); }, house);
    await sleep(300);
    let fr = null;
    for (let i = 0; i < 600 && !fr; i++) {
      for (const f of page.frames()) {
        if (f === page.mainFrame()) continue;
        try { if (await f.evaluate((h) => String(window.name || '').indexOf('tm-house:' + h) === 0 && document.documentElement.classList.contains('tm-ready') && !!window.__ctx, house)) { fr = f; break; } } catch (_) {}
      }
      if (!fr) await sleep(500);
    }
    if (!fr) { R.err = 'the house did not load'; out.houses[vi + ':' + house] = R; continue; }
    await sleep(2000);
    await fr.evaluate(() => {
      for (const id of ['tm-news', 'tm-xcard']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
      const c = window.__ctx; c.renderer.__r = c.renderer.render; c.renderer.render = () => {};
    });
    const st = () => fr.evaluate(() => { const c = window.__ctx; return { D: c.camera.position.distanceTo(c.controls.target), enabled: c.controls.enabled, mode: window.__ent360 && window.__ent360.cam.mode, walk: !!(c.shared.walkMode && c.shared.walkMode.on) }; });
    R.state = await st();
    const tryAt = async (x, y, dy, ctrl) => {
      const under = await page.evaluate((x, y) => { const e = document.elementFromPoint(x, y); return e ? (e.tagName + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ').join('.') : '')) : null; }, x, y);
      const inner = await fr.evaluate((x, y) => { const e = document.elementFromPoint(x, y); return e ? (e.tagName + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ').join('.') : '')) : null; }, x, y);
      const d0 = (await st()).D;
      await page.mouse.move(x, y);
      if (ctrl) await page.keyboard.down('Control');
      await page.mouse.wheel({ deltaY: dy });
      if (ctrl) await page.keyboard.up('Control');
      await sleep(700);
      const d1 = (await st()).D;
      return { x, y, dy, ctrl, under, inner, ratio: Math.round(d1 / d0 * 10000) / 10000 };
    };
    for (const [x, y] of [[W / 2, H / 2], [W * 0.3, H * 0.6], [W * 0.7, H * 0.35]]) {
      R.points.push(await tryAt(Math.round(x), Math.round(y), -10, true));
      R.points.push(await tryAt(Math.round(x), Math.round(y), 10, true));
    }
    // over the house's own panels: the side panel, the nav row, the compass (PINCH_ANY_NZR)
    await fr.evaluate(() => { const p = document.getElementById('tm-panel'); if (p) p.style.display = ''; });
    for (const id of ['tm-panel', 'tm-nav', 'tm-compass']) {
      const r = await fr.evaluate((id) => { const e = document.getElementById(id); if (!e || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return null; const b = e.getBoundingClientRect(); return b.width ? [Math.round(b.x + b.width / 2), Math.round(b.y + Math.min(b.height / 2, 40))] : null; }, id);
      if (!r) continue;
      R.points.push(Object.assign({ over: id }, await tryAt(r[0], r[1], -10, true)));
      R.points.push(Object.assign({ over: id }, await tryAt(r[0], r[1], 10, true)));
    }
    R.points.push(await tryAt(W / 2, H / 2, -100, false));
    R.points.push(await tryAt(W / 2, H / 2, 100, false));
    // walk mode: the pinch walks (forward when the fingers part), as before
    await fr.evaluate(() => window.__ctx.shared.walkMode.set(true));
    await sleep(1200);
    const p0 = await fr.evaluate(() => window.__ctx.camera.position.toArray());
    await page.mouse.move(W / 2, H / 2);
    await page.keyboard.down('Control');
    for (let i = 0; i < 6; i++) { await page.mouse.wheel({ deltaY: -10 }); await sleep(30); }
    await page.keyboard.up('Control');
    await sleep(1200);
    const p1 = await fr.evaluate(() => window.__ctx.camera.position.toArray());
    R.walkPinchMoved = Math.round(Math.hypot(p1[0] - p0[0], p1[2] - p0[2]) * 100) / 100;
    await fr.evaluate(() => window.__ctx.shared.walkMode.set(false));
    await fr.evaluate(() => { const c = window.__ctx; if (c.renderer.__r) c.renderer.render = c.renderer.__r; });
    out.houses[vi + ':' + house] = R;
    // back to the choice screen
    await fr.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /מסך הבחירה/.test(x.textContent || '')); if (b) b.click(); });
    await sleep(1500);
  }
} finally {
  await browser.close();
  server.close();
}
fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
