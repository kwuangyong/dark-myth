// kuchisake-onna timeline. Every cut / cue is anchored to a word in audio/words.json (re-run after the audio changes).
//   node episodes/kuchisake-onna/anim/make_timeline.js  -> anim/timeline.json
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const AU = path.join(__dirname, '../audio');
const words = JSON.parse(fs.readFileSync(path.join(AU, 'words.json'), 'utf8'));
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']/g, '');
const find = (w, n = 1) => { let k = 0; for (const x of words) if (norm(x.word) === norm(w) && ++k === n) return x; throw new Error('no word ' + w + ' #' + n); };
const W = (w, n = 1, off = 0) => Math.round((find(w, n).start + off) * 1000) / 1000, WE = (w, n = 1, off = 0) => find(w, n).end + off;
let DUR = 0; try { DUR = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${AU}/mix-test.mp3"`).toString()); } catch (e) { DUR = words[words.length - 1].end + 2.5; }
DUR = Math.round(DUR * 100) / 100;

const tl = { fps: 30, duration: DUR, sides: { left: 'kuchi', right: 'kid' }, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [], cues: [], shots: [], shake: [], flash: [], fx: [], text: [], glitch: [], cinema: [], embers: [], props: [], tints: [], black: [], freeze: [], slow: [], domains: {}, actors: {}, voices: {} };
const spk = (n) => words.filter((w) => w.speaker === n).map((w) => [w.start, w.end]);
tl.voices = { kuchi: { words: spk('kuchi') }, kid: { words: spk('kid') }, mom: { words: spk('mom') } };
const A = (actor, action, t0, t1, params) => tl.cues.push({ actor, action, t0, t1, params: params || {} });
let PUSHK = 0;
const SHOTS = [];
const S = (t, type, o) => { o = Object.assign({}, o || {}); if (!o.push) o.push = type === 'ecu' ? 1.2 : 1.12; if (!o.pan) { PUSHK++; o.pan = [PUSHK % 2 ? 26 : -26, PUSHK % 3 ? -8 : 10]; } SHOTS.push(Object.assign({ t, type }, o)); };
const TR = (name, t0, t1, v, ease) => (tl.tracks[name] = tl.tracks[name] || []).push({ t0, t1, v, ease });
const SH = (t0, dur, amp) => tl.shake.push({ t0, dur, amp });
const FL = (t0, dur, amp, color) => tl.flash.push({ t0, dur, amp, color });
const FX = (type, t0, o) => tl.fx.push(Object.assign({ type, t0 }, o || {}));
const TX = (t0, t1, text, x, y, size, o) => tl.text.push(Object.assign({ t0, t1, text, x, y, size, color: '#f2f0ea', anim: 'fade' }, o || {}));
const whip = (dir, dur) => ({ tr: { type: 'whip', dur: dur || 0.2, dir } });

// ---------------------------------------------------------------- domains (3 locations: dusk street / night street / kitchen warm+cold)
tl.domains = {
  dusk: { sky: ['#1f1a48', '#d0788a'], glow: '#ff9a70', floor: ['#2e2840', '#100c18'], motif: 'none', sigil: null, motes: '#ffd0a0', mist: '#d898a8', horizon: 940 },
  night: { sky: ['#03030b', '#17153a'], glow: '#4a3a7a', floor: ['#14121e', '#050409'], motif: 'none', sigil: null, motes: '#8a8ac0', mist: '#6a6aa0', horizon: 940 },
  kitchen: { sky: ['#3a2216', '#7a4a28'], glow: '#ffb860', floor: ['#4a3020', '#1c100a'], motif: 'none', sigil: null, motes: '#ffd8a0', mist: '#ffcf90', horizon: 1000 },
  kitchenC: { sky: ['#0a1620', '#1c3a4c'], glow: '#6aa8c8', floor: ['#16242c', '#06090c'], motif: 'none', sigil: null, motes: '#9ac8e0', mist: '#5a8aa0', horizon: 1000 },
};
// ---------------------------------------------------------------- actors
const GY = 1090, KX = 250, DX = 830, KS = 1.0, DS = 0.7;
const NIGHT = ['domain-night'], ALLK = ['domain-dusk', 'domain-night', 'domain-kitchen', 'domain-kitchenC'];
tl.actors = {
  kuchi: { kind: 'kuchisake', x: KX, y: GY, scale: KS, flip: 1, z: 2, scenes: NIGHT, rim: '#ffd0d4', rimPx: 5 },
  kid: { kind: 'kid', x: DX, y: GY, scale: DS, flip: -1, z: 3, scenes: ALLK },
  kidB: { kind: 'kid', x: -300, y: GY, scale: 0.78, flip: 1, z: 2.6, scenes: ['domain-dusk'] },
  kidC: { kind: 'kid', x: -300, y: GY, scale: 0.72, flip: 1, z: 2.5, scenes: ['domain-dusk'] },
  teacher: { kind: 'mother', x: -300, y: GY, scale: 0.98, flip: 1, z: 2.7, scenes: ['domain-dusk'] },
  gran: { kind: 'mother', variant: 1, x: 330, y: GY, scale: 0.9, flip: 1, z: 2, scenes: ['domain-kitchen'] },
  mom: { kind: 'mother', x: 300, y: GY, scale: 0.98, flip: 1, z: 2, scenes: ['domain-kitchen', 'domain-kitchenC'] },
};
// vis windows: gran only in flashbacks, mom only from the home scene
const tG1 = W("Grandma's", 1, -0.1), tG1e = W('Then', 1, -0.05), tG2 = W("Grandma's", 2, -0.12), tG2e = W('warning', 2, 0.05);
tl.actors.gran.vis = [[tG1, tG1e], [tG2, tG2e]];
tl.actors.mom.vis = [[W('Mom', 1, -0.3), DUR]];

// ---------------------------------------------------------------- key times (from words.json)
const T = {
  japan: W('Japan'), y1979: W('1979'), gifu: W('Gifu'), rumor: W('rumor'), schools: W('schools'), children: W('children'), home1: W('home', 1), that: W('That'), kid1: W('kid', 1), walked: W('walked'),
  gran1: W("Grandma's", 1), if_: W('if'), say1: W('say'), three: W('three'), then1: W('Then', 1), tall: W('tall'), woman2: W('woman', 2), mask1: W('mask', 1), stepped: W('stepped'), fog: W('fog'),
  am: W('Am', 1), pretty: W('pretty', 1), say2: W('Say', 2), you: W('you', 1), say3: W('Say', 3), lowers: W('lowers'), mask2: W('mask', 2), even: W('Even'), now1: W('now', 1), say4: W('Say', 4), makes: W('makes'),
  kid2: W('kid', 2), ran1: W('ran', 1), but: W('but'), already: W('already'), corner: W('corner'), imposs: W('impossibly'), fast: W('fast'), then2: W('Then', 2), dark: W('dark'), one2: W('one', 2), from: W('from'), sleeve: W('sleeve'), pair: W('pair'), shears: W('shears'), gleamed: W('gleamed'),
  corn: W('Cornered'), gran2: W("Grandma's", 2), warn2: W('warning', 2), p1: W('Pomade', 2), p2: W('Pomade', 3), p3: W('Pomade', 4), she: W('She', 5), flinched: W('flinched'), head: W('head'), as_: W('as'), hurt: W('hurt'),
  kid4: W('kid', 4), ran2: W('ran', 2), home2: W('home', 3), mom1: W('Mom', 1), humming: W('humming'), kitchen: W('kitchen'), safe: W('Safe'), but2: W('But', 2), wearing: W('wearing'), mask3: W('mask', 3), am2: W('Am', 2), pretty2: W('pretty', 2), now2: W('now', 2), what: W('What'), comment: W('Comment'),
};
const HOOKEND = T.japan - 0.2;

// ---------------------------------------------------------------- tracks (street lights, flapping paper, home light)
const LX = [70, 480, 890, 1300];
const lamps = [T.dark - 0.05, T.dark + 0.42, T.dark + 0.82, T.dark + 1.22];
LX.forEach((x, i) => { const n = 'L' + i, t = lamps[i]; TR(n, 0, 0.01, 1); TR(n, t - 0.32, t - 0.28, 0.3); TR(n, t - 0.28, t - 0.2, 1); TR(n, t - 0.2, t - 0.16, 0.25); TR(n, t - 0.1, t, 0.9); TR(n, t, t + 0.05, 0); });
TR('home', 0, 0.01, 0); TR('home', T.kid4 - 0.1, T.kid4 + 0.9, 1, 'out');
TR('flap', 0, 0.01, 0); for (let t = T.japan, k = 0; t < T.that; t += 0.37, k++) TR('flap', t, t + 0.37, k % 2 ? 4 : -3, 'inOut');
TR('hook', 0, 0.01, 1);

// ---------------------------------------------------------------- props
const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const wire = (x0, y0, x1, y1, sag, col) => { const top = [], bot = []; for (let i = 0; i <= 12; i++) { const u = i / 12; top.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)]); } for (let i = 12; i >= 0; i--) bot.push([top[i][0], top[i][1] + 4]); return { k: 'poly', pts: top.concat(bot), fill: col }; };
const house = (x, base, w, h, body, roof, wins, wcol) => {
  const s = [{ k: 'poly', pts: R(x, base - h, w, h), fill: body }, { k: 'poly', pts: [[x - 26, base - h + 4], [x + w / 2, base - h - 90], [x + w + 26, base - h + 4]], fill: roof }];
  wins.forEach(([wx, wy, lit]) => { s.push({ k: 'poly', pts: R(x + wx, base - h + wy, 56, 64), fill: lit ? wcol : '#0a0910', op: lit ? 0.95 : 0.6 }); if (lit) s.push({ k: 'glow', cx: x + wx + 28, cy: base - h + wy + 32, r: 90, color: wcol, op: 0.35 }); });
  return s;
};
const poleShapes = (x, base, col) => [{ k: 'poly', pts: R(x - 8, base - 760, 16, 760), fill: col }, { k: 'poly', pts: R(x - 90, base - 740, 180, 12), fill: col }, { k: 'poly', pts: R(x - 70, base - 690, 140, 10), fill: col }];
const wiresFor = (xs, base, col) => { const out = []; for (let i = 0; i + 1 < xs.length; i++) { out.push(wire(xs[i] - 80, base - 734, xs[i + 1] - 80, base - 734, 36, col)); out.push(wire(xs[i] + 80, base - 734, xs[i + 1] + 80, base - 734, 40, col)); out.push(wire(xs[i] - 60, base - 685, xs[i + 1] - 60, base - 685, 30, col)); } return out; };
const PX = [-120, 700, 1520];
// ---- dusk street
{
  const sc = 'domain-dusk', B = 945, shp = [];
  for (let i = 0; i < 9; i++) { const x = -620 + i * 330; shp.push(...house(x, B, 270 + (i % 3) * 30, 230 + (i % 4) * 40, i % 2 ? '#241b38' : '#2c2140', '#171126', [[40, 50, i % 3 !== 1], [150, 50, i % 2 === 0]], '#ffb860')); }
  tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 0.05, scene: sc, shapes: shp });
  const pl = []; PX.forEach((x) => pl.push(...poleShapes(x, B + 60, '#150f20'))); pl.push(...wiresFor(PX, B + 60, '#150f20'));
  tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 0.2, scene: sc, shapes: pl });
  // notice board with the paper (x 760): board, sheet, headline bars, photo block
  tl.props.push({ type: 'shape', x: 760, y: 1050, scale: 1, z: 0.4, scene: sc, shapes: [
    { k: 'poly', pts: R(-12, -270, 24, 270), fill: '#2a1c22' }, { k: 'poly', pts: R(-150, -520, 300, 250), fill: '#4a3228' }, { k: 'poly', pts: R(-138, -508, 276, 226), fill: '#6a4a38' },
    { k: 'poly', pts: R(-112, -492, 210, 196), fill: '#e6e0cc' }, { k: 'poly', pts: R(-100, -480, 186, 34), fill: '#161018' }, { k: 'poly', pts: R(-100, -432, 80, 60), fill: '#6a6674' },
    ...[0, 1, 2, 3, 4].map((i) => ({ k: 'poly', pts: R(-12, -430 + i * 28, 98, 6), fill: '#2a2430', op: 0.8 })), { k: 'poly', pts: R(-100, -366, 70, 6), fill: '#2a2430', op: 0.8 },
    { k: 'poly', pts: R(-100, -330, 60, 26), fill: '#a02030', op: 0.85 },
    { k: 'poly', pts: R(100, -520, 40, 220), fill: '#d8d2bc' }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ k: 'poly', pts: R(106, -508 + i * 34, 28, 4), fill: '#1c1620' })) ] });
  tl.props.push({ type: 'shape', x: 858, y: 560, scale: 1, z: 0.45, scene: sc, rotTrack: 'flap', shapes: [{ k: 'poly', pts: [[0, 0], [-62, 4], [-30, 56]], fill: '#f2ecd8' }, { k: 'poly', pts: [[-20, 6], [-60, 6], [-34, 40]], fill: '#c9c2aa' }] });
}
// ---- night street (4 street lights that go out one by one, vending-machine glow, lit home far right)
{
  const sc = 'domain-night', B = 945, shp = [];
  for (let i = 0; i < 9; i++) { const x = -620 + i * 330; shp.push(...house(x, B, 270 + (i % 3) * 30, 230 + (i % 4) * 40, i % 2 ? '#0f0c1a' : '#120f20', '#09070f', [[40, 50, i === 3 || i === 6], [150, 50, i === 5]], '#e8a850')); }
  tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 0.05, scene: sc, shapes: shp });
  const pl = []; PX.forEach((x) => pl.push(...poleShapes(x, B + 60, '#0a0810'))); pl.push(...wiresFor(PX, B + 60, '#0a0810'));
  tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 0.2, scene: sc, shapes: pl });
  LX.forEach((x, i) => { const n = 'L' + i; tl.props.push({ type: 'shape', x, y: 1030, scale: 1, z: 0.3, scene: sc, shapes: [
    { k: 'poly', pts: R(-7, -520, 14, 520), fill: '#0d0b14' }, { k: 'poly', pts: [[-7, -520], [60, -540], [64, -528], [-7, -504]], fill: '#0d0b14' },
    { k: 'glow', cx: 58, cy: -510, r: 420, color: '#ffd890', op: 0.5, track: n, flick: 0.1 }, { k: 'poly', pts: [[40, -508], [74, -508], [330, 20], [-210, 20]], fill: '#ffe2a0', op: 0.1, track: n }, { k: 'ell', cx: 58, cy: -510, rx: 28, ry: 12, fill: '#fff4cc', track: n }, { k: 'ell', cx: 58, cy: -510, rx: 28, ry: 12, fill: '#2a2430', op: 0.8 }] }); });
  tl.props.push({ type: 'shape', x: 1400, y: 1010, scale: 1, z: 0.35, scene: sc, shapes: [
    { k: 'glow', cx: 0, cy: -150, r: 520, color: '#ffc070', op: 0.7, track: 'home' }, { k: 'poly', pts: R(-190, -330, 380, 330), fill: '#1c1626' }, { k: 'poly', pts: [[-220, -326], [0, -440], [220, -326]], fill: '#0e0a16' },
    { k: 'poly', pts: R(-60, -230, 120, 230), fill: '#ffc070', op: 0.95, track: 'home' }, { k: 'poly', pts: R(-150, -270, 60, 70), fill: '#ffc070', op: 0.8, track: 'home' }, { k: 'poly', pts: R(90, -270, 60, 70), fill: '#ffc070', op: 0.8, track: 'home' }] });
}
// ---- kitchen (warm = flashback + home, cold = the reveal)
const KITCH = (sc, P) => {
  const lampTr = sc === 'domain-kitchenC' ? 'kl' : null;
  tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 0.05, scene: sc, shapes: [
    { k: 'poly', pts: R(-400, 230, 700, 12), fill: P.trim }, { k: 'poly', pts: R(720, 330, 300, 360), fill: P.frame }, { k: 'poly', pts: R(738, 348, 264, 324), fill: P.win }, { k: 'ell', cx: 900, cy: 440, rx: 46, ry: 46, fill: P.moon },
    { k: 'poly', pts: R(868, 348, 8, 324), fill: P.frame }, { k: 'poly', pts: R(738, 500, 264, 8), fill: P.frame },
    { k: 'poly', pts: R(60, 360, 260, 14), fill: P.trim }, ...[0, 1, 2].map((i) => ({ k: 'poly', pts: R(90 + i * 74, 300, 52, 60), fill: P.pot })),
    { k: 'poly', pts: R(380, 420, 150, 190), fill: P.paper, op: 0.9 }, { k: 'poly', pts: R(380, 420, 150, 30), fill: '#a02030', op: 0.85 }, ...[0, 1, 2, 3].map((i) => ({ k: 'poly', pts: R(396, 468 + i * 34, 118, 5), fill: '#3a2a2a', op: 0.6 })),
    { k: 'poly', pts: R(-300, 1010, 900, 90), fill: P.counter }, { k: 'poly', pts: R(-300, 1100, 900, 30), fill: P.counterD }, { k: 'poly', pts: R(60, 940, 130, 74), fill: P.pot }, { k: 'poly', pts: R(40, 930, 170, 14), fill: P.trim },
    { k: 'poly', pts: R(640, 1010, 480, 24), fill: P.table }, { k: 'poly', pts: R(670, 1034, 16, 120), fill: P.tableD }, { k: 'poly', pts: R(1070, 1034, 16, 120), fill: P.tableD },
    { k: 'poly', pts: R(536, -400, 8, 700), fill: '#181012' }, { k: 'poly', pts: [[480, 300], [600, 300], [640, 380], [440, 380]], fill: P.shade },
    { k: 'glow', cx: 540, cy: 400, r: 760, color: P.lamp, op: 0.85, flick: sc === 'domain-kitchenC' ? 0.5 : 0.08, track: lampTr || undefined }, { k: 'ell', cx: 540, cy: 384, rx: 30, ry: 14, fill: '#fff4d0' }] });
};
KITCH('domain-kitchen', { trim: '#2c1810', frame: '#2c1810', win: '#141a3c', moon: '#e6e2c8', pot: '#6a3e26', paper: '#e6dcc0', counter: '#5a3a28', counterD: '#2c1810', table: '#6a4a32', tableD: '#2c1810', shade: '#c88a48', lamp: '#ffb860' });
KITCH('domain-kitchenC', { trim: '#0c1218', frame: '#0c1218', win: '#08182a', moon: '#a0b8c8', pot: '#1c3440', paper: '#8aa0a8', counter: '#243842', counterD: '#0c1218', table: '#2c4450', tableD: '#0c1218', shade: '#486878', lamp: '#78b8d8' });
// kitchenC lamp flickers
TR('kl', 0, 0.01, 1); { let k = 0; for (let t = T.but2 + 0.2; t < DUR; t += 0.27, k++) TR('kl', t, t + 0.12, k % 3 === 0 ? 0.35 : 1); }
// steam from the pot (warm kitchen)
tl.props.push({ type: 'shape', x: 125, y: 930, scale: 1, z: 0.06, scene: 'domain-kitchen', shapes: [{ k: 'glow', cx: 0, cy: -60, r: 130, color: '#ffe8c0', op: 0.35, flick: 0.4 }] });

