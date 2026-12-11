// sets.js - kuchisake-onna backdrops (loaded after sakuga.js): scenes 'station-rain', 'underpass', 'izakaya', 'apartment-kitchen' (v3) + 'edo-night', 'clinic', 'classroom-1979', 'gifu-street', 'schoolyard', 'school-gate' (v4); ep zeus-metis: 'vase', 'othrys', 'olympus-storm', 'olympus-feast' + props 'stone-swaddle', 'kylix' (see the zeus-metis section below).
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
  // ----------------------------------------------------------------------------------------------- ep zeus-metis: othrys, olympus-storm, olympus-feast (+ props stone-swaddle, kylix)
  // Tracks: ember, emberPulse, quake (othrys) | storm, lightning, boltX, braziers, cold, suck, suckX, beat (olympus-*).  Config: sets:{ 'olympus-storm':{bolts:[{t,x,seed}], fg:[{x,w}], braziers:[x..]}, 'olympus-feast':{table:{x0,x1}, fg, braziers}, othrys:{coals:[x..], fg:[{x,w,h}]} }
  // Cues: lightsOut:[{t,i,dur=0.15,on?}] puts out / relights brazier i (olympus-feast and -storm), 'all' = all braziers.
  const flameP = (h, lean, w) => `M${-w} 0 Q${f2(-w * 0.9)} ${f2(-h * 0.55)} ${f2(lean * h)} ${f2(-h)} Q${f2(w * 0.9)} ${f2(-h * 0.5)} ${w} 0Z`;
  const boltPts = (x, seed, y0, y1) => { const rr = mulberry(seed), pts = [[x, y0]]; let cx = x; for (let y = y0 + 90; y < y1; y += 70 + rr() * 80) { cx += (rr() - 0.45) * 120; pts.push([cx, y]); } pts.push([cx + (rr() - 0.5) * 60, y1]); return pts; };
  const ptsS = (pts) => pts.map((q) => f2(q[0]) + ',' + f2(q[1])).join(' ');
  function ramp(ev, i, t) { let v = 1; const all = ev.filter((e) => e.i === i || e.i === 'all').sort((a, b) => a.t - b.t); for (const e of all) { if (t < e.t) break; const d = e.dur === undefined ? 0.15 : e.dur, u = clamp((t - e.t) / d); v = e.on === true ? u : 1 - u; } return v; }
  function buildOthrys(cfg) {
    const L = mkLayers('othrys'), o = { key: 'othrys', puffs: [], coals: [], cracks: [], cloths: [], dust: [] }, r = mulberry(71);
    R(L.bg, X0, -1600, X1 - X0, 3200, '#07050a'); o.bgGlow = E(L.bg, 560, 940, 1500, 360, rad('#c2340f', [[0, 0.4], [0.6, 0.12], [1, 0]])); E(L.bg, 560, 980, 900, 90, rad('#ff5a1f', [[0, 0.22], [1, 0]]));
    const sm = $('g', { style: 'filter:blur(10px)' }, L.bg); for (let i = 0; i < 9; i++) o.puffs.push({ e: E(sm, 0, 0, 220 + r() * 160, 90 + r() * 60, '#3a1e1a', { opacity: 0.55 }), x: X0 + r() * (X1 - X0), y: 300 + r() * 560, sp: 8 + r() * 14 });
    // far: ceiling + jaw of teeth (cave mouth), throne with crescent, hanging empty swaddle cloths
    R(L.far, X0, -700, X1 - X0, 880, '#0b0708'); for (let x = X0; x < X1; x += 90 + r() * 70) { const h = 120 + r() * 300, w = 60 + r() * 70; PG(L.far, [[x, 170], [x + w, 170], [x + w * 0.5 + (r() - 0.5) * 20, 170 + h]], '#1a1214'); PG(L.far, [[x, 170], [x + w * 0.22, 170], [x + w * 0.5, 170 + h]], '#c2340f', { opacity: 0.16 }); }
    for (let x = X0 + 40; x < X1; x += 110 + r() * 80) { const h = 90 + r() * 200, w = 70 + r() * 60; PG(L.far, [[x, 1010], [x + w, 1010], [x + w * 0.45, 1010 - h]], '#120c0e'); PG(L.far, [[x + w * 0.45, 1010 - h], [x + w * 0.62, 1010 - h * 0.45], [x + w * 0.3, 1010 - h * 0.5]], '#c2340f', { opacity: 0.14 }); }
    R(L.far, X0, 1000, X1 - X0, 200, '#0b0708');
    const th = $('g', {}, L.far); PG(th, [[620, 1010], [620, 330], [700, 200], [900, 150], [1100, 200], [1180, 330], [1180, 1010]], '#150e10'); PG(th, [[560, 1010], [560, 700], [640, 640], [640, 1010]], '#120c0e'); PG(th, [[1160, 1010], [1160, 700], [1240, 640], [1240, 1010]], '#120c0e');
    $('path', { d: 'M700 360 A200 200 0 1 1 1080 450 A150 150 0 1 0 700 360Z', fill: '#c2340f', opacity: 0.55 }, th); $('path', { d: 'M720 380 A180 180 0 1 1 1050 440', stroke: '#ff8a3d', 'stroke-width': 5, fill: 'none', opacity: 0.7 }, th);
    for (const x of [620, 1180]) R(th, x - 4, 330, 6, 680, '#c2340f', { opacity: 0.4 }); o.thGlow = E(th, 900, 700, 520, 420, rad('#c2340f', [[0, 0.22], [1, 0]]));
    const rk = $('g', {}, L.far); R(rk, -240, 236, 1000, 10, '#1a1214'); R(rk, -240, 236, 1000, 3, '#c2340f', { opacity: 0.45 }); for (const x of [-180, 300, 700]) $('line', { x1: x, y1: 170, x2: x, y2: 240, stroke: '#1a1214', 'stroke-width': 6 }, rk);
    for (let i = 0; i < 6; i++) { const x = -190 + i * 150, sw = $('g', {}, rk), len = 150 + (i % 3) * 36; $('line', { x1: x, y1: 240, x2: x, y2: 262, stroke: '#3a2e22', 'stroke-width': 3 }, sw); PG(sw, [[x - 20, 262], [x + 20, 262], [x + 28, 262 + len * 0.55], [x + 10, 262 + len], [x - 12, 262 + len * 0.96], [x - 26, 262 + len * 0.5]], i % 2 ? '#8c7a62' : '#7a6a54'); for (const k of [0.25, 0.5, 0.75]) $('path', { d: `M${x - 22 + k * 8} ${262 + len * k} Q${x} ${262 + len * k + 10} ${x + 24 - k * 6} ${262 + len * k - 2}`, stroke: '#5e5040', 'stroke-width': 3, fill: 'none' }, sw); PG(sw, [[x - 20, 262], [x - 8, 262], [x - 10, 262 + len * 0.9], [x - 26, 262 + len * 0.5]], '#ff5a1f', { opacity: 0.22 }); o.cloths.push({ sw, x, ph: i * 0.9 }); }
    // gr: floor with ember cracks, coal braziers (light sources)
    R(L.gr, X0, 980, X1 - X0, 1000, lin([[0, '#2a1a18'], [0.25, '#1a1214'], [1, '#0b0708']])); R(L.gr, X0, 976, X1 - X0, 8, '#c2340f', { opacity: 0.25 });
    for (let i = 0; i < 26; i++) { const x = X0 + r() * (X1 - X0), y = 1030 + r() * 500, w = 60 + r() * 150; E(L.gr, x, y, w, w * 0.16, '#2a1a18', { opacity: 0.8 }); E(L.gr, x - w * 0.2, y - 3, w * 0.5, w * 0.05, '#c2340f', { opacity: 0.15 }); }
    for (let i = 0; i < 9; i++) { let x = X0 + 100 + i * 450 + r() * 140, y = 1010; const g = $('g', {}, L.gr); let d = `M${f2(x)} ${f2(y)}`; for (let k = 0; k < 6; k++) { x += (r() - 0.35) * 90; y += 38 + r() * 55; d += ` L${f2(x)} ${f2(y)}`; } o.cracks.push([$('path', { d, stroke: '#c2340f', 'stroke-width': 16, fill: 'none', opacity: 0.3, 'stroke-linejoin': 'round' }, g), $('path', { d, stroke: '#ff5a1f', 'stroke-width': 5, fill: 'none', 'stroke-linejoin': 'round' }, g), $('path', { d, stroke: '#ff8a3d', 'stroke-width': 1.6, fill: 'none', opacity: 0.9 }, g)]); }
    for (const [i, x] of (cfg.coals || [-40, 1000]).entries()) { const g = $('g', {}, L.gr), glow = E(g, x, 900, 520, 400, rad('#c2340f', [[0, 0.5], [0.5, 0.16], [1, 0]])), pool = E(g, x, 1030, 400, 40, rad('#ff5a1f', [[0, 0.5], [1, 0]]));
      for (const k of [-1, 0, 1]) $('line', { x1: x + k * 46, y1: 960, x2: x + k * 70, y2: 1040, stroke: '#0b0708', 'stroke-width': 9 }, g); $('path', { d: `M${x - 78} 950 Q${x} 1030 ${x + 78} 950Z`, fill: '#1a1214' }, g); E(g, x, 950, 78, 14, '#2a1a18'); E(g, x, 948, 68, 10, '#c2340f'); E(g, x, 946, 44, 6, '#ff5a1f'); E(g, x - 14, 945, 18, 3, '#ff8a3d');
      const fl = [-1, 0, 1].map((k) => ({ e: $('path', { fill: k ? '#ff5a1f' : '#ff8a3d' }, g), x: x + k * 26, k })); const sp = [0, 1, 2].map((k) => ({ e: E(g, x, 900, 26, 40, rad('#3a1e1a', [[0, 0.6], [1, 0]])), x, ph: k * 0.33 + i * 0.17 })); o.coals.push({ glow, pool, fl, sp, x }); }
    for (const x of [-420, 640, 1500]) { PG(L.gr, [[x, 1040], [x + 70, 1010], [x + 150, 1040], [x + 110, 1070], [x + 20, 1075]], '#120c0e'); PG(L.gr, [[x + 70, 1010], [x + 150, 1040], [x + 120, 1022]], '#c2340f', { opacity: 0.35 }); }
    // near: low rock lip; fg: stalagmite occluders + falling grit
    PG(L.near, [[X0, 1290], [-200, 1230], [100, 1260], [420, 1210], [800, 1255], [1300, 1220], [1700, 1260], [X1, 1250], [X1, 2100], [X0, 2100]], lin([[0, '#1f1517'], [0.35, '#120b0c'], [1, '#07050a']]));
    { const nr = mulberry(19); o.nGlow = []; for (const x of (cfg.coals || [-40, 1000])) o.nGlow.push(E(L.near, x, 1560, 760, 200, rad('#c2340f', [[0, 0.5], [0.6, 0.14], [1, 0]]))); o.nGlow.push(E(L.near, 540, 1760, 1100, 150, rad('#ff5a1f', [[0, 0.18], [1, 0]])));
      for (let k = 0; k < 14; k++) { const x = X0 + 100 + nr() * 3000, y = 1320 + Math.pow(nr(), 0.7) * 520, w = 40 + nr() * 150 * (1 + (y - 1320) / 500); E(L.near, x, y, w, w * 0.2, '#0e090a', { opacity: 0.9 }); E(L.near, x - w * 0.15, y - w * 0.12, w * 0.7, w * 0.05, '#c2340f', { opacity: 0.22 }); }
      for (let i = 0; i < 12; i++) { let x = X0 + 150 + i * 380 + nr() * 160, y = 1260; const g = $('g', {}, L.near); let d = `M${f2(x)} ${f2(y)}`; for (let k = 0; k < 8; k++) { x += (nr() - 0.4) * 90 * (1 + k * 0.15); y += 50 + nr() * 60 + k * 8; d += ` L${f2(x)} ${f2(y)}`; } o.cracks.push([$('path', { d, stroke: '#c2340f', 'stroke-width': 22, fill: 'none', opacity: 0.3, 'stroke-linejoin': 'round' }, g), $('path', { d, stroke: '#ff5a1f', 'stroke-width': 7, fill: 'none', 'stroke-linejoin': 'round' }, g), $('path', { d, stroke: '#ff8a3d', 'stroke-width': 2.2, fill: 'none', opacity: 0.9 }, g)]); }
      for (const [x, y, w, h] of [[-300, 1780, 620, 300], [880, 1830, 520, 260], [2100, 1790, 700, 280]]) { PG(L.near, [[x, 2100], [x + w * 0.1, y + h * 0.3], [x + w * 0.4, y], [x + w * 0.8, y + h * 0.25], [x + w, 2100]], '#0b0708'); $('path', { d: `M${x + w * 0.1} ${y + h * 0.3} L${x + w * 0.4} ${y} L${x + w * 0.8} ${y + h * 0.25}`, stroke: '#c2340f', 'stroke-width': 4, fill: 'none', opacity: 0.55 }, L.near); } } PG(L.near, [[-200, 1230], [100, 1260], [420, 1210], [800, 1255], [800, 1259], [420, 1214], [100, 1264], [-200, 1234]], '#c2340f', { opacity: 0.5 });
    o.fgN = []; for (const it of (cfg.fg || [{ x: -380, w: 240, h: 900 }])) { const g = $('g', {}, L.fg), h = it.h || 900, w = it.w || 240; PG(g, [[it.x, 1180], [it.x + w * 0.18, 1180 - h * 0.62], [it.x + w * 0.46, 1180 - h], [it.x + w * 0.7, 1180 - h * 0.55], [it.x + w, 1180]], '#0b0708'); PG(g, [[it.x + w * 0.46, 1180 - h], [it.x + w * 0.7, 1180 - h * 0.55], [it.x + w * 0.62, 1180 - h * 0.5], [it.x + w * 0.5, 1180 - h * 0.85]], '#c2340f', { opacity: 0.45 }); o.fgN.push({ k: 'stalag' }); }
    for (let i = 0; i < 14; i++) o.dust.push({ e: E(L.fg, 0, 0, 3 + r() * 3, 3 + r() * 3, i % 3 ? '#ff5a1f' : '#ff8a3d'), x: X0 + r() * (X1 - X0) * 0.7, ph: r(), sp: 0.05 + r() * 0.08 });
    o.upd = (t, tr) => {
      const em = clamp(tr('ember', 1), 0, 1.3), pu = tr('emberPulse', 1), br = 1 + 0.06 * pu * Math.sin(t * 1.4) + 0.04 * pu * Math.sin(t * 3.1), suck = tr('suck', 0), sx = tr('suckX', 540), qk = tr('quake', 0);
      o.nGlow.forEach((e, i) => e.setAttribute('opacity', f2(clamp(em * br * (0.85 + 0.15 * Math.sin(t * 4 + i * 2)))))); o.bgGlow.setAttribute('opacity', f2(em * br)); o.thGlow.setAttribute('opacity', f2(em * br));
      o.puffs.forEach((p, i) => { const x = X0 + ((p.x + t * p.sp * (1 - suck) - X0) % (X1 - X0) + (X1 - X0)) % (X1 - X0); p.e.setAttribute('cx', f2(x + (sx - x) * suck * 0.3)); p.e.setAttribute('cy', f2(p.y + 20 * Math.sin(t * 0.3 + i))); });
      o.cracks.forEach((c, i) => { const v = em * (0.7 + 0.3 * Math.sin(t * 0.9 + i * 1.7)) * br; c[0].setAttribute('opacity', f2(0.3 * v)); c[1].setAttribute('opacity', f2(clamp(v))); c[2].setAttribute('opacity', f2(clamp(v * 0.9))); });
      o.coals.forEach((c, i) => { c.glow.setAttribute('opacity', f2(clamp(em * br * (0.9 + 0.1 * Math.sin(t * 7 + i * 3))))); c.pool.setAttribute('opacity', f2(clamp(em * br)));
        c.fl.forEach((f, k) => { const h = (46 + 26 * Math.sin(t * 6.3 + i * 2 + k * 1.9) + 14 * Math.sin(t * 4.1 + k)) * em, lean = clamp((sx - c.x) / 700, -1, 1) * suck * 1.4 + 0.1 * Math.sin(t * 1.7 + k); f.e.setAttribute('transform', `translate(${f2(f.x)} 948)`); f.e.setAttribute('d', h < 2 ? 'M0 0' : flameP(h, lean, 14 - Math.abs(k) * 3)); });
        c.sp.forEach((s) => { const q = (t * 0.22 + s.ph) % 1; s.e.setAttribute('cy', f2(900 - q * 420)); s.e.setAttribute('cx', f2(s.x + 40 * Math.sin(q * 5 + s.ph * 9) + (sx - s.x) * suck * q * 0.6)); s.e.setAttribute('rx', f2(26 + 70 * q)); s.e.setAttribute('ry', f2(40 + 90 * q)); s.e.setAttribute('opacity', f2(Math.sin(q * Math.PI) * 0.8)); }); });
      o.cloths.forEach((c, i) => c.sw.setAttribute('transform', `rotate(${f2((1.6 + 3 * qk) * Math.sin(t * 0.8 + c.ph) + suck * 6 * clamp((sx - c.x) / 800, -1, 1))} ${c.x} 240)`));
      o.dust.forEach((d, i) => { const q = (t * d.sp + d.ph) % 1; d.e.setAttribute('cx', f2(d.x + 80 * Math.sin(q * 6.28 + d.ph * 5) + (sx - d.x) * suck * q * 0.5)); d.e.setAttribute('cy', f2(qk > 0.05 ? -100 + q * 1500 : 1100 - q * 900)); d.e.setAttribute('opacity', f2(Math.sin(q * Math.PI) * (qk > 0.05 ? 0.5 + qk * 0.4 : 0.8) * em)); });
    };
    return o;
  }
  const mixh = (a, b, k) => G.mixc(a, b, clamp(k));
  function buildOlympus(mode) {
    return (cfg) => {
      const FE = mode === 'feast', key = FE ? 'olympus-feast' : 'olympus-storm', L = mkLayers(key), o = { key, pal: [], cache: -1, br: [], leaves: [], clouds: [], bolt: [], sparks: [], lamps: [] }, r = mulberry(FE ? 61 : 47);
      const P = (el, a, b, at) => { o.pal.push([el, a, b === undefined ? a : b, at || 'fill']); return el; };
      const C0 = FE ? { sky: ['#1a1210', '#0a0b1e'], wd: ['#8a6a4c', '#262a50'], wl: ['#c9a27a', '#3b3f6a'], deep: ['#2a1c14', '#10122a'], vein: ['#e0c8a0', '#7d7bff'] } : { sky: ['#0d1424'], wd: ['#4a5568'], wl: ['#8a96a8'], deep: ['#1a2030'], vein: ['#b8c2d2'] };
      const cl = (k) => [C0[k][0], C0[k][1]];
      const OPS = []; for (let k = -2; k <= 3; k++) OPS.push(80 + 920 * k);
      const arch = (cx) => `M${cx - 140} 1010 L${cx - 140} 480 A140 140 0 0 1 ${cx + 140} 480 L${cx + 140} 1010Z`, wallD = 'M' + X0 + ' 120 H' + X1 + ' V1010 H' + X0 + 'Z ' + OPS.map(arch).join(' ');
      // bg: sky seen through arches (flat tone + clouds / stars) and flash layer
      P(R(L.bg, X0, -1600, X1 - X0, 3200, '#000'), ...cl('sky')); R(L.bg, X0, -1600, X1 - X0, 3200, lin([[0, '#000', 0.45], [0.5, '#000', 0], [1, '#000', 0.2]]));
      if (!FE) { const cg = $('g', { style: 'filter:blur(9px)' }, L.bg); for (let i = 0; i < 16; i++) { const rx = 280 + r() * 260, y = 120 + r() * 560, e = E(cg, 0, y, rx, 60 + r() * 50, i % 2 ? '#1e2a40' : '#2c3a56', { opacity: 0.9 }), lit = E(cg, 0, y, rx * 0.9, 40 + r() * 20, '#ffd45a', { opacity: 0 }); o.clouds.push({ e, lit, x: X0 + r() * (X1 - X0), y, sp: 40 + r() * 90 }); } }
      else { for (let i = 0; i < 70; i++) o.sparks.push(E(L.bg, X0 + r() * (X1 - X0), -100 + r() * 800, 1 + r() * 1.7, 1 + r() * 1.7, '#d8dcf0', { opacity: 0.2 })); }
      o.skyF = R(L.bg, X0, -1600, X1 - X0, 3200, '#ffd45a', { opacity: 0 });
      // far: mountain / temple silhouettes beyond the arches, bolt shapes, far leaves
      const mt = $('g', {}, L.far); P(PG(mt, [[X0, 1010], [X0, 760], [-900, 640], [-500, 780], [-100, 600], [300, 760], [700, 560], [1150, 770], [1600, 620], [2100, 800], [2500, 640], [X1, 780], [X1, 1010]], '#000'), FE ? '#241a14' : '#141c2e', FE ? '#14183a' : '#141c2e');
      for (const x of [-300, 760, 1700]) { const t0 = $('g', {}, L.far); P(R(t0, x, 700, 300, 14, '#000'), FE ? '#2c2018' : '#1a2336', FE ? '#1a1e48' : '#1a2336'); for (let k = 0; k < 6; k++) P(R(t0, x + 14 + k * 50, 714, 18, 120, '#000'), FE ? '#2c2018' : '#1a2336', FE ? '#1a1e48' : '#1a2336'); PG(t0, [[x - 10, 700], [x + 150, 640], [x + 310, 700]], FE ? '#241a14' : '#161e30'); }
      if (!FE) { for (let k = 0; k < 4; k++) { const g = $('g', { opacity: 0 }, L.far); const pts = boltPts(0, 31 + k * 17, -300, 880); $('polyline', { points: ptsS(pts), fill: 'none', stroke: '#ffd45a', 'stroke-width': 16, opacity: 0.35, 'stroke-linejoin': 'round' }, g); $('polyline', { points: ptsS(pts), fill: 'none', stroke: '#fff6d6', 'stroke-width': 5, 'stroke-linejoin': 'round' }, g); const m = pts[3]; $('polyline', { points: ptsS([m, [m[0] + 90, m[1] + 140], [m[0] + 80, m[1] + 260]]), fill: 'none', stroke: '#fff6d6', 'stroke-width': 4 }, g); E(g, pts[pts.length - 1][0], 900, 340, 120, rad('#fff6d6', [[0, 0.7], [1, 0]])); o.bolt.push(g); }
        for (let i = 0; i < 10; i++) o.leaves.push({ e: E(L.far, 0, 0, 5, 2.4, i % 2 ? '#8a96a8' : '#4a5568'), y: 300 + r() * 600, ph: r(), sp: 0.5 + r() * 0.5, s: 1 }); }
      // gr: marble back wall with arch openings (evenodd), meander frieze, pilasters, panel for Zeus's shadow
      const wl = P(R(L.gr, X0, -400, X1 - X0, 520, '#000'), ...cl('deep'));
      const w0 = P($('path', { d: wallD, 'fill-rule': 'evenodd', fill: '#000' }, L.gr), ...cl('wd'));
      const vn = pattern(gid('pt'), 300, 300, (p) => { for (const [d, w] of [['M0 40 Q80 90 150 70 T300 140', 2], ['M20 260 Q120 200 200 230 T300 190', 1.5], ['M110 0 Q130 120 90 200 T120 300', 1.2]]) $('path', { d, stroke: C0.vein[0], 'stroke-width': w, fill: 'none', opacity: 0.16 }, p); }); $('path', { d: wallD, 'fill-rule': 'evenodd', fill: vn }, L.gr);
      o.wLit = P($('path', { d: wallD, 'fill-rule': 'evenodd', fill: '#000', opacity: 0 }, L.gr), ...cl('wl')); $('path', { d: wallD, 'fill-rule': 'evenodd', fill: lin([[0, '#000', 0], [0.55, '#000', 0.05], [1, '#000', 0.5]]) }, L.gr);
      o.dimW = $('path', { d: wallD, 'fill-rule': 'evenodd', fill: '#070b16', opacity: FE ? 0 : 0.55 }, L.gr);
      o.wFl = $('path', { d: wallD, 'fill-rule': 'evenodd', fill: '#fff6d6', opacity: 0 }, L.gr);
      const me = pattern(gid('pt'), 48, 40, (p) => { $('path', { d: 'M0 34 H34 V6 H10 V22 H22', stroke: C0.vein[0], 'stroke-width': 4, fill: 'none', opacity: 0.55 }, p); }); R(L.gr, X0, 160, X1 - X0, 44, me); R(L.gr, X0, 118, X1 - X0, 8, '#000', { opacity: 0.4 }); R(L.gr, X0, 214, X1 - X0, 6, '#000', { opacity: 0.35 });
      for (const cx of OPS) { $('path', { d: arch(cx), fill: 'none', stroke: C0.vein[0], 'stroke-width': 9, opacity: 0.42 }, L.gr); for (const s of [-1, 1]) { const x = cx + s * 140 + (s < 0 ? -34 : 0); R(L.gr, x, 330, 34, 680, '#000', { opacity: 0.22 }); R(L.gr, s < 0 ? x : x + 30, 330, 4, 680, '#fff', { opacity: 0.07 }); } const px = cx + 460; if (cx === 80 || cx === 1000) { /* slab drawn below */ } }
      { const sx0 = 232, sx1 = 848, sy0 = 250, sy1 = 960, sg = $('g', {}, L.gr); o.slab = sg; P(R(sg, sx0 - 22, sy0 - 40, sx1 - sx0 + 44, 50, '#000'), FE ? '#b59470' : '#8795ab', FE ? '#30346a' : '#8795ab'); P(R(sg, sx0, sy0 + 10, sx1 - sx0, sy1 - sy0 - 10, '#000'), FE ? '#9a7a58' : '#66738b', FE ? '#2a2e60' : '#66738b'); R(sg, sx0, sy0 + 10, sx1 - sx0, sy1 - sy0 - 10, lin([[0, '#fff', 0.1], [0.5, '#fff', 0], [1, '#000', 0.35]])); R(sg, sx0 + 26, sy0 + 36, sx1 - sx0 - 52, sy1 - sy0 - 62, 'none', { stroke: '#000', 'stroke-width': 6, opacity: 0.35 }); R(sg, sx0 + 32, sy0 + 42, sx1 - sx0 - 64, sy1 - sy0 - 74, 'none', { stroke: C0.vein[0], 'stroke-width': 3, opacity: 0.4 });
        for (const [d, w] of [['M250 360 Q380 430 470 400 T700 470 T830 440', 3], ['M260 700 Q400 640 520 690 T820 650', 2.4], ['M330 260 Q350 500 300 640 T360 950', 2], ['M620 260 Q600 450 660 600 T620 950', 2.4], ['M450 520 q60 60 20 140', 1.6]]) $('path', { d, stroke: C0.vein[0], 'stroke-width': w, fill: 'none', opacity: 0.4 }, sg); P(R(sg, sx0 - 22, sy1, sx1 - sx0 + 44, 60, '#000'), FE ? '#b59470' : '#7c8aa2', FE ? '#30346a' : '#7c8aa2'); R(sg, sx0 - 22, sy1, sx1 - sx0 + 44, 5, '#fff', { opacity: 0.25 }); R(sg, sx0 - 22, sy1 + 56, sx1 - sx0 + 44, 8, '#000', { opacity: 0.45 }); o.slabF = R(sg, sx0, sy0 + 10, sx1 - sx0, sy1 - sy0 - 10, '#fff6d6', { opacity: 0 }); }
      // floor: polished marble, perspective seams, light shafts through arches
      const fl = P(R(L.gr, X0, 1010, X1 - X0, 1000, '#000'), ...cl('wd')); R(L.gr, X0, 1010, X1 - X0, 1000, lin([[0, '#000', 0.25], [1, '#000', 0.7]])); R(L.gr, X0, 1006, X1 - X0, 6, '#000', { opacity: 0.5 }); o.dimF = R(L.gr, X0, 1010, X1 - X0, 1000, '#070b16', { opacity: FE ? 0 : 0.5 });
      for (let x = -1800; x < 3000; x += 190) $('line', { x1: x, y1: 1010, x2: 540 + (x - 540) * 3, y2: 1900, stroke: '#000', 'stroke-width': 3, opacity: 0.35 }, L.gr); for (const y of [1050, 1110, 1200, 1330, 1500, 1720]) R(L.gr, X0, y, X1 - X0, 3, '#000', { opacity: 0.32 });
      o.shaft = OPS.map((cx) => P(PG(L.gr, [[cx - 130, 1010], [cx + 130, 1010], [cx + 560, 1700], [cx - 330, 1700]], lin([[0, '#fff', 0.55], [1, '#fff', 0]])), FE ? '#d8dcf0' : '#fff6d6'));
      o.shaft.forEach((e) => e.setAttribute('opacity', 0)); o.refl = E(L.gr, 540, 1180, 900, 120, rad(FE ? '#ffb347' : '#fff6d6', [[0, 0.3], [1, 0]]));
      // braziers (vats): the same 4 in storm (nearly dead) and feast (lit) = same hall
      const bx = cfg.braziers || [-400, 220, 860, 1480], bx0s = bx;
      bx.forEach((x, i) => { const g = $('g', {}, L.gr), wash = E(g, x, 640, 520, 560, rad('#ffb347', [[0, 0.42], [0.5, 0.14], [1, 0]])), pool = E(g, x, 1040, 380, 44, rad('#ffb347', [[0, 0.55], [1, 0]])), glow = E(g, x, 880, 220, 220, rad('#ffd890', [[0, 0.5], [1, 0]]));
        for (const k of [-1, 0, 1]) $('line', { x1: x + k * 34, y1: 910, x2: x + k * 62, y2: 1030, stroke: '#0e0a08', 'stroke-width': 11 }, g); R(g, x - 66, 1022, 132, 12, '#0e0a08'); P($('path', { d: `M${x - 92} 880 Q${x - 80} 970 ${x} 986 Q${x + 80} 970 ${x + 92} 880Z`, fill: '#000' }, g), '#7a5a2a', '#2a2e58'); P(E(g, x, 880, 92, 17, '#000'), '#d9a63a', '#5a5a90'); E(g, x, 882, 80, 12, '#1a100a'); const coal = E(g, x, 880, 70, 10, '#e0702a'); R(g, x - 92, 934, 184, 5, '#d9a63a', { opacity: 0.5 });
        const fls = [[-1, '#e0702a', 22], [0, '#ffb347', 17], [1, '#e0702a', 22], [0.3, '#ffe9a8', 8]].map(([k, c, w]) => ({ e: $('path', { fill: c }, g), k, w, x: x + k * 26 })); const sm = E(g, x, 780, 40, 60, rad('#8a8fb0', [[0, 0.55], [1, 0]]), { opacity: 0 }); o.br.push({ x, wash, pool, glow, fls, coal, sm, i }); });
      o.ind = E(L.gr, 540, 760, 1300, 900, rad('#3d3dbf', [[0, 0.55], [0.5, 0.2], [1, 0]]), { opacity: 0 }); o.ind2 = E(L.gr, 540, 820, 300, 300, rad('#7d7bff', [[0, 0.4], [1, 0]]), { opacity: 0 });
      // near: feast table (kylix, fruit, amphora) / storm marble steps; fg: columns + particles
      if (FE) { const tb = Object.assign({ x0: -300, x1: 1400 }, cfg.table || {}), w = tb.x1 - tb.x0;
        P(R(L.near, tb.x0, 1010, w, 330, '#000'), '#8a6a4c', '#262a50'); for (let x = tb.x0 + 50; x < tb.x1; x += 120) R(L.near, x, 1040, 5, 290, '#000', { opacity: 0.22 }); R(L.near, tb.x0, 1010, w, 330, lin([[0, '#000', 0], [1, '#000', 0.5]])); P(R(L.near, tb.x0, 1010, w, 10, '#000'), '#d9a63a', '#5a5a90'); P(R(L.near, tb.x0 - 24, 960, w + 48, 56, '#000'), '#c9a27a', '#3b3f6a'); R(L.near, tb.x0 - 24, 1010, w + 48, 8, '#000', { opacity: 0.4 }); R(L.near, tb.x0 - 24, 960, w + 48, 5, '#fff', { opacity: 0.18 });
        o.cups = []; for (const [x, k] of [[tb.x0 + 400, 1], [tb.x0 + 1250, 0.9]]) { const g = $('g', {}, L.near); E(g, x, 962, 54 * k, 7 * k, '#000', { opacity: 0.35 }); P(R(g, x - 5 * k, 924, 10 * k, 38 * k, '#000'), '#e8b84a', '#8a8aa8'); P(E(g, x, 962, 36 * k, 8 * k, '#000'), '#e8b84a', '#8a8aa8'); P($('path', { d: `M${x - 52 * k} 886 Q${x - 44 * k} 930 ${x} 934 Q${x + 44 * k} 930 ${x + 52 * k} 886Z`, fill: '#000' }, g), '#e8b84a', '#8a8aa8'); $('path', { d: `M${x - 48 * k} 892 Q${x - 40 * k} 922 ${x - 30 * k} 928`, stroke: '#fff6d6', 'stroke-width': 3, fill: 'none', opacity: 0.5 }, g); for (const s of [-1, 1]) $('path', { d: `M${x + s * 52 * k} 890 q${s * 26 * k} -4 ${s * 22 * k} 20 q${-s * 4 * k} 14 ${-s * 26 * k} 10`, stroke: '#a07a22', 'stroke-width': 5 * k, fill: 'none' }, g); P(E(g, x, 886, 52 * k, 9 * k, '#000'), '#4a1f3a', '#2a1740'); const rg = E(g, x, 886, 20 * k, 4 * k, 'none', { stroke: '#a8a0c0', 'stroke-width': 1.6, opacity: 0.5 }); o.cups.push({ rg, x, k }); }
        const fb = $('g', {}, L.near), fx = tb.x0 + 760; P(E(fb, fx, 958, 96, 14, '#000'), '#b87333', '#4a4870'); for (let i = 0; i < 12; i++) P(E(fb, fx - 60 + i * 11 + (i % 3) * 3, 936 - (i % 4) * 9 - Math.sin(i) * 5, 14, 14, '#000'), i % 3 ? '#4a1f3a' : '#6a3a52', i % 3 ? '#2a1740' : '#3a2a58'); P(E(fb, fx + 30, 928, 16, 14, '#000'), '#c9a24a', '#5a5a80');
        const am = $('g', {}, L.near), ax = tb.x0 + 1560; P($('path', { d: `M${ax - 22} 920 Q${ax - 56} 770 ${ax - 18} 700 L${ax + 18} 700 Q${ax + 56} 770 ${ax + 22} 920Z`, fill: '#000' }, am), '#8a4a2a', '#2a2a58'); R(am, ax - 20, 690, 40, 14, '#2a1a10'); $('path', { d: `M${ax - 18} 704 q-48 4 -34 76 M${ax + 18} 704 q48 4 34 76`, stroke: '#2a1a10', 'stroke-width': 9, fill: 'none' }, am); R(am, ax - 44, 790, 88, 6, '#e8b84a', { opacity: 0.6 }); }
      else { const stp = [[1190, 40, 1], [1230, 55, 0.85], [1285, 70, 0.7], [1355, 90, 0.55], [1445, 115, 0.42], [1560, 150, 0.3], [1710, 210, 0.2]]; for (const [y, h, a] of stp) { P(R(L.near, X0, y, X1 - X0, h, '#000'), '#4a5568'); R(L.near, X0, y, X1 - X0, h, '#000', { opacity: 0.12 + 0.5 * (1 - a) }); R(L.near, X0, y, X1 - X0, 4, '#b8c2d2', { opacity: 0.35 * a }); R(L.near, X0, y + h - 8, X1 - X0, 8, '#000', { opacity: 0.45 }); for (let x = -1400; x < 3000; x += 380 + h) R(L.near, x, y + 4, 3, h - 12, '#000', { opacity: 0.22 }); } P(R(L.near, X0, 1920, X1 - X0, 300, '#000'), '#4a5568'); R(L.near, X0, 1920, X1 - X0, 300, '#070b16', { opacity: 0.85 }); o.stepF = R(L.near, X0, 1190, X1 - X0, 4, '#fff6d6', { opacity: 0 }); for (const x of bx0s) E(L.near, x, 1330, 420, 70, rad('#ffb347', [[0, 0.22], [1, 0]])); }
      o.fgN = []; for (const it of (cfg.fg || [{ x: -330, w: 170 }])) { const g = $('g', {}, L.fg), w = it.w || 170; P(R(g, it.x, -1200, w, 2500, '#000'), '#4a5568', FE ? '#262a50' : '#4a5568'); for (let k = 1; k < 6; k++) R(g, it.x + k * w / 6, -1200, 3, 2500, '#000', { opacity: 0.22 }); R(g, it.x, -1200, w * 0.14, 2500, '#000', { opacity: 0.4 }); P(R(g, it.x + w - 8, -1200, 8, 2500, '#000'), '#fff6d6', '#7d7bff'); o.fgN.push({ rim: g.lastChild, k: 'col' }); R(g, it.x - 14, 1070, w + 28, 60, '#000', { opacity: 0.4 }); R(g, it.x - 14, 1070, w + 28, 5, '#fff', { opacity: 0.18 }); }
      for (let i = 0; i < 12; i++) o.leaves.push({ e: E(L.fg, 0, 0, 7, 3, i % 3 ? (FE ? '#ffb347' : '#b8c2d2') : (FE ? '#ffe9a8' : '#4a5568')), y: 100 + r() * 1100, ph: r(), sp: 0.7 + r() * 0.8, s: 2, fg: 1 });
      o.stPar = mulberry(5);
      const flash = (t) => { let f = 0, k = -1, bx0 = 80; (cfg.bolts || []).forEach((b, n) => { const u = t - b.t; let v = u < 0 ? 0 : u < 0.07 ? 1 : u < 0.1 ? 0.3 : u < 0.15 ? 0.95 : u < 0.4 ? 0.32 * (1 - (u - 0.15) / 0.25) : 0; if (v > f) { f = v; k = (b.seed || n) % 4; bx0 = b.x === undefined ? 80 : b.x; } }); return { f, k, x: bx0 }; };
      o.upd = (t, tr) => {
        const st = tr('storm', FE ? 0 : 1), fe = flash(t), lt = tr('lightning', 0), f = clamp(Math.max(fe.f, lt)), brm = tr('braziers', FE ? 1 : 0.3), suck = tr('suck', 0), sx = tr('suckX', 540), beat = tr('beat', 0);
        const lv = o.br.map((b) => clamp(ramp(o.ev, b.i, t) * brm)), mean = lv.reduce((a, b) => a + b, 0) / Math.max(1, lv.length), cold = FE ? clamp(Math.max(tr('cold', 0), 1 - mean / Math.max(0.001, brm > 0.99 ? 1 : brm))) : 0;
        if (Math.abs(cold - o.cache) > 0.002) { o.cache = cold; for (const [e, a, b, at] of o.pal) e.setAttribute(at, FE ? G.mixc(a, b, EASE.smooth(cold)) : a); }
        o.skyF.setAttribute('opacity', f2(f * 0.5)); if (!FE) { o.dimW.setAttribute('opacity', f2(0.55 * (1 - f))); o.dimF.setAttribute('opacity', f2(0.5 * (1 - f))); } o.wFl.setAttribute('opacity', f2(f * 0.42)); o.slabF.setAttribute('opacity', f2(f * 0.4)); o.wLit.setAttribute('opacity', f2(FE ? 0.14 + 0.42 * mean * (1 - cold) + 0.2 * cold : 0.03 + 0.05 * Math.sin(t * 0.5) * st + 0.5 * f)); if (o.stepF) o.stepF.setAttribute('opacity', f2(f));
        o.clouds.forEach((c) => { const sp = (X1 - X0), x = X0 + (((c.x + t * c.sp * (0.2 + st)) - X0) % sp + sp) % sp; c.e.setAttribute('cx', f2(x)); c.lit.setAttribute('cx', f2(x)); c.lit.setAttribute('opacity', f2(f * 0.8)); });
        o.bolt.forEach((g, k) => { const on = (fe.f > 0.5 && fe.k === k) || (lt > 0.5 && k === 0 && fe.f <= 0.5); g.setAttribute('opacity', on ? 1 : 0); if (on) g.setAttribute('transform', `translate(${f2(lt > 0.5 && fe.f <= 0.5 ? tr('boltX', 80) : fe.x)} 0)`); });
        o.shaft.forEach((e) => e.setAttribute('opacity', f2(FE ? 0.05 + 0.1 * cold : 0.04 * st + 0.4 * f)));
        o.sparks.forEach((e, i) => e.setAttribute('opacity', f2((0.15 + 0.5 * cold) * (0.6 + 0.4 * Math.sin(t * 1.3 + i)))));
        o.refl.setAttribute('opacity', f2(FE ? mean : 0.35 * f));
        o.br.forEach((b, i) => { const v = lv[i], wob = 0.08 * Math.sin(t * 7 + i * 2) + 0.06 * Math.sin(t * 4.3 + i) + (FE ? 0 : 0.5 * f * 0.2);
          b.wash.setAttribute('opacity', f2(v * (0.9 + 0.2 * wob))); b.pool.setAttribute('opacity', f2(v)); b.glow.setAttribute('opacity', f2(v)); b.coal.setAttribute('opacity', f2(0.2 + 0.8 * v));
          b.fls.forEach((fl, k) => { const h = v < 0.03 ? 0 : (36 + 64 * v) * (1 + wob + 0.1 * Math.sin(t * 9 + k * 2)) * (k === 3 ? 0.55 : 1) * (1 - 0.25 * (k === 1 ? 0 : 1) * 0), lean = clamp((sx - b.x) / 800, -1, 1) * suck * 1.3 + (0.22 * st * Math.sin(t * 1.3 + i) + 0.1) * (1 - suck) + 0.06 * Math.sin(t * 2.3 + k); fl.e.setAttribute('transform', `translate(${f2(fl.x)} 880)`); fl.e.setAttribute('d', h < 1 ? 'M0 0' : flameP(h, lean, fl.w)); });
          if (FE) { const q = (t * 0.3 + i * 0.27) % 1; b.sm.setAttribute('opacity', f2((1 - v) * Math.sin(q * Math.PI) * 0.6)); b.sm.setAttribute('cy', f2(840 - q * 260)); b.sm.setAttribute('cx', f2(b.x + 20 * Math.sin(q * 4 + i))); b.sm.setAttribute('rx', f2(30 + 50 * q)); b.sm.setAttribute('ry', f2(40 + 70 * q)); } });
        o.ind.setAttribute('opacity', f2(cold * 0.42)); o.ind2.setAttribute('opacity', f2(cold * (0.5 + 0.5 * (Math.pow(Math.max(0, Math.sin(t * 6.9)), 3) * 0.4 + 0.6)) * 0.7));
        o.fgN.forEach((c) => c.rim.setAttribute('opacity', f2(FE ? 0.12 + 0.5 * mean * (1 - cold) + 0.35 * cold : 0.05 + 0.95 * f)));
        (o.cups || []).forEach((c, i) => { const pulse = Math.pow(Math.max(0, Math.sin(t * 7)), 3), rr = (1 + 4 * beat * ((t * 1.1 + i * 0.3) % 1)); c.rg.setAttribute('rx', f2(20 * c.k * (1 + rr * 0.5))); c.rg.setAttribute('ry', f2(4 * c.k * (1 + rr * 0.5))); c.rg.setAttribute('opacity', f2(beat * (1 - ((t * 1.1 + i * 0.3) % 1)) * (0.5 + 0.5 * pulse))); });
        o.leaves.forEach((l, i) => { const q = (t * 0.25 * l.sp * (0.3 + st) + l.ph) % 1, x = X0 + q * (X1 - X0) * (l.fg ? 0.9 : 0.7); l.e.setAttribute('cx', f2(x)); l.e.setAttribute('cy', f2(l.y + 60 * Math.sin(q * 40 + i) * l.s)); l.e.setAttribute('transform', `rotate(${f2(t * 90 * l.sp + i * 40)} ${f2(x)} ${f2(l.y)})`); l.e.setAttribute('opacity', f2(FE ? (l.fg ? 0.5 * mean : 0) : clamp(st) * 0.9)); });
      };
      return o;
    };
  }
  // ----------------------------------------------------------------------------------------------- ep zeus-metis: scene 'vase' (Attic black-figure amphora, wrapped on a cylinder) + prop 'shard'
  // The whole arena gets an SVG filter (feDisplacementMap, map = cylinder + bow, thetaMax track 'theta' deg) so the flat frieze (ground y=1400, actors feet there) bends at the edges.
  // Tracks: rot (frieze widths, decor shift), glaze (gloss 0..1.5), theta (deg, default 60), dark (0..1 Cronus-cave variant), flick, crack 0..1, shatter 0..1.  Config sets:{vase:{panel:[x0,x1], crack:{x,y}, coals:[x..], dark}}.
  const VZ = { clay: '#c8692f', gloss: '#15100d', red: '#7e2c22', inc: '#d0844c', crackDk: '#26120a', crackLt: '#f0b27a' };
  const vzMeander = (x0, x1, y, h) => { let d = ''; const u = h, a = u / 10; for (let x = x0; x < x1; x += u) d += `M${x} ${y + h} H${x + u} M${x + a} ${y + h} V${y + a} H${x + u - a} V${y + h - 3 * a} H${x + 3 * a} V${y + 3 * a} H${x + u - 3 * a} V${y + h - 4 * a}`; return `<path d="${d}" fill="none" stroke="${VZ.gloss}" stroke-width="${(h / 10 * 1.15).toFixed(1)}" stroke-linecap="square"/>`; };
  function vzPalmette(cx, by, sz) { let s = ''; const n = 9; for (let i = 0; i < n; i++) { const ad = -78 + 156 * i / (n - 1), a = ad * Math.PI / 180, Lh = sz * (0.62 + 0.38 * Math.pow(Math.cos(a), 1.5)); s += `<path transform="translate(${cx} ${by - sz * 0.2}) rotate(${ad})" d="M0 0 C${Lh * 0.07} ${-Lh * 0.35} ${Lh * 0.17} ${-Lh * 0.78} ${Lh * 0.02} ${-Lh} C${-Lh * 0.1} ${-Lh * 1.04} ${-Lh * 0.17} ${-Lh * 0.8} ${-Lh * 0.07} ${-Lh * 0.35} Z" fill="${i % 2 ? VZ.red : VZ.gloss}"/>`; }
    s += `<path d="M${cx - sz * 0.2} ${by - sz * 0.02} C${cx - sz * 0.22} ${by - sz * 0.3} ${cx + sz * 0.22} ${by - sz * 0.3} ${cx + sz * 0.2} ${by - sz * 0.02} Z" fill="${VZ.gloss}"/>`;
    for (const d of [-1, 1]) s += `<path d="M${cx} ${by - sz * 0.05} C${cx + d * sz * 0.28} ${by - sz * 0.08} ${cx + d * sz * 0.42} ${by + sz * 0.02} ${cx + d * sz * 0.36} ${by + sz * 0.12} C${cx + d * sz * 0.3} ${by + sz * 0.2} ${cx + d * sz * 0.2} ${by + sz * 0.12} ${cx + d * sz * 0.26} ${by + sz * 0.06}" fill="none" stroke="${VZ.gloss}" stroke-width="${sz * 0.05}" stroke-linecap="round"/>`; return s; }
  const vzLotus = (cx, by, sz) => `<path d="M${cx} ${by} C${cx - sz * 0.1} ${by - sz * 0.3} ${cx - sz * 0.34} ${by - sz * 0.5} ${cx - sz * 0.46} ${by - sz * 0.86} C${cx - sz * 0.3} ${by - sz * 0.7} ${cx - sz * 0.16} ${by - sz * 0.62} ${cx - sz * 0.1} ${by - sz * 0.6} C${cx - sz * 0.08} ${by - sz * 0.8} ${cx - sz * 0.04} ${by - sz * 0.95} ${cx} ${by - sz * 1.05} C${cx + sz * 0.04} ${by - sz * 0.95} ${cx + sz * 0.08} ${by - sz * 0.8} ${cx + sz * 0.1} ${by - sz * 0.6} C${cx + sz * 0.16} ${by - sz * 0.62} ${cx + sz * 0.3} ${by - sz * 0.7} ${cx + sz * 0.46} ${by - sz * 0.86} C${cx + sz * 0.34} ${by - sz * 0.5} ${cx + sz * 0.1} ${by - sz * 0.3} ${cx} ${by} Z" fill="${VZ.gloss}"/><path d="M${cx} ${by - sz * 0.25} C${cx - sz * 0.06} ${by - sz * 0.5} ${cx - sz * 0.04} ${by - sz * 0.7} ${cx} ${by - sz * 0.82} C${cx + sz * 0.04} ${by - sz * 0.7} ${cx + sz * 0.06} ${by - sz * 0.5} ${cx} ${by - sz * 0.25} Z" fill="${VZ.red}"/>`;
  function vzPalmBand(x0, x1, y, h) { let s = ''; const step = h * 1.25; let k = 0; for (let x = x0; x < x1; x += step, k++) s += k % 2 === 0 ? vzPalmette(x, y + h * 0.92, h * 0.72) : `<g transform="translate(${x} ${y + h * 0.06}) scale(1 -1)">${vzLotus(0, 0, h * 0.66)}</g>`;
    let d = ''; for (let x = x0 - step; x < x1; x += step * 2) d += `M${x} ${y + h * 0.86} C${x + step * 0.35} ${y + h * 0.2} ${x + step * 0.65} ${y + h * 0.2} ${x + step} ${y + h * 0.5} C${x + step * 1.35} ${y + h * 0.8} ${x + step * 1.65} ${y + h * 0.8} ${x + step * 2} ${y + h * 0.86} `;
    s += `<path d="${d}" fill="none" stroke="${VZ.gloss}" stroke-width="${(h * 0.045).toFixed(1)}"/>`; for (let x = x0; x < x1; x += step * 2) s += `<circle cx="${x + step}" cy="${y + h * 0.5}" r="${h * 0.06}" fill="${VZ.gloss}"/>`; return s; }
  const vzTongues = (x0, x1, y, h) => { let s = '', k = 0; const wd = h * 0.36; for (let x = x0; x < x1; x += wd + h * 0.06, k++) s += `<path d="M${x} ${y} H${x + wd} V${y + h * 0.55} C${x + wd} ${y + h} ${x} ${y + h} ${x} ${y + h * 0.55} Z" fill="${k % 2 ? VZ.red : VZ.gloss}"/>`; return s; };
  const vzRays = (x0, x1, yt, yb) => { let s = ''; for (let x = x0; x < x1; x += 56) s += `<path d="M${x + 4} ${yb} L${x + 28} ${yt} L${x + 52} ${yb} Z" fill="${VZ.gloss}"/>`; return s; };
  const VZDEFS = `<filter id="vzMot" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0028 0.0045" numOctaves="4" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.17  0 0 0 0 0.05  1.6 0 0 0 -0.62"/></filter>
<filter id="vzMotL" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.007" numOctaves="3" seed="9" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.92  0 0 0 0 0.62  0 0 0 0 0.38  1.5 0 0 0 -0.78"/></filter>
<filter id="vzWear" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="21" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="na"/><feComponentTransfer in="na" result="holes"><feFuncA type="discrete" tableValues="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1"/></feComponentTransfer><feComposite in="SourceGraphic" in2="holes" operator="out"/></filter>
<filter id="vzGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 -0.4"/></filter>
<pattern id="vzClay" patternUnits="userSpaceOnUse" x="0" y="-200" width="1080" height="2400"><rect width="1080" height="2400" fill="${VZ.clay}"/><rect width="1080" height="2400" filter="url(#vzMot)" opacity="0.55"/><rect width="1080" height="2400" filter="url(#vzMotL)" opacity="0.35"/></pattern>
<pattern id="vzBody" patternUnits="userSpaceOnUse" x="0" y="-200" width="1080" height="2400"><rect width="1080" height="2400" fill="#a9521f"/><rect width="1080" height="2400" fill="${VZ.gloss}" filter="url(#vzWear)"/></pattern>`;
  function buildVase(cfg) {
    const key = 'vase', L = mkLayers(key), o = { key, cache: {}, shards: [] }, VX0 = -1500, VX1 = 3000, W = {}, r = mulberry(88), ST = (p, s) => { const g = $('g', {}, p); g.innerHTML = s; return g; };
    for (const n of ['bg', 'far', 'gr', 'near', 'fg']) { C.PAR[key + '_' + n] = 1; W[n] = $('g', {}, L[n]); }
    ST(C.defs, VZDEFS);
    const px0 = (cfg.panel || [64, 2200])[0], px1 = (cfg.panel || [64, 2200])[1], py0 = 232, py1 = 1560, GROUND = 1400; o.panel = [px0, px1];
    // bg: black glaze body (worn), shoulder tongues, red hairlines, foot rays
    ST(W.bg, `<rect x="${VX0}" y="-200" width="${VX1 - VX0}" height="2400" fill="url(#vzBody)"/><rect x="${VX0}" y="40" width="${VX1 - VX0}" height="110" fill="url(#vzClay)"/>${vzTongues(VX0, VX1, 46, 98)}<rect x="${VX0}" y="162" width="${VX1 - VX0}" height="5" fill="${VZ.red}"/><rect x="${VX0}" y="1610" width="${VX1 - VX0}" height="4" fill="${VZ.red}"/><rect x="${VX0}" y="1622" width="${VX1 - VX0}" height="4" fill="${VZ.red}"/><rect x="${VX0}" y="1690" width="${VX1 - VX0}" height="400" fill="url(#vzClay)"/>${vzRays(VX0, VX1, 1708, 2090)}<rect x="${VX0}" y="1690" width="${VX1 - VX0}" height="6" fill="${VZ.gloss}"/>`);
    // gr: picture panel (frieze) : palmette-lotus band, ground line, meander
    ST(W.gr, `<clipPath id="vzPc"><rect x="${px0}" y="${py0}" width="${px1 - px0}" height="${py1 - py0}"/></clipPath><rect x="${px0}" y="${py0}" width="${px1 - px0}" height="${py1 - py0}" fill="url(#vzClay)"/><g clip-path="url(#vzPc)">${vzPalmBand(px0 + 30, px1 + 60, py0 + 14, 118)}</g><rect x="${px0}" y="${py0 + 142}" width="${px1 - px0}" height="5" fill="${VZ.gloss}"/><rect x="${px0}" y="${GROUND}" width="${px1 - px0}" height="7" fill="${VZ.gloss}"/><g clip-path="url(#vzPc)">${vzMeander(px0 + 6, px1, GROUND + 18, 62)}</g><rect x="${px0}" y="${GROUND + 92}" width="${px1 - px0}" height="5" fill="${VZ.gloss}"/>`);
    const crk = (pts, w, op) => `<path d="M${pts.map((p) => f2(p[0]) + ' ' + f2(p[1])).join(' L')}" fill="none" stroke="${VZ.crackLt}" stroke-width="${w * 0.45}" opacity="${op}" transform="translate(1.6 0.8)"/><path d="M${pts.map((p) => f2(p[0]) + ' ' + f2(p[1])).join(' L')}" fill="none" stroke="${VZ.crackDk}" stroke-width="${w}" opacity="${op}" stroke-linejoin="miter"/>`;
    ST(W.gr, [[[px0 + 866, 396], [px0 + 880, 430], [px0 + 868, 500], [px0 + 902, 560]], [[px0 - 54, 972], [px0 + 40, 990], [px0 + 120, 1030], [px0 + 220, 1080], [px0 + 270, 1180]], [[px0 + 576, 1540], [px0 + 600, 1470], [px0 + 640, 1400], [px0 + 648, 1310]]].map((p) => crk(p, 3, 0.75)).join(''));
    // dark (Cronus cave) variant: purple-umber multiply over the clay + two ember glows
    o.dkG = $('g', { opacity: 0 }, W.gr); R(o.dkG, VX0, -200, VX1 - VX0, 2400, '#5a1f33', { style: 'mix-blend-mode:multiply' }); R(o.dkG, VX0, -200, VX1 - VX0, 2400, lin([[0, '#000', 0.5], [0.55, '#000', 0], [1, '#000', 0.55]]));
    o.coals = (cfg.coals || [px0 + 150, px0 + 820]).map((x, i) => ({ e: E(o.dkG, x, 1330, 330, 360, rad('#c0305a', [[0, 0.65], [0.5, 0.2], [1, 0]]), { style: 'mix-blend-mode:screen' }), i }));
    // crack: pre-planned rays from the origin (default at the baby Zeus spot), pathLength 1000 so dashoffset = progress
    const og = Object.assign({ x: px0 + 520, y: 1230 }, cfg.crack || {}), cg = $('g', {}, W.near); o.cr = [];
    const jag = (p0, ang, len, seg) => { const pts = [p0]; let a = ang, x = p0[0], y = p0[1]; const n = Math.max(3, Math.round(len / seg)); for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.55; x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; pts.push([x, y]); } return pts; };
    const mkCrack = (pts, w, delay) => { const d = 'M' + pts.map((p) => f2(p[0]) + ' ' + f2(p[1])).join(' L'), g = $('g', {}, cg), at = (c, wd, col, op, ex) => $('path', Object.assign({ d, fill: 'none', stroke: col, 'stroke-width': wd, pathLength: 1000, 'stroke-dasharray': '1000 1000', 'stroke-dashoffset': 1000, opacity: op, 'stroke-linejoin': 'miter' }, ex || {}), g);
      o.cr.push({ delay, parts: [[at(0, w * 2.8, '#ffcf70', 0, { 'stroke-linecap': 'round' }), 'glow'], [at(0, w, VZ.crackDk, 1), 'core'], [at(0, w * 0.42, VZ.crackLt, 0.9, { transform: 'translate(1.6 0.8)' }), 'edge']] }); };
    [[-95, 0, 8.6], [-62, 0.05, 6.4], [-14, 0.02, 7.4], [34, 0.06, 5.8], [92, 0, 8.4], [138, 0.08, 6.2], [184, 0.03, 7.6], [-128, 0.07, 6.6], [62, 0.14, 5], [-168, 0.12, 5]].forEach(([deg, dl, w], k) => { const a = deg * Math.PI / 180, len = (Math.abs(Math.sin(a)) > 0.7 ? 1150 : 1000) + r() * 200, pts = jag([og.x, og.y], a, len, 36); mkCrack(pts, w * 1.15, dl);
      for (const f of [0.34, 0.62]) { const q = pts[Math.round(f * (pts.length - 1))], side = r() < 0.5 ? -1 : 1; mkCrack(jag(q, a + side * (0.8 + r() * 0.4), 240 + r() * 220, 30), w * 0.62, dl + 0.2 + f * 0.25); } });
    o.og = og;
    // light + patina group, inside arena above all layers (so it is bent with the pot): diffuse, bands of gloss (only on black glaze, via mask), grain
    o.hl = $('g', {}, C.arena); const mk = gid('vzM'); o.mask = $('mask', { id: mk, maskUnits: 'userSpaceOnUse', x: -300, y: -300, width: 1700, height: 2500 }, C.defs);
    R(o.mask, -300, -300, 1700, 2500, '#fff'); o.mw = $('g', {}, o.mask); o.mwi = $('g', {}, o.mw); for (const [x, y, w, h] of [[VX0, 40, VX1 - VX0, 110], [px0, py0, px1 - px0, py1 - py0], [VX0, 1690, VX1 - VX0, 500]]) R(o.mwi, x, y, w, h, '#202020');
    o.dif = R(o.hl, -300, -300, 1700, 2500, '#fff', { style: 'mix-blend-mode:multiply' }); o.gl = R(o.hl, -300, -300, 1700, 2500, '#fff', { style: 'mix-blend-mode:screen', mask: `url(#${mk})` });
    o.grain = R(o.hl, -300, -300, 1700, 2500, '#000', { filter: 'url(#vzGrain)', opacity: 0.1, style: 'mix-blend-mode:overlay' });
    // wrap filter (feDisplacementMap with cylinder map)
    o.fid = gid('vzF'); const f = $('filter', { id: o.fid, filterUnits: 'userSpaceOnUse', x: -250, y: -150, width: 1580, height: 2220, 'color-interpolation-filters': 'sRGB' }, C.defs);
    o.fim = $('feImage', { x: -250, y: -150, width: 1580, height: 2220, preserveAspectRatio: 'none', result: 'map' }, f); $('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: 320, xChannelSelector: 'R', yChannelSelector: 'G' }, f);
    // shatter overlay (after arena in svg): black backdrop + polygon shards of the wrapped picture
    o.sh = $('g', { display: 'none' }); C.arena.parentNode.insertBefore(o.sh, C.arena.nextSibling); o.snap = $('image', { id: 'vzSnap', x: 0, y: 0, width: 1080, height: 1920 }, C.defs);
    o.shBg = R(o.sh, 0, 0, 1080, 1920, '#050303'); o.shGl = E(o.sh, og.x, 1150, 520, 520, rad('#ffcf70', [[0, 0.5], [1, 0]]), { opacity: 0 });
    const gx = 4, gy = 6, jx = [], rr = mulberry(5); for (let j = 0; j <= gy; j++) { jx[j] = []; for (let i = 0; i <= gx; i++) jx[j][i] = [i * 1080 / gx + (i && i < gx ? (rr() - 0.5) * 150 : 0) + (i === 0 ? -20 : i === gx ? 20 : 0), j * 1920 / gy + (j && j < gy ? (rr() - 0.5) * 170 : 0) + (j === 0 ? -20 : j === gy ? 20 : 0)]; }
    const polys = []; for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const a = jx[j][i], b = jx[j][i + 1], c = jx[j + 1][i + 1], d = jx[j + 1][i]; if ((i + j * 3) % 3 === 0) { polys.push([a, b, c]); polys.push([a, c, d]); } else polys.push([a, b, c, d]); }
    polys.forEach((pl, n) => { const cid = gid('vzS'), cp = $('clipPath', { id: cid }, C.defs); PG(cp, pl, '#000'); const g = $('g', {}, o.sh), cg2 = $('g', { 'clip-path': `url(#${cid})` }, g); $('use', { href: '#vzSnap' }, cg2); PG(g, pl, 'none', { stroke: '#f0b27a', 'stroke-width': 3, opacity: 0.7, 'stroke-linejoin': 'round' });
      const c = pl.reduce((s, p) => [s[0] + p[0] / pl.length, s[1] + p[1] / pl.length], [0, 0]), dx = c[0] - og.x, dy = c[1] - 1150, dl = Math.hypot(dx, dy) || 1; o.shards.push({ g, c, dir: [dx / dl, dy / dl], d: dl, spin: (rr() - 0.5) * 70, k: 0.3 + rr() * 0.9, dl: rr() * 0.12 }); });
    o.flash = R(o.sh, 0, 0, 1080, 1920, '#fff', { opacity: 0 });
    C.arena.removeAttribute('filter'); o.hl.setAttribute('display', 'none');
    o.upd = (t, tr) => {
      const rot = tr('rot', 0), glz = tr('glaze', 1), cr = clamp(tr('crack', 0)), sh = clamp(tr('shatter', 0)), dk = clamp(tr('dark', cfg.dark || 0)), th = Math.round(clamp(tr('theta', 60), 20, 75)), fl = tr('flick', 0.5), gsh = tr('glazeShift', 0);
      Object.values(W).forEach((g) => g.setAttribute('transform', `translate(${f2(-rot * 1080)} 0)`));
      C.arena.setAttribute('filter', `url(#${o.fid})`); o.needSnap = sh > 0.001; o.sh.setAttribute('display', 'none');
      const tf = L.gr.getAttribute('transform') || ''; o.mw.setAttribute('transform', tf); o.mwi.setAttribute('transform', `translate(${f2(-rot * 1080)} 0)`);
      if (o.cache.th !== th || o.cache.gs !== gsh) { o.cache.th = th; o.cache.gs = gsh; vzRebuild(o, th, gsh); }
      o.gl.setAttribute('opacity', f2(clamp(glz, 0, 1.5) / 1.5 * 1.0));
      o.dkG.setAttribute('opacity', f2(dk)); o.coals.forEach((c, i) => c.e.setAttribute('opacity', f2(clamp(0.75 + fl * (0.22 * Math.sin(t * 2.1 + i * 2) + 0.15 * Math.sin(t * 5.3 + i) + 0.1 * Math.sin(t * 0.7 + i * 4))))));
      o.cr.forEach((c) => { const u = clamp((cr - c.delay) / (1 - c.delay)), pr = 1 - Math.pow(1 - u, 1.6); c.parts.forEach(([e, k]) => { e.setAttribute('stroke-dashoffset', f2(1000 * (1 - pr))); if (k === 'glow') e.setAttribute('opacity', f2(u > 0 ? (0.25 + 0.2 * Math.sin(t * 3.1)) * clamp(cr * 1.4) : 0)); else e.setAttribute('opacity', u > 0 ? (k === 'core' ? 1 : 0.9) : 0); }); });
      if (sh > 0.001) { o.shGl.setAttribute('opacity', f2(clamp(sh * 3) * (1 - clamp((sh - 0.7) * 3))));
        o.shards.forEach((s) => { const u = clamp((sh - 0.01 - s.dl) / 0.85), e = u * u * (3 - 2 * u) * 0.6 + u * 0.4, dist = e * (480 + 420 * s.k) * (0.6 + s.d / 700), sc = 1 + e * (0.2 + 1.1 * s.k), a = s.spin * e, gx2 = s.c[0] + s.dir[0] * dist, gy2 = s.c[1] + s.dir[1] * dist + 380 * e * e * (1 - s.k * 0.5); s.g.setAttribute('transform', `translate(${f2(gx2)} ${f2(gy2)}) rotate(${f2(a)}) scale(${f2(sc)}) translate(${f2(-s.c[0])} ${f2(-s.c[1])})`); });
        o.flash.setAttribute('opacity', f2(EASE.smooth(clamp((sh - 0.78) / 0.22)))); }
    };
    return o;
  }
  function vzRebuild(o, th, gsh) {   // diffuse + gloss gradients depend on thetaMax (deg): flat x -> theta is linear, theta = (x-540)*sinM/540
    const tm = th * Math.PI / 180, sinM = Math.sin(tm), xr = 540 * tm / sinM, thL = -0.42, x0 = 540 - xr, x1 = 540 + xr, N = 40, spec = [-0.74 + gsh, 0.86 + gsh];
    const grad = (fn, key) => { const id = gid('vzG'); const g = $('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: f2(x0), x2: f2(x1), y1: 0, y2: 0 }, C.defs); for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N, tt = (x - 540) * sinM / 540; const [c, a] = fn(tt); $('stop', { offset: f2(i / N), 'stop-color': c, 'stop-opacity': a }, g); } o[key].setAttribute('fill', `url(#${id})`); };
    grad((tt) => { const v = Math.round(255 * clamp((0.30 + 0.78 * Math.max(0, Math.cos(tt - thL))) / 1.08)); return [`rgb(${v},${v},${v})`, 1]; }, 'dif');
    grad((tt) => { const t1 = (tt - spec[0]) / 0.075, t2 = (tt - spec[1]) / 0.11, sp = Math.exp(-t1 * t1) * 0.8 + Math.exp(-Math.pow((tt - spec[0] - 0.05) / 0.018, 2)) * 0.35 + Math.exp(-t2 * t2) * 0.3; return ['#b2aaa0', f2(clamp(sp * 0.75))]; }, 'gl');
    const c = vzMap(th); o.fim.setAttribute('href', c);
  }
  function vzMap(th) {   // cylinder map: R = x displacement, G = y displacement (bow), 128 = 0, scale 420 ; region -250..1330 x -150..2070 at half res
    const tm = th * Math.PI / 180, sinM = Math.sin(tm), W2 = 790, H2 = 1110, cv = document.createElement('canvas'); cv.width = W2; cv.height = H2; const cx = cv.getContext('2d'), im = cx.createImageData(W2, H2), d = im.data, eye = 820, bow = 0.13, S = 320;
    for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { const x = -250 + (i + 0.5) * 2, y = -150 + (j + 0.5) * 2, xc = clamp(x, 0, 1080), thh = Math.asin(clamp((xc - 540) / 540, -1, 1) * sinM), dx = 540 + 540 * thh / sinM - xc, sc = 1 - bow * (1 - Math.cos(thh)), dy = eye + (y - eye) / sc - y, k = (j * W2 + i) * 4; d[k] = Math.round(255 * clamp(dx / S + 0.5)); d[k + 1] = Math.round(255 * clamp(dy / S + 0.5)); d[k + 2] = 128; d[k + 3] = 255; }
    cx.putImageData(im, 0, 0); return cv.toDataURL('image/png');
  }

  // prop 'shard': one broken piece of the vase (black glaze, clay, a meander fragment, a hint of figure), lit at the broken rim; tracks 'shardGlow' 0..1
  const SHARD = { build(o) { const g = o.g, pl = [[-58, -6], [-40, -62], [4, -84], [52, -58], [66, -14], [30, 2], [-12, -4]];
      E(g, 4, 2, 78, 11, '#000', { opacity: 0.5 }); o.gl = E(g, 4, -40, 120, 70, rad('#ffd890', [[0, 0.5], [1, 0]]), { opacity: 0 });
      PG(g, pl.map((p) => [p[0] + 4, p[1] + 9]), '#5a2810'); PG(g, pl, '#c8692f'); const cid = gid('shC'), cp = $('clipPath', { id: cid }, C.defs); PG(cp, pl, '#000'); const cg = $('g', { 'clip-path': `url(#${cid})` }, g);
      PG(cg, [[-60, -6], [-44, -50], [-4, -64], [8, -30], [-6, -4]], '#15100d'); PG(cg, [[-4, -64], [20, -80], [30, -50], [8, -30]], '#15100d'); $('path', { d: 'M-40 -44 Q-24 -52 -8 -46 M-38 -30 Q-22 -38 -4 -32 M-36 -16 Q-22 -22 -8 -18', stroke: '#d0844c', 'stroke-width': 1.6, fill: 'none' }, cg); E(cg, 18, -56, 4, 3, '#d0844c');
      $('path', { d: 'M14 -26 H60 M18 -26 V-40 H52 V-30 H26 V-34 H44', stroke: '#15100d', 'stroke-width': 4, fill: 'none' }, cg); R(cg, 8, -20, 70, 4, '#15100d'); PG(cg, [[-60, -6], [30, 2], [66, -14], [66, 4], [-60, 4]], '#7e2c22', { opacity: 0.0 });
      E(cg, 30, -14, 40, 22, rad('#fff', [[0, 0.16], [1, 0]]));
      PG(g, pl, 'none', { stroke: '#f0b27a', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }); $('path', { d: 'M-12 -4 L30 2 L66 -14', stroke: '#26120a', 'stroke-width': 3, fill: 'none' }, g); $('path', { d: 'M-40 -62 L4 -84 L52 -58', stroke: '#fff6d6', 'stroke-width': 1.6, fill: 'none', opacity: 0.6 }, g); },
    update(o, t) { const k = clamp(C.trk('shardGlow', t, 0)); o.gl.setAttribute('opacity', f2(k * (0.7 + 0.3 * Math.sin(t * 2.4)))); } };
  // props (registered into the SAKUGA prop table, see init): 'stone-swaddle' (track 'unwrap' 0..1, 'swGlow' 0..1), 'kylix' (tracks 'beat' ripple, 'tilt' deg)
  const SPROPS = {
    shard: SHARD,
    'stone-swaddle': { build(o) { const g = o.g; E(g, 4, 6, 92, 13, '#000', { opacity: 0.5 }); o.gl = E(g, 0, -40, 140, 90, rad('#ff5a1f', [[0, 0.45], [1, 0]]), { opacity: 0 });
        // cloth capsule (lying infant roll), stone dome emerging at the right end through a cowl of folds
        $('path', { d: 'M-70 0 Q-80 -34 -56 -56 Q-10 -70 34 -60 L40 0Z', fill: '#8c7a62' }, g); $('path', { d: 'M-70 0 Q-80 -34 -56 -56 Q-70 -30 -62 0Z', fill: '#6a5a46' }, g);
        o.stone = $('path', { d: 'M22 0 Q14 -48 38 -74 Q66 -92 92 -66 Q108 -34 98 0Z', fill: '#5a534c' }, g); $('path', { d: 'M44 -72 Q70 -86 90 -62 Q98 -44 94 -30 Q76 -52 44 -72Z', fill: '#7c746a' }, g); $('path', { d: 'M52 -66 L60 -48 L52 -34 M80 -52 L72 -36 L84 -20 M34 -30 L48 -22', stroke: '#2e2924', 'stroke-width': 2.6, fill: 'none' }, g); E(g, 70, -20, 9, 4, '#4f5d3c', { opacity: 0.8 }); E(g, 40, -44, 6, 3, '#4f5d3c', { opacity: 0.7 });
        o.bands = [[-64, '#a08c72'], [-34, '#8c7a62'], [-4, '#a08c72']].map(([x, c], i) => { const b = $('g', {}, g); PG(b, [[x, -1], [x + 30, -1], [x + 52, -56 + i * 2], [x + 22, -62 + i * 2]], c); $('path', { d: `M${x + 3} ${-2} L${x + 25} ${-58 + i * 2}`, stroke: '#5e5040', 'stroke-width': 2.6, fill: 'none' }, b); $('path', { d: `M${x + 28} -2 L${x + 50} ${-56 + i * 2}`, stroke: '#4a3e30', 'stroke-width': 3.4, fill: 'none', opacity: 0.8 }, b); b.__x = x; return b; });
        $('path', { d: 'M18 -2 Q4 -34 32 -66 Q16 -40 26 -2Z', fill: '#a08c72' }, g); $('path', { d: 'M18 -2 Q4 -34 32 -66', stroke: '#3a2e22', 'stroke-width': 3, fill: 'none' }, g);
        $('path', { d: 'M-72 -26 Q-20 -14 36 -28', stroke: '#3a2e22', 'stroke-width': 3.4, fill: 'none' }, g); E(g, -22, -18, 6, 6, '#3a2e22'); $('path', { d: 'M-22 -18 q-8 14 -14 22 M-22 -18 q4 14 2 22', stroke: '#3a2e22', 'stroke-width': 2.4, fill: 'none' }, g);
        o.tail = $('path', { d: 'M-66 -34 q-30 10 -40 40', stroke: '#8c7a62', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' }, g); $('path', { d: 'M-70 0 Q-80 -34 -56 -56 L-52 -42 Q-66 -30 -62 0Z', fill: '#ff5a1f', opacity: 0.3 }, g); },
      update(o, t) { const u = clamp(C.trk(o.p.track || 'unwrap', t, 0)), gw = C.trk('swGlow', t, 0); o.gl.setAttribute('opacity', f2(gw * (0.8 + 0.2 * Math.sin(t * 2)))); o.bands.forEach((b, i) => { const k = clamp(u * 1.4 - i * 0.2); b.setAttribute('transform', `translate(${f2((i - 1) * 40 * k)} ${f2(18 * k)}) rotate(${f2((i - 1) * 40 * k)} ${b.__x + 18} 0)`); b.setAttribute('opacity', f2(1 - 0.35 * k)); }); o.tail.setAttribute('d', `M-66 -34 q${f2(-30 - 30 * u)} ${f2(10 - 20 * u)} ${f2(-40 - 40 * u)} ${f2(40)}`); } },
    kylix: { build(o) { const g = o.g; E(g, 0, 4, 58, 8, '#000', { opacity: 0.35 }); o.cup = $('g', {}, g); const c = o.cup; R(c, -5, -42, 10, 42, '#a07a22'); E(c, 0, 0, 36, 8, '#e8b84a'); $('path', { d: 'M-54 -76 Q-46 -36 0 -32 Q46 -36 54 -76Z', fill: '#e8b84a' }, c); $('path', { d: 'M-50 -70 Q-42 -42 -30 -38', stroke: '#fff6d6', 'stroke-width': 3, fill: 'none', opacity: 0.55 }, c); for (const s of [-1, 1]) $('path', { d: `M${s * 54} -72 q${s * 28} -4 ${s * 22} 22 q${-s * 4} 14 ${-s * 28} 10`, stroke: '#a07a22', 'stroke-width': 6, fill: 'none' }, c);
        E(c, 0, -76, 54, 9, '#4a1f3a'); o.rg = E(c, 0, -76, 20, 4, 'none', { stroke: '#a8a0c0', 'stroke-width': 1.8, opacity: 0 }); E(c, -18, -77, 14, 2.4, '#fff6d6', { opacity: 0.25 }); },
      update(o, t) { const b = clamp(C.trk(o.p.beatTrack || 'beat', t, 0)), q = (t * 1.1) % 1; o.rg.setAttribute('rx', f2(20 + 38 * q * b)); o.rg.setAttribute('ry', f2(4 + 6 * q * b)); o.rg.setAttribute('opacity', f2(b * (1 - q) * 0.7)); o.cup.setAttribute('transform', `rotate(${f2(C.trk('tilt', t, 0))} 0 0)`); } },
  };
  const BUILD = { 'station-rain': buildStation, underpass: buildUnderpass, izakaya: buildIzakaya, 'apartment-kitchen': buildKitchen, 'edo-night': buildEdo, clinic: buildClinic, 'classroom-1979': buildClassroom, 'gifu-street': buildExterior('gifu-street'), schoolyard: buildExterior('schoolyard'), 'school-gate': buildExterior('school-gate'), othrys: buildOthrys, 'olympus-storm': buildOlympus('storm'), 'olympus-feast': buildOlympus('feast'), vase: buildVase };
  G.SETS = {
    init(ctx) { C = ctx; SET = {}; const SA = G.SAKUGA; if (SA && !SA.__zeusProps) { SA.__zeusProps = 1; const h = SA.hasProp, b = SA.buildProp, u = SA.updateProp; SA.hasProp = (ty) => !!SPROPS[ty] || h(ty); SA.buildProp = (o) => (SPROPS[o.p.type] ? SPROPS[o.p.type].build(o) : b(o)); SA.updateProp = (o, t) => (SPROPS[o.p.type] ? SPROPS[o.p.type].update(o, t) : u(o, t)); } },
    build() { const cfg = C.TL.sets || {}; for (const k in BUILD) { const s = BUILD[k](cfg[k] || {}); s.ev = normEv(C.TL.lightsOut || []); SET[k] = s; } },
    update(t, sc) {
      const tr = (name, d) => C.trk(name, t, d); if (SET.vase) { const on = sc === 'vase'; SET.vase.hl.setAttribute('display', on ? 'inline' : 'none'); if (!on) { C.arena.removeAttribute('filter'); SET.vase.sh.setAttribute('display', 'none'); } } for (const k in SET) { if (k !== sc) continue; SET[k].upd(t, tr); } },
    async ready() { const v = SET.vase; if (!v || v.sh.getAttribute('data-off')) return; if (v.cache.th) await new Promise((res) => { const im = new Image(); im.onload = im.onerror = res; im.src = v.fim.getAttribute('href'); });
      if (v.needSnap) { v.needSnap = false; const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(C.svg)); await img.decode(); const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; cv.getContext('2d').drawImage(img, 0, 0, 1080, 1920); v.snap.setAttribute('href', cv.toDataURL('image/png')); v.sh.setAttribute('display', 'inline'); } },
    updateActor(d, ta) { const b = C.track(d.cues, 'blur', ta, d.blur || 0), dm = C.track(d.cues, 'dim', ta, d.dim === undefined ? 1 : d.dim); const f = (b > 0.05 ? `blur(${f2(b)}px) ` : '') + (dm < 0.995 ? `brightness(${f2(dm)})` : ''); if (d.__sf !== f) { d.__sf = f; d.wrap.style.filter = f; } },
  };
  function normEv(list) { return list.map((e, n) => (typeof e === 'number' ? { t: e, i: n, on: false } : Object.assign({ on: false }, e))); }
})(window);
