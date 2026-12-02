  //@@slot WORDS
  ]};
  // ----- the matcher (ONE text: tools196/words_match.js is written into each house's 72-words.js and into the unified shell) -----
  // The compared text: no nikud or te'amim, no quotation marks, punctuation as spaces, the final letters as the plain ones (שלחן is found in
  // שלחנות). wordsPrep(text) keeps, for every letter of the compared text, its place in the shown text (for the marking of a hit).
  var WORDS_FINALS = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
  function wordsNorm(t) {
    return String(t == null ? "" : t).replace(/[֑-ׇ]/g, "").replace(/[׳״'"`]/g, "").replace(/[^0-9A-Za-zא-ת]+/g, " ").replace(/\s+/g, " ").trim().toLowerCase().replace(/[ךםןףץ]/g, (c) => WORDS_FINALS[c]);
  }
  function wordsPrep(text) {
    const s = String(text == null ? "" : text);
    let n = "";
    const at = [];
    let gap = true;
    for (let i = 0; i < s.length; i++) {
      const c = s[i], k = c.charCodeAt(0);
      if ((k >= 0x0591 && k <= 0x05C7) || "׳״'\"`".indexOf(c) >= 0) continue;
      if ((k >= 0x05D0 && k <= 0x05EA) || (k >= 48 && k <= 57) || (k >= 65 && k <= 90) || (k >= 97 && k <= 122)) {
        n += WORDS_FINALS[c] || c.toLowerCase();
        at.push(i);
        gap = false;
      } else if (!gap) {
        n += " ";
        at.push(i);
        gap = true;
      }
    }
    if (n.endsWith(" ")) { n = n.slice(0, -1); at.pop(); }
    // the same text without ו and י (שלחן = שולחן, מנרות = מנורות), each letter with its place in n
    let l = "";
    const la = [];
    for (let i = 0; i < n.length; i++) if (n[i] !== "ו" && n[i] !== "י") { l += n[i]; la.push(i); }
    return { n, at, l, la };
  }
  // One word of the query in a prepared line -> { s, a, b } (the hit in n) or null. The word must START a word of the line, after the
  // prefix letters at most (ו, and one of ה ב ל מ כ ש: "הים" finds הים and והים, not אלהים), and what follows it in that word must be an
  // ending of inflection or nothing (שלחן finds שלחנות and שלחנו; הים does not find הימנית); a word of one or two letters must be the
  // whole word. s: 4 = the whole word as written, 3 = as written with an ending, 2 = the whole word without ו / י (מסיבה = מסבה),
  // 1 = without ו / י with an ending (עמוד finds עמדים), or without a final ה / ת of the searched word (מנורה finds מנרות).
  var WORDS_SUF = "(?:ימ|ות|י|ו|ה|ת|יו|יה|יהמ|ותיו|ותיהמ|המ|הנ|כ|כמ|מ|נ|ית|יות|יימ|ינ|תו|תי|תמ|ותמ)";   // (not נו: "הים" found the Mishnah's הימנו)
  var WORDS_SUF_L = "(?:מ|ת|ה|המ|הנ|תהמ|תמ|נ|כ|כמ)";   // the same endings without ו and י
  function wordsHit(P, w) {
    if (!w) return null;
    const at = (hay, pre, word, suf) => {
      const m = new RegExp("(?:^| )(" + pre + ")" + word + "(" + suf + "?)(?= |$)").exec(hay);
      return m ? { i: m.index + (m[0][0] === " " ? 1 : 0) + m[1].length, whole: !m[2] } : null;
    };
    if (w.length <= 2) {
      const h = at(P.n, "ו?[הבלמשכ]?", w, "(?:)");
      return h ? { s: 4, a: h.i, b: h.i + w.length } : null;
    }
    const h = at(P.n, "[והבלמשכ]{0,2}?", w, WORDS_SUF);
    if (h) return { s: h.whole ? 4 : 3, a: h.i, b: h.i + w.length };
    const lw = w.replace(/[וי]/g, "");
    if (lw.length < 3) return null;
    let len = lw.length, g = at(P.l, "[הבלמשכ]{0,2}?", lw, WORDS_SUF_L);   // (also when the word itself has no ו / י: the line may have them)
    if (g && g.whole) return { s: 2, a: P.la[g.i], b: P.la[g.i + len - 1] + 1 };
    if (!g) {
      const st = lw.replace(/[הת]$/, "");
      if (st.length < 3 || st === lw) return null;
      g = at(P.l, "[הבלמשכ]{0,2}?", st, WORDS_SUF_L);
      len = st.length;
      if (!g) return null;
    }
    return { s: 1, a: P.la[g.i], b: P.la[g.i + len - 1] + 1 };
  }
  // the whole query (already wordsNorm'ed) in a prepared line -> { score, hits: [[a, b] in n] } or null (every word must be found)
  function wordsFind(P, q) {
    const ws = q.split(" ").filter(Boolean);
    if (!ws.length) return null;
    let score = 0;
    const hits = [];
    for (const w of ws) {
      const h = wordsHit(P, w);
      if (!h) return null;
      score += h.s;
      hits.push([h.a, h.b]);
    }
    if (ws.length > 1) {
      const p = (" " + P.n + " ").indexOf(" " + q);
      if (p >= 0) { score += 3; hits.length = 0; hits.push([p, p + q.length]); }
    }
    return { score, hits };
  }
  async function buildWords(ctx) {
    if (!ctx || !ctx.ui || !ctx.ui.panel || !ctx.ui.reading || !WORDS) return;
    const UI = ctx.ui, RD = UI.reading, panel = UI.panel;
    const inOtz = () => typeof window.Otzaria !== "undefined" && !!window.Otzaria && typeof window.Otzaria.call === "function";
    const call = (method, params, ms) => Promise.race([
      Promise.resolve().then(() => window.Otzaria.call(method, params)),
      new Promise((resolve) => setTimeout(() => resolve({ success: false, error: { code: "timeout" } }), ms || 6000))
    ]).catch((e) => ({ success: false, error: { code: "error", message: String((e && e.message) || e) } }));
    const heNum = (n) => ui_heNum(n).replace(/[׳״]/g, "");
    // "מלכים א ז, כג" / "מידות ד, ו" of a line (the chapter's heading line: the chapter alone)
    const refLabel = (book, index) => {
      const B = WORDS.books[book], cv = ui_lineToVerse(book, index);
      if (!B || !cv) return B ? B.n : "";
      return B.n + " " + heNum(cv.ch) + (cv.v ? ", " + heNum(cv.v) : "");
    };
    // ----- the places of a line -----
    // 2.0.4 (the user: "בודאי"): a row of the opinions table is a target too - { o: row }. Its button is the one of the reading that is
    // chosen now, so going there opens the row's card and its view and changes nothing in the model.
    const rowBox = (r) => {   // the row's box in the panel: kept on the row where the engine keeps it, else found by its caption
      if (!r) return null;
      if (r.box) return r.box;
      if (r.__wbox === undefined) {
        const cap = ui_stripSrc(r.cap || "");
        r.__wbox = Array.from(panel.querySelectorAll(".tm-op")).find((b) => { const c = b.querySelector(".cap"); return !!c && c.textContent === cap; }) || null;
      }
      return r.__wbox;
    };
    const rowBtn = (r) => { const bx = rowBox(r); return bx ? bx.querySelector("button.on") || bx.querySelector("button") : null; };
    const btnOf = (t) => (t && t.o ? rowBtn(t.o) : t && t.p ? UI.placeButton(t.p) : t && t.v ? UI.viewButton(t.v) : null) || null;
    const nameOf = (t) => {
      if (t && t.o) return "שיטות: " + ui_stripSrc(t.o.cap || "");
      if (t && t.p) return ui_stripSrc(t.p);
      const b = btnOf(t);
      return b ? String(b.title || b.textContent || "").replace(/\s+/g, " ").trim() : "";
    };
    const refOf = (r) => {
      if (!r) return null;
      if (Array.isArray(r)) return r[0] === "V" ? ui_V(r[1], r[2], r[3]) : r[0] === "L" ? { book: r[1], index: r[2] } : null;
      if (typeof r === "object") return r.book != null && r.index != null ? r : null;
      if (typeof r === "string") { try { return ui_sefToOtz(r); } catch (_) { return null; } }
      return null;
    };
    let CITE = null;   // "book:line" -> [targets] in the panel's order
    const cites = () => {
      if (CITE) return CITE;
      CITE = new Map();
      const add = (rs, t) => {
        for (const r of rs || []) {
          const o = refOf(Array.isArray(r) && r.length === 2 && typeof r[0] === "string" ? r[1] : r);
          if (!o || !WORDS.books[o.book] || o.index == null) continue;
          const k = o.book + ":" + o.index;
          let a = CITE.get(k);
          if (!a) CITE.set(k, (a = []));
          a.push(t);
        }
      };
      try { for (const p of UI.places()) add(p.refs, { p: p.title }); } catch (_) {}
      try { for (const v of UI.views || []) if (v && v.key) add((UI.refs || {})[v.key], { v: v.key }); } catch (_) {}
      // 2.0.4: the rows of the opinions table, by their own sources and by those of each of their readings (after the places)
      try {
        for (const r of UI.opinions || []) {
          if (!r || r.disabled || !rowBox(r)) continue;
          const t = { o: r };
          add(r.refs, t);
          for (const op of r.options || []) add(op && op[3], t);
        }
      } catch (_) {}
      return CITE;
    };
    // the targets of a line: those named by a searched word, then the reading table's, then the other places that bring the line
    const targetsOf = (book, index, qWords) => {
      const out = [], seen = new Set();
      const push = (t) => {   // one button once, and one name once (a view and a place may bear the same name)
        const b = btnOf(t), nm = b ? nameOf(t) : "";
        if (!b || !nm || seen.has(b) || seen.has(nm)) return;
        seen.add(b);
        seen.add(nm);
        out.push(t);
      };
      const cs = cites().get(book + ":" + index) || [];
      const cv = ui_lineToVerse(book, index);
      const rt = cv ? RD.target(book, cv.ch, cv.v) : null;
      if (qWords && qWords.length) {
        // how many of the searched words a target's name holds; the most first, the reading table's target before its equals
        const named = (t) => { const P = wordsPrep(nameOf(t)); let n = 0; for (const w of qWords) if (w.length > 1 && wordsHit(P, w)) n++; return n; };
        const all = (rt ? [rt] : []).concat(cs).map((t, k) => ({ t, k, n: named(t) })).filter((x) => x.n > 0);
        all.sort((x, y) => y.n - x.n || x.k - y.k);
        for (const x of all) push(x.t);
      }
      if (rt) push(rt);
      for (const t of cs) push(t);
      return out;
    };
    const go = (t, label) => {
      if (t && t.o) {   // 2.0.4: a row of the opinions table - its chosen reading's own button (RD.press(null) stops a running presentation first)
        const b = btnOf(t);
        if (!b) return false;
        try { RD.press(null); } catch (_) {}
        b.click();
        if (label) RD.toast(label + " — " + nameOf(t));
        return true;
      }
      if (!RD.press(t)) return false;
      if (label) RD.toast(label + " — " + nameOf(t));
      return true;
    };

    // ----- the section at the end of the panel -----
    const st = document.createElement("style");
    st.textContent =
      "#tm-words{margin:2px 0 8px}" +
      "#tm-words .row{display:flex;gap:6px;align-items:center}" +
      "#tm-words input{flex:1;min-width:0;box-sizing:border-box;height:28px;padding:0 8px;border-radius:8px;border:1px solid var(--tm-ui-edge,rgba(201,168,76,.7));background:rgba(var(--tm-ui-field-rgb,26,19,12),.9);color:var(--tm-ui-title,#f2d48a);font:13px 'Segoe UI',Arial,sans-serif;direction:rtl;outline:none}" +
      "#tm-words input:focus{border-color:var(--tm-ui-title,#f2d48a)}" +
      "#tm-words .otz{flex:none;height:28px;padding:0 8px;border-radius:8px;border:1px solid var(--tm-ui-edge,rgba(201,168,76,.7));background:var(--tm-ui-btn,rgba(201,168,76,.13));color:var(--tm-ui-ink,#f0e4c8);cursor:pointer;font:12px 'Segoe UI',Arial,sans-serif;white-space:nowrap}" +
      "#tm-words .otz:disabled{opacity:.45;cursor:default}" +
      "#tm-words .note{font-size:11.5px;line-height:1.5;color:var(--tm-ui-dim,#c4b28c);margin:5px 0 2px}" +   // PANEL_END_482: from the panel's edge, as the other notes
      "#tm-words .note a{color:var(--tm-ui-title,#f2d48a);cursor:pointer;text-decoration:underline}" +
      "#tm-words .res{display:flex;flex-direction:column;gap:6px;margin-top:4px}" +
      "#tm-words .it{border:1px solid var(--tm-ui-line,rgba(201,168,76,.28));border-radius:8px;background:rgba(201,168,76,.06);padding:6px 8px}" +
      "#tm-words .hd{display:flex;align-items:center;justify-content:space-between;gap:6px;font:600 12px 'Segoe UI',Arial,sans-serif;color:var(--tm-ui-title,#f2d48a)}" +
      "#tm-words .hd a{color:#cdbf8e;cursor:pointer;font-weight:400;font-size:11px;text-decoration:underline;white-space:nowrap}" +
      "#tm-words .tx{font-size:13px;line-height:1.55;color:var(--tm-ui-ink,#f0e4c8);margin:3px 0 5px;cursor:pointer}" +
      "#tm-words .tx b{color:#1a1200;background:#e9c96a;border-radius:3px;padding:0 2px;font-weight:600}" +
      "#tm-words .ch{display:flex;flex-wrap:wrap;gap:4px}" +
      "#tm-words .ch button{padding:2px 8px;border-radius:999px;border:1px solid var(--tm-ui-edge,rgba(201,168,76,.7));background:rgba(201,168,76,.16);color:var(--tm-ui-title,#f2d48a);cursor:pointer;font:12px 'Segoe UI',Arial,sans-serif;max-width:100%;text-align:right}" +
      "#tm-words .ch button:hover,#tm-words .otz:hover:not(:disabled){background:rgba(201,168,76,.32)}" +
      "#tm-words .ch button.more{border-style:dashed;color:#cdbf8e}" +
      "#tm-words .ch button.op{border-color:rgba(var(--tm-ui-alt-rgb,196,138,84),.75);background:rgba(var(--tm-ui-alt-rgb,196,138,84),.18);color:#f3d9bf}" +   // 2.0.4: a row of the opinions table
      "#tm-words .ch button.op:hover{background:rgba(var(--tm-ui-alt-rgb,196,138,84),.34)}" +
      "#tm-search-none a{color:var(--tm-ui-title,#f2d48a);cursor:pointer;text-decoration:underline}";
    document.head.appendChild(st);
    const sec = document.createElement("div");
    sec.className = "sec";
    sec.id = "tm-words-sec";
    sec.textContent = WORDS.sec;
    const box = document.createElement("div");
    box.id = "tm-words";
    const row = document.createElement("div");
    row.className = "row";
    const input = document.createElement("input");
    input.id = "tm-words-q";
    input.type = "search";
    input.placeholder = WORDS.ph;
    input.setAttribute("aria-label", WORDS.sec + ": " + WORDS.ph);
    input.autocomplete = "off";
    const otz = document.createElement("button");
    otz.type = "button";
    otz.className = "otz";
    otz.id = "tm-words-otz";
    otz.textContent = "חפש באוצריא";
    otz.title = "חיפוש אותן מילים בכל ספריית אוצריא";
    otz.disabled = true;
    if (!inOtz()) otz.style.display = "none";
    row.appendChild(input);
    row.appendChild(otz);
    const note = document.createElement("div");
    note.className = "note";
    note.id = "tm-words-note";
    note.textContent = WORDS.intro;
    const res = document.createElement("div");
    res.className = "res";
    res.id = "tm-words-res";
    box.appendChild(row);
    box.appendChild(note);
    box.appendChild(res);
    const before = document.getElementById("tm-units");
    if (before && before.parentNode === panel) {
      panel.insertBefore(sec, before);
      panel.insertBefore(box, before);
    } else {
      panel.appendChild(sec);
      panel.appendChild(box);
    }

    let PREP = null;   // the lines, prepared once: { book, index, text, P }
    const lines = () => {
      if (PREP) return PREP;
      PREP = [];
      for (const [book, index, text] of WORDS.L) PREP.push({ book, index, text, P: wordsPrep(text) });
      return PREP;
    };
    // the shown text of a hit: the whole line when it is short, else a window around the first hit; the hits in <b>
    const MAXLEN = 190;
    const fill = (el, L, hits) => {
      const text = L.text, at = L.P.at;
      const marks = hits.map(([a, b]) => [at[a], at[b - 1] + 1]).sort((x, y) => x[0] - y[0]);
      let from = 0, to = text.length;
      if (text.length > MAXLEN && marks.length) {
        const c = marks[0][0];
        from = Math.max(0, c - 70);
        to = Math.min(text.length, from + MAXLEN);
        from = Math.max(0, Math.min(from, to - MAXLEN));
        if (from > 0) { const s = text.indexOf(" ", from); if (s >= 0 && s < c) from = s + 1; }
        if (to < text.length) { const s = text.lastIndexOf(" ", to); if (s > c + 20) to = s; }
      } else if (text.length > MAXLEN) {
        to = text.lastIndexOf(" ", MAXLEN);
        if (to < 60) to = MAXLEN;
      }
      el.textContent = "";
      if (from > 0) el.appendChild(document.createTextNode("… "));
      let pos = from;
      for (const [a, b] of marks) {
        if (b <= pos || a >= to) continue;
        const a2 = Math.max(a, pos), b2 = Math.min(b, to);
        if (a2 > pos) el.appendChild(document.createTextNode(text.slice(pos, a2)));
        const m = document.createElement("b");
        m.textContent = text.slice(a2, b2);
        el.appendChild(m);
        pos = b2;
      }
      if (pos < to) el.appendChild(document.createTextNode(text.slice(pos, to)));
      if (to < text.length) el.appendChild(document.createTextNode(" …"));
    };
    const MAXRES = 30, MAXCH = 4;
    let lastQ = null, extra = null;   // extra: a line under the note (the other house's results, from the shell)
    const render = () => {
      const q = wordsNorm(input.value);
      otz.disabled = !q;
      if (q === lastQ) return;
      lastQ = q;
      res.textContent = "";
      note.textContent = "";
      if (!q || q.replace(/ /g, "").length < 2) {
        note.textContent = q ? "עוד אות אחת לפחות." : WORDS.intro;
        if (extra) note.appendChild(extra);
        return;
      }
      const qWords = q.split(" ").filter(Boolean);
      const found = [];
      for (const L of lines()) {
        const f = wordsFind(L.P, q);
        if (!f) continue;
        const ts = targetsOf(L.book, L.index, qWords);
        if (!ts.length) continue;
        found.push({ L, f, ts });
      }
      found.sort((x, y) => y.f.score - x.f.score || x.L.book - y.L.book || x.L.index - y.L.index);
      if (!found.length) {
        note.textContent = WORDS.none + (inOtz() ? " אפשר לחפש את המילים בכל הספרייה — ״חפש באוצריא״." : "");
        if (extra) note.appendChild(extra);
        return;
      }
      note.textContent = found.length === 1 ? WORDS.one : WORDS.many.replace("%n", String(found.length)) + (found.length > MAXRES ? " מוצגים " + MAXRES + " הראשונים." : "");
      if (extra) note.appendChild(extra);
      for (const { L, f, ts } of found.slice(0, MAXRES)) {
        const label = refLabel(L.book, L.index);
        const it = document.createElement("div");
        it.className = "it";
        const hd = document.createElement("div");
        hd.className = "hd";
        const nm = document.createElement("span");
        nm.textContent = label;
        hd.appendChild(nm);
        const src = document.createElement("a");
        src.textContent = "פתח את המקור";
        src.title = "פתיחת " + label + " באוצריא";
        src.addEventListener("click", (ev) => RD.open(ev, label, { book: L.book, index: L.index }));
        hd.appendChild(src);
        const tx = document.createElement("div");
        tx.className = "tx";
        tx.title = "מעבר אל: " + nameOf(ts[0]);
        fill(tx, L, f.hits);
        tx.addEventListener("click", () => go(ts[0], label));
        const ch = document.createElement("div");
        ch.className = "ch";
        const chip = (t) => {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = nameOf(t);
          b.title = t && t.o ? "פתיחת המתג שבתפריט, תחת ״שיטות ומחלוקות״ — הכרטיס והמבט; המודל אינו משתנה" : "מעבר אל המקום במודל";
          if (t && t.o) b.className = "op";
          b.addEventListener("click", (ev) => { ev.stopPropagation(); go(t, label); });
          return b;
        };
        ts.slice(0, MAXCH).forEach((t) => ch.appendChild(chip(t)));
        if (ts.length > MAXCH) {
          const more = document.createElement("button");
          more.type = "button";
          more.className = "more";
          more.textContent = "עוד " + (ts.length - MAXCH);
          more.title = "עוד מקומות שמביאים את המקור הזה";
          more.addEventListener("click", (ev) => {
            ev.stopPropagation();
            more.remove();
            ts.slice(MAXCH).forEach((t) => ch.appendChild(chip(t)));
          });
          ch.appendChild(more);
        }
        it.appendChild(hd);
        it.appendChild(tx);
        it.appendChild(ch);
        res.appendChild(it);
      }
    };
    let timer = 0;
    input.addEventListener("input", () => {
      clearTimeout(timer);
      extra = null;
      timer = setTimeout(render, 140);
    });
    // typing here never moves the camera or presses the model's keys; Esc empties the field, Enter searches at once
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape" || e.key === "Esc") { input.value = ""; extra = null; clearTimeout(timer); render(); }
      else if (e.key === "Enter") { clearTimeout(timer); render(); }
    });
    input.addEventListener("keyup", (e) => e.stopPropagation());
    input.addEventListener("keypress", (e) => e.stopPropagation());
    otz.addEventListener("click", async () => {
      const query = input.value.replace(/\s+/g, " ").trim();
      if (!query || !inOtz()) return;
      RD.toast("פותח את החיפוש של אוצריא: " + query + "...");
      const r = await call("reader.openSearchTab", { query }, 8000);
      if (r && r.success === false) RD.toast("החיפוש באוצריא לא נפתח" + (r.error && (r.error.code || r.error.message) ? " (" + (r.error.code || r.error.message) + ")" : ""));
    });
    // the words given from outside (the top filter's link, Otzaria's search field through the shell): shown here, the section in view
    const show = (text, more) => {
      const tf = document.getElementById("tm-search");
      if (tf && tf.value) {
        tf.value = "";
        tf.dispatchEvent(new Event("input", { bubbles: true }));
      }
      try { if (UI.burger && panel.style.display === "none") UI.burger.click(); } catch (_) {}   // the panel was hidden (a phone): shown
      input.value = String(text == null ? "" : text).replace(/\s+/g, " ").trim().slice(0, 120);
      extra = more || null;
      lastQ = null;
      clearTimeout(timer);
      render();
      try {   // the section to the top of the panel, below the top filter (it is sticky and would cover the field)
        const tw = document.getElementById("tm-search-wrap");
        panel.scrollTop += sec.getBoundingClientRect().top - panel.getBoundingClientRect().top - (tw ? tw.offsetHeight + 8 : 0);
      } catch (_) {}
      try { input.focus({ preventScroll: true }); } catch (_) {}
    };
    // the top filter found no button: its note offers the search in the sources with the same words (an <a>, so the filter does not hide it)
    {
      const none = document.getElementById("tm-search-none"), tf = document.getElementById("tm-search");
      if (none && tf) {
        const a = document.createElement("a");
        a.id = "tm-words-jump";
        a.textContent = " " + WORDS.jump;
        a.addEventListener("click", (ev) => { ev.preventDefault(); show(tf.value); });
        none.appendChild(a);
      }
    }
    // from the unified shell (house-bridge.js): { q, other: { house, name, n } } - the words of Otzaria's search field
    const fromShell = (d) => {
      if (!d || typeof d.q !== "string") return;
      let more = null;
      if (d.other && d.other.n > 0 && typeof window.__tmGo === "function") {
        more = document.createElement("div");
        more.appendChild(document.createTextNode("גם ב" + d.other.name + ": " + (d.other.n === 1 ? "מקור אחד" : d.other.n + " מקורות") + " — "));
        const a = document.createElement("a");
        a.textContent = "למעבר";
        a.addEventListener("click", (ev) => { ev.preventDefault(); window.__tmGo(d.other.house, d.q); });
        more.appendChild(a);
      }
      show(d.q, more);
    };
    window.addEventListener("tm-words", (e) => { window.__tmWords = null; fromShell(e && e.detail); });
    if (window.__tmWords) {
      const d0 = window.__tmWords;
      window.__tmWords = null;
      setTimeout(() => fromShell(d0), 0);
    }

    // ----- (3) the button in another book: the links of the line being read -----
    const normT = (t) => String(t == null ? "" : t).replace(/[֑-ׇ]/g, "").replace(/[׳״'"`]/g, "").replace(/\s+/g, " ").trim();
    const baseIds = Object.keys(WORDS.books).map(Number);
    const baseTitles = baseIds.map((b) => WORDS.books[b].t);
    const bookOfTitle = (t) => { const n = normT(t); for (const b of baseIds) if (normT(WORDS.books[b].t) === n) return b; return null; };
    const linksOf = (r) => (r && r.success !== false && r.data && Array.isArray(r.data.links) ? r.data.links : []);
    const NEAR = 30;   // lines: a link farther than this from the line being read is not "here"
    let lastKey = "", lastAt = 0;
    const linked = async (o) => {
      if (!o) return null;
      const key = (o.id != null ? o.id : o.title) + ":" + o.index, now = performance.now();
      if (key === lastKey && now - lastAt < 2500) return null;   // the same click told twice (plugin.page_opened and the toolbar event)
      lastKey = key;
      lastAt = now;
      const name = o.title || "הספר הזה";
      const general = (msg) => {
        RD.press({ v: "__general" });
        RD.toast(msg);
        return null;
      };
      if (!inOtz() || o.index == null) return general(name + ": לא נמסרה השורה שבה אתה עומד — מבט כללי.");
      const i = +o.index;
      const idf = o.id != null ? { bookUid: "id:" + o.id } : { bookId: o.title };
      let best = null;
      const consider = (book, baseLine, d) => {
        if (!(d >= 0) || (best && d >= best.d)) return;
        const ts = targetsOf(book, baseLine, null);
        if (ts.length) best = { d, book, line: baseLine, t: ts[0] };
      };
      // 1. the links going out of the lines around the reading position, to the base books
      const r1 = await call("library.getLinks", Object.assign({}, idf, { startLine: Math.max(0, i - NEAR), endLine: i + NEAR, targetTitles: baseTitles }));
      if (r1 && r1.success === false && r1.error && r1.error.code && r1.error.code !== "timeout") {
        return general(name + ": קריאת הקישורים לא הצליחה (" + r1.error.code + ") — מבט כללי.");
      }
      for (const L of linksOf(r1)) {
        const b = bookOfTitle(L.targetTitle), s = +L.sourceLine;
        if (b != null) consider(b, +L.targetLine, s >= i ? s - i : (i - s) * 1.5 + 0.5);
      }
      // 2. a book that is linked TO (a commentary; the Talmud for a verse): the base books' links into it - the nearest at or before the line
      if ((!best || best.d > 3) && o.title) {   // (a link out within three lines is "here": no more is asked)
        for (const b of baseIds) {
          for (const [a, z] of WORDS.books[b].w) {
            const r2 = await call("library.getLinks", { bookUid: "id:" + b, startLine: a, endLine: z, targetTitles: [o.title] });
            for (const L of linksOf(r2)) {
              const tl = +L.targetLine, te = L.targetLineEnd != null ? +L.targetLineEnd : tl;
              consider(b, +L.sourceLine, i >= tl && i <= te ? 0 : tl <= i ? i - te : (tl - i) * 1.5 + 0.5);
            }
          }
        }
      }
      if (best && best.d <= NEAR) {
        RD.press(best.t);
        RD.toast(name + " ← " + refLabel(best.book, best.line) + " — " + nameOf(best.t));
        return best;
      }
      return general("בשורה הזאת של " + name + " אין קישור אל " + WORDS.bases + " — מבט כללי.");
    };
    RD.linked = linked;
    UI.words = { show, render, input, lines, targetsOf, refLabel, linked, count: (text) => { const q = wordsNorm(text); let n = 0; for (const L of lines()) if (wordsFind(L.P, q)) n++; return n; } };   // for the checks
  }
