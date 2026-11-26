// kuchisake-onna v4 (Edo origin + 1979 + Kenji) timeline. Every cut / cue is anchored to audio/words.json + sections.json (words win over SHOT LIST times).
//   node episodes/kuchisake-onna/anim/make_timeline.js  -> anim/timeline.json
// The v3 tail (Kenji, tunnel, home) keeps its v3 cue times through M(): piecewise-linear map v3 audio time -> v4 audio time (sentence starts).
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const AU = path.join(__dirname, '../audio');
const words = JSON.parse(fs.readFileSync(path.join(AU, 'words.json'), 'utf8'));
const SEC = JSON.parse(fs.readFileSync(path.join(AU, 'sections.json'), 'utf8')).sentences;
const CUES = JSON.parse(fs.readFileSync(path.join(AU, 'cues.json'), 'utf8'));
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']/g, '');
const sent = (pre, n = 0) => SEC.filter((s) => s.text.startsWith(pre))[n] || (() => { throw new Error('no sentence ' + pre); })();
const SW = (pre, w, n = 1, off = 0) => { const s = sent(pre); let k = 0; for (const x of words) if (x.start >= s.start - 0.01 && x.start <= s.end + 0.01 && norm(x.word) === norm(w) && ++k === n) return Math.round((x.start + off) * 1000) / 1000; throw new Error('no word ' + w + ' in ' + pre); };
const SS = (pre, n = 0) => sent(pre, n).start, SE = (pre, n = 0) => sent(pre, n).end;
let DUR = 0; try { DUR = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${AU}/mix-test.mp3"`).toString()); } catch (e) { DUR = words[words.length - 1].end + 1.2; }
DUR = Math.round(DUR * 100) / 100;
// v3 -> v4 time map
const MP = [[10.12, SW('That autumn', 'Kenji')], [14.0, SS('That night')], [16.78, SS('Earlier')], [22.2, SS('Then a tall')], [26.0, SS('Am I pretty?')], [27.6, SS('Say no')], [30.6, SS('Say yes, and')], [33.03, SS('Even now')], [34.29, SS('Say yes again')], [36.68, SS('Kenji ran')], [41.28, SS('Then the fluorescent')], [44.8, SS('And from')], [48.3, SS('Cornered')], [51.1, SS('Pomade', 0)], [52.31, SS('Pomade', 1)], [53.59, SS('Pomade', 2)], [55.0, SS('She flinched')], [57.42, SS('He ran home')], [60.63, SS('Safe')], [61.59, SS('But she was')], [63.68, SS('Am I pretty... now')], [65.76, SS('What would')], [67.21, SS('Comment')], [70, SS('Comment') + 2.79]];
const M = (t) => { if (t <= MP[0][0]) return MP[0][1] + (t - MP[0][0]); for (let i = 1; i < MP.length; i++) if (t <= MP[i][0]) { const a = MP[i - 1], b = MP[i]; return Math.round((a[1] + (t - a[0]) / (b[0] - a[0]) * (b[1] - a[1])) * 1000) / 1000; } const l = MP[MP.length - 1]; return l[1] + (t - l[0]); };

const tl = { fps: 30, duration: DUR, sides: { left: 'kuchi', right: 'kenji' }, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [], cues: [], shots: [], shake: [], flash: [], fx: [], text: [], glitch: [], cinema: [], embers: [], props: [], tints: [], black: [], freeze: [], slow: [], domains: {}, actors: {}, voices: {}, lightsOut: [], sets: {} };
const spk = (n) => words.filter((w) => w.speaker === n).map((w) => [w.start, w.end]);
tl.voices = { kuchi: { words: spk('kuchi') }, kenji: { words: spk('kenji') }, wife: { words: spk('wife') }, narr: { words: spk('narrator') }, husb: { words: spk('husband') } };
const A = (actor, action, t0, t1, params) => tl.cues.push({ actor, action, t0, t1, params: params || {} });
let PK = 0; const SHOTS = [];
const S = (t, type, o) => { o = Object.assign({}, o || {}); if (!o.push) o.push = type === 'ecu' ? 1.3 : type === 'wide' ? 1.16 : 1.2; if (!o.pan) { PK++; o.pan = [PK % 2 ? 64 : -64, PK % 3 ? -22 : 26]; } SHOTS.push(Object.assign({ t, type }, o)); };
const TR = (name, t0, t1, v, ease) => (tl.tracks[name] = tl.tracks[name] || []).push({ t0, t1, v, ease });
const SH = (t0, dur, amp) => tl.shake.push({ t0, dur, amp });
const FL = (t0, dur, amp, color) => tl.flash.push({ t0, dur, amp, color });
const FX = (type, t0, o) => tl.fx.push(Object.assign({ type, t0 }, o || {}));
const TX = (t0, t1, text, x, y, size, o) => tl.text.push(Object.assign({ t0, t1, text, x, y, size, color: '#f2f0ea', anim: 'fade' }, o || {}));
const whip = (dir, dur) => ({ tr: { type: 'whip', dur: dur || 0.2, dir } });

const ST = 'station-rain', UP = 'underpass', IZ = 'izakaya', AK = 'apartment-kitchen', NT = 'domain-night', MIST = 'domain-mist';
const EDO = 'edo-night', CLN = 'clinic', CL = 'classroom-1979', GS = 'gifu-street', SY = 'schoolyard', SG = 'school-gate';
const T = {
  earlier: SW('Earlier', 'Earlier'), warned: SW('Earlier', 'warned'), if_: SW('Earlier', 'if'), say1: SW('Earlier', 'say'), three: SW('Earlier', 'three'), times: SW('Earlier', 'times'),
  then1: SS('Then a tall'), stepped: SW('Then a tall', 'stepped'), shadows: SW('Then a tall', 'shadows'),
  am: SW('Am I pretty?', 'Am'), say2: SW('Say no', 'Say'), say3: SW('Say yes, and', 'Say'), lowers: SW('Say yes, and', 'lowers'), mask2: SW('Say yes, and', 'mask'), even: SW('Even now', 'Even'), say4: SW('Say yes again', 'Say'),
  kenji2: SW('Kenji ran', 'Kenji'), already: SW('Kenji ran', 'already'), imposs: SW('Kenji ran', 'impossibly'), fast: SW('Kenji ran', 'fast'), then2: SW('Then the fluorescent', 'Then'), out: SW('Then the fluorescent', 'out'),
  and_: SW('And from', 'from', 1, -0.2), sleeve: SW('And from', 'sleeve'), shears: SW('And from', 'shears'), gleamed: SW('And from', 'gleamed'), corn: SW('Cornered', 'Cornered'), voice: SW('Cornered', 'voice'),
  p1: SS('Pomade', 0), p2: SS('Pomade', 1), p3: SS('Pomade', 2), she: SW('She flinched', 'She'), flinched: SW('She flinched', 'flinched'), again: SW('She flinched', 'again'), he: SW('He ran home', 'He'), wife: SW('He ran home', 'wife'), humming: SW('He ran home', 'humming'),
  kitchen: SW('He ran home', 'kitchen'), safe: SW('Safe', 'Safe'), but2: SW('But she was', 'But'), wearing: SW('But she was', 'wearing'), mask3: SW('But she was', 'mask'), am2: SW('Am I pretty... now', 'Am'), now2: SW('Am I pretty... now', 'now'), what: SW('What would', 'What'),
};
const FLINCH = CUES.flinch_stinger_subdrop;   // flinch stinger + sub drop (inside the third "Pomade")
const HOOKEND = 2.8;
const K1 = SW('That autumn', 'Kenji'), KS = 0.95, DS = 0.85, GY = 1090, KX = 250, DX = 760;
const T_EDO = SS('Legend says'), T_JEAL = SS('But her jealous'), T_SLIT = SW('But her jealous', 'slit'), T_SNEER = SW('But her jealous', 'sneered'), T_HUSB = SS('Who will'), T_HUSBE = SE('Who will'), T_OTH = SS('Others say'), T_EITH = SS('Either way');
const T_JAP = SS('Japan'), T_JAN = SS('In January'), T_CH = SS('Children whispered'), T_SUM = SS('Then summer'), T_NEV = SS('But she never'), T_AUT = SS('That autumn'), T_NIGHT = SS('That night'), T_DOCS = SS('It was the doctor');
const T_CLOCK = SW('That night', 'for');

// ---------------------------------------------------------------- sets config
tl.sets = {
  'station-rain': { clock: [23, 56.9], clockRate: 0.08 },
  underpass: { flickerLamps: [4, 5], fg: [{ type: 'pillar', x: 1000, w: 110 }] },
  izakaya: { counter: { x0: -400, x1: 600 }, fg: [{ type: 'noren', x: -150, w: 1200, n: 6, y: 0, len: 250 }] },
  'apartment-kitchen': {},
  'edo-night': { fg: [{ type: 'shoji', x: 900, w: 220, paper: 0.1 }] },
  clinic: {}, 'classroom-1979': {}, 'gifu-street': {}, schoolyard: {}, 'school-gate': {},
};
{ const tD = SW('Then the fluorescent', 'Then') - 0.2, tS = T.shears - 0.5; const when = (i) => (i === 5 ? tS : i === 4 || i === 6 ? tD + 1.35 : i === 3 || i === 7 ? tD + 0.75 : tD);
  for (let i = 0; i < 13; i++) tl.lightsOut.push({ t: when(i), i, on: false, dur: i === 5 ? 0.7 : 0.55 });
  tl.lightsOut.push({ t: M(46.5), i: 5, on: true, dur: 0.25 }); tl.lightsOut.push({ t: M(48.1), i: 5, on: false, dur: 0.4 }); tl.lightsOut.push({ t: M(49.2), i: 5, on: true, dur: 0.3 }); }
TR('lightFlick', 0, 0.01, 1);
TR('cold', 0, 0.01, 0); TR('cold', M(61.25), M(62.4), 1, 'inOut');
TR('flick', 0, 0.01, 0); TR('flick', M(62.4), M(62.5), 1);
TR('flap', 0, 0.01, 0);
TR('lantFlick', 0, 0.01, 1); TR('wind', 0, 0.01, 1);
// calendar page flying at the summer gate
TR('calX', T_SUM + 0.9, T_NEV + 0.1, 1, 'out'); TR('calX', 0, 0.01, 0);

// ---------------------------------------------------------------- props
const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
tl.props.push({ type: 'shape', x: -150, y: 1050, scale: 1, z: 0.4, scene: ST, shapes: [
  { k: 'poly', pts: R(-150, -540, 300, 260), fill: '#4a3228' }, { k: 'poly', pts: R(-138, -528, 276, 236), fill: '#6a4a38' },
  { k: 'poly', pts: R(-116, -512, 150, 200), fill: '#e6e0cc' }, { k: 'poly', pts: R(-104, -500, 126, 34), fill: '#161018' }, { k: 'poly', pts: R(-104, -452, 56, 50), fill: '#6a6674' },
  ...[0, 1, 2, 3, 4].map((i) => ({ k: 'poly', pts: R(-44, -452 + i * 24, 70, 6), fill: '#2a2430', op: 0.8 })), { k: 'poly', pts: R(-104, -392, 100, 6), fill: '#2a2430', op: 0.8 }, { k: 'poly', pts: R(-104, -372, 80, 6), fill: '#2a2430', op: 0.8 },
  { k: 'poly', pts: R(50, -512, 80, 160), fill: '#d8d2bc', op: 0.85 }, ...[0, 1, 2, 3, 4].map((i) => ({ k: 'poly', pts: R(60, -498 + i * 28, 56, 5), fill: '#1c1620', op: 0.8 })), { k: 'glow', cx: 0, cy: -400, r: 260, color: '#9ab8d8', op: 0.18 }] });
const JAR = (scene, x, y, z) => tl.props.push({ type: 'shape', x, y, scale: 1, z, scene, shapes: [   // old pomade jar (round, wax seal, glossy lid) + faint vapour
  { k: 'ell', cx: 0, cy: -30, rx: 46, ry: 36, fill: '#6a5a46' }, { k: 'ell', cx: 0, cy: -60, rx: 46, ry: 12, fill: '#8a7a62' }, { k: 'ell', cx: -14, cy: -34, rx: 10, ry: 22, fill: '#e8d8b8', op: 0.25 }, { k: 'poly', pts: R(-32, -42, 64, 22), fill: '#d8c8a0', op: 0.8 }, { k: 'poly', pts: R(-24, -38, 48, 4), fill: '#2a1a10', op: 0.7 }, { k: 'poly', pts: R(-18, -30, 36, 4), fill: '#2a1a10', op: 0.7 },
  { k: 'ell', cx: 0, cy: -110, rx: 40, ry: 60, fill: '#e8e0d0', op: 0.12 }, { k: 'glow', cx: 0, cy: -60, r: 120, color: '#ffd890', op: 0.25 }] });
JAR(CLN, 1170, 1062, 0.5); JAR(IZ, 300, 902, 0.5);
// newspaper + torn calendar "1月" on a desk (classroom), no readable text
tl.props.push({ type: 'shape', x: 1550, y: 1000, scale: 1, z: 0.5, scene: CL, shapes: [
  { k: 'poly', pts: R(-170, -26, 300, 30), fill: '#cfc8b4' }, { k: 'poly', pts: R(-160, -20, 280, 20), fill: '#e8e0cc' }, { k: 'poly', pts: R(-150, -128, 250, 112), fill: '#ece6d2' }, { k: 'poly', pts: R(-140, -118, 230, 26), fill: '#161018' }, { k: 'poly', pts: R(-140, -84, 90, 60), fill: '#6a6674' },
  ...[0, 1, 2, 3].map((i) => ({ k: 'poly', pts: R(-40, -84 + i * 16, 118, 5), fill: '#2a2430', op: 0.8 })), { k: 'poly', pts: R(-140, -20, 220, 4), fill: '#2a2430', op: 0.6 },
  { k: 'poly', pts: R(110, -140, 100, 120), fill: '#f4f0e4' }, { k: 'poly', pts: R(110, -140, 100, 32), fill: '#b02a2a' }, { k: 'ell', cx: 160, cy: -66, rx: 26, ry: 26, fill: '#3a342a', op: 0.2 }, { k: 'poly', pts: R(130, -80, 60, 8), fill: '#3a342a', op: 0.7 }, { k: 'poly', pts: R(150, -96, 8, 60), fill: '#3a342a', op: 0.7 },
  { k: 'glow', cx: 0, cy: -80, r: 300, color: '#c8ecff', op: 0.2 }] });
// knife on the wooden floor (Edo, no blood) + torn calendar page flying (summer gate)
tl.props.push({ type: 'shape', x: 400, y: 1040, scale: 1, z: 0.5, scene: EDO, shapes: [{ k: 'poly', pts: [[-120, -8], [60, -22], [140, -14], [60, -2], [-120, 6]], fill: '#c8d2e0' }, { k: 'poly', pts: [[-190, -16], [-120, -8], [-120, 6], [-190, 2]], fill: '#2a1a10' }, { k: 'poly', pts: [[-100, -9], [100, -20], [100, -17], [-100, -6]], fill: '#ffffff', op: 0.8 }, { k: 'glow', cx: 40, cy: -14, r: 150, color: '#fff0d0', op: 0.35 }] });
tl.props.push({ type: 'shape', x: 600, y: 700, scale: 1, z: 2, scene: SG, shapes: [{ k: 'poly', pts: R(-45, -60, 90, 120), fill: '#f2ecd8', txTrack: 'calX', tx: 900, tyTrack: 'calX', ty: -260 }] });
tl.domains = { night: { sky: ['#03030b', '#17153a'], glow: '#4a3a7a', floor: ['#14121e', '#050409'], motif: 'none', sigil: null, motes: '#8a8ac0', mist: '#6a6aa0', horizon: 940 },
  mist: { sky: ['#05060f', '#222640'], glow: '#6a6aa8', floor: ['#14141e', '#07070c'], motif: 'none', sigil: null, motes: '#a8a8d8', mist: '#8a8ac0', horizon: 940 } };
{ const sh = [{ k: 'poly', pts: R(650, 330, 520, 680), fill: '#1c1626' }, { k: 'poly', pts: R(630, 310, 560, 30), fill: '#0e0a16' }];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const lit = (r * 3 + c) % 5 !== 1; sh.push({ k: 'poly', pts: R(690 + c * 120, 380 + r * 130, 70, 80), fill: lit ? '#ffc070' : '#0a0910', op: lit ? 0.9 : 0.7 }); if (lit) sh.push({ k: 'glow', cx: 725 + c * 120, cy: 420 + r * 130, r: 100, color: '#ffc070', op: 0.28 }); }
  sh.push({ k: 'poly', pts: R(850, 860, 120, 150), fill: '#ffc070', op: 0.95 }, { k: 'glow', cx: 910, cy: 930, r: 260, color: '#ffc070', op: 0.5 });
  tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 0.1, scene: NT, shapes: sh }); }

