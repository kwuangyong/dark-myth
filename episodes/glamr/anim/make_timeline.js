// Episode GLAMR - timeline (38 shots) keyed to audio/words.json + sections.json (Kokoro voice, 68.08 s).
//   node episodes/glamr/anim/make_timeline.js  -> anim/timeline.json
// Rules: Glamr screen-LEFT, Grettir screen-RIGHT; no HP / ROUND / beam. Every shot has push/pan; slow-mo + 3-frame hold + crash-zoom at "eyes" (44.82).
const fs = require('fs'), path = require('path');
const AU = path.join(__dirname, '../audio');
const words = JSON.parse(fs.readFileSync(path.join(AU, 'words.json'), 'utf8'));
const cues = JSON.parse(fs.readFileSync(path.join(AU, 'cues.json'), 'utf8'));
const DUR = Math.round(JSON.parse(fs.readFileSync(path.join(AU, 'sections.json'), 'utf8')).duration * 100) / 100;
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']/g, '');
const W = (w, near) => { const c = words.filter((x) => norm(x.word) === norm(w)); const x = near === undefined ? c[0] : c.reduce((a, b) => (Math.abs(b.start - near) < Math.abs(a.start - near) ? b : a)); return x.start; };
const TURN = cues.turn, REVEAL = cues.reveal, CUT = cues.cut, WHISPER = cues.whisper;   // 44.817 / 62.4 / 62.07 / 62.85
const tl = { fps: 30, duration: DUR, holeX: 130, sides: { left: 'glamr', right: 'grettir' }, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [], cues: [], shots: [], shake: [], flash: [], fx: [], text: [], glitch: [], cinema: [], embers: [], props: [], tints: [], black: [], freeze: [], slow: [], voices: {} };
const spk = (t0, t1) => words.filter((w) => w.start >= t0 && w.end <= t1 + 0.05).map((w) => [w.start, w.end]);
tl.voices = { glamr: { words: spk(48.4, 52.1) }, grettir: { words: spk(62.8, 64.6) } };
const _x=0; const A = (actor, action, t0, t1, params) => tl.cues.push({ actor, action, t0, t1, params: params || {} });
const S = (t, type, o) => tl.shots.push(Object.assign({ t, type }, o || {}));
const TR = (name, t0, t1, v, ease) => (tl.tracks[name] = tl.tracks[name] || []).push({ t0, t1, v, ease });
const SH = (t0, dur, amp) => tl.shake.push({ t0, dur, amp });
const FL = (t0, dur, amp, color) => tl.flash.push({ t0, dur, amp, color });
const FX = (type, t0, o) => tl.fx.push(Object.assign({ type, t0 }, o));
const TX = (t0, t1, text, x, y, size, o) => tl.text.push(Object.assign({ t0, t1, text, x, y, size, color: '#f2f0ea', anim: 'fade' }, o || {}));
const whip = (dir, dur) => ({ tr: { type: 'whip', dur: dur || 0.2, dir } });
const osc = (name, t0, t1, amp, per) => { TR(name, 0, 0.01, 0); let s = 1; for (let t = t0; t < t1; t += per / 2) { TR(name, t, t + per / 2, amp * s, 'inOut'); s = -s; } TR(name, t1, t1 + 0.2, 0, 'inOut'); };
const GY = 1140, GS = 1.125, RS = 0.9;     // Glamr is 1.25x Grettir
// ------------------------------------------------------------------ domains
tl.domains = {
  night: { sky: ['#04070f', '#1a2c46'], glow: '#6f8fa6', floor: ['#3d5068', '#0e1624'], motif: 'snow', rock: '#0b1220', cap: '#9fb4c8', mist: '#8aa4c0', motes: '#dfeaf5', fall: 1, moteN: 44, horizon: 900 },
  dawn: { sky: ['#262e38', '#9aa6b0'], glow: '#c8d4de', floor: ['#7c8894', '#2c323c'], motif: 'snow', rock: '#232a34', cap: '#cfd9e2', mist: '#c0ccd6', motes: '#ffffff', fall: 1, moteN: 44, horizon: 900 },
  hall: { sky: ['#1a0f0a', '#3a2214'], glow: '#ff7a30', floor: ['#2a1a10', '#0a0604'], motif: 'hall', rock: '#24160e', door: '#6f8fb0', mist: '#5a3a24', motes: '#ff9a50', moteN: 12, horizon: 900 },
  camp: { sky: ['#03040a', '#150e0a'], glow: '#ff8a30', floor: ['#1a1410', '#050404'], motif: 'camp', rock: '#0b0907', mist: '#3a2a1c', motes: '#ff9a50', moteN: 10, horizon: 900 },
};
// ------------------------------------------------------------------ actors
const sil = { rim: '#8fb0cc', rimPx: 5 };
tl.actors = {
  glamr: { kind: 'glamr', x: 400, y: GY, scale: GS, flip: 1, z: 2, rim: '#a8c4dc', rimPx: 5, vis: [[0, 5.1], [7.3, 21.6], [33.9, 55.2]] },
  grettir: { kind: 'grettir', x: 700, y: GY, scale: RS, flip: -1, z: 2, rim: '#ffb060', rimPx: 4, aura: { colors: ['#6a3a12', '#d98a3a', '#ffcf80'], r: 200, h: 150, motes: true, on: 0.6 }, vis: [[1.5, 5.1], [29.9, 36.4], [40.0, 54.9], [55.0, 68.1]] },
  vil1: Object.assign({ kind: 'student', variant: 1, x: 830, y: GY, scale: 0.8, flip: -1, z: 1.6, vis: [[7.3, 11.3], [55.0, 57.2]] }, sil),
  vil2: Object.assign({ kind: 'student', variant: 1, x: 520, y: 1128, scale: 0.7, flip: 1, z: 1.6, vis: [[55.0, 57.2]] }, sil),
  vil3: Object.assign({ kind: 'student', variant: 1, x: 640, y: 1120, scale: 0.7, flip: -1, z: 1.6, vis: [[55.0, 57.2]] }, sil),
};
// ------------------------------------------------------------------ props (shape library)
const P = (o) => tl.props.push(o);
const SNOW = '#c3d3e2', SNOWD = '#8aa0b6', DARK = '#070b14';
const farm = (x, y, sc, scene, vis, lit) => P({ type: 'shape', x, y, scale: sc, z: 0.4, scene, vis, shapes: [
  { k: 'poly', pts: [[-210, 0], [-200, -120], [200, -120], [210, 0]], fill: '#1b222c' },
  { k: 'poly', pts: [[-250, -110], [-150, -212], [150, -212], [250, -110]], fill: '#2a3a30' },
  { k: 'poly', pts: [[-250, -110], [-150, -212], [150, -212], [250, -110], [220, -118], [140, -196], [-140, -196], [-220, -118]], fill: SNOW, op: 0.85 },
  { k: 'glow', cx: -90, cy: -70, r: lit ? 150 : 60, color: '#ffae58', op: 0.9, flick: 0.35 }, { k: 'poly', pts: [[-116, -92], [-64, -92], [-64, -46], [-116, -46]], fill: '#ffcf80', op: 0.95, flick: 0.3 },
  { k: 'poly', pts: [[60, 0], [60, -80], [120, -80], [120, 0]], fill: '#0d1118' }] });
