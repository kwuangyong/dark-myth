// kuchisake-onna v3 (Kenji) timeline. Every cut / cue is anchored to audio/words.json (words win over SHOT LIST times).
//   node episodes/kuchisake-onna/anim/make_timeline.js  -> anim/timeline.json
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const AU = path.join(__dirname, '../audio');
const words = JSON.parse(fs.readFileSync(path.join(AU, 'words.json'), 'utf8'));
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']/g, '');
const find = (w, n = 1) => { let k = 0; for (const x of words) if (norm(x.word) === norm(w) && ++k === n) return x; throw new Error('no word ' + w + ' #' + n); };
const W = (w, n = 1, off = 0) => Math.round((find(w, n).start + off) * 1000) / 1000;
let DUR = 0; try { DUR = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${AU}/mix-test.mp3"`).toString()); } catch (e) { DUR = words[words.length - 1].end + 1.2; }
DUR = Math.round(DUR * 100) / 100;

const tl = { fps: 30, duration: DUR, sides: { left: 'kuchi', right: 'kenji' }, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [], cues: [], shots: [], shake: [], flash: [], fx: [], text: [], glitch: [], cinema: [], embers: [], props: [], tints: [], black: [], freeze: [], slow: [], domains: {}, actors: {}, voices: {}, lightsOut: [], sets: {} };
const spk = (n) => words.filter((w) => w.speaker === n).map((w) => [w.start, w.end]);
tl.voices = { kuchi: { words: spk('kuchi') }, kenji: { words: spk('kenji') }, wife: { words: spk('wife') }, narr: { words: spk('narrator') } };
const A = (actor, action, t0, t1, params) => tl.cues.push({ actor, action, t0, t1, params: params || {} });
let PK = 0; const SHOTS = [];
const S = (t, type, o) => { o = Object.assign({}, o || {}); if (!o.push) o.push = type === 'ecu' ? 1.3 : type === 'wide' ? 1.16 : 1.2; if (!o.pan) { PK++; o.pan = [PK % 2 ? 64 : -64, PK % 3 ? -22 : 26]; } SHOTS.push(Object.assign({ t, type }, o)); };
const TR = (name, t0, t1, v, ease) => (tl.tracks[name] = tl.tracks[name] || []).push({ t0, t1, v, ease });
const SH = (t0, dur, amp) => tl.shake.push({ t0, dur, amp });
const FL = (t0, dur, amp, color) => tl.flash.push({ t0, dur, amp, color });
const FX = (type, t0, o) => tl.fx.push(Object.assign({ type, t0 }, o || {}));
const TX = (t0, t1, text, x, y, size, o) => tl.text.push(Object.assign({ t0, t1, text, x, y, size, color: '#f2f0ea', anim: 'fade' }, o || {}));
const whip = (dir, dur) => ({ tr: { type: 'whip', dur: dur || 0.2, dir } });

const ST = 'station-rain', UP = 'underpass', IZ = 'izakaya', AK = 'apartment-kitchen', NT = 'domain-night';
const T = {
  japan: W('Japan'), gifu: W('Gifu'), rumor: W('rumor'), schools: W('schools'), kenji1: W('Kenji', 1), that: W('That'), train: W('train'),
  earlier: W('Earlier'), warned: W('warned'), if_: W('if'), say1: W('say', 1), three: W('three'), then1: W('Then', 1), stepped: W('stepped'), shadows: W('shadows'),
  am: W('Am', 1), say2: W('Say', 2), say3: W('Say', 3), lowers: W('lowers'), mask2: W('mask', 2), even: W('Even'), say4: W('Say', 4),
  kenji2: W('Kenji', 2), already: W('already'), imposs: W('impossibly'), fast: W('fast'), then2: W('Then', 2), out: W('out'),
  and_: W('from', 1, -0.2), sleeve: W('sleeve'), shears: W('shears'), gleamed: W('gleamed'), corn: W('Cornered'), voice: W('voice'),
  p1: W('Pomade', 2), p2: W('Pomade', 3), p3: W('Pomade', 4), she: W('She', 5), flinched: W('flinched'), he: W('He', 3), wife: W('wife'), humming: W('humming'),
  kitchen: W('kitchen'), safe: W('Safe'), but2: W('But', 2), wearing: W('wearing'), mask3: W('mask', 3), am2: W('Am', 2), now2: W('now', 2), what: W('What'),
};
const FLINCH = 54.17;   // audio cues.json: flinch stinger + sub drop (inside the third "Pomade")
const HOOKEND = 2.8;

// ---------------------------------------------------------------- sets config
tl.sets = {
  'station-rain': { clock: [23, 56.9], clockRate: 0.08 },
  underpass: { flickerLamps: [4, 5], fg: [{ type: 'pillar', x: 1000, w: 110 }] },
  izakaya: { counter: { x0: -400, x1: 600 }, fg: [{ type: 'noren', x: -150, w: 1200, n: 6, y: 0, len: 250 }] },
  'apartment-kitchen': {},
};
// lamps die from the far ends toward Kenji's lamp (5); audio steps 42.44 / 43.19 / 43.79 / 45.98
{ const when = (i) => (i === 5 ? 45.98 : i === 4 || i === 6 ? 43.79 : i === 3 || i === 7 ? 43.19 : 42.44);
  for (let i = 0; i < 13; i++) tl.lightsOut.push({ t: when(i), i, on: false, dur: i === 5 ? 0.7 : 0.55 });
  tl.lightsOut.push({ t: 46.5, i: 5, on: true, dur: 0.25 }); tl.lightsOut.push({ t: 48.1, i: 5, on: false, dur: 0.4 }); tl.lightsOut.push({ t: 49.2, i: 5, on: true, dur: 0.3 }); }
TR('lightFlick', 0, 0.01, 1);
TR('cold', 0, 0.01, 0); TR('cold', 61.25, 62.4, 1, 'inOut');
TR('flick', 0, 0.01, 0); TR('flick', 62.4, 62.5, 1);
TR('flap', 0, 0.01, 0);

// ---------------------------------------------------------------- props
const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// notice board with newspaper + "walk in groups" notice, mounted on the station wall left of the pillar
tl.props.push({ type: 'shape', x: -150, y: 1050, scale: 1, z: 0.4, scene: ST, shapes: [
  { k: 'poly', pts: R(-150, -540, 300, 260), fill: '#4a3228' }, { k: 'poly', pts: R(-138, -528, 276, 236), fill: '#6a4a38' },
  { k: 'poly', pts: R(-116, -512, 150, 200), fill: '#e6e0cc' }, { k: 'poly', pts: R(-104, -500, 126, 34), fill: '#161018' }, { k: 'poly', pts: R(-104, -452, 56, 50), fill: '#6a6674' },
  ...[0, 1, 2, 3, 4].map((i) => ({ k: 'poly', pts: R(-44, -452 + i * 24, 70, 6), fill: '#2a2430', op: 0.8 })), { k: 'poly', pts: R(-104, -392, 100, 6), fill: '#2a2430', op: 0.8 }, { k: 'poly', pts: R(-104, -372, 80, 6), fill: '#2a2430', op: 0.8 },
  { k: 'poly', pts: R(50, -512, 80, 160), fill: '#d8d2bc', op: 0.85 }, ...[0, 1, 2, 3, 4].map((i) => ({ k: 'poly', pts: R(60, -498 + i * 28, 56, 5), fill: '#1c1620', op: 0.8 })), { k: 'glow', cx: 0, cy: -400, r: 260, color: '#9ab8d8', op: 0.18 }] });

tl.domains = { night: { sky: ['#03030b', '#17153a'], glow: '#4a3a7a', floor: ['#14121e', '#050409'], motif: 'none', sigil: null, motes: '#8a8ac0', mist: '#6a6aa0', horizon: 940 } };
{ const sh = [{ k: 'poly', pts: R(650, 330, 520, 680), fill: '#1c1626' }, { k: 'poly', pts: R(630, 310, 560, 30), fill: '#0e0a16' }];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const lit = (r * 3 + c) % 5 !== 1; sh.push({ k: 'poly', pts: R(690 + c * 120, 380 + r * 130, 70, 80), fill: lit ? '#ffc070' : '#0a0910', op: lit ? 0.9 : 0.7 }); if (lit) sh.push({ k: 'glow', cx: 725 + c * 120, cy: 420 + r * 130, r: 100, color: '#ffc070', op: 0.28 }); }
  sh.push({ k: 'poly', pts: R(850, 860, 120, 150), fill: '#ffc070', op: 0.95 }, { k: 'glow', cx: 910, cy: 930, r: 260, color: '#ffc070', op: 0.5 });
  tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 0.1, scene: NT, shapes: sh }); }