// ---------------------------------------------------------------- actors
tl.actors = {
  kuchi: { kind: 'kuchisake', variant: 0, x: KX, y: GY, scale: KS, flip: 1, z: 2, scenes: [ST, UP, MIST, SY, CL], rim: '#ffd0d4', rimPx: 5 },
  kim: { kind: 'kuchisake', variant: 2, x: 300, y: GY, scale: 0.9, flip: 1, z: 2, scenes: [EDO, CLN], rim: '#ffd8c0', rimPx: 4 },
  husb: { kind: 'samurai', x: 1050, y: GY, scale: 0.9, flip: -1, z: 3, scenes: [EDO], rim: '#ffb870', rimPx: 4 },
  doc: { kind: 'doctor', x: 640, y: GY, scale: 0.88, flip: -1, z: 3, scenes: [CLN], rim: '#ffe8b0', rimPx: 9 },
  stud1: { kind: 'student', variant: 0, x: 900, y: GY, scale: 0.8, flip: -1, z: 3, scenes: [GS, SY, CL], rim: '#e4d8ff', rimPx: 8 },
  stud2: { kind: 'student', variant: 1, x: 800, y: GY, scale: 0.8, flip: 1, z: 3, scenes: [GS, SY, CL], rim: '#e4d8ff', rimPx: 8 },
  kenji: { kind: 'kenji', x: DX, y: GY, scale: DS, flip: -1, z: 3, scenes: [ST, UP, IZ, AK, NT] },
  barkeep: { kind: 'barkeep', x: 150, y: GY, scale: 0.95, flip: 1, z: 2, scenes: [IZ] },
  wife: { kind: 'wife', x: 540, y: GY, scale: 0.95, flip: 1, z: 2, scenes: [AK] },
};
tl.actors.kuchi.vis = [[0, 3.2], [19.9, 23.0], [T_CH + 1.4, T_SUM - 0.3], [T_NEV - 0.05, T_AUT + 0.2], [T_NIGHT, T_NIGHT + 2.7], [M(22.2), M(57.4)]];
tl.actors.kim.vis = [[T_EDO, T_OTH + 3.9]]; tl.actors.husb.vis = [[T_JEAL - 0.2, T_OTH + 0.1]];
tl.actors.kenji.vis = [[0, M(42.9)], [M(44.1), DUR]];   // hidden during the POV shot