// ================================================================ ACTORS: cues
// ---- hook (night): the mask drops, scissors rise; kid frozen
A('kuchi', 'unmask', 0, 1.5, { x: [KX, KX], y: [GY, GY], scale: KS, flip: 1, pose: { scissors: 0 } });
A('kuchi', 'raise-scissors', 1.5, HOOKEND, {});
A('kid', 'idle-scared', 0, 1.6, { x: [DX, DX], y: [GY, GY], scale: DS, flip: -1 }); A('kid', 'gasp', 1.6, HOOKEND, {});
// ---- dusk street: kid at the notice board, then the school group walks past, kid trails and ends up alone
A('kid', 'idle-scared', T.japan, T.rumor, { x: [640, 640], y: [GY, GY], scale: DS, flip: 1, pose: { wide: 0.2, brow: 0.2, mouth: 0.1, beam: 0 } });
A('kid', 'look-up', T.rumor, T.schools - 0.2, { pose: { beam: 0 } });
{ const t0 = T.schools - 0.5, t1 = T.that + 0.2;
  A('teacher', 'walk', t0, t1, { x: [-120, 1500], y: [GY, GY], flip: 1, speed: 0.9 }); A('kidB', 'walk', t0, t1, { x: [-260, 1360], y: [GY, GY], flip: 1, speed: 1.6, pose: { beam: 0 } }); A('kidC', 'walk', t0, t1, { x: [-380, 1240], y: [GY, GY], flip: 1, speed: 1.7, pose: { beam: 0 } });
  A('kid', 'walk', T.schools - 0.1, T.that + 0.1, { x: [640, 900], y: [GY, GY], scale: DS, flip: 1, speed: 1.1, pose: { beam: 0 } });
  A('kid', 'walk', T.that + 0.1, T.gran1, { x: [900, 1150], y: [GY, GY], speed: 1.0, pose: { beam: 0 } }); A('kid', 'look-back', T.walked + 0.6, T.gran1, { pose: { beam: 0 } }); }