farm(250, 1075, 0.75, 'domain-night', [[5.1, 7.3]], true);                       // #4 far farm, lower left
farm(900, 1060, 0.55, 'domain-night', [[17.2, 19.4]], true);                      // #10 farm lit, right
farm(540, 1190, 2.1, 'domain-night', [[19.4, 21.6]], true);                       // #11 roof Glamr rides
farm(210, 1100, 1.5, 'domain-night', [[29.9, 31.9]], true);                       // #17 long house
// cairn mound (stones + snow) in front of the rising Glamr
const cairn = (x, y, sc, scene, vis, z) => P({ type: 'shape', x, y, scale: sc, z: z || 2.6, scene, vis, shapes: [
  { k: 'poly', pts: [[-170, 0], [-120, -70], [-60, -112], [20, -124], [90, -90], [150, -40], [190, 0]], fill: '#2a3340' },
  { k: 'poly', pts: [[-120, -70], [-60, -112], [20, -124], [90, -90], [40, -86], [-40, -92]], fill: SNOW, op: 0.85 },
  { k: 'poly', pts: [[-60, -112], [-30, -60], [-70, -20]], fill: '#10151e', op: 0.7 }, { k: 'poly', pts: [[20, -124], [40, -60], [10, -10]], fill: '#10151e', op: 0.6 }] });
cairn(330, 1160, 1.0, 'domain-night', [[17.2, 19.45]]);
cairn(330, 1170, 0.9, 'domain-night', [[26.7, 28.3]], 0.5);
// snow drift half-covering the corpse (dawn)
P({ type: 'shape', x: 380, y: 1150, scale: 1, z: 2.5, scene: 'domain-dawn', vis: [[7.3, 15.3]], shapes: [{ k: 'poly', pts: [[-300, 0], [-220, -50], [-90, -66], [40, -46], [160, -20], [260, 0]], fill: '#b8c6d4' }, { k: 'poly', pts: [[-220, -50], [-90, -66], [40, -46], [-90, -48]], fill: '#e6eef6', op: 0.8 }] });
// moon + drifting cloud (night)
P({ type: 'shape', x: 800, y: 300, scale: 1, z: 0.05, scene: 'domain-night', shapes: [{ k: 'glow', cx: 0, cy: 0, r: 380, color: '#8fb0d0', op: 0.7 }, { k: 'ell', cx: 0, cy: 0, rx: 92, ry: 92, fill: '#dfe9f2' }, { k: 'ell', cx: 24, cy: -18, rx: 18, ry: 14, fill: '#c0d0de', op: 0.7 }, { k: 'ell', cx: -34, cy: 26, rx: 24, ry: 18, fill: '#c0d0de', op: 0.6 }] });
P({ type: 'shape', x: 800, y: 300, scale: 1, z: 0.06, scene: 'domain-night', vis: [[39.9, 45.9]], shapes: [
  { k: 'ell', cx: 0, cy: 0, rx: 330, ry: 120, fill: '#06090f', txTrack: 'cloudX' }, { k: 'ell', cx: -140, cy: 40, rx: 260, ry: 100, fill: '#0a0f18', txTrack: 'cloudX' }, { k: 'ell', cx: 150, cy: -30, rx: 260, ry: 110, fill: '#080c14', txTrack: 'cloudX' }, { k: 'ell', cx: 40, cy: 60, rx: 300, ry: 80, fill: '#0b111b', txTrack: 'cloudX' }] });
