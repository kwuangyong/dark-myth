// sets.js - kuchisake-onna backdrops (loaded after sakuga.js): scenes 'station-rain', 'underpass', 'izakaya', 'apartment-kitchen' (v3) + 'edo-night', 'clinic', 'classroom-1979', 'gifu-street', 'schoolyard', 'school-gate' (v4).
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
      else if (it.type === 'shoji') { const g = $('g', {}, L.fg), w = it.w || 300, h = it.h || 3000, y0 = it.y === undefined ? -800 : it.y; if (it.paper !== 0) R(g, it.x, y0, w, h, '#e8d4a0', { opacity: it.paper === undefined ? 0.2 : it.paper }); for (let a = 0; a * 120 < h; a++) R(g, it.x, y0 + a * 120, w, 7, '#120a06'); const nc = Math.max(2, Math.round(w / 100)); for (let a = 0; a <= nc; a++) R(g, it.x + a * (w - 9) / nc, y0, 9, h, '#120a06'); o.fgN.push({ k: 'shoji' }); }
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
  // ----------------------------------------------------------------------------------------------- v4 (ep kuchisake-onna Edo + 1979): edo-night, clinic, classroom-1979, gifu-street, schoolyard, school-gate
  // Tracks: lantFlick (0..1, default 1) lantern flutter; lampSwing (clinic round lamp, default 1); lightFlick (classroom tubes). Config: sets:{ 'edo-night':{fg:[{type:'shoji',x,w,paper}]}, classroom-1979:{...} }
  function lantern(g, x, y, s, col, o) {   // paper lantern: returns {sw, glow}
    const sw = $('g', {}, g); $('line', { x1: x, y1: y - 120, x2: x, y2: y - 36 * s, stroke: '#150c08', 'stroke-width': 3 }, sw);
    const glow = E(sw, x, y, 150 * s, 170 * s, rad(col, [[0, 0.6], [0.5, 0.2], [1, 0]]));
    E(sw, x, y, 34 * s, 46 * s, '#c8281c'); E(sw, x - 8 * s, y - 8 * s, 12 * s, 26 * s, '#ff8a60', { opacity: 0.45 }); for (const k of [-24, -12, 0, 12, 24]) R(sw, x - 33 * s, y + k * s, 66 * s, 2.4, '#5a0e10', { opacity: 0.6 });
    R(sw, x - 16 * s, y - 50 * s, 32 * s, 8 * s, '#1a0e08'); R(sw, x - 16 * s, y + 42 * s, 32 * s, 8 * s, '#1a0e08'); return { sw, glow, x, y0: y - 120, ph: (x % 17) * 0.37 };
  }
  function buildEdo(cfg) {
    const L = mkLayers('edo-night'), o = { key: 'edo-night', lan: [], mist: [] }, r = mulberry(21);
    R(L.bg, X0, -1600, X1 - X0, 2900, lin([[0, '#04050e'], [0.5, '#12132a'], [1, '#2a2038']]));
    for (let i = 0; i < 90; i++) E(L.bg, X0 + r() * (X1 - X0), -200 + r() * 700, 1.2 + r() * 1.6, 1.2 + r() * 1.6, '#e8ecff', { opacity: 0.2 + 0.6 * r() });
    E(L.bg, 1500, 250, 330, 330, rad('#d8e0ff', [[0, 0.3], [0.5, 0.1], [1, 0]])); E(L.bg, 1500, 250, 92, 92, '#f0f2ff'); E(L.bg, 1470, 232, 92, 92, '#f0f2ff', { opacity: 0 }); E(L.bg, 1522, 270, 24, 20, '#c8cce6', { opacity: 0.5 });
    const roofs = $('g', { style: 'filter:blur(2px)' }, L.bg); for (let x = X0; x < X1; x += 260 + r() * 140) { const h = 120 + r() * 140; PG(roofs, [[x, 760], [x + 40, 760 - h], [x + 360, 760 - h], [x + 400, 760]], '#0a0a16'); R(roofs, x + 40, 760 - h, 320, 14, '#171828'); }
    // far: two rows of machiya + street lanterns + mansion gate
    R(L.far, X0, 560, X1 - X0, 480, '#0c0a14', { opacity: 0.75 });
    for (let x = -1400; x < 2900; x += 330) { if (r() < 0.2) continue; const h = 300 + r() * 120; R(L.far, x, 780 - h, 300, h + 240, '#15101c'); PG(L.far, [[x - 30, 790 - h], [x + 150, 700 - h], [x + 330, 790 - h]], '#0b0912'); R(L.far, x - 30, 786 - h, 360, 8, '#2a2036');
      for (let k = 0; k < 6; k++) R(L.far, x + 30 + k * 40, 800 - h + 110, 5, 150, '#2a1c14'); R(L.far, x + 20, 800 - h + 110, 250, 150, '#e8a860', { opacity: 0.22 + 0.2 * r() }); for (let k = 0; k < 6; k++) R(L.far, x + 20 + k * 42, 800 - h + 110, 3, 150, '#1a1008', { opacity: 0.8 }); R(L.far, x + 20, 800 - h + 190, 250, 3, '#1a1008', { opacity: 0.8 }); }
    for (let x = -1300; x < 2800; x += 210) { const lan = lantern(L.far, x + (x % 3) * 20, 640 + (x % 5) * 8, 0.62, '#ff7a3a'); o.lan.push(lan); }
    const gate = $('g', {}, L.far); R(gate, -330, 540, 70, 520, '#0a0710'); R(gate, 150, 540, 70, 520, '#0a0710'); R(gate, -380, 520, 650, 50, '#0e0a14'); PG(gate, [[-460, 520], [-280, 430], [200, 430], [380, 520]], '#07050c'); R(gate, -260, 600, 410, 460, '#14101a'); R(gate, -90, 600, 6, 460, '#07050c'); for (let k = 0; k < 8; k++) R(gate, -260 + k * 51, 640, 3, 400, '#07050c', { opacity: 0.7 }); E(gate, -60, 980, 360, 36, rad('#ff8a40', [[0, 0.28], [1, 0]]));
    for (const gx of [-300, 190]) o.lan.push(lantern(gate, gx, 640, 0.9, '#ff7a3a'));
    for (let i = 0; i < 4; i++) o.mist.push({ e: E(L.far, -600 + i * 1000, 960, 900, 90, rad('#a8a8d0', [[0, 0.22], [1, 0]])), x: -600 + i * 1000, ph: i * 1.3 });
    // gr: shoji wall + eaves + posts + engawa
    R(L.gr, X0, 940, X1 - X0, 700, lin([[0, '#1c1410'], [1, '#0a0806']])); R(L.gr, X0, 1004, X1 - X0, 6, '#05030a');
    const wood = pattern(gid('pt'), 220, 60, (p) => { R(p, 0, 0, 220, 60, '#4a3022'); R(p, 0, 0, 220, 3, '#1a0e08'); R(p, 90, 0, 3, 60, '#1a0e08'); R(p, 0, 20, 220, 1.5, '#5e3e2a', { opacity: 0.7 }); R(p, 0, 42, 220, 1.5, '#5e3e2a', { opacity: 0.5 }); });
    R(L.gr, 560, 1010, X1 - 560, 700, wood); R(L.gr, 560, 1010, X1 - 560, 700, lin([[0, '#000', 0.15], [1, '#000', 0.7]])); R(L.gr, 560, 1004, X1 - 560, 12, '#6a4a30'); R(L.gr, 560, 1016, X1 - 560, 6, '#000', { opacity: 0.4 });
    for (const [x0, x1] of [[560, 640]]) { R(L.gr, x0, 1010, x1 - x0, 90, '#322c34'); R(L.gr, x0, 1010, x1 - x0, 6, '#5a5260'); }
    E(L.gr, -300, 1120, 900, 50, rad('#ff8a40', [[0, 0.3], [1, 0]]));
    const wall = $('g', {}, L.gr); R(wall, 640, 330, 1500, 680, '#1a120e'); R(wall, 640, 330, 1500, 24, '#07050a'); R(wall, 640, 990, 1500, 20, '#07050a');
    const panels = []; for (let k = 0; k < 6; k++) { const px = 700 + k * 230, pg = $('g', {}, wall), lit = [0.55, 0.9, 0.75, 0.4, 0.8, 0.6][k]; R(pg, px, 372, 214, 610, '#e8d4a0', { opacity: lit }); E(pg, px + 107, 700, 190, 330, rad('#ffc070', [[0, 0.5], [1, 0]])); for (let a = 0; a < 5; a++) R(pg, px, 372 + a * 122, 214, 5, '#2a1a10'); for (let a = 0; a < 3; a++) R(pg, px + a * 107, 372, 5, 610, '#2a1a10'); R(pg, px - 5, 366, 224, 12, '#1a0e08'); R(pg, px - 5, 976, 224, 12, '#1a0e08'); panels.push(pg); }
    o.shoji = panels;
    R(L.gr, 640, 330, 12, 700, '#120a06'); for (const px of [1000, 1460, 1920]) { R(L.gr, px, 200, 56, 840, '#24160e'); R(L.gr, px, 200, 12, 840, '#fff', { opacity: 0.04 }); R(L.gr, px + 44, 200, 12, 840, '#000', { opacity: 0.4 }); }
    R(L.gr, X0 + 1800, 190, 3900, 70, '#07050a'); PG(L.gr, [[560, 260], [2300, 260], [2500, 190], [560, 190]], '#07050a'); R(L.gr, 560, 255, 1900, 8, '#2a1a10');
    for (const gx of [800, 1280, 1740]) o.lan.push(lantern(L.gr, gx, 380, 1.0, '#ff7a3a'));
    // near: low rail + paper-lantern floor lamp glow; fg: occluders
    E(L.near, 1200, 1100, 900, 50, rad('#ffb870', [[0, 0.22], [1, 0]]));
    fgItems(L, cfg, [], '#0d0804', o);
    o.upd = (t, tr) => { const fk = tr('lantFlick', 1), wind = tr('wind', 1); o.lan.forEach((l, i) => { l.sw.setAttribute('transform', `rotate(${f2((2.4 + 1.2 * Math.sin(t * 0.5 + i)) * wind * Math.sin(t * 1.3 + l.ph * 3))} ${l.x} ${l.y0})`); l.glow.setAttribute('opacity', f2(clamp(1 - fk * 0.18 * (hash(Math.floor(t * 14) + i * 7.7) > 0.8 ? 1 : 0.2) - fk * 0.05 * Math.sin(t * 9 + i)))); });
      o.mist.forEach((m) => { m.e.setAttribute('cx', f2(m.x + 80 * Math.sin(t * 0.12 + m.ph))); m.e.setAttribute('opacity', f2(0.7 + 0.3 * Math.sin(t * 0.2 + m.ph))); });
      o.shoji.forEach((p, i) => p.setAttribute('opacity', f2(1 - fk * 0.1 * (hash(Math.floor(t * 12) * 1.3 + i) > 0.85 ? 1 : 0)))); };
    return o;
  }
  function buildClinic(cfg) {
    const L = mkLayers('clinic'), o = { key: 'clinic' }, r = mulberry(31);
    R(L.bg, X0, -1600, X1 - X0, 3200, lin([[0, '#050306'], [1, '#150c0c']]));
    R(L.far, X0, 200, X1 - X0, 820, lin([[0, '#1c1210'], [1, '#0e0806']])); for (let x = -1400; x < 2900; x += 140) R(L.far, x, 200, 5, 820, '#07040a', { opacity: 0.7 });
    // medicine chest (kusuri-dansu): grid of small drawers
    const ch = $('g', {}, L.far); R(ch, 80, 380, 620, 560, '#3a2416'); for (let a = 0; a < 6; a++) for (let b = 0; b < 8; b++) { R(ch, 94 + b * 74, 394 + a * 88, 66, 78, '#4a301c'); R(ch, 118 + b * 74, 418 + a * 88, 18, 6, '#c8a050'); R(ch, 94 + b * 74, 394 + a * 88, 66, 5, '#000', { opacity: 0.4 }); } R(ch, 80, 380, 620, 560, '#000', { opacity: 0.4 });
    // shelf with jars + scrolls
    R(L.far, 860, 520, 520, 14, '#4a2e1a'); R(L.far, 860, 700, 520, 14, '#4a2e1a'); for (const [x, y, c] of [[880, 520, '#7a4a2a'], [930, 520, '#cfc8b0'], [996, 520, '#6a7a58'], [1066, 520, '#7a4a2a'], [1130, 520, '#c8c0a8'], [1200, 520, '#4a5a68'], [900, 700, '#a8a090'], [980, 700, '#7a4a2a'], [1060, 700, '#6a7a58'], [1150, 700, '#c8c0a8'], [1260, 700, '#7a4a2a']]) { const h = 60 + (x % 5) * 8; E(L.far, x + 24, y - h / 2, 28, h / 2, c, { opacity: 0.85 }); R(L.far, x + 12, y - h - 8, 24, 10, '#1a0e08'); }
    const win = $('g', {}, L.far); E(win, 1640, 520, 190, 190, '#0a1226'); E(win, 1640, 520, 190, 190, 'none', { stroke: '#2a1a10', 'stroke-width': 16, fill: 'none' }); E(win, 1700, 480, 60, 60, '#e8eaff', { opacity: 0.8 }); E(win, 1640, 520, 260, 260, rad('#a8b8ff', [[0, 0.22], [1, 0]])); R(win, 1630, 330, 12, 380, '#2a1a10'); R(win, 1450, 514, 380, 12, '#2a1a10');
    // gr: tatami floor, futon, round surgical lamp, oil lamp
    R(L.gr, X0, 1000, X1 - X0, 900, pattern(gid('pt'), 200, 100, (p) => { R(p, 0, 0, 200, 100, '#5a5a3a'); R(p, 0, 0, 200, 4, '#1a1a0e'); R(p, 100, 0, 3, 100, '#1a1a0e', { opacity: 0.8 }); for (let k = 0; k < 6; k++) R(p, 0, 14 + k * 14, 200, 1.5, '#7a7a52', { opacity: 0.4 }); })); R(L.gr, X0, 1000, X1 - X0, 900, lin([[0, '#000', 0.25], [1, '#000', 0.75]])); R(L.gr, X0, 996, X1 - X0, 8, '#0a0604');
    R(L.gr, -260, 1036, 700, 70, '#2a2a3c'); R(L.gr, -260, 1036, 700, 12, '#c8c8d8', { opacity: 0.55 }); R(L.gr, -260, 1096, 700, 14, '#000', { opacity: 0.4 }); R(L.gr, -240, 1010, 160, 30, '#d8d4c8'); E(L.gr, 100, 1100, 520, 26, '#000', { opacity: 0.3 });
    o.cone = PG(L.gr, [[-20, 330], [220, 330], [520, 1040], [-320, 1040]], lin([[0, '#fff0c8', 0.5], [1, '#fff0c8', 0.05]]));
    o.pool = E(L.gr, 100, 1060, 420, 54, rad('#fff0c8', [[0, 0.6], [1, 0]])); o.wallg = E(L.gr, 100, 640, 640, 420, rad('#ffd890', [[0, 0.22], [1, 0]]));
    o.lamp = $('g', {}, L.gr); $('line', { x1: 100, y1: -200, x2: 100, y2: 250, stroke: '#0a0604', 'stroke-width': 5 }, o.lamp); E(o.lamp, 100, 310, 170, 70, '#2a2018'); E(o.lamp, 100, 316, 160, 62, '#ffe6a8'); E(o.lamp, 100, 322, 112, 34, '#fffbe8'); R(o.lamp, 76, 244, 48, 40, '#1a1008'); o.lampGlow = E(o.lamp, 100, 360, 360, 220, rad('#ffd890', [[0, 0.7], [0.5, 0.2], [1, 0]]));
    const an = $('g', {}, L.gr); R(an, 1180, 880, 120, 130, '#cbb890', { opacity: 0.35 }); R(an, 1176, 872, 128, 12, '#2a1a10'); R(an, 1176, 1002, 128, 12, '#2a1a10'); o.oil = E(an, 1240, 940, 160, 160, rad('#ff9a40', [[0, 0.55], [1, 0]])); E(an, 1240, 950, 16, 28, '#ffc060');
    // near: low tray table with jar (pomade) + silhouettes of instruments (empty here; props add jar)
    R(L.near, 900, 1060, 540, 22, '#2e1c10'); R(L.near, 920, 1080, 18, 90, '#1a0e08'); R(L.near, 1400, 1080, 18, 90, '#1a0e08'); R(L.near, 900, 1060, 540, 4, '#7a5430', { opacity: 0.8 });
    fgItems(L, cfg, [{ type: 'pillar', x: -430, w: 120 }], '#0a0604', o);
    o.upd = (t, tr) => { const sw = tr('lampSwing', 1), a = 3.2 * sw * Math.sin(t * 1.15); o.lamp.setAttribute('transform', `rotate(${f2(a)} 100 -200)`); const fl = 1 - 0.12 * (hash(Math.floor(t * 13) * 1.9) > 0.8 ? 1 : 0) - 0.04 * Math.sin(t * 8); o.lampGlow.setAttribute('opacity', f2(fl)); o.cone.setAttribute('opacity', f2(fl)); o.pool.setAttribute('opacity', f2(fl)); o.oil.setAttribute('opacity', f2(0.8 + 0.2 * Math.sin(t * 11) * Math.sin(t * 3.7))); };
    return o;
  }
  function buildClassroom(cfg) {
    const L = mkLayers('classroom-1979'), o = { key: 'classroom-1979', lamps: [] }, r = mulberry(41);
    R(L.bg, X0, -1600, X1 - X0, 3200, '#0a0e0c');
    R(L.far, X0, 150, X1 - X0, 880, lin([[0, '#5a6a5c'], [1, '#3a4a40']])); R(L.far, X0, 150, X1 - X0, 880, '#04080a', { opacity: 0.45 });
    for (let x = -1400; x < 2900; x += 130) R(L.far, x, 150, 3, 880, '#2a342c', { opacity: 0.6 }); R(L.far, X0, 700, X1 - X0, 10, '#1c241e'); R(L.far, X0, 300, X1 - X0, 8, '#1c241e');
    // blackboard + chalk scribbles + calendar + clock
    R(L.far, 480, 360, 760, 330, '#1c2a24'); R(L.far, 468, 348, 784, 14, '#6a4a2c'); R(L.far, 468, 688, 784, 14, '#6a4a2c'); for (let k = 0; k < 7; k++) R(L.far, 520 + (k * 83) % 600, 400 + k * 38, 120 + (k * 53) % 260, 4, '#d8d8cc', { opacity: 0.55 }); for (let k = 0; k < 5; k++) TX(L.far, 560 + k * 130, 450 + (k % 2) * 90, 60, '#d8d8cc', ['口', '女', '赤', '耳', '怖'][k], { opacity: 0.4 }); R(L.far, 560, 650, 400, 8, '#e8e8e0', { opacity: 0.5 });
    const ck = $('g', {}, L.far); E(ck, 1330, 400, 52, 52, '#e8e4d4'); E(ck, 1330, 400, 52, 52, 'none', { stroke: '#2a2a2a', 'stroke-width': 6, fill: 'none' }); $('line', { x1: 1330, y1: 400, x2: 1330, y2: 366, stroke: '#14161e', 'stroke-width': 4 }, ck); $('line', { x1: 1330, y1: 400, x2: 1354, y2: 410, stroke: '#14161e', 'stroke-width': 4 }, ck);
    const win = $('g', {}, L.far); for (let k = 0; k < 3; k++) { const wx = 1480 + k * 260; R(win, wx, 320, 230, 380, lin([[0, '#0a1020'], [1, '#1c2a46']])); R(win, wx, 320, 230, 380, 'none', { stroke: '#7a8a80', 'stroke-width': 8, fill: 'none' }); R(win, wx + 112, 320, 6, 380, '#7a8a80'); R(win, wx, 500, 230, 6, '#7a8a80'); }
    // door to the dark corridor (left)
    const dr = $('g', {}, L.gr); R(dr, -520, 240, 340, 780, '#020304'); E(dr, -350, 640, 120, 200, rad('#a8f0c8', [[0, 0.1], [1, 0]])); R(dr, -540, 230, 28, 800, '#7a8a80'); R(dr, -190, 230, 28, 800, '#7a8a80'); R(dr, -540, 222, 378, 28, '#7a8a80'); R(dr, -420, 120, 140, 70, '#0a2a18'); TX(dr, -350, 170, 38, '#7affb0', '非常口', {}); E(dr, -350, 150, 140, 70, rad('#3aff8a', [[0, 0.3], [1, 0]]));
    // floor + desks rows
    R(L.gr, X0, 1000, X1 - X0, 900, pattern(gid('pt'), 180, 70, (p) => { R(p, 0, 0, 180, 70, '#5a3e26'); R(p, 0, 0, 180, 3, '#1a0e08'); R(p, 90, 0, 3, 70, '#1a0e08', { opacity: 0.8 }); })); R(L.gr, X0, 1000, X1 - X0, 900, lin([[0, '#000', 0.15], [1, '#000', 0.7]])); R(L.gr, X0, 996, X1 - X0, 8, '#0a0604');
    for (const [x, y, s] of [[120, 940, 0.9], [520, 940, 0.9], [920, 940, 0.9], [1320, 940, 0.9], [1720, 940, 0.9], [320, 900, 0.78], [720, 900, 0.78], [1120, 900, 0.78], [1520, 900, 0.78]]) { const d = $('g', { transform: `translate(${x} ${y}) scale(${s})` }, L.gr); R(d, 0, 0, 220, 16, '#8a6a42'); R(d, 0, 0, 220, 5, '#c8a470', { opacity: 0.6 }); R(d, 12, 16, 8, 90, '#1a1410'); R(d, 200, 16, 8, 90, '#1a1410'); R(d, 20, 70, 180, 8, '#1a1410', { opacity: 0.6 }); R(d, 50, 60, 110, 70, '#2a1c12', { opacity: 0.0 }); R(d, 40, -78, 140, 10, '#8a6a42'); R(d, 40, -78, 8, 84, '#1a1410'); R(d, 172, -78, 8, 84, '#1a1410'); R(d, 30, 106, 160, 8, '#000', { opacity: 0.0 }); }
    // fluorescent tubes (flicker via lightFlick)
    for (let i = 0; i < 4; i++) { const x = 0 + i * 520, g = $('g', {}, L.gr); R(g, x - 4, 150, 8, 70, '#10161f'); R(g, x - 110, 214, 220, 18, '#2a3240'); const tube = R(g, x - 98, 220, 196, 8, '#e8f4ff'); const cone = PG(g, [[x - 98, 228], [x + 98, 228], [x + 360, 960], [x - 360, 960]], lin([[0, '#c8ecff', 0.26], [1, '#c8ecff', 0.0]])); const pool = E(g, x, 1000, 380, 40, rad('#c8ecff', [[0, 0.4], [1, 0]])); o.lamps.push({ tube, cone, pool, i }); }
    // near: front desk with the newspaper (insert prop can be added in the timeline)
    R(L.near, 1200, 1000, 700, 26, '#8a6a42'); R(L.near, 1200, 1000, 700, 8, '#d8b480', { opacity: 0.6 }); R(L.near, 1230, 1026, 16, 220, '#1a1410'); R(L.near, 1860, 1026, 16, 220, '#1a1410'); R(L.near, 1200, 1026, 700, 6, '#000', { opacity: 0.4 });
    fgItems(L, cfg, [], '#0a0e0c', o);
    o.upd = (t, tr) => { const fl = tr('lightFlick', 1); o.lamps.forEach((l, i) => { const bad = i === 1 ? 1 : i === 3 ? 0.5 : 0.08; const v = clamp(1 - fl * bad * (hash(Math.floor(t * 22) * 1.7 + i * 9.1) > 0.8 ? 0.85 : 0) - fl * bad * 0.06 * Math.sin(t * 95 + i)); l.cone.setAttribute('opacity', f2(v)); l.pool.setAttribute('opacity', f2(v)); l.tube.setAttribute('opacity', f2(0.3 + 0.7 * v)); }); };
    return o;
  }
  function buildExterior(mode) {   // 'gifu-street' (dusk shopping street), 'schoolyard' (afternoon yard), 'school-gate' (empty summer gate, orange sun)
    return (cfg) => {
      const key = mode, L = mkLayers(key), o = { key, sway: [] }, r = mulberry(51 + mode.length), SUM = mode === 'school-gate';
      const sky = SUM ? [[0, '#6a3a22'], [0.5, '#e08a3a'], [1, '#f6c068']] : mode === 'gifu-street' ? [[0, '#1a1830'], [0.45, '#7a4a58'], [1, '#e89a58']] : [[0, '#2a3a5a'], [0.5, '#8a8aa0'], [1, '#e8b890']];
      R(L.bg, X0, -1600, X1 - X0, 2700, lin(sky)); E(L.bg, 1200, 780, SUM ? 150 : 100, SUM ? 150 : 100, SUM ? '#fff0c0' : '#ffd0a0', { opacity: 0.9 }); E(L.bg, 1200, 780, 700, 500, rad(SUM ? '#ffd890' : '#ffb070', [[0, 0.5], [1, 0]]));
      const hz = $('g', { style: 'filter:blur(2px)' }, L.bg); for (let x = X0; x < X1; x += 100 + r() * 100) { const h = 90 + r() * 260; R(hz, x, 960 - h, 80 + r() * 100, h, SUM ? '#2a1a14' : '#1c1a2a'); }
      if (mode === 'gifu-street') {
        for (let x = -1400; x < 2900; x += 360) { const h = 300 + (x % 7) * 20, g = $('g', {}, L.far); R(g, x, 980 - h, 340, h, '#241c26'); R(g, x, 980 - h, 340, 14, '#0e0a12'); for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) R(g, x + 24 + b * 100, 980 - h + 40 + a * 90, 70, 56, r() < 0.5 ? '#ffd890' : '#10101c', { opacity: 0.9 }); R(g, x + 20, 900, 300, 80, '#e8dcc0', { opacity: 0.85 }); TX(g, x + 170, 955, 54, '#2a1a14', ['薬', '食堂', '酒', '本', '喫茶'][Math.abs(Math.round(x / 360)) % 5], {}); R(g, x + 20, 900, 300, 80, '#000', { opacity: 0.25 }); }
        for (let x = -1200; x < 2900; x += 640) { R(L.gr, x, 300, 18, 720, '#120e14'); R(L.gr, x - 90, 340, 200, 8, '#120e14'); for (const dy of [0, 36]) $('path', { d: `M${x - 90} ${344 + dy} Q${x + 270} ${380 + dy} ${x + 550} ${344 + dy}`, stroke: '#140f16', 'stroke-width': 2.5, fill: 'none' }, L.gr); }
        const vm = $('g', {}, L.gr); R(vm, 1500, 780, 150, 230, '#d8d8e0'); R(vm, 1512, 794, 126, 120, '#a8e0ff', { opacity: 0.9 }); E(vm, 1575, 880, 260, 220, rad('#a8e0ff', [[0, 0.3], [1, 0]]));
      } else if (mode === 'schoolyard') {
        const sb = $('g', {}, L.far); R(sb, -1000, 380, 2900, 620, '#8a8070'); R(sb, -1000, 380, 2900, 620, '#1a1226', { opacity: 0.35 }); R(sb, -1000, 360, 2900, 28, '#4a4234'); for (let a = 0; a < 3; a++) for (let b = 0; b < 16; b++) { R(sb, -940 + b * 180, 430 + a * 180, 110, 120, '#1a2236'); R(sb, -940 + b * 180, 430 + a * 180, 110, 120, 'none', { stroke: '#c8c0a8', 'stroke-width': 5, fill: 'none' }); R(sb, -886 + b * 180, 430 + a * 180, 4, 120, '#c8c0a8'); if ((a * 7 + b) % 5 === 0) R(sb, -934 + b * 180, 436 + a * 180, 98, 108, '#ffd890', { opacity: 0.4 }); }
        for (let x = -1200; x < 2900; x += 28) R(L.gr, x, 870, 3, 140, '#20202a'); R(L.gr, X0, 870, X1 - X0, 4, '#20202a'); R(L.gr, X0, 930, X1 - X0, 4, '#20202a');
        const tr = $('g', {}, L.gr); R(tr, 1700, 350, 36, 660, '#1a1210'); E(tr, 1718, 330, 260, 200, '#1c241a'); E(tr, 1640, 400, 160, 120, '#222c1e'); o.sway.push(tr);
      } else {
        R(L.far, X0, 780, X1 - X0, 240, '#2a1c14', { opacity: 0.9 }); const tr = $('g', {}, L.far); R(tr, 1500, 260, 44, 760, '#1a100c'); E(tr, 1522, 250, 340, 240, '#24301a'); E(tr, 1380, 330, 200, 140, '#2c3a20'); E(tr, 1660, 330, 190, 150, '#2c3a20'); o.sway.push(tr);
        for (let x = -1200; x < 2900; x += 38) R(L.gr, x, 840, 4, 170, '#1a1a22'); R(L.gr, X0, 840, X1 - X0, 5, '#1a1a22');
        for (const px of [120, 660]) { R(L.gr, px, 560, 90, 450, '#8a8478'); R(L.gr, px, 560, 90, 450, '#000', { opacity: 0.25 }); R(L.gr, px - 10, 540, 110, 30, '#6a645a'); R(L.gr, px + 70, 560, 20, 450, '#000', { opacity: 0.3 }); }
        R(L.gr, 210, 640, 450, 10, '#2a2a30'); R(L.gr, 210, 880, 450, 10, '#2a2a30'); for (let k = 0; k < 14; k++) R(L.gr, 224 + k * 32, 640, 6, 250, '#2a2a30'); for (let k = 0; k < 4; k++) E(L.gr, 436 + k * 4, 770 + k * 8, 18, 12, 'none', { stroke: '#8a8478', 'stroke-width': 4, fill: 'none' });
        TX(L.gr, 100, 1040, 40, '#000', '', {});
      }
      R(L.gr, X0, 1000, X1 - X0, 900, lin(SUM ? [[0, '#6a5a44'], [1, '#2a2218']] : mode === 'gifu-street' ? [[0, '#2a2630'], [1, '#0e0c12']] : [[0, '#7a6a52'], [1, '#2a2218']])); R(L.gr, X0, 996, X1 - X0, 8, '#0a0808', { opacity: 0.6 });
      if (mode === 'gifu-street') for (let x = -1400; x < 2900; x += 160) R(L.gr, x, 1210, 90, 12, '#d8d4c0', { opacity: 0.35 });
      E(L.gr, 900, 1080, 800, 60, rad(SUM ? '#ffd890' : '#ffb070', [[0, 0.25], [1, 0]]));
      o.dust = [0, 1, 2, 3, 4, 5].map((i) => ({ e: E(L.fg, 200 + i * 300, 900, 4, 4, SUM ? '#ffe8b0' : '#e8d8c0', { opacity: 0.5 }), x: 200 + i * 300, ph: i * 0.43 }));
      fgItems(L, cfg, [], '#0a0808', o);
      o.upd = (t, tr) => { o.sway.forEach((g) => g.setAttribute('transform', `rotate(${f2(0.7 * Math.sin(t * 0.8))} 1520 900)`)); o.dust.forEach((d) => { const q = (t * 0.12 + d.ph) % 1; d.e.setAttribute('cx', f2(d.x + 120 * Math.sin(q * 6.28 + d.ph * 5))); d.e.setAttribute('cy', f2(1000 - q * 460)); d.e.setAttribute('opacity', f2(Math.sin(q * Math.PI) * 0.55)); }); };
      return o;
    };
  }
  // ----------------------------------------------------------------------------------------------- ep apollo-plague sets
  // 'chryse-shore'  (sea, dusk -> dawn: track `dawn` 0..1; sun low right at dusk, low LEFT at dawn; black ships on the horizon, foam, gulls, big empty sky)
  // 'camp-red'      (Achaean camp at night: beached black hulls, hide tents, 3 camp fires; tracks `flick`, `plague` 0..1 = sickly green wash)
  // 'temple-chryse' (Apollo Smintheus' temple: fluted columns, niche, torches; tracks `flick`, `dim`)
  // 'apollo-hill'   (dark hill, crest at the right where the god sits; moon, ridge layers, camp lights below; track `sick` 0..1 = sky/haze turns toxic green)
  const lerpC = (a, b, k) => mixc(a, b, clamp(k));
  function buildShore(cfg) {
    const L = mkLayers('chryse-shore'), o = { key: 'chryse-shore' }, r = mulberry(77), HZ = 880, H0 = -1600, HH = 2560, stp = (y) => (y - H0) / HH;
    R(L.bg, X0, H0, X1 - X0, HH, lin([[0, '#0b0818'], [stp(300), '#241434'], [stp(640), '#6a3048'], [stp(810), '#d8744e'], [stp(HZ), '#f4b070'], [1, '#f4b070']]));
    o.skyD = R(L.bg, X0, H0, X1 - X0, HH, lin([[0, '#1e2c52'], [stp(300), '#4a5a88'], [stp(640), '#b08a98'], [stp(810), '#f2c492'], [stp(HZ), '#ffe6b4'], [1, '#ffe6b4']]), { opacity: 0 });
    o.stars = Array.from({ length: 46 }, (_, i) => E(L.bg, X0 + r() * (X1 - X0), -400 + r() * 900, 1.6 + 1.6 * r(), 1.6 + 1.6 * r(), '#fff6e0'));
    o.sunG = $('g', {}, L.bg); o.sunGl = E(o.sunG, 0, 0, 520, 360, rad('#ff9a50', [[0, 0.8], [0.4, 0.3], [1, 0]])); o.sunD = E(o.sunG, 0, 0, 74, 74, '#ff9a50'); o.sunD2 = E(o.sunG, -10, -8, 50, 50, '#ffd090', { opacity: 0.6 });
    o.cl = [[120, 560, 520, 18], [760, 480, 640, 22], [1180, 640, 420, 14], [-260, 700, 600, 16], [520, 740, 380, 12], [1500, 560, 520, 18]].map(([x, y, w, h]) => ({ e: E(L.bg, x, y, w, h, '#6a3a52', { opacity: 0.8 }), e2: E(L.bg, x + w * 0.1, y + h * 0.9, w * 0.8, h * 0.5, '#2a1a30', { opacity: 0.5 }) }));
    // far: headland (left), sea, black ships on the horizon, sun path, gulls
    PG(L.far, [[-700, HZ + 6], [-640, 790], [-540, 720], [-420, 690], [-300, 730], [-200, 790], [-60, 840], [60, HZ + 6]], '#0e0a18'); PG(L.far, [[-700, HZ + 6], [-640, 790], [-540, 720], [-500, 740], [-560, 820], [-640, HZ + 6]], '#2a2038', { opacity: 0.7 });
    o.sea = R(L.far, X0, HZ, X1 - X0, 150, lin([[0, '#c88a6a'], [0.12, '#4a3a58'], [0.6, '#1a1a34'], [1, '#0a0a1a']]));
    o.seaD = R(L.far, X0, HZ, X1 - X0, 150, lin([[0, '#ffe0a8'], [0.12, '#8a8aa8'], [0.6, '#3c4a68'], [1, '#26324e']]), { opacity: 0 });
    o.path = PG(L.far, [[-90, HZ], [90, HZ], [260, HZ + 150], [-260, HZ + 150]], lin([[0, '#ffc080', 0.9], [1, '#ffc080', 0]])); o.path2 = $('g', {}, L.far);
    PG(L.far, [[560, HZ + 6], [700, 782], [860, 704], [1000, 656], [1200, 636], [1500, 700], [1760, HZ + 6]], '#0c0816'); PG(L.far, [[700, 782], [860, 704], [1000, 656], [960, 720], [840, 790]], '#241a34', { opacity: 0.6 });
    o.god = $('g', {}, L.far); PG(o.god, [[1000, 654], [1006, 636], [1012, 654]], '#05030a'); E(o.god, 1006, 632, 4, 4.5, '#05030a'); PG(o.god, [[1016, 628], [1020, 640], [1018, 654], [1014, 654]], '#05030a'); E(o.god, 1006, 646, 30, 22, rad('#bfeedd', [[0, 0.45], [1, 0]]));
    for (const [x, s] of [[300, 1], [470, 0.7], [640, 0.9], [830, 0.55]]) { const g = $('g', { transform: `translate(${x} ${HZ + 2}) scale(${s})` }, L.far); PG(g, [[-70, -14], [60, -14], [96, -34], [70, 6], [-60, 6], [-86, -10]], '#0a0812'); R(g, -4, -86, 4, 74, '#0a0812'); PG(g, [[-60, -80], [50, -80], [44, -62], [-54, -62]], '#150f1e'); PG(g, [[-74, -22], [-86, -50], [-66, -32]], '#0a0812'); }
    o.birds = Array.from({ length: 7 }, (_, i) => ({ g: $('polyline', { fill: 'none', stroke: '#140c1c', 'stroke-width': 3, 'stroke-linecap': 'round' }, L.far), y: 430 + 120 * r(), sp: 14 + 10 * r(), ph: r() * 6.28, x0: X0 + r() * 4500, s: 0.8 + r() }));
    // gr: beach (dusk dark, dawn warm), wet sand, foam waves, driftwood, pebbles
    R(L.gr, X0, 1000, X1 - X0, 1000, lin([[0, '#4c3a46'], [0.2, '#32242e'], [1, '#120c14']])); o.sandD = R(L.gr, X0, 1000, X1 - X0, 1000, lin([[0, '#d6b690'], [0.2, '#a88a6c'], [1, '#4a3a30']]), { opacity: 0 });
    o.wet = R(L.gr, X0, 986, X1 - X0, 70, lin([[0, '#8a6a7a', 0.0], [0.25, '#8a6a7a', 0.6], [1, '#2a1c26', 0.0]]));
    o.foam = [0, 1, 2].map((i) => PG(L.gr, [[0, 0], [1, 0], [1, 1]], '#f4eaf0', { opacity: 0.5 - i * 0.12 }));
    for (let i = 0; i < 90; i++) E(L.gr, X0 + r() * (X1 - X0), 1060 + r() * 700, 3 + 7 * r(), 2 + 3 * r(), r() > 0.5 ? '#2a1e26' : '#6a5460', { opacity: 0.5 });
    PG(L.gr, [[-380, 1120], [-120, 1104], [-60, 1112], [-380, 1134]], '#1a1018'); PG(L.gr, [[-300, 1110], [-250, 1070], [-244, 1076], [-290, 1112]], '#1a1018');
    o.mist = Array.from({ length: 6 }, (_, i) => ({ e: E(L.near, 0, HZ + 120 + i * 90, 700 + 200 * r(), 46, rad('#c8b8d8', [[0, 0.3], [1, 0]])), sp: 6 + 5 * r(), x0: r() * 3000 }));
    PG(L.near, [[X0, 1900], [X0, 1600], [-1100, 1560], [-800, 1700], [-500, 1900]], '#0a0610'); PG(L.near, [[X1, 1900], [X1, 1620], [1900, 1580], [1500, 1760], [1200, 1900]], '#0a0610');
    o.upd = (t, tr) => {
      const k = clamp(tr('dawn', 0)), lc = (a, b) => lerpC(a, b, k); o.skyD.setAttribute('opacity', f2(k)); o.seaD.setAttribute('opacity', f2(k)); o.sandD.setAttribute('opacity', f2(k));
      o.stars.forEach((e, i) => e.setAttribute('opacity', f2((1 - k) * (0.35 + 0.35 * Math.sin(t * 1.5 + i)) * (e.cy.baseVal.value < 400 ? 1 : 0.4))));
      const sx = lerp(900, 150, k), sy = HZ - 6 - 30 * k, sr = lerp(1, 0.9, k); o.sunG.setAttribute('transform', `translate(${f2(sx)} ${f2(sy)})`); o.sunD.setAttribute('fill', lc('#ff8a46', '#ffe8a0')); o.sunD2.setAttribute('fill', lc('#ffc47a', '#fffbe0')); o.sunGl.setAttribute('opacity', f2(0.9 + 0.1 * Math.sin(t * 0.8)));
      o.path.setAttribute('points', [[sx - 70, HZ], [sx + 70, HZ], [sx + 240 + 200 * Math.sin(t * 0.6), HZ + 150], [sx - 240, HZ + 150]].map((q) => f2(q[0]) + ',' + f2(q[1])).join(' ')); o.path.setAttribute('opacity', f2(0.75 + 0.25 * Math.sin(t * 1.9)));
      o.cl.forEach((c, i) => { c.e.setAttribute('fill', lc('#6a3a52', '#f0b4a4')); c.e2.setAttribute('fill', lc('#2a1a30', '#a07088')); const dx = 8 * Math.sin(t * 0.07 + i); c.e.setAttribute('transform', `translate(${f2(dx)} 0)`); c.e2.setAttribute('transform', `translate(${f2(dx)} 0)`); });
      o.birds.forEach((b) => { const x = X0 + ((b.x0 + t * b.sp * 4) % 4500), y = b.y + 14 * Math.sin(t * 0.8 + b.ph), w = 16 * b.s, fl = Math.sin(t * 6 + b.ph) * 9 * b.s; b.g.setAttribute('points', `${f2(x - w)},${f2(y - fl)} ${f2(x)},${f2(y)} ${f2(x + w)},${f2(y - fl)}`); b.g.setAttribute('opacity', f2(0.85 - 0.3 * k)); });
      o.foam.forEach((e, i) => { const pts = [], base = 1000 + i * 22 + 9 * Math.sin(t * 0.5 + i * 2), sw = 14 * Math.sin(t * 0.7 + i); for (let x = X0; x <= X1; x += 80) pts.push([x, base + 7 * Math.sin(x * 0.012 + t * 0.9 + i * 2) + sw + 4 * Math.sin(x * 0.04 + t * 1.6)]); const back = pts.slice().reverse().map((q) => [q[0], q[1] - 8 - 6 * i]); e.setAttribute('points', pts.concat(back).map((q) => f2(q[0]) + ',' + f2(q[1])).join(' ')); });
      o.god.setAttribute('opacity', f2(clamp(tr('god', 0)))); o.wet.setAttribute('opacity', f2(0.9)); o.mist.forEach((m) => { m.e.setAttribute('cx', f2(X0 + ((m.x0 + t * m.sp) % 4500))); m.e.setAttribute('opacity', f2(0.9)); });
    };
    return o;
  }
  function buildCamp(cfg) {
    const L = mkLayers('camp-red'), o = { key: 'camp-red' }, r = mulberry(91), HZ = 880, H0 = -1600, HH = 2560, stp = (y) => (y - H0) / HH;
    R(L.bg, X0, H0, X1 - X0, HH, lin([[0, '#06040a'], [stp(400), '#160a14'], [stp(740), '#5a1c1a'], [stp(HZ), '#b04a22'], [1, '#b04a22']]));
    o.stars = Array.from({ length: 30 }, (_, i) => E(L.bg, X0 + r() * (X1 - X0), -300 + r() * 700, 1.4 + 1.4 * r(), 1.4 + 1.4 * r(), '#e8d8d0'));
    o.smk = Array.from({ length: 7 }, (_, i) => E(L.bg, X0 + r() * (X1 - X0), 300 + r() * 420, 380 + 260 * r(), 70 + 50 * r(), '#4a2a30', { opacity: 0.55 }));
    // far: hill (apollo's) at the right, beached hulls, sea glint
    PG(L.far, [[560, HZ + 40], [700, 700], [820, 600], [940, 566], [1080, 590], [1260, 640], [1500, 720], [1700, HZ + 40]], '#0a0610'); PG(L.far, [[700, 700], [820, 600], [940, 566], [900, 640], [800, 700], [760, 780]], '#201428', { opacity: 0.6 });
    o.hillGl = E(L.far, 960, 560, 260, 150, rad('#bff0d8', [[0, 0.5], [0.5, 0.15], [1, 0]]));
    R(L.far, X0, HZ - 10, 1500, 140, lin([[0, '#2a1020'], [1, '#0a0610']]));
    for (const [x, s] of [[-420, 2.2], [-60, 2.6], [340, 2.0]]) { const g = $('g', { transform: `translate(${x} ${HZ + 70}) scale(${s})` }, L.far); PG(g, [[-130, -30], [120, -30], [190, -78], [130, 14], [-120, 14], [-170, -20]], '#05030a'); PG(g, [[-130, -30], [120, -30], [190, -78], [186, -70], [118, -24], [-130, -24]], '#e0502a', { opacity: 0.8 }); R(g, -6, -190, 7, 170, '#0c0710'); PG(g, [[-130, -190], [110, -190], [104, -170], [-124, -170]], '#150c14'); PG(g, [[-140, -34], [-170, -100], [-128, -60]], '#0c0710'); for (let i = 0; i < 9; i++) E(g, -100 + i * 24, -30, 11, 11, i % 2 ? '#6a2018' : '#8a6a34'); }
    // gr: ground, tents, fires
    R(L.gr, X0, 990, X1 - X0, 1000, lin([[0, '#3a1a1a'], [0.15, '#241014'], [1, '#0c060a']]));
    o.tents = [[520, 1.0], [900, 1.25], [1320, 0.95], [-120, 1.1]].map(([x, s], i) => { const g = $('g', { transform: `translate(${x} 1010) scale(${s})` }, L.gr); PG(g, [[-196, 4], [-22, -256], [22, -256], [196, 4]], '#7a3a2c'); PG(g, [[-190, 0], [-20, -250], [20, -250], [190, 0]], '#0e0608'); PG(g, [[-190, 0], [-20, -250], [-6, -250], [-60, 0]], '#4a2028', { opacity: 0.8 }); PG(g, [[20, -250], [190, 0], [120, 0], [10, -200]], '#0c0608', { opacity: 0.7 }); PG(g, [[-60, 0], [-6, -250], [20, -250], [60, 0]], '#0a0508', { opacity: 0.9 }); R(g, -4, -290, 8, 60, '#3a2418'); PG(g, [[-190, 0], [-250, 10], [-190, 4]], '#201014'); for (const sx of [-230, 230]) { R(g, sx - 3, -40, 6, 50, '#3a2418'); $('line', { x1: sx, y1: -34, x2: sx > 0 ? 150 : -150, y2: -150, stroke: '#2a1a14', 'stroke-width': 3 }, g); } return g; });
    o.fires = [[300, 1.0], [760, 1.3], [1150, 1.0]].map(([x, s], i) => { const gl = E(L.gr, x, 1040, 460 * s, 300 * s, rad('#ff8a38', [[0, 0.95], [0.4, 0.4], [1, 0]])), g = $('g', { transform: `translate(${x} 1060) scale(${s})` }, L.gr); for (let k = 0; k < 5; k++) { const a = -0.6 + k * 0.3; PG(g, [[Math.sin(a) * 50 - 8, 6], [Math.sin(a) * 50 + 8, 6], [Math.sin(a) * 10 + 6, -22], [Math.sin(a) * 10 - 6, -22]], '#1a0c08'); } const f1 = $('polygon', { fill: '#ff6a1e' }, g), f2e = $('polygon', { fill: '#ffc24a' }, g), f3 = $('polygon', { fill: '#fff0b0' }, g); return { gl, f1, f2e, f3, s, x, ph: i * 2.1 }; });
    for (let i = 0; i < 14; i++) E(L.gr, X0 + r() * (X1 - X0), 1080 + r() * 700, 3 + 8 * r(), 2 + 3 * r(), '#1a0c10', { opacity: 0.6 });
    o.glow = E(L.gr, 540, 1060, 1500, 260, rad('#ff5a20', [[0, 0.25], [1, 0]]));
    o.em = Array.from({ length: 30 }, (_, i) => ({ e: $('circle', { r: 2 + (i % 3), fill: '#ffb04a' }, L.near), x: X0 + r() * (X1 - X0), ph: r(), sp: 0.1 + 0.15 * r() }));
    for (const x of [-300, 640, 1380]) { R(L.near, x, 960, 8, 150, '#150a0c'); PG(L.near, [[x - 4, 960], [x + 4, 960], [x, 920]], '#8a7a70'); }
    o.wash = R(L.near, X0, H0, X1 - X0, 4400, '#7af0b0', { opacity: 0, 'pointer-events': 'none' });
    o.fog = [0, 1, 2, 3].map((i) => ({ e: E(L.near, 0, 1010 + i * 80, 800, 60, rad('#7af0b0', [[0, 0.45], [1, 0]])), sp: 14 + 6 * i, x0: i * 900 }));
    o.upd = (t, tr) => {
      const fl = tr('flick', 1), pl = clamp(tr('plague', 0)); o.wash.setAttribute('opacity', f2(pl * 0.16)); o.hillGl.setAttribute('opacity', f2(0.25 + 0.75 * pl)); o.stars.forEach((e, i) => e.setAttribute('opacity', f2(0.3 + 0.3 * Math.sin(t * 1.4 + i))));
      o.fires.forEach((F) => { const q = 1 + 0.2 * Math.sin(t * 13 + F.ph) + 0.12 * Math.sin(t * 23 + F.ph), w = 40 * fl, h = 120 * q * fl, fp = (w, h, sw) => [[-w, 8], [-w * 0.7, -h * 0.4], [-w * 0.2 + sw, -h * 0.8], [sw * 1.4, -h], [w * 0.3 + sw, -h * 0.65], [w * 0.8, -h * 0.35], [w, 8]].map((p) => f2(p[0]) + ',' + f2(p[1])).join(' '); F.f1.setAttribute('points', fp(w, h, 7 * Math.sin(t * 8 + F.ph))); F.f2e.setAttribute('points', fp(w * 0.65, h * 0.72, 5 * Math.sin(t * 10 + F.ph))); F.f3.setAttribute('points', fp(w * 0.3, h * 0.4, 3 * Math.sin(t * 12 + F.ph))); F.gl.setAttribute('opacity', f2(fl * (0.8 + 0.2 * Math.sin(t * 17 + F.ph) * Math.sin(t * 9)))); });
      o.glow.setAttribute('opacity', f2(fl * (0.85 + 0.15 * Math.sin(t * 11)))); o.em.forEach((m) => { const q = (t * m.sp + m.ph) % 1; m.e.setAttribute('cx', f2(m.x + 30 * Math.sin(t + m.ph * 9))); m.e.setAttribute('cy', f2(1060 - q * 900)); m.e.setAttribute('opacity', f2(Math.sin(q * Math.PI) * 0.8 * fl)); });
      o.fog.forEach((m) => { m.e.setAttribute('cx', f2(X0 + ((m.x0 + t * m.sp) % 4500))); m.e.setAttribute('opacity', f2(0.25 + 0.75 * pl)); });
    };
    return o;
  }
  function buildTemple(cfg) {
    const L = mkLayers('temple-chryse'), o = { key: 'temple-chryse' }, r = mulberry(53);
    R(L.bg, X0, -1600, X1 - X0, 3600, lin([[0, '#07060c'], [0.5, '#14101a'], [1, '#1c1620']]));
    R(L.far, X0, 160, X1 - X0, 880, lin([[0, '#1e1a26'], [1, '#2a2230']]));
    for (let y = 200; y < 1000; y += 70) { R(L.far, X0, y, X1 - X0, 3, '#0a080e', { opacity: 0.7 }); for (let x = X0 + ((y / 70) % 2) * 120; x < X1; x += 240) R(L.far, x, y, 3, 70, '#0a080e', { opacity: 0.6 }); }
    R(L.far, X0, 150, X1 - X0, 56, '#2e2634'); for (let x = X0; x < X1; x += 130) { R(L.far, x + 14, 160, 62, 40, '#16121c'); for (const k of [0, 1, 2]) R(L.far, x + 20 + k * 20, 160, 8, 40, '#2e2634'); R(L.far, x + 82, 160, 34, 40, '#201a26'); }
    R(L.far, X0, 206, X1 - X0, 10, '#0a080e', { opacity: 0.7 });
    // niche (alcove) behind the statue
    PG(L.far, [[300, 1000], [300, 520], [330, 400], [440, 330], [540, 310], [640, 330], [750, 400], [780, 520], [780, 1000]], '#0a0810'); o.nicheG = E(L.far, 540, 700, 330, 470, rad('#ffb060', [[0, 0.4], [0.6, 0.14], [1, 0]])); PG(L.far, [[300, 1000], [300, 520], [330, 400], [440, 330], [540, 310], [640, 330], [750, 400], [780, 520], [780, 1000], [800, 1000], [800, 510], [766, 384], [650, 306], [540, 286], [430, 306], [314, 384], [280, 510], [280, 1000]], '#3a3040');
    const col = (g, x, w, h, c0, sh) => { R(g, x - w / 2, 1000 - h, w, h, c0); for (let k = -3; k <= 3; k++) R(g, x + k * w / 7 - 3, 1000 - h + 16, 6, h - 30, '#000', { opacity: 0.22 }); R(g, x - w / 2, 1000 - h, w * 0.18, h, '#fff', { opacity: 0.05 }); R(g, x + w * 0.2, 1000 - h, w * 0.3, h, '#000', { opacity: sh }); R(g, x - w / 2 - 16, 1000 - h - 30, w + 32, 34, c0); R(g, x - w / 2 - 28, 1000 - h - 52, w + 56, 24, c0); R(g, x - w / 2 - 10, 984, w + 20, 22, c0); };
    for (const x of [60, 1020]) col(L.far, x, 130, 800, '#463c4e', 0.4);
    // torches on brackets
    o.torch = [170, 910].map((x, i) => { const g = $('g', {}, L.far); R(g, x - 4, 560, 8, 150, '#1a1218'); PG(g, [[x - 28, 548], [x + 28, 548], [x + 16, 596], [x - 16, 596]], '#4a3420'); const gl = E(g, x, 480, 330, 300, rad('#ff9a40', [[0, 0.7], [0.4, 0.25], [1, 0]])), a = $('polygon', { fill: '#ff6a1e' }, g), b = $('polygon', { fill: '#ffc24a' }, g), c = $('polygon', { fill: '#fff0b0' }, g); return { gl, a, b, c, x, i }; });
    // gr: floor with tiles + steps to the niche + warm reflection
    R(L.gr, X0, 1000, X1 - X0, 900, lin([[0, '#2a2230'], [0.3, '#1a141e'], [1, '#0a080e']])); for (let i = 0; i < 12; i++) { const y = 1000 + i * i * 6 + i * 20; R(L.gr, X0, y, X1 - X0, 3, '#000', { opacity: 0.5 }); } for (let x = X0; x < X1; x += 190) PG(L.gr, [[x, 1000], [x + 4, 1000], [540 + (x - 540) * 2.6 + 6, 1900], [540 + (x - 540) * 2.6, 1900]], '#000', { opacity: 0.4 });
    R(L.gr, 260, 990, 560, 26, '#4a4050'); R(L.gr, 290, 1016, 500, 22, '#3a3040'); R(L.gr, 260, 990, 560, 4, '#fff', { opacity: 0.08 });
    o.pool = E(L.gr, 540, 1090, 520, 60, rad('#ffb060', [[0, 0.45], [1, 0]]));
    for (const x of [-60, 1140]) { const g = $('g', {}, L.gr); PG(g, [[x - 28, 1050], [x + 28, 1050], [x + 18, 1010], [x - 18, 1010]], '#2a2028'); R(g, x - 5, 1050, 10, 40, '#1a1218'); PG(g, [[x - 34, 1090], [x + 34, 1090], [x + 5, 1090 - 4], [x - 5, 1086]], '#1a1218'); }
    o.bw = [[430, 1130], [660, 1150]].map(([x, y]) => { E(L.gr, x, y, 46, 12, '#3a2e24'); E(L.gr, x, y - 4, 40, 8, '#6a4a2a'); return E(L.gr, x, y - 6, 26, 5, '#ff9a40', { opacity: 0.6 }); });
    col(L.fg, -340, 170, 1500, '#16101c', 0.5); col(L.fg, 1420, 170, 1500, '#16101c', 0.5);
    o.dust = Array.from({ length: 24 }, (_, i) => ({ e: $('circle', { r: 2 + (i % 3), fill: '#ffd8a0' }, L.near), x: -200 + r() * 1500, ph: r(), sp: 0.04 + 0.08 * r() }));
    o.upd = (t, tr) => {
      const fl = tr('flick', 1) * tr('dim', 1);
      o.torch.forEach((T) => { const q = 1 + 0.22 * Math.sin(t * 14 + T.i * 2) + 0.12 * Math.sin(t * 27 + T.i), fp = (w, h, sw) => [[-w, 0], [-w * 0.7, -h * 0.4], [-w * 0.2 + sw, -h * 0.8], [sw * 1.4, -h], [w * 0.3 + sw, -h * 0.65], [w * 0.8, -h * 0.35], [w, 0]].map((p) => f2(T.x + p[0]) + ',' + f2(548 + p[1])).join(' '); T.a.setAttribute('points', fp(26, 100 * q, 6 * Math.sin(t * 8 + T.i))); T.b.setAttribute('points', fp(17, 70 * q, 4 * Math.sin(t * 10 + T.i))); T.c.setAttribute('points', fp(8, 38 * q, 2 * Math.sin(t * 12))); T.gl.setAttribute('opacity', f2(fl * (0.8 + 0.2 * Math.sin(t * 17 + T.i) * Math.sin(t * 9)))); [T.a, T.b, T.c].forEach((e) => e.setAttribute('opacity', f2(Math.min(1, fl * 1.4)))); });
      o.nicheG.setAttribute('opacity', f2(fl * (0.8 + 0.2 * Math.sin(t * 11)))); o.pool.setAttribute('opacity', f2(fl * (0.85 + 0.15 * Math.sin(t * 13)))); o.bw.forEach((e) => e.setAttribute('opacity', f2(0.5 * fl)));
      o.dust.forEach((m) => { const q = (t * m.sp + m.ph) % 1; m.e.setAttribute('cx', f2(m.x + 40 * Math.sin(q * 6 + m.ph * 9))); m.e.setAttribute('cy', f2(1100 - q * 700)); m.e.setAttribute('opacity', f2(Math.sin(q * Math.PI) * 0.5 * fl)); });
    };
    return o;
  }
  function buildHill(cfg) {
    const L = mkLayers('apollo-hill'), o = { key: 'apollo-hill' }, r = mulberry(29), HZ = 880, H0 = -1600, HH = 2560, stp = (y) => (y - H0) / HH;
    R(L.bg, X0, H0, X1 - X0, HH, lin([[0, '#04040e'], [stp(320), '#0e1030'], [stp(700), '#1c1a44'], [stp(HZ), '#3a2c58'], [1, '#3a2c58']]));
    o.sk = R(L.bg, X0, H0, X1 - X0, HH, lin([[0, '#06100e'], [stp(320), '#12261e'], [stp(700), '#2a4a38'], [stp(HZ), '#6a8a6a'], [1, '#6a8a6a']]), { opacity: 0 });
    o.stars = Array.from({ length: 70 }, (_, i) => E(L.bg, X0 + r() * (X1 - X0), -500 + r() * 1100, 1.2 + 1.8 * r(), 1.2 + 1.8 * r(), '#f0f4ff'));
    o.moon = $('g', {}, L.bg); E(o.moon, 250, 380, 380, 380, rad('#a8c0ff', [[0, 0.5], [0.4, 0.16], [1, 0]])); E(o.moon, 250, 380, 92, 92, '#e6eeff'); E(o.moon, 226, 360, 22, 20, '#c0ccec', { opacity: 0.7 }); E(o.moon, 282, 404, 16, 14, '#c0ccec', { opacity: 0.6 }); E(o.moon, 270, 340, 11, 11, '#c0ccec', { opacity: 0.5 });
    const ridge = (g, y0, amp, col, seed, op) => { const pts = [[X0, HZ + 160]]; for (let x = X0; x <= X1; x += 70) pts.push([x, y0 - amp * (0.5 + 0.5 * Math.sin(x * 0.0031 + seed) * Math.cos(x * 0.0013 + seed * 2.1)) - amp * 0.3 * Math.sin(x * 0.0097 + seed * 3)]); pts.push([X1, HZ + 160]); return PG(g, pts, col, { opacity: op }); };
    ridge(L.far, HZ - 30, 260, '#1a1c42', 1.1, 0.9); ridge(L.far, HZ + 10, 190, '#12122e', 3.3, 1);
    o.lights = Array.from({ length: 14 }, (_, i) => E(L.far, -100 + i * 120 + 30 * r(), HZ + 80 + 14 * r(), 5, 3.4, '#ff9a50', { opacity: 0.9 })); o.campGl = E(L.far, 380, HZ + 70, 620, 90, rad('#ff6a30', [[0, 0.4], [1, 0]]));
    o.fogF = E(L.far, 380, HZ + 90, 900, 120, rad('#8cf0b4', [[0, 0.5], [1, 0]]));
    ridge(L.far, HZ + 70, 110, '#0a0a1e', 5.7, 1);
    // gr: the hill itself: crest at the right (the god's seat), slope to the left
    PG(L.gr, [[X0, 1300], [X0, 1090], [-300, 1070], [0, 1050], [300, 1020], [520, 968], [640, 930], [780, 902], [1000, 896], [1280, 904], [1500, 930], [2000, 960], [2600, 1000], [X1, 1000], [X1, 1500]], lin([[0, '#14142c'], [1, '#07070f']]));
    PG(L.gr, [[520, 968], [640, 930], [780, 902], [1000, 896], [1280, 904], [1500, 930], [1300, 940], [1000, 930], [780, 950], [640, 980]], '#2a2c50', { opacity: 0.55 });
    R(L.gr, X0, 1100, X1 - X0, 900, '#07060e'); for (let i = 0; i < 40; i++) { const x = -600 + r() * 3000, y = 1030 + r() * 220, w = 30 + 70 * r(); PG(L.gr, [[x - w, y + 18], [x - w * 0.6, y - 16], [x + w * 0.3, y - 22], [x + w, y + 18]], '#0b0a18', { opacity: 0.9 }); }
    PG(L.gr, [[1480, 906], [1470, 760], [1440, 700], [1470, 720], [1486, 640], [1496, 730], [1530, 690], [1500, 780], [1510, 906]], '#05050c');
    { const bc = (x, h, w) => { R(L.gr, x - w / 2, 1000 - h, w, h + 20, '#1c1c3a'); R(L.gr, x - w / 2, 1000 - h, w * 0.25, h + 20, '#fff', { opacity: 0.06 }); PG(L.gr, [[x - w / 2, 1000 - h], [x - w * 0.2, 1000 - h - 26], [x + w * 0.1, 1000 - h + 8], [x + w / 2, 1000 - h - 14], [x + w / 2, 1000 - h + 6], [x - w / 2, 1000 - h + 6]], '#1c1c3a'); R(L.gr, x - w / 2 - 12, 1010, w + 24, 20, '#161630'); }; bc(120, 330, 70); bc(-200, 150, 66); PG(L.gr, [[260, 1030], [330, 1010], [372, 1040], [300, 1050]], '#1c1c3a'); PG(L.gr, [[-60, 1060], [20, 1040], [60, 1066]], '#161630'); o.pyre = E(L.gr, 1600, 940, 90, 50, rad('#ff7a30', [[0, 0.8], [1, 0]])); PG(L.gr, [[1560, 930], [1640, 930], [1620, 905], [1580, 905]], '#2a1a16'); }
    o.fog = [0, 1, 2, 3, 4].map((i) => ({ e: E(L.near, 0, 1040 + i * 70, 760, 56, rad('#8cf0b4', [[0, 0.4], [1, 0]])), sp: 10 + 6 * i, x0: i * 800 }));
    PG(L.near, [[X0, 1900], [X0, 1560], [-1000, 1520], [-640, 1700], [-300, 1900]], '#05040a'); PG(L.near, [[X1, 1900], [X1, 1600], [2100, 1540], [1800, 1720], [1500, 1900]], '#05040a');
    o.upd = (t, tr) => { const sk = clamp(tr('sick', 0)); o.sk.setAttribute('opacity', f2(sk * 0.85)); o.stars.forEach((e, i) => e.setAttribute('opacity', f2((0.35 + 0.4 * Math.sin(t * 1.3 + i)) * (1 - sk * 0.7)))); o.fogF.setAttribute('opacity', f2(0.25 + 0.75 * sk)); o.campGl.setAttribute('opacity', f2(0.7 + 0.2 * Math.sin(t * 9))); o.pyre.setAttribute('opacity', f2(0.7 + 0.3 * Math.sin(t * 12))); o.lights.forEach((e, i) => e.setAttribute('opacity', f2(0.5 + 0.5 * hash(Math.floor(t * 5) * 3.1 + i)))); o.fog.forEach((m) => { m.e.setAttribute('cx', f2(X0 + ((m.x0 + t * m.sp) % 4500))); m.e.setAttribute('opacity', f2(0.3 + 0.7 * sk)); }); };
    return o;
  }

  const BUILD = { 'station-rain': buildStation, underpass: buildUnderpass, izakaya: buildIzakaya, 'apartment-kitchen': buildKitchen, 'edo-night': buildEdo, clinic: buildClinic, 'classroom-1979': buildClassroom, 'gifu-street': buildExterior('gifu-street'), schoolyard: buildExterior('schoolyard'), 'school-gate': buildExterior('school-gate'), 'chryse-shore': buildShore, 'camp-red': buildCamp, 'temple-chryse': buildTemple, 'apollo-hill': buildHill };
  G.SETS = {
    init(ctx) { C = ctx; SET = {}; },
    build() { const cfg = C.TL.sets || {}; for (const k in BUILD) { const s = BUILD[k](cfg[k] || {}); s.ev = normEv(C.TL.lightsOut || []); SET[k] = s; } },
    update(t, sc) {
      const tr = (name, d) => C.trk(name, t, d); for (const k in SET) { if (k !== sc) continue; SET[k].upd(t, tr); } },
    updateActor(d, ta) { const b = C.track(d.cues, 'blur', ta, d.blur || 0), dm = C.track(d.cues, 'dim', ta, d.dim === undefined ? 1 : d.dim); const f = (b > 0.05 ? `blur(${f2(b)}px) ` : '') + (dm < 0.995 ? `brightness(${f2(dm)})` : ''); if (d.__sf !== f) { d.__sf = f; d.wrap.style.filter = f; } },
  };
  function normEv(list) { return list.map((e, n) => (typeof e === 'number' ? { t: e, i: n, on: false } : Object.assign({ on: false }, e))); }
})(window);