// ---- kitchen flashback 1
A('gran', 'warn', T.gran1 - 0.1, T.then1, { x: [330, 330], y: [GY, GY], scale: 0.9, flip: 1 });
A('kid', 'idle-scared', T.gran1 - 0.1, T.then1, { x: [790, 790], y: [GY, GY], scale: 0.55, flip: -1, pose: { wide: 0.3, brow: 0.2, mouth: 0.15, beam: 0, shakeX: 0 } });
// ---- night: Kuchisake steps out of the fog
A('kuchi', 'stand-wait', T.then1 - 0.1, T.stepped, { x: [120, 120], y: [GY, GY], scale: KS, flip: 1, alpha: [0.45, 0.8], pose: { mask: 1, scissors: 0 } });
A('kuchi', 'walk', T.stepped, T.stepped + 1.3, { x: [120, KX], y: [GY, GY], alpha: [0.8, 1], speed: 0.7, mask: 1, scissors: 0 });
A('kuchi', 'ask', T.am - 0.1, T.am + 1.3, { mask: 1, scissors: 0 });
A('kuchi', 'stand-wait', T.am + 1.3, T.lowers - 0.4, { mask: 1, scissors: 0 });
A('kuchi', 'unmask', T.lowers - 0.7, T.even, { x: [KX, KX] });
A('kuchi', 'talk', T.even, T.even + 1.15, { voice: 'kuchi', mask: 0, scissors: 0, pose: { smile: 1, eyeGlow: 1.2, aura: 1 } });
A('kuchi', 'twitch', T.even + 1.15, T.imposs - 0.15, { mask: 0, scissors: 0 });
A('kuchi', 'stand-wait', T.imposs - 0.15, T.then2, { mask: 0, scissors: 0, pose: { head: 80, hx: 10, eyeGlow: 1.3, smile: 1, aura: 1 } });
A('kuchi', 'twitch', T.then2, T.sleeve, { mask: 0, scissors: 0 });
A('kuchi', 'twitch', T.sleeve, T.p1 - 0.3, { mask: 0, scissors: 1 });
A('kuchi', 'walk', T.p1 - 0.3, T.p3 + 0.1, { x: [KX, 400], y: [GY, GY], speed: 0.4, mask: 0, scissors: 1 });
A('kuchi', 'twitch', T.she - 0.05, T.as_ + 0.2, { mask: 0, scissors: 0 });
A('kuchi', 'twitch', T.as_ + 0.2, T.kid4 - 0.2, { x: [400, 160], y: [GY, GY], mask: 0, scissors: 0 });
// ---- kid at night
A('kid', 'fear', T.then1 - 0.05, T.say3 + 0.2, { x: [DX, DX], y: [GY, GY], scale: DS, flip: -1 });
A('kid', 'scared-back', T.say3 + 0.2, T.say3 + 1.2, { x: [DX, 900], pose: { fear: 1, mouth: 0.35 } });
A('kid', 'fear', T.say3 + 1.2, T.kid2 - 0.12, { x: [900, 900] });
A('kid', 'run', T.kid2 - 0.12, T.but + 0.3, { x: [900, 1560], y: [GY, GY], flip: 1, speed: 2.9, pose: { fear: 1, mouth: 0.4 } });
A('kid', 'run', T.already - 0.1, T.corner, { x: [1480, 880], y: [GY, GY], flip: -1, speed: 2.9, pose: { fear: 1, mouth: 0.4 } });
A('kid', 'scared-back', T.corner, T.corner + 0.9, { x: [880, 930], pose: { fear: 1, mouth: 0.35 } });
A('kid', 'fear', T.corner + 0.9, T.sleeve + 0.9, { x: [930, 930] });
A('kid', 'cower', T.sleeve + 0.9, T.p1 - 0.35, { x: [930, 960], pose: { fear: 1, mouth: 0.3, brow: 1 } });
A('kid', 'fear-talk', T.p1 - 0.35, T.p3 + 0.9, { voice: 'kid' });
A('kid', 'run', T.as_ + 0.1, T.hurt + 0.9, { x: [960, 1560], y: [GY, GY], flip: 1, speed: 3.0, pose: { fear: 1, mouth: 0.4 } });
A('kid', 'run', T.kid4 - 0.2, T.mom1 - 0.35, { x: [250, 1360], y: [GY, GY], flip: 1, speed: 3.0 });
// ---- home (warm kitchen, then the same kitchen cold)
A('mom', 'cook', T.mom1 - 0.3, T.wearing - 0.6, { x: [300, 300], y: [GY, GY], scale: 0.98, flip: 1, pose: { mask: 1, eyeDark: 1 } });
A('kid', 'walk', T.mom1 - 0.3, T.humming + 0.3, { x: [1250, 840], y: [GY, GY], scale: DS, flip: -1, speed: 1.2, pose: { beam: 0 } });
A('kid', 'idle-scared', T.humming + 0.3, T.DUR || DUR, { x: [840, 840], pose: { wide: 0.25, brow: 0, mouth: 0.1, beam: 0, shakeX: 0 } });
A('kid', 'idle-scared', T.but2, DUR, { pose: { wide: 1, brow: 1, mouth: 0.1, beam: 0 } });
A('mom', 'turn', T.wearing - 0.6, T.mask3, { mask: 1, eyeDark: 1, flip: 1 });
A('mom', 'talk', T.mask3, DUR, { voice: 'mom', mask: 1, eyeDark: 1, pose: { head: 8, brow: 0.7 } });
FX('dust', 0, {});  // placeholder removed below
tl.fx.pop();

