// Headless check of the report's details (the form "דיווח", shared/70-ui.js: context()):
//   node tools/qa-report.mjs <a built house folder> <rishon|sheni> [--row <id of a row of "שיטות ומחלוקות">] [--chrome <path>]
// The folder: plugin/ (the First Temple, tools/build.mjs), build/sheni/house (the Second, tools/build-sheni.mjs --house), or
// unified-plugin/<rishon|sheni> (as published). Nothing is sent anywhere: window.Otzaria is a stub - plugin.boot with the page's own
// version, storage.get says that "what's new" was seen, and feedback.report is caught: its details are the text the form would send.
// A fresh profile (empty storage). Three reports: (1) at a fresh start; (2) after one row was switched, by its own button, to another
// reading; (3) after the same row was switched back, by its button, to the reading it had at the start.
// Expected: no line "שיטות..." in (1) and (3); in (2) one such line, with that row alone. Exit code 1 otherwise (or on a page error).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = path.resolve(args[0] || '.');
const house = args[1];
if (!fs.existsSync(path.join(dir, 'index.html')) || !/^(rishon|sheni)$/.test(house || '')) {
  console.error('usage: node tools/qa-report.mjs <a built house folder> <rishon|sheni> [--row <id>] [--chrome <path>]');
  process.exit(2);
}
const rowId = opt('--row', house === 'rishon' ? 'kalaOrev' : 'sh30');
const chrome = opt('--chrome', process.env.CHROME || '/usr/bin/google-chrome');
const houseLabel = house === 'rishon' ? 'בית ראשון' : 'בית שני';
const TEXT = 'תודה רבה על התוסף, הוא נפלא';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// the folder's parent is the root, so that ../house-bridge.js of unified-plugin/<house> is found (it does nothing in a page of its own)
const root = path.dirname(dir), base = '/' + encodeURIComponent(path.basename(dir)) + '/';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = 'http://127.0.0.1:' + server.address().port + base + 'index.html';

// the stub of Otzaria's SDK, before any script of the page
const STUB = () => {
  const ver = () => { const v = document.getElementById('version'); return v ? String(v.textContent || '').replace(/^v/, '').trim() : ''; };
  window.__tmReports = [];
  window.Otzaria = {
    on(evt, cb) {
      if (typeof cb !== 'function') return () => {};
      if (evt === 'plugin.boot') setTimeout(() => { try { cb({ plugin: { id: 'qa-report', version: ver() }, theme: null }); } catch (e) { console.error(e); } }, 30);
      return () => {};
    },
    off() {},
    call(method, params) {
      if (method === 'feedback.report') {
        window.__tmReports.push(JSON.parse(JSON.stringify(params === undefined ? null : params)));
        return Promise.resolve('sent');
      }
      if (method === 'storage.get') return Promise.resolve({ success: true, data: ver() });   // "what's new" was seen: no window over the test
      if (method === 'storage.set') return Promise.resolve({ success: true, data: null });
      return Promise.resolve({ success: false, error: { code: 'error.qa', message: 'qa-report: no Otzaria' } });
    }
  };
};

