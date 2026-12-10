// apollo-plague timeline. Cuts follow audio/units.json + words.json (sentence windows split by the SHOT LIST weights), never the script's 105 s estimate.
//   node episodes/apollo-plague/anim/make_timeline.js  -> anim/timeline.json
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const AU = path.join(__dirname, '../audio');
const words = JSON.parse(fs.readFileSync(path.join(AU, 'words.json'), 'utf8'));
const UN = JSON.parse(fs.readFileSync(path.join(AU, 'units.json'), 'utf8'));
const CUES = JSON.parse(fs.readFileSync(path.join(AU, 'cues.json'), 'utf8'));
let DUR = 0; try { DUR = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${AU}/mix-test.mp3"`).toString()); } catch (e) { DUR = 91.4; }
DUR = Math.round(DUR * 100) / 100;
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']/g, '');
const SW = (n, w, k = 1) => { const u = UN[n - 1]; let c = 0; for (const x of words) if (x.sent === n && norm(x.word) === norm(w) && ++c === k) return x.start; throw new Error('word ' + w); };
// ---- shot windows: sentence -> shots (script numbering), weights = script durations
const MAP = { 1: [1, 2, 3], 2: [4, 5], 3: [6, 7], 4: [8, 9, 10], 5: [11, 12], 6: [13, 14], 7: [15, 16], 8: [17, 18], 9: [19, 20, 21], 10: [22, 23], 11: [24, 25], 12: [26, 27], 13: [28, 29], 14: [30, 31], 15: [32, 33, 34], 16: [35, 36, 37, 38, 39], 17: [40, 41], 18: [42, 43], 19: [44], 20: [45, 46], 21: [47], 22: [48, 49], 23: [50, 51], 24: [52, 53], 25: [54], 26: [55] };
const WT = { 1: 1.1, 2: 1.2, 3: 1.1, 4: 3, 5: 3.1, 6: 3, 7: 2.4, 8: 1.7, 9: 1.9, 10: 1.8, 11: 1.9, 12: 1.7, 13: 2.2, 14: 1.7, 15: 1.9, 16: 1.8, 17: 1.9, 18: 1.9, 19: 1.7, 20: 1.8, 21: 1.7, 22: 2.2, 23: 1.7, 24: 1.9, 25: 1.7, 26: 1.7, 27: 1.7, 28: 1.7, 29: 1.7, 30: 1.9, 31: 1.8, 32: 1.1, 33: 1.2, 34: 1.2, 35: 1.2, 36: 1.1, 37: 1.1, 38: 1.2, 39: 1.1, 40: 1.9, 41: 1.9, 42: 1.9, 43: 1.9, 44: 2.2, 45: 2.4, 46: 2.5, 47: 1.8, 48: 1.9, 49: 1.9, 50: 2.2, 51: 2.3, 52: 1.2, 53: 1.1, 54: 3.0, 55: 3.0 };
const T0 = {}, T1 = {};
UN.forEach((u, i) => { const a = i === 0 ? 0 : u.start, b = i + 1 < UN.length ? UN[i + 1].start : DUR, ids = MAP[u.n], tot = ids.reduce((s, k) => s + WT[k], 0); let t = a; ids.forEach((k) => { T0[k] = Math.round(t * 1000) / 1000; t += (b - a) * WT[k] / tot; T1[k] = Math.round(t * 1000) / 1000; }); });
const tl = { fps: 30, duration: DUR, camInit: { cx: 540, cy: 960, zoom: 1 }, life: true, hand: 0.5, tracks: {}, scenes: [], cues: [], shots: [], shake: [], flash: [], fx: [], text: [], embers: [], props: [], tints: [], black: [], actors: {}, slow: [] };
tl.voices = { narr: { words: words.map((w) => [w.start, w.end]) } };
const TR = (name, t0, t1, v, ease) => (tl.tracks[name] = tl.tracks[name] || []).push({ t0, t1, v, ease });
const FX = (type, t0, o) => tl.fx.push(Object.assign({ type, t0 }, o || {}));
const TX = (t0, t1, text, x, y, size, o) => tl.text.push(Object.assign({ t0, t1, text, x, y, size, color: '#f4efe4', anim: 'fade', shadow: true }, o || {}));
const SHK = (t0, dur, amp) => tl.shake.push({ t0, dur, amp }), FLA = (t0, dur, amp, color) => tl.flash.push({ t0, dur, amp, color });
const ACT = (name, kind, x, y, scale, o) => (tl.actors[name] = Object.assign({ kind, x, y, scale, flip: 1, z: 0, vis: [] }, o || {}));
let SC = 0;
const SHOT = (n, type, o) => { o = Object.assign({}, o); if (!o.push) o.push = type === 'ecu' ? 1.22 : 1.1; if (!o.pan && o.pan !== false) { SC++; o.pan = [SC % 2 ? 46 : -46, SC % 3 ? -16 : 18]; } if (o.pan === false) delete o.pan; tl.shots.push(Object.assign({ t: T0[n], type }, o)); };
const CUE = (name, action, t0, t1, params) => { const a = tl.actors[name]; a.vis.push([t0, t1 + 0.002]); tl.cues.push({ actor: name, action, t0, t1, params: Object.assign({ voice: 'narr', blend: 0.01 }, params || {}) }); };
const SH = (n, name, action, params) => CUE(name, action, T0[n], T1[n], params);        // whole shot
const WH = (dir, dur) => ({ tr: { type: 'whip', dur: dur || 0.22, dir } });
const cuz = (sc) => 4.6 / sc;                                              // ecu-on-head zoom for a rig of scale sc
const HILL = 'apollo-hill', SHORE = 'chryse-shore', CAMP = 'camp-red', TEMP = 'temple-chryse';
const COLD = '#9ab8ff', WARM = '#ff9a60', DUSK = '#ffb080', DAWN = '#ffe0a0', MARB = '#ffc890';
const AURA = (r, h) => ({ colors: ['#ffe9a0', '#fff6d0', '#ffffff'], colors2: ['#7fe0b8', '#dcfff0', '#cfe8ff'], r, h });
const SAND = 1120;   // feet y on the shore
const W = (cx, cy, zoom, o) => Object.assign({ cx, cy, zoom }, o || {});
const apW = (X0, Y0, sc, flip, x, y, body) => [X0 + flip * x * sc, Y0 + (y + (body === undefined ? 150 : body)) * sc];   // rig local -> world

// =============================================================== HOOK (s1: shots 1-3)
ACT('apH', 'apollo', 830, 904, 1.0, { flip: -1, rim: COLD, rimPx: 5, rim2: '#d8fff0', aura: AURA(300, 380) });
SH(1, 'apH', 'smile-tilt', { aura: [0.5, 0.7] }); SHOT(1, 'ecu', { scene: HILL, actor: 'apH', at: 'mouth', zoom: 6.5, dy: -20, push: 1.3 });
SH(2, 'apH', 'draw', { aura: 0.7 }); SHOT(2, 'ecu', Object.assign({ actor: 'apH', at: 'string', zoom: 3.4, push: 1.25 }, WH(1, 0.18)));
{ const p = apW(830, 904, 1.0, -1, 58, -576); FX('bowclang', T0[2] + 0.12, { x: p[0], y: p[1], r: 560, dur: 1.5, amp: 1.2 }); SHK(T0[2] + 0.1, 0.5, 14); }
SH(3, 'apH', 'idle', { aura: 0.8 }); SHOT(3, 'low', { actor: 'apH', zoom: 1.0, ground: 0.78, push: 1.12, pan: [0, 90] });
ACT('dogH', 'dog', 240, 1030, 0.8, { rim: COLD }); ACT('muleH', 'mule', 450, 1000, 0.5, { rim: COLD });
CUE('dogH', 'collapse', T0[3], T1[3], { sil: 0.9, dur: 0.9 }); CUE('muleH', 'collapse', T0[3], T1[3], { sil: 0.9, dur: 1.2 });
TX(0.15, T0[3], 'THE GOD OF HEALING', 540, 330, 66, { anim: 'slam', color: '#f4efe4' }); TX(T0[3], T1[3] + 0.5, 'KILLS THE ANIMALS FIRST.', 540, 330, 56, { anim: 'slam', color: '#ff5a4a' });

// =============================================================== LEGEND (s2-s5)
ACT('chA', 'chryses', -60, SAND, 0.46, { rim: DUSK });
CUE('chA', 'walk', T0[4], T1[4], { x: [-60, 760], speed: 0.9 }); SHOT(4, 'wide', Object.assign({ scene: SHORE, cx: 540, cy: 900, zoom: 1.0, push: 1.07, pan: [-20, -10] }));
TR('dawn', 0, 0.1, 0); TX(T0[4] + 0.25, T1[4] - 0.2, 'HOMER · ILIAD 1', 540, 300, 46, { color: '#e8d8c0', anim: 'fade' });
ACT('chB', 'chryses', 130, 1150, 0.95, { rim: DUSK });
CUE('chB', 'walk', T0[5], T1[5], { x: [130, 700], speed: 0.55 }); SHOT(5, 'wide', { cx: 330, cy: 820, zoom: 1.5, push: 1.05, pan: [300, 0] });
FX('dust', T0[5], { x: 300, y: 1130, dur: T1[5] - T0[5], n: 14, spread: 500, fill: 'url(#gFog)' });
ACT('chC', 'chryses', 540, 1140, 1.05, { rim: DUSK });
SH(6, 'chC', 'idle', { wind: 1.4 }); SHOT(6, 'ecu', { scene: SHORE, actor: 'chC', at: 'staffTop', zoom: 4.2, push: 1.2 });
FX('glint', T0[6] + 0.4, { actor: 'chC', at: 'staffTop', dur: 0.9, r: 120, color: '#ffe39a' }); FX('glint', T0[6] + 1.7, { actor: 'chC', at: 'staffTop', dur: 0.9, r: 90, color: '#fff2c0' });
ACT('chD', 'chryses', 250, 1190, 1.3, { rim: WARM, flip: 1 });
SH(7, 'chD', 'idle', { pose: { back: 1, bodyRot: 4, staff: 1 } }); SHOT(7, 'wide', { scene: CAMP, cx: 690, cy: 860, zoom: 1.2, push: 1.14, pan: [-30, 10], rack: { bg: 2 } });
ACT('apS', 'apollo', 880, 904, 1.3, { flip: -1, rim: COLD, rimPx: 6, rim2: '#d8fff0', aura: AURA(330, 380) });
SH(8, 'apS', 'open-hand', { aura: [0.7, 1.2] }); SHOT(8, 'low', { scene: HILL, actor: 'apS', zoom: 1.0, ground: 0.93, push: 1.1, pan: [0, 130] });
TX(T0[8] + 0.2, T1[8] + 0.2, 'APOLLO', 540, 330, 120, { anim: 'slam', color: '#ffe9a0' });
SH(9, 'apS', 'open-hand', { aura: 1 }); SHOT(9, 'ecu', { actor: 'apS', at: 'hand', zoom: 3.6, push: 1.22 });
SH(10, 'apS', 'plague-hand', { aura: 1, plague: [0, 1] }); SHOT(10, 'ecu', { actor: 'apS', at: 'head', zoom: 4.8, dutch: -8, dutchTo: -3, push: 1.18 });
{ const p = apW(880, 904, 1.3, -1, 205, -452, 0); FX('plaguefog', T0[10] + 0.1, { x: p[0], y: p[1], x2: 300, y2: 1040, dur: T1[10] - T0[10] + 0.2, adv: 1.6, n: 10, h: 160 }); TR('sick', T0[10], T1[10], 0.6); }
ACT('stT', 'statue_apollo', 540, 1110, 0.62, {});
SH(11, 'stT', 'idle', { flick: 1 }); SHOT(11, 'wide', { scene: TEMP, cx: 540, cy: 800, zoom: 1.05, push: 1.1, pan: [0, 140] });
TX(T0[11] + 0.2, T1[11] + 0.1, 'SMINTHEUS · STRABO 13.1.48', 540, 250, 46, { color: '#f0d8b0' });
ACT('stT2', 'statue_apollo', 540, 1110, 0.62, {});
SH(12, 'stT2', 'glint', {}); SHOT(12, 'ecu', { actor: 'stT2', at: 'mouse', zoom: 4.2, push: 1.28 });
FX('mice', T0[12], { x: 300, x2: 700, y: 1118, n: 4, dur: T1[12] - T0[12], stakes: false, scale: 0.4, glints: 0, speed: 160 });

// =============================================================== CONFLICT (s6-s9)
ACT('kgA', 'king', 800, 1120, 0.95, { flip: -1, rim: WARM }); ACT('chE', 'chryses', 330, 1130, 0.95, { rim: WARM });
SH(13, 'kgA', 'back', {}); SH(13, 'chE', 'bow', {}); SHOT(13, 'wide', { scene: CAMP, cx: 570, cy: 800, zoom: 1.45, push: 1.1, pan: [30, 0] });
ACT('kgB', 'king', 560, 1140, 1.0, { flip: -1, rim: WARM });
SH(14, 'kgB', 'idle', { pose: { turn: -0.6 } }); SHOT(14, 'ecu', { scene: CAMP, actor: 'kgB', at: 'head', zoom: cuz(1.0), push: 1.15 });
ACT('kgC', 'king', 560, 1140, 1.0, { flip: -1, rim: WARM });
SH(15, 'kgC', 'talk', {}); SHOT(15, 'ecu', { actor: 'kgC', at: 'mouth', zoom: 7.5, push: 1.15 });
ACT('kgD', 'king', 760, 1140, 1.0, { flip: -1, rim: WARM }); ACT('chF', 'chryses', 330, 1140, 1.0, { rim: WARM });
SH(16, 'kgD', 'sweep', {}); SH(16, 'chF', 'idle', { pose: { staffAng: 3, wind: 1.1 } }); SHOT(16, 'wide', { cx: 560, cy: 760, zoom: 1.9, push: 1.1, pan: [-20, 0] });
FX('glint', T0[16] + 0.2, { actor: 'chF', at: 'staffTop', dur: 2.0, r: 110, color: '#ffe39a' });
ACT('chG', 'chryses', 820, 1110, 0.42, { rim: DUSK, flip: -1 });
CUE('chG', 'walk', T0[17], T1[17], { x: [820, 260], speed: 0.9, fear: 0.3 }); SHOT(17, 'wide', { scene: SHORE, cx: 540, cy: 900, zoom: 1.0, push: 1.06, pan: [-24, -8] });
ACT('chH', 'chryses', 560, 1140, 1.0, { rim: DUSK, flip: -1 });
SH(18, 'chH', 'walk', { fear: 0.6, speed: 0.8 }); SHOT(18, 'ecu', { actor: 'chH', at: 'head', zoom: cuz(1.0), push: 1.12, pan: [-50, 0] });
FX('dust', T0[18], { x: 300, y: 1000, dur: T1[18] - T0[18], n: 18, spread: 700, fill: 'url(#gFog)' });
// kneel (shot 19) and its match cut (shot 43) use the SAME actor, pose, framing
ACT('chK', 'chryses', 540, 1140, 1.0, { rim: DUSK, flip: 1 });
const KNEEL = { scene: SHORE, actor: 'chK', zoom: 1.45, ground: 0.9, push: 1.1, dutch: -3, dutchTo: -4, pan: [0, 40] };
SH(19, 'chK', 'kneel-raise', { dur: 0.7, wind: 1.2 }); SHOT(19, 'low', Object.assign({}, KNEEL));
SH(20, 'chK', 'pray', { dur: 0.01 }); SHOT(20, 'ecu', { actor: 'chK', at: 'head', zoom: cuz(1.0), push: 1.12 });
SH(21, 'chK', 'kneel-raise', { dur: 0.01 }); { const tp = 36.03 - 0.55; SHOT(21, 'wide', { cx: 580, cy: 1000, zoom: 2.2, push: 1.15, pan: [0, 120] }); FX('tear', Math.max(T0[21] + 0.1, tp), { x: 574, y: 800, gy: 1160, dur: T1[21] - Math.max(T0[21] + 0.1, tp) + 0.4, size: 1.6, spots: [{ dt: 0 }] }); }
TR('dawn', 0, 0.1, 0);

// =============================================================== ESCALATION: Olympus, the god descends (s10-s11)
ACT('apO', 'apollo', 860, 904, 1.4, { flip: -1, rim: COLD, rimPx: 6, rim2: '#d8fff0', aura: AURA(340, 400) });
SH(22, 'apO', 'idle', { sil: 0.85, aura: [0.2, 1.3], plague: 0.3 }); SHOT(22, 'wide', { scene: HILL, cx: 540, cy: 560, zoom: 0.95, push: 1.1, pan: [0, 160] });
FX('fade_olympus', T0[22], { x: 540, y: 330, r: 640, dur: T1[22] - T0[22] + 0.2 }); TR('sick', T0[22], T1[22], 0.7);
ACT('apE', 'apollo', 860, 904, 1.2, { flip: -1, rim: COLD, rimPx: 6, rim2: '#d8fff0', aura: AURA(330, 400) });
SH(23, 'apE', 'smile-tilt', { plague: 0.6, pupil: [1, 1.5], aura: 1 }); SHOT(23, 'ecu', { actor: 'apE', at: 'eye', zoom: 15, push: 1.3 });
FX('tear', T0[23] + 0.15, { x: 600, y: 100, gy: 100, dur: 1.9, refl: true, nodrop: true, actor: 'apE', at: 'eye', reflScale: 1.5, rdx: 4, rdy: 6, spots: [] });
ACT('apD', 'apollo', 860, 904, 1.2, { flip: -1, rim: COLD, rimPx: 6, rim2: '#d8fff0', aura: AURA(330, 400) });
SH(24, 'apD', 'smile-tilt', { plague: 0.8, aura: 1 }); SHOT(24, 'ecu', { actor: 'apD', at: 'head', zoom: 5.0, push: 1.12, dutch: 4, dutchTo: -4 });
ACT('apC', 'apollo', 760, 880, 1.45, { flip: -1, rim: COLD, rimPx: 6, rim2: '#d8fff0', aura: AURA(340, 400) });
SH(25, 'apC', 'descend', { plague: 0.9, aura: 1.2 }); SHOT(25, 'low', { scene: HILL, actor: 'apC', zoom: 0.8, ground: 0.8, push: 1.12, pan: [0, -140] });
tl.tints.push({ t0: T0[25], t1: T1[25] + 0.6, a: 0.45, color: '#04060f', fadeIn: 1.2, fadeOut: 0.6 }); TR('sick', T0[25], T1[25], 1);

// =============================================================== ESCALATION: the plague (s12-s16)
ACT('apF', 'apollo', 1010, 640, 0.3, { flip: -1, rim: COLD, rimPx: 3, rim2: '#d8fff0', aura: AURA(260, 380) }); ACT('shipF', 'ship', 120, 1500, 1.5, { rim: WARM });
SH(26, 'apF', 'idle', { plague: 0.8, aura: 0.9 }); SH(26, 'shipF', 'idle', { sil: 0.8 }); SHOT(26, 'wide', { scene: CAMP, cx: 700, cy: 700, zoom: 1.25, push: 1.2, pan: [60, -20], dutch: 0, rack: { fg: 3 } });
FX('plaguefog', T0[26], { x: 1010, y: 650, x2: 300, y2: 1060, dur: 4.5, adv: 4, n: 16, h: 200 }); TR('plague', T0[26], T1[26], 0.5);
ACT('apG', 'apollo', 840, 904, 1.0, { flip: -1, rim: COLD, rimPx: 5, rim2: '#d8fff0', aura: AURA(300, 380) });
SH(27, 'apG', 'string-snap', { plague: 1, aura: 1 }); SHOT(27, 'ecu', Object.assign({ scene: HILL, actor: 'apG', at: 'bow', zoom: 3.2, push: 1.25 }, WH(-1, 0.16)));
{ const p = apW(840, 904, 1.0, -1, 170, -540); FX('bowclang', T0[27] + 0.1, { x: p[0], y: p[1], r: 560, dur: 1.7, amp: 1.2 }); SHK(T0[27] + 0.1, 0.5, 18); }
ACT('dgA', 'dog', 560, 1090, 1.2, {});
CUE('dgA', 'alert', T0[28], T0[28] + 0.8, { sil: 0.9 }); CUE('dgA', 'collapse', T0[28] + 0.8, T1[28], { sil: 0.95, dur: 0.7 }); SHOT(28, 'wide', Object.assign({ scene: CAMP, cx: 560, cy: 960, zoom: 1.9, dutch: -5, dutchTo: -3, push: 1.1 }, WH(1, 0.18)));
ACT('mlA', 'mule', 520, 1070, 0.95, {});
CUE('mlA', 'collapse', T0[29], T1[29], { dur: 1.2, sil: 0 }); SHOT(29, 'low', { actor: 'mlA', zoom: 1.5, ground: 0.8, push: 1.12, pan: [0, 60] });
ACT('soA', 'soldier', 560, 1130, 1.0, { rim: WARM });
SH(30, 'soA', 'cough', { sick: 1 }); SHOT(30, 'ecu', { scene: CAMP, actor: 'soA', at: 'head', zoom: cuz(1.0), push: 1.12, pan: [-40, 0] });
FX('plaguefog', T0[30], { x: 800, y: 1000, x2: 560, y2: 1020, dur: T1[30] - T0[30], adv: 0.8, n: 8, h: 100 });
ACT('soB', 'soldier', 330, 1130, 0.9, { rim: WARM }); ACT('soC', 'soldier', 560, 1150, 1.0, { rim: WARM }); ACT('soD', 'soldier', 800, 1130, 0.9, { rim: WARM, flip: -1 }); ACT('apGh', 'apollo', 1000, 760, 1.1, { flip: -1, rim: COLD, aura: AURA(300, 380), alpha: 0.5 });
CUE('soB', 'droop', T0[31], T1[31], { sick: 1, dur: 1.2 }); CUE('soC', 'droop', T0[31] + 0.4, T1[31], { sick: 1, dur: 1.0 }); CUE('soD', 'droop', T0[31] + 0.8, T1[31], { sick: 1, dur: 0.9 });
CUE('apGh', 'idle', T0[31], T1[31], { plague: 1, aura: 0.6, alpha: 0.5, dim: 0.6 }); tl.actors.apGh.blur = 2.5;
SHOT(31, 'wide', { cx: 600, cy: 880, zoom: 1.2, dutch: 5, dutchTo: 3, push: 1.1, pan: [-40, 10] });
FX('mice', T0[32], { x: 100, x2: 1000, y: 1090, n: 20, dur: T1[32] - T0[32], seed: 3, scale: 1.6, speed: 900, glints: 4 });
SHOT(32, 'wide', Object.assign({ scene: CAMP, cx: 540, cy: 1040, zoom: 1.9, push: 1.3, pan: [60, 0] }, WH(1, 0.15)));
ACT('moA', 'mouse', 560, 1100, 2.0, { rim: '#ffcf90' });
SH(33, 'moA', 'idle', { glint: 1 }); SHOT(33, 'ecu', { scene: CAMP, actor: 'moA', at: 'eye', zoom: 6, push: 1.2 });
ACT('apBow', 'apollo', 1000, 640, 2.2, { flip: -1, rim: COLD, rimPx: 10, aura: AURA(300, 380), alpha: 0.5 });
SH(34, 'apBow', 'aim-cam', {}); tl.actors.apBow.pose = { aim: 1 };
FX('mice', T0[34], { x: 0, x2: 1100, y: 1090, n: 16, dur: T1[34] - T0[34], seed: 9, scale: 1.0, speed: 700, stakes: true, glints: 2 }); TR('plague', T0[34], T1[34], 0.9);
SHOT(34, 'wide', Object.assign({ scene: CAMP, cx: 700, cy: 700, zoom: 1.0, dutch: -6, dutchTo: -4, push: 1.1, pan: [-60, 0] }, WH(-1, 0.18)));
FX('pyre', T0[35], { xs: [160, 480, 800, 1060], y: 1100, dur: T1[39] - T0[35], scale: 1.0, smokeFrom: 0, smokeTo: 0.6, smokeH: 1300 });
SHOT(35, 'wide', { scene: SHORE, cx: 540, cy: 860, zoom: 1.1, push: 1.22, pan: [30, 0] }); TR('dawn', T0[35] - 0.01, T0[35], 0);
tl.tints.push({ t0: T0[35], t1: T1[39], a: 0.22, color: '#c02a0a', fadeIn: 0.4, fadeOut: 0.4 });
ACT('soE', 'soldier', 540, 1140, 1.0, { rim: '#ffa060' });
SH(36, 'soE', 'idle', { sick: 1 }); SHOT(36, 'ecu', { scene: SHORE, actor: 'soE', at: 'head', zoom: cuz(1.0), push: 1.15 });
SHOT(37, 'low', { scene: CAMP, x: 540, zoom: 1.0, ground: 0.9, dutch: 6, dutchTo: 3, push: 1.1, pan: [0, -110] });
FX('pyre', T0[37], { xs: [300, 800], y: 1100, dur: T1[37] - T0[37], scale: 1.1, smokeFrom: 0.2, smokeTo: 1, sun: { x: 640, y: 560, r: 120 } });
ACT('soF', 'soldier', 540, 1140, 1.0, { rim: '#ffa060' });
SH(38, 'soF', 'idle', { sick: 1, pose: { eye: 1 } }); SHOT(38, 'ecu', { scene: SHORE, actor: 'soF', at: 'eye', zoom: 11, push: 1.2 });
ACT('apT', 'apollo', 1250, 904, 1.8, { flip: -1, rim: COLD, rimPx: 8, aura: AURA(320, 380), alpha: 0.7 });
SH(39, 'apT', 'idle', { sil: 0.95, plague: 1 }); SHOT(39, 'wide', Object.assign({ scene: CAMP, cx: 700, cy: 820, zoom: 1.0, dutch: 3, dutchTo: -2, push: 1.08, pan: [-160, 0] }, WH(-1, 0.3)));
FX('revshadow', T0[39] + 0.15, { x: 1250, y: 1050, dir: -1, len: 1800, w: 220, dur: T1[39] - T0[39], grow: 0.8, opacity: 0.8 });
SHK(T0[39], 0.6, 10);

// =============================================================== TURN (s17-s21)
ACT('kgE', 'king', 560, 1140, 1.0, { flip: -1, rim: WARM });
SH(40, 'kgE', 'clench', {}); SHOT(40, 'ecu', { scene: CAMP, actor: 'kgE', at: 'head', zoom: cuz(1.0), push: 1.12 });
ACT('shipB', 'ship', 120, 1100, 0.95, { rim: DUSK });
ACT('glB', 'girl_silhouette', 700, 1120, 0.5, { rim: DUSK, flip: -1 }); SH(41, 'glB', 'idle', { sil: 0.95 });
CUE('shipB', 'wave', T0[41], T1[41], { x: [120, 560] }); tl.actors.shipB.variant = 1; SHOT(41, 'wide', { scene: SHORE, cx: 540, cy: 860, zoom: 1.0, push: 1.06, pan: [60, -10] });
FX('dust', T0[41], { x: 300, y: 1000, dur: T1[41] - T0[41], n: 12, spread: 800, fill: 'url(#gFog)' });
ACT('chL', 'chryses', 480, 1150, 0.95, { rim: DUSK, flip: 1 }); ACT('gl', 'girl_silhouette', 640, 1150, 0.95, { rim: DUSK, flip: -1 });
SH(42, 'chL', 'hug', {}); SH(42, 'gl', 'reach', { sil: 0.9 }); SHOT(42, 'wide', { scene: SHORE, cx: 560, cy: 940, zoom: 1.35, push: 1.1, pan: [20, 0] });
SH(43, 'chK', 'kneel-raise', { dur: 0.7, wind: 1.2 }); SHOT(43, 'low', Object.assign({}, KNEEL));
ACT('apP', 'apollo', 830, 904, 1.0, { flip: -1, rim: COLD, rimPx: 5, rim2: '#d8fff0', aura: AURA(300, 380) });
SH(44, 'apP', 'smile-tilt', { aura: 1, plague: 0.8, pupil: [1, 1.9], eyeGlow: [0.0, 0.5] }); { const tc = Math.max(T0[44] + 0.12, CUES.stinger2_crash - 0.02); SHOT(44, 'ecu', { scene: HILL, actor: 'apP', at: 'head', zoom: 4.8, push: 1.0, pan: false, crash: { at: tc, dur: 0.14, k: 2.4 }, hand: 0 }); FLA(tc, 0.1, 0.9, '#ffffff'); SHK(tc, 0.4, 16); tl.slow.pop(); tl.slow.push({ t0: tc - 0.02, t1: T1[44], rate: 0.35 }); }
ACT('apQ', 'apollo', 830, 904, 1.0, { flip: -1, rim: COLD, rimPx: 5, rim2: '#d8fff0', aura: AURA(300, 380) });
SH(45, 'apQ', 'lower-bow', { aura: 0.8, plague: 1, dur: 2.3 }); SHOT(45, 'ecu', { actor: 'apQ', at: 'bow', zoom: 2.4, push: 1.18, slow: 0.5 });
{ const p = apW(830, 904, 1.0, -1, 80, -430); FX('bowclang', T0[45], { x: p[0], y: p[1], r: 520, dur: T1[45] - T0[45] + 0.1, amp: 0.8, flatAt: 0.9, flatDur: 0.9 }); }
ACT('chM', 'chryses', 540, 1140, 1.0, { rim: DUSK });
SH(46, 'chM', 'cry', {}); SHOT(46, 'ecu', { scene: SHORE, actor: 'chM', at: 'head', zoom: cuz(1.0), push: 1.1 });
SHOT(47, 'wide', { cx: 560, cy: 1100, zoom: 2.4, push: 1.15, pan: [0, 70] });
FX('tear', T0[47], { x: 520, y: 700, gy: 1150, dur: T1[47] - T0[47] + 0.3, size: 1.3, fall: 0.35, spots: [{ dt: 0, x: 520 }, { dt: 0.15, x: 640, gold: true }] });
FX('plaguefog', T0[47] - 1, { x: 300, y: 1040, x2: 300, y2: 1040, x3: -600, y3: 960, dur: 4, adv: 0.01, retreatAt: 0, retDur: 2.0, n: 10, h: 100 });
ACT('chN', 'chryses', 540, 1140, 1.0, { rim: DUSK });
SH(47, 'chN', 'cry', { tear: 0 });  tl.actors.chN.alpha = 1;

// =============================================================== TWIST (s22-s26)
TR('dawn', T0[48] - 0.3, T0[48] + 0.4, 1); TR('sick', T0[48], T0[48] + 0.1, 0);
const sold = [[300, 0.9], [440, 1.0], [580, 1.0], [720, 1.0], [860, 0.9]];
sold.forEach(([x, s], i) => { ACT('sg' + i, 'soldier', x, 1135 + (i % 2) * 14, s, { variant: 1, rim: DAWN, rimPx: 4 }); SH(48, 'sg' + i, 'sing', {}); });
SHOT(48, 'wide', { scene: SHORE, cx: 600, cy: 900, zoom: 1.05, push: 1.04, pan: [-70, -6] });
FX('dust', T0[48], { x: 500, y: 960, dur: T1[48] - T0[48], n: 14, spread: 900, fill: 'url(#gGold)' });
ACT('sgA', 'soldier', 560, 1140, 1.0, { variant: 1, rim: DAWN });
SH(49, 'sgA', 'sing', {}); SHOT(49, 'ecu', { actor: 'sgA', at: 'head', zoom: cuz(1.0), push: 1.12 });
['sh0', 'sh1', 'sh2'].forEach((n, i) => { ACT(n, 'soldier', 360 + i * 190, 1150 - i * 6, 1.1, { variant: 1, rim: DAWN, rimPx: 4, z: i }); SH(50, n, 'sing', {}); });
SHOT(50, 'wide', { cx: 540, cy: 820, zoom: 1.7, push: 1.18, pan: [0, 0] });
['sl0', 'sl1', 'sl2'].forEach((n, i) => { ACT(n, 'soldier', 200 + i * 220, 1130, 0.95, { variant: 1, rim: DAWN, z: i }); SH(51, n, 'sing', {}); });
SHOT(51, 'low', { x: 560, zoom: 1.0, ground: 0.9, push: 1.05, pan: [20, 0], scene: SHORE }); TR('god', T0[51], T1[51] + 4, 1);
['sd0', 'sd1', 'sd2'].forEach((n, i) => { ACT(n, 'soldier', 330 + i * 190, 1140, 1.1, { variant: 1, rim: DAWN, rimPx: 4, z: i }); SH(52, n, 'snap-turn', { t1: 0.3 + i * 0.08, t2: 0.62 + i * 0.08, t3: 0.95 + i * 0.08 }); });
SHOT(52, 'wide', { cx: 540, cy: 840, zoom: 1.75, dutch: -4, dutchTo: -2, push: 1.1 });
['sw0', 'sw1', 'sw2', 'sw3'].forEach((n, i) => { ACT(n, 'soldier', 240 + i * 200, 1135 + (i % 2) * 12, 0.9, { variant: 1, rim: DAWN, z: i, flip: i % 2 ? 1 : 1 }); SH(53, n, 'snap-turn', { t1: 0.01, t2: 0.02, t3: 0.03 }); });
SHOT(53, 'wide', { cx: 540, cy: 900, zoom: 1.05, dutch: 3, dutchTo: 0, push: 0.93, pan: [0, 0] }); TR('god', T0[53], T1[53], 1);
FX('revshadow', T0[53] + 0.05, { x: 1180, y: 1060, dir: -1, len: 1700, w: 300, opacity: 0.97, dur: T1[53] - T0[53], grow: 0.7, sunX: 150, sunY: 780, color: '#000000' });
ACT('apW', 'apollo', 830, 904, 1.0, { flip: -1, rim: COLD, rimPx: 6, rim2: '#d8fff0', aura: AURA(300, 380) });
SH(54, 'apW', 'smile-tilt', { aura: 1, plague: 1, eyeGlow: 1, pupil: 1 }); SHOT(54, 'ecu', { scene: HILL, actor: 'apW', at: 'head', zoom: 4.2, push: 1.02, hand: 0.15 }); TR('sick', T0[54] - 0.01, T0[54], 1);
ACT('apZ', 'apollo', 830, 904, 1.0, { flip: -1, rim: COLD, rimPx: 6, rim2: '#d8fff0', aura: AURA(300, 380) });
SH(55, 'apZ', 'aim-cam', { aura: 1, plague: 1, eyeGlow: 1 }); SHOT(55, 'ecu', { actor: 'apZ', at: 'bow', zoom: 2.1, push: 1.08 });
FX('glint', T0[55] + 0.3, { actor: 'apZ', at: 'tip', dur: 1.4, r: 140, color: '#ffffff' });
TX(T0[55] + 0.3, DUR - 0.05, 'WHO WOULD YOU PRAY\nAGAINST? COMMENT.', 540, 330, 60, { anim: 'pop', color: '#f4efe4' });

tl.embers = [[T0[35], T1[39], '#ff8a3a']];
fs.writeFileSync(path.join(__dirname, 'timeline.json'), JSON.stringify(tl));
console.log('shots', tl.shots.length, 'dur', DUR, 'cues', tl.cues.length, 'fx', tl.fx.length);
