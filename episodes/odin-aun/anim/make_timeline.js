// odin-aun timeline (Dark Myth, Norse). SHOT LIST (68 shots, script time) is mapped to audio time through M() (anchors = sentence starts in audio/sections.json).
//   node episodes/odin-aun/anim/make_timeline.js  -> anim/timeline.json
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const AU = path.join(__dirname, '../audio');
const words = JSON.parse(fs.readFileSync(path.join(AU, 'words.json'), 'utf8'));
const SEC = JSON.parse(fs.readFileSync(path.join(AU, 'sections.json'), 'utf8')).sentences;
const CUES = JSON.parse(fs.readFileSync(path.join(AU, 'cues.json'), 'utf8'));
const sid = (id) => SEC.find((s) => s.id === id);
let DUR = 0; try { DUR = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${AU}/mix-test.mp3"`).toString()); } catch (e) { DUR = words[words.length - 1].end + 1.5; }
DUR = Math.round(DUR * 100) / 100;
const AN = [[0, 0]]; for (const s of SEC) if (s.anchor > 0) AN.push([s.anchor, s.start - 0.05]); AN.push([107.4, DUR]);
const M = (t) => { for (let i = 1; i < AN.length; i++) if (t <= AN[i][0]) { const a = AN[i - 1], b = AN[i]; return Math.round((a[1] + (t - a[0]) / (b[0] - a[0]) * (b[1] - a[1])) * 1000) / 1000; } return DUR; };
const KN = CUES.knocks, T_NO = CUES.no, T_WH = CUES.whisper;

const tl = { fps: 30, duration: DUR, sides: { left: 'aunA', right: 'odin' }, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [], cues: [], shots: [], shake: [], flash: [], fx: [], text: [], glitch: [], cinema: [], embers: [], props: [], tints: [], black: [], freeze: [], slow: [], domains: {}, actors: {}, voices: {}, sets: {} };
const spk = (n) => words.filter((w) => w.speaker === n).map((w) => [w.start, w.end]);
tl.voices = { odin: { words: spk('odin') } };
const A = (actor, action, t0, t1, params) => tl.cues.push({ actor, action, t0, t1, params: params || {} });
let PK = 0; const SHOTS = [];
const S = (t, type, o) => { o = Object.assign({}, o || {}); if (type === 'ecu' && o.zoom && (o.at === 'eye' || o.at === 'mouth')) o.zoom = o.zoom * 1.3; if (!o.push) o.push = type === 'ecu' ? 1.3 : type === 'wide' ? 1.14 : 1.2; if (!o.pan) { PK++; o.pan = [PK % 2 ? 50 : -50, PK % 3 ? -18 : 22]; } SHOTS.push(Object.assign({ t, type }, o)); };
const TR = (name, t0, t1, v, ease) => (tl.tracks[name] = tl.tracks[name] || []).push({ t0, t1, v, ease });
const SHK = (t0, dur, amp) => tl.shake.push({ t0, dur, amp });
const FL = (t0, dur, amp, color) => tl.flash.push({ t0, dur, amp, color });
const FX = (type, t0, o) => { o = Object.assign({}, o || {}); if (type === 'glint' && o.actor && o.r) o.r = Math.round(o.r * 0.26); tl.fx.push(Object.assign({ type, t0 }, o)); };
const TX = (t0, t1, text, x, y, size, o) => tl.text.push(Object.assign({ t0, t1, text, x, y, size, color: '#f2f0ea', anim: 'fade' }, o || {}));
const whip = (dir, dur) => ({ tr: { type: 'whip', dur: dur || 0.2, dir } });
const m = M;
const HALL = 'uppsala-hall', YG = 'yggdrasil', GR = 'sacred-grove', BF = 'battlefield', SC = 'scriptorium', AL = 'altar-yard', MD = 'mounds';
const GY = 1090, rim = (c, px) => ({ rim: c, rimPx: px }), ICE = '#8fb3d9', WARM = '#ffc890';
const seatY = (sc) => GY + 140 * sc;       // origin y of a seated rig (hips on a seat at floor level)

// ---------------------------------------------------------------- tracks (hall state)
const T0 = (n, v) => TR(n, 0, 0.01, v);
T0('fire', 0.55); T0('torches', 0.1); T0('sons', 0); T0('dim', 0.12); T0('door', 0); T0('hang', 1); T0('hangM', 0); T0('rune', 0); T0('night', 0); T0('branches', 0); T0('hangfar', 0); T0('swayK', 0);
T0('cupX', 0); T0('cupR', 0.2); T0('cupO', 0); T0('spread', 0); T0('fingO', 0); T0('dewY', 0); T0('dewO', 0); T0('rneO', 0); T0('runeO', 0); T0('chairX', 0); T0('bedO', 0);
const tHook = m(4.0) - 0.02, t18 = m(26.0) - 0.02;
TR('hangM', m(98.4) - 0.2, m(98.4), 1, 'inOut');
TR('fire', t18, t18 + 0.01, 1); TR('torches', t18, t18 + 0.01, 1); TR('sons', t18, t18 + 0.01, 9); TR('dim', t18, t18 + 0.01, 0.0);
KN.forEach((k, i) => { TR('sons', k - 0.02, k + 0.01, 8 - i); TR('torches', k + 0.2, k + 0.6, Math.max(0.1, 1 - 0.1 * (i + 1)), 'inOut'); });
TR('fire', m(44.4), m(44.4) + 0.4, 0.85, 'inOut'); TR('fire', m(57.6), m(67.2), 0.5, 'inOut'); TR('fire', m(67.2), m(67.2) + 0.5, 0.45);
TR('dim', m(64.0) - 0.02, m(64.0), 0.5); TR('dim', m(67.2) - 0.02, m(67.2), 0.12);
TR('torches', m(72.0), m(76.0), 0.0, 'inOut');
TR('door', m(83.2) - 0.02, m(83.2) + 0.2, 1, 'out');
const tDied = sid('died').start; TR('fire', m(86.2), m(88.8), 0.0, 'inOut'); TR('dim', m(87.2), m(88.8), 0.55, 'inOut');
// mounds night: day -> night in 1.0 s at #62; branches, sway
TR('night', m(94.0) - 0.02, m(94.0) + 1.0, 1, 'inOut'); TR('branches', m(94.0) + 0.1, m(94.0) + 1.1, 1, 'inOut'); TR('branches', m(100.8) - 0.2, m(100.8) + 0.4, 0.22, 'inOut'); TR('swayK', m(97.2) - 0.1, m(98.4), 1, 'inOut'); TR('hangfar', m(98.4) - 0.2, m(98.4), 1);
TR('runeO', m(11.6), m(11.6) + 0.5, 1); TR('runeO', m(11.6) + 1.0, m(13.2), 0.0, 'in'); TR('rune', m(11.6), m(11.6) + 0.5, 1); TR('rune', m(11.6) + 1.0, m(13.2), 0, 'in');

// ---------------------------------------------------------------- actors
tl.actors = {
  aunA: Object.assign({ kind: 'aun', variant: 0, x: 250, y: GY, scale: 0.95, flip: 1, z: 3, scenes: [HALL, AL] }, rim(WARM, 5)),
  aunB: Object.assign({ kind: 'aun', variant: 1, x: 250, y: GY, scale: 0.95, flip: 1, z: 3, scenes: [HALL] }, rim(WARM, 5)),
  aunC: Object.assign({ kind: 'aun', variant: 2, x: 330, y: 780, scale: 0.95, flip: 1, z: 3, scenes: [HALL] }, rim(WARM, 5)),
  aunD: Object.assign({ kind: 'aun', variant: 3, x: 250, y: seatY(0.95), scale: 0.95, flip: 1, z: 3, scenes: [HALL, AL] }, rim(WARM, 5)),
  odin: Object.assign({ kind: 'odin', x: 860, y: GY, scale: 1.0, flip: -1, z: 3, scenes: [HALL, YG, MD], aura: { colors: [ICE, '#e8f4ff'], r: 230, h: 230, motes: true, on: 0 } }, rim(ICE, 5)),
  egil: Object.assign({ kind: 'egil', x: 880, y: GY, scale: 0.88, flip: -1, z: 3, scenes: [HALL] }, rim(WARM, 5)),
  monk: Object.assign({ kind: 'folk', variant: 1, x: 330, y: 1050, scale: 0.92, flip: 1, z: 3, scenes: [SC] }, rim('#ffd8a0', 5)),
  warr: Object.assign({ kind: 'folk', variant: 0, x: 540, y: 1100, scale: 0.95, flip: 1, z: 3, scenes: [BF] }, rim('#a8c8e0', 5)),
  sv1: Object.assign({ kind: 'folk', variant: 0, x: 330, y: GY, scale: 0.9, flip: -1, z: 2, scenes: [HALL, AL], sil: 0.75 }, rim(WARM, 4)),
  sv2: Object.assign({ kind: 'folk', variant: 0, x: 120, y: GY, scale: 0.9, flip: -1, z: 2, scenes: [HALL, AL], sil: 0.75 }, rim(WARM, 4)),
  son: { kind: 'folk', variant: 0, x: 400, y: GY, scale: 0.6, flip: -1, z: 2, scenes: [HALL], sil: 1 },
  k1: { kind: 'folk', variant: 0, x: 250, y: 1090, scale: 0.55, flip: -1, z: 2, scenes: [YG], sil: 1 },
  k2: { kind: 'folk', variant: 0, x: 340, y: 1100, scale: 0.6, flip: -1, z: 2, scenes: [YG], sil: 1 },
  k3: { kind: 'folk', variant: 0, x: 430, y: 1110, scale: 0.65, flip: -1, z: 2, scenes: [YG], sil: 1 },
  rv1: { kind: 'beast', variant: 1, x: -200, y: 520, scale: 0.55, flip: 1, z: 2, scenes: [BF], sil: 1 },
  rv2: { kind: 'beast', variant: 1, x: -260, y: 600, scale: 0.45, flip: 1, z: 2, scenes: [BF], sil: 1 },
  rv3: { kind: 'beast', variant: 1, x: 700, y: 430, scale: 0.4, flip: -1, z: 2, scenes: [HALL], sil: 1 },
};
const CROWD = []; for (let i = 0; i < 8; i++) { const n = 'c' + i; CROWD.push(n); tl.actors[n] = Object.assign({ kind: 'folk', variant: 0, x: 1020 + i * 70 - (i % 2) * 30, y: GY + (i % 3) * 14 - 10, scale: 0.98 - (i % 3) * 0.04, flip: -1, z: 4 + (i % 2), scenes: [HALL], sil: 0.92 }, rim(ICE, 3)); }
const VIS = (n, ws) => (tl.actors[n].vis = ws);

// ================================================================ cues
// ---- hook: Aun D seated in the big chair (0-4.0)
const tH = m(4.0);
A('aunD', 'seated', 0, m(1.4), { shake: 1 }); A('aunD', 'drink-horn', m(1.4), m(2.8), {}); A('aunD', 'child-eyes', m(2.8), tH, {});
A('sv1', 'lift', m(1.4), m(2.8), { x: [330, 330] });
VIS('aunD', [[0, tH], [m(67.2), DUR]]); VIS('sv1', [[m(1.4), m(2.8) + 0.2], [m(60.8), m(62.4) + 1.8], [m(78.4), m(80.0)]]); VIS('sv2', [[m(60.8), m(64.0)], [m(78.4), m(80.0)], [m(87.2), m(88.8)]]);
// ---- Yggdrasil: Odin eye / lips (#6, #8), throne (#16-17)
A('odin', 'glare', m(7.0), m(8.4), { x: [560, 560], y: [1150, 1150], flip: -1, scale: 0.95 });
A('odin', 'whisper-lips', m(10.0), m(11.6), { x: [560, 560] });
A('odin', 'throne-sit', m(22.8), m(24.4), { x: [800, 800], y: [seatY(1.0), seatY(1.0)], flip: -1, scale: 1.0 }); A('odin', 'tap-fingers', m(24.4), m(26.0), {});
for (const n of ['k1', 'k2', 'k3']) A(n, 'idle', m(22.8), m(26.0), {});
// ---- battlefield
A('rv1', 'fly', m(18.0), m(19.6), { x: [-150, 1250], y: [500, 430], flip: 1, sil: 1 }); A('rv2', 'fly', m(18.0) + 0.2, m(19.6) + 0.2, { x: [-260, 1180], y: [610, 540], flip: 1, sil: 1 });
A('warr', 'look-up-calm', m(21.2), m(22.8), { x: [540, 540], y: [1100, 1100] });
A('monk', 'write', m(14.8), m(16.4), { x: [330, 330], y: [1050, 1050] }); A('monk', 'pen-pause', m(16.4), m(18.0), {});
VIS('warr', [[m(21.2) - 0.05, m(22.8)]]); VIS('monk', [[m(14.8) - 0.05, m(18.0)]]); VIS('rv1', [[m(18.0), m(19.6) + 0.1]]); VIS('rv2', [[m(18.0), m(19.6) + 0.3]]);
VIS('k1', [[m(22.8), m(26.0)]]); VIS('k2', [[m(22.8), m(26.0)]]); VIS('k3', [[m(22.8), m(26.0)]]);
// ---- Aun A (26.0-44.4)
A('aunA', 'breathe', m(26.0), m(29.1), { x: [250, 250], y: [GY, GY], shake: 0 }); A('aunA', 'swallow', m(29.1), m(30.6), {}); A('aunA', 'tremble', m(30.6), m(32.0), {});
A('aunA', 'walk', m(32.0), m(33.6), { x: [250, 400], flip: 1, speed: 0.55 }); A('aunA', 'eyes-shut', m(33.6), m(35.6), { x: [400, 400] });
A('aunA', 'breathe', m(35.6), m(36.8), {}); A('aunA', 'rise-young', m(36.8), m(38.0), {}); A('aunA', 'breathe', m(38.0), m(41.2), { x: [400, 250] }); A('aunA', 'eyes-shift', m(41.2), m(42.8), { x: [250, 250] }); A('aunA', 'shake-nod', m(42.8), m(44.4), {});
VIS('aunA', [[m(26.0) - 0.05, m(44.4)]]);
A('son', 'walk', m(32.0), m(33.6), { x: [330, 560], flip: -1, speed: 0.5, sil: 1, scale: 0.6 }); VIS('son', [[m(32.0), m(33.6) + 0.2], [m(44.4), m(46.0)], [m(47.6), m(49.2)]]);
A('odin', 'stand-still', m(32.0), m(36.8), { x: [1000, 1000], y: [GY, GY], flip: -1, scale: 1.0, sil: 0.6, blur: 1.6, dim: 0.65, glow: 0.5 });
A('odin', 'nod', m(35.6), m(36.8), {}); A('odin', 'raise-hands', m(38.0), m(41.2), { x: [880, 880], sil: 0, blur: 0, dim: 1, glow: 0.7 }); A('odin', 'nod', m(42.8), m(44.4), {});
VIS('odin', [[m(6.5), m(8.4)], [m(10.0), m(11.6)], [m(22.8), m(26.0)], [m(32.0), m(44.4)], [m(66.0), m(68.0)], [m(100.8) - 0.05, DUR]]);
// ---- Aun B (44.4-62.4)
A('aunB', 'tremble', m(44.4), m(47.6), { x: [250, 250], y: [GY, GY] }); A('aunB', 'tremble', m(47.6), m(49.2), { x: [900, 900], flip: 1 }); A('aunB', 'weep', m(49.2), m(50.8), { x: [250, 250] });
A('aunB', 'lips-count', m(50.8), m(52.0), {}); A('aunB', 'tremble', m(52.0), m(53.2), {}); A('aunB', 'breathe', m(53.2), m(54.7), { shake: 1 }); A('aunB', 'tremble', m(54.7), m(56.1), {});
A('aunB', 'tremble', m(56.1), m(57.6), { x: [560, 560] }); A('aunB', 'knees-give', m(57.6), m(59.2), { x: [450, 450] }); A('aunB', 'weep', m(59.2), m(60.8), { x: [450, 450] });
A('aunB', 'carry-chair', m(60.8), m(64.0), { x: [150, 760], y: [seatY(0.95) - 38, seatY(0.95) - 38], flip: 1, scale: 0.95 });
VIS('aunB', [[m(44.4), m(64.0)]]);
A('son', 'walk', m(44.4), m(46.0), { x: [700, 1180], flip: -1, speed: 0.55 }); A('son', 'walk', m(47.6), m(49.2), { x: [1000, 1260], flip: -1, speed: 0.55 });
A('sv1', 'carry', m(60.8), m(64.0), { x: [320, 930], y: [GY - 38, GY - 38], flip: -1, scale: 0.9, speed: 0.7 }); A('sv2', 'carry', m(60.8), m(64.0), { x: [-20, 590], y: [GY - 38, GY - 38], flip: -1, scale: 0.9, speed: 0.7 });
A('rv3', 'idle', m(56.1), m(57.6), { x: [700, 700], y: [330, 330], flip: -1 }); VIS('rv3', [[m(56.1), m(57.6)]]);
// ---- Aun C in bed (64.0-67.2)
A('aunC', 'lie', m(64.0), m(67.2), { x: [330, 330], y: [GY + 62, GY + 62], rot: 0 }); VIS('aunC', [[m(64.0), m(67.2)]]);
// ---- Aun D (67.2+): seated, carried to altar
A('aunD', 'drink-horn', m(67.2), m(68.8), { x: [250, 250], y: [seatY(0.95), seatY(0.95)] }); A('aunD', 'milk-chin', m(68.8), m(70.4), {}); A('aunD', 'child-eyes', m(70.4), m(72.0), {});
A('aunD', 'seated', m(72.0), m(73.8), { shake: 1 }); A('aunD', 'hungry-glint', m(73.8), m(75.6), {}); A('aunD', 'seated', m(75.6), m(78.4), { shake: 1, x: [250, 250] });
A('aunD', 'seated-stare', m(78.4), m(80.0), { x: [300, 300], y: [seatY(0.95), seatY(0.95)] }); A('aunD', 'point-command', m(80.0), m(83.2), {});
A('aunD', 'seated', m(83.2), m(84.4), { x: [250, 250] }); A('aunD', 'grip-chair', m(84.4), m(86.2), {}); A('aunD', 'tremble', m(86.2), m(87.2), {}); A('aunD', 'seated-slump', m(87.2), DUR, { dead: 1 });
A('sv1', 'lift', m(67.2), m(68.8), { x: [330, 330], y: [GY, GY], flip: -1 }); A('sv1', 'idle', m(78.4), m(83.2), { x: [880, 880], flip: -1 }); A('sv2', 'idle', m(78.4), m(83.2), { x: [160, 160], flip: 1 });
A('sv1', 'walk', m(87.2), m(88.8), { x: [600, 900], flip: -1, speed: 0.4 }); A('sv2', 'walk', m(87.2), m(88.8), { x: [160, -80], flip: 1, speed: 0.4 });
VIS('sv1', [[m(60.8), m(64.0)], [m(78.4), m(83.2)], [m(87.2), m(88.8)]]); VIS('sv2', [[m(60.8), m(64.0)], [m(78.4), m(83.2)], [m(87.2), m(88.8)]]);
VIS('aunD', [[0, tH], [m(67.2), DUR]]);
// ---- Egil
A('egil', 'tremble', m(75.6), m(77.0), { x: [900, 900], y: [GY, GY] }); A('egil', 'clutch-cloak', m(77.0), m(78.4), {});
A('egil', 'dragged', m(78.4), m(80.0), { x: [900, 760], y: [GY, GY], flip: -1 }); A('egil', 'stand-still', m(80.0), m(83.2), {});
A('egil', 'clutch-cloak', m(83.2), m(86.2), { x: [860, 860], flip: -1 }); A('egil', 'tremble', m(86.2), m(88.8), { x: [860, 700] });
A('egil', 'look-hands', m(88.8), m(90.4), { x: [640, 640], y: [GY, GY], flip: -1 });
VIS('egil', [[m(75.6), m(77.0) + 0.4], [m(77.0) + 0.4, m(83.2)], [m(83.2), m(86.2)], [m(88.8), m(90.4)]]);
// scene filter keeps Egil visible in AL too
tl.actors.egil.scenes = [HALL, AL];
// ---- crowd at the door (83.2-90.4)
CROWD.forEach((n, i) => { A(n, 'idle', m(83.2), m(84.4), {}); A(n, 'step-up', m(84.4), m(86.2), { x: [tl.actors[n].x, tl.actors[n].x - 90 - (i % 3) * 14], slow: 1 }); A(n, 'block', m(86.2), m(90.4) + 0.1, { x: [tl.actors[n].x - 90 - (i % 3) * 14, tl.actors[n].x - 90 - (i % 3) * 14] }); VIS(n, [[m(83.2) - 0.05, m(90.4)]]); });
// ---- cú lửng: Odin reveal (mounds)
A('odin', 'stand-still', m(98.4), m(100.8), { x: [840, 840], y: [GY, GY], flip: -1, glow: 0 }); tl.actors.odin.vis = tl.actors.odin.vis;
A('odin', 'step-out', m(100.8), m(102.8), { x: [880, 760], y: [GY, GY], flip: -1, glow: 1, aura: [0, 1] }); A('odin', 'glare', m(102.8), m(104.2), {}); A('odin', 'stand-still', m(104.2), DUR, { glow: 1, aura: [1, 1] });

// ================================================================ props
const SHP = (o) => tl.props.push(Object.assign({ type: 'shape', x: 0, y: 0, scale: 1, z: 1 }, o));
// big chair behind Aun (hook, hall)
SHP({ x: 250, y: GY, scale: 1.0, z: 0.5, scene: HALL, vis: [[0, tH], [m(67.2), m(78.4)], [m(83.2), DUR]], shapes: [
  { k: 'poly', pts: [[-110, 0], [-96, -190], [-92, -470], [92, -470], [96, -190], [110, 0], [86, 0], [80, -150], [-80, -150], [-86, 0]], fill: '#2e1c10' }, { k: 'poly', pts: [[-110, -470], [110, -470], [92, -520], [-92, -520]], fill: '#5a3a24' },
  { k: 'ell', cx: 0, cy: -496, rx: 14, ry: 10, fill: '#b89a50' }, { k: 'poly', pts: [[-100, -150], [100, -150], [100, -170], [-100, -170]], fill: '#4a2c1a' }] });
// stone throne (Odin, #16-17)
SHP({ x: 800, y: GY, scale: 1.0, z: 0.5, scene: YG, vis: [[m(22.8), m(26.0)]], shapes: [
  { k: 'poly', pts: [[-140, 0], [-140, -170], [-110, -190], [-110, -560], [-60, -640], [60, -640], [110, -560], [110, -190], [140, -170], [140, 0]], fill: '#1a2636' }, { k: 'poly', pts: [[-140, 0], [-140, -170], [-110, -190], [-110, -560], [-60, -640], [-40, -640], [-80, -540], [-80, 0]], fill: '#0a121e', op: 0.6 }, { k: 'glow', cx: 0, cy: -360, r: 300, color: ICE, op: 0.18 }] });
// kings kneel mound
// rope coiled on a branch (#5)
const ropeShapes = [{ k: 'glow', cx: 0, cy: 0, r: 400, color: ICE, op: 0.25 }, { k: 'poly', pts: [[-480, -70], [480, -86], [480, 66], [-480, 82]], fill: '#2e4a68' }, { k: 'poly', pts: [[-480, -70], [480, -86], [480, -56], [-480, -40]], fill: '#7ea0c4', op: 0.5 }, { k: 'poly', pts: [[-480, 50], [480, 34], [480, 66], [-480, 82]], fill: '#10202e', op: 0.6 }];
for (let i = 0; i < 9; i++) { const x = -110 + i * 17; ropeShapes.push({ k: 'poly', pts: [[x, -96], [x + 15, -96], [x + 53, 92], [x + 38, 92]], fill: '#4a3a24' }, { k: 'poly', pts: [[x + 2, -96], [x + 11, -96], [x + 47, 92], [x + 40, 92]], fill: i % 2 ? '#d2be8e' : '#b09c70' }); }
ropeShapes.push({ k: 'poly', pts: [[60, 92], [82, 92], [96, 260], [88, 440], [70, 440], [76, 260]], fill: '#b09c70' }, { k: 'poly', pts: [[60, 92], [68, 92], [82, 260], [70, 440], [70, 440]], fill: '#4a3a24', op: 0.7 });
for (let i = 0; i < 14; i++) ropeShapes.push({ k: 'ell', cx: -400 + i * 62, cy: -64 + (i % 3) * 18, rx: 5, ry: 5, fill: '#e8f4ff', op: 0.8 });
SHP({ x: 540, y: 900, scale: 1.6, z: 1, scene: YG, vis: [[m(5.6), m(7.0)]], shapes: ropeShapes });
// moon + spear + hanged silhouette (#7)
SHP({ x: 540, y: 1000, scale: 1.0, z: 1, scene: YG, vis: [[m(8.4), m(10.0)]], shapes: [
  { k: 'glow', cx: 0, cy: -520, r: 420, color: '#cfe0f4', op: 0.4 }, { k: 'ell', cx: 0, cy: -520, rx: 130, ry: 130, fill: '#e8f0fa' },
  { k: 'poly', pts: [[-4, -700], [4, -700], [4, -480], [30, -440], [30, -270], [-30, -270], [-30, -440], [-4, -480]], fill: '#04060c' }, { k: 'ell', cx: 0, cy: -430, rx: 26, ry: 30, fill: '#04060c' },
  { k: 'poly', pts: [[-36, 40], [-8, 40], [0, -200], [8, 40], [36, 40], [14, 140], [-14, 140]], fill: '#0a1018', op: 0 }, { k: 'poly', pts: [[-5, 260], [5, 260], [5, -180], [24, -170], [0, -240], [-24, -170], [-5, -180]], fill: '#b8d0e8' }, { k: 'poly', pts: [[-4, 260], [4, 260], [4, -170], [-4, -180]], fill: '#6a7a8a' }, { k: 'glow', cx: 0, cy: -230, r: 90, color: '#ffffff', op: 0.8 }] });
// runes on bark (#9)
const run = [[[-60, -90], [-60, 90]], [[-60, -90], [30, -40], [-60, 10]], [[0, 60], [50, -90], [100, 60]], [[130, -90], [130, 90]], [[130, -20], [190, -90]], [[130, -20], [190, 70]], [[-130, 20], [-90, -60], [-60, 20]]];
const runeSh = [{ k: 'poly', pts: [[-380, -200], [380, -230], [400, 220], [-360, 240]], fill: '#0a1420' }, { k: 'poly', pts: [[-380, -200], [380, -230], [380, -190], [-380, -160]], fill: '#2a4668', op: 0.5 }, { k: 'glow', cx: 0, cy: 0, r: 380, color: ICE, op: 0.5, track: 'runeO' }];
run.forEach((l) => { const w = 9; runeSh.push({ k: 'poly', pts: [[l[0][0] - w, l[0][1]], ...l.slice(1).map((q) => [q[0] - w, q[1]]), ...l.slice().reverse().map((q) => [q[0] + w, q[1]])].slice(0, 0).concat(l.length === 2 ? [[l[0][0] - w, l[0][1]], [l[1][0] - w, l[1][1]], [l[1][0] + w, l[1][1]], [l[0][0] + w, l[0][1]]] : [[l[0][0], l[0][1] - w], [l[1][0], l[1][1] - w], [l[2][0], l[2][1] - w], [l[2][0], l[2][1] + w], [l[1][0], l[1][1] + w], [l[0][0], l[0][1] + w]]), fill: '#cfe8ff', track: 'runeO' }); });
SHP({ x: 540, y: 880, scale: 1.4, z: 1, scene: YG, vis: [[m(11.6), m(13.2)]], shapes: runeSh });
// spear stuck in the ground with a raven (#14)
SHP({ x: 540, y: 1000, scale: 1.0, z: 1, scene: BF, vis: [[m(19.6), m(21.2)]], shapes: [
  { k: 'glow', cx: 0, cy: -400, r: 480, color: '#dce8ec', op: 0.3 }, { k: 'poly', pts: [[-12, 120], [12, 120], [8, -620], [-8, -620]], fill: '#2a1c12' }, { k: 'poly', pts: [[-34, -600], [34, -600], [0, -760]], fill: '#aab4bc' }, { k: 'poly', pts: [[0, -760], [34, -600], [8, -600]], fill: '#e8f0f4', op: 0.7 },
  { k: 'ell', cx: 0, cy: -480, rx: 70, ry: 42, fill: '#0a0a12' }, { k: 'poly', pts: [[-60, -490], [-190, -440], [-60, -450]], fill: '#0a0a12' }, { k: 'ell', cx: 62, cy: -520, rx: 30, ry: 28, fill: '#0a0a12' }, { k: 'poly', pts: [[82, -528], [140, -512], [82, -498]], fill: '#3a3a42' }, { k: 'ell', cx: 70, cy: -526, rx: 6, ry: 6, fill: ICE },
  { k: 'poly', pts: [[-40, -500], [40, -500], [20, -450], [-30, -450]], fill: '#2a2a34', op: 0.5 }] });
// ten fingers (#27): two open hands (palm + 5 rounded fingers each), cast shadow over Aun
const hand = (cx, sg) => { const out = [{ k: 'ell', cx, cy: 0, rx: 96, ry: 88, fill: '#06101c' }, { k: 'poly', pts: [[cx - 70, 60], [cx + 70, 60], [cx + 56, 200], [cx - 56, 200]], fill: '#06101c' }];
  [-44, -22, 0, 22, 44].forEach((deg, i) => { const a = deg * Math.PI / 180, L = [150, 200, 220, 200, 150][i] * 1.1, bx = cx + (i - 2) * 38, by = -60, tx = bx + Math.sin(a) * L, ty = by - Math.cos(a) * L, nx = Math.cos(a) * 23, ny = Math.sin(a) * 23;
    out.push({ k: 'poly', pts: [[bx - nx, by - ny], [bx + nx, by + ny], [tx + nx * 0.8, ty + ny * 0.8], [tx - nx * 0.8, ty - ny * 0.8]], fill: '#06101c' }, { k: 'ell', cx: tx, cy: ty, rx: 20, ry: 20, fill: '#06101c' }, { k: 'poly', pts: [[bx - nx, by - ny], [tx - nx * 0.8, ty - ny * 0.8], [tx - nx * 0.8 + 5, ty - ny * 0.8], [bx - nx + 5, by - ny]], fill: '#8fb3d9', op: 0.6 }); });
  return out; };
SHP({ x: 540, y: 1180, scale: 1.0, z: 5, scene: HALL, vis: [[m(39.6), m(41.2)]], shapes: [{ k: 'glow', cx: 0, cy: -300, r: 560, color: ICE, op: 0.28 }, ...hand(-240, -1), ...hand(240, 1), { k: 'ell', cx: 0, cy: 190, rx: 420, ry: 50, fill: '#000', op: 0.45 }] });
// wine cup that trembles (#37)
const bowl = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; bowl.push([-46 * Math.cos(a), -60 - 60 * Math.sin(a) * 0 + 0]); } 
const bowlPts = [[-48, -124], [-46, -96], [-34, -72], [-14, -58], [14, -58], [34, -72], [46, -96], [48, -124]];
const cupSh = [{ k: 'glow', cx: 0, cy: -90, r: 260, color: '#ffc070', op: 0.35, txTrack: 'cupX', txK: 1 }, { k: 'ell', cx: 0, cy: -4, rx: 40, ry: 9, fill: '#b8903c', txTrack: 'cupX', txK: 1 }, { k: 'poly', pts: [[-7, -4], [7, -4], [5, -58], [-5, -58]], fill: '#c8a050', txTrack: 'cupX', txK: 1 }, { k: 'poly', pts: bowlPts, fill: '#d8b060', txTrack: 'cupX', txK: 1 }, { k: 'poly', pts: [[-48, -124], [-46, -96], [-34, -72], [-14, -58], [-6, -58], [-20, -80], [-30, -124]], fill: '#8a6a2c', op: 0.5, txTrack: 'cupX', txK: 1 },
  { k: 'ell', cx: 0, cy: -124, rx: 48, ry: 12, fill: '#5a1220', txTrack: 'cupX', txK: 1 }, { k: 'ell', cx: 0, cy: -124, rx: 36, ry: 8, fill: '#9a2a38', op: 0.7, txTrack: 'cupX', txK: 1 },
  { k: 'ell', cx: 0, cy: -124, rx: 20, ry: 5, fill: 'none', stroke: '#ffd0d0', sw: 1.6, op: 0.8, sxTrack: 'cupR', syTrack: 'cupR', pivot: [0, -124], txTrack: 'cupX', txK: 1 }];