TR('cloudX', 0, 0.01, 0); TR('cloudX', 41.3, 43.3, 900, 'inOut');
P({ type: 'shape', x: 700, y: 260, scale: 1, z: 0.05, scene: 'domain-dawn', shapes: [{ k: 'glow', cx: 0, cy: 0, r: 420, color: '#d8e2ea', op: 0.5 }, { k: 'ell', cx: 0, cy: 0, rx: 70, ry: 70, fill: '#eef2f6', op: 0.6 }] });
// cattle + fence (#14)
const cow = (x, y, sc, tr, flip) => P({ type: 'shape', x, y, scale: sc * flip, z: 1.2, scene: 'domain-night', vis: [[24.8, 26.7]], shapes: [
  { k: 'ell', cx: 0, cy: -110, rx: 130, ry: 66, fill: '#0b1018', txTrack: tr }, { k: 'poly', pts: [[100, -140], [170, -150], [200, -90], [150, -60], [110, -80]], fill: '#0b1018', txTrack: tr }, { k: 'poly', pts: [[160, -150], [150, -200], [172, -154]], fill: '#aab6c2', txTrack: tr }, { k: 'poly', pts: [[190, -150], [214, -196], [200, -146]], fill: '#aab6c2', txTrack: tr },
  { k: 'ell', cx: 174, cy: -112, rx: 10, ry: 10, fill: '#e8eef4', txTrack: tr }, { k: 'ell', cx: 176, cy: -112, rx: 4, ry: 4, fill: '#000', txTrack: tr },
  { k: 'poly', pts: [[-90, -70], [-70, -70], [-70, 0], [-90, 0]], fill: '#0b1018', txTrack: tr }, { k: 'poly', pts: [[60, -70], [82, -70], [82, 0], [60, 0]], fill: '#0b1018', txTrack: tr }, { k: 'poly', pts: [[-130, -120], [-170, -80], [-176, -60], [-150, -90]], fill: '#0b1018', txTrack: tr },
  { k: 'ell', cx: 0, cy: -150, rx: 120, ry: 20, fill: SNOW, op: 0.4, txTrack: tr }] });
cow(300, 1120, 0.9, 'cA', 1); cow(620, 1100, 0.8, 'cB', 1); cow(900, 1130, 1.0, 'cC', 1);
osc('cA', 24.8, 26.7, 26, 0.5); osc('cB', 24.8, 26.7, 30, 0.42); osc('cC', 24.8, 26.7, 22, 0.55);
P({ type: 'shape', x: 600, y: 1130, scale: 1, z: 1.3, scene: 'domain-night', vis: [[24.8, 26.7]], shapes: [{ k: 'poly', pts: [[-700, -90], [700, -90], [700, -76], [-700, -76]], fill: '#2a1c14' }, { k: 'poly', pts: [[-700, -50], [700, -50], [700, -36], [-700, -36]], fill: '#2a1c14' }, ...[-600, -300, 0, 300, 600].map((x) => ({ k: 'poly', pts: [[x - 12, 0], [x - 10, -120], [x + 10, -120], [x + 12, 0]], fill: '#1c120c' }))] });
// prone shepherd + broken staff at the cairn (#15) and footprint (#16)
P({ type: 'shape', x: 880, y: 1130, scale: 1, z: 1.2, scene: 'domain-night', vis: [[26.7, 29.9]], shapes: [
  { k: 'ell', cx: 0, cy: -26, rx: 120, ry: 26, fill: '#080c14' }, { k: 'ell', cx: 130, cy: -30, rx: 30, ry: 26, fill: '#080c14' }, { k: 'poly', pts: [[-120, -40], [-210, -10], [-200, 0], [-110, -10]], fill: '#080c14' }, { k: 'ell', cx: 20, cy: -44, rx: 150, ry: 14, fill: SNOW, op: 0.5 },
  { k: 'poly', pts: [[-60, -60], [160, -80], [162, -72], [-58, -52]], fill: '#4a3424' }] });
P({ type: 'shape', x: 540, y: 1110, scale: 1, z: 1.2, scene: 'domain-night', vis: [[28.3, 29.9]], shapes: [
  { k: 'ell', cx: 60, cy: 10, rx: 200, ry: 60, fill: '#0f1722', op: 0.9 }, { k: 'ell', cx: 60, cy: 8, rx: 150, ry: 36, fill: '#050a12' }, ...[-80, -20, 40, 100, 160].map((x, i) => ({ k: 'ell', cx: x - 60, cy: -52 - (i % 2) * 6, rx: 16, ry: 20, fill: '#050a12' })),
  { k: 'poly', pts: [[-330, -30], [-120, -70], [-116, -56], [-324, -14]], fill: '#4a3424' }, { k: 'poly', pts: [[-100, -80], [150, -120], [154, -108], [-96, -66]], fill: '#4a3424' }, { k: 'poly', pts: [[-120, -70], [-100, -80], [-96, -66], [-116, -56]], fill: '#d8c8a8' }] });
// ---- hall: fire pit, debris, sleeper, door crack
const fire = (x, y, sc, scene, vis, tk) => P({ type: 'shape', x, y, scale: sc, z: 0.7, scene, vis, shapes: [
  { k: 'glow', cx: 0, cy: -60, r: 360, color: '#ff7a30', op: 0.85, track: tk, flick: 0.3 }, { k: 'ell', cx: 0, cy: 6, rx: 130, ry: 18, fill: '#ff8a30', op: 0.35, track: tk, flick: 0.4 },
  { k: 'poly', pts: [[-90, 0], [-84, -26], [60, -30], [96, 0]], fill: '#2a1a10' }, { k: 'poly', pts: [[-70, -14], [-40, -34], [50, -36], [80, -14]], fill: '#3a2416' },
  { k: 'poly', pts: [[-50, -20], [-36, -90], [-12, -130], [4, -176], [22, -118], [48, -84], [60, -20]], fill: '#ff8a2a', track: tk, syTrack: tk, pivot: [0, -20], flick: 0.2 },
  { k: 'poly', pts: [[-26, -20], [-12, -70], [4, -104], [20, -66], [30, -20]], fill: '#ffd070', track: tk, syTrack: tk, pivot: [0, -20], flick: 0.25 }] });
