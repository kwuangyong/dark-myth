// sets.js - kuchisake-onna backdrops (loaded after sakuga.js): scenes 'station-rain', 'underpass', 'izakaya', 'apartment-kitchen' (v3) + 'edo-night', 'clinic', 'classroom-1979', 'gifu-street', 'schoolyard', 'school-gate' (v4) + 'tenochtitlan-night', 'rio-camino', 'casa-adobe', 'plaza-colonial' (v5, ep la-llorona).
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
  // ----------------------------------------------------------------------------------------------- v5 (ep la-llorona): tenochtitlan-night, rio-camino, casa-adobe, plaza-colonial
  // Tracks: tenochtitlan-night: wind (torch/reed sway 0..1, default 1), mist; rio-camino: head (pickup headlights 0..1, default 1; flickers below 1), mist, wind;
  //         casa-adobe: cold (0 warm .. 1 cold blue), curtain (billow 0..1, default .3), part (curtain parts 0..1), drip (ceiling drip on/off 0..1), puddle (0..1);
  //         plaza-colonial: lantFlick, wind.  Config: sets:{ 'rio-camino':{ truck:{x} } }
  function flame(g, x, y, s, o) {   // torch flame: 2 polygons + glow, animated in upd via o.torches
    const glow = E(g, x, y - 30 * s, 130 * s, 150 * s, rad('#ff9a40', [[0, 0.6], [0.5, 0.2], [1, 0]])), fl = $('polygon', { points: '', fill: '#ff9a3a' }, g), fl2 = $('polygon', { points: '', fill: '#fff0b8' }, g);
    o.torches.push({ glow, fl, fl2, x, y, s, ph: (x * 0.0137) % 6.28 }); return glow;
  }
  function tickTorches(o, t, wind) {
    o.torches.forEach((q) => { const a = Math.sin(t * 6.3 + q.ph) * 0.5 + Math.sin(t * 9.1 + q.ph * 2) * 0.3 + Math.sin(t * 2.3 + q.ph) * 0.4, s = q.s, x = q.x, y = q.y, k = 1 + 0.16 * a, sw = a * 5 * wind * s;
      q.fl.setAttribute('points', [[x - 11 * s, y], [x - 8 * s, y - 24 * s], [x + sw * 0.4, y - 56 * s * k], [x + 8 * s, y - 22 * s], [x + 11 * s, y]].map((p) => f2(p[0]) + ',' + f2(p[1])).join(' '));
      q.fl2.setAttribute('points', [[x - 5 * s, y], [x - 3 * s, y - 14 * s], [x + sw * 0.25, y - 32 * s * k], [x + 4 * s, y - 12 * s], [x + 5 * s, y]].map((p) => f2(p[0]) + ',' + f2(p[1])).join(' '));
      q.glow.setAttribute('opacity', f2(clamp(0.82 + 0.18 * a))); });
  }
  const mistTick = (o, t) => o.mist.forEach((m) => { m.e.setAttribute('cx', f2(m.x + 90 * Math.sin(t * 0.1 + m.ph))); m.e.setAttribute('opacity', f2(0.7 + 0.3 * Math.sin(t * 0.17 + m.ph))); });
  function stars(g, r, n, y0, y1, col) { for (let i = 0; i < n; i++) E(g, X0 + r() * (X1 - X0), y0 + r() * (y1 - y0), 1 + r() * 1.5, 1 + r() * 1.5, col || '#e8f0ff', { opacity: 0.2 + 0.6 * r() }); }

  function buildTeno(cfg) {   // Tenochtitlan 1509-ish: lake at night, stone causeway (actors stand on it, feet y~1080), Templo Mayor on an island, torches, smoke
    const L = mkLayers('tenochtitlan-night'), o = { key: 'tenochtitlan-night', torches: [], mist: [], smoke: [], moonR: [], reeds: [] }, r = mulberry(61);
    R(L.bg, X0, -1600, X1 - X0, 2800, lin([[0, '#02040a'], [0.45, '#0b1626'], [0.72, '#1f3550'], [1, '#4c6e88']]));
    stars(L.bg, r, 110, -300, 640); E(L.bg, 780, 300, 360, 360, rad('#cfe0ff', [[0, 0.34], [0.5, 0.1], [1, 0]])); E(L.bg, 780, 300, 80, 80, '#eef4ff'); E(L.bg, 800, 320, 22, 18, '#c4d2ec', { opacity: 0.5 }); E(L.bg, 756, 282, 14, 12, '#c4d2ec', { opacity: 0.4 });
    const mt = $('g', { style: 'filter:blur(2px)' }, L.bg); PG(mt, [[-1500, 900], [-900, 800], [-400, 700], [-120, 640], [60, 700], [240, 650], [420, 760], [700, 830], [1000, 800], [1300, 760], [1500, 880], [2000, 900], [3000, 900]], '#0a1220');
    PG(mt, [[1380, 900], [1560, 700], [1640, 640], [1700, 628], [1760, 640], [1830, 700], [2050, 900]], '#0b1424'); E(mt, 1700, 560, 70, 110, rad('#9ab0cc', [[0, 0.3], [1, 0]]), {}); o.smoke.push({ e: E(L.bg, 1710, 560, 40, 70, rad('#a8b8d0', [[0, 0.4], [1, 0]])), x: 1710, y: 560, ph: 0 }, { e: E(L.bg, 1730, 470, 60, 90, rad('#a8b8d0', [[0, 0.3], [1, 0]])), x: 1730, y: 470, ph: 2 });
    E(L.bg, 540, 900, 1800, 120, rad('#7a9cc0', [[0, 0.34], [1, 0]]));
    // far: city on the water (low white-stone blocks with a few torches) + ripples of light
    R(L.far, X0, 880, X1 - X0, 40, '#0a121c', { opacity: 0.8 });
    for (let x = X0; x < X1; x += 70 + r() * 80) { const w = 50 + r() * 90, h = 24 + r() * 56; R(L.far, x, 884 - h, w, h + 12, '#1c2a3c'); R(L.far, x, 884 - h, w, 4, '#6a84a4', { opacity: 0.6 }); if (r() < 0.4) R(L.far, x + w * 0.3, 884 - h * 0.6, 8, 10, '#ffb860', { opacity: 0.8 }); }
    for (let i = 0; i < 9; i++) { const x = -1300 + i * 420 + r() * 120; E(L.far, x, 880, 60, 24, rad('#ff9a40', [[0, 0.45], [1, 0]])); }
    // gr: lake, Templo Mayor island, causeway to it, foreground causeway strip with torches
    R(L.gr, X0, 900, X1 - X0, 800, lin([[0, '#223a54'], [0.2, '#142638'], [1, '#070d16']]));
    for (let i = 0; i < 16; i++) { const y = 928 + i * 8 + i * i * 0.9, w = 18 + i * 12; o.moonR.push({ e: E(L.gr, 780, y, w, 2 + i * 0.25, '#dfeaff', { opacity: 0.5 - i * 0.025 }), x: 780, ph: i * 0.7 }); }
    const T = $('g', {}, L.gr); R(T, 460, 930, 700, 18, '#12202e'); E(T, 800, 934, 380, 14, '#000', { opacity: 0.35 });
    const tiers = [[490, 1110, 880, '#2a3446'], [530, 1070, 830, '#303a4e'], [580, 1020, 780, '#364256'], [640, 960, 735, '#3c4a60'], [700, 900, 692, '#42526a']];
    for (const [x0, x1, y0, c] of tiers) { R(T, x0, y0, x1 - x0, 934 - y0 + 4, c); R(T, x0, y0, x1 - x0, 6, '#8aa4c4', { opacity: 0.55 }); R(T, x1 - 60, y0, 60, 934 - y0, '#000', { opacity: 0.25 }); }
    PG(T, [[760, 934], [840, 934], [818, 692], [782, 692]], '#566a86'); for (let k = 0; k < 14; k++) R(T, 764 + k * 0.9, 696 + k * 17, 72 - k * 1.8, 3, '#1a2434', { opacity: 0.7 });
    R(T, 716, 640, 88, 56, '#242e40'); R(T, 716, 636, 88, 8, '#7a2a30'); R(T, 836, 640, 88, 56, '#242e40'); R(T, 836, 636, 88, 8, '#2a5a8a'); R(T, 806, 660, 28, 36, '#07090f');
    for (const [x, y] of [[500, 880], [1100, 880], [540, 830], [1060, 830], [590, 780], [1010, 780], [700, 692], [900, 692], [760, 640]]) { R(T, x - 2, y - 26, 4, 26, '#1a1208'); flame(T, x, y - 26, 0.42, o); }
    for (let k = 0; k < 3; k++) o.smoke.push({ e: E(L.gr, 810, 600, 46, 70, rad('#b8c8dc', [[0, 0.32], [1, 0]])), x: 810, y: 620, ph: k * 2.1 });
    PG(L.gr, [[420, 1056], [760, 1056], [860, 940], [820, 940]], '#2e3a4c'); PG(L.gr, [[560, 1056], [680, 1056], [846, 940], [832, 940]], '#3a4a60', { opacity: 0.8 });
    for (let i = 0; i < 6; i++) { const u = i / 5, x = lerp(600, 840, u) + 28 * (1 - u), y = lerp(1050, 948, u); flame(L.gr, x - 30 * (1 - u) - 6, y - 16 * (1 - u) - 4, 0.22 + 0.2 * (1 - u), o); }
    // foreground causeway (stone deck, actors stand here) + torches
    R(L.gr, X0, 1050, X1 - X0, 84, lin([[0, '#586878'], [1, '#34404e']])); R(L.gr, X0, 1050, X1 - X0, 5, '#b4c6dc', { opacity: 0.6 }); R(L.gr, X0, 1134, X1 - X0, 70, lin([[0, '#1c242e'], [1, '#080c12']]));
    for (let x = X0; x < X1; x += 130) { R(L.gr, x, 1055, 3, 79, '#1c2430', { opacity: 0.7 }); } for (let x = X0 + 60; x < X1; x += 130) R(L.gr, x, 1134, 3, 70, '#0a0e14', { opacity: 0.8 }); R(L.gr, X0, 1092, X1 - X0, 3, '#1c2430', { opacity: 0.6 });
    for (let x = -1000; x < 2800; x += 440) { const px = x + (x % 3) * 10; R(L.gr, px - 7, 860, 14, 200, '#2a1a10'); R(L.gr, px - 22, 848, 44, 14, '#3a2418'); R(L.gr, px - 7, 860, 4, 200, '#000', { opacity: 0.4 }); flame(L.gr, px, 848, 1.0, o); }
    E(L.gr, 540, 1060, 1500, 36, rad('#ff9a40', [[0, 0.16], [1, 0]]));
    for (let i = 0; i < 4; i++) o.mist.push({ e: E(L.near, -600 + i * 1000, 1000, 800, 70, rad('#9fb8d8', [[0, 0.3], [1, 0]])), x: -600 + i * 1000, ph: i * 1.4 });
    const rg = $('g', {}, L.fg); for (const [x, h, s] of [[-420, 520, 1], [-380, 400, 0.8], [-340, 620, 1.1], [-470, 330, 0.7], [1420, 540, 1], [1470, 420, 0.8]]) { const j = $('g', {}, rg); poly2(j, [[x - 3, 1200], [x + 3, 1200], [x + 2, 1200 - h], [x - 2, 1200 - h]], '#060a10'); E(j, x, 1200 - h + 24, 8, 36, '#0a0e16'); o.reeds.push({ g: j, x, y: 1200, ph: x * 0.01, s }); }
    o.upd = (t, tr) => { const w = tr('wind', 1); tickTorches(o, t, w); mistTick(o, t); o.moonR.forEach((m, i) => m.e.setAttribute('opacity', f2((0.5 - i * 0.025) * (0.6 + 0.4 * Math.sin(t * 1.3 + m.ph))))); o.smoke.forEach((s) => { const q = (t * 0.07 + s.ph * 0.3) % 1; s.e.setAttribute('cy', f2(s.y - q * 220)); s.e.setAttribute('cx', f2(s.x + 40 * q + 10 * Math.sin(t * 0.5 + s.ph))); s.e.setAttribute('opacity', f2(Math.sin(q * Math.PI) * 0.9)); });
      o.reeds.forEach((q) => q.g.setAttribute('transform', `rotate(${f2((2.2 + 1.2 * Math.sin(t * 0.4 + q.ph)) * w * Math.sin(t * 0.9 + q.ph * 3))} ${q.x} ${q.y})`)); };
    return o;
  }
  const poly2 = (p, pts, fill, ex) => PG(p, pts, fill, ex);

  function buildRio(cfg) {   // rural Mexico, night: dirt road, slow river, old pickup with headlights, hills with agave + cactus, village lights
    const L = mkLayers('rio-camino'), o = { key: 'rio-camino', mist: [], reeds: [], flies: [] }, r = mulberry(71), TX0 = ((cfg && cfg.truck) || {}).x === undefined ? 760 : cfg.truck.x;
    R(L.bg, X0, -1600, X1 - X0, 2800, lin([[0, '#02050c'], [0.5, '#0a1a2c'], [0.78, '#16384a'], [1, '#2a5a6a']]));
    stars(L.bg, r, 130, -300, 640); E(L.bg, 300, 270, 380, 380, rad('#d8e8ff', [[0, 0.32], [0.5, 0.1], [1, 0]])); E(L.bg, 300, 270, 74, 74, '#f2f6ff'); E(L.bg, 280, 252, 18, 16, '#c4d4ee', { opacity: 0.5 });
    for (let i = 0; i < 5; i++) E(L.bg, -400 + i * 600 + r() * 200, 380 + r() * 200, 240 + r() * 120, 24 + r() * 14, '#9ab4d4', { opacity: 0.1, style: 'filter:blur(8px)' });
    const hl = $('g', { style: 'filter:blur(2px)' }, L.bg); PG(hl, [[-1500, 900], [-1100, 760], [-700, 800], [-300, 700], [100, 790], [500, 740], [900, 820], [1300, 730], [1700, 800], [2100, 750], [3000, 900]], '#0a1624');
    const fh = $('g', {}, L.far); PG(fh, [[-1500, 930], [-1000, 840], [-600, 870], [-200, 820], [300, 880], [700, 850], [1200, 890], [1700, 830], [2200, 880], [3000, 930]], '#0c1c24');
    for (let x = -1400; x < 2800; x += 150 + r() * 220) { const h = 40 + r() * 90, y = 880 + r() * 24; if (r() < 0.55) { R(fh, x - 3, y - h, 7, h, '#08141a'); R(fh, x - 18, y - h * 0.6, 12, 6, '#08141a'); R(fh, x - 18, y - h * 0.6 - 22, 6, 24, '#08141a'); R(fh, x + 6, y - h * 0.75, 14, 6, '#08141a'); R(fh, x + 15, y - h * 0.75 - 26, 6, 28, '#08141a'); } else for (let k = -3; k <= 3; k++) PG(fh, [[x, y], [x + k * 10 - 3, y - 30 - Math.abs(k) * -3], [x + k * 10 + 3, y - 30 - Math.abs(k) * -3]], '#0a1c22'); }
    for (let k = 0; k < 8; k++) { const x = 1100 + k * 46 + r() * 20, y = 872 + r() * 14; R(fh, x, y - 20, 22, 20, '#0a1218'); PG(fh, [[x - 3, y - 20], [x + 11, y - 30], [x + 25, y - 20]], '#080e14'); if (r() < 0.7) R(fh, x + 8, y - 12, 5, 6, '#ffc870', { opacity: 0.85 }); } R(fh, 1478, 840, 20, 56, '#0a1218'); PG(fh, [[1474, 840], [1488, 820], [1502, 840]], '#080e14');
    for (let x = -1300; x < 2800; x += 560) { R(fh, x, 780, 8, 130, '#06101a'); R(fh, x - 36, 790, 80, 5, '#06101a'); $('path', { d: `M${x - 36} 794Q${x + 250} 840 ${x + 524} 794`, stroke: '#06101a', 'stroke-width': 2, fill: 'none' }, fh); }
    // gr: river band + reflection + near bank, road, fence, truck
    R(L.gr, X0, 925, X1 - X0, 110, lin([[0, '#1c4252'], [1, '#0c2230']])); for (let i = 0; i < 9; i++) { const y = 934 + i * 11; o.mist.push({ e: E(L.gr, 300 + (i % 2 ? 14 : -14), y, 20 + i * 14, 1.8 + i * 0.12, '#e8f2ff', { opacity: 0.46 - i * 0.03 }), x: 300, ph: i * 0.9, isRef: true }); }
    for (let i = 0; i < 18; i++) E(L.gr, -1000 + i * 190 + r() * 80, 940 + r() * 80, 40 + r() * 50, 1.6, '#aac8e0', { opacity: 0.25 });
    for (let x = -1300; x < 2800; x += 22 + r() * 40) { const h = 24 + r() * 50, g = $('g', {}, L.gr); poly2(g, [[x - 2, 936], [x + 2, 936], [x + 1, 936 - h], [x - 1, 936 - h]], '#071218'); if (r() < 0.4) E(g, x, 936 - h + 5, 3, 9, '#0a1a20'); }
    R(L.gr, X0, 1008, X1 - X0, 700, lin([[0, '#42382a'], [0.25, '#2e281e'], [1, '#100e0a']])); R(L.gr, X0, 1004, X1 - X0, 10, '#1a2218');
    PG(L.gr, [[-300, 1190], [1500, 1190], [1500, 1130], [-300, 1130]], '#52463a', { opacity: 0.5 });
    for (const dy of [0, 36]) $('path', { d: `M${X0} ${1086 + dy}Q540 ${1070 + dy} ${X1} ${1090 + dy}`, stroke: '#14100a', 'stroke-width': 7, fill: 'none', opacity: 0.55 }, L.gr);
    for (let i = 0; i < 60; i++) E(L.gr, X0 + r() * (X1 - X0), 1030 + r() * 160, 3 + r() * 6, 2 + r() * 2, r() < 0.5 ? '#6a5c48' : '#241e16', { opacity: 0.7 });
    for (let x = -1300; x < 2800; x += 150) { R(L.gr, x, 958, 7, 66, '#1c1610'); } $('path', { d: `M${X0} 972L${X1} 972M${X0} 992L${X1} 992`, stroke: '#0a0806', 'stroke-width': 2, fill: 'none' }, L.gr);
    for (const x of [-700, 420, 1900]) { const g = $('g', {}, L.gr); for (let k = -4; k <= 4; k++) PG(g, [[x, 1010], [x + k * 24 - 6, 960 - Math.abs(k) * -4 - 20], [x + k * 24 + 6, 960 - Math.abs(k) * -4 - 20]], '#0a1a18'); }
    // pickup (faces LEFT: hood left, bed right); origin = ground under the middle. Headlights light the road leftwards.
    const tk = $('g', { transform: `translate(${TX0} 1086)` }, L.gr); const TB = '#2c5a64', TBD = '#1a3a44', TBL = '#6aa0ac';
    E(tk, 0, 6, 330, 22, '#000', { opacity: 0.45 });
    R(tk, -250, -118, 500, 70, TB); PG(tk, [[-250, -118], [-206, -128], [-190, -150], [-150, -150], [-150, -118]], TB); R(tk, -250, -118, 500, 8, TBL, { opacity: 0.45 }); R(tk, -250, -64, 500, 18, TBD);
    PG(tk, [[-150, -118], [-110, -188], [-20, -192], [40, -188], [66, -118]], TB); PG(tk, [[-132, -122], [-102, -178], [-28, -182], [-24, -122]], '#0a1822'); PG(tk, [[-14, -122], [-12, -182], [36, -178], [54, -122]], '#0a1822'); PG(tk, [[-132, -122], [-102, -178], [-84, -178], [-114, -122]], '#9ac0d4', { opacity: 0.28 });
    R(tk, 96, -128, 154, 12, TBD); R(tk, 96, -148, 6, 28, TBD); R(tk, 244, -148, 6, 28, TBD);
    E(tk, -176, -52, 46, 46, '#08090c'); E(tk, -176, -52, 22, 22, '#46505a'); E(tk, 150, -52, 46, 46, '#08090c'); E(tk, 150, -52, 22, 22, '#46505a'); E(tk, -176, -52, 54, 20, TBD, { opacity: 0 });
    PG(tk, [[-268, -90], [-250, -90], [-250, -50], [-272, -50]], '#9aa4ac'); R(tk, -252, -104, 12, 22, '#e8f0ff');
    R(tk, 246, -108, 8, 24, '#c02a2a'); E(tk, 250, -96, 36, 30, rad('#ff3030', [[0, 0.5], [1, 0]]));
    R(tk, -128, -176, 5, 30, '#0a1218'); E(tk, -122, -150, 5, 5, '#8a2a2a');
    o.cone = PG(L.gr, [[TX0 - 262, 986], [TX0 - 262, 1010], [TX0 - 1100, 1190], [TX0 - 1100, 900]], lin([[0, '#fff0b8', 0], [1, '#fff0b8', 0.55]], 1, 0)); o.spill = E(L.gr, TX0 - 640, 1100, 560, 70, rad('#fff0b8', [[0, 0.5], [1, 0]])); o.hl = E(tk, -262, -96, 70, 70, rad('#fff0c0', [[0, 0.9], [0.4, 0.3], [1, 0]]));
    // near + fg: roadside grass, tall blades, mist, fireflies
    for (let i = 0; i < 3; i++) o.mist.push({ e: E(L.near, -500 + i * 1100, 1010, 900, 60, rad('#9fc0d0', [[0, 0.28], [1, 0]])), x: -500 + i * 1100, ph: i * 1.1 });
    for (let x = -1300; x < 2800; x += 70 + r() * 60) { const g = $('g', {}, L.fg), h = 60 + r() * 120; for (let k = -2; k <= 2; k++) PG(g, [[x + k * 8 - 3, 1250], [x + k * 8 + 3, 1250], [x + k * 14, 1250 - h * (1 - Math.abs(k) * 0.16)]], '#050a0c'); o.reeds.push({ g, x, y: 1250, ph: x * 0.01 }); }
    o.flies = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ e: E(L.near, 0, 0, 3, 3, '#e8ffa0', { opacity: 0 }), x: -200 + i * 190, y: 960 + (i % 3) * 40, ph: i * 1.7 }));
    o.upd = (t, tr) => { const w = tr('wind', 1), hd = tr('head', 1), fk = hd < 0.995 ? hd * (0.55 + 0.45 * (hash(Math.floor(t * 11) * 1.7) > 0.45 ? 1 : 0)) : 1; o.cone.setAttribute('opacity', f2(fk)); o.spill.setAttribute('opacity', f2(fk)); o.hl.setAttribute('opacity', f2(fk));
      o.mist.forEach((m) => { if (m.isRef) { m.e.setAttribute('cx', f2(m.x + 9 * Math.sin(t * 0.9 + m.ph))); m.e.setAttribute('opacity', f2((0.46 - 0.03 * m.ph / 0.9) * (0.6 + 0.4 * Math.sin(t * 1.6 + m.ph)))); } else { m.e.setAttribute('cx', f2(m.x + 90 * Math.sin(t * 0.1 + m.ph))); m.e.setAttribute('opacity', f2(0.7 + 0.3 * Math.sin(t * 0.17 + m.ph))); } });
      o.reeds.forEach((q) => q.g.setAttribute('transform', `rotate(${f2((1.6 + 0.8 * Math.sin(t * 0.4 + q.ph)) * w * Math.sin(t * 0.8 + q.ph * 3))} ${q.x} ${q.y})`));
      o.flies.forEach((f) => { const q = t * 0.25 + f.ph; f.e.setAttribute('cx', f2(f.x + 60 * Math.sin(q * 1.3))); f.e.setAttribute('cy', f2(f.y + 30 * Math.sin(q * 1.9 + 1))); f.e.setAttribute('opacity', f2(0.2 + 0.8 * Math.max(0, Math.sin(t * 1.6 + f.ph * 3)))); }); };
    return o;
  }

  function buildCasa(cfg) {   // adobe house interior: warm lamp light <-> cold blue (track cold), window, cloth curtain in front (near layer, translucent), ceiling drip + puddle
    const L = mkLayers('casa-adobe'), o = { key: 'casa-adobe', warm: [], drip: null }, r = mulberry(81);
    R(L.bg, X0, -1600, X1 - X0, 3200, '#0a0604');
    R(L.far, X0, 150, X1 - X0, 880, lin([[0, '#6a4e36'], [0.5, '#8a6a4a'], [1, '#4a3626']]));
    for (let i = 0; i < 70; i++) E(L.far, X0 + r() * (X1 - X0), 260 + r() * 700, 40 + r() * 120, 18 + r() * 50, r() < 0.5 ? '#b89a76' : '#3a281c', { opacity: 0.1 + 0.14 * r() });
    R(L.far, X0, 780, X1 - X0, 250, '#c8b698', { opacity: 0.22 }); R(L.far, X0, 774, X1 - X0, 8, '#2a1c12', { opacity: 0.5 });
    R(L.far, X0, 150, X1 - X0, 110, lin([[0, '#1c120a'], [1, '#2a1a10']])); for (let x = -1400; x < 2900; x += 200) { R(L.far, x, 150, 150, 110, '#3a2416'); R(L.far, x, 150, 150, 8, '#5a3c26', { opacity: 0.6 }); E(L.far, x + 75, 262, 62, 8, '#000', { opacity: 0.3 }); }
    const dr = $('g', {}, L.far); PG(dr, [[-190, 1004], [-190, 420], [-120, 330], [-30, 300], [60, 330], [130, 420], [130, 1004]], '#050a18'); E(dr, -30, 700, 150, 360, rad('#4a78b8', [[0, 0.3], [1, 0]])); for (const x of [-30]) { E(dr, x, 420, 40, 40, '#dfeaff', { opacity: 0.7 }); } PG(dr, [[-210, 1004], [-210, 410], [-120, 310], [-30, 280], [60, 310], [150, 410], [150, 1004], [130, 1004], [130, 420], [60, 330], [-30, 300], [-120, 330], [-190, 420], [-190, 1004]], '#4a3422');
    const win = $('g', {}, L.far); R(win, 700, 340, 320, 400, lin([[0, '#06101e'], [1, '#14284a']])); E(win, 940, 430, 40, 40, '#e0ecff', { opacity: 0.8 }); E(win, 860, 540, 320, 320, rad('#6a98d8', [[0, 0.26], [1, 0]])); for (const [x, y, w, h] of [[690, 330, 340, 14], [690, 726, 340, 14], [690, 330, 14, 410], [1016, 330, 14, 410], [854, 340, 10, 400], [700, 534, 320, 10]]) R(win, x, y, w, h, '#3a2416'); R(win, 680, 740, 360, 18, '#4a2e1c');
    const sh = $('g', {}, L.far); R(sh, 250, 480, 300, 14, '#4a2e1c'); R(sh, 270, 494, 10, 40, '#2a1a10'); R(sh, 520, 494, 10, 40, '#2a1a10');
    for (const [x, c] of [[300, '#8a2a24'], [370, '#c8b890'], [440, '#4a6a58']]) { E(sh, x, 458, 22, 24, c, { opacity: 0.9 }); R(sh, x - 10, 430, 20, 8, '#1a100a'); }
    const vl = $('g', {}, L.far); R(vl, 480, 400, 36, 80, '#c8d4e0', { opacity: 0.35 }); o.warm.push(E(L.far, 498, 420, 130, 150, rad('#ffb050', [[0, 0.6], [1, 0]]))); E(vl, 498, 440, 4, 4, '#ffd890'); R(vl, 496, 410, 5, 16, '#ffe0a0');
    R(L.far, 150, 560, 10, 90, '#2a1a10'); R(L.far, 120, 584, 70, 10, '#2a1a10'); for (let k = 0; k < 7; k++) E(L.far, 1100 + (k % 2) * 6, 380 + k * 28, 9, 15, '#a82a20', { opacity: 0.95 }); R(L.far, 1098, 360, 4, 220, '#2a1a10');
    // gr: floor, table, lamp, bench
    R(L.gr, X0, 1004, X1 - X0, 900, pattern(gid('pt'), 160, 90, (p) => { R(p, 0, 0, 160, 90, '#7a4a30'); R(p, 0, 0, 160, 4, '#2a160c'); R(p, 80, 0, 4, 90, '#2a160c'); R(p, 0, 45, 160, 2, '#a06a48', { opacity: 0.4 }); })); R(L.gr, X0, 1004, X1 - X0, 900, lin([[0, '#000', 0.2], [1, '#000', 0.75]])); R(L.gr, X0, 1000, X1 - X0, 8, '#1a0e08');
    R(L.gr, 100, 900, 380, 20, '#5a3a24'); R(L.gr, 100, 900, 380, 5, '#9a6c46', { opacity: 0.7 }); R(L.gr, 120, 920, 16, 110, '#2a1a10'); R(L.gr, 444, 920, 16, 110, '#2a1a10'); E(L.gr, 290, 1040, 220, 16, '#000', { opacity: 0.3 });
    R(L.gr, 330, 866, 40, 34, '#c8d0d0'); R(L.gr, 330, 866, 40, 5, '#6a7a80'); E(L.gr, 296, 884, 34, 30, '#3a4a58');
    const lp = $('g', {}, L.gr); R(lp, 192, 868, 38, 32, '#2a1a10'); E(lp, 211, 856, 20, 22, '#ffe6a8'); E(lp, 211, 850, 8, 12, '#fff8e0'); o.warm.push(E(lp, 211, 850, 300, 280, rad('#ffb050', [[0, 0.65], [0.4, 0.22], [1, 0]]))); o.warm.push(E(L.gr, 290, 1040, 460, 50, rad('#ffb050', [[0, 0.4], [1, 0]])));
    PG(L.gr, [[1100, 1010], [1100, 930], [1580, 930], [1580, 1010]], '#3a2616'); R(L.gr, 1090, 920, 500, 14, '#5a3a24'); PG(L.gr, [[1130, 928], [1560, 928], [1540, 880], [1150, 880]], '#8a3a2a', { opacity: 0.85 });
    o.puddle = E(L.gr, 420, 1062, 10, 3, '#8ab0d4', { opacity: 0 }); o.drop = E(L.gr, 420, 270, 4, 7, '#cfe4f6', { opacity: 0 });
    // near: curtain (two halves) + cold light overlay
    o.cur = [-1, 1].map((s) => ({ s, p: PG(L.near, [[0, 0]], '#e8e0cc', { opacity: 0.58 }), d: PG(L.near, [[0, 0]], '#b8b0a0', { opacity: 0.22 }) }));
    R(L.near, 690, 250, 340, 12, '#3a2416'); for (let k = 0; k < 8; k++) E(L.near, 700 + k * 44, 256, 8, 8, '#8a6a46');
    o.cold = R(L.near, X0, -1600, X1 - X0, 3600, '#3a68a8', { opacity: 0 }); o.coldG = E(L.near, 860, 560, 700, 800, rad('#8ab8f0', [[0, 0.5], [1, 0]]), { opacity: 0 });
    fgItems(L, cfg, [{ type: 'pillar', x: -520, w: 110 }], '#120a06', o);
    o.upd = (t, tr) => { const cd = clamp(tr('cold', 0)), cu = tr('curtain', 0.3), pt = clamp(tr('part', 0)), dp = tr('drip', 0), pd = clamp(tr('puddle', 0));
      const fl = 1 - 0.1 * (hash(Math.floor(t * 12) * 1.9) > 0.8 ? 1 : 0) - 0.04 * Math.sin(t * 8); o.warm.forEach((e, i) => e.setAttribute('opacity', f2((1 - 0.85 * cd) * fl)));
      o.cold.setAttribute('opacity', f2(0.34 * cd)); o.coldG.setAttribute('opacity', f2(0.7 * cd));
      o.cur.forEach((c) => { const s = c.s, x0 = 860 + s * 0 - (s < 0 ? 170 : 0), w = 170, off = s * pt * 120, pts = [], pb = []; const N = 9; for (let i = 0; i <= N; i++) { const u = i / N, x = x0 + u * w + off, sw = cu * 10 * Math.sin(t * 0.9 + u * 3 + s), hm = 1010 + 8 * Math.sin(t * 1.1 + u * 5 + s * 2) * cu - Math.abs(Math.sin(u * 9)) * 14; pts.push([x + sw, hm]); }
        const pp = [[x0 + off, 262], [x0 + w + off, 262]].concat(pts.slice().reverse()); c.p.setAttribute('points', pp.map((q) => f2(q[0]) + ',' + f2(q[1])).join(' '));
        const folds = []; for (let i = 0; i < 4; i++) { const u = i / 4 + 0.12; folds.push([x0 + u * w + off, 262], [x0 + u * w + off + 10, 262], [x0 + u * w + off + 14 + cu * 8 * Math.sin(t + i), 1008], [x0 + u * w + off + 4, 1008]); } c.d.setAttribute('points', folds.slice(0, 4).map((q) => f2(q[0]) + ',' + f2(q[1])).join(' ')); });
      const q = (t * 0.55) % 1; o.drop.setAttribute('cy', f2(270 + q * q * 780)); o.drop.setAttribute('opacity', f2(clamp(dp) * (q < 0.97 ? 0.85 : 0))); o.puddle.setAttribute('rx', f2(10 + 150 * pd)); o.puddle.setAttribute('ry', f2(3 + 16 * pd)); o.puddle.setAttribute('opacity', f2(0.65 * pd)); };
    return o;
  }
  function buildPlaza(cfg) {   // colonial plaza at night: arcaded buildings, church, fountain, iron lanterns, cobbles
    const L = mkLayers('plaza-colonial'), o = { key: 'plaza-colonial', lan: [], mist: [], drops: [] }, r = mulberry(91);
    R(L.bg, X0, -1600, X1 - X0, 2800, lin([[0, '#04040e'], [0.5, '#161430'], [1, '#3a2a48']])); stars(L.bg, r, 90, -300, 560, '#f0ecff'); E(L.bg, 1400, 260, 300, 300, rad('#e8e0ff', [[0, 0.3], [1, 0]])); E(L.bg, 1400, 260, 64, 64, '#f2f0ff'); E(L.bg, 1420, 248, 64, 64, '#161430', { opacity: 0.0 });
    const sk = $('g', { style: 'filter:blur(2px)' }, L.bg); for (const [x, w, h] of [[-300, 120, 360], [-80, 160, 260], [1500, 140, 420], [1700, 220, 280]]) { R(sk, x, 800 - h, w, h + 200, '#0a0a18'); PG(sk, [[x - 8, 800 - h], [x + w / 2, 800 - h - 70], [x + w + 8, 800 - h]], '#0a0a18'); }
    E(sk, 1280, 480, 150, 120, '#0a0a18'); R(sk, 1130, 560, 300, 300, '#0a0a18');
    // far: two-storey colonial row with balconies and an arcade
    for (let x = -1400; x < 2800; x += 360) { const k = Math.abs(Math.round(x / 360)) % 4, col = ['#5a3a34', '#6a5236', '#44505a', '#6a3a40'][k], g = $('g', {}, L.far); R(g, x, 560, 350, 450, col); R(g, x, 560, 350, 450, '#08060e', { opacity: 0.5 }); R(g, x - 6, 552, 362, 14, '#1c1018'); for (let i = 0; i < 3; i++) { const wx = x + 36 + i * 100, lit = r() < 0.55; R(g, wx, 620, 54, 100, lit ? '#ffcb80' : '#0a0a14', { opacity: lit ? 0.7 : 0.95 }); R(g, wx - 4, 616, 62, 6, '#1c1018'); R(g, wx - 8, 700, 70, 6, '#0a0810'); for (let b = 0; b < 8; b++) R(g, wx - 6 + b * 9, 686, 2.4, 20, '#0a0810'); }
      for (let i = 0; i < 3; i++) { const ax = x + 14 + i * 110; $('path', { d: `M${ax} 1010V860Q${ax} 800 ${ax + 46} 800Q${ax + 92} 800 ${ax + 92} 860V1010Z`, fill: '#07050c' }, g); R(g, ax - 4, 860, 8, 150, '#2a1c20'); R(g, ax + 88, 860, 8, 150, '#2a1c20'); } R(g, x, 1000, 350, 14, '#1c1418'); }
    const ch = $('g', {}, L.far); R(ch, 820, 420, 420, 590, '#5a4a40'); R(ch, 820, 420, 420, 590, '#08060e', { opacity: 0.45 }); PG(ch, [[800, 420], [1030, 330], [1260, 420]], '#4a3a34'); R(ch, 760, 480, 70, 530, '#4a3a34'); R(ch, 1230, 480, 70, 530, '#4a3a34'); PG(ch, [[750, 480], [795, 400], [840, 480]], '#3a2c28'); PG(ch, [[1220, 480], [1265, 400], [1310, 480]], '#3a2c28');
    $('path', { d: 'M960 1010V760Q960 700 1030 700Q1100 700 1100 760V1010Z', fill: '#04030a' }, ch); E(ch, 1030, 560, 46, 46, '#0a0814'); E(ch, 1030, 560, 46, 46, 'none', { stroke: '#2a1e20', 'stroke-width': 6, fill: 'none' }); R(ch, 1026, 514, 8, 92, '#2a1e20'); R(ch, 984, 556, 92, 8, '#2a1e20'); E(ch, 1030, 880, 220, 160, rad('#ffb870', [[0, 0.28], [1, 0]])); R(ch, 1022, 340, 16, 60, '#2a1e20'); R(ch, 1008, 356, 44, 8, '#2a1e20');
    for (let i = 0; i < 3; i++) o.mist.push({ e: E(L.far, -600 + i * 1000, 990, 900, 80, rad('#a8a0d0', [[0, 0.22], [1, 0]])), x: -600 + i * 1000, ph: i * 1.3 });
    // gr: cobbles, fountain (octagonal basin + tiered spout), farol lamp posts
    R(L.gr, X0, 1004, X1 - X0, 900, pattern(gid('pt'), 90, 50, (p) => { R(p, 0, 0, 90, 50, '#5a5262'); for (const [x, y, w, h, c] of [[2, 2, 40, 22, '#6a6274'], [46, 2, 40, 22, '#4a4254'], [24, 26, 40, 22, '#625a6c'], [-20, 26, 40, 22, '#4a4254'], [68, 26, 40, 22, '#6a6274']]) R(p, x, y, w, h, c, { opacity: 0.9 }); R(p, 0, 0, 90, 2, '#0a0810', { opacity: 0.6 }); R(p, 0, 24, 90, 2, '#0a0810', { opacity: 0.6 }); })); R(L.gr, X0, 1004, X1 - X0, 900, lin([[0, '#06040c', 0.2], [1, '#06040c', 0.8]])); R(L.gr, X0, 1000, X1 - X0, 8, '#0a0810');
    const fo = $('g', {}, L.gr); E(fo, 540, 1030, 220, 46, '#2a2432'); E(fo, 540, 1018, 214, 38, '#3a3446'); E(fo, 540, 1016, 190, 30, '#1c3448'); E(fo, 540, 1014, 190, 30, rad('#a8d0f0', [[0, 0.3], [1, 0]])); R(fo, 530, 920, 20, 100, '#3a3446'); E(fo, 540, 920, 52, 14, '#4a4458'); R(fo, 534, 860, 12, 60, '#3a3446'); E(fo, 540, 860, 30, 9, '#4a4458'); R(fo, 536, 810, 8, 50, '#4a4458'); E(fo, 540, 806, 8, 10, '#6a6a7a');
    for (let i = 0; i < 6; i++) o.drops.push({ e: E(fo, 540, 810, 2.6, 4.6, '#cfe4f8', { opacity: 0 }), side: i % 2 ? 1 : -1, ph: i / 6 });
    for (const x of [-120, 1180, 2200, -1200]) { R(L.gr, x - 6, 470, 12, 540, '#0e0a12'); R(L.gr, x - 20, 1000, 40, 16, '#1a1420'); R(L.gr, x - 40, 466, 80, 6, '#0e0a12'); o.lan.push(lantern(L.gr, x, 540, 1.1, '#ffb870')); }
    E(L.gr, 540, 1050, 900, 40, rad('#ffb870', [[0, 0.16], [1, 0]]));
    E(L.near, 540, 1100, 1100, 60, rad('#a8c0e8', [[0, 0.16], [1, 0]]));
    fgItems(L, cfg, [{ type: 'pillar', x: -460, w: 150 }], '#08060c', o);
    o.upd = (t, tr) => { const fk = tr('lantFlick', 1), wind = tr('wind', 1); o.lan.forEach((l, i) => { l.sw.setAttribute('transform', `rotate(${f2((2 + 1.2 * Math.sin(t * 0.5 + i)) * wind * Math.sin(t * 1.3 + l.ph * 3))} ${l.x} ${l.y0})`); l.glow.setAttribute('opacity', f2(clamp(1 - fk * 0.18 * (hash(Math.floor(t * 14) + i * 7.7) > 0.8 ? 1 : 0.2) - fk * 0.05 * Math.sin(t * 9 + i)))); }); mistTick(o, t);
      o.drops.forEach((d) => { const q = (t * 0.8 + d.ph) % 1; d.e.setAttribute('cx', f2(540 + d.side * (6 + q * 70))); d.e.setAttribute('cy', f2(806 + (q * 2 - 0.4) * (q * 2 - 0.4) * 60 + q * 90)); d.e.setAttribute('opacity', f2(Math.sin(q * Math.PI) * 0.8)); }); };
    return o;
  }
  const BUILD = { 'station-rain': buildStation, underpass: buildUnderpass, izakaya: buildIzakaya, 'apartment-kitchen': buildKitchen, 'edo-night': buildEdo, clinic: buildClinic, 'classroom-1979': buildClassroom, 'gifu-street': buildExterior('gifu-street'), schoolyard: buildExterior('schoolyard'), 'school-gate': buildExterior('school-gate'), 'tenochtitlan-night': buildTeno, 'rio-camino': buildRio, 'casa-adobe': buildCasa, 'plaza-colonial': buildPlaza };
  G.SETS = {
    init(ctx) { C = ctx; SET = {}; },
    build() { const cfg = C.TL.sets || {}; for (const k in BUILD) { const s = BUILD[k](cfg[k] || {}); s.ev = normEv(C.TL.lightsOut || []); SET[k] = s; } },
    update(t, sc) {
      const tr = (name, d) => C.trk(name, t, d); for (const k in SET) { if (k !== sc) continue; SET[k].upd(t, tr); } },
    updateActor(d, ta) { const b = C.track(d.cues, 'blur', ta, d.blur || 0), dm = C.track(d.cues, 'dim', ta, d.dim === undefined ? 1 : d.dim); const f = (b > 0.05 ? `blur(${f2(b)}px) ` : '') + (dm < 0.995 ? `brightness(${f2(dm)})` : ''); if (d.__sf !== f) { d.__sf = f; d.wrap.style.filter = f; } },
  };
  function normEv(list) { return list.map((e, n) => (typeof e === 'number' ? { t: e, i: n, on: false } : Object.assign({ on: false }, e))); }
})(window);
