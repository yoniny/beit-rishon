// nav-zoom-rotate (2.12.2026): numeric checks of the nav row's ⟲ ⟳ + − , their keys, the plain arrows, the wheel and the pinch -
// in both houses, outside ("orbit"), inside ("look") and in walk mode. No pictures are needed: the heading and the distance are read
// from the camera. The drawing is switched off during the measures (renderer.render -> nothing), so the loop runs at the browser's pace
// and the timings are real.
//
//   node tools/nav-zoom-rotate/check.mjs <a built unified plugin folder (rishon/, sheni/, house-bridge.js)> <out.json> [--port 8791]
//        [--house rishon|sheni] [--shots <dir>]
//
// The heading H: the view's direction seen from above, in degrees clockwise from north (north 0, east 90; x east, z south). "Right" for
// a turn = H grows. A sideways move: the eye's move along the view's right-hand side (positive = right).
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import puppeteer from 'puppeteer-core';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const ROOT = path.resolve(args[0] || '.');
const OUT = path.resolve(args[1] || 'nav-check.json');
const PORT = +opt('--port', 8791);
const ONLY = opt('--house', '');
const SHOTS = opt('--shots', '');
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
const result = { root: ROOT, houses: {} };
const r2 = (x) => (x == null || !isFinite(x) ? x : Math.round(x * 100) / 100);
const r4 = (x) => (x == null || !isFinite(x) ? x : Math.round(x * 10000) / 10000);

// the page's helpers (window.__nz)
const HELPERS = () => {
  const c = window.__ctx, T = c.THREE;
  const S = window.__nz = {};
  S.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  S.frame = () => new Promise((r) => requestAnimationFrame(() => r()));
  S.D = () => c.camera.position.distanceTo(c.controls.target);
  S.Htg = () => { const p = c.camera.position, q = c.controls.target; return Math.atan2(q.x - p.x, -(q.z - p.z)) * 180 / Math.PI; };
  S.Hcam = () => { const v = new T.Vector3(); c.camera.getWorldDirection(v); return Math.atan2(v.x, -v.z) * 180 / Math.PI; };
  S.pos = () => c.camera.position.toArray();
  S.mode = () => (window.__ent360 && window.__ent360.cam ? window.__ent360.cam.mode : null);
  S.roofed = () => (window.__ent360 && window.__ent360.cam ? !!window.__ent360.cam.roofed : null);
  S.walkOn = () => !!(c.shared.walkMode && c.shared.walkMode.on);
  S.btn = (sel, txt) => {
    const byText = [...document.querySelectorAll(sel)].find((b) => b.textContent.trim() === txt);
    if (byText) return byText;
    // BAR_480 (4.8.0): the bottom row's ⟳ ⟲ + − are the compass's round buttons and its zoom pill now - found by their aria-label
    const AL = { '⟳': 'סובב ימינה', '⟲': 'סובב שמאלה', '+': 'קרב', '−': 'הרחק' }[txt];
    if (!AL || !/#tm-nav/.test(sel)) return null;
    return [...document.querySelectorAll('#tm-compass button')].find((b) => (b.getAttribute('aria-label') || '').includes(AL)) || null;
  };
  S.ev = (el, type) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, buttons: type === 'pointerdown' ? 1 : 0, pointerId: 7, pointerType: 'mouse', isPrimary: true }));
  // a press of ms on a button; the camera tracked every frame for `track` ms from the press: [[t, value]...]
  S.press = async (el, ms, track, fn) => {
    const out = [], t0 = performance.now();
    let up = false;
    S.ev(el, 'pointerdown');
    while (performance.now() - t0 < Math.max(track, ms)) {
      if (!up && performance.now() - t0 >= ms) { S.ev(el, 'pointerup'); up = true; }
      out.push([Math.round(performance.now() - t0), fn()]);
      await S.frame();
    }
    if (!up) S.ev(el, 'pointerup');
    return out;
  };
  S.track = async (ms, fn) => { const out = [], t0 = performance.now(); while (performance.now() - t0 < ms) { out.push([Math.round(performance.now() - t0), fn()]); await S.frame(); } return out; };
  S.wrap = (h) => { while (h > 180) h -= 360; while (h < -180) h += 360; return h; };
  // the view's right-hand side (level), from the view's direction now
  S.right = () => { const v = new T.Vector3(); c.camera.getWorldDirection(v); v.y = 0; v.normalize(); return [-v.z, 0, v.x]; };
  S.fwd = () => { const v = new T.Vector3(); c.camera.getWorldDirection(v); v.y = 0; v.normalize(); return [v.x, 0, v.z]; };
  S.fps = async (ms) => { let n = 0; const t0 = performance.now(); while (performance.now() - t0 < ms) { await S.frame(); n++; } return n * 1000 / (performance.now() - t0); };
  S.renderOff = () => { if (!c.renderer.__nzRender) c.renderer.__nzRender = c.renderer.render; c.renderer.render = () => {}; };
  S.renderOn = () => { if (c.renderer.__nzRender) { c.renderer.render = c.renderer.__nzRender; delete c.renderer.__nzRender; } };
  S.clean = () => {
    for (const id of ['tm-news', 'tm-xcard']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
    const cf = document.getElementById('tm-confirm'); if (cf && cf.style.display === 'flex') { const y = cf.querySelector('.y'); if (y) y.click(); }
    const p = document.getElementById('tm-panel'); if (p) p.style.display = 'none';
    if (document.activeElement && document.activeElement !== document.body) try { document.activeElement.blur(); } catch (_) {}
  };
  return true;
};

