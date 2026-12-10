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
      const scl = ell(j.c, cx, cy, 10.5, 7, '#f4f2ee'); const ir = ell(j.c, cx, cy, 5.4, 5.8, o.iris); const pu = ell(j.c, cx, cy, 2.6, 2.8, rgb(10, 8, 14)); const gl = ell(j.c, cx - 1.8, cy - 2, 1.8, 1.8, '#ffffff');
      poly(j.c, [[cx - 12, cy - 4], [cx, cy - 10], [cx + 12, cy - 4], [cx + 12, cy - 6.5], [cx, cy - 12.5], [cx - 12, cy - 6.5]], o.lash);
      const lid = poly(j.c, [[cx - 12, cy - 8], [cx + 12, cy - 8], [cx + 12, cy - 3], [cx, cy - 6], [cx - 12, cy - 3]], o.skin, { opacity: 0 });
      return { j, ir, pu, gl, lid, scl, cx, cy, s }; });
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
    for (let i = 0; i <= N; i++) { const u = i / N, x = -wm + 2 * wm * u, cu = 1 - Math.pow(2 * u - 1, 2), corner = my - sm * 6 + wob * (i % 2 ? 1 : -1) * 0.6; up.push([x, corner + (-3 - (-sm * 6)) * cu * 0.0 + (my - 2 - corner) * cu]); dn.push([x, corner + (my - 2 - corner) * cu + (op + (5 + Math.max(0, sm) * 3) * ((P.thin && op < 3) ? 0.22 : 1)) * cu]); }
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


  // =============================================================== MYTH CAST (ep apollo-plague): apollo, chryses, king, soldier (+ beasts / props below)
  // One human framework (buildMyth) = flat-vector, no outline, shared face (mkFace/applyFace) + 2-bone IK for arms (ikA) so hands can hit targets (bow, cheek, staff, mouth).
  // Local origin = feet, +x = facing, y up = negative. Arm / leg params are [upper, fore-ABSOLUTE] degrees from straight down, + = toward facing (same as the other human rigs).
  // Per-actor timeline tracks (cue params, tweened like `aura`): plague (0 day-gold .. 1 sick white/green, apollo), eyeGlow (0..1 white pupils), pupil (iris scale 0.6..1.6).
  const MDEG = 180 / Math.PI, myAng = (vx, vy) => Math.atan2(vx, vy) * MDEG;
  function myIK(sx, sy, U, F, tx, ty, bend) {
    let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); const mx = U + F - 1;
    if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; }
    d = Math.max(d, Math.abs(U - F) + 3);
    const base = myAng(dx, dy), A = Math.acos(clamp((U * U + d * d - F * F) / (2 * U * d), -1, 1)) * MDEG, a0 = base + bend * A;
    const ex = sx + U * Math.sin(a0 / MDEG), ey = sy + U * Math.cos(a0 / MDEG);
    return [a0, myAng(sx + dx - ex, sy + dy - ey)];
  }
  const MD = {
    apollo: { hip: -308, th: 150, sh: 146, sy: -546, sx: 74, U: 120, F: 116, neck: -560, hy: -632, hs: 0.84, tw: [52, 44], sw: [40, 32], aw: [44, 36], fw: [34, 28] },
    chryses: { hip: -282, th: 140, sh: 130, sy: -490, sx: 50, U: 106, F: 102, neck: -503, hy: -575, hs: 0.9, tw: [32, 26], sw: [24, 20], aw: [28, 24], fw: [24, 20] },
    king: { hip: -300, th: 146, sh: 142, sy: -528, sx: 72, U: 114, F: 110, neck: -542, hy: -614, hs: 0.9, tw: [50, 42], sw: [38, 32], aw: [44, 38], fw: [36, 30] },
    soldier: { hip: -290, th: 140, sh: 138, sy: -504, sx: 58, U: 108, F: 104, neck: -518, hy: -590, hs: 0.92, tw: [40, 34], sw: [32, 26], aw: [34, 28], fw: [28, 23] },
  };
  const myArm = (D, side, tx, ty, bend) => myIK(side === 'L' ? -D.sx : D.sx, D.sy, D.U, D.F, tx, ty, bend === undefined ? -1 : bend);
  const myHand = (D, side, a) => { const sx = side === 'L' ? -D.sx : D.sx, ex = sx + D.U * Math.sin(a[0] / MDEG), ey = D.sy + D.U * Math.cos(a[0] / MDEG); return [ex + (D.F + 12) * Math.sin(a[1] / MDEG), ey + (D.F + 12) * Math.cos(a[1] / MDEG), ex, ey]; };
  const myPts = (el, pts) => el.setAttribute('points', pts.map((q) => f2(q[0]) + ',' + f2(q[1])).join(' '));
  const myQ = (a, c, b, n) => { const o = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; o.push([v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]); } return o; };
  function myRib(c, wf) {   // centerline -> outline polygon, wf(u) = width
    const L = [], R = [], n = c.length;
    for (let i = 0; i < n; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const w = wf(i / (n - 1)) / 2; L.push([c[i][0] - ty * w, c[i][1] + tx * w]); R.push([c[i][0] + ty * w, c[i][1] - tx * w]); }
    return L.concat(R.reverse());
  }
  const myJerk = (lt, keys, tr = 0.07) => { let v = keys[0][1]; for (let i = 1; i < keys.length; i++) { if (lt >= keys[i][0]) v = lerp(keys[i - 1][1], keys[i][1], EASE.outCubic(clamp((lt - keys[i][0]) / tr))); else break; } return v; };
  // cloth: polygon hanging between two top points and a hem, swaying (cape / robe). upd(t, trail px toward -x, flap amp, spread, length mul, phase)
  function myFlow(parent, o) {
    const f = { o, main: poly(parent, [[0, 0], [1, 0], [1, 1]], o.col), shade: null, trim: null, stars: [] };
    if (o.cold) f.shade = poly(parent, [[0, 0], [1, 0], [1, 1]], o.cold, { opacity: o.coldOp || 0.55 });
    if (o.trim) f.trim = poly(parent, [[0, 0], [1, 0], [1, 1]], o.trim);
    (o.stars || []).forEach((s) => f.stars.push({ s, e: ell(parent, 0, 0, s[2], s[2], '#e6eeff', { opacity: 0.8 }) }));
    f.upd = (t, trail = 0, amp = 0.4, spread = 0, len = 1, ph = 0) => {
      const n = o.n || 8, tl = o.tl, tr = o.tr, top = Math.min(tl[1], tr[1]), hy = top + (o.hy - top) * len, hl = o.hl * (1 + spread), hr = o.hr * (1 + spread), hem = [];
      for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(hr, hl, u) - trail * (0.3 + 0.7 * u * (1 - 0.3 * u)) - trail * 0.25, y = hy + amp * 13 * Math.sin(t * 3.1 + u * 9 + ph) + (i % 2 ? 7 * amp : 0) + (o.zig || 0) * (i % 2 ? 1 : -1); hem.push([x, y]); }
      myPts(f.main, [tl, tr].concat(hem));
      if (f.shade) { const m = Math.floor(n * 0.5); myPts(f.shade, [tl, [lerp(tl[0], tr[0], 0.46), tl[1]], hem[m], hem[Math.min(n, m + 2)], hem[n]]); }
      if (f.trim) myPts(f.trim, hem.concat(hem.slice().reverse().map((p) => [p[0], p[1] - (o.trimH || 14)])));
      f.stars.forEach((q, i) => { const u = q.s[0], v = q.s[1], hi = Math.min(n, Math.round(u * n)), px = lerp(tl[0], tr[0], 1 - u), py = tl[1], hx = hem[hi][0], hyy = hem[hi][1]; q.e.setAttribute('cx', f2(lerp(px, hx, v))); q.e.setAttribute('cy', f2(lerp(py, hyy, v))); q.e.setAttribute('opacity', f2(0.45 + 0.4 * Math.sin(t * 2.2 + i * 1.7))); });
    };
    return f;
  }
  const myLum = (c) => { const p = G.parse(c); return (p[0] + p[1] + p[2]) / 765; };

  function buildMyth(kind, variant = 0) {
    const rig = newRig(), root = $('g'), D = MD[kind], AP = kind === 'apollo', CH = kind === 'chryses', KG = kind === 'king', SO = kind === 'soldier', PL = SO && variant === 0;
    rig.D = D; rig.kind = kind;
    const seatG = $('g', {}, root), lift = $('g', {}, root);
    const body = joint(lift, 0, D.hip); rig.body = body; const B = body.c;
    // ---- palettes
    const C = AP ? { skin: rgb(238, 200, 160), skind: rgb(204, 158, 122), hair: rgb(236, 192, 92), hairL: rgb(255, 232, 156), hairD: rgb(188, 140, 54), ivory: rgb(240, 230, 206), ivd: rgb(198, 186, 160), gold: rgb(228, 178, 54), goldD: rgb(168, 118, 30), cape: rgb(24, 28, 72), capeD: rgb(10, 12, 42), silver: rgb(208, 218, 234), silverD: rgb(138, 150, 178), lea: rgb(98, 62, 42), leaD: rgb(66, 40, 28), iris: rgb(214, 160, 40), brow: rgb(176, 128, 46), lip: rgb(190, 100, 90) }
      : CH ? { skin: rgb(214, 176, 146), skind: rgb(176, 134, 108), hair: rgb(242, 240, 234), hairD: rgb(190, 190, 202), robe: rgb(108, 118, 140), robeD: rgb(72, 80, 104), robeB: rgb(176, 142, 84), tun: rgb(216, 206, 180), tunD: rgb(176, 166, 142), gold: rgb(234, 186, 64), goldD: rgb(170, 124, 34), wool: rgb(246, 238, 218), woolR: rgb(178, 58, 66), lea: rgb(110, 78, 52), iris: rgb(96, 112, 130), brow: rgb(214, 212, 218), lip: rgb(170, 100, 94) }
      : KG ? { skin: rgb(226, 184, 150), skind: rgb(184, 140, 112), hair: rgb(34, 26, 26), hairL: rgb(76, 60, 54), bronze: rgb(196, 138, 66), bronzeL: rgb(236, 184, 100), bronzeD: rgb(128, 86, 40), cloak: rgb(158, 30, 38), cloakD: rgb(96, 16, 28), tun: rgb(128, 34, 40), lea: rgb(72, 44, 34), glove: rgb(44, 30, 28), gold: rgb(220, 172, 62), iris: rgb(112, 124, 132), brow: rgb(30, 22, 22), lip: rgb(150, 92, 84) }
      : PL ? { skin: rgb(166, 176, 162), skind: rgb(122, 136, 128), hair: rgb(58, 54, 52), hairL: rgb(92, 88, 86), bronze: rgb(118, 108, 84), bronzeL: rgb(156, 146, 116), bronzeD: rgb(78, 70, 56), tun: rgb(92, 84, 80), tunD: rgb(64, 58, 56), lea: rgb(80, 68, 58), leaD: rgb(56, 48, 42), cloak: rgb(74, 70, 72), iris: rgb(88, 96, 90), brow: rgb(52, 48, 46), lip: rgb(120, 110, 106) }
        : { skin: rgb(232, 190, 152), skind: rgb(196, 148, 114), hair: rgb(70, 46, 34), hairL: rgb(120, 84, 58), bronze: rgb(214, 164, 80), bronzeL: rgb(250, 212, 130), bronzeD: rgb(150, 106, 48), tun: rgb(168, 80, 52), tunD: rgb(124, 56, 40), lea: rgb(140, 98, 64), leaD: rgb(100, 68, 44), cloak: rgb(176, 96, 60), iris: rgb(100, 70, 44), brow: rgb(60, 40, 30), lip: rgb(190, 100, 90) };
    const FLOW = [];
    // ---- seat rock (apollo sits on the dark hill)
    if (AP) { const g = rig.seat = $('g', { display: 'none' }, seatG); poly(g, [[-190, 0], [-170, -70], [-110, -134], [-30, -160], [70, -158], [150, -120], [196, -50], [210, 0]], rgb(44, 46, 70)); poly(g, [[-110, -134], [-30, -160], [70, -158], [150, -120], [80, -126], [-20, -134]], rgb(86, 90, 124), { opacity: 0.7 }); poly(g, [[-190, 0], [-170, -70], [-130, -40], [-120, 0]], rgb(22, 22, 40), { opacity: 0.6 }); }
    // ---- cape / cloak behind everything
    if (AP) { const cg = $('g', {}, B); rig.cape = myFlow(cg, { tl: [-72, -556], tr: [72, -556], hl: -118, hr: 118, hy: -20, n: 12, col: C.cape, cold: C.capeD, coldOp: 0.7, trim: C.goldD, trimH: 9, stars: Array.from({ length: 16 }, (_, i) => [0.08 + 0.84 * hash(i * 3.7 + 1), 0.12 + 0.8 * hash(i * 5.3 + 2), 2.2 + 2.6 * hash(i * 1.3)]) }); }
    if (KG) { rig.cape = myFlow($('g', {}, B), { tl: [-70, -534], tr: [70, -534], hl: -104, hr: 104, hy: -50, n: 9, col: C.cloak, cold: C.cloakD, coldOp: 0.6, trim: C.gold, trimH: 8 }); }
    if (CH) { rig.cape = myFlow($('g', {}, B), { tl: [-54, -494], tr: [54, -494], hl: -80, hr: 76, hy: -80, n: 8, col: C.robeD, cold: C.robe, coldOp: 0.3 }); }
    if (SO) { rig.cape = myFlow($('g', {}, B), { tl: [-56, -508], tr: [56, -508], hl: -78, hr: 78, hy: -250, n: 6, col: C.cloak, cold: PL ? C.tunD : C.tunD, coldOp: 0.5 }); }
    // ---- quiver (apollo): tube behind the far shoulder + arrow fletching poking out; jitters on P.quiver
    if (AP) { const qj = rig.quiver = joint(B, -66, -540), Q = qj.c;
      for (let i = 0; i < 6; i++) { const x = -92 + i * 11, y = -632 - 20 * hash(i * 2.9); poly(Q, [[x - 1.6, -560], [x + 1.6, -560], [x + 1.6, y], [x - 1.6, y]], C.silverD); poly(Q, [[x - 6, y - 4], [x, y + 28], [x + 6, y - 4]], i % 2 ? rgb(244, 244, 250) : rgb(210, 214, 230)); }
      poly(Q, [[-104, -566], [-64, -556], [-30, -340], [-70, -330]], C.lea); poly(Q, [[-104, -566], [-90, -562], [-58, -336], [-70, -330]], C.leaD, { opacity: 0.6 });
      for (const k of [0.16, 0.55, 0.9]) { const y0 = lerp(-562, -336, k), x0 = lerp(-84, -50, k); poly(Q, [[x0 - 20, y0 - 5], [x0 + 22, y0 - 2], [x0 + 22, y0 + 7], [x0 - 20, y0 + 4]], C.gold); }
      poly(Q, [[-108, -568], [-62, -556], [-60, -548], [-106, -558]], C.silver); }
    // ---- legs
    const mkLeg = (hx, far) => {
      const th = joint(B, hx, D.hip), k1 = D.hip + D.th, k2 = k1 + D.sh, col = far ? C.skind : C.skin, pant = SO ? (far ? C.tunD : C.tun) : col;
      limb(th.c, [hx, D.hip], [hx, k1], D.tw[0], D.tw[1], SO ? col : col);
      if (SO) { poly(th.c, [[hx - D.tw[0] / 2 - 2, D.hip], [hx + D.tw[0] / 2 + 2, D.hip], [hx + D.tw[1] / 2 + 4, D.hip + 92], [hx - D.tw[1] / 2 - 4, D.hip + 92]], pant); }
      const sh = joint(th.c, hx, k1); limb(sh.c, [hx, k1], [hx, k2], D.sw[0], D.sw[1], col);
      ell(sh.c, hx, k1, D.tw[1] / 2 + 1, D.tw[1] / 2 + 1, col);
      if (KG || SO) { const gc = KG ? C.bronze : C.bronze; poly(sh.c, [[hx - D.sw[0] / 2 - 2, k1 + 10], [hx + D.sw[0] / 2 + 2, k1 + 10], [hx + D.sw[1] / 2 + 2, k2 - 26], [hx - D.sw[1] / 2 - 2, k2 - 26]], far ? (KG ? C.bronzeD : C.bronzeD) : gc); poly(sh.c, [[hx - 3, k1 + 14], [hx + 3, k1 + 14], [hx + 3, k2 - 30], [hx - 3, k2 - 30]], KG || !PL ? C.bronzeL : C.bronzeL, { opacity: 0.55 }); if (KG) ell(sh.c, hx + 2, k1 + 2, 22, 18, far ? C.bronzeD : C.bronze); }
      if (AP || KG) { const lc = AP ? C.lea : C.lea; for (let i = 0; i < 4; i++) { const y = k2 - 70 + i * 17; poly(sh.c, [[hx - D.sw[1] / 2 - 1, y + 10], [hx + D.sw[1] / 2 + 1, y - 6], [hx + D.sw[1] / 2 + 1, y - 1], [hx - D.sw[1] / 2 - 1, y + 15]], lc, { opacity: far ? 0.7 : 1 }); } }
      poly(sh.c, [[hx - 18, k2 - 4], [hx + 18, k2 - 4], [hx + 52, k2 + 6], [hx + 54, k2 + 14], [hx - 20, k2 + 14]], SO && PL ? C.leaD : (AP ? C.lea : (KG ? C.lea : (CH ? C.lea : C.leaD))));
      poly(sh.c, [[hx - 20, k2 + 10], [hx + 54, k2 + 10], [hx + 54, k2 + 15], [hx - 20, k2 + 15]], rgb(20, 14, 12), { opacity: 0.5 });
      return { th, sh };
    };
    rig.lB = mkLeg(-24, true); rig.lF = mkLeg(24, false);
    // ---- arms
    const mkArm = (sx, near) => {
      const up = joint(B, sx, D.sy), sy = D.sy, k1 = sy + D.U, k2 = k1 + D.F, col = near ? C.skin : C.skind;
      const sleeve = AP ? C.ivory : CH ? C.tun : KG ? C.skin : C.tun;
      limb(up.c, [sx, sy], [sx, k1], D.aw[0], D.aw[1], KG || AP ? col : (SO ? (near ? C.tun : C.tunD) : (near ? C.tun : C.tunD)));
      if (AP) { poly(up.c, [[sx - 24, sy - 12], [sx + 24, sy - 12], [sx + 21, sy + 52], [sx - 21, sy + 52]], near ? C.ivory : C.ivd); poly(up.c, [[sx - 22, sy + 44], [sx + 22, sy + 44], [sx + 21, sy + 54], [sx - 21, sy + 54]], C.gold); poly(up.c, [[sx - 19, sy + 62], [sx + 19, sy + 62], [sx + 18, sy + 74], [sx - 18, sy + 74]], C.gold, { opacity: near ? 1 : 0.8 }); }
      if (KG) { ell(up.c, sx, sy + 2, 36, 28, near ? C.bronze : C.bronzeD); poly(up.c, [[sx - 34, sy + 4], [sx + 34, sy + 4], [sx + 28, sy + 46], [sx - 28, sy + 46]], near ? C.bronze : C.bronzeD); poly(up.c, [[sx - 34, sy + 30], [sx + 34, sy + 30], [sx + 30, sy + 42], [sx - 30, sy + 42]], C.bronzeL, { opacity: near ? 0.7 : 0.4 }); for (const x of [-18, 0, 18]) ell(up.c, sx + x, sy + 38, 3, 3, C.gold); }
      if (SO) { poly(up.c, [[sx - 20, sy - 6], [sx + 20, sy - 6], [sx + 18, sy + 54], [sx - 18, sy + 54]], near ? C.tun : C.tunD); }
      const fo = joint(up.c, sx, k1); limb(fo.c, [sx, k1], [sx, k2], D.fw[0], D.fw[1], CH ? col : (KG ? col : col));
      ell(fo.c, sx, k1, D.fw[0] / 2, D.fw[0] / 2, AP ? (near ? C.skin : C.skind) : col);
      if (CH) { poly(fo.c, [[sx - 15, k1 - 4], [sx + 15, k1 - 4], [sx + 16, k1 + 36], [sx - 16, k1 + 36]], near ? C.tun : C.tunD); }
      if (AP) { poly(fo.c, [[sx - 19, k2 - 68], [sx + 19, k2 - 68], [sx + 15, k2 - 6], [sx - 15, k2 - 6]], near ? C.silver : C.silverD); poly(fo.c, [[sx - 19, k2 - 68], [sx - 8, k2 - 68], [sx - 6, k2 - 6], [sx - 15, k2 - 6]], C.gold, { opacity: 0.75 }); for (const y of [-52, -34, -16]) poly(fo.c, [[sx - 17, k2 + y], [sx + 17, k2 + y], [sx + 17, k2 + y + 3], [sx - 17, k2 + y + 3]], C.goldD, { opacity: 0.8 }); }
      if (KG) { poly(fo.c, [[sx - 21, k2 - 74], [sx + 21, k2 - 74], [sx + 17, k2 - 8], [sx - 17, k2 - 8]], near ? C.bronze : C.bronzeD); poly(fo.c, [[sx - 21, k2 - 74], [sx - 8, k2 - 74], [sx - 6, k2 - 8], [sx - 17, k2 - 8]], C.bronzeL, { opacity: 0.5 }); }
      if (SO) { poly(fo.c, [[sx - 16, k2 - 52], [sx + 16, k2 - 52], [sx + 14, k2 - 6], [sx - 14, k2 - 6]], near ? C.lea : C.leaD); }
      // hand
      const hc = KG ? C.glove : col;
      rig['hand' + (near ? 'R' : 'L')] = ell(fo.c, sx, k2 + 12, KG ? 19 : 16, KG ? 22 : 19, hc); ell(fo.c, sx + 9, k2 + 8, 7, 12, KG ? C.glove : (near ? C.skind : C.skind));
      if (KG) { poly(fo.c, [[sx - 20, k2 - 6], [sx + 20, k2 - 6], [sx + 22, k2 + 8], [sx - 22, k2 + 8]], C.bronzeD); for (const x of [-10, 0, 10]) ell(fo.c, sx + x, k2 + 18, 2.2, 2.2, C.gold); }
      return { up, fo, sx, sy, near };
    };
    rig.aL = mkArm(-D.sx, false);
    // ---- bow group (apollo): dynamic polygons in body space, behind the torso, held by the FAR hand
    if (AP) { rig.bowG = $('g', {}, B); rig.bowA = poly(rig.bowG, [[0, 0], [1, 0], [1, 1]], C.silver); rig.bowB = poly(rig.bowG, [[0, 0], [1, 0], [1, 1]], C.silverD, { opacity: 0.55 }); rig.bowGrip = poly(rig.bowG, [[0, 0], [1, 0], [1, 1]], C.lea); rig.bowGold = ell(rig.bowG, 0, 0, 7, 7, C.gold); rig.bowTipA = ell(rig.bowG, 0, 0, 7, 7, C.gold); rig.bowTipB = ell(rig.bowG, 0, 0, 7, 7, C.gold); rig.glintG = $('g', { opacity: 0 }, B); rig.glintHalo = $('ellipse', { rx: 40, ry: 40, fill: 'url(#gWhite)', opacity: 0.8 }, rig.glintG); rig.glintStar = $('polygon', { fill: '#ffffff' }, rig.glintG); }
    // ---- torso (front) + back view
    rig.front = $('g', {}, B); const Fr = rig.front;
    if (AP) {
      poly(Fr, [[-54, -340], [54, -340], [92, -190], [-92, -190]], C.ivory); poly(Fr, [[-54, -340], [-8, -340], [-18, -190], [-92, -190]], C.ivd, { opacity: 0.6 });
      for (const x of [-64, -38, -12, 14, 40, 66]) poly(Fr, [[x - 2, -330], [x + 4, -330], [x + 8, -190], [x - 6, -190]], C.ivd, { opacity: 0.5 });
      poly(Fr, [[-92, -190], [92, -190], [94, -174], [-94, -174]], C.gold); poly(Fr, [[-92, -178], [94, -178], [94, -174], [-94, -174]], C.goldD, { opacity: 0.7 }); for (let i = 0; i < 9; i++) poly(Fr, [[-82 + i * 20, -188], [-74 + i * 20, -188], [-78 + i * 20, -180]], C.goldD);
      poly(Fr, [[-82, -556], [82, -556], [72, -468], [58, -336], [-58, -336], [-72, -468]], C.ivory);
      poly(Fr, [[-82, -556], [-30, -556], [-36, -460], [-48, -336], [-58, -336], [-72, -468]], C.ivd, { opacity: 0.55 });
      poly(Fr, [[-30, -558], [30, -558], [0, -462]], C.skin); poly(Fr, [[-30, -558], [-22, -558], [2, -470], [-4, -462]], C.skind, { opacity: 0.6 });
      poly(Fr, [[-34, -558], [-27, -558], [0, -452], [-4, -452]], C.gold); poly(Fr, [[34, -558], [27, -558], [0, -452], [4, -452]], C.gold);
      poly(Fr, [[-26, -520], [0, -512], [26, -520], [0, -496]], C.skind, { opacity: 0.18 });
      poly(Fr, [[-60, -350], [60, -350], [60, -322], [-60, -322]], C.gold); poly(Fr, [[-60, -334], [60, -334], [60, -322], [-60, -322]], C.goldD, { opacity: 0.6 }); ell(Fr, 0, -336, 17, 17, C.goldD); ell(Fr, 0, -336, 12, 12, C.gold); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; poly(Fr, [[Math.cos(a - 0.2) * 14, -336 + Math.sin(a - 0.2) * 14], [Math.cos(a) * 24, -336 + Math.sin(a) * 24], [Math.cos(a + 0.2) * 14, -336 + Math.sin(a + 0.2) * 14]], C.gold); }
      poly(Fr, [[-76, -552], [-48, -556], [68, -342], [42, -334]], C.lea); poly(Fr, [[-76, -552], [-66, -554], [54, -338], [42, -334]], C.leaD, { opacity: 0.55 }); for (const k of [0.2, 0.5, 0.8]) ell(Fr, lerp(-62, 55, k), lerp(-552, -338, k), 4.5, 4.5, C.silver);
      for (const s of [-1, 1]) { ell(Fr, s * 66, -546, 15, 15, C.gold); ell(Fr, s * 66, -546, 8, 8, C.goldD); ell(Fr, s * 66, -546, 4, 4, C.silver); }
    } else if (CH) {
      poly(Fr, [[-50, -496], [50, -496], [46, -300], [-46, -300]], C.tun); poly(Fr, [[-50, -496], [-12, -496], [-18, -300], [-46, -300]], C.tunD, { opacity: 0.5 });
      poly(Fr, [[-24, -500], [24, -500], [0, -462]], C.skin);
      poly(Fr, [[-58, -496], [18, -502], [58, -420], [66, -300], [-52, -300], [-58, -430]], C.robe); poly(Fr, [[-58, -496], [-24, -498], [-30, -300], [-52, -300], [-58, -430]], C.robeD, { opacity: 0.55 });
      poly(Fr, [[18, -502], [58, -420], [66, -300], [54, -300], [44, -410], [12, -480]], C.robeB, { opacity: 0.95 });
      for (const [x0, y0, x1, y1] of [[-40, -470, -26, -330], [-8, -480, 6, -330], [24, -420, 34, -310]]) poly(Fr, [[x0 - 2, y0], [x0 + 3, y0], [x1 + 3, y1], [x1 - 2, y1]], C.robeD, { opacity: 0.5 });
      poly(Fr, [[-52, -330], [52, -330], [56, -314], [-54, -314]], C.robeB, { opacity: 0.0 });
      rig.robe = myFlow(Fr, { tl: [-50, -304], tr: [58, -304], hl: -68, hr: 72, hy: -52, n: 8, col: C.robe, cold: C.robeD, coldOp: 0.5, trim: C.robeB, trimH: 16, zig: 2 });
    } else if (KG) {
      poly(Fr, [[-62, -346], [62, -346], [86, -196], [-86, -196]], C.tun); poly(Fr, [[-62, -346], [-14, -346], [-24, -196], [-86, -196]], rgb(92, 22, 30), { opacity: 0.55 });
      for (let i = 0; i < 7; i++) { const x = -60 + i * 20; poly(Fr, [[x - 9, -342], [x + 9, -342], [x + 10, -248], [x, -238], [x - 10, -248]], C.lea); poly(Fr, [[x - 9, -342], [x - 3, -342], [x - 3, -244], [x - 10, -248]], rgb(36, 22, 18), { opacity: 0.45 }); poly(Fr, [[x - 10, -256], [x + 10, -256], [x, -238]], C.bronze); ell(Fr, x, -322, 3, 3, C.gold); }
      poly(Fr, [[-80, -536], [80, -536], [68, -450], [58, -340], [-58, -340], [-68, -450]], C.bronze);
      poly(Fr, [[-80, -536], [-26, -536], [-34, -440], [-40, -340], [-58, -340], [-68, -450]], C.bronzeD, { opacity: 0.55 });
      poly(Fr, [[34, -536], [78, -536], [66, -452], [52, -342], [38, -360]], C.bronzeL, { opacity: 0.35 });
      poly(Fr, [[-26, -540], [26, -540], [0, -500]], C.skin); poly(Fr, [[-26, -540], [-18, -540], [2, -506], [-2, -500]], C.skind, { opacity: 0.5 });
      for (const s of [-1, 1]) { poly(Fr, [[s * 4, -498], [s * 52, -496], [s * 60, -462], [s * 40, -440], [s * 6, -452]], C.bronzeD, { opacity: 0.5 }); poly(Fr, [[s * 6, -498], [s * 50, -494], [s * 54, -490], [s * 8, -494]], C.bronzeL, { opacity: 0.6 }); }
      poly(Fr, [[-2, -500], [2, -500], [3, -348], [-3, -348]], C.bronzeD, { opacity: 0.6 }); for (const y of [-430, -400, -372]) { poly(Fr, [[-30, y], [30, y], [28, y + 5], [-28, y + 5]], C.bronzeD, { opacity: 0.55 }); }
      poly(Fr, [[-60, -356], [60, -356], [60, -334], [-60, -334]], C.gold); poly(Fr, [[-60, -344], [60, -344], [60, -334], [-60, -334]], C.bronzeD, { opacity: 0.5 }); ell(Fr, 0, -346, 11, 11, C.bronzeD);
      for (const s of [-1, 1]) poly(Fr, [[s * 70, -540], [s * 84, -530], [s * 78, -494], [s * 62, -500]], C.bronzeL, { opacity: 0.5 });
      ell(Fr, 52, -520, 12, 12, C.gold); ell(Fr, 52, -520, 6, 6, rgb(158, 30, 38));
    } else {
      poly(Fr, [[-52, -340], [52, -340], [66, -230], [-66, -230]], C.tun); poly(Fr, [[-52, -340], [-10, -340], [-20, -230], [-66, -230]], C.tunD, { opacity: 0.6 });
      poly(Fr, [[-60, -510], [60, -510], [52, -420], [50, -330], [-50, -330], [-52, -420]], C.lea); poly(Fr, [[-60, -510], [-18, -510], [-24, -330], [-50, -330], [-52, -420]], C.leaD, { opacity: 0.55 });
      poly(Fr, [[-22, -514], [22, -514], [0, -480]], C.skin); poly(Fr, [[-60, -366], [60, -366], [60, -354], [-60, -354]], C.leaD);
      for (let i = 0; i < 6; i++) { const x = -48 + i * 19.2; poly(Fr, [[x - 8, -352], [x + 8, -352], [x + 9, -296], [x - 9, -296]], PL ? C.leaD : C.lea); poly(Fr, [[x - 8, -300], [x + 8, -300], [x, -288]], C.bronze, { opacity: 0.8 }); }
      for (const s of [-1, 1]) { poly(Fr, [[s * 20, -510], [s * 58, -508], [s * 50, -436], [s * 24, -460]], C.bronze, { opacity: 0.7 }); }
      ell(Fr, 0, -362, 8, 8, C.bronze);
    }
    // back view (king: cloak across the back / soldier, apollo, chryses: cape fills)
    rig.backC = $('g', { display: 'none' }, B);
    if (KG) { poly(rig.backC, [[-82, -540], [82, -540], [104, -60], [-104, -60]], C.cloak); poly(rig.backC, [[-82, -540], [-20, -540], [-30, -60], [-104, -60]], C.cloakD, { opacity: 0.6 }); poly(rig.backC, [[-104, -74], [104, -74], [104, -60], [-104, -60]], C.gold); for (const x of [-50, 0, 50]) poly(rig.backC, [[x - 3, -530], [x + 3, -530], [x + 6, -70], [x - 6, -70]], C.cloakD, { opacity: 0.5 }); }
    else if (CH) { poly(rig.backC, [[-60, -496], [60, -496], [70, -60], [-70, -60]], C.robe); poly(rig.backC, [[-60, -496], [-14, -496], [-24, -60], [-70, -60]], C.robeD, { opacity: 0.6 }); }
    else if (SO) { poly(rig.backC, [[-60, -512], [60, -512], [52, -330], [-52, -330]], C.lea); poly(rig.backC, [[-60, -512], [60, -512], [74, -320], [-74, -320]], C.cloak, { opacity: 0.9 }); }
    else { poly(rig.backC, [[-82, -556], [82, -556], [58, -336], [-58, -336]], C.ivory); poly(rig.backC, [[-82, -556], [82, -556], [94, -250], [-94, -250]], C.cape); }
    // ---- neck + head
    poly(B, [[-18, D.neck - 6], [18, D.neck - 6], [22, D.neck + 28], [-22, D.neck + 28]], C.skind);
    const hd = joint(B, 0, D.neck); rig.head = hd; const H = hd.c, hy = D.hy;
    // hair (back mass) before the face
    rig.hairBack = $('g', {}, H);
    if (AP) { poly(rig.hairBack, [[-52, hy - 30], [-66, hy + 30], [-78, hy + 104], [-46, hy + 118], [-26, hy + 66], [26, hy + 66], [46, hy + 118], [78, hy + 104], [66, hy + 30], [52, hy - 30], [0, hy - 64]], C.hair); poly(rig.hairBack, [[-52, hy - 30], [-66, hy + 30], [-78, hy + 104], [-60, hy + 60], [-44, hy]], C.hairD, { opacity: 0.6 }); for (const x of [-62, -50, 54, 64]) poly(rig.hairBack, [[x - 3, hy + 10], [x + 3, hy + 10], [x + 5, hy + 96], [x - 2, hy + 100]], C.hairL, { opacity: 0.55 }); }
    if (CH) { poly(rig.hairBack, [[-46, hy - 20], [-56, hy + 30], [-62, hy + 80], [-30, hy + 70], [-22, hy + 30]], C.hair); poly(rig.hairBack, [[46, hy - 20], [56, hy + 30], [60, hy + 78], [30, hy + 68], [22, hy + 30]], C.hair); ell(rig.hairBack, 0, hy - 4, 50, 56, C.hair); }
    if (KG) { ell(rig.hairBack, 0, hy - 6, 50, 56, C.hair); }
    if (SO) { ell(rig.hairBack, 0, hy - 6, 49, 55, C.hair); }
    ell(H, -45, hy + 6, 7, 12, C.skind); ell(H, 45, hy + 6, 7, 12, C.skind);
    const glowHalos = [];
    rig.face = mkFace(H, hy, { skin: C.skin, skind: C.skind, iris: C.iris, lash: rgb(26, 20, 22), brow: C.brow, lip: C.lip, age: CH, extra: (Ft) => { for (const s of [-1, 1]) glowHalos.push($('ellipse', { cx: s * 18, cy: hy + 2, rx: 34, ry: 24, fill: 'url(#gWhite)', opacity: 0 }, Ft));
      if (SO && PL) for (const s of [-1, 1]) poly(Ft, [[s * 8, hy + 12], [s * 28, hy + 10], [s * 29, hy + 17], [s * 10, hy + 20]], rgb(70, 82, 88), { opacity: 0.55 });
      if (KG) { for (const s of [-1, 1]) { poly(Ft, [[s * 30, hy + 28], [s * 42, hy + 18], [s * 44, hy + 40], [s * 30, hy + 54]], C.skind, { opacity: 0.0 }); } rig.clench = [-1, 1].map((s) => poly(Ft, [[s * 26, hy + 30], [s * 40, hy + 22], [s * 44, hy + 44], [s * 28, hy + 52]], rgb(120, 82, 66), { opacity: 0 })); }
      if (CH) rig.tearE = ell(Ft, 22, hy + 14, 3.4, 5, rgb(196, 226, 244), { opacity: 0 });
      rig.nose = poly(Ft, [[-2, hy + 4], [3, hy + 4], [10, hy + 26], [-6, hy + 28]], C.skind, { opacity: 0.0 }); } });
    rig.glowHalos = glowHalos;
    // hair (front)
    rig.hairFront = $('g', {}, H);
    const HF = rig.hairFront;
    if (AP) { poly(HF, [[-58, hy + 16], [-54, hy - 34], [-24, hy - 66], [14, hy - 70], [46, hy - 56], [58, hy - 22], [56, hy + 16], [48, hy - 12], [34, hy - 28], [12, hy - 38], [-2, hy - 20], [-22, hy - 34], [-42, hy - 12]], C.hair); poly(HF, [[-14, hy - 68], [22, hy - 66], [14, hy - 44], [-8, hy - 42]], C.hairL, { opacity: 0.6 }); poly(HF, [[-40, hy - 52], [-14, hy - 66], [-22, hy - 40], [-44, hy - 30]], C.hairL, { opacity: 0.4 });
      poly(HF, [[-54, hy - 26], [0, hy - 42], [54, hy - 26], [54, hy - 17], [0, hy - 33], [-54, hy - 17]], C.gold); ell(HF, 0, hy - 38, 9, 9, C.goldD); ell(HF, 0, hy - 38, 5.5, 5.5, C.gold); for (let i = 0; i < 5; i++) { const a = (-90 + (i - 2) * 26) / MDEG; poly(HF, [[Math.cos(a - 0.12) * 9, hy - 38 + Math.sin(a - 0.12) * 9], [Math.cos(a) * 20, hy - 38 + Math.sin(a) * 20], [Math.cos(a + 0.12) * 9, hy - 38 + Math.sin(a + 0.12) * 9]], C.gold); } }
    if (CH) { poly(HF, [[-52, hy + 8], [-50, hy - 32], [-26, hy - 60], [6, hy - 66], [38, hy - 54], [52, hy - 22], [52, hy + 8], [44, hy - 18], [30, hy - 32], [4, hy - 38], [-20, hy - 32], [-40, hy - 16]], C.hair); poly(HF, [[-34, hy - 50], [-8, hy - 62], [-12, hy - 40], [-34, hy - 32]], C.hairD, { opacity: 0.45 });
      poly(HF, [[-50, hy - 22], [0, hy - 34], [50, hy - 22], [50, hy - 16], [0, hy - 28], [-50, hy - 16]], C.woolR, { opacity: 0.9 });
      // beard + moustache (white), drawn over the lower face; mouth stays readable between the moustache wings
      rig.beard = $('g', {}, H); const BD = rig.beard;
      poly(BD, [[-44, hy + 16], [-36, hy + 52], [-26, hy + 84], [-8, hy + 120], [0, hy + 132], [8, hy + 120], [26, hy + 84], [36, hy + 52], [44, hy + 16], [34, hy + 36], [18, hy + 50], [0, hy + 54], [-18, hy + 50], [-34, hy + 36]], C.hair);
      poly(BD, [[-22, hy + 60], [-6, hy + 118], [0, hy + 128], [-2, hy + 70]], C.hairD, { opacity: 0.5 }); poly(BD, [[14, hy + 62], [4, hy + 110], [10, hy + 100], [24, hy + 66]], C.hairD, { opacity: 0.35 });
      poly(BD, [[-4, hy + 28], [-34, hy + 32], [-30, hy + 44], [-10, hy + 40], [-2, hy + 34]], C.hair); poly(BD, [[4, hy + 28], [34, hy + 32], [30, hy + 44], [10, hy + 40], [2, hy + 34]], C.hair); }
    if (KG) { poly(HF, [[-52, hy + 8], [-50, hy - 30], [-30, hy - 56], [0, hy - 62], [30, hy - 56], [50, hy - 30], [52, hy + 8], [44, hy - 22], [28, hy - 34], [0, hy - 40], [-28, hy - 34], [-44, hy - 22]], C.hair);
      for (let i = 0; i < 7; i++) ell(HF, -42 + i * 14, hy - 40 - 8 * Math.sin(i * 0.9 + 0.5), 11, 9, i % 2 ? C.hairL : C.hair, { opacity: i % 2 ? 0.55 : 1 });
      poly(HF, [[-52, hy - 24], [0, hy - 40], [52, hy - 24], [52, hy - 16], [0, hy - 32], [-52, hy - 16]], C.gold); ell(HF, 0, hy - 36, 5, 5, rgb(158, 30, 38));
      rig.beard = $('g', {}, H); poly(rig.beard, [[-44, hy + 14], [-42, hy + 46], [-26, hy + 72], [0, hy + 80], [26, hy + 72], [42, hy + 46], [44, hy + 14], [34, hy + 34], [18, hy + 46], [0, hy + 44], [-18, hy + 46], [-34, hy + 34]], C.hair); poly(rig.beard, [[-40, hy + 20], [-38, hy + 44], [-26, hy + 64], [-20, hy + 50]], C.hairL, { opacity: 0.35 });
      poly(rig.beard, [[-4, hy + 29], [-24, hy + 30], [-22, hy + 38], [-6, hy + 35]], C.hair); poly(rig.beard, [[4, hy + 29], [24, hy + 30], [22, hy + 38], [6, hy + 35]], C.hair); }
    if (SO) { poly(HF, [[-52, hy + 8], [-50, hy - 26], [-30, hy - 46], [0, hy - 48], [30, hy - 46], [50, hy - 26], [52, hy + 8], [46, hy - 14], [30, hy - 28], [0, hy - 32], [-30, hy - 28], [-46, hy - 14]], C.hair);
      // bronze helmet with cheek pieces + crest
      const hl = C.bronze;
      poly(HF, [[-56, hy + 10], [-58, hy - 36], [-34, hy - 70], [0, hy - 78], [34, hy - 70], [58, hy - 36], [56, hy + 10], [46, hy - 22], [28, hy - 38], [0, hy - 42], [-28, hy - 38], [-46, hy - 22]], hl);
      poly(HF, [[-58, hy - 36], [-34, hy - 70], [-8, hy - 76], [-26, hy - 40]], C.bronzeL, { opacity: 0.5 });
      poly(HF, [[-58, hy - 8], [-46, hy - 16], [-44, hy + 40], [-56, hy + 30]], C.bronzeD); poly(HF, [[58, hy - 8], [46, hy - 16], [44, hy + 40], [56, hy + 30]], C.bronzeD);
      poly(HF, [[-56, hy - 26], [56, hy - 26], [56, hy - 20], [-56, hy - 20]], C.bronzeD, { opacity: 0.7 });
      poly(HF, [[-8, hy - 76], [8, hy - 76], [24, hy - 120], [10, hy - 108], [0, hy - 126], [-10, hy - 108], [-24, hy - 120]], PL ? rgb(60, 54, 56) : rgb(170, 46, 40)); }
    // back of head (turned away)
    rig.backH = $('g', { display: 'none' }, H);
    ell(rig.backH, 0, hy, 50, 58, AP ? C.hair : CH ? C.hair : C.hair); if (AP) { poly(rig.backH, [[-52, hy], [52, hy], [70, hy + 110], [-70, hy + 110]], C.hair); poly(rig.backH, [[-4, hy - 50], [4, hy - 50], [8, hy + 108], [-8, hy + 108]], C.hairD, { opacity: 0.5 }); }
    if (KG) { for (let i = 0; i < 9; i++) ell(rig.backH, -44 + i * 11, hy - 34 + 10 * Math.abs(i - 4) * 0.5, 13, 12, i % 2 ? C.hairL : C.hair, { opacity: i % 2 ? 0.6 : 1 }); for (let i = 0; i < 6; i++) ell(rig.backH, -32 + i * 13, hy + 14 + (i % 2) * 14, 12, 11, i % 2 ? C.hairL : C.hair, { opacity: i % 2 ? 0.5 : 1 }); poly(rig.backH, [[-52, hy - 18], [0, hy - 12], [52, hy - 18], [52, hy - 8], [0, hy - 2], [-52, hy - 8]], C.gold); ell(rig.backH, 0, hy - 6, 5, 5, rgb(158, 30, 38)); }
    if (SO) poly(rig.backH, [[-56, hy + 12], [-58, hy - 36], [-34, hy - 70], [0, hy - 78], [34, hy - 70], [58, hy - 36], [56, hy + 12], [0, hy + 20]], C.bronze);
    // ---- string / arrow group (apollo) above the head
    if (AP) { rig.strG = $('g', {}, B); rig.str = poly(rig.strG, [[0, 0], [1, 0], [1, 1]], rgb(244, 248, 255)); rig.arw = poly(rig.strG, [[0, 0], [1, 0], [1, 1]], C.silver); rig.arwH = poly(rig.strG, [[0, 0], [1, 0], [1, 1]], rgb(250, 252, 255)); rig.arwF = poly(rig.strG, [[0, 0], [1, 0], [1, 1]], rgb(238, 238, 246));
      rig.camA = $('g', { display: 'none' }, rig.strG); const CA = rig.camA; poly(CA, [[0, -120], [34, 0], [0, 120], [-34, 0]], rgb(226, 234, 248)); poly(CA, [[0, -120], [34, 0], [0, 0]], rgb(255, 255, 255), { opacity: 0.8 }); poly(CA, [[0, 120], [-34, 0], [0, 0]], rgb(150, 164, 196), { opacity: 0.8 }); for (const a of [-0.5, 0, 0.5]) poly(CA, [[-6, -40], [6, -40], [Math.sin(a) * 300 + 16, -520 + Math.abs(a) * 80], [Math.sin(a) * 300 - 16, -520 + Math.abs(a) * 80]], rgb(170, 184, 212), { opacity: 0.55 }); }
    // ---- near arm (drawn after the head so a raised hand can cross the face)
    rig.aR = mkArm(D.sx, true);
    // chryses staff (gold, fillets): joint on the near hand, compensates arm rotation so it stays upright unless staffAng says otherwise
    if (CH) { const A = rig.aR, hx = A.sx, hyy = A.sy + D.U + D.F + 12; rig.staffJ = joint(A.fo.c, hx, hyy); const S = rig.staffJ.c;
      poly(S, [[hx - 4.5, hyy + 130], [hx + 4.5, hyy + 130], [hx + 4.5, hyy - 400], [hx - 4.5, hyy - 400]], C.gold); poly(S, [[hx - 4.5, hyy + 130], [hx - 1, hyy + 130], [hx - 1, hyy - 400], [hx - 4.5, hyy - 400]], C.goldD, { opacity: 0.6 });
      for (const y of [-70, -170, -270, -340]) poly(S, [[hx - 7, hyy + y], [hx + 7, hyy + y], [hx + 7, hyy + y + 7], [hx - 7, hyy + y + 7]], C.goldD);
      ell(S, hx, hyy - 414, 15, 15, C.gold); ell(S, hx - 4, hyy - 419, 5, 5, rgb(255, 238, 170)); poly(S, [[hx - 9, hyy - 426], [hx + 9, hyy - 426], [hx, hyy - 458]], C.gold); poly(S, [[hx - 10, hyy - 396], [hx + 10, hyy - 396], [hx + 7, hyy - 386], [hx - 7, hyy - 386]], C.goldD);
      rig.fil = [0, 1].map((i) => ({ a: poly(S, [[0, 0], [1, 0], [1, 1]], i ? C.wool : C.wool), b: poly(S, [[0, 0], [1, 0], [1, 1]], i ? C.woolR : C.gold, { opacity: 0.9 }) }));
      rig.hx = hx; rig.hyy = hyy; }
    // apollo: palm (open hand) + rising motes at the near hand
    if (AP) { const A = rig.aR, hx = A.sx, hyy = A.sy + D.U + D.F; rig.palm = $('g', { display: 'none' }, A.fo.c); const PM = rig.palm; ell(PM, hx, hyy + 14, 22, 20, C.skin);
      for (let i = 0; i < 5; i++) { const a = (-70 + i * 35) / MDEG, l = i === 0 || i === 4 ? 30 : 40; poly(PM, [[hx + Math.sin(a) * 6 - 5, hyy + 12], [hx + Math.sin(a) * 6 + 5, hyy + 12], [hx + Math.sin(a) * l * 1.1 + 4, hyy + 12 + Math.cos(a) * l], [hx + Math.sin(a) * l * 1.1 - 4, hyy + 12 + Math.cos(a) * l]], C.skin); ell(PM, hx + Math.sin(a) * l * 1.1, hyy + 12 + Math.cos(a) * l, 4.6, 4.6, C.skin); }
      rig.motes = Array.from({ length: 10 }, (_, i) => ({ e: ell(B, 0, 0, 5, 5, '#ffe9a0', { opacity: 0 }), ph: hash(i * 3.3 + 1), dx: hash(i * 5.1) - 0.5 })); rig.fogP = Array.from({ length: 6 }, (_, i) => ({ e: $('circle', { r: 20, fill: 'url(#gSmoke)', opacity: 0 }, B), ph: hash(i * 2.2 + 4) })); }
    // ---- markers
    rig.mk = {}; const mkr = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); };
    mkr('head', H, 0, hy); mkr('eye', H, 0, hy + 2); mkr('mouth', H, 0, hy + 40); mkr('jaw', H, 0, hy + 56); mkr('tear', H, 22, hy + 16);
    mkr('hand', rig.aR.fo.c, rig.aR.sx, rig.aR.sy + D.U + D.F + 12); mkr('handL', rig.aL.fo.c, rig.aL.sx, rig.aL.sy + D.U + D.F + 12); mkr('body', B, 0, D.sy + 90);
    if (AP) { mkr('string', rig.strG, 0, 0); rig.mk.string.setAttribute('cx', 0); mkr('tip', rig.strG, 0, 0); mkr('bow', rig.bowG, 0, 0); }
    if (CH) { mkr('staffTop', rig.staffJ.c, rig.hx, rig.hyy - 436); }
    rig.root = root;
    // ---- tint table (apollo: day gold -> plague white/green; every other fill is auto-desaturated toward sickly pale)
    rig.tn = []; const lastW = { v: -1 };
    if (AP) { const TM = { [C.skin]: rgb(214, 228, 224), [C.skind]: rgb(158, 178, 176), [C.hair]: rgb(238, 246, 248), [C.hairL]: rgb(255, 255, 255), [C.hairD]: rgb(168, 188, 198), [C.gold]: rgb(196, 210, 216), [C.goldD]: rgb(124, 142, 154), [C.ivory]: rgb(214, 226, 234), [C.ivd]: rgb(160, 178, 192), [C.lea]: rgb(60, 74, 84), [C.leaD]: rgb(40, 50, 60), [C.silver]: rgb(190, 232, 226), [C.lip]: rgb(150, 150, 160) };
      rig.fills.forEach((ent) => { const c0 = ent[1]; if (typeof c0 !== 'string' || c0[0] !== '#') return; rig.tn.push({ ent, c0, c1: TM[c0] || G.mixc(c0, '#9fc4bc', clamp(0.1 + 0.3 * myLum(c0))) }); }); }
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, sx: 1, sy: 1, head: 0, headX: 0, hs: 1, turn: 0, aL: [-6, -4], aR: [6, 8], lF: [0, 0], lB: [0, 0], back: 0, fear: 0, brow: 0, mouth: 0, smile: 0.1, squint: 0, eye: 1, look: 0, lookY: 0, shoutW: 0,
      legComp: 0.85, capeW: 0.3, capeF: 0.4, capeS: 0, capeL: 1, robeW: 0.1, seat: 0, draw: 0, slack: 0, vib: 0, arrow: 0, arrowCam: 0, bowS: 1, bowAng: 0, bow: 1, quiver: 0, palm: 0, motes: 0, fog: 0, glint: 0, staff: 1, staffAng: 0, wind: 0.6, tear: 0, clench: 0, back2: 0, cough: 0 };
    const bowPoly = (P, t) => {
      const BH = myHand(D, 'L', P.aL), gx = BH[0], gy = BH[1] - 6, th = P.bowAng / MDEG, ax = Math.sin(th), ay = -Math.cos(th), bx = Math.cos(th), by = Math.sin(th), L = 292 * P.bowS, dr = clamp(P.draw);
      const tT = [gx + ax * L - bx * (20 + 52 * dr), gy + ay * L - by * (20 + 52 * dr)], tB = [gx - ax * L - bx * (20 + 52 * dr), gy - ay * L - by * (20 + 52 * dr)];
      const cT = [gx + ax * L * 0.66 + bx * (64 - 34 * dr), gy + ay * L * 0.66 + by * (64 - 34 * dr)], cB = [gx - ax * L * 0.66 + bx * (64 - 34 * dr), gy - ay * L * 0.66 + by * (64 - 34 * dr)];
      const g0 = [gx + bx * 14, gy + by * 14], up = myQ(tT, cT, g0, 12), dn = myQ(g0, cB, tB, 12), cen = up.concat(dn.slice(1));
      myPts(rig.bowA, myRib(cen, (u) => 5 + 12 * Math.sin(Math.PI * u) ** 1.2 + 1)); myPts(rig.bowB, myRib(cen.map((q) => [q[0] - bx * 2, q[1] - by * 2]), (u) => 2 + 4 * Math.sin(Math.PI * u)));
      myPts(rig.bowGrip, myRib([[g0[0] - ax * 40, g0[1] - ay * 40], [g0[0] + ax * 40, g0[1] + ay * 40]], () => 20)); rig.bowGold.setAttribute('cx', f2(g0[0] + ax * 40)); rig.bowGold.setAttribute('cy', f2(g0[1] + ay * 40)); rig.bowGold.setAttribute('rx', 8); rig.bowGold.setAttribute('ry', 5);
      rig.bowTipA.setAttribute('cx', f2(tT[0])); rig.bowTipA.setAttribute('cy', f2(tT[1])); rig.bowTipB.setAttribute('cx', f2(tB[0])); rig.bowTipB.setAttribute('cy', f2(tB[1]));
      // string: chord, pulled to the draw hand, with sag (slack) and vibration
      const DH = myHand(D, 'R', P.aR), hp = [DH[0] - 4, DH[1] - 12], mid = [(tT[0] + tB[0]) / 2, (tT[1] + tB[1]) / 2], mv = [(hp[0] - mid[0]) * dr, (hp[1] - mid[1]) * dr], sag = P.slack * 90, pts = [];
      for (let i = 0; i <= 16; i++) { const u = i / 16, k = 1 - Math.abs(2 * u - 1), vb = P.vib * Math.sin(Math.PI * u) * Math.sin(t * 64 + u * 5) * (1 - dr * 0.6) * 18; pts.push([lerp(tT[0], tB[0], u) + mv[0] * k - bx * (sag * Math.sin(Math.PI * u)) + bx * vb, lerp(tT[1], tB[1], u) + mv[1] * k - by * (sag * Math.sin(Math.PI * u)) + by * vb]); }
      myPts(rig.str, myRib(pts, () => 2.6));
      // arrow nocked at the draw hand, pointing along the bow's belly direction
      const ar = clamp(P.arrow), nock = hp, tipP = [g0[0] + bx * 36, g0[1] + by * 36 + (hp[1] - gy) * 0.0], dx = tipP[0] - nock[0], dy = tipP[1] - nock[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
      if (ar > 0.02) { myPts(rig.arw, myRib([nock, [tipP[0] - ux * 24, tipP[1] - uy * 24]], () => 5)); myPts(rig.arwH, [[tipP[0], tipP[1]], [tipP[0] - ux * 40 - uy * 11, tipP[1] - uy * 40 + ux * 11], [tipP[0] - ux * 40 + uy * 11, tipP[1] - uy * 40 - ux * 11]]); myPts(rig.arwF, [[nock[0] + ux * 6, nock[1] + uy * 6], [nock[0] + ux * 44 - uy * 10, nock[1] + uy * 44 + ux * 10], [nock[0] + ux * 52, nock[1] + uy * 52], [nock[0] + ux * 44 + uy * 10, nock[1] + uy * 44 - ux * 10]]); }
      for (const e of [rig.arw, rig.arwH, rig.arwF]) e.setAttribute('display', ar > 0.02 ? 'inline' : 'none');
      rig.mk.string.setAttribute('cx', f2(hp[0])); rig.mk.string.setAttribute('cy', f2(hp[1])); rig.mk.tip.setAttribute('cx', f2(tipP[0])); rig.mk.tip.setAttribute('cy', f2(tipP[1])); rig.mk.bow.setAttribute('cx', f2(g0[0])); rig.mk.bow.setAttribute('cy', f2(g0[1]));
      // glint travelling on the bow limb
      const gl = clamp(P.glint); rig.glintG.setAttribute('opacity', f2(gl)); if (gl > 0.01) { const q = cen[Math.floor(clamp(0.15 + 0.7 * ((t * 0.7) % 1)) * (cen.length - 1))], R = 34 * gl, st = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + t, r = i % 2 ? R * 0.12 : R * 1.6; st.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]); } myPts(rig.glintStar, st); rig.glintHalo.setAttribute('cx', f2(q[0])); rig.glintHalo.setAttribute('cy', f2(q[1])); }
      // camera arrow (pov): foreshortened head-on arrow at the grip
      const ac = clamp(P.arrowCam); rig.camA.setAttribute('display', ac > 0.02 ? 'inline' : 'none'); if (ac > 0.02) rig.camA.setAttribute('transform', `translate(${f2(g0[0] + 16)} ${f2(g0[1] - 4)}) scale(${f2(0.35 + 1.3 * ac)})`);
    };
    const fogCol = '#9fe8b0', stepR = [];
    rig.apply = (P, t) => {
      body.set(P.bodyRot, P.sx, P.sy, P.shakeX, P.bodyY + P.shakeY);
      for (const [L, a] of [[rig.lF, P.lF], [rig.lB, P.lB]]) { L.th.set(-a[0] - P.bodyRot * P.legComp); L.sh.set(-(a[1] - a[0])); }
      for (const [A, a] of [[rig.aL, P.aL], [rig.aR, P.aR]]) { A.up.set(-a[0]); A.fo.set(-(a[1] - a[0])); }
      const hs = D.hs * P.hs; hd.set(P.head + 0.4 * Math.sin(t * 1.1), hs, hs, P.headX, 0);
      const bk = P.back > 0.5; rig.front.setAttribute('display', bk ? 'none' : 'inline'); rig.backC.setAttribute('display', bk ? 'inline' : 'none'); rig.face.fj.g.setAttribute('display', bk ? 'none' : 'inline'); rig.hairFront.setAttribute('display', bk ? 'none' : 'inline'); rig.hairBack.setAttribute('display', bk ? 'none' : 'inline'); rig.backH.setAttribute('display', bk ? 'inline' : 'none'); if (rig.beard) rig.beard.setAttribute('display', bk ? 'none' : 'inline');
      if (rig.seat) rig.seat.setAttribute('display', P.seat > 0.5 ? 'inline' : 'none');
      applyFace(rig.face, P, t);
      if (rig.clench) rig.clench.forEach((e) => e.setAttribute('opacity', f2(clamp(P.clench) * (0.5 + 0.5 * Math.sin(t * 22)) * 0.9)));
      if (rig.tearE) { const q = clamp(P.tear) > 0.05 ? (t * 0.9) % 1 : 0, on = clamp(P.tear) > 0.05; rig.tearE.setAttribute('opacity', on ? f2(Math.sin(q * Math.PI) * 0.9) : 0); rig.tearE.setAttribute('cy', f2(hy + 14 + q * 46)); rig.tearE.setAttribute('cx', f2(22 + P.turn * 15)); }
      if (rig.cape) rig.cape.upd(t, 60 * P.capeW * (rig.kind === 'apollo' ? 1.5 : 1), P.capeF, P.capeS, P.capeL, 0);
      if (rig.robe) rig.robe.upd(t, 40 * P.robeW, 0.25 + 0.5 * P.robeW, 0, 1, 1.3);
      if (AP) {
        rig.quiver.set(2 * Math.sin(t * 1.3) + P.quiver * 3 * Math.sin(t * 38) , 1, 1, 0, 0); rig.bowG.setAttribute('display', P.bow > 0.5 ? 'inline' : 'none'); if (P.bow > 0.5) bowPoly(P, t);
        rig.strG.setAttribute('display', P.bow > 0.5 ? 'inline' : 'none');
        const pm = clamp(P.palm); rig.palm.setAttribute('display', pm > 0.5 ? 'inline' : 'none'); rig.handR.setAttribute('display', pm > 0.5 ? 'none' : 'inline');
        const hp = myHand(D, 'R', P.aR);
        rig.motes.forEach((m, i) => { const q = (t * 0.55 + m.ph) % 1, on = clamp(P.motes) > 0.02; m.e.setAttribute('cx', f2(hp[0] + m.dx * 70 + 10 * Math.sin(q * 9 + i))); m.e.setAttribute('cy', f2(hp[1] - 12 - q * 190)); m.e.setAttribute('opacity', on ? f2(Math.sin(q * Math.PI) * 0.95 * clamp(P.motes) * (1 - clamp(P.fog))) : 0); m.e.setAttribute('r', f2(3 + 4 * (1 - q))); });
        rig.fogP.forEach((m, i) => { const q = (t * 0.45 + m.ph) % 1, on = clamp(P.fog) > 0.02; m.e.setAttribute('cx', f2(hp[0] + 30 * Math.sin(q * 6 + i) + q * 70)); m.e.setAttribute('cy', f2(hp[1] + 20 + q * 120)); m.e.setAttribute('r', f2(22 + q * 60)); m.e.setAttribute('opacity', on ? f2(Math.sin(q * Math.PI) * 0.8 * clamp(P.fog)) : 0); });
      }
      if (rig.staffJ) { const a1 = P.aR[1], R = a1 - P.bodyRot + P.staffAng; rig.staffJ.set(R); rig.staffJ.g.setAttribute('display', P.staff > 0.5 ? 'inline' : 'none');
        const w = P.wind, top = rig.hyy - 400; rig.fil.forEach((f, i) => { const pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push([rig.hx - u * 190 * (0.55 + 0.45 * w) - 4, top + 14 + i * 7 + u * (30 + 40 * (1 - Math.min(1, w))) * (i ? 1.3 : 1) + 16 * w * Math.sin(t * 7 + u * 5 + i * 1.7) * u]); } myPts(f.a, myRib(pts, (u) => 15 * (1 - u * 0.4))); myPts(f.b, myRib(pts, (u) => 4)); }); }
    };
    // tracks driven from the timeline (called from sakuga.updateActor): v = {plague, eyeGlow, pupil}
    rig.trk = (v, t) => {
      const w = clamp(v.plague || 0), g = clamp(v.eyeGlow || 0), pu = v.pupil || 1;
      if (rig.tn.length && Math.abs(w - lastW.v) > 0.004) { lastW.v = w; rig.tn.forEach((q) => { q.ent[1] = G.mixc(q.c0, q.c1, w); if (rig.sil <= 0) q.ent[0].setAttribute('fill', q.ent[1]); }); }
      rig.face.eyes.forEach((E, i) => { const base = AP ? G.mixc(C.iris, rgb(210, 236, 232), w) : null;
        if (AP) { E.scl.setAttribute('fill', G.mixc('#f4f2ee', '#0a1014', g * 0.92)); E.ir.setAttribute('fill', G.mixc(base, '#ffffff', g)); E.pu.setAttribute('fill', G.mixc(rgb(10, 8, 14), '#ffffff', g)); E.pu.setAttribute('rx', f2((2.6 + 3.4 * g) * pu)); E.pu.setAttribute('ry', f2((2.8 + 3.4 * g) * pu)); E.ir.setAttribute('rx', f2(5.4 * (0.9 + 0.3 * pu))); E.ir.setAttribute('ry', f2(5.8 * (0.9 + 0.3 * pu))); E.gl.setAttribute('opacity', f2(1 - g)); }
        else if (v.pupil) { E.pu.setAttribute('rx', f2(2.6 * pu)); E.pu.setAttribute('ry', f2(2.8 * pu)); }
        rig.glowHalos[i].setAttribute('opacity', f2(g * (0.75 + 0.2 * Math.sin(t * 3 + i)))); });
    };
    return rig;
  }

  // ---------------------------------------------------------------- actions: apollo
  const myAr = (kind, side, x, y, b) => myArm(MD[kind], side, x, y, b);
  const apB = (c, o) => Object.assign({ sy: 1 + 0.006 * Math.sin(c.t * 1.5), bodyY: 1.2 * Math.sin(c.t * 1.5), head: 0, brow: 0.0, squint: 0.12, smile: 0.95, thin: 1, mouth: 0, look: 0.45, capeW: 0.25 + 0.2 * Math.sin(c.t * 0.8), capeF: 0.35, quiver: 0.2, lF: [3, 2], lB: [-4, -2], glint: 0 }, o);
  const apDraw = (d) => myAr('apollo', 'R', lerp(150, 46, d), lerp(-556, -580, d), 1);
  const apSit = (c, o) => apB(c, Object.assign({ seat: 1, bodyY: 150 + 1.2 * Math.sin(c.t * 1.5), lF: [90, 0], lB: [84, -2], aL: myAr('apollo', 'L', 250, -552, -1), bowAng: 0 }, o));
  const APOLLO = {
    idle: (c) => { const d = c.p.draw === undefined ? 0.88 : c.p.draw; return apSit(c, { draw: d, aR: apDraw(d), arrow: c.p.arrow === undefined ? 1 : c.p.arrow, glint: c.p.glint || 0, vib: c.p.vib || 0, head: 2 + 0.8 * Math.sin(c.t * 0.9), look: 0.5 }); },
    draw: (c) => { const d = EASE.inOut(c.u) * 0.9 + 0.04 * Math.sin(c.t * 0.7) * c.u; return apSit(c, { draw: d, aR: apDraw(d), arrow: 1, glint: 0.5 + 0.5 * Math.sin(c.t * 3), head: 2 * c.u, quiver: 0.4 + 0.8 * c.u }); },
    'smile-tilt': (c) => { const lt = c.lt, hd = myJerk(lt, [[0, 0], [0.25, -13], [0.85, -13], [1.0, 9], [1.7, 9], [1.85, -5], [2.4, -5]], 0.06), hx = myJerk(lt, [[0, 0], [0.25, 4], [1.0, -3], [1.85, 2]], 0.06); return apSit(c, { draw: 0.88, aR: apDraw(0.88), arrow: 0, bow: 1, head: hd, headX: hx, brow: 0.05, look: myJerk(lt, [[0, 0.3], [0.9, -0.5], [1.8, 0.6]], 0.05), quiver: 0.2 }); },
    stand: (c) => apB(c, { aL: myAr('apollo', 'L', -140, -340, -1), aR: [8, 12], bowAng: 8, bow: 1, head: 1 }),
    descend: (c) => { const e = env(c.lt, 1.4), w = 0.5 + 0.3 * Math.sin(c.t * 1.3); return apB(c, { bodyY: -30 - 20 * e + 8 * Math.sin(c.t * 1.1), lF: [10, 6], lB: [-8, -4], aL: myAr('apollo', 'L', -190, -370, -1), aR: myAr('apollo', 'R', 215 * e + 90 * (1 - e), -470 - 70 * e, -1), bowAng: 10, capeS: 1.5 * e, capeL: 1 + 1.1 * e, capeF: 0.9, capeW: w + 0.6 * e, head: -3, quiver: 0.5 }); },
    'open-hand': (c) => { const e = env(c.lt, 0.7); return apB(c, { aL: myAr('apollo', 'L', -150, -340, -1), aR: myAr('apollo', 'R', lerp(110, 205, e), lerp(-380, -452, e), -1), palm: 1, motes: e, bowAng: 8, bow: 1, head: -2 + 2 * e, brow: 0.05, capeW: 0.2 }); },
    'plague-hand': (c) => { const e = env(c.lt, 0.5), o = APOLLO['open-hand'](c); return Object.assign(o, { fog: e, motes: 1 - e, brow: 0.0, head: 5 * e, smile: 0.95 }); },
    'lower-bow': (c) => { const e = EASE.inOut(c.u); return apSit(c, { draw: 0.88 * (1 - e), slack: e, aL: myAr('apollo', 'L', lerp(250, -40, e), lerp(-552, -330, e), -1), aR: myAr('apollo', 'R', lerp(46, 20, e), lerp(-580, -300, e), 1), arrow: 1 - e, bowAng: 14 * e, head: 3 * e + 2, look: 0.2, quiver: 0.1, vib: 0.5 * (1 - e) * Math.exp(-3 * c.lt) }); },
    'aim-cam': (c) => { const e = env(c.lt, 0.5), d = 0.95 + 0.05 * e; return apB(c, { aL: myAr('apollo', 'L', 150 + 20 * e, -560, -1), aR: myAr('apollo', 'R', 46, -580, 1), draw: d, arrow: 0, arrowCam: e, bowS: 1.2 + 0.2 * e, bowAng: 0, glint: 1, head: 0, look: 0, bodyRot: -2, lF: [6, 2], lB: [-6, -2], brow: 0.0, quiver: 0.4, shakeX: 0.4 * shiv(c.t) * 0.3 }); },
    'string-snap': (c) => { const e = Math.exp(-4 * c.lt), o = apSit(c, { draw: 0.0, aR: myAr('apollo', 'R', 150, -556, 1), arrow: 0, vib: 2 * e + 0.3, glint: e, head: 1 }); return o; },
  };
  APOLLO.fade = APOLLO.idle; APOLLO.talk = APOLLO.idle;
  // ---------------------------------------------------------------- actions: chryses
  const chB = (c, o) => Object.assign({ bodyRot: 6, sy: 1 + 0.006 * Math.sin(c.t * 1.8), bodyY: 1.2 * Math.sin(c.t * 1.8), head: 5 + 1.2 * Math.sin(c.t * 0.8), brow: -0.25, smile: -0.1, aL: [-6, -4], aR: myAr('chryses', 'R', 84, -330, -1), staff: 1, staffAng: 3 + 1.5 * Math.sin(c.t * 0.7), capeW: 0.25, capeF: 0.3, robeW: 0.15, wind: 0.5 + 0.2 * Math.sin(c.t * 1.1), lF: [2, 2], lB: [-3, -2] }, o);
  const CHRY = {
    idle: (c) => chB(c, {}),
    walk: (c) => { const f = 2 * Math.PI * (c.p.speed || 0.5) * c.lt, s = Math.sin(f); return chB(c, { bodyRot: 10 + 1.5 * s, bodyY: 3 * Math.abs(s) + 1, head: 7 + 2 * Math.sin(f * 0.5), lF: legPh(f, 0, 17, 18), lB: legPh(f + Math.PI, 0, 17, 18), aR: myAr('chryses', 'R', 86 + 16 * s, -330 + 10 * Math.abs(s), -1), aL: [-12 * s - 6, -4 - 6 * Math.max(0, s)], staffAng: 3 + 3 * s, capeW: 1.2, capeF: 0.9, robeW: 1, wind: 1.3, brow: -0.3, smile: -0.3, fear: c.p.fear || 0.15 }); },
    bow: (c) => { const e = env(c.lt, 0.6); return chB(c, { bodyRot: 6 + 20 * e, head: 5 + 12 * e, bodyY: 14 * e, lF: [10 * e, 2], lB: [-4 * e, -2], aL: myAr('chryses', 'L', lerp(-20, 80, e), lerp(-300, -330, e), -1), aR: myAr('chryses', 'R', 84 + 20 * e, -320, -1), staffAng: 3 - 5 * e, brow: -0.2 - 0.3 * e, capeW: 0.2 - 0.1 * e, wind: 0.5 }); },
    'kneel-raise': (c) => { const e = env(c.lt, c.p.dur || 0.7), s = Math.sin(c.t * 1.4);
      return chB(c, { bodyY: 128 * e, bodyRot: 6 * (1 - e) - 8 * e, head: 5 - 30 * e + 1.5 * s * e, lF: [80 * e, 0], lB: [-4 * e, -86 * e], aL: myAr('chryses', 'L', lerp(-20, 6, e), lerp(-300, -450, e), -1), aR: myAr('chryses', 'R', lerp(84, 78, e), lerp(-330, -740, e), -1), staffAng: 3 * (1 - e) + (3 + 1.5 * s) * e, brow: -0.3 - 0.5 * e, mouth: 0.12 + 0.12 * Math.abs(Math.sin(c.t * 5)) * e, smile: -0.4, eye: 1 - 0.8 * e * (c.p.closed === undefined ? 0 : c.p.closed), wind: 0.8 + 0.7 * e, capeW: 0.7 * e, capeF: 0.6, robeW: 0.5 * e, fear: 0.2 * e }); },
    pray: (c) => CHRY['kneel-raise'](Object.assign({}, c, { p: Object.assign({ closed: 1 }, c.p) })),
    cry: (c) => { const e = env(c.lt, 0.5), sb = Math.abs(Math.sin(c.t * 6)); return chB(c, { bodyRot: 6 + 10 * e, head: 5 + 14 * e, shakeY: 1.4 * sb * e, tear: 1, brow: -0.9 * e, smile: -0.8 * e, mouth: 0.1 * e, squint: 0.5 * e, eye: 0.7, aL: myAr('chryses', 'L', lerp(-20, 16, e), lerp(-300, -540, e), -1), fear: 0.3 * e, wind: 0.3 }); },
    hug: (c) => { const e = env(c.lt, 0.8); return chB(c, { bodyRot: 6 + 6 * e, head: 5 + 10 * e, staff: 0, aL: myAr('chryses', 'L', lerp(-20, 118, e), lerp(-300, -380, e), -1), aR: myAr('chryses', 'R', lerp(84, 128, e), lerp(-330, -372, e), -1), eye: 1 - 0.85 * e, tear: 1, smile: -0.3 * e, brow: -0.7 * e, squint: 0.3 * e, capeW: 0.2 }); },
    'back-walk': (c) => { const o = CHRY.walk(c); return Object.assign(o, { back: 1 }); },
  };
  CHRY.fade = CHRY.idle;
  CHRY.talk = (c) => { const a = c.amp || 0; return chB(c, { mouth: 0.08 + 0.7 * a, head: 5 + 2 * Math.sin(c.t * 1.5) - 1.5 * (c.ampS || 0) }); };
  // ---------------------------------------------------------------- actions: king (Agamemnon)
  const kgB = (c, o) => Object.assign({ sy: 1 + 0.006 * Math.sin(c.t * 1.6), bodyY: 1.1 * Math.sin(c.t * 1.6), head: 1 * Math.sin(c.t * 0.7), brow: -0.5, squint: 0.3, smile: -0.2, mouth: 0, look: -0.3, aL: myAr('king', 'L', -90, -330, -1), aR: myAr('king', 'R', 92, -340, -1), capeW: 0.2, capeF: 0.3, lF: [2, 1], lB: [-3, -1] }, o);
  const KING = {
    idle: (c) => kgB(c, {}),
    talk: (c) => { const a = c.amp || 0, s = c.ampS || 0; return kgB(c, { mouth: 0.06 + 0.7 * a, head: 1.5 * Math.sin(c.t * 1.9) - 2.5 * s, aR: myAr('king', 'R', 130 + 40 * s, -330 - 90 * s * (0.6 + 0.4 * Math.sin(c.t * 2.3)), -1), brow: -0.35 - 0.2 * s, smile: -0.15 }); },
    back: (c) => kgB(c, { back: 1, capeW: 0.1 }),
    sweep: (c) => { const u = c.u, a = clamp(u / 0.3), b = clamp((u - 0.3) / 0.16), r = clamp((u - 0.62) / 0.3), x = lerp(lerp(92, 70, a), 250, EASE.outCubic(b)) - 30 * r, y = lerp(lerp(-340, -420, a), -390, b) + 30 * r, sw = EASE.outCubic(b) * (1 - r);
      return kgB(c, { aR: myAr('king', 'R', x, y, -1), bodyRot: -3 * a + 9 * sw, head: -5 * a + 4 * sw, shakeX: 3 * Math.exp(-14 * Math.max(0, u - 0.46)) * (u > 0.46 && u < 0.7 ? 1 : 0), brow: -0.7, squint: 0.4 }); },
    clench: (c) => { const e = env(c.lt, 0.7); return kgB(c, { clench: e, head: 4 + 20 * e, bodyRot: 7 * e, bodyY: 6 * e, brow: -0.95 * e - 0.5 * (1 - e), squint: 0.2 + 0.5 * e, smile: -0.7 * e, mouth: 0, eye: 1 - 0.45 * e, shakeX: 0.6 * shiv(c.t) * e * 0.5, look: 0 }); },
  };
  KING.fade = KING.idle;
  // ---------------------------------------------------------------- actions: soldier (variant 0 plague-grey, 1 dawn)
  const soB = (c, o) => { const PLg = c.p.sick !== undefined ? c.p.sick : 0.0; return Object.assign({ sy: 1 + 0.007 * Math.sin(c.t * 1.8), bodyY: 1.2 * Math.sin(c.t * 1.8), head: 1.2 * Math.sin(c.t * 0.8), aL: [-5, -3], aR: [6, 9], lF: [2, 1], lB: [-3, -1], capeW: 0.15, capeF: 0.25, smile: 0.1 }, o); };
  const SOLD = {
    idle: (c) => { const sick = c.p.sick === undefined ? 0 : c.p.sick; return soB(c, { bodyRot: 3 * sick, head: 6 * sick + 1, brow: -0.4 * sick, squint: 0.2 * sick, smile: -0.2 * sick, eye: 1 - 0.2 * sick }); },
    cough: (c) => { const q = (c.lt % 1.3) / 1.3, pulse = (k) => Math.exp(-Math.pow((q - k) / 0.05, 2)), p = pulse(0.18) + 0.8 * pulse(0.3) + 0.6 * pulse(0.42), e = env(c.lt, 0.25);
      return soB(c, { bodyRot: (6 + 12 * p) * e, head: (10 + 10 * p) * e, shakeY: 2.4 * p * e, aR: myAr('soldier', 'R', 26, -536, 1), aL: [-8, -4], squint: 0.4 + 0.6 * p, brow: -0.6, mouth: 0.3 * p, smile: -0.5, fear: 0.2 * e, bodyY: 6 * e }); },
    droop: (c) => { const e = env(c.lt, c.p.dur || 0.9); return soB(c, { bodyRot: 22 * e, head: 30 * e, bodyY: 70 * e, lF: [40 * e, -6 * e], lB: [20 * e, -30 * e], aL: [14 * e - 5, 20 * e - 3], aR: [10 * e + 6, 26 * e + 9], eye: 1 - 0.6 * e, brow: -0.7 * e, smile: -0.6 * e }); },
    sing: (c) => { const a = c.amp || 0, s = c.ampS || 0; return soB(c, { head: -5 - 3 * s, mouth: 0.1 + 0.85 * a, smile: 0.5, brow: 0.35 + 0.3 * s, bodyRot: -2, aR: myAr('soldier', 'R', 14, -430, -1), aL: [-6, -4], bodyY: 1.5 * Math.sin(c.t * 3.1) + 1, look: 0.2 }); },
    'snap-turn': (c) => { const lt = c.lt, tr = myJerk(lt, [[0, 0], [c.p.t1 || 0.2, 0.35], [c.p.t2 || 0.7, 0.7], [c.p.t3 || 1.2, 1]], 0.05), hd = myJerk(lt, [[0, 0], [c.p.t1 || 0.2, -4], [c.p.t2 || 0.7, -8], [c.p.t3 || 1.2, -12]], 0.05); return soB(c, { turn: tr, headX: 8 * tr, head: hd, fear: 0.5 * tr, eye: 1, aL: [-4, -2], aR: [4, 6], sy: 1, bodyY: 0, look: tr, brow: 0.2 * tr, smile: -0.2 * tr }); },
    walk: (c) => { const f = 2 * Math.PI * (c.p.speed || 0.7) * c.lt, s = Math.sin(f), sick = c.p.sick === undefined ? 0 : c.p.sick; return soB(c, { bodyY: 3 * Math.abs(s), bodyRot: 2 + 4 * sick, head: 2 + 5 * sick, lF: legPh(f, 0, 18, 20), lB: legPh(f + Math.PI, 0, 18, 20), aL: [-12 * s - 5, -3], aR: [12 * s + 6, 9] }); },
  };
  SOLD.talk = SOLD.sing; SOLD.fade = SOLD.idle;

  // =============================================================== BEASTS + PROPS (ep apollo-plague): dog, mule, mouse (+stone), ship (+Odysseus, girl shadow), statue_apollo, girl_silhouette
  const BEAST = {
    dog: { rx: 92, ry: 40, cy: -98, leg: [44, 44], lx: [58, -62], neck: [88, -122], hr: 34, snout: 44, ear: [32, 15], tail: 74, lw: 20, col: rgb(60, 46, 44), colD: rgb(36, 28, 30), colL: rgb(104, 84, 72) },
    mule: { rx: 150, ry: 62, cy: -186, leg: [88, 84], lx: [98, -104], neck: [160, -236], hr: 44, snout: 96, ear: [82, 18], tail: 120, lw: 32, col: rgb(86, 70, 62), colD: rgb(52, 42, 40), colL: rgb(138, 118, 100) },
  };
  function buildBeast(kind) {
    const rig = newRig(), root = $('g'), lift = $('g', {}, root), Z = BEAST[kind], MU = kind === 'mule', cy = Z.cy, hipY = cy + Z.ry * 0.45;
    const body = joint(lift, 0, cy); rig.body = body; const B = body.c;
    const leg = (hx, far) => { const th = joint(B, hx, hipY), k1 = hipY + Z.leg[0], k2 = k1 + Z.leg[1], col = far ? Z.colD : Z.col; limb(th.c, [hx, hipY], [hx, k1], Z.lw, Z.lw * 0.62, col); const sh = joint(th.c, hx, k1); limb(sh.c, [hx, k1], [hx, k2 - 8], Z.lw * 0.62, Z.lw * 0.5, col); ell(sh.c, hx + 6, k2 - 4, Z.lw * 0.7, Z.lw * 0.32, MU ? rgb(30, 24, 26) : col); return { th, sh }; };
    rig.RF = leg(Z.lx[1] + 14, true); rig.FF = leg(Z.lx[0] + 14, true);
    // tail
    rig.tailJ = joint(B, -Z.rx * 0.92, cy - Z.ry * 0.3); { const T = rig.tailJ.c, x0 = -Z.rx * 0.92, y0 = cy - Z.ry * 0.3; poly(T, [[x0, y0 - 8], [x0 - Z.tail * 0.9, y0 + Z.tail * 0.45], [x0 - Z.tail, y0 + Z.tail * 0.9], [x0 - Z.tail * 0.6, y0 + Z.tail * 0.5], [x0 + 6, y0 + 8]], Z.colD); }
    ell(B, 0, cy, Z.rx, Z.ry, Z.col); ell(B, -Z.rx * 0.5, cy - Z.ry * 0.1, Z.rx * 0.55, Z.ry * 1.02, Z.col); ell(B, Z.rx * 0.5, cy - Z.ry * 0.05, Z.rx * 0.5, Z.ry * 1.0, Z.col);
    ell(B, 0, cy + Z.ry * 0.5, Z.rx * 0.86, Z.ry * 0.4, Z.colL, { opacity: 0.35 }); poly(B, [[-Z.rx * 0.8, cy - Z.ry * 0.9], [Z.rx * 0.8, cy - Z.ry * 0.9], [Z.rx * 0.6, cy - Z.ry * 0.55], [-Z.rx * 0.6, cy - Z.ry * 0.55]], Z.colL, { opacity: 0.22 });
    if (MU) { poly(B, [[-60, cy - Z.ry - 22], [70, cy - Z.ry - 22], [90, cy - Z.ry * 0.3], [-80, cy - Z.ry * 0.3]], rgb(120, 86, 56)); poly(B, [[-60, cy - Z.ry - 22], [-10, cy - Z.ry - 22], [-20, cy - Z.ry * 0.3], [-80, cy - Z.ry * 0.3]], rgb(84, 58, 38), { opacity: 0.6 }); ell(B, 10, cy - Z.ry - 30, 60, 30, rgb(168, 142, 104)); poly(B, [[-90, cy + 4], [96, cy + 4], [96, cy + 14], [-90, cy + 14]], rgb(60, 40, 28)); }
    rig.RN = leg(Z.lx[1] - 14, false); rig.FN = leg(Z.lx[0] - 14, false);
    // neck + head
    const nx = Z.neck[0], ny = Z.neck[1]; limb(B, [Z.lx[0] - 10, cy - Z.ry * 0.3], [nx, ny + 6], Z.hr * 1.5, Z.hr * 1.0, Z.col);
    if (MU) poly(B, [[Z.lx[0] - 30, cy - Z.ry * 0.8], [nx - 20, ny - Z.hr * 0.8], [nx + 8, ny - Z.hr * 0.9], [nx - 10, ny - 10], [Z.lx[0] + 10, cy - Z.ry * 0.5]], Z.colD);
    const hd = joint(B, nx - 8, ny + 6); rig.head = hd; const H = hd.c;
    const R = Z.hr;
    rig.earJ = joint(H, nx - 4, ny - R * 0.5); { const E = rig.earJ.c; poly(E, [[nx - 10, ny - R * 0.4], [nx + 14, ny - R * 0.4], [nx + 2 - Z.ear[0] * 0.18, ny - R * 0.5 - Z.ear[0]]], Z.colD); poly(E, [[nx - 4, ny - R * 0.4], [nx + 8, ny - R * 0.4], [nx + 1, ny - R * 0.5 - Z.ear[0] * 0.75]], rgb(120, 86, 80), { opacity: 0.5 }); }
    ell(H, nx + 6, ny, R, R * 0.86, Z.col);
    poly(H, [[nx + 4, ny - R * 0.5], [nx + R + Z.snout, ny + R * (MU ? 0.1 : 0.28)], [nx + R + Z.snout, ny + R * (MU ? 0.58 : 0.55)], [nx + 6, ny + R * 0.8]], Z.col);
    ell(H, nx + R + Z.snout - 4, ny + R * (MU ? 0.34 : 0.4), R * 0.3, R * 0.26, Z.colD); poly(H, [[nx + 6, ny + R * 0.62], [nx + R + Z.snout - 6, ny + R * 0.56], [nx + R + Z.snout - 6, ny + R * 0.6], [nx + 6, ny + R * 0.7]], Z.colD, { opacity: 0.7 });
    ell(H, nx + R * 0.42, ny - R * 0.12, R * 0.14, R * 0.1, rgb(220, 190, 120), { opacity: 0.9 }); ell(H, nx + R * 0.45, ny - R * 0.12, R * 0.06, R * 0.07, rgb(10, 8, 10));
    ell(H, nx - R * 0.2, ny + R * 0.15, R * 0.5, R * 0.4, Z.colL, { opacity: 0.2 });
    rig.mk = {}; const mkr = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); };
    mkr('head', H, nx + 10, ny); mkr('eye', H, nx + R * 0.45, ny - R * 0.12); mkr('body', B, 0, cy); mkr('nose', H, nx + R + Z.snout, ny + R * 0.4);
    rig.root = root;
    rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, shakeY: 0, head: 0, ear: 0, tail: 0, FN: [4, 0], FF: [-2, 0], RN: [-4, 0], RF: [2, 0] };
    rig.apply = (P, t) => {
      body.set(P.bodyRot, 1, 1, P.shakeX, P.bodyY + P.shakeY);
      for (const k of ['FN', 'FF', 'RN', 'RF']) { const L = rig[k], a = P[k]; L.th.set(-a[0]); L.sh.set(-(a[1] - a[0])); }
      hd.set(P.head + 0.6 * Math.sin(t * 1.3)); rig.earJ.set(P.ear + 2 * Math.sin(t * 2.1) + (P.twitch || 0) * 12 * Math.sin(t * 40)); rig.tailJ.set(P.tail + 0.0, 1, 1, 0, 0);
    };
    return rig;
  }
  const beastBase = (c, o) => Object.assign({ bodyY: 1.4 * Math.sin(c.t * 1.9), head: 0, tail: 6 * Math.sin(c.t * 1.1) }, o);
  const mkBeastActs = (K) => { const lg = K, k = lg;   // K = leg-length scale factor
    const A = {
      idle: (c) => beastBase(c, { head: 4, ear: 3, tail: 8 * Math.sin(c.t * 1.4) }),
      alert: (c) => { const e = env(c.lt, 0.25); return beastBase(c, { head: -14 * e, ear: -18 * e, twitch: e, tail: 20 * e, bodyRot: -2 * e, FN: [10 * e + 4, 0], shakeX: 0.5 * shiv(c.t) * e }); },
      whine: (c) => { const e = env(c.lt, 0.4); return beastBase(c, { head: 22 * e, ear: 22 * e, tail: -18 * e, bodyY: 4 * e, shakeX: 0.8 * shiv(c.t) * e, bodyRot: 3 * e }); },
      collapse: (c) => { const e = env(c.lt, c.p.dur || 1.3), ee = EASE.outCubic(e); return beastBase(c, { bodyY: (K === 1 ? 56 : 112) * ee, bodyRot: 5 * ee, head: 38 * ee, ear: 28 * ee, tail: -22 * ee, FN: [60 * ee + 4, -50 * ee], FF: [52 * ee - 2, -56 * ee], RN: [-52 * ee - 4, 60 * ee], RF: [-44 * ee + 2, 64 * ee] }); },
      sag: (c) => { const e = env(c.lt, c.p.dur || 2.4); return beastBase(c, { head: 30 * e, ear: 22 * e, bodyY: (K === 1 ? 14 : 30) * e, FN: [8 * e + 4, 0], tail: -10 * e }); },
    };
    A.lie = (c) => A.collapse(Object.assign({}, c, { lt: 99 })); A.fade = A.idle; return A; };
  // ---- mouse (variant 1 = grey stone mouse with a glint)
  function buildMouse(variant = 0) {
    const rig = newRig(), root = $('g'), lift = $('g', {}, root), ST = variant === 1;
    const COL = ST ? rgb(120, 122, 134) : rgb(58, 52, 62), COLD = ST ? rgb(78, 80, 94) : rgb(34, 30, 40), COLL = ST ? rgb(176, 178, 192) : rgb(96, 88, 100), EAR = ST ? rgb(150, 142, 150) : rgb(146, 100, 108);
    const body = joint(lift, 0, -20); rig.body = body; const B = body.c;
    rig.tail = poly(B, [[0, 0], [1, 0], [1, 1]], COLD);
    const leg = (x, far) => { const j = joint(B, x, -14); ell(j.c, x + 4, -6, 11, 7, far ? COLD : COL); return j; };
    rig.l1 = leg(-24, true); rig.l2 = leg(26, true);
    ell(B, 0, -26, 44, 24, COL); ell(B, -16, -22, 30, 22, COL); poly(B, [[20, -44], [78, -22], [70, -10], [16, -8]], COL); ell(B, 76, -17, 6, 5, ST ? COLD : rgb(24, 18, 26));
    ell(B, 0, -12, 36, 10, COLL, { opacity: 0.35 }); poly(B, [[-30, -46], [10, -48], [26, -42], [-24, -38]], COLL, { opacity: ST ? 0.5 : 0.25 });
    ell(B, 30, -46, 13, 15, COLD); ell(B, 31, -45, 8, 10, EAR); rig.eye = ell(B, 52, -30, 3.8, 3.8, ST ? rgb(30, 30, 40) : rgb(230, 220, 190));
    if (ST) { for (const [x, y, x2, y2] of [[-30, -34, -12, -20], [-4, -48, 6, -30], [18, -22, 30, -14]]) poly(B, [[x, y], [x + 3, y], [x2 + 3, y2], [x2, y2]], rgb(40, 40, 54), { opacity: 0.7 }); for (const [x, y] of [[-20, -40], [8, -34], [-34, -22]]) ell(B, x, y, 5, 3, rgb(98, 112, 92), { opacity: 0.7 }); }
    rig.l3 = leg(-8, false); rig.l4 = leg(40, false);
    rig.gl = $('g', { opacity: 0 }, B); $('ellipse', { cx: 52, cy: -30, rx: 26, ry: 26, fill: 'url(#gGold)' }, rig.gl); rig.gs = $('polygon', { fill: '#fff6c8' }, rig.gl);
    rig.mk = {}; const mkr = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); }; mkr('eye', B, 52, -30); mkr('head', B, 50, -26); mkr('body', B, 0, -26);
    rig.root = root; rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, run: 0, glint: 0, twitch: 0, tailW: 0.3 };
    rig.apply = (P, t) => {
      const ph = t * 16 * P.run; body.set(P.bodyRot + 4 * Math.sin(ph), 1, 1, P.shakeX, P.bodyY - 6 * Math.abs(Math.sin(ph)) * P.run);
      [rig.l1, rig.l2, rig.l3, rig.l4].forEach((j, i) => j.set(P.run * 38 * Math.sin(ph + i * 1.6)));
      const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push([-40 - u * 64, -22 + 14 * Math.sin(t * 3 + u * 5) * P.tailW * u - u * u * 16]); } myPts(rig.tail, myRib(pts, (u) => 7 * (1 - u * 0.8)));
      const g = clamp(P.glint); rig.gl.setAttribute('opacity', f2(g)); if (g > 0.01) { const R = 30 * g, st = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + t, r = i % 2 ? R * 0.1 : R * 1.5; st.push([52 + Math.cos(a) * r, -30 + Math.sin(a) * r]); } myPts(rig.gs, st); }
    };
    return rig;
  }
  const MOUSE = { idle: (c) => ({ bodyY: 0.8 * Math.sin(c.t * 5), twitch: 1, glint: c.p.glint || 0 }), run: (c) => ({ run: 1, tailW: 1, glint: c.p.glint || 0 }), glint: (c) => ({ glint: Math.min(1, c.lt * 5) * (0.8 + 0.2 * Math.sin(c.t * 9)), bodyY: 0 }) }; MOUSE.fade = MOUSE.idle;
  // ---- girl silhouette: faceless (daughter of Chryses): dark dress, long hair, no features at all
  function buildGirl() {
    const rig = newRig(), root = $('g'), lift = $('g', {}, root), F0 = rgb(20, 18, 34), F1 = rgb(34, 30, 54), HI = rgb(70, 62, 96);
    const body = joint(lift, 0, -250); rig.body = body; const B = body.c;
    rig.hair = poly(B, [[0, 0], [1, 0], [1, 1]], F1);
    const arm = (sx, near) => { const up = joint(B, sx, -400), c = near ? F0 : F1; limb(up.c, [sx, -400], [sx, -318], 22, 18, c); const fo = joint(up.c, sx, -318); limb(fo.c, [sx, -318], [sx, -240], 18, 15, c); ell(fo.c, sx, -232, 10, 12, c); return { up, fo }; };
    rig.aL = arm(-34, false);
    poly(B, [[-36, -410], [36, -410], [30, -330], [24, -250], [-24, -250], [-30, -330]], F0); poly(B, [[-36, -410], [-10, -410], [-14, -250], [-24, -250], [-30, -330]], F1, { opacity: 0.5 });
    rig.dress = myFlow(B, { tl: [-26, -262], tr: [26, -262], hl: -76, hr: 76, hy: -24, n: 8, col: F0, cold: F1, coldOp: 0.5, zig: 2 });
    poly(B, [[-12, -420], [12, -420], [10, -402], [-10, -402]], F1);
    const hd = joint(B, 0, -418); rig.head = hd; const H = hd.c; ell(H, 0, -462, 36, 42, F0); poly(H, [[-34, -470], [-30, -498], [0, -510], [30, -498], [34, -470], [26, -482], [0, -490], [-26, -482]], F1);
    rig.hair2 = poly(H, [[0, 0], [1, 0], [1, 1]], F1);
    rig.aR = arm(34, true);
    rig.mk = {}; const mkr = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); }; mkr('head', H, 0, -462); mkr('body', B, 0, -330); mkr('hand', rig.aR.fo.c, 34, -232);
    rig.root = root; rig.N = { bodyY: 0, bodyRot: 0, shakeX: 0, head: 0, aL: [-4, -2], aR: [4, 6], sway: 0.3, wind: 0.3 };
    rig.apply = (P, t) => {
      body.set(P.bodyRot, 1, 1, P.shakeX, P.bodyY); for (const [A, a] of [[rig.aL, P.aL], [rig.aR, P.aR]]) { A.up.set(-a[0]); A.fo.set(-(a[1] - a[0])); } hd.set(P.head);
      rig.dress.upd(t, 26 * P.sway, 0.3 + 0.3 * P.sway, 0, 1, 0);
      const hp = []; for (let k = 0; k <= 8; k++) { const u = k / 8; hp.push([-24 - u * 30 * (0.4 + P.wind) + 8 * Math.sin(t * 2.4 + u * 4) * u, -490 + u * 150 + 6 * Math.sin(t * 3 + u * 6) * u]); } myPts(rig.hair2, myRib(hp, (u) => 38 * (1 - u * 0.7)));
      myPts(rig.hair, myRib(hp.map((q) => [q[0] + 4, q[1] + 2]), (u) => 30 * (1 - u * 0.7)));
    };
    return rig;
  }
  const GIRL = { idle: (c) => ({ bodyY: 1.2 * Math.sin(c.t * 1.6), head: 1.5 * Math.sin(c.t * 0.8) }), walk: (c) => { const f = 2 * Math.PI * 0.6 * c.lt; return { bodyY: 2 * Math.abs(Math.sin(f)), sway: 0.9, aL: [-8 * Math.sin(f) - 4, -2], aR: [8 * Math.sin(f) + 4, 6], head: 2 }; },
    reach: (c) => { const e = env(c.lt, 0.7); return { bodyRot: 4 * e, aL: [60 * e - 4, 84 * e - 2], aR: [70 * e + 4, 96 * e + 6], head: -4 * e, sway: 0.3 }; }, 'turn-away': (c) => ({ head: 8, bodyRot: -3, sway: 0.5 }) }; GIRL.fade = GIRL.idle;
  // ---- Greek ship (black hull, painted eye, oars, furled sail) + Odysseus (variant 1 adds the girl's shadow beside him). faces +x, waterline y=0
  function buildShip(variant = 0) {
    const rig = newRig(), root = $('g'), lift = $('g', {}, root), HU = rgb(26, 22, 34), HUL = rgb(48, 40, 56), RD = rgb(132, 40, 38), BR = rgb(190, 140, 70), SAIL = rgb(184, 174, 154), SD = rgb(132, 124, 110), F0 = rgb(14, 12, 24), F1 = rgb(30, 26, 44);
    const body = joint(lift, 0, 0); rig.body = body; const B = body.c;
    rig.oars = []; for (let i = 0; i < 7; i++) { const x = -150 + i * 62, j = joint(B, x, -80); poly(j.c, [[x - 3, -84], [x + 3, -84], [x - 30, 66], [x - 38, 62]], rgb(110, 76, 48)); poly(j.c, [[x - 36, 40], [x - 28, 40], [x - 50, 108], [x - 66, 100]], rgb(130, 90, 56)); rig.oars.push(j); }
    poly(B, [[-338, -92], [-372, -214], [-340, -222], [-316, -150], [-300, -110]], HU); ell(B, -352, -222, 20, 16, HU); poly(B, [[-338, -92], [-372, -214], [-360, -214], [-326, -100]], BR, { opacity: 0.6 });
    poly(B, [[-310, -96], [-248, -64], [250, -56], [348, -76], [430, -96], [452, -58], [372, -22], [300, 14], [-200, 18], [-292, -12]], HU); poly(B, [[-292, -12], [-200, 18], [300, 14], [372, -22], [330, -4], [-190, 6]], HUL, { opacity: 0.6 });
    poly(B, [[-306, -104], [-248, -90], [330, -92], [400, -104], [404, -92], [330, -80], [-248, -78], [-306, -92]], RD);
    for (let i = 0; i < 11; i++) { const x = -230 + i * 54, c = i % 2 ? RD : BR; ell(B, x, -116, 24, 24, c); ell(B, x, -116, 9, 9, i % 2 ? rgb(70, 20, 22) : rgb(120, 84, 40)); }
    poly(B, [[430, -96], [492, -70], [472, -54], [440, -60], [420, -62]], rgb(150, 130, 100)); ell(B, 346, -50, 22, 15, rgb(232, 230, 222)); ell(B, 348, -50, 9, 9, rgb(14, 12, 20));
    poly(B, [[14, -90], [26, -90], [24, -470], [16, -470]], rgb(86, 62, 44)); poly(B, [[-110, -440], [150, -440], [150, -418], [-110, -418]], rgb(104, 76, 52)); poly(B, [[-100, -418], [140, -418], [128, -372], [-90, -372]], SAIL); poly(B, [[-100, -418], [-60, -418], [-48, -372], [-90, -372]], SD, { opacity: 0.7 });
    for (const x of [-60, 0, 60, 110]) poly(B, [[x - 1.5, -418], [x + 1.5, -418], [x + 4, -372], [x - 2, -372]], SD, { opacity: 0.8 });
    poly(B, [[-338, -228], [20, -466], [22, -462], [-336, -220]], rgb(52, 42, 36), { opacity: 0.8 }); poly(B, [[440, -100], [24, -466], [22, -462], [436, -94]], rgb(52, 42, 36), { opacity: 0.8 });
    // Odysseus: small, standing on the prow, dark silhouette with a crested helmet; right arm can wave
    rig.od = joint(B, 372, -108); { const O = rig.od.c, x = 372, y = -108;
      poly(O, [[x - 16, y], [x - 4, y], [x - 4, y - 70], [x - 18, y - 70]], F0); poly(O, [[x + 4, y], [x + 16, y], [x + 16, y - 70], [x + 4, y - 70]], F0);
      poly(O, [[x - 22, y - 70], [x + 22, y - 70], [x + 18, y - 132], [x - 18, y - 132]], F1); poly(O, [[x - 22, y - 70], [x - 4, y - 70], [x - 10, y - 134], [x - 18, y - 132]], F0, { opacity: 0.6 }); poly(O, [[x - 24, y - 126], [x - 62, y - 70], [x - 58, y - 50], [x - 20, y - 100]], rgb(60, 24, 30), { opacity: 0.9 });
      ell(O, x, y - 146, 12, 14, F0); poly(O, [[x - 14, y - 150], [x + 14, y - 150], [x + 12, y - 160], [x, y - 164], [x - 12, y - 160]], F1); poly(O, [[x - 2, y - 162], [x + 2, y - 162], [x - 14, y - 190], [x - 22, y - 180]], F1);
      rig.odA = joint(O, x + 18, y - 124); poly(rig.odA.c, [[x + 14, y - 126], [x + 22, y - 126], [x + 24, y - 64], [x + 16, y - 64]], F0); ell(rig.odA.c, x + 20, y - 60, 5, 6, F0); rig.odA.set(0);
      if (variant === 1) { const gx = x - 52; poly(O, [[gx - 14, y], [gx + 14, y], [gx + 22, y - 12], [gx + 16, y - 74], [gx + 12, y - 98], [gx - 12, y - 98], [gx - 16, y - 74], [gx - 22, y - 12]], F1); ell(O, gx, y - 112, 11, 13, F1); poly(O, [[gx - 11, y - 118], [gx - 22, y - 80], [gx - 28, y - 40], [gx - 14, y - 54], [gx - 8, y - 100]], F0); } }
    rig.mk = {}; const mkr = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); }; mkr('head', B, 372, -254); mkr('body', B, 0, -100); mkr('prow', B, 452, -60);
    rig.root = root; rig.N = { bodyY: 0, bodyRot: 0, row: 0, wave: 0, shakeX: 0, rock: 1 };
    rig.apply = (P, t) => { body.set(P.bodyRot + 1.4 * P.rock * Math.sin(t * 0.9), 1, 1, P.shakeX, P.bodyY + 4 * P.rock * Math.sin(t * 1.3 + 1)); rig.oars.forEach((j, i) => j.set(P.row ? 16 * Math.sin(t * 2.2 + i * 0.5) : 4 * Math.sin(t * 1.1 + i)));
      rig.odA.set(-P.wave * (40 + 30 * Math.sin(t * 3)) - 10 * P.wave); rig.od.set(0.6 * Math.sin(t * 0.9)); };
    return rig;
  }
  const SHIP = { idle: (c) => ({ row: 0 }), sail: (c) => ({ row: 1, bodyRot: -0.8 }), wave: (c) => ({ row: 1, wave: 1 }) }; SHIP.fade = SHIP.idle;
  // ---- statue of Apollo Smintheus on a pedestal, torch-lit, stone mouse under the foot
  function buildStatue() {
    const rig = newRig(), root = $('g'), M = rgb(206, 192, 168), MD2 = rgb(150, 136, 114), ML = rgb(238, 226, 200), ST = rgb(128, 120, 112), STD = rgb(84, 78, 76), STL = rgb(168, 158, 142);
    const B = $('g', {}, root);
    poly(B, [[-170, 0], [170, 0], [170, -26], [-170, -26]], STD); poly(B, [[-150, -26], [150, -26], [150, -54], [-150, -54]], ST); poly(B, [[-120, -54], [120, -54], [112, -168], [-112, -168]], ST); poly(B, [[-120, -54], [-40, -54], [-34, -168], [-112, -168]], STD, { opacity: 0.55 }); poly(B, [[-130, -168], [130, -168], [130, -188], [-130, -188]], STL); poly(B, [[-130, -168], [130, -168], [130, -174], [-130, -174]], STD, { opacity: 0.5 });
    for (let i = 0; i < 5; i++) poly(B, [[-88 + i * 44, -92], [-72 + i * 44, -92], [-72 + i * 44, -88], [-88 + i * 44, -88]], STD, { opacity: 0.5 });
    const y0 = -188;   // statue feet on the pedestal
    poly(B, [[-52, y0], [-14, y0], [-16, y0 - 120], [-50, y0 - 120]], M); poly(B, [[14, y0], [58, y0], [56, y0 - 120], [18, y0 - 120]], M); ell(B, -34, y0 - 4, 30, 8, MD2); ell(B, 38, y0 - 4, 34, 8, MD2);
    poly(B, [[-60, y0 - 112], [66, y0 - 112], [84, y0 - 250], [-80, y0 - 250]], M); poly(B, [[-60, y0 - 112], [-12, y0 - 112], [-22, y0 - 250], [-80, y0 - 250]], MD2, { opacity: 0.6 }); for (let i = 0; i < 6; i++) poly(B, [[-52 + i * 22, y0 - 118], [-46 + i * 22, y0 - 118], [-44 + i * 22, y0 - 244], [-52 + i * 22, y0 - 244]], MD2, { opacity: 0.45 });
    poly(B, [[-78, y0 - 250], [82, y0 - 250], [72, y0 - 340], [-70, y0 - 340]], M); poly(B, [[-78, y0 - 250], [-10, y0 - 250], [-14, y0 - 340], [-70, y0 - 340]], MD2, { opacity: 0.5 }); poly(B, [[-40, y0 - 340], [-20, y0 - 340], [30, y0 - 250], [10, y0 - 250]], MD2, { opacity: 0.7 });
    poly(B, [[-18, y0 - 340], [18, y0 - 340], [16, y0 - 364], [-16, y0 - 364]], MD2);
    ell(B, 0, y0 - 398, 34, 40, M); poly(B, [[-36, y0 - 404], [-30, y0 - 436], [0, y0 - 446], [30, y0 - 436], [36, y0 - 404], [24, y0 - 420], [0, y0 - 426], [-24, y0 - 420]], MD2); ell(B, 0, y0 - 442, 22, 12, MD2);
    for (const s of [-1, 1]) poly(B, [[s * 22, y0 - 410], [s * 10, y0 - 408], [s * 12, y0 - 403], [s * 24, y0 - 405]], rgb(86, 76, 66));
    rig.smile = poly(B, [[-14, y0 - 384], [0, y0 - 380], [14, y0 - 384], [18, y0 - 390], [14, y0 - 386], [0, y0 - 376], [-14, y0 - 386], [-18, y0 - 390]], rgb(90, 74, 66));
    poly(B, [[-86, y0 - 330], [-120, y0 - 270], [-112, y0 - 140], [-92, y0 - 140], [-96, y0 - 268], [-70, y0 - 318]], M); poly(B, [[-110, y0 - 480], [-98, y0 - 480], [-98, y0 - 90], [-110, y0 - 90]], STL); poly(B, [[-122, y0 - 482], [-98, y0 - 482], [-86, y0 - 140], [-96, y0 - 140]], rgb(0, 0, 0), { opacity: 0.0 });
    poly(B, [[70, y0 - 330], [128, y0 - 292], [140, y0 - 240], [124, y0 - 236], [112, y0 - 280], [64, y0 - 312]], M);
    rig.flick = poly(B, [[-170, 0], [170, 0], [130, -188], [100, y0 - 460], [-100, y0 - 460], [-130, -188]], rgb(255, 170, 70), { opacity: 0 });
    // stone mouse under the right foot
    rig.mouse = $('g', { transform: 'translate(112 -190) scale(0.55)' }, B); const MO = rig.mouse; ell(MO, 0, -22, 40, 22, rgb(110, 112, 126)); poly(MO, [[20, -40], [70, -20], [62, -8], [16, -6]], rgb(110, 112, 126)); ell(MO, 28, -42, 12, 13, rgb(82, 84, 98)); ell(MO, 46, -28, 3.4, 3.4, rgb(30, 30, 40)); poly(MO, [[-38, -18], [-78, -6], [-100, -20]], rgb(84, 86, 100));
    rig.gl = $('g', { opacity: 0 }, B); $('ellipse', { cx: 112 + 46 * 0.55, cy: -190 - 28 * 0.55, rx: 30, ry: 30, fill: 'url(#gGold)' }, rig.gl); rig.gs = $('polygon', { fill: '#fff6c8' }, rig.gl);
    rig.mk = {}; const mkr = (n, p, x, y) => { rig.mk[n] = $('circle', { cx: x, cy: y, r: 1, fill: 'none' }, p); }; mkr('head', B, 0, y0 - 400); mkr('eye', B, 0, y0 - 400); mkr('mouth', B, 0, y0 - 382); mkr('mouse', B, 112 + 46 * 0.55, -190 - 28 * 0.55); mkr('foot', B, 40, y0); mkr('body', B, 0, y0 - 250);
    rig.root = root; rig.N = { flick: 0.5, glint: 0, shakeX: 0 };
    rig.apply = (P, t) => { const fl = clamp(P.flick) * (0.14 + 0.1 * Math.sin(t * 13) * Math.sin(t * 7.3) + 0.06 * Math.sin(t * 31)); rig.flick.setAttribute('opacity', f2(Math.max(0, fl))); const g = clamp(P.glint); rig.gl.setAttribute('opacity', f2(g)); if (g > 0.01) { const R = 28 * g, st = [], cx = 112 + 46 * 0.55, cy = -190 - 28 * 0.55; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + t * 1.5, r = i % 2 ? R * 0.1 : R * 1.5; st.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } myPts(rig.gs, st); } root.setAttribute('data-x', 0); };
    return rig;
  }
  const STATUE = { idle: (c) => ({ flick: 1, glint: c.p.glint || 0 }), glint: (c) => ({ flick: 1, glint: Math.min(1, c.lt * 4) * (0.8 + 0.2 * Math.sin(c.t * 11)) }) }; STATUE.fade = STATUE.idle;

  const ACTIONS = { grim: GRIM, vry: VRY, kid: KID, cerberus: CERB, bec: BEC, apep: APEP, thor: THOR, kuchisake: KUCHI, wife: WIFE, mother: WIFE, kenji: KENJI, barkeep: BARKEEP, samurai: SAMURAI, doctor: DOCTOR, student: STUDENT, apollo: APOLLO, chryses: CHRY, king: KING, soldier: SOLD, dog: mkBeastActs(0), mule: mkBeastActs(1), mouse: MOUSE, girl_silhouette: GIRL, ship: SHIP, statue_apollo: STATUE };
  const RIGS = { grim: buildGrim, vry: buildVry, kid: buildKid, cerberus: buildCerberus, bec: buildBec, apep: buildApep, thor: buildThor, kuchisake: buildKuchisake, wife: buildWife, mother: buildWife, kenji: buildKenji, barkeep: buildBarkeep, samurai: (v) => buildSil('samurai', v), doctor: (v) => buildSil('doctor', v), student: (v) => buildSil('student', v), apollo: () => buildMyth('apollo'), chryses: () => buildMyth('chryses'), king: () => buildMyth('king'), soldier: (v) => buildMyth('soldier', v), dog: () => buildBeast('dog'), mule: () => buildBeast('mule'), mouse: (v) => buildMouse(v), girl_silhouette: () => buildGirl(), ship: (v) => buildShip(v), statue_apollo: () => buildStatue() };
  Object.assign(G, { ACTIONS, RIGS });
})(window);