SHP({ x: 600, y: 1010, scale: 2.2, z: 1, scene: HALL, vis: [[m(54.7), m(56.1)]], shapes: cupSh });
{ const a = m(54.7); for (let i = 0; i < 40; i++) TR('cupX', a + i * 0.035, a + i * 0.035 + 0.035, Math.sin(i * 0.9) * 2.4 * 1.0); for (let i = 0; i < 6; i++) TR('cupR', a + i * 0.25, a + i * 0.25 + 0.25, 0.8 + (i % 2) * 0.6); }
// bed + blanket (#43-44). Aun C lies on the bed (actor), blanket over legs
SHP({ x: 330, y: GY, scale: 1.0, z: 0.4, scene: HALL, vis: [[m(64.0), m(67.2)]], shapes: [
  { k: 'poly', pts: [[-340, 0], [-340, -150], [-320, -170], [340, -170], [360, -150], [360, 0], [330, 0], [330, -70], [-310, -70], [-310, 0]], fill: '#2a1a10' }, { k: 'poly', pts: [[-330, -170], [350, -170], [350, -120], [-330, -120]], fill: '#8a6a44' }, { k: 'poly', pts: [[-330, -170], [-190, -170], [-190, -120], [-330, -120]], fill: '#d8d0c0' }, { k: 'poly', pts: [[-340, -170], [-340, -300], [-310, -300], [-310, -170]], fill: '#3a2616' }] });