async function runHouse(page, house) {
  const R = { errors: [] };
  page.on('pageerror', (e) => R.errors.push('pageerror: ' + String(e && e.message || e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error' && !/404|favicon|Failed to load resource/.test(m.text())) R.errors.push(m.text().slice(0, 240)); });
  const t0 = Date.now();
  await page.goto('http://127.0.0.1:' + PORT + '/' + house + '/index.html', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.documentElement.classList.contains('tm-ready') && window.__ctx && window.__ctx.ui, { timeout: 420000, polling: 500 });
  R.loadS = Math.round((Date.now() - t0) / 1000);
  await sleep(1500);
  await page.evaluate(HELPERS);
  await page.evaluate(() => window.__nz.clean());
  await page.evaluate(() => window.__nz.renderOff());
  R.fps = r2(await page.evaluate(() => window.__nz.fps(1000)));
  const cdp = await page.target().createCDPSession();
  const S = (fn, ...a) => page.evaluate(fn, ...a);
  const state = () => S(() => { const z = window.__nz; return { mode: z.mode(), roofed: z.roofed(), D: z.D(), Htg: z.Htg(), Hcam: z.Hcam(), pos: z.pos(), walk: z.walkOn() }; });
  const fly = async (key) => {
    const ok = await S((key) => { const c = window.__ctx; let b = c.ui.viewButton(key) || (c.ui.placeButton && c.ui.placeButton(key)); if (!b) return false; b.click(); return true; }, key);
    if (!ok) return false;
    await sleep(700);
    await S(() => window.__nz.clean());
    // the flight's end
    for (let i = 0; i < 40; i++) { if (!(await S(() => window.__ctx.camFlying()))) break; await sleep(150); }
    await sleep(900);
    await S(() => window.__nz.clean());
    return true;
  };
  const navBtn = (txt) => `window.__nz.btn('#tm-nav button', ${JSON.stringify(txt)})`;
  // a nav button pressed for ms; the heading change after it settles (deg; + = right)
  const turnPress = async (sel, txt, ms, hfn) => S(async (sel, txt, ms, hfn) => {
    const z = window.__nz, el = z.btn(sel, txt);
    if (!el) return { err: 'no button ' + txt };
    const h0 = z[hfn]();
    await z.press(el, ms, ms, () => 0);
    await z.sleep(450);
    return { dH: z.wrap(z[hfn]() - h0) };
  }, sel, txt, ms, hfn);
  const keyTurn = async (keys, ms, hfn) => {
    await S(() => window.__nz.clean());
    const h0 = await S((hfn) => window.__nz[hfn](), hfn);
    for (const k of keys) await page.keyboard.down(k);
    await sleep(ms);
    for (const k of [...keys].reverse()) await page.keyboard.up(k);
    await sleep(500);
    const h1 = await S((hfn) => window.__nz[hfn](), hfn);
    return r2(await S((d) => window.__nz.wrap(d), h1 - h0));
  };
  const sideKey = async (key, ms) => {
    await S(() => window.__nz.clean());
    const a = await S(() => { const z = window.__nz; return { p: z.pos(), r: z.right(), h: z.Hcam() }; });
    await page.keyboard.down(key);
    await sleep(ms);
    await page.keyboard.up(key);
    await sleep(900);
    const b = await S(() => { const z = window.__nz; return { p: z.pos(), h: z.Hcam() }; });
    const d = [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]];
    return { side: r2(d[0] * a.r[0] + d[2] * a.r[2]), dH: r2(await S((x) => window.__nz.wrap(x), b.h - a.h)) };
  };
  // the zoom of a press of ms (a button): the distance's ratio over time, and at the end
  const zoomPress = async (txt, ms, track) => S(async (txt, ms, track) => {
    const z = window.__nz, el = z.btn('#tm-nav button', txt);
    if (!el) return { err: 'no button ' + txt };
    const d0 = z.D();
    const tr = await z.press(el, ms, track, () => z.D() / d0);
    await z.sleep(500);
    const at = (t) => { let best = null; for (const [tt, v] of tr) if (tt <= t) best = v; return best; };
    return { d0, end: z.D() / d0, atRelease: at(ms), t50: at(50), t100: at(100), t150: at(150), t250: at(250), t400: at(400), frames: tr.length };
  }, txt, ms, track);
  const zoomKey = async (key, ms) => {
    await S(() => window.__nz.clean());
    const d0 = await S(() => window.__nz.D());
    await page.keyboard.down(key);
    // the OS's key repeat: after 500 ms, every 33 ms
    const t0 = Date.now();
    let next = 500;
    while (Date.now() - t0 < ms) {
      if (Date.now() - t0 >= next) { await page.keyboard.down(key); next += 33; }
      await sleep(10);
    }
    const dr = await S(() => window.__nz.D());
    await page.keyboard.up(key);
    await sleep(600);
    const d1 = await S(() => window.__nz.D());
    return { atRelease: r4(dr / d0), end: r4(d1 / d0) };
  };
  const wheel = async (dy, ctrl) => {
    await S(() => window.__nz.clean());
    const d0 = await S(() => window.__nz.D());
    await page.mouse.move(Math.round(W * 0.47), Math.round(H * 0.46));
    if (ctrl) await page.keyboard.down('Control');
    await page.mouse.wheel({ deltaY: dy });
    if (ctrl) await page.keyboard.up('Control');
    await sleep(700);
    const d1 = await S(() => window.__nz.D());
    return r4(d1 / d0);
  };
  const spin = async (n, dy, gap) => {
    await S(() => window.__nz.clean());
    await page.mouse.move(Math.round(W * 0.47), Math.round(H * 0.46));
    await S(() => { const z = window.__nz; z.tr = []; z.trOn = true; z.trD0 = z.D(); const loop = () => { if (!z.trOn) return; z.tr.push([performance.now(), z.D()]); requestAnimationFrame(loop); }; loop(); });
    for (let i = 0; i < n; i++) { await page.mouse.wheel({ deltaY: dy }); if (gap) await sleep(gap); }
    await sleep(1000);
    return S(() => {
      const z = window.__nz; z.trOn = false;
      let mx = 0, t0 = null, t1 = null;
      for (let i = 1; i < z.tr.length; i++) { const r = Math.abs(Math.log(z.tr[i][1] / z.tr[i - 1][1])); if (r > mx) mx = r; if (r > 1e-4) { if (t0 == null) t0 = z.tr[i - 1][0]; t1 = z.tr[i][0]; } }
      const end = z.tr[z.tr.length - 1][1];
      return { ratio: Math.round(end / z.trD0 * 10000) / 10000, maxFrame: Math.round(Math.exp(mx) * 10000) / 10000, d0: Math.round(z.trD0 * 100) / 100, endD: Math.round(end * 100) / 100, moveMs: t0 == null ? 0 : Math.round(t1 - t0) };
    });
  };
  const burst = async (n, dy) => S(async (n, dy, W, H) => {
    const z = window.__nz, el = window.__ctx.renderer.domElement, d0 = z.D(), tr = [];
    for (let i = 0; i < n; i++) el.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, deltaMode: 0, clientX: Math.round(W * 0.47), clientY: Math.round(H * 0.46), bubbles: true, cancelable: true }));
    const t0 = performance.now();
    while (performance.now() - t0 < 1500) { tr.push(z.D()); await z.frame(); }
    let mx = 0; for (let i = 1; i < tr.length; i++) mx = Math.max(mx, Math.abs(Math.log(tr[i] / tr[i - 1])));
    return { ratio: Math.round(tr[tr.length - 1] / d0 * 10000) / 10000, maxFrame: Math.round(Math.exp(mx) * 10000) / 10000, d0: Math.round(d0 * 100) / 100 };
  }, n, dy, W, H);
  const touchPinch = async (k) => {   // two fingers 120 px apart, moved to 120 * k (k > 1: apart)
    await S(() => window.__nz.clean());
    const d0 = await S(() => window.__nz.D());
    const x0 = Math.round(W * 0.45), y0 = Math.round(H * 0.45), a = 60;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0 - a, y: y0, id: 1 }, { x: x0 + a, y: y0, id: 2 }] });
    await sleep(60);
    const n = 6;
    for (let i = 1; i <= n; i++) {
      const b = a * (1 + (k - 1) * i / n);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: Math.round(x0 - b), y: y0, id: 1 }, { x: Math.round(x0 + b), y: y0, id: 2 }] });
      await sleep(40);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await sleep(800);
    const d1 = await S(() => window.__nz.D());
    return r4(d1 / d0);
  };
  const block = async (name) => {
    const B = { start: await state() };
    // turning: ⟳ and ⟲ clicked (80 ms) and held (1 s), Ctrl + → and Ctrl + ← (one key press)
    const hfn = 'Htg';
    B.turn = {
      cwClick: await turnPress('#tm-nav button', '⟳', 80, hfn),
      ccwClick: await turnPress('#tm-nav button', '⟲', 80, hfn),
      cwHold1s: await turnPress('#tm-nav button', '⟳', 1000, hfn),
      ccwHold1s: await turnPress('#tm-nav button', '⟲', 1000, hfn),
      ctrlRight: await keyTurn(['Control', 'ArrowRight'], 60, hfn),
      ctrlLeft: await keyTurn(['Control', 'ArrowLeft'], 60, hfn)
    };
    for (const k of Object.keys(B.turn)) if (B.turn[k] && typeof B.turn[k] === 'object' && 'dH' in B.turn[k]) B.turn[k] = r2(B.turn[k].dH);
    B.modeAfterTurn = await S(() => window.__nz.mode());
    // the plain arrows (sideways)
    B.plain = { right: await sideKey('ArrowRight', 300), left: await sideKey('ArrowLeft', 300) };
    // zoom: a click (100 ms) of + and of −, holds of 0.7 / 1.4 / 2.1 s (each undone by a hold of − as long)
    const zp = async (txt, ms, track) => { const z = await zoomPress(txt, ms, track); for (const k of Object.keys(z)) if (typeof z[k] === 'number' && k !== 'frames') z[k] = k === 'd0' ? r2(z[k]) : r4(z[k]); return z; };
    B.zoom = {};
    B.zoom.plusClick = await zp('+', 100, 700);
    B.zoom.minusClick = await zp('−', 100, 700);
    for (const ms of [700, 1400, 2100]) {
      B.zoom['plusHold' + ms] = await zp('+', ms, ms + 300);
      B.zoom['minusHold' + ms] = await zp('−', ms, ms + 300);
    }
    B.zoom.keyPlus = await zoomKey('+', 100);
    B.zoom.keyMinus = await zoomKey('-', 100);
    B.zoom.keyPlusHold1400 = await zoomKey('+', 1400);
    B.zoom.keyMinusHold1400 = await zoomKey('-', 1400);
    B.zoom.wheelNotchIn = await wheel(-100, false);
    B.zoom.wheelNotchOut = await wheel(100, false);
    B.zoom.pinchApart10 = await wheel(-10, true);     // a touchpad pinch: fingers 10% apart (Chromium: deltaY = -100 ln 1.1 = -9.5)
    B.zoom.pinchTogether10 = await wheel(10, true);
    B.zoom.ctrlNotchUp = await wheel(-100, true);
    B.zoom.ctrlNotchDown = await wheel(100, true);
    B.zoom.touchApart10 = await touchPinch(1.1);
    B.zoom.touchTogether10 = await touchPinch(1 / 1.1);
    // the wheel spun fast (n notches, gap ms apart): the whole move, and the largest move of one frame; then the limits (80 notches out, 120 in)
    B.zoom.spin10In = await spin(10, -100, 10);
    B.zoom.spin10Out = await spin(10, 100, 10);
    B.zoom.spin30In = await spin(30, -100, 10);
    B.zoom.spin30Out = await spin(30, 100, 10);
    B.zoom.burst10In = await burst(10, -100);   // ten notches in one moment (a wheel spun hard): the largest move of one frame
    B.zoom.burst10Out = await burst(10, 100);
    B.zoom.burst30In = await burst(30, -100);
    B.zoom.burst30Out = await burst(30, 100);
    B.zoom.limitOut80 = await spin(80, 100, 5);
    B.zoom.limitIn120 = await spin(120, -100, 5);
    B.end = await state();
    return B;
  };
  // 1. outside: the first view after the load (the general view)
  R.outside = await block('outside');
  // 2. inside: a roofed place seen from within (mode "look")
  for (const key of ['kodesh', 'heichalInside', 'kodeshHakodashim', 'ulam']) {
    if (!(await fly(key))) continue;
    const st = await state();
    if (st.mode === 'look') { R.insideKey = key; break; }
  }
  R.inside = R.insideKey ? await block('inside') : { err: 'no view in mode look' };
  // 3. walk mode (from the general view)
  await fly('__general');
  await S(() => { window.__ctx.shared.walkMode.set(true); });
  await sleep(1200);
  const WK = { start: await state() };
  WK.turn = {
    navCw300: r2((await turnPress('#tm-nav button', '⟳', 300, 'Hcam')).dH),
    navCcw300: r2((await turnPress('#tm-nav button', '⟲', 300, 'Hcam')).dH),
    padCw300: r2((await turnPress('#tm-walk-pad button', '⟳', 300, 'Hcam')).dH),
    padCcw300: r2((await turnPress('#tm-walk-pad button', '⟲', 300, 'Hcam')).dH),
    ctrlRight300: await keyTurn(['Control', 'ArrowRight'], 300, 'Hcam'),
    ctrlLeft300: await keyTurn(['Control', 'ArrowLeft'], 300, 'Hcam'),
    keyE300: await keyTurn(['e'], 300, 'Hcam'),
    keyQ300: await keyTurn(['q'], 300, 'Hcam')
  };
  WK.plain = { right: await sideKey('ArrowRight', 300), left: await sideKey('ArrowLeft', 300) };
  // + / − in walk mode: the walk along the facing direction (amot; + = forward)
  const walkZoom = async (txt, ms) => S(async (txt, ms) => {
    const z = window.__nz, el = z.btn('#tm-nav button', txt);
    if (!el) return { err: 'no button ' + txt };
    const f = z.fwd(), p0 = z.pos();
    const tr = await z.press(el, ms, ms + 1500, () => { const p = z.pos(); return (p[0] - p0[0]) * f[0] + (p[2] - p0[2]) * f[2]; });
    let stopAt = null, last = null;
    for (const [t, v] of tr) { if (last == null || Math.abs(v - last) > 0.01) stopAt = t; last = v; }
    const p = z.pos();
    return { walked: Math.round(((p[0] - p0[0]) * f[0] + (p[2] - p0[2]) * f[2]) * 100) / 100, lastMoveMs: stopAt, frames: tr.length };
  }, txt, ms);
  WK.zoom = { plusClick: await walkZoom('+', 100), minusClick: await walkZoom('−', 100), plusHold1500: await walkZoom('+', 1500), minusHold1500: await walkZoom('−', 1500) };
  await S(() => { window.__ctx.shared.walkMode.set(false); });
  R.walk = WK;
  R.end = await state();
  if (SHOTS) {
    await S(() => window.__nz.renderOn());
    await fly('__general');
    await sleep(2500);
    fs.mkdirSync(SHOTS, { recursive: true });
    await page.screenshot({ path: path.join(SHOTS, house + '-' + path.basename(OUT, '.json') + '.png') });
  }
  return R;
}

try {
  for (const house of ['rishon', 'sheni']) {
    if (ONLY && ONLY !== house) continue;
    const page = await browser.newPage();
    page.setDefaultTimeout(120000);
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
    try {
      result.houses[house] = await runHouse(page, house);
    } catch (e) {
      result.houses[house] = { fatal: String(e && e.stack || e).slice(0, 800) };
    }
    await page.close();
    fs.writeFileSync(OUT, JSON.stringify(result, null, 1));
  }
} finally {
  await browser.close();
  server.close();
}
fs.writeFileSync(OUT, JSON.stringify(result, null, 1));
console.log('written', OUT);