// ---------------------------------------------------------------- actors
const GY = 1090, KX = 250, DX = 760, KS = 0.95, DS = 0.85;
tl.actors = {
  kuchi: { kind: 'kuchisake', variant: 0, x: KX, y: GY, scale: KS, flip: 1, z: 2, scenes: [ST, UP], rim: '#ffd0d4', rimPx: 5 },
  kenji: { kind: 'kenji', x: DX, y: GY, scale: DS, flip: -1, z: 3, scenes: [ST, UP, IZ, AK, NT] },
  barkeep: { kind: 'barkeep', x: 150, y: GY, scale: 0.95, flip: 1, z: 2, scenes: [IZ] },
  wife: { kind: 'wife', x: 540, y: GY, scale: 0.95, flip: 1, z: 2, scenes: [AK] },
};
tl.actors.kuchi.vis = [[0, 3.05], [11.3, 14.0], [22.2, 57.4]];
tl.actors.kenji.vis = [[0, 42.9], [44.1, DUR]];   // hidden during the POV shot (#26)

const WET = (v, o) => Object.assign({ wet: v, umbrella: 1 }, o || {});
// ---- hook (underpass): mask drops, shears rise, Kenji frozen
A('kuchi', 'unmask', 0, 1.5, { x: [KX, KX], y: [GY, GY], scale: KS, flip: 1 });
A('kuchi', 'raise-scissors', 1.5, 3.2, {});
A('kenji', 'freeze', 0, 3.2, { x: [DX, DX], y: [GY, GY], scale: DS, flip: -1, wet: 0.4, fear: 1, case: 1 });
// ---- station 1979
A('kenji', 'walk', T.japan, 5.5, { x: [1150, 900], y: [GY, GY], scale: 0.62, flip: -1, speed: 0.9, wet: 0.35, umbrella: 1, case: 1 });
A('kenji', 'idle', 5.5, T.kenji1, { x: [130, 130], y: [GY, GY], scale: DS, flip: -1, wet: 0.35, umbrella: 1, case: 1, smile: 0.6 });
A('kenji', 'laugh', T.kenji1, 12.2, { wet: 0.35, umbrella: 1, case: 1 });
A('kenji', 'idle', 12.2, 14.0, { x: [1560, 1560], y: [GY, GY], flip: -1, wet: 0.35, umbrella: 1, case: 1 });   // teleports behind the cut to the bench
A('kenji', 'idle', 14.0, T.earlier - 0.1, { x: [1560, 1560], flip: -1, wet: 0.35, umbrella: 1, case: 1, fear: 0.1 });
// Kuchisake half behind the pillar (gr pillar x 830-950), blurred + dim silhouette, almost still
A('kuchi', 'stand-wait', 11.3, 14.0, { x: [940, 940], y: [GY, GY], scale: KS, flip: 1, clipRect: [940, -500, 700, 2200], blur: 3.2, dim: 0.5, sil: 0.4, mask: 1, scissors: 0 });
// ---- izakaya flashback (Kenji RIGHT, barkeep LEFT)
A('barkeep', 'wipe', T.earlier - 0.1, T.warned - 0.15, { x: [150, 150], y: [GY, GY], flip: 1, glass: 1, cloth: 1 });
A('barkeep', 'lean-warn', T.warned - 0.15, T.say1, { voice: 'narr' });
A('barkeep', 'talk', T.say1, 21.6, { voice: 'narr' });
A('kenji', 'idle', T.earlier - 0.1, 21.9, { x: [820, 820], y: [GY, GY], scale: DS, flip: -1, wet: 0.2, case: 1, umbrella: 0, smile: 0.5 });
A('kenji', 'laugh', 20.9, 22.2, { wet: 0.2, case: 1 });
// ---- underpass: Kenji enters, the tall woman steps out
A('kenji', 'walk', 22.2, 23.9, { x: [1050, 880], y: [GY, GY], scale: DS, flip: -1, speed: 0.9, wet: 0.5, case: 1, umbrella: 1 });
A('kuchi', 'stand-wait', 22.2, 23.9, { x: [290, 290], y: [GY - 36, GY - 36], scale: 0.52, flip: 1, clipRect: [-5000, -5000, 12000, 12000], blur: 2.8, dim: 0.5, sil: 0.45, mask: 1, scissors: 0 });
A('kenji', 'freeze', 23.9, T.am + 1.3, { x: [DX, DX], y: [GY, GY], scale: DS, flip: -1, wet: 0.5, case: 1, umbrella: 1, fear: 0.7 });
A('kuchi', 'walk', 23.9, 25.1, { x: [70, KX], y: [GY, GY], scale: KS, flip: 1, alpha: [0.5, 1], speed: 0.7, mask: 1, scissors: 0, blur: 0, dim: 1, sil: 0 });
A('kuchi', 'ask', T.am - 0.1, T.am + 1.3, { mask: 1, scissors: 0, blur: 0, dim: 1, sil: 0 });
A('kuchi', 'stand-wait', T.am + 1.3, 29.7, { mask: 1, scissors: 0 });
A('kenji', 'freeze', T.am + 1.3, 29.0, { fear: 1, wet: 0.5, case: 1, umbrella: 1 });
A('kenji', 'idle', 29.0, 29.5, { x: [DX, DX + 50], fear: 0.9, wet: 0.5, case: 1, umbrella: 1 });
A('kenji', 'freeze', 29.5, T.kenji2 - 0.2, { fear: 1, wet: 0.5, case: 1, umbrella: 1 });
A('kuchi', 'unmask', 29.7, 33.0, { x: [KX, KX], y: [GY, GY], scale: KS, flip: 1 });
A('kuchi', 'talk', T.even, T.even + 1.1, { voice: 'kuchi', mask: 0, scissors: 0, pose: { smile: 1, eyeGlow: 1.2, aura: 1 } });
A('kuchi', 'twitch', T.even + 1.1, T.kenji2 + 0.8, { mask: 0, scissors: 0 });
// ---- chase
A('kenji', 'run', T.kenji2 - 0.2, 38.9, { x: [DX, 1900], y: [GY, GY], flip: 1, speed: 1.9, wet: 0.7, case: 0, umbrella: 0, fear: 1 });
A('kuchi', 'stand-wait', T.kenji2 + 0.8, 38.1, { x: [KX, KX], mask: 0, scissors: 0, pose: { head: 10, eyeGlow: 1, smile: 1, aura: 1 } });
A('kuchi', 'stand-wait', 38.1, 38.9, { x: [700, 700], y: [GY - 30, GY - 30], scale: 0.5, alpha: [1, 0], blur: 3, dim: 0.5, sil: 0.5, mask: 0, scissors: 0 });
A('kuchi', 'twitch', 38.9, T.fast, { x: [KX, KX], y: [GY, GY], scale: KS, alpha: [1, 1], blur: 0, dim: 1, sil: 0, mask: 0, scissors: 0 });
A('kenji', 'run', 38.9, 39.9, { x: [1560, 820], y: [GY, GY], scale: DS, flip: -1, speed: 2.0, wet: 0.7, fear: 1 });
A('kenji', 'freeze', 39.9, 41.5, { x: [820, 790], fear: 1, wet: 0.7 });
A('kuchi', 'stand-wait', T.fast, T.then2 + 0.3, { mask: 0, scissors: 0, pose: { head: 80, hx: 10, eyeGlow: 1.3, smile: 1, aura: 1 } });
FX('dust', 39.85, { x: 820, y: GY - 6, n: 18, r: 80 });
// stays in the tunnel for the lights-out sequence
A('kenji', 'freeze', 41.5, 42.9, { x: [DX, DX], fear: 1, wet: 0.7 });
A('kuchi', 'twitch', T.then2 + 0.3, 45.4, { mask: 0, scissors: 0 });
// POV (#26): Kuchisake steps closer on every light flicker (hard steps)
[[500, 0.5, 42.9], [440, 0.6, 43.2], [380, 0.72, 43.55], [320, 0.86, 43.85]].forEach(([x, sc, t]) => A('kuchi', 'stand-wait', t, t + 0.31, { x: [x, x], y: [GY - 20 * (1 - sc), GY - 20 * (1 - sc)], scale: sc, flip: 1, alpha: [1, 1], blur: 3 * (1 - sc) + 1, dim: 0.5 + 0.3 * sc, sil: 0.35, mask: 0, scissors: 0, pose: { head: 12, eyeGlow: 1.2, smile: 1, aura: 1 } }));
A('kuchi', 'stand-wait', 44.15, 45.4, { x: [KX, KX], y: [GY, GY], scale: KS, blur: 0, dim: 1, sil: 0, mask: 0, scissors: 0, pose: { head: 14, eyeGlow: 1.3, smile: 1, aura: 1 } });
A('kenji', 'freeze', 44.1, 47.0, { x: [DX, DX], y: [GY, GY], fear: 1, wet: 0.8 });
A('kuchi', 'twitch', T.sleeve - 0.3, T.sleeve + 0.2, { mask: 0, scissors: 0 });
A('kuchi', 'twitch', T.sleeve + 0.2, T.p1 - 0.3, { mask: 0, scissors: 1 });
A('kenji', 'freeze', 47.0, T.p1 - 0.6, { x: [DX, DX + 30], fear: 1, wet: 0.8 });
A('kuchi', 'walk', T.p1 - 0.3, FLINCH, { x: [KX, 400], speed: 0.4, mask: 0, scissors: 1 });
A('kenji', 'shout', T.p1 - 0.6, FLINCH + 0.3, { wet: 0.8, voice: 'kenji', fear: 0.5 });
A('kuchi', 'twitch', FLINCH, FLINCH + 1.6, { x: [400, 200], mask: 0, scissors: 0, blur: 0 });
A('kenji', 'run', FLINCH + 1.0, T.he + 0.1, { x: [DX + 40, 1500], y: [GY, GY], flip: 1, speed: 2.2, wet: 0.9, fear: 1 });
// Kenji runs out into the rain at the station; Kuchisake staggers in the background (blurred)
// ---- station exit run (#34, scene ST) handled by cues above via x tween; add the stagger actor window
A('kuchi', 'twitch', FLINCH + 1.6, 57.4, { x: [520, 430], mask: 0, scissors: 0, blur: 3, dim: 0.55, sil: 0.4, scale: 0.7, y: [GY - 10, GY - 10] });
// ---- apartment: exterior (#35), door (#36), kitchen
A('kenji', 'run', 57.4, 58.7, { x: [-250, 900], y: [GY, GY], scale: 0.8, flip: 1, speed: 1.6, wet: 1, fear: 0.2, case: 0, umbrella: 0 });
A('kenji', 'idle', 58.7, 59.6, { x: [1625, 1625], y: [GY, GY], scale: DS, flip: -1, wet: 1, fear: 0, smile: 0.4, head: -4 });
A('kenji', 'walk', 59.6, 60.3, { x: [1560, 1100], y: [GY, GY], flip: -1, wet: 1, speed: 0.6 });
A('kenji', 'idle', 60.3, DUR, { x: [1100, 1100], flip: -1, wet: 1, fear: 0, smile: 0.7, head: -3 });
A('wife', 'cook', 59.0, T.wearing - 0.5, { x: [540, 540], y: [GY, GY], scale: 0.95, flip: 1, pose: { mask: 0 } });
A('wife', 'cook', T.wearing - 0.5, 62.4, { pose: { mask: 1, eyeDark: 1 } });
A('wife', 'turn', 62.4, 63.9, { mask: 1, eyeDark: 1 });
A('wife', 'idle', 63.9, 64.5, { mask: 1, eyeDark: 1, back: 0, pose: { head: 3 } });
A('wife', 'talk', 64.5, DUR, { voice: 'wife', mask: 1, eyeDark: 1, pose: { head: 18, brow: 0.8 } });