const WET = (v, o) => Object.assign({ wet: v, umbrella: 1 }, o || {});
// ================================================================ ACTORS: hook (underpass)
A('kuchi', 'unmask', 0, 1.5, { x: [KX, KX], y: [GY, GY], scale: KS, flip: 1 });
A('kuchi', 'raise-scissors', 1.5, 3.2, {});
A('kenji', 'freeze', 0, 3.3, { x: [DX, DX], y: [GY, GY], scale: DS, flip: -1, wet: 0.4, fear: 1, case: 1 });
// ================================================================ EDO (Kuchisake kimono, husband and doctor silhouettes)
A('kim', 'walk-slow', T_EDO, 5.3, { x: [120, 520], y: [GY, GY], scale: 0.56, flip: 1, speed: 0.5, cover: 0 });
A('kim', 'sleeve-sway', 5.3, 6.4, { x: [300, 560], y: [GY, GY], scale: 0.92, flip: 1, speed: 0.6 });
A('kim', 'look-mirror', 6.4, T_JEAL + 0.3, { x: [320, 320], y: [GY, GY], scale: 0.95, flip: 1 });
A('kim', 'recoil', T_JEAL + 0.3, T_SLIT + 0.1, { x: [320, 300], y: [GY, GY], scale: 0.95, flip: 1 });
A('kim', 'cover-mouth', T_SLIT + 0.1, T_SLIT + 0.9, { x: [300, 300], y: [GY, GY], scale: 0.95, flip: 1 });
A('kim', 'kneel-sob', T_SLIT + 0.9, T_OTH - 0.05, { x: [300, 300], y: [GY, GY], scale: 0.95, flip: 1 });
A('husb', 'idle', T_JEAL - 0.2, T_JEAL + 0.05, { x: [1050, 1050], y: [GY, GY], scale: 0.9, flip: -1 });
A('husb', 'raise-hand-shadow', T_JEAL + 0.05, T_SLIT + 0.8, {});
A('husb', 'smirk', T_SLIT + 0.8, T_HUSB + 1.4, { face: 1 });
A('husb', 'walk-away', T_HUSB + 1.5, T_OTH + 0.1, { x: [1050, 1900], y: [GY, GY], flip: 1, speed: 0.55 });
// clinic: she lies on the mat, the doctor leans over (oiled hair sheen)
A('kim', 'lie', T_OTH, T_EITH, { x: [120, 120], y: [GY, GY], scale: 0.9, flip: 1, cover: 0 });
A('doc', 'idle', T_OTH - 0.1, T_OTH + 0.4, { x: [640, 640], y: [GY, GY], scale: 0.88, flip: -1 });
A('doc', 'lean-over', T_OTH + 0.4, SW('Others say', 'and') + 0.2, {});
A('doc', 'scoop', SW('Others say', 'and') + 0.2, T_EITH, { sheen: 1 });
A('doc', 'lean-over', T_EITH, M(60), { sheen: 1 });
// modern Kuchisake in the mist smells pomade
A('kuchi', 'stand-wait', T_EITH, SW('Either way', 'hates') - 0.1, { x: [KX, KX], y: [GY, GY], scale: KS, flip: 1, mask: 1, scissors: 0, blur: 0, dim: 1, sil: 0, alpha: [1, 1] });
A('kuchi', 'sniff-recoil', SW('Either way', 'hates') - 0.1, T_JAP, { mask: 1, scissors: 0, blur: 0, dim: 1, sil: 0, alpha: [1, 1] });
// ================================================================ 1979
A('stud1', 'idle', T_JAP, T_JAN, { x: [1220, 1220], y: [GY, GY], scale: 0.5, flip: -1 });
A('stud2', 'idle', T_JAP, T_JAN, { x: [1310, 1310], y: [GY, GY], scale: 0.5, flip: -1 });
A('stud1', 'whisper', T_CH, T_CH + 1.45, { x: [900, 900], y: [GY, GY], scale: 0.85, flip: -1 });
A('stud2', 'huddle', T_CH, T_CH + 1.45, { x: [800, 800], y: [GY, GY], scale: 0.85, flip: 1 });
A('stud1', 'whisper', T_CH + 1.45, T_CH + 2.6, { x: [700, 700], y: [GY, GY], scale: 0.8, flip: -1 });
A('stud2', 'huddle', T_CH + 1.45, T_CH + 2.6, { x: [610, 610], y: [GY, GY], scale: 0.8, flip: 1 });
A('stud1', 'huddle', T_CH + 2.6, T_SUM + 1.2, { x: [700, 700], y: [GY, GY], scale: 0.8, flip: -1 });
A('stud2', 'look-door', T_CH + 2.6, T_SUM + 1.2, { x: [610, 610], y: [GY, GY], scale: 0.8, flip: -1 });
A('kuchi', 'stand-wait', T_CH + 1.4, T_CH + 2.6, { x: [150, 150], y: [GY, GY], scale: 0.8, flip: 1, mask: 1, scissors: 0, blur: 4, dim: 0.5, sil: 0.6, alpha: [1, 1] });
A('kuchi', 'stand-wait', T_CH + 2.6, T_SUM - 0.3, { x: [-330, -330], y: [GY, GY], scale: 0.72, flip: 1, mask: 1, scissors: 0, blur: 3.2, dim: 0.5, sil: 0.5, alpha: [1, 1] });
A('kuchi', 'stand-wait', T_NEV - 0.05, T_NEV + 0.8, { x: [520, 520], y: [GY, GY], scale: 0.95, flip: 1, mask: 1, scissors: 0, blur: 2.6, dim: 0.65, sil: 0.3, alpha: [0, 0.9] });
A('kuchi', 'stand-wait', T_NEV + 0.8, T_AUT + 0.2, { x: [520, 520], y: [GY, GY], scale: 0.95, flip: 1, mask: 1, scissors: 0, blur: 2.6, dim: 0.65, sil: 0.3, alpha: [0.9, 0] });
// ================================================================ KENJI intro (station -> izakaya)
A('kenji', 'walk', T_AUT, T_AUT + 1.0, { x: [1150, 900], y: [GY, GY], scale: 0.62, flip: -1, speed: 0.9, wet: 0.35, umbrella: 1, case: 1 });
A('kenji', 'idle', T_AUT + 1.0, K1 + 0.3, { x: [130, 130], y: [GY, GY], scale: DS, flip: -1, wet: 0.35, umbrella: 1, case: 1, smile: 0.6 });
A('kenji', 'laugh', K1 + 0.3, T_NIGHT - 0.0, { wet: 0.35, umbrella: 1, case: 1 });
A('kenji', 'idle', T_NIGHT, T.earlier - 0.1, { x: [1560, 1560], y: [GY, GY], flip: -1, wet: 0.35, umbrella: 1, case: 1, fear: 0.1 });
A('kuchi', 'stand-wait', T_NIGHT, T_NIGHT + 2.7, { x: [940, 940], y: [GY, GY], scale: KS, flip: 1, clipRect: [940, -500, 700, 2200], blur: 3.2, dim: 0.5, sil: 0.4, mask: 1, scissors: 0, alpha: [1, 1] });
A('barkeep', 'wipe', T.earlier - 0.1, T.warned - 0.15, { x: [150, 150], y: [GY, GY], flip: 1, glass: 1, cloth: 1 });
A('barkeep', 'lean-warn', T.warned - 0.15, T.say1, { voice: 'narr' });
A('barkeep', 'talk', T.say1, T_DOCS + 0.2, { voice: 'narr' });
A('kenji', 'idle', T.earlier - 0.1, T_DOCS - 0.1, { x: [820, 820], y: [GY, GY], scale: DS, flip: -1, wet: 0.2, case: 1, umbrella: 0, smile: 0.5 });
A('kenji', 'laugh', T.three, T.times + 0.4, { wet: 0.2, case: 1 });
A('kenji', 'idle', T_DOCS - 0.1, SW('It was the doctor', 'he') + 0.5, { wet: 0.2, case: 1, umbrella: 0, smile: 0.5 });
A('kenji', 'idle', SW('It was the doctor', 'he') + 0.5, T.then1 - 0.15, { wet: 0.2, case: 1, umbrella: 0, pose: { smile: 0, fear: 0.45, brow: 0.3, head: -3 } });
// ================================================================ underpass (v3 tail, times mapped)
A('kenji', 'walk', M(22.2), M(23.9), { x: [1050, 880], y: [GY, GY], scale: DS, flip: -1, speed: 0.9, wet: 0.5, case: 1, umbrella: 1 });
A('kuchi', 'stand-wait', M(22.2), M(23.9), { x: [290, 290], y: [GY - 36, GY - 36], scale: 0.52, flip: 1, clipRect: [-5000, -5000, 12000, 12000], blur: 2.8, dim: 0.5, sil: 0.45, mask: 1, scissors: 0, alpha: [1, 1] });
A('kenji', 'freeze', M(23.9), T.am + 1.3, { x: [DX, DX], y: [GY, GY], scale: DS, flip: -1, wet: 0.5, case: 1, umbrella: 1, fear: 0.7 });
A('kuchi', 'walk', M(23.9), M(25.1), { x: [70, KX], y: [GY, GY], scale: KS, flip: 1, alpha: [0.5, 1], speed: 0.7, mask: 1, scissors: 0, blur: 0, dim: 1, sil: 0 });
A('kuchi', 'ask', T.am - 0.1, T.am + 1.3, { mask: 1, scissors: 0, blur: 0, dim: 1, sil: 0 });
A('kuchi', 'stand-wait', T.am + 1.3, M(29.7), { mask: 1, scissors: 0 });
A('kenji', 'freeze', T.am + 1.3, M(29.0), { fear: 1, wet: 0.5, case: 1, umbrella: 1 });
A('kenji', 'idle', M(29.0), M(29.5), { x: [DX, DX + 50], fear: 0.9, wet: 0.5, case: 1, umbrella: 1 });
A('kenji', 'freeze', M(29.5), T.kenji2 - 0.2, { fear: 1, wet: 0.5, case: 1, umbrella: 1 });
A('kuchi', 'unmask', M(29.7), M(33.0), { x: [KX, KX], y: [GY, GY], scale: KS, flip: 1 });
A('kuchi', 'talk', T.even, T.even + 1.1, { voice: 'kuchi', mask: 0, scissors: 0, pose: { smile: 1, eyeGlow: 1.2, aura: 1 } });
A('kuchi', 'jerk', T.even + 1.1, T.even + 2.3, { mask: 0, scissors: 0 }); A('kuchi', 'twitch', T.even + 2.3, T.kenji2 + 0.8, { mask: 0, scissors: 0 });   // jerk 1/3 (v5: only 3 deliberate snaps)
A('kenji', 'run', T.kenji2 - 0.2, M(38.9), { x: [DX, 1900], y: [GY, GY], flip: 1, speed: 1.9, wet: 0.7, case: 0, umbrella: 0, fear: 1 });
A('kuchi', 'stand-wait', T.kenji2 + 0.8, M(38.1), { x: [KX, KX], mask: 0, scissors: 0, pose: { head: 10, eyeGlow: 1, smile: 1, aura: 1 } });
A('kuchi', 'stand-wait', M(38.1), M(38.9), { x: [700, 700], y: [GY - 30, GY - 30], scale: 0.5, alpha: [1, 0], blur: 3, dim: 0.5, sil: 0.5, mask: 0, scissors: 0 });
A('kuchi', 'jerk', M(38.9), M(38.9) + 1.0, { x: [KX, KX], y: [GY, GY], scale: KS, alpha: [1, 1], blur: 0, dim: 1, sil: 0, mask: 0, scissors: 0 }); A('kuchi', 'twitch', M(38.9) + 1.0, T.fast, { mask: 0, scissors: 0 });   // jerk 2/3 (pops into view)
A('kenji', 'run', M(38.9), M(39.9), { x: [1560, 820], y: [GY, GY], scale: DS, flip: -1, speed: 2.0, wet: 0.7, fear: 1 });
A('kenji', 'freeze', M(39.9), M(41.5), { x: [820, 790], fear: 1, wet: 0.7 });
A('kuchi', 'stand-wait', T.fast, T.then2 + 0.3, { mask: 0, scissors: 0, pose: { head: 80, hx: 10, eyeGlow: 1.3, smile: 1, aura: 1 } });
FX('dust', M(39.85), { x: 820, y: GY - 6, n: 18, r: 80 });
A('kenji', 'freeze', M(41.5), M(42.9), { x: [DX, DX], fear: 1, wet: 0.7 });
A('kuchi', 'twitch', T.then2 + 0.3, M(45.4), { mask: 0, scissors: 0 });
[[500, 0.5, 42.9], [440, 0.6, 43.2], [380, 0.72, 43.55], [320, 0.86, 43.85]].forEach(([x, sc, t]) => A('kuchi', 'stand-wait', M(t), M(t + 0.31), { x: [x, x], y: [GY - 20 * (1 - sc), GY - 20 * (1 - sc)], scale: sc, flip: 1, alpha: [1, 1], blur: 3 * (1 - sc) + 1, dim: 0.5 + 0.3 * sc, sil: 0.35, mask: 0, scissors: 0, pose: { head: 12, eyeGlow: 1.2, smile: 1, aura: 1 } }));
A('kuchi', 'stand-wait', M(44.15), M(45.4), { x: [KX, KX], y: [GY, GY], scale: KS, blur: 0, dim: 1, sil: 0, mask: 0, scissors: 0, pose: { head: 14, eyeGlow: 1.3, smile: 1, aura: 1 } });
A('kenji', 'freeze', M(44.1), M(47.0), { x: [DX, DX], y: [GY, GY], fear: 1, wet: 0.8 });
A('kuchi', 'twitch', T.sleeve - 0.3, T.sleeve + 0.2, { mask: 0, scissors: 0 });
A('kuchi', 'twitch', T.sleeve + 0.2, T.p1 - 0.3, { mask: 0, scissors: 1 });
A('kenji', 'freeze', M(47.0), T.p1 - 0.6, { x: [DX, DX + 30], fear: 1, wet: 0.8 });
A('kuchi', 'walk', T.p1 - 0.3, FLINCH, { x: [KX, 400], speed: 0.4, mask: 0, scissors: 1 });
A('kenji', 'shout', T.p1 - 0.6, FLINCH + 0.3, { wet: 0.8, voice: 'kenji', fear: 0.5 });
A('kuchi', 'jerk', FLINCH, FLINCH + 1.0, { x: [400, 300], mask: 0, scissors: 0, blur: 0, per: 0.5 }); A('kuchi', 'twitch', FLINCH + 1.0, FLINCH + 1.6, { x: [300, 200], mask: 0, scissors: 0, blur: 0 });   // jerk 3/3 (the flinch)
A('kenji', 'run', FLINCH + 1.0, T.he + 0.1, { x: [DX + 40, 1500], y: [GY, GY], flip: 1, speed: 2.2, wet: 0.9, fear: 1 });
// Kuchisake staggers visibly (less blur, brighter, bigger) while Kenji runs out into the rain  [fix Cổng 3 v3 #3]
A('kuchi', 'twitch', FLINCH + 1.6, T.he, { x: [470, 380], mask: 0, scissors: 0, blur: 1.2, dim: 0.85, sil: 0.12, scale: 0.9, y: [GY, GY], alpha: [1, 1] });
// ---- apartment
A('kenji', 'run', T.he, T.he + 1.3, { x: [-250, 900], y: [GY, GY], scale: 0.8, flip: 1, speed: 1.6, wet: 1, fear: 0.2, case: 0, umbrella: 0 });
A('kenji', 'idle', T.he + 1.3, T.he + 2.2, { x: [1625, 1625], y: [GY, GY], scale: DS, flip: -1, wet: 1, fear: 0, smile: 0.4, head: -4 });
A('kenji', 'walk', T.he + 2.2, T.he + 2.9, { x: [1560, 1100], y: [GY, GY], flip: -1, wet: 1, speed: 0.6 });
A('kenji', 'idle', T.he + 2.9, T.safe - 0.1, { x: [1100, 1100], flip: -1, wet: 1, fear: 0, smile: 0.7, head: -3 });
// "Safe.": relieved exhale (pose override beats the action's own smile)  [fix Cổng 3 v3 #4]
A('kenji', 'idle', T.safe - 0.1, T.safe + 0.45, { x: [1100, 1100], flip: -1, wet: 1, fear: 0, pose: { smile: 0.9, mouth: 0.35, brow: -0.3, head: -7, bodyRot: -4, sy: 0.985, eye: 0.6 } });
A('kenji', 'idle', T.safe + 0.45, DUR, { x: [1100, 1100], flip: -1, wet: 1, fear: 0, pose: { smile: 0.55, brow: -0.1, head: -3 } });
A('wife', 'cook', T.he + 1.6, T.wearing - 0.5, { x: [540, 540], y: [GY, GY], scale: 0.95, flip: 1, pose: { mask: 0 } });
A('wife', 'cook', T.wearing - 0.5, M(62.4), { pose: { mask: 1, eyeDark: 1 } });
A('wife', 'turn', M(62.4), M(63.9), { mask: 1, eyeDark: 1 });
A('wife', 'idle', M(63.9), M(64.5), { mask: 1, eyeDark: 1, back: 0, pose: { head: 3 } });
A('wife', 'talk', M(64.5), DUR, { voice: 'wife', mask: 1, eyeDark: 1, pose: { head: 18, brow: 0.8 } });