const browser = await puppeteer.launch({
  executablePath: chrome, headless: true, timeout: 60000,
  args: ['--no-sandbox', '--no-proxy-server', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--lang=he', '--disable-background-networking', '--disable-sync', '--no-first-run', '--disable-component-update', '--disable-default-apps', '--disable-extensions']
});
const out = { house, folder: dir, row: rowId, ok: false, errors: [], cases: [] };
let fail = (m) => { out.errors.push(m); };
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(60000);
  await page.setViewport({ width: 1100, height: 720, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => fail('pageerror: ' + String(e && e.message || e).slice(0, 300)));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon|status of 404/.test(m.text())) fail('console: ' + m.text().slice(0, 300)); });
  await page.evaluateOnNewDocument(STUB);
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.documentElement.classList.contains('tm-ready'), { timeout: 600000, polling: 1000 });
  out.readyMs = Date.now() - t0;
  await sleep(4000);   // what still runs at the start, after the model is ready (its timers), with the render loop going
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });   // software WebGL is slow; a report needs no frame

  const rows = () => page.evaluate(() => {
    const O = (window.__ctx && window.__ctx.ui && window.__ctx.ui.opinions) || [];
    const live = O.filter((r) => !r.disabled && r.cur != null);
    return {
      rows: O.length, live: live.length, withDef: O.filter((r) => 'def' in r).length,
      // the rows whose reading is not the one they were made with (row.current is never written after opRow)
      notAsMade: live.filter((r) => r.cur !== r.current).map((r) => (r.id || '') + ' ' + (r.short || r.cap) + ': ' + r.current + ' -> ' + r.cur),
      // the rows whose reading at the start is none of their buttons (the panel marks none of them)
      startNotAnOption: O.filter((r) => !r.options.some((o) => o[0] === ('def' in r ? r.def : r.current))).map((r) => (r.id || r.cap) + ': ' + ('def' in r ? r.def : r.current))
    };
  });
  const report = () => page.evaluate(async (houseLabel, text) => {
    const link = document.getElementById('tm-report-link');
    if (!link) return { error: 'no report link (window.Otzaria.call missing?)' };
    link.click();
    const dlg = document.getElementById('tm-report');
    const hb = [...dlg.querySelectorAll('[role=radiogroup] button')].find((b) => b.textContent === houseLabel);
    if (!hb) return { error: 'no house button ' + houseLabel };
    hb.click();
    dlg.querySelector('textarea').value = text;
    const n0 = window.__tmReports.length;
    dlg.querySelector('.b button.y').click();
    for (let i = 0; i < 100 && window.__tmReports.length === n0; i++) await new Promise((r) => setTimeout(r, 50));
    const rep = window.__tmReports[n0];
    return rep ? { details: rep.details, reportType: rep.reportType, closed: dlg.style.display === 'none' } : { error: 'nothing was sent' };
  }, houseLabel, TEXT);
  // a reading of the row, by the row's own button in the table ("other": another reading than the one shown; "start": the reading it was made with)
  const pick = (which) => page.evaluate((id, which) => {
    const r = (window.__ctx.ui.opinions || []).find((x) => x.id === id);
    if (!r) return { error: 'no row ' + id };
    if (r.disabled) return { error: 'the row ' + id + ' is disabled' };
    const start = 'def' in r ? r.def : r.current;
    const o = which === 'other' ? r.options.find((x) => x[0] !== r.cur) : r.options.find((x) => x[0] === start);
    if (!o) return { error: 'no reading to pick in ' + id };
    const bb = r.box && r.box.querySelector('.bb');
    const btn = bb && [...bb.children].filter((e) => e.tagName === 'BUTTON')[r.options.indexOf(o)];
    if (!btn) return { error: 'no button for ' + o[0] };
    btn.click();
    return { key: o[0], label: o[1], cur: r.cur, short: r.short || r.cap };
  }, rowId, which);
  const opsLines = (t) => String(t || '').split('\n').filter((l) => /^שיטות/.test(l));
  const run = async (name, before) => {
    const c = { name };
    if (before) c.pick = await before();
    if (c.pick && c.pick.error) fail(name + ': ' + c.pick.error);
    c.rows = await rows();
    const r = await report();
    if (r.error) fail(name + ': ' + r.error);
    c.details = r.details;
    c.opsLines = opsLines(r.details);
    out.cases.push(c);
    return c;
  };

  const c1 = await run('1. fresh start');
  if (c1.opsLines.length) fail('1. fresh start: a line of readings, though nothing was changed (' + c1.opsLines[0].split(' · ').length + ' items)');
  const c2 = await run('2. one row changed', () => pick('other'));
  if (c2.opsLines.length !== 1) fail('2. one row changed: ' + c2.opsLines.length + ' lines of readings, not 1');
  else {
    const items = c2.opsLines[0].replace(/^[^:]*:\s*/, '').split(' · ');
    if (items.length !== 1 || !c2.pick || items[0].indexOf(c2.pick.short + ': ') !== 0) fail('2. one row changed: the line is not this row alone: ' + c2.opsLines[0].slice(0, 300));
  }
  const c3 = await run('3. changed back', () => pick('start'));
  if (c3.opsLines.length) fail('3. changed back: still a line of readings: ' + c3.opsLines[0].slice(0, 300));
  out.ok = !out.errors.length;
} catch (e) {
  fail('exception: ' + String(e && e.stack || e).slice(0, 500));
} finally {
  await browser.close().catch(() => {});
  server.close();
}
for (const c of out.cases) {
  console.log('==== ' + c.name + (c.pick ? ' — ' + JSON.stringify(c.pick) : ''));
  console.log('rows: ' + JSON.stringify(c.rows));
  console.log('---- the details:\n' + c.details + '\n');
}
console.log(JSON.stringify({ house: out.house, folder: out.folder, row: out.row, readyMs: out.readyMs, ok: out.ok, errors: out.errors }, null, 1));
process.exit(out.ok ? 0 : 1);
