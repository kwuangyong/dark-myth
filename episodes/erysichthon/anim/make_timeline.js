// erysichthon timeline (Dark Myth, Greek). Every cut is anchored to audio/words.json + sections.json: script times from the SHOT LIST are mapped through M()
// (piecewise-linear script-time -> audio-time at sentence starts), so shots stay in the script's proportions whatever the TTS pace is.
//   node episodes/erysichthon/anim/make_timeline.js  -> anim/timeline.json
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const AU = path.join(__dirname, '../audio');
const words = JSON.parse(fs.readFileSync(path.join(AU, 'words.json'), 'utf8'));
const SEC = JSON.parse(fs.readFileSync(path.join(AU, 'sections.json'), 'utf8')).sentences;
const CUES = JSON.parse(fs.readFileSync(path.join(AU, 'cues.json'), 'utf8'));
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']/g, '');
const sid = (id) => SEC.find((s) => s.id === id);
const FW = (w, after = 0, n = 0) => words.filter((x) => norm(x.word) === norm(w) && x.start >= after)[n].start;
let DUR = 0; try { DUR = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${AU}/mix-test.mp3"`).toString()); } catch (e) { DUR = words[words.length - 1].end + 1.5; }
DUR = Math.round(DUR * 100) / 100;
const CUT = CUES.cut, T_WH = sid('still').start;
// script time -> audio time
const AN = [[0, 0], [3.6, sid('legend').start - 0.05], [6.6, sid('legend').end + 0.33], [11.8, sid('bled').end + 0.33], [14.2, sid('curse').end + 0.33], [19.6, sid('bone').start - 0.05], [25.6, sid('simple').start - 0.05], [31.0, sid('table').start - 0.05],
  [35.8, sid('crown').start - 0.05], [39.4, sid('daught').start - 0.05], [46.0, sid('daught').end + 0.33], [47.6, FW('looked') - 0.1], [49.0, FW('trembling') - 0.2], [51.0, sid('arm').end + 0.3], [52.6, sid('left').start - 0.1],
  [55.6, sid('shoots').start], [58.6, CUT], [60.0, T_WH - 0.15], [61.4, sid('still').end + 0.35], [63.4, DUR]];
const M = (t) => { for (let i = 1; i < AN.length; i++) if (t <= AN[i][0]) { const a = AN[i - 1], b = AN[i]; return Math.round((a[1] + (t - a[0]) / (b[0] - a[0]) * (b[1] - a[1])) * 1000) / 1000; } return AN[AN.length - 1][1] + (t - AN[AN.length - 1][0]); };

const tl = { fps: 30, duration: DUR, sides: { left: 'dry', right: 'k1' }, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [], cues: [], shots: [], shake: [], flash: [], fx: [], text: [], glitch: [], cinema: [], embers: [], props: [], tints: [], black: [], freeze: [], slow: [], domains: {}, actors: {}, voices: {}, sets: {} };
const spk = (n) => words.filter((w) => w.speaker === n).map((w) => [w.start, w.end]);
tl.voices = { nym: { words: spk('nymph') }, narr: { words: spk('narrator') }, fam: { words: spk('famine') } };
const A = (actor, action, t0, t1, params) => tl.cues.push({ actor, action, t0, t1, params: params || {} });
let PK = 0; const SHOTS = [];
const S = (t, type, o) => { o = Object.assign({}, o || {}); if (!o.push) o.push = type === 'ecu' ? 1.3 : type === 'wide' ? 1.14 : 1.2; if (!o.pan) { PK++; o.pan = [PK % 2 ? 56 : -56, PK % 3 ? -20 : 24]; } SHOTS.push(Object.assign({ t, type }, o)); };
const TR = (name, t0, t1, v, ease) => (tl.tracks[name] = tl.tracks[name] || []).push({ t0, t1, v, ease });
const SH = (t0, dur, amp) => tl.shake.push({ t0, dur, amp });
const FL = (t0, dur, amp, color) => tl.flash.push({ t0, dur, amp, color });
const FX = (type, t0, o) => tl.fx.push(Object.assign({ type, t0 }, o || {}));
const TX = (t0, t1, text, x, y, size, o) => tl.text.push(Object.assign({ t0, t1, text, x, y, size, color: '#f2f0ea', anim: 'fade' }, o || {}));
const whip = (dir, dur) => ({ tr: { type: 'whip', dur: dur || 0.2, dir } });
const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

const GRV = 'grove-dusk', HALL = 'banquet-hall', WALL = 'hall-wall', SCY = 'scythia', WHT = 'wheat-field', GATE = 'gate-house', MKT = 'market-dawn', STP = 'stump-sun';
const GY = 1090;
tl.sets = {};
// ---------------------------------------------------------------- tracks
TR('wind', 0, 0.01, 1); TR('dawn', 0, 0.01, 0); TR('gloom', 0, 0.01, 0); TR('flagLow', 0, 0.01, 0); TR('wallLit', 0, 0.01, 1);
TR('candles', 0, 0.01, 0.16); TR('hdim', 0, 0.01, 0.55); TR('feast', 0, 0.01, 0);
const tHall = M(25.6) - 0.02, t19 = M(31.0), t21 = M(34.0), tEmpty = M(46.0) - 0.02;
TR('candles', tHall, tHall + 0.01, 1); TR('hdim', tHall, tHall + 0.01, 0); TR('feast', tHall, tHall + 0.01, 1);
TR('feast', t19, M(34.0), 0.05, 'inOut'); TR('candles', t19, t21 + 1.0, 0.7, 'inOut'); TR('feast', t21 + 1.0, t21 + 1.1, 0.1);
TR('candles', tEmpty, tEmpty + 0.01, 0.12); TR('hdim', tEmpty, tEmpty + 0.01, 0.3); TR('feast', tEmpty, tEmpty + 0.01, 0);
const tSnuff = sid('left').start - 0.55;       // candle snuffed with the cut to black (matches the SFX in make_music.py)
TR('candles', tSnuff - 0.05, tSnuff, 0, 'in');
TR('hdim', M(52.6) - 0.02, M(52.6), 0.55); TR('hdim', M(54.4), M(54.4) + 0.01, 0.85);
TR('wallLit', M(23.2), M(23.2) + 0.01, 0.28); TR('wallLit', M(25.6) - 0.1, M(25.6), 1);
TR('flagLow', M(37.0), M(38.2), 1, 'inOut');
TR('dawn', M(41.2) - 0.1, M(41.2), 0.12); TR('dawn', M(44.4) - 0.05, M(46.0), 0.85, 'inOut');
TR('gloom', M(55.6), M(55.6) + 0.01, 0); TR('gloom', CUT - 0.05, CUT + 0.6, 0.55, 'inOut'); TR('gloom', T_WH - 0.3, T_WH + 0.8, 0.9, 'inOut');
// ---------------------------------------------------------------- actors
const rim = (c, px) => ({ rim: c, rimPx: px });
tl.actors = {
  oak: { kind: 'oak', variant: 0, x: 330, y: GY, scale: 0.85, flip: 1, z: 1, scenes: [GRV] },
  dry: Object.assign({ kind: 'dryad', x: 330, y: 862, scale: 0.85, flip: 1, z: 2, scenes: [GRV] }, rim('#a8e8c8', 5)),
  kg: Object.assign({ kind: 'eryx', variant: 0, x: 600, y: GY, scale: 0.95, flip: -1, z: 3, scenes: [GRV] }, rim('#ffd8a0', 4)),
  dem: { kind: 'demeter', x: 260, y: GY, scale: 1.15, flip: 1, z: 2, scenes: [WHT], aura: { colors: ['#d9b44a', '#fff0b0'], r: 300, h: 300, motes: true }, rim: '#ffe49a', rimPx: 7 },
  ch: { kind: 'chariot', x: -200, y: 520, scale: 0.9, flip: 1, z: 2, scenes: [SCY] },
  ore: { kind: 'oread', x: -200, y: 520, scale: 0.9, flip: 1, z: 3, scenes: [SCY] },
  fam: Object.assign({ kind: 'famine', x: 250, y: 1020, scale: 0.7, flip: 1, z: 2, scenes: [SCY, STP] }, rim('#b8dce4', 6)),
  k1: Object.assign({ kind: 'eryx', variant: 0, x: 820, y: GY, scale: 0.95, flip: -1, z: 3, scenes: [HALL, WALL, MKT, GATE] }, rim('#ffd8a0', 4)),
  k2: Object.assign({ kind: 'eryx', variant: 1, x: 820, y: GY, scale: 0.95, flip: -1, z: 3, scenes: [HALL, MKT, GATE] }, rim('#ffd8a0', 4)),
  k3: Object.assign({ kind: 'eryx', variant: 2, x: 560, y: GY, scale: 0.95, flip: -1, z: 3, scenes: [HALL] }, rim('#ffd8a0', 4)),
  k3w: { kind: 'eryx', variant: 2, x: 600, y: 1130, scale: 1.45, flip: -1, z: 3, scenes: [WALL] },
  sv: Object.assign({ kind: 'doctor', x: 250, y: GY, scale: 0.9, flip: 1, z: 2, scenes: [HALL, MKT] }, rim('#ffe0b0', 6)),
  buyer: Object.assign({ kind: 'samurai', x: 1040, y: GY, scale: 0.78, flip: -1, z: 1, scenes: [MKT] }, rim('#ffc890', 5)),
  dau: Object.assign({ kind: 'daughter', x: 440, y: GY, scale: 0.95, flip: 1, z: 2, scenes: [MKT] }, rim('#ffe0c8', 5)),
  hs: { kind: 'beast', variant: 0, x: 520, y: GY, scale: 0.78, flip: 1, z: 2, scenes: [MKT] },
  hb: { kind: 'beast', variant: 1, x: 640, y: 760, scale: 0.7, flip: 1, z: 2, scenes: [MKT] },
  hd: { kind: 'beast', variant: 2, x: 450, y: GY, scale: 0.78, flip: 1, z: 2, scenes: [MKT] },
  sp: { kind: 'oak', variant: 2, x: 230, y: 1050, scale: 1.0, flip: 1, z: 2, scenes: [STP] },
};
const NY = [], VIS = (n, ws) => (tl.actors[n].vis = ws);

// ================================================================ cues
const T_HOOK_END = M(3.6);
// ---- hook: king G3 in the dark hall (#1-#2), shadow on the wall (#3)
A('k3', 'stare-hollow', 0, M(1.2), { x: [560, 560], y: [GY, GY] }); A('k3', 'rise-to-mouth', M(1.2), M(2.4), {});
A('k3w', 'mouth-reach', M(2.4) - 0.05, M(3.6), { sil: 1 });
// ---- #4-#9 grove: oak, king + axe, dryad
A('oak', 'idle', 0, 1, { bleed: 0 });
A('kg', 'stride', M(3.6), M(5.0), { x: [900, 640], y: [GY, GY], speed: 0.9, axe: 1 });
A('kg', 'axe-raise', M(5.0), M(6.6) + 0.55, { axe: 1 });
const tChop = CUES.chop1;            // first chop sound (music cues); second chop +0.5
A('kg', 'axe-swing', tChop - 0.25, M(10.0), { axe: 1, f: 2 });
A('kg', 'laugh-swing', M(10.0), M(11.8), { axe: 1 });
A('kg', 'stride', M(11.8), M(14.2), { axe: 1, speed: 0.4 });
A('oak', 'bleed', tChop + 0.05, M(14.2) + 1.0, { to: 1 });
A('oak', 'shudder', M(10.0), M(11.8), { amp: 1.2, bleed: 1 });
{ const d0 = M(8.2) - 0.1; A('dry', 'emerge-bark', d0, d0 + 0.9, { alpha: [0, 1], clipRect: [170, 190, 320, 390], glow: 1 }); A('dry', 'curse-whisper', sid('curse').start - 0.12, sid('curse').end + 0.6, { voice: 'nym', glow: 1, clipRect: [170, 190, 320, 390] }); }
tl.actors.dry.vis = [[M(8.2) - 0.12, M(14.2) + 1.0]];
// ---- #10-#12 Demeter + oread
A('dem', 'nod-slow', M(14.2), M(15.8), {}); A('dem', 'tilt-gaze', M(15.8), M(17.2), {}); A('dem', 'raise-hand', M(17.2), M(19.6), {});
A('ch', 'glide-down', M(17.2) - 0.2, M(19.6), { x: [-260, 840], y: [380, 930], sil: 0.85, ease: 'out' });
A('ore', 'ride', M(17.2) - 0.2, M(19.6), { x: [-285, 815], y: [305, 855], sil: 0.85, ease: 'out' });
// ---- #13-#15 Famine (shadow), king asleep
A('fam', 'gnaw-grass', M(19.6), M(21.6), { x: [250, 250], y: [1020, 1020], back: 1, sil: 0.85, scale: 0.7 });
A('fam', 'pluck-grass', M(21.6), M(23.2), { back: 1, sil: 0.85 });
A('k1', 'sleep', M(23.2), M(25.6), { x: [560, 560], y: [1130, 1130], scale: 1.1, flip: -1, sil: 0 });
// ---- #16-#21 banquet
A('sv', 'idle', M(25.6), M(31.0), { x: [250, 250], y: [GY, GY] }); A('sv', 'walk', M(31.0), M(32.6), { x: [250, 120], flip: 1, speed: 0.6 });
A('k1', 'feast', M(25.6), M(29.0), { x: [820, 820], y: [GY, GY], scale: 0.95, flip: -1 }); A('k1', 'hunger-flinch', M(29.0), M(31.0), {});
VIS('k1', [[M(23.2), M(31.0)]]);
A('k2', 'gobble', M(31.0), M(34.0), { x: [820, 820], y: [GY, GY] }); A('k2', 'beg', M(34.0), M(35.8), {});
VIS('k2', [[M(31.0), M(41.2)]]);
// ---- #22-#28 sold
A('k2', 'hand-out', M(35.8), M(37.0), {}); A('k2', 'idle', M(37.0), M(41.2), {});
A('hs', 'walk', M(35.8), M(37.0), { x: [560, -180], flip: 1, speed: 1.0 }); A('sv', 'walk', M(35.8), M(37.0), { x: [380, -250], y: [GY, GY], flip: -1, speed: 0.9 });
A('buyer', 'idle', M(35.8), M(46.0), { x: [1040, 1040], sil: 0.6 });
A('dau', 'plead-eyes', M(39.4), M(41.2), { x: [440, 440], y: [GY, GY] });
A('k2', 'push-away', M(41.2), M(42.8), { x: [740, 740], flip: -1 });
A('dau', 'shiver', M(41.2), M(42.5), {});
A('dau', 'stumble', M(42.5), M(43.5), { sil: [0, 1], alpha: [1, 0.0], ease: 'in' });
A('hs', 'rear', M(42.8) + 0.1, M(44.0), { x: [470, 470], flip: 1, sil: 1, alpha: [0, 1] });
A('hb', 'fly', M(42.8) + 0.5, M(44.4), { x: [560, 900], y: [820, 640], sil: 1, alpha: [0, 1] });
A('hd', 'walk', M(42.8) + 0.9, M(44.4), { x: [300, 120], flip: -1, sil: 1, alpha: [0, 1] });
A('dau', 'run-home', M(44.4), M(46.0), { x: [560, -200], flip: -1, sil: 0, alpha: [1, 1], y: [GY, GY] });
A('k2', 'hand-out', M(44.4), M(46.0), { x: [820, 820] });
VIS('dau', [[M(39.4), M(43.7)], [M(44.4), M(46.0)]]);
VIS('hs', [[M(35.8), M(37.0)], [M(42.9), M(44.5)]]); VIS('hb', [[M(43.3), M(44.5)]]); VIS('hd', [[M(43.7), M(44.5)]]); VIS('sv', [[M(25.6), M(32.7)], [M(35.8), M(37.0)]]);
// ---- #29-#32 turning point
A('k3', 'slump', M(46.0), M(47.6), { x: [560, 560], y: [GY, GY], scale: 0.7 });
A('k3', 'look-down-arm', M(47.6), M(49.0), { scale: 0.95 });
A('k3', 'hold-arm', M(49.0), M(51.0), { scale: 0.95 });
A('k3w', 'bite-arm', M(51.0), M(52.6) + 0.2, { sil: 1 });
VIS('k3', [[0, M(2.4)], [M(46.0), M(51.0)]]); VIS('k3w', [[M(2.4) - 0.05, M(3.6) + 0.01], [M(51.0), M(52.6) + 0.1]]);
// ---- cú lửng: sprout + Famine
A('sp', 'idle', M(55.6), M(58.6), { wither: 0 }); A('sp', 'wither', CUT + 0.4, T_WH - 0.1, {});
A('fam', 'idle', M(55.6), M(60.0) - 0.4, { x: [300, 300], y: [1090, 1090], scale: 0.95, flip: 1, back: 0, sil: 0, alpha: [0, 0] });
A('fam', 'lean-out-trunk', T_WH - 0.3, T_WH + 0.5, { x: [270, 330], y: [1090, 1090], scale: 0.95, alpha: [0, 1], sil: 0 });
A('fam', 'stare', T_WH + 0.5, DUR, { alpha: 1 });
tl.actors.fam.vis = [[M(19.6), M(23.2)], [T_WH - 0.35, DUR + 1]];

// ================================================================ props (shape)
// blade of the axe biting the oak (#6): comes in from the right twice
const WX = 330 + 128 * 0.85, WY = GY - 470 * 0.85;
tl.props.push({ type: 'shape', x: WX, y: WY, scale: 1.2, z: 5, scene: GRV, shapes: [
  { k: 'poly', pts: [[10, -30], [90, -52], [96, 10], [14, 34]], fill: '#aeb8c4', txTrack: 'blade', txK: 160 }, { k: 'poly', pts: [[10, -30], [24, -32], [28, 36], [14, 34]], fill: '#e8eef4', txTrack: 'blade', txK: 160 },
  { k: 'poly', pts: [[70, -50], [330, -90], [334, -68], [74, -24]], fill: '#46301e', txTrack: 'blade', txK: 160 }] });
TR('blade', 0, 0.01, 1);
for (const k of [0, 0.5]) { TR('blade', tChop - 0.2 + k, tChop + k, 0, 'in'); TR('blade', tChop + k, tChop + k + 0.18, 0.45, 'out'); } TR('blade', tChop + 0.7, tChop + 0.95, 1, 'inOut');
// floor plates (#2): scattered empty plates, low angle
const fp = []; for (let i = 0; i < 12; i++) { const x = 120 + i * 86 + (i % 3) * 14, y = -(i % 4) * 22; fp.push({ k: 'ell', cx: x, cy: y, rx: 52 - (i % 3) * 8, ry: 10, fill: i % 2 ? '#b8b09c' : '#8c8470' }, { k: 'ell', cx: x, cy: y - 2, rx: 36, ry: 6, fill: '#5a5244' }); }
tl.props.push({ type: 'shape', x: 0, y: 1130, scale: 1, z: 0.3, scene: HALL, shapes: fp });
// goblet + falling dark-red drop + ripples (#17)
const GOB = { type: 'shape', x: 600, y: 960, scale: 2.6, z: 1, scene: HALL, shapes: [
  { k: 'glow', cx: 0, cy: -60, r: 200, color: '#ffc070', op: 0.35 }, { k: 'poly', pts: [[-8, 0], [8, 0], [6, -46], [34, -86], [-34, -86], [-6, -46]], fill: '#d8b060' }, { k: 'ell', cx: 0, cy: -86, rx: 34, ry: 9, fill: '#6a1626' }, { k: 'ell', cx: 0, cy: -86, rx: 28, ry: 6, fill: '#a02838', op: 0.8 },
  { k: 'ell', cx: 0, cy: -86, rx: 6, ry: 2, fill: '#ffd0d0', op: 0.0, track: 'ripple', syTrack: 'ripple', sxTrack: 'ripple', pivot: [0, -86] }, { k: 'ell', cx: 0, cy: -86, rx: 22, ry: 5, fill: 'none', stroke: '#ffd0d0', sw: 1.4, op: 0.8, track: 'rippleOp', sxTrack: 'ripple', syTrack: 'ripple', pivot: [0, -86] },
  { k: 'ell', cx: 0, cy: -300, rx: 5, ry: 8, fill: '#7a0e1c', tyTrack: 'drop', tyK: 214, track: 'dropOp' }] };
GOB.vis = [[M(27.4) - 0.1, M(29.0)]]; tl.props.push(GOB);
{ const t0 = M(27.4) + 0.35; TR('drop', 0, 0.01, 0); TR('dropOp', 0, 0.01, 0); TR('ripple', 0, 0.01, 0.2); TR('rippleOp', 0, 0.01, 0); TR('dropOp', t0 - 0.01, t0, 1); TR('drop', t0, t0 + 0.28, 1, 'in'); TR('dropOp', t0 + 0.27, t0 + 0.29, 0); TR('rippleOp', t0 + 0.28, t0 + 0.3, 1); TR('ripple', t0 + 0.28, t0 + 1.1, 2.4, 'out'); TR('rippleOp', t0 + 0.6, t0 + 1.1, 0); }
// scales + crown + silver (#24)
const pan = (dx, c) => [{ k: 'poly', pts: [[dx - 90, 0], [dx + 90, 0], [dx + 60, 24], [dx - 60, 24]], fill: '#9a8a5a' }, { k: 'poly', pts: [[dx - 90, 0], [dx, -200], [dx - 84, -4]], fill: '#4a3a22', op: 0.8 }, { k: 'poly', pts: [[dx + 90, 0], [dx, -200], [dx + 84, -4]], fill: '#4a3a22', op: 0.8 }];
tl.props.push({ type: 'shape', x: 540, y: 1010, scale: 1.7, z: 1, scene: MKT, vis: [[M(38.2) - 0.05, M(39.4)]], shapes: [
  { k: 'glow', cx: 0, cy: -200, r: 340, color: '#ffe0b0', op: 0.3 }, { k: 'poly', pts: [[-14, 0], [14, 0], [8, -330], [-8, -330]], fill: '#3a2a1c' }, { k: 'poly', pts: [[-70, 0], [70, 0], [60, 14], [-60, 14]], fill: '#2a1c12' },
  { k: 'poly', pts: [[-190, -318], [190, -334], [190, -322], [-190, -306]], fill: '#8a7a4a', rot: 0 },
  ...pan(-190, 0).map((s) => Object.assign({}, s, { cy: 0 })).map((s) => Object.assign(s, { pts: s.pts.map((p) => [p[0], p[1] - 300]) })), ...pan(190, 0).map((s) => Object.assign({}, s, { pts: s.pts.map((p) => [p[0], p[1] - 300]) })),
  { k: 'poly', pts: [[-232, -302], [-222, -352], [-208, -322], [-190, -362], [-172, -322], [-158, -352], [-148, -302]], fill: '#e0b848' }, { k: 'poly', pts: [[-232, -302], [-148, -302], [-148, -294], [-232, -294]], fill: '#f4d060' }, { k: 'ell', cx: -190, cy: -330, rx: 7, ry: 7, fill: '#c82838' },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ k: 'ell', cx: 170 + (i % 3) * 22 - 10, cy: -318 - (Math.floor(i / 3)) * 8, rx: 16, ry: 5, fill: '#e8e8f0', tyTrack: 'coinsIn', tyK: 0, track: 'coinsIn' })),
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ k: 'ell', cx: 150 + (i % 4) * 16, cy: -700 + (i * 37) % 110, rx: 9, ry: 9, fill: '#e8e8f0', tyTrack: 'coinFall', tyK: 380 + (i * 29) % 80, track: 'coinFallOp' }))] });
{ const t0 = M(38.2) + 0.1; TR('coinsIn', 0, 0.01, 0); TR('coinsIn', t0 + 0.6, t0 + 0.9, 1); TR('coinFall', 0, 0.01, 0); TR('coinFallOp', 0, 0.01, 0); TR('coinFallOp', t0, t0 + 0.01, 1); TR('coinFall', t0, t0 + 0.7, 1, 'in'); TR('coinFallOp', t0 + 0.68, t0 + 0.75, 0); }
// purse of silver in the king's hand (#22)
tl.props.push({ type: 'shape', x: 700, y: 900, scale: 1, z: 6, scene: MKT, attach: { actor: 'k2', marker: 'hand', track: 'purseAtt' }, shapes: [{ k: 'ell', cx: 0, cy: -16, rx: 24, ry: 22, fill: '#6a5030', track: 'purseVis' }, { k: 'poly', pts: [[-10, -34], [10, -34], [14, -44], [-14, -44]], fill: '#8a6a40', track: 'purseVis' }, { k: 'glow', cx: 0, cy: -16, r: 60, color: '#ffe8b0', op: 0.4, track: 'purseVis' }]});
TR('purseAtt', 0, 0.01, 1); TR('purseVis', 0, 0.01, 0); TR('purseVis', M(36.3), M(36.3) + 0.2, 1); TR('purseVis', M(37.0) - 0.1, M(37.0), 0);
// banquet leftovers (#33): empty plate, tipped goblet, snuffed candle
tl.props.push({ type: 'shape', x: 560, y: 1000, scale: 2.2, z: 1, scene: HALL, shapes: [
  { k: 'glow', cx: 0, cy: -30, r: 260, color: '#c8a078', op: 0.14 }, { k: 'ell', cx: -40, cy: 0, rx: 96, ry: 16, fill: '#b8b09c' }, { k: 'ell', cx: -40, cy: -3, rx: 70, ry: 10, fill: '#4a4236' }, { k: 'poly', pts: [[30, -4], [60, -14], [150, -2], [130, 14]], fill: '#d8b060' }, { k: 'ell', cx: 150, cy: 4, rx: 12, ry: 14, fill: '#d8b060' }, { k: 'ell', cx: 74, cy: 6, rx: 32, ry: 5, fill: '#5a1220', op: 0.8 },
  { k: 'poly', pts: [[-190, 0], [-170, 0], [-172, -70], [-188, -70]], fill: '#cdb272' }, { k: 'poly', pts: [[-200, 0], [-160, 0], [-164, 8], [-196, 8]], fill: '#8a7a4a' }, { k: 'ell', cx: -180, cy: -74, rx: 6, ry: 3, fill: '#2a1a12' }]});
