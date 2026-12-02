  // ===== 40-altar.js: מזבח הנחושת (the bronze altar of Solomon) =====
  // II Chr 4:1 "ויעש מזבח נחשת עשרים אמה ארכו ועשרים אמה רחבו ועשר אמות קומתו". User decision: the altar is BRONZE
  // (the verse), not stone. Kings I does not describe the altar (only "המזבח" in 8:64, 9:25), so every detail beyond
  // 20 x 20 x 10 is a model choice, marked below. Placement (CO.xAltarW/E, CO.altarZ): west face 26.5 amot east of the ulam front
  // (1.3.2, the user: "צריך להתחיל כ־26 עד 27 אמה מן האולם... ואז יש לך מקום למכונות"; the yesod 24.5; until 1.3.1 21, after Middot 5:1),
  // centred on the house axis. NOTE: x numbers in the comments below that predate 1.3.2 are 5.5 short (the code reads CO).
  // The ramp (כבש) and the horns (קרנות) are MODEL CHOICES: no First Temple verse mentions them; the ramp follows
  // Ex 20:23 "ולא תעלה במעלת על מזבחי" (no steps) with the size of Middot 3:3 (32 x 16) as a convention, on the SOUTH
  // (Middot 3:3 "וכבש היה לדרומו של מזבח" as a convention; user decision); the horns follow Ex 27:2 "ועשית קרנתיו על ארבע פנתיו",
  // plan 1 x 1 after Middot 3:1 "מקום הקרנות אמה מזה ואמה מזה", height 1 as a model choice (cf. the altar baraita, Zevachim 54a).
  // Pyre, logs, flames, smoke and the fire lights are copied from the Second Temple module (ref-altar-bayit2.js) with y adapted.
  // 1.0.2 (the user's items 7, 8):
  //   - השיתין, a completion (השלמה) from the Mishnah: Middot 3:2-3, Rambam Beit HaBechira 2:11-12 describe the Second Temple's altar;
  //     Sukkah 49a "שיתין מששת ימי בראשית נבראו" and 53a "בשעה שכרה דוד שיתין" are why they belong to the First Temple too. Two
  //     openings and the marble slab with its ring in the court floor at the south-west corner (see the section below).
  //     Contract: ctx.shared.shitin = { title, info, refs, fly: "shitin" }; ctx.shared.flyPoints.shitin; the label "השיתין".
  //   - the look of the altar, a switch: ctx.shared.altarLook = { get(), set(key), current, keys, options: [{key, label}], title,
  //     info: {stone, abarbanel}, refs: {stone, abarbanel} }, default "stone" (1.0.1-L's look); "abarbanel" = Abarbanel on I Kings 8:64
  //     "ועם היותו מזבח אבנים כמו שצותה התורה, הנה קראו מזבח הנחשת, לפי שהיה מצופה נחשת": the body, lip, horns and band in bronze
  //     (since the add-on below: the body, the sovev, the lip, the horns and the yesod; the band is gone);
  //     the ramp (and the small ramps), the red line, the fire and the ash stay. Refs are [label, {book, index}] as ui_REFS in 70-ui.js.
  // 1.0.2 (add-on, the user, after Tosafot Zevachim 61b): THE YESOD, THE SOVEV, THE RED LINE AND THE TWO SMALL RAMPS - completions
  //   (השלמות) from the Mishnah and the Gemara, which describe the Second Temple's altar; every altar needs a yesod (Zevachim 62a
  //   "שכל מזבח שאין לו קרן וכבש ויסוד וריבוע – פסול"), so Solomon's had one. See the section "the profile" below for the sources
  //   of each measure and for where the verse's 20 x 20 sits. The old band (כרכוב) at half height is gone: it is the sovev now
  //   (Zevachim 62a, R. Yose b. R. Yehuda "זה הסובב"), and the middle of the height is the red line's.
  //   Contract: ctx.shared.altarRamps = { title: "הכבשים הקטנים", current, keys, get(), set(key), options: [{key, label}],
  //   info: {rashi, tosafot}, refs: {rashi, tosafot}, fly: "mizbeachRamps" }, default "rashi" (Rashi Zevachim 62b, 64a: the small ramp
  //   to the sovev only east of the big ramp); "tosafot" (Tosafot Zevachim 64a, Tosafot Yom Tov on Zevachim 6:3, Mishneh LaMelech
  //   on Beit HaBechira 2:14) adds the one west of it; get/set do not use `this`, an unknown key changes nothing.
  //   ctx.shared.altarProfile = { yesod, sovev, redLine: {title, info, refs} } (the texts of the three small labels);
  //   ctx.layers.altarProfile: their layer, shown by this module only while the camera is within 130 amot of the altar (not a
  //   panel layer, like 45-vessels.js's mechonaWash). Fly points: mizbeachSW (the south-west corner), mizbeachRamps (the small ramps).

  // 1.0.0: the fire on the altar: logs are instanced cylinders; the flames are animated cones; the smoke is 7 rising sprites.
  async function buildAltar(ctx) {
    const H2 = ctx.H, M2 = ctx.M, LV2 = ctx.LV, CO2 = ctx.CO;
    const g = new Group();
    g.name = "altar";
    ctx.root.add(g);
    const altLabel0 = ctx.labels.length;   // 1.2.0: the labels this module pushes (moved with the altar, altarPlace below)

    const F = LV2.AZ;                                  // court floor, y 6 (inner court level, model choice: see 10-core.js)
    const S = CO2.ALTAR;                               // 20: II Chr 4:1 "עשרים אמה ארכו ועשרים אמה רחבו"
    const AH = CO2.ALTAR_H;                            // 10: II Chr 4:1 "ועשר אמות קומתו"
    const ACX = (CO2.xAltarW + CO2.xAltarE) / 2;       // 55: x 45..65 (1.3.2: west face 26.5 east of the ulam front; was 21, Middot 5:1)
    const ACZ = CO2.altarZ;                            // 0: on the house axis (model choice)
    const TOP = F + AH;                                // 16: the top surface of the altar

    // materials: bronze body (II Chr 4:1; big bronze surface -> roughness .45 per SPEC), darker bronze for the band,
    // bronze-tinted stone for the ramp (model choice: the ramp is not in the verses, so it is not made part of the bronze casting)
    const BR = M2.altarStone.clone();   // 1.0.1-L (the user: a stone altar in colour; the name stays): was M2.bronze
    BR.roughness = 0.9;
    const BRD = M2.altarStone.clone();
    // 1.3.7 (the user, 18:21: "תאחד צבעים במזבח"): the yesod and the sovev in the body's own stone - no tint (until 1.3.6: 0xb0a58e)
    BRD.roughness = 0.9;
    const AS = M2.altarStone.clone();
    // 1.3.7 (the user, 18:17: "הצבע של הכבש בבית ראשון שונה מהצבע של הכבש בבית שני, וגם מהצבע של המזבח עצמו"): the ramps are of the
    // altar's own stone - no tint (until 1.3.6: 0xbfb39c, a leftover of the days the altar beside them was bronze)
    AS.roughness = 0.9;
    // 1.0.2: Abarbanel's look - stone plated with bronze (Abarbanel on I Kings 8:64 "לפי שהיה מצופה נחשת"). A clone of M.bronze
    // (10-core.js: metalness 0.95 rendered the shaded faces black); rendered, M.bronze's 0.75 still left the north and west faces
    // almost black on a body this big, so metalness 0.55 with a stronger warm emissive here (checked in a render); roughness .5;
    // the band a darker bronze as in 1.0.0 (model choice)
    const PL = M2.bronze.clone();
    PL.metalness = 0.55;
    PL.roughness = 0.5;
    PL.emissive.set(tm_copperHex(0x4a2610));   // COPPER_C: the copper's hue
    PL.emissiveIntensity = 0.55;
    const PLD = PL.clone();
    PLD.color.set(tm_copperHex(0x8f5f30));
    PLD.emissiveIntensity = 0.4;
    // 1.0.2 (add-on): bandParts now holds the yesod (the darker tone sets the lowest step apart from the body; model choice)
    const bodyParts = [], bandParts = [];   // the meshes the look switch re-dresses (body, sovev, lip, horns / yesod); the ramps are not among them

    // 1.3.2 (the user: "תוסיף שיטת ר' יוסי"): the body of the verse's altar (20 x 20 with the yesod and the sovev round it) is in defG; R. Yose's
    // reading - "בתחילה בימי שלמה לא היה אלא כ"ח כונס ועולה יסוד וסובב ומקום קרנות ומקום הילוך עד שהיה מקום המערכה כ' על כ'" (Rashi
    // Zevachim 61b; Middot 3:1) - is yoseG, built after the ramp; ctx.shared.altarYose swaps them, the ramps and the shitin
    const defG = new Group();
    g.add(defG);
    // 1.3.7 (a remark sent on to the user, 11.11.2026: "היה ראוי להוסיף בבית ראשון את שיטת ר"ת בזבחים שגם בבית ראשון לא היה יסוד ברוח
    // דרומית, ושמקום המזבח לפי זה היה בצד הדרומי מזרחי של המזבח שהיה בבית שני"; the user: "אפשרות ב" - a row of the table, the yesod AND
    // the altar's place): R. TAM'S READING - Tosafot Zevachim 61b (book 1936, line 654): "וקשה לר"ת דא"כ היה המזבח ד' אמות בחלקו של
    // יהודה דמסתמא בבית ראשון לא היה יסוד לקרן דרומית מזרחית לפי שלא היה בחלקו של טורף... וגרס ר"ת מן הצפון מן המערב". For him the
    // First Temple's yesod ran as the Second's (Middot 3:1 "מהלך על פני כל הצפון ועל פני כל המערב, ואוכל בדרום אמה אחת, ובמזרח אמה
    // אחת"), and since the returnees' four amot were added on the north (not on the south), Solomon's altar stood four amot further
    // SOUTH than under Tosafot's conclusion (the default). RTM holds the pieces that the reading swaps; RTM.sync() shows the right ones
    // (with the air's reading and the small ramps' reading); ctx.shared.altarRTam (at the end of the file) is the switch.
    const RTM = { on: false, south: [], stubs: [], rimS: [], rimStub: [], main: {}, small: {} };
    // --- the body: 20 x 20 x 10, y 6..16 (II Chr 4:1) ---
    bodyParts.push(H2.box(defG, S, AH, S, BR, ACX, F, ACZ));

    // --- 1.0.2 (add-on): THE PROFILE - the yesod, the sovev and the red line (completions from the Mishnah, Middot 3:1) ---
    // Middot 3:1 "עלה אמה וכנס אמה, זה היסוד... עלה חמש וכנס אמה, זה הסובב... וחוט של סקרא חוגרו באמצע, להבדיל בין הדמים העליונים
    // לדמים התחתונים. והיסוד היה מהלך על פני כל הצפון ועל פני כל המערב, ואוכל בדרום אמה אחת ובמזרח אמה אחת" (the Second Temple).
    // WHERE THE VERSE'S 20 x 20 SITS: for Rashi it is the place of the pyre - Rashi Zevachim 61b (book 2191, line 2952) "בתחילה בימי שלמה
    // לא היה אלא כ"ח כונס ועולה יסוד וסובב ומקום קרנות ומקום הילוך עד שהיה מקום המערכה כ' על כ'" (R. Yose in Middot 3:1; also Rashi
    // 59b, line 2871, and Malbim on II Chr 4:1 "היינו מקום המערכה היה עשרים על עשרים"), so the foot would be 28 x 28. The model does NOT
    // widen the altar to 28 (x 35.5..63.5 would run into the bases' demonstration route, which passes 2.7 west of the body, 45-vessels.js,
    // and would move the ramp, the shitin and the court's layout): it keeps the 20 x 20 body of 1.0.0-1.0.2 and adds the yesod and the
    // sovev AROUND it, as Rashi measures Moses' altar: Rashi Zevachim 59b (line 2871) "יסוד וסובב לא היו ממעטין בארכו ורחבו לפי שמקיפין
    // ובולטין סביביו". MODEL CHOICE, an open question for the melamed. So: the yesod 24 x 24 at the foot (x 37.5..61.5, z -12..12),
    // 1 high; the wall between the yesod and the sovev 22 x 22 (x 38.5..60.5, z -11..11) up to the sovev at 6 amot (y 12: 1 + 5, Middot
    // 3:1); above it the old body (20 x 20, its top at 10 as before, y 16 - the upper 4 amot, where Rambam Beit HaBechira 2:8-9 has 3,
    // are kept so as not to move the top, the fire and the ramp; model choice).
    // THE YESOD'S RUN IN THE FIRST TEMPLE: Zevachim 53b (book 130, lines 1865-1866) "וקרן מזרחית דרומית לא היה לה יסוד. מאי טעמא? אמר
    // רבי אלעזר: לפי שלא היתה בחלקו של טורף"; Tosafot Zevachim 61b (book 1936, line 654), the whole dibur: R. Tam's question
    // "דמסתמא בבית ראשון לא היה יסוד לקרן דרומית מזרחית", and the conclusion, with Rashi's reading (they added four amot on the south and
    // the west), "ובבית ראשון היה להם יסוד לדרום שהיה משוך בחלקו של טורף חוץ מרוח מזרחית שלא נשתנה שהיה בלא יסוד (עד) חלקו של
    // יהודה כמו בבית שני", and "אף בבית ראשון לא חשיב קרן דרומית קרן כיון דלא הוה ליה יסוד משני צדדין כגון בצד מזרח". So the yesod
    // runs the whole north, the whole west and the whole south (to the end of the south face, x 60.5), and on the east only the one
    // amah at the north-east corner, as in the Second Temple ("ואוכל... במזרח אמה אחת"; Rashi 53b, line 2590: the east strip "כלה
    // בסמוך לקרן אמה"; read here as the amah beyond the north run's corner square, z -11..-10, model choice): the south-east corner
    // has no yesod on its east side. Under the ramp the yesod runs on (Rashi 54a, line 2605: "ויש תחתיו כניסת יסוד המזבח").
    // THE BAND (כרכוב, 1.0.0, at half the height after Ex 27:5) is reconciled, not doubled: Zevachim 62a (line 2109) "איזהו כרכוב?...
    // רבי יוסי ברבי יהודה אומר: זה הסובב"; Rashi there (line 2987, of Moses' altar) "סביב הקיר משעלה שש אמות גובה... היקף הבליטה
    // קטנה חוגרתו סביב לנוי וזהו סובב" - the band is the sovev now; and the lip at the top is the other כרכוב, "וחד לכהנים דלא
    // נשתרקו" (line 2988 "שפתו היקף מעקה קטן סביב שלא יחליקו"). The middle of the height is the red line's (below).
    // KARKOV_A2 (fix-a2, 22.11.2026; the user's decision 3): THE KARKOV ON THE SOVEV'S BAND, as Rashi reads Zevachim 62a (2191:2982, of
    // Moses' altar): "סביב הקיר משעלה שש אמות גובה... היקף הבליטה קטנה חוגרתו סביב לנוי וזהו סובב וכיור דאפליגו ביה רבי ור' יוסי בר'
    // יהודה" - so here the flowers and buds (Rashi 2969 "ציורים של פרחים וציצים וקלעים סביב למזבח") stand on the band of the sovev itself,
    // its top amah under the ledge, above the red line; of the altar's own metal or stone (the look switch dresses them). The same two
    // readings as the Second Temple's - ctx.shared.karkov.set("rabbi" | "none"), Rabbi the default. Not where the ramp meets the altar.
    // KARKOV_A2: the flowers and buds of the karkov - instanced, one mesh for the flowers and one for the buds, along faces
    // [[x0, z0, x1, z1, nx, nz] ...] (nx, nz - the face's outward normal), at the height yc, skipping the x ranges in `skip` on faces
    // whose normal is +z (the ramp's place); a molding above and below (y0, y1). Their size and spacing - model choices.
    const karkovBand = (parent, faces, y0, y1, mat, skip) => {
      // KARKOV_BIG_A2 (the user: "יותר בולט וגדול"): the flowers and buds 1.4 times as large, standing out 2.6 times as far, a little
      // farther apart (0.62); the moldings above and below thicker - model choices
      const yc = (y0 + y1) / 2, sc = Math.min(1, (y1 - y0) / 0.6) * 1.4, D = 2.6 / 1.4;
      const petal = (k) => { const q = new SphereGeometry(1, 7, 5); q.scale(0.065 * sc, 0.11 * sc, 0.035 * sc * D); q.translate(0, 0.1 * sc, 0.02 * sc * D); q.rotateZ(k * Math.PI * 2 / 5); return q; };
      const ctr = new SphereGeometry(1, 9, 6); ctr.scale(0.06 * sc, 0.06 * sc, 0.05 * sc * D); ctr.translate(0, 0, 0.035 * sc * D);
      const gFlower = mergeGeometries([ctr, petal(0), petal(1), petal(2), petal(3), petal(4)].map((q) => { q.deleteAttribute("uv"); return q; }));
      const bud = new SphereGeometry(1, 8, 6); bud.scale(0.05 * sc, 0.12 * sc, 0.045 * sc * D); bud.translate(0, 0.02 * sc, 0.03 * sc * D);
      const leaf = (s) => { const q = new SphereGeometry(1, 6, 4); q.scale(0.03 * sc, 0.08 * sc, 0.02 * sc * D); q.rotateZ(s * 0.8); q.translate(s * 0.05 * sc, -0.07 * sc, 0.015 * sc * D); return q; };
      const gBud = mergeGeometries([bud, leaf(-1), leaf(1)].map((q) => { q.deleteAttribute("uv"); return q; }));
      const pts = [];
      for (const [x0, z0, x1, z1, nx, nz] of faces) {
        const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / 0.62);
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
          if (nz > 0.5 && skip && skip.some(([a, b]) => x > a && x < b)) continue;
          pts.push([x + nx * 0.005, z + nz * 0.005, Math.atan2(nx, nz), i % 2]);
        }
      }
      const m4 = new Matrix4(), q4 = new Quaternion(), up = new Vector3(0, 1, 0), one = new Vector3(1, 1, 1), ps = new Vector3();
      for (const kind of [0, 1]) {
        const list = pts.filter((p) => p[3] === kind), im = new InstancedMesh(kind ? gBud : gFlower, mat, list.length);
        list.forEach(([x, z, yaw], i) => { q4.setFromAxisAngle(up, yaw); m4.compose(ps.set(x, yc, z), q4, one); im.setMatrixAt(i, m4); });
        im.instanceMatrix.needsUpdate = true;
        im.castShadow = false; im.receiveShadow = true; im.userData.noPick = true;
        parent.add(im);
      }
      for (const [x0, z0, x1, z1, nx, nz] of faces) for (const y of [y0, y1 - 0.04]) {   // the moldings
        const L = Math.hypot(x1 - x0, z1 - z0), b = new Mesh(new BoxGeometry(Math.abs(nx) > 0.5 ? 0.12 : L + 0.24, 0.06, Math.abs(nx) > 0.5 ? L + 0.24 : 0.12), mat);
        b.position.set((x0 + x1) / 2 + nx * 0.06, y + 0.03, (z0 + z1) / 2 + nz * 0.06);
        b.userData.noPick = true;
        parent.add(b);
      }
    };
    const YS = 1;                                      // the yesod: 1 out, 1 high (Middot 3:1 "עלה אמה וכנס אמה")
    const SVH = 6;                                     // the sovev's ledge 6 above the floor: 1 + 5 (Middot 3:1 "עלה חמש וכנס אמה")
    const MID = S + 2;                                 // 22: the wall below the sovev, 1 out of the body all round (the sovev's amah)
    const YO = MID + 2 * YS;                           // 24: the yesod's outline
    const XW = ACX - MID / 2, XE = ACX + MID / 2;      // 44, 66 (1.3.2): the wall's west and east faces
    const ZN = ACZ - MID / 2, ZS = ACZ + MID / 2;      // -11, 11: its north and south faces
    bodyParts.push(H2.box(defG, MID, SVH, MID, BR, ACX, F, ACZ));   // the wall up to the sovev, y 6..12 (the body stands inside it)
    {   // KARKOV_A2: its flowers on the four faces, F + 5.1 .. F + 5.96
      const kg = new Group();
      kg.name = "karkov";
      defG.add(kg);
      // KARKOV_WHITE_A2 (the user's decision 86: "הכרכוב בבית ראשון לבן, כמו בבית שני"): white, its own material - the look switch does
      // not dress it (until now of the altar's own bronze or stone)
      const KW = new MeshStandardMaterial({ color: 0xf6f3ea, roughness: 0.8, metalness: 0 });
      karkovBand(kg, [[XW, ZN, XE, ZN, 0, -1], [XW, ZS, XE, ZS, 0, 1], [XW, ZN, XW, ZS, -1, 0], [XE, ZN, XE, ZS, 1, 0]], F + 5.1, F + 5.96, KW, [[41.3, 57.7]]);
      ctx.shared.karkov = { mode: "rabbi", set(m) { this.mode = m === "none" ? "none" : "rabbi"; kg.visible = this.mode === "rabbi"; return this.mode; } };
    }
    bandParts.push(
      H2.box(defG, YO, YS, YS, BRD, ACX, F, ZN - YS / 2),                     // north, the whole side with both corners: x 37.5..61.5, z -12..-11
      H2.box(defG, YS, YS, MID + YS, BRD, XW - YS / 2, F, ACZ + YS / 2),      // west, the whole side with the south-west corner: z -11..12
      (RTM.south[0] = H2.box(defG, MID, YS, YS, BRD, ACX, F, ZS + YS / 2)),   // south, to the end of the face: x 38.5..60.5, z 11..12 (hidden in R. Tam's reading)
      H2.box(defG, YS, YS, 1, BRD, XE + YS / 2, F, ZN + 0.5)                  // east: one amah at the north-east corner, z -11..-10
    );
    // 1.3.7 R. Tam's reading: "ואוכל בדרום אמה אחת" - the amah beyond the west run's corner square (as the east one; a model choice)
    { const m = H2.box(defG, YS, YS, YS, BRD, XW + YS / 2, F, ZS + YS / 2); m.visible = false; bandParts.push(m); RTM.stubs.push(m); }
    // the red line, חוט הסיקרא: "חוגרו באמצע" (Middot 3:1) - at 5 amot, half the altar's 10 (II Chr 4:1), one amah below the sovev as
    // Rambam Beit HaBechira 2:9 "כששה טפחים מסוף הסובב ולמטה"; 0.12 high and 0.02 out of the wall (model choice: thin, but seen from
    // the court); red in both looks
    const RED = new MeshStandardMaterial({ color: 0xa8231b, roughness: 0.7, metalness: 0, emissive: 0x3a0806, emissiveIntensity: 0.6 });
    {
      const RY = F + AH / 2 - 0.06, RT = 0.02, RH = 0.12;
      H2.box(defG, MID + 2 * RT, RH, RT, RED, ACX, RY, ZN - RT / 2);
      H2.box(defG, MID + 2 * RT, RH, RT, RED, ACX, RY, ZS + RT / 2);
      H2.box(defG, RT, RH, MID, RED, XW - RT / 2, RY, ACZ);
      H2.box(defG, RT, RH, MID, RED, XE + RT / 2, RY, ACZ);
    }

    // --- a lip 0.5 high and 0.5 thick around the top edge (model choice; cf. the כרכוב of Ex 27:5) ---
    // The south lip is interrupted where the ramp meets the altar (x 41.5..57.5, model choice).
    {
      const LIP = 0.5;
      bodyParts.push(
        H2.box(defG, S, LIP, LIP, BR, ACX, TOP, ACZ - S / 2 + LIP / 2),                     // north
        H2.box(defG, 2, LIP, LIP, BR, CO2.xAltarW + 1, TOP, ACZ + S / 2 - LIP / 2),         // south, west stub (x 39.5..41.5)
        H2.box(defG, 2, LIP, LIP, BR, CO2.xAltarE - 1, TOP, ACZ + S / 2 - LIP / 2),         // south, east stub (x 57.5..59.5)
        H2.box(defG, LIP, LIP, S - 2 * LIP, BR, CO2.xAltarE - LIP / 2, TOP, ACZ),           // east
        H2.box(defG, LIP, LIP, S - 2 * LIP, BR, CO2.xAltarW + LIP / 2, TOP, ACZ)            // west
      );
    }

    // --- four horns 1 x 1 x 1 at the corners (model choice after Ex 27:2; plan after Middot 3:1 "מקום הקרנות אמה מזה ואמה מזה";
    // height 1 a model choice after the altar baraita, Zevachim 54a) ---
    // HORNS_A2 (fix-a2, 22.11.2026; the user's decisions 47, 49, 80): THE HORNS HOLLOW, a square opening at the top as the booklet
    // draws it - the Rambam, Beit HaBechirah 2:8 (337:31), of the Second Temple's altar: "וְאַרְבַּע הַקְּרָנוֹת חֲלוּלוֹת הָיוּ מִתּוֹכָן" - in the First Temple too (the user, 00:21). Four walls (a sixth of an amah thick,
    // a model choice) and the hollow dark within them, half the horn deep. A group whose origin is at the altar's top; height h
    // over it (and 0.1 sunk into it).
    const hornHollow = (parent, mat, x, y, z, h, inner) => {
      const hg = new Group(), T = 0.16, W = 1, H = h + 0.1;
      hg.position.set(x, y, z);
      for (const [w, d, ox, oz] of [[W, T, 0, -(W - T) / 2], [W, T, 0, (W - T) / 2], [T, W - 2 * T, -(W - T) / 2, 0], [T, W - 2 * T, (W - T) / 2, 0]]) {
        const m = new Mesh(new BoxGeometry(w, H, d), mat);
        m.position.set(ox, H / 2 - 0.1, oz);
        m.castShadow = m.receiveShadow = true;
        hg.add(m);
      }
      const din = h * 0.55, lin = new Mesh(new BoxGeometry(W - 2 * T - 0.004, din, W - 2 * T - 0.004), inner);   // the hollow: its walls and floor dark (seen from within)
      lin.material = inner.userData.back || (inner.userData.back = Object.assign(inner.clone(), { side: BackSide }));
      lin.position.y = h - din / 2 - 0.004;
      hg.add(lin);
      parent.add(hg);
      return hg;
    };
    const hornInner = new MeshStandardMaterial({ color: 0x2a2018, roughness: 1 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      (ctx.shared.__horns || (ctx.shared.__horns = [])).push(hornHollow(defG, BR, ACX + sx * (S / 2 - 0.5), TOP, ACZ + sz * (S / 2 - 0.5), 1, hornInner)), ctx.shared.__horns[ctx.shared.__horns.length - 1].traverse((o) => { if (o.isMesh && o.material === BR) bodyParts.push(o); });   // (__horns: tests)

    // (1.0.2 add-on: the band (כרכוב) that stood here at half the height, y 10.75..11.25, 0.2 out of the body, is now the sovev - see
    // "the profile" above; it would have been inside the wall below the sovev anyway.)

    // (No bronze net / מכבר: Ex 27:4-5 describes the Tabernacle altar; SPEC 5 lists body, lip, horns, band, ramp and fire only.)

    // --- the ramp (כבש) on the SOUTH: 32 long x 16 wide (Middot 3:3 as a convention; Ex 20:23: a ramp, not steps; model choice),
    // from the court floor at z 42 up to the altar top (y 16) at z 10, x 41.5..57.5 ---
    // 1.0.2 (add-on): its upper two amot now float over the yesod and the sovev - Zevachim 62b (book 130, line 2131) "נמצא פורח אמה על
    // יסוד ואמה על סובב"; Rambam Beit HaBechira 2:13 "והיה אוכל בארץ שלשים אמה מצד המזבח. ופורח ממנה אמה על היסוד ואמה על הסובב.
    // ואויר מעט היה מפסיק בין הכבש למזבח" - so 30 on the floor (z 12..42) and 32 in all, as Middot 3:3; and it no longer runs into the
    // body: Rashi Zevachim 62b "שלא היה ראש הכבש נוגע במזבח אלא אויר מעט מפסיק בינתיים". The underside follows the altar's steps (over
    // the sovev at 6, over the yesod at 1) with the same small air; the slope of the top is unchanged.
    const GAP = 0.04;                                  // "אויר מעט" / "מלא נימא", drawn 0.04 so that it can be seen up close (model choice)
    const RTOP = (z) => (AH - 0.02) * (42 - z) / 32;   // the ramp's top over the floor at z (0.02 below the altar top at z 10, as 1.0.0)
    // a solid built on a profile in the (z, height) plane, extruded over x xa..xb (the ramp's own method: local u -> world z, depth -> -x)
    const prism = (xa, xb, pts, mat, parent) => {   // 1.3.2: parent - the group of the reading (rampDefG / rampYoseG)
      const sh = new Shape();
      sh.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
      sh.closePath();
      const geo = new ExtrudeGeometry(sh, { depth: xb - xa, bevelEnabled: false });
      geo.rotateY(-Math.PI / 2);
      geo.translate(xb, F, 0);
      const m = new Mesh(geo, mat);
      m.castShadow = m.receiveShadow = true;
      (parent || g).add(m);
      return m;
    };
    // 1.3.7 (the user, 11.11.2026 16:48: "אפשר להנכיח את החריצים ללא הדגשה? - א"כ תעשה"): THE THREE ROVDIN ARE REAL GROOVES (their
    // sources: below, where the three dark slots stood until 1.3.6). A big ramp is built of its two halves - the west one on the plain
    // profile, the east one with three notches in its top (0.2 wide, half an amah deep, their walls square to the slope; in the
    // middle of each of the three amot from the altar's face, and they keep their distance from the ramp's head in every reading of
    // the air) - merged into one mesh of the ramp's own stone: the grooves are seen by their own walls and the light that falls in
    // them, with no paint. Their width, depth and places - model choices.
    const ROV_DZ = [0.5, 1.5, 2.5], ROV_W = 0.2, ROV_D = 0.5;
    // pts - the profile (z, height): [.., the foot (pts[1]), the head's top (pts[2]), ..]; zh - the head; top(z) - the top over the floor
    const prismGrooved = (pts, zh, top, parent) => {
      const th = Math.atan2(top(zh) - top(zh + 1), 1), ct = Math.cos(th), st = Math.sin(th);
      const cut = pts.slice(0, 2);
      for (const dz of ROV_DZ.slice().sort((p, q) => q - p)) {   // from the foot up to the head: the lower lip, down, across, up, the upper lip
        const zc = zh - GAP + dz, yc = top(zc);
        const bz = zc + ct * ROV_W / 2, by = yc - st * ROV_W / 2, az = zc - ct * ROV_W / 2, ay = yc + st * ROV_W / 2;
        cut.push([bz, by], [bz - st * ROV_D, by - ct * ROV_D], [az - st * ROV_D, ay - ct * ROV_D], [az, ay]);
      }
      for (let i = 2; i < pts.length; i++) cut.push(pts[i]);
      const XA = ACX - 8, XM = ACX, XB = ACX + 8;   // Middot 3:3 "שלשים ושתים על רחב שש עשרה" (convention)
      const geoOf = (xa, xb, p) => {
        const sh = new Shape();
        sh.moveTo(p[0][0], p[0][1]);
        for (let i = 1; i < p.length; i++) sh.lineTo(p[i][0], p[i][1]);
        sh.closePath();
        const geo = new ExtrudeGeometry(sh, { depth: xb - xa, bevelEnabled: false });
        // the stone's pattern runs on across the two halves (the side walls' v counts from the half's own east end)
        const uv = geo.attributes.uv, sg = geo.groups && geo.groups[1];
        if (uv && sg && XB - xb > 1e-6) { for (let i = sg.start; i < sg.start + sg.count; i++) uv.setY(i, uv.getY(i) - (XB - xb)); uv.needsUpdate = true; }
        geo.rotateY(-Math.PI / 2);
        geo.translate(xb, F, 0);
        geo.clearGroups();
        return geo;
      };
      const m = new Mesh(mergeGeometries([geoOf(XA, XM, pts), geoOf(XM, XB, cut)]), AS);
      m.castShadow = m.receiveShadow = true;
      (parent || g).add(m);
      return m;
    };
    const rampDefG = new Group(), rampYoseG = new Group();
    rampYoseG.visible = false;
    g.add(rampDefG);
    g.add(rampYoseG);
    // RAMP_WAYS_211 (1.4.4, as in בית שני; stage ב, point 6; the user: "מעולה"): Yoma 4:5 (55:35) - "בכל יום כהנים עולים במזרחו של כבש
    // ויורדין במערבו, והיום כהן גדול עולה באמצע ויורד באמצע". Chevrons on the big ramp's face - blue up the east lane, orange down the west
    // lane, gold up and down the middle (Yom Kippur) - in each reading's ramp group (R. Yose's ramp: 2 further south); shown only while
    // the place is chosen (the feature "rampWays"). The lanes and the marks: model choices.
    const WAYS = [];
    {
      const slope = Math.atan2(AH - 0.02, 32);
      const chevGeo = (() => { const sh = new Shape(); sh.moveTo(0, -0.55); sh.lineTo(0.8, 0.35); sh.lineTo(0.8, 0.6); sh.lineTo(0, -0.25); sh.lineTo(-0.8, 0.6); sh.lineTo(-0.8, 0.35); sh.lineTo(0, -0.55); const q = new ShapeGeometry(sh); q.rotateX(-Math.PI / 2); return q; })();
      const cm = (col) => new MeshBasicMaterial({ color: col, transparent: true, opacity: 0.88, depthWrite: false, side: DoubleSide });
      const M3 = [cm(0x2f7fe0), cm(0xf08a1c), cm(0xe2b13c)];
      const build = (parent, top, dz) => {
        const WG = new Group();
        WG.visible = false;
        parent.add(WG);
        WAYS.push(WG);
        const lane = (x, mat, up, zs) => { for (const z0 of zs) { const z = z0 + dz, m = new Mesh(chevGeo, mat); m.position.set(x, F + top(z) + 0.06, z); m.rotation.set(slope, up ? Math.PI : 0, 0, "XYZ"); m.renderOrder = 7; m.userData.noPick = true; WG.add(m); } };
        lane(ACX + 4.5, M3[0], true, [38, 32.5, 27, 21.5, 16]);
        lane(ACX - 4.5, M3[1], false, [38, 32.5, 27, 21.5, 16]);
        lane(ACX - 0.9, M3[2], true, [35.5, 27.5, 19.5]);
        lane(ACX + 0.9, M3[2], false, [31.5, 23.5, 15.5]);
      };
      build(rampDefG, RTOP, 0);
      build(rampYoseG, (z) => (AH - 0.02) * (44 - z) / 32, 2);
      const WL = new Group();   // the labels' layer
      WL.visible = false;
      g.add(WL);
      WAYS.push(WL);
      ctx.layers = ctx.layers || {};
      ctx.layers.rampWays = WL;
      const RWI = { info: "יומא ד, ה: ״בכל יום כהנים עולים במזרחו של כבש ויורדין במערבו, והיום כהן גדול עולה באמצע ויורד באמצע״.", refs: [["יומא ד, ה", { book: 55, index: 35 }]] };   // (the labels' own source - they had none)
      ctx.labels.push({ text: "״כהנים עולים במזרחו של כבש״", x: ACX + 6.5, y: F + RTOP(27) + 2.2, z: 27, size: 1.0, box: true, rim: "#2f7fe0", layer: "rampWays", ...RWI },
        { text: "״ויורדין במערבו״", x: ACX - 6.5, y: F + RTOP(27) + 2.2, z: 27, size: 1.0, box: true, rim: "#f08a1c", layer: "rampWays", ...RWI },
        { text: "״והיום כהן גדול עולה באמצע ויורד באמצע״ (יומא ד, ה)", x: ACX, y: F + RTOP(35.5) + 3.2, z: 35.5, size: 1.0, box: true, rim: "#e2b13c", layer: "rampWays", ...RWI });
      ctx.shared.features = ctx.shared.features || {};
      ctx.shared.features.rampWays = { key: "rampWays", timed: false, isOn: () => WL.visible, on: () => { for (const w of WAYS) w.visible = true; }, off: () => { for (const w of WAYS) w.visible = false; } };
    }
    // 1.3.5 (the user, 10.11.2026 22:12, of the three readings built in the Second Temple: "אפשרות 3"): THE AIR BETWEEN THE RAMP AND THE
    // ALTAR - three readings, each a whole prism of its own (no seam), switched by ctx.shared.rampGap.set("hair" | "tosafot" | "chaim"):
    //  "hair" (the default, as before): "מבדל מן המזבח מלא חוט השערה" (Rashi Shemot 27:5; book 3692, line 1912), "ואויר מעט" (Rambam 2:13);
    //  "tosafot" (Zevachim 62b d"h אויר קרקע; book 1936, line 663): "אבל הכא בעינן אויר גדול וניכר" - half an amah, over the sovev (the
    //   measure - a model choice);
    //  "chaim" (Tosafot Zevachim 87b; line 949): "יש אויר מפסיק יותר מכדי אמה סובב, כדי שיהא אויר קרקע מפסיקו". In the First Temple the
    //   yesod ran along the south too (Tosafot 61b, above), so the ground shows only past the sovev's amah AND the yesod's: two amot and
    //   a quarter (the user's choice). There the ramp's head is a plain upright face on the floor.
    // The foot stays in its place and the slope is the same: the head only ends earlier (and lower).
    const RAMP_GAPS = { hair: GAP, tosafot: 0.5, chaim: 1 + YS + 0.25 };
    const rampMain = {};
    // zf - the altar's upper face; zw - the face of the wall below the sovev; foot - the ramp's foot; top(z) - its top over the floor
    const mainRamp = (grp, zf, zw, foot, top) => {
      const out = {};
      for (const k in RAMP_GAPS) {
        const zh = zf + RAMP_GAPS[k];
        const pts = zh >= zw + YS + GAP
          ? [[zh, 0], [foot, 0], [zh, top(zh)]]
          : [[zw + YS + GAP, 0], [foot, 0], [zh, top(zh)], [zh, SVH + GAP], [zw + GAP, SVH + GAP], [zw + GAP, YS + GAP], [zw + YS + GAP, YS + GAP]];
        out[k] = prismGrooved(pts, zh, top, grp);   // 1.3.7: with the three rovdin's grooves in its east half
        out[k].name = "rampMain_" + k;
        out[k].visible = k === "hair";
      }
      // RAMP_BRIDGE_482 (a report on the Second Temple's, 2.12.2026: "בין הכבש של המזבח למזבח יש רוח, ובמצב הליכה הכהן שעולה למזבח נופל
      // שם"; here the walker fell in the readings of half an amah and of the wide air - down to the sovev or to the floor - and stood
      // caught there): the air stays as each reading builds it; a floor for the walker alone lies over the ramp's head and the air -
      // the ramp's own plane carried on to the altar's top (and over the three grooves of the rovdin). Nothing of it is drawn, picked or
      // measured, and the eye's walls do not know it (userData.noPick + walkFloor: shared/90-entry.js keeps it for the walk's floor alone)
      {
        const z0 = zf - 0.05, z1 = zf + RAMP_GAPS.chaim + 2.8, yb = (z) => F + top(z) + 0.01;
        const bg = new BufferGeometry();
        bg.setAttribute("position", new BufferAttribute(new Float32Array([ACX - 8, yb(z0), z0, ACX + 8, yb(z0), z0, ACX + 8, yb(z1), z1, ACX - 8, yb(z1), z1]), 3));
        bg.setIndex([0, 2, 1, 0, 3, 2]);
        bg.computeVertexNormals();
        const bm = new Mesh(bg, new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false, side: DoubleSide }));
        bm.name = "rampWalkBridge";
        bm.userData.noPick = true;
        bm.userData.walkFloor = true;
        bm.castShadow = bm.receiveShadow = false;
        grp.add(bm);
      }
      return out;
    };
    // z 10.04: the end at the top; z 11.04 over the sovev; z 12.04 over the yesod; z 12.04..42 on the floor
    rampMain.def = mainRamp(rampDefG, ACZ + S / 2, ZS, 42, RTOP);

    // --- 1.0.2 (add-on): THE TWO SMALL RAMPS (כבשים קטנים) - Zevachim 62b (book 130, line 2129) "שני כבשים קטנים יוצאין מן הכבש,
    // שבהן פונים ליסוד ולסובב; ומובדלין מן המזבח מלא נימא"; Rambam Beit HaBechira 2:14. Rashi there (book 2191, line 3022): "אותו
    // שפונין בו לסובב יצא במזרחו של כבש לימין ויוצא ומתחיל בשפולו של כבש ונמשך ועולה באלכסון עד שמגיע לסובב והפונה ליסוד יוצא
    // למערבו... ומתחיל לצאת בשיפולו של כבש רחוק מן המזבח כדי שיהא נוח לשפע ולירד ליסוד". Built: each leaves the big ramp where its
    // top is 2 amot over the floor (z 35.6, "בשפולו של כבש", model choice), along its side, 1.25 wide (model choice); the one to the
    // sovev rises to the sovev (6 amot) and floats over the yesod, the one to the yesod comes down to the yesod (1 amah); both end a
    // hair (GAP) from the altar. THE TWO READINGS (ctx.shared.altarRamps): Rashi Zevachim 64a (line 3089) "אבל לצד המערב אין לו
    // [כבש] לפנות לסובב וצריך לעלות על ראש המזבח ועומד בדרומה של קרן" - only the two; Tosafot Zevachim 64a (book 1936, line 681)
    // "וכשהיה מגיע לקרן מערבית דרומית היה צריך לחזור על עקיבו ולכך נראה דהיה שם כבש" - a third, to the sovev, west of the big ramp;
    // Tosafot Yom Tov on Zevachim 6:3 (book 945, line 183) answers why the Gemara counts two: "שאותו כבש עצמו היה רחב ומקצת ממנו מוגבה
    // ועולה עד על הסובב גם כן" - so it is drawn as one wide ramp beside the yesod's, the outer half raised (Mishneh LaMelech on Beit
    // HaBechira 2:14, book 4606, line 25, sets out the dispute). (Tosafot Yom Tov on Middot 3 was read, book 948: it does not speak of
    // the small ramps.) The small ramps are stone like the big one in both looks.
    const SRW = 1.25;                                  // the width of a small ramp (model choice)
    const BRZ = 42 - 2 * 32 / (AH - 0.02);             // 35.59: where the big ramp's top is 2 amot over the floor
    const RX0 = ACX - 8, RX1 = ACX + 8;                // 47, 63: the big ramp's west and east faces
    // SMALL_RAMPS3_211 (the user, 15.11.2026 09:03-09:08, of the booklet's picture: "מתחיל מהשליש כרשי, פונה אלכסונית ומשם מתחבר
    // לסובב (מאז שמשתפע אין יותר חיבור לכבש הגדול - יש שם רוח מלא)"; "אותו רעיון שעשית עם הכבש מן היסוד"; "הכבש צריך להיות ממש המשך
    // לסובב"): THE RAMP TO THE SOVEV leaves the big ramp's side at its lower THIRD (ZT) - Rashi (Zevachim 62b; 2191 line 3022): "ויוצא
    // ומתחיל בשפולו של כבש ונמשך ועולה באלכסון עד שמגיע לסובב" - its top there flush with the big ramp's walk; from there it turns away
    // DIAGONALLY and rises gently, the air open down to the floor between it and the big ramp, and its head is cut along the sovev's edge
    // at the sovev's own height (the sovev's walk goes on into it), a hair from the altar, floating over the yesod (as the big ramp's).
    // The altar of 20 leaves only 3 amot by the big ramp's side to the altar's corner (4 for R. Yose's), so it turns as far as that allows.
    // The ramp to the yesod (Rashi) leaves at two amot up (BRZ), as before. In Tosafot's reading the third ramp, to the sovev, is the
    // eastern one's twin on the west, and the walk to the yesod runs OUTSIDE it, along it, from the same third down to the yesod - one
    // wide ramp: the Tosafot Yom Tov (Zevachim 6:3) "שאותו כבש עצמו היה רחב ומקצת ממנו מוגבה ועולה עד על הסובב גם כן"; the Lechem
    // Shamayim (Beit HaBechirah 2:14; 5069 line 31): the left one to the sovev "לירידה, שבו יורדין מן המזבח להוליך בו שירים ליסוד
    // דרומי", and the one to the yesod beside it "קטן ונמוך ביותר, לפי גובהו של יסוד בלבד". How far they turn - model choices.
    const ZT = 42 - 32 / 3;                            // 31.33: the big ramp's lower third (RTOP 3.33)
    // to the sovev: from the third (zt, ht) up to the sovev's edge (zs + GAP), floating over the yesod (zs .. zs + YS) when `fl`
    const sovProf = (zs, zt, ht, fl) => fl ? [[zs + YS + GAP, 0], [zt, 0], [zt, ht], [zs + GAP, SVH], [zs + GAP, YS + GAP], [zs + YS + GAP, YS + GAP]]
      : [[zs + GAP, 0], [zt, 0], [zt, ht], [zs + GAP, SVH]];
    // to the yesod: from the third down to the yesod's top
    const yesProf = (zs, zt, ht) => [[zs + YS + GAP, 0], [zt, 0], [zt, ht], [zs + YS + GAP, YS]];
    // every point of a mesh pushed in x by a piecewise line over z: pts [[z, dx] ...] from the far end to the near, held at both ends
    const shiftZ = (m, pts) => {
      const p = m.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const z = p.getZ(i);
        let dx = pts[0][1];
        for (let k = 0; k + 1 < pts.length; k++) {
          const za = pts[k][0], a = pts[k][1], zb = pts[k + 1][0], b = pts[k + 1][1];
          if (z <= za && z >= zb) { dx = a + (b - a) * (za - z) / (za - zb); break; }
          if (z < zb) dx = b;
        }
        p.setX(i, p.getX(i) + dx);
      }
      p.needsUpdate = true;
      m.geometry.computeVertexNormals();
      m.geometry.computeBoundingBox();
      m.geometry.computeBoundingSphere();
      return m;
    };
    const diag = (xa, xb, prof, zFar, zNear, dx, grp) => shiftZ(prism(xa, xb, prof, AS, grp), [[zFar, 0], [zNear, dx]]);
    // SMALL_RAMPS4_211 (the user, 09:32-09:34: "צריך לחבר יותר לכבש שלא תהיה קפיצה של הכהן"; "החיבור צריך להיות רק בחלק הצמוד לכבש"):
    // from the third the small ramp runs ALONG the big ramp's side for 4 amot (to zj), one with it - its top at the big ramp's own
    // height, no step - and only from zj does it turn away. Two pieces in one group (the second sheared from zj), so that each
    // one's faces stay flat; the walk to the yesod beside the third ramp (Tosafot) the same way. The 4 amot - a model choice.
    const ALONG = 4;
    const two = (xa, xb, zt, top, zEnd, prof2, zNear, dx, grp) => {   // top(z): the piece's height along the attached length
      const g2 = new Group(), zj = zt - ALONG;
      grp.add(g2);
      prism(xa, xb, [[zj, 0], [zt, 0], [zt, top(zt)], [zj, top(zj)]], AS, g2);
      shiftZ(prism(xa, xb, prof2(zj, top(zj)), AS, g2), [[zj, 0], [zNear, dx]]);
      return g2;
    };
    // to the sovev from (zj, hj); to the yesod from (zj, hj) - (the yesod's piece descends all the way, from the third to its top)
    const sovP2 = (zs, fl) => (zj, hj) => fl ? [[zs + YS + GAP, 0], [zj, 0], [zj, hj], [zs + GAP, SVH], [zs + GAP, YS + GAP], [zs + YS + GAP, YS + GAP]]
      : [[zs + GAP, 0], [zj, 0], [zj, hj], [zs + GAP, SVH]];
    const yesP2 = (zs) => (zj, hj) => [[zs + YS + GAP, 0], [zj, 0], [zj, hj], [zs + YS + GAP, YS]];
    const yesTop = (zs, zt, ht) => (z) => YS + (ht - YS) * (z - (zs + YS + GAP)) / (zt - (zs + YS + GAP));
    const DXD = XE - (RX1 + SRW) - 0.05;               // 1.70: the east ramp's head ends by the altar's south-east corner
    const smallRamps = {
      // east of the big ramp, from its third up to the sovev, turning east (0.01 into the big ramp at the third, so that no seam shows)
      sovevEast: two(RX1 - 0.01, RX1 + SRW, ZT, RTOP, ZS, sovP2(ZS, true), ZS + GAP, DXD, rampDefG),
      // west of it, down to the southern yesod: from 2 amot to the yesod's top, 1 amah
      yesod: prism(RX0 - SRW, RX0 + 0.01, [[ZS + YS + GAP, 0], [BRZ, 0], [BRZ, 2], [ZS + YS + GAP, YS]], AS, rampDefG),
      // Tosafot: the third ramp, to the sovev, turning west - and the walk to the yesod outside it, along it
      sovevWest: two(RX0 - SRW, RX0 + 0.01, ZT, RTOP, ZS, sovP2(ZS, true), ZS + GAP, -DXD, rampDefG),
      yesodT: two(RX0 - 2 * SRW, RX0 - SRW + 0.01, ZT, yesTop(ZS, ZT, RTOP(ZT)), ZS, yesP2(ZS), ZS + GAP, -DXD, rampDefG)
    };
    smallRamps.sovevWest.visible = smallRamps.yesodT.visible = false;
    for (const [k, m] of Object.entries(smallRamps)) m.name = "smallRamp_" + k;
    // 1.3.7 R. TAM'S READING (RTM, above): no yesod under the ramps. The big ramp floats over the sovev only and stands on the floor from
    // the wall's face; R. Chaim's air is then the sovev's amah and a quarter (as in the Second Temple model). The small ramps to the
    // sovev lose the step over the yesod; the one to the yesod runs ASKEW from the big ramp's side to the one amah of yesod in the
    // south-west corner (as the Second Temple model's walk, after the drawings of Tosafot Yom Tov and Tiferet Yisrael). With Tosafot's
    // third ramp the raised half is the one beside the big ramp and the walk to the yesod the outer one - a model choice.
    const RAMP_GAPS_RT = { hair: GAP, tosafot: 0.5, chaim: 1 + 0.25 };
    const mainRampRT = (grp, zf, zw, foot, top) => {
      const out = {};
      for (const k in RAMP_GAPS_RT) {
        const zh = zf + RAMP_GAPS_RT[k];
        const pts = zh >= zw + GAP ? [[zh, 0], [foot, 0], [zh, top(zh)]] : [[zw + GAP, 0], [foot, 0], [zh, top(zh)], [zh, SVH + GAP], [zw + GAP, SVH + GAP]];
        out[k] = prismGrooved(pts, zh, top, grp);
        out[k].name = "rampMainRT_" + k;
        out[k].visible = false;
      }
      return out;
    };
    // a small ramp whose head is moved sideways: every point is pushed in x in proportion to its way from zFar (no push) to zNear (dx)
    const askew = (m, zFar, zNear, dx) => {
      const p = m.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + dx * Math.max(0, zFar - p.getZ(i)) / (zFar - zNear));
      p.needsUpdate = true;
      m.geometry.computeVertexNormals();
      m.geometry.computeBoundingBox();
      m.geometry.computeBoundingSphere();
      return m;
    };
    // zs - the south face of the wall below the sovev; brz - where the small ramps leave the big one; xw - that wall's west face
    // SMALL_RAMPS3_211: dxE - how far the east ramp turns; dxW - the west pair (Tosafot), so that the walk to the yesod lands on the one
    // amah of yesod in the south-west corner and the third ramp's head is east of it
    const smallRT = (grp, zs, brz, xw, tag, dxE, dxW) => {
      const ft = brz + 2 * 32 / (AH - 0.02);   // the big ramp's foot
      const zt = ft - 32 / 3, rt = (z) => (AH - 0.02) * (ft - z) / 32, ht = rt(zt), zE = zs + YS + GAP;
      const yes = [[zE, 0], [brz, 0], [brz, 2], [zE, YS]];
      const xEnd = xw + YS - SRW / 2;   // the walk's head: its east edge on the east end of the south's one amah
      const o = {
        sovevEast: two(RX1 - 0.01, RX1 + SRW, zt, rt, zs, sovP2(zs, false), zs + GAP, dxE, grp),                               // to the sovev, from the third, turning east
        yesodNear: askew(prism(RX0 - SRW, RX0 + 0.01, yes, AS, grp), brz, zE, xEnd - (RX0 - SRW / 2)),                          // Rashi: the walk leaves the big ramp's side
        sovevWest: two(RX0 - SRW, RX0 + 0.01, zt, rt, zs, sovP2(zs, true), zs + GAP, dxW, grp),                                 // Tosafot: the third ramp
        yesodFar: two(RX0 - 2 * SRW, RX0 - SRW + 0.01, zt, yesTop(zs, zt, ht), zs, yesP2(zs), zs + GAP, dxW, grp)               // and the walk to the yesod outside it
      };
      for (const k in o) { o[k].visible = false; o[k].name = "smallRampRT_" + tag + "_" + k; }
      return o;
    };
    RTM.main.def = mainRampRT(rampDefG, ACZ + S / 2, ZS, 42, RTOP);
    RTM.small.def = smallRT(rampDefG, ZS, BRZ, XW, "def", DXD, -0.63);   // SMALL_RAMPS3_211
    // 1.3.2: R. YOSE'S ALTAR - the yesod 28 (z +-14), the wall below the sovev 26 (to 6 amot), above it 24 up to the top (16), the horns
    // and the priests' walk round the place of the pyre, 20 x 20 - the verse's measure (Rashi Zevachim 61b; Malbim on II Chr 4:1 "היינו
    // מקום המערכה היה עשרים על עשרים"). Centred where the verse's altar is (model choice); the yesod's run as there. Its ramp is the same
    // 32 x 16 (Middot 3:3), its top at the top's south face (z 12) - so its foot is at z 44 - and the small ramps with it.
    const yoseG = new Group();
    yoseG.visible = false;
    g.add(yoseG);
    const YT = 24, YM = 26, YY = 28, YZN = ACZ - YM / 2, YZS = ACZ + YM / 2, YXW = ACX - YM / 2, YXE = ACX + YM / 2;
    {
      bodyParts.push(H2.box(yoseG, YM, SVH, YM, BR, ACX, F, ACZ), H2.box(yoseG, YT, AH - SVH, YT, BR, ACX, F + SVH, ACZ));
      bandParts.push(
        H2.box(yoseG, YY, YS, YS, BRD, ACX, F, YZN - YS / 2),
        H2.box(yoseG, YS, YS, YM + YS, BRD, YXW - YS / 2, F, ACZ + YS / 2),
        (RTM.south[1] = H2.box(yoseG, YM, YS, YS, BRD, ACX, F, YZS + YS / 2)),
        H2.box(yoseG, YS, YS, 1, BRD, YXE + YS / 2, F, YZN + 0.5)
      );
      { const m = H2.box(yoseG, YS, YS, YS, BRD, YXW + YS / 2, F, YZS + YS / 2); m.visible = false; bandParts.push(m); RTM.stubs.push(m); }   // 1.3.7: R. Tam's reading
      const RY = F + AH / 2 - 0.06, RT = 0.02, RH = 0.12, RED2 = new MeshStandardMaterial({ color: 0xa8231b, roughness: 0.7, metalness: 0, emissive: 0x3a0806, emissiveIntensity: 0.6 });
      H2.box(yoseG, YM + 2 * RT, RH, RT, RED2, ACX, RY, YZN - RT / 2);
      H2.box(yoseG, YM + 2 * RT, RH, RT, RED2, ACX, RY, YZS + RT / 2);
      H2.box(yoseG, RT, RH, YM, RED2, YXW - RT / 2, RY, ACZ);
      H2.box(yoseG, RT, RH, YM, RED2, YXE + RT / 2, RY, ACZ);
      const LIP = 0.5, h = YT / 2;
      bodyParts.push(
        H2.box(yoseG, YT, LIP, LIP, BR, ACX, TOP, ACZ - h + LIP / 2),
        H2.box(yoseG, h - 8, LIP, LIP, BR, ACX - (h + 8) / 2, TOP, ACZ + h - LIP / 2),
        H2.box(yoseG, h - 8, LIP, LIP, BR, ACX + (h + 8) / 2, TOP, ACZ + h - LIP / 2),
        H2.box(yoseG, LIP, LIP, YT - 2 * LIP, BR, ACX + h - LIP / 2, TOP, ACZ),
        H2.box(yoseG, LIP, LIP, YT - 2 * LIP, BR, ACX - h + LIP / 2, TOP, ACZ)
      );
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) bodyParts.push(H2.box(yoseG, 1, 1, 1, BR, ACX + sx * (h - 0.5), TOP, ACZ + sz * (h - 0.5)));
      // its ramps: the same profiles, 2 further south
      const YRT = (z) => (AH - 0.02) * (44 - z) / 32, YBRZ = 44 - 2 * 32 / (AH - 0.02);
      rampMain.yose = mainRamp(rampYoseG, ACZ + YT / 2, YZS, 44, YRT);   // 1.3.5: the three readings of the air (above)
      const ZTY = 44 - 32 / 3, DXY = YXE - (RX1 + SRW) - 0.05;   // SMALL_RAMPS3_211: its ramp's third; 3.70 to its south-east corner
      smallRamps.yoseSovevEast = two(RX1 - 0.01, RX1 + SRW, ZTY, YRT, YZS, sovP2(YZS, true), YZS + GAP, DXY, rampYoseG);
      smallRamps.yoseYesod = prism(RX0 - SRW, RX0 + 0.01, [[YZS + YS + GAP, 0], [YBRZ, 0], [YBRZ, 2], [YZS + YS + GAP, YS]], AS, rampYoseG);
      smallRamps.yoseSovevWest = two(RX0 - SRW, RX0 + 0.01, ZTY, YRT, YZS, sovP2(YZS, true), YZS + GAP, -DXY, rampYoseG);
      smallRamps.yoseYesodT = two(RX0 - 2 * SRW, RX0 - SRW + 0.01, ZTY, yesTop(YZS, ZTY, YRT(ZTY)), YZS, yesP2(YZS), YZS + GAP, -DXY, rampYoseG);
      smallRamps.yoseSovevWest.visible = smallRamps.yoseYesodT.visible = false;
      RTM.main.yose = mainRampRT(rampYoseG, ACZ + YT / 2, YZS, 44, YRT);   // 1.3.7: R. Tam's reading in R. Yose's altar
      RTM.small.yose = smallRT(rampYoseG, YZS, YBRZ, YXW, "yose", YXE - (RX1 + SRW) - 0.05, -2.73);   // SMALL_RAMPS3_211
    }
    // 1.3.7: what is seen of the yesod's south and of the ramps - by R. Tam's reading (RTM.on), the air's (rampGap) and the small ramps'
    RTM.sync = () => {
      const rt = RTM.on;
      const gm = (ctx.shared.rampGap && ctx.shared.rampGap.mode) || "hair";
      const third = !!(ctx.shared.altarRamps && ctx.shared.altarRamps.current === "tosafot");
      for (const r of [rampMain.def, rampMain.yose]) if (r) for (const k in r) r[k].visible = !rt && k === gm;
      for (const r of [RTM.main.def, RTM.main.yose]) if (r) for (const k in r) r[k].visible = rt && k === gm;
      smallRamps.sovevEast.visible = !rt;
      smallRamps.yesod.visible = !rt && !third;   // SMALL_RAMPS2_211: with the third ramp the walk to the yesod is the outer one
      smallRamps.sovevWest.visible = smallRamps.yesodT.visible = !rt && third;
      if (smallRamps.yoseSovevEast) {
        smallRamps.yoseSovevEast.visible = !rt;
        smallRamps.yoseYesod.visible = !rt && !third;
        smallRamps.yoseSovevWest.visible = smallRamps.yoseYesodT.visible = !rt && third;
      }
      for (const k of ["def", "yose"]) {
        const s = RTM.small[k];
        if (!s) continue;
        s.sovevEast.visible = rt;
        s.yesodNear.visible = rt && !third;
        s.sovevWest.visible = s.yesodFar.visible = rt && third;
      }
      for (const m of RTM.south) if (m) m.visible = !rt;
      for (const m of RTM.rimS) m.visible = !rt;
      for (const m of RTM.stubs) m.visible = rt;
      for (const m of RTM.rimStub) m.visible = rt;
    };
    // 1.3.5 (the user, of the kuntres' author's note 9 - "היסוד כבית קיבול"; in both houses): THE YESOD - A RECEPTACLE. Rashi on Shemot 29:12
    // (book 3692, line 2101): "אל יסוד המזבח - כמין בליטת בית קבול עשוי לו סביב סביב, לאחר שעלה אמה מן הארץ" - a low rim on the outer edge of
    // the yesod's top wherever the yesod runs (not under the ramps, which float a hair over it), in each reading of the altar. Its
    // measures (0.14 high, 0.1 thick) - a model choice. (The Second Temple's small ledge at the south-east corner, Rashi Zevachim 54a,
    // is not here: in the First Temple the yesod ran along the south - Tosafot Zevachim 61b, above.)
    {
      const RIM = 0.14, RT = 0.1, yr = F + YS;
      const yesodRim = (grp, xw, xe, zn, zs) => {   // the faces of the wall below the sovev: west, east, north, south
        const rim = (w, d, x, z) => { const m = H2.box(grp, w, RIM, d, BRD, x, yr, z); bandParts.push(m); return m; };
        rim(xe - xw + 2 * YS, RT, (xw + xe) / 2, zn - YS + RT / 2);                              // the north edge, corner to corner
        rim(RT, zs - zn + 2 * YS - 2 * RT, xw - YS + RT / 2, (zn + zs) / 2);                     // the west edge
        RTM.rimS.push(                                                                           // 1.3.7: hidden in R. Tam's reading
          rim(RX0 - 2 * SRW - (xw - YS), RT, (xw - YS + RX0 - 2 * SRW) / 2, zs + YS - RT / 2),   // the south edge, west of the ramps
          rim(xe - (RX1 + SRW), RT, (RX1 + SRW + xe) / 2, zs + YS - RT / 2),                     // the south edge, east of the ramps
          rim(RT, YS - RT, xe - RT / 2, zs + (YS - RT) / 2)                                      // the south run's east end
        );
        // 1.3.7 R. Tam's reading: the rim on the south edge of the corner square (up to where the walk to the yesod comes) and on the
        // east end of the south's one amah
        for (const m of [rim(YS - (SRW - YS), RT, xw - YS + (YS - (SRW - YS)) / 2, zs + YS - RT / 2), rim(RT, YS, xw + YS - RT / 2, zs + YS / 2)]) { m.visible = false; RTM.rimStub.push(m); }
        rim(RT, 2 * YS - RT, xe + YS - RT / 2, zn + RT / 2);                                     // the east amah: its outer edge
        rim(YS - RT, RT, xe + (YS - RT) / 2, zn + YS - RT / 2);                                  // and its south end
      };
      yesodRim(defG, XW, XE, ZN, ZS);
      yesodRim(yoseG, YXW, YXE, YZN, YZS);
    }
    // 1.3.5 (the user, of the kuntres, point 10: "חריצין"; as in the Second Temple): THE THREE ROVDIN - R. Hai Gaon (Beit Yosef OC 123; book
    // 3900, line 2000): "ובין כבש למזבח היו שלש רובדין של אבן, ויורד בהם ג' פסיעות על עקב"; Binyan Tzion 12 (book 5791, lines 50-51): one
    // where the ramp floats over the sovev, one where it floats over the yesod, one over the ground. Three grooves 0.2 wide on the
    // EAST half of the ramp's head (the kuntres' drawing), in the middle of each of the three amot from the altar's face. Their width,
    // depth and places - model choices. 1.3.7: real grooves, cut in each ramp itself (prismGrooved, above); until 1.3.6 three dark boxes.
    {
      // the air's reading (RAMP_GAPS, above): the prism of the reading in each altar (its grooves are cut in it)
      ctx.shared.rampGap = {
        mode: "hair", keys: Object.keys(RAMP_GAPS),
        set(m) {
          this.mode = Object.prototype.hasOwnProperty.call(RAMP_GAPS, m) ? m : "hair";
          RTM.sync();   // 1.3.7: the prism of the air's reading AND of the yesod's reading (R. Tam, above)
          return this.mode;
        }
      };
      ctx.shared.flyPoints = ctx.shared.flyPoints || {};
      // from the east, close, a little over the top: the ramp's head, the air and the altar's face side by side (follows the altar's place)
      ctx.shared.flyPoints.rampGap = { pos: [ACX + 17.5, F + AH + 3.2, ACZ + S / 2 + 1.6], target: [ACX + 3, F + AH - 1.4, ACZ + S / 2 + 1.1] };
    }
    ctx.layers = ctx.layers || {};
    ctx.layers.altarDefG = defG;
    ctx.layers.altarYoseG = yoseG;

    // --- 1.0.2: השיתין at the south-west corner (a completion from the Mishnah; the Mishnah describes the Second Temple's altar) ---
    // Middot 3:2 "ובקרן מערבית דרומית היו שני נקבים, כמין שני חטמין דקין, שהדמים הנתנין על יסוד מערבי ועל יסוד דרומי, יורדין בהן
    // ומתערבין באמה, ויוצאין לנחל קדרון"; Rambam Beit HaBechira 2:11 "והן הנקראין שיתין". Middot 3:3 "למטה ברצפה באותה הקרן, מקום
    // היה שם אמה על אמה, וטבלא של שיש, וטבעת היתה קבועה בה, שבו יורדין לשית ומנקין אותו" (Rambam 2:12). They belong to the First
    // Temple too: Sukkah 49a "שיתין מששת ימי בראשית נבראו", Sukkah 53a "בשעה שכרה דוד שיתין".
    // WHERE THE TWO HOLES SIT: in Solomon's days the pit was not inside the altar - Rashi on Zevachim 61b "ובימי שלמה היה כמין בור כרוי אצל המזבח באותה זוית לירד הנסכים בתוכו ויורדין מן
    // המזבח ולרצפה ושותתין שם" (the returning exiles took it into the altar; Zevachim 61b "שיתין הוסיפו... מעיקרא סבור מזבח
    // אדמה שהוא אטום באדמה"). So the two openings are in the court FLOOR at the foot of the corner, not in the altar: one by the
    // west face and one by the south face (after Yachin on Middot 3:2, one hole for the west side's blood and one for the south
    // side's) - their place, shape (thin ovals, "חטמין דקין") and size are model choices. The marble slab 1 x 1 (Middot 3:3) lies in
    // the floor diagonally off the same corner, with its ring (bronze like the slaughter rings, model choice). The pit itself is
    // under the floor and is not drawn.
    // 1.0.2 (add-on): the yesod now covers the spot of round M (the corner of the body, x 39.5, z 10), so the openings and the slab moved
    // to the foot of the YESOD's south-west corner (x 37.5, z 12) - still in the floor beside the altar, as Rashi has it; and Middot 3:2
    // "שהדמים הנתנין על יסוד מערבי ועל יסוד דרומי, יורדין בהן" - the blood runs off the west and the south yesod into them. The slab is
    // no longer diagonal off the corner but south of it (x 37.05..38.15, z 12.55..13.65): diagonal it would lie under the bases' route
    // (x <= 36.7 there, 45-vessels.js); the small ramps begin at x 39 (model choices).
    const SHX = ACX - YO / 2, SHZ = ACZ + YO / 2;      // the south-west corner of the yesod: x 37.5, z 12
    const shitinG = new Group();   // 1.3.2: R. Yose's altar moves them to its own corner (2 west, 2 south)
    g.add(shitinG);
    // PIT_D (fix-d, 22.11.2026 - the user's decision 139 א, with the coordinator's answer א): IN SOLOMON'S DAYS ONE OPEN PIT - Rashi on
    // Zevachim 61b (book 2191 line 2950): "ובימי שלמה היה כמין בור כרוי אצל המזבח באותה זוית לירד הנסכים בתוכו ויורדין מן המזבח ולרצפה
    // ושותתין שם והם קלטו אותו הבור לתוך המזבח ועשו נקבים כנגדן בראש המזבח". One round pit, open, in the court's floor against the
    // yesod's south-west corner; the libations run down off the altar to the floor and into it. The two openings, the marble slab
    // with its ring (Middot 3:3) and the silver bowls on the top (Sukkah 4:9) are the Second Temple's ("והם קלטו אותו הבור לתוך המזבח")
    // and are gone from here. The pit's size (r 0.6, a wet trail from the corner) - model choices.
    {
      const PR = 0.6, PX = SHX - PR + 0.05, PZ = SHZ + PR - 0.05, PD = 1.6;
      const holeMat = new MeshBasicMaterial({ color: 0x0b0907, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const disc = new Mesh(new CircleGeometry(PR, 32).rotateX(-Math.PI / 2), holeMat);
      disc.position.set(PX, F + 0.012, PZ);
      disc.name = "pitMouth";
      shitinG.add(disc);
      const wallM = M2.stone.clone();
      wallM.side = BackSide;
      wallM.color.multiplyScalar(0.45);
      const wall = new Mesh(new CylinderGeometry(PR, PR, PD, 32, 1, true), wallM);   // the pit's wall, seen down its mouth
      wall.position.set(PX, F - PD / 2 + 0.01, PZ);
      shitinG.add(wall);
      const rim = new Mesh(new TorusGeometry(PR + 0.04, 0.05, 6, 32).rotateX(Math.PI / 2), M2.stoneSmooth);   // a low stone lip round the mouth
      rim.position.set(PX, F + 0.02, PZ);
      shitinG.add(rim);
      const wet = new MeshBasicMaterial({ color: 0x3a2a1c, transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      const trail = new Mesh(new PlaneGeometry(0.35, 1).rotateX(-Math.PI / 2), wet);   // "ויורדין מן המזבח ולרצפה ושותתין שם" - the wet trail into it
      trail.position.set(SHX + 0.1, F + 0.008, SHZ - 0.05);
      trail.rotation.y = Math.PI / 4;
      shitinG.add(trail);
    }
    // 1.3.3 (the user: "ספלים — להוסיף בשיטות"): THE TWO BOWLS OF THE LIBATIONS - a completion from the Mishnah, as the shitin beside them
    // (Sukkah 4:9 "עלה בכבש ופנה לשמאלו, שני ספלים של כסף היו שם... ומנקבין כמין שני חטמין דקין, אחד מעבה ואחד דק... מערבי של מים, מזרחי
    // של יין"; the Bartenura there, book 588 line 227: "הספלים היו נתונים אצל הקרן סמוכים זה לזה, זה לפני זה, אחד לצד מערב ואחד לפנים
    // ממנו"): on the top by the south-west horn, the western for the water, the eastern (the wider hole) for the wine. Two readings of the
    // holes, as the Second Temple plugin (ctx.shared.sfalim, the row "ספלי הניסוך"): "rashi" - Rashi Sukkah 48b (book 2163, line 2274) and
    // the Bartenura (588, 224): "חוטם אחד בספל ונקב אחד בחוטמו... ויורדין דרך החוטמין על גב המזבח ובמזבח היה נקב שבו המים והיין יורדין
    // לשיתין" - a spout out of each bowl and a hole in the top before it; "tosafot" - Tosafot there (1903, 504): "דלמא הוא דמנקב הספלים
    // יורדין לשיתין כמין שני נקבי החוטם ולא שהיה בולט כמין חוטם" - the holes in the bowls' bottoms. In shitinG, so that R. Yose's altar takes
    // them to its own corner. Sizes and the exact spot (1.4 in from the south edge, beside the horn, off the ramp) - model choices.
    // PIT_D: the bowls of the libations (built here from 1.3.3, ctx.shared.sfalim) are gone - in Solomon's days there were no holes in the top;
    // the libations ran down to the pit at the yesod's corner (above). (Their row and their place in the UI leave with ctx.shared.sfalim.)

    // --- the fire: three pyres (מערכות) of cedar logs (model choice as in the Second Temple model, after Yoma 45a; the First Temple
    // verses only mention the burnt offerings on the altar: I Kings 8:64, 9:25; II Chr 7:1 "והאש ירדה מהשמים") ---
    // 1.3.5 (the user, of the kuntres "בגדרי ודיני צורת הבית", point 20: "תשנה לפי מה שכתב"): THE GREAT PYRE IN THE SOUTH-EAST - the Rambam,
    // Temidin uMusafin 2:7 "מסדרה במזרח המזבח... וראשי הגזרים הפנימיים היו נוגעין בדשן שבאמצע המזבח"; the Mefaresh on Tamid 31b "ומקום
    // המערכה במזרח המזבח אצל מזרחו של כבש ורחב המערכה אינו תופס עד חצי המזבח שהרי התפוח באמצע המזבח" (both checked in the library, as in
    // the Second Temple model). Until now east of the centre (ACX + 4.5, ACZ - 1.5); how far south - a model choice.
    const PX = ACX + 4.0, PZ = ACZ + 3.0;              // the big pyre, in the south-east, its corner in the heap's side
    const E1X = ACX - 5.5, E1Z = ACZ + 5.5;            // second pyre (model choice)
    const E2X = ACX - 5.5, E2Z = ACZ - 6;              // third pyre (model choice)
    // 1.3.0 (the opinions table, as in the Second Temple model 1.8.0): THE NUMBER OF PYRES - Mishnah Yoma 4:6 "בכל יום היו שם ארבע
    // מערכות, והיום חמש, דברי רבי מאיר. רבי יוסי אומר, בכל יום שלש, והיום ארבע. רבי יהודה אומר, בכל יום שתים, והיום שלש"; the Rambam
    // (Temidin uMusafin 2:4) rules like R. Yose - the default, the three of 1.0.0. The third, R. Meir's fourth (south-east) and the Yom
    // Kippur one (north-east) are their own instanced meshes with their own flames, shown by ctx.shared.maarachot; places: model choices.
    const R4X = ACX + 5.5, R4Z = ACZ - 2.5;            // R. Meir's fourth pyre (model choice; 1.3.5: north of the great pyre, which is in the south-east now)
    const YKX = ACX + 5.5, YKZ = ACZ - 7;              // the Yom Kippur pyre (model choice)
    const logs = [], logs3 = [], logs4 = [], logsYK = [];
    const addPyre = (cx, cz, len, r, layers, list) => {
      list = list || logs;
      for (let l = 0; l < layers; l++) {
        const n = l === layers - 1 ? 2 : 3, alongX = l % 2 === 0;
        for (let i = 0; i < n; i++) {
          const off = (i - (n - 1) / 2) * len * 0.3;
          list.push({
            x: cx + (alongX ? 0 : off),
            z: cz + (alongX ? off : 0),
            y: TOP + r + l * r * 1.9,
            alongX,
            len: len * (0.9 + 0.1 * ((i + l) % 2)),
            r
          });
        }
      }
    };
    addPyre(PX, PZ, 4.4, 0.24, 3);
    addPyre(E1X, E1Z, 2.4, 0.17, 2);
    addPyre(E2X, E2Z, 2.4, 0.17, 2, logs3);
    addPyre(R4X, R4Z, 2.2, 0.15, 2, logs4);
    addPyre(YKX, YKZ, 2.2, 0.15, 2, logsYK);
    const instLogs = (list) => {
      const geo = new CylinderGeometry(1, 1, 1, 8);
      const inst = new InstancedMesh(geo, M2.cedar, list.length);
      const m42 = new Matrix4(), q = new Quaternion(), e = new Euler();
      const p = new Vector3(), s = new Vector3();
      list.forEach((L, i) => {
        e.set(L.alongX ? 0 : Math.PI / 2, 0, L.alongX ? Math.PI / 2 : 0);
        q.setFromEuler(e);
        p.set(L.x, L.y, L.z);
        s.set(L.r, L.len, L.r);
        m42.compose(p, q, s);
        inst.setMatrixAt(i, m42);
      });
      inst.castShadow = inst.receiveShadow = true;
      g.add(inst);
      return inst;
    };
    instLogs(logs);
    const pyre3 = instLogs(logs3), pyre4 = instLogs(logs4), pyreYK = instLogs(logsYK);
    pyre4.visible = false;
    pyreYK.visible = false;
    const flames = [];
    // ===== 1.2.8 (the user: "חי יותר"): REALISTIC FIRE, the Second Temple plugin's 1.0.28 - each flame a camera-facing quad with a noise
    // shader (no textures, offline): the tongue is bent and eaten by scrolling fractal noise, deep red at the edge, orange, pale-yellow core;
    // additive. The flames sit in the altar's group, so they go with it in every reading of its place. Tuning: FIRE.speed, FIRE.heat.
    const FIRE = { speed: 1, heat: 0.65 };
    const flameVS = "uniform vec2 uSize; varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); mv.xy += position.xy * uSize; gl_Position = projectionMatrix * mv; }";
    const flameFS = [
      "varying vec2 vUv; uniform float uTime; uniform float uSeed; uniform float uOp;",
      "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }",
      "float noise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);",
      "  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y); }",
      "float fbm(vec2 p){ return noise(p)*0.5 + noise(p*2.03)*0.25 + noise(p*4.1)*0.125 + noise(p*8.3)*0.0625; }",
      "void main(){",
      "  vec2 q = vec2(vUv.x - 0.5, vUv.y); float t = uTime + uSeed * 0.37;",
      "  float n1 = fbm(vec2(q.x*2.6, q.y*1.8 - t*1.35) + uSeed);",
      "  float n2 = fbm(vec2(q.x*5.5 + 3.1, q.y*3.6 - t*2.6) + uSeed*1.7);",
      "  float sway = (n1 - 0.5) * 0.9 * q.y * q.y * 2.2;",
      "  float xw = (q.x + sway) * (1.0 + q.y * 2.4);",
      "  float body = 1.0 - smoothstep(0.0, 0.42 - 0.18*q.y, abs(xw));",
      "  float h = q.y + (n2 - 0.5) * 0.55 * (0.3 + q.y);",
      "  float top = 1.0 - smoothstep(0.30, 0.98, h);",
      "  float a = body * top;",
      "  a *= 0.75 + 0.5 * n2;",
      "  a = clamp(a * smoothstep(0.0, 0.10, q.y), 0.0, 1.0);",
      "  float heat = a * (1.15 - q.y * 0.75);",
      "  vec3 col = mix(vec3(0.55,0.05,0.0), vec3(1.0,0.38,0.04), smoothstep(0.08,0.45,heat));",
      "  col = mix(col, vec3(1.0,0.72,0.18), smoothstep(0.38,0.75,heat));",
      "  col = mix(col, vec3(1.0,0.93,0.65), smoothstep(0.72,1.05,heat));",
      "  gl_FragColor = vec4(col, pow(a, 1.25) * uOp);",
      "}"
    ].join("\n");
    const flameGeo = new PlaneGeometry(1, 1);
    flameGeo.translate(0, 0.5, 0);
    const addFlame = (x, y, z, r, h, color, op) => {
      const mat = new ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uSeed: { value: flames.length * 7.31 }, uOp: { value: op * FIRE.heat }, uSize: { value: new Vector2(r * 2.6, h * 1.35) } },
        vertexShader: flameVS, fragmentShader: flameFS, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false
      });
      const m = new Mesh(flameGeo, mat);
      m.position.set(x, y, z);
      m.castShadow = false;
      m.frustumCulled = false;
      m.renderOrder = 2;
      m.userData.op = op;
      m.userData.w = r * 2.6;
      m.userData.h = h * 1.35;
      m.userData.noPick = true;
      g.add(m);
      flames.push(m);
      return m;
    };
    {
      const fx = [PX - 1.3, PX, PX + 1.3], fz = [PZ - 1.6, PZ, PZ + 1.6];
      let fi = 0;
      for (const x of fx) for (const z of fz) {
        const k = fi % 3;
        addFlame(x + (fi % 2 ? 0.2 : -0.15), TOP + 1.1, z + (k - 1) * 0.15, 0.75 - k * 0.1, 3.0 - k * 0.5, [0xff791e, 0xffb730, 0xffdf8a][k], 0.78 + k * 0.06);
        fi++;
      }
    }
    addFlame(E1X, TOP + 0.55, E1Z, 0.65, 1.5, 0xffb730, 0.8);
    const flame3 = addFlame(E2X, TOP + 0.55, E2Z, 0.6, 1.3, 0xff791e, 0.8);
    const flame4 = addFlame(R4X, TOP + 0.5, R4Z, 0.5, 1.1, 0xffb730, 0.75), flameYK = addFlame(YKX, TOP + 0.5, YKZ, 0.5, 1.1, 0xff791e, 0.75);
    flame4.visible = flameYK.visible = false;
    ctx.shared.maarachot = {
      count: 3, yk: false,
      set(count, yk) {
        this.count = Math.max(2, Math.min(4, +count || 3));
        this.yk = !!yk;
        pyre3.visible = flame3.visible = this.count >= 3;
        pyre4.visible = flame4.visible = this.count >= 4;
        pyreYK.visible = flameYK.visible = this.yk;
      },
      get() { return { count: this.count, yk: this.yk }; }
    };
    const fireLight = new PointLight(0xff9a3d, 24, 60, 1.8);
    fireLight.position.set(PX, TOP + 3.2, PZ);
    g.add(fireLight);
    const emberLight = new PointLight(0xff8a30, 6, 22, 1.8);
    emberLight.position.set(E2X, TOP + 1.6, E2Z);
    g.add(emberLight);
    const smokeTexture = (() => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 128;
      const c = cv.getContext("2d");
      const grad = c.createRadialGradient(64, 64, 6, 64, 64, 62);
      grad.addColorStop(0, "rgba(140,140,140,0.5)");
      grad.addColorStop(0.55, "rgba(140,140,140,0.22)");
      grad.addColorStop(1, "rgba(140,140,140,0)");
      c.fillStyle = grad;
      c.fillRect(0, 0, 128, 128);
      return new CanvasTexture(cv);
    })();
    const smoke = [];
    for (let i = 0; i < 24; i++) {   // SMOKE_COLUMN_A2: 24 (7 until then) - thick over the pyre, below the column
      const sp = new Sprite(new SpriteMaterial({ map: smokeTexture, color: 0x8a8a8a, transparent: true, opacity: 0.15, depthWrite: false }));
      sp.renderOrder = 3;
      g.add(sp);
      smoke.push(sp);
    }
    // SMOKE_COLUMN_A2 (fix-a2, 22.11.2026; the user: "לא פגש עשן עד היום" - the column of smoke of the great pyre; the incense's smoke
    // is seen): the faint sprites below - a fifth opaque, grey on the pale sky, spread over the whole height - were not seen. Now THE
    // COLUMN: a strip that turns to the eye about its own upright axis, its smoke drawn by a noise that rises, thick at the pyre and
    // thinning upward, three amot wide and widening a little; the sprites rise thick over the pyre into it. Its shade follows the
    // light of the sky (the fog's colour - dark at night), and at its foot the fire lights it. Straight: Yoma 21a (107:456) "ועשן
    // המערכה, אפילו כל הרוחות שבעולם באות ומנשבות בו — אין מזיזות אותו ממקומו"; Avot 5:5 (78:84) "ולא נצחה הרוח את עמוד העשן"; and
    // the smoke rises from the fire that men bring, Yoma 21b (107:465-466) "כי קא אמרינן — בדהדיוט". (״מתמר ועולה כמקל״ is said of the
    // incense's smoke - Yoma 38a, 53a.) Its height, width and shade - model choices.
    const SMK = { H: 220, W0: 3.2, W1: 11, OP: 0.9, DAYLUM: 0.84 };
    const smokeColumn = (() => {
      const geo = new PlaneGeometry(1, 1, 1, 40);
      geo.translate(0.5, 0.5, 0);   // uv = position: x 0..1 across, y 0..1 up
      const vs = [
        "uniform float uH; uniform float uW0; uniform float uW1; varying vec2 vUv;",
        "void main(){",
        "  vUv = uv;",
        "  vec4 base = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);",
        "  vec3 toCam = cameraPosition - base.xyz; toCam.y = 0.0;",
        "  float L = length(toCam);",
        "  vec3 right = L > 1e-4 ? vec3(toCam.z, 0.0, -toCam.x) / L : vec3(1.0, 0.0, 0.0);",
        "  float w = mix(uW0, uW1, pow(uv.y, 1.4));",
        "  vec3 wp = base.xyz + right * (uv.x - 0.5) * w + vec3(0.0, uv.y * uH, 0.0);",
        "  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);",
        "}"
      ].join("\n");
      const fs = [
        "varying vec2 vUv; uniform float uTime; uniform float uOp; uniform float uDay; uniform float uFire;",
        "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }",
        "float noise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);",
        "  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y); }",
        "float fbm(vec2 p){ return noise(p)*0.5 + noise(p*2.03)*0.25 + noise(p*4.1)*0.125 + noise(p*8.3)*0.0625; }",
        "void main(){",
        "  float x = vUv.x - 0.5, y = vUv.y;",
        "  float n = fbm(vec2(x * 3.0 + 7.0, y * 24.0 - uTime * 0.5));",
        "  float n2 = fbm(vec2(x * 7.0 + 1.3, y * 60.0 - uTime * 1.2));",
        "  float xs = x + (n - 0.5) * 0.16;",
        "  float a = exp(-xs * xs * 12.0) * (0.55 + 0.6 * n) * (0.8 + 0.4 * n2);",
        "  a *= smoothstep(0.0, 0.02, y) * pow(1.0 - y, 1.1);",
        "  vec3 col = vec3(0.30 + 0.24 * n) * mix(0.16, 1.0, uDay);",
        "  col += vec3(1.0, 0.42, 0.10) * uFire * (1.0 - smoothstep(0.0, 0.05, y)) * (0.35 + 0.4 * (1.0 - uDay));",
        "  gl_FragColor = vec4(col, clamp(a * uOp, 0.0, 1.0));",
        "}"
      ].join("\n");
      const mat = new ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uOp: { value: SMK.OP }, uDay: { value: 1 }, uFire: { value: 1 }, uH: { value: SMK.H }, uW0: { value: SMK.W0 }, uW1: { value: SMK.W1 } },
        vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, side: DoubleSide, fog: false
      });
      const m = new Mesh(geo, mat);
      m.name = "smokeColumn";
      m.frustumCulled = false;
      m.castShadow = m.receiveShadow = false;
      m.renderOrder = 2;
      m.userData.noPick = true;
      m.userData.noFade = true;
      return m;
    })();
    const smokeDay = () => {   // 0 at night .. 1 by day: the fog's colour against the day's (55-tamid.js and the lots' demo darken it)
      const f = (ctx.scene || {}).fog;
      if (!f || !f.color) return 1;
      const c = f.color, lum = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
      return Math.max(0, Math.min(1, lum / SMK.DAYLUM));
    };
    g.add(smokeColumn);
    // the ash heap (תפוח) in the middle of the top (model choice, as in the Second Temple model after Tamid 2:2)
    try {
      // 1.3.5 (the user, 10.11.2026: "התפוח שעל המזבח צריך להיות כעין אפר (אותה הצורה רק החומר והצבע משתנים)"): THE ASH - the heap kept
      // its shape; its material is ash - BLACK since 19:03 the same day ("האפר צריך להיות כדשן שחור"), see inside: drawn once on a
      // canvas (a fixed seed - the same heap at every load), the same picture as its bump, no shine. Until now a plain dark copy of the altar's stone.
      const ashMat = (() => {
        // 10.11.2026 (the user, 19:03: "האפר צריך להיות כדשן שחור"): BLACK ASH. One drawing made twice, of the same seed - the picture in
        // black (a black ground, darker and lighter patches, black grains with a few pale flecks, bits of charcoal), and the relief in the
        // former grey, so the grains stand where they are seen. Shape and measures untouched.
        let seed = 0;
        const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
        const draw = (black) => {
          const cv = document.createElement("canvas");
          cv.width = cv.height = 256;
          const c2 = cv.getContext("2d");
          seed = 20261110;
          const col = (v, a) => "rgba(" + v + "," + Math.max(0, v - (black ? 1 : 3)) + "," + Math.max(0, v - (black ? 2 : 9)) + "," + a + ")";
          c2.fillStyle = black ? "#232120" : "#8f8b84";
          c2.fillRect(0, 0, 256, 256);
          for (let i = 0; i < 90; i++) {   // soft patches, lighter and darker
            const x = rnd() * 256, y = rnd() * 256, r = 14 + rnd() * 34, k = rnd();
            const v = Math.round(black ? 10 + k * 46 : 104 + k * 92);
            const gr = c2.createRadialGradient(x, y, 0, x, y, r);
            gr.addColorStop(0, col(v, 0.5));
            gr.addColorStop(1, col(v, 0));
            c2.fillStyle = gr;
            c2.fillRect(x - r, y - r, 2 * r, 2 * r);
          }
          for (let i = 0; i < 5200; i++) {   // the grains
            const k = rnd(), s = 0.6 + rnd() * 1.7;
            const v = Math.round(black ? (k > 0.93 ? 78 + (k - 0.93) * 700 : 5 + k * 58) : 70 + k * 150);
            c2.fillStyle = col(v, (0.35 + rnd() * 0.5).toFixed(2));
            c2.fillRect(rnd() * 256, rnd() * 256, s, s);
          }
          for (let i = 0; i < 130; i++) {   // bits of charcoal
            const s = 1 + rnd() * 2.6, a = rnd(), b = rnd(), d = rnd();
            c2.fillStyle = black ? "rgba(" + Math.round(2 + a * 10) + "," + Math.round(2 + b * 9) + "," + Math.round(2 + d * 8) + ",0.95)"
              : "rgba(" + Math.round(28 + a * 26) + "," + Math.round(26 + b * 22) + "," + Math.round(24 + d * 20) + ",0.9)";
            c2.fillRect(rnd() * 256, rnd() * 256, s, s * (0.6 + rnd() * 0.9));
          }
          return cv;
        };
        const tex = new CanvasTexture(draw(true));
        tex.colorSpace = SRGBColorSpace;
        tex.wrapS = tex.wrapT = RepeatWrapping;
        tex.repeat.set(5, 2);
        tex.anisotropy = 4;
        const bump = new CanvasTexture(draw(false));
        bump.wrapS = bump.wrapT = RepeatWrapping;
        bump.repeat.set(5, 2);
        return new MeshStandardMaterial({ color: 0xffffff, map: tex, bumpMap: bump, bumpScale: 0.3, roughness: 1, metalness: 0 });
      })();
      const geo = new SphereGeometry(2, 20, 14);
      geo.scale(1, 0.4, 1);
      const m = new Mesh(geo, ashMat);
      m.position.set(ACX, TOP + 0.05, ACZ);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    } catch (e) {
      console.warn("[altar] ash heap skipped", e);
    }

    // --- labels and fly point ---
    ctx.labels.push(
      { text: "מזבח הנחושת", x: ACX, y: TOP + 9, z: ACZ, size: 4.5 },
      { text: "הכבש", x: ACX, y: F + 8, z: ACZ + 30, size: 3 }
    );
    ctx.shared.flyPoints = ctx.shared.flyPoints || {};
    ctx.shared.flyPoints.mizbeach = { pos: [115, 52, 72], target: [ACX, TOP, ACZ] };
    ctx.shared.flyPoints.mizbeachTop = { pos: [ACX + 0.5, TOP + 44, ACZ + 3], target: [ACX + 0.5, TOP, ACZ + 0.5] };   // 1.3.0: the top from above (the pyres' row); 1.3.2 (the list): straight down, the 28 of R. Yose in the frame too; moves with the altar (FPK below)
    // 1.3.3: the measures' frames (below) from the north-east, above: the north and east sides with their numbers, the top and the height line
    // MEASURES_211: from the side, out of the court, a man's height over the top - the steps' entries are seen (the view the user chose
    // in the Second Temple plugin, 15.11.2026: "התצוגה צריכה להיות מן הצד מתוך העזרה כדי להבין את הפערים"); until 1.4.3 from high above
    ctx.shared.flyPoints.mizbeachMeasures = { pos: [ACX + 27, F + 13.5, ACZ - 31], target: [ACX + 1, F + 5, ACZ - 1] };
    // 1.3.3: the libation bowls by the south-west horn, close, from the south-east above the top (the ramp's head below)
    ctx.shared.flyPoints.sfalim = { pos: [ACX - S / 2 + 5, TOP + 7.5, ACZ + S / 2 + 3], target: [ACX - S / 2 + 1.8, TOP + 0.2, ACZ + S / 2 - 1.3] };

    // --- 1.0.2: השיתין - the text, the sources (book id + line index, each line read in the Otzaria DB), the label and the fly point ---
    {
      const SHITIN_INFO = "לשון המשנה: ״ובקרן מערבית דרומית היו שני נקבים, כמין שני חטמין דקין״ — הדם יורד בהם ויוצא לנחל קדרון (מדות ג, ב; רמב״ם בית הבחירה ב, יא). ועוד: ״למטה ברצפה באותה הקרן, מקום היה שם אמה על אמה, וטבלא של שיש, וטבעת היתה קבועה בה, שבו יורדין לשית ומנקין אותו״ (מדות ג, ג).\nבבית ראשון: המשנה מתארת את מזבח הבית השני, אבל השיתין היו כבר בבית ראשון — ״שיתין מששת ימי בראשית נבראו״ (סוכה מט.), ו״בשעה שכרה דוד שיתין״ (סוכה נג.).\nרש״י (זבחים סא:): ״ובימי שלמה היה כמין בור כרוי אצל המזבח באותה זוית לירד הנסכים בתוכו ויורדין מן המזבח ולרצפה ושותתין שם והם קלטו אותו הבור לתוך המזבח ועשו נקבים כנגדן בראש המזבח לירד הנסכים שם״ — הנקבים שבראש המזבח עשו בני הגולה.\nבמודל, כרש״י: **בור אחד עגול ופתוח ברצפה, צמוד ליסוד בקרן הדרומית־מערבית**, והנסכים יורדים מן המזבח לרצפה ושותתים לתוכו. הנקבים, ספלי הניסוך שבראש המזבח (סוכה ד, ט) וטבלת השיש (מדות ג, ג) — של בית שני, ואינם מצוירים כאן. גודל הבור — בחירת מודל.";
      // 1.0.2 (fix, the review): the text no longer derives the two openings from Rashi - he has one pit beside the altar (book 2191, line 2955)
      // and the holes only in the Second Temple ("וכשעלו בני הגולה", Zevachim 61b, book 130, line 2096); the two openings are the model's mark of it
      const SHITIN_REFS = [
        ["מדות ג, ב", { book: 89, index: 20 }],
        ["מדות ג, ג", { book: 89, index: 21 }],
        ["רמב״ם בית הבחירה ב, יא", { book: 337, index: 34 }],
        ["ב, יב", { book: 337, index: 35 }],
        ["סוכה מט.", { book: 108, index: 1261 }],
        ["סוכה נג.", { book: 108, index: 1371 }],
        ["רש״י זבחים סא:", { book: 2191, index: 2950 }]   // PIT_D: 2955 was Zevachim 62a
      ];
      // the label west of the west face, north of the corner, 2.6 out so that the sprite does not cut into the altar and does not hide
      // the openings or the slab (checked in a render)
      ctx.labels.push({ text: "השיתין", x: SHX - 2.6, y: F + 2.4, z: SHZ - 2.6, size: 2.5, info: SHITIN_INFO, refs: SHITIN_REFS });
      // from the south-west, looking down on the corner: both openings, the slab and its ring in view (checked in a render).
      // 1.0.2 (fix): the same camera, the aim 2 amot to the screen's left (north-west), so that the corner and its label stand right of the
      // panel's card (which opens at the window's left edge) - the label is not moved (closer in, the altar cut its first letter)
      ctx.shared.flyPoints.shitin = { pos: [SHX - 5, F + 6, SHZ + 5.5], target: [SHX - 2.1, F + 0.3, SHZ - 1.5] };
      ctx.shared.shitin = { title: "השיתין", info: SHITIN_INFO, refs: SHITIN_REFS, fly: "shitin" };
    }

    // --- 1.0.2 (add-on): the yesod, the sovev and the red line - their texts, sources (each line read in the Otzaria DB) and three small
    // labels on the layer altarProfile, which this module shows only while the camera is within 130 amot of the altar (the court's
    // overview stays clean; the altar's fly point, 104 away, shows them) ---
    {
      const PROFILE = {
        yesod: {
          title: "היסוד",
          info: "היסוד — השלמה מן המשנה: ״שכל מזבח שאין לו קרן וכבש ויסוד וריבוע – פסול״ (זבחים סב.), ולכן גם למזבח שלמה היה יסוד. צורתו כמשנה: ״עלה אמה וכנס אמה, זה היסוד״ (מדות ג, א).\nבבית שני: ״קרן מזרחית דרומית לא היה לה יסוד... לפי שלא היתה בחלקו של טורף״ (זבחים נג:).\nהתוספות, על בית ראשון: ״היה להם יסוד לדרום שהיה משוך בחלקו של טורף חוץ מרוח מזרחית שלא נשתנה שהיה בלא יסוד״ (תוספות זבחים סא:). בקצרה — רבינו תם (שם): ״דמסתמא בבית ראשון לא היה יסוד לקרן דרומית מזרחית״, כבבית שני; ראו בתפריט, תחת ״שיטות ומחלוקות״, במתג ״יסוד המזבח בדרום — ומקום המזבח״.\nרש״י, על מזבח משה: ״יסוד וסובב לא היו ממעטין בארכו ורחבו לפי שמקיפין ובולטין סביביו״ (רש״י זבחים נט:). ולרש״י, כרבי יוסי במדות, ״בתחילה בימי שלמה לא היה אלא כ״ח״ (רש״י זבחים סא:), ועשרים על עשרים הם מקום המערכה.\nבמודל: **היסוד על פני כל הצפון, כל המערב וכל הדרום, ובמזרח רק אמה אחת בקרן הצפונית**; לקרן הדרומית המזרחית אין יסוד בצד המזרח. עשרים על עשרים של הפסוק (דברי הימים ב ד, א) הם גוף המזבח, והיסוד והסובב בולטים סביבו. המזבח לא הורחב — בחירת מודל.\nהיסוד כבית קיבול: רש״י (שמות כט, יב): ״אל יסוד המזבח. כמין בליטת בית קבול עשוי לו סביב סביב, לאחר שעלה אמה מן הארץ״. במודל: שפה נמוכה על קצה גג היסוד, בכל מקום שיש יסוד; מידות השפה — בחירת מודל.",
          refs: [
            ["זבחים סב.", { book: 130, index: 2110 }], ["מדות ג, א", { book: 89, index: 19 }], ["זבחים נג:", { book: 130, index: 1865 }],
            ["תוספות זבחים סא:", { book: 1936, index: 659 }], ["רש״י זבחים נג:", { book: 2191, index: 2590 }],
            ["רש״י זבחים נט:", { book: 2191, index: 2866 }], ["רש״י זבחים סא:", { book: 2191, index: 2952 }],   // QUOTES_Q: רש״י זבחים נט: 'יסוד וסובב לא היו ממעטין...' בשורה 2866 באוצריא (2871 = 'שפיר קא״ר יוסי')
            ["רמב״ם בית הבחירה ב, י", { book: 337, index: 33 }], ["דברי הימים ב ד, א", { book: 39, index: 57 }], ["רש״י שמות כט, יב", { book: 3692, index: 2101 }]
          ]
        },
        sovev: {
          title: "הסובב",
          info: "הסובב — השלמה מן המשנה: ״עלה חמש וכנס אמה. זה הסובב״ (מדות ג, א) — מדף של אמה סביב המזבח, שש אמות מן הרצפה.\nבגמרא: עליו הולך הכהן לתת את הדם בקרנות — ״עלה בכבש ופנה לסובב, ובא לו לקרן דרומית מזרחית״ (זבחים נג.); ״איזהו כרכוב?... רבי יוסי ברבי יהודה אומר: זה הסובב״ (זבחים סב.). הכבש ״פורח אמה על יסוד ואמה על סובב״ (זבחים סב:).\nרש״י, על מזבח משה: ״סביב הקיר משעלה שש אמות גובה... היקף הבליטה קטנה חוגרתו סביב לנוי וזהו סובב״ (רש״י זבחים סב.).\nהרמב״ם: ״ואויר מעט היה מפסיק בין הכבש למזבח״ (רמב״ם בית הבחירה ב, יג).",
          refs: [
            ["מדות ג, א", { book: 89, index: 19 }], ["זבחים נג.", { book: 130, index: 1844 }], ["זבחים סב.", { book: 130, index: 2109 }],
            ["רש״י זבחים סב.", { book: 2191, index: 2987 }], ["זבחים סב:", { book: 130, index: 2131 }],
            ["רמב״ם בית הבחירה ב, ז", { book: 337, index: 30 }], ["ב, יג", { book: 337, index: 36 }]
          ]
        },
        redLine: {
          title: "חוט הסיקרא",
          info: "חוט הסיקרא — השלמה מן המשנה: ״וחוט של סקרא חוגרו באמצע, להבדיל בין הדמים העליונים לדמים התחתונים״ (מדות ג, א); הרמב״ם: ״כששה טפחים מסוף הסובב ולמטה״ (רמב״ם בית הבחירה ב, ט).\nבמודל: באמצע גובה המזבח — **חמש אמות מן הרצפה, אמה מתחת לסובב**. עוביו — בחירת מודל.",
          refs: [["מדות ג, א", { book: 89, index: 19 }], ["רמב״ם בית הבחירה ב, ט", { book: 337, index: 32 }]]
        }
      };
      const lay = new Group();
      lay.name = "altarProfile";
      lay.visible = false;
      g.add(lay);
      ctx.layers.altarProfile = lay;
      // on the east side, which the altar's fly point (from the south-east) sees: each beside its own step, 1.6 out (checked in a render)
      // 1.3.2: one set for each reading of the altar (the layers of its body - defG / yoseG)
      for (const [ex, zn, L] of [[XE, ZN, "altarDefG"], [YXE, YZN, "altarYoseG"]]) ctx.labels.push(
        { text: "הסובב", x: ex + 1.6, y: F + SVH + 1.2, z: ACZ - 3, size: 2.2, layers: ["altarProfile", L], info: PROFILE.sovev.info, refs: PROFILE.sovev.refs },
        { text: "חוט הסיקרא", x: ex + 1.6, y: F + AH / 2 - 0.9, z: ACZ + 3, size: 2, layers: ["altarProfile", L], info: PROFILE.redLine.info, refs: PROFILE.redLine.refs },
        { text: "היסוד", x: ex + 1.6, y: F + 1.6, z: zn - 0.5, size: 2.2, layers: ["altarProfile", L], info: PROFILE.yesod.info, refs: PROFILE.yesod.refs }
      );
      // 1.3.5: the three rovdin's label over the ramp's head, in each reading of the altar
      const ROVDIN = {
        info: "שלושה רובדין: בבית יוסף (אורח חיים קכג) בשם רבינו האי: ״ובין כבש למזבח היו שלש רובדין של אבן, ויורד בהם ג׳ פסיעות על עקב״.\nובבנין ציון (סימן יב) ביאר את מקומם: אחד במקום שהכבש פורח על הסובב, אחד במקום שהוא פורח על היסוד, ואחד כנגד אוויר הקרקע.\nבמודל: **שלושה חריצים בראש הכבש, בחציו המזרחי**, ובינם שלושה רובדין המחוברים בצידם אל אמצע הכבש; צורת החריצים, רוחבם ומקומם — בחירת מודל.",
        refs: [["בית יוסף, אורח חיים קכג", { book: 3900, index: 2000 }], ["בנין ציון, יב", { book: 5791, index: 50 }], ["זבחים סב:", { book: 130, index: 2131 }]]
      };
      for (const [zh, L] of [[ACZ + S / 2, "altarDefG"], [ACZ + YT / 2, "altarYoseG"]]) ctx.labels.push(
        { text: "שלושה רובדין — חריצים בראש הכבש (רב האי גאון)", x: ACX + 5, y: F + AH + 1.5, z: zh + 1.6, size: 1.7, layers: ["altarProfile", L], info: ROVDIN.info, refs: ROVDIN.refs });
      ctx.shared.altarProfile = PROFILE;
      // 1.3.2 (the user: "בית ראשון: תוסיף שיטת ר' יוסי"): THE ALTAR'S MEASURES, a switch - "chronicles" (the default: the verse's 20 x 20,
      // the yesod and the sovev round it, as 1.0.2) or "yose" (28 x 28, receding to the place of the pyre, 20 x 20)
      ctx.shared.altarYose = {
        current: "chronicles", keys: ["chronicles", "yose"],
        names: { chronicles: "דברי הימים — עשרים על עשרים", yose: "רבי יוסי — עשרים ושמונה" },
        get() { return this.current; },
        set(k) {
          if (k !== "yose" && k !== "chronicles") return;
          this.current = k;
          const y = k === "yose";
          defG.visible = rampDefG.visible = !y;
          yoseG.visible = rampYoseG.visible = y;
          shitinG.position.set(y ? -2 : 0, 0, y ? 2 : 0);
          if (ctx.shared.altarMeasures) ctx.shared.altarMeasures.sync();   // 1.3.3: the measures' frames of the reading
        }
      };
      const AC = new Vector3(ACX, F + AH / 2, ACZ);
      ctx.animated.push(() => {
        const cam = ctx.camera;
        const mg = ctx.layers.altarMeasures;   // 1.3.3: while the measures are shown their numbers stand where these labels would
        const ms = ctx.layers.altarMside;   // MEAS_BEHIND_470: only while they are seen (from behind the altar, no demonstration)
        if (cam) lay.visible = cam.position.distanceTo(AC) < 130 && !(mg && mg.visible && (!ms || ms.visible));
      });
    }

    // --- 1.0.2 (add-on): the two readings of the small ramps - Rashi (the default) or Tosafot; only the western ramp to the sovev changes ---
    {
      const RAMP_INFO = {
        rashi: "בגמרא: ״שני כבשים קטנים יוצאין מן הכבש, שבהן פונים ליסוד ולסובב; ומובדלין מן המזבח מלא נימא״ (זבחים סב:).\nרש״י: ״אותו שפונין בו לסובב יצא במזרחו של כבש לימין ויוצא ומתחיל בשפולו של כבש ונמשך ועולה באלכסון עד שמגיע לסובב והפונה ליסוד יוצא למערבו... ומתחיל לצאת בשיפולו של כבש רחוק מן המזבח כדי שיהא נוח לשפע ולירד ליסוד״ (רש״י זבחים סב:). ובמערב **אין כבש לסובב**: ״אבל לצד המערב אין לו [כבש] לפנות לסובב וצריך לעלות על ראש המזבח ועומד בדרומה של קרן״ (רש״י זבחים סד.).\nבמודל: הכבש לסובב יוצא מצד הכבש הגדול בשליש התחתון שלו — ״בשפולו של כבש״ — וראשו שם בגובה הילוכו של הכבש הגדול; משם הוא פונה באלכסון ועולה במתינות, ובינו ובין הכבש הגדול אוויר גמור עד הרצפה; וראשו חתוך לאורך שפת הסובב ובגובהו, כהמשך הסובב, ״ומובדלין מן המזבח מלא נימא״. הכבש ליסוד יוצא בשיפולו של הכבש, שתי אמות מן הרצפה, ויורד אל היסוד. במודל זה גוף המזבח עשרים אמה; לכן נשארות בצד הכבש הגדול רק שלוש אמות עד קרן המזבח, והאלכסון קצר. מידת הנטייה ורוחב הכבשים — בחירת מודל.",
        tosafot: "התוספות: ״ונראה דאין משם ראי׳ שלא היה כבש לסובב במערב״, שאם לא כן, בדם החטאת ״כשהיה מגיע לקרן מערבית דרומית היה צריך לחזור על עקיבו ולכך נראה דהיה שם כבש״ (תוספות זבחים סד.).\nתוספות יום טוב — ולמה מנו רק שניים? ״שאותו כבש עצמו היה רחב ומקצת ממנו מוגבה ועולה עד על הסובב גם כן״ (תוספות יום טוב זבחים ו, ג).\nהמשנה למלך: ״התוספות ס״ל דגם במערבו היה כבש קטן פונה לסובב״ (משנה למלך בית הבחירה ב, יד).\nלחם שמים (על הרמב״ם, בית הבחירה ב, יד): ״שהיו שני כבשים קטנים פונים לסובב מזה אחד ומזה אחד, יוצאין משיפולו של כבש גדול ומשפעין ועולין עד שנעשין גבוהים בשוה עם הסובב, הימני לעלייה והשמאלי לירידה, שבו יורדין מן המזבח להוליך בו שירים ליסוד דרומי״; והכבש ליסוד — ״הוא קטן ונמוך ביותר לפי גובהו של יסוד בלבד״.\nבמודל: **גם במערב כבש לסובב**, היוצא מן השליש התחתון של הכבש הגדול ופונה באלכסון אל הסובב, כמו המזרחי; והכבש ליסוד — צמוד לו מבחוץ, לאורכו, ויורד אל היסוד: כבש אחד רחב ומקצתו מוגבה, כדברי התוספות יום טוב."
      };
      const R_SUGYA = [["זבחים סב:", { book: 130, index: 2129 }], ["רמב״ם בית הבחירה ב, יד", { book: 337, index: 37 }]];
      const RAMP_REFS = {
        rashi: R_SUGYA.concat([["רש״י זבחים סב:", { book: 2191, index: 3017 }], ["רש״י זבחים סד.", { book: 2191, index: 3084 }]]),
        tosafot: R_SUGYA.concat([["תוספות זבחים סד.", { book: 1936, index: 686 }], ["תוספות יום טוב זבחים ו, ג", { book: 945, index: 183 }],
          ["משנה למלך בית הבחירה ב, יד", { book: 4606, index: 25 }], ["לחם שמים בית הבחירה ב, יד", { book: 5069, index: 31 }]])
      };
      let cur = "rashi";
      const ramps = {
        title: "הכבשים הקטנים",
        keys: ["rashi", "tosafot"],
        options: [{ key: "rashi", label: "רש״י — שני כבשים" }, { key: "tosafot", label: "תוספות — גם כבש שלישי" }],
        info: RAMP_INFO,
        refs: RAMP_REFS,
        fly: "mizbeachRamps",
        get current() { return cur; },
        get() { return cur; },
        set(key) {                                     // shows or hides the western ramp to the sovev; returns the current key
          if (key !== "rashi" && key !== "tosafot") return cur;
          cur = key;
          RTM.sync();   // 1.3.7: the western ramp to the sovev, in the yesod's reading that is on (R. Tam's ramps too)
          return cur;
        }
      };
      ctx.shared.altarRamps = ramps;
      // the small ramps from the south-west, high (above the bases' block): the western ramps along the big ramp's west face and where
      // they meet the yesod and the sovev, which is where the two readings differ (1.0.2 fix, the review: the old view down the ramp's
      // axis, [ACX, F + 24, 62], showed them as thin strips and both readings looked the same; checked in renders with the card open on
      // the left, both readings; model choice) = [24, 28, 44] looking at [42, 8, 16]
      // 1.3.6 (the scan of 11.11.2026): that view was far and high, over the mechonot and their label, and the small ramps were two thin
      // strips. Now close: from the south-west and above, at the place where the western ramps meet the altar = [37.5, 22, 33] looking at
      // [46.6, 9, 25.5] (in pictures: Rashi - the one ramp at the foot; the Tosafot - the second above it, rising to the sovev)
      // SCAN2_FIX (scan 2, item 7: the ramp's side filled the screen): farther and high, from the south-west, over the bases' block - the western small ramps whole, from
      // the big ramp's third to the yesod and the sovev, between the card and the panel
      ctx.shared.flyPoints.mizbeachRamps = { pos: [RX0 - 16, F + 36, ZS + 29], target: [RX0 - 3.67, F + 3.35, ZS + 7.98] };
      // the south-west corner from outside: the yesod's corner, the sovev, the red line, the western small ramps and the shitin
      // MIZBEACH_SW_S1 (scan 1, finding 19): higher, over the bases of the south row (two of their lavers hid a third of the old view, from
      // [SHX - 14, F + 10, SHZ + 15], and the labels crowded at its top): the corner, the yesod, the sovev and the red line, the shitin by them
      ctx.shared.flyPoints.mizbeachSW = { pos: [SHX - 11.5, F + 23, SHZ + 13], target: [SHX + 2.5, F + 2, SHZ - 3] };
    }

    // --- 1.0.2: the look of the altar - stone (1.0.1-L, the default) or Abarbanel's bronze plating; only the materials change ---
    {
      const LOOK = {
        stone: { body: BR, band: BRD },
        abarbanel: { body: PL, band: PLD }
      };
      // 1.0.2 (the user): Abarbanel's plating covers the big ramp and the small ramps too - the ramp is part of the altar (Zevachim 62a)
      const rampParts = [];
      g.traverse((o) => { if (o.isMesh && o.material === AS) rampParts.push(o); });
      const look = {
        title: "מראה המזבח",
        current: "stone",
        keys: ["stone", "abarbanel"],
        options: [{ key: "stone", label: "מזבח אבנים" }, { key: "abarbanel", label: "אברבנאל — מצופה נחושת" }],
        info: {
          stone: "במודל: **המזבח בצבע אבן** — ״אבנים שלמות תבנה את מזבח ה׳ אלהיך״ (דברים כז, ו); הרמב״ם: ״המזבח אין עושין אותו אלא בנין אבנים״ (רמב״ם בית הבחירה א, יג).\nהשם כלשון הפסוק: ״כי מזבח הנחשת אשר לפני ה׳ קטן״ (מלכים א ח, סד). המראה — בחירת מודל.",
          abarbanel: "אברבנאל: ״ועם היותו מזבח אבנים כמו שצותה התורה, הנה קראו מזבח הנחשת, לפי שהיה מצופה נחשת, כמו שנקרא מזבח הזהב להיותו מצופה זהב״ (אברבנאל מלכים א ח, סד).\nבמודל: **המזבח כולו מצופה נחושת** — היסוד, הסובב, השפה והקרנות — וכך גם הכבש והכבשים הקטנים, שהכבש חלק מן המזבח: ״כל מזבח שאין לו קרן וכבש ויסוד וריבוע – פסול״ (זבחים סב.)."
        },
        // 1.0.2 (fix, the review): the name with the article is I Kings 8:64 (book 10, line 340, read in the DB); II Chr 4:1 has "ויעש מזבח נחשת"
        refs: {
          stone: [["דברים כז, ו", { book: 5, index: 723 }], ["רמב״ם בית הבחירה א, יג", { book: 337, index: 15 }], ["מלכים א ח, סד", { book: 10, index: 340 }], ["דברי הימים ב ד, א", { book: 39, index: 57 }]],
          abarbanel: [["אברבנאל מלכים א ח, סד", { book: 3574, index: 511 }], ["זבחים סב.", { book: 130, index: 2110 }], ["דברי הימים ב ד, א", { book: 39, index: 57 }]]
        },
        get() { return look.current; },
        set(key) {                                     // re-dresses the body, sovev, lip, horns and yesod (1.0.2 add-on); returns the current key
          const L = LOOK[key];
          if (!L) return look.current;
          for (const m of bodyParts) m.material = L.body;
          for (const m of bandParts) m.material = L.band;
          for (const m of rampParts) m.material = key === "abarbanel" ? L.body : AS;
          look.current = key;
          return key;
        }
      };
      ctx.shared.altarLook = look;
    }

    // --- animation: flicker, lights, smoke ---
    ctx.animated.push((t) => {
      const s = t * 1e-3;
      for (let i = 0; i < flames.length; i++) {
        const f = flames[i];
        const n = Math.sin(s * 9.1 + i * 2.3) * 0.6 + Math.sin(s * 15.7 + i * 4.1) * 0.4;
        const u = f.material.uniforms;
        u.uTime.value = s * FIRE.speed;
        u.uSize.value.set(f.userData.w * (1 + 0.06 * Math.sin(s * 12.3 + i * 3.1)), f.userData.h * (1 + 0.15 * n));
        u.uOp.value = f.userData.op * FIRE.heat * (0.85 + 0.15 * n);
      }
      fireLight.intensity = 23 + 4.5 * Math.sin(s * 9.7) + 2.5 * Math.sin(s * 22.3 + 1.3);
      emberLight.intensity = 5.5 + 1.4 * Math.sin(s * 7.3);
      // 1.2.8: a straight column, almost no drift. SMOKE_COLUMN_A2: the column (above) carries it up - "ועשן המערכה, אפילו כל הרוחות
      // שבעולם באות ומנשבות בו — אין מזיזות אותו ממקומו" (Yoma 21a; "מתמר ועולה כמקל", written here until now, is the incense's - Yoma
      // 38a); the sprites rise thick over the pyre (the lowest 24 amot) into its foot
      const sday = smokeDay(), sg = 0.33 + 0.25 * sday;
      smokeColumn.position.set(PX, TOP + 1.2, PZ);
      { const u = smokeColumn.material.uniforms; u.uTime.value = s; u.uDay.value = sday; }
      for (let i = 0; i < smoke.length; i++) {
        const sp = smoke[i];
        const p = (s * 0.09 + i / smoke.length) % 1;
        sp.position.set(
          PX + Math.sin(s * 0.55 + i * 1.9 + p * 5) * (0.15 + p * 0.35),
          TOP + 1.6 + p * 24,
          PZ + Math.cos(s * 0.5 + i * 2.7 + p * 4) * (0.12 + p * 0.3)
        );
        const sc2 = 2.0 + p * 3.2;
        sp.scale.set(sc2, sc2, 1);
        sp.material.color.setRGB(sg, sg, sg);
        sp.material.opacity = 0.42 * Math.min(1, p / 0.06) * Math.pow(1 - p, 1.2);
      }
    });

    // 1.2.8 (the user: "לבית ראשון הוסף תוך ציון שלא מאומת"): THE RUBUVA - the window 1 x 1 in the west side of the ramp (Rambam Beit
    // HaBechirah 2:14, of the Second Temple's altar; Zevachim 62b "רבובה היתה"). No source places it in Solomon's altar - told on the label.
    {
      const darkMat = new MeshBasicMaterial({ color: 0x0f0c08 });
      const rx = ACX - 8 - 0.05, rz = ACZ + S / 2 + 14;   // the ramp is 16 wide (RW above); the window mid-way along it, near the ground
      H2.box(g, 0.1, 1.5, 1.5, M2.altarStone, rx, F + 0.15, rz);
      H2.box(g, 0.1, 1, 1, darkMat, rx - 0.04, F + 0.4, rz);
      // UNVERIFIED_S1 (scan 1, finding 17; the user's decision): no source found in Otzaria that speaks of the rubuva in the First Temple's
      // ramp (37 places of "רבובה", none of them of the First Temple) - "לא נמצא מקור ישיר לבית ראשון" instead of "לבית ראשון לא מאומת"
      ctx.labels.push({ text: "רבובה — חלון בכבש (רמב״ם ב, יד; לא נמצא מקור ישיר לבית ראשון)", x: rx - 2, y: F + 3.2, z: rz, size: 1.2 });
    }
    // --- 1.3.3 (the user: "הוספת את מדידת אמות המזבח לבית ראשון?"): THE ALTAR'S MEASURES DRAWN, as in the Second Temple plugin - a thin
    // frame round every step at its own height, its number of amot on a dark plate on all four sides (read from every side and from above),
    // by the reading of the row "מידות המזבח" (ctx.shared.altarYose): "chronicles" - the yesod 24, the wall up to the sovev 22, the body 20
    // (II Chr 4:1 "עשרים אמה ארכו ועשרים אמה רחבו"), and a height line, "ועשר אמות קומתו", with the yesod's 1 and the sovev's 6 (Middot 3:1
    // "עלה אמה וכנס אמה, זה היסוד... עלה חמש וכנס אמה. זה הסובב"); "yose" - 28, 26, 24, 22 ("מקום הקרנות אמה מזה ואמה מזה") and 20 ("מקום
    // הלוך רגלי הכהנים, אמה מזה ואמה מזה"), "עד שנמצא מקום המערכה עשרים על עשרים" (Middot 3:1; Rashi Zevachim 61b, book 2191 line 2952).
    // The frames stand where the model's surfaces are; the yesod's frame is its outline (on the east it runs one amah only - Tosafot 61b).
    // ctx.shared.altarMeasures = { on, get(), set(v), sync(), info, refs }; shown by the place "מידות המזבח — קווי האמות" and by the row,
    // 15 s (70-ui.js); the group is in g, so it moves with the altar's place (below), and its labels are pushed before the place's snapshot.
    {
      const measG = new Group();
      measG.name = "altar-measures";
      measG.visible = false;
      g.add(measG);
      ctx.layers.altarMeasures = measG;
      // MEAS_BEHIND_470 (as the Second Temple plugin - the user, 1.12.2026: "אני רוצה את הצבע של מידות המזבח... וגם את הסימונים, אבל רק
      // כשאני מסתכל מאחורה, לא מקדימה"): the lines and the plates only from behind the altar - its north, away from its ramp (the place looks
      // from the north-east) - and not while a demonstration runs; the switch (measG.visible) untouched - the wrapper sideG (layer altarMside)
      const sideG = new Group();
      measG.add(sideG);
      ctx.layers.altarMside = sideG;
      // strong colours: the court's floor is white marble and the altar light stone, so the Second Temple plugin's white and pale gold
      // did not show here (checked in a render); each step its own colour, the same in both readings
      const COL = [0x1e40af, 0x047857, 0xbe185d, 0x6d28d9, 0xc2410c];
      const amotTxt = (w) => w + (w === 1 ? " אמה" : w <= 10 ? " אמות" : " אמה");
      const READ = {
        chronicles: { w: [YO, MID, S], y: [F + 0.05, F + YS + 0.05, F + SVH + 0.05],
          what: ["היסוד", "הכותל שעד הסובב", "גוף המזבח — ״עשרים אמה ארכו ועשרים אמה רחבו״"] },
        yose: { w: [YY, YM, YT, YT - 2, YT - 4], y: [F + 0.05, F + YS + 0.05, F + SVH + 0.05, TOP + 0.08, TOP + 0.08],
          what: ["היסוד", "מעל היסוד — ״כונס ועולה״", "מעל הסובב", "מקום הקרנות — ״אמה מזה ואמה מזה״", "מקום המערכה — ״עשרים על עשרים״"] }
      };
      const INFO = {
        chronicles: "הפסוק: ״ויעש מזבח נחשת עשרים אמה ארכו ועשרים אמה רחבו ועשר אמות קומתו״ (דברי הימים ב ד, א).\nהשלמה מן המשנה — היסוד והסובב: ״עלה אמה וכנס אמה, זה היסוד... עלה חמש וכנס אמה. זה הסובב״ (מדות ג, א).\nרש״י: הם אינם ממעטים במידה שבפסוק — ״יסוד וסובב לא היו ממעטין בארכו ורחבו לפי שמקיפין ובולטין סביביו״ (זבחים נט:).\nבמודל, בשיטה זו: **גוף המזבח עשרים על עשרים, ועשר אמות גובהו**; לכן הכותל שעד הסובב עשרים ושתים, והיסוד עשרים וארבע. גובה היסוד אמה, והסובב שש אמות מן הרצפה. קו היסוד הוא מתארו: במזרח היסוד רק אמה אחת, בקרן הצפונית (תוספות זבחים סא:). בחירת מודל.",
        yose: "לשון המשנה (מדות ג, א): ״אמר רבי יוסי, מתחלה לא היה אלא שמנה ועשרים על שמנה ועשרים, כונס ועולה במדה זו, עד שנמצא מקום המערכה עשרים על עשרים״.\nרש״י (זבחים סא:): ״בתחילה בימי שלמה לא היה אלא כ״ח כונס ועולה יסוד וסובב ומקום קרנות ומקום הילוך עד שהיה מקום המערכה כ׳ על כ׳״.\n״במדה זו״ — כמידות שבמשנה: ״מקום הקרנות אמה מזה ואמה מזה... מקום הלוך רגלי הכהנים, אמה מזה ואמה מזה״.\nבמודל: **עשרים ושמונה היסוד**, עשרים ושש מעליו, עשרים וארבע מעל הסובב, עשרים ושתים בתוך מקום הקרנות, **ועשרים מקום המערכה** — העשרים שבפסוק. גובהו עשר אמות, כפסוק."
      };
      const REFS = [["דברי הימים ב ד, א", { book: 39, index: 57 }], ["מדות ג, א", { book: 89, index: 19 }], ["רש״י זבחים סא:", { book: 2191, index: 2952 }], ["רש״י זבחים נט:", { book: 2191, index: 2866 }]];   // QUOTES_Q: רש״י זבחים נט: 'יסוד וסובב לא היו ממעטין...' בשורה 2866 באוצריא (2871 = 'שפיר קא״ר יוסי')
      const subs = {};
      const RIM = ["#6f9bff", "#22c08a", "#f562a6", "#b08cff", "#ff9648"], STEPN = ["הבסיס", "מעל היסוד", "מעל הסובב", "בין הקרנות", "מקום המערכה"], MEASL = {};   // MEASURES_211
      for (const key of Object.keys(READ)) {
        const R = READ[key], grp = new Group();
        grp.visible = key === "chronicles";
        sideG.add(grp);   // MEAS_BEHIND_470 (measG.add until now)
        subs[key] = grp;
        ctx.layers["altarM_" + key] = grp;
        const W0 = R.w[0], n = R.w.length;
        R.w.forEach((w, i) => {
          const half = w / 2, y = R.y[i], th = i < 3 ? 0.4 : 0.35, o = half + th / 2;   // the whole line just outside the step's edge, seen
          const lm = new MeshBasicMaterial({ color: COL[i] });
          const bar = (bw, bd, x, z) => { const b = new Mesh(new BoxGeometry(bw, 0.06, bd), lm); b.position.set(x, y, z); b.userData.noPick = true; grp.add(b); };
          bar(w + 2 * th, th, ACX, ACZ - o); bar(w + 2 * th, th, ACX, ACZ + o);
          bar(th, w, ACX - o, ACZ); bar(th, w, ACX + o, ACZ);
          // MEASURES_211 (as the Second Temple plugin 2.0.2; the user, 15.11.2026, of this plugin's altar with a plate on every side
          // of every frame: "כך זה בכל הקריאות... איך פספסת את זה?"): ONE plate for each line - its number and the step's name, its rim
          // in the line's own colour - and the plates stand in a ladder beside the altar (measLayout, below). Until 1.4.3 the number
          // stood on all four sides of every frame.
          const rec = { text: amotTxt(w) + " (" + STEPN[i] + ")", x: ACX + half + 4, y: y + 1.5 + i * 1.6, z: ACZ - half - 4, size: 2.6, box: true, rim: RIM[i], onTop: true,
            layers: ["altarMeasures", "altarM_" + key, "altarMside"], title: R.what[i], info: INFO[key], refs: REFS };
          ctx.labels.push(rec);
          (MEASL[key] || (MEASL[key] = [])).push(rec);
        });
        // the height: a line up the north-east corner, outside the yesod, with its ticks at the yesod (1), the sovev (6) and the top (10)
        const hx = ACX + W0 / 2 + 2.6, hz = ACZ - W0 / 2 - 2.6;
        const hm = new MeshBasicMaterial({ color: 0x1e3a8a });
        const post = new Mesh(new BoxGeometry(0.3, AH, 0.3), hm);
        post.position.set(hx, F + AH / 2, hz); post.userData.noPick = true; grp.add(post);
        for (const [hy, txt, what] of [[YS, amotTxt(YS), "גובה היסוד"], [SVH, amotTxt(SVH), "הסובב — מן הרצפה"], [AH, amotTxt(AH), "קומתו — ״ועשר אמות קומתו״"]]) {
          const tick = new Mesh(new BoxGeometry(1.4, 0.16, 0.16), hm);
          tick.position.set(hx - 0.5, F + hy, hz); tick.userData.noPick = true; grp.add(tick);
          ctx.labels.push({ text: txt, x: hx + 1.4, y: F + hy + 0.5, z: hz - 1.0, size: 1.3, box: true, layers: ["altarMeasures", "altarM_" + key, "altarMside"], title: what, info: INFO[key], refs: REFS });   // MEASURES_211: 1.3 (2.2) - from the side view the post stands near the eye
        }
        const bot = new Mesh(new BoxGeometry(1.4, 0.16, 0.16), hm);
        bot.position.set(hx - 0.5, F + 0.06, hz); bot.userData.noPick = true; grp.add(bot);
      }
      // measLayout - MEAS_SCREEN_211 (the user, 15.11.2026, of the plates seen from above: "שים לב לבריחה של הכרטיסיות" - they stood at the
      // picture's foot, under the bar; and of the ladder beside the altar: "זה עדיף, רק יותר צמוד למזבח"): the plates of the reading that
      // shows stand in a ladder - the lowest step's at the bottom - set every frame IN THE PICTURE'S OWN MEASURES: close beside the altar's
      // outline on the right (on the left when the right has no room), its foot at the outline's foot, and always inside the part of the
      // picture that nothing covers - the places' panel, the card, the bar at the top and the row of buttons at the bottom (freeRect).
      // When the altar fills the picture the ladder stands at the free part's edge, over the altar's side.
      {
        const v0 = new Vector3(), v1 = new Vector3(), mR = new Vector3(), mU = new Vector3();
        let lg = null;
        const sprOf = (l) => {
          if (l.__spr && l.__spr.parent) return l.__spr;
          if (!lg) { try { lg = ctx.root.getObjectByName("labels") || (ctx.scene ? ctx.scene.getObjectByName("labels") : null); } catch (_) { lg = null; } }
          if (!lg) return null;
          for (const s of lg.children) if (s.userData && s.userData.label === l) { l.__spr = s; return s; }
          return null;
        };
        let fr = { x0: -0.97, x1: 0.97, y0: -0.97, y1: 0.97 }, frAt = -1e9, frameN = 0;
        const freeRect = () => {   // the free part of the picture, in the camera's own -1..1 (read now and then)
          frameN++;
          if (frameN - frAt < 20) return fr;
          frAt = frameN;
          let x0 = -1, x1 = 1, y0 = -1, y1 = 1;
          try {
            const el = ctx.renderer ? ctx.renderer.domElement : document.querySelector("canvas"), r = el.getBoundingClientRect();
            const nx = (px) => ((px - r.left) / Math.max(1, r.width)) * 2 - 1, ny = (py) => 1 - ((py - r.top) / Math.max(1, r.height)) * 2;
            const seen = (e) => {
              if (!e) return null;
              const cs = getComputedStyle(e);
              if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return null;
              const q = e.getBoundingClientRect();
              if (q.width < 20 || q.height < 12 || q.right <= r.left || q.left >= r.right || q.bottom <= r.top || q.top >= r.bottom) return null;
              return q;
            };
            for (const id of ["tm-xcard", "tm-panel"]) {   // the sides
              const q = seen(document.getElementById(id));
              if (!q || q.width > r.width * 0.7) continue;   // (a phone's sheet spans the width: not a side)
              if ((q.left + q.right) / 2 < r.left + r.width / 2) x0 = Math.max(x0, nx(q.right)); else x1 = Math.min(x1, nx(q.left));
            }
            const top = seen(document.querySelector("header.topbar"));
            if (top) y1 = Math.min(y1, ny(top.bottom));
            for (const id of ["tm-nav", "tm-compass", "tm-measure-out", "tm-reset-all"]) {   // the foot (RESET_FOOT_480: and "↺ חזרה למצב רגיל")
              const q = seen(document.getElementById(id));
              if (q && q.top > r.top + r.height * 0.5) y0 = Math.max(y0, ny(q.top));
            }
          } catch (_) {}
          x0 += 0.02; x1 -= 0.02; y0 += 0.03; y1 -= 0.03;
          if (x1 - x0 < 0.3) { x0 = -0.97; x1 = 0.97; }
          if (y1 - y0 < 0.3) { y0 = -0.97; y1 = 0.97; }
          fr = { x0, x1, y0, y1 };
          return fr;
        };
        ctx.animated.push(() => {
          if (!(measG.visible)) return;
          const cam = ctx.camera;
          if (!cam) return;
          { v0.set(ACX, F, ACZ); measG.localToWorld(v0); const zc0 = v0.z, back = sideG.visible ? cam.position.z < zc0 + 1 : cam.position.z < zc0 - 1;   // MEAS_BEHIND_470
            let demo = false; try { demo = (ctx.shared.demoStops || []).some((d) => d && typeof d.running === "function" && d.running()); } catch (_) {}
            const want = back && !demo; if (sideG.visible !== want) sideG.visible = want;
            if (!want) return; }
          let L = null, key = null, cx = 0, cz = 0;
          { key = (ctx.shared.altarYose && ctx.shared.altarYose.current) === "yose" ? "yose" : "chronicles"; if (subs[key] && subs[key].visible) L = MEASL[key]; }
          if (!L || !L.length) return;
          const S = L.map(sprOf);
          if (S.some((s) => !s)) return;
          // MEAS_NORTH_470 (as the Second Temple plugin - the user, 1.12.2026: "צריך להיות צמוד למזבח מצפונו שיראה איזה חלק הוא כל מידה
          // (תשאיר את זה כרטיס אחד כמו עכשיו רק תצמיד למזבח)"): the ladder one close column against the altar's NORTH face, from the base's
          // line up; until now beside the outline in the picture
          const W0 = READ[key].w[0];
          let h = 0; for (const s2 of S) if (s2.scale.y > h) h = s2.scale.y;
          const gap = 1.12 * h, Y = READ[key].y;
          // along the north face: its middle, or the nearest eighth of it that the places' panel and the card leave free (the west first)
          const R = freeRect();
          let xC = ACX;
          for (const k of [0, -1, -2, -3, 1, 2, 3]) {
            const x = ACX + (k * W0) / 8;
            v1.set(x, Y[Math.min(2, Y.length - 1)], ACZ - W0 / 2 - 0.35); measG.localToWorld(v1); v1.project(cam);
            if (v1.z > -1 && v1.z < 1 && v1.x > R.x0 + 0.12 && v1.x < R.x1 - 0.12) { xC = x; break; }
          }
          for (let i = 0; i < L.length; i++) {   // one close ladder, as it was, from the base's line up (the user: "מה כזה קשה לעשות כמו זה?")
            v1.set(xC, F + 0.15 + h / 2 + i * gap, ACZ - W0 / 2 - 0.35); measG.localToWorld(v1);
            S[i].position.copy(v1);
            L[i].x = v1.x; L[i].y = v1.y; L[i].z = v1.z;
          }
        });
      }
      ctx.shared.altarMeasures = {
        on: false,
        info: INFO.chronicles + "\n" + INFO.yose,
        refs: REFS,
        get() { return this.on; },
        set(v) { this.on = !!v; measG.visible = this.on; this.sync(); },
        sync() {
          const k = (ctx.shared.altarYose && ctx.shared.altarYose.current) === "yose" ? "yose" : "chronicles";
          for (const key of Object.keys(subs)) subs[key].visible = key === k;
        }
      };
    }
    // --- 1.3.3 (the user: "לסמן בלבד את מקום הלויים"): THE PLACE OF THE LEVITES, a marking on the floor only - no platform: II Chr 5:12
    // "והלוים המשררים... עמדים מזרח למזבח ועמהם כהנים למאה ועשרים מחצרים בחצצרות" (book 39, line 91), at the house's dedication; and
    // II Chr 35:15 "והמשררים בני אסף על מעמדם" - a station of their own. The Second Temple's דוכן (Middot 2:6) is not built here (30-courts.js:
    // "No דוכן"). The strip east of the altar - 8 deep, 28 wide, 4 amot from its east face - and its tint are model choices; in g, so it
    // moves with the altar's place; shown by the place "מקום הלויים המשוררים" for 15 s (ctx.shared.leviimPlace) ---
    {
      const lv = new Group();
      lv.name = "leviim-place";
      lv.visible = false;
      g.add(lv);
      ctx.layers.leviimPlace = lv;
      const X0 = ACX + S / 2 + 4, X1 = X0 + 8, Z0 = ACZ - 14, Z1 = ACZ + 14;
      const fill = new Mesh(new BoxGeometry(X1 - X0, 0.03, Z1 - Z0), new MeshBasicMaterial({ color: 0x2f6fd6, transparent: true, opacity: 0.3, depthWrite: false }));
      fill.position.set((X0 + X1) / 2, F + 0.03, (Z0 + Z1) / 2);
      fill.userData.noPick = true;
      fill.renderOrder = 2;
      lv.add(fill);
      const em = new MeshBasicMaterial({ color: 0x1e40af });
      for (const [w, d, x, z] of [[X1 - X0 + 0.4, 0.4, (X0 + X1) / 2, Z0], [X1 - X0 + 0.4, 0.4, (X0 + X1) / 2, Z1], [0.4, Z1 - Z0, X0, (Z0 + Z1) / 2], [0.4, Z1 - Z0, X1, (Z0 + Z1) / 2]]) {
        const b = new Mesh(new BoxGeometry(w, 0.06, d), em);
        b.position.set(x, F + 0.04, z);
        b.userData.noPick = true;
        lv.add(b);
      }
      const info = "הפסוק, בחנוכת הבית: ״והלוים המשררים לכלם לאסף להימן לידתון ולבניהם ולאחיהם מלבשים בוץ במצלתים ובנבלים וכנרות עמדים מזרח למזבח ועמהם כהנים למאה ועשרים מחצרים בחצצרות״ (דברי הימים ב ה, יב).\nובפסח של יאשיהו: ״והמשררים בני אסף על מעמדם״ (דברי הימים ב לה, טו).\nבמודל: **סימון על הרצפה בלבד, ממזרח למזבח**. הדוכן של בית שני (מידות ב, ו) אינו בנוי כאן. גודל השטח ומרחקו מן המזבח — בחירת מודל.";
      const refs = [["דברי הימים ב ה, יב", { book: 39, index: 91 }], ["דברי הימים ב לה, טו", { book: 39, index: 822 }]];
      ctx.labels.push({ text: "מקום הלויים המשוררים — ״עמדים מזרח למזבח״", x: (X0 + X1) / 2, y: F + 3.2, z: ACZ, size: 2.2, layer: "leviimPlace", info, refs });
      ctx.shared.leviimPlace = { on: false, info, refs, get() { return this.on; }, set(v) { this.on = !!v; lv.visible = this.on; } };
      ctx.shared.flyPoints.leviim = { pos: [X1 + 9, F + 22, ACZ + 27], target: [(X0 + X1) / 2 - 4, F + 1, ACZ - 1] };   // inside the court (its east wall x 91)
    }
    // --- 1.2.0 (the user): THE PLACE OF THE ALTAR in the court - the Tannaim's dispute (Yoma 16a; Zevachim 58b-59a, 63a). All agree the
    // ramp stood at the altar's south (Rav Huna from "ירך המזבח צפונה", R. Yehuda from "ומעלותיהו פנות קדים"); they differ where the altar
    // and its ramp stood in the court's 135 amot north to south: R. Eliezer b. Yaakov - "כוליה מזבח בדרום קאי" (so the Rambam rules);
    // R. Yose (R. Yose HaGelili, R. Elazar) - "כוליה מזבח בצפון קאי"; R. Yehuda - in the middle, half north and half south. The whole
    // group moves (the body, the yesod and sovev, the ramp and the small ramps, the shitin, the fire): "כוליה" = the body of 20 (model
    // choice): south = its north edge on the house's axis, north = its south edge on it, middle = centred (the 1.0.x model). The court's
    // slaughter place (30-courts.js) and the mechonot's route (45-vessels.js) stay. The labels and the fly points follow. ---
    {
      const S2 = CO2.ALTAR;
      const mine = ctx.labels.slice(altLabel0);
      const base = mine.map((l) => l.z);
      // 1.3.7: R. Tam's row - from the north-east, above (checked in renders, both readings): the north face against the house's axis
      // (drawn for 15 s by the row - the four amot show as the strip between the line and the altar), the east face, and the foot
      // of the south-east corner, where the south yesod ends or is not
      ctx.shared.flyPoints.mizbeachSE = { pos: [ACX + 37, F + 24, ACZ - 12], target: [ACX + 5, F + 1, ACZ + 2] };
      const FPK = ["mizbeach", "mizbeachSW", "mizbeachSE", "mizbeachRamps", "shitin", "mizbeachTop", "mizbeachMeasures", "sfalim", "leviim", "rampGap"];   // 1.3.3: the measures' view too
      const fp0 = {};
      for (const k of FPK) if (ctx.shared.flyPoints[k]) fp0[k] = { pos: ctx.shared.flyPoints[k].pos.slice(), target: ctx.shared.flyPoints[k].target.slice() };
      const PLACE = {
        title: "מקום המזבח בעזרה",
        current: "south",
        keys: ["south", "north", "middle"],
        dz: { south: S2 / 2, north: -S2 / 2, middle: 0 },
        names: {
          south: "רבי אליעזר בן יעקב — כולו בדרום",
          north: "רבי יוסי — כולו בצפון",
          middle: "רבי יהודה — באמצע העזרה"
        },
        info: {
          south: "בגמרא: ״כוליה מזבח בדרום קאי״ — המזבח והכבש עמדו כולם בחלק הדרומי של העזרה (וכן פסק הרמב״ם).\nבמודל: **גוף המזבח מתחיל בקו ציר הבית ונמשך דרומה**, והכבש ממנו הלאה לדרום; פתח ההיכל אינו חסום על ידי גוף המזבח.",
          north: "בגמרא: ״כוליה מזבח בצפון קאי״ — שיטת רבי יוסי (וכן רבי יוסי הגלילי ורבי אלעזר).\nבמודל: **המזבח בחצי הצפוני של העזרה**, והכבש נמשך ממנו לצד הדרום, אל מול פתח ההיכל.",
          middle: "רבי יהודה: המזבח היה ממוצע ועמד באמצע העזרה ממש — חציו בצפון וחציו בדרום.\nבמודל: **גוף המזבח והכבש בקו ישר כנגד פתח ההיכל**, וחוסמים את מראה הפתח."
        },
        lead: "מחלוקת התנאים במקום המזבח והכבש בעזרה (יומא טז., זבחים סג.).\nהמוסכם: הכבש עמד בצדו הדרומי של המזבח עצמו — כדדרש רב הונא מ״ירך המזבח צפונה״, וכדדרש רבי יהודה מ״ומעלותיהו פנות קדים״.\nהמחלוקת: היכן עמדו המזבח והכבש בתוך חלל העזרה, שרוחבה 135 אמות מצפון לדרום — באמצע, בצפון או בדרום. היא קובעת לא רק את מקום הכבש, אלא גם **אם גוף המזבח והכבש עמדו בקו ישר כנגד פתח ההיכל וחסמו את מראהו**.\nבמודל: ״כוליה״ = גוף המזבח (עשרים על עשרים); היסוד, הכבש, הכבשים הקטנים והשיתין זזים עמו (בחירת מודל).",
        refs: [["יומא טז.", ["P", 107, "טז."]], ["זבחים סג.", ["P", 130, "סג."]], ["זבחים נח:", ["P", 130, "נח:"]], ["רמב״ם בית הבחירה ה, יג", ["RB", 5, 13]]],
        get() { return this.current; },
        set(key) {
          if (!(key in this.dz)) return false;
          this.current = key;
          const dz = this.dz[key] + (this.extra || 0);   // 1.3.7: R. Tam's reading - four amot further south (ctx.shared.altarRTam, below)
          g.position.z = dz;
          g.updateMatrixWorld(true);
          let lg = null;
          try { lg = ctx.root.getObjectByName("labels"); } catch (_) {}
          mine.forEach((l, i) => {
            const oz = l.z;
            l.z = base[i] + dz;
            if (lg) for (const spr of lg.children) {
              if (spr.userData && spr.userData.label === l) { spr.position.z = l.z; break; }
              if (Math.abs(spr.position.x - l.x) < 1e-3 && Math.abs(spr.position.y - l.y) < 1e-3 && Math.abs(spr.position.z - oz) < 1e-3) { spr.position.z = l.z; break; }
            }
          });
          for (const k of FPK) if (fp0[k] && ctx.shared.flyPoints[k]) {
            const f = ctx.shared.flyPoints[k];
            f.pos = [fp0[k].pos[0], fp0[k].pos[1], fp0[k].pos[2] + dz];
            f.target = [fp0[k].target[0], fp0[k].target[1], fp0[k].target[2] + dz];
          }
          // 1.2.2: the mechona's demonstration stops beside the ramp - its route follows (45-vessels.js demo.rebuild)
          try { const m = ctx.shared.mechona; if (m && m.demo && typeof m.demo.rebuild === "function") m.demo.rebuild(); } catch (_) {}
          if (axis) axis.visible = false;
          return true;
        }
      };
      // 1.2.2 (the user: "שיהיה ברור איזה צד"): the house's axis drawn on the court - a bright strip from the ulam's front eastward, z = 0,
      // shown by the row "מקום המזבח" for 15 s with the far view (ctx.shared.altarAxis); the altar's body north / south of it is then plain
      // (a group registered as a label layer, so that its label shows only with the line; 1.5 wide - from the far view 0.5 was a hairline)
      const axis = new Group();
      axis.name = "altar-axis-line";
      axis.visible = false;
      const axl = new Mesh(new BoxGeometry(CO2.azE - CO2.xUlamE - 1, 0.1, 1.5), new MeshBasicMaterial({ color: 0xe39a1c, transparent: true, opacity: 1, depthWrite: false }));
      axl.position.set((CO2.xUlamE + CO2.azE) / 2, F + 0.08, 0);
      axl.userData.noPick = true;
      axl.renderOrder = 3;
      axis.add(axl);
      ctx.root.add(axis);
      ctx.layers.altarAxis = axis;
      ctx.labels.push({ text: "קו ציר הבית — כנגד פתח ההיכל", x: (CO2.xUlamE + CO2.azE) / 2 + 12, y: F + 2.2, z: 0, size: 2.4, layer: "altarAxis" });
      ctx.shared.altarAxis = { get: () => axis.visible, set: (on) => { axis.visible = !!on; } };
      ctx.shared.altarPlace = PLACE;
      PLACE.set("south");   // the user: the default - in the south, as the Rambam rules
      // 1.3.7: R. TAM'S READING OF THE YESOD AND OF THE ALTAR'S PLACE (RTM, above) - the row "יסוד המזבח בדרום — ומקום המזבח" (70-ui.js)
      ctx.shared.altarRTam = {
        current: "tosafot", keys: ["tosafot", "rtam"],
        get() { return this.current; },
        set(k) {
          if (k !== "tosafot" && k !== "rtam") return this.current;
          this.current = k;
          RTM.on = k === "rtam";
          PLACE.extra = RTM.on ? 4 : 0;
          if (ctx.shared.rampGap) ctx.shared.rampGap.set(ctx.shared.rampGap.mode); else RTM.sync();
          PLACE.set(PLACE.current);
          return this.current;
        }
      };
    }
  }