SHP({ x: 330, y: GY, scale: 1.0, z: 8, scene: HALL, vis: [[m(64.0), m(67.2)]], shapes: [{ k: 'poly', pts: [[-130, -210], [330, -214], [346, -140], [330, -126], [-140, -128]], fill: '#4a2a22' }, { k: 'poly', pts: [[-130, -210], [330, -214], [330, -196], [-130, -192]], fill: '#8a5a44', op: 0.7 }, { k: 'poly', pts: [[-130, -210], [-110, -210], [-120, -128], [-140, -128]], fill: '#2a1210', op: 0.6 }] });
// carried chair with poles (#41-42)
const chairSh = [{ k: 'poly', pts: [[-90, 0], [-90, -40], [90, -40], [90, 0]], fill: '#3a2616', txTrack: 'chairX', txK: 1 }, { k: 'poly', pts: [[-80, -40], [-70, -40], [-70, -210], [-80, -210]], fill: '#2a1a10', txTrack: 'chairX', txK: 1 }, { k: 'poly', pts: [[-90, -210], [-60, -210], [-60, -380], [-90, -380]], fill: '#3a2616', txTrack: 'chairX', txK: 1 },
  { k: 'poly', pts: [[-260, -48], [260, -48], [260, -36], [-260, -36]], fill: '#5a3a24', txTrack: 'chairX', txK: 1 }, { k: 'poly', pts: [[-90, -44], [-86, -170], [96, -170], [100, -44]], fill: '#2a1a10', op: 0.85, txTrack: 'chairX', txK: 1 }];