TR('fireH', 0, 0.01, 1);
fire(920, 1135, 1.2, 'domain-hall', [[0, 5.1], [21.6, 24.8], [31.9, 40]], 'fireH');
tl.tracks.fireC = [{ t0: 0, t1: 0.01, v: 1 }, { t0: 59.9, t1: 60.5, v: 1 }, { t0: 60.5, t1: 62.0, v: 0.07, ease: 'inOut' }];
fire(900, 1135, 1.1, 'domain-camp', [[57.2, 68.1]], 'fireC');
tl.tracks.pyre = [{ t0: 0, t1: 0.01, v: 1 }];
fire(330, 1140, 1.9, 'domain-night', [[55.0, 57.2]], 'pyre');
// wrecked hall debris
const debris = (vis) => P({ type: 'shape', x: 520, y: 1140, scale: 1, z: 1.0, scene: 'domain-hall', vis, shapes: [
  { k: 'poly', pts: [[-260, 0], [-240, -70], [-120, -90], [-90, -6]], fill: '#3a2416' }, { k: 'poly', pts: [[-240, -70], [-200, -120], [-170, -80]], fill: '#4a301c' }, { k: 'poly', pts: [[160, 0], [180, -50], [330, -70], [340, 0]], fill: '#321e12' }, { k: 'poly', pts: [[240, -70], [300, -150], [320, -140], [280, -66]], fill: '#4a301c' }, { k: 'poly', pts: [[20, 0], [60, -24], [150, -10], [120, 4]], fill: '#4a301c' }] });
debris([[0, 5.1], [36.4, 40]]);
P({ type: 'shape', x: 700, y: 1135, scale: 1, z: 1.0, scene: 'domain-hall', vis: [[21.6, 23.2]], shapes: [   // sleeper (silhouette), eyes shut
  { k: 'ell', cx: 0, cy: -34, rx: 200, ry: 34, fill: '#120c08' }, { k: 'ell', cx: -190, cy: -44, rx: 54, ry: 46, fill: '#8a6c58' }, { k: 'poly', pts: [[-228, -48], [-190, -52], [-154, -48]], fill: '#120c08', op: 0.9 }, { k: 'poly', pts: [[-214, -44], [-170, -44], [-170, -40], [-214, -40]], fill: '#120c08' },
  { k: 'ell', cx: -190, cy: -66, rx: 58, ry: 26, fill: '#2a1608' }, { k: 'ell', cx: 0, cy: -60, rx: 160, ry: 16, fill: '#3a2416', op: 0.7 }] });
P({ type: 'shape', x: 540, y: 900, scale: 1.6, z: 1.0, scene: 'domain-hall', vis: [[23.2, 24.8]], shapes: [   // door leaves with a slit, grey eyes outside
  { k: 'poly', pts: [[-420, -700], [-60, -700], [-60, 700], [-420, 700]], fill: '#2a1a10' }, { k: 'poly', pts: [[60, -700], [420, -700], [420, 700], [60, 700]], fill: '#321e12' }, { k: 'poly', pts: [[-60, -700], [60, -700], [60, 700], [-60, 700]], fill: '#050810' },
  ...[-340, -240, -140].map((x) => ({ k: 'poly', pts: [[x, -700], [x + 6, -700], [x + 6, 700], [x, 700]], fill: '#000', op: 0.4 })), ...[160, 260, 360].map((x) => ({ k: 'poly', pts: [[x, -700], [x + 6, -700], [x + 6, 700], [x, 700]], fill: '#000', op: 0.4 })),
  { k: 'glow', cx: 0, cy: -40, r: 190, color: '#a8c4e0', op: 0.75, track: 'eyeS' },
  { k: 'ell', cx: -24, cy: -40, rx: 20, ry: 17, fill: '#e6edf2', track: 'eyeS', syTrack: 'eyeS', pivot: [-24, -40] }, { k: 'ell', cx: 24, cy: -40, rx: 20, ry: 17, fill: '#e6edf2', track: 'eyeS', syTrack: 'eyeS', pivot: [24, -40] },
  { k: 'ell', cx: -24, cy: -40, rx: 6, ry: 6, fill: '#05080c', track: 'eyeS', syTrack: 'eyeS', pivot: [-24, -40] }, { k: 'ell', cx: 24, cy: -40, rx: 6, ry: 6, fill: '#05080c', track: 'eyeS', syTrack: 'eyeS', pivot: [24, -40] },
  { k: 'ell', cx: -30, cy: -47, rx: 4, ry: 4, fill: '#f4faff', track: 'eyeS' }, { k: 'ell', cx: 18, cy: -47, rx: 4, ry: 4, fill: '#f4faff', track: 'eyeS' }] });
