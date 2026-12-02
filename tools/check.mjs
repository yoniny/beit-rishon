// Static integration checks for the assembled modules (run after assemble.mjs): node tools/check.mjs
// 1. every module file parses (node --check), has no import/export, defines its exported function exactly once
// 2. top-level declarations do not collide across modules
// 3. flyPoint keys used by the UI exist in some module; layers/shared objects referenced by the UI are defined
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { houseText } from './house-slots.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const src = path.join(root, 'src');
// 21.11.2026 (stage 2 of the split): a module is checked as the bundle gets it (tools/house-slots.mjs: from src/, or from shared/ with
// src/slots/ and shared/frag/ put in), written to build/check/ for node --check
const chk = path.join(root, 'build', 'check');
fs.mkdirSync(chk, { recursive: true });
const mods = { '10-core.js': [], '20-mount.js': ['buildMount'], '30-courts.js': ['buildCourts'], '40-altar.js': ['buildAltar'], '45-vessels.js': ['buildVessels'], '50-heichal.js': ['buildHeichal'], '55-interior.js': ['buildInterior'], '57-kelim.js': ['buildKelim'], '59-parallels.js': ['buildParallels'], '60-palace.js': ['buildPalace'], '70-ui.js': ['buildUI'], '72-words.js': ['buildWords'], '75-tour.js': ['buildTour'], '90-entry.js': [] };
let problems = 0;
const warn = (m) => { problems++; console.log('PROBLEM: ' + m); };
const decls = {};
const texts = {};
for (const [f, fns] of Object.entries(mods)) {
  let t;
  try { t = houseText('rishon', f); } catch (e) { warn(f + ': ' + e.message); continue; }
  texts[f] = t;
  const p = path.join(chk, f);
  fs.writeFileSync(p, t, 'utf8');
  try { execFileSync('node', ['--check', p], { stdio: 'pipe' }); } catch (e) { warn(f + ' does not parse: ' + String(e.stderr || e.message).slice(0, 400)); }
  if (/^\s*(import|export)\s/m.test(t)) warn(f + ' contains import/export');
  for (const fn of fns) {
    const n = (t.match(new RegExp('^\\s*async function ' + fn + '\\s*\\(', 'mg')) || []).length;
    if (n !== 1) warn(f + ' must define "async function ' + fn + '(" exactly once (found ' + n + ')');
  }
  // top-level declarations: lines starting with two spaces then var/let/const/function/class/async function (the IIFE indent) or at column 0
  const re = /^(?: {2})?(?:async\s+)?(?:function|class|var|let|const)\s+([A-Za-z_$][\w$]*)/mg;
  let m;
  while ((m = re.exec(t))) { (decls[m[1]] = decls[m[1]] || []).push(f); }
}
for (const [name, files] of Object.entries(decls)) {
  const uniq = [...new Set(files)];
  if (uniq.length > 1) warn('top-level name "' + name + '" is declared in ' + uniq.join(', '));
}
// UI cross-references
const ui = texts['70-ui.js'] || '';
const others = Object.entries(texts).filter(([f]) => f !== '70-ui.js' && f !== '75-tour.js' && f !== '10-core.js' && f !== '90-entry.js').map(([, t]) => t).join('\n');
const fpKeys = new Set();
for (const m of others.matchAll(/flyPoints[^\n]*?\b([A-Za-z_]\w*)\s*:\s*\{\s*pos/g)) fpKeys.add(m[1]);
for (const m of others.matchAll(/flyPoints\.([A-Za-z_]\w*)\s*=/g)) fpKeys.add(m[1]);
for (const m of others.matchAll(/^\s+([A-Za-z_]\w*)\s*:\s*\{\s*pos\s*:/mg)) fpKeys.add(m[1]);
const used = new Set();
for (const m of ui.matchAll(/key\s*:\s*["']([A-Za-z_]\w*)["']/g)) used.add(m[1]);
for (const m of ui.matchAll(/fps\[["']([A-Za-z_]\w*)["']\]/g)) used.add(m[1]);
for (const k of used) if (k !== '__general' && !fpKeys.has(k)) console.log('WARN: UI uses flyPoint "' + k + '" that no module seems to define');
for (const k of ['aliyot', 'ulamRambam', 'palace']) { if (!new RegExp('layers\\.' + k + '\\s*=').test(others)) warn('no module sets ctx.layers.' + k); if (!ui.includes('layers.' + k) && !ui.includes("layers['" + k + "']") && !ui.includes('layers["' + k + '"]')) console.log('WARN: UI never references layer ' + k); }
for (const k of ['seaPlacement', 'kodeshLayout', 'kodeshOpinion', 'devirCenter']) { if (!new RegExp('shared\\.' + k + '\\s*=').test(others)) warn('no module sets ctx.shared.' + k); if (!ui.includes(k)) console.log('WARN: UI never references shared.' + k); }
console.log('flyPoints defined:', [...fpKeys].sort().join(', '));
console.log('flyPoints used by UI:', [...used].sort().join(', '));
// DIVINE_NAME_501 (the user, 1.12.2026: "שם ה' כדאי לסנן את שם הויה שלא יופיע ככתבו"; his decision: ה\u05f3): no source file of either house,
// and none of the shell's, may carry the four letters as written (with or without vowels and cantillation) - write ה\u05f3
{
  const NAME = /\u05D9[\u0591-\u05C7]*\u05D4[\u0591-\u05C7]*\u05D5[\u0591-\u05C7]*\u05D4/;
  // NAME_BUILT_470 (the scan of 1.12.2026: the old builds kept in the repository - plugin/ and unified-plugin/ - still carried it): with
  // --release (after the new build is copied in) the built folders too
  const REL = process.argv.includes('--release');
  for (const d of ['src', 'src/slots', 'shared', 'shared/frag', 'sheni/src', 'sheni/src/slots', 'unified'].concat(REL ? ['plugin', 'unified-plugin', 'unified-plugin/rishon', 'unified-plugin/sheni'] : [])) {
    const dd = path.join(root, d);
    if (!fs.existsSync(dd)) continue;
    for (const f of fs.readdirSync(dd)) {
      if (!/\.(js|json|md|html|txt)$/.test(f)) continue;
      fs.readFileSync(path.join(dd, f), 'utf8').split('\n').forEach((ln, i) => { if (NAME.test(ln)) warn(d + '/' + f + ':' + (i + 1) + ' carries the divine name as written - write ה\u05f3'); });
    }
  }
}
// SWALLOWED_482 (3.12.2026): a note put in the middle of a line turns the rest of the line into a note. In 4.2.0 "// WATER_420 ..." went
// into the middle of a line of src/59-parallels.js; the "const pgy = ...; pool.position.set(...); outer.add(pool);" after it was no code any
// more, the City of David's build threw at the next line and stopped there - unseen (the build's own try / catch) until the user found
// the walker under the city's ground (4.8.1). So: a line that has code, then "   // ", and whose note ENDS like code (; { or }) and
// holds a statement's beginning - is a problem. A note that quotes code and ends with words is not.
{
  const PAT = /(\bconst [A-Za-z_$][\w$]* = |\blet [A-Za-z_$][\w$]* = |\.position\.set\(|\.add\([A-Za-z_$][\w$.]*\);|\buserData\.[A-Za-z]+ = |\bfor \(const |\bif \([^)]*\) [A-Za-z_$][\w$.]*\()/;
  for (const d of ['src', 'src/slots', 'shared', 'shared/frag', 'sheni/src', 'sheni/src/slots', 'unified']) {
    const dd = path.join(root, d);
    if (!fs.existsSync(dd)) continue;
    for (const f of fs.readdirSync(dd)) {
      if (!/\.js$/.test(f)) continue;
      fs.readFileSync(path.join(dd, f), 'utf8').split('\n').forEach((ln, i) => {
        const m = /\S.*?;\s{2,}\/\/ /.exec(ln);
        if (!m) return;
        const tail = ln.slice(m.index + m[0].length);
        if (PAT.test(tail) && /[;{}]\s*$/.test(tail)) warn(d + '/' + f + ':' + (i + 1) + ' a note in the middle of the line swallows code: "' + tail.slice(0, 90) + '..."');
      });
    }
  }
}
console.log(problems ? problems + ' problem(s)' : 'OK: no blocking problems');
process.exit(problems ? 1 : 0);
