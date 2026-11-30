// myth_sets.js - Dark Myth backdrops (ep erysichthon). Loaded after sets.js; wraps G.SETS so the kuchisake sets keep working.
// Scenes: 'grove-dusk' (sacred oak grove), 'banquet-hall' (candles; tracks candles 1..0, feast 1..0, hdim), 'hall-wall' (plaster wall for shadow-play; track wallLit), 'scythia' (frozen barren plain; track wind),
//   'wheat-field' (Demeter's fields), 'gate-house' (closed gate; track flagLow), 'market-dawn' (track dawn 0..1), 'stump-sun' (false-peace glade; track gloom 0..1).
// Same layer model as sets.js: bg (0.3) / far (0.65) / gr (1) / [actors] / near (1) / fg (1.5).
(function (G) {
  const { $, clamp, lerp, mulberry, hash, f2, mixc } = G;
  let C = null; const SET = {};
  const gid = (() => { let n = 0; return (p) => p + '_' + (++n); })();
  const rad = (color, stops) => { const id = gid('myR'); const g = $('radialGradient', { id }, C.defs); (stops || [[0, 0.9], [0.5, 0.3], [1, 0]]).forEach(([o, a]) => $('stop', { offset: o, 'stop-color': color, 'stop-opacity': a }, g)); return `url(#${id})`; };
  const lin = (stops, x2 = 0, y2 = 1) => { const id = gid('myL'); const g = $('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, C.defs); stops.forEach(([o, c, a]) => $('stop', { offset: o, 'stop-color': c, 'stop-opacity': a === undefined ? 1 : a }, g)); return `url(#${id})`; };
  const R = (p, x, y, w, h, fill, ex) => $('rect', Object.assign({ x, y, width: w, height: h, fill }, ex || {}), p);
  const PG = (p, pts, fill, ex) => $('polygon', Object.assign({ points: pts.map((q) => f2(q[0]) + ',' + f2(q[1])).join(' '), fill }, ex || {}), p);
  const E = (p, cx, cy, rx, ry, fill, ex) => $('ellipse', Object.assign({ cx, cy, rx, ry, fill }, ex || {}), p);
  const X0 = -1500, X1 = 3000;
  function mkLayers(key) {
    const out = {}; const spec = [['bg', 0.3, 0], ['far', 0.65, 0], ['gr', 1, 0], ['near', 1, 1], ['fg', 1.5, 1]]; const after = C.layers.actors.nextSibling;
    for (const [n, par, over] of spec) { const g = $('g', { display: 'none' }, C.arena); const nm = key + '_' + n; C.layers[nm] = g; C.PAR[nm] = par; out[n] = g; if (over) C.arena.insertBefore(g, after); else C.arena.insertBefore(g, C.layers.actors); }
    C.SCN_VIS[key] = [key + '_bg', key + '_far', key + '_gr', key + '_near', key + '_fg', 'actors', 'fx', 'props']; return out;
  }
  const flame = (p, x, y, s) => { const g = $('g', {}, p); E(g, x, y - 20 * s, 90 * s, 110 * s, rad('#ffb458', [[0, 0.55], [0.5, 0.18], [1, 0]])); const f = PG(g, [[x - 8 * s, y], [x + 8 * s, y], [x + 5 * s, y - 24 * s], [x, y - 44 * s], [x - 5 * s, y - 24 * s]], '#ffd890'); const f2_ = PG(g, [[x - 4 * s, y], [x + 4 * s, y], [x, y - 22 * s]], '#fffbe8'); return { g, f, f2: f2_, x, y, s }; };
  const trees = (p, r, y0, n, x0, dx, h0, h1, col, colL, canopy) => { for (let i = 0; i < n; i++) { const x = x0 + i * dx + (r() - 0.5) * dx * 0.5, h = h0 + r() * (h1 - h0), w = 40 + r() * 50; PG(p, [[x - w, y0], [x - w * 0.5, y0 - h * 0.5], [x - w * 0.36, y0 - h], [x + w * 0.36, y0 - h], [x + w * 0.5, y0 - h * 0.5], [x + w, y0]], col); PG(p, [[x - w * 0.36, y0 - h], [x + w * 0.36, y0 - h], [x + w * 0.5, y0 - h * 0.5], [x + w * 0.1, y0 - h * 0.5]], colL, { opacity: 0.4 }); if (canopy) { E(p, x, y0 - h - 20, w * 4.2, w * 2.2, canopy); E(p, x - w * 2, y0 - h + 30, w * 2.6, w * 1.5, canopy); E(p, x + w * 2.2, y0 - h + 20, w * 2.6, w * 1.5, canopy); } } };
  // ------------------------------------------------------------------ GROVE (dusk, green mist)
  function buildGrove() {
    const L = mkLayers('grove-dusk'), o = { key: 'grove-dusk', fl: [], mist: [], leaves: [] }, r = mulberry(61);
    R(L.bg, X0, -1600, X1 - X0, 2900, lin([[0, '#040c0b'], [0.45, '#10302a'], [0.72, '#2e6a52'], [1, '#6a9a74']]));
    E(L.bg, 900, 820, 700, 340, rad('#a8e0a0', [[0, 0.45], [0.5, 0.16], [1, 0]])); E(L.bg, 1200, 380, 80, 80, '#e4f0d8', { opacity: 0.8 }); E(L.bg, 1200, 380, 360, 360, rad('#cfe8cf', [[0, 0.3], [1, 0]]));
    const tb = $('g', { style: 'filter:blur(3px)' }, L.bg); trees(tb, r, 960, 22, X0, 210, 520, 780, '#07201a', '#2a5a48', '#0c2c22');
    trees(L.far, r, 1010, 17, X0 + 60, 280, 780, 1180, '#08201a', '#2e6a54', '#0e3a2c');
    for (let i = 0; i < 5; i++) o.mist.push({ e: E(L.far, -400 + i * 700, 960, 780, 100, rad('#9ad0b8', [[0, 0.3], [1, 0]])), x: -400 + i * 700, ph: i * 1.1 });
    R(L.gr, X0, 1000, X1 - X0, 900, lin([[0, '#1a3a26'], [0.4, '#0e2418'], [1, '#04100a']])); R(L.gr, X0, 996, X1 - X0, 10, '#2c5a40', { opacity: 0.6 });
    for (let i = 0; i < 120; i++) { const x = X0 + r() * (X1 - X0), y = 1010 + r() * 200, h = 14 + r() * 36; PG(L.gr, [[x - 3, y], [x, y - h], [x + 3, y]], i % 3 ? '#1e4a30' : '#2c6a42', { opacity: 0.5 + 0.4 * r() }); }
    for (const [x, w] of [[520, 40], [980, 36], [-140, 44]]) { R(L.gr, x, 560, w, 460, '#6a5a3a', { opacity: 0.9 }); R(L.gr, x + w * 0.1, 600, w * 0.5, 40, '#c8b070', { opacity: 0.85 }); }   // votive posts with ribbons
    E(L.gr, 900, 1100, 900, 60, rad('#0a1a10', [[0, 0.5], [1, 0]]));
    for (const [x, y, rx, ry] of [[100, 1150, 200, 26], [800, 1200, 260, 30], [1500, 1160, 220, 24]]) E(L.near, x, y, rx, ry, '#0a1a12', { opacity: 0.8 });
    for (let i = 0; i < 40; i++) { const x = X0 + r() * (X1 - X0), y = 1180 + r() * 260, h = 40 + r() * 100; PG(L.near, [[x - 5, y + 30], [x, y - h], [x + 6, y + 30]], '#07160e'); }
    R(L.fg, -430, -1200, 140, 3600, '#030a07'); R(L.fg, 1360, -1200, 160, 3600, '#030a07'); R(L.fg, -430, -1200, 30, 3600, '#2a5a44', { opacity: 0.25 });
    for (let i = 0; i < 18; i++) o.fl.push({ e: E(L.fg, 0, 0, 3.2, 3.2, '#ffe9a0', { opacity: 0.8 }), x: X0 + r() * 3600, y: 700 + r() * 700, ph: r() * 6.28, sp: 0.04 + r() * 0.08, c: '#ffb86a' });
    for (let i = 0; i < 14; i++) o.leaves.push({ e: PG(L.fg, [[0, 0], [10, -6], [20, 0], [10, 6]], i % 2 ? '#3a7a40' : '#6a8a40', { opacity: 0.8 }), x: X0 + r() * 3600, y: -100 + r() * 1400, ph: r() * 6.28, sp: 40 + r() * 70 });
    o.upd = (t, tr) => { const d = tr('dusk', 0), k = 1; o.mist.forEach((m) => { m.e.setAttribute('cx', f2(m.x + 70 * Math.sin(t * 0.1 + m.ph))); m.e.setAttribute('opacity', f2(0.7 + 0.3 * Math.sin(t * 0.2 + m.ph))); });
      o.fl.forEach((f) => { f.e.setAttribute('cx', f2(f.x + 120 * Math.sin(t * f.sp * 6 + f.ph))); f.e.setAttribute('cy', f2(f.y + 60 * Math.sin(t * f.sp * 9 + f.ph * 2) - 30 * Math.sin(t * 0.3))); f.e.setAttribute('opacity', f2(0.25 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.7 + f.ph * 3), 2))); });
      o.leaves.forEach((l) => { const y = ((l.y + t * l.sp) % 1500) - 100, x = l.x + 80 * Math.sin(t * 0.8 + l.ph); l.e.setAttribute('transform', `translate(${f2(x)} ${f2(y)}) rotate(${f2(t * 90 + l.ph * 57)})`); }); };
    return o;
  }
  // ------------------------------------------------------------------ BANQUET HALL
  function buildHall() {
    const L = mkLayers('banquet-hall'), o = { key: 'banquet-hall', fl: [], plates: [], motes: [] }, r = mulberry(71);
    R(L.bg, X0, -1600, X1 - X0, 3200, '#0a0608');
    R(L.far, X0, 120, X1 - X0, 900, lin([[0, '#1a0f10'], [1, '#2e1a14']]));
    for (let i = 0; i < 8; i++) { const x = -1100 + i * 440; R(L.far, x, 120, 70, 900, '#3a2a22'); R(L.far, x, 120, 18, 900, '#b89a6a', { opacity: 0.18 }); R(L.far, x - 14, 120, 98, 36, '#4a3a2c'); R(L.far, x - 14, 984, 98, 36, '#4a3a2c');
      PG(L.far, [[x + 70, 190], [x + 440, 190], [x + 440, 960], [x + 70, 960]], '#140c0d', { opacity: 0.55 });
      if (i % 2 === 0) { R(L.far, x + 150, 260, 200, 470, '#6a1620'); R(L.far, x + 150, 260, 200, 18, '#c8a050'); R(L.far, x + 150, 712, 200, 18, '#c8a050'); E(L.far, x + 250, 480, 54, 54, '#c8a050', { opacity: 0.55 }); }
      else { E(L.far, x + 255, 420, 90, 150, '#0a1228'); R(L.far, x + 165, 420, 180, 330, '#0a1228'); R(L.far, x + 165, 420, 180, 330, 'none', { stroke: '#3a2a22', 'stroke-width': 14, fill: 'none' }); E(L.far, x + 300, 380, 26, 26, '#cfd8f0', { opacity: 0.7 }); } }
    o.warm = E(L.far, 540, 700, 1100, 520, rad('#ffb050', [[0, 0.4], [0.6, 0.12], [1, 0]]));
    R(L.gr, X0, 1000, X1 - X0, 900, lin([[0, '#2a1a14'], [1, '#090506']])); for (let i = 0; i < 30; i++) R(L.gr, X0 + i * 150, 1000, 3, 900, '#07040a', { opacity: 0.5 }); for (let i = 0; i < 7; i++) R(L.gr, X0, 1000 + i * i * 14, X1 - X0, 3, '#07040a', { opacity: 0.5 });
    o.pool = E(L.gr, 540, 1060, 900, 70, rad('#ffc070', [[0, 0.4], [1, 0]]));
    // long table across the room (gr layer), candelabra, plates + food heaps (feast track hides them)
    R(L.gr, -300, 940, 1900, 40, '#3a2218'); R(L.gr, -300, 934, 1900, 10, '#7a5636'); R(L.gr, -300, 978, 1900, 90, '#1c100c'); for (const x of [-220, 560, 1340]) R(L.gr, x, 978, 40, 230, '#150c09');
    R(L.gr, -300, 944, 1900, 10, '#9a2a30', { opacity: 0.8 });   // red runner
    for (let i = 0; i < 10; i++) { const x = -180 + i * 190, g = $('g', {}, L.gr); E(g, x, 936, 62, 11, '#cfc8b4'); E(g, x, 933, 46, 7, '#a89e86'); const food = $('g', {}, g); E(food, x - 8, 924, 34, 16, '#8a4a22'); E(food, x + 14, 920, 22, 14, '#b05a28'); E(food, x - 24, 920, 16, 11, '#6a8a30'); E(food, x + 22, 914, 12, 10, '#c83a30'); o.plates.push({ food, th: (i * 0.1 + 0.05) }); const goblet = $('g', {}, g); PG(goblet, [[x + 66, 936], [x + 74, 936], [x + 72, 906], [x + 92, 884], [x + 48, 884], [x + 68, 906]], '#d8b060'); }
    for (let i = 0; i < 6; i++) { const x = -60 + i * 340, g = $('g', {}, L.gr); R(g, x - 3, 860, 6, 76, '#cdb272'); R(g, x - 16, 930, 32, 8, '#cdb272'); R(g, x - 8, 905, 16, 14, '#a8924e'); o.fl.push(Object.assign(flame(g, x, 860, 1), { ph: i * 1.3, i })); }
    o.dark = R(L.fg, X0, -1600, X1 - X0, 3600, '#05030a', { opacity: 0 });
    for (const [x, w] of [[-470, 130], [1420, 140]]) { R(L.fg, x, -1200, w, 3600, '#0a0607'); R(L.fg, x + w * 0.76, -1200, w * 0.24, 3600, '#fff', { opacity: 0.03 }); }
    for (let i = 0; i < 16; i++) o.motes.push({ e: E(L.fg, 0, 0, 2.2, 2.2, '#ffd890', { opacity: 0.4 }), x: r() * 1400 - 150, y: 300 + r() * 900, ph: r() * 6.28 });
    o.upd = (t, tr) => { const cd = clamp(tr('candles', 1)), fe = clamp(tr('feast', 1)), hd = clamp(tr('hdim', 0));
      o.plates.forEach((p) => p.food.setAttribute('opacity', f2(clamp((fe - p.th) * 6)))); o.dark.setAttribute('opacity', f2(hd * 0.8));
      const lit = (i) => clamp(cd * 6 - i * 0.9 - (i % 2) * 0.3 + 0.2);
      o.fl.forEach((f) => { const k = lit(f.i), fl = 1 + 0.18 * Math.sin(t * 17 + f.ph * 7) + 0.1 * Math.sin(t * 29 + f.ph); f.g.setAttribute('opacity', f2(k)); f.f.setAttribute('transform', `translate(${f.x} ${f.y}) scale(${f2(0.9 + 0.1 * fl)} ${f2(fl)}) translate(${-f.x} ${-f.y})`); });
      const avg = o.fl.reduce((s, f) => s + lit(f.i), 0) / o.fl.length; o.warm.setAttribute('opacity', f2(avg * (0.9 + 0.1 * Math.sin(t * 13)))); o.pool.setAttribute('opacity', f2(avg));
      o.motes.forEach((m) => { m.e.setAttribute('cx', f2(m.x + 40 * Math.sin(t * 0.3 + m.ph))); m.e.setAttribute('cy', f2(m.y - ((t * 14 + m.ph * 50) % 400))); m.e.setAttribute('opacity', f2(0.5 * avg)); }); };
    return o;
  }
  // ------------------------------------------------------------------ HALL-WALL (shadow play)
  function buildWall() {
    const L = mkLayers('hall-wall'), o = { key: 'hall-wall' }, r = mulberry(81);
    R(L.bg, X0, -1600, X1 - X0, 3600, '#0a0608');
    R(L.far, X0, -400, X1 - X0, 2000, lin([[0, '#3a2418'], [1, '#6a4428']], 1, 0.2)); for (let i = 0; i < 60; i++) E(L.far, X0 + r() * 4500, -300 + r() * 1900, 40 + r() * 140, 20 + r() * 80, r() < 0.5 ? '#1a0e08' : '#a07848', { opacity: 0.04 + 0.05 * r() });
    for (const x of [-300, 1250]) { R(L.far, x, -400, 38, 2000, '#2a1a10', { opacity: 0.6 }); R(L.far, x + 38, -400, 14, 2000, '#c8a070', { opacity: 0.14 }); }
    o.glow = E(L.far, 160, 820, 1300, 1100, rad('#ffb458', [[0, 0.75], [0.35, 0.4], [0.7, 0.12], [1, 0]])); o.glow2 = E(L.far, 40, 900, 460, 460, rad('#ffe0a0', [[0, 0.6], [1, 0]]));
    R(L.gr, X0, 1140, X1 - X0, 700, '#0c0707'); R(L.gr, X0, 1130, X1 - X0, 14, '#2a1a10'); E(L.gr, 120, 1160, 800, 50, rad('#ffb458', [[0, 0.45], [1, 0]]));
    o.fl = flame(L.near, -120, 1000, 1.8); R(L.near, -140, 1000, 40, 360, '#0a0605'); E(L.near, -120, 1004, 66, 10, '#cdb272');
    o.vig = R(L.fg, X0, -1600, X1 - X0, 3600, '#04020a', { opacity: 0 });
    o.upd = (t, tr) => { const k = clamp(tr('wallLit', 1)), fl = 1 + 0.16 * Math.sin(t * 15) + 0.1 * Math.sin(t * 26 + 1) + 0.06 * Math.sin(t * 9); o.glow.setAttribute('opacity', f2(k * (0.88 + 0.12 * fl))); o.glow2.setAttribute('opacity', f2(k * (0.8 + 0.2 * fl))); o.fl.g.setAttribute('opacity', f2(k)); o.fl.f.setAttribute('transform', `translate(${o.fl.x} ${o.fl.y}) scale(${f2(0.9 + 0.1 * fl)} ${f2(fl)}) translate(${-o.fl.x} ${-o.fl.y})`); };
    return o;
  }
  // ------------------------------------------------------------------ SCYTHIA
  function buildScythia() {
    const L = mkLayers('scythia'), o = { key: 'scythia', snow: [] }, r = mulberry(91);
    R(L.bg, X0, -1600, X1 - X0, 2900, lin([[0, '#0e1a24'], [0.45, '#3c5868'], [0.75, '#9cb6be'], [1, '#c8dce0']])); E(L.bg, 1100, 720, 64, 64, '#eef8fa', { opacity: 0.9 }); E(L.bg, 1100, 720, 500, 380, rad('#dff2f4', [[0, 0.45], [1, 0]]));
    const mt = $('g', { style: 'filter:blur(2px)' }, L.bg); for (let i = 0; i < 12; i++) { const x = X0 + i * 380 + r() * 100, h = 200 + r() * 260, w = 200 + r() * 160; PG(mt, [[x - w, 920], [x - w * 0.2, 920 - h], [x, 920 - h * 1.05], [x + w * 0.3, 920 - h * 0.8], [x + w, 920]], '#5a7482'); PG(mt, [[x - w * 0.2, 920 - h], [x, 920 - h * 1.05], [x + w * 0.3, 920 - h * 0.8], [x + w * 0.05, 920 - h * 0.6]], '#e6f2f4', { opacity: 0.75 }); }
    for (let i = 0; i < 4; i++) E(L.far, -400 + i * 800, 940, 800, 80, rad('#d8eef0', [[0, 0.4], [1, 0]]));
    const rg = $('g', {}, L.far); for (let i = 0; i < 16; i++) { const x = X0 + i * 300 + r() * 80, h = 40 + r() * 70; PG(rg, [[x - 200, 1000], [x - 60, 1000 - h], [x + 80, 1000 - h * 0.8], [x + 220, 1000]], i % 2 ? '#8aa2ac' : '#7a929c'); }
    R(L.gr, X0, 1000, X1 - X0, 900, lin([[0, '#aac0c6'], [0.3, '#7690a0'], [1, '#2c3e48']])); for (let i = 0; i < 40; i++) { const x = X0 + r() * 4500, y = 1010 + r() * 360; PG(L.gr, [[x, y], [x + 40 + r() * 130, y + 6 + r() * 14], [x + 80 + r() * 100, y + r() * 24 - 8]], '#2a3c46', { opacity: 0.45, stroke: '#2a3c46', 'stroke-width': 2, fill: 'none' }); }
    for (let i = 0; i < 70; i++) { const x = X0 + r() * 4500, y = 1020 + r() * 300, h = 20 + r() * 40; for (let k = -1; k <= 1; k++) PG(L.gr, [[x + k * 6 - 2, y], [x + k * 12, y - h * (1 - Math.abs(k) * 0.2)], [x + k * 6 + 2, y]], '#9a9468', { opacity: 0.7 }); }   // dry brittle grass
    for (let i = 0; i < 8; i++) E(L.near, X0 + i * 600 + r() * 200, 1260 + r() * 140, 260, 30, '#d6e8ec', { opacity: 0.35 });
    for (const [x, w, h] of [[-420, 260, 480], [1380, 300, 560]]) PG(L.fg, [[x, 1500], [x + w * 0.2, 1500 - h], [x + w * 0.8, 1500 - h * 0.9], [x + w, 1500]], '#0a1218');
    for (let i = 0; i < 70; i++) o.snow.push({ e: E(L.fg, 0, 0, 2 + r() * 2.6, 2 + r() * 2.6, '#f4fbfc', { opacity: 0.4 + 0.5 * r() }), x: X0 + r() * 4500, y: r() * 1900, sp: 120 + r() * 280, ph: r() * 6.28 });
    o.upd = (t, tr) => { const w = tr('wind', 1); o.snow.forEach((s) => { const y = (s.y + t * s.sp * 0.5) % 2000 - 80, x = s.x - t * (80 + 160 * w) * (0.5 + s.sp / 400); s.e.setAttribute('cx', f2(((x - X0) % 4500 + 4500) % 4500 + X0)); s.e.setAttribute('cy', f2(y)); }); };
    return o;
  }
  // ------------------------------------------------------------------ WHEAT FIELD (Demeter)
  function buildWheat() {
    const L = mkLayers('wheat-field'), o = { key: 'wheat-field', rows: [] }, r = mulberry(101);
    R(L.bg, X0, -1600, X1 - X0, 2900, lin([[0, '#2a1a30'], [0.4, '#a05a38'], [0.72, '#e8a850'], [1, '#f6d880']])); E(L.bg, 800, 800, 130, 130, '#fff2c0'); E(L.bg, 800, 800, 800, 520, rad('#ffd070', [[0, 0.6], [0.5, 0.2], [1, 0]]));
    const hz = $('g', { style: 'filter:blur(3px)' }, L.bg); for (let i = 0; i < 12; i++) { const x = X0 + i * 380 + r() * 120, h = 100 + r() * 200; PG(hz, [[x - 300, 930], [x - 40, 930 - h], [x + 200, 930]], '#4a2a38'); }
    R(L.far, X0, 920, X1 - X0, 200, lin([[0, '#a07830'], [1, '#6a4a22']]));
    const mk = (g, y, n, hMin, hMax, col, colH) => { const row = { g: $('g', {}, g), y, st: [] }; for (let i = 0; i < n; i++) { const x = X0 + (i / n) * (X1 - X0) + r() * 30, h = hMin + r() * (hMax - hMin), j = $('g', {}, row.g); $('path', { d: `M${f2(x)} ${y} Q${f2(x + 6)} ${f2(y - h * 0.6)} ${f2(x + 2)} ${f2(y - h)}`, stroke: col, 'stroke-width': 3, fill: 'none' }, j); for (let k = 0; k < 4; k++) E(j, x + 2 + (k % 2 ? 4 : -4), y - h + 6 + k * 9, 4.5, 8, colH); row.st.push({ j, x, y, ph: r() * 6.28 }); } o.rows.push(row); };
    mk(L.far, 960, 140, 80, 130, '#b88a38', '#e0b050'); mk(L.gr, 1030, 160, 120, 190, '#c89a40', '#f0c458'); mk(L.near, 1180, 130, 220, 330, '#d8a848', '#ffd466'); mk(L.fg, 1700, 60, 460, 640, '#9a6a24', '#d49a38');
    R(L.gr, X0, 1030, X1 - X0, 900, lin([[0, '#8a6428'], [1, '#2c1e0e']]), { opacity: 0.8 });
    o.upd = (t, tr) => { const w = tr('wind', 1); o.rows.forEach((row, ri) => row.st.forEach((s) => s.j.setAttribute('transform', `rotate(${f2((3 + ri * 1.2) * w * Math.sin(t * 1.6 + s.x * 0.004 + s.ph * 0.3))} ${f2(s.x)} ${s.y})`))); };
    return o;
  }
  // ------------------------------------------------------------------ GATE-HOUSE (closed)
  function buildGate() {
    const L = mkLayers('gate-house'), o = { key: 'gate-house' }, r = mulberry(111);
    R(L.bg, X0, -1600, X1 - X0, 2900, lin([[0, '#10182a'], [0.5, '#4a5c7c'], [1, '#b0a8aa']])); E(L.bg, 400, 760, 600, 360, rad('#d8b8a0', [[0, 0.35], [1, 0]]));
    const hz = $('g', { style: 'filter:blur(2px)' }, L.bg); for (let i = 0; i < 14; i++) { const x = X0 + i * 330 + r() * 80, h = 120 + r() * 160; R(hz, x, 940 - h, 120 + r() * 110, h, '#1a2234'); }
    R(L.far, X0, 700, X1 - X0, 340, '#2a2e3c'); for (let i = 0; i < 40; i++) R(L.far, X0 + i * 120, 700, 3, 340, '#141824', { opacity: 0.7 });
    // gate: stone arch + dark doors + iron bands
    R(L.gr, 120, 380, 880, 700, '#4a4a54'); for (let a = 0; a < 7; a++) for (let b = 0; b < 8; b++) R(L.gr, 120 + b * 110 + (a % 2) * 55, 380 + a * 100, 106, 96, a % 2 ? '#3e3e48' : '#464650', { opacity: 0.9 }); R(L.gr, 120, 380, 880, 700, '#000', { opacity: 0.15 });
    PG(L.gr, [[240, 1080], [240, 640], [330, 520], [540, 470], [750, 520], [840, 640], [840, 1080]], '#120d0a'); PG(L.gr, [[262, 1080], [262, 648], [346, 540], [530, 492], [530, 1080]], '#2e1e14'); PG(L.gr, [[550, 1080], [550, 492], [734, 540], [818, 648], [818, 1080]], '#271910');
    for (const y of [640, 780, 920]) { R(L.gr, 262, y, 556, 22, '#16161c'); for (const x of [290, 510, 570, 790]) E(L.gr, x, y + 11, 7, 7, '#5a5a66'); } R(L.gr, 524, 492, 12, 588, '#0a0806'); E(L.gr, 500, 860, 16, 16, '#7a6a4a'); E(L.gr, 580, 860, 16, 16, '#7a6a4a');
    for (const x of [60, 1000]) { R(L.gr, x, 560, 60, 520, '#5a5a66'); R(L.gr, x - 12, 540, 84, 26, '#6a6a76'); E(L.gr, x + 30, 530, 40, 22, '#1a1612'); }
    o.pole = $('g', {}, L.gr); R(o.pole, 1160, 200, 12, 880, '#2a2018'); o.flag = PG(o.pole, [[1172, 230], [1360, 250], [1340, 330], [1172, 330]], '#7a1c24'); o.flagE = o.flag;
    R(L.near, X0, 1080, X1 - X0, 700, lin([[0, '#3a3a44'], [1, '#14141a']])); for (let i = 0; i < 90; i++) E(L.near, X0 + r() * 4500, 1090 + r() * 500, 40 + r() * 50, 12 + r() * 12, '#2a2a34', { opacity: 0.6, stroke: '#0e0e12', 'stroke-width': 2 });
    for (let i = 0; i < 4; i++) E(L.far, -300 + i * 800, 1020, 700, 70, rad('#a8b0c8', [[0, 0.3], [1, 0]]));
    o.leaf = []; for (let i = 0; i < 10; i++) o.leaf.push({ e: PG(L.fg, [[0, 0], [9, -5], [18, 0], [9, 5]], '#6a5030', { opacity: 0.8 }), x: r() * 1400, y: 1100 + r() * 700, ph: r() * 6.28 });
    o.upd = (t, tr) => { const fl = clamp(tr('flagLow', 0)); o.pole.setAttribute('transform', `translate(0 ${f2(fl * 330)})`); o.flag.setAttribute('transform', `skewY(${f2(4 * Math.sin(t * 1.3))})`); o.leaf.forEach((l) => l.e.setAttribute('transform', `translate(${f2(l.x + ((t * 60 + l.ph * 80) % 1500) - 200)} ${f2(l.y + 30 * Math.sin(t * 2 + l.ph))}) rotate(${f2(t * 120 + l.ph * 57)})`)); };
    return o;
  }
  // ------------------------------------------------------------------ MARKET (dawn)
  function buildMarket() {
    const L = mkLayers('market-dawn'), o = { key: 'market-dawn' }, r = mulberry(121);
    o.sky0 = R(L.bg, X0, -1600, X1 - X0, 2900, lin([[0, '#141c34'], [0.5, '#5a587a'], [0.8, '#c88c88'], [1, '#f2c898']])); o.sky1 = R(L.bg, X0, -1600, X1 - X0, 2900, lin([[0, '#3a4c7a'], [0.5, '#e09a88'], [0.8, '#f8c890'], [1, '#fff0c0']]), { opacity: 0 });
    o.sun = E(L.bg, 1000, 900, 90, 90, '#fff0c8', { opacity: 0 }); o.sunG = E(L.bg, 1000, 900, 700, 460, rad('#ffd098', [[0, 0.6], [1, 0]]), { opacity: 0 });
    const hz = $('g', { style: 'filter:blur(2px)' }, L.bg); for (let i = 0; i < 14; i++) { const x = X0 + i * 330 + r() * 70, h = 160 + r() * 200; R(hz, x, 960 - h, 140 + r() * 90, h, '#241f32'); PG(hz, [[x - 10, 960 - h], [x + 90, 920 - h], [x + 200, 960 - h]], '#1a1626'); }
    R(L.far, X0, 700, X1 - X0, 340, '#3a3444'); for (let i = 0; i < 20; i++) { const x = -1300 + i * 260; R(L.far, x, 560 + (i % 3) * 30, 220, 480, i % 2 ? '#463e50' : '#3c3646'); R(L.far, x + 30, 640, 56, 90, '#14101c'); R(L.far, x + 120, 640, 56, 90, '#14101c'); R(L.far, x, 556 + (i % 3) * 30, 220, 16, '#201a2a'); }
    // stall with striped awning
    const sg = $('g', {}, L.gr); R(sg, 640, 700, 12, 380, '#2a1e16'); R(sg, 1000, 700, 12, 380, '#2a1e16'); for (let i = 0; i < 8; i++) PG(sg, [[630 + i * 49, 700], [679 + i * 49, 700], [679 + i * 49, 760], [630 + i * 49, 760]], i % 2 ? '#d8c8a8' : '#8a2a2a'); PG(sg, [[630, 760], [1022, 760], [1010, 790], [642, 790]], '#2a1a14', { opacity: 0.6 }); R(sg, 620, 950, 410, 22, '#4a3424'); R(sg, 620, 972, 410, 120, '#2a1c14');
    R(L.gr, X0, 1060, X1 - X0, 900, lin([[0, '#5a5460'], [1, '#1a161e']])); for (let i = 0; i < 120; i++) E(L.gr, X0 + r() * 4500, 1070 + r() * 700, 36 + r() * 50, 12 + r() * 12, '#3c3644', { opacity: 0.7, stroke: '#14101a', 'stroke-width': 2 });
    o.mist = []; for (let i = 0; i < 5; i++) o.mist.push({ e: E(L.near, -500 + i * 700, 1080, 700, 90, rad('#f0d0c0', [[0, 0.3], [1, 0]])), x: -500 + i * 700, ph: i * 1.7 });
    R(L.fg, -430, -1200, 120, 3600, '#0a0810');
    o.upd = (t, tr) => { const d = clamp(tr('dawn', 0)); o.sky1.setAttribute('opacity', f2(d)); o.sun.setAttribute('opacity', f2(d)); o.sunG.setAttribute('opacity', f2(d)); o.sun.setAttribute('cy', f2(900 - 160 * d)); o.sunG.setAttribute('cy', f2(900 - 160 * d)); o.mist.forEach((m) => { m.e.setAttribute('cx', f2(m.x + 60 * Math.sin(t * 0.12 + m.ph))); m.e.setAttribute('opacity', f2(0.6 + 0.4 * Math.sin(t * 0.2 + m.ph))); }); };
    return o;
  }
  // ------------------------------------------------------------------ STUMP-SUN (false peace)
  function buildStump() {
    const L = mkLayers('stump-sun'), o = { key: 'stump-sun', rays: [], fl: [], birds: [] }, r = mulberry(131);
    R(L.bg, X0, -1600, X1 - X0, 2900, lin([[0, '#6aa8c8'], [0.5, '#d8eab0'], [1, '#fff0b8']])); E(L.bg, 200, 440, 120, 120, '#fffbe0'); E(L.bg, 200, 440, 760, 600, rad('#fff4c0', [[0, 0.7], [0.5, 0.2], [1, 0]]));
    const tb = $('g', { style: 'filter:blur(2.5px)' }, L.bg); trees(tb, r, 960, 18, X0, 260, 400, 640, '#3a7a40', '#7ac07a', '#4a9a4c');
    trees(L.far, r, 1010, 12, X0 + 90, 360, 760, 1100, '#3a6a38', '#98c878', '#5aa850');
    R(L.gr, X0, 990, X1 - X0, 900, lin([[0, '#7ac060'], [0.35, '#4c9a40'], [1, '#1e4a22']])); for (let i = 0; i < 160; i++) { const x = X0 + r() * 4500, y = 1000 + r() * 220, h = 16 + r() * 36; PG(L.gr, [[x - 3, y], [x, y - h], [x + 3, y]], i % 2 ? '#5aaa48' : '#9ad060', { opacity: 0.8 }); }
    for (let i = 0; i < 70; i++) { const x = X0 + r() * 4500, y = 1010 + r() * 260, c = ['#fff4a0', '#ffd0e0', '#ffffff', '#ffb870'][i % 4]; E(L.gr, x, y - 22, 6, 6, c); R(L.gr, x - 1, y - 18, 2, 20, '#3a7a30'); }
    // the big cut stump (left), rings + moss
    const sg = $('g', {}, L.gr); PG(sg, [[-30, 1090], [-10, 960], [0, 900], [450, 900], [470, 960], [500, 1090]], '#5a4030'); E(sg, 235, 900, 235, 56, '#b89868'); E(sg, 235, 900, 190, 44, '#a88858'); E(sg, 235, 900, 140, 32, '#b89868'); E(sg, 235, 900, 90, 20, '#a07c4c'); E(sg, 235, 900, 40, 9, '#8a6a3c'); E(sg, 235, 898, 235, 56, 'none', { stroke: '#3a2a1c', 'stroke-width': 4, fill: 'none' });
    PG(sg, [[-30, 1090], [-10, 960], [0, 900], [90, 900], [60, 1000], [30, 1090]], '#3a281c', { opacity: 0.55 }); for (let i = 0; i < 9; i++) E(sg, -10 + i * 62, 1040 + (i % 3) * 14, 36, 20, '#5a9a40', { opacity: 0.75 });
    for (let i = 0; i < 4; i++) PG(sg, [[430 + i * 24, 910], [440 + i * 24, 800 - i * 20], [452 + i * 24, 910]], '#5a4030', { opacity: 0 });
    o.rays = [0, 1, 2, 3, 4].map((i) => PG(L.near, [[100 + i * 180, -200], [180 + i * 180, -200], [700 + i * 280, 1200], [420 + i * 280, 1200]], lin([[0, '#fff6c0', 0.5], [1, '#fff6c0', 0.0]]), { opacity: 0.7 }));
    for (let i = 0; i < 24; i++) o.fl.push({ e: E(L.fg, 0, 0, 2.6, 2.6, '#fff8d0', { opacity: 0.6 }), x: X0 + r() * 4000, y: 300 + r() * 1100, ph: r() * 6.28 });
    o.gloom = R(L.fg, X0, -1600, X1 - X0, 3600, '#10141c', { opacity: 0 }); o.cold = R(L.fg, X0, -1600, X1 - X0, 3600, '#6a8aa0', { opacity: 0 });
    o.upd = (t, tr) => { const g = clamp(tr('gloom', 0)); o.gloom.setAttribute('opacity', f2(g * 0.62)); o.cold.setAttribute('opacity', f2(g * 0.2)); o.rays.forEach((p, i) => p.setAttribute('opacity', f2((0.55 + 0.25 * Math.sin(t * 0.6 + i * 1.3)) * (1 - g)))); o.fl.forEach((f) => { f.e.setAttribute('cx', f2(f.x + 50 * Math.sin(t * 0.4 + f.ph))); f.e.setAttribute('cy', f2(f.y + 40 * Math.sin(t * 0.55 + f.ph * 2) - (t * 12 % 300))); f.e.setAttribute('opacity', f2((0.3 + 0.5 * Math.sin(t * 1.3 + f.ph * 3) ** 2) * (1 - g))); }); };
    return o;
  }
  const BUILD = { 'grove-dusk': buildGrove, 'banquet-hall': buildHall, 'hall-wall': buildWall, scythia: buildScythia, 'wheat-field': buildWheat, 'gate-house': buildGate, 'market-dawn': buildMarket, 'stump-sun': buildStump };
  const base = G.SETS;
  G.SETS = {
    init(ctx) { C = ctx; for (const k in SET) delete SET[k]; base.init(ctx); },
    build() { base.build(); for (const k in BUILD) SET[k] = BUILD[k](); },
    update(t, sc) { base.update(t, sc); const tr = (name, d) => C.trk(name, t, d); if (SET[sc]) SET[sc].upd(t, tr); },
    updateActor: base.updateActor,
  };
})(window);