// ================================================================ SHOTS
const NI = 'domain-night', DU = 'domain-dusk', KW = 'domain-kitchen', KC = 'domain-kitchenC';
// hook
S(0, 'ecu', { scene: NI, actor: 'kuchi', at: 'mouth', zoom: 2.6, hand: 2 });
S(0.9, 'reaction', { actor: 'kid', fill: 0.7, dutch: -3, hand: 2 });
S(1.75, 'low', { x: 540, zoom: 0.95, ground: 0.86, dutch: 4, dutchTo: 2, hand: 2 });
// story: street 1979
S(T.japan, 'wide', { scene: DU, cx: 540, cy: 900, zoom: 1.0 });
S(T.y1979 - 0.15, 'insert', { cx: 770, cy: 800, zoom: 2.1 });
S(T.gifu - 0.05, 'low', { x: 760, zoom: 1.5, ground: 0.9, dutch: 2 });
S(T.rumor - 0.05, 'reaction', { actor: 'kid', fill: 0.7, dutch: -3 });
S(T.schools - 0.4, 'follow', { actor: 'teacher', dx: 120, dy: -220, zoom: 1.0, ...whip(1) });
S(T.children, 'reaction', { actor: 'kidB', fill: 0.7, dutch: 2 });
S(T.that - 0.05, 'high', { x: 900, zoom: 1.0, ground: 0.6 });
S(T.walked, 'wide', { cx: 700, cy: 900, zoom: 1.05, dutch: -2 });  // kid walking home alone
// kitchen flashback
S(T.gran1 - 0.1, 'versus', { scene: KW, a: 'gran', b: 'kid', zoom: 1.15, cy: 860 });
S(T.if_ - 0.05, 'cu', { actor: 'gran', fill: 0.8 });
S(T.say1 - 0.05, 'ecu', { actor: 'gran', at: 'mouth', zoom: 3.2 });
// night: the woman
S(T.then1 - 0.1, 'low', { scene: NI, x: 540, zoom: 0.95, ground: 0.86, dutch: 3, dutchTo: 1 });
S(T.tall + 0.1, 'ecu', { actor: 'kuchi', at: 'mouth', zoom: 2.4, hand: 2 });
S(T.stepped + 0.05, 'wide', { cx: 460, cy: 880, zoom: 1.2, dutch: -2 });
TX(T.stepped + 0.2, T.am - 0.1, 'KUCHISAKE-ONNA', 540, 300, 84, { anim: 'slam', shadow: '#5a0a18', bg: { fill: '#0a0610', stroke: '#d6281c', sw: 6 } });
TX(T.stepped + 0.5, T.am - 0.1, 'THE SLIT-MOUTHED WOMAN', 540, 380, 36, { anim: 'pop', color: '#f0c8cc' });
S(T.am - 0.05, 'cu', { actor: 'kuchi', fill: 0.85, dutch: 5, hand: 2 });
S(T.say2 - 0.05, 'ecu', { actor: 'kid', at: 'eye', zoom: 3.6, hand: 3 });
S(T.say3 - 0.05, 'wide', { cx: 560, cy: 880, zoom: 1.15, dutch: 0 });
S(T.lowers - 0.1, 'ecu', { actor: 'kuchi', at: 'mouth', zoom: 2.4, slow: 0.6 });
S(T.mask2 + 0.35, 'cu', { actor: 'kuchi', fill: 0.85, dutch: -4, slow: 0.6 });
S(T.even - 0.02, 'ecu', { actor: 'kuchi', at: 'mouth', zoom: 2.2, dutch: 8, hand: 3 });
S(T.say4 - 0.05, 'cu', { actor: 'kid', fill: 0.8, dutch: -3, hand: 3 });
S(T.makes - 0.05, 'ots', { side: 'right', cx: 330, cy: 780, zoom: 1.3, rack: { fg: 6, bg: 0 } });
// the chase
S(T.kid2 - 0.12, 'wide', { cx: 700, cy: 900, zoom: 1.0, ...whip(1) });
S(T.but, 'follow', { actor: 'kid', dx: 120, dy: -180, zoom: 1.3, dutch: -3, hand: 4 });
S(T.already - 0.05, 'wide', { cx: 560, cy: 890, zoom: 1.05, dutch: 4, ...whip(-1) });
S(T.imposs - 0.05, 'low', { actor: 'kuchi', dx: 120, zoom: 1.5, ground: 0.88, dutch: 8, dutchTo: 4, hand: 3 });
S(T.fast - 0.05, 'ecu', { actor: 'kuchi', at: 'eye', zoom: 3.6, hand: 3 });
S(T.then2 - 0.05, 'wide', { cx: 700, cy: 840, zoom: 0.9 });
S(T.one2 - 0.05, 'reaction', { actor: 'kid', fill: 0.7, dutch: 3, hand: 3 });
S(T.sleeve - 0.65, 'wide', { cx: 540, cy: 880, zoom: 1.4, dutch: -3 });
S(T.sleeve - 0.05, 'ecu', { actor: 'kuchi', at: 'hand', zoom: 2.4, hand: 2 });
S(T.shears - 0.3, 'reaction', { actor: 'kid', fill: 0.8, dutch: -4 });
S(T.gleamed - 0.05, 'ecu', { actor: 'kuchi', at: 'tip', zoom: 2.2 });
FX('glint', T.gleamed, { actor: 'kuchi', at: 'tip', color: '#ffffff', r: 140, dur: 0.5 }); FL(T.gleamed, 0.1, 0.7); SH(T.gleamed, 0.3, 6);
// turning point
S(T.corn - 1.9, 'low', { actor: 'kuchi', dx: 140, zoom: 1.35, ground: 0.88, dutch: -4, hand: 3 });
S(T.corn - 0.05, 'cu', { actor: 'kid', fill: 0.75, dx: -5, dy: 55, dutch: -5, hand: 3 });
S(T.gran2 - 0.05, 'low', { scene: KW, actor: 'gran', zoom: 2.0, ground: 0.8, dutch: 4 });
S(T.p1 - 0.08, 'ecu', { scene: NI, actor: 'kid', at: 'head', dy: 36, zoom: 4.2, push: 1.15, hand: 2 });
S(T.p2 - 0.08, 'cu', { actor: 'kid', fill: 0.95, push: 1.22 });
S(T.p3 - 0.08, 'ecu', { actor: 'kuchi', at: 'eye', zoom: 3.4, push: 1.18, slow: 0.5, crash: { at: T.p3 + 0.3, dur: 0.14, k: 1.4 } });
S(T.she - 0.1, 'cu', { actor: 'kuchi', fill: 0.85, dutch: 6, slow: 0.4, hand: 2, crash: { at: T.flinched, dur: 0.12, k: 1.35 } });
S(T.as_ - 0.05, 'versus', { a: 'kuchi', b: 'kid', zoom: 1.0, cy: 880, slow: 0.6, dutch: -3, ...whip(1) });
// home
S(T.kid4 - 0.15, 'wide', { cx: 860, cy: 900, zoom: 0.92, dutch: 2, ...whip(1) });
S(T.home2, 'follow', { actor: 'kid', dx: 140, dy: -170, zoom: 1.2, hand: 3 });
S(T.mom1 - 0.1, 'wide', { scene: KW, cx: 600, cy: 880, zoom: 1.05 });
S(T.humming, 'ecu', { actor: 'mom', at: 'hand', zoom: 2.8 });
S(T.kitchen - 0.05, 'cu', { actor: 'kid', fill: 0.8 });
S(T.safe - 0.05, 'ots', { side: 'right', cx: 330, cy: 800, zoom: 1.25, rack: { fg: 6, bg: 0 } });
S(T.but2 - 0.05, 'wide', { scene: KC, cx: 560, cy: 880, zoom: 1.0, tr: { type: 'dip', dur: 0.12 } });
S(T.wearing - 0.15, 'low', { actor: 'mom', dx: 40, zoom: 1.2, ground: 0.86, dutch: 5, hand: 2 });      // she turns (profile, mask)
S(T.mask3 - 0.05, 'cu', { actor: 'mom', fill: 0.8, dutch: 6, push: 1.2, hand: 2 });                       // face + mask + black eyes (stinger)
S(T.am2 - 0.05, 'ecu', { actor: 'mom', at: 'eye', zoom: 6.0, dy: 25, push: 1.25, pan: [6, -4], pushEase: 'out' }); // whisper, slow push in
S(T.now2 - 0.25, 'cu', { actor: 'mom', fill: 1.0, dutch: -5, push: 1.25, hand: 2 });
S(T.what - 0.05, 'ecu', { actor: 'mom', at: 'eye', zoom: 4.6, dy: 50, push: 1.15, pan: [-5, 3], hand: 2 });  // CTA over her face