// doorway frame (#34)
tl.props.push({ type: 'shape', x: 540, y: 1100, scale: 1.5, z: 0.5, scene: HALL, shapes: [
  { k: 'glow', cx: 0, cy: -300, r: 420, color: '#8aa8c8', op: 0.28 }, { k: 'poly', pts: [[-170, 0], [-130, 0], [-130, -440], [130, -440], [130, 0], [170, 0], [170, -480], [-170, -480]], fill: '#0a0608' }, { k: 'poly', pts: [[-130, 0], [130, 0], [130, -440], [-130, -440]], fill: '#0e1628' }, { k: 'poly', pts: [[-130, 0], [130, 0], [200, 60], [-200, 60]], fill: '#8aa8c8', op: 0.14 }] });
// foreground trunk the reveal hides behind (#38-#39)
tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 5, scene: STP, shapes: [{ k: 'poly', pts: [[-60, 1200], [-30, 600], [-60, -200], [250, -200], [220, 600], [270, 1200]], fill: '#2a1c14' }, { k: 'poly', pts: [[170, -200], [250, -200], [220, 600], [270, 1200], [200, 1200], [150, 600]], fill: '#6a4a30', op: 0.5 }, { k: 'poly', pts: [[-60, 1200], [-30, 600], [-60, -200], [20, -200], [-10, 600], [10, 1200]], fill: '#0e0806', op: 0.6 }] });
// dying embers / gleam of the dew shows via glint fx

