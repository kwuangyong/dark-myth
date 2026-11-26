// sets.js - kuchisake-onna v3 backdrops (loaded after sakuga.js): scenes 'station-rain', 'underpass', 'izakaya', 'apartment-kitchen'.
// Each scene = 5 parallax layers: bg (0.3) / far (0.65) / gr (1, ground + back wall) / [actors] / near (1, over actors, e.g. counter) / fg (1.5, occluders: pillars, noren).
// Timeline config (all optional):  sets:{ 'station-rain':{ clock:[h,m], clockRate, fg:[{type:'pillar',x,w}] }, underpass:{ lamps:{n,x0,dx}, flickerLamps:[3,6], fg:[..] },
//   izakaya:{ counter:{x0,x1}, fg:[{type:'noren',x,w,y}] }, 'apartment-kitchen':{ fg:[..] } }
// Cues:  lightsOut:[{t, i, on?, dur?}]  (or plain times = lamps in order 0,1,2..; i:'all' = every lamp)   tracks: rain (0..1), lightFlick, clockMin, cold (kitchen 0 warm .. 1 cold blue), flick, noren (sway amp)
// Actor params for a blurred / dimmed entity in the background (cue params or actor level): blur (px), dim (0..1 brightness) + sil (0..1 silhouette), small scale, low z.
(function (G) {
  const { $, clamp, lerp, EASE, mulberry, hash, f2, mixc } = G;
  let C = null, SET = {}, ACTIVE = null;
  const gid = (() => { let n = 0; return (p) => p + '_' + (++n); })();
  const rad = (color, stops) => { const id = gid('stR'); const g = $('radialGradient', { id }, C.defs); (stops || [[0, 0.9], [0.5, 0.3], [1, 0]]).forEach(([o, a]) => $('stop', { offset: o, 'stop-color': color, 'stop-opacity': a }, g)); return `url(#${id})`; };
  const lin = (stops, x2 = 0, y2 = 1) => { const id = gid('stL'); const g = $('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, C.defs); stops.forEach(([o, c, a]) => $('stop', { offset: o, 'stop-color': c, 'stop-opacity': a === undefined ? 1 : a }, g)); return `url(#${id})`; };
  const R = (p, x, y, w, h, fill, ex) => $('rect', Object.assign({ x, y, width: w, height: h, fill }, ex || {}), p);
  const PG = (p, pts, fill, ex) => $('polygon', Object.assign({ points: pts.map((q) => f2(q[0]) + ',' + f2(q[1])).join(' '), fill }, ex || {}), p);
  const E = (p, cx, cy, rx, ry, fill, ex) => $('ellipse', Object.assign({ cx, cy, rx, ry, fill }, ex || {}), p);
  const TX = (p, x, y, s, fill, str, ex) => { const e = $('text', Object.assign({ x, y, 'font-size': s, fill, 'text-anchor': 'middle', 'font-family': 'WenQuanYi Zen Hei, Noto Sans CJK JP, sans-serif', 'font-weight': 'bold' }, ex || {}), p); e.textContent = str; return e; };
  const pattern = (id, w, h, fn) => { const p = $('pattern', { id, width: w, height: h, patternUnits: 'userSpaceOnUse' }, C.defs); fn(p); return `url(#${id})`; };
  const X0 = -1500, X1 = 3000;
  function rainTile(parent, o) {   // 3 stacked <use> copies of one tile of slanted streaks, scrolled vertically in update
    const id = gid('rainT'), r = mulberry(o.seed || 3), g = $('g', { id }, C.defs);
    for (let i = 0; i < o.n; i++) { const x = X0 + r() * (X1 - X0), y = r() * (o.Ly - o.len), l = o.len * (0.6 + 0.8 * r()); $('line', { x1: f2(x), y1: f2(y), x2: f2(x + o.slope * l), y2: f2(y + l), stroke: o.col, 'stroke-width': o.w * (0.7 + 0.6 * r()), 'stroke-linecap': 'round', opacity: f2(0.35 + 0.65 * r()) }, g); }
    const top = $('g', { opacity: o.op }, parent), mv = $('g', {}, top); for (let k = -1; k <= 1; k++) { const u = $('use', { href: '#' + id, transform: `translate(0 ${k * o.Ly})` }, mv); }
    return { top, mv, Ly: o.Ly, v: o.v, base: o.op };
  }
  const tickRain = (rn, t, k) => { rn.mv.setAttribute('transform', `translate(0 ${f2((t * rn.v) % rn.Ly)})`); rn.top.setAttribute('opacity', f2(rn.base * k)); };
  function mkLayers(key, parent) {
    const out = {}; const spec = [['bg', 0.3, 0], ['far', 0.65, 0], ['gr', 1, 0], ['near', 1, 1], ['fg', 1.5, 1]]; let after = C.layers.actors.nextSibling;
    for (const [n, par, over] of spec) { const g = $('g', { display: 'none' }, C.arena); const nm = key + '_' + n; C.layers[nm] = g; C.PAR[nm] = par; out[n] = g; if (over) C.arena.insertBefore(g, after); else C.arena.insertBefore(g, C.layers.actors); }
    C.SCN_VIS[key] = [key + '_bg', key + '_far', key + '_gr', key + '_near', key + '_fg', 'actors', 'fx', 'props']; return out;
  }
  function fgItems(L, cfg, def, col, o) {   // fg occluders
    const items = (cfg && cfg.fg) || def; o.fgN = [];
    for (const it of items) {
      if (it.type === 'noren') { const g = $('g', {}, L.fg), w = it.w || 420, y = it.y === undefined ? 60 : it.y, n = it.n || 4, pw = w / n; $('rect', { x: it.x - 8, y: y - 14, width: w + 16, height: 16, fill: '#2a1a10' }, g); const strips = [];
        for (let i = 0; i < n; i++) { const sg = $('g', {}, g), px = it.x + i * pw, ln = it.len || 520; R(sg, px + 4, y, pw - 8, ln, '#1c2b52'); R(sg, px + 4, y, 10, ln, '#101a38', { opacity: 0.6 }); R(sg, px + 4, y + ln - 14, pw - 8, 14, '#101a38', { opacity: 0.7 }); TX(sg, px + pw / 2, y + ln * 0.5, Math.min(pw * 0.8, 120), '#e8e4d6', ['酒', 'の', 'み', '処'][i % 4], { opacity: 0.92 }); strips.push({ sg, px, ph: i * 1.3 + (it.x % 7), y }); }
        o.fgN.push({ k: 'noren', strips }); }
      else { const g = $('g', {}, L.fg), w = it.w || 150; R(g, it.x, -1200, w, 3600, col, {}); R(g, it.x, -1200, w * 0.22, 3600, '#ffffff', { opacity: 0.05 }); R(g, it.x + w * 0.78, -1200, w * 0.22, 3600, '#000', { opacity: 0.35 }); if (it.base !== false) R(g, it.x - 6, 1060, w + 12, 40, '#000', { opacity: 0.35 }); o.fgN.push({ k: 'pillar' }); }
    }
  }
  // ----------------------------------------------------------------------------------------------- STATION (late-night platform, rain)
  function buildStation(cfg) {
    const L = mkLayers('station-rain'), o = { key: 'station-rain', lamps: [], ripples: [] }, r = mulberry(11);
    R(L.bg, X0, -1600, X1 - X0, 2700, lin([[0, '#05080f'], [0.55, '#0f1724'], [1, '#222d3c']]));
    const city = $('g', { style: 'filter:blur(2.5px)' }, L.bg); for (let x = X0; x < X1; x += 90 + r() * 90) { const w = 80 + r() * 110, h = 140 + r() * 380; R(city, x, 900 - h, w, h + 200, '#0b111b'); for (let k = 0; k < 9; k++) if (r() < 0.55) R(city, x + 8 + r() * (w - 24), 900 - h + 14 + r() * (h - 30), 8, 11, r() < 0.7 ? '#e8c46a' : '#8fd0e8', { opacity: 0.55 + 0.4 * r() }); }
    o.beacon = E(L.bg, 820, 500, 11, 11, '#ff3030'); E(L.bg, 820, 500, 60, 60, rad('#ff3030', [[0, 0.5], [1, 0]]));
    for (const [x, y, c, s] of [[100, 700, '#ff4a8a', 150], [560, 760, '#5fd0e8', 130], [1300, 690, '#ffd07a', 160], [-500, 740, '#ff6a3a', 140]]) E(L.bg, x, y, s, s * 0.8, rad(c, [[0, 0.38], [1, 0]]));
    E(L.bg, 540, 940, 1600, 160, rad('#7088a8', [[0, 0.28], [1, 0]]));
    // far: opposite canopy + catenary + signal
    R(L.far, X0, 470, X1 - X0, 54, '#0d141e'); R(L.far, X0, 524, X1 - X0, 8, '#1c2736');
    for (let x = -1200; x < 2800; x += 520) { R(L.far, x, 524, 26, 470, '#0f1722'); R(L.far, x + 5, 524, 6, 470, '#2a384c', { opacity: 0.6 }); }
    for (let x = -1100; x < 2800; x += 520) { R(L.far, x - 70, 536, 140, 10, '#c8e0ee', { opacity: 0.85 }); E(L.far, x, 600, 190, 130, rad('#a8d4f0', [[0, 0.22], [1, 0]])); }
    for (let x = -1200; x < 2800; x += 520) $('path', { d: `M${x} 420 Q${x + 260} 470 ${x + 520} 420`, stroke: '#1a2433', 'stroke-width': 3, fill: 'none' }, L.far);
    R(L.far, 1500, 560, 8, 420, '#0f1722'); o.sigR = E(L.far, 1504, 590, 14, 14, '#ff3a2a'); E(L.far, 1504, 590, 70, 70, rad('#ff3a2a', [[0, 0.5], [1, 0]]));
    o.farRain = rainTile(L.far, { seed: 21, n: 150, Ly: 1300, len: 70, w: 1.6, col: '#a8c4e0', op: 0.3, slope: 0.18, v: 900 });
    // gr: back wall, sign, clock, pillars, platform, tracks
    R(L.gr, X0, 330, X1 - X0, 700, lin([[0, '#1b2330'], [1, '#121820']]));
    for (let x = -1400; x < 2900; x += 300) R(L.gr, x, 330, 4, 700, '#0b1018', { opacity: 0.7 }); for (const y of [520, 760]) R(L.gr, X0, y, X1 - X0, 4, '#0b1018', { opacity: 0.7 });
    for (let i = 0; i < 26; i++) R(L.gr, X0 + r() * (X1 - X0), 340, 3 + r() * 5, 120 + r() * 480, '#0a0f16', { opacity: 0.35 + 0.3 * r() });
    for (const sx of [540, -960, 2040]) { const g = $('g', {}, L.gr); R(g, sx - 270, 470, 540, 140, '#0e1a3a'); R(g, sx - 262, 478, 524, 124, 'none', { stroke: '#e8ecf4', 'stroke-width': 4, fill: 'none' }); TX(g, sx, 548, 64, '#f4f6fa', 'みどりが丘'); TX(g, sx, 590, 24, '#b8c4dc', 'MIDORIGAOKA   M-14', { 'font-weight': 'normal' }); TX(g, sx - 218, 534, 26, '#a8b8d8', '◀', {}); TX(g, sx + 218, 534, 26, '#a8b8d8', '▶', {}); E(g, sx, 540, 360, 130, rad('#7aa0e0', [[0, 0.16], [1, 0]])); }
    // clock on a bracket
    o.clock = $('g', {}, L.gr); const ck = o.clock, CX = 1110, CY = 640; R(ck, CX - 5, 330, 10, CY - 330 - 70, '#10161f'); E(ck, CX, CY, 84, 84, '#10161f'); E(ck, CX, CY, 74, 74, '#e8e6da'); E(ck, CX, CY, 74, 74, rad('#ffe9a8', [[0, 0.0], [0.7, 0.0], [1, 0.25]]));
    for (let k = 0; k < 12; k++) { const a = k * 30 * Math.PI / 180; $('line', { x1: CX + Math.sin(a) * 58, y1: CY - Math.cos(a) * 58, x2: CX + Math.sin(a) * 68, y2: CY - Math.cos(a) * 68, stroke: '#1a1c24', 'stroke-width': k % 3 ? 3 : 5 }, ck); }
    o.hH = $('line', { x1: CX, y1: CY, x2: CX, y2: CY - 40, stroke: '#14161e', 'stroke-width': 7, 'stroke-linecap': 'round' }, ck); o.hM = $('line', { x1: CX, y1: CY, x2: CX, y2: CY - 62, stroke: '#14161e', 'stroke-width': 4, 'stroke-linecap': 'round' }, ck); o.hS = $('line', { x1: CX, y1: CY + 8, x2: CX, y2: CY - 66, stroke: '#c0262e', 'stroke-width': 2 }, ck); E(ck, CX, CY, 6, 6, '#14161e'); E(ck, CX, CY, 150, 150, rad('#d8e8f8', [[0, 0.12], [1, 0]]));
    // pillars
    for (let x = 130; x < 2900; x += 700) pillar(L.gr, x, '#232c3a'); for (let x = 130 - 700; x > X0; x -= 700) pillar(L.gr, x, '#232c3a');
    function pillar(g, x, col) { R(g, x, 250, 120, 780, col); R(g, x, 250, 26, 780, '#ffffff', { opacity: 0.05 }); R(g, x + 92, 250, 28, 780, '#000', { opacity: 0.38 }); R(g, x, 930, 120, 100, '#181e28'); R(g, x, 930, 120, 10, '#d8b838', { opacity: 0.8 }); R(g, x + 30, 560, 60, 40, '#0e1a3a'); TX(g, x + 60, 590, 24, '#e8ecf4', 'B-3', { 'font-weight': 'normal' }); }
    // canopy fluorescent tubes (flicker)
    for (let x = -1000; x < 2900; x += 480) { const g = $('g', {}, L.gr); R(g, x - 4, 330, 8, 70, '#10161f'); R(g, x - 90, 396, 180, 18, '#2a3240'); const tube = R(g, x - 80, 402, 160, 8, '#e8f4ff'); const cone = PG(g, [[x - 80, 410], [x + 80, 410], [x + 280, 1010], [x - 280, 1010]], lin([[0, '#b8dcff', 0.26], [1, '#b8dcff', 0.0]])); const pool = E(g, x, 1010, 330, 40, rad('#b8dcff', [[0, 0.5], [1, 0]])); const wall = E(g, x, 640, 320, 260, rad('#b8dcff', [[0, 0.16], [1, 0]])); o.lamps.push({ tube, cone, pool, wall, i: o.lamps.length }); }
    // platform floor (wet), puddles, tactile line, rails
    R(L.gr, X0, 1000, X1 - X0, 330, lin([[0, '#1e2632'], [0.5, '#161c26'], [1, '#0e131b']])); R(L.gr, X0, 1000, X1 - X0, 6, '#2e3a4c');
    for (let x = -1400; x < 2900; x += 260) R(L.gr, x, 1006, 3, 320, '#0a0e14', { opacity: 0.6 });
    for (const [px, rx] of [[-240, 260], [560, 340], [1340, 280]]) { const g = $('g', {}, L.gr); E(g, px, 1180, rx, 34, lin([[0, '#4a6a90', 0.55], [1, '#0e1620', 0.55]])); for (const lx of [px - rx * 0.4, px + rx * 0.3]) R(g, lx, 1160, 5, 46, '#d8ecff', { opacity: 0.3 }); }
    for (let i = 0; i < 9; i++) o.ripples.push({ e: E(L.gr, -300 + i * 230 + r() * 80, 1120 + r() * 140, 20, 5, 'none', { stroke: '#a8c8e8', 'stroke-width': 2 }), ph: r() });
    for (let x = -1400; x < 2900; x += 36) R(L.gr, x, 1264, 20, 14, '#c8ac34', { opacity: 0.85 }); R(L.gr, X0, 1262, X1 - X0, 3, '#c8ac34', { opacity: 0.4 });
    R(L.gr, X0, 1320, X1 - X0, 24, '#2a3342'); R(L.gr, X0, 1344, X1 - X0, 900, lin([[0, '#0a0d12'], [1, '#05070a']]));
    for (let x = -1400; x < 2900; x += 96) R(L.gr, x, 1360, 40, 300, '#161b24'); for (const y of [1400, 1520]) { R(L.gr, X0, y, X1 - X0, 14, '#3a4658'); R(L.gr, X0, y, X1 - X0, 4, '#aebdd0', { opacity: 0.5 }); E(L.gr, 600, y + 24, 700, 10, rad('#8ab0e0', [[0, 0.3], [1, 0]])); }
    R(L.gr, 1380, 880, 340, 14, '#3a2a1e'); R(L.gr, 1390, 894, 12, 110, '#1a1410'); R(L.gr, 1698, 894, 12, 110, '#1a1410'); R(L.gr, 1380, 840, 340, 40, '#4a3424'); E(L.gr, 1550, 1010, 260, 24, '#000', { opacity: 0.35 });
    // fg: rain + occluders + mist
    o.nearRain = rainTile(L.fg, { seed: 33, n: 170, Ly: 1500, len: 150, w: 2.6, col: '#cfe2f4', op: 0.5, slope: 0.22, v: 1700 }); fgItems(L, cfg, [{ type: 'pillar', x: -330, w: 170 }], '#0d1219', o);
    o.upd = (t, tr) => {
      const rk = tr('rain', 1), fl = tr('lightFlick', 1); tickRain(o.farRain, t, rk); tickRain(o.nearRain, t, rk);
      o.lamps.forEach((l, i) => { const bad = i % 5 === 2 ? 1 : i % 7 === 4 ? 0.5 : 0.05; const v = 1 - fl * bad * (hash(Math.floor(t * 24) * 1.7 + i * 9.1) > 0.82 ? 0.85 : 0) - fl * bad * 0.07 * Math.sin(t * 90 + i); for (const [e, k] of [[l.cone, 1], [l.pool, 1], [l.wall, 1]]) e.setAttribute('opacity', f2(clamp(v) * k)); l.tube.setAttribute('opacity', f2(0.35 + 0.65 * clamp(v))); });
      const rt = tr('clockRate', cfg.clockRate === undefined ? 0.08 : cfg.clockRate), base = (cfg.clock ? cfg.clock[0] * 60 + cfg.clock[1] : 23 * 60 + 52) + tr('clockMin', 0) + t * rt, hAng = (base / 720) * 360, mAng = (base % 60) * 6, sAng = ((base * 60) % 60) * 6;
      const rot = (e, a) => e.setAttribute('transform', `rotate(${f2(a)} 1110 640)`); rot(o.hH, hAng); rot(o.hM, mAng); rot(o.hS, sAng);
      o.ripples.forEach((p) => { const q = (t * 0.9 + p.ph) % 1; p.e.setAttribute('rx', f2(6 + 48 * q)); p.e.setAttribute('ry', f2(2 + 11 * q)); p.e.setAttribute('opacity', f2((1 - q) * 0.55 * rk)); });
      o.sigR.setAttribute('opacity', f2(0.55 + 0.45 * Math.sin(t * 2.2))); o.beacon.setAttribute('opacity', f2(Math.sin(t * 3.1) > 0.3 ? 1 : 0.25));
    };
    return o;
  }
  // ----------------------------------------------------------------------------------------------- UNDERPASS (long pedestrian tunnel, tiled, fluorescent lamps)
  function buildUnderpass(cfg) {
    const L = mkLayers('underpass'), o = { key: 'underpass', lamps: [] }, r = mulberry(5), lc = Object.assign({ n: 13, x0: -1000, dx: 330 }, cfg.lamps || {});
    R(L.bg, X0, -1600, X1 - X0, 3200, lin([[0, '#06080a'], [1, '#101614']])); E(L.bg, 2300, 700, 700, 420, rad('#a8f0c8', [[0, 0.35], [1, 0]])); E(L.bg, -1200, 700, 600, 380, rad('#608070', [[0, 0.16], [1, 0]]));
    for (const y of [300, 360]) R(L.far, X0, y, X1 - X0, 22, '#0e1412'), R(L.far, X0, y, X1 - X0, 5, '#44544c', { opacity: 0.6 });
    for (let x = -1400; x < 2900; x += 280) { R(L.far, x, 290, 14, 100, '#0a0f0d'); } for (let x = -1300; x < 2900; x += 620) { R(L.far, x, 560, 360, 420, '#12181a'); for (let k = 0; k < 14; k++) R(L.far, x, 560 + k * 30, 360, 4, '#222c30', { opacity: 0.8 }); R(L.far, x - 8, 548, 376, 14, '#0a0e10'); }
    const tile = pattern(gid('pt'), 64, 64, (p) => { R(p, 0, 0, 64, 64, '#6d786f'); R(p, 0, 0, 64, 3, '#2a322d', { opacity: 0.9 }); R(p, 0, 0, 3, 64, '#2a322d', { opacity: 0.9 }); R(p, 5, 5, 20, 12, '#ffffff', { opacity: 0.05 }); });
    const tile2 = pattern(gid('pt'), 48, 48, (p) => { R(p, 0, 0, 48, 48, '#2a4a4c'); R(p, 0, 0, 48, 3, '#0e1c1e', { opacity: 0.9 }); R(p, 0, 0, 3, 48, '#0e1c1e', { opacity: 0.9 }); R(p, 5, 5, 14, 8, '#ffffff', { opacity: 0.07 }); });
    const flo = pattern(gid('pt'), 120, 60, (p) => { R(p, 0, 0, 120, 60, '#33393a'); R(p, 0, 0, 120, 3, '#14181a'); R(p, 0, 0, 3, 60, '#14181a'); R(p, 60, 30, 3, 30, '#14181a'); });
    R(L.gr, X0, 150, X1 - X0, 120, '#111715'); R(L.gr, X0, 270, X1 - X0, 740, tile); R(L.gr, X0, 760, X1 - X0, 250, tile2); R(L.gr, X0, 752, X1 - X0, 12, '#aab4a8', { opacity: 0.7 }); R(L.gr, X0, 270, X1 - X0, 740, '#04080a', { opacity: 0.55 });
    for (let i = 0; i < 22; i++) R(L.gr, X0 + r() * (X1 - X0), 280, 3 + r() * 5, 90 + r() * 440, '#0a1010', { opacity: 0.35 });
    for (const [x, c, c2] of [[-350, '#c8402a', '#e8d8b0'], [260, '#2a6aa8', '#e8e8e0'], [900, '#d0a02a', '#2a2a2a'], [1600, '#8a3a6a', '#e0d8c0'], [-900, '#3a8a5a', '#e0d8c0'], [2300, '#c8402a', '#e8d8b0']]) { const g = $('g', {}, L.gr); R(g, x, 470, 150, 210, c2); R(g, x + 10, 480, 130, 100, c); R(g, x + 20, 596, 90, 8, '#444'); R(g, x + 20, 616, 110, 6, '#666'); R(g, x + 20, 636, 70, 6, '#666'); R(g, x, 470, 150, 210, '#000', { opacity: 0.35 }); }
    const ex = $('g', {}, L.gr); R(ex, 160, 330, 210, 78, '#0a2a18'); R(ex, 166, 336, 198, 66, 'none', { stroke: '#3aff8a', 'stroke-width': 3, fill: 'none', opacity: 0.8 }); TX(ex, 265, 386, 54, '#7affb0', '出口 ▶'); E(ex, 265, 370, 230, 120, rad('#3aff8a', [[0, 0.3], [1, 0]]));
    R(L.gr, X0, 1010, X1 - X0, 1100, flo); R(L.gr, X0, 1010, X1 - X0, 1100, lin([[0, '#000', 0.2], [1, '#000', 0.55]])); R(L.gr, X0, 1010, X1 - X0, 8, '#0a0e0e', { opacity: 0.9 });
    for (let x = -1400; x < 2900; x += 60) R(L.gr, x, 1190, 40, 18, '#a08a2a', { opacity: 0.55 }); R(L.gr, X0, 1330, X1 - X0, 6, '#0a0e0e', { opacity: 0.6 });
    for (let i = 0; i < lc.n; i++) { const x = lc.x0 + i * lc.dx, g = $('g', {}, L.gr); R(g, x - 3, 270, 6, 24, '#0e1210'); R(g, x - 125, 290, 250, 28, '#2a302c'); R(g, x - 125, 290, 250, 5, '#4a544e', { opacity: 0.8 });
      const tube = R(g, x - 108, 300, 216, 12, '#e8fff0'), glow = E(g, x, 306, 190, 40, rad('#d0ffe0', [[0, 0.8], [1, 0]])), cone = PG(g, [[x - 118, 316], [x + 118, 316], [x + 400, 1010], [x - 400, 1010]], lin([[0, '#d8ffe8', 0.3], [1, '#d8ffe8', 0.0]])), wall = E(g, x, 620, 360, 320, rad('#d8ffe8', [[0, 0.3], [1, 0]])), pool = E(g, x, 1030, 380, 52, rad('#d8ffe8', [[0, 0.55], [1, 0]])), refl = R(g, x - 5, 1050, 10, 220, lin([[0, '#e8fff0', 0.5], [1, '#e8fff0', 0]]));
      o.lamps.push({ i, tube, glow, cone, wall, pool, refl, x }); }
    o.drips = [0, 1, 2].map((i) => ({ e: E(L.fg, 120 + i * 640, 0, 3, 7, '#9fc0d0', { opacity: 0.8 }), x: 120 + i * 640, ph: i * 0.37 })); R(L.fg, X0, 60, X1 - X0, 56, '#0a0e0d'); R(L.fg, X0, 60, X1 - X0, 8, '#3a4640', { opacity: 0.7 }); for (let x = -1400; x < 2900; x += 400) R(L.fg, x, 60, 18, 90, '#060808');
    fgItems(L, cfg, [{ type: 'pillar', x: -330, w: 170 }], '#0b100e', o);
        o.state = (i, t) => { let on = true, last = -1e9, fl = 0.0; const all = o.ev.filter((e) => e.i === i || e.i === 'all').sort((a, b) => a.t - b.t); for (const e of all) { const d = e.dur === undefined ? 0.55 : e.dur; if (t >= e.t) { on = e.on === true; last = e.t; fl = 0; } else if (t >= e.t - d) { return stutter(i, t, e.on === true ? 0 : 1, d, e.t); } else break; } return on ? 1 : 0; };
    function stutter(i, t, from, d, tEnd) { const u = (t - (tEnd - d)) / d, k = hash(Math.floor(t * 30) * 2.3 + i * 5.7), p = 0.25 + 0.6 * u; return k < p ? (from ? 0.15 : 1) : (from ? 1 : 0.2); }
    o.upd = (t, tr) => {
      const fl = tr('lightFlick', 1), fls = cfg.flickerLamps || [3, 8];
      o.lamps.forEach((l) => { let s = o.state(l.i, t); const bad = fls.includes(l.i) ? 1 : 0.12; if (s > 0.99) s *= 1 - fl * bad * (hash(Math.floor(t * 20) * 1.9 + l.i * 6.1) > 0.84 ? 0.8 : 0) - fl * bad * 0.06 * Math.sin(t * 110 + l.i); s = clamp(s);
        l.cone.setAttribute('opacity', f2(s)); l.wall.setAttribute('opacity', f2(s)); l.pool.setAttribute('opacity', f2(s)); l.glow.setAttribute('opacity', f2(s)); l.refl.setAttribute('opacity', f2(s * 0.9)); l.tube.setAttribute('fill', G.mixc('#2c322e', '#e8fff0', s)); });
      o.drips.forEach((d) => { const q = (t * 0.7 + d.ph) % 1; d.e.setAttribute('cy', f2(150 + q * q * 900)); d.e.setAttribute('opacity', f2(q < 0.95 ? 0.8 : 0)); });
    };
    return o;
  }
  // ----------------------------------------------------------------------------------------------- IZAKAYA (warm bar: counter, lanterns, noren)
  function buildIzakaya(cfg) {
    const L = mkLayers('izakaya'), o = { key: 'izakaya', lan: [] }, r = mulberry(8), ct = Object.assign({ x0: 420, x1: 1900 }, cfg.counter || {});
    R(L.bg, X0, -1600, X1 - X0, 3200, lin([[0, '#1c100a'], [1, '#2e1c10']])); E(L.bg, 700, 640, 1100, 700, rad('#ff9a4a', [[0, 0.35], [1, 0]]));
    const wood = pattern(gid('pt'), 90, 400, (p) => { R(p, 0, 0, 90, 400, '#4a2e1c'); R(p, 0, 0, 5, 400, '#2a180e'); R(p, 40, 0, 2, 400, '#5a3a24', { opacity: 0.7 }); });
    R(L.far, X0, 200, X1 - X0, 800, wood); R(L.far, X0, 200, X1 - X0, 800, '#1a0c06', { opacity: 0.3 });
    for (const y of [420, 560]) { R(L.far, 360, y, 1400, 14, '#6a4428'); R(L.far, 360, y + 14, 1400, 4, '#000', { opacity: 0.4 }); for (let x = 380; x < 1740; x += 38 + r() * 24) { const h = 50 + r() * 50, c = ['#3a6a4a', '#8a5a2a', '#cfd8d0', '#7a2a2a', '#2a4a7a'][Math.floor(r() * 5)]; R(L.far, x, y - h, 22, h, c, { opacity: 0.85 }); R(L.far, x + 7, y - h - 22, 8, 22, c, { opacity: 0.85 }); R(L.far, x + 4, y - h + 6, 4, h - 14, '#fff', { opacity: 0.2 }); } }
    for (const [x, t] of [[400, 'おでん'], [560, '焼酎'], [720, 'ビール'], [1480, '刺身'], [1640, '日本酒']]) { R(L.far, x, 250, 100, 38, '#e8dcc0'); TX(L.far, x + 50, 278, 24, '#3a2418', t); R(L.far, x, 250, 100, 38, '#000', { opacity: 0.2 }); }
    // rain window on the left with neon bokeh
    const win = $('g', {}, L.far); R(win, -420, 330, 420, 460, lin([[0, '#0a1020'], [1, '#18223a']])); for (const [x, y, c] of [[-340, 560, '#ff4a8a'], [-220, 640, '#5fd0e8'], [-100, 520, '#ffd07a'], [-300, 700, '#ff6a3a']]) E(win, x, y, 60, 60, rad(c, [[0, 0.55], [1, 0]]));
    o.rain = rainTile(win, { seed: 7, n: 60, Ly: 600, len: 50, w: 1.8, col: '#cfe2f4', op: 0.5, slope: 0.15, v: 420 }); R(win, -428, 322, 436, 10, '#2a180e'); R(win, -428, 788, 436, 10, '#2a180e'); R(win, -428, 322, 10, 476, '#2a180e'); R(win, -8, 322, 10, 476, '#2a180e'); R(win, -222, 322, 8, 476, '#2a180e');
    R(L.gr, X0, 1010, X1 - X0, 1100, pattern(gid('pt'), 300, 70, (p) => { R(p, 0, 0, 300, 70, '#3a2416'); R(p, 0, 0, 300, 4, '#1a0e08'); R(p, 120, 0, 4, 70, '#1a0e08'); })); R(L.gr, X0, 1010, X1 - X0, 1100, lin([[0, '#000', 0.1], [1, '#000', 0.6]])); R(L.gr, X0, 1004, X1 - X0, 12, '#1a0e08'); E(L.gr, 900, 1080, 700, 70, rad('#ffa860', [[0, 0.4], [1, 0]]));
    for (const x of [560, 760, 960]) { R(L.gr, x - 6, 1060, 12, 140, '#1a0e08'); E(L.gr, x, 1054, 38, 12, '#8a2a24'); E(L.gr, x, 1048, 36, 8, '#c8503a'); }
    for (const [x, tx] of [[120, '酒'], [980, 'おでん'], [1640, '酒']]) { const g = $('g', {}, L.gr); $('line', { x1: x, y1: 100, x2: x, y2: 300, stroke: '#1a0e08', 'stroke-width': 3 }, g); const sw = $('g', {}, g); E(sw, x, 400, 130, 150, rad('#ff6a30', [[0, 0.55], [1, 0]])); E(sw, x, 380, 52, 70, '#c8281c'); E(sw, x - 14, 372, 14, 58, '#ff6a50', { opacity: 0.35 }); for (const k of [-40, -20, 0, 20, 40]) R(sw, x - 52, 380 + k, 104, 3, '#7a1010', { opacity: 0.6 }); R(sw, x - 22, 306, 44, 12, '#1a0e08'); R(sw, x - 22, 442, 44, 12, '#1a0e08'); TX(sw, x, 392, 36, '#f4e8d0', tx); o.lan.push({ sw, x, cy: 300 }); }
    // near: counter
    const c0 = ct.x0, cw = ct.x1 - ct.x0; R(L.near, c0, 930, cw, 330, lin([[0, '#4a2c18'], [1, '#2a180c']])); for (let x = c0 + 40; x < ct.x1; x += 140) R(L.near, x, 960, 4, 280, '#1a0c06', { opacity: 0.7 }); R(L.near, c0 - 20, 902, cw + 40, 34, '#8a5a34'); R(L.near, c0 - 20, 902, cw + 40, 6, '#c8905a', { opacity: 0.8 }); R(L.near, c0 - 20, 934, cw + 40, 6, '#000', { opacity: 0.4 });
    const pot = $('g', {}, L.near); R(pot, c0 + 520, 840, 190, 64, '#2a2a2e'); E(pot, c0 + 615, 840, 95, 16, '#d8a050', { opacity: 0.8 }); o.steam = [0, 1, 2, 3].map((i) => ({ e: E(L.near, c0 + 570 + i * 28, 820, 20, 28, rad('#fff0d8', [[0, 0.45], [1, 0]])), x: c0 + 570 + i * 28, ph: i * 0.27 }));
    for (const [x, y, c] of [[c0 + 120, 858, '#7a2a2a'], [c0 + 200, 862, '#3a6a4a'], [c0 + 340, 876, '#e8dcc0'], [c0 + 420, 876, '#e8dcc0']]) { R(L.near, x, y, 22, 902 - y, c); R(L.near, x + 7, y - 18, 8, 18, c); }
    E(L.near, c0 + cw * 0.5, 1260, cw * 0.5, 20, '#000', { opacity: 0.25 });
    fgItems(L, cfg, [{ type: 'noren', x: -400, w: 420, y: 60 }], '#0d0804', o);
    o.upd = (t, tr) => { tickRain(o.rain, t, tr('rain', 1)); o.lan.forEach((l, i) => l.sw.setAttribute('transform', `rotate(${f2(2.2 * Math.sin(t * 1.1 + i * 2))} ${l.x} 100)`)); o.steam.forEach((s) => { const q = (t * 0.35 + s.ph) % 1; s.e.setAttribute('cy', f2(840 - q * 200)); s.e.setAttribute('opacity', f2(Math.sin(q * Math.PI) * 0.7)); s.e.setAttribute('rx', f2(18 + 30 * q)); s.e.setAttribute('ry', f2(24 + 36 * q)); s.e.setAttribute('cx', f2(s.x + 20 * Math.sin(q * 6 + s.ph * 9))); });
      const na = tr('noren', 1); o.fgN.forEach((f) => f.k === 'noren' && f.strips.forEach((s) => s.sg.setAttribute('transform', `rotate(${f2((1.4 + 0.8 * Math.sin(t * 0.7 + s.ph)) * na * Math.sin(t * 1.6 + s.ph))} ${s.px} ${s.y})`))); };
    return o;
  }
  // ----------------------------------------------------------------------------------------------- APARTMENT KITCHEN (1979; warm yellow -> cold blue via track `cold`)
  function buildKitchen(cfg) {
    const L = mkLayers('apartment-kitchen'), o = { key: 'apartment-kitchen', pal: [], cache: -1 }, r = mulberry(13);
    const P = (el, warm, cold, attr) => { o.pal.push([el, warm, cold, attr || 'fill']); return el; };
    P(R(L.bg, X0, -1600, X1 - X0, 3200, '#000'), '#4a3624', '#16242c');
    const wp = pattern(gid('pt'), 60, 80, (p) => { R(p, 0, 0, 60, 80, '#7a5a38'); R(p, 0, 0, 6, 80, '#8a6a44', { opacity: 0.7 }); E(p, 40, 30, 7, 7, '#a8784a', { opacity: 0.5 }); E(p, 40, 56, 4, 4, '#5a7a4a', { opacity: 0.5 }); });
    o.wall = R(L.bg, X0, -200, X1 - X0, 1210, wp); o.wallTint = R(L.bg, X0, -200, X1 - X0, 1210, '#0a2a3a', { opacity: 0 });
    P(E(L.bg, 640, 520, 900, 700, rad('#ffd27a', [[0, 0.5], [0.6, 0.18], [1, 0]])), '#ffd27a', '#8fd8f0', 'fill-glow');
    // far: window w/ curtains + calendar + clock
    const w = $('g', {}, L.far), WX = 1060, WY = 330; R(w, WX, WY, 340, 440, lin([[0, '#080c18'], [1, '#14203a']])); E(w, WX + 150, WY + 300, 70, 70, rad('#ffd07a', [[0, 0.45], [1, 0]])); o.wrain = rainTile(w, { seed: 4, n: 50, Ly: 500, len: 60, w: 1.8, col: '#cfe2f4', op: 0.55, slope: 0.15, v: 520 });
    R(w, WX - 8, WY - 8, 356, 10, '#d8d0c0'); R(w, WX - 8, WY + 438, 356, 12, '#d8d0c0'); R(w, WX - 8, WY - 8, 10, 458, '#d8d0c0'); R(w, WX + 338, WY - 8, 10, 458, '#d8d0c0'); R(w, WX + 166, WY, 8, 440, '#d8d0c0');
    P(PG(w, [[WX - 60, WY - 30], [WX + 70, WY - 30], [WX + 50, WY + 480], [WX - 60, WY + 480]], '#c8601e'), '#c8601e', '#34506a'); P(PG(w, [[WX + 270, WY - 30], [WX + 400, WY - 30], [WX + 400, WY + 480], [WX + 290, WY + 480]], '#c8601e'), '#c8601e', '#34506a'); for (const x of [WX - 36, WX - 8, WX + 340, WX + 372]) R(w, x, WY - 30, 6, 510, '#000', { opacity: 0.18 }); R(w, WX - 70, WY - 40, 480, 12, '#3a2a1c');
    const cal = $('g', {}, L.far); R(cal, 160, 330, 150, 200, '#e8e0cc'); R(cal, 160, 330, 150, 44, '#b02a2a'); TX(cal, 235, 362, 26, '#f4eadc', '1979', { 'font-weight': 'bold' }); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) R(cal, 170 + j * 19, 392 + i * 22, 14, 14, '#3a342a', { opacity: 0.35 }); E(cal, 255, 440, 12, 12, 'none', { stroke: '#c82020', 'stroke-width': 3 }); R(cal, 160, 330, 150, 200, '#000', { opacity: 0.18 });
    // pendant (circline lamp)
    o.pend = $('g', {}, L.far); $('line', { x1: 640, y1: -400, x2: 640, y2: 232, stroke: '#1a1410', 'stroke-width': 4 }, o.pend); P(E(o.pend, 640, 266, 100, 34, '#ffe2a0'), '#ffe2a0', '#c8f0ff'); E(o.pend, 640, 260, 100, 30, '#2a2018', { opacity: 0.3 }); P(E(o.pend, 640, 270, 64, 16, '#fff6d0'), '#fff6d0', '#e8ffff'); o.pg = P(E(o.pend, 640, 420, 480, 300, rad('#ffd27a', [[0, 0.5], [0.6, 0.16], [1, 0]])), '#ffd27a', '#8fd8f0', 'fill-glow');
    // gr: cabinets + stove, fridge, table, floor, doorway
    const tl = pattern(gid('pt'), 44, 44, (p) => { P(R(p, 0, 0, 44, 44, '#d8c47a'), '#d8c47a', '#6a8a98'); R(p, 0, 0, 44, 3, '#6a5a2a', { opacity: 0.5 }); R(p, 0, 0, 3, 44, '#6a5a2a', { opacity: 0.5 }); });
    o.bsp = R(L.gr, 70, 600, 760, 220, tl); R(L.gr, 70, 600, 760, 220, '#1a1008', { opacity: 0.25 });
    P(R(L.gr, 60, 826, 780, 190, '#7a4e2a'), '#7a4e2a', '#22343c'); for (const x of [60, 320, 580]) { R(L.gr, x + 8, 838, 244, 166, '#000', { opacity: 0.18 }); R(L.gr, x + 100, 850, 50, 8, '#d8d0c0'); } P(R(L.gr, 50, 796, 800, 34, '#c8c0aa'), '#c8c0aa', '#6a8090');
    const stv = $('g', {}, L.gr); R(stv, 420, 760, 220, 40, '#cfcabc'); for (const bx of [470, 590]) { R(stv, bx - 28, 750, 56, 10, '#2a2a2e'); o.flames = (o.flames || []).concat([E(stv, bx, 744, 20, 12, rad('#6ab8ff', [[0, 0.95], [1, 0]]))]); }
    R(stv, 435, 690, 150, 62, '#2a2e3a'); R(stv, 427, 684, 166, 12, '#3a3e4c'); R(stv, 506, 668, 8, 18, '#14161c'); o.steamK = [0, 1, 2].map((i) => ({ e: E(L.gr, 510 + i * 14, 650, 18, 26, rad('#f4f0e8', [[0, 0.5], [1, 0]])), x: 510 + i * 14, ph: i * 0.33 }));
    for (let i = 0; i < 5; i++) { $('line', { x1: 100 + i * 36, y1: 540, x2: 100 + i * 36, y2: 596 + (i % 2) * 20, stroke: '#2a2018', 'stroke-width': 3 }, L.gr); R(L.gr, 92 + i * 36, 590 + (i % 2) * 20, 16, 40, '#8a8a92'); } R(L.gr, 60, 536, 220, 6, '#2a2018');
    const fr = $('g', {}, L.gr); P(R(fr, -330, 410, 220, 600, '#c8c4b4'), '#c8c4b4', '#566a74'); R(fr, -330, 410, 220, 6, '#fff', { opacity: 0.2 }); R(fr, -330, 640, 220, 6, '#000', { opacity: 0.3 }); R(fr, -140, 460, 12, 90, '#6a6a72'); R(fr, -140, 700, 12, 110, '#6a6a72'); R(fr, -300, 470, 40, 28, '#c8302a'); R(fr, -250, 520, 30, 36, '#3a78c8'); R(fr, -330, 410, 40, 600, '#000', { opacity: 0.12 });
    const tb = $('g', {}, L.gr); P(R(tb, 900, 884, 330, 26, '#8a5a30'), '#8a5a30', '#2a3c46'); R(tb, 920, 910, 18, 100, '#4a2e18'); R(tb, 1192, 910, 18, 100, '#4a2e18'); R(tb, 1000, 856, 44, 28, '#e8e0cc'); E(tb, 1022, 856, 22, 6, '#6a3a1a'); R(tb, 1100, 828, 14, 56, '#d8d0c0');
    for (const cx of [860, 1260]) { R(L.gr, cx - 28, 900, 56, 12, '#6a4a28'); R(L.gr, cx - 24, 912, 8, 98, '#3a2414'); R(L.gr, cx + 16, 912, 8, 98, '#3a2414'); R(L.gr, cx - 28 + (cx < 1000 ? 0 : 44), 780, 12, 126, '#6a4a28'); }
    const fl = pattern(gid('pt'), 120, 120, (p) => { P(R(p, 0, 0, 120, 120, '#6a5a3a'), '#6a5a3a', '#2a3a40'); P(R(p, 0, 0, 60, 60, '#8a7a52'), '#8a7a52', '#3a4c54'); P(R(p, 60, 60, 60, 60, '#8a7a52'), '#8a7a52', '#3a4c54'); }); R(L.gr, X0, 1010, X1 - X0, 1100, fl); R(L.gr, X0, 1010, X1 - X0, 1100, lin([[0, '#000', 0.15], [1, '#000', 0.65]])); R(L.gr, X0, 1004, X1 - X0, 14, '#2a1c10'); E(L.gr, 640, 1090, 600, 70, rad('#ffd27a', [[0, 0.35], [1, 0]]));
    const dr = $('g', {}, L.gr); R(dr, 1480, 250, 290, 760, lin([[0, '#020304'], [1, '#0a0e12']])); R(dr, 1466, 240, 18, 770, '#d8d0b8'); R(dr, 1766, 240, 18, 770, '#d8d0b8'); R(dr, 1466, 236, 318, 20, '#d8d0b8'); E(dr, 1625, 700, 120, 260, rad('#9fd8f0', [[0, 0.08], [1, 0]]));
    P(R(L.gr, X0, -400, X1 - X0, 700, '#000', { opacity: 0 }), '#000000', '#000000'); o.cold = R(L.gr, X0, -400, X1 - X0, 2200, '#0a2838', { opacity: 0, 'pointer-events': 'none' });
    fgItems(L, cfg, [{ type: 'pillar', x: -330, w: 120 }], '#1a1008', o);
    o.upd = (t, tr) => {
      const c = clamp(tr('cold', 0)), fk = tr('flick', 0) + 0.6 * c * c; tickRain(o.wrain, t, 1);
      const fv = 1 - fk * (hash(Math.floor(t * 22) * 2.1) > 0.8 ? 0.6 : 0) - fk * 0.08 * Math.sin(t * 100);
      if (Math.abs(c - o.cache) > 0.003) { o.cache = c; for (const [e, a, b, at] of o.pal) { const col = G.mixc(a, b, EASE.smooth(c)); if (at === 'fill-glow') { e.setAttribute('fill', glowFill(e, col)); } else e.setAttribute(at, col); } }
      o.cold.setAttribute('opacity', f2(0.28 * c)); o.pend.setAttribute('opacity', f2(clamp(fv)));
      o.flames.forEach((e, i) => { e.setAttribute('ry', f2(10 + 5 * Math.sin(t * 13 + i * 2))); e.setAttribute('opacity', f2(1 - 0.8 * c)); });
      o.steamK.forEach((s) => { const q = (t * 0.4 + s.ph) % 1; s.e.setAttribute('cy', f2(650 - q * 200)); s.e.setAttribute('opacity', f2(Math.sin(q * Math.PI) * 0.6)); s.e.setAttribute('rx', f2(16 + 40 * q)); s.e.setAttribute('ry', f2(22 + 50 * q)); s.e.setAttribute('cx', f2(s.x + 14 * Math.sin(q * 5 + s.ph * 8))); });
    };
    function glowFill(e, col) { let g = e.__g; if (!g) { const id = gid('stK'); g = e.__g = $('radialGradient', { id }, C.defs); [[0, 0.5], [0.6, 0.16], [1, 0]].forEach(([o2, a]) => $('stop', { offset: o2, 'stop-color': col, 'stop-opacity': a }, g)); g.__id = id; } Array.from(g.children).forEach((s) => s.setAttribute('stop-color', col)); return `url(#${g.__id})`; }
    return o;
  }
  const BUILD = { 'station-rain': buildStation, underpass: buildUnderpass, izakaya: buildIzakaya, 'apartment-kitchen': buildKitchen };
  G.SETS = {
    init(ctx) { C = ctx; SET = {}; },
    build() { const cfg = C.TL.sets || {}; for (const k in BUILD) { const s = BUILD[k](cfg[k] || {}); s.ev = normEv(C.TL.lightsOut || []); SET[k] = s; } },
    update(t, sc) {
      const tr = (name, d) => C.trk(name, t, d); for (const k in SET) { if (k !== sc) continue; SET[k].upd(t, tr); } },
    updateActor(d, ta) { const b = C.track(d.cues, 'blur', ta, d.blur || 0), dm = C.track(d.cues, 'dim', ta, d.dim === undefined ? 1 : d.dim); const f = (b > 0.05 ? `blur(${f2(b)}px) ` : '') + (dm < 0.995 ? `brightness(${f2(dm)})` : ''); if (d.__sf !== f) { d.__sf = f; d.wrap.style.filter = f; } },
  };
  function normEv(list) { return list.map((e, n) => (typeof e === 'number' ? { t: e, i: n, on: false } : Object.assign({ on: false }, e))); }
})(window);