// ================================================================ SHOTS
// ---- hook (underpass)
S(0, 'ecu', { scene: UP, actor: 'kuchi', at: 'mouth', zoom: 2.7, push: 1.4, hand: 2 });
S(1.5, 'low', { actor: 'kuchi', x: 520, zoom: 1.0, ground: 0.86, dutch: 4, dutchTo: 1, hand: 2, ...whip(-1, 0.25) });
S(2.6, 'ecu', { actor: 'kuchi', at: 'eye', zoom: 3.8, hand: 3 });
// ---- Edo origin
S(T_EDO, 'wide', { scene: EDO, cx: 380, cy: 800, zoom: 0.74, push: 1.12, pan: [70, -6] });                                         // #4
S(5.3, 'follow', { actor: 'kim', dx: 70, dy: -270, zoom: 1.25, push: 1.18, pan: [-60, 10] });                                      // #5 walk past lanterns
S(6.4, 'cu', { actor: 'kim', fill: 0.78, push: 1.16, dutch: -2, hand: 1 });                                                        // #6 mirror, gentle face
S(T_JEAL, 'low', { x: 690, zoom: 0.86, ground: 0.86, dutch: 4, dutchTo: 1, push: 1.14, ...whip(1, 0.22) });                          // #7 husband's shadow
S(T_SLIT - 0.05, 'ecu', { actor: 'kim', at: 'eye', zoom: 4.2, push: 1.25, hand: 2 });                                              // #8 knife glint in her eye
S(T_SLIT + 0.8, 'insert', { cx: 330, cy: 800, zoom: 2.0, push: 1.12, pan: [20, -6] });                       // #9 blade + sleeve over mouth
S(T_SNEER + 0.2, 'follow', { actor: 'kim', dx: -10, dy: -170, zoom: 1.15, push: 1.12 });                                           // #10 kneel
S(T_HUSB, 'cu', { actor: 'husb', fill: 0.85, dutch: -3, push: 1.1, slow: 0.8, cap: 'top' });                                                   // #11 husband's cold face
S(T_HUSB + 1.6, 'low', { x: 900, zoom: 0.88, ground: 0.85, push: 1.12, pan: [-50, 8] });                                           // husband walks away
// ---- clinic
S(T_OTH, 'wide', { scene: CLN, cx: 420, cy: 830, zoom: 0.9, dutch: 3, dutchTo: 1, push: 1.14, ...whip(-1, 0.25) });                    // #12
S(SW('Others say', 'and', 1) - 0.05, 'insert', { cx: 1170, cy: 1030, zoom: 2.4, push: 1.18, pan: [20, -10] });                        // #13 pomade jar
S(SW('Others say', 'hair') - 0.2, 'ecu', { actor: 'kim', at: 'eye', zoom: 3.4, dutch: -84, push: 1.12 });                              // #14 her eyes (frame rolled so the lying face reads upright)
S(SW('Others say', 'pomade') - 0.1, 'cu', { actor: 'doc', fill: 0.95, dutch: 4, dutchTo: 2, push: 1.15 });                          // #15 oiled hair
S(T_EITH, 'follow', { scene: MIST, actor: 'kuchi', dx: 30, dy: -330, zoom: 1.15, push: 1.15, pan: [-50, 8] });                        // #16 modern, sniff
S(SW('Either way', 'smell') - 0.3, 'ecu', { actor: 'kuchi', at: 'eye', zoom: 3.4, push: 1.25, dutch: 3 });                           // #17
FX('glint', SW('Either way', 'smell') + 0.1, { actor: 'kuchi', at: 'eye', color: '#ff5a3a', r: 80, dur: 0.5 });
// ---- 1979
S(T_JAP, 'wide', { scene: GS, cx: 640, cy: 820, zoom: 0.84, push: 1.1, pan: [50, -8] });                                              // #18
S(T_JAN, 'insert', { scene: CL, cx: 1550, cy: 930, zoom: 2.2, push: 1.15, pan: [-24, 12] });                                          // #19 newspaper + 1月
S(T_CH, 'cu', { scene: SY, actor: 'stud1', fill: 0.95, push: 1.14, dutch: -2 });                                                       // #20 whisper
S(T_CH + 1.4, 'follow', { actor: 'stud1', dx: -300, dy: -240, zoom: 0.95, push: 1.1, pan: [40, -6] });                                // #21 yard, tall shadow behind the gate
S(T_CH + 2.6, 'wide', { scene: CL, cx: 250, cy: 800, zoom: 0.9, push: 1.1, pan: [30, -5] });                                          // #22 through the dark door
S(T_SUM - 0.35, 'cu', { actor: 'stud2', fill: 0.95, push: 1.18, hand: 2 });                                                           // #23 eyes look at the door
S(T_SUM + 1.1, 'low', { scene: SG, x: 560, zoom: 1.0, ground: 0.88, push: 1.12, pan: [40, -10] });                                    // #24 empty gate, summer
S(T_NEV - 0.05, 'ecu', { scene: CL, actor: 'kuchi', at: 'eye', zoom: 3.2, push: 1.12, hand: 1 });                                      // #25 reflection in the glass
FX('glint', T_NEV + 0.5, { actor: 'kuchi', at: 'eye', color: '#ff3a2a', r: 70, dur: 0.6 });
// ---- Kenji intro
S(T_AUT, 'wide', { scene: ST, cx: 520, cy: 800, zoom: 0.8, push: 1.2, pan: [-70, 40] });                                              // #26
S(T_AUT + 1.0, 'follow', { actor: 'kenji', dx: 20, dy: -250, zoom: 1.3, push: 1.2, pan: [-50, 8] });                                    // #27
S(K1 + 0.3, 'cu', { actor: 'kenji', fill: 0.78, dutch: -2, push: 1.22 });                                                              // #28 laugh
S(T_NIGHT, 'wide', { cx: 1180, cy: 880, zoom: 0.82, push: 1.14, pan: [60, -10] });                                                     // #29 pillar, Kuchisake behind
S(T_CLOCK - 0.05, 'insert', { cx: 1110, cy: 640, zoom: 2.3, push: 1.25, pan: [-24, 14] });                                              // #30 clock
S(T.earlier - 0.1, 'wide', { scene: IZ, cx: 560, cy: 800, zoom: 1.0, push: 1.2, pan: [60, 10] });                                       // #31
S(T.if_ - 0.1, 'ecu', { actor: 'barkeep', at: 'mouth', zoom: 4.0, push: 1.25 });                                                       // #32
S(T.three - 0.05, 'cu', { actor: 'kenji', fill: 0.8, push: 1.2, hand: 2 });                                                            // #33
S(T_DOCS, 'insert', { cx: 300, cy: 850, zoom: 2.5, push: 1.15, pan: [14, -6] });                                                       // #34 jar on the bar
S(T_DOCS + 0.75, 'ecu', { actor: 'barkeep', at: 'eye', zoom: 4.2, push: 1.2 });                                // #35
S(SW('It was the doctor', 'said') + 0.0, 'cu', { scene: CLN, actor: 'doc', fill: 0.95, hand: 0, push: 1.05, pan: [4, 0] });             // 3-frame flash of the doctor
S(SW('It was the doctor', 'said') + 0.1, 'ecu', { scene: IZ, actor: 'barkeep', at: 'eye', zoom: 4.2, push: 1.2 });
S(SW('It was the doctor', 'still') - 0.15, 'cu', { actor: 'kenji', fill: 0.85, push: 1.2, hand: 1 });                                  // #36 smile dies
// ---- tunnel (v3 shots, times mapped)
S(M(22.2), 'wide', { scene: UP, cx: 560, cy: 880, zoom: 1.0, push: 1.2, pan: [-60, 0] });
S(M(23.95), 'low', { x: 560, zoom: 0.95, ground: 0.85, dutch: 3, dutchTo: 1, pan: [40, -20] });
S(T.am - 0.1, 'cu', { actor: 'kuchi', fill: 0.85, dutch: 5, hand: 2 });
S(M(27.4), 'ecu', { actor: 'kenji', at: 'eye', zoom: 3.8, hand: 3 });
S(M(29.0), 'versus', { a: 'kuchi', b: 'kenji', zoom: 1.05, cy: 880, pan: [50, 0] });
S(M(30.55), 'ecu', { actor: 'kuchi', at: 'mouth', zoom: 3.4, slow: 0.6, push: 1.3 });
S(T.mask2 + 0.0, 'cu', { actor: 'kuchi', fill: 0.88, dutch: 8, slow: 0.7, hand: 3 });
S(M(34.2), 'ecu', { actor: 'kenji', at: 'mouth', zoom: 3.8, hand: 3 });
S(T.kenji2 - 0.2, 'wide', { cx: 900, cy: 900, zoom: 0.95, push: 1.2, ...whip(1) });
S(M(38.1), 'follow', { actor: 'kenji', dx: 180, dy: -190, zoom: 1.2, dutch: -3, push: 1.2, ...whip(1, 0.15) });
S(M(38.9), 'versus', { a: 'kuchi', b: 'kenji', zoom: 0.95, cy: 880, dutch: 4, pan: [-50, 20], ...whip(-1) });
S(M(40.55), 'low', { actor: 'kuchi', dx: 200, zoom: 1.5, ground: 0.88, dutch: 8, dutchTo: 4, hand: 3 });
S(M(41.7), 'wide', { cx: 540, cy: 880, zoom: 0.95, push: 1.18, pan: [-55, 10] });
S(M(42.9), 'low', { x: 420, zoom: 1.35, ground: 0.8, push: 1.3, pan: [-40, 0], hand: 5, dutch: -3 });
S(M(44.1), 'cu', { actor: 'kenji', fill: 0.85, push: 1.2, hand: 3 });
S(T.and_, 'follow', { actor: 'kuchi', dx: 200, dy: -300, zoom: 1.6, push: 1.2 });
S(M(46.35), 'ecu', { actor: 'kuchi', at: 'tip', zoom: 4.4, push: 1.25, pan: [30, -10] });
S(M(47.2), 'high', { actor: 'kenji', zoom: 1.3, ground: 0.5, push: 1.2, pan: [-40, 20], dutch: -3 });
// ---- turning point
S(T.corn - 0.05, 'cu', { actor: 'kenji', fill: 0.85, dy: 40, dutch: -5, hand: 4, push: 1.2 });
const TOLD = T.p1 - 0.5;
S(TOLD, 'insert', { scene: IZ, cx: 150, cy: 560, zoom: 2.2, ghost: 1, hand: 0, push: 1.05, pan: [4, 0] });                                // 3 frames: old man says "pomade"
S(TOLD + 0.1, 'ecu', { scene: CLN, actor: 'doc', at: 'head', zoom: 2.4, hand: 0, push: 1.05, pan: [4, 0] });                            // 3 frames: the doctor
S(TOLD + 0.2, 'cu', { scene: UP, actor: 'kenji', fill: 0.95, dx: -60, dy: 45, push: 1.18, pan: [-10, 4] });                                                      // pomade 1
S(M(52.2), 'ecu', { actor: 'kenji', at: 'mouth', zoom: 3.8, push: 1.3, dutch: 3 });
S(M(53.45), 'cu', { actor: 'kenji', fill: 1.3, dy: 25, push: 1.35, pan: [10, 4] });
S(FLINCH - 0.07, 'insert', { scene: CLN, cx: 640, cy: 560, zoom: 2.2, hand: 0, push: 1.05, pan: [4, 0] });                               // 2 frames: doctor in her eye
S(FLINCH, 'ecu', { scene: UP, actor: 'kuchi', at: 'eye', zoom: 3.2, push: 1.3, slow: 0.45, dutch: 6, hand: 2, crash: { at: FLINCH + 0.18, dur: 0.14, k: 1.5 } });
S(FLINCH + 1.0, 'cu', { actor: 'kuchi', fill: 0.9, dutch: -5, slow: 0.7, push: 1.25 });
S(T.she + 0.9 + 0.55, 'insert', { scene: ST, cx: 700, cy: 880, zoom: 0.92, push: 1.12, pan: [70, 6], slow: 0.7, ...whip(1) });                 // Kenji runs out, Kuchisake staggers in the frame
// ---- cú lửng
S(T.he - 0.05 + 0.0, 'wide', { scene: NT, cx: 600, cy: 820, zoom: 0.8, push: 1.15, pan: [60, 0] });
S(T.he + 1.25, 'follow', { scene: AK, actor: 'kenji', dx: -20, dy: -240, zoom: 1.3, push: 1.18, pan: [-60, 0] });
S(T.he + 2.15, 'wide', { cx: 840, cy: 800, zoom: 1.1, push: 0.88, pan: [-60, 10] });
S(T.safe - 0.03, 'cu', { actor: 'kenji', fill: 0.8, push: 1.2, hand: 1 });
S(T.but2 - 0.1, 'ecu', { actor: 'wife', at: 'head', zoom: 3.0, push: 1.2, pan: [10, -8], hand: 0.8 });
S(M(62.4), 'cu', { actor: 'wife', fill: 0.85, dutch: 6, push: 1.25, pan: [8, -4], hand: 1 });
S(M(65.0), 'ecu', { actor: 'wife', at: 'eye', zoom: 4.2, push: 1.12, pan: [-8, 3], hand: 0.6 });
S(M(66.9), 'cu', { actor: 'wife', fill: 0.95, push: 1.06, pan: [4, -2], hand: 0.5 });

