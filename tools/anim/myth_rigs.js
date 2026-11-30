// myth_rigs.js - Dark Myth rigs (ep erysichthon). Loaded after rigs.js, before stage.js. Same flat-vector / no-outline look as the Kenji human rig.
// kinds: eryx (variant 0/1/2 = fat / hollow / skeletal king), demeter, dryad (bust), oread, daughter, famine (Limos) | oak (v0 sacred oak, v1 sprout) | chariot (oread's dragon car) | beast (v0 horse, v1 bird, v2 deer; silhouettes)
// Local origin = feet, +x = facing, y up = negative. Angles for limbs: degrees from straight down, + = toward facing, 180 = up. Markers (rig.mk): head eye mouth hand body (+ oak: cut face / sprout: leaf dew).
(function (G) {
  const { $, joint, poly, ell, limb, rgb, clamp, lerp, EASE, newRig, f2, mkFace, applyFace, legPh, env, shiv, K } = G;
  const MK = (rig, p, list) => { rig.mk = rig.mk || {}; for (const [n, q, x, y] of list) rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, q || p); };
  // ------------------------------------------------------------------ per-kind configs: palette + garment/hair drawers
  const SK = { eryx: [[226, 176, 140], [210, 170, 138], [186, 176, 152]], };
  const CFG = {
    eryx: (v) => ({ sk: rgb(...SK.eryx[v]), skd: rgb(...SK.eryx[v].map((c) => c * 0.82)), iris: rgb(70, 44, 30), hair: rgb(34, 24, 24), hairl: rgb(96, 84, 80), lash: rgb(24, 16, 16), lip: v === 2 ? rgb(130, 96, 92) : rgb(168, 92, 84),
      th: [1, 0.84, 0.56][v], tw: [66, 56, 36][v], robe: [rgb(96, 36, 72), rgb(78, 34, 58), rgb(66, 58, 62)][v], robed: [rgb(62, 22, 50), rgb(54, 22, 40), rgb(44, 38, 44)][v], trim: [rgb(214, 172, 70), rgb(160, 130, 60), rgb(110, 100, 90)][v], rw: [74, 84, 110][v], hem: 70, age: v, legc: rgb(46, 32, 40) }),
    demeter: () => ({ sk: rgb(214, 176, 140), skd: rgb(176, 140, 112), iris: rgb(218, 176, 60), hair: rgb(122, 82, 40), hairl: rgb(190, 146, 70), lash: rgb(60, 36, 20), lip: rgb(160, 92, 74), th: 1, tw: 56, robe: rgb(190, 148, 56), robed: rgb(138, 104, 36), trim: rgb(236, 206, 112), rw: 74, hem: 8, legc: rgb(138, 104, 36), age: 0 }),
    dryad: () => ({ sk: rgb(196, 214, 190), skd: rgb(140, 170, 140), iris: rgb(150, 200, 170), hair: rgb(12, 14, 16), hairl: rgb(40, 52, 50), lash: rgb(14, 20, 20), lip: rgb(120, 150, 130), th: 0.9, tw: 50, robe: rgb(14, 18, 20), robed: rgb(8, 10, 12), trim: rgb(70, 90, 80), rw: 78, hem: 8, legc: rgb(14, 18, 20), age: 0 }),
    oread: () => ({ sk: rgb(222, 188, 160), skd: rgb(186, 150, 124), iris: rgb(70, 110, 120), hair: rgb(58, 40, 38), hairl: rgb(120, 96, 88), lash: rgb(30, 20, 20), lip: rgb(170, 100, 96), th: 0.92, tw: 46, robe: rgb(150, 178, 190), robed: rgb(104, 130, 146), trim: rgb(226, 232, 238), rw: 54, hem: 190, legc: rgb(222, 188, 160), bare: true, age: 0 }),
    daughter: () => ({ sk: rgb(238, 200, 172), skd: rgb(200, 160, 136), iris: rgb(74, 56, 44), hair: rgb(84, 52, 34), hairl: rgb(140, 98, 66), lash: rgb(40, 26, 20), lip: rgb(184, 104, 104), th: 0.88, tw: 44, robe: rgb(214, 208, 190), robed: rgb(168, 160, 142), trim: rgb(176, 120, 96), rw: 52, hem: 40, legc: rgb(214, 208, 190), age: 0 }),
    // ---- Norse (ep odin-aun): aun v0..3 = 4 stages of the old king (60 / bent+white / thin in bed / skin+bones), odin (wide-brim hat, grey-blue cloak, one ice-blue eye, 2 ravens), egil (teen), folk (silhouette people / monk)
    aun: (v) => ({ sk: rgb(...[[214, 168, 136], [206, 170, 146], [196, 174, 156], [188, 176, 160]][v]), skd: rgb(...[[214, 168, 136], [206, 170, 146], [196, 174, 156], [188, 176, 160]][v].map((c) => c * 0.8)), iris: rgb(...[[84, 70, 60], [110, 110, 110], [150, 150, 150], [170, 176, 180]][v]), hair: rgb(...[[96, 88, 84], [196, 194, 190], [220, 218, 214], [224, 222, 218]][v]), hairl: rgb(160, 156, 150), lash: rgb(44, 36, 34), lip: rgb(...[[150, 84, 78], [150, 100, 96], [150, 116, 112], [150, 124, 120]][v]),
      th: [1, 0.9, 0.62, 0.46][v], tw: [64, 56, 40, 32][v], robe: [rgb(92, 40, 36), rgb(78, 42, 40), rgb(206, 198, 178), rgb(206, 200, 184)][v], robed: [rgb(60, 24, 24), rgb(52, 26, 26), rgb(160, 152, 134), rgb(160, 154, 138)][v], trim: [rgb(190, 184, 172), rgb(150, 146, 138), rgb(170, 162, 146), rgb(170, 164, 150)][v], rw: [72, 70, 56, 46][v], hem: v < 2 ? 70 : 60, legc: rgb(54, 42, 38), age: 1, thin: v >= 2, v }),
    odin: () => ({ sk: rgb(196, 168, 146), skd: rgb(150, 124, 108), iris: rgb(143, 179, 217), hair: rgb(158, 160, 164), hairl: rgb(200, 202, 206), lash: rgb(30, 28, 32), lip: rgb(120, 84, 80), th: 1.04, tw: 62, robe: rgb(70, 88, 106), robed: rgb(44, 58, 74), trim: rgb(120, 140, 156), rw: 82, hem: 8, legc: rgb(34, 40, 52), age: 1 }),
    egil: () => ({ sk: rgb(232, 196, 166), skd: rgb(196, 156, 130), iris: rgb(86, 110, 126), hair: rgb(122, 86, 52), hairl: rgb(170, 126, 80), lash: rgb(50, 36, 28), lip: rgb(184, 104, 100), th: 0.8, tw: 44, robe: rgb(86, 100, 86), robed: rgb(56, 68, 58), trim: rgb(150, 126, 84), rw: 58, hem: 96, legc: rgb(70, 56, 46), age: 0 }),
    folk: (v) => ({ sk: rgb(176, 148, 126), skd: rgb(130, 106, 90), iris: rgb(60, 50, 44), hair: rgb(44, 36, 32), hairl: rgb(90, 76, 64), lash: rgb(24, 20, 20), lip: rgb(130, 84, 80), th: 0.96, tw: 56, robe: v === 1 ? rgb(70, 54, 42) : rgb(50, 52, 60), robed: v === 1 ? rgb(46, 34, 26) : rgb(32, 34, 40), trim: rgb(90, 84, 76), rw: v === 1 ? 74 : 62, hem: v === 1 ? 20 : 110, legc: rgb(34, 30, 30), age: v === 1 ? 1 : 0, v }),
    famine: () => ({ sk: rgb(143, 163, 168), skd: rgb(100, 120, 126), iris: rgb(210, 232, 228), hair: rgb(42, 52, 56), hairl: rgb(104, 124, 128), lash: rgb(20, 28, 30), lip: rgb(96, 112, 116), th: 0.5, tw: 30, robe: rgb(86, 98, 100), robed: rgb(56, 66, 70), trim: rgb(143, 163, 168), rw: 44, hem: 130, legc: rgb(143, 163, 168), bare: true, age: 1, thin: true }),
  };
  // ------------------------------------------------------------------ the humanoid builder
  function buildMyth(kind, v = 0) {
    const C = CFG[kind](v), rig = newRig(), root = $('g'), lift = $('g', {}, root);
    const body = joint(lift, 0, -290); rig.body = body; const B = body.c, th = C.th, bare = !!C.bare;
    const leg = (hx) => { const t = joint(B, hx, -290); limb(t.c, [hx, -290], [hx, -150], 44 * th, 34 * th, C.legc); const sh = joint(t.c, hx, -150); limb(sh.c, [hx, -150], [hx, -22], 34 * th, 24 * th, C.legc); if (C.thin) { ell(t.c, hx, -150, 15, 15, C.sk); } poly(sh.c, [[hx - 12, -30], [hx + 14, -30], [hx + 44, -12], [hx + 44, 0], [hx - 16, 0]], bare ? C.sk : rgb(40, 30, 28)); return { th: t, sh }; };
    rig.lB = leg(-22); rig.lF = leg(22);
    const sleeveC = (far) => (bare ? (far ? C.skd : C.sk) : (far ? C.robed : C.robe));
    const arm = (sx, far) => { const up = joint(B, sx, -474); limb(up.c, [sx, -474], [sx, -362], 38 * th, 31 * th, sleeveC(far)); const fo = joint(up.c, sx, -362); limb(fo.c, [sx, -362], [sx, -258], 31 * th, 24 * th, (bare || kind === 'eryx' || kind === 'demeter' || kind === 'aun' || kind === 'odin' || kind === 'egil') ? (far ? C.skd : C.sk) : sleeveC(far));
      if (C.thin) { ell(up.c, sx, -362, 15, 15, far ? C.skd : C.sk); ell(up.c, sx, -474, 15, 15, far ? C.skd : C.sk); }
      if (kind === 'eryx' || kind === 'demeter' || kind === 'daughter' || kind === 'aun' || kind === 'odin' || kind === 'egil') poly(fo.c, [[sx - 20 * th, -372], [sx + 20 * th, -372], [sx + 17 * th, -330], [sx - 17 * th, -330]], sleeveC(far)); ell(fo.c, sx, -246, 14 * (C.thin ? 0.9 : 1), 17, far ? C.skd : C.sk); if (C.thin) for (const dx of [-8, 0, 8]) poly(fo.c, [[sx + dx - 2.4, -240], [sx + dx + 2.4, -240], [sx + dx * 1.3, -206]], far ? C.skd : C.sk); return { up, fo, sx }; };
    rig.aL = arm(-58, true);
    // skirt / robe / torso
    const rwH = C.rw, hem = C.hem, tw = C.tw, longd = hem < 100 || kind === 'famine' || kind === 'oread';
    rig.skirt = joint(B, 0, -320); const SKt = rig.skirt.c;
    if (kind === 'oread') { poly(SKt, [[-48, -330], [48, -330], [70, -150], [-70, -150]], C.robe); poly(SKt, [[-48, -330], [-8, -330], [-20, -150], [-70, -150]], C.robed, { opacity: 0.5 }); poly(SKt, [[-70, -150], [-34, -176], [-8, -150], [20, -182], [50, -150], [70, -152], [60, -130], [34, -156], [4, -128], [-28, -154], [-60, -128]], C.trim, { opacity: 0.8 }); }
    else if (kind === 'famine') { poly(SKt, [[-40, -330], [40, -330], [56, -190], [34, -170], [18, -196], [0, -160], [-18, -198], [-34, -166], [-56, -192]], C.robe); poly(SKt, [[-40, -330], [-8, -330], [-20, -200], [-56, -192]], C.robed, { opacity: 0.55 }); }
    else { const w = rwH * (kind === 'eryx' ? 1 : 0.95), hw = w + (kind === 'eryx' && v === 2 ? 10 : 20); poly(SKt, [[-w * 0.7, -330], [w * 0.7, -330], [hw, -hem], [-hw, -hem]], C.robe); poly(SKt, [[-w * 0.7, -330], [-w * 0.15, -330], [-hw * 0.5, -hem], [-hw, -hem]], C.robed, { opacity: 0.5 }); poly(SKt, [[-hw, -hem], [hw, -hem], [hw, -hem + 16], [-hw, -hem + 16]], C.trim, { opacity: 0.85 });
      for (const fx of [-0.55, -0.1, 0.35]) poly(SKt, [[fx * w * 0.6 - 3, -320], [fx * w * 0.6 + 3, -320], [fx * hw + 5, -hem], [fx * hw - 5, -hem]], C.robed, { opacity: 0.4 });
      if (kind === 'eryx' && v === 2) for (const fx of [-0.8, 0.3, 0.85]) poly(SKt, [[fx * hw - 8, -hem], [fx * hw + 8, -hem], [fx * hw + 2, -hem + 36], [fx * hw - 12, -hem + 22]], C.robe); }   // ragged hem on the starving king's too-big robe
    rig.front = $('g', {}, B), rig.backC = $('g', {}, B); const Fr = rig.front;
    if (kind === 'oread') { poly(Fr, [[-46, -500], [46, -500], [40, -330], [-40, -330]], C.robe); poly(Fr, [[-46, -500], [-10, -500], [-18, -330], [-40, -330]], C.robed, { opacity: 0.5 }); poly(Fr, [[-18, -504], [18, -504], [0, -470]], C.sk); poly(Fr, [[-46, -500], [-14, -504], [-22, -480]], C.trim); poly(Fr, [[46, -500], [14, -504], [22, -480]], C.trim); poly(Fr, [[-40, -380], [40, -380], [40, -368], [-40, -368]], C.trim, { opacity: 0.9 }); }
    else if (kind === 'famine') { poly(Fr, [[-34, -504], [34, -504], [28, -420], [26, -330], [-26, -330], [-30, -420]], C.sk); for (let i = 0; i < 5; i++) { poly(Fr, [[-26 + i * 1.5, -478 + i * 17], [26 - i * 1.5, -478 + i * 17], [27 - i * 1.5, -473 + i * 17], [-27 + i * 1.5, -473 + i * 17]], C.skd, { opacity: 0.85 }); } poly(Fr, [[-34, -504], [-8, -504], [-12, -330], [-26, -330], [-30, -420]], C.skd, { opacity: 0.45 }); poly(Fr, [[-34, -340], [-24, -352], [-18, -332]], C.sk); ell(Fr, -22, -338, 13, 11, C.sk); ell(Fr, 22, -338, 13, 11, C.sk); poly(Fr, [[-40, -500], [40, -500], [20, -480], [-20, -480]], C.skd, { opacity: 0.5 }); }
    else { const tt = tw; poly(Fr, [[-tt, -498], [tt, -498], [tt * 0.84, -330], [-tt * 0.84, -330]], C.robe); poly(Fr, [[-tt, -498], [-tt * 0.3, -498], [-tt * 0.3, -330], [-tt * 0.84, -330]], C.robed, { opacity: 0.45 }); poly(Fr, [[-18, -506], [18, -506], [0, -450]], C.sk);   // V neckline
      if (kind === 'eryx') { poly(Fr, [[-tt, -498], [-18, -506], [-6, -490], [-tt * 0.8, -480]], C.trim, { opacity: 0.9 }); poly(Fr, [[tt, -498], [18, -506], [6, -490], [tt * 0.8, -480]], C.trim, { opacity: 0.9 }); poly(Fr, [[-tt * 0.84, -342], [tt * 0.84, -342], [tt * 0.86, -330], [-tt * 0.86, -330]], C.trim);
        if (v === 2) for (let i = 0; i < 3; i++) poly(Fr, [[-12, -488 + i * 10], [12, -488 + i * 10], [10, -485 + i * 10], [-10, -485 + i * 10]], C.skd); } }
    poly(rig.backC, [[-C.tw, -498], [C.tw, -498], [C.tw * 0.84, -330], [-C.tw * 0.84, -330]], C.robe); rig.backC.setAttribute('display', 'none');
    if (kind === 'famine') { poly(rig.backC, [[-34, -504], [34, -504], [28, -330], [-28, -330]], C.sk); for (let i = 0; i < 6; i++) ell(rig.backC, 0, -490 + i * 22, 5, 4, C.skd); }   // spine knuckles
    rig.aR = arm(58, false);
    if (kind === 'aun') { ell(rig.aR.fo.c, 52, -238, 5.2, 7, rgb(230, 190, 70)); ell(rig.aR.fo.c, 52, -238, 2.6, 3.6, rgb(24, 20, 18));      // signet ring
      rig.horn = $('g', {}, rig.aR.fo.c); poly(rig.horn, [[48, -300], [66, -300], [70, -250], [74, -170], [38, -170], [46, -240]], rgb(214, 200, 170)); poly(rig.horn, [[48, -300], [58, -300], [58, -170], [38, -170], [46, -240]], rgb(170, 154, 120), { opacity: 0.5 });
      poly(rig.horn, [[44, -310], [56, -330], [62, -300]], rgb(60, 50, 40)); poly(rig.horn, [[38, -176], [74, -176], [74, -164], [38, -164]], rgb(190, 150, 60)); ell(rig.horn, 56, -168, 18, 5, rgb(250, 250, 244)); rig.horn.setAttribute('display', 'none'); }
    if (kind === 'odin') { rig.rav = [-1, 1].map((s) => { const j = joint(B, s * 60, -512), g = j.c; ell(g, s * 60, -522, 28, 17, rgb(14, 14, 20)); poly(g, [[s * 60 - 26 * s, -520], [s * 60 - 62 * s, -498], [s * 60 - 18 * s, -508]], rgb(10, 10, 14)); poly(g, [[s * 60 - 14, -526], [s * 60 + 14, -526], [s * 60, -516]], rgb(40, 44, 58), { opacity: 0.55 });
        const hj = joint(g, s * 60 + s * 20, -532); ell(hj.c, s * 60 + s * 26, -542, 11, 10, rgb(14, 14, 20)); poly(hj.c, [[s * 60 + s * 34, -546], [s * 60 + s * 52, -540], [s * 60 + s * 34, -537]], rgb(46, 46, 52)); ell(hj.c, s * 60 + s * 29, -545, 2.4, 2.4, rgb(143, 179, 217)); return { j, hj, s }; }); }
    // weapons held by the near hand
    if (kind === 'eryx') { rig.axeJ = joint(rig.aR.fo.c, 58, -246); const A = rig.axeJ.c; poly(A, [[54, -240], [62, -240], [62, -520], [54, -520]], rgb(70, 46, 30)); poly(A, [[62, -516], [128, -540], [130, -470], [62, -480]], rgb(150, 160, 172)); poly(A, [[110, -538], [132, -532], [134, -472], [112, -474]], rgb(218, 226, 236)); rig.axeJ.g.setAttribute('display', 'none'); }
    // neck + head
    const hd = joint(B, 0, -500); rig.head = hd; const H = hd.c, hy = -552;
    poly(H, [[-14 * (C.thin ? 0.7 : 1), -512], [14 * (C.thin ? 0.7 : 1), -512], [16, -480], [-16, -480]], C.sk);
    // hair behind the head
    rig.hairJ = joint(H, 0, hy - 10); const HJ = rig.hairJ.c;
    if (kind === 'oread') poly(HJ, [[-30, hy - 30], [20, hy - 50], [-40, hy + 10], [-130, hy + 40], [-210, hy + 100], [-160, hy + 20], [-110, hy - 20], [-60, hy - 40]], C.hair);
    else if (kind === 'daughter') poly(HJ, [[-44, hy - 30], [44, hy - 30], [52, hy + 90], [30, hy + 120], [-30, hy + 120], [-52, hy + 90]], C.hair);
    else if (kind === 'demeter') poly(HJ, [[-48, hy - 30], [48, hy - 30], [56, hy + 130], [-56, hy + 130]], C.hair);
    else if (kind === 'famine') { poly(HJ, [[-52, hy - 20], [-10, hy - 70], [52, hy - 30], [78, hy + 40], [60, hy + 160], [30, hy + 100], [10, hy + 190], [-20, hy + 110], [-50, hy + 180], [-70, hy + 60], [-66, hy - 6]], C.hair); for (const [x, y, l] of [[-60, 40, 60], [-30, 80, 90], [20, 90, 100], [60, 60, 80]]) poly(HJ, [[x - 7, hy + y], [x + 7, hy + y], [x + 2, hy + y + l]], C.hair); }
    else if (kind === 'dryad') poly(HJ, [[-48, hy - 30], [48, hy - 30], [58, hy + 140], [-58, hy + 140]], C.hair);
    else if (kind === 'eryx') { }
    else if (kind === 'aun' || kind === 'odin') { const bl = kind === 'odin' ? 190 : [120, 96, 40, 8][v], bc = kind === 'odin' ? rgb(150, 152, 158) : [rgb(110, 102, 98), rgb(204, 202, 198), rgb(226, 224, 220), rgb(226, 224, 220)][v]; poly(HJ, [[-44, hy + 20], [44, hy + 20], [50, hy + 70], [26, hy + 60 + bl * 0.6], [0, hy + 60 + bl], [-26, hy + 60 + bl * 0.6], [-50, hy + 70]], bc); poly(HJ, [[-44, hy + 20], [-10, hy + 40], [-26, hy + 60 + bl * 0.6], [-50, hy + 70]], rgb(0, 0, 0), { opacity: 0.12 }); if (kind === 'odin') poly(HJ, [[-52, hy - 20], [52, hy - 20], [60, hy + 110], [-60, hy + 110]], rgb(150, 152, 158)); }
    else if (kind === 'folk' && v === 1) poly(HJ, [[-56, hy - 30], [56, hy - 30], [66, hy + 120], [-66, hy + 120]], C.robe);
    // ears
    ell(H, -46, hy + 4, 7, 12, C.skd); ell(H, 46, hy + 4, 7, 12, C.skd);
    rig.hairBack = ell(H, 0, hy - 4, 50, 54, C.hair);
    const extra = (Ft) => {
      rig.voidE = []; rig.glowE = [];
      if (kind === 'eryx' && v > 0) { const k = v === 1 ? 0.5 : 0.95; for (const s of [-1, 1]) { poly(Ft, [[s * 36, hy + 8], [s * 24, hy + 26], [s * 10, hy + 54], [s * 6, hy + 30], [s * 22, hy + 12]], C.skd, { opacity: 0.8 * k }); ell(Ft, s * 18, hy + 4, 17, 13, rgb(60, 38, 40), { opacity: 0.45 * k }); } if (v === 2) { poly(Ft, [[-30, hy + 36], [30, hy + 36], [24, hy + 58], [0, hy + 66], [-24, hy + 58]], C.skd, { opacity: 0.35 }); for (const s of [-1, 1]) poly(Ft, [[s * 34, hy - 6], [s * 42, hy + 10], [s * 30, hy + 40], [s * 26, hy + 18]], rgb(40, 28, 30), { opacity: 0.3 }); } }
      if (kind === 'eryx' && v === 0) { for (const s of [-1, 1]) ell(Ft, s * 30, hy + 34, 16, 14, rgb(240, 150, 128), { opacity: 0.2 }); }
      if (kind === 'famine') { for (const s of [-1, 1]) { poly(Ft, [[s * 38, hy + 4], [s * 26, hy + 26], [s * 8, hy + 56], [s * 4, hy + 30], [s * 24, hy + 10]], C.skd, { opacity: 0.85 }); rig.voidE.push(ell(Ft, s * 18, hy + 3, 17, 15, rgb(4, 8, 10), { opacity: 0 })); rig.glowE.push(ell(Ft, s * 18, hy + 3, 3.4, 3.4, rgb(210, 240, 230), { opacity: 0 })); } }
      if (kind === 'demeter' || kind === 'dryad') for (const s of [-1, 1]) rig.glowE.push(ell(Ft, s * 18, hy + 2, 7, 5, kind === 'demeter' ? rgb(255, 214, 90) : rgb(170, 240, 200), { opacity: 0 }));
      if (kind === 'odin') { ell(Ft, -18, hy + 2, 14, 11, rgb(6, 6, 10)); poly(Ft, [[-30, hy - 14], [-6, hy + 18], [-3, hy + 15], [-27, hy - 17]], rgb(110, 84, 78), { opacity: 0.8 }); rig.glowE.push(ell(Ft, 18, hy + 2, 14, 10, rgb(170, 214, 255), { opacity: 0 })); }
      if (kind === 'aun') { rig.milk = $('g', { opacity: 0 }, Ft); poly(rig.milk, [[-16, hy + 42], [-2, hy + 42], [6, hy + 70], [4, hy + 100], [-6, hy + 118], [-18, hy + 104], [-22, hy + 70]], rgb(250, 247, 238)); poly(rig.milk, [[-16, hy + 42], [-10, hy + 42], [-12, hy + 108], [-18, hy + 104], [-22, hy + 70]], rgb(214, 210, 200), { opacity: 0.55 }); ell(rig.milk, -10, hy + 120, 9, 11, rgb(250, 247, 238)); ell(rig.milk, -12, hy + 94, 22, 14, rgb(250, 247, 238), { opacity: 0.8 }); for (const s of [-1, 1]) rig.glowE.push(ell(Ft, s * 18, hy + 6, 9, 3.4, rgb(240, 248, 255), { opacity: 0 })); }   // milk from the horn; tear sheen
      if (kind === 'egil') for (const s of [-1, 1]) rig.glowE.push(ell(Ft, s * 18, hy + 7, 9, 3.4, rgb(250, 250, 255), { opacity: 0 }));
      if (kind === 'daughter') for (const s of [-1, 1]) rig.glowE.push(ell(Ft, s * 18, hy + 7, 9, 3.6, rgb(250, 250, 255), { opacity: 0 }));   // tear-wet sheen
    };
    rig.face = mkFace(H, hy, { skin: C.sk, skind: C.skd, iris: C.iris, lash: C.lash, brow: C.hair, lip: C.lip, age: C.age ? 1 : 0, extra });
    // hair / headwear over the face
    if (kind === 'eryx') { poly(H, [[-50, hy - 4], [-46, hy - 40], [-20, hy - 64], [10, hy - 66], [40, hy - 52], [50, hy - 18], [48, hy + 2], [40, hy - 20], [24, hy - 36], [0, hy - 40], [-22, hy - 34], [-40, hy - 18], [-42, hy + 4]], v === 2 ? rgb(120, 114, 108) : C.hair); if (v < 2) poly(H, [[-16, hy - 64], [18, hy - 62], [8, hy - 44], [-10, hy - 44]], C.hairl, { opacity: 0.5 });
      rig.crown = $('g', {}, H); poly(rig.crown, [[-40, hy - 44], [40, hy - 44], [44, hy - 62], [30, hy - 52], [20, hy - 70], [8, hy - 54], [0, hy - 74], [-8, hy - 54], [-20, hy - 70], [-30, hy - 52], [-44, hy - 62]], C.trim); poly(rig.crown, [[-40, hy - 44], [40, hy - 44], [40, hy - 36], [-40, hy - 36]], rgb(236, 196, 90)); if (v === 2) rig.crown.setAttribute('display', 'none'); }
    if (kind === 'aun') { const hc = C.hair, vv = v; poly(H, vv === 3 ? [[-34, hy - 28], [-20, hy - 36], [-6, hy - 30], [-26, hy - 22]] : [[-50, hy + 6], [-48, hy - 38], [-20, hy - 60], [14, hy - 60], [44, hy - 44], [50, hy + 4], [42, hy - 22], [24, hy - 34], [-8, hy - 38], [-30, hy - 28], [-42, hy - 8]], hc);
      if (vv === 3) poly(H, [[18, hy - 32], [30, hy - 36], [40, hy - 22], [28, hy - 24]], hc, { opacity: 0.8 });
      if (vv < 2) { poly(H, [[-22, hy + 30], [-8, hy + 28], [0, hy + 32], [8, hy + 28], [22, hy + 30], [26, hy + 36], [0, hy + 34], [-26, hy + 36]], hc, { opacity: 0.95 }); poly(H, [[-46, hy + 6], [-34, hy + 10], [-36, hy + 36], [-44, hy + 40]], hc, { opacity: 0.9 }); poly(H, [[46, hy + 6], [34, hy + 10], [36, hy + 36], [44, hy + 40]], hc, { opacity: 0.9 }); }
      if (vv === 0) { rig.crown = $('g', {}, H); poly(rig.crown, [[-44, hy - 32], [44, hy - 32], [44, hy - 22], [-44, hy - 22]], rgb(214, 172, 70)); for (const x of [-30, -10, 10, 30]) poly(rig.crown, [[x - 6, hy - 32], [x, hy - 48], [x + 6, hy - 32]], rgb(214, 172, 70)); } }
    if (kind === 'odin') { rig.hat = $('g', {}, H); const HT = rig.hat; poly(HT, [[-44, hy - 24], [-38, hy - 70], [-14, hy - 100], [24, hy - 98], [46, hy - 66], [48, hy - 24]], rgb(36, 44, 58)); poly(HT, [[-44, hy - 24], [-38, hy - 70], [-14, hy - 100], [-6, hy - 70], [-20, hy - 24]], rgb(20, 26, 36), { opacity: 0.6 }); poly(HT, [[-46, hy - 28], [48, hy - 28], [48, hy - 36], [-46, hy - 36]], rgb(18, 22, 30));
      poly(HT, [[-120, hy - 18], [-60, hy - 34], [60, hy - 34], [124, hy - 18], [60, hy - 6], [-60, hy - 6]], rgb(28, 34, 46)); poly(HT, [[-120, hy - 18], [-60, hy - 34], [-60, hy - 20], [-110, hy - 14]], rgb(14, 18, 26), { opacity: 0.6 });
      poly(H, [[-48, hy - 6], [48, hy - 6], [50, hy + 12], [-50, hy + 12]], rgb(8, 10, 16), { opacity: 0.42 });
      poly(H, [[-24, hy + 28], [-8, hy + 26], [0, hy + 30], [8, hy + 26], [24, hy + 28], [28, hy + 36], [0, hy + 34], [-28, hy + 36]], rgb(168, 170, 176), { opacity: 0.95 }); poly(H, [[-46, hy + 4], [-34, hy + 8], [-36, hy + 40], [-46, hy + 44]], rgb(160, 162, 168)); poly(H, [[46, hy + 4], [34, hy + 8], [36, hy + 40], [46, hy + 44]], rgb(160, 162, 168)); }
    if (kind === 'egil') { poly(H, [[-50, hy + 10], [-48, hy - 40], [-20, hy - 62], [14, hy - 62], [46, hy - 44], [52, hy + 6], [44, hy - 16], [24, hy - 34], [-6, hy - 38], [-30, hy - 26], [-42, hy - 6]], C.hair); poly(H, [[-16, hy - 62], [18, hy - 60], [6, hy - 40], [-10, hy - 40]], C.hairl, { opacity: 0.5 }); }
    if (kind === 'folk') { if (v === 1) { poly(H, [[-56, hy + 20], [-54, hy - 44], [-24, hy - 72], [22, hy - 72], [54, hy - 44], [56, hy + 20], [44, hy - 6], [30, hy - 40], [0, hy - 48], [-30, hy - 40], [-44, hy - 6]], C.robe); poly(H, [[-44, hy - 4], [44, hy - 4], [44, hy + 10], [-44, hy + 10]], rgb(10, 8, 8), { opacity: 0.35 }); } else poly(H, [[-48, hy + 4], [-46, hy - 40], [-18, hy - 62], [18, hy - 62], [46, hy - 40], [48, hy + 4], [40, hy - 18], [0, hy - 36], [-40, hy - 18]], C.hair); }
    if (kind === 'demeter') { poly(H, [[-50, hy], [-48, hy - 40], [-22, hy - 62], [14, hy - 62], [44, hy - 46], [50, hy - 6], [42, hy - 24], [22, hy - 38], [-10, hy - 40], [-32, hy - 26], [-42, hy + 2]], C.hair); for (let i = 0; i < 7; i++) { const a = -1.3 + i * 0.43; poly(H, [[Math.sin(a) * 46 - 3, hy - 44 - Math.cos(a) * 14], [Math.sin(a) * 46 + 3, hy - 44 - Math.cos(a) * 14], [Math.sin(a) * 60 + 4, hy - 80 - Math.cos(a) * 22], [Math.sin(a) * 60 - 2, hy - 82 - Math.cos(a) * 22]], C.trim); } }
    if (kind === 'dryad') { poly(H, [[-54, hy + 6], [-52, hy - 44], [-20, hy - 70], [24, hy - 70], [54, hy - 42], [54, hy + 150], [40, hy + 150], [38, hy - 6], [30, hy - 36], [0, hy - 44], [-30, hy - 36], [-38, hy - 6], [-40, hy + 150], [-54, hy + 150]], C.hair); poly(H, [[-30, hy - 36], [0, hy - 44], [30, hy - 36], [24, hy - 20], [0, hy - 28], [-24, hy - 20]], C.hair); }
    if (kind === 'oread') { poly(H, [[-50, hy - 4], [-46, hy - 40], [-18, hy - 62], [16, hy - 62], [44, hy - 44], [50, hy - 6], [40, hy - 22], [20, hy - 38], [-10, hy - 40], [-34, hy - 26], [-42, hy + 2]], C.hair); }
    if (kind === 'daughter') { poly(H, [[-50, hy + 30], [-48, hy - 40], [-20, hy - 62], [14, hy - 62], [46, hy - 44], [50, hy + 30], [40, hy - 6], [20, hy - 34], [-6, hy - 38], [-28, hy - 24], [-40, hy + 4]], C.hair); }
    if (kind === 'famine') { poly(H, [[-54, hy + 10], [-50, hy - 44], [-20, hy - 66], [16, hy - 66], [46, hy - 50], [54, hy + 14], [44, hy - 14], [30, hy - 36], [4, hy - 40], [-24, hy - 34], [-42, hy - 10]], C.hair); for (const [x, y, l] of [[-40, -30, 36], [-14, -40, 30], [20, -38, 34], [40, -24, 30]]) poly(H, [[x - 6, hy + y], [x + 6, hy + y], [x + 1, hy + y + l]], C.hair); }
    rig.backH = $('g', {}, H); ell(rig.backH, 0, hy, 52, 58, C.hair); if (kind === 'famine' || kind === 'dryad' || kind === 'demeter' || kind === 'daughter') poly(rig.backH, [[-50, hy], [50, hy], [56, hy + 170], [-56, hy + 170]], C.hair);
    rig.rim = $('g', {}, H);
    MK(rig, H, [['head', H, 0, hy], ['eye', H, 0, hy + 2], ['mouth', H, 0, hy + 40], ['hand', rig.aR.fo.c, 58, -246], ['body', B, 0, -400]]);
    rig.root = root; rig.dynHead = false;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, headX: 0, turn: 0, aL: [-4, -3], aR: [4, 5], lF: [0, 0], lB: [0, 0], back: 0, fear: 0, brow: 0, mouth: 0, smile: 0, squint: 0, eye: 1, look: 0, lookY: 0, axe: 0, crown: 1, hair: 0, cloth: 0, voidE: 0, glow: 0, axeRot: 0, horn: 0, milk: 0, rav: 0, ravT: 0, hunch: 0 };
    rig.apply = (P, t) => {
      body.set(P.bodyRot + (C.v === 1 && kind === 'aun' ? 8 : kind === 'aun' && C.v === 3 ? 10 : 0) + P.hunch, P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY);
      for (const [L, a] of [[rig.lF, P.lF], [rig.lB, P.lB]]) { L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      for (const [A, a] of [[rig.aL, P.aL], [rig.aR, P.aR]]) { A.up.set(-a[0]); A.fo.set(-(a[1] - a[0])); }
      hd.set(P.head + 0.45 * Math.sin(t * 1.2) + (kind === 'aun' && C.v === 1 ? 7 : kind === 'aun' && C.v === 3 ? 6 : 0), 1, 1, P.headX, 0);
      if (rig.horn) rig.horn.setAttribute('display', P.horn > 0.02 ? 'inline' : 'none'); if (rig.milk) rig.milk.setAttribute('opacity', f2(clamp(P.milk)));
      if (rig.rav) rig.rav.forEach((r, i) => { r.j.set(0, 1, 1, 0, 0); r.hj.set(P.ravT * (i ? 1 : -1) * 22 + 8 * Math.sin(t * 0.9 + i * 2) * (0.3 + P.rav), 1, 1, 0, 0); r.j.g.setAttribute('display', P.rav > -0.5 ? 'inline' : 'none'); });
      rig.skirt.set(P.cloth + 1.2 * Math.sin(t * 1.4) + 0.3 * P.bodyRot, 1, 1, 0, 0);
      rig.hairJ.set(P.hair + 1.5 * Math.sin(t * 1.7 + 1), 1, 1, 0, 0);
      const bk = P.back > 0.5; rig.front.setAttribute('display', bk ? 'none' : 'inline'); rig.backC.setAttribute('display', bk ? 'inline' : 'none');
      rig.face.fj.g.setAttribute('display', bk ? 'none' : 'inline'); rig.backH.setAttribute('display', bk ? 'inline' : 'none'); rig.hairBack.setAttribute('display', bk ? 'none' : 'inline');
      if (rig.axeJ) { rig.axeJ.g.setAttribute('display', P.axe > 0.02 ? 'inline' : 'none'); rig.axeJ.set(P.aR[1] + P.axeRot); }
      if (rig.crown) rig.crown.setAttribute('opacity', f2(P.crown));
      rig.voidE.forEach((e) => e.setAttribute('opacity', f2(clamp(P.voidE)))); rig.glowE.forEach((e) => e.setAttribute('opacity', f2(clamp(P.glow) * (0.8 + 0.2 * Math.sin(t * 9)))));
      applyFace(rig.face, P, t);
    };
    return rig;
  }
  // ------------------------------------------------------------------ actions (poses are plain numbers; params via cue `params`)
  const sw = (c, o) => Object.assign({ sy: 1 + 0.007 * Math.sin(c.t * 1.7), bodyY: 1.3 * Math.sin(c.t * 1.7), head: 1.2 * Math.sin(c.t * 0.8), crown: c.p.crown === undefined ? 1 : c.p.crown, axe: c.p.axe || 0, back: c.p.back || 0, voidE: c.p.voidE || 0, glow: c.p.glow || 0, fear: c.p.fear || 0, turn: c.p.turn || 0 }, o);
  const walkOf = (amp, spd) => (c) => { const f = 2 * Math.PI * (c.p.speed || spd) * c.lt; return sw(c, { bodyY: 5 * Math.abs(Math.sin(f)), bodyRot: 2 + Math.sin(f), head: 1.5 * Math.sin(f * 0.5), lF: legPh(f, 0, amp, amp + 2), lB: legPh(f + Math.PI, 0, amp, amp + 2), aL: [-12 * Math.sin(f) - 4, -6], aR: [12 * Math.sin(f) + 4, 6 + 6 * Math.max(0, Math.sin(f))], cloth: 2 * Math.sin(f) }); };
  const talkOf = (c, o) => { const a = c.amp || 0, s = c.ampS || 0; return sw(c, Object.assign({ mouth: 0.08 + 0.8 * a, smile: 0, brow: 0.1 + 0.25 * s * Math.sin(c.t * 2), head: 2 * Math.sin(c.t * 1.5) - 1.2 * s, aR: [10 + 14 * s, 24 + 36 * s] }, o || {})); };
  const COMMON = (extra) => Object.assign({
    idle: (c) => sw(c, { aL: [-4 + Math.sin(c.t * 1.4), -3], aR: [4 + Math.sin(c.t * 1.2), 5], smile: 0, brow: 0.05 * Math.sin(c.t * 0.5), look: c.p.look || 0, lookY: c.p.lookY || 0, mouth: c.p.mouth || 0 }),
    walk: walkOf(22, 0.9), stride: walkOf(26, 1.0), fade: null,
    talk: (c) => talkOf(c),
    stare: (c) => { const e = env(c.lt, 0.4); return sw(c, { head: 3 * e, brow: -0.4 * e, squint: 0.15 * e, smile: -0.2 * e, aL: [-4, -3], aR: [4, 5], shakeX: 0.2 * shiv(c.t) * e }); },
    shudder: (c) => { const e = env(c.lt, 0.15), s = shiv(c.t, 2.4); return sw(c, { shakeX: 2.4 * s * e, shakeY: 1.4 * shiv(c.t + 1, 2.1) * e, fear: 0.6 * e }); },
  }, extra);
  COMMON.fade = null;
  const fix = (T) => { T.fade = T.idle; return T; };
  // ---- King
  const ERYX = fix(COMMON({
    'axe-raise': (c) => { const e = env(c.lt, 0.7); return sw(c, { axe: 1, bodyRot: -6 * e, head: -4 * e, aR: [170 * e + 4 * (1 - e), 178 * e + 5 * (1 - e)], aL: [150 * e - 4, 168 * e - 3], axeRot: -25 * e, smile: 0.4 * e, brow: -0.3 * e, lF: [6 * e, 0], lB: [-8 * e, 0] }); },
    'axe-swing': (c) => { const e = env(c.lt, 0.25), r = c.p.reps || 1, ph = (c.lt * (c.p.f || 2.2)) % 1, sw1 = Math.sin(ph * Math.PI); return sw(c, { axe: 1, bodyRot: 14 * sw1, head: 4 * sw1, aR: [150 - 110 * sw1, 168 - 90 * sw1], aL: [140 - 90 * sw1, 160 - 80 * sw1], smile: 0.6, brow: -0.3, squint: 0.3, shakeY: 2 * sw1, axeRot: -20 + 110 * sw1 }); },
    'laugh-swing': (c) => { const l = Math.sin(c.t * 11), e = env(c.lt, 0.2); return sw(c, { axe: 1, head: (-9 + 2 * l) * e, bodyRot: -3 * e + 1.2 * l * e, shakeY: 3 * Math.abs(l) * e, aR: [100 * e + 4, 130 * e + 5], aL: [30 * e - 4, 60 * e - 3], mouth: (0.75 + 0.25 * Math.abs(l)) * e, smile: 1.1 * e, squint: 0.8 * e, lookY: -0.5, axeRot: 18 * e }); },
    'stare-hollow': (c) => { const e = env(c.lt, 0.3); return sw(c, { head: 4 * e, brow: -0.9 * e, squint: 0, fear: 0.5 * e, mouth: 0.04 + 0.03 * Math.sin(c.t * 9), smile: -0.6 * e, shakeX: 0.5 * shiv(c.t, 2.2) * e, aL: [-4, -3], aR: [10, 20], look: 0.15 * Math.sin(c.t * 2.1) }); },
    'rise-to-mouth': (c) => { const e = env(c.lt, c.dur * 0.9); return sw(c, { aR: [10 + 140 * e, 20 + 150 * e], bodyRot: 4 * e, head: 6 * e, brow: -0.5 * e, mouth: 0.3 * e, smile: -0.4, aL: [-4, -3] }); },
    'mouth-reach': (c) => { const e = env(c.lt, 0.5); return sw(c, { aR: [60 + 90 * e, 80 + 100 * e + 6 * Math.sin(c.t * 14) * e], bodyRot: 6 * e, head: 8 * e + 3 * Math.sin(c.t * 9) * e, mouth: 0.9 * e, aL: [30 * e - 4, 70 * e - 3], shakeX: 1.2 * shiv(c.t, 2) * e }); },
    sleep: (c) => sw(c, { head: 18 + 1.5 * Math.sin(c.t * 1.1), headX: 4, bodyRot: 3, eye: 0.04, mouth: 0.1 + 0.08 * Math.sin(c.t * 1.2), brow: -0.1, aR: [14, 30], aL: [-4, 10], smile: -0.1, bodyY: 1.8 * Math.sin(c.t * 1.1) }),
    feast: (c) => { const s = Math.max(0, Math.sin(c.t * 3.2)); return sw(c, { bodyRot: 4 + 4 * s, head: -3 + 6 * s, aR: [50 + 60 * s, 90 + 70 * s], aL: [30 + 10 * s, 70], mouth: 0.4 * s, smile: 0.5, brow: 0.1, look: 0.2 }); },
    gobble: (c) => { const s = Math.max(0, Math.sin(c.t * 9)), s2 = Math.max(0, Math.sin(c.t * 9 + 2.5)); return sw(c, { bodyRot: 10 + 5 * s, head: -4 + 9 * s, headX: 3 * s, aR: [60 + 90 * s, 100 + 70 * s], aL: [50 + 80 * s2, 90 + 60 * s2], mouth: 0.9 * s, smile: -0.2, brow: -0.6, squint: 0.2, fear: 0.3, shakeY: 1.5 * s }); },
    'hunger-flinch': (c) => { const e = env(c.lt, 0.15); return sw(c, { eye: 1.15, head: -6 * e, headX: -3 * e, bodyRot: -5 * e, fear: 1 * e, brow: -1 * e, smile: -0.8 * e, mouth: 0.15 * e, shakeX: 1.4 * shiv(c.t, 2.4) * e, aR: [60 * e + 4, 100 * e + 5], aL: [-4, -3], look: 0.2 * Math.sin(c.t * 7) }); },
    beg: (c) => { const e = env(c.lt, 0.4); return sw(c, { head: 6 * e, bodyRot: 6 * e, aR: [40 * e + 4, 130 * e + 5], aL: [60 * e - 4, 140 * e - 3], fear: 0.8 * e, brow: -1.1 * e, smile: -0.8 * e, mouth: 0.2 * e, lookY: -0.3, shakeX: 0.8 * shiv(c.t, 1.5) * e, aL2: 0 }); },
    'hand-out': (c) => { const e = env(c.lt, 0.35); return sw(c, { bodyRot: 3 * e, aR: [96 * e + 4, 98 * e + 5], aL: [-4, -3], smile: 0.1, brow: 0.2, head: -2 * e }); },
    'push-away': (c) => { const e = env(c.lt, 0.2); return sw(c, { bodyRot: 8 * e, head: 3 * e, aR: [96 * e + 4, 104 * e + 5], aL: [20 * e - 4, 60 * e - 3], smile: -0.3 * e, brow: 0.3 * e, lF: [10 * e, 0], lB: [-8 * e, 0] }); },
    'look-down-arm': (c) => { const e = env(c.lt, 0.5), s = shiv(c.t, 1.6); return sw(c, { head: 22 * e, bodyRot: 5 * e, aR: [58 * e + 4, 110 * e + 5], aL: [-4, -3], eye: 1, lookY: 0.9 * e, brow: -1 * e, fear: 0.8 * e, mouth: 0.05, smile: -0.5 * e, shakeX: 0.9 * s * e }); },
    slump: (c) => { const e = env(c.lt, 0.5); return sw(c, { bodyRot: 7 * e, head: 16 * e, aR: [10, 22], aL: [8, 20], brow: -0.8 * e, smile: -0.6 * e, eye: 0.7 }); },
    'hold-arm': (c) => { const e = env(c.lt, 0.4); return sw(c, { head: 20 * e, bodyRot: 6 * e, aL: [86 * e - 4, 140 * e - 3], aR: [4, 5], lookY: 0.9, fear: 1 * e, brow: -1, smile: -0.8 * e, shakeX: 1.4 * shiv(c.t, 2) * e }); },
    'bite-arm': (c) => { const e = env(c.lt, 0.35), s = Math.sin(c.t * 7); return sw(c, { head: 40 * e + 5 * s * e, bodyRot: 12 * e, aL: [110 * e - 4, 160 * e - 3], aR: [4, 5], mouth: (0.5 + 0.5 * Math.abs(s)) * e, lookY: 0.9, shakeY: 1.5 * Math.abs(s) * e }); },
  }));
  // ---- Demeter
  const DEMETER = fix(COMMON({
    'nod-slow': (c) => { const e = env(c.lt, 0.9); return sw(c, { head: 9 * Math.sin(Math.min(1, c.u) * Math.PI), aR: [150 * e + 4 * (1 - e), 160 * e + 5], aL: [-4, -3], brow: -0.3 * e, glow: 0.8 * e }); },
    'raise-hand': (c) => { const e = env(c.lt, 0.7); return sw(c, { aR: [160 * e + 4 * (1 - e), 172 * e + 5 * (1 - e)], aL: [18 * e - 4, 40 * e - 3], head: -3 * e, glow: 0.9 * e, brow: 0.1 * e }); },
    'tilt-gaze': (c) => { const e = env(c.lt, 0.7); return sw(c, { head: -12 * e, headX: 3 * e, brow: -0.7 * e, squint: 0.18 * e, glow: 1 * e, smile: -0.4 * e, aR: [14, 24], aL: [-4, -3] }); },
  }));
  // ---- Dryad (bust)
  const DRYAD = fix(COMMON({
    'emerge-bark': (c) => { const e = env(c.lt, 0.9); return sw(c, { bodyY: 40 * (1 - e), head: 4 * e - 10 * (1 - e), eye: Math.min(1, e * 1.6), glow: 0.5 * e, brow: -0.5 * e, smile: -0.5, aL: [0, 0], aR: [0, 0], fear: 0 }); },
    'curse-whisper': (c) => { const a = c.amp || 0, s = c.ampS || 0; return sw(c, { head: 2 + 2 * Math.sin(c.t * 1.3) - 2 * s, mouth: 0.1 + 0.9 * a, smile: -0.6, brow: -0.3 - 0.4 * s, glow: 0.7 + 0.3 * s, squint: 0.06, bodyY: 1.5 * Math.sin(c.t * 1.2), aL: [0, 0], aR: [0, 0] }); },
    'fade-out': (c) => sw(c, { glow: 1 - c.u, eye: 1 - 0.5 * c.u, smile: -0.5, aL: [0, 0], aR: [0, 0] }),
  }));
  // ---- Oread (rides the chariot)
  const OREAD = fix(COMMON({
    ride: (c) => { const g = Math.sin(c.t * 2.3); return sw(c, { bodyRot: 6 + g, head: -2, aL: [70, 100], aR: [86, 110], hair: -8 + 6 * Math.sin(c.t * 3), cloth: -8 + 3 * g, lF: [4, 2], lB: [-4, 0], smile: -0.2, brow: -0.2, lookY: 0.1, bodyY: 1.5 * g }); },
    point: (c) => { const e = env(c.lt, 0.3); return sw(c, { bodyRot: 4, aR: [120 * e + 4, 130 * e + 5], aL: [70, 100], hair: -8, cloth: -6 }); },
  }));
  // ---- Daughter
  const DAUGHTER = fix(COMMON({
    'plead-eyes': (c) => { const e = env(c.lt, 0.4), s = Math.sin(c.t * 2.6); return sw(c, { head: 5 * e + s, headX: 2 * e, fear: (0.9 + 0.1 * s) * e, brow: -1.3 * e, smile: -0.9 * e, mouth: 0.08 + 0.03 * s, lookY: -0.3, glow: 1 * e, aR: [14 * e + 4, 90 * e + 5], aL: [20 * e - 4, 100 * e - 3], shakeX: 0.5 * shiv(c.t, 1.5) * e }); },
    shiver: (c) => { const e = env(c.lt, 0.3); return sw(c, { fear: 0.8 * e, brow: -1 * e, smile: -0.8 * e, shakeX: 1.1 * shiv(c.t, 2.2) * e, head: 4 * e, aR: [60 * e, 120 * e], aL: [40 * e, 110 * e], glow: 1 * e }); },
    run: (c) => { const f = 2 * Math.PI * (c.p.speed || 1.5) * c.lt; return sw(c, { bodyY: 14 * Math.abs(Math.sin(f)) - 5, bodyRot: 12, head: -3, lF: legPh(f, 14, 50, 56), lB: legPh(f + Math.PI, 14, 50, 56), aL: [-50 * Math.sin(f) + 10, -80], aR: [50 * Math.sin(f) + 10, 80], hair: 14 + 4 * Math.sin(f * 2), cloth: 8, fear: 0.5, brow: -0.8, mouth: 0.25, smile: -0.5 }); },
    'run-home': null, stumble: (c) => { const e = env(c.lt, 0.2); return sw(c, { bodyRot: 10 * e, aR: [100 * e, 120 * e], aL: [60 * e, 100 * e], fear: 1, brow: -1.2, glow: 1 }); },
  }));
  DAUGHTER['run-home'] = DAUGHTER.run;
  // ---- Famine
  const FAMINE = fix(COMMON({
    idle: (c) => sw(c, { bodyRot: 6 + 2 * Math.sin(c.t * 0.9), head: 6 + 2 * Math.sin(c.t * 0.7), aL: [14, 24], aR: [10, 26], voidE: c.p.voidE || 0, glow: c.p.glow || 0, back: c.p.back || 0, brow: -0.2, sy: 1 + 0.006 * Math.sin(c.t * 1.4) }),
    'gnaw-grass': (c) => { const e = env(c.lt, 0.5), s = Math.max(0, Math.sin(c.t * 5)); return sw(c, { bodyRot: 85 * e, bodyY: 60 * e, head: 12 * e + 4 * s, aR: [85 * e + 4, 85 * e + 8], aL: [80 * e - 2, 85 * e], lF: [85 * e, 85 * e], lB: [85 * e, 85 * e], mouth: 0.7 * s * e, back: c.p.back === undefined ? 0 : c.p.back, shakeY: 1.4 * s * e, hair: 10 }); },
    'pluck-grass': (c) => { const e = env(c.lt, 0.3), s = Math.sin(c.t * 4.5); return sw(c, { bodyRot: 80 * e, bodyY: 55 * e, head: 8 * e, aR: [100 * e + 14 * s * e, 110 * e + 20 * s * e], aL: [80 * e, 85 * e], lF: [80 * e, 80 * e], lB: [80 * e, 80 * e], hair: 8 }); },
    'lean-out-trunk': (c) => { const e = env(c.lt, 0.6); return sw(c, { bodyRot: 14 * e, head: -10 * e + 3 * Math.sin(c.t * 1.3), headX: 6 * e, voidE: 1 * e, glow: 0.9 * e, brow: 0.2, smile: 0.1 * e, aR: [30 * e + 10, 50 * e + 26], aL: [14 * e, 30], hair: 4 * Math.sin(c.t * 0.9), mouth: 0.06 }); },
    stare: (c) => { const e = env(c.lt, 0.4); return sw(c, { head: -3 * e, voidE: 1 * e, glow: 1 * e, bodyRot: 4, aL: [14, 24], aR: [10, 26], smile: 0.05, hair: 2 * Math.sin(c.t * 0.8) }); },
    'enter-mouth': (c) => sw(c, { bodyRot: 6, head: 4, aL: [14, 24], aR: [10, 26], hair: 0 }),
  }));
  // ---- Norse cast (ep odin-aun)
  const SIT = { lF: [88, 4], lB: [88, 4] };   // seated: set actor y = floor + 140*scale
  const AUN = fix(COMMON({
    breathe: (c) => sw(c, { sy: 1 + 0.012 * Math.sin(c.t * 1.3), bodyY: 1.6 * Math.sin(c.t * 1.3), head: 1.5 * Math.sin(c.t * 0.7), aL: [-4, -3], aR: [4, 5], shakeX: (c.p.shake || 0) * 0.8 * shiv(c.t, 1.4) }),
    'breathe-labored': (c) => sw(c, { sy: 1 + 0.02 * Math.sin(c.t * 1.8), bodyY: 2.4 * Math.sin(c.t * 1.8), head: 3 + 1.5 * Math.sin(c.t * 0.9), eye: 0.7, brow: -0.4, smile: -0.4, mouth: 0.1 + 0.07 * Math.sin(c.t * 1.8), aL: [-6, -4], aR: [6, 10], shakeX: 0.5 * shiv(c.t, 1.3) }),
    swallow: (c) => { const e = env(c.lt, 0.3), s = Math.sin(Math.min(1, c.u * 1.6) * Math.PI); return sw(c, { head: -2 + 5 * s, bodyY: 1.6 * s, fear: 0.35 * e + 0.2 * s, brow: -0.5 * e, smile: -0.5 * e, mouth: 0.02, shakeX: 0.35 * shiv(c.t, 1.5) * e, aL: [-4, -3], aR: [4, 5] }); },
    'eyes-shut': (c) => { const e = env(c.lt, 0.4); return sw(c, { eye: 1 - 0.96 * e, head: 5 * e, fear: 0.5 * e, brow: -1 * e, smile: -0.8 * e, glow: 1 * e, mouth: 0.05, shakeX: 0.5 * shiv(c.t, 1.6) * e, aL: [-4, -3], aR: [4, 5] }); },
    'eyes-shift': (c) => { const e = env(c.lt, 0.3), k = Math.sin(c.t * 2.4); return sw(c, { fear: 0.55 * e * (0.5 + 0.5 * Math.sin(c.t * 1.1)), look: 0.8 * Math.sign(k) * Math.min(1, Math.abs(k) * 5) * e, brow: -0.5 * e, squint: 0.12 * e, smile: -0.4 * e, shakeX: 0.35 * shiv(c.t, 1.8) * e, aL: [-4, -3], aR: [4, 5], head: 2 * e }); },
    'lips-count': (c) => { const s = Math.max(0, Math.sin(c.t * 4.2)); return sw(c, { head: 6, fear: 0.5, brow: -0.7, smile: -0.5, mouth: 0.08 + 0.25 * s, shakeX: 0.5 * shiv(c.t, 1.7), aL: [-4, -3], aR: [4, 5], glow: 0.6 }); },
    tremble: (c) => { const e = env(c.lt, 0.25); return sw(c, { shakeX: 1.1 * shiv(c.t, 2.0) * e, shakeY: 0.7 * shiv(c.t + 2, 1.7) * e, head: 4 * e, fear: 0.4 * e, aL: [14 * e - 4, 40 * e - 3], aR: [20 * e + 4, 70 * e + 5], brow: -0.6 * e, smile: -0.5 * e }); },
    weep: (c) => { const e = env(c.lt, 0.4); return sw(c, { head: 7 * e, bodyRot: 1.5 * e, glow: 1 * e, fear: 0.6 * e, brow: -1.1 * e, smile: -0.9 * e, mouth: 0.1 * e + 0.05 * Math.max(0, Math.sin(c.t * 3)) * e, shakeY: 1.0 * Math.max(0, Math.sin(c.t * 2.6)) * e, aL: [-4, -3], aR: [4, 5] }); },
    'knees-give': (c) => { const e = env(c.lt, 0.7), k = Math.min(1, c.lt / 0.9); return sw(c, { lF: [50 * k, -70 * k], lB: [30 * k, -80 * k], bodyY: 140 * k * k, bodyRot: 10 * e, head: 10 * e, fear: 0.9, brow: -1.2, eye: 1.1, smile: -0.9, mouth: 0.3 * e, aL: [90 * e - 4, 150 * e - 3], aR: [70 * e + 4, 130 * e + 5], shakeX: 1.0 * shiv(c.t, 2.0) * e }); },
    seated: (c) => sw(c, Object.assign({ aL: [-12 + Math.sin(c.t * 1.2), 10], aR: [14 + Math.sin(c.t * 1.1), 40], bodyRot: c.p.lean || 0 }, SIT, { shakeX: (c.p.shake || 0) * 0.8 * shiv(c.t, 1.5) })),
    'carry-chair': (c) => sw(c, Object.assign({ aL: [-12, 10], aR: [14, 40], bodyRot: -4 + 2 * Math.sin(c.t * 3.2), bodyY: 3 * Math.sin(c.t * 3.2), head: 6 + 2 * Math.sin(c.t * 1.6), fear: 0.2, brow: -0.4, smile: -0.4 }, SIT)),
    'seated-slump': (c) => { const e = env(c.lt, 0.7); return sw(c, Object.assign({ bodyRot: 10 * e, head: (c.p.dead ? 24 : 14) * e, aL: [8, 20], aR: [10, 28], eye: 1 - 0.9 * e * (c.p.dead ? 1 : 0), brow: -0.4, smile: -0.4 }, SIT)); },
    'seated-stare': (c) => { const e = env(c.lt, 0.4); return sw(c, Object.assign({ head: 4 * e, brow: -0.5 * e, fear: 0.4 * e, aL: [-12, 10], aR: [14, 40], bodyRot: 3 * e }, SIT)); },
    'drink-horn': (c) => { const e = env(c.lt, 0.5), g = Math.max(0, Math.sin(c.t * 2.1)); return sw(c, Object.assign({ horn: 1, head: -14 * e - 2 * g, headX: -2 * e, bodyRot: -3 * e, aR: [30 * e + 4, 214 * e + 5], aL: [-4, -3], eye: 0.3 + 0.7 * (1 - e), brow: -0.2, smile: -0.2, mouth: 0.15 * e + 0.1 * g, milk: e * (0.5 + 0.5 * g), shakeX: 0.5 * shiv(c.t, 1.5) * e }, SIT)); },
    'milk-chin': (c) => { const e = env(c.lt, 0.3); return sw(c, Object.assign({ horn: 1, head: -6 * e, aR: [10 * e + 4, 214 * e + 5], milk: 1, mouth: 0.08, eye: 0.9, brow: -0.3, smile: -0.2 }, SIT)); },
    'child-eyes': (c) => { const e = env(c.lt, 0.3); return sw(c, Object.assign({ eye: 1.15, head: -5 * e, brow: -0.9 * e, fear: 0.2, smile: -0.2, glow: 1, mouth: 0.1, look: 0.2 * Math.sin(c.t * 0.9) }, SIT)); },
    'point-command': (c) => { const e = env(c.lt, 0.3); return sw(c, Object.assign({ aR: [150 * e + 4, 164 * e + 5], aL: [20, 40], head: -4 * e, bodyRot: -4 * e, brow: 0.2, smile: -0.2, mouth: 0.1 + 0.5 * (c.amp || 0), shakeX: 0.5 * shiv(c.t, 1.6) * e }, SIT)); },
    'hungry-glint': (c) => { const e = env(c.lt, 0.3); return sw(c, Object.assign({ eye: 1.1, head: -3 * e, look: 0.9 * e, brow: -0.8 * e, squint: 0.1, smile: 0.15 * e, mouth: 0.04, aL: [-12, 10], aR: [14, 40] }, SIT)); },
    'grip-chair': (c) => { const e = env(c.lt, 0.3); return sw(c, Object.assign({ aR: [60 * e + 14, 70 * e + 40], aL: [50 * e - 12, 60 * e + 10], shakeX: 1.0 * shiv(c.t, 2.1) * e, head: 5 * e, fear: 0.5 * e, brow: -0.5 * e }, SIT)); },
    'shake-nod': (c) => { const k = c.lt, a = k < 0.7 ? Math.sin(k / 0.7 * Math.PI * 2) * 1 : 0, b = k >= 0.9 ? Math.sin(Math.min(1, (k - 0.9) / 1.0) * Math.PI) : 0; return sw(c, { turn: 0.3 * a, head: 5 * b, fear: 0.3, brow: -0.5, bodyRot: 2 * b, smile: -0.3, aL: [-4, -3], aR: [4, 5] }); },
    lie: (c) => sw(c, { bodyRot: -86, head: 8, eye: c.p.eyeOpen === undefined ? 0.8 : c.p.eyeOpen, brow: -0.5, smile: -0.5, mouth: 0.08 + 0.06 * Math.sin(c.t * 1.8), aL: [-4, -3], aR: [4, 5], bodyY: 2.4 * Math.sin(c.t * 1.8), glow: 0.5 }),
    'rise-young': (c) => sw(c, { head: -3, bodyRot: -2, brow: 0.2, aL: [-4, -3], aR: [30 * env(c.lt, 0.4) + 4, 60 * env(c.lt, 0.4) + 5], shakeX: 0.3 * shiv(c.t, 1.4) }),
  }));
  const ODIN = fix(COMMON({
    'tap-fingers': (c) => { const s = Math.max(0, Math.sin(c.t * 5.4)); return sw(c, Object.assign({ aR: [30 + 4 * s, 80 + 8 * s], aL: [20, 60], head: 3, brow: 0.1, rav: 0, ravT: 0 }, SIT)); },
    'throne-sit': (c) => sw(c, Object.assign({ aR: [40, 80], aL: [30, 70], head: 2, rav: 0.2, ravT: 0.3 * Math.sin(c.t * 0.6) }, SIT)),
    'raise-hands': (c) => { const e = env(c.lt, 0.5); return sw(c, { aR: [100 * e + 4, 125 * e + 5], aL: [90 * e - 4, 120 * e - 3], head: -3 * e, bodyRot: -2 * e, rav: 0.3 * e, ravT: 0.4 * e }); },
    'whisper-lips': (c) => { const s = Math.max(0, Math.sin(c.t * 3.1)); return sw(c, { mouth: 0.03 + 0.1 * s, head: 3 + 1.2 * Math.sin(c.t * 0.9), brow: 0.2, glow: 0.7, aR: [4, 5], aL: [-4, -3], rav: 0.1 }); },
    nod: (c) => { const e = env(c.lt, 0.4), s = Math.sin(Math.min(1, c.u) * Math.PI); return sw(c, { head: 10 * s, bodyRot: 2 * s, glow: 0.8 * e, ravT: 0.6 * e, rav: 0.5 * e, aR: [4, 5], aL: [-4, -3] }); },
    'step-out': (c) => { const e = env(c.lt, 0.5), f = 2 * Math.PI * 0.55 * c.lt; return sw(c, { bodyY: 3 * Math.abs(Math.sin(f)), bodyRot: -2 * e, head: -3 * e, lF: legPh(f, 0, 14, 16), lB: legPh(f + Math.PI, 0, 14, 16), glow: 1 * e, aR: [6, 8], aL: [-6, -4], ravT: 0.5 * e, rav: 0.3 }); },
    'stand-still': (c) => sw(c, { head: -1, glow: c.p.glow === undefined ? 0.9 : c.p.glow, rav: 0.1, ravT: 0.25 * Math.sin(c.t * 0.5), aR: [4, 5], aL: [-4, -3], brow: 0.1 }),
    'glare': (c) => { const e = env(c.lt, 0.4); return sw(c, { head: -4 * e, glow: 1, brow: 0.3 * e, squint: 0.1 * e, ravT: 0.7 * e, rav: 0.4, aR: [4, 5], aL: [-4, -3] }); },
  }));
  const EGIL = fix(COMMON({
    tremble: (c) => { const e = env(c.lt, 0.3); return sw(c, { shakeX: 1.2 * shiv(c.t, 2.0) * e, shakeY: 0.7 * shiv(c.t + 2, 1.7) * e, head: 6 * e, fear: 0.8 * e, brow: -1 * e, smile: -0.8 * e, aR: [60 * e + 4, 140 * e + 5], aL: [50 * e - 4, 130 * e - 3], bodyRot: 3 * e, glow: 1 * e }); },
    'clutch-cloak': (c) => { const e = env(c.lt, 0.3); return sw(c, { aR: [30 * e + 4, 120 * e + 5], aL: [30 * e - 4, 126 * e - 3], head: 8 * e, fear: 0.8 * e, brow: -1.1 * e, smile: -0.8 * e, glow: 1 * e, shakeX: 0.8 * shiv(c.t, 1.9) * e }); },
    'look-hands': (c) => { const e = env(c.lt, 0.5); return sw(c, { head: 24 * e, bodyRot: 4 * e, aR: [50 * e + 4, 110 * e + 5], aL: [46 * e - 4, 106 * e - 3], lookY: 0.9 * e, fear: 0.3, brow: -0.4 * e, smile: 0.1 * e, mouth: 0.1 * e + 0.15 * env(c.lt, 0.2), glow: 0.9 * e }); },
    exhale: (c) => { const e = env(c.lt, 0.4); return sw(c, { sy: 1 - 0.02 * e, bodyY: 3 * e, head: 5 * e, brow: -0.2, mouth: 0.2 * e, aL: [-4, -3], aR: [4, 5] }); },
    'dragged': (c) => { const e = env(c.lt, 0.2); return sw(c, { bodyRot: 8 * e, head: 4 * e, fear: 0.9, brow: -1.2, smile: -0.9, glow: 1, aR: [50 * e + 4, 70 * e], aL: [14 * e, 40 * e], lF: [-6 * e, 0], lB: [10 * e, 0] }); },
  }));
  const FOLK = fix(COMMON({
    write: (c) => { const s = Math.sin(c.t * 5.5); return sw(c, { head: 14, bodyRot: 6, aR: [40 + 6 * s, 90 + 10 * s], aL: [20, 60], lookY: 0.9, brow: -0.2 }); },
    'pen-pause': (c) => { const e = env(c.lt, 0.3); return sw(c, { head: 10 * e + 4, bodyRot: 4, aR: [40, 92], aL: [20, 60], squint: 0.3 * e, brow: -0.6 * e, smile: -0.4 * e, lookY: 0.4 * e, look: -0.4 * e }); },
    'look-up-calm': (c) => { const e = env(c.lt, 0.4); return sw(c, { head: -10 * e, lookY: -0.8 * e, eye: 0.85, brow: 0.2 * e, smile: 0.05, aL: [-4, -3], aR: [4, 5] }); },
    'step-up': (c) => { const e = env(c.lt, 0.35), f = 2 * Math.PI * 0.7 * c.lt; return sw(c, { bodyY: 4 * Math.abs(Math.sin(f)), bodyRot: 3 * e, lF: legPh(f, 0, 18, 20), lB: legPh(f + Math.PI, 0, 18, 20), aR: [100 * e + 4, 110 * e + 5], aL: [80 * e - 4, 100 * e - 3] }); },
    block: (c) => { const e = env(c.lt, 0.3); return sw(c, { aR: [96 * e + 4, 104 * e + 5], aL: [86 * e - 4, 100 * e - 3], bodyRot: 4 * e, head: -2 * e, brow: 0.3 * e }); },
    carry: (c) => { const f = 2 * Math.PI * (c.p.speed || 0.8) * c.lt; return sw(c, { bodyY: 3 * Math.abs(Math.sin(f)), bodyRot: 2, lF: legPh(f, 0, 14, 16), lB: legPh(f + Math.PI, 0, 14, 16), aR: [40, 70], aL: [36, 66], head: 4 }); },
    lift: (c) => { const e = env(c.lt, 0.5); return sw(c, { bodyRot: 6 * e, aR: [50 * e + 4, 120 * e + 5], aL: [40 * e - 4, 110 * e - 3], head: 4 * e }); },
    fall: (c) => { const e = env(c.lt, 0.4); return sw(c, { bodyRot: 70 * e, bodyY: 140 * e, head: 12 * e, lF: [20 * e, -40 * e], lB: [10 * e, -30 * e] }); },
  }));
  // ------------------------------------------------------------------ OAK (v0 sacred oak with bleeding wound; v1 sprout on the stump)
  function buildOak(v = 0) {
    const rig = newRig(), root = $('g'), BK = rgb(70, 52, 44), BKD = rgb(40, 30, 28), BKL = rgb(112, 88, 70), LEAF = rgb(22, 52, 44), LEAFL = rgb(46, 86, 66), BLD = rgb(110, 12, 22);
    MK(rig, root, []); rig.root = root; rig.dynHead = false;
    if (v === 0) {
      const tr = $('g', {}, root); poly(tr, [[-170, 0], [-120, -240], [-96, -760], [-120, -1500], [120, -1500], [100, -760], [130, -260], [190, 0], [90, 20], [-80, 20]], BK);
      poly(tr, [[-170, 0], [-120, -240], [-96, -760], [-120, -1500], [-60, -1500], [-52, -760], [-60, -260], [-84, 0]], BKD, { opacity: 0.55 }); poly(tr, [[60, -1500], [120, -1500], [100, -760], [130, -260], [190, 0], [120, 0], [96, -260], [74, -760]], BKL, { opacity: 0.35 });
      for (const [x, y, l] of [[-40, -200, 300], [10, -420, 360], [-70, -600, 280], [50, -840, 340], [-10, -1050, 300], [30, -1260, 200]]) poly(tr, [[x - 5, y], [x + 5, y], [x + 3, y - l], [x - 3, y - l]], BKD, { opacity: 0.7 });
      for (const [x, y] of [[-200, 6], [170, 10], [-10, 18]]) poly(tr, [[x - 60, 0], [x + 60, 0], [x + 20, -90], [x - 20, -70]], BK);
      // limbs + canopy
      rig.can = joint(root, 0, -1400); const CN = rig.can.c;
      for (const [x0, y0, x1, y1] of [[-60, -1100, -420, -1380], [60, -1180, 440, -1420], [0, -1300, -60, -1700]]) limb(CN, [x0, y0], [x1, y1], 56, 30, BK);
      for (const [x, y, rx, ry, c] of [[-300, -1480, 280, 170, LEAF], [260, -1520, 300, 180, LEAF], [0, -1700, 340, 200, LEAF], [-420, -1330, 200, 130, LEAF], [440, -1360, 210, 130, LEAF], [-120, -1560, 260, 150, LEAFL], [150, -1610, 240, 140, LEAFL]]) ell(CN, x, y, rx, ry, c);
      // votive ribbons
      rig.rib = [[-250, -1300, rgb(176, 150, 70)], [330, -1330, rgb(150, 60, 50)], [-120, -1250, rgb(200, 190, 160)]].map(([x, y, c]) => { const j = joint(CN, x, y); poly(j.c, [[x - 6, y], [x + 6, y], [x + 10, y + 190], [x, y + 170], [x - 10, y + 196]], c); return j; });
      // wound where the axe bites + dark bleed
      const wx = 128, wy = -470; poly(tr, [[wx - 6, wy - 40], [wx + 26, wy - 30], [wx + 6, wy + 4], [wx - 22, wy + 18]], rgb(26, 18, 18)); poly(tr, [[wx - 10, wy - 34], [wx + 4, wy - 26], [wx - 6, wy], [wx - 20, wy + 12]], rgb(190, 150, 100), { opacity: 0.55 });
      rig.bleed = $('g', {}, tr); rig.bleedR = []; for (const [dx, w, l] of [[-6, 16, 330], [14, 10, 230], [-24, 11, 280], [30, 7, 160]]) { const p = poly(rig.bleed, [[wx + dx - w / 2, wy - 10], [wx + dx + w / 2, wy - 10], [wx + dx + w * 0.4, wy + l], [wx + dx, wy + l + 18], [wx + dx - w * 0.4, wy + l]], BLD); rig.bleedR.push([p, wy - 10, l + 18, wy + dx]); }
      ell(rig.bleed, wx + 6, wy + 4, 34, 26, BLD, { opacity: 0.85 });
      MK(rig, tr, [['cut', tr, wx, wy], ['face', tr, 0, -820], ['body', tr, 0, -500], ['head', tr, 0, -820], ['eye', tr, 0, -820]]);
      rig.N = { shudder: 0, bleed: 0, wind: 1, bodyRot: 0, sx: 1, sy: 1 };
      rig.apply = (P, t) => { const s = P.shudder; rig.can.set(1.0 * Math.sin(t * 0.9) * P.wind + 2.6 * s * Math.sin(t * 22), 1, 1, 3.5 * s * Math.sin(t * 27), 0); tr.setAttribute('transform', `translate(${f2(1.5 * s * Math.sin(t * 31))} 0)`);
        rig.rib.forEach((r, i) => r.set(4 * Math.sin(t * 1.5 + i * 2) * P.wind + 8 * s * Math.sin(t * 18 + i), 1, 1, 0, 0));
        rig.bleedR.forEach(([p, y0, L, _], i) => { const k = clamp(P.bleed * 1.25 - i * 0.07); p.setAttribute('transform', `translate(0 ${f2(y0)}) scale(1 ${f2(Math.max(0.001, k))}) translate(0 ${f2(-y0)})`); p.setAttribute('opacity', k > 0.01 ? 1 : 0); }); rig.bleed.setAttribute('opacity', P.bleed > 0.01 ? 1 : 0); };
    } else {   // sprout on a stump (v1) / sprout only (v2, sits on the set's own stump)
      const st = $('g', { display: v === 2 ? 'none' : 'inline' }, root); poly(st, [[-150, 0], [-130, -90], [-116, -150], [116, -150], [132, -90], [160, 0]], BK); ell(st, 0, -150, 116, 34, rgb(176, 138, 92)); ell(st, 0, -150, 80, 22, rgb(150, 112, 74), { opacity: 0.7 }); ell(st, 0, -150, 44, 12, rgb(176, 138, 92), { opacity: 0.8 }); ell(st, 0, -150, 18, 5, rgb(120, 86, 56));
      poly(st, [[-150, 0], [-130, -90], [-116, -150], [-80, -150], [-94, -80], [-110, 0]], BKD, { opacity: 0.5 });
      rig.stem = joint(root, 70, -150); const SM = rig.stem.c; poly(SM, [[66, -150], [74, -150], [76, -270], [72, -330], [68, -270]], rgb(70, 120, 60));
      rig.leaves = [[72, -260, -1, 80], [74, -310, 1, 70], [70, -210, 1, 64], [72, -330, 0, 56]].map(([x, y, s, l], i) => { const j = joint(SM, x, y); const c = rgb(88, 156, 70); const p = poly(j.c, [[x, y], [x + s * l * 0.5, y - l * 0.35], [x + s * l, y - l * 0.1], [x + s * l * 0.5, y + l * 0.25]], c); const p2 = poly(j.c, [[x, y], [x + s * l * 0.5, y - l * 0.32], [x + s * l, y - l * 0.1]], rgb(130, 196, 100), { opacity: 0.5 }); return { j, s, p, p2, c, y }; });
      rig.dew = ell(SM, 100, -330, 6, 7, rgb(240, 250, 255), { opacity: 0.9 });
      MK(rig, root, [['leaf', SM, 120, -345], ['dew', SM, 100, -330], ['body', st, 0, -300], ['head', SM, 100, -330], ['eye', SM, 100, -330]]);
      rig.N = { wither: 0, bodyRot: 0, sx: 1, sy: 1, wind: 1 };
      rig.apply = (P, t) => { const w = clamp(P.wither); rig.stem.set(2 * Math.sin(t * 1.4) * P.wind + 36 * w * w, 1, 1, 0, 0);
        rig.leaves.forEach((L, i) => { L.j.set(L.s * (-8 * (1 - w) * Math.sin(t * 2 + i) + 70 * w) + 3 * Math.sin(t * 2.5 + i), 1, 1, 0, 0); const c = G.mixc(G.mixc('#58ac46', '#3a7a34', 0.0), '#7a5a30', clamp(w * 1.4 - i * 0.12)); L.p.setAttribute('fill', c); L.p2.setAttribute('opacity', f2(0.5 * (1 - w))); L.j.g.setAttribute('opacity', f2(clamp(1.6 - w * 1.6 + i * 0.1 + (w > 0.9 ? 0 : 0.3)))); });
        rig.dew.setAttribute('opacity', f2(0.9 * (1 - w) * (0.7 + 0.3 * Math.sin(t * 5)))); };
    }
    return rig;
  }
  const OAK = { idle: (c) => ({ wind: c.p.wind === undefined ? 1 : c.p.wind, bleed: c.p.bleed || 0, shudder: c.p.shudder || 0, wither: c.p.wither || 0 }), fade: null };
  OAK.fade = OAK.idle; OAK.shudder = (c) => ({ wind: 1, bleed: c.p.bleed || 0, shudder: (c.p.amp || 1) * (1 - clamp(c.lt / c.dur) * 0.7) });
  OAK.bleed = (c) => ({ wind: 1, bleed: clamp(c.u * (c.p.to || 1)), shudder: c.p.shudder || 0 });
  OAK.wither = (c) => ({ wither: clamp(c.u), wind: 1 });
  // ------------------------------------------------------------------ CHARIOT (oread's dragon car, silhouette-friendly)
  function buildChariot() {
    const rig = newRig(), root = $('g'), CB = rgb(80, 70, 84), CBD = rgb(48, 42, 56), SC = rgb(60, 84, 78), SCL = rgb(110, 150, 130);
    const lift = $('g', {}, root); poly(lift, [[-100, -90], [100, -90], [92, -190], [20, -214], [-84, -196]], CB); poly(lift, [[-100, -90], [100, -90], [96, -110], [-100, -110]], CBD); poly(lift, [[-60, -190], [70, -190], [66, -230], [-56, -230]], CBD, { opacity: 0.6 });
    rig.wheel = joint(lift, -30, -70); const WH = rig.wheel.c; ell(WH, -30, -70, 62, 62, CBD); ell(WH, -30, -70, 48, 48, CB); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; poly(WH, [[-30 - Math.sin(a) * 4, -70 + Math.cos(a) * 4], [-30 + Math.sin(a) * 4, -70 - Math.cos(a) * 4], [-30 + Math.cos(a) * 48, -70 + Math.sin(a) * 48]], CBD); } ell(WH, -30, -70, 10, 10, CBD);
    poly(lift, [[100, -120], [330, -150], [334, -138], [100, -104]], CBD);   // yoke pole
    rig.dr = [0, 1].map((k) => { const j = joint(lift, 330 + k * 40, -140); const g = $('g', {}, j.c); const s = k ? SC : SCL; const pts = []; const N = 9; for (let i = 0; i < N; i++) pts.push(i); const p = poly(g, [[0, 0], [1, 1], [2, 2]], s); const p2 = poly(g, [[0, 0], [1, 1], [2, 2]], rgb(30, 44, 44), { opacity: 0.5 }); const hd = poly(g, [[0, 0], [1, 1], [2, 2]], s); const wing = poly(g, [[0, 0], [1, 1], [2, 2]], k ? rgb(40, 62, 58) : rgb(80, 120, 106), { opacity: 0.9 }); const eye = ell(g, 0, 0, 5, 4, rgb(255, 214, 120)); return { j, g, p, p2, hd, wing, eye, k }; });
    rig.N = { glide: 0, bodyRot: 0, sx: 1, sy: 1, spin: 0 };
    MK(rig, root, [['head', lift, 0, -220], ['body', lift, 0, -150], ['eye', lift, 330, -260]]);
    rig.apply = (P, t) => {
      rig.wheel.set(P.spin * 360 + t * 160 * (P.rollK === undefined ? 1 : P.rollK), 1, 1, 0, 0); lift.setAttribute('transform', `translate(0 ${f2(-P.glide * 6 + 5 * Math.sin(t * 2.1))}) rotate(${f2(P.bodyRot)} 0 -100)`);
      rig.dr.forEach((D) => { const ph = t * 2.6 + D.k * 1.7, bx = 330 + D.k * 40, by = -140; const nk = []; for (let i = 0; i <= 8; i++) { const u = i / 8; nk.push([bx + u * 150 + 14 * Math.sin(ph - u * 4) * u, by - u * 190 + u * u * 70 + 18 * Math.sin(ph - u * 3) * u]); }
        const w = (u) => 26 - 14 * u, top = nk.map((q, i) => [q[0] - 0.4 * w(i / 8), q[1] - w(i / 8)]), bot = nk.map((q, i) => [q[0] + 0.4 * w(i / 8), q[1] + w(i / 8) * 0.6]).reverse(); const tip = nk[8];
        D.p.setAttribute('points', top.concat(bot).map((q) => f2(q[0] - bx + bx) + ',' + f2(q[1])).join(' ')); D.p2.setAttribute('points', '0,0 0,0 0,0');
        D.hd.setAttribute('points', [[tip[0] - 12, tip[1] - 18], [tip[0] + 54, tip[1] - 6], [tip[0] + 60, tip[1] + 8], [tip[0] + 20, tip[1] + 16], [tip[0] - 14, tip[1] + 10]].map((q) => f2(q[0]) + ',' + f2(q[1])).join(' '));
        D.eye.setAttribute('cx', f2(tip[0] + 20)); D.eye.setAttribute('cy', f2(tip[1] - 4)); const fl = Math.sin(ph * 1.4);
        D.wing.setAttribute('points', [[bx + 10, by - 40], [bx - 40, by - 190 - 50 * fl], [bx + 40, by - 130 - 20 * fl], [bx + 110, by - 220 - 60 * fl], [bx + 90, by - 100]].map((q) => f2(q[0]) + ',' + f2(q[1])).join(' ')); }); };
    rig.root = root; rig.dynHead = false; return rig;
  }
  const CHARIOT = { idle: (c) => ({ glide: c.p.glide || 0, rollK: c.p.rollK === undefined ? 1 : c.p.rollK, bodyRot: c.p.tilt || 0 }), fade: null }; CHARIOT.fade = CHARIOT.idle; CHARIOT.glide = (c) => ({ glide: 1, rollK: 0.2, bodyRot: (c.p.tilt === undefined ? -6 : c.p.tilt) * (1 - 0.5 * c.u) }); CHARIOT['glide-down'] = (c) => ({ glide: 1, rollK: 0.1, bodyRot: -10 * (1 - c.u) + 3 * c.u });
  // ------------------------------------------------------------------ BEAST silhouettes: v0 horse, v1 bird, v2 deer (shadow morph / sold horses)
  function buildBeast(v = 0) {
    const rig = newRig(), root = $('g'), c1 = v === 0 ? rgb(60, 40, 32) : v === 1 ? rgb(22, 24, 34) : rgb(92, 66, 46), c2 = G.mixc(c1, '#000000', 0.35), c3 = G.mixc(c1, '#ffffff', 0.18);
    const bob = $('g', {}, root); rig.N = { bob: 0, headU: 0, flap: 0, bodyRot: 0, sx: 1, sy: 1, walk: 0 };
    if (v === 1) { poly(bob, [[-24, -240], [40, -250], [70, -236], [30, -222], [-20, -226]], c1); poly(bob, [[40, -250], [58, -266], [78, -250], [70, -236]], c1); poly(bob, [[78, -250], [100, -244], [78, -240]], c3); poly(bob, [[-24, -240], [-80, -224], [-72, -216], [-20, -226]], c2); rig.wL = joint(bob, 0, -236); poly(rig.wL.c, [[0, -236], [-60, -330], [10, -310], [70, -350], [30, -240]], c2); rig.wR = joint(bob, 0, -236); poly(rig.wR.c, [[0, -236], [-50, -170], [20, -196], [74, -158], [30, -234]], c1); ell(bob, 66, -252, 3, 3, rgb(240, 240, 255)); MK(rig, root, [['head', bob, 70, -250], ['eye', bob, 66, -252], ['body', bob, 0, -236]]); }
    else {
      const deer = v === 2, bx = 0, L = deer ? 150 : 170;
      rig.legs = [[-L * 0.62, 1], [-L * 0.46, -1], [L * 0.5, -1], [L * 0.66, 1]].map(([x, d], i) => { const j = joint(bob, x, -190); poly(j.c, [[x - 11, -190], [x + 11, -190], [x + 6, -100], [x + 9, -10], [x - 6, -10], [x - 8, -100]], i % 2 ? c2 : c1); poly(j.c, [[x - 8, -10], [x + 9, -10], [x + 10, 0], [x - 9, 0]], c2); return { j, d }; });
      poly(bob, [[-L * 0.8, -250], [-L * 0.2, -270], [L * 0.5, -262], [L * 0.8, -240], [L * 0.7, -190], [0, -170], [-L * 0.76, -186]], c1); poly(bob, [[-L * 0.8, -250], [-L * 0.2, -270], [L * 0.1, -262], [-L * 0.3, -230]], c3, { opacity: 0.35 });
      rig.tail = joint(bob, -L * 0.8, -246); poly(rig.tail.c, [[-L * 0.8, -250], [-L * 0.98, -230], [-L * 1.02, -130], [-L * 0.86, -190], [-L * 0.76, -230]], c2);
      rig.neck = joint(bob, L * 0.55, -250); const N = rig.neck.c; poly(N, [[L * 0.4, -270], [L * 0.62, -250], [L * 0.86, -360], [L * 0.7, -390]], c1); poly(N, [[L * 0.7, -390], [L * 0.86, -380], [L * 1.08, -320], [L * 1.12, -300], [L * 0.98, -296], [L * 0.8, -340]], c1); ell(N, L * 0.78, -372, 3, 3, rgb(230, 220, 200)); poly(N, [[L * 0.7, -390], [L * 0.76, -418], [L * 0.8, -388]], c2);
      if (deer) for (const [dx, h] of [[0, 90], [24, 70]]) poly(N, [[L * 0.74 + dx, -388], [L * 0.7 + dx - 18, -388 - h], [L * 0.7 + dx + 8, -388 - h * 0.5], [L * 0.7 + dx + 34, -388 - h * 0.9], [L * 0.8 + dx, -386]], c2);
      else poly(N, [[L * 0.52, -270], [L * 0.62, -250], [L * 0.7, -400], [L * 0.56, -380]], c2, { opacity: 0.8 });   // mane
      MK(rig, root, [['head', N, L * 0.9, -340], ['eye', N, L * 0.78, -372], ['body', bob, 0, -220]]);
    }
    rig.root = root; rig.dynHead = false;
    rig.apply = (P, t) => { const f = P.walk, ph = t * 7 * f; bob.setAttribute('transform', `translate(0 ${f2(-P.bob + (v === 1 ? 8 * Math.sin(t * 5) : 3 * Math.abs(Math.sin(ph))))}) rotate(${f2(P.bodyRot)} 0 -200)`);
      if (rig.legs) rig.legs.forEach((l) => l.j.set(f * 30 * Math.sin(ph + (l.d > 0 ? 0 : Math.PI)) * 0.9 + 0.0, 1, 1, 0, 0)); if (rig.neck) rig.neck.set(-12 * P.headU + 3 * Math.sin(t * 1.6), 1, 1, 0, 0); if (rig.tail) rig.tail.set(6 * Math.sin(t * 2.2 + 1) * (0.4 + f), 1, 1, 0, 0);
      if (rig.wL) { const fl = Math.sin(t * 11) * (0.3 + P.flap); rig.wL.set(-30 * fl, 1, 1, 0, 0); rig.wR.set(26 * fl, 1, 1, 0, 0); } };
    return rig;
  }
  const BEAST = { idle: (c) => ({ walk: 0, headU: 0, flap: 0, bob: 0 }), walk: (c) => ({ walk: c.p.speed || 1, headU: 0.2, bob: 0 }), rear: (c) => { const e = env(c.lt, 0.3); return { walk: 0, headU: 1.2 * e, bob: 20 * e, bodyRot: -22 * e }; }, fly: (c) => ({ flap: 1, bob: 0, walk: 0 }), fade: null }; BEAST.fade = BEAST.idle;
  // ------------------------------------------------------------------ register
  for (const [k, T] of [['eryx', ERYX], ['demeter', DEMETER], ['dryad', DRYAD], ['oread', OREAD], ['daughter', DAUGHTER], ['famine', FAMINE], ['aun', AUN], ['odin', ODIN], ['egil', EGIL], ['folk', FOLK]]) { G.ACTIONS[k] = T; G.RIGS[k] = (v) => buildMyth(k, v || 0); }
  G.ACTIONS.oak = OAK; G.RIGS.oak = buildOak; G.ACTIONS.chariot = CHARIOT; G.RIGS.chariot = buildChariot; G.ACTIONS.beast = BEAST; G.RIGS.beast = buildBeast;
  const hs = { eryx: 160, demeter: 160, dryad: 160, oread: 150, daughter: 150, famine: 165, aun: 160, odin: 170, egil: 150, folk: 160, oak: 400, chariot: 420, beast: 300 }, ho = { eryx: [0, -552], demeter: [0, -552], dryad: [0, -552], oread: [0, -552], daughter: [0, -552], famine: [0, -552], aun: [0, -552], odin: [0, -552], egil: [0, -552], folk: [0, -552], oak: [0, -820], chariot: [200, -200], beast: [150, -300] };
  G.MYTH_HEADSZ = hs; G.MYTH_HEADOFF = ho;
})(window);