// ================================================================ SHOTS
// ---- hook (underpass)
S(0, 'ecu', { scene: UP, actor: 'kuchi', at: 'mouth', zoom: 2.7, push: 1.4, hand: 2 });
S(1.5, 'low', { actor: 'kuchi', x: 520, zoom: 1.0, ground: 0.86, dutch: 4, dutchTo: 1, hand: 2, ...whip(-1, 0.25) });
S(2.6, 'ecu', { actor: 'kuchi', at: 'eye', zoom: 3.8, hand: 3 });
// ---- station: background
S(T.japan, 'wide', { scene: ST, cx: 520, cy: 800, zoom: 0.8, push: 1.2, pan: [-70, 40] });                                     // #4
S(5.55, 'insert', { cx: -150, cy: 640, zoom: 2.4, push: 1.2, pan: [30, -20] });                                                  // #5 newspaper
S(7.95, 'follow', { actor: 'kenji', dx: 20, dy: -250, zoom: 1.3, push: 1.2, pan: [-50, 8] });                                    // #6 med
S(T.kenji1 - 0.05, 'cu', { actor: 'kenji', fill: 0.78, dutch: -2, push: 1.22 });                                                 // #7 laugh
S(12.15, 'wide', { cx: 1180, cy: 880, zoom: 0.82, push: 1.14, pan: [60, -10] });                                                 // #8 bench + Kuchisake behind the pillar
S(T.that - 0.05, 'insert', { cx: 1110, cy: 640, zoom: 2.3, push: 1.25, pan: [-24, 14] });                                        // #9 clock
// ---- izakaya
S(T.earlier - 0.1, 'wide', { scene: IZ, cx: 560, cy: 800, zoom: 1.0, push: 1.2, pan: [60, 10] });                              // #10
S(T.if_ - 0.1, 'ecu', { actor: 'barkeep', at: 'mouth', zoom: 4.0, push: 1.25 });                                                  // #11
S(20.9, 'cu', { actor: 'kenji', fill: 0.8, push: 1.2, hand: 2 });                                                 // #12
// ---- underpass
S(22.2, 'wide', { scene: UP, cx: 560, cy: 880, zoom: 1.0, push: 1.2, pan: [-60, 0] });                                           // #13
S(23.95, 'low', { x: 560, zoom: 0.95, ground: 0.85, dutch: 3, dutchTo: 1, pan: [40, -20] });                                     // #14
S(T.am - 0.1, 'cu', { actor: 'kuchi', fill: 0.85, dutch: 5, hand: 2 });                                                          // #15
S(27.4, 'ecu', { actor: 'kenji', at: 'eye', zoom: 3.8, hand: 3 });                                                               // #16
S(29.0, 'versus', { a: 'kuchi', b: 'kenji', zoom: 1.05, cy: 880, pan: [50, 0] });                                                // #17 med
S(30.55, 'ecu', { actor: 'kuchi', at: 'mouth', zoom: 3.4, slow: 0.6, push: 1.3 });                                               // #18
S(T.mask2 + 0.0, 'cu', { actor: 'kuchi', fill: 0.88, dutch: 8, slow: 0.7, hand: 3 });                                            // #19 stitch reveal
S(34.2, 'ecu', { actor: 'kenji', at: 'mouth', zoom: 3.8, hand: 3 });                                                             // #20
// ---- escalation
S(T.kenji2 - 0.2, 'wide', { cx: 900, cy: 900, zoom: 0.95, push: 1.2, ...whip(1) });                                              // #21
S(38.1, 'follow', { actor: 'kenji', dx: 180, dy: -190, zoom: 1.2, dutch: -3, push: 1.2, ...whip(1, 0.15) });                     // #22
S(38.9, 'versus', { a: 'kuchi', b: 'kenji', zoom: 0.95, cy: 880, dutch: 4, pan: [-50, 20], ...whip(-1) });                       // #23
S(40.55, 'low', { actor: 'kuchi', dx: 200, zoom: 1.5, ground: 0.88, dutch: 8, dutchTo: 4, hand: 3 });                            // #24
S(41.7, 'wide', { cx: 540, cy: 880, zoom: 0.95, push: 1.18, pan: [-55, 10] });                                                   // #25
S(42.9, 'low', { x: 420, zoom: 1.35, ground: 0.8, push: 1.3, pan: [-40, 0], hand: 5, dutch: -3 });                                 // #26 POV-like push-in
S(44.1, 'cu', { actor: 'kenji', fill: 0.85, push: 1.2, hand: 3 });                                                               // #27
S(T.and_, 'follow', { actor: 'kuchi', dx: 200, dy: -300, zoom: 1.6, push: 1.2 });                                           // #28 med
S(46.35, 'ecu', { actor: 'kuchi', at: 'tip', zoom: 2.6, push: 1.25, pan: [30, -10] });                                           // #29
S(47.2, 'high', { actor: 'kenji', zoom: 1.3, ground: 0.5, push: 1.2, pan: [-40, 20], dutch: -3 });                              // #30
// ---- turning point
S(T.corn - 0.05, 'cu', { actor: 'kenji', fill: 0.85, dy: 40, dutch: -5, hand: 4, push: 1.2 });                                   // #31
S(50.5, 'insert', { scene: IZ, cx: 150, cy: 560, zoom: 2.2, ghost: 1, hand: 0, push: 1.05, pan: [4, 0] });                       // 3-frame flash of the old man
S(50.6, 'cu', { scene: UP, actor: 'kenji', fill: 1.1, dy: 20, push: 1.25 });                                               // #32 pomade 1
S(52.2, 'ecu', { actor: 'kenji', at: 'mouth', zoom: 3.8, push: 1.3, dutch: 3 });                                                               // pomade 2
S(53.45, 'cu', { actor: 'kenji', fill: 1.3, dy: 25, push: 1.35, pan: [10, 4] });                                           // pomade 3 (hold 3 frames before the flinch)
S(FLINCH, 'ecu', { actor: 'kuchi', at: 'eye', zoom: 3.2, push: 1.3, slow: 0.45, dutch: 6, hand: 2, crash: { at: FLINCH + 0.18, dur: 0.14, k: 1.5 } });   // #33 ECU face: flinch
S(FLINCH + 1.0, 'cu', { actor: 'kuchi', fill: 0.9, dutch: -5, slow: 0.7, push: 1.25 });                                          // face afterwards (head snaps, stitch)
S(T.she + 0.9, 'follow', { scene: ST, actor: 'kenji', dx: 160, dy: -190, zoom: 1.0, push: 1.2, slow: 0.7, ...whip(1) });         // #34 Kenji out into the rain
// ---- cú lửng
S(T.he - 0.05, 'wide', { scene: NT, cx: 600, cy: 820, zoom: 0.8, push: 1.15, pan: [60, 0] });                                    // #35
S(58.65, 'follow', { scene: AK, actor: 'kenji', dx: -20, dy: -240, zoom: 1.3, push: 1.18, pan: [-60, 0] });                                       // #36 door
S(59.55, 'wide', { cx: 840, cy: 800, zoom: 1.1, push: 0.88, pan: [-60, 10] });                                                   // #37 pull-out
S(60.55, 'cu', { actor: 'kenji', fill: 0.8, push: 1.2, hand: 1 });                                                               // #38 Safe
S(61.55, 'ecu', { actor: 'wife', at: 'head', zoom: 3.0, push: 1.2, pan: [10, -8], hand: 0.8 });                                   // #39 strap behind the ear
S(62.4, 'cu', { actor: 'wife', fill: 0.85, dutch: 6, push: 1.25, pan: [8, -4], hand: 1 });                                       // #40 turning
S(65.0, 'ecu', { actor: 'wife', at: 'eye', zoom: 4.2, push: 1.12, pan: [-8, 3], hand: 0.6 });                                     // #41
S(66.9, 'cu', { actor: 'wife', fill: 0.95, push: 1.06, pan: [4, -2], hand: 0.5 });                                               // hold on her face to the end