// ================================================================ SHOTS (script time mapped)
const m = M;
// ---- hook
S(0, 'ecu', { scene: HALL, actor: 'k3', at: 'eye', zoom: 4.4, push: 1.4, hand: 2 });                                                                       // #1
S(m(1.2), 'low', { scene: HALL, actor: 'k3', zoom: 2.2, ground: 0.92, dutch: 4, dutchTo: 1, hand: 2, ...whip(-1, 0.22) });                                // #2
S(m(2.4) - 0.05, 'insert', { scene: WALL, cx: 620, cy: 470, zoom: 1.5, push: 1.18, pan: [-30, 10] });                                                      // #3 shadow hand -> shadow mouth
// ---- #4-#5 grove
S(m(3.6), 'wide', { scene: GRV, cx: 560, cy: 760, zoom: 0.8, push: 1.1, pan: [60, -10] });
S(m(5.0), 'low', { actor: 'kg', dx: -150, zoom: 0.95, ground: 0.9, dutch: 4, dutchTo: 1, push: 1.2 });
// ---- #6-#9 cut + curse
S(m(6.6) , 'ecu', { actor: 'oak', at: 'cut', zoom: 2.8, push: 1.25, hand: 3 });
S(m(8.2) - 0.1, 'cu', { actor: 'dry', fill: 0.9, dy: 10, push: 1.15 });
S(m(10.0), 'wide', { actor: 'oak', cx: 480, cy: 640, zoom: 0.85, push: 1.12, pan: [-40, 10], ...whip(1, 0.2) });
S(m(11.8), 'ecu', { actor: 'dry', at: 'mouth', zoom: 4.0, push: 1.2, pan: [10, -6] });
S(m(11.8) + 1.75, 'insert', { actor: 'oak', cx: WX + 10, cy: WY + 150, zoom: 2.2, push: 1.2, pan: [-12, 40] });                                           // #9b: dark red runs down the bark
S(m(11.8) + 3.3, 'cu', { actor: 'dry', fill: 0.85, push: 1.12, pan: [-10, 6] });                                                                        // #9c
// ---- #10-#12 Demeter + oread
S(m(14.2), 'wide', { scene: WHT, cx: 520, cy: 760, zoom: 0.85, push: 1.12, pan: [50, -12], ...whip(1, 0.2) });
S(m(15.8), 'cu', { actor: 'dem', fill: 0.85, dutch: -2, push: 1.14 });
S(m(17.2) - 0.2, 'wide', { scene: SCY, cx: 540, cy: 700, zoom: 0.8, push: 1.1, pan: [30, 120], ...whip(-1, 0.2) });
// ---- #13-#15 Famine (shadow)
S(m(19.6), 'low', { scene: SCY, x: 300, zoom: 0.9, ground: 0.78, push: 1.1, pan: [30, -6] });
S(m(21.6), 'ecu', { actor: 'fam', at: 'hand', zoom: 3.2, push: 1.2, pan: [20, -8] });
S(m(23.2), 'cu', { scene: WALL, actor: 'k1', fill: 0.9, dy: 20, push: 1.18, pan: [-14, -6] });
FX('powder', m(23.2) + 0.5, { x: 440, y: 840, n: 10, r: 34, dur: 1.6, spread: 60, seed: 4 });
// ---- #16-#21 banquet
S(m(25.6), 'wide', { scene: HALL, cx: 540, cy: 840, zoom: 0.92, push: 1.12, pan: [-60, 0] });
S(m(27.4), 'insert', { cx: 600, cy: 800, zoom: 2.4, push: 1.15, pan: [-16, 20] });
S(m(29.0), 'cu', { actor: 'k1', fill: 0.9, dutch: 3, push: 1.2 });
S(m(31.0), 'low', { actor: 'k2', dx: 60, zoom: 1.0, ground: 0.88, push: 1.2, ...whip(1, 0.22) });
S(m(32.6), 'insert', { cx: 700, cy: 900, zoom: 1.8, push: 1.1, pan: [-420, 20] });
S(m(34.0), 'ecu', { actor: 'k2', at: 'eye', zoom: 3.6, push: 1.2 });
// ---- #22-#28 sold
S(m(35.8), 'follow', { scene: MKT, actor: 'k2', dx: -280, dy: -200, zoom: 0.95, push: 1.12, ...whip(-1, 0.22) });
S(m(37.0), 'wide', { scene: GATE, cx: 540, cy: 760, zoom: 0.86, push: 1.14, pan: [20, 0] });
S(m(38.2), 'insert', { scene: MKT, cx: 560, cy: 740, zoom: 1.5, push: 1.15, pan: [-12, 8] });
S(m(39.4), 'cu', { actor: 'dau', fill: 0.85, dutch: 3, push: 1.18 });
S(m(41.2), 'follow', { actor: 'k2', dx: -180, dy: -190, zoom: 1.0, push: 1.15, pan: [-60, 6] });
S(m(42.8), 'low', { x: 480, zoom: 0.9, ground: 0.9, push: 1.18, pan: [40, -8] });
S(m(44.4), 'wide', { cx: 520, cy: 780, zoom: 0.85, push: 1.12, pan: [-60, 6] });
// ---- turning point
S(m(46.0), 'high', { scene: HALL, actor: 'k3', zoom: 0.95, ground: 0.6, sy: 0.78, push: 0.88, pan: [20, 10] });
S(m(47.6), 'cu', { actor: 'k3', fill: 0.85, push: 1.16, pan: [-8, 6] });
S(m(49.0), 'ecu', { actor: 'k3', at: 'eye', zoom: 3.2, push: 1.25, slow: 0.3, hand: 2, crash: { at: FW('arm', 45), dur: 0.14, k: 1.7 } });
S(m(51.0), 'wide', { scene: WALL, cx: 580, cy: 640, zoom: 1.1, push: 1.15, pan: [20, 6] });
// ---- closing
S(m(52.6), 'insert', { scene: HALL, cx: 600, cy: 960, zoom: 1.5, push: 1.14, pan: [-40, -10] });
S(m(54.4), 'low', { cx: 540, x: 540, zoom: 0.9, ground: 0.92, dutch: 4, dutchTo: 1, push: 1.14, pan: [30, 0] });
// ---- cú lửng
S(m(55.6), 'wide', { scene: STP, cx: 480, cy: 760, zoom: 0.85, push: 0.9, pan: [-20, 0] });
S(m(57.4), 'ecu', { actor: 'sp', at: 'dew', zoom: 4.4, push: 1.2 });
S(m(58.6), 'cu', { actor: 'sp', dx: 100, dy: 530, zoom: 2.4, push: 1.18, pan: [6, 4] });
S(m(60.0), 'low', { actor: 'fam', dx: 20, zoom: 1.25, ground: 0.78, push: 1.35, pan: [-20, 10] });
S(m(61.4), 'ecu', { actor: 'fam', at: 'eye', zoom: 3.0, push: 1.12, pan: [-6, 3], hand: 0.6 });