SHP({ x: 0, y: GY, scale: 1.0, z: 2, scene: HALL, vis: [[m(60.8) - 0.05, m(64.0)]], shapes: chairSh });
TR('chairX', m(60.8), m(64.0), 610, 'linear'); TR('chairX', 0, 0.01, 150);
// grass blade + dew (#61)
SHP({ x: 540, y: 1300, scale: 1.0, z: 1, scene: MD, vis: [[m(92.4), m(94.0)]], shapes: [
  { k: 'glow', cx: 0, cy: -380, r: 420, color: '#fff6c0', op: 0.3 }, { k: 'poly', pts: [[-40, 100], [-10, 100], [20, -300], [60, -620], [50, -300], [18, 100]], fill: '#3a8a30' }, { k: 'poly', pts: [[-40, 100], [-24, 100], [20, -300], [60, -620]], fill: '#7ac848', op: 0.6 }, { k: 'poly', pts: [[40, 100], [90, 100], [96, -200], [70, -520], [64, -200]], fill: '#2a6a28' },
  { k: 'ell', cx: 60, cy: -600, rx: 22, ry: 28, fill: '#eaf8ff', op: 0.9, tyTrack: 'dewY', tyK: 1, track: 'dewO' }, { k: 'ell', cx: 54, cy: -610, rx: 7, ry: 9, fill: '#ffffff', tyTrack: 'dewY', tyK: 1, track: 'dewO' }] });
{ const a = m(92.4) + 0.5; TR('dewO', m(92.4) - 0.01, m(92.4), 1); TR('dewY', m(92.4), a, 0); TR('dewY', a, a + 0.6, 560, 'in'); TR('dewO', a + 0.55, a + 0.62, 0); }
// raven eye (#63)
SHP({ x: 540, y: 880, scale: 1.9, z: 1, scene: MD, vis: [[m(95.8), m(97.2)]], shapes: [
  { k: 'ell', cx: 0, cy: 0, rx: 330, ry: 270, fill: '#06060c' }, { k: 'poly', pts: [[-330, -40], [-120, -150], [60, -150], [-100, -40]], fill: '#1a1a26', op: 0.6 }, { k: 'ell', cx: 0, cy: -10, rx: 130, ry: 110, fill: '#14141e' }, { k: 'ell', cx: 0, cy: -10, rx: 96, ry: 96, fill: '#2a2430' }, { k: 'ell', cx: 0, cy: -10, rx: 62, ry: 62, fill: '#020204' },
  { k: 'poly', pts: [[-70, -56], [-30, -40], [10, -60], [50, -30], [24, -20], [-10, -44], [-44, -30], [-76, -46]], fill: '#8fb3d9', op: 0.75 }, { k: 'poly', pts: [[-50, 14], [-10, 4], [30, 24], [50, 54], [20, 40], [-20, 20]], fill: '#8fb3d9', op: 0.5 }, { k: 'ell', cx: -26, cy: -34, rx: 10, ry: 8, fill: '#ffffff', op: 0.9 }] });