TR('eyeS', 0, 0.01, 0.9); TR('eyeS', 23.2, 23.5, 1); TR('eyeS', 23.8, 23.9, 0.35); TR('eyeS', 23.9, 24.1, 1);
// final eyes behind Grettir (TOP-LEFT, they only catch the last ember light)
P({ type: 'shape', x: 240, y: 420, scale: 1.6, z: 0.6, scene: 'domain-camp', vis: [[REVEAL - 0.05, 68.1]], shapes: [
  { k: 'ell', cx: -40, cy: 0, rx: 30, ry: 26, fill: '#bcc4c8', op: 0.92, track: 'eyeO', syTrack: 'eyeO', pivot: [-40, 0] }, { k: 'ell', cx: 40, cy: 0, rx: 30, ry: 26, fill: '#bcc4c8', op: 0.92, track: 'eyeO', syTrack: 'eyeO', pivot: [40, 0] },
  { k: 'ell', cx: -40, cy: 0, rx: 9, ry: 9, fill: '#04060a', track: 'eyeO', syTrack: 'eyeO', pivot: [-40, 0] }, { k: 'ell', cx: 40, cy: 0, rx: 9, ry: 9, fill: '#04060a', track: 'eyeO', syTrack: 'eyeO', pivot: [40, 0] },
  { k: 'ell', cx: -26, cy: -9, rx: 6, ry: 5, fill: '#ffb060', track: 'eyeO' }, { k: 'ell', cx: 54, cy: -9, rx: 6, ry: 5, fill: '#ffb060', track: 'eyeO' }] });
TR('eyeO', 0, 0.01, 0.02); TR('eyeO', REVEAL, REVEAL + 1.0, 1, 'out');
// reflections locked to eye markers
const refl = (actor, vis, pairs, sc) => P({ type: 'shape', x: 0, y: 0, scale: 1, z: 9, vis, attach: { actor, marker: 'eye' }, shapes: [-1, 1].flatMap((s) => [
  { k: 'ell', cx: s * pairs.dx - 3.4 * sc, cy: pairs.dy, rx: 2.6 * sc, ry: 2.0 * sc, fill: '#d4dadd', op: 0.95 }, { k: 'ell', cx: s * pairs.dx + 3.4 * sc, cy: pairs.dy, rx: 2.6 * sc, ry: 2.0 * sc, fill: '#d4dadd', op: 0.95 }]) });
refl('grettir', [[3.1, 5.1], [50.6, 52.8], [64.8, 68.1]], { dx: 23, dy: 0 }, 1.1);
// Grettir's face mirrored (tiny, desaturated) in Glamr's grey irises (#27): silver moon dot + small pale face
P({ type: 'shape', x: 0, y: 0, scale: 1, z: 9, vis: [[TURN, 45.9]], attach: { actor: 'glamr', marker: 'eye' }, shapes: [-1, 1].flatMap((s) => [
  { k: 'ell', cx: s * 28 + 1, cy: 3, rx: 2.8, ry: 3.4, fill: '#b9aea4', op: 0.8 }, { k: 'poly', pts: [[s * 28 - 3.5, 3], [s * 28 - 3, -2], [s * 28, -4], [s * 28 + 3, -2], [s * 28 + 3.5, 3], [s * 28 + 2, 8], [s * 28 - 2, 8]], fill: '#6a5a58', op: 0.7 },
  { k: 'ell', cx: s * 28 - 5, cy: -5, rx: 2.6, ry: 2.6, fill: '#f4faff', op: 1 }]) });