// ================================================================ effects
// hook UI + rewind
TX(0.15, HOOKEND - 0.15, 'ANSWER WRONG.\nSHE KEEPS YOUR FACE.', 540, 330, 84, { anim: 'slam', shadow: '#7a0a18', shadowDx: 6, shadowDy: 8, color: '#f6f0ea' });
tl.glitch.push([HOOKEND - 0.4, HOOKEND + 0.1]); FL(HOOKEND - 0.2, 0.14, 0.85); FX('glint', 0.45, { actor: 'kuchi', at: 'eye', color: '#ffffff', r: 90, dur: 0.5 });
FL(0.55, 0.1, 0.6); SH(0.5, 0.4, 6); SH(1.75, 0.5, 8);
// stingers
FL(T.even, 0.12, 0.9); SH(T.even, 0.5, 14); FL(T.am, 0.1, 0.5);
FL(T.p3 + 0.35, 0.1, 0.6); FL(T.flinched - 0.02, 0.16, 1); SH(T.flinched - 0.02, 0.7, 20); FX('impact', T.flinched, { x: 330, y: 700, r: 160 });
FL(T.mask3 - 0.05, 0.12, 0.7); SH(T.mask3 - 0.05, 0.5, 10);
FL(T.already, 0.1, 0.6); SH(T.already, 0.4, 8); FX('dust', T.corner, { x: 880, y: GY - 6, n: 18, r: 80 });
FX('speed', T.kid2, { x: 700, y: 900, n: 14 });
FX('dust', T.ran1 + 0.2, { x: 900, y: GY - 6, n: 14, r: 70 });
// lights out: tint darkens as the lamps die
tl.tints.push({ t0: T.dark - 0.1, t1: T.corn + 0.1, a: 0.28, color: '#000000', fadeIn: 1.4, fadeOut: 0.4 });
FL(T.dark - 0.05, 0.08, 0.4, '#ffe8b0'); lamps.forEach((t) => SH(t, 0.2, 5));
// tints for mood
tl.tints.push({ t0: T.but2 - 0.05, t1: DUR, a: 0.1, color: '#0a2a44', fadeIn: 0.2, fadeOut: 0.2 });
tl.tints.push({ t0: T.gran1 - 0.1, t1: T.then1 - 0.1, a: 0.12, color: '#ff9a40', fadeIn: 0.2, fadeOut: 0.2 });
// cinema + embers
tl.cinema.push([0, HOOKEND], [T.then1 - 0.1, T.hurt + 0.4], [T.but2 - 0.1, DUR]);
tl.embers.push([T.japan, T.gran1 - 0.1, '#ffb070'], [T.gran1 - 0.1, T.then1 - 0.1, '#ffd8a0'], [T.then1 - 0.1, T.hurt + 0.4, '#c8c8e8'], [T.mom1 - 0.1, T.but2, '#ffd8a0'], [T.but2, DUR, '#9ad0e8']);
// CTA
TX(T.what - 0.05, DUR - 0.2, 'WHAT WOULD YOU ANSWER?\nCOMMENT.', 540, 300, 62, { anim: 'blink', color: '#ff7a86', shadow: '#000' });

// ---------------------------------------------------------------- finish: shots sorted + validation
tl.shots = SHOTS.sort((a, b) => a.t - b.t);
const CLOSE = new Set(['cu', 'ecu', 'reaction']);
let warn = 0;
for (let i = 1; i < tl.shots.length; i++) { const a = tl.shots[i - 1], b = tl.shots[i]; if (a.type === b.type) { console.log('WARN adjacent same type', a.type, a.t.toFixed(2), b.t.toFixed(2)); warn++; } if (b.t - a.t < 0.4) { console.log('WARN short shot', a.t.toFixed(2), (b.t - a.t).toFixed(2)); warn++; } }
tl.shake.sort((a, b) => a.t0 - b.t0);
const nClose = tl.shots.filter((s) => CLOSE.has(s.type)).length;
fs.writeFileSync(path.join(__dirname, 'timeline.json'), JSON.stringify(tl));
console.log(`wrote timeline.json: ${tl.shots.length} shots (${nClose} close = ${(100 * nClose / tl.shots.length).toFixed(0)}%), ${tl.cues.length} cues, duration ${DUR}, warnings ${warn}`);