// ================================================================ effects
TX(0.1, M(3.0) + 0.05, 'HE ATE EVERYTHING.\nTHEN HIMSELF.', 540, 330, 82, { anim: 'slam', shadow: '#5a0a18', shadowDx: 6, shadowDy: 8, color: '#f6f0ea' });
tl.glitch.push([m(2.4) - 0.05, m(2.4) + 0.2]); FL(m(2.4), 0.1, 0.7); FL(m(2.4) + 0.1, 0.06, 0.5); SH(m(2.4), 0.4, 6); SH(0.5, 0.4, 3);
FX('glint', 0.4, { actor: 'k3', at: 'eye', color: '#ffe8c8', r: 60, dur: 0.5 });
// chops: shake + glint + dust, falling leaves
for (const k of [0, 0.5]) { SH(tChop + k, 0.25, 9); FL(tChop + k, 0.05, 0.4, '#ffe8c8'); FX('glint', tChop + k, { actor: 'oak', at: 'cut', color: '#ffffff', r: 90, dur: 0.3 }); }
FX('dust', tChop + 0.05, { x: WX - 40, y: WY + 30, n: 8, r: 40, dur: 0.9, spread: 160, seed: 2 });
FX('glint', M(11.8) + 0.8, { actor: 'dry', at: 'eye', color: '#ff3a3a', r: 70, dur: 0.6 });
FX('dust', M(10.0) + 0.2, { x: 340, y: 600, n: 14, r: 46, dur: 1.4, spread: 300, seed: 5 });
tl.tints.push({ t0: M(11.8) - 0.1, t1: M(14.2) + 0.5, a: 0.1, color: '#2a0810', fadeIn: 0.4, fadeOut: 0.6 });
// Scythia
FX('dust', M(17.2) + 1.8, { x: 840, y: 960, n: 14, r: 50, dur: 1.4, spread: 340, seed: 7 });
tl.tints.push({ t0: M(19.6), t1: M(25.6), a: 0.1, color: '#1a3a4a', fadeIn: 0.4, fadeOut: 0.4 });
FX('glint', M(23.2) + 1.6, { x: 440, y: 860, color: '#8fa3a8', r: 60, dur: 0.6 });
// feast: shake at the first flinch; crown sold flash
FL(M(29.0), 0.08, 0.45, '#ffd890'); SH(M(29.0), 0.3, 4);
tl.tints.push({ t0: M(35.8), t1: M(41.2), a: 0.07, color: '#3a1a10', fadeIn: 0.3, fadeOut: 0.3 });
// daughter's shape-shift: mist
FX('smoke', M(42.8), { x: 470, y: 1060, n: 14, r: 60, dur: 1.6, spread: 220, seed: 3 }); FX('smoke', M(42.8) + 0.4, { x: 560, y: 980, n: 10, r: 50, dur: 1.2, spread: 160, seed: 6 });
FX('glint', M(42.8) + 0.2, { x: 470, y: 700, color: '#bfe8ff', r: 90, dur: 0.6 });
// turning point: 2-frame flash + crash + shake; slow-mo already in the shot
{ const a = FW('arm', 45); FL(a - 0.05, 0.07, 0.9); FL(a + 0.2, 0.07, 0.6); SH(a, 0.7, 12); tl.freeze.push({ t0: a - 0.2, dur: 0.1 }); }
FX('smoke', M(52.6) + 0.3, { x: 400, y: 880, n: 8, r: 46, dur: 1.6, spread: 60, dark: true, seed: 9 });
tl.black.push([tSnuff - 0.03, M(52.6) - 0.02, 1]);
TX(M(52.6) + 0.5, M(54.4) - 0.1, 'OVID, METAMORPHOSES 8', 540, 1740, 34, { anim: 'fade', color: '#c8c0b0' });
// cú lửng: dew glint, withering, reveal
FX('glint', M(57.4) + 0.3, { actor: 'sp', at: 'dew', color: '#ffffff', r: 70, dur: 0.6 });
FX('glint', T_WH - 0.15, { actor: 'fam', at: 'eye', color: '#d8fff0', r: 90, dur: 0.8 });
FL(T_WH - 0.25, 0.08, 0.4, '#8fa3a8'); SH(T_WH - 0.2, 0.3, 4);
tl.tints.push({ t0: CUT, t1: DUR, a: 0.12, color: '#0a2230', fadeIn: 0.5, fadeOut: 0.2 });
// embers / floating particles by scene
tl.embers.push([M(3.6), M(14.2), '#9ad8a0'], [M(14.2), M(17.2), '#ffd890'], [M(17.2), M(25.6), '#e0f4f8'], [M(25.6), M(46.0), '#ffc880'], [M(46.0), M(52.6), '#c8a888'], [M(55.6), CUT, '#fff0b0'], [CUT, DUR, '#9ac8d8']);
// CTA on a dark plate
TX(M(61.4) + 0.05, DUR - 0.15, 'WHAT WOULD YOU SELL?\nCOMMENT.', 540, 300, 56, { anim: 'blink', color: '#ffffff', shadow: '#000', bg: { fill: '#0a0610', stroke: '#8fa3a8', sw: 5 } });

// ---------------------------------------------------------------- finish
tl.shots = SHOTS.sort((a, b) => a.t - b.t);
const CLOSE = new Set(['cu', 'ecu', 'reaction', 'insert']);
let warn = 0;
for (let i = 1; i < tl.shots.length; i++) { const a = tl.shots[i - 1], b = tl.shots[i]; if (a.type === b.type) { console.log('WARN adjacent same type', a.type, a.t.toFixed(2), b.t.toFixed(2)); warn++; } if (b.t - a.t < 0.7) console.log('note short shot', a.t.toFixed(2), (b.t - a.t).toFixed(2)); }
const nClose = tl.shots.filter((s) => CLOSE.has(s.type)).length;
// axis check (own): king (right side) must stay right of every left-side actor at the same time
tl.shake.sort((a, b) => a.t0 - b.t0);
fs.writeFileSync(path.join(__dirname, 'timeline.json'), JSON.stringify(tl));
console.log(`wrote timeline.json: ${tl.shots.length} shots (${nClose} close = ${(100 * nClose / tl.shots.length).toFixed(0)}%), ${tl.cues.length} cues, duration ${DUR}, warnings ${warn}`);