// ------------------------------------------------------------------ HOOK 0-5.1 (hall)
tl.scenes.push({ t0: 0, s: 'domain-hall' });
A('glamr', 'glare', 0, 1.7, { x: [470, 470], y: [GY, GY], scale: GS, flip: 1 });
A('glamr', 'fall-on', 1.7, 3.3, { x: [470, 500] }); A('glamr', 'loom', 3.3, 5.1, { x: [500, 500] });
A('grettir', 'pinned', 1.5, 3.1, { x: [680, 680], y: [GY, GY], scale: RS, flip: -1 }); A('grettir', 'pinned', 3.1, 5.1, { pose: { head: 62 }, blend: 0.05 });
S(0, 'ecu', { scene: 'domain-hall', actor: 'glamr', at: 'eye', zoom: 4.2, dy: 80, push: 1.3, pan: [0, -10], hand: 1.2 });
FX('glint', 0.25, { actor: 'glamr', at: 'eye', color: '#d8ecff', r: 130, dur: 0.6 }); FX('powder', 0.3, { x: 480, y: 600, n: 10, color: '#cfe0f0' }); SH(0, 0.5, 8);
S(1.7, 'low', Object.assign({ x: 560, zoom: 1.0, ground: 0.84, push: 1.1, pan: [-40, 0], dutch: 4, hand: 1 }, whip(1, 0.18)));
FX('dust', 2.2, { x: 560, y: 1100, n: 18, r: 100 }); SH(2.1, 0.5, 14); FL(2.1, 0.08, 0.5, '#ffffff');
S(3.1, 'ecu', { actor: 'grettir', at: 'eye', zoom: 4.0, dy: 80, push: 1.25, pan: [14, 0] });
FX('glint', 3.3, { actor: 'grettir', at: 'eye', color: '#bcd0e8', r: 110, dur: 0.5 });
TX(0.0, 3.0, 'HE KILLED THE DEAD MAN.\nTHE EYES NEVER LEFT HIM.', 540, 230, 64, { anim: 'slam', shadow: '#000' });
// ------------------------------------------------------------------ BACKGROUND 5.1-17.2 (night / dawn)
S(5.1, 'wide', { scene: 'domain-night', cx: 540, cy: 930, zoom: 0.9, push: 1.14, pan: [0, -24] });
FX('powder', 5.3, { x: 300, y: 1000, n: 14, color: '#cfe0f0', spread: 700 });
A('glamr', 'lie-still', 7.3, 15.95, { x: [500, 500], y: [GY, GY], scale: GS, flip: 1, pose: { eye: 0.12, hair: 14, part: 1, head: 50 } });
A('vil1', 'look-door', 7.3, 9.4, { x: [830, 830], y: [GY, GY], scale: 0.8, flip: -1 }); A('vil1', 'walk', 9.4, 11.3, { x: [830, 960], y: [GY, GY], speed: 0.5 });
S(7.3, 'wide', { scene: 'domain-dawn', cx: 600, cy: 980, zoom: 1.2, push: 1.1, pan: [-70, 0], hand: 0.8 });
S(9.4, 'low', { x: 520, zoom: 1.1, ground: 0.86, push: 1.1, pan: [30, 0], dutch: 3 });
FX('powder', 9.6, { x: 500, y: 1060, n: 10, color: '#e8f0f8', spread: 500 });
S(11.3, 'ecu', { actor: 'glamr', at: 'head', zoom: 2.2, push: 1.2, pan: [10, 0] });
FX('glint', 12.2, { actor: 'glamr', at: 'head', color: '#cfe0f0', r: 30, dur: 0.5 });
S(13.3, 'ecu', { actor: 'glamr', at: 'head', zoom: 3.4, dy: 20, push: 1.15, pan: [-60, 0] });
tl.tints.push({ t0: 13.3, t1: 15.3, a: 0.16, color: '#6f8fa6', fadeIn: 0.3, fadeOut: 0.3 });
S(15.3, 'ecu', { actor: 'glamr', at: 'eye', zoom: 5, push: 1.3 });
A('glamr', 'lie-still', 15.95, 17.2, { x: [500, 500], pose: { eye: 1, wide: 0.45, pupil: 0.6, noblink: 1, hair: 10, part: 1, head: 50 }, blend: 0.06 });
A('glamr', 'lie-still', 17.2, 17.45, { x: [330, 330], pose: { eye: 1, wide: 0.45, pupil: 0.6, noblink: 1 }, blend: 0.02 });
FX('glint', 16.05, { actor: 'glamr', at: 'eye', color: '#e4f2ff', r: 28, dur: 0.6 }); FL(15.97, 0.06, 0.4, '#ffffff'); SH(15.95, 0.3, 6);
// ------------------------------------------------------------------ RULE 17.2-29.9
A('glamr', 'rise', 17.45, 19.1, { x: [330, 330], y: [GY, GY], clipY: GY + 1 }); A('glamr', 'glare', 19.1, 19.4, { x: [330, 330] });
S(17.2, 'wide', { scene: 'domain-night', cx: 620, cy: 900, zoom: 1.0, push: 1.1, pan: [-30, 0] });
FX('soil', 17.5, { x: 330, y: 1100, n: 22 }); FX('powder', 17.6, { x: 330, y: 1000, n: 16, color: '#cfe0f0', spread: 300 }); SH(17.5, 1.2, 8);
A('glamr', 'ride-roof', 19.4, 21.6, { x: [540, 540], y: [828, 828], scale: GS, flip: 1, clipY: 0 });
tl.cues[tl.cues.length - 1].params.clipY = undefined;
S(19.4, 'low', { x: 540, zoom: 0.9, ground: 0.85, push: 1.12, pan: [0, -20], dutch: 5, hand: 1 });
for (let t = 19.8; t < 21.5; t += 1.16) { SH(t, 0.3, 9); FX('dust', t + 0.03, { x: 560, y: 900, n: 8, r: 70 }); }
A('glamr', 'idle', 21.6, 21.7, {});
S(21.6, 'insert', { scene: 'domain-hall', cx: 700, cy: 1040, zoom: 1.8, push: 1.2, pan: [-30, 0] });
FX('dust', 21.7, { x: 560, y: 940, n: 20, r: 110 }); FX('dust', 22.5, { x: 520, y: 960, n: 14, r: 90 }); SH(21.8, 1.2, 6);
S(23.2, 'insert', { cx: 540, cy: 900, zoom: 2.2, push: 1.2, pan: [0, 10] });
FX('glint', 23.5, { x: 540, y: 836, color: '#e4f0ff', r: 110, dur: 1.0 }); FX('glint', 24.1, { x: 540, y: 836, color: '#e4f0ff', r: 90, dur: 0.6 }); SH(23.2, 0.5, 5);
// ------------------------------------------------------------------ ESCALATION 24.8-40
S(24.8, 'wide', { scene: 'domain-night', cx: 620, cy: 1000, zoom: 1.1, push: 1.12, pan: [-40, 0], hand: 1 });
FX('powder', 25.0, { x: 600, y: 1100, n: 14, color: '#e8f0f8', spread: 700 }); SH(24.8, 1.8, 6);
S(26.7, 'wide', Object.assign({ cx: 600, cy: 900, zoom: 0.85, push: 1.08, pan: [40, 0] }, whip(-1, 0.2)));
FX('powder', 26.9, { x: 700, y: 1100, n: 12, color: '#e8f0f8', spread: 800 });
S(28.3, 'insert', { cx: 540, cy: 1100, zoom: 1.7, push: 1.15, pan: [-30, 0] });
FX('powder', 28.5, { x: 540, y: 1100, n: 8, color: '#e8f0f8', spread: 300 });
A('grettir', 'stride', 29.9, 31.9, { x: [1060, 800], y: [GY, GY], scale: RS, flip: -1 });
S(29.9, 'wide', { scene: 'domain-night', cx: 560, cy: 960, zoom: 0.95, push: 1.1, pan: [-30, 0] });
A('grettir', 'idle-breath', 31.9, 33.9, { x: [700, 700], y: [GY, GY], scale: RS, flip: 1, blend: 0.02 });
S(31.9, 'wide', { scene: 'domain-hall', cx: 760, cy: 980, zoom: 1.15, push: 1.12, pan: [-30, 0] });
FX('sparks', 32.2, { x: 900, y: 1040, n: 12, color: '#ffb060' }); FX('sparks', 33.0, { x: 880, y: 1000, n: 10, color: '#ff9a40' });
A('grettir', 'idle-breath', 33.9, 35.2, {}); A('grettir', 'brace', 35.2, 36.4, { x: [700, 700], flip: -1, blend: 0.1 });
A('glamr', 'stoop-enter', 33.9, 35.2, { x: [150, 290], y: [GY, GY], scale: GS, flip: 1, sil: [0.85, 0.6] });
S(33.9, 'low', { x: 300, zoom: 0.95, ground: 0.84, push: 1.1, pan: [40, 0], dutch: 4 });
FX('smoke', 34.0, { x: 220, y: 1080, n: 10, spread: 250 }); SH(34.2, 0.8, 8);
A('glamr', 'grab', 35.2, 36.4, { x: [290, 450], flip: 1 });
S(35.2, 'low', Object.assign({ x: 520, zoom: 1.0, ground: 0.84, push: 1.12, pan: [-40, 0] }, whip(-1, 0.18)));
FL(35.3, 0.07, 0.6, '#ffffff'); SH(35.3, 0.6, 14);
A('glamr', 'grapple', 36.4, 39.0, { x: [450, 470], flip: 1 }); A('grettir', 'heave', 36.4, 39.0, { x: [640, 640], flip: -1 });
S(36.4, 'wide', { cx: 540, cy: 960, zoom: 1.3, push: 1.12, pan: [30, 0], dutch: 6, hand: 1.2 });
FX('sparks', 36.6, { x: 560, y: 1000, n: 24, color: '#ffa850' }); FX('dust', 36.8, { x: 540, y: 1120, n: 18, r: 120 }); SH(36.4, 1.2, 12);
S(37.6, 'high', { x: 520, zoom: 1.1, push: 1.15, pan: [0, 20] });
FX('dust', 37.7, { x: 520, y: 1100, n: 22, r: 140 }); SH(37.6, 1.0, 10);
S(38.8, 'insert', { cx: 200, cy: 760, zoom: 1.0, push: 2.4, pan: [-60, 0], hand: 2.0 });
FX('powder', 39.2, { x: 200, y: 900, n: 12, color: '#dfeaf5', spread: 300 }); FL(39.72, 0.07, 0.9, '#cfe0f0'); FL(39.86, 0.07, 0.7, '#ffffff');
// ------------------------------------------------------------------ TURN 40-48.4 (night yard)
A('glamr', 'struggle', 40.0, 42.88, { x: [420, 420], y: [GY, GY], scale: GS, flip: 1 }); A('grettir', 'pinned', 40.0, 44.9, { x: [650, 650], y: [GY, GY], scale: RS, flip: -1, blend: 0.02 });
S(40.0, 'wide', { scene: 'domain-night', cx: 540, cy: 900, zoom: 1.0, push: 0.9, pan: [20, 0] });
FX('powder', 40.2, { x: 520, y: 1000, n: 16, color: '#e8f0f8', spread: 500 });
S(41.4, 'low', { x: 420, zoom: 1.0, ground: 0.84, push: 1.1, pan: [20, -30] });
tl.tints.push({ t0: 41.4, t1: 43.0, a: 0.12, color: '#8fb0d0', fadeIn: 0.6, fadeOut: 0.5 });
A('glamr', 'glare-up', 42.88, 44.82, { x: [420, 420], blend: 0.3 });
S(42.88, 'low', { actor: 'glamr', zoom: 1.0, ground: 0.84, push: 1.08, pan: [0, -18], slow: 0.4 });
FX('glint', 43.6, { actor: 'glamr', at: 'eye', color: '#e4f2ff', r: 110, dur: 0.8 });
tl.freeze.push({ t0: TURN - 0.1, dur: 0.1 });                       // hold 3 frames before the crash
A('glamr', 'glare-up', 44.82, 45.89, { pose: { wide: 1.0, pupil: 0.4 } });
S(TURN, 'ecu', { actor: 'glamr', at: 'eye', zoom: 2.6, dy: 60, push: 1.2, slow: 0.5, crash: { at: TURN, dur: 0.14, k: 1.7 } });
FL(TURN, 0.1, 0.95, '#ffffff'); SH(TURN, 0.9, 20); FX('glint', TURN + 0.1, { actor: 'glamr', at: 'eye', color: '#ffffff', r: 60, dur: 0.6 });
A('grettir', 'pinned', 44.9, 47.1, { pose: { wide: 1.2, pupil: 0.45, noblink: 1, head: 62 } });
S(45.89, 'ecu', { actor: 'grettir', at: 'eye', zoom: 4.2, dy: 60, push: 1.15, slow: 0.5 });
tl.tints.push({ t0: 45.89, t1: 48.4, a: 0.3, color: '#5a6a78', fadeIn: 0.4, fadeOut: 0.5 });
A('grettir', 'pinned', 47.1, 48.4, { pose: { aL: [8, 2], aR: [4, -2], wide: 0.6, pupil: 0.5, head: 50, mouth: 0.1 } });
A('grettir', 'pinned', 48.4, 52.8, { pose: { head: 62, wide: 0.6, pupil: 0.5 } });
A('glamr', 'loom', 45.89, 48.4, { x: [420, 430] });
S(47.1, 'wide', { cx: 540, cy: 1000, zoom: 1.25, push: 1.1, pan: [-30, 0], dutch: 5, slow: 0.5 });
FX('powder', 47.3, { x: 540, y: 1000, n: 12, color: '#e8f0f8', spread: 400 });
// ------------------------------------------------------------------ PRICE 48.4-57.2
A('glamr', 'speak-slow', 48.4, 52.8, { voice: 'glamr', x: [430, 430] });
S(48.4, 'ecu', { actor: 'glamr', at: 'head', zoom: 2.2, push: 1.15, pan: [20, 0] });
for (const t of [49.0, 50.2, 51.4]) FX('powder', t, { actor: 'glamr', x: 520, y: 860, n: 8, color: '#cfe0f0', spread: 120 });
S(50.6, 'ecu', { actor: 'grettir', at: 'eye', zoom: 4.6, push: 1.1 });
FX('glint', 51.3, { actor: 'grettir', at: 'eye', color: '#bcd0e8', r: 90, dur: 0.6 });
A('grettir', 'draw-sword', 52.8, 54.3, { x: [650, 650], flip: -1, blend: 0.05 }); A('glamr', 'loom', 52.8, 55.2, { x: [430, 430], alpha: [1, 1] });
A('glamr', 'loom', 53.6, 55.2, { alpha: [1, 0] });
S(52.8, 'wide', Object.assign({ cx: 620, cy: 980, zoom: 1.15, push: 1.1, pan: [40, 0] }, whip(1, 0.2)));
FX('glint', 53.7, { actor: 'grettir', at: 'hammer', color: '#ffffff', r: 160, dur: 0.5 }); FL(53.65, 0.06, 0.8, '#ffffff'); FL(54.0, 0.06, 0.6, '#ffffff'); tl.black.push([54.85, 55.0, 1]);
tl.tints.push({ t0: 53.6, t1: 54.9, a: 0.4, color: '#000000', fadeIn: 0.8, fadeOut: 0.05 });
A('grettir', 'idle', 55.0, 57.2, { x: [780, 780], y: [GY, GY], scale: RS, flip: -1, blend: 0.02 });
A('vil1', 'idle', 55.0, 57.2, { x: [560, 560], y: [GY, GY], scale: 0.8, flip: 1 }); A('vil2', 'idle', 55.0, 57.2, { x: [470, 470], flip: 1 }); A('vil3', 'look-door', 55.0, 57.2, { x: [640, 640], flip: -1 });
S(55.0, 'wide', { scene: 'domain-night', cx: 540, cy: 960, zoom: 0.95, push: 1.08, pan: [-30, 0] });
FX('sparks', 55.2, { x: 330, y: 900, n: 26, color: '#c8c0b8' }); FX('smoke', 55.2, { x: 330, y: 820, n: 14, spread: 200, dark: true }); FX('powder', 56.0, { x: 330, y: 600, n: 14, color: '#aaa49c', spread: 300 });
// ------------------------------------------------------------------ TWIST 57.2-68.1 (camp)
A('grettir', 'idle-breath', 57.2, 58.8, { x: [640, 640], y: [GY, GY], scale: RS, flip: 1, blend: 0.02, pose: { eye: 1 } });
S(57.2, 'wide', { scene: 'domain-camp', cx: 700, cy: 980, zoom: 1.0, push: 0.9, pan: [20, 0] });
FX('sparks', 57.8, { x: 880, y: 1000, n: 10, color: '#ffb060' });
A('grettir', 'exhale', 58.8, 60.4, {});
S(58.8, 'ecu', { actor: 'grettir', at: 'head', zoom: 2.4, push: 1.1, pan: [-20, 0] });
FX('powder', 59.3, { x: 690, y: 880, n: 8, color: '#e0d8c8', spread: 120 });
A('grettir', 'idle-breath', 60.4, 62.07, { pose: { head: 8, eye: 0.9 } });
S(60.4, 'insert', { cx: 930, cy: 1040, zoom: 2.2, push: 1.12, pan: [-20, 0] });
tl.tints.push({ t0: 60.5, t1: 62.07, a: 0.5, color: '#000000', fadeIn: 1.3, fadeOut: 0.0 });
FX('sparks', 60.7, { x: 880, y: 1060, n: 8, color: '#ff8a30' }); FX('smoke', 61.0, { x: 880, y: 1000, n: 8, spread: 80 });
A('grettir', 'freeze', 62.07, 64.8, { x: [640, 640], flip: 1, blend: 0.1 });
S(CUT, 'low', { x: 560, zoom: 0.9, ground: 0.8, push: 1.06, pan: [10, -10], scene: 'domain-camp' });
FX('glint', REVEAL + 0.7, { x: 240, y: 420, color: '#ffb060', r: 60, dur: 1.0 });
tl.tints.push({ t0: 62.07, t1: 64.8, a: 0.35, color: '#000000', fadeIn: 0.3, fadeOut: 0.4 });
A('grettir', 'eyes-widen', 64.8, 68.1, { x: [640, 640], flip: 1, blend: 0.15 });
S(64.8, 'ecu', { actor: 'grettir', at: 'eye', zoom: 3.8, dy: 60, push: 1.06 });
FX('glint', 65.2, { actor: 'grettir', at: 'eye', color: '#ffb060', r: 80, dur: 0.8 });
TX(64.8, 68.1, 'WOULD YOU SLEEP ALONE?\nCOMMENT.', 540, 250, 66, { anim: 'fade', shadow: '#000' });
// ------------------------------------------------------------------ voices for lip movement + out
tl.shots.sort((a, b) => a.t - b.t);
tl.shotCount = tl.shots.length;
fs.writeFileSync(path.join(__dirname, 'timeline.json'), JSON.stringify(tl));
console.log('shots', tl.shots.length, 'duration', DUR);