// ================================================================ SHOTS
// hook
S(0, 'wide', { scene: HALL, cx: 500, cy: 880, zoom: 1.0, push: 1.28, dutch: 3, dutchTo: 1, hand: 0.8 });                                              // #1
S(m(1.4), 'cu', { actor: 'aunD', fill: 0.95, dy: -10, push: 1.16, ...whip(1, 0.2) });                                                                   // #2
S(m(2.8), 'ecu', { actor: 'aunD', at: 'eye', zoom: 4.4, push: 1.28, crash: { at: m(2.8) + 0.05, dur: 0.12, k: 1.35 } });                                  // #3
// origin
S(m(4.0), 'wide', { scene: YG, cx: 500, cy: 720, zoom: 0.78, push: 1.1, pan: [50, -10] });                                                              // #4
S(m(5.6), 'insert', { scene: YG, cx: 540, cy: 900, zoom: 1.6, push: 1.18, pan: [-30, 10] });                                                            // #5
S(m(7.0), 'ecu', { actor: 'odin', at: 'eye', zoom: 4.6, push: 1.2, pan: [10, -6], hand: 0.6 });                                                         // #6
S(m(8.4), 'low', { scene: YG, x: 540, zoom: 1.0, ground: 0.95, dutch: 4, dutchTo: 1, push: 1.16, ...whip(-1, 0.2) });                                    // #7
S(m(10.0), 'cu', { actor: 'odin', fill: 0.9, push: 1.1, pan: [-12, 4] });                                                                              // #8
S(m(11.6), 'insert', { scene: YG, cx: 540, cy: 880, zoom: 1.7, push: 1.14, pan: [16, -8] });                                                            // #9
S(m(13.2), 'wide', { scene: GR, cx: 640, cy: 780, zoom: 0.82, push: 1.1, pan: [-50, -8] });                                                             // #10
S(m(14.8), 'follow', { scene: SC, actor: 'monk', dx: 180, dy: -200, zoom: 0.95, push: 1.14, pan: [-20, 6] });                                            // #11
S(m(16.4), 'ecu', { actor: 'monk', at: 'eye', zoom: 4.2, push: 1.2, pan: [6, -3] });                                                                    // #12
S(m(18.0), 'wide', { scene: BF, cx: 540, cy: 760, zoom: 0.82, push: 1.1, pan: [30, -10] });                                                             // #13
S(m(19.6), 'insert', { scene: BF, cx: 540, cy: 560, zoom: 1.5, push: 1.14, pan: [-20, 20] });                                                           // #14
S(m(21.2), 'cu', { actor: 'warr', fill: 0.9, dy: 10, push: 1.14, pan: [10, -4] });                                                                      // #15
S(m(22.8), 'follow', { scene: YG, actor: 'odin', dx: -260, dy: -240, zoom: 0.9, push: 1.1, pan: [30, 0] });                                              // #16
S(m(24.4), 'ecu', { actor: 'odin', at: 'eye', zoom: 4.6, push: 1.18, pan: [-8, 4] });                                                                   // #17
S(m(26.0), 'wide', { scene: HALL, cx: 640, cy: 860, zoom: 0.95, push: 1.1, pan: [-30, 0] });                                                            // #18
S(m(27.6), 'follow', { actor: 'aunA', dx: 140, dy: -230, zoom: 1.05, push: 1.12, pan: [-18, 4] });                                                       // #19
S(m(29.1), 'cu', { actor: 'aunA', fill: 0.9, push: 1.16 });                                                                                             // #20
S(m(30.6), 'ecu', { actor: 'aunA', at: 'hand', zoom: 3.4, push: 1.12, pan: [10, -10] });                                                                // #21
S(m(32.0), 'low', { actor: 'aunA', dx: 260, zoom: 0.95, ground: 0.9, dutch: 3, dutchTo: 0, push: 1.14, ...whip(1, 0.22) });                              // #22
S(m(33.6), 'ecu', { actor: 'aunA', at: 'eye', zoom: 3.6, push: 1.12, pan: [4, 4] });                                                                    // #23
S(m(35.6), 'cu', { actor: 'odin', fill: 0.85, push: 1.14, pan: [-8, 2] });                                                                              // #24
S(m(36.8), 'ecu', { actor: 'aunA', at: 'hand', zoom: 3.2, push: 1.16, pan: [8, -6] });                                                                  // #25
S(m(38.0), 'wide', { scene: HALL, cx: 600, cy: 800, zoom: 0.92, push: 1.12, pan: [-40, -8] });                                                           // #26
S(m(39.6), 'insert', { cx: 540, cy: 800, zoom: 1.0, push: 1.14, pan: [12, 8] });                                                                         // #27
S(m(41.2), 'ecu', { actor: 'aunA', at: 'eye', zoom: 4.0, push: 1.2, pan: [-6, 3] });                                                                    // #28
S(m(42.8), 'follow', { actor: 'aunA', dx: 360, dy: -200, zoom: 0.95, push: 1.1, pan: [18, 0] });                                                         // #29
// escalation 1
S(m(44.4), 'follow', { actor: 'aunB', dx: 300, dy: -200, zoom: 0.95, push: 1.14, ...whip(1, 0.2) });                                                    // #30
S(m(46.0), 'insert', { cx: 590, cy: 960, zoom: 2.3, push: 1.14, pan: [-18, 10] });                                                                       // #31
S(m(47.6), 'follow', { actor: 'aunB', dx: 140, dy: -200, zoom: 1.0, push: 1.14, pan: [-30, 4] });                                                        // #32
S(m(49.2), 'cu', { actor: 'aunB', fill: 0.9, dx: 70, push: 1.1 });                                                                                              // #33
S(m(50.8), 'ecu', { actor: 'aunB', at: 'mouth', zoom: 4.0, push: 1.2, pan: [6, -4] });                                                                 // #34
S(m(52.0), 'ecu', { actor: 'aunB', at: 'hand', zoom: 3.2, push: 1.16, pan: [10, 6] });                                                                  // #35
S(m(53.2), 'cu', { actor: 'aunB', fill: 0.88, dutch: -2, push: 1.14 });                                                                                 // #36
S(m(54.7), 'insert', { cx: 600, cy: 880, zoom: 1.6, push: 1.12, pan: [-14, 8] });                                                                        // #37
S(m(56.1), 'wide', { scene: HALL, cx: 700, cy: 820, zoom: 0.9, push: 1.08, pan: [-30, -6] });                                                            // #38
// escalation 2
S(m(57.6), 'low', { actor: 'aunB', zoom: 1.05, ground: 0.9, dutch: 4, dutchTo: 0, push: 1.14, hand: 0.9 });                                              // #39
S(m(59.2), 'cu', { actor: 'aunB', fill: 0.9, dy: 40, push: 1.14, pan: [-8, 6] });                                                                       // #40
S(m(60.8), 'follow', { actor: 'aunB', dx: 200, dy: -220, zoom: 0.9, push: 1.1, pan: [30, 0] });                                                          // #41
S(m(62.4), 'insert', { cx: 780, cy: 1050, zoom: 2.0, push: 1.14, pan: [-20, -8] });                                                                      // #42
S(m(64.0), 'follow', { actor: 'aunC', dx: 60, dy: -90, zoom: 1.0, push: 1.12, pan: [-26, 4] });                                                          // #43
S(m(65.6), 'ecu', { actor: 'aunC', at: 'eye', zoom: 3.8, push: 1.1, pan: [4, 3] });                                                                     // #44
S(m(67.2), 'cu', { actor: 'aunD', fill: 0.95, dy: -8, push: 1.12 });                                                                                    // #45
S(m(68.8), 'ecu', { actor: 'aunD', at: 'mouth', zoom: 3.6, push: 1.16, pan: [8, 6] });                                                                  // #46
S(m(70.4), 'ecu', { actor: 'aunD', at: 'eye', zoom: 4.4, push: 1.12, pan: [-4, 3] });                                                                   // #47
// escalation 3
S(m(72.0), 'wide', { scene: HALL, cx: 680, cy: 860, zoom: 0.92, push: 1.06, pan: [-30, 0] });                                                            // #48
S(m(73.8), 'cu', { actor: 'aunD', fill: 0.92, push: 1.14, pan: [10, 0] });                                                                              // #49
S(m(75.6), 'follow', { actor: 'egil', dx: -250, dy: -200, zoom: 0.92, push: 1.14, pan: [20, 0] });                                                       // #50
S(m(77.0), 'ecu', { actor: 'egil', at: 'eye', zoom: 4.2, push: 1.16, pan: [-8, 4] });                                                                   // #51
S(m(78.4), 'wide', { scene: AL, cx: 560, cy: 820, zoom: 0.9, push: 1.12, pan: [-36, -6] });                                                              // #52
S(m(80.0), 'ecu', { actor: 'aunD', at: 'hand', zoom: 3.2, push: 1.14, pan: [12, 8] });                                                                  // #53
S(m(81.6), 'cu', { actor: 'aunD', fill: 0.92, push: 1.14, pan: [-10, 2] });                                                                             // #54
// turning point
S(m(83.2), 'wide', { scene: HALL, cx: 780, cy: 840, zoom: 0.86, push: 1.3, pan: [-30, -4] });                                                            // #55
S(m(84.4), 'low', { actor: 'c3', dx: -150, zoom: 1.2, ground: 0.92, push: 1.35, slow: 0.3, hand: 1.0, crash: { at: T_NO + 0.05, dur: 0.16, k: 1.7 } });  // #56
S(m(86.2), 'ecu', { actor: 'aunD', at: 'eye', zoom: 3.8, push: 1.06, pan: [0, 0], hand: 0.3 });                                                          // #57
S(m(87.2), 'follow', { actor: 'aunD', dx: 140, dy: -170, zoom: 0.95, push: 1.1, pan: [-26, 4] });                                                        // #58
S(m(88.8), 'cu', { actor: 'egil', fill: 0.92, push: 1.12, pan: [6, 0] });                                                                               // #59
// cú lửng
S(m(90.4), 'wide', { scene: MD, cx: 540, cy: 800, zoom: 0.9, push: 0.88, pan: [20, -6] });                                                              // #60
S(m(92.4), 'insert', { scene: MD, cx: 540, cy: 760, zoom: 1.3, push: 1.14, pan: [-10, 12] });                                                            // #61
S(m(94.0), 'low', { scene: MD, x: 540, zoom: 1.0, ground: 0.95, dutch: 4, dutchTo: 2, push: 1.1 });                                                      // #62
S(m(95.8), 'insert', { scene: MD, cx: 540, cy: 880, zoom: 1.2, push: 1.14, pan: [-20, 6] });                                                            // #63
S(m(97.2), 'wide', { scene: MD, cx: 540, cy: 520, zoom: 1.1, push: 1.1, pan: [60, 10], ...whip(-1, 0.2) });                                              // #64
S(m(98.4), 'wide', { scene: MD, cx: 540, cy: 640, zoom: 0.86, push: 1.1, pan: [-20, 6] });                                                              // #65
S(m(100.8), 'low', { actor: 'odin', dx: -30, zoom: 1.8, ground: 0.84, push: 1.1, pan: [-10, 4], hand: 0.5 });                                            // #66
S(m(102.8), 'ecu', { actor: 'odin', at: 'eye', zoom: 4.6, push: 1.14, pan: [8, -4] });                                                                   // #67
S(m(104.2), 'cu', { actor: 'odin', fill: 0.9, push: 1.08, pan: [-6, 2], hand: 0.3 });                                                                    // #68

