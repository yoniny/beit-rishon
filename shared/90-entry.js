  //@@slot top-note
  function applyTheme(theme) {
    if (!theme || !theme.colorScheme) return;
    const cs = theme.colorScheme;
    const r = document.documentElement;
    r.style.setProperty("--bg", cs.surface);
    r.style.setProperty("--fg", cs.onSurface);
    r.style.setProperty("--muted", cs.outline);
    r.style.setProperty("--primary", cs.primary);
    r.style.setProperty("--primary-dim", cs.primary);
    r.style.setProperty("--card", cs.surfaceContainerHighest || cs.surface);
    r.style.setProperty("--border", cs.outline);
    if (theme.typography && theme.typography.fontFamily) {
      r.style.setProperty("--font", "'" + theme.typography.fontFamily + "','David',serif");
    }
    document.body.classList.toggle("dark-mode", theme.mode === "dark");
  }
  function showToast(msg, dur = 3e3) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), dur);
  }
  //@@slot makeLabelSprite2
    // 1.0.1-L (L.89): the bracket of a source in a clearly smaller font, 28 of 48 px (ui_labelText, 70-ui.js), so that a long label takes less of the view
    const font = '600 48px "Segoe UI",Arial', fontSmall = '600 28px "Segoe UI",Arial';
    const pad = 26;
    const cv = document.createElement("canvas");
    let c = cv.getContext("2d");
    // LABEL_NO_SRC_501 (the user, 30.11.2026: the small source brackets in the floating titles - "אפשר לראות את זה בכרטיסיה"): the title
    // carries no source; the card keeps all of them. ui_stripSrc takes only a source's bracket (a measure in brackets stays), and a title
    // that is nothing but a bracket stays whole.
    const lt = ui_labelText(c, ui_stripSrc(text), font, fontSmall);
    const tw = Math.max(8, Math.ceil(lt.w));
    cv.width = tw + pad * 2;
    cv.height = 48 + pad * 2;
    c = cv.getContext("2d");
    if (l && l.box) {   // a rounded dark plate with a gold rim, so that the number reads on the stone of the altar
      const r = 22, x0 = 6, y0 = 10, x1 = cv.width - 6, y1 = cv.height - 10;
      c.beginPath();
      c.moveTo(x0 + r, y0); c.lineTo(x1 - r, y0); c.quadraticCurveTo(x1, y0, x1, y0 + r); c.lineTo(x1, y1 - r); c.quadraticCurveTo(x1, y1, x1 - r, y1);
      c.lineTo(x0 + r, y1); c.quadraticCurveTo(x0, y1, x0, y1 - r); c.lineTo(x0, y0 + r); c.quadraticCurveTo(x0, y0, x0 + r, y0); c.closePath();
      c.fillStyle = typeof l.box === "string" ? l.box : "rgba(24,16,6,.86)";
      c.fill();
      // MEASURES_211: a plate may carry its own rim colour (l.rim) - the colour of the line it names (the altar's measures)
      c.lineWidth = typeof l.rim === "string" ? 9 : 4;
      c.strokeStyle = typeof l.rim === "string" ? l.rim : "rgba(243,220,154,.9)";
      c.stroke();
    }
    lt.draw(c, cv.width - pad, cv.height / 2);
    const tex = new CanvasTexture(cv);
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = 4;
    const spr = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthTest: !(l && l.onTop), depthWrite: false }));
    //@@slot makeLabelSprite2-2
    const hAmot = (size || 4) * cv.height / 48;
    spr.scale.set(hAmot * cv.width / cv.height, hAmot, 1);
    return spr;
  }
  // ===== 1.0.1-K: the load measurements. ent_load.loading is true until the overlay goes: the animation loop renders nothing meanwhile =====
  var ent_envRestored = 0;   // PMREM_RESTORE_R11: how many times the environment was baked again (the tests read it)
  var ent_load = { loading: true, rows: [], tEntry: performance.now(), printed: false, firstVisibleMs: null };
  // LOAD_SLICE_R10 (issue #2 R10): the long tasks while loading (over 50 ms each, the browser's own count) - their number, the longest and
  // their sum go into the "[load]" table, so the slicing can be measured on a weak computer
  var ent_long = { n: 0, max: 0, sum: 0 };
  try { new PerformanceObserver((l) => { if (!ent_load.loading) return; for (const e of l.getEntries()) { (window.__longTasks || (window.__longTasks = [])).push([Math.round(e.startTime), Math.round(e.duration)]); ent_long.n++; ent_long.max = Math.max(ent_long.max, e.duration); ent_long.sum += e.duration; } }).observe({ type: "longtask", buffered: true }); } catch (_) {}
  function ent_mark(step, ms, note) {
    ent_load.rows.push({ step, ms: Math.round(ms * 10) / 10, at: Math.round(performance.now()), note: note || "" });
  }
  // 1.0.1-H (the user: "ב-360 מעלות הוא נתקע ולא מסתובב נכון"): the renderer asks for the discrete GPU, the pixel ratio is capped at 1.5 (a
  // 4K/HiDPI screen rendered at 2x was the heaviest single cost) and the shadow map is 2048 (4096 at 1.0.0); see also the orbit limits below
  // and the lighter cloud ray test in ui.js
  var renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  // LOAD_211 (the user, 14.11.2026: "זמן הטעינה הוכפל לפחות, יש דרך לקצר?"): the shaders' logs are not read - three.js then never waits
  // for a program to finish linking before its first use (on Windows/ANGLE the wait is the heaviest single cost of the first frame)
  renderer.debug.checkShaderErrors = false;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  // 1.0.1-H (robustness, the user: "נתקע ולא מסתובב נכון"): a webview may create the page while its tab is hidden - window.innerWidth /
  // innerHeight are then 0, the camera aspect becomes NaN and OrbitControls divides a drag by the canvas height (0): every value turns
  // NaN and the camera is stuck for good. The view is therefore never sized below 2 x 2, and fitToWindow() below re-fits it when the
  // window gets its real size (on "resize", and from a watchdog for webviews that show the tab without firing "resize").
  function viewSize() { return [Math.max(2, window.innerWidth || 0), Math.max(2, window.innerHeight || 0)]; }
  var viewWH = viewSize();
  renderer.setSize(viewWH[0], viewWH[1]);
  renderer.shadowMap.enabled = true;
  //@@slot after-viewWH
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  var mainEl = document.getElementById("main");
  if (mainEl) mainEl.appendChild(renderer.domElement);
  else document.body.appendChild(renderer.domElement);
  var scene = new Scene();
  scene.fog = new Fog(15259316, 1400, 4600);
  ent_mark("renderer + scene", performance.now() - ent_load.tEntry);
  var ent_t = performance.now();
  var pmrem = new PMREMGenerator(renderer);
  //@@slot ent_room
  ent_room.position.y = 0;
  ent_room.traverse((o) => { if (o.isPointLight) o.intensity = 5; });
  var ent_envRT = pmrem.fromScene(ent_room, 0.04);   // PMREM_RESTORE_R11: kept - baked again into this same target after a lost context
  scene.environment = ent_envRT.texture;
  // Only the generated PMREM is used after this one-shot bake. Release its source
  // cubemap, convolution shaders and room buffers; the returned texture is owned
  // by the scene and PMREMGenerator.dispose() deliberately leaves it intact.
  // RoomEnvironment.dispose() owns geometry/materials, but not instance buffers.
  ent_room.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
  ent_room.dispose();
  pmrem.dispose();
  ent_room = pmrem = null;
  var sky = new Sky();
  //@@slot after-sky
  sky.scale.setScalar(6e3);
  scene.add(sky);
  ent_mark("PMREM environment + sky", performance.now() - ent_t);
  var sunDir = new Vector3();
  var phi = MathUtils.degToRad(90 - 36);
  var theta = MathUtils.degToRad(38);
  sunDir.setFromSphericalCoords(1, phi, theta);
  sky.material.uniforms.sunPosition.value.copy(sunDir);
  sky.material.uniforms.turbidity.value = 8;
  sky.material.uniforms.rayleigh.value = 2.1;
  sky.material.uniforms.mieCoefficient.value = 6e-3;
  sky.material.uniforms.mieDirectionalG.value = 0.85;
  var sun = new DirectionalLight(16769976, 3.3);
  sun.position.copy(sunDir).multiplyScalar(700);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);   // 1.0.1-H: 4096 -> 2048 (performance; the shadows are still sharp enough at the courts' scale)
  var sc = 480;
  Object.assign(sun.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc, near: 50, far: 2e3 });
  sun.shadow.bias = -35e-5;
  sun.shadow.normalBias = 0.35;
  scene.add(sun);
  //@@slot after-sc
  var shc = { scene: scene, force: true, again: 0, skip: false, n: -1, h: 0, sec: "", frames: 0, draws: 0,
    objectValues: new Float64Array(7), lightValues: new Float64Array(9), state: { n: 0, h: 0, dirty: false } };
  function shc_obj(o) {
    let c = o.__shc, ch = false;
    if (!c) { c = o.__shc = new Float64Array(23); ch = true; }
    const e = o.matrixWorld.elements;
    for (let i = 0; i < 16; i++) if (c[i] !== e[i]) { c[i] = e[i]; ch = true; }
    const g = o.geometry, pa = g && g.attributes ? g.attributes.position : null, m = o.material, im = o.instanceMatrix;
    // One scratch buffer for the pass, not a new array for every caster in every frame.
    const v = shc.objectValues;
    v[0] = g ? g.id : -1; v[1] = pa ? pa.version : -1;
    v[2] = Array.isArray(m) ? -m.length : (m ? m.id : -1); v[3] = Array.isArray(m) ? 1 : (m && m.visible ? 1 : 0);
    v[4] = o.layers.mask; v[5] = im ? im.version : -1; v[6] = o.isInstancedMesh ? o.count : -1;
    for (let i = 0; i < 7; i++) if (c[16 + i] !== v[i]) { c[16 + i] = v[i]; ch = true; }
    return ch;
  }
  function shc_walk(o, st) {
    if (o.visible === false) return;
    if ((o.isMesh || o.isLine || o.isPoints) && o.castShadow) {
      st.n++;
      st.h = (Math.imul(st.h, 31) + o.id) | 0;
      if (shc_obj(o)) st.dirty = true;
    }
    const k = o.children;
    for (let i = 0; i < k.length; i++) shc_walk(k[i], st);
  }
  function shc_light(L) {
    const s = L.shadow, sc2 = s && s.camera;
    let c = L.__shcL, ch = !s || !s.map;
    if (!c) { c = L.__shcL = new Float64Array(41); ch = true; }
    const a = L.matrixWorld.elements, b = L.target ? L.target.matrixWorld.elements : a;
    for (let i = 0; i < 16; i++) { if (c[i] !== a[i]) { c[i] = a[i]; ch = true; } if (c[16 + i] !== b[i]) { c[16 + i] = b[i]; ch = true; } }
    const v = shc.lightValues;
    if (sc2) {
      v[0] = sc2.left; v[1] = sc2.right; v[2] = sc2.top; v[3] = sc2.bottom; v[4] = sc2.near; v[5] = sc2.far;
      v[6] = s.mapSize.x; v[7] = s.mapSize.y; v[8] = sc2.fov || 0;
    } else v.fill(0);
    for (let i = 0; i < 9; i++) if (c[32 + i] !== v[i]) { c[32 + i] = v[i]; ch = true; }
    return ch;
  }
  var shc_render = renderer.shadowMap.render;
  renderer.shadowMap.render = function (lights, scn, cam) {
    if (scn !== shc.scene || !lights || !lights.length || !this.enabled) return shc_render.call(this, lights, scn, cam);
    if (shc.skip) return;   // HQ_302: the light toggles' prepass draws the scene again - the map stays as it is
    shc.frames++;
    const st = shc.state;
    st.n = 0; st.h = 0; st.dirty = false;
    shc_walk(scn, st);
    let dirty = st.dirty || st.n !== shc.n || st.h !== shc.h;
    shc.n = st.n;
    shc.h = st.h;
    for (const L of lights) if (shc_light(L)) dirty = true;
    const es = typeof ent_sec !== "undefined" && ent_sec ? ent_sec : null;
    const sec = (es && es.on ? es.axis + ":" + es.v : "-") + (renderer.localClippingEnabled ? "+" : "");
    if (sec !== shc.sec) { shc.sec = sec; dirty = true; }
    // a change is drawn twice, on its own frame and the next: state that settles a frame late (a material's program, its clipping set from
    // the section) is in the map too
    if (dirty) shc.again = 1;
    else if (shc.again > 0) { shc.again--; dirty = true; }
    if (!dirty && !shc.force) return;
    shc.force = false;
    shc.draws++;
    return shc_render.call(this, lights, scn, cam);
  };
  renderer.domElement.addEventListener("webglcontextrestored", () => { shc.force = true; });
  // WEBGL_LOST_441 (the user 25.11.2026: black screens in the water-drawing celebration, the lighting of the lamps and the morning service,
  // gone after a refresh): when the graphics context is lost (the system took it back - memory, a sleeping display), three.js waits for it
  // to come back. Then the shadows are drawn again (above) and the frame redrawn. If it has not come back in 4 seconds, a notice over the
  // model says so plainly, with a button that reloads the plugin - instead of a black screen with nothing to say why
  {
    let lostT = 0, note = null;
    const hideNote = () => { if (note) { note.remove(); note = null; } };
    renderer.domElement.addEventListener("webglcontextlost", (ev) => {
      try { ev.preventDefault(); } catch (_) {}
      const my = ++lostT;
      setTimeout(() => {
        if (my !== lostT || note) return;
        try {
          note = document.createElement("div");
          note.id = "tm-gl-lost";
          note.setAttribute("role", "alert");
          note.style.cssText = "position:fixed;inset:0;display:flex;align-items:center;justify-content:center;z-index:99999;background:rgba(10,8,6,.82);color:#f3e9d2;font:1.05rem/1.6 inherit;direction:rtl;text-align:center";
          note.innerHTML = '<div style="max-width:28rem;padding:1.4rem;border:1px solid #c9a24a;border-radius:.6rem;background:#1c1712">התצוגה נעצרה, כי המחשב לקח בחזרה את משאבי הגרפיקה (למשל, אחרי שינה או כשהזיכרון מלא).<br>אפשר לטעון את התוסף מחדש, והכול יחזור לעבוד.<br><button type="button" style="margin-top:.9rem;padding:.4rem 1.2rem;font:inherit;cursor:pointer">טען מחדש</button></div>';
          note.querySelector("button").addEventListener("click", () => { try { location.reload(); } catch (_) {} });
          document.body.appendChild(note);
        } catch (_) {}
      }, 4000);
    });
    // PMREM_RESTORE_R11 (issue #2 R11): the environment's light is drawn on the graphics card, and a lost context loses it - after the
    // return the model was lit without it (dull, the gold flat). It is baked again, the same room, into the SAME target and texture (the
    // night demonstrations keep that texture and give it back at their end), then the frame is redrawn
    const rebakeEnv = () => {
      let room = null, pm = null;
      try {
        room = new RoomEnvironment();
        room.position.y = 0;
        room.traverse((o) => { if (o.isPointLight) o.intensity = 5; });
        pm = new PMREMGenerator(renderer);
        pm._allocateTarget = () => ent_envRT;
        pm.fromScene(room, 0.04);
        ent_envRestored++;
      } catch (e) { console.warn("[gl] environment:", e && e.message); }
      try { if (room) { room.traverse((o) => { if (o.isInstancedMesh) o.dispose(); }); room.dispose(); } if (pm) pm.dispose(); } catch (_) {}
    };
    renderer.domElement.addEventListener("webglcontextrestored", () => { lostT++; hideNote(); rebakeEnv(); try { if (ctx && typeof ctx.requestRender === "function") ctx.requestRender(); } catch (_) {} });
  }
  var camera = new PerspectiveCamera(48, viewWH[0] / viewWH[1], 0.5, 6e3);
  camera.position.set(430, 190, 240);
  //@@slot after-camera-note
  var ent_hq = HQ_make(renderer, scene, camera, { pre: (on) => { shc.skip = on; } });
  // 1.0.1-H: the controls are built by a function so that they can be rebuilt (OrbitControls keeps its drag deltas in a closure: once a
  // NaN gets in - a drag while the canvas had no height - update() re-applies it forever; see the guard in the animation loop)
  var controls = null;
  var ENT_MIN_POLAR = 0.2;   // 1.9.2 / 1.3.4: the steepest view from above (see makeControls)
  function makeControls(target) {
    const c = new OrbitControls(camera, renderer.domElement);
    c.target.copy(target || new Vector3(0, 30, 0));
    c.enableDamping = true;
    c.dampingFactor = 0.06;
    // 1.0.2 (M): free below the target's level too (was PI * 0.495: the eye never went below the target - the user could not look up under a base or down
    // between the bread stacks); the floor under the eye is the limit now, set every frame by ent_floorStep. PI - 0.06: never at the nadir, as minPolarAngle
    c.maxPolarAngle = Math.PI - 0.03;   // 1.2.0: free (the floor under the target is the limit, guardCamera)
    // 1.0.1-H: the camera never reaches the zenith (OrbitControls "sticks" at the pole: a horizontal drag there only spins the view)
    // 1.9.2 / 1.3.4 (the user, with two recordings: "בעיית גלילה מטורפת... לא מצליח לגלול 360 נורמלי, עף לכל הכיוונים"): never straight down.
    // Near the zenith a sideways drag only spins the picture round the target, and a drag on a slant tilts and spins at once; 11.5
    // degrees from the vertical still reads as a view from above, and a drag then circles round the thing like a drone (flyTo tilts
    // a flight's end to it, so the first frame does not jump)
    c.minPolarAngle = ENT_MIN_POLAR;
    // 1.0.1-K: never closer than 2 amot to the target (the same floor as the UI's zoom buttons); with the DPR fix in 00-lib.js a wheel
    // notch can no longer put the camera ON the target (r160's default minDistance 0 allowed it)
    c.minDistance = 0.3;   // 1.2.0: as close as one likes
    // 1.0.1-L (L.87): 2200 -> 1400: the whole site still fills the view from there; further out it is a speck, and a right-button drag there jumped 2.4 amot a pixel
    c.maxDistance = 1400;
    // 1.0.1-L (FIXES L.49, the user: "מהירות הסיבוב במודל 360 הוא מהיר מדי כברירת מחדל - האט אותו"): 0.9 -> 0.5, a drag across the whole
    // canvas now turns the view about half as far (the nav buttons and the arrow keys are slowed in 70-ui.js; "סיבוב איטי" is unchanged)
    c.rotateSpeed = 0.5;
    c.zoomToCursor = false;
    // 1.0.1-K: no c.listenToKeyEvents(window) any more - its plain arrows PANNED and it preventDefault-ed every arrow key in the window
    // (the side panel could not be scrolled with the keys). The arrow keys are handled by 70-ui.js (they turn the view like the nav
    // buttons, and never while the focus is in the panel, the presentation box or a form field).
    if (controls) {
      // keep the user's toggles (auto-rotate) and the fade state of the old instance
      c.autoRotate = controls.autoRotate;
      c.autoRotateSpeed = controls.autoRotateSpeed;
      try { controls.dispose(); } catch (_) {}
    }
    c.addEventListener("end", () => { if (!cam_drag) cam_decide(); });   // 1.2.0: the mode after every drag / pinch
    controls = c;
    if (ctx) ctx.controls = c;
    return c;
  }
  var ctx = null;
  makeControls(new Vector3(0, 30, 0));
  // 1.0.1-L (Part 7, U1, the user: "יש קטע שא\"א לראות 360 מעלות במקום קטן כגון קה\"ק"): the orbit turned the camera round a target inside a small room, so a drag pushed
  // it through the walls and it could never look up. Indoors, or very near the target, a drag now turns the view round the camera's own place: while the button is down the
  // target stands 0.05 amah before the camera (the same OrbitControls, so the same feel), the polar limit opens to look up and down, and on release the target goes back to
  // its distance along the new direction, so the wheel and the pills go on as before. Outdoors nothing changes.
  // 1.0.2 (the user: "שפר את ה-360 בכל התוסף"; the proposal he accepted): "indoors" is now EVERY roofed space - the heichal, the devir, the ulam, the side chambers, the
  // palace's halls (the forest house, the throne hall, the halls of judgement): there a drag turns the view round the place where one stands, a full 360 (1.0.1-L did it only
  // in a room with walls on all sides near, and orbited the target in the larger halls - ent_slide, gone now); the nav buttons and the keys follow (70-ui.js asks
  // ctx.camIndoors), and so does "סיבוב איטי" (ent_controlsUpdate). Outside a drag orbits the target as before. Roofed = a ceiling within 60 amot straight above the camera and
  // walls on 3 of the 4 sides within 60, or on all 4 within 30 (model choice, as 1.0.1-L); the parts that the on-model buttons remove (the house's south wall and roof, the
  // chambers' walls, the ulam's front and roof, the forest house's boards) still count, so that opening the house does not turn the inside of the heichal into "outside".
  // And the camera never goes into a wall, anywhere (ent_wallStep, below).
  // 1.0.2 (M): the open polar limit (was PI * 0.495, the old orbit's; ent_floorStep closes it to the floor under the eye, outside a drag in place)
  // ===== 1.2.0: the camera - ONE controller in two modes. Replaces the 1.0.2-1.0.5 patches (ent_look, ent_wall*, ent_floor*, ent_pass*,
  // ent_controlsUpdate), which fought each other every frame (the user: "טלאי על טלאי"). The user's rule: every exhibit from every
  // height and every distance - so there are NO wall or floor stops any more; what is between the eye and the target goes see-through
  // (the fade loop of 70-ui.js: ctx.camPass / ctx.camPassHit below).
  //   "orbit": OrbitControls round the target - outside, and inside round a thing one flew to or walked up to (closer than CAM_NEAR).
  //   "look":  in a roofed space with a far target (a hall seen from inside) a drag turns the eye in place (cam_lookDrag: OrbitControls
  //            is paused for the drag, then resumed with the target set along the new view direction, on the thing it meets); the wheel,
  //            unchanged, dollies toward the target = walks forward and back.
  // The mode is decided by cam_decide - when a flight ends, a drag ends (OrbitControls "end", the look drag's end), ~0.4 s after the last
  // wheel or lift - never every frame. The only limits left: the view's radius (ent_clampView), the floor under the TARGET (the eye stays
  // 0.35 over it: under it there is nothing to see), the ground (never under the world), minDistance 0.3.
  var ENT_POLAR = Math.PI - 0.03;
  var CAM_NEAR = 18;   // a target closer than this is "a thing" one orbits, even under a roof (1.0.5's ENT_ORBIT_NEAR)
  var CAM_DOWN = new Vector3(0, -1, 0);
  // CAM_219 (2.0.19; the user, 18.11.2026: "יש בעיה במצלמה עדיין קיימת... זה בעיה באנימציות, זה בעיה בכפתורים, בעיה בהרבה דברים";
  // found by a code audit of both houses and a browser sweep):
  // (1) the polar limit follows the mode (cam_polarFit): in "look" and in walk mode the view may go down to 0.03 from the nadir - as the
  //     look drag and the walk mode's mouse always let it - and OrbitControls' 0.2 (ENT_MIN_POLAR) is the limit of "orbit" only. Until
  //     2.0.18 a look drag steeply down was undone on release by update()'s clamp (the eye jumped up to 3.7 amot, the view turned ~10
  //     degrees), and in walk mode the eye slid back and sank every frame. A pose past the limit of a new mode is fitted by turning the
  //     VIEW (the target moves, the eye stays).
  // (2) a flight is the flight's alone: no controls.update() on its in-between poses (update()'s clamp spun the picture where a flight
  //     passed over its target - 314 pairs of this house's views), OrbitControls' leftover glide is cleared when it starts and when it
  //     lands (cam_killInertia), and a press, a wheel turn or a key on the model ENDS it where it is (cam_flyStop): until now a drag in a
  //     flight was eaten, and its rest went on after the landing.
  // (3) the near plane follows the distance to the target (cam_nearStep): a vessel seen from 0.3 (the + button, a pinch) is not cut.
  // (4) walk mode climbs and descends with the floors (cam_walkFloor); (5) the mode of a wheel / walk / lift that just ended is decided
  //     at the press, not 0.4 s later; (6) a pinch under a roof pinches (PINCH_219).
  var CAM_LOOK_MIN = 0.03;
  var cam = { mode: "orbit", inside: true, lookLock: false, roofed: false, floorY: -Infinity, decideAt: 0, ray: null, n: new Vector3(), tmp: new Vector3(), s: new Spherical(), dirs: [new Vector3(1, 0, 0), new Vector3(-1, 0, 0), new Vector3(0, 0, 1), new Vector3(0, 0, -1)], up: new Vector3(0, 1, 0) };
  var ent_look = cam;   // (the name the roofed test below uses for its ray and directions)
  var ent_sol = { t: -1e9, all: [], roof: [], floor: [], door: [], walkOnly: [], doorBox: null };
  //@@include raycast-bounds
  function ent_solids(withCut) {
    const now = performance.now();
    if (now - ent_sol.t > 1000) {
      ent_sol.t = now;
      const all = [], roof = [], floor = [], door = [], walkOnly = [], cut = new Set();
      for (const k of ["cutaway", "yatziaCut", "ulamCut", "forestBoardsCut"]) {
        const list = ctx && ctx[k];
        if (Array.isArray(list)) for (const m of list) if (m) cut.add(m);
      }
      const walk = (o, off, dr) => {
        if (o.name === "tm-kk-cloud" || o.name === "tm-measure") return;
        if (o.userData && o.userData.noPickTree) return;   // NOPICK_TREE_470: a demonstration's figures and props, all of them (Second Temple: the morning order's world)
        if (o.visible === false) {
          if (!cut.has(o)) return;
          off = true;   // removed by its button: a roof / a wall all the same, for the roofed test only
        }
        // WALK_DOOR_480 (the user, 1.12.2026 23:28, with a picture of the walker face to a shut door of a chamber: "נתקע מול הפתח, מצב הליכה
        // ... תפעיל משהו שהוא יוכל לצאת מכל לשכה, מכל דלת. לא מקיר, מכל דלת"): a door's leaf and its hardware - userData.walkDoor on the
        // leaf, on its hinge or on the doors' group, set where each house builds them (the gates, the chambers, the heichal, the ulam, the
        // wickets, the doorways' parochot) - is no wall and no floor for the walker, open or shut: it stays out of the walker's list
        // (ent_solids("floor"): ent_walkWall, ent_walkerFloor, ent_walkerClimb) and goes to ent_sol.door. The camera's lists, the pick and
        // the demonstrations keep it as before. The walls round the doorway, its lintel and its threshold are not doors - they stay
        if (o.userData && o.userData.walkDoor) dr = true;
        // WALK_CITY_N7 (fix-n7, 24.11.2026; the user: walk mode in the City of David does not work, and the eye does not rise on the stairs
        // from the Shiloah): the ground, the steps and the stairs of the City of David are noPick (no click, no hover, no camera wall), and so
        // were left out of the walk's floor too - the eye found no floor there and walked level over the slope. A mesh that says
        // userData.walkFloor stays out of every list but the walk's floor (ent_solids("floor")).
        if (o.isMesh && o.userData.noPick && o.userData.walkFloor && !off) {
          const m = Array.isArray(o.material) ? o.material[0] : o.material;
          if (m && m.visible !== false) { floor.push(o); walkOnly.push(o); }   // WALK_EYE_484: walkOnly - these alone
        }
        if (o.isMesh && !o.userData.noPick && !(o.geometry && o.geometry.type === "BoxGeometry" && o.scale.x > 1000)) {
          const m = Array.isArray(o.material) ? o.material[0] : o.material;
          const thin = !!(m && m.transparent && m.opacity < 0.5);
          if (m && m.visible !== false && (!thin || o.userData.fade)) {
            roof.push(o);
            // 1.0.2 (fix): a wall that the fade loop shows see-through is no wall for the camera's move (as in 1.0.1: one zooms through a faded
            // court wall to see inside); it still counts for the roofed test. The house's own walls never fade (1.0.1), so they always stop it.
            // 1.0.4: a building's wall or ceiling (userData.tmPass, 70-ui.js) stays in the list when faded: the floors in its merged mesh still hold the eye, and
            // its walls and ceilings are let through hit by hit (ent_wallHit, ent_passSurf)
            if (!off && (!thin || o.userData.tmPass)) all.push(o);
            // WALK_FLOOR_A2 (fix-a2, 22.11.2026; the user: in walk mode "הוא נכנס לתוך המדרגה במקום לטפס עליה"): a wall or a floor that
            // the fade loop shows see-through is still there to stand on - walk mode's floor (ent_solids("floor")) keeps it. Until now
            // a faded mesh left the list, and the eye fell through what it stood on: the altar's top from its ramp (the eye sank into the
            // altar), the threshold of a gate in the wall of the Mount (the eye dropped into the Mount's fill), a court's floor.
            if (!off && (!thin || o.userData.tmPass || o.userData.fade)) (dr ? door : floor).push(o);   // WALK_DOOR_480
          }
        }
        for (const c of o.children) walk(c, off, dr);
      };
      walk(scene, false, false);
      ent_sol.all = all;
      ent_sol.roof = roof;
      ent_sol.floor = floor;
      ent_sol.door = door;
      ent_sol.walkOnly = walkOnly;
      ent_sol.doorBox = null;   // (their boxes, made when first asked for - ent_walkDuck)
    }
    return withCut === "floor" ? ent_sol.floor : withCut === "walkOnly" ? ent_sol.walkOnly : withCut ? ent_sol.roof : ent_sol.all;
  }
  // WALK_DOOR_480: a doorway lower than the walker (a wicket): the ray at his eyes meets its lintel while the one at 1.3 passes under it -
  // where a door stands (the hit within an amah of a door's box, up to two amot over its top), he stoops and goes through. The doors'
  // boxes - one for each of their meshes (each copy of an instanced one) - are made once for each list of the solids (ent_solids)
  function ent_walkDuck(pt) {
    const S = ent_sol;
    if (!S.door.length) return false;
    if (!S.doorBox) {
      const B = [], tmp = new Box3(), m4 = new Matrix4();
      for (const o of S.door) {
        try {
          const g = o.geometry;
          if (!g) continue;
          if (!g.boundingBox) g.computeBoundingBox();
          if (o.isInstancedMesh) {
            for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); B.push(tmp.copy(g.boundingBox).applyMatrix4(m4.premultiply(o.matrixWorld)).clone()); }
          } else B.push(tmp.copy(g.boundingBox).applyMatrix4(o.matrixWorld).clone());
        } catch (_) {}
      }
      S.doorBox = B;
    }
    for (const b of S.doorBox) {
      if (pt.x > b.min.x - 1 && pt.x < b.max.x + 1 && pt.z > b.min.z - 1 && pt.z < b.max.z + 1 && pt.y > b.min.y && pt.y < b.max.y + 2) return true;
    }
    return false;
  }
  function ent_roofed(p) {   // is p under a roof (the test above; 1.0.4: for the camera and for the target)
    let res = false;
    try {
      const ray = ent_look.ray || (ent_look.ray = new Raycaster());
      ray.camera = camera;
      const list = ent_solids(true), hit = (d, far) => { ray.set(p, d); ray.near = 0; ray.far = far; const h = ent_intersect.first(ray, list); return h ? h.distance : Infinity; };
      const walls = ent_look.dirs.map((d) => hit(d, 60));
      const near = walls.filter((w) => w < 60).length, tight = walls.filter((w) => w < 30).length;
      res = (near >= 3 && hit(ent_look.up, 60) < 60) || tight === 4;
    } catch (_) {
    }
    return res;
  }
  function cam_floorY(p, list) {   // the floor under p (a downward ray on the solids), or -Infinity over the void (list: ent_solids("floor") for walk mode)
    try {
      const ray = cam.ray || (cam.ray = new Raycaster());
      ray.camera = camera;
      ray.set(cam.tmp.set(p.x, p.y + 0.3, p.z), CAM_DOWN);
      ray.near = 0;
      ray.far = 500;
      const h = ent_intersect.first(ray, list || ent_solids(false));
      return h ? h.point.y : -Infinity;
    } catch (_) {
      return -Infinity;
    }
  }
  function cam_decide() {   // the mode, the roof and the floor - at the rare moments listed above
    cam.decideAt = 0;
    if (!controls || ent_load.loading) return;
    const p = camera.position, q = controls.target;
    cam.roofed = ent_roofed(p);
    cam.floorY = cam_floorY(q);
    // a look drag locks the mode "look" until the next flight (a drag that turned in place keeps turning in place, whatever the target's
    // distance now); a flight to a near thing (a vessel) gives "orbit"
    //@@slot cam_decide
    if (cam.mode === "look") cam.lookLock = true;
    cam_polarFit();   // CAM_219 (1)
  }
  var cam_pf = { s: new Spherical(), v: new Vector3(), p: new Vector3(), q: new Vector3() };
  function cam_polarFit() {   // CAM_219 (1): the polar limits of the mode; a pose past them is fitted by turning the view - the eye stays
    const c = controls;
    if (!c) return;
    c.minPolarAngle = cam.mode === "look" ? CAM_LOOK_MIN : ENT_MIN_POLAR;
    const v = cam_pf.v.copy(camera.position).sub(c.target);
    if (!(v.lengthSq() > 1e-12)) return;
    const s = cam_pf.s.setFromVector3(v);
    if (s.phi >= c.minPolarAngle - 1e-6 && s.phi <= c.maxPolarAngle + 1e-6) return;
    s.phi = Math.max(c.minPolarAngle, Math.min(c.maxPolarAngle, s.phi));
    c.target.copy(camera.position).sub(v.setFromSpherical(s));
    camera.lookAt(c.target);
  }
  function cam_killInertia() {   // CAM_219 (2): OrbitControls' leftover glide (its deltas are private): one update() with the full factor
    const c = controls;           // spends them, and the pose is put back as it was
    if (!c) return;
    const p = cam_pf.p.copy(camera.position), q = cam_pf.q.copy(c.target), df = c.dampingFactor, ar = c.autoRotate;
    c.dampingFactor = 1;
    c.autoRotate = false;
    try { c.update(); } catch (_) {}
    c.dampingFactor = df;
    c.autoRotate = ar;
    camera.position.copy(p);
    c.target.copy(q);
    camera.lookAt(q);
  }
  function cam_flyStop() {   // CAM_219 (2): the user takes the view in a flight - it ends where it is (ctx.camFlyStop)
    if (!flyAnim) return false;
    flyAnim = null;
    ent_wm.resume = false;   // WALK_PLACE_471
    cam_killInertia();
    cam_decide();
    return true;
  }
  var cam_in = { dir: new Vector3(), walls: [] };
  // KEEP_SAME_441 (issue #2, R2 - "מניעת קרני אילוץ חוזרות בחדר שלא השתנה"): the same eye, the same target, the same list of the solids
  // (ent_solids, made anew every second - a door that turned is in the next one) and the same section as at the last test - the answer is
  // the same, and the ray is not cast again; any move of either, a new list or a new section - tested at once
  function cam_keepInside(p, q) {
    const K = cam_in.k || (cam_in.k = { p: new Vector3(1e9, 0, 0), q: new Vector3(), t: -1, sec: "" });
    ent_solids(false);
    const sec = ent_sec.on ? ent_sec.axis + ":" + ent_sec.v : "-";
    if (K.t === ent_sol.t && K.sec === sec && K.p.equals(p) && K.q.equals(q)) return;
    cam_keepInside1(p, q);
    K.p.copy(p); K.q.copy(q); K.t = ent_sol.t; K.sec = sec;
  }
  function cam_keepInside1(p, q) {
    try {
      const v = cam_in.dir.copy(p).sub(q), L = v.length();
      if (!(L > 0.6)) return;
      v.multiplyScalar(1 / L);
      const ray = cam.ray || (cam.ray = new Raycaster());
      ray.camera = camera;
      ray.set(q, v);
      ray.near = 0.3;
      ray.far = L;
      // Only the surfaces marked by the wall-fade system can constrain this orbit.
      // Filtering after raycasting made every indoor frame intersect the terrain and
      // all props too, although their hits were immediately ignored below.
      const walls = cam_in.walls;
      walls.length = 0;
      for (const o of ent_solids(false)) if (o.userData.tmPass) walls.push(o);
      for (const h of ent_intersect(ray, walls)) {
        if (!h.object.userData.tmPass || h.distance >= L - 0.05) continue;
        // KEEP_CUT_211 (the place of the vessels' chamber, 15.11.2026: the eye looks down into a cell whose ceiling the section has cut
        // away - and the ceiling, which no one sees, still drew the eye down to a span from the shelves): a surface that stands in the
        // half that the section removed (ent_sec: the side of the larger coordinate) is not there - it holds no eye
        if (ent_sec.on) { const hp = h.point, c = ent_sec.axis === "x" ? hp.x : ent_sec.axis === "y" ? hp.y : hp.z; if (c > ent_sec.v + 0.02) continue; }
        // KEEP_NEAR_211 (the user, 15.11.2026, the lambs' chamber: the eye landed a third of an amah from the floor and all one saw was
        // a blank surface - the straw, a flat sheet 0.4 over the target, was taken for a ceiling): a surface that stands this close to
        // the target is the thing one looks at or what it lies on, not a wall of its room - and an eye drawn to less than 1.5 from the
        // target sees nothing; and a low flat thing whose top is within 2 over the target (a floor's covering, a table's top) is no ceiling
        if (h.distance < 1.8) continue;
        try {
          const o = h.object, bb = cam_in.bb || (cam_in.bb = new Box3());
          if (o.isInstancedMesh) { if (!o.boundingBox && typeof o.computeBoundingBox === "function") o.computeBoundingBox(); if (o.boundingBox) bb.copy(o.boundingBox); else bb.makeEmpty(); }
          else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bb.copy(o.geometry.boundingBox); }
          if (!bb.isEmpty()) { bb.applyMatrix4(o.matrixWorld); if (bb.max.y - bb.min.y < 0.6 && bb.max.y < q.y + 2) continue; }
        } catch (_) {}
        p.copy(q).addScaledVector(v, Math.max(0.3, h.distance - 0.3));
        return;
      }
    } catch (_) {
    }
  }
  function cam_decideSoon(ms) { cam.decideAt = performance.now() + (ms || 400); }
  function cam_indoors() { return cam.mode === "look"; }   // ctx.camIndoors: 70-ui.js's nav buttons and keys turn in place
  // MERGE_WALLS_480 (the user, 2.12.2026 07:12: "למה אני צריך 2 מתגים?" - the panel's "מעבר דרך קירות (שקופים)" and the bar's "קירות
  // שקופים"): one control. Indoors the eye stays in the room while it orbits a vessel unless the walls tool is on "גם קירות הבניין"
  // (fadeState on and hide) - then it may pass the room's walls, which go see-through (until now the panel's own row, cam.inside)
  function cam_inRoom() { const fs = ctx && ctx.shared && ctx.shared.fadeState; return !(fs && fs.on && fs.hide); }
  function cam_pass() {   // ctx.camPass: with "גם קירות הבניין" (MERGE_WALLS_480), indoors the fade loop lets the eye see through the building surfaces between it and
    // the target; in the default (the eye stays in the room) nothing is faded - the curtain stays a curtain and the cloud stays in the devir (1.2.1, the user)
    if (cam_inRoom() || !cam.roofed || flyAnim || ent_load.loading || !controls) return false;
    const fs = ctx && ctx.shared && ctx.shared.fadeState;
    return !(fs && fs.on === false);
  }
  function cam_passHit(x, dir) {   // ctx.camPassHit: a building's wall or ceiling (userData.tmPass) - not a floor at or under the target
    const o = x && x.object;
    if (!o || !o.userData.tmPass) return false;
    const n = cam.n;
    if (x.face) n.copy(x.face.normal).transformDirection(o.matrixWorld);
    else n.copy(dir).negate();
    if (n.dot(dir) > 0) n.negate();
    return !(n.y > 0.7 && x.point.y <= controls.target.y + 0.3);
  }
  // the look drag (mode "look"): OrbitControls is disabled for its duration (its own pointerdown returns at once), the eye turns in place
  var cam_drag = null;
  function cam_lookEnd() {
    if (!cam_drag) return;
    const d0 = cam_drag.d;
    cam_drag = null;
    if (!controls) return;
    controls.enabled = true;
    // the target: along the view, on the first thing the view meets (a wall, a vessel), else at the old distance
    const v = cam.tmp.copy(controls.target).sub(camera.position);
    let d = Math.max(1, d0);
    if (v.lengthSq() > 0) {
      v.normalize();
      try {
        const ray = cam.ray || (cam.ray = new Raycaster());
        ray.camera = camera;
        ray.set(camera.position, v);
        ray.near = 0.5;
        ray.far = d;
        const h = ent_intersect.first(ray, ent_solids(false));
        if (h) d = Math.max(1, h.distance - 0.5);
      } catch (_) {
      }
      controls.target.copy(camera.position).addScaledVector(v, d);
    }
    controls.update();
    cam_decide();
  }
  {
    const el = renderer.domElement;
    el.addEventListener("pointerdown", (e) => {
      if (e.__tmSynthetic) return;   // PINCH_219: the first finger, handed to OrbitControls below
      if (cam_drag) {
        if (e.pointerId !== cam_drag.id) {
          // a second finger: a pinch. PINCH_219 (the audit: under a roof a pinch shook the view instead of zooming): the first finger
          // was the look drag's and OrbitControls never saw it, so with the second alone it TURNED the view. The first is handed over
          // now (a synthetic press at its last place), and OrbitControls holds both fingers: a pinch.
          const first = cam_drag;
          cam_lookEnd();
          if (e.pointerType === "touch" && controls && controls.enabled !== false) {
            try {
              const ev = new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerId: first.id, pointerType: "touch", isPrimary: true,
                clientX: first.x, clientY: first.y, button: 0, buttons: 1 });
              ev.__tmSynthetic = true;
              el.dispatchEvent(ev);
            } catch (_) {}
          }
        }
        return;
      }
      if (flyAnim) cam_flyStop();             // CAM_219 (2): a press in a flight ends it - what follows is the user's
      else if (cam.decideAt) cam_decide();    // CAM_219 (5): the mode of a wheel / walk / lift that just ended, now
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || !controls || controls.enabled === false || flyAnim || ent_load.loading) return;
      if (cam.mode !== "look") return;
      cam_drag = { id: e.pointerId, x: e.clientX, y: e.clientY, d: camera.position.distanceTo(controls.target) };
      cam.s.setFromVector3(cam.tmp.copy(controls.target).sub(camera.position));
      if (!(cam.s.radius > 0)) cam.s.radius = 10;
      controls.enabled = false;
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
    }, true);
    el.addEventListener("pointermove", (e) => {
      const D = cam_drag;
      if (!D || e.pointerId !== D.id) return;
      const dx = e.clientX - D.x, dy = e.clientY - D.y;
      D.x = e.clientX;
      D.y = e.clientY;
      const k = 2 * Math.PI / Math.max(200, viewWH[1] || el.clientHeight || 800) * 0.5;   // OrbitControls' rotateSpeed 0.5, the same feel
      cam.s.theta -= dx * k;
      cam.s.phi = Math.max(0.03, Math.min(ENT_POLAR, cam.s.phi + dy * k));
      controls.target.copy(camera.position).add(cam.tmp.setFromSpherical(cam.s));
      camera.lookAt(controls.target);
    }, true);
    const end = (e) => { if (cam_drag && (!e || e.pointerId === cam_drag.id)) cam_lookEnd(); };
    el.addEventListener("pointerup", end, true);
    el.addEventListener("pointercancel", end, true);
    window.addEventListener("pointerup", end, true);
    window.addEventListener("pointercancel", end, true);
    window.addEventListener("blur", () => cam_lookEnd());
    el.addEventListener("wheel", () => {
      if (flyAnim && !ent_load.loading) cam_flyStop();   // CAM_219 (2): the wheel in a flight ends it (registered before wheelZoom's listener: the zoom then applies)
      if (!cam_drag) cam_decideSoon(400);
    }, { capture: true, passive: true });
  }
  var ent_turn = { v: new Vector3(), s: new Spherical() };
  function cam_update() {   // controls.update(), and "סיבוב איטי" in place in mode "look"
    const c = controls;
    if (cam_drag) return;   // the look drag moves the camera itself
    if (flyAnim) {   // CAM_219 (2): a flight's pose is the flight's - no limits, no glide on its way (only aimed, as update() would)
      camera.lookAt(c.target);
      return;
    }
    const inPlace = c.autoRotate && !flyAnim && cam.mode === "look";
    if (inPlace) c.autoRotate = false;
    try {
      c.update();
    } finally {
      if (inPlace) c.autoRotate = true;
    }
    if (inPlace) {
      const v = ent_turn.v.copy(c.target).sub(camera.position), s = ent_turn.s;
      if (v.lengthSq() > 0) {
        s.setFromVector3(v);
        s.theta -= 2 * Math.PI / 60 / 60 * c.autoRotateSpeed;
        v.setFromSpherical(s);
        c.target.copy(camera.position).add(v);
        camera.lookAt(c.target);
      }
    }
  }
  // the eye's height (1.0.2 M): ArrowUp / ArrowDown, PageUp / PageDown (liftKeys below) and Shift + wheel (ent_liftWheel) raise and lower
  // the eye and the target together; the floor under the target is the only lower limit (cam.floorY), the view's yMax the upper
  var ENT_LIFT_EASE = 120, ENT_LIFT_TAP = 160, ENT_LIFT_NOTCH = 0.3, ENT_LIFT_TOP = 400;
  var ent_lift = { up: false, down: false, upTo: 0, downTo: 0, v: 0, pending: 0 };
  function ent_liftSpeed() { return Math.max(2.5, Math.min(40, camera.position.distanceTo(controls.target) * 0.3)); }
  function ent_liftWheel(px) {   // px > 0: down (the wheel turned toward the user, as a page scrolls down)
    const sp = ent_liftSpeed();
    ent_lift.pending = Math.max(-2 * sp, Math.min(2 * sp, ent_lift.pending - px / 100 * ENT_LIFT_NOTCH * sp));
  }
  function ent_liftStep() {
    const L = ent_lift, p = camera.position, q = controls.target, now = performance.now(), dt = Math.min(50, ent_view.dt);
    if (flyAnim || ent_load.loading || cam_drag) {
      L.v = 0;
      L.pending = 0;
      return;
    }
    const dir = (L.up || now < L.upTo ? 1 : 0) - (L.down || now < L.downTo ? 1 : 0);
    L.v += (dir * ent_liftSpeed() - L.v) * (1 - Math.exp(-dt / ENT_LIFT_EASE));
    if (!dir && Math.abs(L.v) < 0.02) L.v = 0;
    let dy = L.v * dt / 1000;
    if (L.pending) {
      const s = Math.abs(L.pending) < 0.005 ? L.pending : L.pending * Math.max(0.35, 1 - Math.exp(-dt / 40));
      dy += s;
      L.pending -= s;
    }
    if (!dy) return;
    const lo = Math.max(isFinite(cam.floorY) ? cam.floorY + 0.35 : -Infinity, p.y + ent_view.yMin - q.y);
    const hi = Math.min(ENT_LIFT_TOP, p.y + ent_view.yMax - q.y);
    const y1 = Math.min(Math.max(p.y + dy, Math.min(lo, p.y)), Math.max(hi, p.y));   // never pushed: a limit only stops the move toward it
    const d = y1 - p.y;
    if (Math.abs(d) < Math.abs(dy) - 1e-9) {   // at a limit: the rest is dropped, and the held key's speed with it
      L.pending = 0;
      L.v = 0;
    }
    p.y += d;
    q.y += d;
    cam_decideSoon(500);
  }
  // 1.2.2 (the user: "טיול כעין הליכה עם חיצים"): ArrowUp / ArrowDown WALK - the eye and the target move together along the view's horizontal
  // direction (PageUp / PageDown keep the eye's height; Shift + arrows the tilt, 70-ui.js; the left and right arrows turn). The pace grows
  // with the distance of the view (a hall: ~10 amot a second; the mount from afar: faster).
  var ent_walk = { fwd: false, back: false, left: false, right: false, fwdTo: 0, backTo: 0, v: 0, vs: 0, dir: new Vector3(), side: new Vector3() };
  function ent_walkSpeed() { return Math.max(9, Math.min(80, camera.position.distanceTo(controls.target) * 0.35)); }
  // WALK_WALL_441: the wall test of walk mode (see ent_walkStep); d, the level step, is cut to what the walls let through
  function ent_walkWall(p, d) {
    const W = ent_walk, len = d.length();
    if (len < 1e-6) return;
    const u = W.u || (W.u = new Vector3()), o = W.o || (W.o = new Vector3()), n = W.n || (W.n = new Vector3()), ray = W.ray || (W.ray = new Raycaster());
    const list = ent_solids("floor"), fy = Number.isFinite(cam_wf.fy) ? cam_wf.fy : p.y - ent_wm.eye;
    const wall = (dx, dz, l) => {   // the first wall along (dx, dz) within l and a body's width, or null
      u.set(dx, 0, dz).divideScalar(l);
      for (const h of [1.3, Math.max(1.3, p.y - fy - 0.2)]) {
        ray.near = 0;
        ray.far = l + 0.33;
        ray.set(o.set(p.x, fy + h, p.z), u);
        let hit = null;
        try { hit = ent_intersect.first(ray, list); } catch (_) { hit = null; }
        if (!hit) continue;
        // the floor before the face: a ray down from the hit's height, a hair before the face; within 1.2 under the hit it is a step
        const y = hit.point.y, hx = hit.point.x - u.x * 0.05, hz = hit.point.z - u.z * 0.05;
        ray.far = 400;
        ray.set(o.set(hx, y + 0.01, hz), CAM_DOWN);
        let f = null;
        try { f = ent_intersect.first(ray, list); } catch (_) { f = null; }
        if (f && y - f.point.y <= 1.2) continue;
        if (h > 1.3 && ent_walkDuck(hit.point)) continue;   // WALK_DOOR_480: under the lintel of a low doorway (the ray at 1.3 passed)
        return hit;
      }
      return null;
    };
    const hit = wall(d.x, d.z, len);
    if (!hit) return;
    // along the wall: the step less its part into the wall's face
    if (hit.face) n.copy(hit.face.normal).transformDirection(hit.object.matrixWorld); else n.set(-u.x, 0, -u.z);
    n.y = 0;
    const nl = n.length();
    d.set(0, 0, 0);
    if (nl < 0.3) return;
    n.divideScalar(nl);
    const sx = (u.x - n.x * (u.x * n.x + u.z * n.z)) * len, sz = (u.z - n.z * (u.x * n.x + u.z * n.z)) * len, sl = Math.hypot(sx, sz);
    if (sl < len * 0.15 || wall(sx, sz, sl)) return;
    d.set(sx, 0, sz);
  }
  function ent_walkStep() {
    const W = ent_walk, now = performance.now(), dt = Math.min(50, ent_view.dt);
    if (flyAnim || ent_load.loading || cam_drag) { W.v = 0; return; }
    const dir = (W.fwd || now < W.fwdTo ? 1 : 0) - (W.back || now < W.backTo ? 1 : 0);
    //@@slot ent_walkStep.sd
    const ease = 1 - Math.exp(-dt / ENT_LIFT_EASE);
    W.v += (dir * ent_walkSpeed() - W.v) * ease;
    W.vs += (sd * ent_walkSpeed() * 0.8 - W.vs) * ease;
    if (!dir && Math.abs(W.v) < 0.02) W.v = 0;
    if (!sd && Math.abs(W.vs) < 0.02) W.vs = 0;
    if (!W.v && !W.vs) {
      // WALK_SETTLE_A2 (fix-a2): standing, the eye finishes the climb or the descent it began - a tap of a key or a notch of the wheel on
      // a stair stopped it short of its height, and the next walk took that lower height afresh (CAM_219 (4)), so tap after tap up a
      // stair the eye sank into the steps. Its height over the floor is now taken afresh only when something else moved the eye (a lift,
      // a flight, a place - cam_walkFloor).
      if (ent_wm.on) cam_walkFloor(dt, true);
      return;
    }
    const p = camera.position, q = controls.target, d = W.dir.copy(q).sub(p);
    d.y = 0;
    if (d.lengthSq() < 1e-6) return;
    d.normalize();
    W.side.set(-d.z, 0, d.x).multiplyScalar(W.vs * dt / 1000);   // the right-hand side of the view
    d.multiplyScalar(W.v * dt / 1000).add(W.side);
    // WALK_WALL_441 (the user 25.11.2026: "מצב הליכה נכנס בתוך המדרגות במקום לעלות עליהם", at the stairs of the court's gates on the
    // north - walking from the chel toward a gate, the eye went into the landing before it, 13.5 amot high, and on under the court's
    // floor; walk mode had no walls): in walk mode a face across the way is a wall if it stands more than 1.2 over the floor before it (the
    // rule cam_walkFloor climbs by) - two level rays along the step, at 1.3 over the floor and at the eye's height, a body's width (a third
    // of an amah) beyond the step. A wall turns the step along it (one walks along a wall), and stops it if the way along is barred too.
    // A step of a stair (half an amah) and a ramp are climbed as before; the figures are not in the list (noPick).
    if (ent_wm.on) ent_walkWall(p, d);
    p.add(d);
    q.add(d);
    if (ent_wm.on) cam_walkFloor(dt);   // CAM_219 (4)
    cam_decideSoon(400);
  }
  // CAM_219 (4) (the audit: walk mode set the eye 3 amot over the floor once, when it began, and then walked level - from the court into
  // the house the eye went into the higher floor, or popped up later with the view tilted down): while one walks, the eye keeps its height
  // over the floor under it - the height it had when the walk began (3 amot, unless PageUp / PageDown changed it) - eased, a step or a
  // stair climbed and a drop descended in about a third of a second. The floor is found by a ray down from a knee's height over the feet
  // (a ledge higher than 1.2 is a wall, not a step); a new ray every 90 ms or half an amah, the easing every frame.
  // WALK_STAIRS_306 (a report sent on to the user, 20.11.2026: walking in the women's court up to the steps of Nikanor's gate, the view
  // went into the steps instead of climbing them): the ray went down from a knee over the eye's eased feet, which on a stair at a walking
  // pace lag the floor by about an amah - the knee fell under the next step's face, the ray began inside the stairs and found the floor
  // under them. Now the floor is followed along the way walked since the last ray, a third of an amah at a time, each ray from a knee over
  // the floor found before it: a stair under a knee is climbed at any pace, a ledge higher than 1.2 is still a wall. Up eases in 60 ms,
  // down in 110.
  // WALK_FLOOR_A2 (fix-a2, 22.11.2026; the user, of walk mode: "הוא נכנס לתוך המדרגה במקום לטפס עליה"; a sweep of every rise in both
  // houses, walking with the model's own loop): (1) the floor is looked for in ent_solids("floor") - the faded walls and floors too (see
  // ent_solids); (2) climbing, the eye is never more than WALK_LAG below its height over the floor - with a far target the walk is fast
  // (ent_walkSpeed: up to 28 amot a second at 80), and the 60 ms easing left the eye an amah and a half under its height on the fifteen
  // steps; (3) standing, the eye settles (WALK_SETTLE_A2, ent_walkStep); the height over the floor is taken afresh only when something
  // else moved the eye since the last step (F.y: its height after the last step); (4) the wheel and the + / − buttons and keys walk too
  // (ent_walkNudge) - until now they flew the eye straight to the point under the cursor, down into the steps.
  var WALK_LAG = 0.4;
  var cam_wf = { h: NaN, rayAt: -1e9, x: NaN, z: NaN, fy: NaN, y: NaN, o: new Vector3() };
  function cam_walkFloor(dt, standing) {
    const p = camera.position, q = controls.target, F = cam_wf, now = performance.now();
    if (Number.isFinite(F.h) && (!Number.isFinite(F.y) || Math.abs(p.y - F.y) > 0.02 || (standing && Number.isFinite(F.x) && Math.hypot(p.x - F.x, p.z - F.z) > 0.6))) F.h = NaN;   // moved by something else
    if (!Number.isFinite(F.h)) {   // a new walk: its height over the floor is taken afresh
      if (standing) return;
      F.rayAt = -1e9;
      F.x = NaN;
    }
    const moved = Number.isFinite(F.x) ? Math.hypot(p.x - F.x, p.z - F.z) : 0;
    if (standing ? moved > 0.01 : (now - F.rayAt >= 90 || moved > 0.3)) {
      F.rayAt = now;
      const ray = cam.ray || (cam.ray = new Raycaster());
      ray.camera = camera;
      ray.near = 0;
      ray.far = 400;
      let solids = ent_solids("floor");   // WALK_FLOOR_A2 (1)
      // WALK_SHARE_441 (issue #2, R6): the up to 24 samples of one step, and the rays a foot before and behind them, all lie within the
      // box from the last sample to the eye (half an amah round it, from the highest start down) - the solids are sorted out for it
      // once, not once a ray
      if (typeof ent_intersect.near === "function") {
        const B = F.box || (F.box = new Box3()), x0 = Number.isFinite(F.x) ? Math.min(F.x, p.x) : p.x, x1 = Number.isFinite(F.x) ? Math.max(F.x, p.x) : p.x;
        const z0 = Number.isFinite(F.z) ? Math.min(F.z, p.z) : p.z, z1 = Number.isFinite(F.z) ? Math.max(F.z, p.z) : p.z;
        const top = Math.max(p.y, Number.isFinite(F.fy) ? F.fy : -Infinity) + 30;
        B.min.set(x0 - 0.5, -1e5, z0 - 0.5); B.max.set(x1 + 0.5, top, z1 + 0.5);
        solids = ent_intersect.near(solids, B);
      }
      const down = (x, z, from) => {
        try {
          ray.set(F.o.set(x, from, z), CAM_DOWN);
          const h = ent_intersect.first(ray, solids);
          return h ? h.point.y : NaN;
        } catch (_) { return NaN; }
      };
      let fy = NaN;
      if (!Number.isFinite(F.x) || !Number.isFinite(F.fy)) {
        fy = down(p.x, p.z, (Number.isFinite(F.h) ? p.y - F.h : p.y - ent_wm.eye) + 1.2);
      } else {
        const n = Math.min(24, Math.max(1, Math.ceil(moved / 0.33)));
        let base = F.fy;
        fy = base;
        const ux = moved > 1e-6 ? (p.x - F.x) / moved : 0, uz = moved > 1e-6 ? (p.z - F.z) / moved : 0;
        for (let i = 1; i <= n; i++) {
          const u = i / n, sx = F.x + (p.x - F.x) * u, sz = F.z + (p.z - F.z) * u;
          let y = down(sx, sz, base + 1.2);
          // WALK_FLOOR_A2 (5): a drop is a drop only if it is wider than a foot - a ray that fell through a hair's gap (the air between
          // the altar and the head of its ramp, "ואויר מעט היה מפסיק") found a floor far below, and every ray after it began under the
          // altar's top, so the eye sank into the altar. Two more rays, a sixth of an amah before and behind, and the highest wins.
          if (Number.isFinite(y) && y < base - 0.6) {
            for (const o of [-0.17, 0.17]) {
              const y2 = down(sx + ux * o, sz + uz * o, base + 1.2);
              if (Number.isFinite(y2) && y2 > y) y = y2;
            }
          }
          if (Number.isFinite(y)) base = fy = y;
        }
      }
      F.x = p.x;
      F.z = p.z;
      F.fy = fy;
      if (!Number.isFinite(F.h) && Number.isFinite(fy)) F.h = Math.max(0.5, p.y - fy);
    }
    if (!Number.isFinite(F.fy) || !Number.isFinite(F.h)) { F.y = p.y; return; }
    const want = F.fy + F.h, dy = want - p.y;
    if (Math.abs(dy) < 0.003) { F.y = p.y; return; }
    let s = dy * (1 - Math.exp(-Math.max(1, dt) / (dy > 0 ? 60 : 110)));
    if (dy > 0 && p.y + s < want - WALK_LAG) s = want - WALK_LAG - p.y;   // WALK_FLOOR_A2 (2)
    p.y += s;
    q.y += s;
    F.y = p.y;
  }
  // WALK_FLOOR_A2 (4): a short walk forward (k > 0) or back - a wheel notch (amt by its size) or a press of + / − (70-ui.js zoomBy)
  // (ZOOM_EASE_NZR: the + / − buttons and keys walk by ent_zbPress now - four amot a press, on while held; this is the wheel's)
  function ent_walkNudge(k, amt) {
    const W = ent_walk, now = performance.now(), a = k > 0 ? "fwdTo" : "backTo", b = k > 0 ? "backTo" : "fwdTo";
    W[b] = 0;
    W[a] = Math.min(now + 900, Math.max(W[a], now) + ENT_LIFT_TAP * (amt > 0 ? amt : 1));
    if (flyAnim) cam_flyStop();
  }
  (function liftKeys() {
    const KEYS = { ArrowUp: 1, PageUp: 1, ArrowDown: -1, PageDown: -1 };
    //@@slot free
    window.addEventListener("keydown", (e) => {
      const f = WK[e.key];
      if (!f || !ent_wm.on || e.ctrlKey || e.altKey || e.metaKey || ent_load.loading || !free(e.target)) return;
      e.preventDefault();
      if (flyAnim) cam_flyStop();   // CAM_219 (2): a key in a flight ends it - the walk is the user's at once
      ent_walk[f] = true;
    }, true);
    window.addEventListener("keyup", (e) => { const f = WK[e.key]; if (f) ent_walk[f] = false; }, true);
    //@@slot free-2
    // ARROWS_441 (the user 25.11.2026: "חץ ללא כטרל גורר עם כטרל מסובב (לכל הכיונים)"; "חץ למעלה ולמטה מקרב ומרחיק (כמו שהיה) עולה ויורד
    // בלחיצה על שיפט"): ArrowLeft / ArrowRight move the eye and the target together sideways (the walk's side step, ent_walkStep - until
    // now they turned the view, which is now Ctrl + arrows, 70-ui.js); ArrowUp / ArrowDown walk forward and back as before; Shift + ArrowUp /
    // ArrowDown lift (as PageUp / PageDown - until now the tilt)
    const SIDE = { ArrowLeft: "left", ArrowRight: "right" };
    window.addEventListener("keydown", (e) => {
      const f = SIDE[e.key];
      if (!f || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || ent_load.loading) return;
      if (!free(document.activeElement) || !free(e.target)) return;
      const cf = document.getElementById("tm-confirm");
      if (cf && cf.style.display === "flex") return;
      e.preventDefault();
      if (flyAnim) cam_flyStop();
      ent_walk[f] = true;
    }, true);
    window.addEventListener("keyup", (e) => { const f = SIDE[e.key]; if (f) ent_walk[f] = false; }, true);
    window.addEventListener("keydown", (e) => {
      const k = KEYS[e.key];
      if (!k || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || ent_load.loading) return;
      if (!free(document.activeElement) || !free(e.target)) return;
      const cf = document.getElementById("tm-confirm");   // the cloud's dialog (70-ui.js) is open: its keys
      if (cf && cf.style.display === "flex") return;
      e.preventDefault();
      if (flyAnim) cam_flyStop();   // CAM_219 (2)
      const walk = e.key.indexOf("Arrow") === 0 && (!e.shiftKey || ent_wm.on);   // 1.2.2: the arrows walk, PageUp / PageDown lift (ARROWS_441: and Shift + the arrows; WALKER_470: in walk mode Shift runs)
      const S = walk ? ent_walk : ent_lift, a = walk ? "fwd" : "up", b = walk ? "back" : "down";
      if (k > 0) {
        S[a] = true;
        if (!e.repeat) S[a + "To"] = performance.now() + ENT_LIFT_TAP;
      } else {
        S[b] = true;
        if (!e.repeat) S[b + "To"] = performance.now() + ENT_LIFT_TAP;
      }
    }, true);
    window.addEventListener("keyup", (e) => {
      const k = KEYS[e.key];
      if (!k) return;
      // ARROWS_441: an arrow let go stops both its walk and its lift (Shift may be let go first)
      if (e.key.indexOf("Arrow") === 0) { if (k > 0) { ent_walk.fwd = false; ent_lift.up = false; } else { ent_walk.back = false; ent_lift.down = false; } }
      else { if (k > 0) ent_lift.up = false; else ent_lift.down = false; }
    }, true);
    window.addEventListener("blur", () => { ent_lift.up = ent_lift.down = false; ent_walk.fwd = ent_walk.back = ent_walk.left = ent_walk.right = false; });
  })();
  //@@slot after-cam_walkFloor-note
  // WALKER_470 (the user, 30.11 - 1.12.2026: "מצב הליכה כולו בכלל לא ברור. מתי הוא מחליט שהוא כן גבוה, למה הוא לא תמיד יורד לרצפה";
  // "כאילו יש אדם שמסתובב ונכנס ויוצא... כמו שיש במשחקים"; "מה שיותר נכון לעבודה ולתוצאה מתוקנת"; "צריך להתאים לVR"): WALK MODE REBUILT.
  // A walker - a man - stands ON THE FLOOR always, his eye 3.3 amot over it (a man of 170 cm in the amah of 48 cm, as the scale figure of
  // the Second House); he climbs a step of up to 1.2 amot, a higher face is a wall (he walks along it - ent_walkWall), and he goes down to
  // any floor below. He starts on the floor under the point the view looks at, facing away from the eye. Two views (the button by the small
  // picture, or V): FROM BEHIND AND ABOVE - the walker seen, and in the corner a small picture of what he sees; and THROUGH HIS EYES. The
  // arrows / W S walk, ← → / A D step aside, Ctrl + ← → / Q E turn; the mouse (or a finger) dragged turns him and lifts or lowers his look;
  // the wheel walks; Shift runs. No pointer lock (it took the cursor from the menus - the user's recording). Until now (CAM_219 (4),
  // WALK_FLOOR_A2) the eye kept whatever height over the floor it had when a walk began, and began on the floor under the EYE - from the
  // first view, on the desert by the mount's wall. The walker's place, floor, eye and heading (ent_wm) are what a VR session stands on.
  // The walker's form, the eye's height and the pace - model choices.
  var ent_wm = { on: false, locked: false, eye: 3.3, view: "third", x: 0, z: 0, fy: 0, ey: 0, yaw: 0, pitch: -0.08, walked: 0,
    fig: null, cone: null, pipCam: null, pipEl: null, drag: null, turnL: false, turnR: false, run: false, legs: null, arms: null, resume: false };
  var WALK_PACE = 6, WALK_RUN = 15, WALK_UP = 1.2;
  var ent_wv = { a: new Vector3(), b: new Vector3(), c: new Vector3(), d: new Vector3() };
  function ent_walkerFloor(x, z, from) { const y = cam_floorY({ x, y: from, z }, ent_solids("floor")); return Number.isFinite(y) ? y : NaN; }
  // WALK_SKY_470 (the check of F-A-7, 1.12.2026: from the place "המזבח" of Beit Sheni he started INSIDE the ramp's body - its floor was
  // looked for from under the ramp's slope, so the court under the ramp was found, and the roofed test sees no roof from within a solid;
  // the eye behind him saw the ramp's side, not him): a floor to start on away from the view's point is open - the first surface down
  // from the sky there is that floor itself (nothing over him: no roof, no ramp, no solid he would stand in) - and not roofed
  function ent_walkOpen(x, y, z) {
    const top = cam_floorY({ x, y: y + 60, z }, ent_solids(true));
    return !(Number.isFinite(top) && top > y + 0.3) && !ent_roofed(new Vector3(x, y + ent_wm.eye, z));
  }
  function ent_walkerFig() {   // a man in a plain robe and a head covering, facing +z; his eye at ent_wm.eye; noPick - no ray, no click
    if (ent_wm.fig) return ent_wm.fig;
    const g = new Group(); g.name = "tm-walker";
    // WALKER_LEVI_471 (the user, 1.12.2026 17:34: "האדם תעשה אותו כדוג' לוי (דמות יפה - לא לכתוב במה חדש)"): the walker is one of the
    // model's own Levites - the people kit's standing figure (shared/frag/people-kit.js, kind "levi": the robe, the face, the beard and
    // the head covering of the Levites by the Shiloach and on the platform), its size a little above theirs (1.57 for their 1.4: his eyes at the walk's 3.3 amot - a man of about 1.70 m);
    // one figure, so its parts do not swing - he sways a little as he walks (ent_walkerStep). The old plain figure only where the kit is not
    let levi = null;
    try { if (typeof tm_people === "function") { tm_people(ctx).crowd(g, [[0, 0, 0]], { y: 0, s: 1.57, pose: "stand", kind: "levi", robe: 0xe9e3d3, tone: () => 2, exact: true, name: "tm-walker-levi" }); levi = g.children.length ? g : null; } } catch (e) { console.warn("[walk] the Levite figure:", e && e.message); levi = null; }
    if (levi) {
      const cone = new Mesh(new ConeGeometry(1.15, 4.2, 24, 1, true), new MeshBasicMaterial({ color: 0xffd25a, transparent: true, opacity: 0.16, depthWrite: false, side: DoubleSide }));
      cone.geometry.translate(0, -2.1, 0); cone.geometry.rotateX(-Math.PI / 2); cone.userData.noPick = true; cone.renderOrder = 6;
      const conePiv = new Group(); conePiv.position.set(0, 3.15, 0.2); conePiv.add(cone); g.add(conePiv);
      ent_wm.fig = g; ent_wm.cone = conePiv; ent_wm.legs = []; ent_wm.arms = [];
      g.userData.noPickTree = true;
      g.traverse((o) => { o.userData.noPick = true; });
      g.visible = false;
      scene.add(g);
      return g;
    }
    const robe = new MeshStandardMaterial({ color: 0xe9e2d0, roughness: 0.85 }), band = new MeshStandardMaterial({ color: 0x3a5f9a, roughness: 0.7 });
    const skin = new MeshStandardMaterial({ color: 0xc89b7b, roughness: 0.8 }), cap = new MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.8 });
    const add = (geo, mat, x, y, z, parent) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.userData.noPick = true; (parent || g).add(m); return m; };
    add(new LatheGeometry([[0.01, 0], [0.62, 0], [0.56, 0.5], [0.46, 1.4], [0.4, 2.2], [0.44, 2.5], [0.3, 2.72], [0.01, 2.74]].map(([r, y]) => new Vector2(r, y)), 20), robe, 0, 0, 0);
    add(new CylinderGeometry(0.43, 0.45, 0.16, 20), band, 0, 1.55, 0);
    add(new CylinderGeometry(0.11, 0.13, 0.22, 12), skin, 0, 2.82, 0);
    add(new SphereGeometry(0.27, 18, 14), skin, 0, 3.13, 0.02);
    add(new SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), cap, 0, 3.2, 0);
    add(new BoxGeometry(0.16, 0.05, 0.05), new MeshStandardMaterial({ color: 0x3b2a20 }), 0, 3.16, 0.25);   // (his eyes: which way he looks)
    const arms = [];
    for (const sx of [-1, 1]) { const piv = new Group(); piv.position.set(sx * 0.5, 2.55, 0); g.add(piv); add(new CylinderGeometry(0.1, 0.12, 1.2, 10), robe, 0, -0.6, 0, piv); add(new SphereGeometry(0.1, 10, 8), skin, 0, -1.25, 0, piv); arms.push(piv); }
    const legs = [];
    for (const sx of [-1, 1]) { const piv = new Group(); piv.position.set(sx * 0.2, 0.55, 0); g.add(piv); add(new BoxGeometry(0.2, 0.12, 0.42), new MeshStandardMaterial({ color: 0x5a3e2a, roughness: 0.9 }), 0, -0.5, 0.08, piv); legs.push(piv); }
    // the way he looks: a faint cone from his eyes (seen from behind and above only)
    const cone = new Mesh(new ConeGeometry(1.15, 4.2, 24, 1, true), new MeshBasicMaterial({ color: 0xffd25a, transparent: true, opacity: 0.16, depthWrite: false, side: DoubleSide }));
    cone.geometry.translate(0, -2.1, 0); cone.geometry.rotateX(-Math.PI / 2); cone.userData.noPick = true; cone.renderOrder = 6;
    const conePiv = new Group(); conePiv.position.set(0, 3.15, 0.2); conePiv.add(cone); g.add(conePiv);
    ent_wm.fig = g; ent_wm.cone = conePiv; ent_wm.legs = legs; ent_wm.arms = arms;
    g.traverse((o) => { o.userData.noPick = true; });
    g.visible = false;
    scene.add(g);
    return g;
  }
  function ent_walkerPip(on) {   // the small picture's frame and its button (the picture itself is drawn by ent_renderFrame)
    let el = ent_wm.pipEl;
    if (!el && on) {
      el = ent_wm.pipEl = document.createElement("div");
      el.id = "tm-walk-pip";
      el.style.cssText = "position:fixed;left:12px;top:56px;z-index:30;border:2px solid rgba(255,210,90,.9);border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.45);pointer-events:none;box-sizing:border-box";
      const cap = document.createElement("div");
      cap.textContent = "מה שהוא רואה";
      cap.style.cssText = "position:absolute;right:6px;top:4px;font:600 12px/1.2 sans-serif;color:#fff;background:rgba(0,0,0,.45);padding:2px 6px;border-radius:5px;direction:rtl";
      el.appendChild(cap);
      const bt = document.createElement("button");
      bt.type = "button"; bt.id = "tm-walk-view";
      bt.style.cssText = "position:absolute;left:6px;bottom:6px;pointer-events:auto;font:600 12px/1.2 sans-serif;padding:4px 8px;border-radius:6px;border:1px solid rgba(255,210,90,.9);background:rgba(30,24,12,.82);color:#ffe9a8;cursor:pointer;direction:rtl";
      bt.addEventListener("click", (e) => { e.stopPropagation(); ent_walkerView(ent_wm.view === "third" ? "first" : "third"); });
      el.appendChild(bt);
      document.body.appendChild(el);
    }
    if (el) { el.style.display = on ? "block" : "none"; ent_walkerPipSize(); }
    // the pad: walk, back and turn by pressing (for a finger, and for whoever prefers it to the keys)
    let pad = ent_wm.padEl;
    if (!pad && on) {
      pad = ent_wm.padEl = document.createElement("div");
      pad.id = "tm-walk-pad";
      pad.style.cssText = "position:fixed;left:12px;bottom:118px;z-index:30;display:grid;grid-template-columns:repeat(3,40px);grid-template-rows:repeat(2,40px);gap:4px;direction:ltr";
      const mk = (txt, col, row, tip, down, up) => {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = txt; b.title = tip;
        b.style.cssText = "grid-column:" + col + ";grid-row:" + row + ";font:600 18px/1 sans-serif;border-radius:8px;border:1px solid rgba(255,210,90,.9);background:rgba(30,24,12,.8);color:#ffe9a8;cursor:pointer;touch-action:none;user-select:none";
        b.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); down(); try { b.setPointerCapture(e.pointerId); } catch (_) {} });
        const off = (e) => { if (e) e.stopPropagation(); up(); };
        b.addEventListener("pointerup", off); b.addEventListener("pointercancel", off); b.addEventListener("lostpointercapture", () => up());
        pad.appendChild(b);
        return b;
      };
      mk("▲", 2, 1, "קדימה", () => { ent_walk.fwd = true; }, () => { ent_walk.fwd = false; });
      mk("▼", 2, 2, "אחורה", () => { ent_walk.back = true; }, () => { ent_walk.back = false; });
      mk("⟲", 1, 2, "סיבוב שמאלה", () => { ent_wm.turnL = true; }, () => { ent_wm.turnL = false; });
      mk("⟳", 3, 2, "סיבוב ימינה", () => { ent_wm.turnR = true; }, () => { ent_wm.turnR = false; });
      // WALK_LEVEL_480: the straightening button, in the pad's free corner (top, beside ▲): an eye over a level double arrow (no glyph
      // of a font - the same in every system); pressed (or Home) it is solid gold for a moment, as an "on" button of palette ב
      const lv = ent_wm.levelEl = mk("", 3, 1, "ישור המבט (Home)", () => { ent_walkerStraighten(); }, () => {});
      lv.id = "tm-walk-level";
      lv.setAttribute("aria-label", "ישור המבט");
      lv.style.padding = "0"; lv.style.display = "flex"; lv.style.alignItems = "center"; lv.style.justifyContent = "center";
      lv.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="pointer-events:none">' +
        '<path d="M4.5 9.5c2-2.8 4.6-4.2 7.5-4.2s5.5 1.4 7.5 4.2c-2 2.8-4.6 4.2-7.5 4.2s-5.5-1.4-7.5-4.2z"/><circle cx="12" cy="9.5" r="1.6" fill="currentColor" stroke="none"/>' +
        '<path d="M4 19h16M7 16l-3 3 3 3M17 16l3 3-3 3"/></svg>';
      document.body.appendChild(pad);
    }
    if (pad) pad.style.display = on ? "grid" : "none";
    if (on) { if (ctx && ctx.shared) ctx.shared.walkPadPlace = ent_walkerPadPlace; ent_walkerPadPlace(); }
  }
  // WALK_PAD_470 (the scan of 1.12.2026: at phone width the pad lay on the nav row - it wraps to four rows there - and hid its ⟲ ⟳): the pad
  // above the row's real top (and the compass's), 118 px from the foot at the least as before; placed on the walk's start, on a resize and
  // when the row's height changes (the reset pill, 70-ui.js); the phone's card sheet goes above it again (placeXCard)
  function ent_walkerPadPlace() {
    const pad = ent_wm.padEl;
    if (!pad || pad.style.display === "none") return;
    const H = window.innerHeight || 0;
    let top = H;
    for (const id of ["tm-nav", "tm-compass", "tm-reset-all"]) {   // BAR_480: the tools and the compass (70-ui.js) - the higher top of them, and "↺ חזרה למצב רגיל" where it stands over the tools
      const e = document.getElementById(id), r = e && typeof e.getBoundingClientRect === "function" ? e.getBoundingClientRect() : null;
      if (r && r.height && r.top > H / 2) top = Math.min(top, r.top);
    }
    const b = Math.max(118, Math.round(H - top + 8)) + "px";
    if (pad.style.bottom === b) return;
    pad.style.bottom = b;
    ent_walkerPipSize();
    if (ctx && ctx.shared && typeof ctx.shared.xcardPlace === "function") { try { ctx.shared.xcardPlace(); } catch (_) {} }
  }
  function ent_walkerPipSize() {   // the small picture: a quarter of the width (at least 200 px), 16:10; in the view through his eyes only the button stays
    const el = ent_wm.pipEl;
    if (!el) return null;
    const sz = renderer.getSize(ent_wv.v2 || (ent_wv.v2 = new Vector2())), W = sz.x || window.innerWidth, H = sz.y || window.innerHeight;   // (the canvas as drawn now)
    // WALK_PIP_470 (the scan: in a window under about 420 px the pad lay over the picture and its button): the picture keeps over the pad
    // (its top 202 px over the window's foot), at least 72 px high
    let h = Math.round(Math.max(200, Math.min(420, W * 0.26)) * 0.62);
    { const pb = (ent_wm.padEl && parseFloat(ent_wm.padEl.style.bottom)) || 118; h = Math.max(72, Math.min(h, H - 56 - (pb + 96))); }   // WALK_PAD_470: over the pad where it stands (214 with the pad at 118)
    const w = Math.round(h / 0.62);
    const first = ent_wm.view === "first" || !!ent_wm.tight;   // WALK_UNDER_470: while tight, as in the view through his eyes
    el.style.width = (first ? 150 : w) + "px"; el.style.height = (first ? 44 : h) + "px";
    el.style.borderColor = first ? "transparent" : "rgba(255,210,90,.9)"; el.style.boxShadow = first ? "none" : "0 2px 10px rgba(0,0,0,.45)";
    if (el.firstChild) el.firstChild.style.display = first ? "none" : "block";
    const bt = el.querySelector("#tm-walk-view");
    if (bt) bt.textContent = ent_wm.view === "first" ? "מבט מבחוץ — הדמות והתמונה הקטנה" : "מבט מן העיניים";
    return { x: 12, y: 56, w, h, W, H };   // (under the top bar)
  }
  // WALK_PIP_470: the small picture's rectangle while it is drawn - the model's pills keep off it (70-ui.js place; ctx.shared.walkPipRect)
  function ent_walkerPipRect() { return ent_wm.on && ent_wm.view === "third" && !ent_wm.tight && !ent_xr.on && ent_wm.pipEl && ent_wm.pipEl.style.display !== "none" ? ent_walkerPipSize() : null; }
  function ent_walkerView(v) {
    ent_wm.view = v === "first" ? "first" : "third";
    if (ent_wm.fig) ent_wm.fig.visible = ent_wm.on && ent_wm.view === "third" && !ent_wm.tight;
    ent_walkerPipSize();
    ent_walkerCam(true);
    if (ent_wm.on && ctx && ctx.shared && typeof ctx.shared.xcardPlace === "function") { try { ctx.shared.xcardPlace(); } catch (_) {} }   // WALK_CARD_470: the small picture's size changed
  }
  // WALK_LEVEL_480 (the user, 1.12.2026 23:28: "אני גם רוצה שתוסיף איזשהו חץ לישור. אני כל הזמן מתגלגל"): STRAIGHTENING THE VIEW - the
  // pad's button "ישור המבט" (an eye over a level arrow) or Home: his look level again (pitch 0 - the drag lifted or lowered it), and the
  // eye at once where it stands when nothing moved it - behind him at the usual distance and height, looking where he faces; through his
  // eyes - level, straight ahead. He does not move, and the view (from behind / through his eyes) stays as chosen
  function ent_walkerStraighten() {
    if (!ent_wm.on || ent_xr.on) return;
    ent_wm.pitch = 0;
    ent_walkerCam(true);
    const b = ent_wm.levelEl;
    if (b) {   // solid gold for a moment (palette ב's "on": --tm-ui-on #c9a84c, its letters --tm-ui-on-ink #1a1200)
      b.style.background = "#c9a84c"; b.style.color = "#1a1200"; b.style.borderColor = "#c9a84c";
      clearTimeout(ent_wm.levelT);
      ent_wm.levelT = setTimeout(() => { b.style.background = "rgba(30,24,12,.8)"; b.style.color = "#ffe9a8"; b.style.borderColor = "rgba(255,210,90,.9)"; }, 260);
    }
    cam_decideSoon(400);
  }
  function ent_walkerCam(snap) {   // the eye: his own, or behind and above him (pulled in before a wall)
    const W = ent_wm, p = camera.position, q = controls.target, f = ent_wv.a, e = ent_wv.b;
    const eyeY = W.ey;
    e.set(W.x, eyeY, W.z);
    if (W.view === "first") {
      ent_walkerDir(f, W.pitch);
      p.copy(e);
      q.copy(e).addScaledVector(f, 12);
    } else {
      ent_walkerDir(f, 0);
      const back = 10.5, up = 3.8 - W.pitch * 4;   // behind and above him: he low in the picture, the way before him seen
      const want = ent_wv.c.set(W.x - f.x * back, eyeY + up, W.z - f.z * back), head = ent_wv.d.set(W.x, eyeY - 0.2, W.z);
      // a wall or a roof between his head and the eye: the eye before it
      // WALK_UNDER_470: and when that leaves the eye closer than 3 amot to his head (4 to leave it again), first a steeper eye - up and back
      // over him; failing that too (a low roof over him), the view through his own eyes until there is room again ("tight": his figure and
      // the small picture - which would show the same - are not drawn; the view he chose, V, stays as it was)
      let tight = false;
      try {
        const dir = want.clone().sub(head), L = dir.length(); dir.divideScalar(L);
        const ray = cam.ray || (cam.ray = new Raycaster()); ray.camera = camera; ray.set(head, dir); ray.near = 0.3; ray.far = L;
        // WALK_EYE_484 (the user's note 103 b, 5.12.2026: in the City of David the eye behind the walker was at times behind a house's
        // roof - "אם זה בקלות"): the City's houses, walls and ground are the walk's alone (noPick, userData.walkFloor - ent_solids
        // "walkOnly"), so this test did not see them; now they too bring the eye in before them. The nearer of the two lists' hits
        const hitEye = () => { const a = ent_intersect.first(ray, ent_solids(false)), w = ent_solids("walkOnly"), b = w.length ? ent_intersect.first(ray, w) : null; return a && b ? (a.distance <= b.distance ? a : b) : a || b; };
        const h = hitEye();
        if (h) {
          const room = W.tight ? 4 : 3, d1 = Math.max(1.2, h.distance - 0.4);
          if (d1 >= room) want.copy(head).addScaledVector(dir, d1);
          else {
            const w2 = ent_wv.e || (ent_wv.e = new Vector3());
            w2.set(W.x - f.x * 4.5, eyeY + 9, W.z - f.z * 4.5);
            const dir2 = w2.sub(head), L2 = dir2.length(); dir2.divideScalar(L2);
            ray.set(head, dir2); ray.far = L2;
            const h2 = hitEye(), d2 = h2 ? Math.max(1.2, h2.distance - 0.4) : L2;
            if (d2 >= room) want.copy(head).addScaledVector(dir2, d2);
            else tight = true;
          }
        }
      } catch (_) {}
      if (tight !== !!W.tight) { W.tight = tight; if (W.fig) W.fig.visible = W.on && W.view === "third" && !tight; ent_walkerPipSize(); snap = true; }
      if (tight) {
        ent_walkerDir(f, W.pitch);
        p.copy(e);
        q.copy(e).addScaledVector(f, 12);
      } else {
        if (snap || !Number.isFinite(p.x)) p.copy(want); else p.lerp(want, 1 - Math.exp(-Math.min(WALK_DT_MAX, ent_view.dt || 16.7) / 58));   // WALK_FPS_472: a quarter of the way in a frame of 60 a second, as before - by the time passed
        q.set(W.x + f.x * 7, eyeY - 0.9 + W.pitch * 6, W.z + f.z * 7);
      }
    }
    camera.lookAt(q);
  }
  function ent_walkerDir(out, pitch) { const cp = Math.cos(pitch || 0); return out.set(Math.sin(ent_wm.yaw) * cp, Math.sin(pitch || 0), Math.cos(ent_wm.yaw) * cp); }
  // ===== WALK_BIG_212 + WALK_HOP_212 (branch walk-big-objects on wip-4.7.2, 2.12.2026; the user: "תגדיר למצב הליכה שאם הוא נתקע בחפץ
  // הוא לא יכול לדלג עליו. רק תחשוב בחפץ מאוד גדול, בסדר? לא חפץ קטן."): what stands across the walker's way is measured, and its size
  // decides. ent_walkWall stays THE wall test (two level rays along the middle of the way, WALK_WALL_441); these come after it.
  // (1) HIS BODY'S WIDTH (WALK_BIG_212, ent_walkerSide, called by ent_walkerMove after ent_walkWall): the middle rays alone let him walk in
  //     between the oxen of Solomon's Sea and on under its basin, through the frame of a laver's stand (מכונה), into the edge of Yachin,
  //     and up over the base of the Second House's menorah. Now also level rays WALK_BODY to either side of the way (at the heights
  //     ent_walkWall casts, 1.3 and the eye less 0.2) and at the chest (2.4, the middle too), and where he would stand a ray down from his
  //     head (ent_walkerClear, the floor loop): a table's top or a lamp between those heights stops him. A face the middle ray at the same height
  //     already met (the same mesh, about as far) is left to ent_walkWall - a door, a lintel, a step are its own decisions; door leaves
  //     (userData.walkDoor) are never met here; a face within WALK_UP of the floor before it is a step, as there. What stops him: he walks
  //     along its face, or stands (as at a wall).
  // (2) THE SIZE, when he is held against a face (the push of WALK_CLIMB_472 - a third of a second - in ent_walkerStep): first
  //     ent_walkerClimb, as before - a ledge he can stand on (1.2 - 2 amot with room over it: a ramp's kerb, a platform, a low table)
  //     is climbed onto. Only when there is none, ent_walkerHop: a face that ent_walkWall itself stopped him at (never a door - its leaves
  //     are not in the wall test, a low lintel is ducked under there), met head on (within 60 degrees), is measured beyond it - rays down
  //     every sixth of an amah, across his width, to where his own floor comes again (ent_walkerHopPlan). A SMALL object - its top no more
  //     than WALK_HOP_H over his floor, his floor again (within WALK_UP of it, and on for his body's length) no more than WALK_HOP_D beyond
  //     its face, room for his body over it and where he comes down (no wall, no ceiling, no lintel) - is HOPPED over (ent_walkerHopStep):
  //     up, across, and down on the floor beyond, in less than a second; the keys wait. Anything else is VERY LARGE: no hop - it stays a
  //     wall (taller, deeper, no floor beyond within the hop - the edge of a drop, a parapet over the void - or no room over it).
  // (3) Steps and ramps up to WALK_UP are climbed exactly as before. The list is the walk's floor list (ent_solids("floor")): the figures
  //     and the demonstrations' props are not in it, as before; no very large object stood outside it (checked in both houses).
  // (4) The rays of one step look only at the solids near him (ent_walkNear, WALK_FAST_212): a large mesh with nothing at his heights
  //     around him - the terrain under a court, 96,800 triangles - is left out of them.
  // The body's width, the hop's limits, its height over the object and its timing - model choices. VR: a hop under way ends there too
  // (ent_xrStep); a hop begins only from the push, as the climb (VR has neither).
  var WALK_BODY = 0.3, WALK_HOP_H = 3, WALK_HOP_D = 2.5, WALK_HOP_CLR = 0.25, WALK_HOP_ANG = 0.5, WALK_CHEST = 2.4;
  var ent_wb = { B: new Box3(), o: new Vector3(), u: new Vector3(), n: new Vector3(), m: new Matrix4(), ray: null, list: [], no: { key: "", until: 0 } };
  var ent_wbAccept = (h) => !(h && h.object && h.object.userData && h.object.userData.walkDoor);   // (a door leaf is not his to meet)
  // WALK_FAST_212: a coarse grid of a large mesh (6,000 triangles and more, not instanced) - per cell of 8 amot (more for a very wide
  // mesh: at most 40,000 cells) the lowest and the highest point of its triangles there; built once, anew when the mesh moved or its
  // geometry changed
  var ent_wgrid = new WeakMap();
  function ent_walkGrid(o) {
    const g = o.geometry, pa = g && g.attributes && g.attributes.position;
    if (!o.isMesh || o.isInstancedMesh || !pa || pa.isInterleavedBufferAttribute) return null;
    const ix = g.index, n = ix ? ix.count : pa.count;
    if (n < 18000) return null;
    const e = o.matrixWorld.elements;
    let G = ent_wgrid.get(o);
    if (G && G.pa === pa && G.ver === pa.version && G.iv === (ix ? ix.version : -1)) {
      let same = true;
      for (let i = 0; i < 16; i++) if (G.e[i] !== e[i]) { same = false; break; }
      if (same) return G;
    }
    const P = new Float32Array(pa.count * 3);
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
      const wx = e[0] * x + e[4] * y + e[8] * z + e[12], wy = e[1] * x + e[5] * y + e[9] * z + e[13], wz = e[2] * x + e[6] * y + e[10] * z + e[14];
      P[i * 3] = wx; P[i * 3 + 1] = wy; P[i * 3 + 2] = wz;
      if (wx < x0) x0 = wx; if (wx > x1) x1 = wx; if (wz < z0) z0 = wz; if (wz > z1) z1 = wz;
    }
    if (!Number.isFinite(x0 + x1 + z0 + z1)) return null;
    let cs = 8;
    while (((x1 - x0) / cs + 1) * ((z1 - z0) / cs + 1) > 40000) cs *= 2;
    const nx = Math.floor((x1 - x0) / cs) + 1, nz = Math.floor((z1 - z0) / cs) + 1;
    const lo = new Float32Array(nx * nz).fill(Infinity), hi = new Float32Array(nx * nz).fill(-Infinity);
    for (let t = 0; t + 2 < n; t += 3) {
      const a = (ix ? ix.getX(t) : t) * 3, b = (ix ? ix.getX(t + 1) : t + 1) * 3, c = (ix ? ix.getX(t + 2) : t + 2) * 3;
      const ya = Math.min(P[a + 1], P[b + 1], P[c + 1]), yb = Math.max(P[a + 1], P[b + 1], P[c + 1]);
      const i0 = Math.floor((Math.min(P[a], P[b], P[c]) - x0) / cs), i1 = Math.floor((Math.max(P[a], P[b], P[c]) - x0) / cs);
      const j0 = Math.floor((Math.min(P[a + 2], P[b + 2], P[c + 2]) - z0) / cs), j1 = Math.floor((Math.max(P[a + 2], P[b + 2], P[c + 2]) - z0) / cs);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i * nz + j; if (ya < lo[k]) lo[k] = ya; if (yb > hi[k]) hi[k] = yb; }
    }
    G = { pa, ver: pa.version, iv: ix ? ix.version : -1, e: Float64Array.from(e), x0, z0, cs, nx, nz, lo, hi };
    ent_wgrid.set(o, G);
    return G;
  }
  function ent_walkGridMeets(G, B) {   // has the mesh anything within B's heights over B's cells?
    const i0 = Math.max(0, Math.floor((B.min.x - G.x0) / G.cs)), i1 = Math.min(G.nx - 1, Math.floor((B.max.x - G.x0) / G.cs));
    const j0 = Math.max(0, Math.floor((B.min.z - G.z0) / G.cs)), j1 = Math.min(G.nz - 1, Math.floor((B.max.z - G.z0) / G.cs));
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i * G.nz + j; if (G.lo[k] <= B.max.y && G.hi[k] >= B.min.y) return true; }
    return false;
  }
  function ent_walkNear(list, B) {   // the solids of the list that a ray inside the box B can meet
    const out = typeof ent_intersect.near === "function" ? ent_intersect.near(list, B) : list.slice();
    let k = 0;
    for (let i = 0; i < out.length; i++) {
      let G = null;
      try { G = ent_walkGrid(out[i]); } catch (_) { G = null; }
      if (!G || ent_walkGridMeets(G, B)) out[k++] = out[i];
    }
    out.length = k;
    return out;
  }
  // the near solids around the walker (every ray below stays inside this box)
  function ent_walkerNear(x, z, fy, len) {
    const R = len + 2 * WALK_BODY + WALK_HOP_D + 2, B = ent_wb.B;
    B.min.set(x - R, fy - WALK_UP - 0.6, z - R);
    B.max.set(x + R, fy + WALK_HOP_H + 4.4, z + R);
    ent_wb.list = ent_walkNear(ent_solids("floor"), B);
  }
  function ent_wbCast(ox, oy, oz, dx, dy, dz, far) {   // the first solid on the ray (the near list), or null
    const ray = ent_wb.ray || (ent_wb.ray = new Raycaster());
    ray.camera = camera;
    ray.set(ent_wb.o.set(ox, oy, oz), ent_wb.u.set(dx, dy, dz));
    ray.near = 0;
    ray.far = far;
    try { return ent_intersect.first(ray, ent_wb.list, ent_wbAccept); } catch (_) { return null; }
  }
  // the level face of a hit, toward him (an instance's own turn counted); out.y = 0, unit - or a zero vector for a flat face
  function ent_walkerNormal(hit, ux, uz, out) {
    if (hit && hit.face && hit.object) {
      out.copy(hit.face.normal);
      if (hit.object.isInstancedMesh && hit.instanceId != null) { hit.object.getMatrixAt(hit.instanceId, ent_wb.m); ent_wb.m.premultiply(hit.object.matrixWorld); out.transformDirection(ent_wb.m); }
      else out.transformDirection(hit.object.matrixWorld);
    } else out.set(-ux, 0, -uz);
    out.y = 0;
    const nl = out.length();
    if (nl < 0.3) return out.set(0, 0, 0);
    out.divideScalar(nl);
    if (ux * out.x + uz * out.z > 0) out.negate();   // (a face seen from its back)
    return out;
  }
  // is a face hit at (its point) a step - the floor before it within WALK_UP under it?
  function ent_walkerStepFace(hit, fy, ux, uz) {
    const y = hit.point.y, f = ent_wbCast(hit.point.x - ux * 0.05, y + 0.01, hit.point.z - uz * 0.05, 0, -1, 0, y - (fy - WALK_UP - 0.6));
    return !!(f && y - f.point.y <= WALK_UP);
  }
  // (x, z) on his floor fy - is the space of his body clear there, from a step over the floor up to his head (his eye as it is now, and a
  // little - a lower eye, a lower head)?
  // (WALK_DOOR_480's low doorway: under the lintel by a door, where ent_walkWall lets him stoop through - ent_walkDuck - these rays let him too)
  function ent_wbDuck(hit, fy) { return !!(hit && hit.point.y > fy + 1.3 && typeof ent_walkDuck === "function" && ent_walkDuck(hit.point)); }
  function ent_walkerClearHit(x, z, fy) { const top = ent_wm.eye + 0.15, h = ent_wbCast(x, fy + top, z, 0, -1, 0, top - WALK_UP - 0.05); return ent_wbDuck(h, fy) ? null : h; }
  function ent_walkerClear(x, z, fy) { return !ent_walkerClearHit(x, z, fy); }
  // WALK_BIG_212: the faces ent_walkWall's middle rays do not meet, within l (and a third of an amah) along (ux, uz): { hit, d } or null.
  // all: the middle rays too (a face anywhere across his width - the push's face, the way along a face)
  function ent_walkerSide(x, z, fy, eyeH, ux, uz, l, all) {
    const px = -uz, pz = ux, far = l + 0.33;
    let best = null, bd = Infinity;
    for (const h of [1.3, WALK_CHEST, Math.max(1.3, eyeH - 0.2)]) {
      const mid = ent_wbCast(x, fy + h, z, ux, 0, uz, far);
      const cand = all || h === WALK_CHEST ? [mid] : [];
      for (const o of [-WALK_BODY, WALK_BODY]) {
        const hit = ent_wbCast(x + px * o, fy + h, z + pz * o, ux, 0, uz, far);
        if (!hit) continue;
        if (!all && h !== WALK_CHEST && mid && mid.object === hit.object && Math.abs(mid.distance - hit.distance) < 0.5) continue;   // ent_walkWall's own face
        hit.side = o;
        cand.push(hit);
      }
      for (const hit of cand) {
        if (!hit || hit.distance >= bd || ent_walkerStepFace(hit, fy, ux, uz) || ent_wbDuck(hit, fy)) continue;
        best = hit; bd = hit.distance;
      }
      if (mid && mid === best) best.side = 0;
    }
    if (all && bd > l + 0.21) {   // a flat face in his body's space just before him (a table's top)
      const s = l + 0.21, hit = ent_walkerClearHit(x + ux * s, z + uz * s, fy);
      if (hit) { best = hit; bd = s; }
    }
    return best ? { hit: best, d: bd } : null;
  }
  // after ent_walkWall (ent_walkerMove): the step d against the faces only his body's width meets - turned along the face, or cut
  function ent_walkerBody(d, eyeH) {
    const W = ent_wm, len = d.length();
    if (len < 1e-6) return;
    const ux = d.x / len, uz = d.z / len, f = ent_walkerSide(W.x, W.z, W.fy, eyeH, ux, uz, len, false);
    if (!f) return;
    const n = ent_walkerNormal(f.hit, ux, uz, ent_wb.n);
    d.set(0, 0, 0);
    W.bodyStop = { x: f.hit.point.x, z: f.hit.point.z, y: f.hit.point.y, d: f.d };   // (for the push: a kerb met at his side is stepped over - ent_walkerHop)
    if (n.lengthSq() < 0.5) return;
    const dot = ux * n.x + uz * n.z, sx = (ux - n.x * dot) * len, sz = (uz - n.z * dot) * len, sl = Math.hypot(sx, sz);
    if (sl >= len * 0.15) {
      const g = ent_walkerSide(W.x, W.z, W.fy, eyeH, sx / sl, sz / sl, sl, true);
      if (!g) { d.set(sx, 0, sz); return; }
      W.bodyStop = { x: g.hit.point.x, z: g.hit.point.z, y: g.hit.point.y, d: g.d, ux: sx / sl, uz: sz / sl };   // (the way along is barred too: by a kerb?)
    }
    // a corner at one side only (the jamb of a door he is not quite in the middle of, the edge of a pillar): he slips aside, away from it
    const o = f.hit.side || 0;
    if (!o) return;
    const qx = (uz * Math.sign(o)), qz = (-ux * Math.sign(o));   // (away from the side that met it)
    if (!ent_walkerSide(W.x, W.z, W.fy, eyeH, qx, qz, len, true)) d.set(qx * len, 0, qz * len);
  }
  // the face ent_walkWall's middle rays meet on the way (ux, uz) within l (and a third of an amah) - at 1.3 and at the eye less 0.2,
  // not a step: { hit, d } or null
  function ent_walkerWallFace(x, z, fy, eyeH, ux, uz, l) {
    let best = null;
    for (const h of [1.3, Math.max(1.3, eyeH - 0.2)]) {
      const hit = ent_wbCast(x, fy + h, z, ux, 0, uz, l + 0.33);
      if (!hit || (best && hit.distance >= best.distance) || ent_walkerStepFace(hit, fy, ux, uz)) continue;
      best = hit;
    }
    return best ? { hit: best, d: best.distance } : null;
  }
  // WALK_HOP_212: held against a face on the way (ux, uz) - the push of ent_walkerStep, after ent_walkerClimb found no ledge to stand on:
  // only a face that ent_walkWall itself stopped him at (W.wallStop, ent_walkerMove - never a door: its leaves are not in the wall test,
  // and a low lintel is ducked under there) is measured; a small object there is hopped over (the hop begins; true); a very large one,
  // or none, false - he stays where he is, as at a wall
  function ent_walkerHop(ux, uz) {
    const W = ent_wm;
    if (W.hop) return true;
    if (!W.wallStop && !W.floorStop && !W.bodyStop) return false;
    ent_walkerNear(W.x, W.z, W.fy, 0.4);
    let f = W.wallStop ? ent_walkerWallFace(W.x, W.z, W.fy, W.eye, ux, uz, 0.4) : null;
    // WALK_RIM_212: stopped by his body's rays or by the floor loop, not by the wall test - only a rim just over a step (a walk's kerb) is
    // stepped over from there (ent_walkerHopPlan1, rimOnly); anything else is not measured (so a door is never hopped)
    const F = f ? null : W.floorStop || W.bodyStop;
    if (F) f = { hit: { point: new Vector3(F.x, F.y, F.z), object: null, face: null }, d: Math.max(0.05, (F.d != null ? F.d : Math.hypot(F.x - W.x, F.z - W.z)) - 0.33), floor: true };
    if (!f) return false;
    if (F && F.ux != null) { ux = F.ux; uz = F.uz; }   // (a kerb across the way along a face: over it, that way)
    const n = ent_walkerNormal(f.hit, ux, uz, ent_wb.n);
    if (n.lengthSq() > 0.5 && -(ux * n.x + uz * n.z) < WALK_HOP_ANG) return false;   // not head on: along it, not over it
    const hop = ent_walkerHopPlan(W.x, W.z, W.fy, ux, uz, f);
    if (!hop) return false;
    hop.px = W.x; hop.pz = W.z;
    W.hop = hop;
    return true;
  }
  // WALK_LONG_212 (the user, 2.12.2026: a long, low barrier like the soreg counts as very large - one passes only through its openings):
  // the barrier he is held at, followed along its face at its own height (rays down, a quarter of an amah apart, from the highest hop to a
  // step over his floor; a gap of up to half an amah - a lattice - does not end it): if it goes on WALK_HOP_W or more to one of his sides,
  // it is long - very large, no hop. A rim just over a step (no higher than WALK_RIM over his floor, no deeper than half an amah - the
  // kerb of the walk to the yesod) is not a barrier: he steps over it. Both lengths - model choices
  var WALK_HOP_W = 4.5, WALK_RIM = 1.55;
  function ent_walkerLong(fy, hit, ux, uz, depth, top0) {
    const n = ent_walkerNormal(hit, ux, uz, ent_wb.n2 || (ent_wb.n2 = new Vector3()));
    const nx = n.lengthSq() > 0.5 ? n.x : -ux, nz = n.lengthSq() > 0.5 ? n.z : -uz, tx = -nz, tz = nx, h = Math.max(0.05, depth / 2);
    const cx = hit.point.x - nx * h, cz = hit.point.z - nz * h;
    for (const sg of [1, -1]) {
      let run = 0, gap = 0;
      for (let k = 0.25; k <= WALK_HOP_W + 1e-6; k += 0.25) {
        if (ent_wbCast(cx + tx * k * sg, top0 + 0.05, cz + tz * k * sg, 0, -1, 0, top0 + 0.05 - (fy + WALK_UP))) { run = k; gap = 0; }
        else if ((gap += 0.25) > 0.5) break;
      }
      if (run >= WALK_HOP_W - 0.01) return true;
    }
    return false;
  }
  // is what stands at f (its face f.d before him) a small object to hop over? the hop, or null (very large)
  function ent_walkerHopPlan(x, z, fy, ux, uz, f) {
    const now = performance.now(), h0 = f.hit;
    const key = (h0.object ? h0.object.id : 0) + ":" + (h0.faceIndex == null ? -1 : h0.faceIndex) + ":" + (h0.instanceId == null ? -1 : h0.instanceId) + ":" +
      Math.round(x * 4) + ":" + Math.round(z * 4) + ":" + Math.round(fy * 4) + ":" + Math.round(Math.atan2(ux, uz) * 8);
    if (ent_wb.no.key === key && now < ent_wb.no.until) return null;   // (the same face, the same place: "no" a moment ago)
    const plan = ent_walkerHopPlan1(x, z, fy, ux, uz, f);
    if (!plan) { ent_wb.no.key = key; ent_wb.no.until = now + 300; }
    return plan;
  }
  function ent_walkerHopPlan1(x, z, fy, ux, uz, f) {
    const px = -uz, pz = ux, top0 = fy + WALK_HOP_H, SIDES = [0, -WALK_BODY, WALK_BODY];
    if (f.hit && f.hit.object && f.hit.object.userData && f.hit.object.userData.walkBarrier) return null;   // WALK_BARRIER_483: a fence is not hopped
    let s0 = f.d;
    // taller than the highest hop: the face goes on over it (one level ray a side - the usual answer at a wall)
    for (const o of SIDES) if (ent_wbCast(x + px * o, top0 + 0.1, z + pz * o, ux, 0, uz, s0 + 0.6)) return null;
    // beyond the face, every sixth of an amah across his width: the highest surface down from top0 - its top, and his floor again
    const down = (s) => {
      let y = -Infinity;
      for (const o of SIDES) {
        const h = ent_wbCast(x + ux * s + px * o, top0 + 0.05, z + uz * s + pz * o, 0, -1, 0, WALK_HOP_H + WALK_UP + 0.25);
        if (!h) return NaN;   // nothing within a step under his floor: a drop
        if (h.point.y > y) y = h.point.y;
      }
      return y;
    };
    const floorish = (y) => Number.isFinite(y) && y <= fy + WALK_UP && y >= fy - WALK_UP;
    let top = Math.min(f.hit.point.y, top0), edge = -1, ly = NaN, seen = !f.floor;   // (the face's own height: the object is at least that high)
    for (let s = s0 + 0.02; s <= s0 + WALK_HOP_D + 0.33; s += 1 / 6) {
      const y = down(s);
      if (!Number.isFinite(y) || y < fy - WALK_UP) return null;   // a drop or a pit inside it: no hop over the edge
      if (floorish(y) && seen) {   // his floor again - and on for his body's length (to where he comes down, and his body's front there)
        const y1 = down(s + 0.33), y2 = down(s + 0.66), y3 = down(s + 1);
        if (floorish(y1) && floorish(y2) && floorish(y3) && Math.abs(y1 - y) <= WALK_UP && Math.abs(y2 - y1) <= WALK_UP && Math.abs(y3 - y2) <= WALK_UP) { edge = s; ly = y2; break; }
        continue;
      }
      if (floorish(y)) continue;   // (his floor still, before the rim that stopped him)
      if (!seen) { seen = true; s0 = s - 0.02; }
      if (y > top) top = y;
    }
    if (edge < 0 || !(top > fy + WALK_UP) || top > top0 + 0.06 || edge - s0 > WALK_HOP_D + 0.12) return null;   // deeper than WALK_HOP_D (or nothing to hop over)
    // WALK_BARRIER_483: what he would go over (found by the floor loop or his body's rays - no face of it in hand) is a fence
    for (const o of SIDES) { const sm = (s0 + edge) / 2, hb = ent_wbCast(x + ux * sm + px * o, top0 + 0.05, z + uz * sm + pz * o, 0, -1, 0, WALK_HOP_H + WALK_UP + 0.25); if (hb && hb.object && hb.object.userData && hb.object.userData.walkBarrier) return null; }
    // its own parts over the top the rays down found (a post at a corner, a rim at its very face): level rays across his width, a quarter
    // of an amah higher each time, to the first height clear over all of it
    for (let k = 0; k < 20; k++) {
      let met = false;
      for (const o of SIDES) if (ent_wbCast(x + px * o, top + 0.1, z + pz * o, ux, 0, uz, edge + 0.1)) { met = true; break; }
      if (!met) break;
      top += 0.25;
      if (top > top0 + 0.06) return null;   // taller than the highest hop
    }
    // WALK_LONG_212: a long barrier is very large, however low - except a rim just over a step (a walk's kerb), which he steps over
    const rim = top <= fy + WALK_RIM && edge - s0 <= 0.5;
    if (!rim && (f.floor || ent_walkerLong(fy, f.hit, ux, uz, edge - s0, top0))) return null;
    const A = top + WALK_HOP_CLR, sL = edge + 0.66, lx = x + ux * sL, lz = z + uz * sL;
    // room for his body: over his head as he rises and where he comes down, over the object, and before him where he lands
    if (ent_wbCast(x, fy + 3.4, z, 0, 1, 0, A - fy + 0.25)) return null;
    if (ent_wbCast(lx, ly + 3.4, lz, 0, 1, 0, A - ly + 0.25)) return null;
    for (const h of [0.1, 1.2, 2.4, 3.5]) if (ent_wbCast(x, A + h, z, ux, 0, uz, sL + WALK_BODY)) return null;
    for (const o of [-WALK_BODY, WALK_BODY]) if (ent_wbCast(x + px * o, A + 0.1, z + pz * o, ux, 0, uz, sL + WALK_BODY)) return null;
    for (const h of [1.3, 2.4, 3.45]) if (ent_wbCast(lx, ly + h, lz, ux, 0, uz, WALK_BODY + 0.05)) return null;
    if (!ent_walkerClear(lx, lz, ly)) return null;
    if (ent_walkerBarrier(lx, lz, ly)) return null;   // WALK_BARRIER_483: no landing on a fence or a roof
    const a = Math.max(0.12, s0 - WALK_BODY * 0.6), b = Math.max(a + 0.05, edge + WALK_BODY * 0.6);
    return { x0: x, z0: z, y0: fy, ux, uz, a, b, D: sL, y1: ly, A, t: 0, T: 0.45 + sL / 8 + 0.05 * (A - Math.min(fy, ly)) };
  }
  // WALK_CLIMB_GUARD_212 (optional, for the authors of WALK_CLIMB_472 to take or leave; the check of 2.12.2026): the climb took him onto
  // a parapet a metre wide at the edge of the palace's terrace - the next step fell 18 amot into the valley; into the frame of a laver's
  // stand (מכונה), 2.4 amot up inside it; and onto the ulam's table under the bread laid on it. A ledge (x, y, z) he climbs onto must be
  // one to stand on: his body's space clear over it (ent_walkerClear), nothing at his chest or his head half an amah on, and its floor on for
  // an amah beyond where he lands - or no more than a step under it - not the edge of a drop. A small object that this leaves out is hopped over instead (ent_walkerHop)
  function ent_walkerClimbOk(x, z, y, ux, uz) {
    ent_walkerNear(x, z, y, 1.2);
    if (!ent_walkerClear(x, z, y)) return false;
    for (const h of [WALK_CHEST, 3.45]) if (ent_wbCast(x, y + h, z, ux, 0, uz, 0.5)) return false;   // room to stand there: nothing at his chest or head half an amah on
    const y2 = ent_walkerFloor(x + ux, z + uz, y + WALK_UP);
    if (Number.isFinite(y2) && y2 >= y - WALK_UP) return true;
    return !!ent_wbCast(x, y + 0.6, z, ux, 0, uz, 1);   // (lower beyond - but a wall rises there: the ledge runs along it, not over a drop)
  }
  // WALK_BARRIER_483 (the user, 3.12.2026 02:49, of the City of David: "הוא לא קיבל את ההוראה שלא לעבור בתים... הוא מדלג, חוצה, עושה מה
  // שבא"; his rule of 2.12.2026: a low barrier like the soreg is very large - one passes only through its openings): some things are
  // walls and never floors. The low wall round a yard of the city is 5 to 9 amot long and 1.3 to 1.8 over the lane - under
  // WALK_LONG_212's length when met at its middle, and as low as a kerb, so he hopped over it (6 of 8 sent at one), climbed onto it by a
  // house's corner, or stepped down onto it from the higher ground behind; and a house's roof under a terrace's wall was two climbs of
  // under two amot from the lane above it (the wall's top, then the roof) - he stood on the roofs. A mesh that says
  // userData.walkBarrier (set where the house builds it: the yards' walls, the parapets, the garden's wall, the houses and their roofs)
  // is never stood upon: not stepped onto - from below, from its own height or from above - not a kerb to step over, not a ledge to
  // climb, not hopped over and not landed on. One who already stands on one (the walk begun there) walks on it and off it.
  // Is the top at (x, top, z) one? (the near list of the step - after ent_walkerNear)
  function ent_walkerBarrier(x, z, top) {
    const h = ent_wbCast(x, top + 0.3, z, 0, -1, 0, 0.6);
    return !!(h && h.object && h.object.userData && h.object.userData.walkBarrier);
  }
  // WALK_RIM_212 (the user's report: stuck by the walk to the yesod in the azara - its kerbs stand a hair over a step, 1.25 - 1.35 amot
  // over the court): a thin rim a little over a step (up to WALK_RIM over his floor) is stepped over at once, as a kerb is, when his floor
  // (a step from his own) goes on within half an amah beyond it and his body has room there; anything wider or higher stays as it was
  function ent_walkerRim(sx, sz, fy, d) {
    const L = d.length();
    if (!(L > 1e-6)) return null;
    for (const e of [0.17, 0.34, 0.5]) {
      const rx = sx + (d.x / L) * e, rz = sz + (d.z / L) * e, ry = ent_walkerFloor(rx, rz, fy + WALK_UP);
      if (Number.isFinite(ry) && ry <= fy + WALK_UP + 0.05 && ry >= fy - WALK_UP && ent_walkerClear(rx, rz, ry)) return { x: rx, z: rz, y: ry };
    }
    return null;
  }
  // WALK_HOP_212: the hop under way, dt seconds on - level along the way (slow, fast, slow), the feet up to A over the object and down on
  // the floor beyond; the eye with them. A hop whose walker was put elsewhere meanwhile (walk mode begun anew, a flight's walk) is
  // dropped. Returns the level way moved
  function ent_walkerHopStep(dt) {
    const W = ent_wm, H = W.hop;
    if (!H) return 0;
    if (Math.hypot(W.x - H.px, W.z - H.pz) > 0.01) { W.hop = null; return 0; }
    H.t = Math.min(H.T, H.t + Math.max(0, dt));
    const k = H.t / H.T, s = H.D * (k - Math.sin(2 * Math.PI * k) / (2 * Math.PI));
    let y;
    if (s <= H.a) y = H.y0 + (H.A - H.y0) * Math.sin((Math.PI / 2) * (s / H.a));
    else if (s <= H.b) y = H.A + 0.12 * Math.sin((Math.PI * (s - H.a)) / (H.b - H.a));
    else y = H.A + (H.y1 - H.A) * (1 - Math.cos((Math.PI / 2) * Math.min(1, (s - H.b) / Math.max(1e-3, H.D - H.b))));
    const nx = H.x0 + H.ux * s, nz = H.z0 + H.uz * s, moved = Math.hypot(nx - W.x, nz - W.z);
    W.x = H.px = nx; W.z = H.pz = nz;
    if (k >= 1) { y = H.y1; W.hop = null; W.floorAt = performance.now(); }
    W.fy = y;
    W.ey = y + W.eye;
    return moved;
  }
  // the walker's step d (a level displacement, changed here): the walls (a face higher than WALK_UP over the floor before it) turn it
  // along them or stop it (WALK_WALL_441); then the floor, a third of an amah at a time - a step up to WALK_UP is climbed, any drop is
  // gone down, no floor (the void) stops him. Returns the way walked (walk mode and VR)
  function ent_walkerMove(d) {
    const W = ent_wm;
    cam_wf.fy = W.fy;
    const dx0 = d.x, dz0 = d.z;
    ent_walkWall(ent_wv.d.set(W.x, W.fy + W.eye, W.z), d);
    W.wallStop = (dx0 !== 0 || dz0 !== 0) && (d.x !== dx0 || d.z !== dz0);   // WALK_HOP_212: the wall test stopped or turned this step
    W.bodyStop = null;
    ent_walkerNear(W.x, W.z, W.fy, d.length());   // WALK_BIG_212: the rays of his body's width - after the wall test
    ent_walkerBody(d, W.eye);
    const n = Math.max(1, Math.ceil(d.length() / 0.33));
    let x = W.x, z = W.z, fy = W.fy, moved = 0;
    let onBar = ent_walkerBarrier(x, z, fy);   // WALK_BARRIER_483: already on one - he may walk on it and off it
    W.floorStop = null;   // WALK_HOP_212: what stopped him in the floor (a kerb, a rim) - for the push's measuring (ent_walkerHop)
    for (let i = 1; i <= n; i++) {
      const sx = W.x + (d.x * i) / n, sz = W.z + (d.z * i) / n;
      // WALK_BIG_212: a table's top or a rim in his body's space there (where he already stands in one - a start inside a stair - he may walk out)
      let ch = ent_walkerClearHit(sx, sz, fy);
      if (ch && !ent_walkerClear(x, z, fy)) ch = null;
      const y = ent_walkerFloor(sx, sz, fy + WALK_UP);
      if (ch || (Number.isFinite(y) && y > fy + WALK_UP + 0.05)) {
        const ry = ch ? ch.point.y : y, bar = ch ? !!(ch.object && ch.object.userData && ch.object.userData.walkBarrier) : ent_walkerBarrier(sx, sz, y);   // WALK_BARRIER_483: a fence is no kerb
        const r = ry <= fy + WALK_RIM && !bar ? ent_walkerRim(sx, sz, fy, d) : null;
        if (r) { moved += Math.hypot(r.x - x, r.z - z); x = r.x; z = r.z; fy = r.y; break; }   // WALK_RIM_212: over a kerb
        W.floorStop = { x: sx, z: sz, y: ry };   // (for the push's measuring, ent_walkerHop)
        break;
      }
      if (!Number.isFinite(y)) break;
      { const bar = ent_walkerBarrier(sx, sz, y);   // WALK_BARRIER_483: a fence's or a roof's top is no floor - from below, level or above
        if (bar && !onBar) { W.floorStop = { x: sx, z: sz, y }; break; }
        onBar = bar; }
      moved += Math.hypot(sx - x, sz - z); x = sx; z = sz; fy = y;
    }
    W.x = x; W.z = z; W.fy = fy;
    return moved;
  }
  // WALK_CLIMB_472 (the user, 1.12.2026 19:33: "במתג העזרה הוא נתקע ליד כבש היסוד ולא מצליח לעלות עליו כדי להחלץ ממנו"): from the
  // view "העזרה" of Beit Sheni he starts between the big ramp, the altar and the walk to the yesod (Rashi's, 40-altar.js) - a pocket closed
  // on every side by faces over WALK_UP (the walk's kerbs at its low end stand 1.3 over the court). A face he is held against for a third
  // of a second, its top up to WALK_CLIMB over his floor (two amot - a man's climb onto a ledge of about a metre), he climbs onto: the
  // first floor 0.45 - 1.05 amot on the way he presses, with room over it for him (nothing at his chest or his eyes on the way there, no
  // roof over it lower than his height). Higher faces stay walls. Returns true when he climbed
  var WALK_CLIMB = 2;
  function ent_walkerClimb(ux, uz) {
    const W = ent_wm, list = ent_solids("floor"), ray = ent_wv.ray || (ent_wv.ray = new Raycaster()), o = ent_wv.o || (ent_wv.o = new Vector3()), u = ent_wv.u || (ent_wv.u = new Vector3());
    const hit = (px, py, pz, dx, dy, dz, far) => { ray.set(o.set(px, py, pz), u.set(dx, dy, dz)); ray.near = 0; ray.far = far; try { return ent_intersect.first(ray, list); } catch (_) { return null; } };
    for (const k of [0.45, 0.75, 1.05]) {
      const x = W.x + ux * k, z = W.z + uz * k, y = ent_walkerFloor(x, z, W.fy + WALK_CLIMB + 0.1);
      if (!Number.isFinite(y) || y <= W.fy + WALK_UP - 0.05 || y > W.fy + WALK_CLIMB + 0.05) continue;
      { const hb = hit(x, y + 0.3, z, 0, -1, 0, 0.6); if (hb && hb.object && hb.object.userData && hb.object.userData.walkBarrier) continue; }   // WALK_BARRIER_483: a fence's top is no ledge
      if (hit(W.x, y + 1.3, W.z, ux, 0, uz, k + 0.2) || hit(W.x, y + W.eye - 0.2, W.z, ux, 0, uz, k + 0.2)) continue;   // a wall over the ledge
      if (hit(x, y + 0.15, z, 0, 1, 0, W.eye + 0.3)) continue;   // a roof over it, under his head
      if (!ent_walkerClimbOk(x, z, y, ux, uz)) continue;   // WALK_CLIMB_GUARD_212: a ledge to stand on - not a rim over a drop, not into a solid
      W.x = x; W.z = z; W.fy = y;
      return true;
    }
    return false;
  }
  // WALK_FPS_472 (the user, 1.12.2026 19:33: "מצב הליכה נהיה אטי להחריד! א"א ללכת אית כך"): a frame's step was cut at 50 ms - below 20
  // frames a second (a large model, the small picture drawn too) he walked slower than his pace, and at 8 frames at 40% of it. Now up
  // to 150 ms (the step is walked a third of an amah at a time all the same, ent_walkerMove): his pace in amot a second holds down to
  // about 7 frames a second; the eye behind him follows by the time passed, not by the frame
  var WALK_DT_MAX = 150;
  function ent_walkerStep() {   // every frame in walk mode (the animation loop, in place of ent_walkStep and the controls)
    const W = ent_wm, K = ent_walk, now = performance.now(), dt = Math.min(WALK_DT_MAX, ent_view.dt) / 1000;
    if (flyAnim || ent_load.loading) return;
    const fwd = (K.fwd || now < K.fwdTo ? 1 : 0) - (K.back || now < K.backTo ? 1 : 0), side = (K.right ? 1 : 0) - (K.left ? 1 : 0), turn = (W.turnR ? 1 : 0) - (W.turnL ? 1 : 0);
    if (turn) W.yaw -= turn * 1.9 * dt;
    const pace = W.run ? WALK_RUN : WALK_PACE;
    let moved = 0;
    if (!(fwd || side)) W.pushT = 0;   // WALK_CLIMB_472
    if (W.hop) moved = ent_walkerHopStep(dt);   // WALK_HOP_212: a hop under way carries him (the keys wait)
    else if (fwd || side) {
      const f = ent_walkerDir(ent_wv.a, 0), r = ent_wv.b.set(-f.z, 0, f.x);
      const d = ent_wv.c.set(f.x * fwd + r.x * side, 0, f.z * fwd + r.z * side);
      const L = d.length();
      if (L > 1e-6) {
        const ux = d.x / L, uz = d.z / L, want = pace * dt;   // WALK_CLIMB_472: the way he presses, before the walls turn it
        moved = ent_walkerMove(d.multiplyScalar(want / L));
        if (moved < want * 0.2) {   // held against a face
          W.pushT = (W.pushT || 0) + dt * 1000;
          if (W.pushT >= 330 && (ent_walkerClimb(ux, uz) || ent_walkerHop(ux, uz))) { W.pushT = 0; moved = 0.45; }   // WALK_HOP_212: no ledge to climb - a small object is hopped over
        } else W.pushT = 0;
      }
    } else if (now - (W.floorAt || 0) > 400) {   // standing: the floor under him taken again now and then (a door opened, a floor shown)
      W.floorAt = now;
      const y = ent_walkerFloor(W.x, W.z, W.fy + WALK_UP);
      if (Number.isFinite(y) && Math.abs(y - W.fy) > 0.01) W.fy = y;
    }
    // the eye follows the floor: up in about 60 ms, down in about 110 (never more than 0.4 under its height)
    const want = W.fy + W.eye, dy = want - W.ey;
    W.ey += dy * (1 - Math.exp(-(dt * 1000) / (dy > 0 ? 60 : 110)));
    if (W.ey < want - 0.4) W.ey = want - 0.4;
    // his figure and its walk
    const g = W.fig;
    if (g) {
      g.position.set(W.x, Math.max(W.ey - W.eye, W.fy), W.z);   // WALK_PIP_470: on the floor at once when he steps up (the eased eye left him under the step's edge for a frame)
      g.rotation.y = W.yaw;
      W.walked += moved;
      const sw = moved > 1e-5 ? Math.sin(W.walked * 2.6) * 0.5 : 0;
      if (W.legs && W.legs.length === 2) { W.legs[0].rotation.x = sw; W.legs[1].rotation.x = -sw; W.arms[0].rotation.x = -sw * 0.7; W.arms[1].rotation.x = sw * 0.7; g.rotation.z = 0; }
      else g.rotation.z = sw * 0.04;   // WALKER_LEVI_471: one figure - a slight sway from side to side with each step
      W.cone.rotation.x = -W.pitch;
    }
    ent_walkerCam(false);
    if (moved > 0 || turn) cam_decideSoon(400);
  }
  // WALK_PLACE_471 (the user, 1.12.2026 17:34: "אחרי שאני הולך איתו ולוחץ על מתג אחר הוא נתקע"; 17:38, "ב" - the walker goes to the
  // place, and the walk goes on from there): a place's or a view's button pressed in walk mode flew to its view, and at the flight's end
  // the walker took the eye back at once - the view "stuck" on him where he was. Now the walk ends for the flight, and at its end it
  // starts again from that view: the walker on the floor before the place looked at, as when the walk is started from a view (below).
  // A flight the user stops himself (a drag) does not start it again. ctx.shared.walkMode.flyAway (70-ui.js fly, in walk mode)
  function ent_walkFlyAway(pos, target, dur, opts) {
    const was = ent_wm.on;
    if (was) ent_walkModeSet(false);
    flyTo(pos, target, dur, opts);
    ent_wm.resume = was;
  }
  function ent_walkViewStart(p, q) {   // WALK_VIEW_472: the walk's own start of the view the eye stands at, or null
    const F = ctx && ctx.shared && ctx.shared.flyPoints;
    if (!F) return null;
    for (const k in F) {
      const w = F[k];
      if (!w || !Array.isArray(w.walk) || !Array.isArray(w.pos) || !Array.isArray(w.target)) continue;
      if (Math.hypot(p.x - w.pos[0], p.y - w.pos[1], p.z - w.pos[2]) < 4 && Math.hypot(q.x - w.target[0], q.y - w.target[1], q.z - w.target[2]) < 4) return w.walk;
    }
    return null;
  }
  // WALK_START_483 (the City of David, now that its houses are the walker's - WALK_CITY_483, WALK_BARRIER_483): the walk began under the
  // point the view looks at, as it is - inside a house (he then walked out through its wall, from within), or, when the view's point
  // hung over the lower city (a pan keeps the target's height), on a roof. Where a thing never stood upon (userData.walkBarrier: a house,
  // its roof, a fence) is over or under the start, he starts on the nearest spot that is free of one - the lane beside it: rings of an
  // amah round the start, twelve ways each, to 16 amot. A spot is taken when the floor seen from above there is no barrier and no more
  // than 8 amot off his own, goes on (within a step) 0.6 to four sides, and is not a high thing's top (nothing free of a barrier 3 amot
  // round it lies more than 4.2 under it - the city's wall, a tower). Elsewhere - no barrier over or under him, as everywhere in Beit
  // Sheni and in the Temple's own courts - nothing changes. Returns [x, z, fy], or null to keep the start
  function ent_walkStartFree(x, z, fy) {
    if (!Number.isFinite(fy)) return null;
    const list = ent_solids("floor"), ray = new Raycaster(), o = new Vector3();
    const top = (sx, sz) => { ray.set(o.set(sx, fy + 40, sz), CAM_DOWN); ray.near = 0; ray.far = 80; try { return ent_intersect.first(ray, list); } catch (_) { return null; } };
    const bar = (h) => !!(h && h.object && h.object.userData && h.object.userData.walkBarrier);
    if (!bar(top(x, z))) return null;
    for (let r = 1; r <= 16; r++) for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6 + r * 0.26, sx = x + Math.sin(a) * r, sz = z + Math.cos(a) * r, h = top(sx, sz);
      if (!h || bar(h) || Math.abs(h.point.y - fy) > 8) continue;
      let ok = true;
      for (const [dx, dz] of [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]) { const g = top(sx + dx, sz + dz); if (!g || bar(g) || Math.abs(g.point.y - h.point.y) > WALK_UP) { ok = false; break; } }
      for (let j = 0; ok && j < 8; j++) { const g = top(sx + Math.sin(j * Math.PI / 4) * 3, sz + Math.cos(j * Math.PI / 4) * 3); if (g && !bar(g) && g.point.y < h.point.y - 4.2) ok = false; }
      if (ok) return [sx, sz, h.point.y];
    }
    return null;
  }
  function ent_walkModeSet(on) {
    on = !!on;
    ent_wm.resume = false;   // WALK_PLACE_471: a walk set on or off by hand - no flight's walk after it
    if (on === ent_wm.on) return;
    ent_wm.on = on;
    const p = camera.position, q = controls.target;
    // nothing of a move begun before (or kept while he walked) goes on after: the wheel's zoom, a lift, the arrows' glide, the controls' own
    try { ent_zoom.pending = 0; ent_zoom.held = false; } catch (_) {}
    Object.assign(ent_lift, { up: false, down: false, upTo: 0, downTo: 0, v: 0, pending: 0 });
    Object.assign(ent_walk, { fwd: false, back: false, left: false, right: false, fwdTo: 0, backTo: 0, v: 0, vs: 0 });
    if (on) {
      if (flyAnim) cam_flyStop();
      // where he stands: the floor under the point the view looks at (else under the eye); facing away from the eye
      const v = cam.tmp.copy(q).sub(p); v.y = 0;
      if (v.lengthSq() < 1e-6) v.set(1, 0, 0);
      v.normalize();
      let yaw = Math.atan2(v.x, v.z);
      let x = q.x, z = q.z, fy = ent_walkerFloor(q.x, q.z, q.y + 1.2);
      // WALK_VIEW_472 (the user, 1.12.2026 21:15, "4. כן": from the view "העזרה" of Beit Sheni he started in the pocket by the walk to the
      // yesod; he starts in the open court before the altar): a view of ctx.shared.flyPoints may say where the walk starts from it -
      // walk: [x, z, yaw] - while the eye still stands at that view (a few amot of slack: the flight's end, the camera's own corrections)
      const vw = ent_walkViewStart(p, q), vwY = vw ? ent_walkerFloor(vw[0], vw[1], q.y + 3) : NaN;
      if (vw && Number.isFinite(vwY)) { x = vw[0]; z = vw[1]; fy = vwY; yaw = vw[2]; }
      // WALK_START_470 (the scan: from the first view - the house's middle under it - he started inside the closed house): from far off
      // (90 amot and more) he starts before what the view looks at - on the first floor with no roof over it, from the view's point toward
      // the eye - facing it; from near, under the view's point as before
      // WALK_UNDER_470 (the scan of 1.12.2026: from the place "המזבח" of Beit Sheni, 85 amot off, he started under the ramp's head - inside
      // the altar's structure, the eye behind him one amah from the ramp): from near too, when the floor under the view's point has a roof
      // over it and the eye has none (the view looks from outside at a point under a ramp or an overhang), he starts as from far - on the
      // first open floor toward the eye. An eye inside a house (its rooms seen from within) - under the view's point, as before
      const under = !vw && p.distanceTo(q) <= 90 && Number.isFinite(fy) && ent_roofed(new Vector3(q.x, fy + ent_wm.eye, q.z)) && !ent_roofed(p);
      // WALK_SEEN_484 (a report passed on by the user, 5.12.2026 19:54: "כשמפעילים הליכה בהקטנה הענין מסתבך"): found - the view made small
      // with the wheel (the zoom keeps the point under the cursor, so the view's point - the orbit's own target - drifts: after 25
      // notches it lay on the Mount's floor 150 amot behind the House, hidden by it), then the walk button: he started under that
      // hidden point, in a far corner of the Mount, facing a wall - not at what the picture's middle shows. Now, from far (90 amot and
      // more), in a view zoomed by the wheel since the last flight (ent_wm.wheeled - a view as a flight left it keeps its own point: the
      // check of every place's view, 228 of them, showed six whose point stands 40 amot and more behind what the ray meets first - a
      // gate seen over its ramp, the chel, the Mount of Olives - and they start where they did): the first thing the middle of the picture shows (a ray from the eye through the view's point, on the solids and on
      // the walk's own - the City of David); when it lies more than 40 amot (level) from the view's point, that point is not what is
      // seen and is left: inside the Temple Mount he starts at the house's own start of a walk (ctx.shared.walkHome [x, z, yaw] - the
      // open court before the altar, facing the House), and outside it on the lowest open ground that goes on (three samples within
      // WALK_UP), from what is seen toward the eye, within 60 amot - facing it. A view whose point is what is seen: as before.
      let seenStart = false;
      if (ent_wm.wheeled && !(vw && Number.isFinite(vwY)) && p.distanceTo(q) > 90) {
        try {
          const ray = ent_look.ray || (ent_look.ray = new Raycaster()), dirS = new Vector3().subVectors(q, p).normalize();
          ray.camera = camera; ray.set(p, dirS); ray.near = 0.5; ray.far = 8000;
          const hA = ent_intersect.first(ray, ent_solids(false)), wOnly = ent_solids("walkOnly"), hB = wOnly.length ? ent_intersect.first(ray, wOnly) : null;
          const hS = hA && hB ? (hA.distance <= hB.distance ? hA : hB) : hA || hB;
          if (hS && Math.hypot(hS.point.x - q.x, hS.point.z - q.z) > 40) {
            const S = (ctx && ctx.shared) || {}, sx0 = hS.point.x, sz0 = hS.point.z, inMount = typeof S.harHabayitHas === "function" ? S.harHabayitHas(sx0, sz0) : true, H0 = S.walkHome;
            if (inMount && Array.isArray(H0)) {
              const hy = ent_walkerFloor(H0[0], H0[1], 400);
              if (Number.isFinite(hy)) { x = H0[0]; z = H0[1]; fy = hy; yaw = H0[2]; seenStart = true; }
            } else if (!inMount) {
              const hx = p.x - sx0, hz = p.z - sz0, hl = Math.hypot(hx, hz) || 1, ys = [];
              for (let d = 0; d <= 60; d += 2.5) { const sx = sx0 + (hx / hl) * d, sz = sz0 + (hz / hl) * d; ys.push([ent_walkerFloor(sx, sz, 400), sx, sz]); }
              let low = Infinity;
              for (let i = 0; i + 2 < ys.length; i++) { const a = ys[i][0], b = ys[i + 1][0], c = ys[i + 2][0]; if (Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c) && Math.max(a, b, c) - Math.min(a, b, c) <= WALK_UP && a < low) low = a; }
              for (const [y, sx, sz] of ys) if (Number.isFinite(y) && y <= low + WALK_UP && ent_walkOpen(sx, y, sz)) { x = sx; z = sz; fy = y; seenStart = true; break; }
            }
          }
        } catch (_) {}
      }
      if (!seenStart && !(vw && Number.isFinite(vwY)) && (p.distanceTo(q) > 90 || under)) {
        const hx = p.x - q.x, hz = p.z - q.z, hl = Math.hypot(hx, hz) || 1, at = new Vector3();
        let d0 = -1;
        for (let d = 0; d <= 70; d += 2.5) {
          const sx = q.x + (hx / hl) * d, sz = q.z + (hz / hl) * d, y = ent_walkerFloor(sx, sz, q.y + 1.2);
          if (!Number.isFinite(y)) continue;
          if (ent_walkOpen(sx, y, sz)) { x = sx; z = sz; fy = y; d0 = d; break; }   // WALK_SKY_470
        }
        // WALK_DOWN_470 (the scan of 1.12.2026: from the far view of "מזבח הנחושת" he started on the altar's ledge, six amot over the
        // court): when the view's point itself stands on an open floor raised over the ground before it (the altar's top, its ledges), he
        // starts on that ground - the first point out from there whose floor is within WALK_UP of the lowest floor that goes on (three
        // samples, five amot, within WALK_UP: not a pit) in the next thirty amot toward the eye; and the fourteen amot further out keep to
        // that floor (WALK_UP, not 8). Out of a roofed house (d0 > 0, the threshold first) - as before
        let tol = 8;
        if (d0 === 0) {
          tol = WALK_UP;
          const ys = [];
          for (let d = 0; d <= 30; d += 2.5) { const sx = q.x + (hx / hl) * d, sz = q.z + (hz / hl) * d; ys.push([d, ent_walkerFloor(sx, sz, q.y + 1.2), sx, sz]); }
          let low = Infinity;
          for (let i = 0; i + 2 < ys.length; i++) {
            const a = ys[i][1], b = ys[i + 1][1], c = ys[i + 2][1];
            if (Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c) && Math.max(a, b, c) - Math.min(a, b, c) <= WALK_UP && a < low) low = a;
          }
          if (fy > low + WALK_UP) {
            for (const [d, y, sx, sz] of ys) {
              if (Number.isFinite(y) && y <= low + WALK_UP && ent_walkOpen(sx, y, sz)) { x = sx; z = sz; fy = y; d0 = d; break; }   // WALK_SKY_470
            }
          }
        }
        // and some fourteen amot further out, where the floor goes on - the house before him, not its wall at his nose (the first open
        // floor is often the threshold itself)
        for (let d = d0 + 14; d0 >= 0 && d > d0; d -= 2) {
          const sx = q.x + (hx / hl) * d, sz = q.z + (hz / hl) * d, y = ent_walkerFloor(sx, sz, q.y + 1.2);
          if (Number.isFinite(y) && Math.abs(y - fy) < tol && ent_walkOpen(sx, y, sz)) { x = sx; z = sz; fy = y; break; }   // WALK_SKY_470
        }
      }
      if (!Number.isFinite(fy)) { x = p.x; z = p.z; fy = ent_walkerFloor(p.x, p.z, p.y); }
      if (!Number.isFinite(fy)) fy = Math.max(0, q.y);
      { const st = ent_walkStartFree(x, z, fy); if (st) { x = st[0]; z = st[1]; fy = st[2]; } }   // WALK_START_483: not in a house, not on its roof
      Object.assign(ent_wm, { x, z, fy, ey: fy + ent_wm.eye, yaw, pitch: -0.08, walked: 0, turnL: false, turnR: false, run: false, drag: null, tight: false });
      ent_walkerFig();
      controls.enabled = false;
      ent_walkerPip(true);
      ent_walkerView(ent_wm.view);
    } else {
      ent_walk.fwd = ent_walk.back = ent_walk.left = ent_walk.right = false;
      ent_wm.turnL = ent_wm.turnR = false;
      ent_wm.drag = null;
      if (ent_wm.fig) ent_wm.fig.visible = false;
      ent_walkerPip(false);
      // the view stays where it was, turning about the place where he stood
      { const f = ent_walkerDir(ent_wv.a, 0), k = Math.max(8, (controls.minDistance || 0) + 1); q.set(p.x + f.x * k, p.y - 0.8, p.z + f.z * k); }   // (the eye stays where it was - his, or the one behind him; the target past the controls' least distance)
      controls.enabled = true;
      cam.lookLock = false;
      cam_killInertia();
      controls.update();
      cam_decide();
    }
    try { document.documentElement.classList.toggle("tm-walk", on); } catch (_) {}
    if (ctx && ctx.shared && ctx.shared.walkMode) ctx.shared.walkMode.on = on;
    if (ctx && ctx.shared && typeof ctx.shared.xcardWalk === "function") { try { ctx.shared.xcardWalk(on); } catch (_) {} }   // WALK_CARD_470: the open card off the walker's side
    //@@slot ent_walkModeSet
  }
  // VR_470 (the user, 1.12.2026: "צריך להתאים לVR"; "אולי ברירת מחדל כבוי - ורק עם הרשאה בתפריט מסך הבחירה נדלק"; "6. כן" - and where
  // Otzaria has no VR, only in the HTML for viewing without Otzaria): EXPERIMENTAL VR. Nothing of it runs unless the choice screen's switch
  // allows it (localStorage "tm.vr.allow", unified/shell.html) and the browser offers an immersive VR session (WebXR) - then the button 🥽
  // stands in the nav box. In VR the viewer stands where the walker stands (walk mode's floor and heading, ent_wm): the headset's own
  // height and turning on top of it, in amot (the rig scaled by 1 / 0.48 - the amah of 48 cm); the left stick walks (on the floor, up steps,
  // along walls - as the walker), the right stick turns by 30 degrees. Leaving VR - back to the screen as it was. Untested on a headset here.
  var ent_xr = { on: false, rig: null, session: null, supported: null, snapT: 0, camParent: null, camPos: new Vector3(), camQuat: new Quaternion(), tgt: new Vector3(), near: 0.1 };
  function ent_vrAllowed() { try { return localStorage.getItem("tm.vr.allow") === "1"; } catch (_) { return false; } }
  function ent_vrCheck() {   // the browser's answer - asked again until it is "yes" (VR_BTN_471: a headset connected after the first press is found)
    if (ent_xr.supported === true) return Promise.resolve(true);
    const xr = navigator.xr;
    if (!xr || typeof xr.isSessionSupported !== "function") { ent_xr.supported = false; return Promise.resolve(false); }
    return xr.isSessionSupported("immersive-vr").then((ok) => (ent_xr.supported = !!ok), () => (ent_xr.supported = false));
  }
  function ent_xrPlace() {   // the rig on the walker's floor, turned to his heading (the headset looks along -z: half a turn)
    const r = ent_xr.rig;
    if (!r) return;
    r.position.set(ent_wm.x, ent_wm.fy, ent_wm.z);
    r.rotation.set(0, ent_wm.yaw + Math.PI, 0);
    r.updateMatrixWorld(true);
  }
  async function ent_vrStart() {
    if (ent_xr.on || !ent_vrAllowed() || !(await ent_vrCheck())) return false;
    let session = null;
    try { session = await navigator.xr.requestSession("immersive-vr", { optionalFeatures: ["local-floor", "bounded-floor"] }); } catch (e) { console.warn("[vr] no session:", e && e.message); return false; }
    if (flyAnim) cam_flyStop();
    if (!ent_wm.on) ent_walkModeSet(true);
    if (ent_wm.fig) ent_wm.fig.visible = false;
    ent_walkerPip(false);
    ent_xr.camParent = camera.parent; ent_xr.camPos.copy(camera.position); ent_xr.camQuat.copy(camera.quaternion); ent_xr.tgt.copy(controls.target); ent_xr.near = camera.near;
    const rig = ent_xr.rig || (ent_xr.rig = new Group());
    rig.name = "tm-vr-rig";
    scene.add(rig);
    rig.add(camera);
    camera.position.set(0, 0, 0); camera.quaternion.identity();
    camera.near = 0.05; camera.updateProjectionMatrix();
    rig.scale.setScalar(1 / 0.48);
    ent_xrPlace();
    try { if (ent_hq.on) ent_hq.set(false, false); } catch (_) {}
    renderer.xr.enabled = true;
    try { renderer.xr.setReferenceSpaceType("local-floor"); } catch (_) {}
    try { await renderer.xr.setSession(session); } catch (e) { console.warn("[vr] the session did not start:", e && e.message); ent_vrEnded(); return false; }
    ent_xr.session = session;
    ent_xr.on = true;
    session.addEventListener("end", ent_vrEnded);
    try { document.documentElement.classList.add("tm-vr"); } catch (_) {}
    return true;
  }
  function ent_vrEnded() {
    ent_xr.on = false;
    ent_xr.session = null;
    renderer.xr.enabled = false;
    if (ent_xr.rig) { (ent_xr.camParent || scene).add(camera); scene.remove(ent_xr.rig); }
    camera.position.copy(ent_xr.camPos); camera.quaternion.copy(ent_xr.camQuat); controls.target.copy(ent_xr.tgt);
    camera.near = ent_xr.near || 0.1; camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    try { document.documentElement.classList.remove("tm-vr"); } catch (_) {}
    if (ent_wm.on) { ent_walkerPip(true); ent_walkerView(ent_wm.view); }
  }
  function ent_xrStep() {   // the sticks: the left walks along the head's heading, the right turns by 30 degrees
    const s = ent_xr.session;
    if (!s) return;
    let mx = 0, mz = 0, turn = 0;
    for (const src of s.inputSources || []) {
      const gp = src.gamepad;
      if (!gp || !gp.axes || !gp.axes.length) continue;
      const ax = gp.axes.length >= 4 ? [gp.axes[2], gp.axes[3]] : [gp.axes[0], gp.axes[1] || 0];
      if (src.handedness === "right") turn = ax[0]; else { mx = ax[0]; mz = ax[1]; }
    }
    const now = performance.now(), dt = Math.min(50, ent_view.dt) / 1000;
    if (Math.abs(turn) > 0.7 && now - ent_xr.snapT > 350) { ent_xr.snapT = now; ent_wm.yaw -= Math.sign(turn) * (Math.PI / 6); }
    if (ent_wm.hop) ent_walkerHopStep(dt);   // WALK_HOP_212: a hop under way ends in VR too
    else if (Math.hypot(mx, mz) > 0.15) {
      const head = renderer.xr.getCamera(), f = ent_wv.a;
      head.getWorldDirection(f); f.y = 0;
      if (f.lengthSq() > 1e-6) {
        f.normalize();
        const r = ent_wv.b.set(-f.z, 0, f.x), pace = WALK_PACE * Math.min(1, Math.hypot(mx, mz));
        const d = ent_wv.c.set(f.x * -mz + r.x * mx, 0, f.z * -mz + r.z * mx);
        const L = d.length();
        if (L > 1e-6) ent_walkerMove(d.multiplyScalar((pace * dt) / L));
      }
    } else if (now - (ent_wm.floorAt || 0) > 400) {
      ent_wm.floorAt = now;
      const y = ent_walkerFloor(ent_wm.x, ent_wm.z, ent_wm.fy + WALK_UP);
      if (Number.isFinite(y)) ent_wm.fy = y;
    }
    ent_wm.ey = ent_wm.fy + ent_wm.eye;
    ent_xrPlace();
  }
  {   // walk mode's drag: the mouse or one finger turns him (left / right) and lifts or lowers his look (up / down)
    const el = renderer.domElement;
    el.addEventListener("pointerdown", (e) => {
      if (!ent_wm.on || e.button !== 0 || ent_load.loading) return;
      ent_wm.drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
    }, true);
    el.addEventListener("pointermove", (e) => {
      const D = ent_wm.drag;
      if (!ent_wm.on || !D || e.pointerId !== D.id) return;
      const k = (2 * Math.PI) / Math.max(400, viewWH[0] || el.clientWidth || 1000);
      ent_wm.yaw -= (e.clientX - D.x) * k * 1.2;
      ent_wm.pitch = Math.max(-1.25, Math.min(1.1, ent_wm.pitch - (e.clientY - D.y) * k));
      D.x = e.clientX; D.y = e.clientY;
    }, true);
    const end = (e) => { if (ent_wm.drag && (!e || e.pointerId === ent_wm.drag.id)) ent_wm.drag = null; };
    el.addEventListener("pointerup", end, true);
    el.addEventListener("pointercancel", end, true);
    window.addEventListener("pointerup", end, true);
    // turning (Ctrl + ← →, Q E), running (Shift), the view (V)
    const TURN = { q: "turnL", e: "turnR", Q: "turnL", E: "turnR", "/": "turnL", "ק": "turnR" };
    window.addEventListener("keydown", (e) => {
      if (!ent_wm.on || e.altKey || e.metaKey) return;
      const t = e.target;
      if (t && t.nodeType === 1 && (/^(INPUT|TEXTAREA|SELECT)$/i.test(t.tagName || "") || t.isContentEditable)) return;
      ent_wm.run = !!e.shiftKey;
      if (e.ctrlKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { ent_wm[e.key === "ArrowLeft" ? "turnL" : "turnR"] = true; e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (e.ctrlKey) return;
      if (TURN[e.key]) { ent_wm[TURN[e.key]] = true; e.preventDefault(); return; }
      if (e.key === "v" || e.key === "V" || e.key === "ה") { ent_walkerView(ent_wm.view === "third" ? "first" : "third"); e.preventDefault(); return; }
      if (e.key === "Home") { ent_walkerStraighten(); e.preventDefault(); return; }   // WALK_LEVEL_480
      if (e.key === "Escape") { ent_walkModeSet(false); e.preventDefault(); e.stopImmediatePropagation(); }   // (Esc ends walk mode, and nothing else)
    }, true);
    window.addEventListener("keyup", (e) => {
      ent_wm.run = !!e.shiftKey;
      if (e.key === "ArrowLeft") ent_wm.turnL = false;
      if (e.key === "ArrowRight") ent_wm.turnR = false;
      if (TURN[e.key]) ent_wm[TURN[e.key]] = false;
      if (e.key === "Control") ent_wm.turnL = ent_wm.turnR = false;
    }, true);
    window.addEventListener("resize", () => { if (ent_wm.on) { ent_walkerPipSize(); ent_walkerPadPlace(); } });
  }
  //@@slot after-ent_walkModeSet-note
  var ent_sec = { on: false, axis: "z", v: 0, plane: new Plane(new Vector3(0, 0, -1), 0), sides: new Map() };
  function ent_sectionMaterial(m) {
    if (!m || m.isShaderMaterial || m.isSpriteMaterial) return;
    const P = ent_sec.plane;
    if (m.clippingPlanes && m.clippingPlanes.length === 1 && m.clippingPlanes[0] === P) return;
    //@@slot ent_sectionApply-note-2
    if (!ent_sec.sides.has(m)) ent_sec.sides.set(m, m.clippingPlanes && m.clippingPlanes.length ? FrontSide : m.side);
    m.clippingPlanes = [P];
    m.clipShadows = true;
    m.side = DoubleSide;
    m.needsUpdate = true;
  }
  function ent_sectionObject(o) {
    //@@slot ent_sectionApply-note
    if (!(o.isMesh || o.isLine || o.isPoints) || !o.material) return;
    if (Array.isArray(o.material)) { for (const m of o.material) ent_sectionMaterial(m); }
    else ent_sectionMaterial(o.material);
  }
  // SECTION_DIRTY_441 (issue #2, R3 - "חתך יציב ללא סריקה מלאה"): while the section is on, the model is walked for materials not yet cut
  // every fourth frame, and at once when something marked a change - a wall's material swapped by the fade (70-ui.js hideStart:
  // ctx.shared.sectionDirty) or a module's ctx.requestRender(); until now every frame (30,000 objects)
  var ent_secN = 0;
  function ent_sectionApply(force) {
    if (!ent_sec.on || !ctx || !ctx.root) return;
    if (!force && !ent_sec.dirty && (++ent_secN & 3)) return;
    ent_sec.dirty = false;
    ctx.root.traverse(ent_sectionObject);
  }
  function ent_sectionSet(on, axis, v) {
    on = !!on;
    if (axis === "x" || axis === "z" || axis === "y") ent_sec.axis = axis;
    if (Number.isFinite(v)) ent_sec.v = v;
    const P = ent_sec.plane;
    //@@slot ent_sectionSet
    if (on !== ent_sec.on) {
      ent_sec.on = on;
      renderer.localClippingEnabled = on || renderer.localClippingEnabled;
      if (on) ent_sectionApply(true);
      else {
        for (const [m, side] of ent_sec.sides) {
          if (m.clippingPlanes && m.clippingPlanes.indexOf(P) >= 0) m.clippingPlanes = null;
          m.clipShadows = false;
          m.side = side;
          m.needsUpdate = true;
        }
        ent_sec.sides.clear();
      }
    }
    try { document.documentElement.classList.toggle("tm-section", on); } catch (_) {}
    if (ctx && ctx.shared && ctx.shared.section) Object.assign(ctx.shared.section, { on: ent_sec.on, axis: ent_sec.axis, v: ent_sec.v });
    //@@slot ent_sectionSet-2
  }
  // 1.0.1-H (the user: "נתקע ולא מסתובב נכון"): pointer safety for the embedded webview. OrbitControls (r160) captures the pointer on
  // pointerdown and ends a drag only on a pointerup that reaches the canvas. Inside the host app the release can be lost (the button is let
  // go outside the webview, or the host takes the mouse) and setPointerCapture may throw before the drag listeners are attached; then the
  // controls stay in "rotate" (every later mouse move turns the view) or never rotate at all. Two guards: (1) setPointerCapture /
  // releasePointerCapture never throw; (2) a pointer's drag is ended by a synthetic pointerup on the canvas when the window sees its release
  // elsewhere, when a mouse move arrives with no button pressed, when its capture is lost, or when the window loses focus / is hidden.
  // The synthetic event carries __tmSynthetic so the UI's click handlers (measuring, labels) ignore it.
  // 1.0.1-K (review entry-pointersafety-single-pointer): EVERY pointer that is down on the canvas is tracked (a Map by pointerId) - 1.0.1-H
  // kept only the last one, so a pinch whose two releases were lost left OrbitControls with a phantom finger (every later one-finger
  // drag zoomed instead of turning). Blur / hide end them all, one synthetic pointerup each. A pointercancel is OrbitControls' own
  // business (it listens to it), so it only clears the entry.
  (function pointerSafety(el) {
    for (const name of ["setPointerCapture", "releasePointerCapture"]) {
      const orig = el[name];
      if (typeof orig !== "function") continue;
      el[name] = function(id) {
        try {
          return orig.call(el, id);
        } catch (_) {
          return void 0;
        }
      };
    }
    const active = new Map();   // pointerId -> {id, type, primary, x, y}: the pointers that went down on the canvas and are not released
    const endOne = (a, x, y) => {
      if (!a || !active.has(a.id)) return;
      active.delete(a.id);
      let ev = null;
      try {
        ev = new PointerEvent("pointerup", { bubbles: true, cancelable: true, pointerId: a.id, pointerType: a.type, isPrimary: !!a.primary,
          clientX: x == null ? a.x : x, clientY: y == null ? a.y : y, button: 0, buttons: 0 });
      } catch (_) {
        return;
      }
      ev.__tmSynthetic = true;
      el.dispatchEvent(ev);
    };
    const endAll = () => {
      for (const a of Array.from(active.values())) endOne(a);
    };
    el.addEventListener("pointerdown", (e) => {
      if (!e.__tmSynthetic) active.set(e.pointerId, { id: e.pointerId, type: e.pointerType, primary: e.isPrimary, x: e.clientX, y: e.clientY });
    });
    el.addEventListener("pointerup", (e) => {
      if (!e.__tmSynthetic) active.delete(e.pointerId);
    });
    el.addEventListener("pointercancel", (e) => {
      active.delete(e.pointerId);
    });
    el.addEventListener("lostpointercapture", (e) => {
      const a = active.get(e.pointerId);
      if (a) endOne(a, e.clientX, e.clientY);
    });
    window.addEventListener("pointerup", (e) => {
      const a = active.get(e.pointerId);
      if (a && e.target !== el) endOne(a, e.clientX, e.clientY);
    }, true);
    window.addEventListener("pointercancel", (e) => {
      const a = active.get(e.pointerId);
      if (a && e.target !== el) endOne(a, e.clientX, e.clientY);   // cancelled elsewhere (no capture): OrbitControls never hears of it
    }, true);
    window.addEventListener("pointermove", (e) => {
      const a = active.get(e.pointerId);
      if (a) {
        a.x = e.clientX;
        a.y = e.clientY;
      }
      if (e.pointerType === "mouse" && e.buttons === 0) {
        for (const b of Array.from(active.values())) if (b.type === "mouse") endOne(b, e.clientX, e.clientY);
      }
    }, true);
    window.addEventListener("blur", () => endAll());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) endAll();
    });
  })(renderer.domElement);
  var flyAnim = null;
  var ent_flyLastT = null;   // DEMO_PAUSE_FLY_420: the frame's time of the flight's last step
  // 1.9.2 / 1.3.4: a flight's eye nearer the zenith of its target than ENT_MIN_POLAR is tilted to it - the same distance, the same side
  // (the small offset that set the picture's up), or from the south when there is none
  function ent_tiltFromZenith(p, q) {
    const d = p.clone().sub(q), r = d.length();
    if (!(r > 1e-6)) return p;
    const h = Math.hypot(d.x, d.z), phi = Math.atan2(h, d.y);
    // CAM_219 (2): and from the nadir too (OrbitControls' maxPolarAngle): the first update() after a landing changes nothing
    const lim = d.y > 0 ? ENT_MIN_POLAR : ENT_POLAR;
    if (d.y > 0 ? phi >= lim - 1e-4 : phi <= lim + 1e-4) return p;
    const ux = h > 1e-3 ? d.x / h : 0, uz = h > 1e-3 ? d.z / h : 1;
    const nh = r * Math.sin(lim), ny = r * Math.cos(lim);
    return new Vector3(q.x + ux * nh, q.y + ny, q.z + uz * nh);
  }
  // CAM_RESET_N8 (the user, 24.11.2026: "בכל כרטיס שנפתח, המודל 'רץ' באוויר הלוך וחזור עד שהוא מתמקם", gone after a refresh - a state that stays from
  // the clicks before): what a place's or a view's click starts from: no flight, no glide of a drag, no pending zoom or lift, no look
  // lock, and no demonstration that still drives the eye (stopDemos) - the flight of the click is then the ONLY writer of the camera
  const camResetImpl = () => {
    let pres = false;
    try { const T = ctx.shared.tour; pres = !!(T && typeof T.state === "function" && T.state().running); } catch (_) {}
    try { if (!pres && typeof ctx.shared.stopDemos === "function") ctx.shared.stopDemos(); } catch (_) {}   // (the presentation drives its own scenes)
    flyAnim = null;
    ent_lift.pending = 0; ent_lift.v = 0;
    cam_killInertia();
    ent_zoom.pending = 0;
    cam_lookEnd();
    cam.lookLock = false;
    cam.lookForce = false;   // ULAM_PILL_470
    cam.decideAt = 0;
    cam_drag = null;
  };
  function flyTo(pos, target, dur, opts) {
    // CAM_RESET_N8: a far flight (the Shiloach spring, 600 amot) takes longer than a near one, not 1.6 s for any distance
    if (dur == null) { const far = camera.position.distanceTo(new Vector3(...pos)); dur = Math.max(1600, Math.min(3600, 1000 + 9 * far)); }
    cam_killInertia();   // CAM_219 (2): the glide of a drag just before is spent where it stands
    cam_lookEnd();   // 1.2.0
    cam.lookLock = false;   // a flight decides afresh (cam_decide at its end)
    cam.lookForce = false;   // ULAM_PILL_470: (opts.look - below)
    ent_zoom.pending = 0;   // 1.0.1-K: a fly cancels a smooth zoom that is still running
    ent_viewInclude(target);   // 1.0.1-L (L.87): a flight's target is always inside the limits of the view
    ent_flyLastT = null;   // DEMO_PAUSE_FLY_420
    flyAnim = {
      t0: performance.now(),
      dur,
      p0: camera.position.clone(),
      p1: ent_tiltFromZenith(new Vector3(...pos), new Vector3(...target)),   // 1.9.2 / 1.3.4: never straight down
      c0: controls.target.clone(),
      c1: new Vector3(...target),
      look: !!(opts && opts.look)   // ULAM_PILL_470: it ends in "look" - a drag turns the view in place (the pill "כניסה לאולם": the hall's far wall is nearer than CAM_NEAR)
    };
    // 1.0.4: a target close to the flight's eye is a thing to orbit round (ent_passOn), if the flight ends under a roof (the animation loop)
  }
  // ===== 1.0.1-K: two-finger zoom (the user: "תוסיף אופציה להגדלת זום או להקטנה באמצעות שתי אצבעות על עכבר על לפטופ") =====
  // A touchpad pinch reaches the page as "wheel" events with ctrlKey = true and small deltaY (Chromium / WebView2: the pinch scale is
  // exp(-deltaY / 100)); without preventDefault the WEBVIEW zooms (the whole page - and a page zoom below 100% was exactly the DPR bug).
  // r160's OrbitControls treats it as a plain wheel (0.95 ^ (|deltaY| / 100): a 10% pinch zoomed 0.5%), and skips preventDefault while a
  // drag is on. So the canvas gets its own non-passive capture listener: a pinch (ctrlKey, pixel deltas below 50) follows the fingers
  // (distance * exp(deltaY / 100)); a two-finger slide (no ctrlKey, pixel deltas below 50: a mouse notch is 100 or 120, or a line/page
  // delta) zooms at 0.1% per pixel; a Ctrl + mouse-wheel notch zooms 5% like the plain wheel. All three are applied smoothly by the
  // animation loop (ent_zoom.pending, in log-distance units, eased at 35% a frame) and clamped to [minDistance, maxDistance]. OrbitControls
  // is kept out of these events by switching its enableZoom off during their dispatch only (restored in a window bubble listener and at
  // the next frame): its touch pinch, middle-button dolly and plain mouse wheel are unchanged; other listeners (the presentation pauses on
  // a wheel) still see the event.
  var ent_zoom = { pending: 0, held: false, off: new Vector3(), anchor: null, aT: 0, ax: 0, ay: 0, P: new Vector3(), O: new Vector3(), cur: 0, notch: false };   // notch: WHEEL_9_NZR
  // CURSOR_211 (the user, 14.11.2026: "עוד לא הוספת לי סמן כפי שדיברנו"; 12.11.2026: "יהיה אפשר לעמוד עם סמן (בצורת זכוכית מגדלת)"):
  // the cursor over the model is a magnifying glass at all times - a style rule on the canvas; a label's hand ("pointer") still wins
  try {
    const st = document.createElement("style");
    st.textContent = "canvas{cursor:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='30' height='30' viewBox='0 0 30 30'><circle cx='12' cy='12' r='8' fill='rgba(255,255,255,0.22)' stroke='%23000' stroke-width='3.4'/><circle cx='12' cy='12' r='8' fill='none' stroke='%23f3dc9a' stroke-width='1.7'/><line x1='18' y1='18' x2='27' y2='27' stroke='%23000' stroke-width='5.4' stroke-linecap='round'/><line x1='18' y1='18' x2='27' y2='27' stroke='%23c9a84c' stroke-width='3' stroke-linecap='round'/><path d='M8.2 12h7.6M12 8.2v7.6' stroke='%23000' stroke-width='1.7'/></svg>\") 12 12, zoom-in}";
    document.head.appendChild(st);
  } catch (_) {}
  // ZOOM_CURSOR_207 (the user, 12.11.2026 20:23: "המקום עליו עומד הסמן - הוא זה שיוגדל בזום"): the point of the model under the cursor -
  // a ray from the cursor (x, y: the canvas's own pixels); the first solid that is seen (not hidden, not see-through, not a sprite, not the
  // sky); over the sky the point of the ray at the target's distance
  var ent_zoomRay = null;
  function ent_zoomAnchor(el, cx, cy) {
    try {
      const r = el.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return null;
      const ray = ent_zoomRay || (ent_zoomRay = new Raycaster());
      ray.setFromCamera(new Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), camera);
      ray.camera = camera;
      ray.near = 0.3;
      ray.far = 3000;
      // Filter before raycasting: the hidden demonstrations/alternate readings and the
      // sky used to be intersected in full, only to have all their hits thrown away.
      const hit = ent_intersect.first(ray, ent_pickable(scene));
      if (hit) return hit.point.clone();
      const d = camera.position.distanceTo(controls.target);
      return ray.ray.origin.clone().addScaledVector(ray.ray.direction, Math.max(4, d));
    } catch (_) {
      return null;
    }
  }
  (function wheelZoom(el) {
    window.__zoomQA = { anchor: () => (ent_zoom.anchor ? ent_zoom.anchor.toArray() : null), at: (x, y) => { const p = ent_zoomAnchor(el, x, y); return p ? p.toArray() : null; } };   // ZOOM_CURSOR_207 (tests)
    const release = () => {
      if (ent_zoom.held) {
        ent_zoom.held = false;
        if (controls) controls.enableZoom = true;
      }
    };
    // PINCH_ANY_NZR: the handler of the canvas's wheel - and, with ui true, of a pinch (Ctrl + wheel) over the house's own panels (below)
    const onWheel = (e, ui) => {
      if (ent_load.loading || !controls) return;
      // WALK_FLOOR_A2 (4): in walk mode the wheel walks (forward when turned away from the user), and the eye climbs and descends with
      // the floors as with the keys; Shift + wheel still lifts (below). WHEEL_WALK_470 (the scan: the wheel did nothing in walk mode - the
      // walker turns the controls off, and the wheel left before it came here): asked before the controls are
      if (ent_wm.on && !ent_xr.on && !e.shiftKey) {
        e.preventDefault();
        if (!ent_zoom.held) {
          ent_zoom.held = true;
          controls.enableZoom = false;
        }
        const dw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : 0;
        if (dw && isFinite(dw)) ent_walkNudge(dw < 0 ? 1 : -1, Math.min(1.5, Math.abs(dw) * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 800 : 1) / 100));
        return;
      }
      if (controls.enabled === false) return;
      // 1.0.2 (M): Shift + wheel raises or lowers the eye (ent_liftWheel), never zooms; Chromium on Windows turns a Shift + wheel into a sideways one (deltaX), so the
      // larger delta counts (a line is 33 pixels, a page 800, as near enough)
      if (e.shiftKey && !e.ctrlKey) {
        e.preventDefault();
        if (!ent_zoom.held) {
          ent_zoom.held = true;
          controls.enableZoom = false;
        }
        const dd = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        if (dd && isFinite(dd)) ent_liftWheel(dd * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 800 : 1));
        return;
      }
      // 1.0.1-L (L.87): a slide mostly sideways on a touchpad (or a tilted wheel) moves nothing: its small vertical part is not a zoom for
      // either handler, and the page does not take it (no sideways scroll or back-swipe)
      // PINCH_ANY_NZR: not a pinch (Ctrl): its zoom is deltaY, whatever sideways part comes with it
      if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        if (!ent_zoom.held) {
          ent_zoom.held = true;
          controls.enableZoom = false;
        }
        return;
      }
      ent_wm.wheeled = true;   // WALK_SEEN_484: the wheel's zoom keeps the point under the cursor - the view's point may no longer be what is seen
      const dy = e.deltaY;
      if (!dy || !isFinite(dy)) {
        if (e.ctrlKey) e.preventDefault();   // a pinch event with no vertical delta: still never zoom the page
        return;
      }
      const pixel = e.deltaMode === 0, small = pixel && Math.abs(dy) < 50;
      let k;
      // PINCH_FLIP_208 (the user, 12.11.2026 22:56: "בעכבר של מחשב נייד, הצביטה... הפוכה, כשפותחים את האצבעות התצוגה רחוקה יותר"): on his
      // laptop's touchpad the pinch came the other way round - so every Ctrl + wheel (his touchpad sends the pinch so) now zooms the other way
      // PINCH_STD_NZR (nav-zoom-rotate, 2.12.2026; the user: the pinch is reversed - on the laptop's touchpad and on a touch screen, fingers
      // apart take the view AWAY and fingers together bring it closer): back to the browsers' own rule. Chromium / Edge / WebView2 send a
      // touchpad pinch as Ctrl + wheel with deltaY = -100 ln(scale): fingers apart (scale > 1) give deltaY < 0. The distance * exp(deltaY / 100)
      // = the distance / scale: fingers 10% apart - the eye 9% closer, the picture 10% larger. A Ctrl + mouse notch zooms as the plain wheel
      // (turned away from the user - closer; PINCH_FLIP_208 had made it the opposite of the plain wheel). A touch screen's pinch (two fingers,
      // pointer events) is OrbitControls' own dolly - fingers apart, closer - and never came here; where a host hands it on as Ctrl + wheel,
      // it is this rule too
      if (e.ctrlKey) k = small ? dy / 100 : Math.sign(dy) * 0.0513;   // pinch: follow the fingers; Ctrl + notch: 5% (= ln(1 / 0.95))
      else if (small) k = dy * 0.001;                                   // two-finger slide on a touchpad
      // WHEEL_9_NZR (2.12.2026; the user: "להאיץ במקצת שיהיה נורמלי ולא ירוץ"): a mouse notch 9% (= ln(1 / 0.91)) - it was 5%, as
      // OrbitControls' own; the touchpad's pinch and slide, the Ctrl + notch (above) and walk mode's wheel are as they were
      else k = Math.sign(dy) * 0.0943 * Math.max(0.3, Math.min(3, Math.abs(dy) / 100));   // a mouse notch (ZOOM_CURSOR_207: by this handler everywhere - to the cursor)
      ent_zoom.notch = !e.ctrlKey && !small;   // WHEEL_9_NZR: a burst of notches is drawn out (ent_zoomStep)
      // ZOOM_CURSOR_207: the point under the cursor, once a burst (a new one after a quarter second, or when the cursor moved)
      const now = performance.now();
      if (ui) {   // PINCH_ANY_NZR: over a panel - toward the view's target, as the + / − buttons
        ent_zoom.anchor = null;
        ent_zoom.aT = 0;
      } else if (!ent_zoom.anchor || now - ent_zoom.aT > 250 || Math.abs(e.clientX - ent_zoom.ax) + Math.abs(e.clientY - ent_zoom.ay) > 6) {
        ent_zoom.anchor = ent_zoomAnchor(el, e.clientX, e.clientY);
        ent_zoom.ax = e.clientX;
        ent_zoom.ay = e.clientY;
      }
      if (!ui) ent_zoom.aT = now;
      el.style.cursor = k < 0 ? "zoom-in" : "zoom-out";   // the magnifying glass while the wheel turns

      clearTimeout(ent_zoom.cur);
      ent_zoom.cur = setTimeout(() => { el.style.cursor = ""; }, 450);
      // WHEEL_ROOFED_205 (the user's recording, 12.11.2026: "ריצה בגלילה" - under a roof, with the target far, a notch was 5% of a long way:
      // ten amot and more, through walls and floors): under a roof no single wheel event moves the eye more than two amot
      if (cam.roofed) {
        const L0 = ent_zoom.anchor ? camera.position.distanceTo(ent_zoom.anchor) : camera.position.distanceTo(controls.target);   // ZOOM_CURSOR_207: to the point
        if (L0 > 0 && isFinite(L0)) k = k < 0 ? Math.max(k, Math.log(1 - Math.min(0.9, 2 / L0))) : Math.min(k, Math.log(1 + 2 / L0));
      }
      e.preventDefault();
      ent_zoom.pending = Math.max(-4, Math.min(4, ent_zoom.pending + k));
      if (cam.roofed) {   // WHEEL_ROOFED_205 b: what is still to travel under a roof is never more than 8 amot
        const L1 = ent_zoom.anchor ? camera.position.distanceTo(ent_zoom.anchor) : camera.position.distanceTo(controls.target);   // ZOOM_CURSOR_207
        if (L1 > 0 && isFinite(L1)) ent_zoom.pending = Math.max(Math.log(1 - Math.min(0.9, 8 / L1)), Math.min(Math.log(1 + 8 / L1), ent_zoom.pending));
      }
      if (!ent_zoom.held) {
        ent_zoom.held = true;
        controls.enableZoom = false;
      }
    };
    el.addEventListener("wheel", (e) => onWheel(e, false), { capture: true, passive: false });
    // ENTER_ZOOM_211 (the user, 15.11.2026: "הסמן לא עושה כלום אמנם רואים אותו אבל הוא לא מגדיל את המקום (צריך שבלחיצה על אנטר יגדיל
    // את המקום שנמצא עליו)"; his recording: the magnifying glass went from place to place in the Holy and nothing grew): Enter brings
    // the eye half the way to the point of the model under the cursor - Shift + Enter takes it back, twice as far - and a double
    // click does as Enter. While the cursor is over the picture the key is the picture's, whichever button the last click left the
    // focus on (a field one types in keeps its own Enter, and so do the open dialogs). Never nearer than six amot to the point: the
    // wheel's own limit is two and a half, and at a point of a floor the picture went white (the end of his recording).
    const curAt = { x: 0, y: 0, over: false };
    el.addEventListener("pointermove", (e) => { curAt.x = e.clientX; curAt.y = e.clientY; curAt.over = true; }, { passive: true });
    el.addEventListener("pointerenter", (e) => { curAt.x = e.clientX; curAt.y = e.clientY; curAt.over = true; }, { passive: true });
    el.addEventListener("pointerleave", () => { curAt.over = false; }, { passive: true });
    const zoomAtCursor = (x, y, out) => {
      if (ent_load.loading || !controls || controls.enabled === false || flyAnim) return false;
      const P = ent_zoomAnchor(el, x, y);
      const Lp = P ? camera.position.distanceTo(P) : 0;
      if (!(Lp > 0) || !isFinite(Lp)) return false;
      const NEAR = 6;
      if (!out && Lp <= NEAR + 0.05) return true;   // there already (the key is still the picture's)
      ent_zoom.anchor = P;
      ent_zoom.ax = x;
      ent_zoom.ay = y;
      ent_zoom.aT = performance.now();
      ent_zoom.pending = out ? Math.log(2) : Math.log(Math.max(0.5, NEAR / Lp));
      ent_zoom.notch = false;   // WHEEL_9_NZR
      return true;
    };
    window.__zoomQA.enter = (x, y, out) => zoomAtCursor(x, y, !!out);   // (tests)
    window.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented || e.repeat || !curAt.over) return;
      const a = document.activeElement, tag = a && a.tagName ? String(a.tagName).toUpperCase() : "";
      if (tag === "TEXTAREA" || tag === "SELECT" || (a && a.isContentEditable) ||
        (tag === "INPUT" && !/^(checkbox|radio|button|submit|reset|range|color)$/i.test(String(a.type || "text")))) return;
      for (const id of ["tm-confirm", "tm-help", "tm-news"]) { const d = document.getElementById(id); if (d && d.style.display === "flex") return; }
      if (document.querySelector("dialog[open]")) return;
      if (zoomAtCursor(curAt.x, curAt.y, e.shiftKey)) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    el.addEventListener("dblclick", (e) => { if (zoomAtCursor(e.clientX, e.clientY, e.shiftKey)) e.preventDefault(); });
    window.addEventListener("wheel", release, { passive: true });
    // 1.0.1-K review (ui-4): a pinch with the pointer over a pill, the label's card, the side panel, the nav row or the presentation's
    // box never reached the canvas listener (they are the canvas's siblings under body), so nothing prevented it and the WebView zoomed
    // the whole page - and a later pinch over the canvas could not undo it. This window listener (capture, non-passive) keeps EVERY
    // ctrl + wheel from zooming the page, during the load too; over the canvas the listener above still dollies the camera, and a plain
    // wheel (the panel's scrolling) is left alone.
    // PINCH_ANY_NZR (nav-zoom-rotate, 2.12.2026; the user: in Beit Rishon the touchpad's pinch did nothing at all, in Beit Sheni it
    // worked): a pinch zoomed only with the pointer over the picture itself - over the side panel, the nav row, the compass, an on-model
    // pill, an open card or the top bar this listener took it from the page and nothing else did (the code of the two houses is one; in
    // a probe of every view of both houses the pinch over the picture moved the eye everywhere). Now a pinch over the house's own panels
    // zooms the view too, toward its target (the + / − buttons' way); not over a dialog (what's new, the help, the report, printing, the
    // cloud's question) or the presentation's box and menu
    const PINCH_SKIP = "#tm-news, #tm-help, #tm-report, #tm-printdlg, #tm-confirm, #tm-tour-box, #tm-tour-menu, dialog";
    window.addEventListener("wheel", (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const t = e.target;
      if (t === el || !t || t.nodeType !== 1 || (t.closest && t.closest(PINCH_SKIP))) return;
      onWheel(e, true);
    }, { capture: true, passive: false });
  })(renderer.domElement);
  // WHEEL_9_NZR: a burst of mouse notches (a wheel spun fast) is drawn out at 6 of the log-distance a second at most - 10% of the
  // distance in a frame of 60 a second; a notch alone (9%, of which 35% goes in the first frame) is never held by it. The pinch, the
  // touchpad's slide and Enter are not bound
  var ENT_WHEEL_RATE = 6;
  function ent_zoomBurst(step) {
    if (!ent_zoom.notch) return step;
    const lim = ENT_WHEEL_RATE * Math.min(250, Math.max(1, ent_view.dt || 16.7)) / 1000;
    return Math.max(-lim, Math.min(lim, step));
  }
  // one easing step of the pending zoom (called by the animation loop before controls.update)
  function ent_zoomStep() {
    if (ent_zoom.held) {
      ent_zoom.held = false;
      controls.enableZoom = true;
    }
    if (flyAnim) {
      ent_zoom.pending = 0;
      ent_zoom.anchor = null;   // ZOOM_CURSOR_207
      return;
    }
    const p = ent_zoom.pending;
    if (Math.abs(p) < 1e-4) {
      ent_zoom.pending = 0;
      return;
    }
    // ZOOM_CURSOR_207: to the point under the cursor - the eye and the target scaled toward it by one ratio (it stays under the cursor)
    if (ent_zoom.anchor) {
      const P = ent_zoom.anchor;
      let step = ent_zoomBurst(Math.abs(p) < 2e-3 ? p : p * Math.max(0.35, 1 - Math.exp(-ent_view.dt / 40)));
      const Lp = camera.position.distanceTo(P), L = camera.position.distanceTo(controls.target);
      if (!(Lp > 0) || !isFinite(Lp) || !(L > 0) || !isFinite(L)) {
        ent_zoom.pending = 0;
        ent_zoom.anchor = null;
        return;
      }
      if (cam.roofed) {   // WHEEL_ROOFED_205 b, to the point: 20 amot a second at most
        const lim = 20 * Math.min(100, Math.max(1, ent_view.dt || 16)) / 1000, d = Lp * (Math.exp(step) - 1);
        if (Math.abs(d) > lim) step = Math.log(Math.max(0.05, 1 + Math.sign(d) * lim / Lp));
      }
      let s = Math.exp(step);
      const DMIN = cam.roofed ? 2 : 2.5;   // never into the thing itself (under a roof 2: cam_keepInside's own margin is not met)
      if (s < 1 && Lp * s < DMIN) {
        if (Lp <= DMIN + 1e-3) { ent_zoom.pending = 0; return; }
        s = DMIN / Lp;
      }
      const L2 = Math.min(controls.maxDistance || 2200, Math.max(controls.minDistance || 2, L * s));
      s = L2 / L;
      camera.position.sub(P).multiplyScalar(s).add(P);
      controls.target.sub(P).multiplyScalar(s).add(P);
      ent_zoom.pending = Math.abs(Math.log(s) - step) < 1e-6 ? p - step : 0;   // at a limit: drop the rest
      return;
    }
    // 1.0.1-L (L.87): eased in time, not per frame (at a low frame rate 35% a frame ran on for a second after the fingers stopped)
    let step = ent_zoomBurst(Math.abs(p) < 2e-3 ? p : p * Math.max(0.35, 1 - Math.exp(-ent_view.dt / 40)));
    const off = ent_zoom.off.copy(camera.position).sub(controls.target);
    const L = off.length();
    if (!(L > 0) || !isFinite(L)) {
      ent_zoom.pending = 0;
      return;
    }
    if (cam.roofed) {   // WHEEL_ROOFED_205 b: under a roof the eye goes 20 amot a second at most
      const lim = 20 * Math.min(100, Math.max(1, ent_view.dt || 16)) / 1000, d = L * (Math.exp(step) - 1);
      if (Math.abs(d) > lim) step = Math.log(Math.max(0.05, 1 + Math.sign(d) * lim / L));
    }
    const L2 = Math.min(controls.maxDistance || 2200, Math.max(controls.minDistance || 2, L * Math.exp(step)));
    camera.position.copy(controls.target).add(off.setLength(L2));
    ent_zoom.pending = L2 === L * Math.exp(step) ? p - step : 0;   // at a limit: drop the rest
  }
  // ZOOM_EASE_NZR (nav-zoom-rotate, 2.12.2026; the user's recording: the + and − buttons zoom very slowly - a press was one jump of 3% of
  // the distance (70-ui.js zoomBy 0.97 / 1.03), and holding repeated it every 40 ms: x 0.47 a second, in jumps): THE ZOOM DRIVE of the
  // + / − buttons and keys (70-ui.js zoomHold -> ctx.shared.zoomDrive), as Google Earth's. A press is an eased step of 30% of the distance
  // to the target - x 0.7 closer, x 1 / 0.7 farther (− undoes +) - drawn out over about a quarter of a second (an ease-out: the rest of
  // the step shrinks by e every 65 ms, 97% of it done in 230 ms). Held past 0.2 s, the zoom goes on smoothly in every frame, at 0.75 of
  // the log-distance a second rising to 1.1 at 1.4 s (the distance halves in 0.92 s at first and in 0.63 s from 1.4 s on; with the press's
  // step: x 0.51 in 0.7 s, x 0.26 in 1.4 s, x 0.12 in 2.1 s - half the distance every 0.7 s). Let go - the zoom ends, smoothly (the rest
  // of the step, 65 ms). Toward the target, as the buttons always were (the wheel goes to the point under the cursor). The limits are
  // the wheel's: controls.minDistance and maxDistance (0.3 and 1400) - a step that meets one stops there; under a roof the eye goes 20
  // amot a second at most (WHEEL_ROOFED_205 b: a hall's far target - the step longer, not a run through it). In "look" (a hall seen
  // from within) it is the wheel's dolly too - the eye walks toward the target and back. After it the camera's mode is decided again,
  // as after the wheel (cam_decideSoon: CAM_NEAR, the roof). The real clock (window.performance: a demonstration's speed does not hurry
  // it), each frame's part at most a quarter second.
  // In walk mode the walker walks instead: a press, four amot (0.67 s at WALK_PACE, 6 amot a second); held, on at the walking pace until
  // let go (until now each call walked 0.16 s more - a key's press one amah, a click of 0.1 s three calls, 2.9 amot - and a hold walked on
  // up to 0.9 s, five amot, after it was let go: ent_walkNudge, which the wheel keeps).
  var ZB_STEP = -Math.log(0.7), ZB_TAU = 65, ZB_WALK_MS = 670;
  var ent_zb = { pend: 0, dir: 0, t0: 0, last: 0, walk: 0, walkMin: 0, off: new Vector3() };
  function ent_zbSs(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function ent_zbRate(s) { return 0.75 * ent_zbSs(0.2, 0.4, s) + 0.35 * ent_zbSs(0.4, 1.4, s); }   // the hold's pace after s seconds held (log-distance a second)
  function ent_zbIdle() { return !ent_zb.dir && !ent_zb.pend; }
  function ent_zbPress(dir) {   // dir -1: closer (+), 1: farther (−)
    const Z = ent_zb;
    dir = dir < 0 ? -1 : 1;
    if (ent_load.loading || !controls || ent_xr.on) return;
    if (flyAnim) cam_flyStop();   // CAM_219 (2): a nav button or key in a flight ends it, and acts at once
    if (ent_wm.on) {   // walk mode: forward (+) or back (−) - at least the press's four amot
      const W = ent_walk, now = performance.now(), a = dir < 0 ? "fwdTo" : "backTo", b = dir < 0 ? "backTo" : "fwdTo";
      Z.dir = 0;
      Z.pend = 0;
      W[b] = 0;
      W[a] = Math.max(W[a], now + ZB_WALK_MS);
      Z.walk = dir;
      Z.walkMin = W[a];
      return;
    }
    const now = window.performance.now();
    if (ent_zbIdle()) Z.last = now;
    Z.walk = 0;
    Z.dir = dir;
    Z.t0 = now;
    Z.pend += dir * ZB_STEP;
  }
  function ent_zbRelease() {
    const Z = ent_zb;
    Z.dir = 0;
    if (Z.walk) {   // the walk ends now - or when the press's four amot are walked
      const W = ent_walk, a = Z.walk < 0 ? "fwdTo" : "backTo";
      W[a] = Math.min(W[a], Math.max(Z.walkMin, performance.now()));
      Z.walk = 0;
    }
  }
  function ent_zbStepBy(lnf) {   // one eased step to exp(lnf) times the distance (70-ui.js zoomBy); in walk mode a short walk, as before
    if (!(isFinite(lnf) && lnf)) return;
    if (ent_load.loading || !controls || ent_xr.on) return;
    if (ent_wm.on) { ent_walkNudge(lnf < 0 ? 1 : -1); return; }
    if (flyAnim) cam_flyStop();
    if (ent_zbIdle()) ent_zb.last = window.performance.now();
    ent_zb.pend += lnf;
  }
  function ent_zbStep() {   // every frame, after the wheel's step (the animation loop)
    const Z = ent_zb;
    if (Z.walk) {   // held in walk mode: the walk goes on while it is held
      if (!ent_wm.on) Z.walk = 0;
      else { const W = ent_walk, a = Z.walk < 0 ? "fwdTo" : "backTo"; W[a] = Math.max(W[a], performance.now() + 250); }
      return;
    }
    if (ent_zbIdle()) return;
    const now = window.performance.now(), dt = Math.max(0, Math.min(250, now - Z.last));
    Z.last = now;
    if (flyAnim || ent_load.loading || ent_wm.on || !controls) {   // a flight (a place, a view), walk mode, a load: the zoom ends
      Z.pend = 0;
      Z.dir = 0;
      return;
    }
    if (Z.dir) Z.pend += Z.dir * ent_zbRate((now - Z.t0) / 1000) * dt / 1000;
    if (!Z.pend) return;
    let step = Math.abs(Z.pend) < 1e-3 ? Z.pend : Z.pend * (1 - Math.exp(-dt / ZB_TAU));
    const off = Z.off.copy(camera.position).sub(controls.target);
    const L = off.length();
    if (!(L > 0) || !isFinite(L)) {
      Z.pend = 0;
      return;
    }
    if (cam.roofed) {   // WHEEL_ROOFED_205 b: under a roof the eye goes 20 amot a second at most
      const lim = 20 * Math.max(1, dt) / 1000, d = L * (Math.exp(step) - 1);
      if (Math.abs(d) > lim) step = Math.log(Math.max(0.05, 1 + Math.sign(d) * lim / L));
    }
    const want = L * Math.exp(step), L2 = Math.min(controls.maxDistance || 2200, Math.max(controls.minDistance || 2, want));
    camera.position.copy(controls.target).add(off.setLength(L2));
    Z.pend = Math.abs(L2 - want) <= want * 1e-9 ? Z.pend - step : 0;   // at a limit: the rest is dropped (held, the next frame's part too)
    if (Math.abs(Z.pend) < 1e-6) Z.pend = 0;
    cam_decideSoon(400);   // the mode, the roof and the floor afresh - as after the wheel
  }
  // TURN_DIR_NZR: the nav row's ⟲ ⟳ in walk mode turn the walker, as his own ⟲ ⟳, Ctrl + ← → and Q E do (ent_walkerStep: 1.9 radians a
  // second; until now they turned the eye, and the walker took it back the next frame - nothing happened). The buttons call it every 50 ms
  // while held: each call keeps his turn on 90 ms more
  var ent_wturn = { t: 0, k: "" };
  function ent_walkTurnPulse(dir) {
    if (!ent_wm.on) return;
    const k = dir > 0 ? "turnR" : "turnL";
    if (ent_wturn.k && ent_wturn.k !== k) ent_wm[ent_wturn.k] = false;
    ent_wturn.k = k;
    ent_wm[k] = true;
    clearTimeout(ent_wturn.t);
    ent_wturn.t = setTimeout(() => { if (ent_wturn.k) ent_wm[ent_wturn.k] = false; ent_wturn.k = ""; }, 90);
  }
  //@@slot ent_view
  var ent_viewN = [0, 0];
  function ent_viewNear(x, z) {   // the nearest point of the axis, into ent_viewN
    const ax = ENT_BX[0] - ENT_AX[0], az = ENT_BX[1] - ENT_AX[1];
    const t = Math.max(0, Math.min(1, ((x - ENT_AX[0]) * ax + (z - ENT_AX[1]) * az) / (ax * ax + az * az)));
    ent_viewN[0] = ENT_AX[0] + ax * t;
    ent_viewN[1] = ENT_AX[1] + az * t;
  }
  function ent_viewInclude(p) {   // a flight: its target is inside the limit
    ent_viewNear(p[0], p[2]);
    ent_view.R = Math.max(ent_view.R0, Math.hypot(p[0] - ent_viewN[0], p[2] - ent_viewN[1]) + 30);
    ent_view.yMax = Math.max(ent_view.yMax, p[1]);
    ent_view.yMin = Math.min(ent_view.yMin, p[1]);
  }
  function ent_clampView() {
    if (flyAnim || ent_load.loading || !controls) return;
    const q = controls.target, d = ent_view.d;
    ent_viewNear(q.x, q.z);
    const nx = q.x - ent_viewN[0], nz = q.z - ent_viewN[1], L = Math.hypot(nx, nz), k = L > ent_view.R ? ent_view.R / L : 1;
    d.set(ent_viewN[0] + nx * k - q.x, Math.min(ent_view.yMax, Math.max(ent_view.yMin, q.y)) - q.y, ent_viewN[1] + nz * k - q.z);
    if (d.x === 0 && d.y === 0 && d.z === 0) return;
    q.add(d);
    camera.position.add(d);
  }
  function ent_damp(t) {
    const dt = ent_view.last == null ? 16.7 : Math.max(1, Math.min(1000, t - ent_view.last));
    ent_view.last = t;
    ent_view.dt = dt;
    controls.dampingFactor = Math.max(0.06, Math.min(0.85, 1 - Math.exp(-dt / 140)));
  }
  var root = new Group();
  scene.add(root);
  ctx = {
    THREE: three_module_exports,
    scene,
    root,
    M,
    TEX,
    H,
    LV,
    CO,
    labels: [],
    animated: [],
    cutaway: [],
    interiorOnly: [],
    layers: {},
    shared: {
      //@@slot set
      // GI_OFF_303 (the user, 18.11.2026, over a picture of the heichal: "טכנולוגיית האור החוזר אתה מבטל עכשיו! לא לזה התכוונתי, אא\"כ
      // זה באג"; "תראה את העמעום מה זה האפור הזה?"): with both light rows on, the bounce's own ambient occlusion (radius 12 amot, 2
      // slices of 6 steps a pixel, no filter over time) took the place of the soft corner shadow, and every floor and wall came out
      // dimmed grey in blotches, the bounced light itself speckled - not a slip of the code but the method at a cost a weak computer
      // can bear. The row "אור חוזר מהקירות" is gone (giReady false: 70-ui.js builds no row and reads no stored "tm.hq.gi") and the
      // bounce is never drawn, whatever is asked; "צל רך בפינות" (GTAO) stays. The GI code stays in 85-hq.js, idle.
      hq: { get ao() { return ent_hq.S.ao; }, get gi() { return false; }, giReady: false, set: (aoOn) => ent_hq.set(aoOn, false), get freed() { return ent_hq.freed; } }   // HQ_302; GI_OFF_303; HQ_FREE_R16: freed - for the tests
    },
    // WALK_PLACE_471: a module's own flight in walk mode (a row's view flown by the module itself - the slaughterhouse's layouts) takes
    // the walker there too, as the UI's flights do (70-ui.js fly)
    flyTo: (p, t, d, o) => (ent_wm.on ? ent_walkFlyAway(p, t, d, o) : flyTo(p, t, d, o)),
    raycast: ent_intersect,
    camIndoors: cam_indoors,   // 1.2.0: mode "look" - 70-ui.js's nav buttons and keys turn in place
    camPass: cam_pass,         // 1.2.0: indoors the fade loop of 70-ui.js lets the eye see through the buildings' walls and ceilings
    camPassHit: cam_passHit,   //   (every building surface but a floor at or under the target)
    camMode: () => cam.mode,
    camDecide: cam_decide,
    // CAM_FOLLOW_G15 (the user, 24.11.2026: "המכונה מאבדת את המצלמה לאחר הקידוש הראשון"): the floor under the target, taken afresh (cam.floorY is
    // otherwise decided only at the rare moments listed above, e.g. at the end of a flight). A demonstration that moves the eye and the target by itself
    // (the laver's base: its follow view, 45-vessels.js) asks for it, and keeps the eye over it - the guard below then never lifts that eye
    // (the follow took any lift for a hand on the camera and ended)
    camFloorUnderTarget: () => { cam.floorY = cam_floorY(controls.target); return cam.floorY; },
    camFlying: () => !!flyAnim,      // CAM_219 (2): 70-ui.js's compass turn gives way to a flight
    camFlyStop: () => cam_flyStop(), // CAM_219 (2): the nav buttons and keys end a flight, as a press on the model does
    camInside: { get: () => cam_inRoom(), set: (on) => { const fs = ctx.shared && ctx.shared.fadeState; if (!fs) return; if (on) fs.hide = false; else { fs.on = true; fs.hide = true; } } },   // MERGE_WALLS_480: the walls tool's "גם קירות הבניין"
    camera,
    controls,
    renderer
  };
  //@@slot after-root
  ctx.shared.batch = { stats: () => ent_batch.stats(), off: () => ent_batch.off(), list: () => ent_batch.B.batches.map((b) => b.mesh), undoAt: (i) => ent_batch.undo(ent_batch.B.batches[i]) };   // BATCH_R15 (list, undoAt - for the tests)
  if (ctx.shared.walkMode) ctx.shared.walkMode.nudge = ent_walkNudge;   // WALK_FLOOR_A2 (4): 70-ui.js zoomBy, in walk mode
  if (ctx.shared.walkMode) ctx.shared.walkMode.turnPulse = ent_walkTurnPulse;   // TURN_DIR_NZR: 70-ui.js orbitBy, in walk mode
  // ZOOM_EASE_NZR: 70-ui.js zoomHold (the + / − buttons and keys) and zoomBy; held - for the tests
  ctx.shared.zoomDrive = { press: ent_zbPress, release: ent_zbRelease, step: ent_zbStepBy, get held() { return ent_zb.dir || ent_zb.walk; }, get pending() { return ent_zb.pend; } };
  ctx.shared.vr = { allowed: ent_vrAllowed, check: ent_vrCheck, start: ent_vrStart, end: () => { try { if (ent_xr.session) ent_xr.session.end(); } catch (_) {} }, get on() { return ent_xr.on; } };   // VR_470
  if (!ctx.shared.floorY) ctx.shared.floorY = (x, y, z) => cam_floorY({ x, y, z });
  // KID_CLEAR_470: the first solid on the line from a to b ([x, y, z]) - its distance from a - or null when the line is clear (the camera's
  // solids: the demonstrations' figures and props are not among them); Beit Sheni's kiddush keeps its side view clear with it (55-tamid.js)
  ctx.shared.sightHit = (a, b) => {
    try {
      const A = new Vector3(a[0], a[1], a[2]), dir = new Vector3(b[0], b[1], b[2]).sub(A), L = dir.length();
      if (!(L > 0.01)) return null;
      const ray = cam.raySight || (cam.raySight = new Raycaster());
      ray.camera = camera;
      ray.set(A, dir.divideScalar(L));
      ray.near = 0;
      ray.far = L;
      const h = ent_intersect.first(ray, ent_solids(false));
      return h ? h.distance : null;
    } catch (_) {
      return null;
    }
  };
  ctx.shared.solidsChanged = () => { ent_sol.t = -1e9; };   // ONE_FLIGHT_420: a reading that puts parts in or out of the scene - the floors' list made again at once   // SCALE_FIG_A2: the floor under a point, in both houses (the Second's had it)
  // CAP_FREE_470 (the scan of 1.12.2026: in a small window a demonstration's caption, centred on the window, lay over the open panel): the
  // demonstrations' captions - the walks', the mesibah's, the kiddush's, the lots', the rejoicing's - centred on the part of the picture left
  // of the open panel, their width kept within it (not at phone width, where the panel is a sheet); with the panel closed as they were.
  // Looked at every 300 ms while one shows
  {
    const CAPS = ["tm-walk-cap", "tm-mes-cap", "tm-kidd-cap", "tm-payis-cap", "tm-simcha-cap"];
    setInterval(() => {
      try {
        const W = window.innerWidth || 0, pn = document.getElementById("tm-panel");
        const pr = pn && pn.style.display !== "none" ? pn.getBoundingClientRect() : null;
        const free = pr && pr.width > 0 && pr.left > W * 0.4 && W > (typeof ui_PHONE_MAX === "number" ? ui_PHONE_MAX : 639) ? pr.left : 0;
        for (const id of CAPS) {
          const el = document.getElementById(id);
          if (!el || el.style.display === "none") continue;
          if (el.dataset.mw0 == null) el.dataset.mw0 = el.style.maxWidth || "";
          const left = free ? Math.round(free / 2) + "px" : "50%";
          const mw = free ? "min(" + (el.dataset.mw0 || "760px") + ", " + Math.max(160, Math.round(free - 24)) + "px)" : el.dataset.mw0;
          if (el.style.left !== left) el.style.left = left;
          if (el.style.maxWidth !== mw) el.style.maxWidth = mw;
          // CAP_OVER_BAR_482 (seen in the pictures of 2.12.2026: since the new bottom bar, BAR_480, a demonstration's caption - 64 px
          // over the window's foot, in the middle - lay on the tools, and with three lines covered them): the caption stands 10 px
          // above the tools and above the compass, wherever they are under it; 64 px as before where neither is
          const H = window.innerHeight || 0, er = el.getBoundingClientRect();
          let foot = 64;
          for (const bid of ["tm-nav", "tm-compass"]) {
            const b = document.getElementById(bid);
            if (!b) continue;
            const cs = getComputedStyle(b);
            if (cs.display === "none" || cs.visibility === "hidden") continue;
            const r = b.getBoundingClientRect();
            if (r.width > 0 && r.height > 0 && r.right > er.left && r.left < er.right) foot = Math.max(foot, Math.round(H - r.top + 10));
          }
          if (el.style.bottom !== foot + "px") el.style.bottom = foot + "px";
        }
      } catch (_) {}
    }, 300);
  }
  ctx.shared.camUnder = (list) => {
    if (!list || !list.length) return false;
    const p = camera.position;
    if (!list.__boxes || list.__boxes.n !== list.length) {
      const bs = [];
      for (const o of list) { try { if (o) bs.push(new Box3().setFromObject(o)); } catch (_) {} }
      bs.n = list.length;
      list.__boxes = bs;
    }
    // ROOF_HOLD_211 (the user's recording, 15.11.2026: "נסגר מיד, לא מציג" - Beit HaMoked's dome came back while he was still looking
    // at the room from outside): a roof also stays off while one LOOKS at what is under it from near by - the view's target is inside
    // the piece's plan and under its top, the eye within 150 of it. Flying to another place still puts it back at once (closeAuto).
    const q = controls ? controls.target : null, look = !!q && p.distanceTo(q) < 150;
    for (const b of list.__boxes) {
      if (b.isEmpty()) continue;
      if (p.x > b.min.x - 1 && p.x < b.max.x + 1 && p.z > b.min.z - 1 && p.z < b.max.z + 1 && p.y < b.max.y + 0.5) return true;
      if (look && q.x > b.min.x - 1 && q.x < b.max.x + 1 && q.z > b.min.z - 1 && q.z < b.max.z + 1 && q.y < b.max.y + 0.5) return true;
    }
    return false;
  };
  ctx.shared.openFor = (id, ms) => {
    const b = (ctx.shared.modelButtons || []).find((x) => x && x.id === id);
    if (!b) return false;
    const T = ctx.shared.__pillT || (ctx.shared.__pillT = {});
    if (!b.get()) { b.set(true); T[id] = T[id] || -1; }
    if (!T[id]) return true;   // opened by the user himself: no timer
    if (T[id] > 0) clearTimeout(T[id]);
    const close = () => {
      let again = false;
      try {
        if (ctx.shared.__autoHold && b.get()) again = true;   // the presentation holds it until the slide is left
        else if (b.get() && typeof b.under === "function" && b.under()) again = true;
        else if (b.get()) b.set(false);
      } catch (_) {}
      T[id] = again ? setTimeout(close, 4000) : 0;
    };
    T[id] = setTimeout(close, ms || 15000);
    return true;
  };
  //@@slot after-root-note
  ctx.shared.sectionFor = (axis, v, ms) => {
    const S = ctx.shared.__secT || (ctx.shared.__secT = { t: 0, axis: "z", v: 0 });
    if (S.t) clearTimeout(S.t);
    ent_sectionSet(true, axis, v);
    S.axis = ent_sec.axis;
    S.v = ent_sec.v;
    if (ctx.shared.sectionPaint) try { ctx.shared.sectionPaint(); } catch (_) {}
    const close = () => {
      // SECTION_HOLD_205: while the eye stands in the half that the section cut away, the section stays (the wall would come back over the eye)
      const inCut = ent_sec.on && ent_sec.axis === S.axis && ent_sec.v === S.v && camera && camera.position[S.axis] > S.v;
      if (ctx.shared.__autoHold || inCut) { S.t = setTimeout(close, 2000); return; }
      S.t = 0;
      if (ent_sec.on && ent_sec.axis === S.axis && ent_sec.v === S.v) {
        ent_sectionSet(false, S.axis, S.v);
        if (ctx.shared.sectionPaint) try { ctx.shared.sectionPaint(); } catch (_) {}
      }
    };
    S.t = setTimeout(close, ms || 15000);
    return true;
  };
  // FADE_HOLD_211 (the user, 15.11.2026, the row of the eastern wall's height: "החומות משתקפות, ואי אפשר לראות את גובה החומה אם היא
  // שקופה"): a reading whose SUBJECT is a wall itself shows it whole - its fly sets the hold at its target (fadeHold.set([x, y, z]));
  // the fade loop of 70-ui.js fades nothing while the hold is on. It ends when another place or reading is chosen (closeAuto), or
  // when the view's target has gone 30 amot away from it (the user went on to look at something else).
  ctx.shared.fadeHold = { on: false, arrived: false, t0: 0, at: new Vector3(),
    set(t) { if (Array.isArray(t) && t.length >= 3 && isFinite(t[0] + t[1] + t[2])) { this.at.set(t[0], t[1], t[2]); this.arrived = false; this.t0 = performance.now(); this.on = true; } else this.on = false; },
    held() {
      if (!this.on || !controls) return false;
      const d = controls.target.distanceTo(this.at);
      if (!this.arrived) {   // the flight to it: until the target is there (or 4 s: a flight that ends a little elsewhere)
        if (d < 2 || performance.now() - this.t0 > 4000) { this.arrived = true; this.at.copy(controls.target); }
        return true;
      }
      if (d > 30) { this.on = false; return false; }
      return true;
    } };
  ctx.shared.closeAuto = () => {
    try { ctx.shared.fadeHold.on = false; } catch (_) {}
    const T = ctx.shared.__pillT;
    if (T) {
      for (const id of Object.keys(T)) {
        if (!(T[id] > 0)) continue;
        clearTimeout(T[id]);
        T[id] = 0;
        const b = (ctx.shared.modelButtons || []).find((x) => x && x.id === id);
        try { if (b && b.get()) b.set(false); } catch (_) {}
      }
    }
    const S = ctx.shared.__secT;
    if (S && S.t) {
      clearTimeout(S.t);
      S.t = 0;
      if (ent_sec.on && ent_sec.axis === S.axis && ent_sec.v === S.v) {
        ent_sectionSet(false, S.axis, S.v);
        if (ctx.shared.sectionPaint) try { ctx.shared.sectionPaint(); } catch (_) {}
      }
    }
  };
  ctx.shared.holdAuto = (on) => { ctx.shared.__autoHold = !!on; };
  // 1.9.2 / 1.3.4 (the user: "בלחיצה על כל מתג הוא חייב לבטל את ההדגמות ולעבור לפקודת המתג"): every demonstration registers itself in
  // ctx.shared.demoStops ({ id, running(), stop() }); a switch - a chip of the opinions table, a place, a button of the panel, of the
  // navigation box or of the top bar - first stops whatever runs, then does its own thing. The pills call stopDemos(their id) themselves
  // (70-ui.js), so that a demonstration's own pill still toggles it; a pill marked keepDemos (the throne's mute) leaves the scene running.
  // ctx.shared.demoSlow: every demonstration runs at 1.5 of its written seconds (the user: "כל ההדגמות יותר איטיות")
  ctx.shared.demoSlow = ctx.shared.demoSlow || 1.5;
  ctx.shared.demoStops = ctx.shared.demoStops || [];
  ctx.shared.stopDemos = (except) => {
    let any = false;
    for (const d of ctx.shared.demoStops) {
      if (except && d.id === except) continue;
      try { if (d.running()) { d.stop(); any = true; } } catch (_) {}
    }
    // SOUNDS_300: what a stopped demonstration sounds stops with it (a one-shot already playing - the gate, the wheel - is cut, not left to end)
    if (any && typeof ctx.shared.sfxCut === "function") ctx.shared.sfxCut();
    // DEMO_CLOCK_N1: the speed chosen for a demonstration is for it alone - with none left running the clock goes back to the real time
    if (tm_clock.rate !== 1) { let live = false; for (const d of ctx.shared.demoStops) { try { if (d.running()) live = true; } catch (_) {} } if (!live) tm_clock.setRate(1); }
  };
  // DEMO_PAUSE_207 (the user, 12.11.2026 20:34: "יש סיכוי להשהות"): a demonstration may pause - its entry has pause(), resume(), paused()
  // (and restart()). A press on the model pauses it; the bar below resumes it from the same second, starts it again or ends it.
  (function demoPause() {
    const fnc = (f) => typeof f === "function";
    const tourOn = () => { const T = ctx.shared.tour; try { const s = T && fnc(T.state) ? T.state() : null; return !!(s && s.running); } catch (_) { return false; } };
    const live = () => ctx.shared.demoStops.filter((d) => { try { return fnc(d.pause) && d.running(); } catch (_) { return false; } });
    const isPaused = (d) => { try { return fnc(d.paused) && !!d.paused(); } catch (_) { return false; } };
    let el = null, bP = null, bR = null, bS = null, bBk = null, bFw = null, bSl = null, bFa = null, lR = null, shown = false;
    const RATES = [0.5, 0.75, 1, 1.5, 2, 3], E = { v: 0, last: 0 };   // DEMO_BAR_N1: the speeds; E - the time a demonstration with no walk has run (the clock's ms), to keep "אחורה" from going before its start
    const press = (fn) => (e) => { e.preventDefault(); e.stopPropagation(); try { fn(); } catch (_) {} paint(); };
    const mk = (txt, title, fn) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = txt;
      b.title = title;
      b.setAttribute("aria-label", txt.replace(/^[^\u0590-\u05FF]+/, ""));   // BAR_TOP_420: the word (the docked bar shows a sign only)
      // DEMO_BAR_SMALL_N9 (the user, 24.11.2026: "תקטין מאוד" - the demonstration's buttons): a small bar - the letters, the padding and the gaps in rem / em
      // (clamp by the window's width: smaller in a small window), no px; a touch still has its 1.5 rem of height (24 px at the browser's size)
      Object.assign(b.style, { background: "rgba(201,168,76,0.16)", color: "#f4ead0", border: "0.07em solid rgba(201,168,76,0.55)", borderRadius: "0.45em",
        padding: "0.1em 0.55em", minHeight: "1.5rem", font: "clamp(0.6rem, 0.48rem + 0.45vw, 0.74rem)/1.2 var(--font-main, inherit)", cursor: "pointer", whiteSpace: "nowrap" });
      b.addEventListener("click", press(fn));
      return b;
    };
    const build = () => {
      el = document.createElement("div");
      el.id = "tm-dpause";
      el.setAttribute("dir", "rtl");
      // DPAUSE_LEFT_300 (the user, 18.11.2026: "הכפתור הזה לא במרכז, הוא מסתיר ראות, שים אותו בצד שמאל מעל המצפן"): no longer in the
      // middle of the picture - at the left, over the compass and the nav row (place(), below)
      // DEMO_BAR_N1: two rows - the pause, the start again and the stop; below them the stages and the speed
      Object.assign(el.style, { position: "fixed", left: "0.5rem", bottom: "6rem", display: "none", flexDirection: "column", gap: "0.2rem", maxWidth: "calc(100vw - 1rem)", boxSizing: "border-box",
        background: "rgba(var(--tm-ui-rgb, 42,32,22), 0.78)", padding: "0.2rem 0.3rem", borderRadius: "0.45rem", zIndex: "41", boxShadow: "0 0.1rem 0.5rem rgba(0,0,0,0.35)" });
      const row1 = document.createElement("div"), row2 = document.createElement("div");
      for (const r of [row1, row2]) Object.assign(r.style, { display: "flex", gap: "0.2rem", alignItems: "center", justifyContent: "center", flexWrap: "wrap" });
      bP = mk("⏸ השהה", "השהיית ההדגמה. אפשר להסתובב ולהסתכל, ואחר כך להמשיך מאותו רגע.", () => (live().some((d) => !isPaused(d)) ? ctx.shared.demoPause() : ctx.shared.demoResume()));
      bR = mk("⟲ מההתחלה", "מתחיל את ההדגמה מההתחלה.", () => { for (const d of live()) if (fnc(d.restart)) { d.restart(); return; } });
      bS = mk("■ עצור", "עוצר את ההדגמה.", () => ctx.shared.stopDemos());
      row1.appendChild(bP); row1.appendChild(bR); row1.appendChild(bS);
      // DEMO_BAR_N1 (the user, 23.11.2026: "בכל המצגות: קדימה ואחורה, מהר יותר ולאט יותר"): a stage forward or back (a stage is a caption of the walk; a
      // demonstration with no walk - a step of 6 written seconds), and the speed of every clock of the demonstration (tm_clock, 00-lib.js)
      bBk = mk("אחורה", "חוזר להתחלת השלב שבו ההדגמה נמצאת (שלב הוא כיתוב אחד); ואם השלב התחיל זה עתה - לשלב שלפניו.", () => skip(-1));
      bFw = mk("קדימה", "מדלג אל השלב הבא של ההדגמה.", () => skip(1));
      bSl = mk("לאט יותר", "מאט את ההדגמה. הקולות שנקבעו מראש נפסקים.", () => speed(-1));
      bFa = mk("מהר יותר", "מאיץ את ההדגמה. הקולות שנקבעו מראש נפסקים.", () => speed(1));
      lR = document.createElement("span");
      Object.assign(lR.style, { color: "#f4ead0", font: "clamp(0.58rem, 0.46rem + 0.42vw, 0.7rem)/1.2 var(--font-main, inherit)", minWidth: "2.2em", textAlign: "center", whiteSpace: "nowrap" });
      row2.appendChild(bBk); row2.appendChild(bFw); row2.appendChild(bSl); row2.appendChild(lR); row2.appendChild(bFa);
      el.appendChild(row1); el.appendChild(row2);
      for (const b of [bR, bS, bBk, bFw, bSl, bFa]) if (b) b.setAttribute("data-full", b.textContent);
      el.style.zIndex = "60";   // BAR_TOP_420: over the top bar
      document.body.appendChild(el);
    };
    // DPAUSE_LEFT_300: over whichever is higher, the compass or the nav row, 8 px above it; its left edge with the compass's
    // BAR_TOP_420 (the user, 24.11.2026: "את הבאנר הזה תגדיר בכל ההדגמות שיהיה בסרגל הקשיח, במיקום שמעל הכרטיס"; of the ways: "א" - in the
    // top bar itself, one row, at the left over the card): the bar lies in the top bar's free left part, its buttons a sign each (the word in
    // their tooltip and aria-label). Where the free part is too narrow (a narrow window) - as before (DPAUSE_LEFT_300 below)
    const SIGNS = () => [[bP, null], [bR, "⟲"], [bS, "■"], [bBk, "⏮"], [bFw, "⏭"], [bSl, "−"], [bFa, "+"]];
    let docked = false;
    const dock = (on) => {
      if (on === docked) return;
      docked = on;
      el.style.flexDirection = on ? "row" : "column";
      for (const [b, sg] of SIGNS()) if (b && sg) b.textContent = on ? sg : b.getAttribute("data-full") || b.textContent;
      for (const r of el.children) r.style.flexWrap = on ? "nowrap" : "wrap";
      for (const r of el.children) r.style.gap = on ? "0.12rem" : "0.2rem";
      el.style.gap = on ? "0.12rem" : "0.2rem"; el.style.padding = on ? "0" : "0.2rem 0.3rem";
      for (const b of el.querySelectorAll("button")) b.style.padding = on ? "0.1em 0.42em" : "0.1em 0.55em";
      el.style.background = on ? "transparent" : "rgba(var(--tm-ui-rgb, 42,32,22), 0.78)"; el.style.boxShadow = on ? "none" : "0 0.1rem 0.5rem rgba(0,0,0,0.35)";
      // BAR_COLORS_451 (the user 26.11.2026: "פס ההדגמה נמצא אך הוא בהיר ולא נראה כלל עשה אותו בצבעי הסרגל (כולל צבע הגופן)"): in the top bar
      // its buttons take the bar's own buttons' colours (index.html .tm-topbtn: the theme's primary, its pale tint, the text of the surface) -
      // the light letters on the pale gold were meant for the dark box over the picture
      for (const b of el.querySelectorAll("button")) Object.assign(b.style, on
        ? { background: "var(--color-primary-subtle, rgba(201,168,76,0.16))", color: "var(--color-on-surface, #2b2416)", border: "0.07em solid var(--color-primary, #c9a84c)", fontWeight: "600" }
        : { background: "rgba(201,168,76,0.16)", color: "#f4ead0", border: "0.07em solid rgba(201,168,76,0.55)", fontWeight: "" });
      if (lR) lR.style.color = on ? "var(--color-on-surface, #2b2416)" : "#f4ead0";
    };
    // BAR_DOCK_441 (the user 25.11.2026, with a picture of the bar over the model: "לא סכמנו שפס ההדגמה עובר לסרגל?" - "פס ההדגמה לא עבר
    // בכל ההדגמות"): in a window narrower than about 1250 (or with larger letters) the top bar's free left part was narrower than the bar, and
    // the bar went back to the foot of the picture. Now, in turn: the free part at the left; the bar made compact (the speed's number
    // hidden, smaller signs) there; the free part at the right, between the buttons and the title; and last - one row just under the top
    // bar at its left, over the card - never at the foot of the picture
    const compact = (on) => {
      if (lR) lR.style.display = on ? "none" : "";
      for (const b of el.querySelectorAll("button")) b.style.fontSize = on ? "0.85em" : "";
    };
    // DEMO_BAR_CARD_470: where the bar stands - "" (not shown), "dock" (in the top bar), "row" (in its row under it); a change places the card
    // again (70-ui.js placeXCard: below the row where the row has no room beside it)
    let rowWas = "";
    const rowAt = (m) => { if (m === rowWas) return; rowWas = m; if (fnc(ctx.shared.xcardPlace)) ctx.shared.xcardPlace(); };
    const placeTop = () => {
      // BAR_TITLE_470 (the scan of 1.12.2026: in a window of 800 - 1100 px the demonstration's buttons lay over the house's title): the
      // title's group is div.tb-start (index.html) - a class, not an id; getElementById found nothing, and the free part at the right ran
      // to the top bar's edge, across the title
      const tb = document.getElementById("tm-topbar"), tbn = document.getElementById("tm-topbtns"), tbs = tb ? tb.querySelector(".tb-start") : null;
      if (!tb) return false;
      const r = tb.getBoundingClientRect(), rb = tbn ? tbn.getBoundingClientRect() : null, rs = tbs ? tbs.getBoundingClientRect() : null;
      if (!(r.width > 0 && r.height > 0)) return false;
      dock(true);
      // VERSION_GAP_470 (the scan of 1.12.2026: in the left part the bar's first button touched the version's number - 50 px were kept for
      // it, and the number itself ends at about 50): the part starts 8 px after the number's own right edge
      const rv = document.getElementById("version"), qv = rv ? rv.getBoundingClientRect() : null;
      const slots = [[Math.max(r.left + 50, qv && qv.width > 0 ? qv.right + 8 : 0), rb && rb.width > 0 ? rb.left - 6 : r.left + r.width * 0.3]];   // (the version's number at the very left)
      if (rb && rb.width > 0) slots.push([rb.right + 6, rs && rs.width > 0 ? rs.left - 6 : r.right - 8]);
      for (const cmp of [false, true]) {
        compact(cmp);
        const w = el.offsetWidth || 240, h = el.offsetHeight || 28;
        for (const [x0, x1] of slots) {
          if (x1 - x0 < w) continue;
          el.style.background = "transparent"; el.style.boxShadow = "none"; el.style.padding = "0";
          el.style.left = Math.round(x0) + "px"; el.style.top = Math.round(r.top + (r.height - h) / 2) + "px"; el.style.bottom = "auto";
          rowAt("dock");
          return true;
        }
      }
      // under the top bar, at its left (one row, on a dark ground - it lies over the picture)
      const h = el.offsetHeight || 28;
      el.style.background = "rgba(var(--tm-ui-rgb, 42,32,22), 0.78)"; el.style.boxShadow = "0 0.1rem 0.5rem rgba(0,0,0,0.35)"; el.style.padding = "0.15rem 0.25rem";
      // DEMO_BAR_CARD_470 (the scan of 1.12.2026: in a window of 800 - 1100 px this row lay on the open card's ✕ and ▾ - the card could be
      // neither closed nor folded while the demonstration ran, and a press there changed its speed): an explanation card at the left
      // (#tm-xcard) - the row starts at the card's right when it fits before the panel (or the window's edge); where it does not, the card
      // goes below the row (70-ui.js placeXCard)
      let left = r.left + 8;
      const xc = document.getElementById("tm-xcard");
      if (xc && xc.style.display !== "none") {
        const q = xc.getBoundingClientRect(), w = el.offsetWidth || 220;
        if (q.width > 0 && q.left < left + w && q.top < r.bottom + 4 + h) {
          const pn = document.getElementById("tm-panel"), pr = pn && pn.style.display !== "none" ? pn.getBoundingClientRect() : null;
          const room = (pr && pr.width > 0 && pr.left > q.right ? pr.left : window.innerWidth) - 8;
          if (q.right + 8 + w <= room) left = q.right + 8;
          else if (fnc(ctx.shared.xcardPlace)) ctx.shared.xcardPlace();
        }
      }
      el.style.left = Math.round(left) + "px"; el.style.top = Math.round(r.bottom + 4) + "px"; el.style.bottom = "auto";
      rowAt("row");
      return true;
    };
    const place = () => {
      try { if (placeTop()) return; el.style.top = "auto"; } catch (_) {}
      try {
        const c = document.getElementById("tm-compass"), n = document.getElementById("tm-nav");
        let top = window.innerHeight - 102, left = 12;
        for (const x of [c, n]) {
          if (!x) continue;
          const r = x.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) top = Math.min(top, r.top);
        }
        if (c) { const r = c.getBoundingClientRect(); if (r.width > 0) left = Math.max(4, Math.round(r.left)); }
        let bottom = Math.max(8, Math.round(window.innerHeight - top + 8));
        // DPAUSE_CARD_S1 (scan 1, finding 6): an open explanation card (#tm-xcard - a demonstration started from the group "הדגמות" opens
        // its card at the left) is not covered: the bar moves to the right of the card, or, where there is no room there (a narrow window,
        // the phone's bottom sheet), above it - and above the demonstration's caption, if it would lie on it there. Until now it sat on the
        // card's foot, over its "למקור" tabs.
        const xc = document.getElementById("tm-xcard");
        const seen = (e) => { if (!e) return false; const cs = getComputedStyle(e); return cs.display !== "none" && cs.visibility !== "hidden"; };
        if (seen(xc)) {
          const r = xc.getBoundingClientRect(), w = el.offsetWidth || 260, h = el.offsetHeight || 40;
          const bT = window.innerHeight - bottom - h, bB = window.innerHeight - bottom;
          if (r.width > 0 && r.left < left + w && left < r.right && r.top < bB && bT < r.bottom) {
            const pn = document.getElementById("tm-panel"), pr = seen(pn) ? pn.getBoundingClientRect() : null;
            const room = (pr && pr.width > 0 && pr.left > r.right ? pr.left : window.innerWidth) - 8;
            if (r.right + 8 + w <= room || r.top - h - 8 < 56) left = Math.round(r.right + 8);
            else bottom = Math.round(window.innerHeight - r.top + 8);
            // and not on the demonstration's caption (#tm-...-cap, at the foot of the picture) either: above it
            for (const cp of document.body.children) {
              if (!/-cap$/.test(cp.id || "") || !seen(cp)) continue;
              const q = cp.getBoundingClientRect(), t = window.innerHeight - bottom - h, bt = window.innerHeight - bottom;
              if (q.width > 0 && q.left < left + w && left < q.right && q.top < bt && t < q.bottom) bottom = Math.round(window.innerHeight - q.top + 8);
            }
          }
        }
        // DEMO_BAR_N1: the bar is two rows now - it does not lie on the demonstration's caption (#tm-walk-cap and its like), also with no card open
        {
          const w = el.offsetWidth || 260, h = el.offsetHeight || 40;
          for (const cp of document.body.children) {
            if (!/-cap$/.test(cp.id || "") || !seen(cp)) continue;
            const q = cp.getBoundingClientRect(), t = window.innerHeight - bottom - h, bt = window.innerHeight - bottom;
            if (q.width > 0 && q.left < left + w && left < q.right && q.top < bt && t < q.bottom) bottom = Math.round(window.innerHeight - q.top + 8);
          }
        }
        const R0 = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;   // DEMO_BAR_SMALL_N9: the measured places in rem
        el.style.left = (left / R0).toFixed(3) + "rem";
        el.style.bottom = (bottom / R0).toFixed(3) + "rem";
      } catch (_) {}
    };
    ctx.shared.demoBarPlace = () => { if (el && shown) place(); };   // DEMO_BAR_CARD_470: when a card is placed (70-ui.js placeXCard)
    // DEMO_BAR_N1: a stage forward or back. With a walk (most of the demonstrations: its captions are its stages) - to the start of the next
    // stage or of this one; without - 6 written seconds (the demonstration clock's ms: 6 x demoSlow x 1000), and "אחורה" near the start - from the start.
    // The demonstration runs on from there (one paused is resumed: the eye is to show the stage). The clock of the plugin jumps, and with it every
    // clock of the demonstration (its own and the walk's); the sounds timed ahead are cut.
    const STEP_MS = () => 6 * (ctx.shared.demoSlow || 1.5) * 1000;
    const skip = (dir) => {
      const W = ctx.shared.walk;
      let ms = null;
      if (W && W.on && fnc(W.stageMs)) ms = W.stageMs(dir);
      else if (dir > 0) ms = STEP_MS();
      else if (E.v > STEP_MS() + 500) ms = -STEP_MS();
      else { for (const d of live()) if (fnc(d.restart)) { d.restart(); E.v = 0; return; } return; }
      if (ms == null) return;
      ctx.shared.demoResume();
      tm_clock.jump(ms);
      E.v = Math.max(0, E.v + ms);
      if (typeof ctx.shared.sfxCut === "function") ctx.shared.sfxCut();
    };
    const speed = (dir) => {
      const i = RATES.indexOf(tm_clock.rate), j = Math.max(0, Math.min(RATES.length - 1, (i < 0 ? RATES.indexOf(1) : i) + dir));
      if (j === i) return;
      tm_clock.setRate(RATES[j]);
      if (typeof ctx.shared.sfxCut === "function") ctx.shared.sfxCut();
    };
    const paint = () => {
      const L = tourOn() ? [] : live();
      const on = L.length > 0;
      if (on && !el) build();
      if (!el) return;
      if (on !== shown) { el.style.display = on ? "flex" : "none"; shown = on; if (!on) rowAt(""); }   // DEMO_BAR_CARD_470: (gone - a card below its row comes back up)
      if (!on) { E.v = 0; E.last = 0; if (tm_clock.rate !== 1 && !tourOn()) tm_clock.setRate(1); return; }   // DEMO_CLOCK_N1: no demonstration - the real time
      place();   // DPAUSE_LEFT_300
      const any = L.some((d) => !isPaused(d));
      // DEMO_BAR_N1: the speed's label, the buttons at the ends of the speeds
      const rt = tm_clock.rate, ri = RATES.indexOf(rt);
      const rl = (docked ? "×" : "מהירות ×") + (rt === 0.75 ? "¾" : rt === 0.5 ? "½" : String(rt));
      if (lR && lR.textContent !== rl) lR.textContent = rl;
      if (bSl) bSl.disabled = ri === 0;
      if (bFa) bFa.disabled = ri === RATES.length - 1;
      { const nw = tm_clock.now(); if (any && E.last) E.v += Math.max(0, nw - E.last); E.last = nw; }
      const t = docked ? (any ? "⏸" : "▶") : any ? "⏸ השהה" : "▶ המשך";
      bP.setAttribute("aria-label", any ? "השהה" : "המשך");
      if (bP.textContent !== t) bP.textContent = t;
      bP.title = any ? "השהיית ההדגמה. אפשר להסתובב ולהסתכל, ואחר כך להמשיך מאותו רגע." : "ממשיך את ההדגמה מהרגע שבו נעצרה.";
      const rs = L.some((d) => fnc(d.restart));
      bR.style.display = rs ? "" : "none";
    };
    ctx.shared.demoPause = () => { const L = live(); for (const d of L) if (!isPaused(d)) { try { d.pause(); } catch (_) {} } paint();
      if (L.length && typeof ctx.shared.sfxCut === "function") ctx.shared.sfxCut();   // SOUNDS_300: a pause is silent at once
      return L.length > 0; };
    ctx.shared.demoResume = () => { for (const d of live()) if (isPaused(d)) { try { d.resume(); } catch (_) {} } paint(); };
    ctx.shared.demoPaused = () => live().some(isPaused);
    // TIMERS_HIDDEN_R12 (issue #2 R12): the bar's check (its buttons, its place - a layout read) only while the house is seen; when it is
    // seen again, at once
    // BAR_HIDDEN_FIX_451 (the user 26.11.2026, a picture from Otzaria: the bar's buttons all pale, "נעלמו לגמרי"): Otzaria's WebView says
    // document.hidden while the model is in view (see the background loop below), so the check never ran there - only the house's own
    // visibility counts, as in ent_isVisible
    setInterval(() => { if (window.__tmHouseVisible !== false) paint(); }, 300);
    window.addEventListener("resize", () => { if (window.__tmHouseVisible !== false) paint(); });
    // a press on the model: a running demonstration pauses (the presentation's own press is the presentation's)
    try {
      renderer.domElement.addEventListener("pointerdown", () => {
        if (tourOn()) return;
        if (live().some((d) => !isPaused(d))) ctx.shared.demoPause();
      }, true);
    } catch (_) {}
  })();
  // ===== SOUNDS_300 (the user, 18.11.2026: "תוסיף קולות. מה שאפשר לכל ההדגמות, להוסיף קולות"; the list he approved, items 1-4, 6-10,
  // 12, 16; and "תעשה התאמת ווליום לקולות, לדוג' קול צעדים יחפ אמור להיות יחסית נמוך"): one small synthesizer for the demonstrations -
  // WebAudio, made here, no files (the plugin works offline), as the doors' and the witnesses' sounds. "קולות בהדגמות"
  // (ctx.shared.soundOff) silences it; its stopper is in ctx.shared.soundStops (what sounds now is cut). Every sound has its own level
  // (LEVEL), all under one master gain and a compressor; the steps - barefoot on stone, as the priests walked - are the softest.
  // The sounds and their levels - model choices.
  //   ctx.shared.sfx(name, { at, dur, gain, pattern }) - once: "water" (a stream, dur), "creak" (a heavy door or gate on its pivot),
  //     "bigGate" (the great gate: deep, heard far), "trumpets" (silver trumpets; pattern "long" - one long blast together, else tekia -
  //     terua - tekia), "cymbals", "click" (a step of the throne's work), "step" (one barefoot step), "hiss" (incense put on the
  //     coals, dur), "wicket" (a small door on its pivot), "wheel" (a wooden wheel turning: the laver's machine, dur)
  //   ctx.shared.sfxLoop(name) -> { set(level 0..1), stop() } - while a thing moves: "wheels" (bronze wheels on stone), "steps" (a
  //     walk: soft barefoot steps, about two a second while the level is up)
  (function sounds() {
    let ac = null, comp = null, master = null, noiseBuf = null;
    const loops = new Set();
    const A = () => {
      if (ctx.shared.soundOff) return null;
      try {
        if (!ac) {
          const C = window.AudioContext || window.webkitAudioContext;
          if (!C) return null;
          ac = new C();
          comp = ac.createDynamicsCompressor();
          comp.connect(ac.destination);
          master = ac.createGain();
          master.gain.value = 0.9;
          master.connect(comp);
          const n = ac.sampleRate * 2, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
          for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
          noiseBuf = buf;
        }
        if (ac.state === "suspended") ac.resume();
        return ac;
      } catch (_) {
        return null;
      }
    };
    const cut = () => {   // what sounds now stops: the master is replaced (every node scheduled on the old one goes silent)
      for (const L of Array.from(loops)) L.stop();
      try {
        if (ac && master) { const old = master; master = ac.createGain(); master.gain.value = 0.9; master.connect(comp); old.disconnect(); }
      } catch (_) {}
    };
    //@@slot sounds.LEVEL
    const env = (g, t, att, peak, hold, rel) => {
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + att);
      g.gain.setValueAtTime(peak, t + att + hold);
      g.gain.linearRampToValueAtTime(0, t + att + hold + rel);
    };
    const noise = (a, t, dur, peak, type, freq, q, att, rel) => {
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = noiseBuf;
      src.loop = true;
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      env(g, t, att, peak, Math.max(0, dur - att - rel), rel);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t, Math.random() * 1.5);
      src.stop(t + dur + 0.05);
      return { src, f, g };
    };
    const osc = (a, type, freq, t, dur, peak, att, rel) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      env(g, t, att, peak, Math.max(0, dur - att - rel), rel);
      o.connect(g); g.connect(master);
      o.start(t);
      o.stop(t + dur + 0.05);
      return o;
    };
    const brass = (a, t, dur, k, f) => {   // a silver trumpet: two detuned saws through a low-pass that opens
      const g = a.createGain(), lp = a.createBiquadFilter();
      env(g, t, 0.04, k, Math.max(0, dur - 0.12), 0.08);
      lp.type = "lowpass";
      lp.Q.value = 1.2;
      lp.frequency.setValueAtTime(700, t);
      lp.frequency.linearRampToValueAtTime(2600, t + Math.min(0.3, dur));
      for (const dt of [-5, 5]) { const o = a.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(f || 466, t); o.detune.value = dt; o.connect(lp); o.start(t); o.stop(t + dur + 0.1); }
      lp.connect(g); g.connect(master);
    };
    //@@slot pluck
    const make = {
      water(a, t, k, o) {
        const dur = Math.max(0.8, +o.dur || 2.5);
        noise(a, t, dur, 0.9 * k, "bandpass", 1100, 0.7, 0.25, Math.min(0.8, dur / 3));
        for (let i = 0; i < dur * 7; i++) noise(a, t + Math.random() * dur, 0.08, 0.6 * k, "bandpass", 1400 + Math.random() * 1800, 2, 0.01, 0.06);
      },
      creak(a, t, k) {
        const o = osc(a, "sawtooth", 85, t, 1.6, 0.5 * k, 0.15, 0.5);
        o.frequency.linearRampToValueAtTime(62, t + 1.6);
        noise(a, t, 1.6, 0.35 * k, "bandpass", 700, 4, 0.2, 0.5);
        osc(a, "sine", 48, t + 1.5, 0.5, 0.9 * k, 0.01, 0.45);
      },
      bigGate(a, t, k) {
        const o = osc(a, "sawtooth", 46, t, 4.5, 0.55 * k, 0.6, 1.8);
        o.frequency.linearRampToValueAtTime(38, t + 4.5);
        noise(a, t, 4.5, 0.6 * k, "lowpass", 220, 0.8, 0.8, 2);
        osc(a, "sine", 34, t + 4, 1.4, k, 0.02, 1.2);
      },
      trumpets(a, t, k, o) {
        if (o.pattern === "long") { const ld = Math.max(2.6, +o.dur || 0); brass(a, t, ld, k, 466); brass(a, t + 0.03, ld - 0.03, k * 0.8, 470); return; }   // LONG_DUR_G1: o.dur - the blast lasts until the next (the whole march)
        if (o.pattern === "drawn") {   // TERUAH_305: Rashi's - the tekia, the teruah and the tekia drawn out over o.dur seconds
          const d = Math.max(4.5, +o.dur || 20) / 3;
          brass(a, t, d - 0.25, k);
          for (let i = 0, n = Math.max(9, Math.round((d - 0.3) / 0.2)); i < n; i++) brass(a, t + d + i * 0.2, 0.2, k * 1.1);   // TEKIA_LEGATO_G1: bursts touch - no silence along the march
          brass(a, t + 2 * d + 0.15, d - 0.15, k);
          return;
        }
        brass(a, t, 1.4, k);
        // TERUAH_305 (the user, 21:10: "ונראה לי יש תרועה שם גם"): the teruah's nine short blasts, each long enough to be heard as one
        // (0.08 s every 0.16 until 2.0.13 - one rattle)
        for (let i = 0; i < 9; i++) brass(a, t + 1.75 + i * 0.2, 0.13, k * 1.1);
        brass(a, t + 3.75, 1.4, k);
      },
      cymbals(a, t, k) {
        for (let i = 0; i < 3; i++) {
          noise(a, t + i * 0.9, 1.6, 0.8 * k, "highpass", 5200, 0.7, 0.005, 1.5);
          noise(a, t + i * 0.9, 0.6, 0.4 * k, "bandpass", 3200, 3, 0.005, 0.5);
        }
      },
      click(a, t, k) {
        noise(a, t, 0.06, k, "bandpass", 1800, 5, 0.002, 0.05);
        osc(a, "sine", 220, t, 0.08, 0.6 * k, 0.002, 0.07);
      },
      step(a, t, k) {
        noise(a, t, 0.09, k, "lowpass", 380, 0.8, 0.008, 0.07);
      },
      hiss(a, t, k, o) {
        const dur = Math.max(1, +o.dur || 2.4);
        noise(a, t, dur, 0.9 * k, "highpass", 3800, 0.6, 0.15, dur * 0.6);
        for (let i = 0; i < dur * 5; i++) noise(a, t + Math.random() * dur, 0.015, 0.7 * k, "highpass", 5000, 1, 0.002, 0.012);
      },
      wicket(a, t, k) {
        const o = osc(a, "sawtooth", 160, t, 0.9, 0.35 * k, 0.05, 0.3);
        o.frequency.linearRampToValueAtTime(110, t + 0.9);
        noise(a, t, 0.9, 0.3 * k, "bandpass", 1100, 5, 0.05, 0.3);
        osc(a, "sine", 90, t + 0.85, 0.25, 0.7 * k, 0.005, 0.22);
      },
      wheel(a, t, k, o) {
        const dur = Math.max(1, +o.dur || 3), w = osc(a, "sawtooth", 70, t, dur, 0.4 * k, 0.3, 0.5);
        w.frequency.linearRampToValueAtTime(92, t + dur);
        noise(a, t, dur, 0.4 * k, "bandpass", 600, 3, 0.3, 0.5);
        for (let i = 0; i < dur * 2.5; i++) noise(a, t + i * 0.4, 0.05, 0.6 * k, "bandpass", 900, 6, 0.004, 0.04);
      }
    };
    ctx.shared.sfx = (name, o) => {
      o = o || {};
      const fn = make[name], a = fn ? A() : null;
      if (!a) return;
      try { fn(a, a.currentTime + Math.max(0, +o.at || 0) + 0.02, (LEVEL[name] || 0.05) * (o.gain == null ? 1 : +o.gain), o); } catch (_) {}
    };
    ctx.shared.sfxLoop = (name) => {
      const L = { level: 0, bed: null, timer: 0, next: 0 };
      L.stop = () => {
        loops.delete(L);
        if (L.timer) { clearInterval(L.timer); L.timer = 0; }
        if (L.bed) { const b = L.bed; L.bed = null; try { b.g.gain.setTargetAtTime(0, ac.currentTime, 0.05); setTimeout(() => { try { b.srcs.forEach((x) => x.stop()); } catch (_) {} }, 400); } catch (_) {} }
        L.level = 0;
      };
      L.set = (v) => {
        v = Math.max(0, Math.min(1, +v || 0));
        if (v === L.level && (v === 0 || L.bed || L.timer)) return;
        L.level = v;
        if (v > 0 && !A()) return;
        if (name === "steps") {
          if (v > 0 && !L.timer) {
            loops.add(L);
            L.timer = setInterval(() => {
              if (ctx.shared.soundOff || L.level <= 0.02) return;
              const now = performance.now();
              if (now < L.next) return;
              L.next = now + 520 + Math.random() * 60;
              ctx.shared.sfx("step", { gain: L.level });
            //@@slot sounds
            }, 60);
          }
          return;
        }
        if (name === "wheels" && ac) {
          if (!L.bed && v > 0) {
            const g = ac.createGain(), srcs = [];
            g.gain.value = 0;
            g.connect(master);
            for (const [type, f, q, m] of [["lowpass", 260, 0.9, 1], ["bandpass", 1500, 9, 0.18]]) {
              const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), gg = ac.createGain();
              s.buffer = noiseBuf; s.loop = true;
              fl.type = type; fl.frequency.value = f; fl.Q.value = q;
              gg.gain.value = m;
              s.connect(fl); fl.connect(gg); gg.connect(g);
              s.start(0, Math.random() * 1.5);
              srcs.push(s);
            }
            L.bed = { g, srcs };
            loops.add(L);
          }
          if (L.bed) L.bed.g.gain.setTargetAtTime(LEVEL.wheels * v * 2.2, ac.currentTime, 0.12);
        }
      };
      return L;
    };
    (ctx.shared.soundStops || (ctx.shared.soundStops = [])).push(cut);
    ctx.shared.sfxCut = cut;   // (stopDemos and demoPause above: a stop or a pause cuts what sounds now)
  })();
  document.addEventListener("click", (ev) => {
    const t = ev.target && ev.target.closest ? ev.target.closest("button, input, select, [role='button'], .tm-op a") : null;
    // TOUR_SOFT_204 (the user, 12.11.2026 02:14): closing a floating card, folding it, folding the panel - no command, the demonstration goes on
    if (!t || t.closest(".tm-pill, #tm-news, #tm-help, .tm-src, .tm-srcl, #tm-xcard .x, #tm-card .x, .tm-more, .tm-rt, #tm-burger, #tm-dpause, #tm-tour-box")) return;   // DEMO_PAUSE_207: + the pause bar; TOUR_DEMO_PAUSE_209: + the presentation's banner (its buttons pause, step and end it - its own undo stops a slide's demonstration; until 2.0.8 its "⏸" ENDED the slide's demonstration)
    // DEMO_STOP_G (the user, 23.11.2026 01:18): THE RULE - a place, a view or a switch elsewhere ends the demonstration that runs and takes its
    // figures away (every demonstration, also an untimed one like the willow's circuit, is in ctx.shared.demoStops). THE EXCEPTION, one hook:
    // ctx.shared.ui_chipKeepsDemo(button, event) - true for a chip on the running demonstration's own card or on the presentation's bar
    // (fix-t); such a click changes the reading while the demonstration goes on
    try { if (typeof ctx.shared.ui_chipKeepsDemo === "function" && ctx.shared.ui_chipKeepsDemo(t, ev)) return; } catch (_) {}
    ctx.shared.stopDemos();
  }, true);
  // 1.0.1-K: the shadow pass's depth programs. renderer.compile() prepares the materials of the scene only; WebGLShadowMap draws every
  // shadow caster with its own MeshDepthMaterial variants (side = the caster's shadow side, instanced or not, a map / alphaMap copy for
  // alpha-tested casters), so on the 1.0.1 first frame 4 more programs compiled synchronously (~1.2 s cold on an Intel Iris Xe). This
  // builds a tiny scene with one stand-in per variant actually used, plus copies of the visible lights (the program key counts the lights
  // and their shadows), and no fog (the shadow pass renders with an empty scene); it is compiled with a render target bound (the shadow
  // pass renders into one: no tone mapping, linear output) - so the program keys are the shadow pass's own.
  function ent_depthScene() {
    const tiny = new Scene();
    const SS = { 0: 1, 1: 0, 2: 2 };   // WebGLShadowMap: FrontSide -> BackSide, BackSide -> FrontSide, DoubleSide -> DoubleSide
    const seen = new Set(), g = new BoxGeometry(1, 1, 1), lights = [];
    scene.traverseVisible((o) => {
      if (o.isLight) {
        lights.push(o);
        return;
      }
      if (!o.isMesh || !o.castShadow) return;
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!m || m.visible === false) return;
      const side = m.shadowSide != null ? m.shadowSide : SS[m.side];
      const withMap = !!(m.map && m.alphaTest > 0), withAlpha = !!(m.alphaMap && m.alphaTest > 0);
      const key = side + "|" + (o.isInstancedMesh ? 1 : 0) + "|" + (withMap ? 1 : 0) + "|" + (withAlpha ? 1 : 0) + "|" + (m.wireframe ? 1 : 0);
      if (seen.has(key)) return;
      seen.add(key);
      const dm = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
      dm.side = side;
      dm.wireframe = !!m.wireframe;
      if (withMap) {
        dm.map = m.map;
        dm.alphaTest = m.alphaTest;
      }
      if (withAlpha) {
        dm.alphaMap = m.alphaMap;
        dm.alphaTest = m.alphaTest;
      }
      tiny.add(o.isInstancedMesh ? new InstancedMesh(g, dm, 1) : new Mesh(g, dm));
    });
    for (const l of lights) {
      try { tiny.add(l.clone()); } catch (_) {}
    }
    return { tiny, variants: seen.size };
  }
  // a yield that lets the browser paint the progress bar (one frame), never a fixed wait; a hidden tab gets no frames: no yield then
  function ent_yieldPaint() {
    if (document.hidden || typeof requestAnimationFrame !== "function") return Promise.resolve();
    return new Promise((resolve) => {
      let done = false;
      const go = () => {
        if (!done) {
          done = true;
          resolve();
        }
      };
      requestAnimationFrame(() => setTimeout(go, 0));   // after the frame's paint
      setTimeout(go, 100);                              // the tab was hidden meanwhile: do not wait for a frame
    });
  }
  async function initModules() {
    const MODULES = [
      //@@slot initModules
    ];
    const fill = document.getElementById("fill");
    const loadMsg = document.getElementById("loading-msg");
    const STAGES = [
      //@@slot initModules-2
      "טוען את הקישורים והצבעים",
      "מכין את המצגת"
    ];
    const N = MODULES.length;
    const bar = (frac) => {
      if (fill) fill.style.width = (Math.max(0, Math.min(1, frac)) * 100).toFixed(1) + "%";
    };
    let yieldMs = 0;
    for (let i = 0; i < N; i++) {
      if (loadMsg) loadMsg.textContent = STAGES[i] + " (" + (i + 1) + "/" + N + ")";
      const ty = performance.now();
      await ent_yieldPaint();
      yieldMs += performance.now() - ty;
      const t = performance.now();
      try {
        await MODULES[i].build(ctx);
      } catch (e) {
        console.error("[module " + MODULES[i].name + "]", e, String(e && e.stack || e).slice(0, 400));
        showToast("שגיאה בטעינת " + MODULES[i].name + ": " + e.message, 5e3);
      }
      ent_mark("module " + MODULES[i].name, performance.now() - t);
      bar((i + 1) / N * 0.85);
    }
    // the shaders of every material (the hidden layers too: no hitch when one is switched on), compiled together behind the overlay
    if (loadMsg) loadMsg.textContent = "מכין את התצוגה";
    const ty = performance.now();
    await ent_yieldPaint();
    yieldMs += performance.now() - ty;
    ent_mark("paint yields (progress bar)", yieldMs, N + 1 + " frames");
    const tc = performance.now();
    let how = "compile", variants = 0;
    try {
      const ds = ent_depthScene();
      variants = ds.variants;
      const rt = new WebGLRenderTarget(4, 4);
      if (!document.hidden && typeof renderer.compileAsync === "function") {
        how = "compileAsync";
        const p1 = renderer.compileAsync(scene, camera);
        renderer.setRenderTarget(rt);   // the depth programs: keyed as in the shadow pass (see ent_depthScene)
        const p2 = renderer.compileAsync(ds.tiny, camera);
        const p3 = renderer.compileAsync(ent_hq.warmScene(ctx.shared.hq.giReady), camera);   // only exposed effects; GI warms on first use
        renderer.setRenderTarget(null);
        await Promise.race([Promise.all([p1, p2, p3]), new Promise((r) => setTimeout(r, 25e3))]);
      } else {
        renderer.compile(scene, camera);
        renderer.setRenderTarget(rt);
        renderer.compile(ds.tiny, camera);
        renderer.compile(ent_hq.warmScene(ctx.shared.hq.giReady), camera);   // only exposed effects
        renderer.setRenderTarget(null);
      }
    } catch (e) {
      try { renderer.setRenderTarget(null); } catch (_) {}
      console.warn("[load] shader compile:", e && e.message);
    }
    let par = false;
    try { par = !!renderer.getContext().getExtension("KHR_parallel_shader_compile"); } catch (_) {}
    ent_mark("compile shaders", performance.now() - tc, how + ", " + ((renderer.info && renderer.info.programs) || []).length + " programs incl. " + variants + " shadow-depth variants" + (par ? ", parallel" : ""));
    bar(0.97);
    // LOAD_SLICE_R10 (issue #2 R10): the textures of what is seen uploaded first, in slices (the first frame was one long task with all of
    // them in it); the hidden layers' textures still go up when they are first shown, as before
    { const tt = performance.now(); let nTex = 0;
      try {
        const seen = new Set();
        scene.traverseVisible((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) for (const k in m) { const v = m[k]; if (v && v.isTexture && !v.isRenderTargetTexture && !v.isCubeTexture) seen.add(v); } });
        for (const tx of seen) { if (tx.image && typeof renderer.initTexture === "function") { renderer.initTexture(tx); nTex++; } const y = tm_yield(30); if (y) await y; }
      } catch (e) { console.warn("[load] textures:", e && e.message); }
      ent_mark("textures uploaded in slices", performance.now() - tt, nTex + " textures"); }
    // the first frame, still under the overlay: the texture uploads, the shadow map and the depth programs happen here, not in view
    const tf = performance.now();
    try {
      controls.update();
      renderer.render(scene, camera);
    } catch (e) {
      console.warn("[load] first frame:", e && e.message);
    }
    ent_mark("first frame (under the overlay)", performance.now() - tf, ((renderer.info && renderer.info.programs) || []).length + " programs after it");
    bar(1);
    ent_load.loading = false;
    // 1.0.2: the bar's buttons (the panel's, the presentation's) were hidden while the loading view was up (index.html: it no longer covers the bar)
    document.documentElement.classList.add("tm-ready");
    const loadEl = document.getElementById("loading");
    if (loadEl) {
      loadEl.style.pointerEvents = "none";   // 1.0.2: it fades out now (index.html), and the model takes the clicks at once
      loadEl.style.opacity = "0";
      setTimeout(() => loadEl.remove(), 700);
    }
    ent_mark("overlay removed (since navigation start)", performance.now(), "total");
    // (the "model loaded - developer" toast was removed)
  }
  // the "[load]" table (once, after the first visible frame): console.table + window.__loadTimes (read by the headless tests)
  function ent_printLoad() {
    if (ent_load.printed) return;
    ent_load.printed = true;
    const rows = [];
    let resEnd = null;
    try {
      const b = performance.getEntriesByType("resource").find((x) => /bundle\.js/.test(x.name));
      if (b) resEnd = b.responseEnd;
    } catch (_) {}
    if (typeof core_t0 === "number") {
      rows.push({ step: "bundle.js downloaded (since navigation start)", ms: resEnd == null ? null : Math.round(resEnd), at: resEnd == null ? null : Math.round(resEnd), note: "" });
      rows.push({ step: "three.js evaluated (lib, until 10-core)", ms: resEnd == null ? null : Math.round(core_t0 - resEnd), at: Math.round(core_t0), note: "" });
    }
    if (typeof core_texMs === "number") rows.push({ step: "10-core textures (TEX)", ms: Math.round(core_texMs * 10) / 10, at: null, note: "" });
    for (const r of ent_load.rows) rows.push(r);
    rows.push({ step: "long tasks while loading", ms: Math.round(ent_long.max), at: null, note: ent_long.n + " tasks, " + Math.round(ent_long.sum) + " ms in all" });
    rows.push({ step: "first visible frame", ms: ent_load.firstVisibleMs == null ? null : Math.round(ent_load.firstVisibleMs * 10) / 10, at: Math.round(performance.now()), note: "" });
    window.__loadTimes = rows;
    try {
      console.log("[load] " + rows.map((r) => r.step + ": " + (r.ms == null ? "-" : r.ms + " ms") + (r.note ? " (" + r.note + ")" : "")).join(" | "));
      if (console.table) console.table(rows);
    } catch (_) {}
  }
  var ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  // 1.0.1-H: the camera guard - if any coordinate of the camera or the target is not finite (a drag while the canvas had no height, see
  // viewSize), restore the last good camera and rebuild the controls (their closure holds the NaN deltas); the fly animation is dropped.
  // 1.0.1-K: a pose closer than controls.minDistance (2) is never saved as "good" and is not accepted either: the camera goes back to the
  // last good pose (OrbitControls' update() clamps the radius itself; this catches a pose set from outside between two updates).
  // CAM_219 (3) (the audit; Gemini's report said "near 0.05" - everywhere that would make the depth 10 times coarser, and the far walls
  // of the mount's views would flicker): the near plane is a fifth of the distance to the target, between 0.04 and 0.5 - from 2.5 amot
  // out it is 0.5 as it always was (every fly view stands farther), and only an eye brought nearer (the + button and key, a pinch, a
  // middle-button drag: minDistance 0.3) gets a nearer plane, so the vessel it looks at is not cut
  var CAM_NEAR_MIN = 0.04, CAM_NEAR_MAX = 0.5;
  function cam_nearStep() {
    if (!controls) return;
    const d = camera.position.distanceTo(controls.target);
    const n = Number.isFinite(d) ? Math.max(CAM_NEAR_MIN, Math.min(CAM_NEAR_MAX, d * 0.2)) : CAM_NEAR_MAX;
    if (Math.abs(n - camera.near) > camera.near * 0.05) {
      camera.near = n;
      camera.updateProjectionMatrix();
    }
  }
  var lastGoodPos = camera.position.clone(), lastGoodTarget = controls.target.clone();
  function guardCamera() {
    const p = camera.position, q = controls.target;
    if (isFinite(p.x + p.y + p.z + q.x + q.y + q.z)) {
      ent_clampView();   // 1.0.1-L (L.87)
      // (1.0.1-L closed the polar limit here after looking up indoors, back to PI * 0.495; 1.0.2 (M): the limit is the floor's, ent_floorStep)
      // 1.2.0: the floor under the target and the ground - the only height limits (a lift, not a stop: the move goes on sideways)
      if (!flyAnim && !cam_drag && !ent_wm.on) {   // WALKER_470: in walk mode the walker keeps the eye himself
        //@@slot guardCamera.lo
        if (p.y < lo) p.y = lo;
        // 1.2.0 (the user: "לראות אותו מאחור... מתוך הבית"): "סיבוב בתוך הבית בלבד" - indoors the eye never leaves the room: when a
        // building surface (userData.tmPass) stands between the target and the eye, the eye is drawn back to the surface's inner side
        if (cam_inRoom() && cam.roofed && cam.mode === "orbit") cam_keepInside(p, q);   // MERGE_WALLS_480
      }
      const minD = Math.max(0, (controls.minDistance || 0) - 1e-3);
      if (p.distanceTo(q) >= minD) {
        lastGoodPos.copy(p);
        lastGoodTarget.copy(q);
        return;
      }
      if (lastGoodPos.distanceTo(lastGoodTarget) >= minD) {
        camera.position.copy(lastGoodPos);
        controls.target.copy(lastGoodTarget);
        controls.update();
      }
      return;
    }
    flyAnim = null;
    ent_zoom.pending = 0;
    cam_drag = null;
    camera.position.copy(lastGoodPos);
    makeControls(lastGoodTarget);
    controls.update();
  }
  // SAFETY (4.2.0): the background-render stop is OFF by default - the model keeps drawing and the demonstrations keep advancing in a hidden
  // document exactly as before (the 250ms interval below), because WebView2 inside Otzaria was not tested with it. Only the house bridge's own
  // pause (__tmHouseVisible === false) stops it; set window.__tmBgRenderStop = true to also stop on document.hidden.
  function ent_isVisible() { return window.__tmHouseVisible !== false && !(window.__tmBgRenderStop === true && document.hidden); }
  // WALKER_470: the small picture - the walker's own eye, drawn into the corner under its frame (ent_walkerPip), after the frame itself
  function ent_walkerPipDraw() {
    // WALK_PAD_470: at phone width, while the menu is open, the small picture would lie over its title - not drawn, its frame hidden, until
    // the menu closes
    { const el = ent_wm.pipEl, pn = document.getElementById("tm-panel"), hideP = !!(pn && pn.style.display !== "none" && (window.innerWidth || 0) <= (typeof ui_PHONE_MAX === "number" ? ui_PHONE_MAX : 639));
      if (el && (el.style.display === "none") !== hideP) el.style.display = hideP ? "none" : "block";
      if (hideP) return; }
    const R = ent_walkerPipSize();
    if (!R) return;
    let pc = ent_wm.pipCam;
    if (!pc) pc = ent_wm.pipCam = new PerspectiveCamera(60, R.w / R.h, 0.2, camera.far || 4000);
    pc.aspect = R.w / R.h; pc.fov = 62; pc.far = camera.far || 4000; pc.updateProjectionMatrix();
    const f = ent_walkerDir(ent_wv.a, ent_wm.pitch);
    pc.position.set(ent_wm.x, ent_wm.ey, ent_wm.z);
    pc.lookAt(ent_wm.x + f.x * 10, ent_wm.ey + f.y * 10, ent_wm.z + f.z * 10);
    pc.updateMatrixWorld();
    const fig = ent_wm.fig, vis = fig ? fig.visible : false;
    if (fig) fig.visible = false;
    const pr = renderer.getPixelRatio(), old = renderer.autoClear;
    const x = R.x, y = R.H - R.y - R.h;
    renderer.setScissorTest(true);
    renderer.setScissor(x, y, R.w, R.h);
    renderer.setViewport(x, y, R.w, R.h);
    renderer.autoClear = false;
    renderer.clear(true, true, false);
    // WALK_FPS_472: the frame's own drawing has just brought the world's matrices and the sun's shadow up to date - the small picture
    // draws with them as they are (not the whole scene walked again for its matrices, and for the shadow's casters)
    const au = scene.matrixWorldAutoUpdate, sk = shc.skip;
    scene.matrixWorldAutoUpdate = false;
    shc.skip = true;
    try { renderer.render(scene, pc); } finally {
      shc.skip = sk;
      scene.matrixWorldAutoUpdate = au;
      renderer.autoClear = old;
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, R.W, R.H);
      if (fig) fig.visible = vis;
    }
    void pr;
  }
  function ent_renderFrame() {
    const autoWorld = scene.matrixWorldAutoUpdate;
    try {
      // Model animations have finished before this call. HQ only swaps materials,
      // so its normal/lit passes and the beauty pass can share one world update.
      // Camera updates remain the renderer's responsibility for every pass.
      if (ent_hq.on && autoWorld === true) {
        scene.updateMatrixWorld();
        scene.matrixWorldAutoUpdate = false;
      }
      if (!ent_xr.on) ent_hq.frame();   // VR_470: the plain drawing in the headset
      if (ent_load.printed) {
        renderer.render(scene, camera);
        if (ent_wm.on && ent_wm.view === "third" && !ent_wm.tight && !ent_xr.on) ent_walkerPipDraw();   // WALKER_470: what the walker sees, in the corner
      } else {
        const t0 = performance.now();
        renderer.render(scene, camera);
        ent_load.firstVisibleMs = performance.now() - t0;
        ent_printLoad();
        setTimeout(() => { try { ent_batch.run(); } catch (e) { console.warn("[batch]", e && e.message); } }, 8000);   // BATCH_R15
      }
    } finally {
      scene.matrixWorldAutoUpdate = autoWorld;
    }
  }
  // BATCH_R15 (issue #2 R15): the small plain parts drawn one by one (about 1,800 in the Second House, most of them under 500 triangles)
  // are drawn in batches - under the same parent, of the same material and the same shadow settings, within 32 amot of each other, one
  // mesh. Only parts with nothing of their own: no name, no userData, no children, not a wall that fades, not see-through, not one of the
  // demonstrations' hidden groups (only what is seen 8 seconds after the load). The parts stay where they were (their place, their name
  // for the code, their visibility), moved to a layer that is not drawn and not hit by rays; the batch is drawn and hit instead, the same
  // triangles. Every frame the parts are compared with how they were: if one moved, turned, was hidden or shown, got another material
  // or geometry, was taken out or marked by some code - its whole batch is undone at once and for good, and the parts are drawn again by
  // themselves. ctx.shared.batch = { stats(), off() } (off - every batch undone).
  var ent_batch = (() => {
    const B = { batches: [], merged: 0, parts: 0, undone: 0, ran: false, timer: 0 };
    const HIDE_LAYER = 31, CELL = 32;
    const sigOf = (g) => { if (g.morphAttributes && Object.keys(g.morphAttributes).some((k) => g.morphAttributes[k].length)) return null; const ks = Object.keys(g.attributes).sort(); if (!ks.includes("position")) return null; return (g.index ? "i" : "n") + ks.map((k) => { const a = g.attributes[k]; if (a.isInterleavedBufferAttribute || a.isGLBufferAttribute) return "X"; return k + a.itemSize + (a.normalized ? "n" : "") + a.array.constructor.name; }).join(","); };
    const snap = (o) => ({ px: o.position.x, py: o.position.y, pz: o.position.z, qx: o.quaternion.x, qy: o.quaternion.y, qz: o.quaternion.z, qw: o.quaternion.w, sx: o.scale.x, sy: o.scale.y, sz: o.scale.z, vis: o.visible, mat: o.material, geo: o.geometry, par: o.parent, ud: Object.keys(o.userData).length, ch: o.children.length, name: o.name });
    const same = (o, s) => o.position.x === s.px && o.position.y === s.py && o.position.z === s.pz && o.quaternion.x === s.qx && o.quaternion.y === s.qy && o.quaternion.z === s.qz && o.quaternion.w === s.qw && o.scale.x === s.sx && o.scale.y === s.sy && o.scale.z === s.sz && o.visible === s.vis && o.material === s.mat && o.geometry === s.geo && o.parent === s.par && Object.keys(o.userData).length === s.ud && o.children.length === s.ch && o.name === s.name;
    const undo = (b) => {
      if (b.done) return; b.done = true;
      try { if (b.mesh.parent) b.mesh.parent.remove(b.mesh); b.mesh.geometry.dispose(); } catch (_) {}
      for (const it of b.parts) { it.o.layers.mask = it.mask; delete it.o.clone; }
      B.undone++; B.merged -= b.parts.length; B.parts -= 0;
      try { if (ctx && typeof ctx.requestRender === "function") ctx.requestRender(); } catch (_) {}
    };
    const check = () => {
      for (const b of B.batches) { if (b.done) continue; for (const it of b.parts) if (!same(it.o, it.s)) { undo(b); break; } }
    };
    const run = () => {
      if (B.ran || window.__tmNoBatch === true) return; B.ran = true;   // (__tmNoBatch: the tests compare with and without)
      const t0 = performance.now();
      const occ = new Set(ctx && ctx.H && Array.isArray(ctx.H.OCC) ? ctx.H.OCC : []);
      scene.updateMatrixWorld(true);
      const groups = new Map(), visUp = (o) => { for (let q = o; q; q = q.parent) if (q.visible === false) return false; return true; }, box = new Box3(), c = new Vector3();
      scene.traverse((o) => {
        if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || o.name || o.children.length || Object.keys(o.userData).length || occ.has(o)) return;
        const m = o.material; if (!m || Array.isArray(m) || m.transparent || m.alphaTest > 0 || Object.keys(m.userData || {}).length || !m.visible) return;
        if (o.layers.mask !== 1 || o.onBeforeRender !== Object3D.prototype.onBeforeRender || o.raycast !== Mesh.prototype.raycast || o.matrixAutoUpdate === false || !visUp(o)) return;
        const g = o.geometry, sg = g && sigOf(g); if (!sg || sg.includes("X")) return;
        const n = g.index ? g.index.count : g.attributes.position.count; if (n > 1500 * 3) return;   // only the small ones
        if (!g.boundingBox) g.computeBoundingBox(); box.copy(g.boundingBox).applyMatrix4(o.matrixWorld); box.getCenter(c);
        { const sz = box.getSize(new Vector3()); if (Math.max(sz.x, sz.y, sz.z) >= 6) return; }   // (6 amot or more: one of the large meshes the pills, the cloud and the roofs' test look at - left as it is)
        const det = o.matrixWorld.determinant(); if (!(Math.abs(det) > 1e-12)) return;
        o.updateMatrix(); if (!(o.matrix.determinant() > 1e-12)) return;   // (a mirrored part: baked, its faces would turn inside out)
        const k = [o.parent.uuid, m.uuid, sg, o.castShadow ? 1 : 0, o.receiveShadow ? 1 : 0, o.renderOrder, o.frustumCulled ? 1 : 0, det < 0 ? "m" : "p", Math.floor(c.x / CELL), Math.floor(c.y / CELL), Math.floor(c.z / CELL)].join("|");
        let L = groups.get(k); if (!L) groups.set(k, L = []); L.push(o);
      });
      for (const L of groups.values()) {
        if (L.length < 4) continue;
        const o0 = L[0], par = o0.parent, geos = [];
        try {
          for (const o of L) { o.updateMatrix(); geos.push(o.geometry.clone().applyMatrix4(o.matrix)); }
          const mg = mergeGeometries(geos, false);
          for (const q of geos) q.dispose();
          if (!mg) continue;
          mg.computeBoundingSphere(); mg.computeBoundingBox();
          const mesh = new Mesh(mg, o0.material);
          mesh.castShadow = o0.castShadow; mesh.receiveShadow = o0.receiveShadow; mesh.renderOrder = o0.renderOrder; mesh.frustumCulled = o0.frustumCulled;
          mesh.name = "tmBatch"; mesh.userData.tmBatch = true; mesh.userData.noFade = true;   // (not a wall to fade or to hold the eye: its parts were none)
          par.add(mesh);
          const b = { mesh, parts: L.map((o) => ({ o, s: snap(o), mask: o.layers.mask })), done: false };
          // BATCH_CLONE_451 (the user 26.11.2026, the ark's demonstration: "הארון נחצה לשניים (חצי נעלם)"): a demonstration that copies the
          // model's pieces (58-ark.js: the ark's copy) copied their hidden layer too - the merged pieces of the copy were not drawn. A merged
          // part's copy gets the part's own layers back
          for (const it of b.parts) { it.o.layers.set(HIDE_LAYER); const m0 = it.mask; it.o.clone = function (rec) { const c = Object3D.prototype.clone.call(this, rec); c.layers.mask = m0; return c; }; }
          B.batches.push(b); B.merged += L.length;
        } catch (e) { for (const q of geos) try { q.dispose(); } catch (_) {} console.warn("[batch] group:", e && e.message); }
      }
      B.ms = Math.round(performance.now() - t0);
      if (ctx && Array.isArray(ctx.animated)) ctx.animated.push(check); else B.timer = setInterval(check, 1000);   // every frame (about 500 parts compared: a few hundredths of a millisecond)
      try { if (ctx && typeof ctx.requestRender === "function") ctx.requestRender(); } catch (_) {}
    };
    return { run, B, check, undo, off: () => { for (const b of B.batches) undo(b); if (B.timer) clearInterval(B.timer); B.timer = 0; },
      stats: () => ({ batches: B.batches.filter((b) => !b.done).length, merged: B.merged, undone: B.undone, ms: B.ms || 0 }) };
  })();
  // IDLE_THROTTLE_441 (issue #2, R1 - "רינדור רק כשהמצב דורש אותו"; the user 25.11.2026: "תתחיל גם עם הR לפי הסדר"): when nothing has
  // moved or been asked for two seconds - the camera and its target still, no input, no flight, no walk, no demonstration and no
  // presentation running - the frame is drawn every other refresh (30 a second instead of 60); the fire's flicker, the water and the
  // figures go on, at half the rate. Any input, a move of the camera, or ctx.requestRender() (a module's change) - full rate at once.
  var ent_idle = { last: -1e9, p: new Vector3(1e9, 0, 0), q: new Quaternion(), tg: new Vector3(), n: 0, busyAt: -1e9, busy: false, skipped: 0 };
  function ent_idleMark() { ent_idle.last = performance.now(); }
  for (const ev of ["pointerdown", "pointermove", "pointerup", "wheel", "keydown", "keyup", "touchstart", "touchmove", "resize"]) {
    try { window.addEventListener(ev, ent_idleMark, { capture: true, passive: true }); } catch (_) {}
  }
  function ent_idleStride() {
    const I = ent_idle, now = performance.now();
    if (I.p.distanceToSquared(camera.position) > 1e-10 || I.tg.distanceToSquared(controls.target) > 1e-10 || Math.abs(I.q.dot(camera.quaternion)) < 1 - 1e-12) {
      I.p.copy(camera.position); I.tg.copy(controls.target); I.q.copy(camera.quaternion); I.last = now;
    }
    const W = ent_walk;
    if (flyAnim || cam_drag || W.v || W.vs || W.fwd || W.back || W.left || W.right) I.last = now;
    if (now - I.busyAt > 400) {
      I.busyAt = now;
      I.busy = false;
      try {
        I.busy = (ctx.shared.demoStops || []).some((d) => { try { return !!(d && typeof d.running === "function" && d.running()); } catch (_) { return false; } });
        if (!I.busy) { const T = ctx.shared.tour; I.busy = !!(T && typeof T.state === "function" && T.state().running); }
      } catch (_) { I.busy = false; }
    }
    if (I.busy) {
      I.last = now;
      // DEMO_WALK_OFF_441 (the user 25.11.2026: "קרה שוב קפיצות של כל הבית באוויר" in the demonstrations): walk mode ends when a
      // demonstration or the presentation runs - its pointer lock turned the view with every move of the mouse, and its floor-following
      // moved the eye, against the demonstration's own camera
      if (ent_wm.on) { try { ent_walkModeSet(false); } catch (_) {} }
    }
    return now - I.last > 2000 ? 2 : 1;
  }
  renderer.setAnimationLoop((tRaf) => {
    // SKIP_FLY_441: the loop's moments in the plugin's own clock (tm_clock, 00-lib.js) - the clock the flights, the demonstrations and the
    // camera's decisions are set by (performance.now() inside the plugin). The browser's frame time (tRaf) is the real clock, which a
    // demonstration's "קדימה" / "אחורה" and its speed do not move: a flight started after a jump was the jump's length in the future (k far
    // below 0), and at another speed it ran at the wrong pace
    const t = performance.now();
    if (ent_load.loading || !ent_isVisible()) return;   // nothing is drawn behind the loading overlay or by a hidden house/tab
    if (ent_idleStride() > 1 && (++ent_idle.n & 1)) { ent_idle.skipped++; return; }   // IDLE_THROTTLE_441
    if (flyAnim) {
      // DEMO_PAUSE_FLY_420 (the scan of 4.2.0: the doors' demonstration paused while its camera was flying - the flight went on to its end):
      // while a demonstration is paused, the flight in progress holds where it is, and goes on from there with the demonstration
      try { if (ent_flyLastT != null && typeof ctx.shared.demoPaused === "function" && ctx.shared.demoPaused()) flyAnim.t0 += t - ent_flyLastT; } catch (_) {}
      ent_flyLastT = t;
      // SKIP_FLY_441 (the user's recording 26.11.2026, "שמחת בית השואבה" from the demonstrations' menu, "קדימה": the eye flew off into the dark,
      // into the walls, then black): the skip jumps the clock while the demonstration counts as paused, the hold above pushed t0 past now by the
      // whole jump, k went far below 0, and the ease of a negative k (2k^2) threw the eye thousands of amot away, further every frame. k from 0 to 1
      const k = Math.max(0, Math.min(1, (t - flyAnim.t0) / flyAnim.dur)), e = ease(k);
      camera.position.lerpVectors(flyAnim.p0, flyAnim.p1, e);
      controls.target.lerpVectors(flyAnim.c0, flyAnim.c1, e);
      if (k >= 1) {
        const lk = flyAnim.look;
        flyAnim = null;
        ent_flyLastT = null;
        ent_wm.wheeled = false;   // WALK_SEEN_484: the view's point is the flight's own
        cam_killInertia();   // CAM_219 (2): nothing of an input in the flight goes on after it
        if (lk) cam.lookForce = true;   // ULAM_PILL_470 (cam_decide's slot: "look" while it holds - until the next flight)
        cam_decide();   // 1.2.0
        if (ent_wm.resume) { ent_wm.resume = false; if (!ent_idle.busy) { try { ent_walkModeSet(true); } catch (e) { console.warn("[walk] again after the flight:", e && e.message); } } }   // WALK_PLACE_471 (not while a demonstration or the presentation runs - DEMO_WALK_OFF_441)
        // 1.0.4: a thing to orbit round only when the flight ends under a roof (the menorot, the ulam's tables); a view from outside (Yachin and Boaz from the
        // court, 15.9 amot, its target before the ulam) stays as it was
      }
    }
    if (ent_xr.on) ent_xrStep();   // VR_470: the headset holds the eye; the sticks walk the walker
    else {
    if (cam.decideAt && t >= cam.decideAt) cam_decide();   // 1.2.0: after a wheel burst or a lift
    ent_damp(t);   // 1.0.1-L (L.87)
    ent_zoomStep();
    ent_zbStep();   // ZOOM_EASE_NZR: the + / − buttons and keys
    ent_liftStep();   // 1.0.2 (M): the eye's height (the keys, Shift + wheel)
    if (ent_wm.on) { ent_intersect.hold(true); try { ent_walkerStep(); } finally { ent_intersect.hold(false); } }   // WALKER_470: walk mode - the walker sets the eye himself (no controls); BOUNDS_HOLD_483: nothing moves while he steps - the solids' boxes are taken once for all his rays
    else {
      ent_walkStep();   // 1.2.2: the arrows walk
      cam_update();   // 1.2.0: controls.update(), "סיבוב איטי" in place in mode "look"
    }
    guardCamera();
    }
    try { tm_waterTick(t, scene); } catch (_) {}   // WATER_420
    for (const fn of ctx.animated) {
      try {
        fn(t);
      } catch (_) {
      }
    }
    //@@slot after-guardCamera
    if (!ent_xr.on) cam_nearStep();   // CAM_219 (3): after every writer of the camera (ctx.animated too)
    ent_renderFrame();
  });
  setInterval(() => {
    if (document.hidden && !ent_load.loading && window.__tmBgRenderStop !== true && window.__tmHouseVisible !== false) {
      ent_damp(performance.now());   // 1.0.1-L (L.87)
      ent_zoomStep();
      cam_update();   // 1.2.0
      guardCamera();
      for (const fn of ctx.animated) {
        try {
          fn(performance.now());
        } catch (_) {
        }
      }
      cam_nearStep();   // CAM_219 (3)
      renderer.render(scene, camera);
    }
  }, 250);
  // the view follows the window: on "resize" and from a watchdog (a webview may show the tab without firing "resize"; see viewSize)
  var fitW = viewWH[0], fitH = viewWH[1];
  function fitToWindow() {
    if (!ent_isVisible()) return;
    guardCamera();   // recover a visible webview even if its animation loop has not resumed yet
    const wh = viewSize();
    if (wh[0] === fitW && wh[1] === fitH) return;
    fitW = wh[0];
    fitH = wh[1];
    camera.aspect = fitW / fitH;
    camera.updateProjectionMatrix();
    renderer.setSize(fitW, fitH);
  }
  window.addEventListener("resize", fitToWindow);
  document.addEventListener("visibilitychange", fitToWindow);
  setInterval(fitToWindow, 500);
  var isOtzaria = typeof window.Otzaria !== "undefined";
  if (isOtzaria) {
    window.Otzaria.on("plugin.boot", (payload) => {
      const ver = document.getElementById("version");
      if (ver && payload && payload.plugin && payload.plugin.version) ver.textContent = "v" + payload.plugin.version;
      applyTheme(payload.theme);
      initModules().catch((e) => {
        console.error(e);
        showToast("שגיאה: " + e.message, 5e3);
      });
    });
    window.Otzaria.on("theme.changed", applyTheme);
  } else {
    document.documentElement.style.setProperty("--bg", "#1c150f");
    document.documentElement.style.setProperty("--fg", "#e8e8e8");
    document.documentElement.style.setProperty("--primary", "#c9a84c");
    initModules().catch((e) => console.error(e));
  }
  ctx.requestRender = () => { ent_idleMark(); ent_sec.dirty = true; };   // IDLE_THROTTLE_441: a module that changed something asks for the full rate (and SECTION_DIRTY_441: the section looks at once)
  ctx.shared.sectionDirty = () => { ent_sec.dirty = true; };
  ctx.camReset = camResetImpl;   // CAM_RESET_N8: assigned once ctx exists (the arrow itself is defined earlier)
  window.__ctx = ctx;
  window.__ent360 = { idle: ent_idle, cam, decide: cam_decide, roofed: ent_roofed, solids: ent_solids, floorY: cam_floorY, lift: ent_lift, lookEnd: cam_lookEnd,
    wm: ent_wm, sol: ent_sol, walkerFloor: ent_walkerFloor, walkerStep: ent_walkerStep, view: ent_view };   // 1.2.0: for the headless tests (WALK_DOOR_480: the walker, his lists, his frame's step)
  window.__ent360.walkHop = () => ({ x: ent_wm.x, z: ent_wm.z, fy: ent_wm.fy, hop: !!ent_wm.hop, wallStop: !!ent_wm.wallStop });   // WALK_HOP_212: for the headless tests
  window.__renderer = renderer;
  window.__shc = shc;   // SHADOW_CACHE_302: QA (frames walked, maps drawn)
  window.__hq = ent_hq;   // HQ_302: QA
  window.__camera = camera;
