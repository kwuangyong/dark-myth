// rigs.js - cutout rigs (Church Grim, Vrykolakas) + action library. Coordinates match art/draw_art.py:
// local origin = feet, +x = facing direction, y down. Angles for limbs: degrees from straight-down, + = toward facing (forward).
(function (G) {
  const { $, joint, poly, ell, limb, rgb, K, KO, clamp, lerp, hash, EASE, newRig, f2 } = G;
  const rad = Math.PI / 180;
  const FUR = rgb(48, 56, 96), FUR_L = rgb(130, 148, 205), FUR_D = rgb(26, 30, 56), RIM = rgb(176, 194, 240), TOOTH = rgb(244, 240, 230);
  const SK = rgb(150, 172, 160), SK_D = rgb(104, 128, 122), SH = rgb(194, 190, 168), SH_D = rgb(150, 146, 128), CLAW = rgb(230, 222, 186);

  const mixc2 = (a, b, t) => G.mixc(a, b, t);
  function spikeRow(parent, cx, cy, rx, ry, t0, t1, n, h, col, seed) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const t = (t0 + (t1 - t0) * (i + 0.5) / n) * rad;
      const nx0 = Math.cos(t) / rx, ny0 = Math.sin(t) / ry, L = Math.hypot(nx0, ny0), nx = nx0 / L, ny = ny0 / L;
      const bx = cx + rx * 0.96 * Math.cos(t), by = cy + ry * 0.96 * Math.sin(t);
      const hh = h * (0.75 + hash(seed + i * 3.1) * 0.5), w = h * 0.55 * (360 / n / 40 > 1 ? 1 : 1) + 6;
      const j = joint(parent, bx, by);
      poly(j.c, [[bx - w, by], [bx + w, by], [bx, by - hh]], col);
      j.base = Math.atan2(nx, -ny) / rad; j.set(j.base);
      out.push(j);
    }
    return out;
  }

  // =============================================================== CHURCH GRIM
  function buildGrim() {
    const rig = newRig();
    const root = $('g'); const lift = $('g', { transform: 'translate(0 -36)' }, root);
    const body = joint(lift, -100, -140); rig.body = body;
    const B = body.c;
    // tail (2 segments)
    const tail = joint(B, -150, -230);
    poly(tail.c, [[-150, -230], [-215, -300], [-235, -270], [-230, -230], [-170, -150]], FUR);
    const tip = joint(tail.c, -215, -290);
    poly(tip.c, [[-215, -300], [-290, -350], [-270, -270], [-232, -268]], FUR);
    rig.tail = tail; rig.tip = tip;
    const leg = (hx, hy, col, w) => {
      const th = joint(B, hx, hy); if (col === FUR) { limb(th.c, [hx - 4, hy - 3], [hx - 4, hy + 79], w, w * 0.75, RIM); }
      limb(th.c, [hx, hy], [hx, hy + 82], w, w * 0.75, col);
      const sh = joint(th.c, hx, hy + 82); if (col === FUR) { limb(sh.c, [hx - 3, hy + 80], [hx - 3, hy + 160], w * 0.75, w * 0.55, RIM); }
      limb(sh.c, [hx, hy + 82], [hx, hy + 164], w * 0.75, w * 0.55, col);
      ell(sh.c, hx + 14, hy + 170, 36, 15, col);
      return { th, sh };
    };
    const far = G.mixc(FUR, '#000000', 0.3);
    rig.FF = leg(110, -140, far, 60); rig.RF = leg(-105, -145, far, 60);
    // torso
    ell(B, 0, -198, 178, 98, RIM); ell(B, 0, -186, 175, 94, FUR);
    ell(B, 120, -220, 88, 96, RIM); ell(B, 120, -207, 85, 92, FUR); ell(B, -112, -188, 88, 96, FUR);
    rig.spikes = spikeRow(B, 0, -195, 178, 98, 196, 340, 11, 26, mixc2(FUR, RIM, 0.45), 1).concat(spikeRow(B, 0, -195, 178, 98, 200, 336, 11, 16, FUR_D, 9));
    rig.RN = leg(-105, -145, FUR, 60); rig.FN = leg(110, -140, FUR, 60);
    // head on neck joint
    const hd = joint(B, 90, -250); rig.head = hd; const Hc = hd.c;
    const Hx = 222, Hy = -288;
    poly(Hc, [[70, -300], [190, -350], [270, -250], [170, -150], [60, -170]], FUR);
    rig.nspikes = spikeRow(Hc, 150, -255, 90, 100, 200, 300, 6, 30, FUR, 5);
    ell(Hc, Hx, Hy - 3, 80, 72, RIM); ell(Hc, Hx - 3, Hy + 4, 78, 68, FUR);
    const ear1 = joint(Hc, Hx - 35, Hy - 52); poly(ear1.c, [[Hx - 52, Hy - 40], [Hx - 18, Hy - 64], [Hx - 40, Hy - 150]], FUR);
    const ear2 = joint(Hc, Hx + 14, Hy - 54); poly(ear2.c, [[Hx - 4, Hy - 56], [Hx + 34, Hy - 52], [Hx + 20, Hy - 138]], FUR_L); poly(ear2.c, [[Hx - 4, Hy - 56], [Hx + 34, Hy - 52], [Hx + 22, Hy - 118]], FUR);
    rig.ear1 = ear1; rig.ear2 = ear2;
    // mouth: cavity (dynamic), jaw joint
    rig.cav = $('polygon', { fill: rgb(120, 10, 28), points: '0,0' }, Hc);
    const hinge = [Hx + 30, Hy + 30]; rig.hinge = hinge; rig.Hx = Hx; rig.Hy = Hy;
    const jaw = joint(Hc, hinge[0], hinge[1]); rig.jaw = jaw;
    poly(jaw.c, [[Hx + 20, Hy + 22], [Hx + 160, Hy + 22], [Hx + 150, Hy + 54], [Hx + 20, Hy + 62]], FUR);
    rig.lteeth = $('g', {}, jaw.c);
    for (let i = 0; i < 4; i++) { const tx = Hx + 60 + i * 28; poly(rig.lteeth, [[tx, Hy + 22], [tx + 14, Hy + 22], [tx + 7, Hy + 2]], TOOTH); }
    poly(Hc, [[Hx + 20, Hy - 36], [Hx + 160, Hy - 14], [Hx + 160, Hy + 22], [Hx + 20, Hy + 40]], FUR);
    poly(Hc, [[Hx + 20, Hy - 36], [Hx + 160, Hy - 14], [Hx + 160, Hy - 4], [Hx + 20, Hy - 22]], FUR_L);
    rig.uteeth = $('g', {}, Hc);
    for (let i = 0; i < 4; i++) { const tx = Hx + 66 + i * 26; poly(rig.uteeth, [[tx, Hy + 24], [tx + 13, Hy + 22], [tx + 6, Hy + 44]], TOOTH); }
    ell(Hc, Hx + 160, Hy - 4, 17, 14, rgb(8, 8, 16)); ell(Hc, Hx + 154, Hy - 9, 5, 4, FUR_L);
    // eye
    const ex = Hx + 54, ey = Hy - 22;
    rig.glow = $('circle', { cx: ex, cy: ey, r: 44, fill: 'url(#gRed)' }, Hc);
    const eye = joint(Hc, ex, ey); rig.eye = eye;
    rig.eyeEll = ell(eye.c, ex, ey, 16, 12, '#ff3838'); G.reg(rig.eyeEll, '#ff3838'); ell(eye.c, ex + 3, ey, 7, 9, rgb(255, 214, 200));
    rig.brow = joint(Hc, ex, ey - 10); poly(rig.brow.c, [[ex - 26, ey - 22], [ex + 24, ey - 6], [ex + 24, ey - 16], [ex - 26, ey - 40]], FUR_D);
    // close-up detail: eye specular, iris ring, wet nose shine, gum line; markers for the shot system
    ell(eye.c, ex - 5, ey - 4, 3.2, 3.2, '#ffffff'); ell(eye.c, ex + 6, ey + 4, 1.8, 1.8, '#ffffff');
    $('ellipse', { cx: ex, cy: ey, rx: 16, ry: 12, fill: 'none', stroke: '#8a0d18', 'stroke-width': 2.5 }, eye.c);
    ell(Hc, Hx + 152, Hy - 12, 6, 3, '#9aa8d8');
    rig.mk = {}; const mk = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); };
    mk('head', Hc, Hx, Hy); mk('eye', Hc, ex, ey); mk('mouth', Hc, Hx + 110, Hy + 34); mk('jaw', jaw.c, Hx + 110, Hy + 40); mk('nose', Hc, Hx + 160, Hy - 4); mk('body', B, 0, -195); mk('tail', tail.c, -150, -230);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, tail1: 0, tail2: 0, head: 0, jaw: 0.08, ear: 0, hackle: 1, FN: [4, -4], FF: [4, -4], RN: [8, -10], RF: [8, -10], eye: 1, glow: 1, brow: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, amber: 0 };
    rig.apply = (P, t) => {
      const sh = P.shakeX, shy = P.shakeY;
      body.set(P.bodyRot, P.sx, P.sy, sh, P.bodyY + shy);
      tail.set(-P.tail1 + 5 * Math.sin(t * 1.7), 1, 1); tip.set(-P.tail2 + 9 * Math.sin(t * 2.3 + 1), 1, 1);
      for (const k of ['FN', 'FF', 'RN', 'RF']) { const L = rig[k], a = P[k]; L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      hd.set(P.head);
      ear1.set(-P.ear * 1.0 + 3 * Math.sin(t * 1.3)); ear2.set(-P.ear * 0.8 + 2 * Math.sin(t * 1.1 + 2));
      const jw = clamp(P.jaw, 0, 1.2); jaw.set(jw * 30);
      // dynamic cavity
      const a = jw * 30 * rad, hx = hinge[0], hy = hinge[1];
      const jt = (px, py) => { const dx = px - hx, dy = py - hy; return [hx + dx * Math.cos(a) - dy * Math.sin(a), hy + dx * Math.sin(a) + dy * Math.cos(a)]; };
      const l0 = jt(Hx + 20, Hy + 22), l1 = jt(Hx + 160, Hy + 22);
      rig.cav.setAttribute('points', [[Hx + 24, Hy + 24], [Hx + 160, Hy + 18], l1, l0].map((q) => f2(q[0]) + ',' + f2(q[1])).join(' '));
      rig.cav.setAttribute('opacity', jw > 0.15 ? 1 : 0);
      const to = clamp((jw - 0.18) * 6);
      rig.lteeth.setAttribute('opacity', to); rig.uteeth.setAttribute('opacity', to);
      rig.spikes.forEach((s, i) => s.set(s.base + 3 * Math.sin(t * 9 + i) * (P.hackle > 1.2 ? 1.5 : 0.3), 1, P.hackle));
      rig.nspikes.forEach((s, i) => s.set(s.base, 1, P.hackle));
      const bl = P.eye * (1 - blink(t, 3.1)); eye.set(0, 1, Math.max(0.06, bl));
      rig.eyeEll.setAttribute('fill', G.mixc('#ff3838', '#ffb347', clamp(P.amber))); rig.glow.setAttribute('r', 44 * P.glow); rig.glow.setAttribute('opacity', clamp(0.55 + 0.35 * P.glow));
      rig.brow.set(P.brow * 14, 1, 1, 0, P.brow * 6);
    };
    return rig;
  }
  const blink = (t, per) => { const x = (t % per) / per; return x > 0.94 ? Math.sin((x - 0.94) / 0.06 * Math.PI) : 0; };

  // =============================================================== VRYKOLAKAS
  function buildVry() {
    const rig = newRig();
    const root = $('g'); const lift = $('g', {}, root);
    const body = joint(lift, 0, -100); rig.body = body; const B = body.c;
    const arm = (sx, sy, parent) => {
      const up = joint(parent, sx, sy); limb(up.c, [sx, sy], [sx, sy + 100], 30, 23, SK);
      const fo = joint(up.c, sx, sy + 100); limb(fo.c, [sx, sy + 100], [sx, sy + 196], 23, 18, SK);
      ell(fo.c, sx, sy + 196, 20, 18, SK_D);
      const claws = [];
      for (let i = -2; i <= 2; i++) { const c = joint(fo.c, sx, sy + 196); poly(c.c, [[sx - 5, sy + 202], [sx + 5, sy + 202], [sx, sy + 196 + 74 - Math.abs(i) * 6]], CLAW); c.k = i; claws.push(c); }
      return { up, fo, claws };
    };
    rig.aL = arm(-60, -340, B);
    const legs = [];
    for (const hx of [-24, 24]) {
      const lg = joint(B, hx, -100); limb(lg.c, [hx, -100], [hx, 0], 24, 17, SK_D); ell(lg.c, hx + 12, 3, 26, 9, SK_D); legs.push(lg);
    }
    rig.legs = legs;
    // shroud (dynamic path)
    rig.sh1 = reg(SH); rig.sh2 = reg(SH_D);
    function reg(c) { const e = $('path', { fill: c }, B); G.reg(e, c); return e; }
    poly(B, [[-22, -352], [22, -352], [0, -300]], SK_D);
    for (const fx of [-50, -20, 25, 58]) poly(B, [[fx, -300], [fx + 8, -80], [fx - 6, -80]], SH_D, { opacity: 0.6 });
    for (const [sx_, sy_, rr] of [[-40, -140, 20], [36, -190, 14], [-10, -100, 16]]) ell(B, sx_, sy_, rr, rr * 0.7, rgb(96, 82, 62), { opacity: 0.55 });
    poly(B, [[-62, -230], [-34, -200], [-70, -178]], rgb(30, 28, 34)); poly(B, [[52, -130], [74, -96], [40, -104]], rgb(30, 28, 34));
    rig.aR = arm(60, -340, B);
    const hd = joint(B, 0, -385); rig.head = hd; const Hc = hd.c;
    limb(Hc, [0, -352], [0, -385], 30, 28, SK_D);
    const hy = -425; rig.hy = hy;
    ell(Hc, 0, hy, 70, 90, SK_D); ell(Hc, -5, hy - 4, 65, 85, SK);
    ell(Hc, -34, hy + 30, 16, 26, SK_D, { opacity: 0.6 }); ell(Hc, 34, hy + 30, 16, 26, SK_D, { opacity: 0.6 });
    const hair = rgb(70, 80, 78);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) limb(Hc, [s * 64, hy - 20 + i * 16], [s * (84 + i * 6), hy + 20 + i * 24], 6, 2, hair);
    limb(Hc, [-8, hy - 88], [-24, hy - 118], 5, 2, hair); limb(Hc, [10, hy - 88], [30, hy - 112], 5, 2, hair);
    // eyes
    rig.eyes = [];
    for (const s of [-1, 1]) {
      const gl = $('circle', { cx: s * 26, cy: hy - 8, r: 40, fill: 'url(#gRed)', opacity: 0 }, Hc);
      const e = joint(Hc, s * 26, hy - 8);
      ell(e.c, s * 26, hy - 8, 21, 29, rgb(14, 16, 24));
      const pu = ell(e.c, s * 26, hy - 6, 4.5, 4.5, rgb(190, 240, 200)); G.reg(pu, rgb(190, 240, 200));
      ell(e.c, s * 26 - 6, hy - 18, 3.4, 3.4, '#ffffff'); rig.eyes.push({ e, pu, gl });
    }
    poly(Hc, [[-8, hy + 12], [8, hy + 12], [0, hy + 34]], rgb(60, 78, 74));
    // mouth: cavity + upper teeth behind chin; grin overlay on top
    rig.cav = $('rect', { x: -40, y: hy + 46, width: 80, height: 10, rx: 6, fill: rgb(36, 12, 20) }, Hc);
    rig.ut = $('g', {}, Hc);
    for (let tx = -36; tx <= 36; tx += 12) poly(rig.ut, [[tx, hy + 46], [tx + 10, hy + 46], [tx + 5, hy + 60]], rgb(236, 232, 206));
    const chin = joint(Hc, 0, hy + 46); rig.chin = chin;
    ell(chin.c, 0, hy + 82, 46, 38, SK_D); ell(chin.c, -3, hy + 80, 43, 34, SK);
    rig.lt = $('g', {}, chin.c);
    for (let tx = -28; tx <= 28; tx += 14) poly(rig.lt, [[tx, hy + 46], [tx + 10, hy + 46], [tx + 5, hy + 34]], rgb(236, 232, 206));
    rig.grin = $('g', {}, Hc);
    poly(rig.grin, [[-46, hy + 46], [46, hy + 46], [30, hy + 72], [0, hy + 78], [-30, hy + 72]], rgb(36, 12, 20));
    for (let tx = -40; tx <= 40; tx += 11) poly(rig.grin, [[tx, hy + 46], [tx + 9, hy + 46], [tx + 4, hy + 60]], rgb(236, 232, 206));
    for (let tx = -30; tx <= 30; tx += 15) poly(rig.grin, [[tx, hy + 76], [tx + 10, hy + 74], [tx + 5, hy + 62]], rgb(236, 232, 206));
    rig.slit = poly(Hc, [[-34, hy + 52], [34, hy + 52], [26, hy + 56], [0, hy + 58], [-26, hy + 56]], rgb(30, 40, 40));
    // close-up detail: eye sockets / bags, skin cracks, eye specular; markers
    for (const sd of [-1, 1]) { $('ellipse', { cx: sd * 26, cy: hy + 14, rx: 24, ry: 9, fill: SK_D, opacity: 0.8 }, Hc); $('ellipse', { cx: sd * 26, cy: hy - 8, rx: 25, ry: 33, fill: 'none', stroke: rgb(70, 92, 88), 'stroke-width': 3 }, Hc); }
    for (const d of ['M-44 ' + (hy - 40) + ' l12 14 l-6 12', 'M40 ' + (hy - 52) + ' l-10 16 l8 10', 'M-8 ' + (hy + 6) + ' l-4 16', 'M30 ' + (hy + 40) + ' l12 -8 l4 12']) $('path', { d, stroke: rgb(70, 92, 88), 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' }, Hc);
    rig.mk = {}; const mk = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); };
    mk('head', Hc, 0, hy); mk('eye', Hc, 0, hy - 8); mk('mouth', Hc, 0, hy + 56); mk('hand', rig.aR.fo.c, 60, -144); mk('claw', rig.aR.fo.c, 60, -80); mk('handL', rig.aL.fo.c, -60, -144); mk('body', B, 0, -230);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, head: 0, open: 0, grin: 0, aL: [-12, -6], aR: [14, 8], lL: -6, lR: 6, flap: 1, eye: 1, wide: 0, rage: 0, shakeX: 0, shakeY: 0, grip: 1, sink: 0, trail: 0, headX: 0 };
    rig.apply = (P, t) => {
      body.set(P.bodyRot, 1, 1, P.shakeX, P.bodyY + P.sink + P.shakeY);
      legs[0].set(-P.lL); legs[1].set(-P.lR);
      for (const [A, a] of [[rig.aL, P.aL], [rig.aR, P.aR]]) {
        A.up.set(-a[0]); A.fo.set(-(a[1] - a[0]));
        A.claws.forEach((c) => c.set(c.k * 20 * P.grip));
      }
      hd.set(P.head, 1, 1, P.headX, 0);
      const op = clamp(P.open, 0, 1.2);
      chin.set(0, 1, 1, 0, op * 36);
      rig.cav.setAttribute('height', 8 + op * 36); rig.cav.setAttribute('opacity', op > 0.04 ? 1 : 0);
      rig.ut.setAttribute('opacity', op > 0.04 ? 1 : 0); rig.lt.setAttribute('opacity', op > 0.15 ? 1 : 0);
      const gr = clamp(P.grin) * clamp(1 - op * 5);
      rig.grin.setAttribute('opacity', gr); rig.slit.setAttribute('opacity', clamp(1 - gr) * clamp(1 - op * 8));
      const bl = 1 - blink(t, 4.3 + 0.0); const es = P.eye * bl * (1 + P.wide * 0.18);
      const rc = G.mixc(rgb(190, 240, 200), rgb(255, 60, 60), clamp(P.rage));
      rig.eyes.forEach((E) => { E.e.set(0, 1 + P.wide * 0.1, Math.max(0.06, es)); E.pu.setAttribute('fill', rc); E.pu.setAttribute('rx', 4.5 + P.wide * 2 + P.rage * 1.5); E.pu.setAttribute('ry', 4.5 + P.wide * 2 + P.rage * 1.5); E.gl.setAttribute('opacity', clamp(P.rage) * 0.8); });
      // shroud: hem flutters, trails behind movement (trail > 0 pushes hem backwards)
      const hem = [], xs = []; for (let x = -100; x <= 100; x += 25) xs.push(x);
      xs.forEach((x, i) => { hem.push([x - P.trail * (0.4 + (i % 2) * 0.5) + P.flap * 6 * Math.sin(t * 3.2 + i * 0.9), -48 + (i % 2) * -38 + P.flap * 7 * Math.sin(t * 2.6 + i * 1.7)]); });
      const hr = hem.slice().reverse();
      const pts = [[-62, -352], [62, -352], [84, -250], [100 - P.trail * 0.2, -90]].concat(hr).concat([[-100 - P.trail * 0.2, -90], [-84, -250]]);
      rig.sh1.setAttribute('d', 'M' + pts.map((q) => f2(q[0]) + ' ' + f2(q[1])).join('L') + 'Z');
      const p2 = [[10, -352], [62, -352], [84, -250], [100 - P.trail * 0.2, -90]].concat(hr.filter((q) => q[0] >= 20)).concat([[40, -70]]);
      rig.sh2.setAttribute('d', 'M' + p2.map((q) => f2(q[0]) + ' ' + f2(q[1])).join('L') + 'Z');
    };
    return rig;
  }

  // =============================================================== ACTIONS
  // action(ctx) -> partial pose. ctx: {t: actor time, lt: seconds since cue start, dur, u: progress 0..1, p: cue params}
  const env = (lt, a) => EASE.smooth(clamp(lt / a));
  // smooth tremor (<= ~2 Hz, two incommensurate sines) replaces the old 5-7 Hz sin(t*30..40) shakes: fear reads as a slow shiver, not jitter
  const shiv = (t, k = 1) => 0.6 * Math.sin(t * 11 * k) + 0.4 * Math.sin(t * 7.3 * k + 1.3);
  // smooth value-noise in [-1,1] (cosine-interpolated lattice, rate in lattice points/s): continuous, never per-frame random
  const snoise = (t, seed = 0) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f), a = hash(i * 12.9898 + seed * 78.233) * 2 - 1, b = hash((i + 1) * 12.9898 + seed * 78.233) * 2 - 1; return a + (b - a) * u; };
  const legPh = (phi, c, A, Bd) => { const a1 = c + A * Math.sin(phi), lift = Math.max(0, Math.cos(phi)); return [a1, a1 - Bd * lift]; };
  const GRIM = {
    idle: (c) => ({ bodyY: 2 * Math.sin(c.t * 2.2), head: 3 * Math.sin(c.t * 1.6), tail1: 6 * Math.sin(c.t * 1.2), jaw: 0.06 + 0.03 * Math.sin(c.t * 2.2), hackle: 1 }),
    walk: (c) => { const sp = c.p.speed || 1.1, f = 2 * Math.PI * sp * c.lt;
      return { bodyY: 2.5 * Math.sin(2 * f), bodyRot: 2 * Math.sin(f), head: 8 + 5 * Math.sin(f), jaw: 0.06, tail1: 10 * Math.sin(f), hackle: 0.9,
        RN: legPh(f, 8, 26, 22), FN: legPh(f + Math.PI / 2, 6, 26, 22), RF: legPh(f + Math.PI, 8, 26, 22), FF: legPh(f + 1.5 * Math.PI, 6, 26, 22) }; },
    run: (c) => { const sp = c.p.speed || 2.3, f = 2 * Math.PI * sp * c.lt;
      return { bodyY: 8 * Math.sin(2 * f + 1) - 6, bodyRot: 6 + 5 * Math.sin(f), head: 12 + 5 * Math.sin(f + 1), jaw: 0.3 + 0.12 * Math.sin(f), tail1: -28, tail2: -15, ear: 25, hackle: 0.8, glow: 1.3,
        FN: legPh(f, 18, 52, 55), FF: legPh(f + 0.5, 18, 52, 55), RN: legPh(f + Math.PI, -10, 50, 50), RF: legPh(f + Math.PI + 0.5, -10, 50, 50) }; },
    growl: (c) => { const e = env(c.lt, 0.3), tr = Math.sin(c.lt * 55) * e;
      return { bodyY: 14 * e, bodyRot: 3 * e, head: 14 * e + 1.5 * tr, jaw: 0.08 + (0.6 + 0.08 * tr) * e, hackle: 1 + 0.55 * e, ear: 28 * e, glow: 1 + 0.5 * e, brow: e, shakeX: 2.5 * tr, shakeY: 1.2 * Math.sin(c.lt * 63) * e, tail1: -22 * e + 3 * tr, tail2: -10 * e,
        FN: [4 - 20 * e, -4 + 12 * e], FF: [4 - 18 * e, -4 + 10 * e], RN: [8 - 28 * e, -10 + 26 * e], RF: [8 - 28 * e, -10 + 26 * e] }; },
    crouch: (c) => { const e = env(c.lt, 0.35);
      return { bodyY: 26 * e, bodyRot: 6 * e, head: 18 * e, jaw: 0.1, hackle: 1.2, ear: 20 * e, glow: 1.4, brow: e, tail1: -12 * e,
        FN: [4 - 40 * e, -4 + 30 * e], FF: [4 - 36 * e, -4 + 30 * e], RN: [8 - 46 * e, -10 + 44 * e], RF: [8 - 46 * e, -10 + 44 * e] }; },
    lunge: (c) => KO(c.u, [[0, { bodyY: 14, bodyRot: 3, head: 14, jaw: 0.65, hackle: 1.5, brow: 1, glow: 1.5, FN: [-16, 8], FF: [-14, 6], RN: [-20, 16], RF: [-20, 16], tail1: -20 }],
      [0.28, { bodyY: 30, bodyRot: -4, head: 20, jaw: 0.5, FN: [-40, 24], FF: [-36, 24], RN: [-44, 40], RF: [-44, 40] }],
      [0.5, { bodyY: -6, bodyRot: 14, head: 6, jaw: 0.95, FN: [95, 82], FF: [88, 78], RN: [-80, -70], RF: [-74, -64], tail1: -35, tail2: -25, ear: 30 }],
      [0.85, { bodyY: 0, bodyRot: 12, jaw: 0.95, FN: [92, 80], FF: [86, 76], RN: [-78, -68], RF: [-72, -62] }],
      [1, { bodyRot: 10, jaw: 0.7, FN: [70, 62], FF: [64, 56], RN: [-60, -56], RF: [-56, -50] }]], 'inOut'),
    jump: (c) => KO(c.u, [[0, { bodyY: 26, bodyRot: 6, head: 18, jaw: 0.1, glow: 1.4, hackle: 1.2, FN: [-36, 26], FF: [-34, 26], RN: [-40, 40], RF: [-40, 40] }],
      [0.2, { bodyY: 36, bodyRot: 8, head: 22, FN: [-46, 34], FF: [-44, 34], RN: [-52, 50], RF: [-52, 50] }],
      [0.4, { bodyY: -4, bodyRot: -6, head: -6, jaw: 0.7, FN: [70, 40], FF: [64, 36], RN: [-70, -40], RF: [-66, -36], tail1: -25 }],
      [0.75, { bodyY: 0, bodyRot: 10, head: 8, jaw: 0.6, FN: [30, 10], FF: [24, 6], RN: [-30, -20], RF: [-26, -16], hackle: 1.4 }],
      [1, { bodyY: 8, bodyRot: 6, head: 10, jaw: 0.3, FN: [10, 0], FF: [8, -2], RN: [-10, -14], RF: [-8, -12] }]], 'inOut'),
    land: (c) => KO(c.u, [[0, { bodyY: 24, bodyRot: 6, head: 14, jaw: 0.4, FN: [-30, 20], FF: [-28, 20], RN: [-30, 26], RF: [-30, 26], sy: 0.94, sx: 1.04 }],
      [0.6, { bodyY: 8, bodyRot: 2, head: 6, jaw: 0.3, sy: 1, sx: 1 }], [1, { bodyY: 0, bodyRot: 0, head: 4, jaw: 0.1, FN: [4, -4], FF: [4, -4], RN: [8, -10], RF: [8, -10] }]], 'out'),
    bite: (c) => { const f = c.lt * 7 * Math.PI; const j = 0.5 + 0.45 * Math.sin(f - Math.PI / 2) * -1;
      return { bodyRot: 10, head: 18 + 8 * Math.abs(Math.sin(f)), jaw: clamp(0.5 + 0.45 * Math.cos(f), 0, 1), hackle: 1.4, glow: 1.5, brow: 1, bodyY: 6, FN: [52, 70], FF: [48, 66], RN: [-38, -60], RF: [-34, -56], shakeX: 2 * Math.sin(c.lt * 50) }; },
    blocked: (c) => { const e = env(c.lt, 0.2), f = c.lt * 2 * Math.PI * 2.2;
      return { bodyRot: -26 * e, bodyY: -10 * e, head: -4 * e, jaw: 0.7 * e, hackle: 1.5, glow: 1.5, brow: 1, ear: 30, shakeX: 2 * Math.sin(c.lt * 45) * e,
        FN: [4 + (121 + 18 * Math.sin(f)) * e, -4 + (116 + 12 * Math.sin(f)) * e], FF: [4 + (121 - 18 * Math.sin(f)) * e, -4 + (116 - 12 * Math.sin(f)) * e], RN: [8 + 10 * e, -10 + 4 * e], RF: [8 + 10 * e, -10 + 4 * e] }; },
    howl: (c) => { const e = env(c.lt, 0.5);
      return { bodyRot: -10 * e, bodyY: 4 * e, head: -46 * e, jaw: 0.1 + 0.5 * e + 0.05 * Math.sin(c.lt * 9) * e, eye: 1 - 0.55 * e, tail1: 18 * e, hackle: 1 + 0.15 * e, glow: 1.2, ear: -12 * e, sy: 1 + 0.02 * Math.sin(c.lt * 5) * e,
        FN: [4 + 6 * e, -4], FF: [4 + 6 * e, -4], RN: [8, -10], RF: [8, -10] }; },
    drag: (c) => { const f = 2 * Math.PI * 0.8 * c.lt;
      return { bodyRot: 9, bodyY: 14, head: 34, jaw: 0.25, hackle: 0.9, tail1: 18, glow: 1.2, FN: legPh(f, 36, 14, 16), FF: legPh(f + Math.PI, 36, 14, 16), RN: legPh(f + 1.5, 20, 14, 16), RF: legPh(f + 1.5 + Math.PI, 20, 14, 16) }; },
    recoil: (c) => { const e = EASE.outCubic(clamp(c.lt / 0.18)) * (1 - 0.5 * EASE.smooth(clamp((c.lt - 0.2) / 0.5)));
      return { bodyRot: -14 * e, bodyY: 8 * e, head: -14 * e, jaw: 0.65 * e, eye: 1 - 0.5 * e, hackle: 1.3, glow: 1.5, FN: [4 + 30 * e, -4 + 20 * e], FF: [4 + 30 * e, -4 + 20 * e], RN: [8 - 20 * e, -10 - 10 * e], RF: [8 - 20 * e, -10 - 10 * e], shakeX: 3 * Math.sin(c.lt * 60) * (1 - EASE.smooth(clamp(c.lt / 0.6))) }; },
    fade: (c) => GRIM.idle(c),
    talk: (c) => { const a = c.amp || 0; return { jaw: 0.05 + 0.5 * a, head: 5 - 5 * a + 2 * Math.sin(c.t * 1.4), bodyY: 2 * Math.sin(c.t * 2.2), hackle: 0.75, glow: 0.85, brow: 0, amber: 0.6, ear: -6, eye: 0.9, tail1: 8 * Math.sin(c.t * 1.8), shakeX: 0 }; },
    'shake-fur': (c) => { const d = Math.exp(-c.lt * 2.2), e = EASE.smooth(clamp((c.lt - 0.9) / 0.4)); return { shakeX: 7 * Math.sin(c.lt * 48) * d, sx: 1 + 0.03 * Math.sin(c.lt * 48) * d, hackle: 1 + 0.5 * d, head: -14 * e + 3 * Math.sin(c.t * 1.6), jaw: 0.1, glow: 1.3, ear: 15 * e, tail1: 10 * Math.sin(c.t * 1.2) }; },
    sit: (c) => { const e = env(c.lt, 0.5); return { bodyRot: -30 * e, bodyY: 36 * e, head: 18 * e, jaw: 0.06, amber: e, glow: 0.9, brow: 0, tail1: 20 * Math.sin(c.t * 4), tail2: 15 * Math.sin(c.t * 4 + 1), RN: [8 + 78 * e, -10 - 60 * e], RF: [8 + 78 * e, -10 - 60 * e], FN: [4 - 4 * e, -4 + 4 * e], FF: [4 - 4 * e, -4 + 4 * e], hackle: 0.8, sy: 1 + 0.012 * Math.sin(c.t * 2) }; },
    down: (c) => { const e = env(c.lt, 0.45), br = Math.sin(c.t * 3.2); return { bodyY: 66 * e, bodyRot: -6 * e, head: 44 * e, jaw: 0.14 * e + 0.02 * br, eye: 1 - 0.62 * e + 0.0, glow: 0.7, hackle: 0.8, ear: 28 * e, tail1: 10 * e, sy: 1 + 0.02 * br, FN: [4 + 86 * e, -4 + 80 * e], FF: [4 + 70 * e, -4 + 62 * e], RN: [8 - 78 * e, -10 - 70 * e], RF: [8 - 66 * e, -10 - 56 * e], amber: 0.0 }; },
    weak: (c) => { const e = env(c.lt, 0.3), tr = Math.sin(c.lt * 26); return { bodyY: 18 * e, head: 26 * e, jaw: 0.1, ear: 30 * e, glow: 0.5, eye: 0.65, hackle: 0.7, tail1: 14 * e, shakeX: 1.4 * tr * e, FN: [4 - 14 * e + 3 * tr, -4 + 10 * e], FF: [4 - 12 * e - 3 * tr, -4 + 10 * e], RN: [8 - 26 * e + 3 * tr, -10 + 22 * e], RF: [8 - 26 * e - 3 * tr, -10 + 22 * e] }; },
    dangle: (c) => { const f = c.lt * 14; return { bodyRot: -68, bodyY: 0, head: -28, jaw: 0.55 + 0.1 * Math.sin(f), hackle: 1.4, glow: 1.4, brow: 1, ear: 30, tail1: 20 + 12 * Math.sin(f), shakeX: 1.5 * Math.sin(f * 2), FN: [30 + 18 * Math.sin(f), 10], FF: [24 - 18 * Math.sin(f), 6], RN: [-30 + 38 * Math.sin(f + 1), -40], RF: [-24 - 38 * Math.sin(f + 1), -30] }; },
    'bite-shake': (c) => { const f = c.lt * 30; return { bodyRot: 12, bodyY: 10, head: 22 + 6 * Math.sin(f), jaw: 0.1 + 0.05 * Math.sin(f * 0.5), shakeX: 9 * Math.sin(f), hackle: 1.5, glow: 1.6, brow: 1, ear: 30, FN: [52, 70], FF: [48, 66], RN: [-38, -60], RF: [-34, -56], tail1: -20 }; },
    crawl: (c) => { const f = 2 * Math.PI * 0.7 * c.lt, e = env(c.lt, 0.25); return { bodyY: 44 * e, bodyRot: 12 * e, head: 38 * e, jaw: 0.2, eye: 0.7, glow: 0.8, hackle: 0.8, ear: 26 * e, tail1: 14, FN: [50 + 34 * Math.sin(f), 60 + 20 * Math.sin(f)], FF: [50 - 34 * Math.sin(f), 60 - 20 * Math.sin(f)], RN: [-30, -12], RF: [-26, -10], sy: 0.98 }; },
    'paw-line': (c) => { const e = env(c.lt, 0.35), f = 2 * Math.PI * 1.0 * c.lt * (1 - e); return { bodyRot: -8 * e, bodyY: 4, head: 8, jaw: 0.1, glow: 1.4, brow: 0.6, hackle: 1.1, FN: [60 * e + 6 * Math.sin(f), 40 * e], FF: [10, 0], RN: [8, -10], RF: [8, -10] }; },
    stalk: (c) => { const f = 2 * Math.PI * (c.p.speed || 0.7) * c.lt; return { bodyY: 16, bodyRot: 4, head: 20, jaw: 0.5, hackle: 1.4, glow: 1.4, brow: 1, ear: 28, tail1: -14, RN: legPh(f, 0, 22, 18), FN: legPh(f + Math.PI / 2, -4, 22, 18), RF: legPh(f + Math.PI, 0, 22, 18), FF: legPh(f + 1.5 * Math.PI, -4, 22, 18) }; },
    dig: (c) => { const f = 2 * Math.PI * 2.4 * c.lt; return { bodyRot: 16, bodyY: 20, head: 30, jaw: 0.1, glow: 1, FN: [26 + 40 * Math.sin(f), 0], FF: [26 - 40 * Math.sin(f), 0], hackle: 0.9, tail1: 8 * Math.sin(f), shakeX: 2 * Math.sin(f) }; },
    bristle: (c) => { const e = env(c.lt, 0.5); return { sx: 1 + 0.1 * e, sy: 1 + 0.1 * e, hackle: 1 + 1.0 * e, glow: 1 + 1.0 * e, brow: e, jaw: 0.5 * e, head: 10 * e, ear: 34 * e, bodyY: -4 * e, shakeX: 1.2 * Math.sin(c.lt * 50) * e, FN: [4 + 8 * e, -4], FF: [4 + 8 * e, -4], RN: [8 - 6 * e, -10], RF: [8 - 6 * e, -10], tail1: -26 * e }; },
    alert: (c) => ({ head: -10, ear: -10, glow: 1.2, eye: 1, jaw: 0.04, bodyY: 0, tail1: 5 * Math.sin(c.t * 2), hackle: 1 }),
    'stand-up': (c) => KO(c.u, [[0, { bodyY: 66, head: 44, eye: 0.38, FN: [90, 84], FF: [74, 66], RN: [-70, -80], RF: [-58, -66], glow: 0.7, ear: 28, hackle: 0.8 }], [0.5, { bodyY: 30, head: 30, eye: 0.7, FN: [30, 40], FF: [20, 28], RN: [-30, -30], RF: [-24, -24] }], [0.85, { bodyY: 12, head: 20, eye: 1, FN: [0, 0], FF: [0, 0], RN: [0, 0], RF: [0, 0], glow: 1.1 }], [1, { bodyY: 4, head: 10, jaw: 0.1, glow: 1.2, hackle: 1.1, eye: 1, ear: 10 }]], 'inOut'),
  };

  const VRY = {
    idle: (c) => ({ bodyRot: 3 * Math.sin(c.t * 1.3), bodyY: 2 * Math.sin(c.t * 2.2), head: 4 * Math.sin(c.t * 1.1 + 1), headX: 3 * Math.sin(c.t * 1.1), aL: [-14 + 5 * Math.sin(c.t * 1.5), -8 + 6 * Math.sin(c.t * 1.9)], aR: [16 + 5 * Math.sin(c.t * 1.4 + 1), 10 + 6 * Math.sin(c.t * 1.7 + 2)], grip: 1 + 0.12 * Math.sin(c.t * 3), open: 0.05, flap: 1 }),
    rise: (c) => { const u = c.u; const shake = Math.sin(c.lt * 40) * clamp(1 - u * 1.5) * 3;
      return KO(u, [[0, { sink: 600, bodyRot: 18, head: 14, open: 0.4, aL: [160, 170], aR: [170, 176], lL: -10, lR: 10, grip: 1.4, wide: 0 }],
        [0.22, { sink: 470, aL: [150, 165], aR: [166, 172], grip: 1.5 }],
        [0.62, { sink: 170, bodyRot: 20, head: 12, open: 0.7, aL: [120, 100], aR: [150, 150], wide: 1, rage: 0.6 }],
        [0.85, { sink: 28, bodyRot: -4, head: -10, open: 0.9, aL: [50, 40], aR: [100, 80], grip: 1.3 }],
        [1, { sink: 0, bodyRot: 0, head: 0, open: 0.2, aL: [-12, -6], aR: [14, 8], lL: -6, lR: 6, grip: 1, wide: 0.3, rage: 0.5 }]], 'inOut', 0, shake); },
    walk: (c) => { const f = 2 * Math.PI * (c.p.speed || 0.75) * c.lt;
      return { bodyRot: 9, bodyY: 4 * Math.abs(Math.sin(f)), head: 10 + 4 * Math.sin(f), headX: 8, open: 0.25, grin: 0.5, aL: [78 + 10 * Math.sin(f), 92], aR: [84 - 10 * Math.sin(f), 96], lL: 24 * Math.sin(f), lR: -24 * Math.sin(f), trail: 40, rage: 0.4, wide: 0.2, grip: 1.1 }; },
    'claw-swipe': (c) => KO(c.u, [[0, { bodyRot: -3, head: -4, grin: 1, open: 0, aL: [-12, -6], aR: [14, 8], lL: -6, lR: 6 }],
      [0.35, { bodyRot: -14, head: -10, grin: 0, open: 0.35, aR: [-150, -168], aL: [-110, -130], grip: 1.5, rage: 0.8, lL: -14, lR: 12, bodyY: 4 }],
      [0.5, { bodyRot: -16, aR: [-155, -170], aL: [-112, -130], open: 0.5 }],
      [0.64, { bodyRot: 16, head: 10, open: 0.9, aR: [105, 150], aL: [88, 130], rage: 1, wide: 1, lL: -22, lR: 24, grip: 1.6, bodyY: -2, trail: -30 }],
      [0.82, { bodyRot: 14, aR: [118, 160], aL: [96, 140], open: 0.8, grip: 1.5 }],
      [1, { bodyRot: 8, head: 4, open: 0.4, aR: [100, 130], aL: [84, 110], lL: -14, lR: 14 }]], 'inOut'),
    grin: (c) => { const e = env(c.lt, 0.3), lg = Math.sin(c.lt * 17) * e;
      return { bodyY: 3 * lg, bodyRot: -3 * e + 1.5 * lg, head: -8 * e + 2 * lg, grin: 1, open: 0, aL: [-30 * e - 14 * (1 - e), -20], aR: [32 * e + 14 * (1 - e), 22], rage: 0.7 * e, wide: 0.4 * e, grip: 1.4, shakeX: 1.5 * lg }; },
    'grab-throw': (c) => KO(c.u, [[0, { bodyRot: 4, grin: 1, aL: [105, 100], aR: [110, 96], grip: 1.3, lL: -10, lR: 10 }],
      [0.35, { bodyRot: 12, head: 8, aL: [110, 98], aR: [112, 100], grip: 0.8, rage: 0.8 }],
      [0.55, { bodyRot: 14, aL: [112, 100], aR: [114, 100], grip: 0.6 }],
      [0.8, { bodyRot: -8, head: -8, aL: [-40, -30], aR: [-30, -20], grip: 1.6, open: 0.5, lL: -18, lR: 20, rage: 1 }],
      [1, { bodyRot: -6, aL: [-30, -20], aR: [-20, -10], open: 0.3 }]], 'inOut'),
    stagger: (c) => { const e = EASE.outCubic(clamp(c.lt / 0.2)), w = Math.sin(c.lt * 12) * (1 - 0.6 * clamp(c.lt / c.dur));
      return { bodyRot: -18 * e + 7 * w, head: -14 * e + 5 * w, open: 0.8, wide: 1, eye: 1, aL: [-20 + 70 * Math.sin(c.lt * 9), 30], aR: [20 - 70 * Math.sin(c.lt * 9), 30], lL: -26 * e + 10 * w, lR: 28 * e - 10 * w, rage: 0.3, grin: 0, bodyY: 3 * Math.abs(w), grip: 1.5 }; },
    choke: (c) => { const tr = Math.sin(c.lt * 40);
      return { bodyRot: 9, head: 6, grin: 1, rage: 1, aL: [120 + 2 * tr, 100], aR: [110 - 2 * tr, 96], grip: 0.7 + 0.05 * tr, shakeX: 1.5 * tr, lL: -16, lR: 16, trail: 10 }; },
    fall: (c) => { const e = EASE.inCubic(clamp(c.u / 0.8)), b = c.u > 0.8 ? Math.sin((c.u - 0.8) / 0.2 * Math.PI) * 4 : 0;
      return { bodyRot: 88 * e - b, bodyY: 78 * e, head: -10 * e, open: 0.6 * (1 - e) + 0.05, eye: 1 - 0.9 * e, aL: [-30 + 130 * (1 - e) - 100 * e, -10], aR: [20 + 140 * (1 - e), 40], lL: -5 - 25 * e, lR: 8 + 10 * e, grin: 0, flap: 1 - e * 0.7, wide: 1 - e, rage: 0 }; },
    twitch: (c) => { const k = Math.floor(c.lt * 9), j = hash(k) > 0.55 ? Math.sin(c.lt * 70) : 0;
      return { bodyRot: 88 + 1.5 * j, bodyY: 78, head: -10 + 6 * j, eye: 0.1, open: 0.08 + 0.1 * Math.abs(j), aL: [-130 + 14 * j, -10], aR: [20 + 12 * hash(k + 5) * j, 40], lL: -30 + 8 * j, lR: 18, grin: 0, flap: 0.3, grip: 1 + 0.4 * j }; },
    circle: (c) => { const f = 2 * Math.PI * 0.9 * c.lt, e = env(c.lt, 0.3); return { bodyRot: 12 * e, bodyY: 20 * e + 2 * Math.sin(2 * f), head: 14 * e, open: 0.4 * e, rage: 0.6 * e, wide: 0.3, aL: [40 * e - 12 * (1 - e), 70 * e], aR: [60 * e, 90 * e], lL: 14 * Math.sin(f) - 6, lR: -14 * Math.sin(f) + 6, grip: 1.5, trail: 10 }; },
    'fall-back': (c) => { const e = EASE.inCubic(clamp(c.u / 0.75)), b = c.u > 0.75 ? Math.sin((c.u - 0.75) / 0.25 * Math.PI) * 4 : 0; return { bodyRot: -86 * e + b, bodyY: 76 * e, head: 8 * e, open: 0.9, wide: 1, eye: 1, aL: [-40 - 90 * e, -20], aR: [40 + 70 * e, 30], lL: -10 - 10 * e, lR: 10 + 20 * e, rage: 0.6, grin: 0, flap: 1 - e * 0.5, grip: 1.5 }; },
    pinned: (c) => { const f = c.lt * 16; return { bodyRot: -86, bodyY: 76, head: 10 + 4 * Math.sin(f * 0.7), open: 0.95, wide: 1, rage: 0.7, aL: [-120 + 50 * Math.sin(f), -60 + 40 * Math.cos(f)], aR: [110 - 50 * Math.sin(f + 1), 70 + 30 * Math.cos(f)], lL: -20 + 24 * Math.sin(f + 2), lR: 24 - 24 * Math.sin(f), shakeX: 2.5 * Math.sin(f * 3), grip: 1.6, flap: 0.5 }; },
    'crawl-back': (c) => { const f = 2 * Math.PI * 1.1 * c.lt; return { bodyRot: -78, bodyY: 62, head: -16, open: 0.4, wide: 0.7, rage: 0.5, aL: [-100 + 30 * Math.sin(f), -70], aR: [-90 - 30 * Math.sin(f), -60], lL: -20 + 28 * Math.sin(f), lR: 20 - 28 * Math.sin(f), grip: 1.3, flap: 0.6 }; },
    'stand-up': (c) => { const e = EASE.inOutCubic(clamp(c.u / 0.7)), n = clamp((c.u - 0.7) / 0.3), h = n > 0 ? (n < 0.4 ? 24 * n / 0.4 : n < 0.55 ? 24 - 40 * (n - 0.4) / 0.15 : -16 * (1 - (n - 0.55) / 0.45)) : 0; return { bodyRot: -86 * (1 - e), bodyY: 76 * (1 - e), head: h + 8 * (1 - e), open: 0.3 * (1 - n), wide: 0.5, rage: 0.6, aL: [-40 * (1 - e) - 14 * e, -10], aR: [40 * (1 - e) + 14 * e, 20], lL: -8, lR: 8, grip: 1.2 }; },
    'neck-grab': (c) => KO(c.u, [[0, { bodyRot: 4, grin: 1, aL: [105, 100], aR: [110, 96], grip: 1.3 }], [0.3, { bodyRot: 10, head: 6, aL: [112, 100], aR: [116, 100], grip: 0.65, rage: 1, open: 0.2, grin: 0 }], [0.65, { bodyRot: -6, head: -4, aL: [150, 140], aR: [155, 145], grip: 0.65, open: 0.5, trail: -10 }], [1, { bodyRot: -8, aL: [158, 150], aR: [162, 152], grip: 0.65, open: 0.5 }]], 'inOut'),
    'slash-down': (c) => { const f = c.lt / 0.46, ph = f - Math.floor(f), sw = ph < 0.35 ? -150 + 0 * ph : ph < 0.6 ? lerp(-150, 85, EASE.outCubic((ph - 0.35) / 0.25)) : lerp(85, -150, EASE.inOut((ph - 0.6) / 0.4)), alt = Math.floor(f) % 2; return { bodyRot: 16 + (ph > 0.4 && ph < 0.6 ? 6 : 0), bodyY: 8 * Math.sin(ph * 6.28), head: 10, open: 1, wide: 1, rage: 1, aR: alt ? [-20, -10] : [sw, sw + 14], aL: alt ? [sw, sw + 14] : [-20, -10], grip: 1.6, lL: -16, lR: 18, shakeX: 1.2 * Math.sin(c.lt * 40) }; },
    victory: (c) => { const e = env(c.lt, 0.4), lg = Math.sin(c.lt * 15) * e; return { head: -22 * e, bodyRot: -6 * e, open: 0.8 + 0.15 * lg, rage: 1, wide: 1, aL: [-150 * e, -170 * e], aR: [155 * e, 168 * e], grip: 1.7, shakeX: 1.5 * lg, bodyY: -2 * e }; },
    'lunge-at': (c) => { const f = 2 * Math.PI * 1.6 * c.lt; return { bodyRot: 16, bodyY: 3 * Math.abs(Math.sin(f)), head: 12, open: 0.9, wide: 1, rage: 1, aR: [100 + 30 * Math.sin(f), 130], aL: [90 - 30 * Math.sin(f), 120], lL: 30 * Math.sin(f), lR: -30 * Math.sin(f), trail: 40, grip: 1.6 }; },
    'cover-face': (c) => { const e = EASE.outCubic(clamp(c.lt / 0.18)), w = Math.sin(c.lt * 9) * (1 - 0.5 * clamp(c.lt / c.dur)); return { bodyRot: -14 * e + 6 * w, head: -14 * e, open: 0.1, wide: 1, eye: 0.5, aL: [110 * e, 200 * e], aR: [120 * e, 205 * e], grip: 0.9, lL: -22 * e + 8 * w, lR: 24 * e - 8 * w, rage: 0.2, grin: 0, shakeX: 2 * Math.sin(c.lt * 40) * e }; },
    'kneel-cough': (c) => { const f = Math.sin(c.lt * 16); return { bodyY: 92, bodyRot: 14 + 4 * f, head: 20 + 5 * f, open: 0.35 + 0.15 * f, wide: 0.6, eye: 0.6, aL: [40, 150], aR: [44, 158], grip: 1, lL: 66, lR: -74, shakeX: 2 * f, rage: 0.3, grin: 0 }; },
    disgust: (c) => { const e = env(c.lt, 0.25), tr = Math.sin(c.lt * 32) * e; return { bodyRot: 10 * e, bodyY: 6 * e, head: 16 * e, open: 0.22 * e, eye: 0.6, wide: 0.2, aL: [30 * e - 12 * (1 - e), 60 * e], aR: [34 * e + 14 * (1 - e), 70 * e], grin: 0, shakeX: 1.6 * tr, rage: 0.2, grip: 1.3 }; },
    hand: (c) => ({ sink: 500, bodyRot: 14, aR: [168 + 8 * Math.sin(c.lt * 25), 176], aL: [150, 160], grip: 1.5 + 0.4 * Math.sin(c.lt * 30), open: 0.3, lL: -10, lR: 10, eye: 0.1 }),
    talk: (c) => { const a = c.amp || 0; return { open: 0.08 + 0.7 * a, grin: 0.3, head: 3 * Math.sin(c.t * 1.5), bodyRot: 2 * Math.sin(c.t * 1.2), rage: 0.3, aL: [-14, -6], aR: [14, 8], eye: 0.9 }; },
    dead: (c) => ({ bodyRot: -86, bodyY: 78, head: 8, eye: 0.08, open: 0.05, aL: [-120, -60], aR: [100, 60], lL: -20, lR: 22, grin: 0, flap: 0.2, grip: 1 }),
    recoil: (c) => { const e = EASE.outCubic(clamp(c.lt / 0.15)) * (1 - 0.5 * EASE.smooth(clamp((c.lt - 0.2) / 0.6)));
      return { bodyRot: -16 * e, head: -12 * e, open: 0.9, wide: 1, aL: [-130 * e, -150 * e], aR: [140 * e, 150 * e], lL: -12, lR: 14, grip: 1.5, shakeX: 3 * Math.sin(c.lt * 60) * (1 - EASE.smooth(clamp(c.lt / 0.6))), rage: 0.4 }; },
  };
  // KO with optional per-key extra offsets (used by rise for a tremor on shoulders)
  const _KO = KO;
  GRIM.__noop = null;



  // =============================================================== CERBERUS (three-headed hound, ep #002 guardian)
  function buildCerberus() {
    const rig = newRig(); const root = $('g'); const lift = $('g', { transform: 'translate(0 -42) scale(1.14)' }, root);
    const CF = rgb(54, 58, 82), CFL = rgb(150, 166, 208), CFD = rgb(30, 32, 48), CFAR = rgb(36, 38, 56), CRIM = rgb(176, 194, 236);
    const body = joint(lift, -100, -140); rig.body = body; const B = body.c;
    const tail = joint(B, -170, -246); poly(tail.c, [[-170, -246], [-250, -300], [-330, -330], [-300, -250], [-250, -226], [-186, -150]], CF); const tip = joint(tail.c, -300, -300); poly(tip.c, [[-300, -306], [-376, -350], [-392, -280], [-330, -262]], CFD); rig.tail = tail; rig.tip = tip;
    const SN = rgb(36, 52, 46), SNL = rgb(120, 160, 140);   // serpent tail head (jaw + forked tongue), strikes with P.serp
    rig.sjaw = joint(tip.c, -384, -312); poly(rig.sjaw.c, [[-384, -316], [-452, -330], [-456, -308], [-392, -296]], SN); poly(rig.sjaw.c, [[-432, -312], [-440, -302], [-428, -302]], '#f4f1e6');
    poly(tip.c, [[-376, -352], [-460, -338], [-456, -322], [-384, -314], [-374, -300], [-340, -330]], SN); poly(tip.c, [[-376, -352], [-440, -340], [-376, -338]], SNL); ell(tip.c, -430, -338, 5, 5, '#ffd86a');
    rig.tongue = $('polygon', { fill: '#d23a4a', points: '0,0' }, tip.c);
    const leg = (hx, hy, col, w) => {
      const th = joint(B, hx, hy); if (col === CF) limb(th.c, [hx - 4, hy - 3], [hx - 4, hy + 79], w, w * 0.78, CRIM); limb(th.c, [hx, hy], [hx, hy + 82], w, w * 0.78, col);
      const sh = joint(th.c, hx, hy + 82); if (col === CF) limb(sh.c, [hx - 3, hy + 80], [hx - 3, hy + 160], w * 0.78, w * 0.58, CRIM); limb(sh.c, [hx, hy + 82], [hx, hy + 164], w * 0.78, w * 0.58, col); ell(sh.c, hx + 16, hy + 170, 42, 17, col);
      return { th, sh };
    };
    rig.FF = leg(120, -146, CFAR, 74); rig.RF = leg(-120, -150, CFAR, 74);
    ell(B, 0, -212, 206, 112, CRIM); ell(B, 0, -200, 202, 108, CF); ell(B, 138, -228, 98, 108, CRIM); ell(B, 138, -216, 96, 104, CF); ell(B, -130, -200, 100, 110, CF);
    rig.spikes = spikeRow(B, 0, -208, 206, 112, 196, 340, 12, 30, mixc2(CF, CRIM, 0.45), 21).concat(spikeRow(B, 0, -208, 206, 112, 200, 336, 12, 18, CFD, 29));
    rig.RN = leg(-120, -150, CF, 74); rig.FN = leg(120, -146, CF, 74);
    rig.manes = []; for (let i = 0; i < 7; i++) { const px = 96 + i * 18, py = -300 - (i % 2) * 10, j = joint(B, px, py); const L = 54 + (i % 3) * 14; poly(j.c, [[px - 6, py], [px + 6, py], [px + 14, py - L * 0.5], [px + 2, py - L], [px - 8, py - L * 0.5]], i % 2 ? SN : mixc2(SN, SNL, 0.35)); poly(j.c, [[px - 3, py - L], [px + 12, py - L - 8], [px + 7, py - L + 6]], SN); ell(j.c, px + 5, py - L - 2, 2.4, 2.4, '#ffd86a'); j.px0 = i; rig.manes.push(j); }
    rig.heads = [];
    const specs = [{ px: 112, py: -276, hx: 262, hy: -418, s: 0.8, col: CFAR }, { px: 150, py: -250, hx: 372, hy: -318, s: 1.0, col: CF }, { px: 136, py: -226, hx: 318, hy: -226, s: 0.82, col: CF }];
    const order = [0, 2, 1];
    for (const i of order) {
      const sp = specs[i], hj = joint(B, sp.px, sp.py), Hc = hj.c, col = sp.col, rimc = i === 0 ? mixc2(CRIM, CFD, 0.5) : CRIM;
      limb(Hc, [sp.px, sp.py], [sp.hx - 20, sp.hy + 10], 96 * sp.s, 76 * sp.s, col);
      const g = $('g', { transform: `translate(${sp.hx} ${sp.hy}) scale(${sp.s})` }, Hc);
      const H = { hj, i, s: sp.s };
      ell(g, 0, -4, 78, 70, rimc); ell(g, -3, 2, 76, 66, col);
      H.ear = joint(g, -34, -56); poly(H.ear.c, [[-52, -40], [-16, -66], [-42, -156]], col); poly(H.ear.c, [[-44, -46], [-24, -62], [-40, -126]], CFD, {});
      H.cav = $('polygon', { fill: rgb(120, 10, 28), points: '0,0' }, g);
      H.jaw = joint(g, 30, 30); poly(H.jaw.c, [[20, 22], [166, 22], [156, 56], [20, 64]], col);
      H.lt = $('g', {}, H.jaw.c); for (let k = 0; k < 4; k++) { const tx = 62 + k * 28; poly(H.lt, [[tx, 22], [tx + 14, 22], [tx + 7, 2]], TOOTH); }
      poly(g, [[20, -38], [166, -14], [166, 22], [20, 40]], col); poly(g, [[20, -38], [166, -14], [166, -4], [20, -24]], rimc);
      H.ut = $('g', {}, g); for (let k = 0; k < 4; k++) { const tx = 68 + k * 26; poly(H.ut, [[tx, 24], [tx + 13, 22], [tx + 6, 46]], TOOTH); }
      ell(g, 166, -4, 18, 14, rgb(8, 8, 16)); ell(g, 160, -9, 5, 4, rimc);
      const ex = 56, ey = -22;
      H.glow = $('circle', { cx: ex, cy: ey, r: 44, fill: 'url(#gRed)' }, g); H.eye = joint(g, ex, ey); H.eyeEll = ell(H.eye.c, ex, ey, 17, 13, '#ffb347'); G.reg(H.eyeEll, '#ffb347'); ell(H.eye.c, ex + 3, ey, 7, 9, rgb(255, 232, 200)); ell(H.eye.c, ex - 5, ey - 4, 3.4, 3.4, '#fff');
      H.brow = joint(g, ex, ey - 10); poly(H.brow.c, [[ex - 28, ey - 22], [ex + 26, ey - 6], [ex + 26, ey - 17], [ex - 28, ey - 40]], CFD);
      H.lid = $('path', { d: `M${ex - 20} ${ey + 2} Q${ex} ${ey + 14} ${ex + 20} ${ey + 2}`, stroke: '#0a0a14', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', opacity: 0 }, g);
      rig.heads[i] = H;
    }
    rig.mk = {}; const mk = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); };
    mk('tailtip', rig.tip.c, -440, -336); mk('head', rig.heads[1].hj.c, 372, -318); mk('head0', rig.heads[0].hj.c, 262, -418); mk('head2', rig.heads[2].hj.c, 318, -226); mk('body', B, 0, -200);
    rig.root = root;
    const A3 = (a, b, c) => [a, b, c];
    rig.N = { bodyY: 0, bodyRot: 0, tail1: 0, tail2: 0, hackle: 1, FN: [4, -4], FF: [4, -4], RN: [8, -10], RF: [8, -10], mane: 0.35, serp: 0, hrot: A3(0, 0, 0), jaw: A3(0.06, 0.06, 0.06), eyeO: A3(1, 1, 1), anger: A3(0, 0, 0), ear: A3(0, 0, 0), sleepy: A3(0, 0, 0), glow: 1, shakeX: 0, shakeY: 0, sx: 1, sy: 1 };
    const hinge = [30, 30];
    rig.apply = (P, t) => {
      body.set(P.bodyRot, P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY);
      tail.set(-P.tail1 + 5 * Math.sin(t * 1.5), 1, 1); tip.set(-P.tail2 + 8 * Math.sin(t * 2.1 + 1), 1, 1);
      for (const k of ['FN', 'FF', 'RN', 'RF']) { const L = rig[k], a = P[k]; L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      rig.spikes.forEach((sp, i) => sp.set(sp.base + 2.5 * Math.sin(t * 8 + i) * (P.hackle > 1.2 ? 1.5 : 0.3), 1, P.hackle));
      rig.manes.forEach((m, i) => m.set(-8 + 6 * i + P.mane * 14 * Math.sin(t * (7 + P.mane * 6) + i * 1.7), 1, 0.25 + 0.8 * clamp(P.mane, 0, 1.6), 0, 0));
      rig.sjaw.set(clamp(P.serp) * 34 * (0.7 + 0.3 * Math.sin(t * 20)), 1, 1); { const w = clamp(P.serp), tp = [[-452, -318], [-452 - 40 * w, -318 + 8 * Math.sin(t * 30)], [-452 - 52 * w, -330], [-452 - 40 * w, -318 - 8 * Math.sin(t * 30)], [-452 - 52 * w, -306]]; rig.tongue.setAttribute('points', w < 0.05 ? '0,0' : tp.map((q) => f2(q[0]) + ',' + f2(q[1])).join(' ')); }
      for (let i = 0; i < 3; i++) {
        const H = rig.heads[i], sl = P.sleepy[i], breath = Math.sin(t * 1.6 + i * 2.1);
        H.hj.set(P.hrot[i] + 50 * sl + 2.2 * Math.sin(t * 1.2 + i * 1.9) + 1.5 * breath * sl);
        H.ear.set(-P.ear[i] + 24 * sl + 2 * Math.sin(t * 1.3 + i));
        const jw = clamp(P.jaw[i] + 0.0, 0, 1.2); H.jaw.set(jw * 30);
        const a = jw * 30 * rad, jt = (px, py) => { const dx = px - hinge[0], dy = py - hinge[1]; return [hinge[0] + dx * Math.cos(a) - dy * Math.sin(a), hinge[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
        const l0 = jt(20, 22), l1 = jt(166, 22); H.cav.setAttribute('points', [[24, 24], [166, 18], l1, l0].map((q) => f2(q[0]) + ',' + f2(q[1])).join(' ')); H.cav.setAttribute('opacity', jw > 0.15 ? 1 : 0);
        const to = clamp((jw - 0.18) * 6); H.lt.setAttribute('opacity', to); H.ut.setAttribute('opacity', to);
        const bl = (1 - blink(t + i * 0.9, 3.4 + i * 0.5)) * P.eyeO[i] * (1 - 0.92 * sl); H.eye.set(0, 1, Math.max(0.05, bl));
        H.eyeEll.setAttribute('fill', mixc('#ffb347', '#ff2a38', clamp(P.anger[i]))); H.glow.setAttribute('r', 44 * P.glow * (0.7 + 0.5 * P.anger[i])); H.glow.setAttribute('opacity', clamp((0.35 + 0.6 * P.anger[i]) * (1 - 0.85 * sl)));
        H.brow.set(P.anger[i] * 14, 1, 1, 0, P.anger[i] * 6); H.lid.setAttribute('opacity', clamp(sl * 1.6 - 0.3));
      }
    };
    return rig;
  }
  const CERB = (() => {
    const N3 = (a) => [a, a, a], env_ = (lt, a) => EASE.smooth(clamp(lt / a));
    const sw = (t, i, amp) => amp * Math.sin(t * 1.3 + i * 2.0);
    const base = (c, extra) => Object.assign({ hrot: [sw(c.t, 0, 4), sw(c.t, 1, 3), sw(c.t, 2, 5)], tail1: 7 * Math.sin(c.t * 1.2) }, extra);
    const sleepyArr = (n, u, hold) => [0, 1, 2].map((i) => (i < n ? 1 : i === n ? u : 0));
    return {
      idle: (c) => ({ bodyY: 2 * Math.sin(c.t * 2), hrot: [sw(c.t, 0, 5), sw(c.t, 1, 3), sw(c.t, 2, 6)], jaw: [0.06 + 0.03 * Math.sin(c.t * 2.2), 0.05, 0.07], tail1: 7 * Math.sin(c.t * 1.2), ear: [3 * Math.sin(c.t * 1.9), 0, 2] }),
      growl: (c) => { const e = env_(c.lt, 0.3), ph = [0, 2.1, 4.0]; const j = ph.map((p) => 0.1 + 0.5 * e * (0.55 + 0.45 * Math.sin(c.lt * 8 + p))); return { bodyY: 16 * e, bodyRot: 3 * e, hackle: 1 + 0.6 * e, anger: N3(e), jaw: j, hrot: [10 * e + 2 * Math.sin(c.lt * 40), 14 * e, 18 * e - 2 * Math.sin(c.lt * 44)], ear: N3(26 * e), glow: 1 + 0.5 * e, shakeX: 2 * Math.sin(c.lt * 55) * e, tail1: -22 * e, FN: [4 - 20 * e, -4 + 12 * e], FF: [4 - 18 * e, -4 + 10 * e], RN: [8 - 28 * e, -10 + 26 * e], RF: [8 - 28 * e, -10 + 26 * e] }; },
      lunge: (c) => KO(c.u, [[0, { bodyY: 14, bodyRot: 3, hackle: 1.5, anger: N3(1), jaw: N3(0.65), hrot: [10, 14, 18], FN: [-16, 8], FF: [-14, 6], RN: [-20, 16], RF: [-20, 16], tail1: -20 }], [0.28, { bodyY: 32, bodyRot: -4, jaw: N3(0.5), hrot: [14, 20, 24], FN: [-40, 24], FF: [-36, 24], RN: [-44, 40], RF: [-44, 40] }], [0.5, { bodyY: -6, bodyRot: 14, jaw: N3(1.0), hrot: [22, 26, 30], FN: [95, 82], FF: [88, 78], RN: [-80, -70], RF: [-74, -64], tail1: -35, tail2: -25 }], [0.85, { bodyY: 0, bodyRot: 12, jaw: N3(1.0), FN: [92, 80], FF: [86, 76], RN: [-78, -68], RF: [-72, -62] }], [1, { bodyRot: 10, jaw: N3(0.7), FN: [70, 62], FF: [64, 56], RN: [-60, -56], RF: [-56, -50] }]], 'inOut'),
      bite: (c) => { const k = c.p.head === undefined ? 1 : c.p.head, f = c.lt * 7 * Math.PI, snap = clamp(0.5 + 0.5 * Math.cos(f), 0, 1) * 1.0; const j = [0.2, 0.2, 0.2], hr = [8, 10, 12]; j[k] = clamp(snap, 0, 1); hr[k] = 24 + 8 * Math.abs(Math.sin(f)); return { bodyRot: 8, bodyY: 8, hackle: 1.4, anger: N3(0.8), jaw: j, hrot: hr, FN: [40, 56], FF: [36, 52], RN: [-30, -48], RF: [-26, -44], shakeX: 1.5 * Math.sin(c.lt * 50), glow: 1.4 }; },
      block: (c) => { const e = env_(c.lt, 0.3), br = Math.sin(c.lt * 2.4); return { bodyY: 20 * e, bodyRot: 2 * e, hackle: 1.3 + 0.2 * br, anger: [0.7 * e, 0.9 * e, 0.7 * e], jaw: [0.2 + 0.1 * br, 0.3, 0.2 - 0.05 * br], hrot: [-6 * e, 6 * e, 14 * e], ear: N3(14 * e), glow: 1.2, tail1: -12 * e, FN: [4 - 22 * e, -4 + 14 * e], FF: [4 + 12 * e, -4 + 6 * e], RN: [8 - 30 * e, -10 + 28 * e], RF: [8 - 26 * e, -10 + 24 * e], shakeX: 0.8 * Math.sin(c.lt * 30) * e }; },
      sleepy: (c) => { const n = c.p.head === undefined ? 0 : c.p.head, u = EASE.inOut(c.u), sl = sleepyArr(n, u), aw = (i) => 1 - sl[i]; return { bodyY: 10 * (sl[0] + sl[1] + sl[2]) / 3 * 1.2, hackle: 0.85, anger: [0.5 * aw(0), 0.5 * aw(1), 0.5 * aw(2)], sleepy: sl, jaw: [0.06 + 0.06 * sl[0] * Math.sin(c.t * 1.6), 0.06 + 0.06 * sl[1] * Math.sin(c.t * 1.6 + 1), 0.06 + 0.08 * sl[2]], hrot: [sw(c.t, 0, 3) * aw(0), sw(c.t, 1, 3) * aw(1), sw(c.t, 2, 3) * aw(2)], tail1: 4 * Math.sin(c.t * 1.2), glow: 0.9 - 0.3 * (sl[0] + sl[1] + sl[2]) / 3 }; },
      'fight-sleep': (c) => { const f = 0.72 + 0.2 * Math.sin(c.lt * 2.2) - 0.1 * Math.max(0, Math.sin(c.lt * 5.3)), jerk = Math.max(0, Math.sin(c.lt * 3.1 + 0.7)) > 0.97 ? 1 : 0; return { bodyY: 26, hackle: 0.8, anger: [0, 0, 0.35 + 0.3 * Math.sin(c.lt * 2.2)], sleepy: [1, 1, clamp(f - 0.3 * jerk)], jaw: [0.04, 0.04, 0.1 + 0.08 * Math.sin(c.lt * 2.2)], hrot: [0, 0, -8 * jerk], eyeO: [1, 1, 0.55 + 0.4 * jerk], glow: 0.7, FN: [4 - 16, -4 + 12], FF: [4 - 14, -4 + 10], RN: [8 - 24, -10 + 22], RF: [8 - 24, -10 + 22], shakeX: 1.2 * Math.sin(c.lt * 24) * (0.4 + 0.6 * jerk) }; },
      talk: (c) => { const a = c.amp || 0, ph = [1.7, 0, 3.1]; const j = ph.map((p, i) => 0.06 + (i === 1 ? 0.6 : 0.36) * a * (0.6 + 0.4 * Math.abs(Math.sin(c.t * 22 + p)))); return { jaw: j, hrot: [sw(c.t, 0, 4) - 4 * a, sw(c.t, 1, 3) - 6 * a, sw(c.t, 2, 4) - 3 * a], anger: [0.15, 0.1, 0.15], hackle: 0.8, glow: 0.9, ear: N3(-4), bodyY: 2 * Math.sin(c.t * 2), tail1: 6 * Math.sin(c.t * 1.4) }; },
      'open-gate': (c) => { const e = env_(c.lt, 0.5), st = Math.sin(c.lt * 9) * e; return { bodyRot: -6 * e, bodyY: -4 * e, hackle: 1.6, anger: N3(e), jaw: [0.5 * e, 0.8 * e, 0.5 * e], hrot: [-24 * e, -28 * e, -18 * e], ear: N3(24 * e), glow: 1.7, shakeX: 1.6 * Math.sin(c.lt * 50) * e, FN: [4 + 56 * Math.max(0, st), -4 + 40 * Math.max(0, st)], FF: [4, -4], RN: [8 - 12 * e, -10 + 10 * e], RF: [8 - 12 * e, -10 + 10 * e], tail1: 18 * e }; },
      'bite-hold': (c) => { const k = c.p.head === undefined ? 1 : c.p.head, e = env_(c.lt, 0.2), sh = Math.sin(c.lt * 15) * (c.p.shake === undefined ? 1 : c.p.shake); const j = [0.34 + 0.2 * Math.sin(c.lt * 7 + 1), 0.34 + 0.2 * Math.sin(c.lt * 7 + 3), 0.34 + 0.2 * Math.sin(c.lt * 7 + 5)], hr = [8 + 3 * Math.sin(c.lt * 9), 8, 12 + 3 * Math.sin(c.lt * 9 + 2)]; j[k] = 0.1; hr[k] = 20 * e + 4 * sh; return { bodyY: 16 * e, bodyRot: 6 * e, hackle: 1.5, anger: N3(0.9), jaw: j, hrot: hr, shakeX: 2.5 * sh * e, FN: [4 + 36 * e, -4 + 40 * e], FF: [4 + 30 * e, -4 + 34 * e], RN: [8 - 30 * e, -10 + 28 * e], RF: [8 - 28 * e, -10 + 26 * e], glow: 1.5, ear: N3(24), tail1: -18 * e }; },
      'drag-down': (c) => { const k = c.p.head === undefined ? 1 : c.p.head, e = env_(c.lt, 0.3), f = -2 * Math.PI * (c.p.speed || 0.9) * c.lt; const j = [0.3, 0.3, 0.3], hr = [10, 10, 14]; j[k] = 0.1; hr[k] = 24 + 3 * Math.sin(f * 2); const lp = (ph, ctr, A, B) => { const a1 = ctr + A * Math.sin(ph), lift = Math.max(0, Math.cos(ph)); return [a1, a1 - B * lift]; }; return { bodyY: 24 * e, bodyRot: -8 * e, hackle: 1.4, anger: N3(0.8), jaw: j, hrot: hr, ear: N3(22), glow: 1.4, tail1: -10 * e, FN: lp(f, 20 * e, 22, 18), FF: lp(f + Math.PI, 20 * e, 22, 18), RN: lp(f + 1.5, -8 * e, 20, 18), RF: lp(f + 1.5 + Math.PI, -8 * e, 20, 18), shakeX: 1.2 * Math.sin(c.lt * 18) * e }; },
      'snake-hiss': (c) => { const e = env_(c.lt, 0.25); return { mane: 1.5 * e, hackle: 1.5, anger: N3(0.8 * e), jaw: [0.5 * e, 0.4 * e, 0.4 * e], hrot: [-12 * e, -8 * e, -4 * e], ear: N3(20 * e), glow: 1.4, bodyY: 10 * e, serp: 0.8 * e, tail1: 14 * Math.sin(c.lt * 6) * e, shakeX: 1.2 * Math.sin(c.lt * 45) * e }; },
      'tail-strike': (c) => { const f = c.lt * 2.4, ph = f - Math.floor(f), k = ph < 0.3 ? EASE.outCubic(ph / 0.3) : 1 - EASE.inOut((ph - 0.3) / 0.7); return { mane: 1.2, hackle: 1.3, anger: N3(0.9), jaw: N3(0.4), serp: 1, tail1: 40 * k - 10, tail2: 30 * k, hrot: [4, 6, 8], bodyY: 8, glow: 1.4 }; },
      'venom-drool': (c) => { const e = env_(c.lt, 0.4); return { bodyY: 20 * e, bodyRot: 8 * e, hackle: 1.1, anger: N3(0.7), jaw: [0.2, 0.4 + 0.2 * Math.sin(c.lt * 4), 0.2], hrot: [14 * e, 36 * e, 20 * e], mane: 0.8, ear: N3(14 * e), glow: 1.2, FN: [4 - 16 * e, -4 + 10 * e], FF: [4 - 14 * e, -4 + 8 * e], tail1: -12 * e }; },
      'tail-coil': (c) => { const e = env_(c.lt, 0.2); return { mane: 1.4, hackle: 1.4, anger: N3(1), jaw: N3(0.4), serp: 0.9, tail1: 10 + 28 * Math.sin(c.lt * 6) * e, tail2: -40 * e, bodyY: 14, bodyRot: 4 * e, hrot: [10, 14, 20], glow: 1.5 }; },
      fade: (c) => CERB.idle(c),
      wounded: (c) => { const e = env_(c.lt, 0.4), tr = Math.sin(c.lt * 20) * e; return { bodyY: 26 * e, bodyRot: 5 * e, hackle: 0.7, anger: N3(0.15), eyeO: N3(1 - 0.35 * e), jaw: N3(0.1), hrot: [24 * e, 30 * e, 36 * e], ear: N3(30 * e), glow: 0.6, shakeX: 1.4 * tr, tail1: 12 * e, FN: [4 - 8 * e + 3 * tr, -4 + 20 * e], FF: [4 - 6 * e - 3 * tr, -4 + 18 * e], RN: [8 - 26 * e, -10 + 24 * e], RF: [8 - 26 * e, -10 + 24 * e] }; },
    };
  })();
  // =============================================================== BEC: Black-Eyed Child (ep #002 monster; variant 0 = grey hoodie + messy light hair, 1 = old olive coat + black bowl cut)
  function buildBec(variant = 0) {
    const rig = newRig(); const root = $('g'); const lift = $('g', {}, root);
    const sk = rgb(218, 212, 220), skD = rgb(176, 170, 190), blk = rgb(4, 4, 8), v = variant % 2;
    const coat = v ? rgb(88, 94, 72) : rgb(120, 124, 144), coatD = v ? rgb(58, 62, 48) : rgb(84, 88, 108), pants = v ? rgb(34, 34, 44) : rgb(46, 52, 82), shoe = v ? rgb(40, 34, 32) : rgb(86, 64, 52), hair = v ? rgb(14, 12, 18) : rgb(112, 94, 76), hairL = v ? rgb(38, 34, 48) : rgb(150, 128, 104);
    const body = joint(lift, 0, -70); rig.body = body; const B = body.c;
    rig.legs = [-18, 18].map((hx) => { const j = joint(B, hx, -76); limb(j.c, [hx, -76], [hx, -8], 34, 28, pants); ell(j.c, hx + 6, -2, 24, 11, shoe); return j; });
    // coat / hoodie torso (slightly long, hangs past the hips)
    poly(B, [[-46, -204], [46, -204], [58, -60], [-58, -60]], coat); poly(B, [[14, -204], [46, -204], [58, -60], [24, -60]], coatD); ell(B, 0, -60, 58, 10, coatD);
    if (v) { poly(B, [[-46, -204], [-10, -204], [0, -150], [-30, -190]], coatD); poly(B, [[46, -204], [10, -204], [0, -150], [30, -190]], coatD); for (const by of [-150, -118, -86]) ell(B, 0, by, 4, 4, rgb(150, 140, 110)); }
    else { poly(B, [[-40, -112], [40, -112], [34, -76], [-34, -76]], coatD); $('path', { d: 'M-8 -200 L-12 -150 M8 -200 L12 -150', stroke: '#c8ccd8', 'stroke-width': 3, fill: 'none' }, B); }
    rig.arms = [-1, 1].map((sd) => { const sx = sd * 52, a = joint(B, sx, -194); limb(a.c, [sx, -194], [sx, -112], 26, 22, coat); const f = joint(a.c, sx, -112); limb(f.c, [sx, -112], [sx, -34], 22, 18, coat); ell(f.c, sx, -30, 11, 13, sk); a.fore = f; return a; });
    // head
    const hd = joint(B, 0, -208); rig.head = hd; const H = hd.c, hy = -262;
    if (!v) poly(H, [[-44, -210], [44, -210], [58, -234], [-58, -234]], coatD);
    poly(H, [[-14, -204], [14, -204], [12, -226], [-12, -226]], skD);
    ell(H, 0, hy + 2, 48, 54, skD); ell(H, -2, hy, 46, 52, sk); ell(H, -46, hy + 4, 7, 11, skD); ell(H, 46, hy + 4, 7, 11, skD);
    rig.face = joint(H, 0, hy); const F = rig.face.c;
    rig.eyes = [-1, 1].map((sd) => { ell(F, sd * 17, hy + 18 - 14, 20, 13, skD, { opacity: 0.55 }); const j = joint(F, sd * 17, hy + 4); ell(j.c, sd * 17, hy + 4, 14, 20, blk); return j; });  // pure black eyes: no whites, no pupils
    ell(F, 0, hy + 24, 4, 3, skD);
    rig.mouth = ell(F, 0, hy + 36, 8, 2.4, rgb(120, 96, 110)); G.reg(rig.mouth, rgb(120, 96, 110)); rig.smile = $('path', { d: `M-14 ${hy + 32} Q0 ${hy + 46} 14 ${hy + 32}`, stroke: rgb(110, 88, 104), 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round', opacity: 0 }, F);
    rig.cheeks = $('g', { opacity: 0 }, F); $('path', { d: `M-26 ${hy + 30} Q-30 ${hy + 36} -26 ${hy + 40} M26 ${hy + 30} Q30 ${hy + 36} 26 ${hy + 40}`, stroke: skD, 'stroke-width': 2.4, fill: 'none' }, rig.cheeks);
    // hair (drawn over the top of the head)
    if (v) { ell(H, 0, hy - 24, 52, 38, hair); poly(H, [[-52, hy - 20], [52, hy - 20], [48, hy - 2], [-48, hy - 10]], hair); poly(H, [[-48, hy - 12], [-10, hy - 6], [-48, hy + 12]], hair); poly(H, [[48, hy - 12], [10, hy - 8], [48, hy + 12]], hair); }
    else { ell(H, 0, hy - 28, 50, 32, hair); for (let i = 0; i < 8; i++) { const th = (200 + i * 20) * Math.PI / 180, px = 48 * Math.cos(th), py = hy - 20 + 44 * Math.sin(th); poly(H, [[px - 8, py], [px + 8, py], [px + 14 * Math.cos(th), py + 30 * Math.sin(th) - 6]], i % 2 ? hairL : hair); } poly(H, [[-30, hy - 22], [-4, hy - 22], [-16, hy - 2]], hair); poly(H, [[6, hy - 22], [30, hy - 22], [22, hy - 6]], hair); }
    rig.mk = {}; const mk = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); }; mk('head', H, 0, hy); mk('eye', H, 0, hy + 4); mk('body', B, 0, -130);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, head: 0, headX: 0, look: 0, aL: -3, aR: 3, fL: 0, fR: 0, lL: 0, lR: 0, mouth: 0, smile: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, twitch: 0, dis: 0 };
    rig.apply = (P, t) => {
      body.set(P.bodyRot, P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY); rig.legs[0].set(-P.lL); rig.legs[1].set(-P.lR);
      rig.arms[0].set(-P.aL); rig.arms[0].fore.set(-P.fL); rig.arms[1].set(-P.aR); rig.arms[1].fore.set(-P.fR);
      hd.set(P.head, 1, 1, P.headX, 0); rig.face.set(0, 1 - 0.18 * Math.abs(P.look), 1, 20 * P.look, 0);
      const mo = clamp(P.mouth, 0, 1.2); rig.mouth.setAttribute('rx', 8 + mo * 4.5); rig.mouth.setAttribute('ry', 2.4 + mo * 13); rig.mouth.setAttribute('opacity', P.smile > 0.5 ? 0 : 1); rig.mouth.setAttribute('fill', mixc(rgb(120, 96, 110), rgb(8, 5, 12), clamp(mo * 1.6))); rig.root.setAttribute('opacity', f2(1 - clamp(P.dis)));
      rig.smile.setAttribute('opacity', clamp(P.smile)); rig.cheeks.setAttribute('opacity', clamp(P.smile));
    };
    return rig;
  }
  const BEC = {
    'idle-still': (c) => ({ bodyY: 0.5 * Math.sin(c.t * 1.1), head: 0.6 * Math.sin(c.t * 0.7), twitch: 0 }),
    knock: (c) => { const f = c.lt / (c.p.period || 0.9), ph = f - Math.floor(f), hit = ph < 0.18 ? Math.sin(ph / 0.18 * Math.PI) : 0; return { aR: 70 + 20 * hit, fR: 40 + 55 * hit, bodyRot: 2 * hit, head: 2, mouth: 0 }; },
    'head-tilt': (c) => { const e = EASE.inOut(clamp(c.lt / (c.p.dur || 1.4))); return { head: 22 * e * (c.p.dir || 1), headX: 6 * e, bodyRot: 1 * e }; },
    step: (c) => ({ bodyY: 0.4 * Math.sin(c.t * 0.9), lL: 2 * Math.sin(c.lt * 1.2), lR: -2 * Math.sin(c.lt * 1.2), head: 0.5 * Math.sin(c.t * 0.7) }),
    hum: (c) => { const a = c.amp === undefined ? 0.5 + 0.5 * Math.sin(c.t * 5.2) : c.amp; return { mouth: 0.25 + 0.2 * a, head: 4 * Math.sin(c.t * 1.6), bodyRot: 1.2 * Math.sin(c.t * 1.6), bodyY: 0.4 * Math.sin(c.t * 1.1) }; },
    point: (c) => { const e = EASE.inOut(clamp(c.lt / 0.8)); return { aR: 8 + 82 * e, fR: 0 + 6 * e, head: 4 * e }; },
    smile: (c) => { const e = EASE.inOut(clamp(c.lt / (c.p.dur || 1.2))); return { smile: e, head: 6 * e, mouth: 0 }; },
    mimic: (c) => { const a = c.amp || 0; return { mouth: 0.1 + 0.8 * a, head: 3 * Math.sin(c.t * 2) + 4, bodyY: 0.4 * Math.sin(c.t * 1.1) }; },
    enter: (c) => { const e = clamp(c.lt / (c.dur || 1)); return { bodyY: 0.5 * Math.sin(c.t * 0.9), lL: 3 * Math.sin(c.lt * 1.4), lR: -3 * Math.sin(c.lt * 1.4), head: -6 * (1 - e) + 2, smile: 0.4 * e }; },
    shriek: (c) => { const e = EASE.outCubic(clamp(c.lt / 0.12)), tr = Math.sin(c.lt * 44) * e; return { mouth: 1.15 * e, head: -18 * e, bodyRot: -3 * e, aL: -14 * e, aR: 14 * e, fL: 6 * e, fR: -6 * e, shakeX: 2.2 * tr, bodyY: -2 * e, look: 0 }; },
    dragged: (c) => { const e = EASE.smooth(clamp(c.lt / 0.25)), cl = Math.sin(c.lt * 9); return { bodyRot: -16 * e, bodyY: 14 * e, lL: 38 * e, lR: 30 * e, aL: 128 * e + 16 * cl * e, aR: 118 * e - 16 * cl * e, fL: 10 * e + 22 * cl * e, fR: 10 * e - 22 * cl * e, head: -10 * e, mouth: (c.p.mouth === undefined ? 0.45 : c.p.mouth) * e, shakeX: 1.4 * Math.sin(c.lt * 31) * e }; },
    'dissolve-smoke': (c) => { const u = EASE.inOut(clamp(c.u)); return { dis: u, sy: 1 + 0.45 * u, sx: 1 - 0.3 * u, bodyY: -12 * u, shakeX: 3.2 * u * Math.sin(c.lt * 37), head: 8 * u * Math.sin(c.lt * 13), mouth: 0.3 * u }; },
    'turn-to-camera': (c) => { const e = EASE.inOut(clamp(c.lt / (c.p.dur || 1.0))); return { look: 1 - e, head: -10 * (1 - e) + 8 * e, headX: 8 * (1 - e) }; },
  };
  BEC['no-blink-stare'] = BEC['idle-still'];
  BEC['hypno-chant'] = (c) => { const a = c.amp === undefined ? 0.5 + 0.5 * Math.sin(c.t * 9) : c.amp; return { mouth: 0.12 + 0.12 * a, head: 8 + 1.5 * Math.sin(c.t * 40), headX: 1.4 * Math.sin(c.t * 44), bodyY: 0.5 * Math.sin(c.t * 1.1), aL: -4, aR: 4 }; };
  BEC['claw-planks'] = (c) => { const e = EASE.smooth(clamp(c.lt / 0.3)), d = Math.sin(c.lt * 7) * e, slide = clamp(c.lt / (c.dur || 2)); return { bodyRot: -20 * e - 8 * slide, bodyY: 18 * e + 24 * slide, aR: 150 * e - 10 * d, fR: 14 * e + 20 * d, aL: 120 * e, fL: 10 * e, head: -12 * e, mouth: 0.5, shakeX: 1.6 * Math.sin(c.lt * 33) * e, lL: 40 * slide }; };
  BEC.idle = BEC['idle-still'];

  // =============================================================== THE KID v2 (no hood: messy dark hair, big eyes, baggy striped pyjamas, red scarf + shoes, big flashlight)
  function buildKid() {
    const rig = newRig(); const root = $('g'); const lift = $('g', {}, root);
    const skin = rgb(244, 212, 188), skinD = rgb(214, 172, 152), pj = rgb(201, 206, 230), pjS = rgb(143, 152, 200), pjD = rgb(158, 166, 206), shoe = rgb(196, 18, 31), shoeD = rgb(130, 10, 24), ink = rgb(30, 24, 40), scarfC = rgb(196, 18, 31), scarfD = rgb(130, 10, 24), fl = rgb(62, 70, 104), flL = rgb(112, 120, 156), hairC = rgb(42, 34, 58), hairL = rgb(74, 62, 98);
    const body = joint(lift, 0, -62); rig.body = body; const B = body.c;
    const stripes = (p, x, y0, y1, w, n, col) => { for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (i + 0.5) / n; poly(p, [[x - w / 2, y - 4], [x + w / 2, y - 4], [x + w / 2, y + 4], [x - w / 2, y + 4]], col); } };
    rig.legs = [-24, 24].map((hx) => { const j = joint(B, hx, -66); limb(j.c, [hx, -66], [hx, -8], 44, 38, pjD); stripes(j.c, hx, -62, -14, 40, 4, pjS); ell(j.c, hx + 10, -2, 32, 15, shoe); ell(j.c, hx + 12, 6, 30, 6, '#f4f1f8'); ell(j.c, hx + 18, -8, 12, 6, shoeD); return j; });
    rig.scarf = G.reg($('path', { fill: scarfC }, B), scarfC);
    const arm = (sx, parent) => { const j = joint(parent, sx, -168); limb(j.c, [sx, -168], [sx, -84], 44, 36, pj); stripes(j.c, sx, -160, -96, 40, 4, pjS); ell(j.c, sx, -84, 21, 20, pjD); ell(j.c, sx, -78, 17, 16, skin); return j; };
    rig.aL = arm(-56, B);
    poly(B, [[-64, -196], [64, -196], [80, -58], [-80, -58]], pj); poly(B, [[24, -196], [64, -196], [80, -58], [34, -58]], pjD);
    for (let i = 0; i < 5; i++) { const y = -176 + i * 26, k0 = (y + 196) / 138, xl = lerp(64, 80, k0), xr = lerp(64, 80, (y + 8 + 196) / 138); poly(B, [[-xl, y], [xl, y], [xr, y + 9], [-xr, y + 9]], pjS); }
    ell(B, 0, -58, 80, 12, pjD); for (const by of [-170, -134, -98]) ell(B, 0, by, 5, 5, pjS);
    poly(B, [[-60, -214], [60, -214], [66, -180], [-66, -180]], scarfC); poly(B, [[12, -180], [66, -180], [60, -214], [26, -214]], scarfD);
    const aR = arm(56, B); rig.aR = aR;
    rig.beam = $('polygon', { points: '56,44 128,780 -16,780', fill: '#fff0aa', opacity: 0 }, aR.c);
    limb(aR.c, [56, -128], [56, -4], 42, 44, fl); limb(aR.c, [56, -66], [56, -50], 46, 46, flL); limb(aR.c, [56, -8], [56, 38], 60, 68, fl); limb(aR.c, [56, 34], [56, 44], 58, 58, rgb(255, 238, 170)); limb(aR.c, [56, -34], [56, -26], 45, 45, scarfC);
    ell(aR.c, 56, -84, 18, 18, skin);
    // head (no hood): face, ears, big eyes, messy hair that bounces
    const hd = joint(B, 0, -200); rig.head = hd; const H = hd.c; const hy = -264;
    rig.hairBack = ell(H, 0, hy - 30, 72, 60, hairC);
    poly(H, [[-22, -204], [22, -204], [20, -226], [-20, -226]], skinD);
    ell(H, -62, hy + 6, 11, 15, skinD); ell(H, 62, hy + 6, 11, 15, skinD); ell(H, 0, hy + 4, 64, 66, skinD); ell(H, -2, hy + 2, 62, 63, skin);
    rig.locks = [];
    for (let i = 0; i < 11; i++) { const th = (196 + i * 14.8) * Math.PI / 180, px = 66 * Math.cos(th), py = hy - 20 + 48 * Math.sin(th), len = 34 + 14 * ((i * 7) % 3), w = 12 + (i % 2) * 4, out = Math.atan2(Math.sin(th) * 48 / 66, Math.cos(th)) * 0 + th; const j = joint(H, px, py); const ux = Math.cos(th), uy = Math.sin(th), nx = -uy, ny = ux; poly(j.c, [[px - nx * w, py - ny * w], [px + ux * len, py + uy * len], [px + nx * w, py + ny * w]], i % 3 === 0 ? hairL : hairC); j.baseRot = (th * 180 / Math.PI + 90) * 0; j.k = i; rig.locks.push(j); }
    ell(H, 0, hy - 30, 56, 38, hairC); ell(H, -8, hy - 40, 40, 20, hairL);
    for (const [fx, fw, fl_] of [[-34, 14, 12], [-8, 14, 17], [22, 14, 13], [42, 12, 9]]) poly(H, [[fx - fw, hy - 40], [fx + fw, hy - 40], [fx + 2, hy - 40 + fl_]], hairC);   // fringe
    rig.eyes = [-1, 1].map((s) => { const j = joint(H, s * 24, hy + 2); ell(j.c, s * 24, hy + 2, 17, 21, '#ffffff'); const iris = ell(j.c, s * 24, hy + 4, 11, 14, rgb(92, 62, 48)); const pu = ell(j.c, s * 24, hy + 4, 6.4, 8.4, ink); ell(j.c, s * 24 - 3, hy - 3, 4.6, 4.6, '#ffffff'); ell(j.c, s * 24 + 4, hy + 8, 2.2, 2.2, '#ffffff'); $('path', { d: `M${s * 24 - 18} ${hy - 6} Q${s * 24} ${hy - 26} ${s * 24 + 18} ${hy - 6}`, stroke: ink, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, j.c); return { j, s, pu, iris }; });
    rig.brows = [-1, 1].map((s) => { const j = joint(H, s * 24, hy - 30); poly(j.c, [[s * 38, hy - 30], [s * 10, hy - 26], [s * 10, hy - 32], [s * 38, hy - 38]], hairC); return { j, s }; });
    ell(H, 0, hy + 20, 5, 3.4, skinD);
    rig.mouth = ell(H, 0, hy + 42, 10, 6, ink); rig.tongue = ell(H, 0, hy + 46, 6, 3, rgb(220, 110, 120), { opacity: 0 });
    for (const s of [-1, 1]) ell(H, s * 40, hy + 28, 12, 7, rgb(236, 140, 146), { opacity: 0.55 });
    rig.mk = {}; const mk = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); };
    mk('head', H, 0, hy); mk('eye', H, 0, hy + 2); mk('body', B, 0, -130); mk('lens', aR.c, 56, 44);
    rig.root = root;
    rig.N = { bodyRot: 0, bodyY: 0, head: 0, lookX: 0, lookY: 0, aL: -14, aR: 95, lL: -6, lR: 6, scarf: [150, 130], beam: 0, beamOn: 0, wide: 0.3, mouth: 0.2, sleep: 0, brow: 0.5, shakeX: 0, shakeY: 0, sx: 1, sy: 1, hair: 0.15, smile: 0, fear: 0 };
    rig.apply = (P, t) => {
      body.set(P.bodyRot, P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY);
      rig.legs[0].set(-P.lL); rig.legs[1].set(-P.lR); rig.aL.set(-P.aL); aR.set(-P.aR);
      hd.set(P.head);
      const bl = P.sleep > 0.5 ? 0.08 : Math.max(0.1, 1 - blink(t, 3.6));
      rig.eyes.forEach((E) => { E.j.set(0, 1 + P.wide * 0.18, Math.max(0.06, bl * (1 + P.wide * 0.16) * (1 - P.sleep))); const tr_ = P.fear * 1.8 * Math.sin(t * 43 + E.s); E.pu.setAttribute('cx', E.s * 24 + P.lookX * 6 + tr_); E.iris.setAttribute('cx', E.s * 24 + P.lookX * 6 + tr_); E.pu.setAttribute('cy', hy + 4 + P.lookY * 6); E.iris.setAttribute('cy', hy + 4 + P.lookY * 6); const k = 1 - P.wide * 0.18; E.pu.setAttribute('rx', 6.4 * k); E.pu.setAttribute('ry', 8.4 * k); });
      rig.brows.forEach((E) => E.j.set(E.s * (P.brow - 0.5 + P.fear * 0.8) * -22, 1, 1, 0, -P.wide * 9 - P.fear * 5));
      const mo = clamp(P.mouth, 0, 1.2); rig.mouth.setAttribute('rx', 8 + mo * 5 + P.smile * 5); rig.mouth.setAttribute('ry', 3.4 + mo * 13); rig.mouth.setAttribute('transform', `rotate(${f2(P.fear * (9 + 5 * Math.sin(t * 17)))} 0 ${hy + 42}) translate(${f2(P.fear * 3 * Math.sin(t * 29))} 0)`); rig.tongue.setAttribute('opacity', mo > 0.5 ? 0.9 : 0); rig.tongue.setAttribute('cy', hy + 42 + mo * 7);
      rig.beam.setAttribute('opacity', 0.32 * P.beam);
      const hairAmp = clamp(Math.abs(P.lL) / 24 + P.hair, 0, 2.2);
      rig.locks.forEach((j) => j.set(hairAmp * 9 * Math.sin(t * 13 + j.k * 1.7) + 3 * Math.sin(t * 1.9 + j.k) + P.bodyRot * -0.3, 1, 1));
      const ta = P.scarf[0] + 12 * Math.sin(t * 2.5), tl = P.scarf[1], pl = [], pr = [];
      for (let i = 0; i <= 10; i++) { const u = i / 10, d = [Math.sin(ta * rad), Math.cos(ta * rad)], wv = 18 * Math.sin(u * 6.9 + t * 4) * u, px = 34 + d[0] * tl * u - d[1] * wv, py = -190 + d[1] * tl * u + d[0] * wv, wd = 28 - 10 * u;
        pl.push([px - d[1] * wd / 2, py + d[0] * wd / 2]); pr.push([px + d[1] * wd / 2, py - d[0] * wd / 2]); }
      rig.scarf.setAttribute('d', 'M' + pl.concat(pr.reverse()).map((q) => f2(q[0]) + ' ' + f2(q[1])).join('L') + 'Z');
    };
    return rig;
  }
  const KID = {
    'idle-scared': (c) => { const tr = Math.sin(c.t * 22); return { bodyY: 2 * Math.sin(c.t * 2.4), shakeX: 0.8 * tr, head: 3 * Math.sin(c.t * 1.8), wide: 0.9, mouth: 0.5, brow: 1, aL: -24 + 6 * Math.sin(c.t * 3), aR: 70, lookX: Math.sin(c.t * 1.1), lookY: 0.2, beam: 1, scarf: [140, 120] }; },
    walk: (c) => { const f = 2 * Math.PI * (c.p.speed || 1.4) * c.lt; return { bodyY: 3 * Math.abs(Math.sin(f)), bodyRot: 3, lL: 22 * Math.sin(f), lR: -22 * Math.sin(f), aL: -24 * Math.sin(f), aR: 75 + 22 * Math.sin(f * 0.5), head: 4 + 6 * Math.sin(f * 0.5), lookX: Math.sin(f * 0.5), wide: 0.5, mouth: 0.3, beam: 1, scarf: [120, 140] }; },
    run: (c) => { const f = 2 * Math.PI * (c.p.speed || 2.6) * c.lt; return { bodyY: 6 * Math.abs(Math.sin(f)) - 4, bodyRot: 16, lL: 48 * Math.sin(f), lR: -48 * Math.sin(f), aL: -75 * Math.sin(f), aR: 75 + 35 * Math.sin(f), head: 4, wide: 1, mouth: 0.8, brow: 1, beam: 1, scarf: [95, 230], lookX: -0.5 }; },
    hide: (c) => { const e = EASE.outCubic(clamp(c.lt / 0.4)), pk = Math.sin(c.t * 1.3) * 0.5 + 0.5; return { bodyY: 62 * e, bodyRot: 4 * e, head: 6 * e, lookX: 0.9, lookY: -0.2, wide: 1, mouth: 0.5, brow: 1, aL: -150 * e - 14 * (1 - e), aR: 150 * e + 95 * (1 - e), beam: 0.5 * e, lL: -40 * e - 6 * (1 - e), lR: 40 * e, shakeX: 0.7 * Math.sin(c.lt * 28) * e, scarf: [150, 90] }; },
    peek: (c) => { const f = (c.lt / Math.max(0.5, c.dur)); const up = Math.sin(clamp(f) * Math.PI); return { bodyY: 62 - 30 * up, bodyRot: 4, head: 6 - 6 * up, lookX: 0.9, wide: 1, mouth: 0.4, brow: 1, aL: -150, aR: 150, beam: 0.5, lL: -40, lR: 40, scarf: [150, 90] }; },
    cower: (c) => { const e = env(c.lt, 0.3), tr = Math.sin(c.lt * 26) * e; return { bodyY: 98 * e, bodyRot: 12 * e, head: 36 * e, aL: 55 * e - 14 * (1 - e), aR: 62 * e + 95 * (1 - e), lL: -78 * e, lR: -70 * e, shakeX: 2.2 * tr, shakeY: 0.8 * Math.sin(c.lt * 31) * e, wide: 1, mouth: 0.9, brow: 1, beam: 0, scarf: [160, 70], lookX: -0.4 }; },
    gasp: (c) => { const e = env(c.lt, 0.15); return { bodyY: -3 * e, bodyRot: -6 * e, head: -6 * e, wide: 1, mouth: 1, brow: 1, aL: -150 * e, aR: 95, beam: 0.8, shakeX: 1.4 * Math.sin(c.lt * 34) * e, scarf: [160, 100] }; },
    'scared-back': (c) => { const f = 2 * Math.PI * 1.8 * c.lt, e = env(c.lt, 0.15); return { bodyRot: -10 * e, bodyY: 2 * Math.abs(Math.sin(f)), lL: -18 * Math.sin(f) * e, lR: 18 * Math.sin(f) * e, wide: 1, mouth: 0.8, brow: 1, aL: -60 * e - 14 * (1 - e), aR: 40, head: -6, beam: 1 - 0.5 * Math.sin(c.lt * 40), shakeX: 1.2 * Math.sin(c.lt * 40), scarf: [160, 100], lookX: 1 }; },
    chase: (c) => { const f = 2 * Math.PI * (c.p.speed || 1.5) * c.lt; return { bodyY: 3 * Math.abs(Math.sin(f)), bodyRot: 4, lL: 24 * Math.sin(f), lR: -24 * Math.sin(f), aL: 130 + 15 * Math.sin(f * 2), aR: 75 + 22 * Math.sin(f * 0.5), head: -10 + 4 * Math.sin(f * 0.5), lookX: Math.sin(c.lt * 1.4), lookY: -0.7, wide: 0.5, mouth: 0.7, beam: 1, brow: 0, scarf: [120, 140] }; },
    lost: (c) => ({ bodyY: 2 * Math.sin(c.t * 2), head: 8 * Math.sin(c.t * 1.9), lookX: Math.sin(c.t * 1.9), lookY: 0.2, wide: 0.7, mouth: 0.35, brow: 1, aL: -20 + 5 * Math.sin(c.t * 2), aR: 70 + 30 * Math.sin(c.t * 1.9), beam: 1, scarf: [140, 120] }),
    'bed-wake': (c) => KO(c.u, [[0, { bodyRot: 88, bodyY: 62, sleep: 1, mouth: 0.1, beam: 0, aL: -30, aR: 20, brow: 1, head: -8 }], [0.2, { bodyRot: 88, bodyY: 62, sleep: 0, wide: 1, mouth: 0.6, brow: 1 }], [0.55, { bodyRot: 30, bodyY: 20, sleep: 0, wide: 1, mouth: 0.7, aL: -60, aR: 50, head: 6, lookX: 1 }], [1, { bodyRot: 2, bodyY: 6, sleep: 0, wide: 1, mouth: 0.8, aL: -50, aR: 50, head: -4, lookX: 1, brow: 1 }]], 'inOut'),
    'look-up': (c) => { const e = env(c.lt, 0.4); return { head: -26 * e, bodyRot: -4 * e, lookY: -1 * e, wide: 1 * e, mouth: 0.8 * e, aR: 95 + 70 * e, beam: 1, aL: -20, brow: 1, scarf: [160, 110] }; },
    sleep: (c) => ({ bodyRot: 88, bodyY: 62, head: -8, sleep: 1, mouth: 0.1 + 0.15 * Math.sin(c.t * 1.8), aL: -30, aR: 5, lL: -4, lR: 4, brow: 1, beam: 0, wide: 0, sy: 1 + 0.015 * Math.sin(c.t * 1.8), scarf: [150, 90] }),
    wake: (c) => KO(c.u, [[0, { bodyRot: 88, bodyY: 62, sleep: 1, mouth: 0.1, beam: 0, aL: -30, aR: 20 }], [0.25, { bodyRot: 88, bodyY: 62, sleep: 0, wide: 1, mouth: 0.7 }], [0.7, { bodyRot: 20, bodyY: 14, sleep: 0, wide: 1, mouth: 0.6, aL: -50, aR: 40, head: 8 }], [1, { bodyRot: 0, bodyY: 0, sleep: 0, wide: 0.9, mouth: 0.5, aL: -24, aR: 70, brow: 1 }]], 'inOut'),
  };
  KID.talk = (c) => ({ bodyY: 1.5 * Math.sin(c.t * 2.2), head: 3 * Math.sin(c.t * 1.7) + 2, mouth: 0.08 + 0.85 * (c.amp || 0), wide: 0.4 + 0.3 * (c.amp || 0), brow: 0.6, aL: -20 + 8 * Math.sin(c.t * 3), aR: c.p.aR === undefined ? 35 : c.p.aR, beam: c.p.beam === undefined ? 0.6 : c.p.beam, smile: 0.2, lookX: c.p.look === undefined ? 0.5 : c.p.look, scarf: [150, 120] });
  KID.wave = (c) => ({ bodyRot: -2, aL: 140 + 28 * Math.sin(c.lt * 9), aR: 80, mouth: 0.4, smile: 1, wide: 0.3, brow: 0.2, head: 4 * Math.sin(c.lt * 4.5), beam: 0.7, scarf: [140, 120], hair: 0.5 });
  KID['look-back'] = (c) => { const e = env(c.lt, 0.25); return { bodyRot: -6 * e, head: -14 * e, lookX: -1 * e, lookY: -0.2 * e, wide: 0.9 * e, mouth: 0.4 * e, brow: 1, aR: 80, aL: -20, beam: 0.6, scarf: [150, 130], hair: 0.5 }; };
  KID['in-bed'] = (c) => ({ bodyRot: 88, bodyY: 62, head: -8, sleep: 0, lookY: -0.9, lookX: 0, wide: 0.4, mouth: 0.1 + 0.04 * Math.sin(c.t * 1.8), aL: -30, aR: 5, lL: -4, lR: 4, brow: 0.9, beam: 0, scarf: [150, 90], sy: 1 + 0.015 * Math.sin(c.t * 1.8) });
  KID['bed-turn'] = (c) => { const u = EASE.inOut(c.u); return { bodyRot: 88, bodyY: 62, head: -8 - 22 * u, sleep: 0, lookY: -0.9 + 0.2 * u, lookX: -1 * u, wide: 0.4 + 0.6 * u, mouth: 0.1 + 0.5 * u, aL: -30, aR: 5, lL: -4, lR: 4, brow: 1, beam: 0, scarf: [150, 90], shakeX: 0.6 * u * Math.sin(c.lt * 30) }; };
  KID['shake-head'] = (c) => { const e = env(c.lt, 0.12); return { head: 16 * Math.sin(c.lt * 15) * e, bodyRot: -4 * e, lookX: 0.8 * Math.sin(c.lt * 15) * e, wide: 1, mouth: 0.5, brow: 1, aL: -150 * e - 14 * (1 - e), aR: 80, beam: 0.3, scarf: [150, 110], hair: 0.8, shakeX: 1.2 * Math.sin(c.lt * 30) * e }; };
  KID['hand-drift'] = (c) => { const u = EASE.inOut(clamp(c.u)); return { bodyRot: 2 * u, bodyY: 1 * Math.sin(c.t * 1.4), head: -3 * u, lookX: 0, lookY: 0, wide: 0.0, brow: 0.5, mouth: 0.08, aL: -14, aR: 40 + 70 * u, fx: 0, beam: 0.35 * (1 - u), scarf: [150, 100], hair: 0.1, shakeX: 0.4 * Math.sin(c.lt * 24) * u }; };
  KID['snap-awake'] = (c) => { const e = EASE.outCubic(clamp(c.lt / 0.15)); return { bodyRot: -8 * e, head: -8 * e, wide: 1, mouth: 0.7 * e, brow: 1, aL: -60 * e, aR: 110 - 70 * e, beam: 0.6, scarf: [160, 100], shakeX: 1.6 * Math.sin(c.lt * 40) * e, lookX: 0.6 }; };
  // terrified face: trembling pupils, slanted frowning brows, crooked wobbling mouth (fear param), tears-ready wide eyes
  KID.fear = (c) => Object.assign(KID['idle-scared'](c), { fear: 1, wide: 1, brow: 1, mouth: 0.28 + 0.1 * Math.sin(c.t * 9), lookX: 0.6 * Math.sin(c.t * 2.3), shakeX: 1.2 * Math.sin(c.t * 41), beam: c.p.beam === undefined ? 1 : c.p.beam });
  KID['fear-talk'] = (c) => { const a = c.amp || 0; return Object.assign(KID['idle-scared'](c), { fear: 1, wide: 1, brow: 1, mouth: 0.12 + 0.55 * a, head: 4 + 3 * Math.sin(c.t * 7), shakeX: 1.4 * Math.sin(c.t * 39), aR: c.p.aR === undefined ? 35 : c.p.aR, beam: 0 }); };
  KID.idle = KID['idle-scared'];

  // =============================================================== APEP (Egyptian chaos serpent, ep #003 monster, screen-LEFT, faces +x)
  // Local origin = ground point where the raised neck leaves the sand. The body is 17 spine joints (tail tip = 0 ... head = 16) following
  // a ground slither wave + a Bezier neck (rear / reach / headRot), optionally wrapped into a helix (coil) around a point (wrapX, wrapY).
  // Spine is Catmull-Rom resampled (4 sub-steps/segment) and drawn as flat vector quads+circles (no outlines).
  // layer: 0 = whole snake, 1 = only back parts (head hidden), 2 = only front arcs + head -> use two actors around Thor for the squeeze.
  function buildApep() {
    const rig = newRig(); const root = $('g'); const lift = $('g', {}, root);
    const OB = rgb(38, 24, 60), OB2 = rgb(62, 38, 94), SHEEN = rgb(104, 66, 152), BEL = rgb(146, 114, 188), SPK = rgb(66, 40, 104), FANG = rgb(238, 232, 212), VEIN = '#b07aff', ACID = '#c8ff3c';
    const body = joint(lift, 0, 0); rig.body = body; const B = body.c;
    const NJ = 17, SUB = 4, M = (NJ - 1) * SUB + 1;
    const PLY = (g, col) => poly(g, [[0, 0], [1, 0], [1, 1]], col);
    // ---- spikes (behind the body), asymmetric: a few skipped, sizes vary
    rig.spk = []; const spg = $('g', {}, B);
    for (let i = 1; i < NJ; i++) { const h = hash(i * 3.7 + 2); if (h < 0.18) continue; rig.spk.push({ k: i * SUB - 1, h: (30 + 60 * hash(i * 5.1)) * (0.6 + 0.6 * i / NJ), lean: 0.5 + hash(i * 1.3), e: PLY(spg, SPK), e2: PLY(spg, VEIN) }); }
    // ---- body samples (type-layered so strips never get covered by the next circle)
    const gQ = $('g', {}, B), gBel = $('g', {}, B), gSh = $('g', {}, B), gRid = $('g', {}, B), gVn = $('g', {}, B), gGs = $('g', {}, B);
    rig.Q = []; rig.Ce = []; rig.Be = []; rig.Sh = [];
    for (let k = 0; k < M; k++) { rig.Q.push(PLY(gQ, OB)); rig.Ce.push(ell(gQ, 0, 0, 5, 5, OB)); }
    for (let k = 0; k < M - 1; k++) rig.Be.push(PLY(gBel, BEL));
    for (let k = 0; k < M - 1; k++) rig.Sh.push(PLY(gSh, SHEEN));
    rig.rid = []; for (let i = 0; i < NJ; i++) rig.rid.push($('polyline', { fill: 'none', stroke: i % 2 ? OB2 : '#9cff5a', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: i % 2 ? 0.9 : 0.5 }, gRid));
    rig.vnG = $('polyline', { fill: 'none', stroke: VEIN, 'stroke-width': 16, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0.25 }, gVn);
    rig.vn = $('polyline', { fill: 'none', stroke: '#e3c8ff', 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0.85 }, gVn);
    // knife-cut gashes (cartoon, cut open pale violet, no gore)
    rig.gash = [11, 27, 41, 55].map((k) => ({ k, a: $('line', { stroke: '#0b0516', 'stroke-width': 11, 'stroke-linecap': 'round' }, gGs), b: $('line', { stroke: '#e6d2ff', 'stroke-width': 4, 'stroke-linecap': 'round' }, gGs), c: $('line', { stroke: '#e6d2ff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.7 }, gGs) }));
    // ---- head
    const hd = joint(B, 0, 0); rig.head = hd; const Hc = hd.c; rig.hdg = hd.g;
    // hood: fan behind the skull, spiky rim, glowing pattern
    const hood = joint(Hc, -26, -8); rig.hood = hood;
    const fan = (rx, ry, cx, cy, n, col, sd) => { const pts = []; for (let i = 0; i <= n * 2; i++) { const a = -Math.PI * 0.62 + (Math.PI * 1.24) * i / (n * 2), rr = i % 2 ? 0.8 : 1 + 0.12 * hash(sd + i); pts.push([cx + Math.cos(a) * rx * rr * (a > 0 ? 1 : 1), cy + Math.sin(a) * ry * rr]); } pts.push([cx + 10, cy + ry * 0.35]); pts.push([cx + 10, cy - ry * 0.35]); return poly(hood.c, pts, col); };
    const fanL = (rx, ry, cx, cy, col) => ell(hood.c, cx, cy, rx, ry, col);
    fan(120, 250, -34, -10, 11, OB2, 3); fanL(86, 190, -26, -8, rgb(70, 40, 108));
    for (let i = 0; i < 3; i++) $('path', { d: `M-20 ${-150 + i * 8} Q${-110 - i * 6} ${-20 - i * 8} -20 ${150 - i * 8}`, stroke: VEIN, 'stroke-width': 5, fill: 'none', opacity: 0.55 }, hood.c);
    $('circle', { cx: -42, cy: -10, r: 44, fill: 'none', stroke: VEIN, 'stroke-width': 5, opacity: 0.6 }, hood.c); $('circle', { cx: -42, cy: -10, r: 14, fill: VEIN, opacity: 0.5 }, hood.c);
    // upper cavity, tongue, jaw, skull
    const hinge = [36, 42]; rig.hinge = hinge;
    rig.cav = PLY(Hc, rgb(78, 8, 56)); rig.gul = $('ellipse', { cx: 70, cy: 44, rx: 40, ry: 22, fill: 'url(#gViolet)' }, Hc);
    rig.tng = PLY(Hc, rgb(206, 38, 128));
    const jaw = joint(Hc, hinge[0], hinge[1]); rig.jaw = jaw;
    poly(jaw.c, [[10, 26], [302, 20], [298, 42], [252, 72], [170, 92], [70, 100], [0, 86]], OB);
    poly(jaw.c, [[0, 86], [70, 100], [170, 92], [252, 72], [298, 42], [288, 46], [244, 80], [170, 102], [66, 110], [-8, 94]], BEL);
    poly(jaw.c, [[88, 100], [104, 146], [128, 96]], SPK); poly(jaw.c, [[160, 94], [176, 130], [196, 90]], SPK);
    rig.lt = $('g', {}, jaw.c); for (const x of [110, 150, 190, 232, 268]) poly(rig.lt, [[x, 26], [x + 13, 26], [x + 6, 2]], FANG);
    poly(Hc, [[-60, -74], [10, -108], [90, -110], [150, -92], [215, -70], [270, -50], [312, -26], [318, 6], [300, 22], [220, 26], [120, 32], [40, 40], [-60, 66]], OB);
    poly(Hc, [[0, -106], [90, -110], [150, -92], [215, -70], [270, -50], [312, -26], [302, -14], [262, -34], [200, -56], [140, -76], [80, -92], [10, -90]], SHEEN);
    poly(Hc, [[-20, -90], [-96, -156], [-62, -66]], SPK); poly(Hc, [[20, -102], [30, -160], [58, -104]], SPK); poly(Hc, [[78, -108], [112, -172], [128, -100]], SPK);   // asymmetric horns
    $('polyline', { points: '20,-80 80,-98 140,-80 200,-54 250,-40', fill: 'none', stroke: VEIN, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.8 }, Hc);
    ell(Hc, 292, -14, 9, 5, rgb(8, 4, 16)); ell(Hc, 292, -15, 4, 2, ACID, { opacity: 0.7 });
    rig.ut = $('g', {}, Hc);
    const lipY = (x) => 40 - 0.054 * (x - 40);
    for (const x of [86, 112, 138, 166, 192]) poly(rig.ut, [[x, lipY(x) - 2], [x + 14, lipY(x) - 2], [x + 6, lipY(x) + 22]], FANG);
    poly(rig.ut, [[226, 24], [258, 20], [252, 66], [244, 94], [238, 126], [234, 92], [228, 58]], FANG);      // big jagged fang
    poly(rig.ut, [[150, 34], [174, 31], [166, 70], [160, 92]], FANG);
    // gash across the snout
    $('line', { x1: 214, y1: -66, x2: 252, y2: -30, stroke: '#0b0516', 'stroke-width': 10, 'stroke-linecap': 'round' }, Hc); $('line', { x1: 214, y1: -66, x2: 252, y2: -30, stroke: '#e6d2ff', 'stroke-width': 4, 'stroke-linecap': 'round' }, Hc);
    // eye (hypnotic): halo, almond, slit pupil, spiral
    const ex = 176, ey = -58;
    rig.glow = $('circle', { cx: ex, cy: ey, r: 76, fill: 'url(#gAcid)' }, Hc);
    const eye = joint(Hc, ex, ey); rig.eye = eye;
    rig.eyeEll = poly(eye.c, [[ex - 36, ey + 10], [ex - 8, ey - 20], [ex + 26, ey - 22], [ex + 50, ey - 4], [ex + 22, ey + 16], [ex - 10, ey + 20]], ACID); G.reg(rig.eyeEll, ACID);
    rig.pupil = ell(eye.c, ex + 8, ey - 1, 6, 19, rgb(12, 4, 22));
    const sp = joint(eye.c, ex + 8, ey - 1); rig.spiral = sp; const sp1 = [], sp2 = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * 4 * Math.PI, rr = 3 + 24 * i / 48; sp1.push([ex + 8 + Math.cos(a) * rr, ey - 1 + Math.sin(a) * rr]); sp2.push([ex + 8 + Math.cos(a + Math.PI) * rr, ey - 1 + Math.sin(a + Math.PI) * rr]); }
    rig.spG = $('g', { opacity: 0 }, sp.c); const pl = (pts, col, w) => $('polyline', { points: pts.map((q) => f2(q[0]) + ',' + f2(q[1])).join(' '), fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, rig.spG);
    ell(rig.spG, ex + 8, ey - 1, 28, 28, rgb(70, 20, 110), { opacity: 0.8 }); pl(sp1, '#ffffff', 5); pl(sp2, '#1a0630', 5);
    poly(Hc, [[ex - 52, ey - 6], [ex + 58, ey - 36], [ex + 62, ey - 20], [ex - 46, ey + 2]], OB);                // angry brow
    poly(Hc, [[ex + 20, ey - 32], [ex + 56, ey - 98], [ex + 66, ey - 30]], SPK); poly(Hc, [[ex - 22, ey - 18], [ex - 34, ey - 62], [ex - 6, ey - 24]], SPK);
    rig.mk = {}; const mk = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); };
    mk('head', Hc, 130, -10); mk('eye', Hc, ex + 10, ey); mk('mouth', Hc, 280, 28); mk('fang', Hc, 238, 126); mk('tail', B, -900, 0); mk('body', B, 0, -120); rig.dynHead = true;
    rig.root = root;
    rig.N = { bodyY: 0, shakeX: 0, shakeY: 0, rear: 0.2, reach: 150, headRot: 0, headDrop: 0, hs: 1, waveA: 34, waveP: 0, tailUp: 0, tailSwing: 0, sway: 0, coil: 0, wrapX: 520, wrapY: 0, wrapR: 170, wrapH: 900, turns: 2.75, squeeze: 0, layer: 0, jaw: 0.04, unhinge: 0, tongue: 0, eyeGlow: 1, hypno: 0, hood: 0.3, sink: 0, hurt: 0, girth: 1.25, tlen: 900, len: 1, lam: 330, rearK: 1, coilLift: 0, bulge: -1, bulgeAmp: 0, eye: 1 };
    const wprof = (s) => (s < 0.55 ? 8 + 142 * Math.pow(Math.sin(s / 0.55 * Math.PI / 2), 0.7) : lerp(150, 116, (s - 0.55) / 0.45));
    const sm = (x) => x * x * (3 - 2 * x);
    function spine(P, t) {
      const pts = [], zz = [], TLEN = P.tlen * P.len, A = P.waveA, ph = P.waveP, lam = P.lam;
      for (let i = 0; i <= 9; i++) { const x = -TLEN * (1 - i / 9), env = clamp(-x / 170), tt = 1 - i / 9; let y = -A * (0.5 + 0.5 * Math.sin(2 * Math.PI * x / lam - ph)) * env; y -= P.tailUp * tt * tt * 460; pts.push([x + P.tailSwing * tt * tt * 160, y]); }
      const hy = -P.rear * 620 * P.rearK + P.headDrop, hx = P.reach, a = P.headRot * rad, L2 = 80 + 140 * P.rear;
      const p0 = pts[9], p1 = [-40 + hx * 0.25 + P.sway, hy * 0.68], p2 = [hx - Math.cos(a) * L2, hy - Math.sin(a) * L2], p3 = [hx, hy];
      for (let j = 1; j <= 7; j++) { const u = j / 7, v = 1 - u; pts.push([v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0] + P.sway * 0.5 * Math.sin(Math.PI * u), v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]); }
      for (let i = 0; i < NJ; i++) zz.push(0);
      if (P.coil > 0.001) {
        const c0 = 1, R = P.wrapR * (1 - 0.14 * P.squeeze), sq = P.squeeze;
        for (let j = c0; j < NJ; j++) {
          const q = (j - c0) / (NJ - 1 - c0), w = sm(clamp(P.coil * 1.8 - (1 - q) * 0.8)), th = Math.PI + P.turns * 2 * Math.PI * q + 0.15 * Math.sin(t * 3 + j) * sq;
          const hx2 = P.wrapX + Math.cos(th) * R, hy2 = P.wrapY - P.wrapH * Math.pow(q, 0.92) - 6 * Math.sin(t * 11 + j) * sq;
          pts[j] = [lerp(pts[j][0], hx2, w), lerp(pts[j][1], hy2, w)]; zz[j] = Math.sin(th) * w;
        }
        if (P.coilLift) for (let j = NJ - 5; j < NJ; j++) { const u = (j - (NJ - 5)) / 4; pts[j][1] -= P.coilLift * u * u * sm(clamp(P.coil * 1.8)); }   // v2: raise the head above the last coil (keeps the victim's face clear)
      }
      return { pts, zz };
    }
    function resample(p, z) {
      const out = [], oz = [];
      for (let i = 0; i < p.length - 1; i++) { const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
        for (let k = 0; k < SUB; k++) { const u = k / SUB, u2 = u * u, u3 = u2 * u, f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3); out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); oz.push(lerp(z[i], z[i + 1], u)); } }
      out.push(p[p.length - 1].slice()); oz.push(z[z.length - 1]); return { out, oz };
    }
    const setP = (e, pts) => e.setAttribute('points', pts.map((q) => f2(q[0]) + ',' + f2(q[1])).join(' '));
    rig.apply = (P, t) => {
      body.set(0, 1, 1, P.shakeX, P.bodyY + P.sink * 900 + P.shakeY);
      const { pts, zz } = spine(P, t), { out, oz } = resample(pts, zz), n = out.length, layer = Math.round(P.layer);
      const tan = [], nor = [], wd = [];
      for (let k = 0; k < n; k++) { const a = out[Math.max(0, k - 1)], b = out[Math.min(n - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; tan.push([dx / L, dy / L]); nor.push([-dy / L, dx / L]);
        const s = k / (n - 1); let w = wprof(s) * P.girth; if (P.bulge >= 0) w *= 1 + P.bulgeAmp * 0.5 * Math.exp(-Math.pow((s - P.bulge) / 0.05, 2)); w *= 1 + 0.05 * P.squeeze * Math.sin(t * 10 + k * 0.7); wd.push(w); }
      const front = (k) => oz[k] > 0.05, show = (fr) => (layer === 0 ? 1 : (layer === 2 || layer === 3) ? (fr ? 1 : 0) : (fr ? 0 : 1));
      const at = (k, off) => [out[k][0] + nor[k][0] * wd[k] * 0.5 * off, out[k][1] + nor[k][1] * wd[k] * 0.5 * off];
      for (let k = 0; k < n; k++) {
        const fr = front(k) || (k < n - 1 && front(k + 1)), vis = show(fr);
        rig.Ce[k].setAttribute('cx', f2(out[k][0])); rig.Ce[k].setAttribute('cy', f2(out[k][1])); rig.Ce[k].setAttribute('rx', f2(wd[k] / 2)); rig.Ce[k].setAttribute('ry', f2(wd[k] / 2)); rig.Ce[k].setAttribute('display', vis ? 'inline' : 'none');
        if (k < n - 1) {
          setP(rig.Q[k], [at(k, 1), at(k + 1, 1), at(k + 1, -1), at(k, -1)]); rig.Q[k].setAttribute('display', vis ? 'inline' : 'none');
          const bsh = [at(k, 0.55), at(k + 1, 0.55), at(k + 1, 0.97), at(k, 0.97)]; setP(rig.Be[k], bsh); rig.Be[k].setAttribute('display', vis ? 'inline' : 'none');
          const ssh = [at(k, -0.62), at(k + 1, -0.62), at(k + 1, -0.84), at(k, -0.84)]; setP(rig.Sh[k], ssh); rig.Sh[k].setAttribute('display', vis ? 'inline' : 'none');
        }
      }
      for (let i = 0; i < NJ; i++) { const k = Math.min(n - 1, i * SUB), tg = tan[k], pa = at(k, -0.95), pb = at(k, 0.6), pm = [(pa[0] + pb[0]) / 2 + tg[0] * wd[k] * 0.22, (pa[1] + pb[1]) / 2 + tg[1] * wd[k] * 0.22]; setP(rig.rid[i], [pa, pm, pb]); rig.rid[i].setAttribute('display', show(front(k)) ? 'inline' : 'none'); rig.rid[i].setAttribute('opacity', (i % 2 ? 0.9 : 0.35 + 0.3 * Math.sin(t * 3 + i)) * 1); }
      const vp = []; for (let k = 0; k < n; k++) vp.push(at(k, -0.34 + 0.12 * Math.sin(k * 0.8 + t * 2))); setP(rig.vn, vp); setP(rig.vnG, vp);
      const vv = layer === 0 ? 1 : 0; rig.vn.setAttribute('display', vv ? 'inline' : 'none'); rig.vnG.setAttribute('display', vv ? 'inline' : 'none'); rig.vnG.setAttribute('opacity', f2(0.18 + 0.12 * Math.sin(t * 3)));
      rig.spk.forEach((s) => { const k = Math.max(1, Math.min(n - 2, s.k)), tg = tan[k], w = wd[k], base = at(k, -0.96), hh = s.h * (w / 150 + 0.25), bw = Math.max(8, w * 0.1); const vis = show(front(k)); setP(s.e, [[base[0] - tg[0] * bw, base[1] - tg[1] * bw], [base[0] + tg[0] * bw, base[1] + tg[1] * bw], [base[0] + nor[k][0] * -hh - tg[0] * hh * s.lean * 0.7, base[1] + nor[k][1] * -hh - tg[1] * hh * s.lean * 0.7]]); setP(s.e2, [[base[0] - tg[0] * bw * 0.4, base[1] - tg[1] * bw * 0.4], [base[0] + tg[0] * bw * 0.4, base[1] + tg[1] * bw * 0.4], [base[0] + nor[k][0] * -hh * 0.55 - tg[0] * hh * s.lean * 0.4, base[1] + nor[k][1] * -hh * 0.55 - tg[1] * hh * s.lean * 0.4]]); s.e.setAttribute('display', vis ? 'inline' : 'none'); s.e2.setAttribute('display', vis ? 'inline' : 'none'); s.e2.setAttribute('opacity', f2(0.35 + 0.3 * Math.sin(t * 4 + s.k))); });
      rig.gash.forEach((g) => { const k = Math.min(n - 2, g.k), tg = tan[k], a = at(k, -0.85), b = at(k, 0.55); const A2 = [a[0] + tg[0] * wd[k] * 0.28, a[1] + tg[1] * wd[k] * 0.28], B2 = [b[0] - tg[0] * wd[k] * 0.28, b[1] - tg[1] * wd[k] * 0.28]; const vis = show(front(k)) ? 'inline' : 'none'; for (const e of [g.a, g.b, g.c]) { e.setAttribute('display', vis); e.setAttribute('x1', f2(A2[0])); e.setAttribute('y1', f2(A2[1])); e.setAttribute('x2', f2(B2[0])); e.setAttribute('y2', f2(B2[1])); } g.c.setAttribute('x1', f2(A2[0] + tg[0] * 14)); g.c.setAttribute('y1', f2(A2[1] + tg[1] * 14)); g.c.setAttribute('x2', f2(B2[0] + tg[0] * 14)); g.c.setAttribute('y2', f2(B2[1] + tg[1] * 14)); g.b.setAttribute('opacity', f2(0.75 + 0.25 * P.hurt)); });
      // tail marker
      rig.mk.tail.setAttribute('cx', f2(out[0][0])); rig.mk.tail.setAttribute('cy', f2(out[0][1]));
      // head
      const hp = out[n - 1], hv = (layer === 1 || layer === 3) ? 'none' : 'inline'; hd.g.setAttribute('display', hv);
      hd.set(P.headRot, P.hs * (1 + 0.13 * P.unhinge), P.hs * (1 + 0.04 * P.unhinge), hp[0], hp[1]);
      const hdv = clamp(P.hood); hood.set(0, 0.5 + 0.5 * hdv + 0.02 * Math.sin(t * 3), 0.2 + 0.8 * hdv + 0.02 * Math.sin(t * 2.3));
      const ja = clamp(P.jaw, 0, 1.2) * 34 + clamp(P.unhinge) * 38; jaw.set(ja);
      const aa = ja * rad, hx = hinge[0], hy = hinge[1], jt = (px, py) => { const dx = px - hx, dy = py - hy; return [hx + dx * Math.cos(aa) - dy * Math.sin(aa), hy + dx * Math.sin(aa) + dy * Math.cos(aa)]; };
      const l0 = jt(24, 26), l1 = jt(298, 22); setP(rig.cav, [[30, 26], [300, 16], l1, l0]); rig.cav.setAttribute('opacity', ja > 4 ? 1 : 0);
      rig.gul.setAttribute('opacity', f2(clamp((ja - 8) / 24) * (0.5 + 0.5 * clamp(P.unhinge + P.eyeGlow * 0.3)))); rig.gul.setAttribute('cx', f2(lerp(70, 70, 0) + 0)); rig.gul.setAttribute('cy', f2(lerp(46, 46 + ja * 0.9, 0.5)));
      rig.lt.setAttribute('opacity', ja > 6 ? 1 : 0); rig.ut.setAttribute('opacity', 1);
      const tg = clamp(P.tongue), tl = 70 + tg * 230, tp = [], tq = [];
      for (let i = 0; i <= 8; i++) { const s = i / 8, x = 80 + tl * s, yy = 34 + ja * 0.45 + Math.sin(s * 8 - t * 34) * 9 * tg * s, w = 9 * (1 - 0.5 * s); tp.push([x, yy - w]); tq.push([x, yy + w]); }
      const tip = tp[8], fk = 30 * tg; setP(rig.tng, tp.concat([[tip[0] + fk, tip[1] - 14 * tg - 2], [tip[0] + fk * 0.2, tip[1] + 8], [tip[0] + fk, tip[1] + 22 * tg + 6]], tq.reverse())); rig.tng.setAttribute('opacity', tg > 0.02 ? 1 : 0);
      const bl = P.eye * (1 - blink(t, 4.9)) * (1 - 0.55 * P.hurt); eye.set(0, 1, Math.max(0.08, bl)); rig.glow.setAttribute('r', f2(76 * P.eyeGlow * (1 + 0.08 * Math.sin(t * 6)))); rig.glow.setAttribute('opacity', f2(clamp(0.45 + 0.45 * P.eyeGlow)));
      rig.spG.setAttribute('opacity', f2(clamp(P.hypno))); rig.spiral.set(t * 260 * (P.hypno > 0.02 ? 1 : 0)); rig.pupil.setAttribute('opacity', f2(1 - 0.8 * clamp(P.hypno)));
    };
    return rig;
  }
  const APEP = {
    idle: (c) => ({ waveP: c.t * 3.4, waveA: 34, rear: 0.22 + 0.04 * Math.sin(c.t * 1.3), reach: 150 + 30 * Math.sin(c.t * 0.9), headRot: 5 + 4 * Math.sin(c.t * 1.1), sway: 26 * Math.sin(c.t * 1.2), tailSwing: Math.sin(c.t * 1.7), hood: 0.3, tongue: 0.7 * Math.pow(Math.max(0, Math.sin(c.t * 2.6)), 8), jaw: 0.05 }),
    'rise-from-sand': (c) => Object.assign(KO(c.u, [[0, { sink: 1, rear: 0.1, reach: 120, headRot: 0, hood: 0, jaw: 0, eyeGlow: 0.2, waveA: 10 }], [0.35, { sink: 0.55, rear: 0.45, hood: 0.3, eyeGlow: 0.8, waveA: 24 }], [0.72, { sink: 0.08, rear: 0.97, reach: 100, headRot: -10, hood: 0.95, eyeGlow: 1.6, jaw: 0.35, waveA: 34 }], [1, { sink: 0, rear: 0.9, reach: 130, headRot: 2, hood: 1, eyeGlow: 1.3, jaw: 0.1 }]], 'inOut'), { waveP: c.t * 3, shakeX: 6 * Math.sin(c.lt * 47) * clamp(1 - c.u * 1.3) }),
    strike: (c) => Object.assign(KO(c.u, [[0, { rear: 0.95, reach: 110, headRot: -8, hood: 1, jaw: 0.1, tongue: 0.4 }], [0.28, { rear: 1, reach: 30, headRot: -24, hood: 1, jaw: 0.2, tongue: 0.9, eyeGlow: 1.6 }], [0.44, { rear: c.p.rear2 === undefined ? 0.36 : c.p.rear2, reach: c.p.reach || 760, headRot: 16, hood: 0.7, jaw: 1, tongue: 0, eyeGlow: 1.6 }], [0.7, { jaw: 0.9 }], [1, { rear: 0.82, reach: 140, headRot: 0, hood: 0.8, jaw: 0.15, eyeGlow: 1.2 }]], 'inOut'), { waveP: c.t * 3, shakeX: 7 * Math.sin(c.lt * 60) * (c.u > 0.4 && c.u < 0.55 ? 1 : 0) }),
    'coil-squeeze': (c0) => { const c = Object.assign({}, c0, { lt: c0.lt + (c0.p.age || 0) }), e = EASE.outCubic(clamp(c.lt / 0.55)), p = c.p; return { coil: e, coilLift: p.coilLift || 0, wrapX: p.wrapX === undefined ? 520 : p.wrapX, wrapY: p.wrapY || 0, wrapR: p.wrapR || 170, wrapH: p.wrapH || 900, turns: p.turns || 2.75, squeeze: clamp((c.lt - 0.4) / 0.4) * (0.55 + 0.45 * Math.sin(c.lt * 9)), layer: p.layer || 0, headRot: p.headRot === undefined ? 14 : p.headRot, hood: 1, jaw: p.jaw === undefined ? 0.35 + 0.1 * Math.sin(c.lt * 7) : p.jaw, tongue: 0.6 * Math.pow(Math.max(0, Math.sin(c.lt * 6)), 4), eyeGlow: 1.7, hypno: p.hypno || 0, waveP: c.t * 2, shakeX: 1.5 * Math.sin(c.lt * 40) * e }; },
    'hypno-gaze': (c) => { const e = env(c.lt, 0.4); return { rear: 0.82, reach: 130 + 14 * Math.sin(c.t * 1.4), headRot: 8 * e, hs: 1 + 0.05 * e, hood: 1, hypno: e, eyeGlow: 1 + 0.9 * e, jaw: 0.05, sway: 30 * Math.sin(c.t * 1.1), tongue: 0.3 * Math.pow(Math.max(0, Math.sin(c.t * 3)), 6), waveP: c.t * 2.2, waveA: 30 }; },
    roar: (c) => { const e = env(c.lt, 0.25), tr = Math.sin(c.lt * 55) * e; return { rear: 0.96, reach: 70 * (1 - e) + 90, headRot: -30 * e + 2 * tr, jaw: 1.0 + 0.08 * tr, hood: 1, eyeGlow: 1.7, shakeX: 5 * tr, shakeY: 2.5 * Math.sin(c.lt * 71) * e, hs: 1 + 0.06 * e, tongue: 0.25, waveP: c.t * 3, waveA: 40 }; },
    swallow: (c) => Object.assign(KO(c.u, [[0, { rear: 0.95, reach: 90, headRot: -14, hood: 1, jaw: 0.3, unhinge: 0, eyeGlow: 1.5 }], [0.3, { rear: 1, reach: 20, headRot: -28, jaw: 0.8, unhinge: 0.5 }], [0.5, { rear: 0.38, reach: c.p.reach || 620, headRot: 28, jaw: 1.1, unhinge: 1, hood: 0.8, eyeGlow: 1.8 }], [0.68, { jaw: 0.5, unhinge: 0.6, rear: 0.5, reach: 400, headRot: 10 }], [0.85, { jaw: 0.08, unhinge: 0, rear: 0.78, reach: 160, headRot: -6, hood: 0.7 }], [1, { rear: 0.85, reach: 140, headRot: 0 }]], 'inOut'), { bulge: clamp((c.u - 0.62) / 0.3), bulgeAmp: c.u > 0.62 && c.u < 0.96 ? 0.9 : 0, waveP: c.t * 3, shakeX: 5 * Math.sin(c.lt * 55) * (c.u > 0.42 && c.u < 0.56 ? 1 : 0) }),
    recoil: (c) => { const e = EASE.outCubic(clamp(c.lt / 0.16)) * (1 - 0.45 * EASE.smooth(clamp((c.lt - 0.2) / 0.6))); return { rear: 0.9, reach: 140 - 120 * e, headRot: -32 * e, jaw: 0.8 * e, hood: 1, eye: 1, hurt: e, eyeGlow: 1.2 - 0.6 * e, shakeX: 6 * Math.sin(c.lt * 60) * (1 - EASE.smooth(clamp(c.lt / 0.6))), waveP: c.t * 3, tailUp: 0.4 * e }; },
    hurt: (c) => { const f = Math.sin(c.lt * 28) * Math.exp(-c.lt * 2.4); return { rear: 0.7 + 0.1 * f, reach: 100, headRot: -12 + 8 * f, jaw: 0.5 + 0.2 * f, hood: 0.9, hurt: 1, eyeGlow: 0.9, shakeX: 5 * f, waveP: c.t * 6, waveA: 40, tailUp: 0.25, tongue: 0.3 }; },
    sink: (c) => Object.assign(KO(c.u, [[0, { rear: 0.85, reach: 140, headRot: 0, hood: 0.7, eyeGlow: 1.2 }], [0.35, { rear: 0.45, reach: 200, headRot: 22, hood: 0.3, eyeGlow: 0.7, jaw: 0.1 }], [0.75, { sink: 0.5, rear: 0.2, headRot: 10, eyeGlow: 0.4 }], [1, { sink: 1, rear: 0.1, headRot: 0, eyeGlow: 0.2 }]], 'inOut'), { waveP: c.t * 2.4, waveA: 28 }),
    talk: (c) => { const a = c.amp || 0; return { rear: 0.55 + 0.02 * Math.sin(c.t * 1.4), reach: 150, headRot: 4 + 3 * Math.sin(c.t * 1.2), jaw: 0.05 + 0.65 * a, hood: 0.6 + 0.2 * a, tongue: 0.35 * Math.pow(Math.max(0, Math.sin(c.t * 5)), 6) + 0.15 * a, eyeGlow: 1.15, hypno: c.p.hypno || 0, sway: 22 * Math.sin(c.t * 1.1), waveP: c.t * 2.6, waveA: 30, hs: 1.04 }; },
  };
  APEP['idle-card'] = (c) => ({ tlen: 400, rear: 0.97 + 0.02 * Math.sin(c.t * 1.3), reach: 90 + 10 * Math.sin(c.t * 0.9), headRot: 6 + 3 * Math.sin(c.t * 1.1), hood: 0.95, waveA: 22, waveP: c.t * 2.4, sway: 14 * Math.sin(c.t * 1.2), jaw: 0.08, tongue: 0.8 * Math.pow(Math.max(0, Math.sin(c.t * 2.2)), 6), eyeGlow: 1.3, tailSwing: 0.4 * Math.sin(c.t * 1.5) });
  APEP.fade = APEP.idle;

  // =============================================================== THOR (Eddic thunder god, ep #003 guardian, screen-RIGHT: flip -1 to face left)
  // Local origin = feet, +x = facing. Red hair + big red beard, short-handled Mjolnir, Megingjord belt (glowing runes), iron gloves (Jarngreipr),
  // Viking-age tunic + grey fur mantle + slate-blue cloak. NOT Marvel (no red cape, no winged helmet, no armour plates).
  // Arm angles: degrees from straight down, + = forward/up (180 = straight up). The hammer continues along the forearm (head at the far end).
  function buildThor() {
    const rig = newRig(); const root = $('g'); const lift = $('g', {}, root);
    const TUN = rgb(64, 86, 134), TUND = rgb(40, 54, 88), TUNL = rgb(106, 132, 184), WOOL = rgb(96, 88, 78), WOOLD = rgb(66, 60, 54), LEA = rgb(108, 72, 46), LEAD = rgb(66, 43, 28), FURC = rgb(170, 154, 134), FURD = rgb(112, 100, 88);
    const SKIN = rgb(234, 186, 150), SKIND = rgb(198, 144, 112), HAIR = rgb(206, 64, 28), HAIRD = rgb(146, 38, 16), HAIRL = rgb(246, 124, 56), STEEL = rgb(142, 152, 170), STEELD = rgb(76, 84, 102), STEELL = rgb(208, 220, 236), GOLD = rgb(255, 208, 96), CLK = rgb(46, 60, 98), CLKL = rgb(88, 68, 56);
    rig.skin = [];
    const skin = (el, base) => { rig.skin.push([el, base]); return el; };
    const body = joint(lift, 0, -215); rig.body = body; const B = body.c;
    rig.cloak = $('path', { fill: CLK }, B); G.reg(rig.cloak, CLK); rig.cloak2 = $('path', { fill: CLKL }, B); G.reg(rig.cloak2, CLKL);
    const leg = (hx, wool, boot) => { const th = joint(B, hx, -215); limb(th.c, [hx, -215], [hx, -112], 58, 48, wool); const sh = joint(th.c, hx, -112); limb(sh.c, [hx, -112], [hx, -36], 46, 40, wool);
      for (let k = 0; k < 3; k++) poly(sh.c, [[hx - 21, -102 + k * 17], [hx + 21, -102 + k * 17], [hx + 21, -96 + k * 17], [hx - 21, -96 + k * 17]], LEAD);
      poly(sh.c, [[hx - 22, -72], [hx + 22, -72], [hx + 24, -32], [hx + 64, -12], [hx + 64, 2], [hx - 24, 2]], boot); ell(sh.c, hx, -72, 28, 12, FURC); ell(sh.c, hx, -66, 26, 8, FURD);
      return { th, sh }; };
    rig.lB = leg(-26, WOOLD, LEAD); rig.lF = leg(26, WOOL, LEA);
    // ---- arms
    const arm = (sx, sy, parent, front, withHammer) => {
      const up = joint(parent, sx, sy); limb(up.c, [sx, sy], [sx, sy + 108], 52, 44, front ? TUN : TUND); poly(up.c, [[sx - 22, sy + 94], [sx + 22, sy + 94], [sx + 21, sy + 108], [sx - 21, sy + 108]], LEAD);
      const fo = joint(up.c, sx, sy + 108); const n0 = rig.fills.length; limb(fo.c, [sx, sy + 108], [sx, sy + 200], 40, 34, front ? SKIN : SKIND); rig.fills.slice(n0).forEach(([el, cc]) => skin(el, cc));
      poly(fo.c, [[sx - 22, sy + 132], [sx + 22, sy + 132], [sx + 24, sy + 204], [sx - 24, sy + 204]], front ? STEEL : STEELD); poly(fo.c, [[sx - 22, sy + 132], [sx - 8, sy + 132], [sx - 8, sy + 204], [sx - 24, sy + 204]], STEELL, { opacity: 0.5 });
      for (const dy of [140, 170]) poly(fo.c, [[sx - 24, sy + dy], [sx + 24, sy + dy], [sx + 24, sy + dy + 5], [sx - 24, sy + dy + 5]], STEELD); ell(fo.c, sx, sy + 156, 5, 5, GOLD);
      ell(fo.c, sx, sy + 214, 24, 27, front ? STEEL : STEELD); poly(fo.c, [[sx - 20, sy + 204], [sx + 20, sy + 204], [sx + 22, sy + 212], [sx - 22, sy + 212]], STEELD); for (const dx of [-12, 0, 12]) ell(fo.c, sx + dx, sy + 226, 6, 7, STEELL, { opacity: 0.8 });
      return { up, fo, sx, sy };
    };
    rig.aL = arm(-72, -425, B, false);
    // ---- torso
    poly(B, [[-88, -440], [88, -440], [96, -400], [66, -250], [80, -160], [-80, -160], [-66, -250], [-96, -400]], TUN);
    poly(B, [[-88, -440], [-20, -440], [-34, -250], [-66, -250], [-96, -400]], TUND, { opacity: 0.5 });
    poly(B, [[-80, -184], [80, -184], [82, -160], [-82, -160]], LEAD); for (let x = -64; x <= 64; x += 32) ell(B, x, -172, 5, 5, GOLD);
    poly(B, [[56, -440], [80, -420], [-34, -246], [-62, -262]], LEA); ell(B, 54, -418, 7, 7, GOLD);
    poly(B, [[-30, -440], [30, -440], [0, -378]], SKIND);
    // belt (Megingjord)
    rig.beltG = $('ellipse', { cx: 0, cy: -272, rx: 130, ry: 56, fill: 'url(#gGold)', opacity: 0.2 }, B);
    poly(B, [[-72, -296], [72, -296], [76, -248], [-76, -248]], LEA); poly(B, [[-72, -296], [72, -296], [72, -286], [-72, -286]], rgb(140, 98, 62));
    poly(B, [[-28, -302], [28, -302], [30, -244], [-30, -244]], STEELD); poly(B, [[-22, -296], [22, -296], [22, -250], [-22, -250]], STEEL); ell(B, 0, -273, 10, 10, STEELL);
    rig.runes = $('path', { d: 'M-64 -282 l8 -10 l8 10 M-62 -262 l6 0 l0 12 M-46 -280 l10 24 M-40 -280 l-10 24 M44 -282 l8 -10 l8 10 M46 -262 l6 0 l0 12 M62 -280 l-10 24 M56 -280 l10 24', stroke: GOLD, 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, B);
    rig.runesW = $('path', { d: 'M-14 -290 l14 -8 l14 8 l-14 38 z', stroke: GOLD, 'stroke-width': 3.5, fill: 'none', 'stroke-linejoin': 'round' }, B);
    rig.aR = arm(70, -425, B, true);
    // hammer: pivot at the front hand, head at the far end of the forearm direction
    const hx = rig.aR.sx, hy = rig.aR.sy + 214, hmJ = joint(rig.aR.fo.c, hx, hy); rig.hmJ = hmJ; rig.hm = hmJ.g; const Hm = hmJ.c;
    poly(Hm, [[hx - 9, hy - 40], [hx + 9, hy - 40], [hx + 9, hy + 118], [hx - 9, hy + 118]], LEA); for (let k = 0; k < 5; k++) poly(Hm, [[hx - 10, hy - 30 + k * 16], [hx + 10, hy - 30 + k * 16], [hx + 10, hy - 25 + k * 16], [hx - 10, hy - 25 + k * 16]], LEAD);
    ell(Hm, hx, hy - 42, 14, 10, GOLD); $('path', { d: `M${hx} ${hy - 48} q-34 -26 -12 -58 q22 -24 30 6`, stroke: LEAD, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, Hm);
    const hcx = hx, hcy = hy + 158; rig.hcx = hcx; rig.hcy = hcy;
    rig.hglow = $('circle', { cx: hcx, cy: hcy, r: 130, fill: 'url(#gBlue)', opacity: 0 }, Hm);
    poly(Hm, [[hcx - 78, hcy - 50], [hcx + 78, hcy - 50], [hcx + 88, hcy - 36], [hcx + 88, hcy + 36], [hcx + 78, hcy + 50], [hcx - 78, hcy + 50], [hcx - 88, hcy + 36], [hcx - 88, hcy - 36]], STEEL);
    poly(Hm, [[hcx - 78, hcy - 50], [hcx + 78, hcy - 50], [hcx + 66, hcy - 34], [hcx - 66, hcy - 34]], STEELL); poly(Hm, [[hcx + 66, hcy - 34], [hcx + 78, hcy - 50], [hcx + 88, hcy - 36], [hcx + 88, hcy + 36], [hcx + 78, hcy + 50], [hcx + 66, hcy + 34]], STEELD);
    poly(Hm, [[hcx - 88, hcy - 36], [hcx - 78, hcy - 50], [hcx - 66, hcy - 34], [hcx - 66, hcy + 34], [hcx - 78, hcy + 50], [hcx - 88, hcy + 36]], rgb(110, 120, 140));
    poly(Hm, [[hx - 14, hcy - 54], [hx + 14, hcy - 54], [hx + 14, hcy - 44], [hx - 14, hcy - 44]], GOLD);
    rig.hrune = $('path', { d: `M${hcx - 52} ${hcy - 14} l16 -14 l16 14 l-16 14 z M${hcx} ${hcy - 20} l0 40 M${hcx + 20} ${hcy - 18} l16 36 M${hcx + 52} ${hcy - 18} l-16 36`, stroke: '#bfe6ff', 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.35 }, Hm);
    rig.crkH = [0, 1, 2].map(() => $('polyline', { fill: 'none', stroke: '#e4f6ff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, Hm));
    // ---- mantle (grey fur) + neck
    skin(poly(B, [[-26, -472], [26, -472], [30, -440], [-30, -440]], SKIND), SKIND);
    const mant = [[-104, -412], [-98, -440], [-82, -434], [-76, -458], [-58, -450], [-44, -470], [-26, -454], [0, -472], [26, -454], [44, -470], [58, -450], [76, -458], [82, -434], [98, -440], [104, -412], [116, -380], [92, -372], [98, -348], [72, -352], [62, -328], [32, -352], [0, -334], [-32, -352], [-62, -328], [-72, -352], [-98, -348], [-92, -372], [-116, -380]];
    poly(B, mant, FURD); poly(B, mant.map((q) => [q[0] * 0.93, -400 + (q[1] + 400) * 0.9 - 4]), FURC);
    for (let i = 0; i < 9; i++) poly(B, [[-80 + i * 20, -420], [-72 + i * 20, -392], [-66 + i * 20, -420]], FURD, { opacity: 0.55 });
    // ---- head
    const hd = joint(B, 0, -450); rig.head = hd; const Hc = hd.c;
    const hairB = joint(Hc, 0, -545); rig.hairB = hairB;
    poly(hairB.c, [[-62, -572], [54, -578], [74, -540], [82, -470], [94, -420], [72, -392], [44, -440], [-46, -440], [-78, -392], [-92, -428], [-82, -500]], HAIRD);
    poly(hairB.c, [[-70, -470], [-60, -420], [-84, -400], [-88, -440]], HAIR); poly(hairB.c, [[78, -470], [70, -418], [92, -398], [92, -440]], HAIR);
    skin(ell(Hc, -46, -510, 9, 14, SKIND), SKIND);
    skin(ell(Hc, 6, -512, 50, 60, SKIN), SKIN); skin(ell(Hc, 22, -496, 22, 40, SKIN, { opacity: 0.0 }), SKIN);
    skin(poly(Hc, [[-2, -520], [18, -520], [26, -496], [4, -494]], SKIND), SKIND);
    rig.venomV = $('g', { opacity: 0 }, Hc); for (const d of ['M-30 -540 q8 14 -2 30 q-6 10 4 22', 'M40 -534 q-10 16 2 30 q8 12 -4 26', 'M-4 -560 q4 14 -4 24']) $('path', { d, stroke: '#7fd04a', 'stroke-width': 3.5, fill: 'none', 'stroke-linecap': 'round' }, rig.venomV);
    const beard = joint(Hc, 6, -476); rig.beard = beard;
    poly(beard.c, [[-48, -504], [58, -504], [66, -464], [56, -424], [34, -384], [8, -352], [-16, -384], [-42, -424], [-58, -464]], HAIR);
    poly(beard.c, [[-30, -470], [-18, -470], [-14, -380], [-28, -392]], HAIRL, { opacity: 0.8 }); poly(beard.c, [[20, -470], [32, -470], [30, -392], [18, -380]], HAIRL, { opacity: 0.8 }); poly(beard.c, [[-6, -440], [6, -440], [8, -358], [-4, -362]], HAIRD);
    for (const bx of [-18, 26]) { poly(beard.c, [[bx - 7, -378], [bx + 7, -378], [bx + 4, -318], [bx - 3, -318]], HAIRD); ell(beard.c, bx, -366, 8, 5, GOLD); ell(beard.c, bx, -322, 6, 8, HAIR); }
    rig.mouth = ell(Hc, 8, -476, 16, 4, rgb(54, 18, 18)); rig.teeth = poly(Hc, [[-6, -480], [22, -480], [22, -474], [-6, -474]], rgb(246, 240, 226));
    rig.mou = joint(Hc, 8, -482);
    poly(rig.mou.c, [[-44, -494], [8, -500], [60, -494], [72, -482], [40, -476], [8, -484], [-22, -476], [-56, -482]], HAIR); poly(rig.mou.c, [[-40, -490], [8, -495], [56, -490], [40, -484], [8, -490], [-24, -484]], HAIRL, { opacity: 0.55 });
    // eyes
    rig.eyes = []; const mkEye = (cx, cy) => { const gl = $('circle', { cx, cy, r: 24, fill: 'url(#gBlue)', opacity: 0.5 }, Hc); const e = joint(Hc, cx, cy); const w = ell(e.c, cx, cy, 11, 9, rgb(240, 250, 255)); const ir = ell(e.c, cx + 2, cy, 6.5, 7.5, rgb(150, 218, 255)); G.reg(ir, rgb(150, 218, 255)); ell(e.c, cx + 3, cy, 3, 4, rgb(16, 20, 40)); ell(e.c, cx - 1, cy - 3, 2, 2, '#fff'); rig.eyes.push({ gl, e, ir }); };
    mkEye(-14, -520); mkEye(30, -520);
    rig.browL = joint(Hc, -18, -528); poly(rig.browL.c, [[-40, -542], [-2, -524], [-2, -513], [-40, -530]], HAIRD); rig.browR = joint(Hc, 34, -528); poly(rig.browR.c, [[48, -542], [10, -524], [10, -513], [48, -530]], HAIRD);
    // front hair + leather band (no winged helmet)
    poly(Hc, [[-60, -556], [-42, -594], [-22, -566], [0, -604], [18, -568], [42, -598], [54, -562], [64, -540], [46, -538], [26, -554], [6, -542], [-14, -554], [-34, -540], [-52, -536]], HAIR);
    poly(Hc, [[-56, -548], [58, -552], [60, -540], [-56, -536]], LEA); ell(Hc, 4, -544, 6, 6, GOLD);
    poly(Hc, [[-8, -588], [10, -594], [22, -566], [4, -566]], HAIRL, { opacity: 0.7 });
    // lightning arcs around the body
    rig.crkB = [0, 1, 2, 3].map(() => $('polyline', { fill: 'none', stroke: '#e4f6ff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, B));
    rig.mk = {}; const mk = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); };
    mk('head', Hc, 6, -512); mk('eye', Hc, 8, -520); mk('mouth', Hc, 8, -476); mk('hand', rig.aR.fo.c, hx, hy); mk('hammer', Hm, hcx, hcy); mk('body', B, 0, -300);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, aL: [-14, -8], aR: [18, 22], lF: [4, 2], lB: [-4, -2], hammer: 1, hAng: -18, hglow: 0, crackle: 0, eye: 1, eyeGlow: 1, belt: 0.35, mouth: 0, brow: 0, beard: 0, hair: 0, cloak: 1, trail: 0, lift: 0, venom: 0 };
    const FRn = (t) => Math.floor(t * 30);
    const zig = (x0, y0, x1, y1, n, amp, sd) => { const pts = []; for (let i = 0; i <= n; i++) { const s = i / n, nx = -(y1 - y0), ny = (x1 - x0), L = Math.hypot(nx, ny) || 1, o = (i === 0 || i === n ? 0 : (hash(sd + i * 7.3) - 0.5) * 2 * amp); pts.push([x0 + (x1 - x0) * s + nx / L * o, y0 + (y1 - y0) * s + ny / L * o]); } return pts.map((q) => f2(q[0]) + ',' + f2(q[1])).join(' '); };
    rig.apply = (P, t) => {
      body.set(P.bodyRot, P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY);
      for (const [L, a] of [[rig.lF, P.lF], [rig.lB, P.lB]]) { L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      for (const [A, a] of [[rig.aL, P.aL], [rig.aR, P.aR]]) { A.up.set(-a[0]); A.fo.set(-(a[1] - a[0])); }
      rig.hmJ.set(P.hAng); rig.hm.setAttribute('display', P.hammer > 0.02 ? 'inline' : 'none'); rig.hm.setAttribute('opacity', f2(clamp(P.hammer)));
      const hg = clamp(P.hglow + P.crackle * 0.5); rig.hglow.setAttribute('opacity', f2(hg * (0.75 + 0.25 * Math.sin(t * 40)))); rig.hrune.setAttribute('opacity', f2(0.3 + 0.7 * clamp(P.hglow + P.crackle)));
      hd.set(P.head + 0.6 * Math.sin(t * 1.3), 1.14, 1.14);
      beard.set(P.beard + 2.2 * Math.sin(t * 1.7), 1, 1 + 0.03 * P.mouth, 0, 0); rig.hairB.set(P.hair + 1.6 * Math.sin(t * 1.4 + 1));
      const mo = clamp(P.mouth, 0, 1.2); rig.mouth.setAttribute('ry', f2(3 + mo * 15)); rig.mouth.setAttribute('cy', f2(-476 + mo * 6)); rig.teeth.setAttribute('opacity', mo > 0.25 ? 1 : 0); rig.mou.set(0, 1, 1, 0, -mo * 1.5);
      const bl = P.eye * (1 - blink(t, 3.7)); rig.eyes.forEach((E, i) => { E.e.set(0, 1, Math.max(0.08, bl)); E.gl.setAttribute('r', f2(24 * P.eyeGlow)); E.gl.setAttribute('opacity', f2(clamp(0.1 + 0.35 * P.eyeGlow))); E.ir.setAttribute('fill', G.mixc(rgb(150, 218, 255), rgb(150, 190, 90), clamp(P.venom))); });
      rig.browL.set(P.brow * 5, 1, 1, 0, P.brow * 5); rig.browR.set(-P.brow * 5, 1, 1, 0, P.brow * 5);
      const bg = clamp(P.belt, 0, 2.2); rig.beltG.setAttribute('opacity', f2(clamp(bg * 0.45) * (0.8 + 0.2 * Math.sin(t * 9)))); rig.runes.setAttribute('stroke', G.mixc(rgb(255, 196, 80), '#ffffff', clamp(bg - 1) * 0.8)); rig.runes.setAttribute('opacity', f2(0.35 + 0.65 * clamp(bg))); rig.runes.setAttribute('stroke-width', f2(4 + 1.5 * clamp(bg - 1, 0, 1))); rig.runesW.setAttribute('opacity', f2(0.3 + 0.7 * clamp(bg)));
      // cloak
      const tr = P.trail, fl = P.cloak * 7, f = (i) => fl * Math.sin(t * 3.1 + i * 1.7) - P.lift * (1 + i * 0.5) * 20;
      const cp = [[-24, -440], [-96, -432], [-122 - 0.3 * tr, -300], [-148 - tr, -136 + f(0)], [-122 - 0.8 * tr, -104 + f(1)], [-88 - 0.6 * tr, -128 + f(2)], [-56 - 0.4 * tr, -98 + f(3)], [-20, -132 + f(4) * 0.4], [-8, -300]];
      rig.cloak.setAttribute('d', 'M' + cp.map((q) => f2(q[0]) + ' ' + f2(q[1])).join('L') + 'Z');
      rig.cloak2.setAttribute('d', 'M' + [cp[1], cp[2], cp[3], cp[4], [cp[4][0] + 22, cp[4][1] - 30], [cp[2][0] + 22, cp[2][1]]].map((q) => f2(q[0]) + ' ' + f2(q[1])).join('L') + 'Z');
      // crackle
      const fr = FRn(t), cr = clamp(P.crackle);
      rig.crkH.forEach((e, i) => { const a = hash(fr * 3 + i) * 6.283, a2 = a + 0.9 + hash(fr + i * 5), r0 = 52, r1 = 118 + 40 * hash(fr * 2 + i); e.setAttribute('points', zig(rig.hcx + Math.cos(a) * r0, rig.hcy + Math.sin(a) * r0 * 0.7, rig.hcx + Math.cos(a2) * r1, rig.hcy + Math.sin(a2) * r1 * 0.8, 6, 16, fr * 11 + i)); e.setAttribute('opacity', f2(cr > 0.02 && hash(fr + i * 9) > 0.15 ? cr : 0)); });
      rig.crkB.forEach((e, i) => { const sx0 = [-70, 70, -30, 40][i] + (hash(fr * 4 + i) - 0.5) * 60, sy0 = [-430, -430, -300, -200][i], ex = sx0 + (hash(fr * 5 + i + 3) - 0.5) * 220, ey = sy0 + (hash(fr * 7 + i + 1) - 0.5) * 200 - 40; e.setAttribute('points', zig(sx0, sy0, ex, ey, 5, 14, fr * 13 + i)); e.setAttribute('opacity', f2(cr > 0.3 && hash(fr + i * 17) > 0.35 ? clamp(cr) : 0)); });
      // venom: sickly skin + green veins
      const v = clamp(P.venom); rig.skin.forEach(([el, base]) => el.setAttribute('fill', v > 0 ? G.mixc(base, rgb(150, 178, 110), v * 0.65) : base)); rig.venomV.setAttribute('opacity', f2(v));
    };
    return rig;
  }
  const THOR = {
    idle: (c) => ({ bodyY: 2 * Math.sin(c.t * 2.1), sy: 1 + 0.008 * Math.sin(c.t * 2.1), head: 2 * Math.sin(c.t * 1.2), aL: [-12 + 3 * Math.sin(c.t * 1.5), -6], aR: [20 + 3 * Math.sin(c.t * 1.3), 26 + 4 * Math.sin(c.t * 1.7)], hAng: -18, belt: 0.35, cloak: 1, beard: 3 * Math.sin(c.t * 1.1), crackle: 0.08 * Math.max(0, Math.sin(c.t * 0.8)), lF: [6, 3], lB: [-6, -3] }),
    'land-hero': (c) => KO(c.u, [[0, { bodyY: -20, aL: [150, 160], aR: [165, 175], lF: [-10, -30], lB: [-24, -50], cloak: 3, lift: 1.4, trail: -30, hAng: -10, eyeGlow: 1.8, mouth: 0.6, head: -8, crackle: 0.5 }],
      [0.4, { bodyY: -10, aL: [140, 150], aR: [155, 165], lF: [0, -10], lB: [-10, -30], lift: 1.4 }],
      [0.5, { bodyY: 98, bodyRot: 10, head: 18, aL: [30, 60], aR: [50, 70], lF: [74, 6], lB: [-8, -86], cloak: 2, lift: 0.1, trail: 40, mouth: 0.2, crackle: 1, hglow: 1, shakeY: 6 }],
      [0.7, { bodyY: 92, bodyRot: 8, head: 8, crackle: 0.6, shakeY: 0 }],
      [1, { bodyY: 2, bodyRot: 0, head: 0, aL: [-14, -8], aR: [22, 26], lF: [6, 3], lB: [-6, -3], cloak: 1, lift: 0, trail: 0, mouth: 0, crackle: 0.2, hglow: 0.3, eyeGlow: 1.2, hAng: -18 }]], 'inOut'),
    walk: (c) => { const sp = c.p.speed || 1.0, f = 2 * Math.PI * sp * c.lt; return { bodyY: 3 * Math.abs(Math.sin(f)), bodyRot: 2, head: 2 * Math.sin(f), lF: legPh(f, 2, 24, 24), lB: legPh(f + Math.PI, 2, 24, 24), aL: [-22 * Math.sin(f) - 6, -16 * Math.sin(f)], aR: [18 + 10 * Math.sin(f), 22 + 10 * Math.sin(f)], trail: 20, cloak: 1.4, beard: 5 * Math.sin(f) }; },
    run: (c) => { const sp = c.p.speed || 2.2, f = 2 * Math.PI * sp * c.lt; return { bodyY: 6 * Math.abs(Math.sin(f)) - 8, bodyRot: 10, head: 4 - 4 * Math.sin(f), lF: legPh(f, 6, 52, 58), lB: legPh(f + Math.PI, 6, 52, 58), aL: [-50 * Math.sin(f), -80 * Math.sin(f) - 20], aR: [32 + 16 * Math.sin(f), 52 + 14 * Math.sin(f)], hAng: -50, trail: 90, cloak: 2.4, beard: 12, hair: 10, eyeGlow: 1.4, mouth: 0.25, brow: 1 }; },
    'throw-hammer': (c) => KO(c.u, [[0, { bodyRot: 0, aL: [-14, -8], aR: [30, 34], lF: [6, 3], lB: [-6, -3], hammer: 1, hAng: -18, brow: 1, eyeGlow: 1.4 }],
      [0.28, { bodyRot: -12, head: -6, aL: [60, 80], aR: [196, 222], lF: [14, 6], lB: [-20, -26], hAng: -4, crackle: 1, hglow: 1, brow: 1, mouth: 0.4, eyeGlow: 1.8, cloak: 2, trail: -20 }],
      [0.5, { bodyRot: 14, head: 6, aL: [-40, -30], aR: [96, 90], lF: [30, 16], lB: [-24, -30], hAng: 0, hammer: 1, mouth: 0.8, trail: 60 }],
      [0.56, { hammer: 0, crackle: 0.5 }],
      [0.8, { bodyRot: 10, aR: [92, 88], hammer: 0, crackle: 0, hglow: 0 }],
      [1, { bodyRot: 4, aL: [-14, -8], aR: [70, 62], hammer: 0, lF: [14, 8], lB: [-12, -8], mouth: 0.1, trail: 0 }]], 'inOut'),
    'catch-hammer': (c) => KO(c.u, [[0, { bodyRot: 4, aR: [96, 90], aL: [-20, -14], hammer: 0, lF: [14, 8], lB: [-12, -8], eyeGlow: 1.2 }],
      [0.22, { aR: [100, 94], hammer: 0 }], [0.28, { hammer: 1, hglow: 1, crackle: 1, bodyRot: -6, aR: [66, 60], shakeX: 6, eyeGlow: 1.8 }],
      [0.5, { aR: [40, 40], bodyRot: -2, shakeX: 0, crackle: 0.6, hglow: 0.6, mouth: 0.3 }], [1, { aR: [22, 26], bodyRot: 0, lF: [6, 3], lB: [-6, -3], crackle: 0.2, hglow: 0.2, aL: [-12, -6], hAng: -18, mouth: 0 }]], 'inOut'),
    swing: (c) => KO(c.u, [[0, { bodyRot: 0, aR: [22, 26], aL: [-14, -8], lF: [6, 3], lB: [-6, -3] }], [0.32, { bodyRot: -14, head: -8, aR: [176, 198], aL: [150, 170], lF: [10, 4], lB: [-16, -20], hAng: -4, crackle: 0.8, hglow: 1, brow: 1, mouth: 0.5, cloak: 2, trail: -20, eyeGlow: 1.8 }],
      [0.5, { bodyRot: 16, head: 8, aR: [74, 62], aL: [60, 80], lF: [34, 20], lB: [-24, -30], hAng: 0, crackle: 1, mouth: 0.9, trail: 80, shakeX: 4 }], [0.66, { bodyRot: 12, aR: [70, 58], shakeX: 0 }], [1, { bodyRot: 4, aR: [40, 40], aL: [-14, -8], lF: [10, 6], lB: [-8, -6], crackle: 0.3, mouth: 0.1, hAng: -18, trail: 0 }]], 'inOut'),
    'lightning-call': (c) => { const e = env(c.lt, 0.35); return { bodyRot: -5 * e, head: -22 * e + 2 * Math.sin(c.t * 1.3), aR: [lerp(22, 172, e), lerp(26, 178, e)], aL: [lerp(-14, 40, e), lerp(-8, 60, e)], lF: [6 + 14 * e, 3 + 10 * e], lB: [-6 - 14 * e, -3 - 14 * e], hAng: -2, hglow: e, crackle: e, eyeGlow: 1 + 1.0 * e, belt: 0.4 + 0.9 * e, mouth: 0.5 * e, brow: e, cloak: 2.2 * e + 1, trail: 20 * e, lift: 0.6 * e, hair: 8 * e, beard: 8 * e, shakeX: 1.2 * e * Math.sin(c.lt * 50) }; },
    'belt-power': (c) => { const e = env(c.lt, 0.25), p = 0.5 + 0.5 * Math.sin(c.lt * 14); return { bodyRot: -2 * e, bodyY: -4 * e, sx: 1 + 0.05 * e + 0.015 * p * e, sy: 1 + 0.05 * e + 0.015 * p * e, head: -8 * e, aR: [lerp(22, 24, e), lerp(26, 70 , e)], aL: [lerp(-14, -26, e), lerp(-8, 56, e)], lF: [6 + 16 * e, 3 + 14 * e], lB: [-6 - 16 * e, -3 - 14 * e], hAng: -6, belt: 0.4 + 1.8 * e, crackle: 0.9 * e, hglow: 0.8 * e, eyeGlow: 1 + 1.1 * e, mouth: 0.55 * e, brow: e, cloak: 2.4 * e + 1, trail: 30 * e, hair: 9 * e, beard: 9 * e, shakeX: 2 * e * Math.sin(c.lt * 45) }; },
    block: (c) => { const e = EASE.outCubic(clamp(c.lt / 0.14)), w = Math.sin(c.lt * 40) * (1 - 0.6 * clamp(c.lt / c.dur)); return { bodyRot: -8 * e, bodyY: 10 * e, head: 6 * e, aR: [100 * e + 22 * (1 - e), 120 * e + 26 * (1 - e)], aL: [70 * e - 14 * (1 - e), 110 * e - 8 * (1 - e)], hAng: -80 * e - 18 * (1 - e), lF: [20 * e + 6, 14 * e + 3], lB: [-24 * e - 6, -20 * e - 3], crackle: 0.9 * e, hglow: 0.8 * e, brow: e, mouth: 0.5 * e, eyeGlow: 1.6, shakeX: 2.5 * w * e, trail: -20 * e }; },
    strangled: (c) => { const tr = Math.sin(c.lt * 31), e = env(c.lt, 0.3); return { bodyRot: -3 * e, bodyY: 6 * e, head: -20 * e + 3 * tr, aR: [lerp(22, 140, e) + 4 * tr, lerp(26, 150, e) + 4 * tr], aL: [lerp(-14, -90, e) - 4 * tr, lerp(-8, -100, e) - 4 * tr], hAng: -4, mouth: 0.7 * e, eye: 1 - 0.45 * e, eyeGlow: 1.0 + 0.4 * Math.sin(c.lt * 9), brow: e, belt: 0.5 + 0.7 * (0.5 + 0.5 * Math.sin(c.lt * 7)), crackle: 0.4 * e * (0.5 + 0.5 * Math.sin(c.lt * 5)), venom: 0.15 * e, shakeX: 2.5 * tr * e, shakeY: 1.4 * Math.sin(c.lt * 37) * e, lF: [10 + 4 * tr, 8], lB: [-10 - 4 * tr, -8], cloak: 2, beard: 6 * tr }; },
    'stagger-venom': (c) => { const e = env(c.lt, 0.4), w = Math.sin(c.lt * 3.4); return { bodyRot: -6 * e + 8 * w * e, bodyY: 16 * e, head: 26 * e + 6 * w, aR: [lerp(22, 12, e), lerp(26, 8, e)], aL: [-8 + 14 * w, 6 + 10 * w], hAng: -2, lF: [8 + 12 * w, 4 + 14 * Math.max(0, w)], lB: [-10 - 10 * w, -6 - 14 * Math.max(0, -w)], venom: 0.95 * e, eyeGlow: 1 - 0.55 * e, eye: 1 - 0.3 * e, mouth: 0.25 * e + 0.1 * Math.sin(c.lt * 6), brow: 0.4 * e, belt: 0.35 - 0.2 * e + 0.15 * Math.max(0, Math.sin(c.lt * 6)), crackle: 0.1 * Math.max(0, Math.sin(c.lt * 8)), cloak: 0.4, trail: -10 * e, beard: -6 * e, hair: -6 * e, shakeX: 1.2 * Math.sin(c.lt * 23) * e }; },
    kneel: (c) => { const e = EASE.outCubic(clamp(c.lt / 0.45)); return { bodyY: 112 * e, bodyRot: 8 * e, head: 22 * e + 2 * Math.sin(c.t * 2.4), aR: [lerp(22, 30, e), lerp(26, 10, e)], aL: [lerp(-14, 52, e), lerp(-8, 22, e)], hAng: lerp(-18, 4, e), lF: [lerp(6, 90, e), lerp(3, 0, e)], lB: [lerp(-6, 6, e), lerp(-3, -88, e)], eyeGlow: 1 - 0.4 * e, eye: 1 - 0.35 * e, mouth: 0.2 * e, venom: 0.9 * e, belt: 0.2, cloak: 0.3, trail: -20 * e, shakeX: 1.4 * Math.sin(c.lt * 15) * e, beard: 4 * Math.sin(c.t * 2) }; },
    recoil: (c) => { const e = EASE.outCubic(clamp(c.lt / 0.16)) * (1 - 0.5 * EASE.smooth(clamp((c.lt - 0.2) / 0.6))); return { bodyRot: -14 * e, head: -12 * e, aL: [-14 - 30 * e, -8], aR: [22 + 30 * e, 26 + 20 * e], lF: [6 + 12 * e, 3 + 10 * e], lB: [-6 - 16 * e, -3], mouth: 0.8 * e, brow: e, trail: -40 * e, shakeX: 4 * Math.sin(c.lt * 60) * (1 - EASE.smooth(clamp(c.lt / 0.6))), crackle: 0.5 * e }; },
    talk: (c) => { const a = c.amp || 0; return { bodyY: 1.5 * Math.sin(c.t * 2), head: 2 * Math.sin(c.t * 1.5) - 2 * a, mouth: 0.08 + 0.75 * a, brow: 0.5 * a, aL: [-12, -6], aR: [20 + 3 * Math.sin(c.t * 1.3), 26], hAng: -18, belt: 0.4, beard: 4 * a + 2 * Math.sin(c.t * 1.2), venom: c.p.venom || 0, eyeGlow: c.p.eyeGlow === undefined ? 1.1 : c.p.eyeGlow, bodyRot: c.p.venom ? 3 : 0, crackle: 0.1 }; },
  };
  THOR.fade = THOR.idle;

  // =============================================================== KUCHISAKE-ONNA (Japanese urban legend, ep kuchisake-onna) + MOTHER
  // Local origin = feet, +x = facing. Very tall thin woman, long trench coat (variant 0 deep red, 1 beige), long straight black hair, white surgical mask
  // (pose `mask` 1 = on, 0 = hanging from one ear), ear-to-ear scar drawn as a dark STITCHED line (no blood), big scissors in the right hand (`scissors` 0..1,
  // `sOpen`, `sGlint`), solid black eyes with a tiny glint, white-vermilion aura (`aura`). Markers: eye mouth hand head body tip.
  function ensureGrad(id, stops) {
    const defs = document.querySelector('defs'); if (!defs || document.getElementById(id)) return;
    const g = $('radialGradient', { id }, defs); stops.forEach((s) => $('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] }, g));
  }
  const ringPath = (cx, cy, rx, ry, t) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0ZM${cx - rx + t} ${cy}a${rx - t} ${ry - t} 0 1 1 ${2 * (rx - t)} 0a${rx - t} ${ry - t} 0 1 1 ${-2 * (rx - t)} 0Z`;
  const ribbon = (pts, w) => { const a = [], b = []; pts.forEach((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], r = pts[Math.max(i - 1, 0)], dx = q[0] - r[0], dy = q[1] - r[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2; a.push([p[0] + nx, p[1] + ny]); b.push([p[0] - nx, p[1] - ny]); }); return a.concat(b.reverse()).map((q) => f2(q[0]) + ',' + f2(q[1])).join(' '); };

  function buildKuchisake(variant = 0) {
    const KIM = variant === 2;   // Edo kimono: topknot/bun, no mask, no scar (gentle face), long sleeves; `cover` = near sleeve over the mouth
    ensureGrad('gKuchiAura', [[0, '#ffffff', 0.5], [0.4, '#ffe0dc', 0.26], [0.75, '#d6281c', 0.16], [1, '#d6281c', 0]]);
    ensureGrad('gKuchiEye', [[0, '#ff3a2a', 0.8], [0.5, '#d6281c', 0.3], [1, '#d6281c', 0]]);
    const rig = newRig(); const root = $('g'); const lift = $('g', {}, root);
    const COAT = KIM ? rgb(58, 40, 96) : variant ? rgb(194, 168, 130) : rgb(124, 22, 34), COATD = KIM ? rgb(32, 22, 62) : variant ? rgb(148, 124, 92) : rgb(78, 12, 24), COATL = KIM ? rgb(232, 220, 218) : variant ? rgb(226, 204, 168) : rgb(172, 44, 54), OBI = rgb(168, 52, 60), OBIL = rgb(214, 160, 84);
    const SKIN = rgb(238, 226, 220), SKIND = rgb(202, 186, 186), HAIR = rgb(14, 12, 20), HAIRL = rgb(44, 38, 62), STITCH = rgb(46, 10, 24), GAP = rgb(22, 4, 12), MASK = rgb(246, 246, 250), MASKD = rgb(200, 204, 216);
    const STEEL = rgb(196, 206, 220), STEELD = rgb(112, 122, 144), STEELL = rgb(248, 252, 255), RING = rgb(150, 20, 34), STOCK = rgb(30, 26, 38), BOOT = rgb(24, 20, 30);
    rig.aura = $('ellipse', { cx: 0, cy: -330, rx: 260, ry: 440, fill: 'url(#gKuchiAura)', opacity: 0.5 }, lift);
    const body = joint(lift, 0, -330); rig.body = body; const B = body.c;
    // long straight hair behind the body
    const hairB = joint(B, 0, -548); rig.hairB = hairB;
    if (!KIM) poly(hairB.c, [[-50, -650], [50, -650], [72, -570], [80, -450], [88, -330], [60, -296], [32, -318], [4, -292], [-26, -320], [-58, -294], [-88, -330], [-80, -450], [-72, -570]], HAIR);
    if (!KIM) for (const x of [-52, -22, 20, 54]) poly(hairB.c, [[x - 3, -560], [x + 3, -560], [x + 8, -350], [x - 2, -350]], HAIRL, { opacity: 0.55 });
    // legs (thin, dark stockings, flat shoes)
    const leg = (hx) => { const th = joint(B, hx, -330); limb(th.c, [hx, -330], [hx, -172], 30, 24, STOCK); const sh = joint(th.c, hx, -172); limb(sh.c, [hx, -172], [hx, -18], 24, 18, STOCK); ell(sh.c, hx + 12, -8, 30, 11, BOOT); return { th, sh }; };
    rig.lB = leg(-20); rig.lF = leg(22);
    // neck
    poly(B, [[-12, -568], [12, -568], [15, -512], [-15, -512]], SKIND);
    // far arm (left): drawn behind the coat
    const arm = (sx, sy, parent, col, fingers) => {
      const up = joint(parent, sx, sy); limb(up.c, [sx, sy], [sx, sy + 125], KIM ? 40 : 30, KIM ? 34 : 24, col);
      const fo = joint(up.c, sx, sy + 125); limb(fo.c, [sx, sy + 125], [sx, sy + 224], 24, 20, col); if (KIM) { poly(fo.c, [[sx - 17, sy + 112], [sx + 17, sy + 112], [sx + 40, sy + 236], [sx - 40, sy + 236]], col); poly(fo.c, [[sx - 38, sy + 222], [sx + 38, sy + 222], [sx + 40, sy + 238], [sx - 40, sy + 238]], COATL); poly(fo.c, [[sx - 28, sy + 150], [sx - 16, sy + 150], [sx - 24, sy + 210], [sx - 34, sy + 210]], COATD, { opacity: 0.5 }); } else poly(fo.c, [[sx - 11, sy + 212], [sx + 11, sy + 212], [sx + 11, sy + 226], [sx - 11, sy + 226]], COATL);
      limb(fo.c, [sx, sy + 224], [sx, sy + 250], 14, 12, SKIN);
      if (fingers) { ell(fo.c, sx, sy + 258, 13, 16, SKIN); for (const dx of [-8, -2.5, 3, 8]) poly(fo.c, [[sx + dx - 2.5, sy + 262], [sx + dx + 2.5, sy + 262], [sx + dx * 1.3 + 1, sy + 304 - Math.abs(dx)], [sx + dx * 1.3 - 1, sy + 304 - Math.abs(dx)]], SKIN); }
      return { up, fo, sx, sy };
    };
    rig.aL = arm(-62, -505, B, COATD, true);
    // coat skirt (animated hem) + torso
    rig.skirt = G.reg($('polygon', { fill: COAT }, B), COAT); rig.skirtD = G.reg($('polygon', { fill: COATD }, B), COATD);
    poly(B, [[-72, -516], [72, -516], [62, -420], [58, -336], [-58, -336], [-62, -420]], COAT);
    poly(B, [[-72, -516], [-20, -516], [-24, -336], [-58, -336], [-62, -420]], COATD, { opacity: 0.45 });
    if (KIM) {   // kosode: crossed white collar, wide obi with gold stripe, cord, faint plum-blossom print
      poly(B, [[-30, -540], [8, -540], [30, -440], [-2, -430]], COATL); poly(B, [[-30, -540], [-18, -540], [8, -436], [-2, -430]], COATD, { opacity: 0.55 }); poly(B, [[10, -540], [22, -536], [40, -450], [30, -440]], COATD);
      poly(B, [[-66, -462], [66, -462], [62, -372], [-62, -372]], OBI); poly(B, [[-66, -462], [66, -462], [66, -452], [-66, -452]], OBIL, { opacity: 0.8 }); poly(B, [[-62, -384], [62, -384], [62, -372], [-62, -372]], COATD, { opacity: 0.5 });
      for (const [x, y] of [[-34, -426], [6, -410], [38, -434], [-14, -392]]) ell(B, x, y, 9, 9, OBIL, { opacity: 0.75 }); ell(B, 4, -417, 7, 16, rgb(240, 214, 160), { opacity: 0.0 });
      for (const [x, y] of [[-40, -330], [20, -350], [44, -310], [-12, -296]]) ell(B, x, y, 7, 7, COATL, { opacity: 0.18 });
    } else {
    poly(B, [[-18, -528], [18, -528], [0, -430]], COATD); poly(B, [[0, -430], [4, -336], [-4, -336]], COATD);
    for (const sx of [-1, 1]) { poly(B, [[sx * 50, -534], [sx * 12, -548], [sx * 6, -490], [sx * 40, -486]], COATL); ell(B, sx * 22, -400, 4.5, 4.5, COATD); ell(B, sx * 22, -440, 4.5, 4.5, COATD); }
    poly(B, [[-62, -382], [62, -382], [62, -360], [-62, -360]], COATD); ell(B, 0, -371, 11, 11, rgb(170, 150, 120)); poly(B, [[8, -362], [26, -362], [30, -300], [14, -304]], COATD);
    }
    rig.backC = $('g', {}, B); poly(rig.backC, [[-72, -516], [72, -516], [62, -420], [58, -336], [-58, -336], [-62, -420]], COAT); poly(rig.backC, [[-3, -520], [3, -520], [3, -340], [-3, -340]], COATD); poly(rig.backC, [[-62, -382], [62, -382], [62, -360], [-62, -360]], COATD); poly(rig.backC, [[-50, -534], [50, -534], [40, -500], [-40, -500]], COATL);
    // head
    const hd = joint(B, 0, -548); rig.head = hd; const H = hd.c; const hy = -606;
    ell(H, -45, hy, 7, 12, SKIND); ell(H, 45, hy, 7, 12, SKIND);
    ell(H, 0, hy, 44, 58, SKIN); poly(H, [[-38, hy + 24], [38, hy + 24], [0, hy + 72]], SKIN); poly(H, [[18, hy - 56], [44, hy], [38, hy + 24], [0, hy + 72], [20, hy + 10]], SKIND, { opacity: 0.35 });
    rig.eyes = [-1, 1].map((s) => { const cx = s * 19, cy = hy - 6; const gl = $('circle', { cx, cy, r: 30, fill: 'url(#gKuchiEye)', opacity: 0 }, H); const j = joint(H, cx, cy);
      if (KIM) { ell(j.c, cx, cy, 14, 8.5, '#f4eeea'); const ir = ell(j.c, cx, cy, 7.4, 7.6, rgb(52, 30, 30)); ell(j.c, cx, cy, 3.6, 3.8, rgb(8, 4, 8)); const g = ell(j.c, cx + 3, cy - 3, 2.4, 2.4, '#ffffff'); poly(j.c, [[cx - 16, cy - 2], [cx, cy - 12], [cx + 16, cy - 3], [cx + 16, cy - 6], [cx, cy - 15], [cx - 16, cy - 6]], rgb(10, 6, 14)); return { j, gl, g, ir, cx, cy, s }; }
      poly(j.c, [[cx - s * 17, cy + 1], [cx - s * 4, cy - 10], [cx + s * 15, cy - 5], [cx + s * 17, cy + 4], [cx + s * 2, cy + 10]], rgb(4, 2, 8)); const g = ell(j.c, cx + 4, cy - 3, 2.6, 2.6, '#ffffff'); return { j, gl, g, cx, cy, s }; });
    rig.brows = [-1, 1].map((s) => { const j = joint(H, s * 20, hy - 24); poly(j.c, [[s * 36, hy - 20], [s * 6, hy - 28], [s * 6, hy - 25], [s * 36, hy - 15]], HAIR); return { j, s }; });
    poly(H, [[-3, hy + 4], [3, hy + 4], [6, hy + 26], [-6, hy + 26]], SKIND, { opacity: 0.5 });
    // stitched scar (ear to ear, no blood): dark ribbon + stitch ticks + dark gap when the mouth opens
    rig.gap = G.reg($('polygon', { fill: GAP }, H), GAP); rig.scar = G.reg($('polygon', { fill: STITCH }, H), STITCH);
    rig.ticks = Array.from({ length: 9 }, () => G.reg($('polygon', { fill: STITCH }, H), STITCH));
    if (KIM) { for (const s of [-1, 1]) ell(H, s * 28, hy + 18, 10, 6, rgb(226, 140, 140), { opacity: 0.35 }); rig.lips = ell(H, 0, hy + 33, 9, 3.4, rgb(176, 52, 70)); }
    // hair curtains + fringe
    const hl = KIM ? 46 : 130;   // KIM: hair pinned up, only short side locks
    poly(H, [[-48, hy - 62], [-2, hy - 70], [-2, hy - 40], [-30, hy - 20], [-46, hy + 20], [-50, hy + hl], [-66, hy + hl - 2], [-68, hy - 10]], HAIR);
    poly(H, [[48, hy - 62], [2, hy - 70], [2, hy - 40], [30, hy - 20], [46, hy + 20], [50, hy + hl], [66, hy + hl - 2], [68, hy - 10]], HAIR);
    if (KIM) { ell(H, 0, hy - 80, 30, 24, HAIR); ell(H, -8, hy - 86, 14, 9, HAIRL, { opacity: 0.45 }); poly(H, [[26, hy - 92], [58, hy - 112], [60, hy - 108], [30, hy - 86]], rgb(214, 170, 90)); ell(H, 60, hy - 111, 6, 6, rgb(200, 50, 60)); ell(H, 0, hy - 108, 7, 5, rgb(190, 40, 56)); }
    poly(H, [[-50, hy - 40], [0, hy - 76], [50, hy - 40], [30, hy - 62], [0, hy - 56], [-30, hy - 62]], HAIR); poly(H, [[-34, hy - 60], [-24, hy - 40], [-40, hy - 8]], HAIRL, { opacity: 0.4 });
    // surgical mask (white, pleats, ear loops); joint pivots at the left ear loop so it can hang from one ear
    const mk = joint(H, -46, hy - 14); rig.mask = mk; const M = mk.c;
    if (!KIM) {
    poly(M, [[-46, hy - 12], [-44, hy + 10], [-30, hy + 48], [0, hy + 62], [30, hy + 48], [44, hy + 10], [46, hy - 12], [0, hy - 2]], MASK);
    for (const y of [hy + 14, hy + 28, hy + 42]) poly(M, [[-44, y], [44, y], [42, y + 2.5], [-42, y + 2.5]], MASKD, { opacity: 0.8 });
    poly(M, [[-46, hy - 12], [-52, hy - 8], [-54, hy + 4], [-48, hy + 4], [-45, hy - 5]], MASKD); poly(M, [[46, hy - 12], [52, hy - 8], [54, hy + 4], [48, hy + 4], [45, hy - 5]], MASKD);
    poly(M, [[-18, hy - 2], [18, hy - 2], [12, hy + 4], [-12, hy + 4]], MASKD, { opacity: 0.7 });
    }
    rig.backH = $('g', {}, H); ell(rig.backH, 0, hy + 2, 56, 66, HAIR); if (KIM) ell(rig.backH, 0, hy - 50, 30, 26, HAIR); else poly(rig.backH, [[-56, hy], [56, hy], [66, hy + 134], [-66, hy + 134]], HAIR); poly(rig.backH, [[-14, hy - 50], [-6, hy - 50], [-4, hy + 120], [-14, hy + 120]], HAIRL, { opacity: 0.4 });
    // right arm (near) + scissors
    rig.aR = arm(62, -505, B, COAT, false);
    const hx = rig.aR.sx, hyy = rig.aR.sy + 252; rig.hx = hx; rig.hyy = hyy;
    const scJ = joint(rig.aR.fo.c, hx, hyy); rig.scJ = scJ; rig.sc = scJ.g; const Sc = scJ.c;
    rig.blades = [1, -1].map((s) => { const j = joint(Sc, hx, hyy + 10); const c = j.c;
      poly(c, [[hx - s * 3, hyy + 8], [hx + s * 15, hyy + 8], [hx + s * 12, hyy + 40], [hx + s * 2, hyy + 226], [hx - s * 3, hyy + 226]], STEEL);
      poly(c, [[hx - s * 3, hyy + 14], [hx + s * 2, hyy + 14], [hx + s * 1, hyy + 224], [hx - s * 3, hyy + 224]], STEELL, { opacity: 0.6 }); poly(c, [[hx + s * 10, hyy + 12], [hx + s * 15, hyy + 8], [hx + s * 12, hyy + 40]], STEELD);
      poly(c, [[hx - s * 1, hyy + 10], [hx + s * 13, hyy + 10], [hx + s * 17, hyy - 22], [hx + s * 6, hyy - 22]], RING);
      G.reg($('path', { d: ringPath(hx + s * 14, hyy - 48, 19, 27, 9), fill: RING, 'fill-rule': 'evenodd' }, c), RING); return { j, s }; });
    ell(Sc, hx, hyy + 10, 6, 6, STEELD);
    rig.sgl = $('path', { d: `M${hx} ${hyy + 170}L${hx + 7} ${hyy + 220}L${hx} ${hyy + 270}L${hx - 7} ${hyy + 220}ZM${hx - 50} ${hyy + 220}L${hx} ${hyy + 214}L${hx + 50} ${hyy + 220}L${hx} ${hyy + 226}Z`, fill: '#ffffff', opacity: 0 }, Sc);
    ell(rig.aR.fo.c, hx, hyy, 15, 18, SKIN); ell(rig.aR.fo.c, hx + 11, hyy + 10, 6, 10, SKIND);
    rig.mk = {}; const mkr = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); };
    mkr('head', H, 0, hy); mkr('eye', H, 0, hy - 6); mkr('mouth', H, 0, hy + 30); mkr('hand', rig.aR.fo.c, hx, hyy); mkr('tip', Sc, hx, hyy + 224); mkr('body', B, 0, -430);
    rig.root = root; rig.KIM = KIM;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, hx: 0, aL: [-4, -2], aR: [5, 7], lF: [0, 0], lB: [0, 0], mask: 1, back: 0, scissors: 0, sOpen: 0, sGlint: 0, mouth: 0, smile: 0.3, eye: 1, eyeW: 1, eyeGlow: 0, look: 0, hair: 0, coat: 1, aura: 0.5, brow: 0 };
    const curve = (smile, k) => { const cy = hy + 30, ex = 47, ey = cy - 16 * smile - 2, dip = 8 * smile + 3, pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14, x = -ex + 2 * ex * u; pts.push([x, ey + (cy + dip - ey) * (1 - Math.pow(2 * u - 1, 2))]); } return pts; };
    rig.apply = (P, t) => {
      body.set(P.bodyRot, P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY);
      for (const [L, a] of [[rig.lF, P.lF], [rig.lB, P.lB]]) { L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      for (const [A, a] of [[rig.aL, P.aL], [rig.aR, P.aR]]) { A.up.set(-a[0]); A.fo.set(-(a[1] - a[0])); }
      hd.set(P.head + 0.5 * Math.sin(t * 1.3), 1, 1, P.hx, 0); hairB.set(P.hair + 1.8 * Math.sin(t * 1.1) + 0.5 * P.bodyRot * -1);
      rig.aura.setAttribute('opacity', f2(clamp(P.aura, 0, 1.4) * (0.85 + 0.15 * Math.sin(t * 2.3))));
      // eyes
      const bl = P.eye * (1 - blink(t, 4.9)); rig.eyes.forEach((E) => { E.j.set(0, KIM ? 1 : P.eyeW, Math.max(0.08, bl) * (0.9 + 0.1 * P.eyeW)); if (E.ir) { E.ir.setAttribute('cx', f2(E.cx + 3 * P.look)); } /* unmasked: tiny eye glow only (a big red glow read as blood around the mouth) */ const unm = 1 - clamp(P.mask, 0, 1); E.gl.setAttribute('opacity', KIM ? 0 : f2(clamp(P.eyeGlow) * (1 - 0.88 * unm))); E.gl.setAttribute('r', f2(30 + 12 * P.eyeGlow - 20 * unm)); E.g.setAttribute('cx', f2(E.cx + 4 + 3 * P.look)); });
      rig.brows.forEach((E) => E.j.set(E.s * P.brow * -9, 1, 1, 0, -P.brow * 3));
      // scar + gap + ticks
      const pts = curve(P.smile), mo = clamp(P.mouth, 0, 1.2) * 20, gp = pts.map((p, i) => [p[0], p[1] + mo * Math.sin(Math.PI * i / 14)]);
      rig.scar.setAttribute('points', ribbon(pts, 10)); const sh = KIM || P.mask > 0.98 ? 'none' : 'inline'; if (rig.lips) { rig.lips.setAttribute('ry', f2(3.2 + 9 * clamp(P.mouth, 0, 1.2) + 1.5 * P.smile)); rig.lips.setAttribute('rx', f2(9 + 5 * P.smile)); rig.lips.setAttribute('cy', f2(hy + 33 - 2 * P.smile + 3 * clamp(P.mouth, 0, 1.2))); } rig.scar.setAttribute('display', sh); rig.gap.setAttribute('display', mo > 1 ? sh : 'none'); rig.gap.setAttribute('points', pts.map((q) => f2(q[0]) + ',' + f2(q[1])).join(' ') + ' ' + gp.slice().reverse().map((q) => f2(q[0]) + ',' + f2(q[1])).join(' '));
      rig.ticks.forEach((e, i) => { const p = pts[1 + Math.round(i * 12 / 8)], q = pts[Math.min(14, 1 + Math.round(i * 12 / 8) + 1)]; e.setAttribute('display', sh); e.setAttribute('points', ribbon([[p[0], p[1] - 9], [p[0] + (q[0] - p[0]) * 0.2, p[1] + 9 + mo * 0.1]], 4.5)); });
      // mask: 1 = on the face, 0 = hanging from the left ear loop (swinging)
      const r = 1 - clamp(P.mask, 0, 1); rig.mask.set(r * (108 + 6 * Math.sin(t * 2.4)), 1 + 0.03 * P.mouth, 1 + 0.03 * P.mouth, -r * 10, r * 6);
      const bk = P.back > 0.5; rig.backH.setAttribute('display', bk ? 'inline' : 'none'); rig.backC.setAttribute('display', bk ? 'inline' : 'none');
      // scissors
      const sv = clamp(P.scissors); rig.sc.setAttribute('display', sv > 0.02 ? 'inline' : 'none'); rig.sc.setAttribute('opacity', f2(sv));
      rig.blades.forEach((b) => b.j.set(b.s * clamp(P.sOpen, 0, 1.3) * 15)); rig.sgl.setAttribute('opacity', f2(clamp(P.sGlint) * (0.65 + 0.35 * Math.sin(t * 30))));
      // coat hem
      const fl = P.coat * 6, f = (i) => fl * Math.sin(t * 2.6 + i * 1.5), wlk = Math.abs(P.lF[0] - P.lB[0]) * 0.4;
      const HK = KIM ? 0.74 : 1, HY = KIM ? 98 : 0, hem = [[(-98 - wlk) * HK, -128 + HY + f(0) * (KIM ? 0.3 : 1)], [-60 * HK, -118 + HY + f(1) * (KIM ? 0.3 : 1)], [-20 * HK, -126 + HY + f(2) * (KIM ? 0.3 : 1)], [22 * HK, -118 + HY + f(3) * (KIM ? 0.3 : 1)], [62 * HK, -126 + HY + f(4) * (KIM ? 0.3 : 1)], [(100 + wlk) * HK, -130 + HY + f(5) * (KIM ? 0.3 : 1)]];
      rig.skirt.setAttribute('points', [[-60, -346], [60, -346]].concat([hem[5], hem[4], hem[3], hem[2], hem[1], hem[0]]).map((q) => f2(q[0]) + ',' + f2(q[1])).join(' '));
      rig.skirtD.setAttribute('points', [[-60, -346], [-6, -346], hem[2], hem[1], hem[0]].map((q) => f2(q[0]) + ',' + f2(q[1])).join(' '));
    };
    return rig;
  }
  const KUCHI = {
    idle: (c) => ({ sy: 1 + 0.008 * Math.sin(c.t * 1.7), bodyY: 1.5 * Math.sin(c.t * 1.7), head: 2 * Math.sin(c.t * 0.9), aL: [-4 + Math.sin(c.t * 1.3), -2], aR: [5 + Math.sin(c.t * 1.1), 7], hair: 1.5 * Math.sin(c.t * 0.8), mask: c.p.mask === undefined ? 1 : c.p.mask, scissors: c.p.scissors || 0 }),
    walk: (c) => { const f = 2 * Math.PI * (c.p.speed || 0.8) * c.lt; return { bodyY: 4 * Math.abs(Math.sin(f)), bodyRot: 3, head: 3 + 3 * Math.sin(f * 0.5), lF: legPh(f, 0, 20, 22), lB: legPh(f + Math.PI, 0, 20, 22), aL: [-10 * Math.sin(f) - 4, -2], aR: [10 * Math.sin(f) + 5, 7], coat: 2, hair: 5 * Math.sin(f), mask: c.p.mask === undefined ? 1 : c.p.mask, scissors: c.p.scissors || 0, hx: 3 }; },
    'stand-wait': (c) => ({ sy: 1 + 0.004 * Math.sin(c.t * 1.2), head: 3 + 0.8 * Math.sin(c.t * 0.7), hx: 2, aL: [-2, -1], aR: [3, 4], hair: 0.8 * Math.sin(c.t * 0.5), coat: 0.4, eyeGlow: 0.12 + 0.08 * Math.sin(c.t * 1.5), eyeW: 1.05, mask: c.p.mask === undefined ? 1 : c.p.mask, scissors: c.p.scissors || 0, aura: 0.55 }),
    ask: (c) => { const e = env(c.lt, 0.5); return { head: 16 * e + 1.5 * Math.sin(c.t * 1.4), hx: 7 * e, bodyRot: 3 * e, aL: [10 * e - 4, 30 * e - 2], aR: [5, 7], eyeGlow: 0.35 * e, eyeW: 1 + 0.12 * e, hair: 3 * e, mouth: 0.1, mask: c.p.mask === undefined ? 1 : c.p.mask, scissors: c.p.scissors || 0, aura: 0.55 + 0.2 * e }; },
    unmask: (c) => KO(c.u, [[0, { aL: [-4, -2], head: 8, hx: 3, mask: 1, smile: 0.3, eyeGlow: 0.2, aura: 0.55 }],
      [0.25, { aL: [62, 168], head: 6, hx: 4, mask: 1, eyeGlow: 0.3 }], [0.5, { aL: [74, 176], mask: 0.15, head: 4, bodyRot: -2, eyeGlow: 0.6 }],
      [0.62, { aL: [40, 130], mask: 0, head: 2, smile: 0.5, eyeGlow: 0.9 }], [0.82, { aL: [14, 60], mask: 0, head: 14, hx: 6, smile: 1, mouth: 0.2, eyeGlow: 1.2, aura: 0.9, bodyRot: 3, eyeW: 1.15 }],
      [1, { aL: [-4, 10], mask: 0, head: 16, hx: 8, smile: 1, eyeGlow: 1.3, aura: 1, bodyRot: 3, eyeW: 1.15 }]], 'inOut'),
    'raise-scissors': (c) => KO(c.u, [[0, { aR: [5, 7], scissors: 0, mask: 0, head: 14, hx: 7, smile: 1, eyeGlow: 1, aura: 0.8, bodyRot: 3 }],
      [0.15, { scissors: 1, aR: [10, 12] }], [0.4, { aR: [-26, -14], bodyRot: -7, head: 4, eyeGlow: 1.2, sOpen: 0.2 }],
      [0.62, { aR: [150, 168], bodyRot: 7, head: -12, sOpen: 1, sGlint: 1, eyeGlow: 1.6, aura: 1.2, mouth: 0.4, coat: 3, hair: 6 }], [1, { aR: [162, 176], bodyRot: 6, head: -14, sOpen: 1, sGlint: 0.8, eyeGlow: 1.6, aura: 1.2, mouth: 0.3, coat: 2 }]], 'inOut'),
    // twitch (v5): near-still, very slow breathing + a slow smooth head lean every ~2 s. No vibration. The sharp snaps live in `jerk` (use at 2-3 chosen beats only).
    twitch: (c) => { const ang = [0, 9, -3, 14, 5, 12, 2, 10], i = Math.floor(c.lt / 2.2), q = EASE.smooth(clamp((c.lt - i * 2.2) / 0.9)), a = ang[i % 8] + (ang[(i + 1) % 8] - ang[i % 8]) * q; return { head: a + 1.2 * Math.sin(c.t * 0.9), hx: a * 0.2, bodyRot: a * 0.06, sy: 1 + 0.004 * Math.sin(c.t * 1.3), eyeW: 1.08, eyeGlow: 0.85 + 0.12 * Math.sin(c.t * 1.1), mouth: 0.1, smile: 0.8, mask: c.p.mask === undefined ? 0 : c.p.mask, scissors: c.p.scissors === undefined ? 1 : c.p.scissors, aR: c.p.scissors === 0 ? [5, 7] : [14, 16], sOpen: 0.4, aura: 1, aL: [-4, -2] }; },
    // jerk: deliberate uncanny snaps (head pops to a new angle in 0.09 s, holds ~0.7 s), amplitude capped; cue param n = snaps
    jerk: (c) => { const ang = [0, 22, -6, 30, 12, 36], per = c.p.per || 0.75, i = Math.floor(c.lt / per), k = EASE.outCubic(clamp((c.lt - i * per) / 0.09)), cur = ang[(i + 1) % 6], prev = i === 0 ? 0 : ang[i % 6], a = prev + (cur - prev) * k; return { head: a, hx: a * 0.22, bodyRot: a * 0.07, eyeW: 1.12, eyeGlow: 0.9 + 0.3 * (i % 2), mouth: i % 3 === 0 ? 0.3 : 0.1, smile: 0.8, mask: c.p.mask === undefined ? 0 : c.p.mask, scissors: c.p.scissors === undefined ? 1 : c.p.scissors, aR: c.p.scissors === 0 ? [5, 7] : [14, 16], sOpen: 0.5, aura: 1, aL: [-4 + 5 * (i % 2), -2] }; },
    talk: (c) => { const a = c.amp || 0; return { head: 6 + 2 * Math.sin(c.t * 1.7) - 2 * (c.ampS || 0), hx: 3, mouth: 0.08 + 0.8 * a, smile: 0.4, mask: c.p.mask === undefined ? 1 : c.p.mask, scissors: c.p.scissors || 0, aL: [-4, -2], aR: [5, 7], eyeGlow: 0.3, aura: 0.6, sy: 1 + 0.005 * Math.sin(c.t * 1.7) }; },
  };
  KUCHI.fade = KUCHI.idle;

  // =============================================================== WIFE (young Japanese housewife ~30, 1979: low bun, wool sweater, apron; can wear the white mask). Alias `mother` kept for old timelines.
  function buildWife(variant = 0) {
    const rig = newRig(); const root = $('g'); const lift = $('g', {}, root);
    const GR = variant === 1, BLO = GR ? rgb(96, 104, 134) : rgb(190, 142, 82), BLOD = GR ? rgb(70, 76, 104) : rgb(146, 104, 58), APR = GR ? rgb(196, 188, 170) : rgb(240, 236, 218), APRD = GR ? rgb(160, 152, 138) : rgb(206, 200, 178), APRP = rgb(120, 170, 190), SKR = rgb(78, 66, 104), SKRD = rgb(54, 44, 76), SKIN = rgb(244, 214, 188), SKIND = rgb(212, 172, 148), HAIR = GR ? rgb(176, 174, 186) : rgb(40, 28, 36), HAIRL = GR ? rgb(222, 220, 230) : rgb(78, 60, 70), SLIP = rgb(150, 90, 80), MASK = rgb(246, 246, 250), MASKD = rgb(200, 204, 216), INK = rgb(30, 24, 40);
    const body = joint(lift, 0, -250); rig.body = body; const B = body.c;
    const leg = (hx) => { const th = joint(B, hx, -250); limb(th.c, [hx, -250], [hx, -120], 40, 30, SKIND); const sh = joint(th.c, hx, -120); limb(sh.c, [hx, -120], [hx, -12], 30, 24, SKIN); ell(sh.c, hx + 10, -6, 28, 11, SLIP); return { th, sh }; };
    rig.lB = leg(-22); rig.lF = leg(22);
    poly(B, [[-52, -260], [52, -260], [78, -90], [-78, -90]], SKR); poly(B, [[-52, -260], [-14, -260], [-24, -90], [-78, -90]], SKRD, { opacity: 0.5 });
    const arm = (sx, sy, parent, front) => { const up = joint(parent, sx, sy); limb(up.c, [sx, sy], [sx, sy + 90], 36, 30, front ? BLO : BLOD); ell(up.c, sx, sy + 90, 15, 15, front ? BLO : BLOD); const fo = joint(up.c, sx, sy + 90); limb(fo.c, [sx, sy + 90], [sx, sy + 170], 26, 22, front ? SKIN : SKIND); ell(fo.c, sx, sy + 182, 14, 16, front ? SKIN : SKIND); poly(fo.c, [[sx - 14, sy + 150], [sx + 14, sy + 150], [sx + 13, sy + 166], [sx - 13, sy + 166]], BLOD); for (const y of [154, 159, 164]) poly(fo.c, [[sx - 14, sy + y], [sx + 14, sy + y], [sx + 14, sy + y + 1.4], [sx - 14, sy + y + 1.4]], BLO, { opacity: 0.6 }); return { up, fo, sx, sy }; };
    rig.aL = arm(-52, -400, B, false);
    poly(B, [[-58, -410], [58, -410], [56, -260], [-56, -260]], BLO); poly(B, [[-58, -410], [-18, -410], [-20, -260], [-56, -260]], BLOD, { opacity: 0.4 });
    poly(B, [[-14, -420], [14, -420], [16, -404], [-16, -404]], SKIND); poly(B, [[-22, -424], [22, -424], [24, -408], [-24, -408]], BLOD); for (const x of [-16, -8, 0, 8, 16]) poly(B, [[x - 0.8, -424], [x + 0.8, -424], [x + 0.8, -408], [x - 0.8, -408]], BLO, { opacity: 0.55 }); poly(B, [[-30, -414], [-10, -414], [0, -396]], APR); poly(B, [[30, -414], [10, -414], [0, -396]], APR);
    poly(B, [[-40, -372], [40, -372], [66, -100], [-66, -100]], APR); poly(B, [[-40, -372], [-12, -372], [-24, -100], [-66, -100]], APRD, { opacity: 0.45 });
    for (const [x, y] of [[-20, -300], [18, -270], [-10, -230], [26, -190], [-30, -170], [6, -140]]) ell(B, x, y, 6, 6, APRP);
    poly(B, [[-44, -290], [44, -290], [46, -280], [-46, -280]], APRD); poly(B, [[40, -290], [64, -270], [56, -246], [44, -280]], APRD);
    rig.aR = arm(52, -400, B, true);
    // head: bun, hair, face, eyes (can turn solid black), mask
    const hd = joint(B, 0, -428); rig.head = hd; const H = hd.c; const hy = -486;
    ell(H, -34, hy + 46, 17, 15, HAIR); ell(H, -36, hy + 44, 9, 7, HAIRL, { opacity: 0.45 });   // low bun peeking behind the ear
    poly(H, [[-12, hy + 40], [12, hy + 40], [12, -432], [-12, -432]], SKIND);
    rig.hairBack = ell(H, 0, hy - 8, 56, 60, HAIR);
    ell(H, -50, hy + 4, 8, 12, SKIND); ell(H, 50, hy + 4, 8, 12, SKIND);
    rig.face = $('g', {}, H);
    const F = rig.face; ell(F, 0, hy + 6, 48, 56, SKIND); poly(F, [[-34, hy + 30], [34, hy + 30], [0, hy + 62]], SKIN);
    poly(F, [[-52, hy - 10], [0, hy - 62], [52, hy - 10], [48, hy + 8], [34, hy - 24], [0, hy - 34], [-34, hy - 24], [-48, hy + 8]], HAIR);
    rig.eyes = [-1, 1].map((s) => { const cx = s * 19, cy = hy + 4; const j = joint(F, cx, cy); ell(j.c, cx, cy, 11, 7, '#ffffff'); const ir = ell(j.c, cx, cy, 6, 6.5, rgb(60, 40, 40)); const gl = ell(j.c, cx - 2, cy - 2, 2, 2, '#ffffff'); poly(j.c, [[cx - 12, cy - 5], [cx, cy - 11], [cx + 12, cy - 5], [cx + 12, cy - 7], [cx, cy - 13], [cx - 12, cy - 7]], INK); return { j, ir, gl, cx, cy, s }; });
    rig.brows = [-1, 1].map((s) => { const j = joint(F, s * 19, hy - 14); poly(j.c, [[s * 30, hy - 14], [s * 8, hy - 18], [s * 8, hy - 15], [s * 30, hy - 10]], HAIRL); return { j, s }; });
    ell(F, 0, hy + 22, 4, 3, SKIND); rig.mouth = ell(F, 0, hy + 40, 9, 3, rgb(176, 70, 80)); for (const s of [-1, 1]) ell(F, s * 32, hy + 28, 9, 5, rgb(240, 150, 150), { opacity: 0.4 });
    const mk = joint(F, 0, hy + 14); rig.mask = mk; const M = mk.c;
    poly(M, [[-46, hy + 10], [-42, hy + 34], [-26, hy + 58], [0, hy + 66], [26, hy + 58], [42, hy + 34], [46, hy + 10], [0, hy + 14]], MASK);
    for (const y of [hy + 26, hy + 40, hy + 52]) poly(M, [[-42, y], [42, y], [40, y + 2.5], [-40, y + 2.5]], MASKD, { opacity: 0.8 });
    poly(M, [[-46, hy + 10], [-52, hy + 8], [-52, hy + 6], [-47, hy + 6]], MASKD); poly(M, [[46, hy + 10], [52, hy + 8], [52, hy + 6], [47, hy + 6]], MASKD);
    // back of head (shown when turned away): hair covers the whole head + bun
    rig.back = $('g', {}, H); ell(rig.back, 0, hy + 2, 52, 60, HAIR); ell(rig.back, -10, hy - 20, 22, 26, HAIRL, { opacity: 0.4 }); ell(rig.back, 0, hy + 50, 26, 22, HAIR); ell(rig.back, -4, hy + 46, 14, 10, HAIRL, { opacity: 0.45 });
    rig.mk = {}; const mkr = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); };
    mkr('head', H, 0, hy); mkr('eye', H, 0, hy + 4); mkr('mouth', H, 0, hy + 40); mkr('hand', rig.aR.fo.c, 52, -400 + 182); mkr('body', B, 0, -320);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, aL: [-6, -4], aR: [6, 10], lF: [0, 0], lB: [0, 0], mask: 0, back: 0, mouth: 0, smile: 0.3, eye: 1, eyeDark: 0, look: 0, brow: 0 };
    rig.apply = (P, t) => {
      body.set(P.bodyRot, P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY);
      for (const [L, a] of [[rig.lF, P.lF], [rig.lB, P.lB]]) { L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      for (const [A, a] of [[rig.aL, P.aL], [rig.aR, P.aR]]) { A.up.set(-a[0]); A.fo.set(-(a[1] - a[0])); }
      hd.set(P.head);
      const bk = P.back > 0.5; rig.face.setAttribute('display', bk ? 'none' : 'inline'); rig.back.setAttribute('display', bk ? 'inline' : 'none'); rig.hairBack.setAttribute('display', bk ? 'none' : 'inline');
      const bl = P.eye * (1 - blink(t, 4.2)), dk = clamp(P.eyeDark);
      rig.eyes.forEach((E) => { E.j.set(0, 1 + 0.1 * dk, Math.max(0.08, bl)); E.ir.setAttribute('fill', G.mixc(rgb(60, 40, 40), rgb(4, 2, 8), dk)); E.ir.setAttribute('rx', f2(6 + 5 * dk)); E.ir.setAttribute('ry', f2(6.5 + 3.5 * dk)); E.ir.setAttribute('cx', f2(E.cx + P.look * 3)); E.gl.setAttribute('cx', f2(E.cx - 2 + P.look * 3 + 5 * dk)); });
      rig.brows.forEach((E) => E.j.set(E.s * P.brow * -8, 1, 1, 0, -P.brow * 2));
      const mo = clamp(P.mouth, 0, 1.2); rig.mouth.setAttribute('ry', f2(2.5 + mo * 11)); rig.mouth.setAttribute('rx', f2(8 + 3 * P.smile)); rig.mouth.setAttribute('cy', f2(hy + 40 + mo * 4));
      const r = 1 - clamp(P.mask, 0, 1); rig.mask.set(0, 1, 1, 0, 0); rig.mask.g.setAttribute('display', r < 0.5 ? 'inline' : 'none'); rig.mask.g.setAttribute('opacity', f2(clamp(P.mask * 3)));
    };
    return rig;
  }
  const WIFE = {
    idle: (c) => ({ sy: 1 + 0.007 * Math.sin(c.t * 1.8), bodyY: 1.2 * Math.sin(c.t * 1.8), head: 1.5 * Math.sin(c.t * 0.8), aL: [-6, -4 + Math.sin(c.t * 1.4)], aR: [6, 10], mask: c.p.mask || 0, eyeDark: c.p.eyeDark || 0, back: c.p.back || 0 }),
    cook: (c) => { const st = Math.sin(c.t * 4.2); return { back: 1, mask: 0, sy: 1 + 0.006 * Math.sin(c.t * 1.8), bodyRot: 1.5 * st, head: -2 + 1.5 * Math.sin(c.t * 1.1), aR: [34 + 10 * st, 56 + 14 * Math.sin(c.t * 4.2 + 1)], aL: [18, 90 + 4 * Math.sin(c.t * 2)], bodyY: 1 * Math.sin(c.t * 1.8) }; },
    turn: (c) => { const u = c.u, e = EASE.inOut(clamp(u)), sw = Math.abs(Math.cos(Math.PI * e)); return { back: e < 0.5 ? 1 : 0, sx: 0.28 + 0.72 * sw, bodyRot: -6 * Math.sin(Math.PI * e), head: 10 * Math.sin(Math.PI * e) - 4 * (1 - e), aR: [34 * (1 - e) + 6 * e, 56 * (1 - e) + 10 * e], aL: [18 * (1 - e) - 6 * e, 90 * (1 - e) - 4 * e], mask: c.p.mask || 0, eyeDark: (c.p.eyeDark || 0), shakeX: 0, brow: 0.2 * e }; },
    talk: (c) => { const a = c.amp || 0; return { sy: 1 + 0.006 * Math.sin(c.t * 1.8), head: 2 * Math.sin(c.t * 1.5) - 1.5 * (c.ampS || 0), mouth: 0.08 + 0.8 * a, smile: 0.5, aL: [-6, -4], aR: [10, 14], mask: c.p.mask || 0, eyeDark: c.p.eyeDark || 0, brow: 0.2 + 0.2 * (c.ampS || 0) }; },
  };
  WIFE.walk = (c) => { const f = 2 * Math.PI * (c.p.speed || 0.9) * c.lt; return { bodyY: 3 * Math.abs(Math.sin(f)), bodyRot: 1.5, head: 2 * Math.sin(f * 0.5), lF: legPh(f, 0, 18, 20), lB: legPh(f + Math.PI, 0, 18, 20), aL: [-10 * Math.sin(f) - 6, -4], aR: [10 * Math.sin(f) + 6, 10], mask: c.p.mask || 0, eyeDark: c.p.eyeDark || 0 }; };
  WIFE.warn = (c) => { const e = env(c.lt, 0.3), w = Math.sin(c.t * 5); return { head: 6 * e + 2 * w * e, mouth: 0.1 + 0.4 * Math.abs(w) * e, aR: [140 * e + 6 * (1 - e), 150 * e + 10 * (1 - e)], aL: [-6, -4], brow: 0.5 * e, bodyRot: 2 * e, mask: 0 }; };
  WIFE.fade = WIFE.idle;

  // =============================================================== KENJI + BARKEEP (human cutouts, ep kuchisake-onna v3) + shared human face
  // Local origin = feet, +x = facing, y up = negative. Same flat-vector / no-outline look as the other rigs. Angles = degrees from straight down, + = toward facing, 180 = up.
  // Shared face: eyes (blink, squint, tremor), brows, nose, mouth polygon (open / smile / frown / wobble). `turn` -1..1 slides the features for a 3/4 head.
  function mkFace(H, hy, o) {
    const fj = joint(H, 0, hy); const Fc = fj.c;
    ell(Fc, 0, hy + 6, 46, 54, o.skin); poly(Fc, [[-36, hy + 26], [36, hy + 26], [0, hy + 62]], o.skin);
    poly(Fc, [[16, hy - 48], [44, hy + 2], [36, hy + 30], [0, hy + 62], [18, hy + 10]], o.skind, { opacity: 0.28 });
    const Ft = $('g', {}, Fc);
    poly(Ft, [[-3, hy + 2], [3, hy + 2], [9, hy + 24], [-3, hy + 27]], o.skind, { opacity: 0.75 });
    if (o.age) for (const s of [-1, 1]) { poly(Ft, [[s * 8, hy + 24], [s * 12, hy + 26], [s * 30, hy + 44], [s * 27, hy + 46]], o.skind, { opacity: 0.45 }); poly(Ft, [[s * 12, hy - 22], [s * 34, hy - 24], [s * 34, hy - 21], [s * 12, hy - 19]], o.skind, { opacity: 0.4 }); poly(Ft, [[s * 12, hy - 30], [s * 32, hy - 32], [s * 32, hy - 29], [s * 12, hy - 27]], o.skind, { opacity: 0.35 }); }
    const eyes = [-1, 1].map((s) => { const cx = s * 18, cy = hy + 2; const j = joint(Ft, cx, cy);
      ell(j.c, cx, cy, 10.5, 7, '#f4f2ee'); const ir = ell(j.c, cx, cy, 5.4, 5.8, o.iris); const pu = ell(j.c, cx, cy, 2.6, 2.8, rgb(10, 8, 14)); const gl = ell(j.c, cx - 1.8, cy - 2, 1.8, 1.8, '#ffffff');
      poly(j.c, [[cx - 12, cy - 4], [cx, cy - 10], [cx + 12, cy - 4], [cx + 12, cy - 6.5], [cx, cy - 12.5], [cx - 12, cy - 6.5]], o.lash);
      const lid = poly(j.c, [[cx - 12, cy - 8], [cx + 12, cy - 8], [cx + 12, cy - 3], [cx, cy - 6], [cx - 12, cy - 3]], o.skin, { opacity: 0 });
      return { j, ir, pu, gl, lid, cx, cy, s }; });
    const brows = [-1, 1].map((s) => { const j = joint(Ft, s * 19, hy - 16); poly(j.c, [[s * 32, hy - 15], [s * 7, hy - 20], [s * 7, hy - 15], [s * 32, hy - 10]], o.brow); return { j, s }; });
    const mouthG = $('g', {}, Ft); const my = hy + 40;
    const mo = G.reg($('polygon', { fill: rgb(70, 22, 30) }, mouthG), rgb(70, 22, 30)), teeth = $('polygon', { fill: '#f4f0e8' }, mouthG), lip = G.reg($('polygon', { fill: o.lip }, mouthG), o.lip);
    if (o.extra) o.extra(Ft, Fc);
    return { fj, Ft, eyes, brows, mo, teeth, lip, my, hy, ear: o };
  }
  function applyFace(f, P, t) {
    const fear = clamp(P.fear), hy = f.hy, my = f.my, sq = clamp(P.squint);
    const tr = clamp(P.turn, -1, 1); f.fj.set(0, 1 - 0.1 * Math.abs(tr), 1, 0, 0); f.Ft.setAttribute('transform', `translate(${f2(tr * 15)} 0)`);
    const bl = P.eye * (1 - blink(t + f.hy * 0.01, 4.4));
    f.eyes.forEach((E) => { const jx = fear * 1.6 * Math.sin(t * 13 + E.s), jy = fear * 1.1 * Math.sin(t * 9.5 + 2 * E.s); E.j.set(0, 1, Math.max(0.08, bl * (1 - 0.8 * sq)) * (1 + 0.35 * fear) , jx * 0.4, jy * 0.4);
      E.ir.setAttribute('cx', f2(E.cx + P.look * 3.2 + jx)); E.ir.setAttribute('cy', f2(E.cy + (P.lookY || 0) * 2.5 + jy)); E.pu.setAttribute('cx', f2(E.cx + P.look * 3.6 + jx)); E.pu.setAttribute('cy', f2(E.cy + (P.lookY || 0) * 2.8 + jy)); E.pu.setAttribute('rx', f2(2.6 * (1 - 0.35 * fear))); E.pu.setAttribute('ry', f2(2.8 * (1 - 0.35 * fear)));
      E.gl.setAttribute('cx', f2(E.cx - 1.8 + P.look * 3.2 + jx)); E.gl.setAttribute('cy', f2(E.cy - 2 + jy)); });
    f.brows.forEach((B) => { const br = clamp(P.brow, -1.4, 1.4) - 0.55 * fear; B.j.set(B.s * br * -9, 1, 1, -B.s * fear * 3, -(fear * 7 + Math.max(0, -P.brow) * 3) + Math.max(0, P.brow) * 2.5 + sq * 3); });
    // mouth polygon
    const wob = fear * 1.0 * Math.sin(t * 11), op = clamp(P.mouth, 0, 1.3) * 17 + fear * 3, sm = clamp(P.smile, -1.2, 1.2) - 0.7 * fear, wm = 17 + 5 * Math.max(0, sm) - 5 * fear + 3 * clamp(P.mouth, 0, 1) * (P.shoutW || 0);
    const N = 10, up = [], dn = [];
    for (let i = 0; i <= N; i++) { const u = i / N, x = -wm + 2 * wm * u, cu = 1 - Math.pow(2 * u - 1, 2), corner = my - sm * 6 + wob * (i % 2 ? 1 : -1) * 0.6; up.push([x, corner + (-3 - (-sm * 6)) * cu * 0.0 + (my - 2 - corner) * cu]); dn.push([x, corner + (my + 3 + op + Math.max(0, sm) * 3 - corner) * 0 + (my + 3 + op - corner + Math.max(0, sm) * 3) * cu]); }
    const fmt = (a) => a.map((q) => f2(q[0]) + ',' + f2(q[1])).join(' ');
    f.mo.setAttribute('points', fmt(up.concat(dn.reverse()))); f.mo.setAttribute('display', 'inline');
    const th = op > 6 && sm > -0.1 ? Math.min(7, op * 0.45) : 0; const upv = up; const tp = upv.map((q, i) => [q[0] * 0.92, q[1] + 0.8]); const tb = upv.map((q) => [q[0] * 0.92, q[1] + th]);
    f.teeth.setAttribute('points', th > 0.5 ? fmt(tp.concat(tb.reverse())) : '0,0 0,0 0,0'); f.teeth.setAttribute('display', th > 0.5 ? 'inline' : 'none');
    // lip line (closed mouth reads as a line)
    const lw = op < 3 ? 2.6 : 0; f.lip.setAttribute('points', lw ? fmt(up.map((q) => [q[0], q[1] - 0.5]).concat(up.map((q) => [q[0], q[1] + lw]).reverse())) : '0,0 0,0 0,0');
  }
  const kfmt = (a) => a.map((q) => f2(q[0]) + ',' + f2(q[1])).join(' ');
  const wetMix = (list, w) => { for (const [e, d, c] of list) e.setAttribute('fill', G.mixc(d, c, w)); };

  function buildKenji(variant = 0) {
    const rig = newRig(); const root = $('g'); const lift = $('g', {}, root);
    const JK = rgb(66, 74, 100), JKD = rgb(44, 50, 74), JKL = rgb(96, 106, 138), TR = rgb(52, 58, 80), TRD = rgb(36, 40, 60), SH = rgb(228, 230, 238), SHD = rgb(184, 188, 204), TIE = rgb(136, 42, 52), TIED = rgb(96, 28, 38);
    const SKIN = rgb(236, 204, 174), SKIND = rgb(200, 160, 136), HAIR = rgb(18, 16, 24), HAIRL = rgb(60, 58, 80), SHOE = rgb(22, 20, 28), LEA = rgb(112, 72, 50), LEAD = rgb(78, 48, 34);
    const WETC = rgb(26, 32, 52), wets = []; const wp = (el) => el;
    const body = joint(lift, 0, -290); rig.body = body; const B = body.c;
    // legs
    const leg = (hx) => { const th = joint(B, hx, -290); const l1 = limb(th.c, [hx, -290], [hx, -150], 44, 34, TR); const sh = joint(th.c, hx, -150); limb(sh.c, [hx, -150], [hx, -22], 34, 26, TR); const sd = poly(sh.c, [[hx - 14, -30], [hx + 16, -30], [hx + 46, -14], [hx + 46, 0], [hx - 18, 0]], SHOE); return { th, sh }; };
    rig.lB = leg(-22); rig.lF = leg(22);
    // briefcase hangs from the far hand (behind the jacket)
    const aFar = (sx, sy) => { const up = joint(B, sx, sy); limb(up.c, [sx, sy], [sx, sy + 118], 36, 30, JKD); const fo = joint(up.c, sx, sy + 118); limb(fo.c, [sx, sy + 118], [sx, sy + 224], 30, 24, JKD); poly(fo.c, [[sx - 12, sy + 214], [sx + 12, sy + 214], [sx + 12, sy + 224], [sx - 12, sy + 224]], SH); ell(fo.c, sx, sy + 236, 14, 17, SKIND); return { up, fo, sx, sy }; };
    rig.aL = aFar(-58, -474);
    rig.caseJ = joint(rig.aL.fo.c, -58, -474 + 236); const CJ = rig.caseJ.c, cx0 = -58, cy0 = -474 + 236;
    poly(CJ, [[cx0 - 70, cy0 - 2], [cx0 + 70, cy0 - 2], [cx0 + 70, cy0 + 110], [cx0 - 70, cy0 + 110]], LEA); poly(CJ, [[cx0 - 70, cy0 + 70], [cx0 + 70, cy0 + 70], [cx0 + 70, cy0 + 110], [cx0 - 70, cy0 + 110]], LEAD, { opacity: 0.5 });
    poly(CJ, [[cx0 - 22, cy0 - 14], [cx0 + 22, cy0 - 14], [cx0 + 22, cy0 - 2], [cx0 + 16, cy0 - 2], [cx0 + 16, cy0 - 9], [cx0 - 16, cy0 - 9], [cx0 - 16, cy0 - 2], [cx0 - 22, cy0 - 2]], LEAD); poly(CJ, [[cx0 - 6, cy0 + 20], [cx0 + 6, cy0 + 20], [cx0 + 6, cy0 + 30], [cx0 - 6, cy0 + 30]], rgb(206, 178, 96));
    rig.caseJ.g.setAttribute('display', 'none');
    // torso: trousers waist, jacket, shirt, tie
    poly(B, [[-52, -330], [52, -330], [56, -262], [-56, -262]], TR);
    rig.front = $('g', {}, B);
    const Fr = rig.front;
    wp(poly(Fr, [[-60, -488], [60, -488], [54, -380], [58, -250], [-58, -250], [-54, -380]], JK), JK);
    wp(poly(Fr, [[-60, -488], [-20, -488], [-26, -380], [-30, -250], [-58, -250], [-54, -380]], JKD, { opacity: 0.5 }), JKD);
    poly(Fr, [[-22, -500], [22, -500], [0, -330]], SH); poly(Fr, [[-22, -500], [0, -330], [-12, -330], [-26, -490]], SHD, { opacity: 0.5 });
    // open collar (tie loosened)
    poly(Fr, [[-24, -506], [-4, -494], [-18, -476]], SH); poly(Fr, [[24, -506], [4, -494], [18, -476]], SH); poly(Fr, [[-24, -506], [-4, -494], [-8, -502]], SHD, { opacity: 0.6 });
    rig.tieJ = joint(Fr, 0, -472); const T = rig.tieJ.c;
    poly(T, [[-8, -474], [8, -474], [6, -462], [-6, -462]], TIED); poly(T, [[-7, -462], [7, -462], [16, -330], [3, -318], [-10, -330]], TIE); poly(T, [[-3, -462], [3, -462], [8, -340], [2, -334]], TIED, { opacity: 0.5 });
    for (const sx of [-1, 1]) wp(poly(Fr, [[sx * 56, -488], [sx * 22, -506], [sx * 4, -478], [sx * 2, -400], [sx * 14, -380], [sx * 36, -390], [sx * 40, -440]], JKL, { opacity: 0.55 }), JKL);
    for (const [x, y] of [[-14, -378], [-14, -330]]) ell(Fr, x, y, 4.5, 4.5, JKD); poly(Fr, [[-52, -372], [-30, -372], [-30, -366], [-52, -366]], JKD, { opacity: 0.7 }); poly(Fr, [[28, -420], [46, -420], [46, -400], [28, -400]], JKD, { opacity: 0.55 });
    // back view (jacket back + vent)
    rig.backC = $('g', {}, B); wp(poly(rig.backC, [[-60, -488], [60, -488], [54, -380], [58, -250], [-58, -250], [-54, -380]], JK), JK); poly(rig.backC, [[-3, -488], [3, -488], [3, -250], [-3, -250]], JKD, { opacity: 0.75 }); poly(rig.backC, [[-60, -488], [-6, -488], [-6, -380], [-54, -380]], JKD, { opacity: 0.4 }); poly(rig.backC, [[-18, -490], [18, -490], [0, -470]], SH);
    poly(B, [[-14, -512], [14, -512], [16, -482], [-16, -482]], SKIND);
    // head
    const hd = joint(B, 0, -500); rig.head = hd; const H = hd.c; const hy = -552;
    ell(H, -46, hy + 4, 7, 12, SKIND); ell(H, 46, hy + 4, 7, 12, SKIND);
    rig.hairBack = ell(H, 0, hy - 4, 50, 54, HAIR);
    rig.face = mkFace(H, hy, { skin: SKIN, skind: SKIND, iris: rgb(70, 46, 36), lash: rgb(24, 18, 26), brow: HAIR, lip: rgb(176, 96, 96) });
    // hair: dry (combed, side part) / wet (plastered, strands over forehead)
    rig.hairDry = $('g', {}, H); const HD = rig.hairDry;
    poly(HD, [[-50, hy - 2], [-48, hy - 40], [-26, hy - 62], [8, hy - 64], [38, hy - 54], [50, hy - 20], [48, hy + 4], [42, hy - 18], [30, hy - 36], [4, hy - 42], [-16, hy - 36], [-38, hy - 26], [-42, hy + 4]], HAIR);
    poly(HD, [[-8, hy - 62], [14, hy - 60], [6, hy - 42], [-12, hy - 40]], HAIRL, { opacity: 0.5 });
    rig.hairWet = $('g', {}, H); const HW = rig.hairWet;
    poly(HW, [[-49, hy + 2], [-48, hy - 34], [-24, hy - 54], [10, hy - 56], [38, hy - 46], [50, hy - 18], [48, hy + 4], [42, hy - 14], [28, hy - 26], [2, hy - 32], [-20, hy - 30], [-40, hy - 20], [-42, hy + 6]], HAIR);
    for (const [x, l] of [[-26, 22], [-6, 30], [14, 24], [30, 18]]) poly(HW, [[x - 8, hy - 36], [x + 8, hy - 34], [x + 3, hy - 36 + l], [x - 3, hy - 34 + l * 0.9]], HAIR);
    poly(HW, [[-30, hy - 50], [-2, hy - 56], [6, hy - 52], [-26, hy - 46]], rgb(120, 130, 190), { opacity: 0.55 }); poly(HW, [[14, hy - 52], [34, hy - 46], [30, hy - 42], [12, hy - 47]], rgb(120, 130, 190), { opacity: 0.45 });
    rig.backH = $('g', {}, H); ell(rig.backH, 0, hy + 0, 50, 58, HAIR); poly(rig.backH, [[-26, hy - 40], [8, hy - 52], [30, hy - 30], [4, hy - 20]], HAIRL, { opacity: 0.35 }); poly(rig.backH, [[-50, hy + 10], [50, hy + 10], [40, hy + 54], [-40, hy + 54]], SKIND, { opacity: 0 });
    // near arm + umbrella
    const aN = (sx, sy) => { const up = joint(B, sx, sy); wp(limb(up.c, [sx, sy], [sx, sy + 118], 38, 31, JK), JK); const fo = joint(up.c, sx, sy + 118); wp(limb(fo.c, [sx, sy + 118], [sx, sy + 224], 31, 25, JK), JK); poly(fo.c, [[sx - 13, sy + 214], [sx + 13, sy + 214], [sx + 13, sy + 224], [sx - 13, sy + 224]], SH); ell(fo.c, sx, sy + 238, 15, 18, SKIN); ell(fo.c, sx + 11, sy + 232, 6, 11, SKIND); return { up, fo, sx, sy }; };
    rig.aR = aN(58, -474);
    const hx = 58, hyy = -474 + 238, UL = 262;
    rig.umbJ = joint(rig.aR.fo.c, hx, hyy); const U = rig.umbJ.c; rig.umbJ.g.setAttribute('display', 'none');
    const UB = rgb(26, 26, 38), UBL = rgb(70, 72, 100);
    poly(U, [[hx - 3.5, hyy + 4], [hx + 3.5, hyy + 4], [hx + 3.5, hyy - UL], [hx - 3.5, hyy - UL]], rgb(40, 40, 54));
    G.reg($('path', { d: `M${hx - 3.5} ${hyy + 4}L${hx - 3.5} ${hyy + 36}Q${hx - 3.5} ${hyy + 58} ${hx - 22} ${hyy + 58}Q${hx - 38} ${hyy + 58} ${hx - 38} ${hyy + 42}L${hx - 30} ${hyy + 42}Q${hx - 30} ${hyy + 50} ${hx - 22} ${hyy + 50}Q${hx - 11} ${hyy + 50} ${hx - 11} ${hyy + 36}L${hx - 11} ${hyy + 4}Z`, fill: rgb(120, 70, 46) }, U), rgb(120, 70, 46));
    rig.canJ = joint(U, hx, hyy - UL + 14); const CN = rig.canJ.c, cy1 = hyy - UL + 14;
    rig.furl = poly(CN, [[hx - 5, cy1 + 4], [hx + 5, cy1 + 4], [hx + 12, cy1 + 130], [hx - 12, cy1 + 130]], UB);
    rig.dome = $('g', {}, CN);
    poly(rig.dome, [[hx - 200, cy1 + 40], [hx - 150, cy1 - 24], [hx - 70, cy1 - 66], [hx, cy1 - 76], [hx + 70, cy1 - 66], [hx + 150, cy1 - 24], [hx + 200, cy1 + 40], [hx + 150, cy1 + 28], [hx + 100, cy1 + 42], [hx + 50, cy1 + 28], [hx, cy1 + 42], [hx - 50, cy1 + 28], [hx - 100, cy1 + 42], [hx - 150, cy1 + 28]], UB);
    poly(rig.dome, [[hx - 200, cy1 + 40], [hx - 150, cy1 - 24], [hx - 70, cy1 - 66], [hx - 60, cy1 + 30], [hx - 100, cy1 + 42], [hx - 150, cy1 + 28]], UBL, { opacity: 0.35 });
    for (const dx of [-120, -60, 0, 60, 120]) poly(rig.dome, [[hx + dx - 1.5, cy1 - 60 + Math.abs(dx) * 0.4], [hx + dx + 1.5, cy1 - 60 + Math.abs(dx) * 0.4], [hx + dx * 1.2 + 1.5, cy1 + 34], [hx + dx * 1.2 - 1.5, cy1 + 34]], UBL, { opacity: 0.4 });
    poly(rig.dome, [[hx - 3, cy1 - 82], [hx + 3, cy1 - 82], [hx + 2, cy1 - 70], [hx - 2, cy1 - 70]], rgb(150, 150, 170));
    rig.mk = {}; const mkr = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); };
    mkr('head', H, 0, hy); mkr('eye', H, 0, hy + 2); mkr('mouth', H, 0, hy + 40); mkr('hand', rig.aR.fo.c, hx, hyy); mkr('body', B, 0, -400);
    rig.sheen = poly(Fr, [[-58, -486], [-20, -500], [-6, -470], [-50, -450]], rgb(150, 170, 220), { opacity: 0 }); poly(Fr, [[20, -500], [58, -486], [50, -450], [6, -470]], rgb(150, 170, 220), { opacity: 0.0 }); rig.sheen2 = Fr.lastChild;
    rig.fills.forEach(([el, c]) => { if ([JK, JKD, JKL, TR].includes(c)) wets.push([el, c, G.mixc(c, WETC, 0.5)]); });
    rig.root = root; rig.dynHead = false;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, headX: 0, turn: 0, aL: [-4, -3], aR: [4, 5], lF: [0, 0], lB: [0, 0], back: 0, hback: -1, wet: 0, fear: 0, brow: 0, mouth: 0, smile: 0.1, squint: 0, eye: 1, look: 0, lookY: 0, umbrella: 0, umbAng: 0, case: 0, tieS: 0, hair: 0 };
    let lastWet = -1;
    rig.apply = (P, t) => {
      body.set(P.bodyRot, P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY);
      for (const [L, a] of [[rig.lF, P.lF], [rig.lB, P.lB]]) { L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      for (const [A, a] of [[rig.aL, P.aL], [rig.aR, P.aR]]) { A.up.set(-a[0]); A.fo.set(-(a[1] - a[0])); }
      hd.set(P.head + 0.5 * Math.sin(t * 1.3), 1, 1, P.headX, 0);
      const bk = P.back > 0.5, hb = P.hback < 0 ? bk : P.hback > 0.5;
      rig.front.setAttribute('display', bk ? 'none' : 'inline'); rig.backC.setAttribute('display', bk ? 'inline' : 'none');
      rig.face.fj.g.setAttribute('display', hb ? 'none' : 'inline'); rig.backH.setAttribute('display', hb ? 'inline' : 'none'); rig.hairBack.setAttribute('display', hb ? 'none' : 'inline');
      const w = clamp(P.wet); if (Math.abs(w - lastWet) > 0.004) { wetMix(wets, w); lastWet = w; }
      rig.sheen.setAttribute('opacity', f2(0.5 * w)); rig.sheen2.setAttribute('opacity', f2(0.4 * w)); rig.hairDry.setAttribute('opacity', f2(1 - w)); rig.hairWet.setAttribute('opacity', f2(w)); rig.hairDry.setAttribute('display', hb ? 'none' : 'inline'); rig.hairWet.setAttribute('display', hb ? 'none' : 'inline');
      applyFace(rig.face, P, t);
      rig.tieJ.set(-P.bodyRot * 0.6 + P.tieS + 3 * Math.sin(t * 1.6) * (1 + Math.abs(P.bodyRot) * 0.1));
      // briefcase
      const cs = clamp(P.case); rig.caseJ.g.setAttribute('display', cs > 0.02 ? 'inline' : 'none'); if (cs > 0.02) { const fa = P.aL[1]; rig.caseJ.set(fa * 0.9 + 3 * Math.sin(t * 2.1), 0.62, 0.62); }
      // umbrella: 0 hidden, (0,1] closed (cane / hanging), (1,2] opening -> open. umbAng = world tilt of the shaft (0 up, 180 down), kept independent of the arm angle
      const um = P.umbrella, ush = um > 0.02; rig.umbJ.g.setAttribute('display', ush ? 'inline' : 'none');
      if (ush) { const open = clamp(um - 1), ang = (P.umbAng || (um > 1.02 ? -32 : 180)); const fa = -P.aR[1]; rig.umbJ.set(-fa + ang, 1, 1, 0, 0);
        const so = EASE.outCubic(open); rig.dome.setAttribute('transform', `translate(${rig.umbJ.px} ${rig.canJ.py}) scale(${f2(0.04 + 0.96 * so)} ${f2(0.5 + 0.5 * so)}) translate(${-rig.umbJ.px} ${-rig.canJ.py})`); rig.furl.setAttribute('display', open < 0.5 ? 'inline' : 'none'); rig.furl.setAttribute('opacity', f2(1 - open * 2)); }
    };
    return rig;
  }
  const cmn = (c, o) => { const r = { wet: c.p.wet || 0, fear: c.p.fear || 0, umbrella: c.p.umbrella || 0, case: c.p.case === undefined ? 0 : c.p.case, back: c.p.back || 0, turn: c.p.turn || 0 }; if (c.p.umbAng !== undefined) r.umbAng = c.p.umbAng; return Object.assign(r, o); };
  const umbArm = (c, a) => (c.p.umbrella > 1.02 ? [26 + 2 * Math.sin(c.t * 1.2), 86] : a);
  const KENJI = {
    idle: (c) => cmn(c, { sy: 1 + 0.007 * Math.sin(c.t * 1.8), bodyY: 1.5 * Math.sin(c.t * 1.8), head: 1.5 * Math.sin(c.t * 0.8), headX: 0.8 * Math.sin(c.t * 0.8), aL: [-4 + 1.2 * Math.sin(c.t * 1.4), -3], aR: umbArm(c, [4 + Math.sin(c.t * 1.2), 5]), smile: 0.1, brow: 0.05 * Math.sin(c.t * 0.5) }),
    walk: (c) => { const f = 2 * Math.PI * (c.p.speed || 1) * c.lt; return cmn(c, { bodyY: 6 * Math.abs(Math.sin(f)), bodyRot: 2 + 1.2 * Math.sin(f), head: 2 * Math.sin(f * 0.5) , lF: legPh(f, 0, 24, 26), lB: legPh(f + Math.PI, 0, 24, 26), aL: [-14 * Math.sin(f) - 4, -6 - 6 * Math.max(0, Math.sin(f))], aR: umbArm(c, [14 * Math.sin(f) + 4, 6 + 8 * Math.max(0, Math.sin(f))]), tieS: 6 * Math.sin(f), smile: 0.1 }); },
    run: (c) => { const f = 2 * Math.PI * (c.p.speed || 1.7) * c.lt; return cmn(c, { bodyY: 16 * Math.abs(Math.sin(f)) - 6, bodyRot: 11 + 2 * Math.sin(f * 2), head: -3 + 2 * Math.sin(f), lF: legPh(f, 14, 52, 58), lB: legPh(f + Math.PI, 14, 52, 58), aL: [-56 * Math.sin(f) + 10, -90 - 20 * Math.sin(f)], aR: umbArm(c, [56 * Math.sin(f) + 10, 90 + 20 * Math.sin(f)]), tieS: 24 + 8 * Math.sin(f * 2), fear: c.p.fear === undefined ? 0.5 : c.p.fear, mouth: 0.35 + 0.15 * Math.sin(f * 2), smile: -0.2, brow: -0.2, sy: 1 + 0.01 * Math.sin(f * 2) }); },
    laugh: (c) => { const l = Math.sin(c.t * 11), e = env(c.lt, 0.25); return cmn(c, { head: (-9 + 2 * l) * e, headX: -2 * e, bodyRot: -4 * e + 1.2 * l * e, shakeY: 3.2 * Math.abs(l) * e, sy: 1 + 0.012 * l * e, aR: umbArm(c, [30 * e + 4, 90 * e + 5]), aL: [-12 * e - 4, 8 * e - 3], mouth: (0.75 + 0.25 * Math.abs(l)) * e, smile: 1.1 * e, squint: 0.85 * e, brow: -0.25 * e, tieS: 8 * l * e, lookY: -0.5 }); },
    'look-back': (c) => { const u = c.u, a = EASE.inOut(clamp(u / 0.55)), b = EASE.inOut(clamp((u - 0.4) / 0.6)), sw = Math.abs(Math.cos(Math.PI * a)); return cmn(c, { back: a > 0.5 ? 1 : 0, hback: a > 0.5 && b < 0.2 ? 1 : 0, sx: 0.3 + 0.7 * sw, bodyRot: -5 * Math.sin(Math.PI * a) + 3 * b, head: 6 * Math.sin(Math.PI * a) - 6 * b, headX: -6 * b, turn: -0.9 * b, look: -0.9 * b, lF: legPh(c.t * 3, 0, 8, 8), lB: legPh(c.t * 3 + Math.PI, 0, 8, 8), aL: [-6, -4], aR: umbArm(c, [6, 8]), fear: c.p.fear === undefined ? 0.35 * b : c.p.fear, brow: -0.35 * b, tieS: 10 * b }); },
    freeze: (c) => { const e = env(c.lt, 0.12); return cmn(c, { fear: Math.max(c.p.fear || 0, 0.85) * e, sy: 1 + 0.004 * Math.sin(c.t * 3), bodyRot: -3 * e, head: -3 * e, headX: -3 * e, shakeX: 0.6 * shiv(c.t) * e, aL: [8 * e - 4, 18 * e - 3], aR: umbArm(c, [8 * e + 4, 22 * e + 5]), smile: -0.4 * e, mouth: 0.18 * e, eye: 1, brow: -0.8 * e, look: c.p.look || 0, tieS: -4 * e }); },
    cower: (c) => { const e = env(c.lt, 0.35); return cmn(c, { fear: Math.max(c.p.fear || 0, 1) * e, bodyY: 150 * e, bodyRot: 20 * e, head: 18 * e + 1.2 * shiv(c.t, 0.8) * e, headX: 6 * e, lF: [82 * e, 6 * e], lB: [70 * e, -4 * e], aL: [150 * e - 4 * (1 - e), 172 * e - 3 * (1 - e)], aR: [128 * e + 4 * (1 - e), 170 * e + 5 * (1 - e)], shakeX: 1.1 * shiv(c.t, 0.9) * e, shakeY: 0.7 * shiv(c.t + 2, 0.7) * e, smile: -0.8 * e, mouth: 0.2 * e, squint: 0.35 * e, brow: -1 * e, tieS: 20 * e, look: 0 }); },
    shout: (c) => { const e = env(c.lt, 0.15), s = Math.sin(c.t * 9); return cmn(c, { head: -6 * e + s, headX: 5 * e, bodyRot: 8 * e, mouth: (1.05 + 0.1 * s) * e, smile: -0.1, brow: 0.9 * e, squint: 0.2 * e, aR: umbArm(c, [112 * e + 4, 170 * e + 5]), aL: [96 * e - 4, 164 * e - 3], shakeY: 1.4 * Math.abs(s) * e, tieS: 14 * e, shoutW: 1, fear: c.p.fear || 0.2 * e, lF: [10 * e, 4 * e], lB: [-8 * e, -4 * e] }); },
    talk: (c) => { const a = c.amp || 0, g = Math.sin(c.t * 2.3); return cmn(c, { sy: 1 + 0.006 * Math.sin(c.t * 1.8), head: 2 * Math.sin(c.t * 1.5) - 1.2 * (c.ampS || 0), mouth: 0.08 + 0.8 * a, smile: 0.2, brow: 0.1 + 0.25 * (c.ampS || 0) * Math.sin(c.t * 2), aL: [-4, -3], aR: umbArm(c, [10 + 14 * (c.ampS || 0) * (1 + g) * 0.5, 24 + 40 * (c.ampS || 0)]), tieS: 2 * (c.ampS || 0) }); },
  };
  KENJI.fade = KENJI.idle;

  // ---- BARKEEP: old izakaya master (~65), white hachimaki towel, indigo apron over a white shirt, rolled sleeves, stubble, stooped.
  function buildBarkeep(variant = 0) {
    const rig = newRig(); const root = $('g'); const lift = $('g', {}, root);
    const SKIN = rgb(220, 178, 148), SKIND = rgb(176, 130, 110), SH = rgb(236, 232, 220), SHD = rgb(196, 190, 176), AP = rgb(40, 62, 110), APD = rgb(28, 44, 82), APL = rgb(78, 104, 160), TR = rgb(54, 52, 60), HB = rgb(246, 240, 226), HBD = rgb(200, 194, 176), RED = rgb(176, 40, 44), GREY = rgb(190, 190, 196), SHOE = rgb(30, 26, 26);
    const body = joint(lift, 0, -262); rig.body = body; const B = body.c;
    const leg = (hx) => { const th = joint(B, hx, -262); limb(th.c, [hx, -262], [hx, -138], 46, 34, TR); const sh = joint(th.c, hx, -138); limb(sh.c, [hx, -138], [hx, -18], 34, 26, TR); poly(sh.c, [[hx - 14, -26], [hx + 14, -26], [hx + 40, -12], [hx + 40, 0], [hx - 18, 0]], SHOE); return { th, sh }; };
    rig.lB = leg(-24); rig.lF = leg(24);
    const arm = (sx, sy, parent, far) => { const up = joint(parent, sx, sy); limb(up.c, [sx, sy], [sx, sy + 104], 38, 32, far ? SHD : SH); const fo = joint(up.c, sx, sy + 104); limb(fo.c, [sx, sy + 104], [sx, sy + 200], 28, 22, far ? SKIND : SKIN); poly(fo.c, [[sx - 14, sy + 108], [sx + 14, sy + 108], [sx + 13, sy + 118], [sx - 13, sy + 118]], far ? SHD : SH); ell(fo.c, sx, sy + 212, 14, 17, far ? SKIND : SKIN); return { up, fo, sx, sy }; };
    rig.aL = arm(-62, -436, B, true);
    poly(B, [[-62, -442], [62, -442], [66, -262], [-66, -262]], SH); poly(B, [[-62, -442], [-20, -442], [-24, -262], [-66, -262]], SHD, { opacity: 0.5 });
    poly(B, [[-16, -452], [16, -452], [0, -420]], SKIND);
    poly(B, [[-50, -402], [50, -402], [74, -150], [-74, -150]], AP); poly(B, [[-50, -402], [-14, -402], [-24, -150], [-74, -150]], APD, { opacity: 0.5 }); poly(B, [[-42, -402], [-34, -440], [-26, -440], [-28, -402]], AP); poly(B, [[42, -402], [34, -440], [26, -440], [28, -402]], AP);
    poly(B, [[-34, -300], [34, -300], [34, -250], [-34, -250]], APD); poly(B, [[-34, -300], [34, -300], [34, -296], [-34, -296]], APL, { opacity: 0.6 });
    poly(B, [[-66, -318], [66, -318], [66, -312], [-66, -312]], APD, { opacity: 0.6 });
    rig.aR = arm(62, -436, B, false);
    // glass + cloth in the near hand
    const hx = 62, hyy = -436 + 212; rig.glassJ = joint(rig.aR.fo.c, hx, hyy); const GL = rig.glassJ.c; rig.glassJ.g.setAttribute('display', 'none');
    poly(GL, [[hx - 18, hyy - 52], [hx + 18, hyy - 52], [hx + 13, hyy + 8], [hx - 13, hyy + 8]], rgb(190, 214, 226), { opacity: 0.55 }); poly(GL, [[hx - 15, hyy - 26], [hx + 15, hyy - 26], [hx + 13, hyy + 6], [hx - 13, hyy + 6]], rgb(226, 170, 80), { opacity: 0.5 });
    ell(rig.aR.fo.c, hx, hyy, 14, 17, SKIN);
    rig.clothJ = joint(rig.aL.fo.c, -62, -436 + 212); rig.clothJ.g.setAttribute('display', 'none'); poly(rig.clothJ.c, [[-84, -436 + 196], [-40, -436 + 196], [-36, -436 + 240], [-80, -436 + 244]], rgb(236, 236, 240));
    // head: bald crown + grey side hair, hachimaki, stubble, big ears
    const hd = joint(B, 0, -454); rig.head = hd; const H = hd.c; const hy = -508;
    ell(H, -48, hy + 6, 9, 15, SKIND); ell(H, 48, hy + 6, 9, 15, SKIND);
    poly(H, [[-12, hy + 44], [12, hy + 44], [12, -440], [-12, -440]], SKIND);
    rig.face = mkFace(H, hy, { skin: SKIN, skind: SKIND, iris: rgb(56, 40, 32), lash: rgb(60, 48, 44), brow: GREY, lip: rgb(160, 90, 86), age: 1,
      extra: (Ft) => { for (const x of [-26, -14, -2, 10, 22]) ell(Ft, x, hy + 52 + (Math.abs(x) < 8 ? 3 : 0), 5, 3.5, GREY, { opacity: 0.0 }); poly(Ft, [[-34, hy + 30], [34, hy + 30], [26, hy + 56], [0, hy + 66], [-26, hy + 56]], rgb(150, 150, 156), { opacity: 0.32 }); } });
    poly(H, [[-48, hy - 6], [-46, hy - 30], [-42, hy + 10]], GREY); poly(H, [[48, hy - 6], [46, hy - 30], [42, hy + 10]], GREY);
    // hachimaki: white band across the forehead with a knot at the side
    poly(H, [[-48, hy - 40], [48, hy - 40], [49, hy - 26], [-49, hy - 26]], HB); poly(H, [[-48, hy - 26], [48, hy - 26], [49, hy - 22], [-49, hy - 22]], HBD, { opacity: 0.7 });
    poly(H, [[-48, hy - 40], [-20, hy - 56], [20, hy - 56], [48, hy - 40]], SKIN, { opacity: 0.0 }); ell(H, 0, hy - 52, 38, 14, SKIN);
    rig.knot = joint(H, 50, hy - 33); poly(rig.knot.c, [[50, hy - 40], [64, hy - 52], [72, hy - 36], [60, hy - 26]], HB); poly(rig.knot.c, [[52, hy - 30], [70, hy - 20], [64, hy - 4], [54, hy - 22]], HBD);
    ell(H, 0, hy - 33, 5, 5, RED, { opacity: 0.0 });
    rig.backH = $('g', {}, H); ell(rig.backH, 0, hy + 2, 52, 58, SKIN); poly(rig.backH, [[-50, hy - 40], [50, hy - 40], [51, hy - 22], [-51, hy - 22]], HB); poly(rig.backH, [[-50, hy], [-30, hy + 20], [-50, hy + 30]], GREY);
    rig.mk = {}; const mkr = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); };
    mkr('head', H, 0, hy); mkr('eye', H, 0, hy + 2); mkr('mouth', H, 0, hy + 40); mkr('hand', rig.aR.fo.c, hx, hyy); mkr('body', B, 0, -340);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, headX: 0, turn: 0, aL: [-4, -2], aR: [4, 6], lF: [0, 0], lB: [0, 0], back: 0, fear: 0, brow: 0, mouth: 0, smile: 0, squint: 0, eye: 1, look: 0, lookY: 0, glass: 0, cloth: 0, wet: 0 };
    rig.apply = (P, t) => {
      body.set(P.bodyRot, P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY);
      for (const [L, a] of [[rig.lF, P.lF], [rig.lB, P.lB]]) { L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      for (const [A, a] of [[rig.aL, P.aL], [rig.aR, P.aR]]) { A.up.set(-a[0]); A.fo.set(-(a[1] - a[0])); }
      hd.set(P.head + 0.4 * Math.sin(t * 1.1), 1, 1, P.headX, 0); rig.knot.set(4 * Math.sin(t * 1.7) + P.head * 0.3);
      const bk = P.back > 0.5; rig.face.fj.g.setAttribute('display', bk ? 'none' : 'inline'); rig.backH.setAttribute('display', bk ? 'inline' : 'none');
      applyFace(rig.face, P, t);
      rig.glassJ.g.setAttribute('display', P.glass > 0.02 ? 'inline' : 'none'); rig.clothJ.g.setAttribute('display', P.cloth > 0.02 ? 'inline' : 'none');
      rig.glassJ.set(P.aR[1] + (P.glassRot || 0)); rig.clothJ.set(P.aL[1] + (P.clothRot || 0));
    };
    return rig;
  }
  const bcm = (c, o) => Object.assign({ glass: c.p.glass || 0, cloth: c.p.cloth || 0 }, o);
  const BARKEEP = {
    idle: (c) => bcm(c, { sy: 1 + 0.007 * Math.sin(c.t * 1.6), bodyRot: 2, bodyY: 1.2 * Math.sin(c.t * 1.6), head: 1.5 * Math.sin(c.t * 0.7), aL: [-6, -3], aR: [6, 8], brow: 0.1, smile: 0.1 }),
    wipe: (c) => { const w = Math.sin(c.t * 7); return bcm(c, { glass: 1, cloth: 1, glassRot: -4 * w, clothRot: 8 * w, bodyRot: 3, sy: 1 + 0.006 * Math.sin(c.t * 1.6), head: 4 + 1.5 * Math.sin(c.t * 0.9), lookY: 0.8, look: -0.2, aR: [30 + 3 * w, 122 + 6 * w], aL: [26 - 3 * w, 118 - 5 * w], smile: 0.05, brow: 0.05 }); },
    'lean-warn': (c) => { const e = env(c.lt, 0.45), s = Math.sin(c.t * 5); return bcm(c, { bodyRot: 4 + 12 * e, head: 4 * e + 1.5 * s * e, headX: 8 * e, brow: 0.7 * e, squint: 0.12 * e, mouth: (0.12 + 0.35 * Math.abs(s)) * e * (c.amp ? 1 : 0.6) + 0.5 * (c.amp || 0), smile: -0.2 * e, aR: [100 * e + 6 * (1 - e), 160 * e + 8 * (1 - e)], aL: [28 * e - 6 * (1 - e), 92 * e - 3 * (1 - e)], look: 0.4 * e, lookY: 0.2, fear: 0 }); },
    talk: (c) => { const a = c.amp || 0; return bcm(c, { sy: 1 + 0.006 * Math.sin(c.t * 1.6), bodyRot: 2, head: 2 * Math.sin(c.t * 1.3) - 1.5 * (c.ampS || 0), mouth: 0.08 + 0.8 * a, smile: 0.1, brow: 0.15 + 0.2 * (c.ampS || 0), aL: [-6, -3], aR: [14 + 16 * (c.ampS || 0), 30 + 40 * (c.ampS || 0)] }); },
  };
  BARKEEP.fade = BARKEEP.idle;

  // =============================================================== KUCHISAKE v4: Edo kimono actions (variant 2; most also work on variants 0/1)
  // `cover` 0..1 (cue param) brings the near sleeve/hand over the mouth. Angles: 0 = down, 90 = forward, 180 = up.
  const kcov = (c, r) => { const cv = clamp(c.p.cover || 0); if (cv > 0) { const a = r.aR || [5, 7]; r.aR = [lerp(a[0], -50, cv), lerp(a[1], 167, cv)]; r.scissors = 0; r.smile = (r.smile === undefined ? 0.3 : r.smile) * (1 - cv); } return r; };
  Object.keys(KUCHI).forEach((k) => { const f = KUCHI[k]; KUCHI[k] = (c) => kcov(c, f(c)); });
  const KA = (name, fn) => { KUCHI[name] = (c) => kcov(c, fn(c)); };
  KA('walk-slow', (c) => { const f = 2 * Math.PI * (c.p.speed || 0.55) * c.lt; return { bodyY: 1.8 * Math.abs(Math.sin(f)), bodyRot: 1, head: 5 + 1.5 * Math.sin(f * 0.5), hx: 2, lF: legPh(f, 0, 8, 9), lB: legPh(f + Math.PI, 0, 8, 9), aL: [-4 - 3 * Math.sin(f), -2], aR: [5 + 3 * Math.sin(f), 7], coat: 1, smile: 0.25, mask: 1, eyeW: 1 }; });
  KA('sleeve-sway', (c) => { const f = 2 * Math.PI * (c.p.speed || 0.7) * c.lt, w = Math.sin(f); return { bodyY: 2.4 * Math.abs(w), bodyRot: 1.5, head: 7 + 2 * Math.sin(f * 0.5), hx: 3, lF: legPh(f, 0, 9, 10), lB: legPh(f + Math.PI, 0, 9, 10), aL: [-10 - 14 * w, -8 - 10 * w], aR: [8 + 14 * w, 10 + 10 * w], coat: 1.5, smile: 0.3, hair: 3 * w }; });
  KA('look-mirror', (c) => { const e = env(c.lt, 0.5); return { head: 9 * e + 1.5 * Math.sin(c.t * 1.2), hx: 3 * e, bodyRot: 2 * e, smile: 0.3 + 0.35 * e, eye: 1 - 0.1 * e, look: 0.5 * e, aR: [30 + 10 * e, 118 + 24 * e + 3 * Math.sin(c.t * 1.6)], aL: [-4, -2], sy: 1 + 0.006 * Math.sin(c.t * 1.7), mouth: 0 }; });
  KA('recoil', (c) => { const e = EASE.outBack ? EASE.outBack(clamp(c.lt / 0.22)) : env(c.lt, 0.22), k = clamp(c.lt / 0.22); return { bodyRot: -15 * e, head: -9 * e, hx: -6 * e, shakeX: 2.2 * Math.sin(c.t * 36) * (1 - k * 0.5), eyeW: 1, eye: 1 + 0.1 * e, brow: 0.9 * e, smile: -0.6 * e, aR: [-30 * e + 5 * (1 - e), 150 * e + 7 * (1 - e)], aL: [34 * e - 4 * (1 - e), 60 * e - 2], coat: 3 * e, hair: -6 * e }; });
  KA('kneel-sob', (c) => { const e = env(c.lt, 0.45), s = Math.sin(c.t * 9); return { sy: 1 - 0.28 * e, bodyY: 92 * e + 1.5 * Math.abs(s) * e, bodyRot: 7 * e, head: 20 * e + 2 * s * e, hx: 5 * e, shakeY: 1.6 * Math.abs(s) * e, lF: [78 * e, -8 * e], lB: [64 * e, -12 * e], aR: [-50 * e + 5 * (1 - e), 167 * e + 7 * (1 - e)], aL: [26 * e - 4 * (1 - e), 70 * e - 2], smile: -0.7 * e, eye: 1 - 0.3 * e, brow: 1.1 * e, coat: 0.3, hair: 3 * Math.sin(c.t * 2) }; });
  KA('flinch-eyes', (c) => { const e = env(c.lt, 0.18); return { eye: 1 - 0.55 * e, brow: 1.2 * e, head: -5 * e, hx: -3 * e, bodyRot: -3 * e, shakeX: 0.6 * shiv(c.t) * e, smile: -0.5 * e, mouth: 0, look: 0.2 * e, sy: 1 + 0.004 * Math.sin(c.t * 3) }; });
  KA('sniff-recoil', (c) => { const e = env(c.lt, 0.2), s = Math.sin(c.t * 13); return { bodyRot: -9 * e, head: -8 * e + s * e, hx: -4 * e, shakeY: 1.8 * Math.abs(s) * e, eyeGlow: 0.5 * e, eyeW: 1.1, aR: [-50 * e + 5 * (1 - e), 167 * e + 7 * (1 - e)], coat: 2 * e, hair: -4 * e, mask: 1, aura: 0.6 + 0.3 * e, aL: [14 * e - 4, 26 * e - 2] }; });
  KA('lie', (c) => { const e = env(c.lt, 0.3); return { bodyRot: 84 * e, bodyY: 316 * e, head: 4 * e, sy: 1 + 0.01 * Math.sin(c.t * 1.9), aL: [10, 20], aR: [18, 30], smile: -0.3, eye: 1, brow: 0.3, lF: [4, 2], lB: [2, 0], coat: 0.2 }; });
  KA('cover-mouth', (c) => ({ head: 12 + 1.5 * Math.sin(c.t * 1.1), hx: 4, sy: 1 + 0.006 * Math.sin(c.t * 1.7), bodyY: 1.2 * Math.sin(c.t * 1.7), cover: 1, smile: -0.4, brow: 0.7, eye: 0.85, aR: [-50, 167], aL: [-4, -2], hair: 1 }));
  KUCHI['cover-mouth'] = (c) => { const r = KUCHI.idle(c); return Object.assign(r, { head: 12 + 1.5 * Math.sin(c.t * 1.1), hx: 4, aR: [-50, 167], brow: 0.7, eye: 0.85, smile: 0, scissors: 0 }); };

  // =============================================================== SILHOUETTES (ep kuchisake v4): samurai husband, Edo doctor, 1979 students. Faceless dark cut-outs, readable by `rim` light.
  function buildSil(kind, variant = 0) {
    const rig = newRig(), root = $('g'), lift = $('g', {}, root);
    const F0 = rgb(12, 9, 20), F1 = rgb(30, 23, 46), HI = rgb(118, 104, 150), PALE = rgb(226, 232, 244);
    const SAM = kind === 'samurai', DOC = kind === 'doctor', STU = kind === 'student', GIRL = STU && variant === 0;
    const body = joint(lift, 0, -320); rig.body = body; const B = body.c;
    const leg = (hx) => { const th = joint(B, hx, -320); const w0 = SAM ? 62 : DOC ? 46 : GIRL ? 22 : 30, w1 = SAM ? 60 : DOC ? 40 : GIRL ? 18 : 26; limb(th.c, [hx, -320], [hx, -170], w0, w1, F0); const sh = joint(th.c, hx, -170); limb(sh.c, [hx, -170], [hx, -18], w1, SAM ? 52 : 22, F0); ell(sh.c, hx + 10, -8, 28, 10, F0); return { th, sh }; };
    rig.lB = leg(-20); rig.lF = leg(22);
    const arm = (sx, near) => { const up = joint(B, sx, -500), W = SAM ? 36 : DOC ? 40 : 26; limb(up.c, [sx, -500], [sx, -382], W, W - 6, near ? F0 : F1); const fo = joint(up.c, sx, -382); limb(fo.c, [sx, -382], [sx, -272], W - 6, DOC ? 22 : 20, near ? F0 : F1); if (DOC) poly(fo.c, [[sx - 20, -390], [sx + 20, -390], [sx + 34, -250], [sx - 34, -250]], near ? F0 : F1); ell(fo.c, sx, -262, 14, 17, near ? F0 : F1); return { up, fo, sx }; };
    rig.aL = arm(-58, false);
    // torso + garments
    if (SAM) { poly(B, [[-66, -526], [66, -526], [58, -420], [56, -318], [-56, -318], [-58, -420]], F0); poly(B, [[-104, -534], [-56, -528], [-54, -462], [-108, -484]], F0); poly(B, [[104, -534], [56, -528], [54, -462], [108, -484]], F0); poly(B, [[-60, -372], [118, -340], [122, -332], [-60, -362]], F1); poly(B, [[104, -346], [128, -342], [128, -330], [104, -334]], F1); poly(B, [[-60, -360], [100, -332], [102, -326], [-60, -352]], F1, { opacity: 0.8 }); }
    else if (DOC) { poly(B, [[-60, -526], [60, -526], [66, -318], [-66, -318]], F0); poly(B, [[-60, -526], [-14, -526], [-10, -330], [-66, -318]], F1, { opacity: 0.55 }); poly(B, [[-40, -534], [-6, -534], [24, -440], [-4, -430]], F1); poly(B, [[-66, -430], [66, -430], [64, -392], [-64, -392]], F1); }
    else if (GIRL) { poly(B, [[-46, -520], [46, -520], [40, -380], [-40, -380]], F0); poly(B, [[-40, -380], [40, -380], [74, -230], [-74, -230]], F0); poly(B, [[-40, -526], [-8, -526], [0, -470], [-36, -480]], F1); poly(B, [[40, -526], [8, -526], [0, -470], [36, -480]], F1); poly(B, [[-44, -526], [44, -526], [60, -500], [0, -420], [-60, -500]], F1, { opacity: 0.6 }); poly(B, [[-18, -470], [18, -470], [8, -440], [-8, -440]], PALE, { opacity: 0.0 }); }
    else { poly(B, [[-52, -526], [52, -526], [50, -330], [-50, -330]], F0); poly(B, [[-20, -534], [20, -534], [20, -516], [-20, -516]], F1); }
    rig.aR = arm(58, true);
    // neck + head
    const hd = joint(B, 0, -520); rig.head = hd; const H = hd.c, hy = -584;
    poly(H, [[-14, -540], [14, -540], [16, -514], [-16, -514]], F0);
    if (DOC) { poly(H, [[-34, hy + 4], [-72, hy + 38], [-84, hy + 70], [-56, hy + 56], [-30, hy + 30]], F0); }   // oiled hair tied back
    ell(H, 0, hy, 40, 48, F0);
    if (SAM) { poly(H, [[-30, hy - 40], [-4, hy - 50], [18, hy - 44], [40, hy - 78], [48, hy - 66], [30, hy - 36]], F0); ell(H, 38, hy - 78, 9, 6, F0); }   // chonmage topknot
    if (DOC) { poly(H, [[-38, hy - 10], [-30, hy - 44], [0, hy - 56], [30, hy - 44], [38, hy - 10], [26, hy - 28], [0, hy - 36], [-26, hy - 28]], F1); rig.sheen = [0, 1, 2].map((i) => poly(H, [[-24 + i * 20, hy - 46 + i * 2], [-14 + i * 20, hy - 49 + i * 2], [-8 + i * 20, hy - 34], [-18 + i * 20, hy - 32]], HI, { opacity: 0 })); }
    if (STU) { if (GIRL) { poly(H, [[-46, hy - 10], [-38, hy - 44], [0, hy - 58], [38, hy - 44], [46, hy - 10], [48, hy + 40], [34, hy + 38], [30, hy - 6], [0, hy - 30], [-30, hy - 6], [-34, hy + 38], [-48, hy + 40]], F1); } else { poly(H, [[-42, hy - 6], [-34, hy - 46], [0, hy - 56], [34, hy - 46], [42, hy - 6], [30, hy - 26], [0, hy - 36], [-30, hy - 26]], F1); } }
    // cold face (husband close-up): two pale slits + thin smirk, driven by P.face
    rig.eyesF = [-1, 1].map((s) => poly(H, [[s * 10, hy - 4], [s * 28, hy - 8], [s * 30, hy - 3], [s * 12, hy + 1]], PALE, { opacity: 0 }));
    rig.smirk = poly(H, [[-18, hy + 28], [10, hy + 30], [22, hy + 20], [24, hy + 24], [10, hy + 36], [-18, hy + 32]], PALE, { opacity: 0 });
    rig.rim = $('g', {}, H);
    rig.mk = {}; const mkr = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); };
    mkr('head', H, 0, hy); mkr('eye', H, 0, hy - 4); mkr('mouth', H, 0, hy + 28); mkr('hand', rig.aR.fo.c, 58, -262); mkr('body', B, 0, -430);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, hx: 0, aL: [-4, -2], aR: [4, 6], lF: [0, 0], lB: [0, 0], face: 0, sheen: 0 };
    rig.apply = (P, t) => {
      body.set(P.bodyRot, P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY);
      for (const [L, a] of [[rig.lF, P.lF], [rig.lB, P.lB]]) { L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      for (const [A, a] of [[rig.aL, P.aL], [rig.aR, P.aR]]) { A.up.set(-a[0]); A.fo.set(-(a[1] - a[0])); }
      hd.set(P.head + 0.4 * Math.sin(t * 1.1), 1, 1, P.hx, 0);
      rig.eyesF.forEach((e) => e.setAttribute('opacity', f2(clamp(P.face)))); rig.smirk.setAttribute('opacity', f2(clamp(P.face) * clamp(P.smirk === undefined ? 1 : P.smirk)));
      if (rig.sheen) rig.sheen.forEach((e, i) => e.setAttribute('opacity', f2(clamp(P.sheen) * (0.55 + 0.45 * Math.sin(t * 1.5 + i * 2)))));
    };
    return rig;
  }
  const silBase = (c, o) => Object.assign({ sy: 1 + 0.007 * Math.sin(c.t * 1.7), bodyY: 1.4 * Math.sin(c.t * 1.7), head: 1.2 * Math.sin(c.t * 0.8), face: c.p.face || 0, sheen: c.p.sheen === undefined ? 1 : c.p.sheen }, o);
  const SIL_WALK = (amp) => (c) => { const f = 2 * Math.PI * (c.p.speed || 0.6) * c.lt; return silBase(c, { bodyY: 2.4 * Math.abs(Math.sin(f)), bodyRot: 1.5, lF: legPh(f, 0, amp, amp + 2), lB: legPh(f + Math.PI, 0, amp, amp + 2), aL: [-6 * Math.sin(f) - 4, -2], aR: [6 * Math.sin(f) + 4, 6], head: 2 }); };
  const SAMURAI = {
    idle: (c) => silBase(c, { aL: [-4, -2], aR: [18, 40], bodyRot: 1 }),
    walk: SIL_WALK(11), 'walk-away': SIL_WALK(11),
    'raise-hand-shadow': (c) => { const e = env(c.lt, 0.35); return silBase(c, { aR: [18 + 140 * e, 40 + 130 * e], aL: [-4, -2], bodyRot: 4 * e, head: -4 * e, face: c.p.face || 0, shakeX: 0.4 * shiv(c.t) * e }); },
    smirk: (c) => silBase(c, { aL: [-4, -2], aR: [18, 40], head: -6, face: 1, smirk: 1, bodyRot: 2 }),
    talk: (c) => silBase(c, { aL: [-4, -2], aR: [18, 40], head: -3 * (c.ampS || 0) }),
  };
  const DOCTOR = {
    idle: (c) => silBase(c, { aL: [8, 30], aR: [10, 36], bodyRot: 3 }),
    walk: SIL_WALK(9),
    'lean-over': (c) => { const e = env(c.lt, 0.6); return silBase(c, { bodyRot: 24 * e + 1.5 * Math.sin(c.t * 1.4), head: 14 * e, hx: 6 * e, aR: [60 * e + 10, 96 * e + 36], aL: [44 * e + 8, 80 * e + 30], lF: [8 * e, 0], lB: [-6 * e, 0], sheen: c.p.sheen === undefined ? 1 : c.p.sheen }); },
    scoop: (c) => { const s = Math.sin(c.t * 4.5); return silBase(c, { bodyRot: 10, head: 12, aR: [52 + 8 * s, 118 + 14 * s], aL: [30, 70], sheen: c.p.sheen === undefined ? 1 : c.p.sheen }); },
  };
  const STUDENT = {
    idle: (c) => silBase(c, { aL: [-4, -2], aR: [4, 6] }),
    walk: SIL_WALK(14),
    huddle: (c) => { const e = env(c.lt, 0.4), s = Math.sin(c.t * 2.2); return silBase(c, { bodyRot: 12 * e, head: 10 * e + 2 * s * e, hx: 5 * e, aL: [30 * e - 4, 90 * e - 2], aR: [40 * e + 4, 120 * e + 6] }); },
    whisper: (c) => { const e = env(c.lt, 0.3), s = Math.sin(c.t * 5); return silBase(c, { bodyRot: -8 * e, head: -14 * e + 1.5 * s * e, hx: -6 * e, aR: [110 * e + 4, 170 * e + 6], aL: [-4, -2] }); },
    'look-door': (c) => { const e = env(c.lt, 0.4); return silBase(c, { head: -12 * e, hx: -5 * e, bodyRot: -4 * e, shakeX: 0.3 * shiv(c.t) * e }); },
  };
  [SAMURAI, DOCTOR, STUDENT].forEach((T) => { T.fade = T.idle; });

  // =============================================================== ZEUS-METIS CAST (ep zeus-metis): zeus, zeus-shadow, metis, cronus, athena, hephaestus
  // Flat vector, no outlines. Dark-side tells are done by `aura`/`dark`, `belly`, `eyeCold`, and the wall shadow (see episodes/zeus-metis/art-direction.md). Units = Thor px, feet at y=0, head top ~ -630.
  // v3 (Cong 3 fix): 4 earth-fired tones only: black #1a1210, earth orange #b5532a, cream #e8d3b0, vermilion #7a1f12 (+ shade steps of those). Dark 3.5 px glaze outline + cream incised lines (see zS / zInc).
  const ZK = '#1a1210', ZO = '#b5532a', ZC = '#e8d3b0', ZV = '#7a1f12';
  const ZM = {
    skin: '#b5532a', skinD: '#8f3f20', hair: '#1a1210', hairD: '#2e1f1a', chiton: '#e8d3b0', chitonD: '#c4a77c', him: '#7a1f12', himD: '#4d130b', himL: '#9a3220', gold: '#b5532a',
    bolt: '#e8d3b0', boltG: '#b5532a', indigo: '#d9602e', star: '#e8d3b0', silver: '#e8d3b0', wall: '#1a1210', leather: '#1a1210',
    mSkin: '#e8d3b0', mSkinD: '#c4a77c', mDress: '#1a1210', mDressD: '#0f0907', mHair: '#1a1210', mShawl: '#7a1f12',
    bronze: '#b5532a', bronzeD: '#7a1f12', bronzeL: '#e8d3b0', plume: '#1a1210', plumeL: '#4d130b',
    sF0: '#1a1210', sF1: '#2a1c18', cF0: '#1a1210', cF1: '#2a1a18', cF2: '#3a2420', ember: '#c2340f', emberL: '#d9602e', emberC: '#e8a060',
  };
  // stroked primitives: dark outline on every opaque body part (shading overlays with opacity < 1 stay unstroked). limb = dark under-limb + fill limb (no joint arcs).
  const zS = (sw) => { const st = (e, w) => { e.setAttribute('stroke', ZK); e.setAttribute('stroke-width', f2(w)); e.setAttribute('stroke-linejoin', 'round'); return e; };
    return {
      poly: (p, pts, fill, extra) => { const e = poly(p, pts, fill, extra); return (extra && extra.opacity < 1) ? e : st(e, sw); },
      ell: (p, cx, cy, rx, ry, fill, extra) => { const e = ell(p, cx, cy, rx, ry, fill, extra); return (extra && extra.opacity < 1) ? e : st(e, Math.min(sw, 0.4 * Math.min(rx, ry))); },
      limb: (p, a, b, w0, w1, fill) => { if (fill !== ZK) limb(p, a, b, w0 + 2 * sw, w1 + 2 * sw, ZK); limb(p, a, b, w0, w1, fill); },
    }; };
  const Z35 = zS(3.5), Z15 = zS(1.6);
  // cream incised line (black-figure engraving). Hidden by sil (silhouette stays solid). rig.incs is refreshed in the wrapped apply.
  function zInc(rig, p, pts, w, col, closed) { const e = $(closed ? 'polygon' : 'polyline', { points: zmPts(pts), fill: 'none', stroke: col || ZC, 'stroke-width': w || 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.92 }, p); (rig.incs = rig.incs || []).push(e); return e; }
  function zIncQ(rig, p, d, w, col) { const e = $('path', { d, fill: 'none', stroke: col || ZC, 'stroke-width': w || 1.8, 'stroke-linecap': 'round', opacity: 0.92 }, p); (rig.incs = rig.incs || []).push(e); return e; }
  const zWrap = (rig) => { const ap = rig.apply; rig.apply = (P, t) => { ap(P, t); const o = f2(0.92 * (1 - clamp((rig.sil || 0) * 1.4))); (rig.incs || []).forEach((e) => e.setAttribute('opacity', o)); }; };
  const zmMkr = (rig) => { rig.mk = {}; return (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); }; };
  const zmStops = (st, d) => { const x = clamp(d) * (st.length - 1), i = Math.min(st.length - 2, Math.floor(x)); return G.mixc(st[i], st[i + 1], x - i); };
  const zmMixA = (a, b, w) => [lerp(a[0], b[0], w), lerp(a[1], b[1], w)];
  const zmPts = (a) => a.map((q) => f2(q[0]) + ',' + f2(q[1])).join(' ');
  const zmMir = (a) => a.map((q) => [-q[0], q[1]]).reverse();
  const zmLeg = (par, hx, y0, y1, y2, w0, w1, w2, col, shoe) => {
    const th = joint(par, hx, y0); Z35.limb(th.c, [hx, y0], [hx, y1], w0, w1, col); const sh = joint(th.c, hx, y1); Z35.limb(sh.c, [hx, y1], [hx, y2], w1, w2, col);
    if (shoe) {Z35.poly(sh.c, [[hx - 15, -20], [hx + 15, -20], [hx + 48, -6], [hx + 48, 2], [hx - 16, 2]], shoe);Z35.poly(sh.c, [[hx - 18, -40], [hx + 18, -40], [hx + 18, -34], [hx - 18, -34]], ZM.gold); } else Z35.ell(sh.c, hx + 12, -6, 26, 9, col);
    return { th, sh };
  };
  const zmArm = (par, sx, sy, L1, L2, w0, w1, w2, cUp, cFo, cHand, hr, sleeve) => {
    const up = joint(par, sx, sy); Z35.limb(up.c, [sx, sy], [sx, sy + L1], w0, w1, cUp); const fo = joint(up.c, sx, sy + L1); Z35.limb(fo.c, [sx, sy + L1], [sx, sy + L1 + L2], w1, w2, cFo);
    const hy = sy + L1 + L2 + hr * 0.6; Z35.ell(fo.c, sx, hy, hr, hr * 1.18, cHand); if (sleeve) Z35.ell(up.c, sx, sy + 10, w0 * 0.58, w0 * 0.55, sleeve);
    return { up, fo, sx, sy, hy };
  };
  // eyes + brows + lower-lid: o = {ox,dx,y,ew,eh,ir,white,iris,pupil,lid,brow,bt,bw,bgap,lk}
  function zmEyes(Hc, o) {
    const E = [];
    for (const s of [-1, 1]) {
      const cx = o.ox + s * o.dx, cy = o.y, e = joint(Hc, cx, cy), ewS = o.ew * (s < 0 && o.farK ? o.farK : 1), ehS = o.eh * (s < 0 && o.farK ? 0.92 : 1);
      const halo = $('circle', { cx, cy, r: ewS * 2.2, fill: ZC, opacity: 0 }, Hc);
      // almond eye (pointed corners, cream white, black glaze edge), iris+pupil kept inside the lens
      const wh = $('path', { d: `M${f2(cx - ewS)} ${f2(cy)} Q${f2(cx)} ${f2(cy - ehS * 1.9)} ${f2(cx + ewS)} ${f2(cy)} Q${f2(cx)} ${f2(cy + ehS * 1.9)} ${f2(cx - ewS)} ${f2(cy)}Z`, fill: o.white, stroke: ZK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, e.c); G.reg(wh, o.white);
      const iy = Math.min(o.ir * 1.05, ehS * 0.92), ir = ell(e.c, cx + 2, cy, o.ir, iy, o.iris), pu = ell(e.c, cx + 2, cy, o.ir * 0.55, iy * 0.62, o.pupil), gl = ell(e.c, cx - 0.5, cy - o.ir * 0.3, 1.3, 1.3, ZC);
      const lid = ell(Hc, cx, cy + ehS * 0.95, ewS * 1.18, 0.01, o.lid);
      const bj = joint(Hc, cx, cy - ehS - o.bgap); const bw = o.bw;
      poly(bj.c, [[cx - bw, cy - ehS - o.bgap - o.bt * 0.4], [cx + bw, cy - ehS - o.bgap - o.bt * 0.4], [cx + bw * 0.86, cy - ehS - o.bgap + o.bt * 0.7], [cx - bw * 0.86, cy - ehS - o.bgap + o.bt * 0.7]], o.brow);
      E.push({ s, cx, cy, e, wh, ir, pu, gl, lid, bj, halo });
    }
    return E;
  }
  function zmEyesApply(E, o, P, t, per) {
    const bl = P.eye * (1 - blink(t, per)), cold = clamp(P.eyeCold), ew = clamp(P.eyeWhite), fe = clamp(P.fear), pn = clamp(P.pain), wy = clamp(P.wary || 0);
    E.forEach((q) => {
      q.e.set(0, 1 + 0.06 * fe, Math.max(0.08, bl * (1 + 0.16 * fe + 0.1 * ew - 0.12 * pn - 0.12 * cold)));
      const lk = P.look * o.lk + (wy ? wy * o.lk * 0.9 : 0), lkY = (P.lookY || 0) * o.lk * 0.5;
      q.ir.setAttribute('cx', f2(q.cx + 2 + lk)); q.pu.setAttribute('cx', f2(q.cx + 2 + lk)); q.gl.setAttribute('cx', f2(q.cx - 0.5 + lk)); q.ir.setAttribute('cy', f2(q.cy + lkY)); q.pu.setAttribute('cy', f2(q.cy + lkY)); q.gl.setAttribute('cy', f2(q.cy - o.ir * 0.42 + lkY));
      q.ir.setAttribute('opacity', f2(1 - ew)); q.pu.setAttribute('opacity', f2(1 - ew)); q.gl.setAttribute('opacity', f2(1 - ew)); q.halo.setAttribute('opacity', f2(ew * 0.55));
      q.lid.setAttribute('ry', f2(Math.max(0.01, o.eh * (0.78 * cold + 0.2 * pn)))); q.lid.setAttribute('cy', f2(q.cy + o.eh * 0.95 - o.eh * 0.2 * cold));
      const br = clamp(P.brow, -1, 1) * (1 - 0.92 * cold);
      q.bj.set(-q.s * (12 * br - 16 * fe - 15 * pn - 5 * wy * (q.s > 0 ? 1 : -0.4)), 1, 1, 0, 3 * br - 6 * fe + 3 * pn - 2 * (q.s > 0 ? wy : 0));
    });
  }
  // mouth: dynamic lens/cavity path. open 0..1.2, smile -1..1, sq (square shout) 0..1
  function zmMouth(Hc, cx, cy, w, col) { const el = $('path', { fill: col }, Hc); G.reg(el, col); return { el, cx, cy, w }; }
  function zmMouthApply(m, open, smile, sq) {
    const o = clamp(open, 0, 1.4), s = smile, w = m.w * (1 - 0.18 * o + 0.1 * Math.max(0, s)) * (1 - 0.2 * sq), y = m.cy, cl = y - s * 6 - o * 1;
    let d;
    if (sq > 0.2) { const h = 4 + 20 * o + 8 * sq; d = `M${f2(m.cx - w)} ${f2(y - 3)} L${f2(m.cx + w)} ${f2(y - 3)} L${f2(m.cx + w * 0.88)} ${f2(y + h)} L${f2(m.cx - w * 0.88)} ${f2(y + h)}Z`; } else
      d = `M${f2(m.cx - w)} ${f2(cl)} Q${f2(m.cx)} ${f2(y + s * 8 - o * 3)} ${f2(m.cx + w)} ${f2(cl)} Q${f2(m.cx)} ${f2(y + s * 10 + 2.2 + o * 24)} ${f2(m.cx - w)} ${f2(cl)}Z`;
    m.el.setAttribute('d', d);
  }
  // star-spike flame aura (flat, 3 layers). dark 0..1: gold -> white -> lavender -> sick purple (never raw rgb gold->purple)
  function zmAura(parent, cx, cy) {
    const L = [{ k: 1, op: 0.15, st: ['#ffd45a', '#fff3c4', '#c8b8ff', '#8a3cff'] }, { k: 0.78, op: 0.22, st: ['#ffe27a', '#fff3c4', '#b9a6ff', '#6a2ccf'] }, { k: 0.54, op: 0.34, st: ['#fff3c4', '#fff8e0', '#d8caff', '#4b1a7a'] }];
    L.forEach((l, i) => { l.el = $('polygon', { fill: l.st[0], opacity: 0, points: '0,0' }, parent); l.sd = i * 3.7 + 1; });
    return { L, cx, cy, set(size, dark, t, boost) {
      L.forEach((l, i) => { const R = 210 * size * l.k, n = 11; const pts = [];
        for (let j = 0; j < n * 2; j++) { const a = j * Math.PI / n + t * 0.08 * (i % 2 ? -1 : 1) + i, rr = (j % 2 ? 0.74 : 1.0) * (1 + 0.14 * snoise(t * 1.3 + j * 0.61, l.sd)); pts.push([cx + Math.cos(a) * R * rr * 0.92, cy + Math.sin(a) * R * rr * 1.18 - R * 0.1 * (Math.sin(a) < 0 ? 1 : 0)]); }
        l.el.setAttribute('points', zmPts(pts)); l.el.setAttribute('fill', zmStops(l.st, dark)); l.el.setAttribute('opacity', f2(size > 0.02 ? clamp(l.op * (1 + (boost || 0)) * (0.9 + 0.1 * Math.sin(t * 2.1 + i))) : 0));
      });
    } };
  }
  const zmBeat = (t) => { const x = (t * 1.25) % 1; return Math.pow(Math.max(0, Math.sin(x * Math.PI * 2)), 3) * 0.7 + Math.pow(Math.max(0, Math.sin((x - 0.18) * Math.PI * 2)), 3) * 0.35; };

  // ---------------------------------------------------------------- ZEUS
  function buildZeus(variant = 0) {
    const poly = Z35.poly, ell = Z35.ell, limb = Z35.limb; 
    const rig = newRig(), root = $('g'), mk = zmMkr(rig);
    const aur = zmAura(root, 0, -330); rig.aura = aur;
    const lift = $('g', {}, root);
    const body = joint(lift, 0, -300); rig.body = body; const B = body.c;
    rig.cloak = $('path', { fill: ZM.himD }, B); G.reg(rig.cloak, ZM.himD); rig.cloak2 = $('path', { fill: ZM.him }, B); G.reg(rig.cloak2, ZM.him);
    rig.lB = zmLeg(B, -28, -300, -152, -12, 46, 38, 30, ZM.skinD, ZM.leather); rig.lF = zmLeg(B, 28, -300, -152, -12, 48, 40, 32, ZM.skin, ZM.leather);
    // chiton skirt + hem
    poly(B, [[-64, -336], [64, -336], [88, -112], [44, -86], [0, -104], [-46, -82], [-90, -114]], ZM.chiton); poly(B, [[-64, -336], [-8, -336], [-6, -100], [-46, -82], [-90, -114]], ZM.chitonD, { opacity: 0.55 });
    for (const x of [-52, -22, 20, 52]) poly(B, [[x - 5, -300], [x + 5, -300], [x + 12, -100], [x - 12, -100]], ZM.chitonD, { opacity: 0.5 });
    poly(B, [[-89, -128], [87, -128], [88, -112], [-90, -114]], ZM.gold); for (let x = -80; x < 80; x += 24) poly(B, [[x, -140], [x + 12, -140], [x + 12, -128], [x, -128]], ZM.gold);
    // torso: inverted trapezoid (shoulders wide) + himation sash across
    poly(B, [[-100, -506], [100, -506], [106, -470], [62, -320], [-62, -320], [-106, -470]], ZM.chiton); poly(B, [[-100, -506], [-30, -506], [-26, -320], [-62, -320], [-106, -470]], ZM.chitonD, { opacity: 0.5 });
    rig.belly = $('g', { opacity: 0 }, B); $('ellipse', { cx: 14, cy: -358, rx: 50, ry: 42, fill: ZM.indigo, opacity: 0.32 }, rig.belly);
    for (const d of ['M-16 -392 Q16 -374 -4 -350', 'M2 -398 Q38 -372 24 -338', 'M-20 -364 Q6 -352 -2 -330']) $('path', { d, stroke: ZM.indigo, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, rig.belly);
    [[-8, -380], [14, -388], [30, -368], [4, -348], [22, -334], [-10, -352]].forEach(([x, y]) => $('circle', { cx: x, cy: y, r: 3.4, fill: ZM.star }, rig.belly));
    poly(B, [[-104, -504], [-30, -514], [42, -446], [76, -400], [40, -388], [-34, -430], [-98, -420]], ZM.him); poly(B, [[-104, -504], [-60, -508], [-8, -450], [-60, -440]], ZM.himL, { opacity: 0.6 });
    poly(B, [[-98, -420], [-34, -430], [40, -388], [36, -380], [-34, -421], [-98, -411]], ZM.gold);
    poly(B, [[-108, -470], [-62, -446], [-80, -296], [-124, -330]], ZM.himD); poly(B, [[-110, -470], [-98, -464], [-110, -330], [-124, -330]], ZM.him, { opacity: 0.6 });
    poly(B, [[-62, -346], [62, -346], [64, -322], [-64, -322]], ZM.gold); ell(B, 0, -334, 9, 9, ZM.skin);
    // shoulders: angular deltoid caps (not balls) with fold lines, gold clasp pins and a thin warm rim
    for (const s of [-1, 1]) { const q = (a) => a.map((p) => [p[0] * s, p[1]]);
      poly(B, q([[84, -518], [124, -504], [130, -466], [108, -446], [78, -468]]), ZM.chiton); poly(B, q([[84, -518], [104, -512], [100, -450], [78, -468]]), ZM.chitonD, { opacity: s < 0 ? 0.55 : 0.3 });
      poly(B, q([[96, -506], [116, -500], [122, -470], [104, -462]]), ZM.chitonD, { opacity: 0.35 }); ell(B, s * 92, -498, 6.5, 6.5, ZM.gold); ell(B, s * 92, -498, 2.6, 2.6, ZM.himD);
      if (s > 0) $('polyline', { points: zmPts(q([[84, -520], [124, -506], [131, -466]])), fill: 'none', stroke: '#ffe9a0', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.6 }, B); }
    poly(B, [[-10, -500], [10, -500], [8, -470], [-8, -470]], ZM.skinD, { opacity: 0.0 }); poly(B, [[-60, -496], [-14, -480], [-18, -452], [-62, -466]], ZM.chitonD, { opacity: 0.25 }); poly(B, [[14, -480], [60, -496], [62, -466], [18, -452]], ZM.chiton, { opacity: 0.55 });
    poly(B, [[-18, -520], [18, -520], [22, -496], [-22, -496]], ZM.skinD);
    // head
    const hd = joint(B, 0, -510); rig.head = hd; const Hc = hd.c;
    rig.hairB = joint(Hc, 0, -560);
    const mane = [[0, -644], [40, -636], [66, -606], [80, -574], [94, -548], [84, -532], [98, -508], [84, -490], [88, -458]]; 
    poly(rig.hairB.c, mane.concat([[70, -470], [-70, -470]], zmMir(mane.slice(1, -1))), ZM.hairD);
    poly(rig.hairB.c, [[0, -636], [36, -628], [58, -602], [70, -572], [80, -540], [-80, -540], [-70, -572], [-58, -602], [-36, -628]], ZM.hair);
    poly(Hc, [[-6, -520], [6, -520], [8, -500], [-8, -500]], ZM.skinD);
    ell(Hc, 0, -572, 39, 45, ZM.skin); poly(Hc, [[-36, -590], [-10, -530], [-36, -540]], ZM.skinD, { opacity: 0.35 });
    poly(Hc, [[2, -586], [12, -558], [4, -552], [-2, -560]], ZM.skinD); ell(Hc, 0, -544, 18, 6.5, ZM.skinD);
    const EO = { ox: 3, dx: 17, y: -580, ew: 12.5, eh: 5.6, ir: 4.8, white: ZC, iris: ZV, pupil: ZK, lid: ZM.skinD, brow: ZK, bt: 8, bw: 17, bgap: 4, lk: 4 }; rig.EO = EO;
    rig.eyes = zmEyes(Hc, EO);
    rig.cav = $('path', { fill: '#07040c', opacity: 0 }, Hc); rig.tongue = ell(Hc, 0, -536, 14, 5, '#5a1f33', { opacity: 0 }); rig.teeth = poly(Hc, [[-22, -551], [22, -551], [20, -543], [-20, -543]], '#e8e0cc', { opacity: 0 }); rig.suck = $('ellipse', { cx: 0, cy: -520, rx: 18, ry: 12, fill: ZM.silver, opacity: 0 }, Hc);
    rig.jaw = joint(Hc, 0, -548); const J = rig.jaw.c;
    poly(J, [[-50, -548], [-17, -548], [-9, -535], [9, -535], [17, -548], [50, -548], [66, -520], [78, -470], [66, -440], [74, -412], [46, -424], [40, -384], [18, -406], [0, -362], [-18, -406], [-40, -384], [-46, -424], [-74, -412], [-66, -440], [-78, -470], [-66, -520]], ZM.hair);
    rig.jrim = $('polyline', { points: zmPts([[50, -548], [66, -520], [78, -470], [66, -440], [74, -412], [46, -424], [40, -384], [18, -406], [0, -362], [-18, -406], [-40, -384], [-46, -424], [-74, -412], [-66, -440], [-78, -470], [-66, -520], [-50, -548]]), fill: 'none', stroke: ZC, 'stroke-width': 4, 'stroke-linejoin': 'round', opacity: 0 }, J);
    poly(J, [[-44, -540], [-34, -470], [-52, -420], [-34, -440], [-22, -400], [-16, -470]], ZM.hairD, { opacity: 0.8 }); poly(J, [[44, -540], [34, -470], [52, -420], [34, -440], [22, -400], [16, -470]], ZM.hairD, { opacity: 0.8 });
    poly(J, [[-8, -520], [8, -520], [10, -440], [0, -380], [-10, -440]], ZM.hairD, { opacity: 0.55 });
    poly(Hc, [[-46, -594], [-34, -586], [-30, -558], [-18, -548], [-22, -528], [-46, -520], [-54, -562]], ZM.hair); poly(Hc, [[46, -594], [34, -586], [30, -558], [18, -548], [22, -528], [46, -520], [54, -562]], ZM.hair);
    poly(Hc, [[-46, -556], [-10, -562], [0, -555], [10, -562], [46, -556], [30, -538], [8, -546], [0, -545], [-8, -546], [-30, -538]], ZM.hair);
    rig.smile = $('path', { stroke: ZC, 'stroke-width': 3.4, fill: 'none', 'stroke-linecap': 'round' }, Hc);
    poly(Hc, [[-46, -602], [-34, -626], [-14, -614], [4, -630], [22, -614], [40, -624], [48, -600], [38, -592], [0, -604], [-36, -592]], ZM.hair);
    // v3 face + incised lines: forehead creases, brow-ridge, crow's feet, nasolabial folds, philtrum + moustache, cream engraving on beard / mane / drapery
    for (const [y, w] of [[-606, 24], [-598, 20]]) zInc(rig, Hc, [[-w, y], [-w / 3, y - 2], [w / 3, y - 2], [w, y]], 2.4, ZK);
    zInc(rig, Hc, [[-30, -586], [-16, -594], [4, -594], [20, -588]], 2.6, ZK); zInc(rig, Hc, [[-22, -566], [-14, -560], [-6, -562]], 2, ZK); zInc(rig, Hc, [[20, -566], [28, -560], [34, -566]], 2, ZK);
    zInc(rig, Hc, [[-25, -565], [-31, -556], [-30, -546]], 2.4, ZK); zInc(rig, Hc, [[27, -565], [33, -556], [32, -546]], 2.4, ZK); zInc(rig, Hc, [[-12, -556], [-16, -550]], 2, ZK); zInc(rig, Hc, [[16, -556], [20, -550]], 2, ZK);
    zInc(rig, Hc, [[-32, -588], [-38, -574]], 1.6, ZK); zInc(rig, Hc, [[34, -588], [40, -574]], 1.6, ZK);
    for (const k of [-48, -24, 0, 24, 48]) { const m = Math.abs(k); poly(J, [[k * 1.1 - 9, -532], [k * 1.1 + 9, -532], [k * 0.85 + 7, -440 - m * 0.2], [k * 0.5, -386 - m * 0.4], [k * 0.7 - 8, -440 - m * 0.2]], ZV, { opacity: 0.6 }); }
    for (const k of [-54, -42, -30, -18, -6, 6, 18, 30, 42, 54]) { const m = Math.abs(k); zInc(rig, J, [[k * 1.15, -538], [k * 1.1 + (k > 0 ? 3 : -3), -478 - m * 0.2], [k * 0.8, -420 - m * 0.4], [k * 0.55, -372 - m * 0.55]], 2.8); }
    for (const k of [-36, -12, 12, 36]) zInc(rig, J, [[k * 1.05, -526], [k * 1.2 + (k > 0 ? 4 : -4), -470], [k * 0.9, -410]], 2.4, ZO);
    zInc(rig, J, [[50, -546], [66, -520], [78, -470], [66, -440], [74, -412], [46, -424], [40, -384], [18, -406]], 3.4, ZO); zInc(rig, J, [[-50, -546], [-66, -520], [-78, -470], [-66, -440]], 2.4, ZO);
    for (const k of [-24, -12, 12, 24]) zInc(rig, Hc, [[k * 0.4, -556], [k * 1.3, -551], [k * 2, -544]], 1.6);
    for (const x of [-64, -44, -22, 22, 44, 64]) zInc(rig, rig.hairB.c, [[x * 0.8, -630 + Math.abs(x) * 0.25], [x * 1.05, -586], [x * 1.12, -540]], 1.5);
    for (const x of [-34, -10, 14, 36]) zInc(rig, B, [[x, -330], [x * 1.1, -250], [x * 1.3, -190], [x * 1.4, -120]], 1.6, ZK);
    zInc(rig, B, [[-90, -480], [-60, -450], [-8, -420]], 1.6); zInc(rig, B, [[-60, -500], [-20, -470], [30, -428]], 1.6); zInc(rig, B, [[-110, -440], [-100, -380], [-112, -330]], 1.6);
    // arms (in front of the head so hands can reach the temples)
    rig.aL = zmArm(B, -98, -492, 100, 96, 40, 34, 28, ZM.skinD, ZM.skinD, ZM.skinD, 15, ZM.him); rig.aR = zmArm(B, 98, -492, 100, 96, 42, 36, 30, ZM.skin, ZM.skin, ZM.skin, 16, ZM.him);
    poly(rig.aR.up.c, [[78, -440], [118, -440], [118, -430], [78, -430]], ZM.gold); poly(rig.aL.up.c, [[-118, -440], [-78, -440], [-78, -430], [-118, -430]], ZM.gold);
    const bx = rig.aR.sx, by = rig.aR.hy; rig.boltJ = joint(rig.aR.fo.c, bx, by); const zz = [[0, -4], [22, 90], [-18, 104], [16, 204], [-4, 218], [12, 272]];
    rig.boltG = $('g', {}, rig.boltJ.c); rig.boltGl = $('circle', { cx: bx, cy: by + 130, r: 62, fill: ZM.boltG, opacity: 0 }, rig.boltG);
    $('polyline', { points: zmPts(zz.map((q) => [bx + q[0], by + q[1]])), fill: 'none', stroke: ZM.boltG, 'stroke-width': 22, 'stroke-linejoin': 'miter', opacity: 0.55 }, rig.boltG);
    $('polyline', { points: zmPts(zz.map((q) => [bx + q[0], by + q[1]])), fill: 'none', stroke: ZM.bolt, 'stroke-width': 9, 'stroke-linejoin': 'miter' }, rig.boltG);
    const cx0 = rig.aL.sx, cy0 = rig.aL.hy; rig.cupJ = joint(rig.aL.fo.c, cx0, cy0); rig.cupG = $('g', { opacity: 0 }, rig.cupJ.c); const CG = rig.cupG;
    $('rect', { x: cx0 - 4, y: cy0 - 34, width: 8, height: 30, fill: '#e8b84a' }, CG); $('polygon', { points: zmPts([[cx0 - 44, cy0 - 60], [cx0 + 44, cy0 - 60], [cx0 + 30, cy0 - 36], [cx0 - 30, cy0 - 36]]), fill: '#e8b84a' }, CG); $('ellipse', { cx: cx0, cy: cy0 - 60, rx: 42, ry: 6, fill: '#4a1f3a' }, CG); $('polygon', { points: zmPts([[cx0 - 44, cy0 - 60], [cx0 - 62, cy0 - 56], [cx0 - 44, cy0 - 50]]), fill: '#a87c24' }, CG); $('polygon', { points: zmPts([[cx0 + 44, cy0 - 60], [cx0 + 62, cy0 - 56], [cx0 + 44, cy0 - 50]]), fill: '#a87c24' }, CG);
    mk('head', Hc, 0, -572); mk('eye', Hc, 4, -580); mk('mouth', Hc, 0, -545); mk('hand', rig.aR.fo.c, bx, by); mk('handL', rig.aL.fo.c, cx0, cy0); mk('belly', B, 14, -360); mk('body', B, 0, -400); mk('bolt', rig.boltJ.c, bx + 12, by + 262);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, hx: 0, aL: [-8, -6], aR: [10, 14], lF: [2, 0], lB: [-2, 0], jaw: 0.04, talk: 0, smile: 0, brow: 0, fear: 0, pain: 0, eyeCold: 0, eyeWhite: 0, look: 0, lookY: 0, eye: 1, belly: 0, aura: 0.7, dark: 0.1, bolt: variant ? 0 : 1, boltGlow: 0.3, boltAng: 180, cup: variant ? 1 : 0, hair: 0, beard: 0, cloak: 1, suck: 0, wary: 0 };
    rig.apply = (P, t) => {
      const pn = clamp(P.pain), sh = shiv(t);
      body.set(P.bodyRot + 3 * pn, P.sx, P.sy * (1 - 0.03 * pn), P.shakeX + 0.6 * sh * pn, P.bodyY + 9 * pn + P.shakeY);
      for (const [L, a] of [[rig.lF, P.lF], [rig.lB, P.lB]]) { L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      const aR = zmMixA(P.aR, [150, 262], pn), aL = zmMixA(P.aL, [-150, -262], pn);
      for (const [A, a] of [[rig.aR, aR], [rig.aL, aL]]) { A.up.set(-a[0]); A.fo.set(-(a[1] - a[0])); }
      hd.set(P.head + 9 * pn + 0.6 * Math.sin(t * 1.3), 1, 1, P.hx, 4 * pn); rig.hairB.set(P.hair + 1.4 * Math.sin(t * 1.4 + 1));
      // jaw: normal 0..1, abnormal 1..2 only when the rig is a silhouette (sil > 0.7)
      const j0 = P.jaw + 0.55 * P.talk, je = j0 <= 1 ? Math.max(0, j0) : 1 + (j0 - 1) * clamp(((rig.sil || 0) - 0.7) / 0.3), dy = je * 44;
      rig.jaw.set(P.beard * 0.5 + 0.8 * Math.sin(t * 1.7), 1 + 0.06 * Math.max(0, je - 1), 1 + 0.3 * Math.max(0, je - 1), 0, dy);
      const jw = 20 + 11 * je; rig.cav.setAttribute('d', `M-26 -550L26 -550L${f2(jw)} ${f2(-536 + dy)}L${f2(-jw)} ${f2(-536 + dy)}Z`); rig.cav.setAttribute('opacity', dy > 2 ? 1 : 0); rig.cav.setAttribute('fill', G.mixc('#07040c', '#3a3d78', clamp(rig.sil || 0)));
      rig.tongue.setAttribute('opacity', dy > 8 ? 0.9 : 0); rig.tongue.setAttribute('cy', f2(-538 + dy * 0.8)); rig.tongue.setAttribute('rx', f2(8 + 5 * je)); rig.teeth.setAttribute('opacity', dy > 5 ? 1 : 0); rig.teeth.setAttribute('points', zmPts([[-jw * 0.82, -551], [jw * 0.82, -551], [jw * 0.74, f2(-543 - Math.min(2, dy * 0.05))], [-jw * 0.74, f2(-543 - Math.min(2, dy * 0.05))]])); rig.jrim.setAttribute('opacity', f2(clamp((je - 0.15) * 1.5) * 0.85));
      rig.suck.setAttribute('cy', f2(-540 + dy * 0.55)); rig.suck.setAttribute('ry', f2(2 + dy * 0.26)); rig.suck.setAttribute('rx', f2(5 + je * 7)); rig.suck.setAttribute('opacity', f2(dy > 4 ? clamp(P.suck) * 0.95 : 0));
      const sm = P.smile; rig.smile.setAttribute('d', `M-15 ${f2(-543 - sm * 3)} Q0 ${f2(-541 + sm * 11)} 15 ${f2(-543 - sm * 3)}`); rig.smile.setAttribute('opacity', f2(clamp(1 - je * 4) * (Math.abs(sm) > 0.03 ? 1 : 0.55)));
      zmEyesApply(rig.eyes, rig.EO, Object.assign({}, P, { fear: P.fear, brow: P.brow }), t, 3.9);
      // belly: indigo vein glow + silver dots, heartbeat
      rig.belly.setAttribute('opacity', f2(clamp(P.belly) * (0.55 + 0.45 * zmBeat(t) * 1.3)));
      rig.boltG.setAttribute('display', P.bolt > 0.5 ? 'inline' : 'none'); rig.boltJ.set(aR[1] - P.boltAng); rig.boltGl.setAttribute('opacity', f2(clamp(P.boltGlow) * (0.7 + 0.3 * Math.sin(t * 17))));
      rig.cupG.setAttribute('opacity', P.cup > 0.5 ? 1 : 0); rig.cupJ.set(aL[1]);
      aur.set(0, clamp(P.dark), t, 0); aur.cx = 0;   // v3: white/gold halo removed (kept as a param for timeline compat, ignored); sn-fx draws the earth-orange rim
      const fl = P.cloak * 7, f = (i) => fl * Math.sin(t * 2.3 + i * 1.7);
      const cp = [[-30, -500], [-100, -490], [-126, -330], [-150, -150 + f(0)], [-124, -118 + f(1)], [-90, -140 + f(2)], [-56, -112 + f(3)], [-20, -144 + f(4) * 0.4], [-8, -320]];
      rig.cloak.setAttribute('d', 'M' + cp.map((q) => f2(q[0]) + ' ' + f2(q[1])).join('L') + 'Z'); rig.cloak2.setAttribute('d', 'M' + [cp[1], cp[2], cp[3], cp[4], [cp[4][0] + 24, cp[4][1] - 30], [cp[2][0] + 24, cp[2][1]]].map((q) => f2(q[0]) + ' ' + f2(q[1])).join('L') + 'Z');
    };
    zWrap(rig); return rig;
  }
  const ZEUS = {
    idle: (c) => ({ bodyY: 1.8 * Math.sin(c.t * 1.8), sy: 1 + 0.006 * Math.sin(c.t * 1.8), head: 1.4 * Math.sin(c.t * 1.1), aR: [10 + 2 * Math.sin(c.t * 1.2), 14], aL: [-8 + 2 * Math.sin(c.t * 1.4), -6], beard: 2 * Math.sin(c.t * 1.1), jaw: 0.04, boltGlow: 0.25 + 0.15 * Math.max(0, Math.sin(c.t * 0.9)) }),
  };

  // ---------------------------------------------------------------- ZEUS-SHADOW (wall shadow, 1.4x tall, perspective-skewed). `lag`: feed `head`/`hx` already delayed by lag/30 s (see README).
  function buildZeusShadow() {
    const rig = newRig(), root = $('g'), mk = zmMkr(rig), W = ZM.wall;
    const lift = $('g', { transform: 'skewX(-6) scale(1 1.4)' }, root); const S = $('g', { opacity: 0.85 }, lift);
    const body = joint(S, 0, -300); rig.body = body; const B = body.c; const sp = (pts, p) => $('polygon', { points: zmPts(pts), fill: W }, p || B);
    sp([[-100, -468], [100, -468], [106, -440], [70, -300], [92, -140], [-92, -140], [-70, -300], [-106, -440]]); sp([[-104, -440], [-62, -430], [-80, -296], [-124, -330]]); sp([[-20, -500], [20, -500], [22, -460], [-22, -460]]);
    const hd = joint(B, 0, -510); rig.head = hd; const Hc = hd.c;
    const mane = [[0, -644], [40, -636], [66, -606], [80, -574], [94, -548], [84, -532], [98, -508], [84, -490], [88, -458]];
    sp(mane.slice(0, 6).concat([[70, -540], [-70, -540]], zmMir(mane.slice(1, 6))), Hc); $('ellipse', { cx: 0, cy: -572, rx: 39, ry: 45, fill: W }, Hc);
    rig.jaw = joint(Hc, 0, -548); sp([[-50, -548], [-17, -548], [-9, -535], [9, -535], [17, -548], [50, -548], [66, -520], [78, -470], [66, -440], [74, -412], [46, -424], [40, -384], [18, -406], [0, -362], [-18, -406], [-40, -384], [-46, -424], [-74, -412], [-66, -440], [-78, -470], [-66, -520]], rig.jaw.c);
    // the woman's eye, opens inside the shadow head (silver iris, tiny glint)
    rig.eyeJ = joint(Hc, 6, -578); const Ec = rig.eyeJ.c;
    $('polygon', { points: zmPts([[-26, -578], [-10, -590], [8, -592], [26, -580], [10, -568], [-8, -567]]), fill: '#0b0d1c' }, Ec); $('ellipse', { cx: 4, cy: -579, rx: 11, ry: 11, fill: ZM.silver }, Ec); $('ellipse', { cx: 4, cy: -579, rx: 5.2, ry: 5.8, fill: '#1a1f44' }, Ec); $('circle', { cx: 0, cy: -583, r: 1.8, fill: '#fff' }, Ec);
    mk('head', Hc, 0, -572); mk('eye', Hc, 10, -579); mk('mouth', rig.jaw.c, 0, -540); mk('body', B, 0, -400);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, hx: 0, lag: 0, sjaw: 0, sEye: 0, shadowA: 0.85 };
    rig.apply = (P, t) => {
      body.set(P.bodyRot, P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY); hd.set(P.head, 1, 1, P.hx, 0); S.setAttribute('opacity', f2(P.shadowA));
      const dy = clamp(P.sjaw, 0, 2) * 44; rig.jaw.set(0, 1, 1 + 0.3 * Math.max(0, P.sjaw - 1), 0, dy);
      rig.eyeJ.set(0, 1.5, 1.5 * Math.max(0.001, clamp(P.sEye)));
    };
    return rig;
  }
  const ZSHADOW = { idle: (c) => { const tt = c.t - (c.p.lag || 0) / 30; return { bodyY: 1.8 * Math.sin(c.t * 1.8), head: 1.4 * Math.sin(tt * 1.1) + (c.p.turn || 0), lag: c.p.lag || 0 }; } };

  // ---------------------------------------------------------------- METIS
  function buildMetis(variant = 0) {
    const poly = Z35.poly, ell = Z35.ell, limb = Z35.limb; 
    const rig = newRig(), root = $('g'), mk = zmMkr(rig);
    rig.gl = [1, 0.78, 0.56].map((k) => $('ellipse', { cx: 0, cy: -320, rx: 150 * k, ry: 340 * k, fill: ZM.silver, opacity: 0 }, root));
    // forms for shift: water / fire / bird (simple silver-starred shapes)
    rig.morph = $('g', { transform: 'scale(1.3)' }, root); rig.fW = $('g', { opacity: 0 }, rig.morph); rig.fF = $('g', { opacity: 0 }, rig.morph); rig.fB = $('g', { opacity: 0 }, rig.morph);
    rig.wave = $('path', { fill: ZV }, rig.fW); rig.wave2 = $('path', { fill: ZO }, rig.fW);
    $('polygon', { points: zmPts([[-64, -10], [-78, -150], [-46, -270], [-34, -180], [-8, -400], [14, -260], [36, -340], [46, -196], [78, -280], [68, -10]]), fill: ZO, stroke: ZK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, rig.fF); $('polygon', { points: zmPts([[-40, -10], [-46, -130], [-22, -220], [-6, -140], [8, -290], [24, -190], [42, -230], [40, -10]]), fill: ZC }, rig.fF);
    $('polygon', { points: zmPts([[0, -330], [-170, -460], [-120, -360], [-60, -300], [-8, -286], [8, -286], [60, -300], [120, -360], [170, -460]]), fill: ZM.silver }, rig.fB); $('polygon', { points: zmPts([[-18, -340], [-8, -250], [8, -250], [18, -340], [0, -390]]), fill: ZM.mDress }, rig.fB);
    const fst = [[-30, -120], [20, -200], [-8, -300], [40, -60], [-52, -250], [60, -310], [-40, -40], [0, -90]]; rig.fstars = fst.map(([x, y]) => $('circle', { cx: x, cy: y, r: 3.4, fill: ZM.star, opacity: 0 }, rig.morph));
    const lift = $('g', {}, root); rig.lift = lift;
    const body = joint(lift, 0, -300); rig.body = body; const B = body.c;
    rig.hairB = joint(B, -10, -596); const HB = rig.hairB.c;
    poly(HB, [[-18, -622], [18, -624], [44, -596], [52, -540], [40, -470], [-30, -540], [-70, -500], [-86, -380], [-98, -240], [-92, -130], [-76, -96], [-70, -150], [-62, -250], [-50, -340], [-44, -440], [-38, -520], [-34, -590]], ZM.mHair);
    poly(HB, [[-60, -500], [-82, -380], [-90, -240], [-84, -130], [-78, -150], [-70, -250], [-64, -380]], '#1f2748', { opacity: 0.8 });
    poly(B, [[-76, -496], [-62, -540], [-22, -562], [30, -548], [70, -508], [76, -468], [54, -494], [22, -520], [-20, -524], [-50, -508]], ZM.mShawl);
    rig.lB = zmLeg(B, -14, -300, -150, -12, 28, 22, 18, ZM.mSkinD); rig.lF = zmLeg(B, 16, -300, -150, -12, 28, 22, 18, ZM.mSkin);
    poly(B, [[-42, -506], [42, -506], [44, -400], [42, -330], [56, -34], [-56, -34], [-42, -330], [-44, -400]], ZM.mDress); poly(B, [[-42, -506], [-6, -506], [-8, -330], [-12, -34], [-56, -34], [-42, -330], [-44, -400]], ZM.mDressD, { opacity: 0.7 });
    poly(B, [[-44, -352], [44, -352], [45, -338], [-45, -338]], ZM.silver, { opacity: 0.9 }); poly(B, [[-52, -48], [52, -48], [56, -34], [-56, -34]], ZM.silver, { opacity: 0.8 });
    poly(B, [[-8, -520], [8, -520], [10, -496], [-10, -496]], ZM.mSkinD); poly(B, [[-17, -508], [17, -508], [0, -470]], ZM.mSkin); zInc(rig, B, [[-24, -508], [0, -462], [24, -508]], 2.2); zInc(rig, B, [[-44, -350], [0, -344], [44, -350]], 1.6); zInc(rig, B, [[-50, -64], [0, -60], [50, -64]], 1.6); for (const x of [-38, -22, -8, 8, 22, 38]) zInc(rig, B, [[x * 1.05, -330], [x * 1.2, -200], [x * 1.3, -60]], 1.4);
    rig.stars = [[-24, -440], [16, -470], [26, -410], [-10, -390], [6, -300], [-22, -270], [24, -250], [-4, -200], [28, -160], [-26, -130], [10, -100], [-20, -70]].map(([x, y], i) => ({ el: $('circle', { cx: x, cy: y, r: 3 + (i % 3) * 0.7, fill: ZM.star }, B), i }));
    const hd = joint(B, 0, -512); rig.head = hd; const Hc = hd.c;
    poly(Hc, [[-8, -524], [8, -524], [10, -498], [-10, -498]], ZM.mSkinD); ell(Hc, 2, -572, 29, 38, ZM.mSkin); poly(Hc, [[-26, -580], [-6, -540], [-26, -544]], ZM.mSkinD, { opacity: 0.35 }); poly(Hc, [[5, -582], [8.5, -582], [12.5, -560], [10, -555], [5.5, -556], [8, -566]], ZM.mSkinD, { opacity: 0.5 });
    const EO = { ox: 3, dx: 12.5, y: -574, ew: 11.5, eh: 5, ir: 4.2, white: '#f3e6cf', iris: ZV, pupil: ZK, lid: ZM.mSkinD, brow: ZK, bt: 3.4, bw: 12, bgap: 4, lk: 3 }; rig.EO = EO; rig.eyes = zmEyes(Hc, EO);
    rig.mouth = zmMouth(Hc, 4, -546, 8, ZV);
    // face detail: cheek tint, lid creases + lashes, eyeshadow, nostril, lip gloss (kept flat, no outlines)
    ell(Hc, -12, -554, 9, 6, ZO, { opacity: 0.3 }); ell(Hc, 17, -556, 7, 5, ZO, { opacity: 0.28 }); ell(Hc, -9.5, -566, 10, 3, ZM.mSkinD, { opacity: 0.35 }); ell(Hc, 15.5, -566, 9, 3, ZM.mSkinD, { opacity: 0.3 });
    for (const cx of [-9.5, 15.5]) { ell(Hc, cx, -585, 12, 4, ZV, { opacity: 0.3 }); poly(Hc, [[cx - 13, -580], [cx - 4, -589], [cx + 6, -589], [cx + 14, -581], [cx + 6, -586], [cx - 4, -586]], ZK); poly(Hc, [[cx - 13, -580], [cx - 19, -588], [cx - 10, -584]], ZK); }
    ell(Hc, 10.5, -555.5, 3, 1.6, ZM.mSkinD); ell(Hc, 11.5, -555.5, 1.4, 0.9, ZK); ell(Hc, 9.5, -570, 1.6, 6, '#f6e0cc', { opacity: 0.5 }); poly(Hc, [[-4, -549], [4, -551.5], [12, -549], [4, -547.5]], ZV); ell(Hc, 4, -540.5, 6.5, 2.2, ZO, { opacity: 0.5 }); zInc(rig, Hc, [[-30, -566], [-26, -552], [-18, -540], [-6, -534], [8, -532], [20, -538], [30, -550], [34, -566]], 2.2, ZK); zInc(rig, Hc, [[6, -584], [8, -572], [10, -562], [13, -557]], 1.8, ZK);
    poly(Hc, [[-30, -580], [-28, -608], [-2, -622], [30, -610], [36, -576], [24, -594], [4, -604], [-12, -596], [-26, -566]], ZM.mHair); poly(Hc, [[-30, -588], [-40, -540], [-48, -470], [-40, -466], [-30, -520], [-24, -560]], ZM.mHair); poly(Hc, [[28, -590], [36, -548], [38, -490], [30, -486], [26, -540]], ZM.mHair);
    for (const k of [-50, -40, -30, -20]) zInc(rig, HB, [[k * 0.95 - 4, -540], [k * 1.4 - 8, -380], [k * 1.55 - 6, -240], [k * 1.4 - 6, -120]], 1.4); for (const k of [-14, -4, 8, 18]) zInc(rig, Hc, [[k * 1.5, -616], [k * 1.9, -604], [k * 1.9 - 2, -590]], 1.4); zInc(rig, Hc, [[-34, -548], [-42, -500], [-44, -472]], 1.4); zInc(rig, Hc, [[32, -552], [36, -510], [34, -490]], 1.4);
    rig.aL = zmArm(B, -50, -494, 100, 94, 22, 18, 15, ZM.mSkinD, ZM.mSkinD, ZM.mSkinD, 11, ZM.mDress); rig.aR = zmArm(B, 50, -494, 100, 94, 22, 18, 15, ZM.mSkin, ZM.mSkin, ZM.mSkin, 11, ZM.mDress);
    mk('head', Hc, 2, -572); mk('eye', Hc, 5, -574); mk('mouth', Hc, 4, -546); mk('hand', rig.aR.fo.c, 50, rig.aR.hy); mk('handL', rig.aL.fo.c, -50, rig.aL.hy); mk('body', B, 0, -400); mk('star', B, 0, -440);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, hx: 0, aL: [-4, -3], aR: [4, 6], lF: [0, 0], lB: [0, 0], talk: 0, smile: 0, brow: 0, fear: 0, plead: 0, wary: 0, look: 0, lookY: 0, eye: 1, glow: 0, shift: 0, hair: 0, twinkle: 1, pain: 0, eyeCold: 0, eyeWhite: 0 };
    rig.apply = (P, t) => {
      const fe = clamp(P.fear), pl = clamp(P.plead), wy = clamp(P.wary);
      body.set(P.bodyRot - 3 * fe - 2 * wy, P.sx, P.sy, P.shakeX + 0.4 * fe * shiv(t), P.bodyY + P.shakeY);
      for (const [L, a] of [[rig.lF, P.lF], [rig.lB, P.lB]]) { L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      const aR = zmMixA(P.aR, [30, 118], pl), aL = zmMixA(P.aL, [22, 108], pl);
      for (const [A, a] of [[rig.aR, aR], [rig.aL, aL]]) { A.up.set(-a[0]); A.fo.set(-(a[1] - a[0])); }
      hd.set(P.head - 6 * wy + 4 * pl + 0.5 * Math.sin(t * 1.2), 1, 1, P.hx - 2 * wy, 3 * wy); rig.hairB.set(P.hair + 1.6 * Math.sin(t * 1.3 + 0.5));
      zmEyesApply(rig.eyes, rig.EO, P, t, 4.4); zmMouthApply(rig.mouth, P.talk + 0.25 * fe, P.smile * 0.6, 0);
      rig.stars.forEach((s) => s.el.setAttribute('opacity', f2(P.twinkle > 0 ? 0.55 + 0.45 * Math.sin(t * 1.7 * P.twinkle + s.i * 1.9) : 1)));
      rig.gl.forEach((e, i) => { const g = clamp(P.glow, 0, 1.5); e.setAttribute('opacity', f2(g * [0.1, 0.14, 0.2][i] * (0.85 + 0.15 * Math.sin(t * 2 + i)))); e.setAttribute('rx', f2(150 * [1, 0.78, 0.56][i] * (1 + 0.1 * g))); });
      const sh = clamp(P.shift, 0, 3), wf = (k) => clamp(1 - Math.abs(sh - k)), human = clamp(1 - sh * 2);
      rig.lift.setAttribute('opacity', f2(human)); rig.fW.setAttribute('opacity', f2(wf(1))); rig.fF.setAttribute('opacity', f2(wf(2))); rig.fB.setAttribute('opacity', f2(wf(3)));
      rig.fstars.forEach((e, i) => e.setAttribute('opacity', f2(clamp(sh) * (0.55 + 0.45 * Math.sin(t * 2 + i)))));
      const wp = (top, base) => { const p = []; for (let x = -90; x <= 90; x += 18) p.push([x, top + 22 * Math.sin(x / 26 + t * 2.2) + base]); return 'M-90 -10L' + p.map((q) => f2(q[0]) + ' ' + f2(q[1])).join('L') + 'L90 -10Z'; };
      rig.wave.setAttribute('d', wp(-300, 0)); rig.wave2.setAttribute('d', wp(-200, 30));
    };
    zWrap(rig); return rig;
  }
  const METIS = { idle: (c) => ({ bodyY: 1.4 * Math.sin(c.t * 1.5), sy: 1 + 0.005 * Math.sin(c.t * 1.5), head: 1.2 * Math.sin(c.t * 0.9), aL: [-4, -3], aR: [4 + 1.5 * Math.sin(c.t * 1.3), 6], hair: 1.5 * Math.sin(c.t * 1.1), glow: 0.0 }) };

  // ---------------------------------------------------------------- ATHENA
  function buildAthena(variant = 0) {
    const poly = Z35.poly, ell = Z35.ell, limb = Z35.limb; 
    const rig = newRig(), root = $('g'), mk = zmMkr(rig), AG = ZO, AGD = ZV, AGL = ZC;
    rig.gl = [1, 0.74, 0.5].map((k) => $('ellipse', { cx: 0, cy: -320, rx: 130 * k, ry: 420 * k, fill: ZO, opacity: 0 }, root));
    const lift = $('g', {}, root), body = joint(lift, 0, -300); rig.body = body; const B = body.c;
    rig.sp = joint(B, -86, -290); const SP = rig.sp.c;     // spear (far hand), drawn behind
    poly(SP, [[-90, 8], [-82, 8], [-82, -790], [-90, -790]], ZK); poly(SP, [[-96, -790], [-76, -790], [-86, -880]], AGL); poly(SP, [[-86, -790], [-76, -790], [-86, -880]], AG);
    rig.lB = zmLeg(B, -26, -300, -152, -12, 44, 36, 30, ZM.mSkinD, AGD); rig.lF = zmLeg(B, 26, -300, -152, -12, 46, 38, 32, ZM.mSkin, AGD);
    for (const [L, x] of [[rig.lB, -26], [rig.lF, 26]]) poly(L.sh.c, [[x - 19, -150], [x + 19, -150], [x + 15, -40], [x - 15, -40]], AG);
    poly(B, [[-60, -340], [60, -340], [82, -140], [-82, -140]], ZC); for (let x = -70; x <= 56; x += 28) poly(B, [[x, -150], [x + 24, -150], [x + 22, -92], [x + 2, -92]], AGD); for (let x = -70; x <= 56; x += 28) poly(B, [[x + 2, -150], [x + 12, -150], [x + 10, -96], [x + 4, -96]], AGL, { opacity: 0.7 });
    poly(B, [[-88, -504], [88, -504], [74, -420], [56, -320], [-56, -320], [-74, -420]], AG); poly(B, [[-88, -504], [-30, -504], [-24, -320], [-56, -320], [-74, -420]], AGD, { opacity: 0.55 }); poly(B, [[6, -496], [34, -496], [30, -360], [10, -360]], AGL, { opacity: 0.55 });
    poly(B, [[-80, -496], [-4, -480], [-8, -420], [-70, -430]], AGL, { opacity: 0.4 }); poly(B, [[80, -496], [4, -480], [8, -420], [70, -430]], AGL, { opacity: 0.25 }); 
    poly(B, [[-4, -488], [4, -488], [4, -352], [-4, -352]], AGD, { opacity: 0.6 }); poly(B, [[0, -466], [14, -450], [0, -432], [-14, -450]], AGD); poly(B, [[0, -460], [8, -450], [0, -440], [-8, -450]], AGL); for (let x = -80; x <= 60; x += 28) poly(B, [[x + 6, -332], [x + 26, -332], [x + 22, -296], [x + 10, -296]], ZK);
    poly(B, [[-58, -350], [58, -350], [58, -330], [-58, -330]], AGD); ell(B, 0, -340, 9, 9, AGL); poly(B, [[-112, -500], [-70, -516], [-62, -470], [-100, -452]], ZC); poly(B, [[112, -500], [70, -516], [62, -470], [100, -452]], ZC); poly(B, [[-112, -500], [-70, -516], [-66, -496], [-108, -480]], ZM.mSkinD, { opacity: 0.4 }); poly(B, [[-62, -508], [-18, -506], [0, -478], [18, -506], [62, -508], [56, -490], [0, -452], [-56, -490]], ZC);
    const hd = joint(B, 0, -512); rig.head = hd; const Hc = hd.c;
    poly(Hc, [[-9, -522], [9, -522], [11, -498], [-11, -498]], ZM.mSkinD);
    // crest: red horsehair mane on a bronze crest-holder (Attic helmet), swings with `plume`
    rig.plume = joint(Hc, 0, -640); const PC = rig.plume.c;
    poly(PC, [[-22, -634], [22, -634], [36, -690], [48, -742], [40, -792], [24, -772], [14, -810], [0, -782], [-14, -812], [-24, -772], [-40, -794], [-48, -742], [-36, -690]], ZV);
    poly(PC, [[-22, -634], [0, -634], [2, -782], [-14, -812], [-24, -772], [-40, -794], [-48, -742], [-36, -690]], '#4d130b', { opacity: 0.8 }); poly(PC, [[6, -640], [22, -636], [36, -690], [48, -742], [40, -792], [24, -772], [14, -810], [8, -790]], ZO, { opacity: 0.6 });
    for (const k of [-30, -16, 0, 14, 28]) poly(PC, [[k - 1.5, -640], [k + 1.5, -640], [k * 1.5 + 1.5, -780], [k * 1.5 - 1.5, -780]], ZK, { opacity: 0.45 });
    poly(PC, [[-26, -644], [26, -644], [30, -626], [-30, -626]], AGD); poly(PC, [[-26, -644], [26, -644], [24, -638], [-24, -638]], AGL, { opacity: 0.8 });
    ell(Hc, 2, -572, 33, 41, ZM.mSkin); poly(Hc, [[-28, -580], [-6, -536], [-28, -540]], ZM.mSkinD, { opacity: 0.35 }); poly(Hc, [[6, -580], [14, -560], [7, -556], [2, -562]], ZM.mSkinD);
    const EO = { ox: 9, dx: 12, farK: 0.78, y: -572, ew: 11.5, eh: 4.6, ir: 4.0, white: '#f3e6cf', iris: ZV, pupil: ZK, lid: ZM.mSkinD, brow: ZK, bt: 5, bw: 14, bgap: 3.5, lk: 3 }; rig.EO = EO; rig.eyes = zmEyes(Hc, EO);
    rig.mouth = zmMouth(Hc, 9, -541, 7, ZO);
    poly(Hc, [[10, -574], [13, -574], [17, -553], [14, -549], [8, -550], [11, -560]], ZM.mSkinD, { opacity: 0.5 }); ell(Hc, -12, -552, 10, 6, ZO, { opacity: 0.22 }); ell(Hc, 22, -554, 6, 4, ZO, { opacity: 0.2 }); ell(Hc, 14, -566, 1.8, 6, '#f6e0cc', { opacity: 0.5 }); zInc(rig, Hc, [[9, -576], [12, -566], [15, -555], [17, -551]], 1.6, ZK); ell(Hc, 15, -549.5, 2.6, 1.3, ZM.mSkinD);
    ell(Hc, 2, -614, 44, 34, AG); poly(Hc, [[-44, -614], [44, -614], [46, -586], [34, -594], [-30, -594], [-44, -586]], AG); poly(Hc, [[-46, -596], [-38, -556], [-30, -548], [-26, -584]], AGD); poly(Hc, [[44, -596], [40, -560], [34, -552], [32, -584]], AGD); ell(Hc, -10, -626, 18, 8, AGL, { opacity: 0.7 });
    poly(Hc, [[-46, -600], [46, -600], [46, -590], [-46, -590]], AGD); for (const x of [-34, -20, -6, 8, 22, 36]) ell(Hc, x, -595, 3, 3, AGL);   // brow band with studs
    poly(Hc, [[-48, -604], [-40, -640], [-18, -648], [-30, -612]], AGL, { opacity: 0.35 }); poly(Hc, [[36, -540], [46, -590], [30, -594]], AGL, { opacity: 0.4 });
    zInc(rig, B, [[-62, -480], [-34, -430], [-8, -396]], 2, ZK); zInc(rig, B, [[62, -480], [34, -430], [8, -396]], 2, ZK); zInc(rig, B, [[-70, -440], [-50, -400], [-30, -372]], 1.6, ZK); zInc(rig, B, [[70, -440], [50, -400], [30, -372]], 1.6, ZK);
    for (const x of [-60, -36, -12, 12, 36, 60]) zInc(rig, B, [[x, -150], [x * 1.05, -120], [x * 1.1, -92]], 1.5, ZK);
    for (const x of [-30, -14, 2, 18, 32]) zInc(rig, Hc, [[x, -588], [x * 1.1, -552]], 1.3, ZK); zInc(rig, Hc, [[-30, -626], [-4, -640], [26, -628]], 1.6); zInc(rig, Hc, [[0, -531], [9, -528], [18, -532]], 1.6, ZK);
    rig.aL = zmArm(B, -88, -494, 100, 94, 38, 32, 26, ZM.mSkinD, ZM.mSkinD, ZM.mSkinD, 13, AGD); rig.aR = zmArm(B, 88, -494, 100, 94, 38, 32, 26, ZM.mSkin, ZM.mSkin, ZM.mSkin, 13, AGD);
    // shield on the near forearm
    const scx = 88 + 34, scy = rig.aR.hy - 46; rig.shJ = joint(rig.aR.fo.c, scx, scy); const SC = rig.shJ.c;
    ell(SC, scx, scy, 112, 112, AGD); ell(SC, scx, scy, 100, 100, AG); ell(SC, scx, scy, 72, 72, AGD); ell(SC, scx, scy, 62, 62, AGL, { opacity: 0.85 }); ell(SC, scx, scy, 20, 20, AGD); poly(SC, [[scx - 18, scy - 96], [scx + 18, scy - 96], [scx + 10, scy + 96], [scx - 10, scy + 96]], ZM.plume, { opacity: 0.8 });
    mk('head', Hc, 2, -572); mk('eye', Hc, 7, -572); mk('mouth', Hc, 5, -540); mk('hand', rig.aL.fo.c, -88, rig.aL.hy); mk('handR', rig.aR.fo.c, 88, rig.aR.hy); mk('spear', SP, -86, -870); mk('shield', SC, scx, scy); mk('body', B, 0, -400);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, hx: 0, aL: [-6, -4], aR: [20, 30], lF: [2, 0], lB: [-2, 0], shout: 0, talk: 0, smile: 0, brow: 0.3, rise: 1, spear: 0, shield: 1, glow: 0, look: 0, lookY: 0, eye: 1, fear: 0, pain: 0, eyeCold: 0, eyeWhite: 0, plume: 0 };
    rig.apply = (P, t) => {
      const so = clamp(P.shout), ri = clamp(P.rise), st = 1 - ri;
      body.set(P.bodyRot + 8 * st - 3 * so, P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY + 14 * st * Math.max(0, st - 0.2));
      // rise: leading foot lands first, back foot trails
      const lF = zmMixA([40, 20], P.lF, EASE.smooth(clamp(ri * 1.4))), lB = zmMixA([-26, -50], P.lB, EASE.smooth(clamp(ri * 1.4 - 0.4)));
      for (const [L, a] of [[rig.lF, lF], [rig.lB, lB]]) { L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      for (const [A, a] of [[rig.aR, P.aR], [rig.aL, P.aL]]) { A.up.set(-a[0]); A.fo.set(-(a[1] - a[0])); }
      rig.sp.set(P.spear); rig.shJ.set(0, clamp(P.shield, 0.01, 1.1), clamp(P.shield, 0.01, 1.1));
      hd.set(P.head - 7 * so + 0.5 * Math.sin(t * 1.2), 1, 1, P.hx, 0); rig.plume.set(P.plume + 1.4 * Math.sin(t * 1.9) + 2 * so * Math.sin(t * 4.5));
      zmEyesApply(rig.eyes, rig.EO, Object.assign({}, P, { brow: P.brow + 0.5 * so }), t, 4.0); zmMouthApply(rig.mouth, P.talk + 0.9 * so, P.smile, so > 0.4 ? so : 0);
      rig.gl.forEach((e, i) => e.setAttribute('opacity', f2(clamp(P.glow, 0, 1.5) * [0.14, 0.2, 0.3][i] * (0.9 + 0.1 * Math.sin(t * 3 + i)))));
    };
    zWrap(rig); return rig;
  }
  const ATHENA = { idle: (c) => ({ bodyY: 1.6 * Math.sin(c.t * 1.7), head: 1.1 * Math.sin(c.t * 1.0), aR: [20, 30 + 2 * Math.sin(c.t * 1.2)], plume: 1.2 * Math.sin(c.t * 1.5), glow: 0, rise: 1 }) };

  // ---------------------------------------------------------------- HEPHAESTUS (silhouette only: no face, single-blade bronze hatchet overhead)
  function buildHephaestus(variant = 0) {
    const poly = Z35.poly, ell = Z35.ell, limb = Z35.limb; 
    const rig = newRig(), root = $('g'), mk = zmMkr(rig), F0 = ZM.sF0, F1 = ZM.sF1, M0 = '#2a1c18', M1 = '#4a2a1c', RIMC = ZO, LEA = '#4d130b', LEA2 = ZV;
    const rimL = (p, pts, w) => $('polyline', { points: zmPts(pts), fill: 'none', stroke: RIMC, 'stroke-width': w || 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.85 }, p);   // unregistered: survives sil
    const lift = $('g', {}, root), body = joint(lift, 0, -290); rig.body = body; const B = body.c;
    const th = (hx, k, w0, w1, col, mus, front) => { const t1 = joint(B, hx, -290); limb(t1.c, [hx, -290], [hx + k, -150], w0, w1, col); const s1 = joint(t1.c, hx + k, -150); limb(s1.c, [hx + k, -150], [hx + k * 0.2, -14], w1, w1 * 0.82, col); ell(s1.c, hx + k * 0.2 + 16, -8, 34, 11, col);
      ell(t1.c, hx + k * 0.45 + 8, -230, w0 * 0.3, 56, mus); ell(s1.c, hx + k * 0.7 + 14, -104, w1 * 0.26, 38, mus); poly(s1.c, [[hx + k * 0.2 - 12, -40], [hx + k * 0.2 + 12, -40], [hx + k * 0.2 + 12, -30], [hx + k * 0.2 - 12, -30]], ZM.bronze);
      if (front) { rimL(t1.c, [[hx + w0 * 0.5, -290], [hx + k * 0.5 + w0 * 0.5, -220], [hx + k + w1 * 0.5, -150]], 4); rimL(s1.c, [[hx + k + w1 * 0.5, -150], [hx + k * 0.2 + w1 * 0.4, -50]], 4); } return { th: t1, sh: s1 }; };
    rig.lB = th(-34, -8, 72, 60, F1, '#322838', false); rig.lF = th(36, 26, 76, 62, F0, M0, true);
    // torso: heavy trapezoid + pecs/abs relief + leather apron + bronze belt; rim down the lit (right) edge and the shoulder line
    poly(B, [[-126, -498], [126, -498], [138, -450], [76, -300], [-76, -300], [-138, -450]], F0); poly(B, [[-126, -498], [-40, -498], [-30, -300], [-76, -300], [-138, -450]], F1, { opacity: 0.7 });
    poly(B, [[-76, -500], [-30, -552], [52, -548], [112, -500]], F0);
    poly(B, [[-100, -490], [-6, -490], [-4, -420], [-60, -400], [-104, -430]], M0); poly(B, [[6, -490], [100, -490], [104, -430], [60, -400], [4, -420]], M1, { opacity: 0.85 });
    for (const y of [-398, -366, -336]) { poly(B, [[-44, y], [-4, y + 4], [-4, y + 22], [-42, y + 18]], M0); poly(B, [[4, y + 4], [46, y], [44, y + 18], [4, y + 22]], M1, { opacity: 0.8 }); }
    poly(B, [[-62, -318], [66, -318], [84, -170], [52, -130], [-48, -130], [-76, -170]], LEA); poly(B, [[-62, -318], [-4, -318], [-6, -130], [-48, -130], [-76, -170]], '#2a1a0e', { opacity: 0.6 }); poly(B, [[-68, -334], [72, -334], [76, -306], [-72, -306]], LEA2); poly(B, [[-6, -336], [14, -336], [14, -304], [-6, -304]], ZM.bronze);
    rimL(B, [[-126, -498], [-76, -552], [52, -548], [112, -500], [126, -498], [138, -450], [76, -300]], 5);
    // arms: two-bone IK onto the hatchet grips (no floating hand). Muscle bulge on the upper arm, bronze bracer on the forearm.
    const mkArm = (sx, sy, side, col, mus) => { const up = joint(B, sx, sy); limb(up.c, [sx, sy], [sx, sy + 112], 74, 64, col); ell(up.c, sx + side * 4, sy + 46, 28, 44, mus); const fo = joint(up.c, sx, sy + 112); limb(fo.c, [sx, sy + 112], [sx, sy + 218], 62, 52, col); ell(fo.c, sx, sy + 150, 22, 34, mus); poly(fo.c, [[sx - 28, sy + 176], [sx + 28, sy + 176], [sx + 26, sy + 204], [sx - 26, sy + 204]], ZM.bronze); ell(fo.c, sx, sy + 238, 32, 36, col);
      if (side > 0) { rimL(up.c, [[sx + 36, sy - 6], [sx + 34, sy + 60], [sx + 30, sy + 112]], 4); rimL(fo.c, [[sx + 30, sy + 112], [sx + 28, sy + 190]], 4); } return { up, fo, sx, sy, hy: sy + 238 }; };
    rig.aL = mkArm(-118, -480, -1, F1, M0);
    const hd = joint(B, 0, -520); rig.head = hd; const Hc = hd.c;
    poly(Hc, [[-30, -540], [30, -540], [34, -504], [-34, -504]], F0); ell(Hc, 4, -566, 34, 38, F0);
    poly(Hc, [[-30, -580], [-14, -606], [-2, -684], [6, -690], [20, -610], [42, -578], [30, -590], [4, -588], [-22, -590]], ZV);   // workman's pilos, pointed
    rimL(Hc, [[-2, -684], [6, -690], [20, -610], [42, -578]], 4);
    poly(Hc, [[-24, -544], [34, -544], [26, -490], [10, -462], [-8, -496]], F1); poly(Hc, [[34, -544], [46, -520], [40, -480], [26, -490]], M0); rimL(Hc, [[40, -566], [44, -536], [36, -496], [18, -468]], 4);
    poly(Hc, [[10, -588], [44, -584], [44, -574], [10, -576]], F1);   // heavy brow ridge, no face
    rig.aR = mkArm(118, -480, 1, F0, M1);
    for (const x of [-56, -36, -16, 6, 26, 46]) zInc(rig, B, [[x, -318], [x * 1.12, -240], [x * 1.2, -140]], 1.8, ZO); zInc(rig, B, [[-110, -480], [-60, -440], [-8, -426]], 2, ZO); zInc(rig, B, [[110, -480], [60, -440], [8, -426]], 2, ZO); for (const y of [-398, -366, -336]) zInc(rig, B, [[-40, y + 8], [0, y + 12], [40, y + 8]], 1.6, ZO);
    for (const k of [-14, 2, 18]) zInc(rig, Hc, [[k, -490], [k * 0.8 + 6, -470]], 1.6, ZO);
    // hatchet: a joint on the body, pivot at the hands (0,-660). Single-blade bronze (Pindar O7), wooden haft, bright cutting edge.
    const mkAxe = (parent, op) => { const g = $('g', { opacity: op }, parent), R = [[8, -966], [8, -890], [46, -862], [118, -842], [140, -902], [124, -972], [64, -1010], [26, -1004]];
      poly(g, [[-8, -540], [8, -540], [8, -1010], [-8, -1010]], '#4d130b'); poly(g, [[2, -540], [8, -540], [8, -1010], [2, -1010]], ZV, { opacity: 0.8 });
      poly(g, R, ZM.bronzeD); poly(g, [[8, -950], [8, -902], [60, -880], [108, -874], [104, -914], [60, -946]], ZM.bronze); poly(g, [[14, -990], [64, -1002], [110, -962], [70, -958]], ZM.bronzeL, { opacity: 0.8 });
      poly(g, [[-8, -1008], [-26, -1000], [-40, -984], [-26, -972], [-8, -972]], ZM.bronzeD); poly(g, [[-9, -1010], [10, -1010], [10, -992], [-9, -992]], ZM.bronzeL); poly(g, [[-10, -905], [12, -905], [12, -880], [-10, -880]], ZM.bronzeD);
      poly(g, [[118, -842], [140, -902], [124, -972], [118, -966], [132, -902], [112, -848]], ZC); return g; };
    rig.axeJ = joint(B, 0, -660); rig.ax = mkAxe(rig.axeJ.c, 1); rig.ghost1 = joint(B, 0, -660); mkAxe(rig.ghost1.c, 0.28); rig.ghost2 = joint(B, 0, -660); mkAxe(rig.ghost2.c, 0.14);
    mk('head', Hc, 4, -566); mk('axe', rig.axeJ.c, 0, -1000); mk('blade', rig.axeJ.c, 122, -900); mk('hand', rig.aR.fo.c, 118, rig.aR.hy); mk('body', B, 0, -400); mk('eye', Hc, 8, -568); mk('mouth', Hc, 8, -530);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, hx: 0, aL: [6, 20], aR: [-6, 14], lF: [-2, 4], lB: [2, -2], raise: 0, swing: 0, hAng: 0 };
    const L1 = 112, L2 = 126, deg = 180 / Math.PI;
    const ik = (A, side, tx, ty) => { const dx = tx - A.sx, dy = ty - A.sy, d = Math.max(30, Math.min(L1 + L2 - 1, Math.hypot(dx, dy))), phi = Math.atan2(dy, dx), al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
      const c1 = phi + al, c2 = phi - al, ex1 = Math.cos(c1), ex2 = Math.cos(c2), u = (ex1 * side >= ex2 * side) ? c1 : c2, ex = A.sx + L1 * Math.cos(u), ey = A.sy + L1 * Math.sin(u), f = Math.atan2(ty - ey, tx - ex);
      A.up.set(u * deg - 90); A.fo.set((f - u) * deg); };
    rig.apply = (P, t) => {
      const ra = EASE.smooth(clamp(P.raise)), sw = clamp(P.swing, 0, 1.2);
      body.set(P.bodyRot - 5 * ra + 10 * sw, P.sx, P.sy * (1 + 0.012 * ra), P.shakeX, P.bodyY + P.shakeY);
      for (const [L, a] of [[rig.lF, P.lF], [rig.lB, P.lB]]) { L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      hd.set(P.head - 8 * ra + 0.5 * Math.sin(t * 1.1), 1, 1, P.hx, 0);
      const ang = P.hAng + 62 * sw - (1 - ra) * 30, dy = 260 * (1 - ra); rig.axeJ.set(ang, 1, 1, 0, dy); rig.ghost1.set(ang - 16 * Math.min(1, sw * 3), 1, 1, 0, dy); rig.ghost2.set(ang - 32 * Math.min(1, sw * 3), 1, 1, 0, dy);
      rig.ghost1.g.setAttribute('opacity', f2(clamp(sw * 3))); rig.ghost2.g.setAttribute('opacity', f2(clamp(sw * 3)));
      const cr = Math.cos(ang / deg), sr = Math.sin(ang / deg), gp = (gy) => { const lx = 0, ly = gy + 660; return [lx * cr - ly * sr, -660 + dy + lx * sr + ly * cr]; };
      const hR = gp(-636), hL = gp(-690); ik(rig.aR, 1, hR[0], hR[1]); ik(rig.aL, -1, hL[0], hL[1]);
    };
    zWrap(rig); return rig;
  }
  const HEPH = { idle: (c) => ({ bodyY: 2 * Math.sin(c.t * 1.5), sy: 1 + 0.006 * Math.sin(c.t * 1.5), head: 1.2 * Math.sin(c.t * 0.8), raise: c.p.raise === undefined ? 0 : c.p.raise }) };

  // ---------------------------------------------------------------- CRONUS (colossal, x3.5, near-silhouette #0b0708 + ember rim; sickle edge is the only lit curve)
  function buildCronus(variant = 0) {
    const poly = Z15.poly, ell = Z15.ell, limb = Z15.limb;
    const rig = newRig(), root = $('g'), mk = zmMkr(rig), F0 = ZM.cF0, F1 = ZM.cF1, F2 = ZM.cF2;
    const lift = $('g', { transform: 'scale(3.5)' }, root), body = joint(lift, 0, -250); rig.body = body; const B = body.c;
    const th = (hx, k, w, col) => { const t1 = joint(B, hx, -250); limb(t1.c, [hx, -250], [hx + k, -120], w, w * 0.8, col); const s1 = joint(t1.c, hx + k, -120); limb(s1.c, [hx + k, -120], [hx + k * 0.4, -10], w * 0.8, w * 0.7, col); ell(s1.c, hx + k * 0.4 + 14, -6, 40, 12, col); return { th: t1, sh: s1 }; };
    rig.lB = th(-60, -16, 78, F1); rig.lF = th(62, 14, 82, F0);
    poly(B, [[-158, -190], [-132, -440], [-112, -540], [-40, -614], [30, -576], [106, -500], [146, -420], [160, -190]], F0); poly(B, [[-158, -190], [-132, -440], [-112, -540], [-60, -520], [-70, -190]], F1); poly(B, [[-40, -614], [30, -576], [-10, -520], [-60, -520]], F2, { opacity: 0.8 });
    for (let i = 0; i < 6; i++) poly(B, [[-120 + i * 46, -190], [-96 + i * 46, -190], [-104 + i * 46, -130 - (i % 2) * 30]], F0);
    rig.aL = (() => { const sx = -118, sy = -500, up = joint(B, sx, sy); limb(up.c, [sx, sy], [sx - 10, sy + 196], 58, 46, F1); const fo = joint(up.c, sx - 10, sy + 196); limb(fo.c, [sx - 10, sy + 196], [sx - 8, sy + 386], 46, 38, F1); ell(fo.c, sx - 8, sy + 400, 32, 36, F1); for (const k of [-1, 0, 1]) poly(fo.c, [[sx - 8 + k * 14 - 5, sy + 420], [sx - 8 + k * 14 + 5, sy + 420], [sx - 8 + k * 16, sy + 470]], F1); return { up, fo, sx: sx - 10, sy, hy: sy + 400 }; })();
    for (const k of [-110, -80, -50, -20, 10, 40, 70, 100, 130]) zInc(rig, B, [[k, -470 + Math.abs(k) * 0.2], [k * 1.05, -390], [k * 1.1, -300], [k * 1.1, -200]], 2, ZO);
    // head hunched forward, big left eye
    const hd = joint(B, 40, -560); rig.head = hd; const Hc = hd.c;
    poly(Hc, [[20, -600], [100, -580], [124, -520], [96, -470], [30, -480]], F0); ell(Hc, 70, -540, 60, 58, F0); poly(Hc, [[16, -570], [40, -616], [70, -596]], F1);
    poly(Hc, [[38, -588], [60, -600], [62, -580]], F2);
    rig.eG = [$('circle', { cx: 52, cy: -548, r: 36, fill: ZM.ember, opacity: 0 }, Hc), $('circle', { cx: 96, cy: -544, r: 24, fill: ZM.ember, opacity: 0 }, Hc)];
    rig.eyeL = ell(Hc, 52, -548, 19, 12, ZM.ember); rig.eyeR = ell(Hc, 96, -544, 12, 8, ZM.ember); rig.eyeLc = ell(Hc, 52, -548, 9, 6, ZM.emberC); rig.eyeRc = ell(Hc, 96, -544, 5, 3.5, ZM.emberC);
    poly(Hc, [[24, -566], [78, -568], [84, -556], [26, -554]], F0); rig.brow = joint(Hc, 54, -566); poly(rig.brow.c, [[24, -570], [96, -578], [102, -560], [30, -560]], F1);
    rig.cav = $('path', { fill: '#020102', opacity: 0 }, Hc); rig.jaw = joint(Hc, 40, -500); const J = rig.jaw.c;
    poly(J, [[28, -500], [112, -500], [118, -476], [100, -450], [86, -388], [74, -430], [64, -360], [50, -420], [38, -352], [26, -430], [14, -380], [10, -450], [14, -480]], F0); poly(J, [[28, -500], [60, -498], [56, -420], [40, -380], [20, -450]], F1, { opacity: 0.75 });
    for (const k of [34, 48, 62, 76, 90, 104]) zInc(rig, J, [[k, -496], [k * 0.9 + 6, -450], [k * 0.7 + 12, -400]], 1.8, ZO);
    mk('head', Hc, 70, -540); mk('eye', Hc, 52, -548); mk('mouth', J, 70, -490); mk('hand', rig.aL.fo.c, rig.aL.sx, rig.aL.hy);
    // sickle in the near hand (shaft drawn along the forearm direction; `sickle` is the absolute angle, 180 = upright)
    rig.aR = (() => { const sx = 128, sy = -440, up = joint(B, sx, sy); limb(up.c, [sx, sy], [sx + 8, sy + 190], 62, 50, F0); const fo = joint(up.c, sx + 8, sy + 190); limb(fo.c, [sx + 8, sy + 190], [sx + 6, sy + 380], 50, 42, F0); ell(fo.c, sx + 6, sy + 394, 34, 38, F0); return { up, fo, sx: sx + 6, sy, hy: sy + 394 }; })();
    const hx = rig.aR.sx, hy = rig.aR.hy; rig.skJ = joint(rig.aR.fo.c, hx, hy); const SK = rig.skJ.c;
    poly(SK, [[hx - 6, hy - 20], [hx + 6, hy - 20], [hx + 6, hy + 330], [hx - 6, hy + 330]], F2);
    const arc = (cx, cy, r, a0, a1, W, n) => { const o = [], inn = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * rad, s = Math.sin(Math.PI * i / n), w = W * Math.pow(Math.max(s, 0), 0.7) / 2 + 0.6; o.push([cx + (r + w) * Math.cos(a), cy + (r + w) * Math.sin(a)]); inn.push([cx + (r - w) * Math.cos(a), cy + (r - w) * Math.sin(a)]); } return { outer: o, inner: inn }; };
    const bl = arc(hx - 120, hy + 330, 120, 0, -170, 36, 20); poly(SK, bl.outer.concat(bl.inner.slice().reverse()), F1);
    const inner = bl.inner; rig.edge = $('polyline', { points: zmPts(inner), fill: 'none', stroke: ZM.emberL, 'stroke-width': 7, 'stroke-linecap': 'round' }, SK);
    rig.tipG = $('circle', { cx: inner[inner.length - 1][0], cy: inner[inner.length - 1][1], r: 18, fill: ZM.emberC, opacity: 0.8 }, SK);
    mk('sickle', SK, inner[inner.length - 1][0], inner[inner.length - 1][1]); mk('body', B, 0, -380);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, hx: 0, aL: [4, 6], aR: [-6, -4], lF: [0, 0], lB: [0, 0], jaw: 0, eyeGlow: 1, retch: 0, sickle: 180, rage: 0, eye: 1 };
    rig.apply = (P, t) => {
      const rt = clamp(P.retch), rg = clamp(P.rage), jr = snoise(t * 2.2, 3) * rt;
      body.set(P.bodyRot + 16 * rt + 2.5 * jr, P.sx, P.sy * (1 - 0.05 * rt), P.shakeX + 3 * rt * shiv(t * 0.5) + 0.8 * rg * shiv(t), P.bodyY + P.shakeY + 12 * rt + 6 * Math.abs(jr));
      for (const [L, a] of [[rig.lF, P.lF], [rig.lB, P.lB]]) { L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      const aR = P.aR, aL = P.aL; for (const [A, a] of [[rig.aR, aR], [rig.aL, aL]]) { A.up.set(-a[0]); A.fo.set(-(a[1] - a[0])); }
      rig.skJ.set(aR[1] - P.sickle); hd.set(P.head + 12 * rt + 0.7 * Math.sin(t * 0.9), 1, 1, P.hx, 4 * rt);
      const j = clamp(P.jaw, 0, 1.4) + 0.4 * rt, dy = j * 62; rig.jaw.set(0, 1, 1 + 0.18 * j, 0, dy);
      rig.cav.setAttribute('d', `M28 -502L112 -502L${f2(112 + 4 * j)} ${f2(-480 + dy)}L${f2(26 - 6 * j)} ${f2(-480 + dy)}Z`); rig.cav.setAttribute('opacity', dy > 2 ? 1 : 0);
      const eg = P.eyeGlow * (1 + 0.5 * rg), bk = P.eye * (1 - blink(t, 5.3)); [rig.eyeL, rig.eyeLc].forEach((e) => e.setAttribute('opacity', f2(clamp(eg)))); [rig.eyeR, rig.eyeRc].forEach((e) => e.setAttribute('opacity', f2(clamp(eg))));
      rig.eyeL.setAttribute('ry', f2(12 * (1 + 0.3 * rg) * Math.max(0.1, bk))); rig.eyeR.setAttribute('ry', f2(8 * (1 + 0.3 * rg) * Math.max(0.1, bk)));
      rig.eG[0].setAttribute('opacity', f2(clamp(eg * 0.35, 0, 0.7))); rig.eG[1].setAttribute('opacity', f2(clamp(eg * 0.25, 0, 0.55))); rig.eG[0].setAttribute('r', f2(36 * (1 + 0.4 * rg))); rig.brow.set(-5 * rg, 1, 1, 0, 2 * rg);
      rig.tipG.setAttribute('opacity', f2(0.55 + 0.3 * Math.sin(t * 2.4) + 0.3 * rg));
    };
    zWrap(rig); return rig;
  }
  const CRONUS = { idle: (c) => ({ bodyY: 2 * Math.sin(c.t * 1.1), head: 2 * Math.sin(c.t * 0.7), aL: [4 + 1.5 * Math.sin(c.t * 0.9), 6], aR: [-6, -4 + 1.5 * Math.sin(c.t * 1.0)], eyeGlow: 0.9 + 0.1 * Math.sin(c.t * 1.6), jaw: c.p.jaw || 0 }) };

  // =============================================================== ZEUS-METIS BLACK-FIGURE CAST (kinds: zeus-bf, cronus-bf, rhea-bf, babe-bf)
  // Attic black-figure vase painting (episodes/zeus-metis/art-direction.md v2, reference = style/style-frame.html zeus()/metis()). Profile, 7 heads, flat black glaze
  // (#15100d) + incised lines in clay colour (#d0844c, non-scaling stroke) + purple-red; WOMEN WHITE. Coordinates = style-frame coordinates (eye centre = origin, feet 521),
  // wrapped so feet sit at y=0 (Zeus ~578 tall = actor scale ~0.5 like the SVG cast; cronus baked x1.6). Everything faces +x; use actor flip for left.
  // variant: 0 = lo detail (8 beard strokes), 1 = hi detail (18, close-ups).  Params common: inc 0/1, incW (screen px, 1.6 full body / 3.4 close-up), wear 0/1 (glaze flakes), sil (stage).
  const BF = { K: '#15100d', Kb: '#3b2418', inc: '#d0844c', red: '#7e2c22', white: '#ebe0c4', whiteLo: '#cdbf9f', goldHi: '#f3cf6a', gold: '#e2a83a', goldLo: '#94601a' };
  let BF_UID = 0;
  const bfN = (v) => Math.round(v * 10) / 10;
  function bfCr(pts, closed) {
    const n = pts.length; let d = `M${bfN(pts[0][0])} ${bfN(pts[0][1])}`; const g = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]), last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); d += ` C${bfN(p1[0] + (p2[0] - p0[0]) / 6)} ${bfN(p1[1] + (p2[1] - p0[1]) / 6)} ${bfN(p2[0] - (p3[0] - p1[0]) / 6)} ${bfN(p2[1] - (p3[1] - p1[1]) / 6)} ${bfN(p2[0])} ${bfN(p2[1])}`; }
    return d + (closed ? ' Z' : '');
  }
  function bfLimb(pts) {   // [x,y,wLeft,wRight] strip, round ends
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; const nx = -ty, ny = tx, p = pts[i]; L.push([p[0] + nx * p[2], p[1] + ny * p[2]]); R.push([p[0] - nx * p[3], p[1] - ny * p[3]]); }
    const e = pts[pts.length - 1], s = pts[0];
    return bfCr([...L, [e[0] + (e[0] - pts[pts.length - 2][0]) * 0.25, e[1] + (e[1] - pts[pts.length - 2][1]) * 0.25], ...R.reverse(), [s[0] + (s[0] - pts[1][0]) * 0.15, s[1] + (s[1] - pts[1][1]) * 0.15]], true);
  }
  const bfZig = (x0, y0, x1, y1, n, amp, side) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); if (i < n) { const t2 = (i + 0.5) / n; pts.push([x0 + (x1 - x0) * t2 + amp * side, y0 + (y1 - y0) * t2 + 4]); } } return pts; };
  const bfPts = (a) => 'M' + a.map((p) => bfN(p[0]) + ' ' + bfN(p[1])).join(' L') + ' Z';
  // kit: registered black/red/white fills (silhouette-able) + incised strokes (hidden by sil via a proxy fill) + defs
  function bfKit(rig, root) {
    const uid = ++BF_UID, defs = $('defs', {}, root); rig.incs = []; rig.dark = []; rig.incOn = 1; rig.incW = 1.6; rig.incS = 0; rig._w = -1;
    G.reg({ setAttribute(k, v) { rig.incS = clamp((208 - parseInt(v.slice(1, 3), 16)) / 201); bfInkVis(rig); } }, BF.inc);
    const mkS = (p, d, f, col, store) => { const e = $('path', { d, fill: 'none', stroke: col, 'stroke-width': 1.6 * f, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, p); store.push([e, f]); return e; };
    return { uid, defs,
      fill: (p, d, col, ex) => G.reg($('path', Object.assign({ d, fill: col }, ex || {}), p), col),
      ink: (p, d, f = 1) => mkS(p, d, f, BF.inc, rig.incs),
      line: (p, d, f = 1, col = BF.K) => mkS(p, d, f, col, rig.dark),                    // thin black features on white skin
      ring: (p, cx, cy, r, f = 1) => { const e = $('circle', { cx, cy, r, fill: 'none', stroke: BF.inc, 'stroke-width': 1.6 * f, 'vector-effect': 'non-scaling-stroke' }, p); rig.incs.push([e, f]); return e; },
      dot: (p, cx, cy, r) => { const e = $('circle', { cx, cy, r, fill: BF.inc }, p); rig.incs.push([e, 0]); return e; } };
  }
  function bfInkVis(rig) { const o = f2(rig.incOn * (1 - rig.incS)); for (const [e] of rig.incs) e.setAttribute('opacity', o); }
  function bfInkApply(rig, P) {
    rig.incOn = clamp(P.inc); if (rig.incW !== P.incW) { rig.incW = P.incW; for (const [e, f] of rig.incs) if (f > 0) e.setAttribute('stroke-width', f2(P.incW * f)); for (const [e, f] of rig.dark) e.setAttribute('stroke-width', f2(P.incW * 0.85 * f)); }
    bfInkVis(rig);
  }
  const bfWearFilter = (kit) => { const id = 'bfw' + kit.uid; const f = $('filter', { id, x: '-5%', y: '-5%', width: '110%', height: '110%' }, kit.defs);
    $('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.09, numOctaves: 2, seed: 21, result: 'n' }, f); $('feColorMatrix', { in: 'n', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0', result: 'na' }, f);
    const c1 = $('feComponentTransfer', { in: 'na', result: 'holes' }, f); $('feFuncA', { type: 'discrete', tableValues: '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1' }, c1);
    $('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.014, numOctaves: 2, seed: 5, result: 'n2' }, f); $('feColorMatrix', { in: 'n2', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0', result: 'na2' }, f);
    const c2 = $('feComponentTransfer', { in: 'na2', result: 'patch' }, f); $('feFuncA', { type: 'discrete', tableValues: '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1' }, c2);
    $('feComposite', { in: 'holes', in2: 'patch', operator: 'over', result: 'allholes' }, f); $('feComposite', { in: 'SourceGraphic', in2: 'allholes', operator: 'out' }, f); return id; };
  // swaddled bundle drawn along +x, centred at 0 (baby head at +x end, or a faceless stone lump)
  function bfBundle(kit, p) {
    const g = $('g', {}, p), K = BF.K, R = BF.red, ink = kit.ink, F = kit.fill;
    F(g, 'M-36 -9 C-34 -16 -10 -15 8 -13 L24 -11 L24 11 L8 13 C-10 15 -34 16 -36 9 Z', K);
    for (const x of [-26, -12, 2, 16]) F(g, `M${x} -14 L${x + 7} -14 L${x + 3} 14 L${x - 4} 14 Z`, R);
    for (const x of [-19, -5, 9]) ink(g, `M${x} -13 L${x - 3} 13`, 0.6);
    ink(g, 'M-34 -3 C-20 -4 0 -3 22 -4', 0.55); ink(g, 'M-34 4 C-20 5 0 4 22 4', 0.55);
    const baby = $('g', {}, g), stone = $('g', { opacity: 0 }, g);
    F(baby, 'M22 -8 C30 -17 44 -15 46 -5 C47 0 44 4 41 7 C39 12 33 13 27 12 L22 10 Z', K); ink(baby, 'M38 -5 C41 -8 44 -6 44 -3 C41 -2 39 -3 38 -5 Z', 0.7); kit.dot(baby, 41, -4.6, 0.9); ink(baby, 'M25 -10 C31 -14 38 -14 42 -12', 0.6); F(baby, 'M22 -12 L30 -12 L28 12 L22 12 Z', R);
    F(stone, 'M22 -12 C34 -18 46 -10 47 0 C47 9 38 14 28 13 L22 11 Z', K); ink(stone, 'M28 -12 C36 -9 40 -3 38 5', 0.7); ink(stone, 'M34 -14 C42 -8 44 2 40 9', 0.55); ink(stone, 'M30 -4 L36 2 L33 8', 0.55); F(stone, 'M22 -12 L30 -12 L28 12 L22 12 Z', R);
    return { g, baby, stone };
  }

  // eyes / brows shared by the bf men: eye joint at (6,-1) scales for blink, pupil joint shifts for look
  function buildBfMan(cron, variant) {
    const hi = !!variant, rig = newRig(), root = $('g'), mk = zmMkr(rig), kit = bfKit(rig, root), K = BF.K, R = BF.red, u = kit.uid, ink = kit.ink, F = kit.fill, S = cron ? 1.6 : 1;
    const wearId = bfWearFilter(kit), off = $('g', { transform: `scale(${S}) translate(-20 -521)` }, root);
    const lift = $('g', {}, off), grad = $('linearGradient', { id: 'bfgg' + u, x1: 0, y1: 0, x2: 0, y2: 1 }, kit.defs);
    [[0, '#a86d1c'], [0.3, BF.goldHi], [0.55, BF.gold], [1, BF.goldLo]].forEach(([o, c]) => $('stop', { offset: o, 'stop-color': c }, grad));
    const cU = $('clipPath', { id: 'bfU' + u, clipPathUnits: 'userSpaceOnUse' }, kit.defs); $('path', { d: 'M-300 -300 L300 -300 L300 22 L34 25 L6 22 L-300 22 Z' }, cU);
    const cL = $('clipPath', { id: 'bfL' + u, clipPathUnits: 'userSpaceOnUse' }, kit.defs); $('path', { d: 'M-300 22 L6 22 L34 25 L300 22 L300 400 L-300 400 Z' }, cL);
    // --- legs (thigh joint at hip, shank joint at knee). Back leg behind torso, front leg after it.
    const mkLeg = (pa, pb, foot, hip, knee, lines) => { const th = joint(lift, hip[0], hip[1]); F(th.c, bfLimb(pa), K); const kn = joint(th.c, knee[0], knee[1]); F(kn.c, bfLimb(pb), K); F(kn.c, foot, K); ell(kn.c, knee[0], knee[1], 17, 17, K); lines(th.c, kn.c); return { th, kn }; };
    rig.lB = mkLeg([[-22, 292, 30, 24], [-46, 338, 29, 25], [-66, 380, 20, 18]], [[-66, 380, 20, 18], [-79, 404, 15, 14], [-93, 432, 19, 11], [-109, 466, 12, 9], [-121, 494, 9, 8]], 'M-131 490 L-112 492 C-98 503 -82 509 -66 514 C-62 516 -62 521 -68 521 L-137 521 C-141 511 -139 498 -131 490 Z', [-22, 292], [-66, 380], (T, Kc) => {
      ink(T, 'M-30 330 C-42 350 -54 368 -62 386'); ink(Kc, 'M-70 392 C-62 396 -60 406 -64 414'); ink(Kc, 'M-90 436 C-96 450 -104 464 -112 474'); kit.ring(Kc, -120, 496, 4); for (const fx of [-86, -76]) ink(Kc, `M${fx} 512 L${fx + 2} 520`); });
    const tj = joint(lift, 0, 250), T = tj.c; rig.tj = tj;
    // --- back arm (raised: holds bolt / harpe)
    const abj = joint(T, -58, 124), abe = joint(abj.c, -114, 60); rig.abj = abj; rig.abe = abe;
    F(abj.c, bfLimb([[-58, 124, 18, 18], [-88, 94, 16, 15], [-114, 60, 13, 13]]), K); F(abe.c, bfLimb([[-114, 60, 13, 13], [-114, 12, 12, 11], [-104, -52, 10, 10]]), K); ell(abe.c, -114, 60, 14, 14, K); ell(abe.c, -103, -66, 13, 12, K);
    ink(abj.c, 'M-100 84 C-110 86 -114 76 -110 68'); ink(abe.c, 'M-108 -34 L-98 -36'); ink(abe.c, 'M-112 -72 C-104 -76 -96 -74 -92 -68'); ink(abe.c, 'M-114 -62 C-106 -64 -98 -62 -93 -58');
    // weapon joint at the fist
    const wj = joint(abe.c, -103, -66); rig.wj = wj; const WG = $('g', {}, wj.c);
    const bolt = $('g', { transform: 'translate(-103 -66) rotate(-11) scale(0.7)' }, WG), G1 = `url(#bfgg${u})`;
    const flame = (g, d, ang, len, wd) => { const r = ang * Math.PI / 180, ex = Math.cos(r) * len * d, ey = Math.sin(r) * len, nx = -Math.sin(r) * wd * d, ny = Math.cos(r) * wd, bx = 106 * d;
      $('path', { d: `M${bx} ${-wd * 0.7} C${bx + ex * 0.35 + nx} ${ey * 0.35 - ny} ${bx + ex * 0.7 - nx * 0.6} ${ey * 0.7 + ny * 0.6} ${bx + ex} ${ey} C${bx + ex * 0.6 + nx * 0.2} ${ey * 0.6 + ny * 1.4} ${bx + ex * 0.3 + nx * 1.2} ${ey * 0.3 + ny * 0.6} ${bx} ${wd * 0.7} Z`, fill: G1, stroke: BF.goldLo, 'stroke-width': 1.2, 'vector-effect': 'non-scaling-stroke' }, g);
      $('path', { d: `M${bx + ex * 0.1} ${ey * 0.1} Q${bx + ex * 0.4 + nx * 0.5} ${ey * 0.4 + ny * 0.5} ${bx + ex * 0.6} ${ey * 0.6} T${bx + ex * 0.92} ${ey * 0.92}`, fill: 'none', stroke: BF.goldLo, 'stroke-width': 1.1, 'vector-effect': 'non-scaling-stroke' }, g); };
    for (const d of [1, -1]) { $('path', { d: `M0 -6 C${30 * d} -7 ${60 * d} -15 ${84 * d} -14 C${100 * d} -12 ${112 * d} -5 ${120 * d} 0 C${112 * d} 5 ${100 * d} 12 ${84 * d} 14 C${60 * d} 15 ${30 * d} 7 0 6 Z`, fill: G1 }, bolt); flame(bolt, d, 0, 92, 11); flame(bolt, d, -22, 74, 10); flame(bolt, d, 22, 74, 10);
      $('path', { d: `M${12 * d} -2 C${40 * d} -6 ${80 * d} -9 ${116 * d} -1`, fill: 'none', stroke: BF.goldHi, 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }, bolt); $('path', { d: `M${24 * d} -8 L${24 * d} 8 M${40 * d} -11 L${40 * d} 11 M${96 * d} -9 L${96 * d} 9`, fill: 'none', stroke: BF.goldLo, 'stroke-width': 1.6, 'vector-effect': 'non-scaling-stroke' }, bolt); }
    $('rect', { x: -10, y: -8, width: 20, height: 16, rx: 3, fill: BF.goldLo }, bolt); ell(abe.c, -103, -66, 13, 12, K); rig.bolt = bolt;
    // harpe (Cronus): shaft up from the fist, sickle blade curving forward, black with a purple-red edge
    const harpe = $('g', { opacity: 0 }, WG); F(harpe, bfLimb([[-103, -50, 4.5, 4.5], [-103, -250, 3.5, 3.5]]), K);
    F(harpe, 'M-103 -246 C-90 -300 -20 -318 40 -262 C46 -256 44 -250 38 -254 C-14 -286 -70 -262 -103 -222 Z', K);
    F(harpe, 'M-103 -246 C-90 -300 -20 -318 40 -262 C-10 -296 -82 -280 -103 -236 Z', R); ink(harpe, 'M-96 -232 C-70 -262 -30 -280 20 -266', 0.8); ink(harpe, 'M-103 -200 L-103 -120', 0.6); F(harpe, 'M-110 -256 L-96 -256 L-96 -240 L-110 -240 Z', R); rig.harpe = harpe;
    // --- torso, chiton, himation band
    F(T, bfCr([[-24, 100], [-58, 107], [-71, 124], [-62, 168], [-50, 200], [-34, 222], [-40, 254], [-58, 286], [-76, 316], [-38, 311], [0, 317], [46, 311], [90, 316], [72, 286], [54, 256], [40, 224], [56, 190], [68, 156], [62, 124], [46, 106], [14, 100]], true), K);
    F(T, 'M30 102 C44 100 58 106 64 118 C40 150 0 196 -36 226 L-44 206 C-10 176 20 140 30 102 Z', K);
    F(T, 'M30 102 C44 100 58 106 64 118 L58 124 C52 114 42 108 32 110 Z', R); F(T, 'M-36 226 C0 196 40 150 64 118 L58 124 C34 154 -2 198 -38 220 Z', R);
    F(T, 'M-76 304 L-38 299 L0 305 L46 299 L88 304 L90 316 L46 311 L0 317 L-38 311 L-76 316 Z', R);
    if (cron) { F(T, 'M-70 124 C-50 112 -30 104 -24 100 L-34 150 C-50 180 -56 210 -50 236 L-64 226 C-72 190 -74 150 -70 124 Z', R); F(T, 'M-80 322 L88 322 L86 332 L-78 332 Z', R); }
    for (const [x, y] of [[-26, 262], [12, 258], [-48, 284], [28, 282], [-6, 286]]) for (const [dx, dy] of [[0, 0], [5, 3], [0, 6]]) ell(T, x + dx, y + dy, 2.4, 2.4, BF.white);
    ink(T, 'M-22 104 C-6 110 8 110 18 104'); ink(T, 'M-62 134 C-54 124 -46 120 -40 122'); ink(T, 'M64 132 C70 140 72 146 70 152'); ink(T, 'M-36 224 C-6 230 24 230 42 224'); ink(T, 'M-38 232 C-6 238 24 238 44 232');
    if (hi) { for (let k = 0; k < 9; k++) { const x = -50 + k * 9; ink(T, `M${x} ${118 + Math.abs(k - 4) * 2} C${x - 2} 150 ${x + 2} 180 ${x - 1} 214`, 0.6); } ink(T, 'M-56 112 C-40 106 -20 104 0 106', 0.7); }
    ink(T, 'M40 124 C16 156 -10 186 -36 210', 0.85); ink(T, 'M46 134 C24 164 -2 192 -30 216', 0.85);
    const nP = hi ? 14 : 9; for (let k = 0; k < nP; k++) { const t = k / (nP - 1), x = -34 + t * 76; ink(T, `M${x.toFixed(1)} 240 C${(x - 3).toFixed(1)} 262 ${(x - 6 + t * 10).toFixed(1)} 282 ${(x - 14 + t * 30).toFixed(1)} 302`, 0.85); }
    // --- head (neck pivot), back hair, wreath, face
    const hd = joint(T, 2, 62), H = hd.c; rig.hd = hd;
    F(H, bfCr([[-16, -57], [-44, -52], [-62, -32], [-66, -4], [-64, 30], [-68, 70], [-73, 116], [-58, 124], [-42, 120], [-26, 117], [-16, 70], [-18, 20], [-2, -46]], true), K);
    if (cron) for (const [a, b, c, d] of [[-40, -50, -66, -78], [-18, -58, -30, -92], [-54, -42, -90, -62]]) F(H, `M${a} ${b} L${c} ${d} L${a + 18} ${b - 6} Z`, K);
    const headD = 'M-16 -57 C4 -59 16 -48 17 -33 C20 -24 25 -18 27 -12 L44 11 C45 14 42 16 37 16 L37 19 C40 20 40 23 37 24 L33 25 C37 26 37 29 35 30 C38 50 43 78 50 108 L48 112 C32 100 16 84 4 66 C12 82 22 96 34 110 L-40 112 L-30 0 Z';
    F(H, 'M-30 10 L8 20 L6 70 L16 96 L-40 112 Z', K);
    const upG = $('g', { 'clip-path': `url(#bfU${u})` }, H); F(upG, headD, K);
    F(H, 'M16 -31 C0 -42 -32 -45 -61 -27 L-62 -20 C-32 -38 -2 -35 14 -24 Z', R);
    const nT = hi ? 6 : 4, tw = 40 / nT;
    for (let k = 0; k < nT; k++) { const xc = -24 - k * tw - tw / 2;
      if (hi) { ink(H, `M${xc + tw / 2} -16 C${xc + tw / 2 - 2} 30 ${xc + tw / 2 - 2} 70 ${xc + tw / 2 - 4} 116`, 0.8); for (let y = -10; y < 114; y += 5.2) { const xx = xc - y * 0.025; ink(H, `M${(xx - tw / 2 + 1.2).toFixed(1)} ${y.toFixed(1)} Q${xx.toFixed(1)} ${(y + 3.4).toFixed(1)} ${(xx + tw / 2 - 1.2).toFixed(1)} ${y.toFixed(1)}`, 0.75); } }
      else { ink(H, `M${xc + tw / 2} -14 C${xc + tw / 2 - 2} 30 ${xc + tw / 2 - 2} 70 ${xc + tw / 2 - 4} 114`); for (let y = -4; y < 110; y += 10) ink(H, `M${xc - tw / 2 + 1} ${y} L${xc + tw / 2 - 1} ${y + 1.5}`, 0.7); } }
    ink(H, 'M-18 -4 C-28 -6 -32 8 -28 16 C-24 22 -16 20 -16 14'); ink(H, 'M-21 2 C-25 6 -24 11 -20 12');
    for (let i = 0; i < 5; i++) { const x = 14 - i * 7.5, y = -27 - i * 1.6; kit.ring(H, x, y, 2.6); if (hi) kit.dot(H, x, y, 0.9); }
    for (let i = 0; i < (hi ? 9 : 5); i++) { const t = i / ((hi ? 9 : 5) - 1), x = 10 - t * 66; ink(H, `M${(x + 3).toFixed(1)} ${(-56 + Math.pow(t - 0.3, 2) * 30).toFixed(1)} Q${(x - 1).toFixed(1)} -52 ${(x - 4).toFixed(1)} ${(-49 + t * 8).toFixed(1)}`, 0.8); }
    [[10, -37], [0, -41], [-11, -44], [-22, -45], [-33, -43], [-44, -40], [-54, -34]].forEach(([x, y], i) => { const a = -172 + i * 7 + (i % 2 ? 22 : -10); const lg = $('g', { transform: `translate(${x} ${y - 4}) rotate(${a})` }, H); const lf = 'M-9 0 C-4 -4 4 -4 9 0 C4 4 -4 4 -9 0 Z'; F(lg, lf, i % 2 ? R : K); ink(lg, i % 2 ? 'M-8 0 L8 0' : lf, 0.6); });
    // eye (almond seen from the front on the profile), brow, nose
    const ej = joint(H, 6, -1); rig.ej = ej;
    const alm = 'M-11 0 C-3 -8 12 -9 23 -1 C12 6 -2 6 -11 0 Z';
    if (cron) F(ej.c, alm, BF.white);
    const pj = joint(ej.c, 6, -1); rig.pj = pj;
    ink(ej.c, alm); ink(ej.c, 'M-11 0 L-15 1'); kit.ring(pj.c, 6, -1, 4.4); if (cron) F(pj.c, 'M1.6 -1 a4.4 4.4 0 1 0 8.8 0 a4.4 4.4 0 1 0 -8.8 0 Z', K); kit.dot(pj.c, 6, -1, 1.5);
    const bj = joint(H, 7, -13); rig.bj = bj; ink(bj.c, 'M-12 -11 C0 -17 15 -16 26 -9', cron ? 1.5 : 1); if (cron) { ink(bj.c, 'M-6 -9 C2 -12 12 -12 20 -8', 0.7); }
    ink(H, 'M37 13 C34 11 34 8 37 6');
    // jaw: lower face + beard rotates about the cheek hinge (6,22); the gap shows the background (shadow-only abnormal opening is for zeus-shadow)
    const jw = joint(H, 6, 22), J = jw.c; rig.jw = jw;
    const loG = $('g', { 'clip-path': `url(#bfL${u})` }, J); F(loG, headD, K); F(loG, 'M2 60 L50 112 L30 114 L-6 100 Z', K);
    rig.mouth = ink(J, 'M25.5 25 Q29.5 25 33.5 25'); ink(J, 'M37 18 C31 20 25 22 20 27 C18 30 17 33 15 37'); ink(J, 'M-13 12 C-10 22 -6 30 2 36'); ink(J, 'M4 66 C16 84 32 100 48 111');
    const nB = hi ? 18 : 8; for (let k = 0; k < nB; k++) { const t = k / (nB - 1), x0 = -10 + t * 42, y0 = 14 + Math.sin(t * Math.PI * 0.95) * 22 + t * 8, x1 = 20 + t * 28, y1 = 80 + t * 30, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; ink(J, `M${x0.toFixed(1)} ${y0.toFixed(1)} Q${(mx - 5).toFixed(1)} ${(my - 6).toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)} T${x1.toFixed(1)} ${y1.toFixed(1)}`, 0.85); }
    mk('jaw', J, 30, 26);
    // --- front arm (reaches / feeds), open hand, himation drape hanging from the forearm
    const afj = joint(T, 48, 122), afe = joint(afj.c, 118, 150); rig.afj = afj; rig.afe = afe;
    F(afj.c, bfLimb([[48, 122, 17, 17], [84, 138, 15, 14], [118, 150, 12, 12]]), K); F(afe.c, bfLimb([[118, 150, 12, 12], [150, 143, 10, 10], [172, 135, 8, 8]]), K); ell(afe.c, 118, 150, 13, 13, K);
    F(afe.c, 'M168 126 C176 120 188 117 200 118 C206 119 206 124 200 125 L188 126 C196 127 206 128 210 131 C213 134 209 137 203 136 L188 135 C184 142 176 146 168 144 Z M176 127 C180 118 186 110 190 108 C194 107 194 112 191 116 L184 126 Z', K);
    ink(afe.c, 'M188 126 L172 130'); ink(afe.c, 'M188 135 L172 136'); ink(afe.c, 'M168 128 L168 142');
    const dr = joint(afe.c, 126, 145), DR = dr.c; rig.dr = dr; const dL = bfZig(98, 150, 112, 300, 6, -6, 1), dR = bfZig(154, 142, 140, 300, 6, 6, 1);
    F(DR, bfPts([[92, 140], ...dL, [126, 318], ...dR.slice().reverse(), [160, 134], [130, 140]]), K);
    F(DR, bfPts([[154, 142], ...dR, [126, 318], [130, 300], ...dR.map((p) => [p[0] - 8, p[1]]).reverse(), [146, 142]]), R);
    ink(DR, 'M112 156 C114 200 118 250 124 304', 0.85); ink(DR, 'M126 150 C128 200 130 250 128 308', 0.85);
    for (const [x, y] of [[118, 190], [124, 238], [120, 276]]) for (const [dx, dy] of [[0, 0], [5, 3], [0, 6]]) ell(DR, x + dx, y + dy, 2.2, 2.2, BF.white);
    // front leg
    rig.lF = mkLeg([[26, 292, 27, 27], [60, 334, 25, 29], [92, 375, 18, 21]], [[92, 375, 18, 21], [107, 402, 15, 14], [118, 430, 20, 11], [128, 462, 13, 9], [136, 494, 9, 8]], 'M126 490 L146 492 C160 503 176 509 192 514 C196 516 196 521 190 521 L122 521 C118 511 119 498 126 490 Z', [26, 292], [92, 375], (Tt, Kc) => {
      ink(Tt, 'M44 330 C60 346 74 362 84 380'); ink(Kc, 'M100 392 C110 394 116 402 114 412'); ink(Kc, 'M96 410 C104 416 108 424 106 432'); ink(Kc, 'M108 432 C112 448 118 462 124 470'); kit.ring(Kc, 134, 496, 4); for (const fx of [170, 180]) ink(Kc, `M${fx} 512 L${fx + 2} 520`); });
    mk('head', H, 8, -4); mk('eye', ej.c, 6, -1); mk('mouth', J, 30, 26); mk('hand', afe.c, 192, 128); mk('handL', abe.c, -103, -66); mk('bolt', wj.c, -103, -66); mk('body', T, 0, 200);
    rig.root = root; rig.off = off;
    rig.N = { bodyY: 0, bodyRot: cron ? 7 : 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: cron ? 5 : 0, hx: 0, jaw: 0, talk: 0, smile: 0, brow: 0, anger: 0, fear: 0, look: 0, lookY: 0, eye: 1, stand: 0, aB: [0, 0], aF: [0, 0], lB: [0, 0], lF: [0, 0], bolt: cron ? 0 : 1, harpe: cron ? 1 : 0, wAng: 0, drape: 0, inc: 1, incW: 1.6, wear: 0 };
    rig.apply = (P, t) => {
      const st = clamp(P.stand), jaw = clamp(P.jaw + 0.35 * P.talk, 0, 2);
      const add = (a, b) => [a[0] + b[0] * st, a[1] + b[1] * st], aB = add(P.aB, [-134, -41]), aF = add(P.aF, [66, 44]), lB = add(P.lB, [-27, 3]), lF = add(P.lF, [38.5, -18]);
      lift.setAttribute('transform', `translate(${f2(P.shakeX)} ${f2(P.bodyY + P.shakeY)})`); tj.set(P.bodyRot + 0.4 * Math.sin(t * 1.5), P.sx, P.sy, 0, 0);
      rig.abj.set(aB[0]); rig.abe.set(aB[1]); rig.afj.set(aF[0]); rig.afe.set(aF[1]); rig.lB.th.set(lB[0]); rig.lB.kn.set(lB[1]); rig.lF.th.set(lF[0]); rig.lF.kn.set(lF[1]);
      rig.dr.set(-(aF[0] + aF[1]) + 3 * Math.sin(t * 1.7) + P.drape);
      rig.hd.set(P.head + 0.7 * Math.sin(t * 1.1), 1, 1, P.hx, 0); rig.jw.set(jaw * 26);
      const fe = clamp(P.fear), an = clamp(P.anger), bl = P.eye * (1 - blink(t, 4.2));
      rig.ej.set(0, 1, Math.max(0.08, bl * (1 + 0.32 * fe - 0.18 * an))); rig.pj.set(0, 1, 1, P.look * 3.5, P.lookY * 2);
      rig.bj.set(14 * an - 10 * fe + 6 * P.brow, 1, 1, 0, -5 * fe - 3 * P.brow + 1.5 * an);
      const sm = clamp(P.smile, -1, 1); rig.mouth.setAttribute('d', `M25.5 ${f2(25 - 2 * sm)} Q29.5 ${f2(25 + 2 * sm + 0.01)} 33.5 ${f2(25 - 1.5 * sm)}`);
      rig.wj.set(P.wAng); rig.bolt.setAttribute('display', P.bolt > 0.5 ? 'inline' : 'none'); rig.harpe.setAttribute('opacity', P.harpe > 0.5 ? 1 : 0);
      rig.off.setAttribute('filter', P.wear > 0.5 ? `url(#${wearId})` : 'none'); bfInkApply(rig, P);
    };
    return rig;
  }
  const BFMAN = (cron) => ({ idle: (c) => ({ bodyY: 1.5 * Math.sin(c.t * 1.7), head: (cron ? 5 : 0) + 1.2 * Math.sin(c.t * 1.0), drape: 2 * Math.sin(c.t * 1.2), wAng: 1.5 * Math.sin(c.t * 1.3) }) });
  const ZEUSBF = BFMAN(false), CRONBF = BFMAN(true);

  // ---------------------------------------------------------------- RHEA-BF (white-skinned woman, carries a swaddled bundle). Ported from metis().
  function buildRheaBf(variant = 0) {
    const hi = !!variant, rig = newRig(), root = $('g'), mk = zmMkr(rig), kit = bfKit(rig, root), K = BF.K, R = BF.red, W = BF.white, ink = kit.ink, F = kit.fill, ln = kit.line, u = kit.uid;
    const wearId = bfWearFilter(kit), off = $('g', { transform: 'translate(-30 -501)' }, root), lift = $('g', {}, off);
    // feet
    F(lift, 'M30 468 L50 470 C62 480 74 486 86 492 C90 495 88 500 82 500 L28 500 Z', W); F(lift, 'M-38 470 L-18 472 C-8 482 2 488 14 494 C18 497 16 501 10 501 L-40 501 Z', W);
    const bj = joint(lift, 0, 300); rig.bj = bj; const B = bj.c;
    // peplos column, apoptygma with zigzag red edge
    F(B, bfCr([[-22, 84], [18, 84], [38, 92], [48, 118], [50, 148], [42, 184], [40, 226], [46, 290], [52, 380], [60, 474], [10, 480], [-40, 478], [-44, 390], [-46, 300], [-44, 226], [-52, 180], [-52, 126], [-40, 96]], true), K);
    F(B, 'M-42 98 C-34 88 -22 84 -6 84 L18 84 C34 90 46 106 49 126 C51 146 47 168 43 192 L44 212 L34 220 L28 210 L18 222 L10 210 L0 222 L-10 210 L-20 222 L-30 210 L-40 222 L-48 212 C-52 176 -52 126 -42 98 Z', K);
    F(B, 'M44 200 L44 212 L34 220 L28 210 L18 222 L10 210 L0 222 L-10 210 L-20 222 L-30 210 L-40 222 L-48 212 L-48 200 Z', R);
    ink(B, 'M-48 200 L44 200'); for (let k = 0; k < 5; k++) { const x = -36 + k * 18; ink(B, `M${x} 110 C${x - 2} 140 ${x - 2} 170 ${x + 1} 198`, 0.8); }
    F(B, 'M18 226 L34 226 C38 300 42 390 48 466 L30 468 C26 390 22 300 18 226 Z', R); for (let y = 240; y < 462; y += 22) { const x = 26 + (y - 226) * 0.05; ink(B, `M${x - 7} ${y} L${x + 7} ${y}`, 0.8); kit.dot(B, x, y + 11, 1.4); }
    for (let row = 0; row < 8; row++) for (let col = 0; col < 3; col++) { const y = 244 + row * 27 + (col % 2) * 13, x = -34 + col * 16; if (x > 12) continue; ink(B, `M${x - 4} ${y} L${x + 4} ${y} M${x} ${y - 4} L${x} ${y + 4}`, 0.8); }
    F(B, 'M-41 448 C-10 452 30 450 58 446 L60 472 L10 478 L-40 476 Z', R); ink(B, 'M-41 448 C-10 452 30 450 58 446'); ink(B, 'M-41 458 C-10 462 30 460 59 456', 0.7);
    for (let k = 0; k < (hi ? 7 : 4); k++) { const x = -38 + k * (hi ? 8 : 12); ink(B, `M${x} 230 C${x - 1} 300 ${x - 2} 380 ${x - 2} 444`, 0.75); }
    // far arm (palm raised for speech; carries the bundle's far end when `hold`)
    const faj = joint(B, 34, 106), fae = joint(faj.c, 70, 180); rig.faj = faj; rig.fae = fae;
    F(faj.c, bfLimb([[34, 106, 11, 11], [54, 146, 10, 10], [70, 180, 9, 9]]), W); F(fae.c, bfLimb([[70, 180, 9, 9], [88, 160, 8, 8], [100, 134, 7, 7]]), W); ell(fae.c, 70, 180, 10, 10, W);
    F(fae.c, 'M94 138 C94 126 96 114 100 106 C102 102 106 103 105 108 L104 120 L108 104 C110 100 114 102 113 106 L110 122 L114 110 C116 106 120 108 118 112 L114 130 C112 138 106 144 98 144 Z', W);
    ln(fae.c, 'M96 140 L102 136', 0.7);
    // bundle rides on the near forearm (FK computed in apply)
    const bd = joint(B, 30, 222); rig.bd = bd; const bun = bfBundle(kit, bd.c); bun.g.setAttribute('transform', 'translate(36 218) rotate(43)'); rig.bun = bun;
    // near arm
    const naj = joint(B, 0, 100), nae = joint(naj.c, -4, 190); rig.naj = naj; rig.nae = nae;
    F(naj.c, bfLimb([[0, 100, 12, 12], [-6, 146, 11, 10], [-4, 190, 9, 9]]), W); F(nae.c, bfLimb([[-4, 190, 9, 9], [14, 214, 8, 8], [30, 222, 7, 7]]), W); ell(nae.c, -4, 190, 10, 10, W);
    F(nae.c, 'M26 214 C34 210 44 214 45 224 C46 232 40 236 32 234 C26 232 22 224 26 214 Z', W); ln(nae.c, 'M34 222 L40 224', 0.7);
    F(B, 'M-30 80 C-30 70 30 70 30 80 Z', W);
    // head: neck, white face, hair, fillet, ear, face lines
    const hd = joint(B, 0, 56), H = hd.c; rig.hd = hd;
    F(H, bfCr([[16, -34], [2, -52], [-24, -55], [-50, -46], [-60, -18], [-60, 40], [-62, 110], [-64, 168], [-48, 176], [-34, 170], [-28, 110], [-20, 40], [-14, 0], [-4, -24], [12, -28]], true), K);
    F(H, 'M13 -30 L25 -11 L37 10 C37 13 34 14 30 13.5 L32 18 L28 20.5 L31 23 C31 28 30 31 27 34 C22 39 14 41 8 41 L13 90 L-16 90 L-16 36 L-14 -10 Z', W);
    F(H, 'M17 -32 C14 -46 0 -55 -22 -55 C-34 -55 -44 -49 -50 -40 L-18 -6 C-14 -16 -4 -24 12 -27 Z', K); F(H, 'M-14 -10 C-18 2 -18 20 -16 40 L-30 40 L-34 -14 Z', K);
    F(H, 'M-8 2 C-14 0 -16 12 -12 18 C-8 20 -5 16 -6 10 Z', W); ell(H, -10, 23, 3.2, 3.2, R);
    F(H, 'M15 -28 C0 -40 -30 -46 -56 -34 L-58 -27 C-30 -38 -2 -34 12 -22 Z', R);
    // veil edge (red) along the back of the hair
    F(H, 'M-50 -40 C-62 -22 -62 10 -60 40 L-56 40 C-56 10 -56 -20 -46 -38 Z', R);
    const ej = joint(H, 8, -1); rig.ej = ej; ln(ej.c, 'M-7 0 C0 -6 11 -6 19 -1 C11 3 0 3 -7 0'); ell(ej.c, 8, -0.6, 2.1, 2.1, K);
    const brj = joint(H, 7, -10); rig.brj = brj; ln(brj.c, 'M-16 1 C-5 -5 7 -4 16 2', 1.1);
    F(H, 'M-20 82 C-8 96 8 96 20 82 L26 104 L-26 104 Z', K); F(H, 'M-20 82 C-8 96 8 96 20 82 L22 88 C8 102 -8 102 -22 88 Z', R);
    ln(H, 'M33 10 C30 8 30 5 32 3', 0.8); ln(H, 'M-10 6 C-12 10 -11 14 -9 15', 0.8); ln(H, 'M6 48 C10 52 14 52 16 50', 0.6);
    rig.mouth = ln(H, 'M21 21 L28 21');
    for (let i = 0; i < 6; i++) { const t = i / 5, x = 13 - 44 * t, y = -33 - 12 * Math.sin(t * Math.PI * 0.85); kit.ring(H, x, y, 3); }
    const nT2 = hi ? 5 : 3, tw = 30 / nT2; for (let k = 0; k < nT2; k++) { const xc = -30 - k * tw - tw / 2; for (let y = -6; y < 166; y += hi ? 7 : 9) { const e = $('ellipse', { cx: (xc - y * 0.02).toFixed(1), cy: y, rx: (tw / 2 - 0.8).toFixed(1), ry: hi ? 3.1 : 3.8, fill: 'none', stroke: BF.inc, 'stroke-width': 1.2, 'vector-effect': 'non-scaling-stroke' }, H); rig.incs.push([e, 0.75]); } }
    mk('head', H, 8, -4); mk('eye', ej.c, 8, -1); mk('mouth', H, 24, 21); mk('hand', nae.c, 36, 226); mk('handL', fae.c, 100, 140); mk('bundle', bd.c, 60, 190); mk('body', B, 0, 250);
    rig.root = root; rig.off = off;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, hx: 0, talk: 0, smile: 0, fear: 0, sad: 0, look: 0, eye: 1, hold: 0, offer: 0, palm: 0, bundle: 0, stone: 0, nA: [0, 0], fA: [0, 0], inc: 1, incW: 1.6, wear: 0 };
    // arm presets (degrees added to the rest pose): hold = bundle cradled, offer = arms stretched forward
    const NH = [-12, -38.5], FH = [11, 36], NO = [-26, -52], FO = [-6, 22];
    rig.apply = (P, t) => {
      const hh = clamp(P.hold), of = clamp(P.offer);
      let nA = zmMixA(P.nA, NH, hh), fA = zmMixA(P.fA, FH, hh); nA = zmMixA(nA, NO, of); fA = zmMixA(fA, FO, of);
      fA = [fA[0], fA[1] - 0 + 0 * P.palm]; const pl = clamp(P.palm);
      rig.bj.set(P.bodyRot + 0.4 * Math.sin(t * 1.4), P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY);
      rig.naj.set(nA[0]); rig.nae.set(nA[1]); rig.faj.set(fA[0] - 20 * pl * (1 - hh)); rig.fae.set(fA[1] + 10 * pl * (1 - hh));
      // forward kinematics of the near hand -> bundle pose
      const rot = (x, y, a) => { const r = a * rad; return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]; };
      const S0 = [0, 100], E0 = [-4, 190], H0 = [30, 222], a1 = nA[0], a2 = nA[0] + nA[1];
      const e1 = rot(E0[0] - S0[0], E0[1] - S0[1], a1), E = [S0[0] + e1[0], S0[1] + e1[1]], h1 = rot(H0[0] - E0[0], H0[1] - E0[1], a2), Hh = [E[0] + h1[0], E[1] + h1[1]];
      rig.bd.set(a2, 1, 1, Hh[0] - H0[0], Hh[1] - H0[1]); rig.bd.g.setAttribute('display', P.bundle > 0.5 ? 'inline' : 'none');
      rig.bun.stone.setAttribute('opacity', P.stone > 0.5 ? 1 : 0); rig.bun.baby.setAttribute('opacity', P.stone > 0.5 ? 0 : 1);
      const fe = clamp(P.fear), sd = clamp(P.sad);
      rig.hd.set(P.head + 0.6 * Math.sin(t * 1.0) + 3 * sd, 1, 1, P.hx, 0); rig.ej.set(0, 1, Math.max(0.1, P.eye * (1 - blink(t, 4.6)) * (1 + 0.3 * fe)), P.look * 0, 0);
      rig.brj.set(-8 * fe + 9 * sd, 1, 1, 0, -4 * fe - 2 * sd);
      const tk = clamp(P.talk), sm = clamp(P.smile, -1, 1); rig.mouth.setAttribute('d', `M21 ${f2(21 - sm * 1.5)} Q24.5 ${f2(21 + tk * 3 + sm * 1.5 + 0.01)} 28 ${f2(21 - sm * 1.2 + tk * 0.5)}`);
      rig.off.setAttribute('filter', P.wear > 0.5 ? `url(#${wearId})` : 'none'); bfInkApply(rig, P);
    };
    return rig;
  }
  const RHEABF = { idle: (c) => ({ bodyY: 1.2 * Math.sin(c.t * 1.4), head: 1.0 * Math.sin(c.t * 0.9) }) };

  // ---------------------------------------------------------------- BABE-BF (swaddled baby Zeus / the stone in swaddling): `stone` 0/1, `wriggle`. Feet at y=0; baked x2.4.
  function buildBabeBf(variant = 0) {
    const rig = newRig(), root = $('g'), mk = zmMkr(rig), kit = bfKit(rig, root), wearId = bfWearFilter(kit), off = $('g', { transform: 'scale(2.4) translate(0 -14)' }, root), j = joint(off, 0, 0); const bun = bfBundle(kit, j.c);
    mk('head', j.c, 41, -4); mk('eye', j.c, 41, -4); mk('body', j.c, 0, 0); rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, stone: 0, wriggle: 0, inc: 1, incW: 1.6, wear: 0 };
    rig.apply = (P, t) => { j.set(P.bodyRot + 4 * clamp(P.wriggle) * Math.sin(t * 9), P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY); bun.stone.setAttribute('opacity', P.stone > 0.5 ? 1 : 0); bun.baby.setAttribute('opacity', P.stone > 0.5 ? 0 : 1); off.setAttribute('filter', P.wear > 0.5 ? `url(#${wearId})` : 'none'); bfInkApply(rig, P); };
    return rig;
  }
  const BABEBF = { idle: (c) => ({ bodyY: 0.8 * Math.sin(c.t * 1.6) }) };
  [ZEUSBF, CRONBF, RHEABF, BABEBF].forEach((T) => { T.fade = T.idle; });

  [ZEUS, ZSHADOW, METIS, ATHENA, HEPH, CRONUS].forEach((T) => { T.fade = T.idle; });

  // ---------------------------------------------------------------- ep zeus-metis ACTIONS (sn-motion). Every action = the kind's idle (breath, sway, cloth lag) + overrides.
  // Rules: anticipation -> action -> overshoot -> settle; limbs/cloth/hair lag the body (overlap); nothing > 3 Hz except the deliberate steps of the "entity" kinds (cronus*, zeus-shadow = held pose + snap, humans stay smooth).
  const mapv = (f, ...vs) => Array.isArray(vs[0]) ? vs[0].map((_, i) => f(...vs.map((v) => v[i]))) : f(...vs);
  // kf(x, [[t,v],..]): C1 Hermite through keys (zero velocity at first/last key), v = number or array. Overshoot = put a key beyond the target.
  const kf = (x, K) => { const n = K.length; if (x <= K[0][0]) return K[0][1]; if (x >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (x >= K[i + 1][0]) i++;
    const [t0, v0] = K[i], [t1, v1] = K[i + 1], h = t1 - t0, s = (x - t0) / h, s2 = s * s, s3 = s2 * s;
    const m = (j) => (j === 0 || j === n - 1) ? null : mapv((b, a) => (b - a) / (K[j + 1][0] - K[j - 1][0]), K[j + 1][1], K[j - 1][1]);
    const m0 = m(i), m1 = m(i + 1), z = mapv(() => 0, v0);
    return mapv((a, b, ta, tb) => (2 * s3 - 3 * s2 + 1) * a + (s3 - 2 * s2 + s) * h * ta + (-2 * s3 + 3 * s2) * b + (s3 - s2) * h * tb, v0, v1, m0 || z, m1 || z); };
  const stepT = (t, per, ph = 0) => { const x = (t + ph) / per, k = Math.floor(x); return (k + EASE.smooth(clamp((x - k) / 0.2))) * per - ph; };   // held time + snap (entities)
  const sayAmp = (c) => c.p.voice ? (c.amp || 0) : (c.p.say ? 0.3 + 0.3 * Math.abs(Math.sin(c.t * 5.5)) : 0);
  const mkAct = (base, fn) => (c) => Object.assign(base(c), fn(c));
  const Z = (fn) => mkAct(ZEUS.idle, fn), Mt = (fn) => mkAct(METIS.idle, fn), At = (fn) => mkAct(ATHENA.idle, fn), Hp = (fn) => mkAct(HEPH.idle, fn), Cr = (fn) => mkAct(CRONUS.idle, fn);
  const tgt = (c, k, d) => c.p[k] === undefined ? d : c.p[k];
  const zWalkLegs = (f, A, Bd) => ({ lF: legPh(f, 0, A, Bd), lB: legPh(f + Math.PI, 0, A, Bd) });

  Object.assign(ZEUS, {
    'idle-regal': Z((c) => ({ sy: 1 + 0.009 * Math.sin(c.t * 1.5), bodyRot: 0.9 * Math.sin(c.t * 0.7), head: -2.5 + 1.2 * Math.sin(c.t * 0.9 - 0.5), brow: 0.15, hair: 1.8 * Math.sin(c.t * 1.2 - 0.9), beard: 2.5 * Math.sin(c.t * 1.1 - 0.7), cloak: 1.1, aura: 0.75 })),
    'speak-sweet': Z((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.18, -0.25], [0.6, 1.08], [0.85, 1]]), a = sayAmp(c);   // small dip (anticipation) then the smile settles in
      return { talk: a * 0.8, smile: 0.85 * e, eyeCold: Math.min(1, e), brow: -0.1 * e, head: -1 + 3 * e + 1.2 * Math.sin(c.t * 1.1 - 0.6) + 1.5 * a, hx: 2 * e, look: 0.3 * e, bodyRot: 1.5 * e + 0.8 * Math.sin(c.t * 0.8), aL: [-8 - 38 * e - 4 * a * Math.sin(c.t * 2.6), -6 - 66 * e - 5 * a], boltGlow: 0.2 }; }),
    'grip-bolt': Z((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.16, -0.35], [0.5, 1.06], [0.7, 1]]), sh = shiv(c.t, 0.9) * kf(lt, [[0.4, 0], [0.8, 1]]);
      return { aR: [10 + 62 * e + 1.8 * sh, 14 + 112 * e + 2.2 * sh], boltAng: 180 - 30 * e, boltGlow: 0.3 + 0.4 * e, jaw: 0, brow: 0.5 * e, head: 2 + 3 * e, bodyRot: -3 * e, shakeX: 1.4 * sh, look: 0.5 * e }; }),
    'listen-wary': Z((c) => { const e = kf(c.lt, [[0, 0], [0.2, 0.2], [0.55, 1.05], [0.8, 1]]);
      return { wary: 1 * e, look: 0.9 * e, brow: 0.3 * e, head: -6 * e + 1.2 * Math.sin(c.t * 0.9), hx: -8 * e, bodyRot: -5 * e + 0.7 * Math.sin(c.t * 0.7), aR: [10 + 10 * e, 14 + 8 * e], aL: [-8 - 6 * e, -6 - 22 * e], lF: [2 + 5 * e, 0], lB: [-2 - 4 * e, 0], jaw: 0, aura: 0.7 }; }),
    'fear-jaw': Z((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.1, -0.1], [0.3, 1.15], [0.55, 1]]), sh = shiv(c.t, 0.8);
      return { fear: 0.9 * e, look: 1 * e, lookY: 0.2 * e, brow: 0.1, jaw: 0, bodyRot: -4 * e + 0.5 * sh * e, hx: -5 * e, head: -4 * e, shakeX: 0.9 * sh * e, aR: [10 + 14 * e, 14 + 10 * e], aL: [-8 - 12 * e, -6 - 16 * e], aura: 0.7 }; }),
    'walk': Z((c) => { const sp = tgt(c, 'speed', 0.8), A = tgt(c, 'stride', 22), f = 2 * Math.PI * sp * c.lt, e = kf(c.lt, [[0, 0], [0.4, 1]]), sw = Math.sin(f);   // x speed ~ 2*sp*stride*pi/180*300*scale px/s; set cue x to match (no foot slide)
      return Object.assign(zWalkLegs(f, A * e, 34 * e), { bodyY: -5 * e * Math.abs(sw) + 1.6 * Math.sin(c.t * 1.8), bodyRot: 3 * e * Math.sin(f - 0.3), sy: 1 + 0.008 * Math.sin(2 * f), head: -2 + 1.8 * Math.sin(f - 0.8), hx: 2 * e, aR: [10 - 11 * e * sw, 14 + 6 * e * sw], aL: [-8 + 17 * e * sw, -6 + 12 * e * Math.max(0, sw)], cloak: 1.6 + 0.8 * e, beard: 4 * Math.sin(f - 1.0), hair: 3 * Math.sin(f - 1.2) }); }),
    'stride-throne': Z((c) => { const f = 2 * Math.PI * tgt(c, 'speed', 0.62) * c.lt, e = kf(c.lt, [[0, 0], [0.5, 1]]), sw = Math.sin(f);
      return Object.assign(zWalkLegs(f, 18 * e, 30 * e), { bodyY: -3.5 * e * Math.abs(sw) + 1.4 * Math.sin(c.t * 1.8), bodyRot: 1.8 * e * Math.sin(f - 0.3) - 1.5, head: -4 + 1.3 * Math.sin(f - 0.8), brow: 0.2, aR: [10 - 7 * e * sw, 14], aL: [-8 + 12 * e * sw, -6 + 8 * e * Math.max(0, sw)], cloak: 2.0, beard: 3 * Math.sin(f - 1), hair: 2.5 * Math.sin(f - 1.2), aura: 0.8 }); }),
    'sit-enthroned': Z((c) => { const e = kf(c.lt, [[0, 0], [0.18, -0.12], [0.7, 1.06], [0.95, 1]]);   // bodyY keeps the hip on the seat: set actor y so the seat is at the hip line
      return { lF: [86 * e, 4 * e], lB: [78 * e, -2 * e], bodyY: 8 * e + 1.2 * Math.sin(c.t * 1.8), bodyRot: -3 * e, head: -3 * e + 1.2 * Math.sin(c.t * 0.9 - 0.5), brow: 0.25, aR: [10 + 24 * e, 14 + 58 * e], aL: [-8 - 6 * e, -6 + 36 * e], cloak: 0.6, aura: 0.8 }; }),
    'spin-head': Z((c) => { const lt = c.lt, hd = kf(lt, [[0, 0], [0.12, 5], [0.38, -16], [0.62, 12], [0.9, -4], [1.15, 0]]), hx = kf(lt, [[0, 0], [0.12, 2], [0.38, -9], [0.62, 7], [0.9, -2], [1.15, 0]]);   // hunted look-around, 1.2 s, no per-frame noise
      return { head: hd, hx, look: kf(lt, [[0, 0], [0.38, -1], [0.62, 1], [1.0, 0]]), fear: 0.5 * Math.min(1, lt / 0.3), brow: 0.3, bodyRot: -hd * 0.25, hair: -hd * 0.5 + 2, beard: hd * 0.4 }; }),
    'clutch-head': Z((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.15, -0.1], [0.55, 1], [0.75, 0.97], [1.0, 1]]), sh = shiv(c.t, 0.9);
      return { pain: Math.max(0, e), bolt: 0, bodyRot: -2 * (1 - e) + 4 * e + 1.2 * sh * e, shakeX: 1.5 * sh * e, hair: 6 * e + 2 * Math.sin(c.t * 1.7), beard: 3 * Math.sin(c.t * 1.2), aura: 0.9, dark: 0.35 + 0.35 * e, fear: 0.3 * e }; }),
    'pain': Z((c) => { const v = tgt(c, 'v', 1), e = kf(c.lt, [[0, 0], [0.12, -0.05], [0.45, 1.04], [0.65, 1]]) * v, sh = shiv(c.t, 0.8);
      return { pain: Math.max(0, e), bolt: tgt(c, 'bolt', 0), bodyRot: 3 * e + 0.8 * sh * e, shakeX: 1.1 * sh * e, hair: 4 * e, aura: 0.85, dark: 0.3 + 0.5 * e }; }),
    'kneel-collapse': Z((c) => { const lt = c.lt, bY = kf(lt, [[0, 0], [0.22, -5], [0.62, 156], [0.8, 150], [1.0, 150]]), rot = kf(lt, [[0, 0], [0.2, -4], [0.62, 3], [1.2, 15], [1.6, 17]]);   // sway back, knees hit (soft bounce), then fold forward
      return { lF: kf(lt, [[0, [2, 0]], [0.22, [4, 2]], [0.62, [14, -76]], [0.85, [10, -82]]]), lB: kf(lt, [[0, [-2, 0]], [0.22, [-1, 3]], [0.62, [-4, -70]], [0.85, [-6, -80]]]), bodyY: bY, bodyRot: rot, sy: 1 - 0.015 * kf(lt, [[0.55, 0], [0.65, 1], [0.9, 0]]), pain: kf(lt, [[0, 0.3], [0.5, 0.8], [1.0, 1]]), bolt: 0, hair: kf(lt, [[0, 0], [0.62, -6], [1.2, 10]]), cloak: 2 + 4 * kf(lt, [[0.4, 0], [0.7, 1], [1.4, 0.2]]), aura: 0.8, dark: 0.7, head: 6 * Math.min(1, lt / 1.2) }; }),
    'reach-up-brace': Z((c) => { const e = kf(c.lt, [[0, 0], [0.14, -0.12], [0.42, 1.05], [0.6, 1]]), sh = shiv(c.t, 0.8) * e;
      return { aR: [10 + 152 * e, 14 + 160 * e], aL: [-8 - 150 * e, -6 - 164 * e], bolt: 0, bodyRot: -6 * e, head: -9 * e, fear: 0.7 * e, brow: -0.2, look: 0.2 * e, lookY: -0.6 * e, lF: [2 + 6 * e, -20 * e], lB: [-2 - 4 * e, -14 * e], bodyY: 14 * e, shakeX: 1.2 * sh, cloak: 3 }; }),
    'roar': Z((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.22, -0.4], [0.45, 1.1], [0.7, 1]]), j = Math.max(0, kf(lt, [[0, 0], [0.2, 0], [0.4, 0.95], [0.6, 0.85]]));
      return { jaw: j * 0.95, talk: sayAmp(c) * 0.3, brow: 0.8 * Math.max(0, e), head: -10 * e, bodyRot: -5 * e, sy: 1 + 0.018 * kf(lt, [[0, 0], [0.22, 1], [0.5, 0]]), aura: 0.9 + 0.5 * Math.max(0, e), dark: 0.4, cloak: 3 * e + 1, hair: 5 * e }; }),
    'toast': Z((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.2, -0.15], [0.7, 1.06], [0.95, 1]]);
      return { aL: [-8 - 112 * e, -6 - 122 * e], cup: 1, bolt: 0, head: -9 * e, smile: 1 * e, eyeCold: 0, eye: 1 - 0.3 * e, brow: -0.2 * e, bodyRot: -4 * e, hair: -3 * e, beard: 2 * e, aura: 0.7, dark: 0.15 }; }),
    'smile-fade': Z((c) => { const e = kf(c.lt, [[0, 0], [0.3, 0.05], [1.3, 1]]);   // the mouth stays, the warmth leaves the eyes first
      return { smile: 1 - 0.9 * e, eyeCold: Math.min(1, e * 1.5), eye: 0.78 + 0.22 * e, brow: -0.1 * (1 - e), cup: tgt(c, 'cup', 1), head: -3 + 3 * e, dark: 0.15 + 0.3 * e }; }),
    'hand-belly': Z((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.18, -0.15], [0.62, 1.05], [0.85, 1]]), b = tgt(c, 'belly', 0.8);
      return { aR: [10 + 8 * e, 14 - 92 * e], bolt: 0, belly: b * Math.min(1, lt / 0.4), head: 7 * e, lookY: 0.5 * e, look: 0.2 * e, bodyRot: 2 * e, brow: 0.2 * e, dark: 0.5 + 0.3 * e, aura: 0.6 }; }),
    'stare-white': Z((c) => { const e = kf(c.lt, [[0, 0], [0.5, 1]]); return { eyeWhite: e, jaw: 0.25 * e, bolt: 0, aura: 1.1, dark: 1, head: -2 * e, brow: -0.2 * e }; }),
  });

  // wall shadow: the shadow is an entity, so it moves in held poses with quick snaps (stepT); `lag` is fed by the idle/follow time shift
  Object.assign(ZSHADOW, {
    follow: (c) => { const lag = tgt(c, 'lag', 2), tt = c.t - lag / 30, w = tgt(c, 'walk', 0), f = 2 * Math.PI * tgt(c, 'speed', 0.8) * tt;   // feed head/body at t - lag/30: lags the live Zeus by `lag` frames
      return { lag, bodyY: 1.8 * Math.sin(tt * 1.8) - 5 * w * Math.abs(Math.sin(f)), bodyRot: 3 * w * Math.sin(f - 0.3) + 0.9 * Math.sin(tt * 0.7), head: 1.4 * Math.sin(tt * 1.1) + 1.8 * w * Math.sin(f - 0.8) + (c.p.turn || 0), hx: 2 * w }; },
    'jaw-open': (c) => { const lt = c.lt, to = tgt(c, 'to', 1.6), d = tgt(c, 'delay', 0.3), z = Math.max(0, lt - d);   // 3 held snaps: little, wide, widest
      const j = tgt(c, 'from', 0.3) + (to - tgt(c, 'from', 0.3)) * kf(stepT(z, 0.34), [[0, 0], [0.34, 0.45], [0.68, 0.85], [1.02, 1]]);
      return { sjaw: lt < d ? tgt(c, 'from', 0.3) : j, lag: tgt(c, 'lag', 2), bodyY: 1.8 * Math.sin(c.t * 1.8), head: 1.4 * Math.sin(c.t * 1.1) - 3 * Math.min(1, z / 0.6) }; },
    'hunch-cronus': (c) => { const lt = c.lt, e = kf(stepT(lt, 0.5), [[0, 0], [0.5, 0.5], [1.0, 1]]);   // hunched, shoulders skewed: the shadow becomes Cronus
      return { sx: 1 + 0.2 * e, bodyRot: 7 * e, hx: 14 * e, head: 9 * e, sy: 1 - 0.04 * e, lag: tgt(c, 'lag', 2), bodyY: 1.8 * Math.sin(c.t * 1.8) + 6 * e, shadowA: 0.85 }; },
    'eye-open': (c) => { const lt = c.lt, v = kf(lt, [[0, 0], [0.35, 0], [0.5, 0.35], [1.0, 0.35], [1.15, 1]]);   // opens in two held beats, then stares (no blink)
      return { sEye: v, lag: 0, bodyY: 1.2 * Math.sin(c.t * 1.8), head: 0.8 * Math.sin(c.t * 1.1) - 2 * v, shadowA: 0.85 }; },
  });

  Object.assign(METIS, {
    calm: Mt((c) => ({ glow: 0.12, twinkle: 1, head: 1.8 * Math.sin(c.t * 0.8 - 0.3) + 2, hx: 1, smile: 0.2, brow: -0.1, talk: sayAmp(c) * 0.7, aL: [-6 - 5 * Math.sin(c.t * 0.9), -22 + 3 * Math.sin(c.t * 0.9)], aR: [8, 30 + 3 * Math.sin(c.t * 1.1 - 0.5)], bodyRot: 0.8 * Math.sin(c.t * 0.6), hair: 2.2 * Math.sin(c.t * 1.0 - 0.8), look: 0.4 })),
    'offer-cup': Mt((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.2, -0.25], [0.65, 1.07], [0.9, 1]]);
      return { aR: [4 + 76 * e, 6 + 92 * e], aL: [-4 - 8 * e, -3 + 18 * e], bodyRot: -3 * e, head: 4 * e, lookY: 0.4 * e, glow: 0.1, hair: -2.5 * e, smile: 0.1 }; }),
    wary: Mt((c) => { const e = kf(c.lt, [[0, 0], [0.12, -0.15], [0.38, 1.12], [0.6, 1]]);
      return { wary: e, look: 0.5 * e, brow: 0.2 * e, bodyRot: -2 * e, aR: [4 + 16 * e, 6 + 34 * e], aL: [-4 + 6 * e, -3 + 24 * e], head: 1 - 2 * e, glow: 0.05 }; }),
    plead: Mt((c) => { const e = kf(c.lt, [[0, 0], [0.2, -0.1], [0.55, 1.08], [0.8, 1]]), sh = shiv(c.t, 0.7);
      return { plead: Math.max(0, e), fear: 0.45 * e, glow: 0.7 * e, brow: 0.2 * e, head: 3 * e, bodyRot: -2 * e + 0.5 * sh * e, hx: -2 * e, hair: 3 * e, talk: sayAmp(c) * 0.5 }; }),
    recoil: Mt((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.09, 1.2], [0.3, 0.9], [0.6, 1]]);   // fast pull-back (~0.1 s), settles
      return { fear: Math.min(1, e), bodyRot: -9 * e, hx: -8 * e, bodyY: -2 * e, head: -5 * e, aR: [4 + 36 * e, 6 + 96 * e], aL: [-4 + 30 * e, -3 + 90 * e], hair: 9 * e, glow: 0.3 * e, plead: 0.3 * e, look: 0.3 }; }),
    'swallowed-fade': Mt((c) => { const lt = c.lt, u = c.u, e = kf(lt, [[0, 0], [0.25, -0.05], [1.2, 1]]);   // flares, then folds into a silver spark; cue `alpha:[1,0]` finishes it
      const k = Math.max(0, e), sc = 1 - 0.82 * k * k;
      return { glow: Math.min(1.5, 0.3 + 1.4 * k), sx: sc, sy: 1 - 0.7 * k * k, bodyRot: -14 * k, fear: 0.6, plead: 0.4 * (1 - k), hx: -10 * k, bodyY: 40 * k, hair: 8 * k, twinkle: 2.5 }; }),
  });
  for (const [nm, v] of [['shift-water', 1], ['shift-fire', 2], ['shift-bird', 3]]) METIS[nm] = Mt((c) => { const e = kf(c.lt, [[0, 0], [0.18, -0.06], [0.9, 1]]);
    return { shift: v * Math.max(0, e), glow: 0.6 * e, fear: 0.4, bodyRot: -3 * e, hair: 4 * e, twinkle: 2 }; });

  Object.assign(CRONUS, {
    swallow: Cr((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.25, -0.35], [0.6, 1.1], [0.9, 1]]);   // rears back, then lunges the head and opens
      return { jaw: Math.max(0, kf(lt, [[0, 0], [0.3, 0], [0.62, 1.05], [0.9, 1]])), bodyRot: 12 * e, head: 10 * e, eyeGlow: 1.2, aL: [4 + 6 * e, 6 + 10 * e] }; }),
    retch: Cr((c) => { const lt = c.lt, v = tgt(c, 'v', 0.8), e = kf(lt, [[0, 0], [0.3, -0.25], [0.75, 1.05], [1.0, 1]]), pulse = 0.85 + 0.15 * Math.abs(Math.sin(c.lt * 7.5));   // ~2.4 Hz heaves
      return { retch: Math.max(0, e) * v * pulse, jaw: 0.5 * Math.max(0, e), bodyRot: -6 * Math.min(0, e), eyeGlow: 1.1, aL: [4 + 12 * e, 6 + 10 * e], aR: [-6 + 8 * e, -4 + 6 * e] }; }),
    rage: Cr((c) => { const e = kf(c.lt, [[0, 0], [0.2, -0.2], [0.6, 1.1], [0.9, 1]]);
      return { rage: Math.max(0, e), eyeGlow: 1 + 0.4 * e, head: 6 * e, bodyRot: 4 * e, aR: [-6 + 16 * e, -4 + 14 * e], sickle: 180 - 14 * e, jaw: 0.35 * e, bodyY: 4 * e, aL: [4 + 10 * e, 6 + 8 * e] }; }),
    'raise-sickle': Cr((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.25, -0.2], [0.8, 1.06], [1.05, 1]]);
      return { aR: [-6 + 150 * e, -4 + 156 * e], sickle: 180 - 10 * e, bodyRot: -4 * e, head: -4 * e, eyeGlow: 1 }; }),
  });

  Object.assign(ATHENA, {
    'rise-from-light': At((c) => { const lt = c.lt, to = tgt(c, 'to', 0.6), r = kf(lt, [[0, 0], [0.5, 0.1], [1.4, to * 1.05], [1.8, to]]);   // eases out of the light, front foot lands first (rig)
      return { rise: r, glow: kf(lt, [[0, 0.3], [0.6, 1.4], [1.8, 1.0]]) * (1 - 0.3 * Math.min(1, r)), plume: -6 * kf(lt, [[0, 0], [0.7, 1], [1.8, 0.2]]), bodyRot: 0, aR: [20, 30], spear: 0 }; }),
    shout: At((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.16, -0.5], [0.34, 1.1], [0.6, 1]]), so = Math.max(0, e);   // inhale (chin down), burst, hold
      return { shout: so, head: -6 * Math.min(0, e), bodyRot: -3 * Math.min(0, e), spear: -6 * so, plume: 5 * so - 3 * Math.sin(c.t * 2.2), glow: 0.5 * so, brow: 0.3 + 0.4 * so, aR: [20 + 14 * so, 30 + 14 * so], bodyY: -3 * so, shakeX: 0.6 * so * shiv(c.t, 0.7), eyeCold: 0 }; }),
    'stand-guard': At((c) => ({ rise: 1, shield: 1, spear: 2 * Math.sin(c.t * 0.5), head: 1.2 * Math.sin(c.t * 0.9) - 2, plume: 1.5 * Math.sin(c.t * 1.4 - 0.7), brow: 0.4, glow: 0.12 })),
    'spear-raise': At((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.2, -0.2], [0.6, 1.08], [0.85, 1]]);
      return { rise: 1, spear: -12 * e, aL: [-6 + 34 * e, -4 + 36 * e], aR: [20, 30], head: -5 * e, bodyRot: -3 * e, plume: -6 * e, shield: 1, brow: 0.5, glow: 0.2 * e }; }),
  });

  Object.assign(HEPH, {
    'raise-hatchet': Hp((c) => { const lt = c.lt, f = tgt(c, 'from', 0.5), to = tgt(c, 'to', 1), r = f + (to - f) * kf(lt, [[0, 0], [0.18, -0.1], [0.7, 1.05], [0.95, 1]]);   // dips (wind-up), lifts with overshoot
      return { raise: r, bodyRot: 2 * Math.sin(c.t * 0.8), bodyY: 2 * Math.sin(c.t * 1.5) + 5 * kf(lt, [[0, 0], [0.18, 1], [0.5, 0]]), head: 1.2 * Math.sin(c.t * 0.8), lF: [-2 - 3 * Math.min(1, lt / 0.4), 4], lB: [2 + 3 * Math.min(1, lt / 0.4), -2] }; }),
    'swing-stop': Hp((c) => { const lt = c.lt, stop = tgt(c, 'stop', 0.85), s = kf(lt, [[0, 0], [0.22, -0.06], [0.52, stop], [0.62, stop - 0.03], [0.8, stop - 0.02]]);   // winds back, swings, halts BEFORE contact (smear ghosts <= stop)
      return { raise: 1, swing: Math.max(0, s), bodyRot: 8 * Math.min(0, s), bodyY: 3 * kf(lt, [[0.45, 0], [0.55, 1], [0.8, 0.3]]), shakeX: 0.8 * kf(lt, [[0.5, 0], [0.56, 1], [0.9, 0]]) * shiv(c.t, 0.8), head: 2 * Math.max(0, s) }; }),
  });

  // ---- black-figure (bf) rigs: zeus-bf / rhea-bf / babe-bf move smoothly (human), cronus-bf in held poses + snaps (entity)
  const BZ = (fn) => (c) => Object.assign(ZEUSBF.idle(c), fn(c)), BC = (fn) => (c) => { const q = Object.assign({}, c, { t: stepT(c.t, 0.34), lt: stepT(c.lt, 0.34) }); return Object.assign(CRONBF.idle(q), fn(q)); }, BR = (fn) => (c) => Object.assign(RHEABF.idle(c), fn(c));
  Object.assign(ZEUSBF, {
    'bf-keraunos-hold': BZ((c) => ({ sy: 1 + 0.012 * Math.sin(c.t * 1.5), bodyRot: 0.8 * Math.sin(c.t * 0.7), head: -3 + 1.2 * Math.sin(c.t * 0.9 - 0.6), wAng: 5 * Math.sin(c.t * 0.8 - 0.4), drape: 4 * Math.sin(c.t * 1.1 - 0.9), bodyY: 1.5 * Math.sin(c.t * 1.5), anger: 0.15 })),
    'bf-jaw-wide': BZ((c) => { const lt = c.lt, to = tgt(c, 'to', 1.4), e = kf(lt, [[0, 0], [0.2, -0.1], [0.7, 1.06], [1.0, 1]]);   // only legal when sil > 0.7
      return { jaw: to * Math.max(0, e), head: -6 * e, bodyRot: -2 * e, sy: 1 + 0.015 * e, anger: 0.3 * e }; }),
    'bf-eat': BZ((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.2, -0.15], [0.8, 1.05], [1.1, 1]]);   // stand + hand to mouth (receive swallow)
      return { stand: Math.max(0, e), bolt: 0, aF: [-141 * Math.max(0, e), -99 * Math.max(0, e)], jaw: 1.1 * Math.max(0, kf(lt, [[0.6, 0], [1.0, 1]])), head: -3 * e, drape: 3 * Math.sin(c.t * 1.2) }; }),
  });
  Object.assign(CRONBF, {
    'bf-idle-breathe': BC((c) => ({ sy: 1 + 0.018 * Math.sin(c.t * 1.4), bodyRot: 7 + 1.6 * Math.sin(c.t * 0.6), head: 5 + 3 * Math.sin(c.t * 0.9), drape: 5 * Math.sin(c.t * 1.2), bodyY: 3 * Math.sin(c.t * 1.4) })),
    'bf-eye-open': BC((c) => { const lt = c.lt, v = kf(lt, [[0, 0.04], [0.4, 0.04], [0.55, 0.45], [1.0, 0.45], [1.15, 1]]);   // opens in two held beats
      return { eye: v, bodyRot: 7, head: 5 - 2 * v, look: 0.2 * v, anger: 0.2 * v, sy: 1 + 0.01 * Math.sin(c.t * 1.4) }; }),
    'bf-sickle-turn': BC((c) => { const lt = c.lt, e = kf(stepT(lt, 0.6), [[0, 0], [0.6, 0.35], [1.2, 0.75], [1.8, 1]]);   // slow head turn in held beats toward the swaddling rack; harpe lifts a notch
      return { harpe: 1, head: 5 - 24 * e, hx: -10 * e, bodyRot: 7 - 6 * e, look: -0.6 * e, aB: [-14 * e, 0], wAng: 0, eye: 1, anger: 0.2 }; }),
    'bf-lean-swallow': BC((c) => { const lt = c.lt, e = kf(lt, [[0, 0], [0.4, -0.3], [0.9, 1.08], [1.3, 1]]), j = kf(lt, [[0, 0], [0.7, 0], [1.0, 1.0]]);   // rears back, lunges, jaw 1.0 (shared 5 gold streaks suck into the mouth, fx)
      return { aF: [-75 * Math.max(0, e), -55 * Math.max(0, e)], jaw: Math.max(0, j), bodyRot: 7 + 9 * e, head: 5 + 8 * e, hx: 6 * e, anger: 0.5 * Math.max(0, e), harpe: 1 }; }),
    'bf-jaw-close': BC((c) => { const e = kf(c.lt, [[0, 1], [0.35, 0.05], [0.6, 0]]);   // #10 jaw 1 -> 0, aF stays at the mouth then drops
      return { jaw: Math.max(0, e), aF: [-75 * kf(c.lt, [[0, 1], [0.8, 0.4]]), -55 * kf(c.lt, [[0, 1], [0.8, 0.4]])], bodyRot: 11 - 3 * kf(c.lt, [[0, 0], [0.8, 1]]), head: 9 - 3 * kf(c.lt, [[0, 0], [0.8, 1]]), harpe: 1 }; }),
  });
  Object.assign(RHEABF, {
    'bf-swaddle': BR((c) => { const lt = c.lt, hh = kf(lt, [[0, 0], [0.5, 1]]), wr = Math.sin(lt * 5.2) * kf(lt, [[0.3, 0], [0.8, 1]]);   // cradle + bundle; hands wrap (<= 1 Hz stroke 0.8 Hz)
      return { hold: hh, bundle: 1, stone: 1, nA: [3 * wr, -4 * wr], fA: [-3 * wr, 5 * wr], sad: 0.5, head: 4 * hh + 1.2 * Math.sin(lt * 0.9), bodyRot: 1.2 * hh }; }),
    'bf-offer-up': BR((c) => { const lt = c.lt, hh = kf(lt, [[0, 1], [0.2, 1]]), e = kf(lt, [[0, 0], [0.2, -0.2], [0.75, 1.08], [1.0, 1]]);   // lifts the bundle, one soft step forward
      return { hold: 1, offer: Math.max(0, e), bundle: 1, stone: 1, nA: [-40 * e, -30 * e], fA: [-34 * e, -22 * e], bodyRot: -3 * e, bodyY: -3 * e + 1.2 * Math.sin(c.t * 1.4), sad: 0.4, head: -3 * e }; }),
  });
  Object.assign(BABEBF, {
    'bf-wriggle': (c) => { const lt = c.lt, w = kf(lt, [[0, 0.15], [0.4, 1], [1.5, 1]]); return { wriggle: w, bodyRot: 7 * Math.sin(c.t * 2.4) * w, bodyY: 3 * Math.abs(Math.sin(c.t * 2.4)) * w - 4 * kf(lt, [[0.3, 0], [0.6, 1], [1.0, 0]]) }; },
  });

  const ACTIONS = { grim: GRIM, vry: VRY, kid: KID, cerberus: CERB, bec: BEC, apep: APEP, thor: THOR, kuchisake: KUCHI, wife: WIFE, mother: WIFE, kenji: KENJI, barkeep: BARKEEP, samurai: SAMURAI, doctor: DOCTOR, student: STUDENT, zeus: ZEUS, 'zeus-shadow': ZSHADOW, metis: METIS, cronus: CRONUS, athena: ATHENA, hephaestus: HEPH, 'zeus-bf': ZEUSBF, 'cronus-bf': CRONBF, 'rhea-bf': RHEABF, 'babe-bf': BABEBF };
  const RIGS = { grim: buildGrim, vry: buildVry, kid: buildKid, cerberus: buildCerberus, bec: buildBec, apep: buildApep, thor: buildThor, kuchisake: buildKuchisake, wife: buildWife, mother: buildWife, kenji: buildKenji, barkeep: buildBarkeep, samurai: (v) => buildSil('samurai', v), doctor: (v) => buildSil('doctor', v), student: (v) => buildSil('student', v), zeus: buildZeus, 'zeus-shadow': buildZeusShadow, metis: buildMetis, cronus: buildCronus, athena: buildAthena, hephaestus: buildHephaestus, 'zeus-bf': (v) => buildBfMan(false, v), 'cronus-bf': (v) => buildBfMan(true, v), 'rhea-bf': buildRheaBf, 'babe-bf': buildBabeBf };
  Object.assign(G, { ACTIONS, RIGS });
})(window);