// ================================================================ effects / UI
TX(0.1, m(3.6) + 0.1, 'HE GAVE ODIN NINE SONS.\nODIN GAVE HIM... THIS.', 540, 330, 70, { anim: 'slam', shadow: '#5a0a18', shadowDx: 6, shadowDy: 8, color: '#f6f0ea' });
FL(m(2.8), 0.07, 0.6); FL(m(2.8) + 0.12, 0.05, 0.45); SHK(m(2.8), 0.4, 5);
FX('glint', m(2.8) + 0.2, { actor: 'aunD', at: 'eye', color: '#ffe8c8', r: 60, dur: 0.6 });
TX(m(4.0) + 0.1, m(5.6), 'HÁVAMÁL', 540, 300, 44, { color: '#c8d8ec' });
FX('glint', m(7.0) + 0.3, { actor: 'odin', at: 'eye', color: '#dff0ff', r: 90, dur: 0.7 }); FX('glint', m(8.4) + 0.2, { x: 540, y: 760, color: '#ffffff', r: 110, dur: 0.6 }); SHK(m(8.4), 0.3, 3);
FX('smoke', m(10.0) + 0.3, { x: 560, y: 880, n: 8, r: 36, dur: 1.4, spread: 70, seed: 3 });
FX('glint', m(11.6) + 0.1, { x: 540, y: 880, color: ICE, r: 120, dur: 0.7 });
TX(m(13.2) + 0.1, m(14.8) - 0.05, 'UPPSALA · EVERY 9 YEARS', 540, 300, 40, { color: '#d8e4f0' });
TX(m(14.8) + 0.1, m(16.4), 'ADAM OF BREMEN', 540, 300, 44, { color: '#f0e0c0' });
FX('glint', m(16.4) + 0.4, { actor: 'monk', at: 'eye', color: '#ffe0b0', r: 60, dur: 0.5 });
FX('glint', m(19.6) + 0.3, { x: 540, y: 400, color: '#ffffff', r: 100, dur: 0.6 });
FX('glint', m(24.4) + 0.2, { actor: 'odin', at: 'eye', color: '#ffd8a0', r: 80, dur: 0.7 });
TX(m(26.0) + 0.1, m(27.6) + 0.5, 'AUN, KING OF UPPSALA', 540, 300, 52, { color: '#f4e8d0' });
FX('glint', m(30.6) + 0.4, { actor: 'aunA', at: 'hand', color: '#ffe8a0', r: 70, dur: 0.6 });
FX('smoke', m(32.0), { x: 700, y: 1060, n: 8, r: 50, dur: 1.5, spread: 140, seed: 5 });
FX('glint', m(35.6) + 0.1, { actor: 'odin', at: 'eye', color: '#dff0ff', r: 90, dur: 0.6 });
TX(m(36.8), m(38.0) + 0.4, '60 + 60 = 120', 540, 360, 60, { anim: 'slam', color: '#dff0ff', shadow: '#10203a', shadowDx: 4, shadowDy: 6 });
FX('glint', m(36.8) + 0.4, { actor: 'aunA', at: 'hand', color: ICE, r: 100, dur: 0.8 });
tl.tints.push({ t0: m(36.8), t1: m(38.0) + 0.3, a: 0.16, color: '#8fb3d9', fadeIn: 0.3, fadeOut: 0.4 });
TX(m(38.0) + 0.1, m(39.6), 'EVERY 10TH YEAR: A SON', 540, 300, 48, { anim: 'slam', color: '#f4e8d0', shadow: '#3a0a10', shadowDx: 4, shadowDy: 6 });
SHK(m(39.6), 0.3, 4);
// nine knocks: shake + SON labels
const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
KN.forEach((k, i) => { SHK(k - 0.03, 0.22, 4.5); FL(k - 0.02, 0.04, 0.22, '#ffe0b0'); TX(k - 0.02, k + 0.85, 'SON ' + ROM[i], 540, 250, 58, { anim: 'slam', color: '#f4e8d0', shadow: '#3a0a10', shadowDx: 4, shadowDy: 6 }); FX('dust', k, { x: 600 + (i % 3) * 60, y: 1060, n: 7, r: 30, dur: 1.0, spread: 100, seed: 11 + i }); });
FX('smoke', m(44.4) + 0.5, { x: 1100, y: 640, n: 8, r: 40, dur: 1.4, spread: 60, dark: true, seed: 4 });
FX('glint', m(52.0) + 0.3, { actor: 'aunB', at: 'hand', color: '#ffe8c8', r: 50, dur: 0.5 });
FX('dust', m(57.6) + 0.5, { x: 460, y: 1100, n: 14, r: 44, dur: 1.4, spread: 160, seed: 8 }); SHK(m(57.6) + 0.5, 0.4, 5);
FX('dust', m(62.4) + 0.2, { x: 800, y: 1080, n: 12, r: 40, dur: 1.4, spread: 160, seed: 9 });
FX('glint', m(68.8) + 0.4, { actor: 'aunD', at: 'mouth', color: '#ffffff', r: 60, dur: 0.6 });
TX(m(70.4) + 0.1, m(72.0) + 0.2, "AUN'S SICKNESS: OLD AGE", 540, 300, 40, { color: '#e8e0d0', anim: 'fade' });
TX(m(72.0) + 0.2, m(73.8) + 0.3, '9', 540, 330, 120, { anim: 'slam', color: '#f6e8d0', shadow: '#5a0a18', shadowDx: 6, shadowDy: 8 });
FX('glint', m(73.8) + 0.3, { actor: 'aunD', at: 'eye', color: '#ffd890', r: 70, dur: 0.6 });
FX('smoke', m(78.4) + 0.2, { x: 700, y: 900, n: 10, r: 50, dur: 1.6, spread: 120, seed: 6 });
FX('glint', m(80.0) + 0.3, { actor: 'aunD', at: 'hand', color: '#ffe0a0', r: 70, dur: 0.6 });
TX(m(81.6) + 0.05, m(83.2) + 0.1, 'TEN LANDS', 540, 330, 66, { anim: 'slam', color: '#f4e8d0', shadow: '#3a0a10', shadowDx: 4, shadowDy: 6 });
tl.tints.push({ t0: m(83.2), t1: m(88.0), a: 0.1, color: '#8fb3d9', fadeIn: 0.3, fadeOut: 0.8 });
// turning point crash
{ const a = T_NO + 0.05; FL(a - 0.05, 0.07, 0.9); FL(a + 0.2, 0.07, 0.6); SHK(a, 0.8, 12); tl.freeze.push({ t0: a - 0.15, dur: 0.1 }); FX('smoke', a, { x: 700, y: 1000, n: 14, r: 60, dur: 1.6, spread: 300, dark: true, seed: 12 }); }
tl.tints.push({ t0: m(84.4), t1: m(86.2), a: 0.28, color: '#02030a', fadeIn: 0.4, fadeOut: 0.3 });
tl.black.push([m(86.2) - 0.03, m(86.2) + 0.07, 0.9]);
FX('glint', m(88.8) + 0.4, { actor: 'egil', at: 'eye', color: '#fff0d8', r: 60, dur: 0.6 });
TX(m(90.4) + 0.1, m(92.4), 'UPPSALA, TODAY', 540, 300, 56, { color: '#fffbe8', anim: 'fade' });
FX('glint', m(92.4) + 0.2, { x: 600, y: 700, color: '#ffffff', r: 70, dur: 0.8 });
tl.tints.push({ t0: m(94.0), t1: DUR, a: 0.14, color: '#061a30', fadeIn: 1.0, fadeOut: 0.2 });
FX('glint', m(95.8) + 0.3, { x: 540, y: 860, color: ICE, r: 100, dur: 0.7 }); SHK(m(97.2), 0.4, 3);
FX('smoke', m(98.4), { x: 540, y: 1100, n: 12, r: 70, dur: 3.0, spread: 500, seed: 21, dark: true });
FX('glint', m(100.8) + 0.4, { actor: 'odin', at: 'eye', color: '#dff0ff', r: 110, dur: 1.0 });
FX('glint', m(102.8) + 0.2, { actor: 'odin', at: 'eye', color: '#ffffff', r: 90, dur: 0.8 });
tl.tints.push({ t0: m(104.2), t1: DUR, a: 0.22, color: '#0a1620', fadeIn: 1.2, fadeOut: 0.1 });
tl.embers.push([0, m(4.0), '#ffb050'], [m(4.0), m(13.2), '#8fb3d9'], [m(13.2), m(18.0), '#ffb050'], [m(18.0), m(22.8), '#e0e8ec'], [m(22.8), m(26.0), '#8fb3d9'], [m(26.0), m(88.8), '#ffb050'], [m(90.4), m(94.0), '#fff0b0'], [m(94.0), DUR, '#8fb3d9']);
TX(m(104.2) + 0.1, DUR - 0.15, 'TEN YEARS FOR A SON.\nWOULD YOU? COMMENT.', 540, 300, 52, { anim: 'blink', color: '#ffffff', shadow: '#000', bg: { fill: '#0a0610', stroke: ICE, sw: 5 } });

// ---------------------------------------------------------------- finish
tl.shots = SHOTS.sort((a, b) => a.t - b.t);
const CLOSE = new Set(['cu', 'ecu', 'reaction', 'insert']); let warn = 0;
for (let i = 1; i < tl.shots.length; i++) { const a = tl.shots[i - 1], b = tl.shots[i]; if (a.type === b.type && !(a.type === 'wide' || a.type === 'follow')) { console.log('note adjacent same type', a.type, a.t.toFixed(2), b.t.toFixed(2)); warn++; } if (b.t - a.t < 0.9) console.log('note short shot', a.t.toFixed(2), (b.t - a.t).toFixed(2)); }
const nClose = tl.shots.filter((s) => CLOSE.has(s.type)).length;
tl.shake.sort((a, b) => a.t0 - b.t0);
fs.writeFileSync(path.join(__dirname, 'timeline.json'), JSON.stringify(tl));
console.log(`wrote timeline.json: ${tl.shots.length} shots (${nClose} close = ${(100 * nClose / tl.shots.length).toFixed(0)}%), ${tl.cues.length} cues, duration ${DUR}, warnings ${warn}`);