// ================================================================ effects
TX(0.15, 2.55, 'ANSWER WRONG.\nSHE KEEPS YOUR FACE.', 540, 330, 84, { anim: 'slam', shadow: '#7a0a18', shadowDx: 6, shadowDy: 8, color: '#f6f0ea' });
tl.glitch.push([HOOKEND - 0.3, HOOKEND + 0.2]); FL(HOOKEND - 0.1, 0.14, 0.85); FX('glint', 0.45, { actor: 'kuchi', at: 'eye', color: '#ffffff', r: 90, dur: 0.5 });
FL(0.55, 0.1, 0.6); SH(0.5, 0.4, 6); SH(1.5, 0.5, 8);
// Edo: blade flash, soft shakes
FL(T_SLIT - 0.02, 0.07, 0.7, '#fff0d0'); SH(T_SLIT, 0.3, 4); FX('glint', T_SLIT + 0.0, { actor: 'kim', at: 'eye', color: '#ffffff', r: 100, dur: 0.1 });
FL(T_SLIT + 0.8, 0.06, 0.4); SH(T_SLIT + 0.8, 0.25, 3);
FX('dust', T_OTH + 0.6, { x: 640, y: 900, n: 8, r: 60 });
tl.freeze.push({ t0: T_HUSB - 0.02, dur: 0.07 });
// plate + stingers
TX(M(24.15), M(25.6), 'KUCHISAKE-ONNA', 540, 300, 84, { anim: 'slam', shadow: '#5a0a18', bg: { fill: '#0a0610', stroke: '#d6281c', sw: 6 } });
TX(M(24.4), M(25.6), 'THE SLIT-MOUTHED WOMAN', 540, 390, 36, { anim: 'pop', color: '#f0c8cc' });
FL(CUES.appear, 0.08, 0.5); FL(T.am, 0.1, 0.5); FL(T.even, 0.12, 0.9); SH(T.even, 0.5, 14);
FL(M(38.95), 0.1, 0.6); SH(M(38.95), 0.4, 8); FX('speed', T.kenji2, { x: 900, y: 900, n: 14 });
FX('glint', T.shears, { actor: 'kuchi', at: 'tip', color: '#ffffff', r: 140, dur: 0.5 }); FL(T.shears, 0.1, 0.7); SH(T.shears, 0.3, 6);
// turning point: old man + doctor flashes, hold 3 frames, flinch
FL(TOLD, 0.1, 0.5, '#ffe0a0'); FL(TOLD + 0.1, 0.1, 0.5, '#ffd890');
tl.freeze.push({ t0: FLINCH - 0.12, dur: 0.1 });
FL(FLINCH, 0.16, 1); SH(FLINCH, 0.7, 20); FX('impact', FLINCH + 0.04, { x: 300, y: 700, r: 160 });
FL(FLINCH + 1.2, 0.08, 0.4);
SH(CUES.mom_reveal_stinger, 0.4, 3);
// Edo/jar vapor and doctor flash in the old man's eye (izakaya): short flashes
FL(SW('It was the doctor', 'said'), 0.1, 0.45, '#ffd890');
// tints / mood
tl.tints.push({ t0: T.but2 - 0.1 + 0.15, t1: DUR, a: 0.08, color: '#0a2a44', fadeIn: 0.4, fadeOut: 0.2 });
tl.tints.push({ t0: T_EDO, t1: T_JAP - 0.1, a: 0.07, color: '#5a1a10', fadeIn: 0.5, fadeOut: 0.3 });
tl.tints.push({ t0: T_JAP, t1: T_AUT - 0.1, a: 0.06, color: '#6a5a20', fadeIn: 0.4, fadeOut: 0.3 });
tl.cinema.push([0, HOOKEND], [T_EDO, T_JAP - 0.1], [M(22.2), M(57.4)], [T.but2 - 0.1, DUR]);
tl.embers.push([T_EDO, T_OTH - 0.1, '#ffb070'], [T_OTH, T_JAP - 0.1, '#ffd890'], [T_JAP, T_AUT - 0.1, '#ffd8a0'], [T_AUT, T.earlier - 0.2, '#9ab0c8'], [T.earlier - 0.1, M(22.0), '#ffd8a0'], [M(22.2), M(57.4), '#c8c8e8'], [M(57.4), T.but2 - 0.1, '#ffd8a0'], [T.but2 - 0.1, DUR, '#9ad0e8']);
// CTA on a dark plate so it reads clearly  [fix Cổng 3 v3 #2]
TX(T.what - 0.05, DUR - 0.2, 'WHAT WOULD YOU ANSWER?\nCOMMENT.', 540, 290, 58, { anim: 'blink', color: '#ffffff', shadow: '#000', bg: { fill: '#0a0610', stroke: '#d6281c', sw: 5 } });

// ---------------------------------------------------------------- finish
tl.shots = SHOTS.sort((a, b) => a.t - b.t);
const CLOSE = new Set(['cu', 'ecu', 'reaction']);
let warn = 0;
for (let i = 1; i < tl.shots.length; i++) { const a = tl.shots[i - 1], b = tl.shots[i]; if (a.type === b.type) { console.log('WARN adjacent same type', a.type, a.t.toFixed(2), b.t.toFixed(2)); warn++; } if (b.t - a.t < 0.4) console.log('note short shot', a.t.toFixed(2), (b.t - a.t).toFixed(2)); }
tl.shake.sort((a, b) => a.t0 - b.t0);
const nClose = tl.shots.filter((s) => CLOSE.has(s.type)).length;
fs.writeFileSync(path.join(__dirname, 'timeline.json'), JSON.stringify(tl));
console.log(`wrote timeline.json: ${tl.shots.length} shots (${nClose} close = ${(100 * nClose / tl.shots.length).toFixed(0)}%), ${tl.cues.length} cues, duration ${DUR}, warnings ${warn}`);