// ================================================================ effects
// hook
TX(0.15, 2.55, 'ANSWER WRONG.\nSHE KEEPS YOUR FACE.', 540, 330, 84, { anim: 'slam', shadow: '#7a0a18', shadowDx: 6, shadowDy: 8, color: '#f6f0ea' });
tl.glitch.push([HOOKEND - 0.3, HOOKEND + 0.2]); FL(HOOKEND - 0.1, 0.14, 0.85); FX('glint', 0.45, { actor: 'kuchi', at: 'eye', color: '#ffffff', r: 90, dur: 0.5 });
FL(0.55, 0.1, 0.6); SH(0.5, 0.4, 6); SH(1.5, 0.5, 8);
// plate + stingers
TX(24.15, 25.6, 'KUCHISAKE-ONNA', 540, 300, 84, { anim: 'slam', shadow: '#5a0a18', bg: { fill: '#0a0610', stroke: '#d6281c', sw: 6 } });
TX(24.4, 25.6, 'THE SLIT-MOUTHED WOMAN', 540, 390, 36, { anim: 'pop', color: '#f0c8cc' });
FL(24.93, 0.08, 0.5); FL(T.am, 0.1, 0.5); FL(T.even, 0.12, 0.9); SH(T.even, 0.5, 14);
FL(38.95, 0.1, 0.6); SH(38.95, 0.4, 8); FX('speed', T.kenji2, { x: 900, y: 900, n: 14 });
// shears
FX('glint', T.shears, { actor: 'kuchi', at: 'tip', color: '#ffffff', r: 140, dur: 0.5 }); FL(T.shears, 0.1, 0.7); SH(T.shears, 0.3, 6);
// turning point: hold 3 frames before the flinch, flash of the old man
FL(50.5, 0.1, 0.5, '#ffe0a0');
tl.freeze.push({ t0: FLINCH - 0.12, dur: 0.1 });
FL(FLINCH, 0.16, 1); SH(FLINCH, 0.7, 20); FX('impact', FLINCH + 0.04, { x: 300, y: 700, r: 160 });
FL(FLINCH + 1.2, 0.08, 0.4);
// whisper stinger in silence: no flash, soft shake only
SH(62.73, 0.4, 3);
// tints / mood
tl.tints.push({ t0: 61.4, t1: DUR, a: 0.08, color: '#0a2a44', fadeIn: 0.4, fadeOut: 0.2 });
tl.cinema.push([0, HOOKEND], [22.2, 57.4], [61.4, DUR]);
tl.embers.push([T.japan, 16.7, '#9ab0c8'], [16.7, 22.0, '#ffd8a0'], [22.2, 57.4, '#c8c8e8'], [57.4, 61.4, '#ffd8a0'], [61.4, DUR, '#9ad0e8']);
// CTA over her face (no flash)
TX(T.what - 0.05, DUR - 0.2, 'WHAT WOULD YOU ANSWER?\nCOMMENT.', 540, 300, 62, { anim: 'blink', color: '#ff7a86', shadow: '#000' });

// ---------------------------------------------------------------- finish
tl.shots = SHOTS.sort((a, b) => a.t - b.t);
const CLOSE = new Set(['cu', 'ecu', 'reaction']);
let warn = 0;
for (let i = 1; i < tl.shots.length; i++) { const a = tl.shots[i - 1], b = tl.shots[i]; if (a.type === b.type) { console.log('WARN adjacent same type', a.type, a.t.toFixed(2), b.t.toFixed(2)); warn++; } if (b.t - a.t < 0.4) console.log('note short shot', a.t.toFixed(2), (b.t - a.t).toFixed(2)); }
tl.shake.sort((a, b) => a.t0 - b.t0);
const nClose = tl.shots.filter((s) => CLOSE.has(s.type)).length;
fs.writeFileSync(path.join(__dirname, 'timeline.json'), JSON.stringify(tl));
console.log(`wrote timeline.json: ${tl.shots.length} shots (${nClose} close = ${(100 * nClose / tl.shots.length).toFixed(0)}%), ${tl.cues.length} cues, duration ${DUR}, warnings ${warn}`);
