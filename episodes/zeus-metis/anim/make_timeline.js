// zeus-metis timeline (sn-camera step A). Every cut / cue is anchored to audio/words.json + sections.json + cues.json (words win over SHOT LIST seconds).
//   node episodes/zeus-metis/anim/make_timeline.js  -> anim/timeline.json
// 64 shots = script.md SHOT LIST #1..#64 (see the "#n" comments). Scenes: 'vase' 0..17.5 (black-figure amphora; shots are camera moves round the pot; crack 15.5..17.0, shatter 17.0..17.5),
// then SVG sets: 'othrys' (#11-#14), 'olympus-storm' (#15-#54), 'olympus-feast' (#55-#64).
// STEP B (after sn-motion): drop the stand-in `pose:{..}` marked // POSE and let the named actions (already used below) drive; fx live in ./fx.js (sn-fx) -> hook at the end.
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const AU = path.join(__dirname, '../audio');
const words = JSON.parse(fs.readFileSync(path.join(AU, 'words.json'), 'utf8'));
const SECJ = JSON.parse(fs.readFileSync(path.join(AU, 'sections.json'), 'utf8')), SEC = SECJ.sentences, MARK = SECJ.marks;
const CUES = JSON.parse(fs.readFileSync(path.join(AU, 'cues.json'), 'utf8'));
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']/g, '');
const r3 = (v) => Math.round(v * 1000) / 1000;
const W = (w, near, off = 0) => { let best = null; for (const x of words) if (norm(x.word) === norm(w) && (best === null || Math.abs(x.start - near) < Math.abs(best.start - near))) best = x; if (!best || Math.abs(best.start - near) > 1.2) throw new Error('no word ' + w + ' near ' + near); return r3(best.start + off); };   // word nearest to an approximate time
const SS = (pre) => (SEC.find((s) => s.text.startsWith(pre)) || (() => { throw new Error('no sentence ' + pre); })()).start;
let DUR = 0; try { DUR = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${AU}/mix-test.mp3"`).toString()); } catch (e) { DUR = words[words.length - 1].end + 1.2; }
DUR = Math.round(DUR * 100) / 100;

const tl = { fps: 30, duration: DUR, sides: { left: 'zeusS', right: 'metisS' }, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [], cues: [], shots: [], shake: [], flash: [], fx: [], text: [], glitch: [], cinema: [], embers: [], props: [], tints: [], black: [], freeze: [], slow: [], domains: {}, actors: {}, voices: {}, lightsOut: [], sets: {} };
tl.voices = { narr: { words: words.filter((w) => w.speaker === 'narrator').map((w) => [w.start, w.end]) }, whisper: { words: words.filter((w) => w.speaker === 'whisper').map((w) => [w.start, w.end]) } };
const A = (actor, action, t0, t1, params) => tl.cues.push({ actor, action, t0, t1, params: params || {} });
const TR = (name, t0, t1, v, ease) => (tl.tracks[name] = tl.tracks[name] || []).push({ t0, t1, v, ease });
const STEP = (name, t, v) => TR(name, Math.max(0, t - 0.03), Math.max(0.01, t - 0.02), v);   // instant value change just before a cut
const whip = (dir, dur) => ({ tr: { type: 'whip', dur: dur || 0.2, dir } });

// ---------------------------------------------------------------- marks (audio)
const T = { snap: MARK.snap, apol: MARK.apollodorus, married: MARK.married, warned: MARK.warned, swallowHer: MARK.swallow_her, father: MARK.father, dared: MARK.dared, hammer: MARK.hammer,
  hatchetEnd: MARK.hatchet_end, crash: MARK.crash, athena: MARK.athena, shout: CUES.athena_shout, son: MARK.son, feast: MARK.feast, musicCut: MARK.music_cut, eyeOpen: MARK.eye_open, cta: MARK.cta,
  boltGrip: CUES.bolt_grip, shatter: 17.0, shatterEnd: 17.5, crackFrom: 15.5 };
const END = Math.min(DUR, MARK.hook + SECJ.duration);

// ---------------------------------------------------------------- shot start times (real seconds; cut on words)
const C = {
  1: 0, 2: W('child', 1.5), 3: T.snap, 4: SS('Because') + 0.3 /* J-cut: "Because..." heard 5.24, picture cuts at 5.54, straight cut no dip */, 5: SS('His father'), 6: W('fall', 9.6), 7: SS('So he swallowed'), 8: SS('So he swallowed') + 2.24, 9: W('stone', 15), 10: W('Zeus', 16),
  11: T.shatterEnd /* flash after the shatter -> othrys, 0.08 before "Later" */, 12: W('Metis', 19.1), 13: W('Cronus', 21.2), 14: W('children', 23.8, 0.2),
  15: SS('Surely') + 2.45, 16: W('married', 28.2), 17: W('Hesiod', 29.4), 18: T.warned - 1.2 /* J-cut: the floor whispers before "But Earth..." */, 19: W('Heaven', 33.4), 20: W('daughter', 34.4), 21: W('father', 35.5), 22: T.boltGrip - 0.04,
  23: W('and', 37.7), 24: W('deceived', 39.2), 25: W('cunning', 40.4), 26: T.swallowHer, 27: SS('He swallowed') + 2.26, 28: SS('The woman') + 1.84, 29: W('inside', 48.2), 30: W('for', 49.9), 31: T.father, 32: T.dared, 33: 56.36,
  34: W('fires', 57.8), 35: W('against', 59.3), 36: W('Soon', 60.6), 37: W('skull', 61.6), 38: W('to', 62.8), 39: W('If', 64.1), 40: 65.3, 41: W('Devising', 66.8),
  42: W('So', 68.3), 43: W('say', 70.1), 44: W('raised', 70.8), 45: W('hatchet', 72.0), 46: T.hatchetEnd, 47: T.hatchetEnd + 0.82, 48: T.crash,
  49: W('armed', 76.1), 50: T.shout, 51: W('shout', 79.1), 52: W('He', 80.0), 53: W('The', 81.6), 54: T.son - 0.3, 55: T.feast, 56: W('if', 87.2, 0.4), 57: T.musicCut + 0.29, 58: W('Like', 91.5),
  59: W('heartbeat', 92.2, 0.7), 60: T.musicCut + 5.09, 61: T.musicCut + 6.5, 62: T.eyeOpen, 63: W('yet', 99) + 0.82, 64: W('Comment', 102.6, -0.2),
};
Object.assign(C, { 32: 54.47, 33: 56.33, 34: 58.17, 35: 59.85, 37: 62.43, 38: 62.82, 39: 64.09, 40: 65.71, 43: 69.68 });   // escalation: cut lengths ~2.0 (52-60) -> 1.6 (60-67) -> 1.2 (67-74)
C['13b'] = r3(W('vomited', 22.1, 0.9)); C['14b'] = r3(C[14] + 1.5); C['62b'] = r3(W('yet', 99) - 0.8);
C['10b'] = r3(16.75); C['26b'] = r3(T.swallowHer + 1.1);
C[14] = r3(C[14]); C[56] = r3(C[56]); C[59] = r3(C[59]);
for (let i = 2; i <= 64; i++) if (!(C[i] > C[i - 1])) throw new Error('shot order ' + i);

// ---------------------------------------------------------------- scenes / ids / sizes
const VASE = 'vase', OTH = 'othrys', STM = 'olympus-storm', FST = 'olympus-feast';
tl.scenes = [{ t0: 0, s: VASE }, { t0: C[11], s: OTH }, { t0: C[15], s: STM }, { t0: C[55], s: FST }];
const HEADSZ = { 'zeus-bf': 190, 'cronus-bf': 304, 'rhea-bf': 150, 'babe-bf': 130, zeus: 230, 'zeus-shadow': 300, metis: 170, athena: 190, hephaestus: 180, cronus: 700 };
const GYV = 1400, GY = 1090;            // vase ground / SVG floor
const SCV = { zeus: 1.15, cronus: 0.95, rhea: 1.1, babe: 1.0 };            // bf scales on the pot
const SCS = { zeus: 0.62, metis: 0.75, athena: 0.58, heph: 0.55, cronus: 0.2, shadow: 0.9 };   // SVG scales

// ---------------------------------------------------------------- shots
let PK = 0; const SHOTS = []; const IDX = {};
const S = (n, type, o) => { o = Object.assign({}, o || {}); const t = C[n]; if (t === undefined) throw new Error('shot ' + n); if (!o.push) o.push = type === 'ecu' ? 1.22 : type === 'wide' ? 1.1 : 1.14; if (!o.pan) { PK++; const a = type === 'ecu' ? 14 : type === 'cu' ? 22 : 44; o.pan = [PK % 2 ? a : -a, PK % 3 ? -8 : 8]; } IDX[n] = SHOTS.length; SHOTS.push(Object.assign({ t, type, n }, o)); };
// vertical frame: eye on the upper third (screen y ~ 640 of 1920) -> cy = head y + 320/zoom
const cuZ = (kind, sc, fill) => fill * 1080 / (HEADSZ[kind] * sc);
const CU = (n, kind, actor, sc, fill, o) => { const z = cuZ(kind, sc, fill); S(n, 'cu', Object.assign({ actor, fill, dy: Math.round(300 / z) }, o || {})); };
const EC = (n, actor, at, zoom, o) => S(n, 'ecu', Object.assign({ actor, at, zoom, dy: Math.round((at === 'eye' ? 320 : 240) / zoom) }, o || {}));
// bf vase: theta (cylinder curvature) per shot, flatter for closer shots (ecu/cu = lower theta + zoom, never 3D pan)
const THETA = [[1, 52], [2, 40], [3, 56], [4, 60], [5, 34], [6, 44], [7, 56], [8, 42], [9, 58], [10, 36]];

// vase shots #1..#10  (Zeus left L, Metis proxy right R, Cronus L / Rhea R further round the pot)
const XZ = 420, XM = 760, XC = 1500, XR = 1990;
EC(1, 'zeusV', 'mouth', 1.5, { dutch: 3, dutchTo: 5, push: 1.3, pan: [-26, 6], hand: 0.5, ...whip(1, 0.18) });                    // #1 jaw opens wrong; silver shape R
CU(2, 'zeus-bf', 'zeusV', SCV.zeus, 0.95, { dutch: -2, push: 1.14, pan: [-22, 0], hand: 0.3 });                                       // #2 regal face, chin up (flash 1.7 = sn-fx)
S(3, 'insert', { cx: 640, cy: 1010, zoom: 1.28, push: 1.07, pan: [34, -6], hand: 0.4 });                                                // #3 ots (Metis back R lower), shadow jaw (hard cut -> #4)
S(4, 'wide', { cx: XC, cy: 1000, zoom: 1.05, push: 1.1, pan: [-34, -6], hand: 0.3 });                                                // #4 Cronus in the cave (pot turned dark)
EC(5, 'cronusV', 'eye', 3.0, { push: 1.18, pan: [10, 0] });                                                                           // #5 the eye opens
CU(6, 'cronus-bf', 'cronusV', SCV.cronus, 0.85, { dutch: 2, push: 1.1, pan: [60, 0] });                                              // #6 profile, sickle, head turns to the empty rack
S(7, 'low', { x: XC + 40, zoom: 1.3, ground: 0.88, sy: 1.12, push: 1.08, pan: [0, 0] });                                              // #7 KHUNG A (cam shared with #26)
S(8, 'insert', { cx: XR - 40, cy: 1040, zoom: 2.2, push: 1.1, pan: [-16, 4] });                                                       // #8 Rhea swaddles the stone
S(9, 'wide', { cx: 1760, cy: 1020, zoom: 1.12, push: 1.1, pan: [60, 0], hand: 0.3 });                                                 // #9 Rhea (back) lifts the bundle, coal light on her
EC(10, 'cronusV', 'mouth', 2.4, { push: 1.2, pan: [-18, 0], ...whip(-1, 0.18) });
S('10b', 'insert', { cx: XC + 100, cy: 900, zoom: 1.1, push: 1.02, pan: [6, 0] });                                                      // #10b Cronus whole body: same screen pos/pose as the SVG Cronus at 17.25 (bridge)                                                    // #10 mouth shuts on the bundle; crack, SHATTER 17.0

// SVG shots #11..#64
S(11, 'wide', { scene: OTH, cx: 540, cy: 590, zoom: 1.1, push: 1.04, pan: [0, 0] });                           // #11 Metis' hand + silver cup, no face (PLATE 17.56)
CU(12, 'metis', 'metisS', SCS.metis, 0.85, { push: 1.1, pan: [-28, 0], ...whip(1, 0.22) });                                             // #12 Metis' face, calm
EC(13, 'cronusS', 'mouth', 2.0, { slow: 0.5, push: 1.2, pan: [0, 10] });                                                              // #13 Cronus doubles over, stone then 5 shadows (slow 0.5)
S('13b', 'insert', { cx: 420, cy: 1040, zoom: 1.7, push: 1.12, pan: [-30, 0] });                                                   // #13b stone + 5 gold shades on the floor
CU(14, 'zeus', 'zeusS', SCS.zeus, 0.8, { push: 1.12, pan: [26, 0], ...whip(-1, 0.2) });                                                // #14 Zeus watches the gold shades; stooped wall shadow one beat
S('14b', 'wide', { cx: 560, cy: 800, zoom: 1.4, push: 1.08, pan: [30, 0] });                                                      // #14b wall shadow stoops like Cronus
S(15, 'high', { scene: STM, x: 360, zoom: 2.1, ground: 0.66, sy: 0.74, push: 1.1, pan: [30, -10] });                                  // #15 throne, long shadow
S(16, 'wide', { cx: 330, cy: 830, zoom: 2.4, push: 1.06, pan: [22, 0] });                                                            // #16 Zeus L small / Metis R far
CU(17, 'metis', 'metisS', SCS.metis, 0.85, { push: 1.12, dutch: 2, dutchTo: -1, pan: [-40, 6], rack: { bg: 3 } });                                             // #17 wisest
S(18, 'low', { x: 400, zoom: 2.2, ground: 0.9, sy: 1.1, push: 1.12, dutch: 3, dutchTo: 1, pan: [10, 4] });                                      // #18 cracked floor glows (whisper leads)
CU(19, 'zeus', 'zeusS', SCS.zeus, 0.85, { dutch: 0, push: 1.12, pan: [-14, 10] });                                                    // #19 looks up, lightning in the eye
S(20, 'wide', { cx: 450, cy: 830, zoom: 2.3, push: 1.1, pan: [-24, 0], hand: 0.4 });                                                  // #20 ots: Metis' back R, Zeus far L listening
CU(21, 'zeus', 'zeusS', SCS.zeus, 0.8, { push: 1.1, pan: [12, 0] });                                                                   // #21 eyes slide away, jaw tight
S(22, 'follow', { actor: 'zeusS', dx: 30, dy: -320, zoom: 2.3, push: 1.2, hand: 0.4 });                                                                               // #22 grips the bolt till it shakes
S(23, 'low', { actor: 'zeusS', zoom: 1.3, ground: 0.86, sy: 1.12, push: 1.12, pan: [40, 0], ...whip(1, 0.2) });                         // #23 stands up into the lightning
CU(24, 'zeus', 'zeusS', SCS.zeus, 0.8, { dutch: 2, dutchTo: 0, push: 1.12, pan: [-16, 0] });                                           // #24 smile on the mouth, eyes cold (no glint)
EC(25, 'metisS', 'eye', 4.4, { push: 1.2 });                                                                                          // #25 Metis glances, wary
S(26, 'low', { x: 480, zoom: 2.2, ground: 0.88, sy: 1.12, push: 1.08, pan: [0, 0] });                                                 // #26 KHUNG B = #7 cam: shadow jaw 1.6, silver spark into it
S('26b', 'ecu', { actor: 'zshS', at: 'mouth', zoom: 2.0, push: 1.15, pan: [-12, 0] });                                                    // #26b the shadow's mouth takes the silver
S(27, 'insert', { cx: 640, cy: 1010, zoom: 1.9, push: 1.12, dutch: 1.5, dutchTo: 0, pan: [18, 6] });                                    // #27 the empty cup rolls
CU(28, 'zeus', 'zeusS', SCS.zeus, 0.85, { push: 1.12, pan: [-26, 0] });                                                                // #28 dark eyes, empty R (PLATE Theogony)
S(29, 'insert', { cx: 380, cy: 840, zoom: 2.4, push: 1.1, dutch: 1.5, dutchTo: 0, pan: [10, 6] });                                      // #29 belly pulses indigo
S(30, 'follow', { actor: 'zeusS', dx: 40, dy: -230, zoom: 2.3, push: 1.06, pan: [160, 0] });                                           // #30 walks the colonnade, shadow lags
S(31, 'low', { x: 470, zoom: 2.0, ground: 0.86, sy: 1.12, push: 1.1, pan: [-18, 0], ...whip(-1, 0.2) });                              // #31 his shadow is Cronus
S(32, 'wide', { cx: 220, cy: 890, zoom: 2.9, push: 1.05, pan: [-30, 0] });                                                             // #32 tiny Zeus, empty hall
S(33, 'high', { x: 1000, zoom: 1.25, ground: 0.6, sy: 0.8, push: 1.1, dutch: 4, dutchTo: 2, pan: [-60, 0] });                                                                       // #33 POV: empty corridor
S(34, 'insert', { cx: 480, cy: 700, zoom: 1.6, push: 1.14, dutch: 3, dutchTo: 1, pan: [18, 0] });                                      // #34 brazier flame leans against the wind
S(35, 'low', { x: 420, zoom: 2.3, ground: 0.86, sy: 1.12, push: 1.08, pan: [-50, 0] });                                               // #35 every flame leans to Zeus
CU(36, 'zeus', 'zeusS', SCS.zeus, 0.8, { push: 1.14, pan: [-20, 0], ...whip(-1, 0.14) });                                              // #36 head snaps round, "tick"
EC(37, 'zeusS', 'head', 2.2, { push: 1.25, hand: 0.5, dy: 120 });                                                                      // #37 temple, hammer
if (0) CU(38, 'zeus', 'zeusS', SCS.zeus, 0.85, { dutch: 5, dutchTo: 3, push: 1.12, pan: [10, 6] });                                           // #38 clutches his head
S(39, 'insert', { cx: 280, cy: 560, zoom: 1.9, push: 1.1, dutch: 2, dutchTo: 0, pan: [14, 0] });                                       // #39 wall shadow opens its jaw
EC(40, 'zeusS', 'belly', 2.4, { push: 1.15, dutch: -3, dutchTo: 0 });                                                                       // #40 POV down at the chest: indigo glow on the beat
CU(41, 'zeus', 'zeusS', SCS.zeus, 0.9, { push: 1.08, pan: [-12, 0], ...whip(1, 0.14) });                                               // #41 listens, eyes dart
S(42, 'low', { x: 560, zoom: 2.1, ground: 0.9, sy: 1.12, push: 1.05, pan: [-20, 0], ...whip(1, 0.2) });                                // #42 Zeus kneels L, Hephaestus raises the bronze hatchet R
EC(43, 'zeusS', 'eye', 4.4, { push: 1.22, hand: 0.8 });                                                                                // #43 eyes lift, wide
S(44, 'follow', { actor: 'zeusS', dx: 30, dy: -300, zoom: 1.9, push: 1.1, pan: [30, 0], ...whip(-1, 0.14) });                                                // #44 both hands up
S(45, 'insert', { cx: 780, cy: 380, zoom: 2.0, push: 1.1, pan: [8, 0] });                                                              // #45 hatchet at the peak (freeze 3 frames)
CU(46, 'zeus', 'zeusS', SCS.zeus, 0.85, { slow: 0.4, push: 1.1, pan: [0, 6] });                                                        // #46 slumps, hair falls (slow 0.4, silence)
EC(47, 'zeusS', 'eye', 4.2, { slow: 0.3, push: 1.18, crash: { at: T.crash - 0.12, dur: 0.12, k: 1.6 } });                              // #47 eye freezes, white BEFORE the hatchet lands (74.86)
S(48, 'wide', { cx: 470, cy: 840, zoom: 2.1, push: 1.08, pan: [-20, 0] });                                                            // #48 crack of light on the wall shadow, Athena steps out R
S(49, 'insert', { cx: 760, cy: 780, zoom: 1.7, push: 1.1, pan: [30, 0], hand: 0.5 });                                                   // #49 ots: Athena in gold (Olympus shakes)
CU(50, 'athena', 'athenaS', SCS.athena, 0.85, { push: 1.1, pan: [-10, 0], hand: 0.8 });                                                // #50 mighty shout
EC(51, 'zeusS', 'eye', 4.4, { push: 1.18 });                                                                                          // #51 eyes slide away, afraid
CU(52, 'athena', 'athenaS', SCS.athena, 0.8, { push: 1.1, pan: [-28, 0] });                                                            // #52 calm, eye to eye with him
S(53, 'low', { x: 520, zoom: 2.0, ground: 0.88, sy: 1.12, push: 1.1, dutch: 2, dutchTo: 0, pan: [10, 0] });                             // #53 Athena stands, Zeus small and kneeling
EC(54, 'zeusS', 'eye', 3.4, { push: 1.12, pan: [24, 0], crash: { at: T.feast - 0.12, dur: 0.12, k: 1.5 } });               // #54 "And the son?": smash cut white to the feast
S(55, 'wide', { scene: FST, cx: 440, cy: 820, zoom: 2.4, push: 1.06, pan: [0, 0] });                                                   // #55 KHUNG C1 (cam shared with #60)
S(56, 'low', { actor: 'zeusF', zoom: 2.3, ground: 0.86, sy: 1.12, push: 1.12, pan: [20, 0], ...whip(1, 0.2) });                       // #56 laughs, raises the kylix
S(57, 'insert', { cx: 760, cy: 900, zoom: 2.5, push: 1.12, dutch: 3, dutchTo: 1, pan: [-10, 0] });                                      // #57 wine ripples to the heartbeat (music cut 89.21)
CU(58, 'zeus', 'zeusF', SCS.zeus, 0.85, { push: 1.12, pan: [-24, 0] });                                                                // #58 smile dies, eyes drop to the cup
EC(59, 'zeusF', 'hand', 3.0, { dutch: 5, dutchTo: 3, push: 1.25, hand: 0.6 });                                                         // #59 hand on the belly; braziers die one by one
S(60, 'wide', { cx: 440, cy: 820, zoom: 2.4, push: 1.06, pan: [0, 0] });                                                               // #60 KHUNG C2 = #55 (cold)
CU(61, 'zeus', 'zeusF', SCS.zeus, 0.9, { push: 1.08, pan: [14, 0] });                                                                  // #61 cold face (silence 96.2..96.98)
EC(62, 'zshF', 'eye', 3.8, { push: 1.15, pan: [0, 0], hand: 0.2 });                                                                    // #62 a woman's eye opens in the wall shadow; "Not... yet."
S('62b', 'cu', { actor: 'zshF', at: 'eye', zoom: 3.0, dy: 107, push: 1.12, pan: [0, 0] });                                       // #62b the whispered 'yet': the eye widens
S(63, 'wide', { cx: 450, cy: 820, zoom: 3.0, push: 0.8, pan: [0, 0] });                                                              // #63 slow pull-out, Zeus inside his own shadow (CTA 100.66)
EC(64, 'zeusF', 'eye', 5.2, { push: 1.05, pan: [0, 0], hand: 0.1 });                                                                   // #64 white eyes, hold to the end

// ---------------------------------------------------------------- tracks (sets) : vase
TR('dark', 0, 0.01, 0); STEP('dark', C[4], 1);                       // Cronus cave grading from #4
TR('glaze', 0, 0.01, 1); TR('flick', 0, 0.01, 0.6);
TR('crack', 0, 0.01, 0); TR('crack', T.crackFrom, T.shatter, 1, 'in');   // "...and baby Zeus survived": cracks run
TR('shatter', 0, 0.01, 0); TR('shatter', T.shatter, T.shatterEnd, 1, 'inOut');
TR('theta', 0, 0.01, THETA[0][1]); for (const [n, th] of THETA.slice(1)) STEP('theta', C[n], th);
TR('rot', 0, 0.01, 0);
// storm / feast
TR('storm', 0, 0.01, 0.5); TR('cold', 0, 0.01, 0); TR('cold', C[60] - 0.02, C[60], 1); TR('beat', 0, 0.01, 0); TR('beat', C[57], C[57] + 0.01, 1);
tl.sets = { vase: { panel: [64, 2200], crack: { x: 1900, y: 1250 }, coals: [XC - 200, XR - 100] } };

// ---------------------------------------------------------------- actors
const rim = (c, px) => ({ rim: c, rimPx: px });
tl.actors = {
  // --- vase (black-figure). Everything faces +x; flip -1 = faces left. Zeus/Cronus LEFT, Metis/Rhea RIGHT.
  zeusV: Object.assign({ kind: 'zeus-bf', variant: 1, x: XZ, y: GYV, scale: SCV.zeus, flip: 1, z: 3, scenes: [VASE] }, rim('#fff3c4', 4)),
  metisV: Object.assign({ kind: 'rhea-bf', variant: 1, x: XM, y: GYV, scale: SCV.zeus, flip: -1, z: 2, scenes: [VASE] }, rim('#dfe6f0', 6)),            // Metis stand-in (white-skinned woman, silhouette)
  zshV: { kind: 'zeus-shadow', x: XZ - 150, y: GYV - 40, scale: 1.2, flip: 1, z: 1, scenes: [VASE] },
  cronusV: Object.assign({ kind: 'cronus-bf', variant: 1, x: XC, y: GYV, scale: SCV.cronus, flip: 1, z: 3, scenes: [VASE] }, rim('#c2340f', 5)),
  rheaV: Object.assign({ kind: 'rhea-bf', variant: 1, x: XR, y: GYV, scale: SCV.rhea, flip: -1, z: 3, scenes: [VASE] }, rim('#c2340f', 4)),
  babeV: { kind: 'babe-bf', x: XR - 70, y: GYV, scale: SCV.babe, flip: -1, z: 2, scenes: [VASE] },
  // --- SVG
  metisS: Object.assign({ kind: 'metis', x: 780, y: GY, scale: SCS.metis, flip: -1, z: 2, scenes: [OTH, STM] }, rim('#cfd8ff', 4)),
  cronusS: Object.assign({ kind: 'cronus', x: 440, y: GY, scale: 0.42, flip: 1, z: 2, scenes: [OTH] }, rim('#c2340f', 12)),
  zeusS: Object.assign({ kind: 'zeus', variant: 0, x: 330, y: GY, scale: SCS.zeus, flip: 1, z: 3, scenes: [OTH, STM] }, rim('#ffd45a', 4)),
  zshS: { kind: 'zeus-shadow', x: 330, y: GY - 30, scale: SCS.shadow, flip: 1, z: 1, scenes: [OTH, STM] },
  hephS: Object.assign({ kind: 'hephaestus', x: 820, y: GY, scale: SCS.heph, flip: -1, z: 3, scenes: [STM] }, rim('#fff3c4', 8)),
  athenaS: Object.assign({ kind: 'athena', x: 800, y: GY, scale: SCS.athena, flip: -1, z: 3, scenes: [STM] }, rim('#f0b070', 5)),
  zeusF: Object.assign({ kind: 'zeus', variant: 1, x: 420, y: GY, scale: SCS.zeus, flip: 1, z: 3, scenes: [FST] }, rim('#ffcf80', 4)),
  zshF: { kind: 'zeus-shadow', x: 420, y: GY - 30, scale: SCS.shadow, flip: 1, z: 1, scenes: [FST] },
};
const VIS = (a, ...w) => { tl.actors[a].vis = w; };
VIS('zeusV', [0, C[4] + 0.1]); VIS('metisV', [0, C[4] + 0.1]); VIS('zshV', [C[3], C[4] + 0.1]);
VIS('cronusV', [C[4] - 0.1, C[11]]); VIS('rheaV', [C[8] - 0.1, C[11]]); VIS('babeV', [T.crackFrom - 0.1, C[11]]);
VIS('metisS', [C[11], C[15] + 99]); VIS('cronusS', [C[11], C[14]]); VIS('zeusS', [C[14], C[55]]); VIS('zshS', [C[14], C[55]]);
VIS('hephS', [C[42] - 0.1, T.crash]); VIS('athenaS', [T.crash, C[55]]); VIS('zeusF', [C[55], DUR]); VIS('zshF', [C[55], DUR]);
tl.actors.metisS.vis = [[C[11], C[14]], [C[15], C[26] + 1.4]];   // swallowed at 41.6..43.5 (alpha fade by cue)

// ================================================================ cues (actions = sn-motion rigs.js ACTIONS)
// hook (vase)
A('zeusV', 'bf-jaw-wide', 0, C[2], { sil: [0.85, 0.85] });                                                           // #1 jaw wide (valid only with sil > 0.7)
A('zeusV', 'bf-keraunos-hold', C[2], C[4] + 0.1, { sil: [0, 0] });                                                   // #2-#3 chest, chin up, bolt tilted
A('metisV', 'idle', 0, C[3], { x: [XZ + 300, XZ + 70], y: [GYV, GYV - 330], scale: [1.15, 0.35], alpha: [1, 0.15], sil: [0.9, 0.9], pose: { bundle: 0, hold: 0 } });   // #1-#2 the silver woman is drawn into the open jaw
A('metisV', 'idle', C[3], C[4] + 0.1, { x: [940, 960], y: [GYV + 80, GYV + 80], scale: 1.9, sil: [0.95, 0.95], pose: { bundle: 0, hold: 0 } });   // #3 her back, big, lower R
A('zshV', 'jaw-open', C[3], C[4] + 0.1, { lag: 2, from: 0.3, to: 0.45 });                                            // #3 shadow opens its jaw, Zeus smiles
// Cronus cave
A('cronusV', 'bf-idle-breathe', C[4] - 0.1, C[5], {});                                                               // #4
A('cronusV', 'bf-eye-open', C[5], C[6], {});                                                                         // #5
A('cronusV', 'bf-sickle-turn', C[6], C[7], {});                                                                      // #6
A('cronusV', 'bf-lean-swallow', C[7], C[8], {});                                                                     // #7 KHUNG A
A('cronusV', 'bf-idle-breathe', C[8], C[10], { pose: { harpe: 0, aF: [-6, 0], head: 3 } });                          // #8-#9 receives the bundle
A('cronusV', 'bf-jaw-close', C[10], C[11], {});                                                                      // #10 jaw 1 -> 0
A('rheaV', 'bf-swaddle', C[8] - 0.1, C[9], {});                                                                      // #8
A('rheaV', 'bf-offer-up', C[9], C[11], { x: [XR, XR - 30], sil: [0.9, 0.9] });                                       // #9 back silhouette lifts the bundle
A('babeV', 'bf-wriggle', T.crackFrom - 0.1, C[11], { x: [XR - 70, XR - 200] });                                      // baby Zeus gets away 15.5..17.0

// ---- othrys #11..#14 (+ sub-cuts 13b, 14b)
A('metisS', 'offer-cup', C[11], C[12], { x: [780, 780] });                                                           // #11
A('metisS', 'calm', C[12], C[14], { x: [780, 780] });                                                                // #12
A('cronusS', 'idle', C[11], C[13], { x: [440, 440], pose: { jaw: 0, retch: 0, bodyRot: 6 } });
A('cronusS', 'retch', C[13], C[14], { v: 0.8, x: [440, 440] });                                                                     // #13 bends double
A('zeusS', 'idle-regal', C[14], C['14b'], { x: [420, 420], pose: { dark: 0.4 } });                                   // #14
A('zeusS', 'fear-jaw', C['14b'], C[15], { x: [420, 420] });
A('zshS', 'hunch-cronus', C['14b'], C[15], { x: [700, 700] });                                                       // #14b wall shadow stoops one beat
// ---- storm
A('zeusS', 'sit-enthroned', C[15], C[16], { x: [360, 360] });                                                        // #15
A('zeusS', 'stride-throne', C[16], C[17], { x: [260, 330] });                                                        // #16
A('zeusS', 'idle-regal', C[17], C[19], { x: [330, 330] });                                                           // #17-#18
A('metisS', 'calm', C[15], C[19], { x: [800, 800] });
A('zeusS', 'listen-wary', C[19], C[21], { x: [330, 330], pose: { look: 0.6, lookY: -0.8 } });                        // #19-#20
A('metisS', 'plead', C[19], C[20], {});
A('metisS', 'wary', C[20], C[24], {});
A('zeusS', 'fear-jaw', C[21], C[22], {});                                                                            // #21
A('zeusS', 'grip-bolt', C[22], C[23], {});                                                                           // #22
A('zeusS', 'walk', C[23], C[24], { x: [330, 420], speed: 0.8 });                                                     // #23 stands into the lightning
A('zeusS', 'speak-sweet', C[24], C[26], { x: [420, 420], say: 1 });                                                  // #24 smile + cold eyes
A('metisS', 'recoil', C[24], C[26], {});
A('zshS', 'jaw-open', C[26], C[27], { x: [420, 420], y: [GY - 30, GY - 30], scale: 1.3, lag: 2, from: 0.3, to: 1.6 }); // #26 KHUNG B shadow jaw 1.6
A('metisS', 'swallowed-fade', C[26], C[26] + 1.4, { alpha: [1, 0] });
A('zeusS', 'idle-regal', C[26], C[28], { x: [420, 420], pose: { suck: 1 } });
A('zeusS', 'listen-wary', C[28], C[29], { x: [420, 420], pose: { eyeCold: 0.6, look: 0.8 } });                       // #28 dark eyes
A('zeusS', 'hand-belly', C[29], C[30], { x: [420, 420], belly: 0.15 });                                              // #29 belly pulses
A('zeusS', 'walk', C[30], C[31], { x: [200, 880], speed: 0.62 });                                                    // #30 along the colonnade
A('zshS', 'follow', C[30], C[31], { x: [200, 880], lag: 3, walk: 1 });
A('zeusS', 'sit-enthroned', C[31], C[32], { x: [420, 420] });                                                        // #31
A('zshS', 'hunch-cronus', C[31], C[32], { x: [560, 560], scale: 1.1 });
A('zeusS', 'idle-regal', C[32], C[34], { x: [220, 220], scale: 0.5 });                                               // #32 tiny
A('zeusS', 'listen-wary', C[34], C[36], { x: [420, 420], scale: SCS.zeus });                                         // #34-#35
A('zeusS', 'spin-head', C[36], C[37], {});                                                                           // #36
A('zeusS', 'pain', C[37], C[38], { v: 0.3 });                                                                        // #37
A('zeusS', 'clutch-head', C[38], C[40], {});                                                                         // #38-#39
A('zshS', 'jaw-open', C[39], C[40], { x: [420, 420], lag: 3, from: 0.3, to: 0.5 });                                  // #39
A('zeusS', 'hand-belly', C[40], C[41], { belly: 0.4 });                                                              // #40
A('zeusS', 'listen-wary', C[41], C[42], {});                                                                         // #41
A('zeusS', 'kneel-collapse', C[42], C[43], { x: [330, 330] });                                                       // #42
A('hephS', 'raise-hatchet', C[42] - 0.1, C[45], { x: [840, 840], from: 0.5, to: 1 });                                // #42-#44
A('zeusS', 'reach-up-brace', C[43], C[46], {});                                                                      // #43-#45
A('hephS', 'swing-stop', C[45], T.crash, { stop: 0.85 });                                                            // #45 stops before contact
A('zeusS', 'pain', C[46], T.crash, { v: 1 });                                                                        // #46-#47
A('zeusS', 'kneel-collapse', T.crash, C[54], { x: [330, 330], pose: { fear: 0.7 } });                                // #48.. kneeling
A('zshS', 'idle', T.crash, C[50], { x: [330, 330] });
A('athenaS', 'rise-from-light', T.crash, C[49], { to: 0.6 });                                                        // #48
A('athenaS', 'stand-guard', C[49], C[50], {});                                                                       // #49
A('athenaS', 'shout', C[50], C[51], {});                                                                             // #50
A('athenaS', 'stand-guard', C[51], C[53], {});                                                                       // #51-#52
A('athenaS', 'spear-raise', C[53], C[55], {});                                                                       // #53
// feast
A('zeusF', 'toast', C[55], C[57], { x: [420, 420] });                                                                // #55-#56
A('zeusF', 'smile-fade', C[57], C[59], { cup: 1 });                                                                  // #57-#58
A('zeusF', 'hand-belly', C[59], C[60], { belly: 0.8 });                                                              // #59
A('zeusF', 'idle-regal', C[60], C[64], { pose: { eyeCold: 1, belly: 0.8, aura: 0.3, dark: 0.8, cup: 0 } });         // #60-#63
A('zeusF', 'stare-white', C[64], DUR, {});                                                                           // #64 white eyes (only here)
A('zshF', 'eye-open', C[62], DUR, { x: [540, 540], scale: 1.6 });                                                    // #62 woman's eye in the wall shadow

// props: cup (stand-in = kylix; sn-fx / sn-set swap in the silver cup), kylix on the table
tl.props.push({ type: 'kylix', x: 880, y: 930, scale: 0.8, z: 3, scene: OTH });                                       // #11 cup in Metis' hand (stand-in)
tl.props.push({ type: 'kylix', x: 700, y: 1010, scale: 0.9, z: 3, scene: STM });                                      // #27 the cup rolls empty
tl.props.push({ type: 'kylix', x: 760, y: 925, scale: 0.9, z: 3, scene: FST });                                       // #57 kylix, wine beats
tl.props.push({ type: 'stone-swaddle', x: 360, y: 1080, scale: 1.2, z: 2, scene: OTH });                              // #13 the stone coughed up

// cup rolls empty (#27): kylix tilt 0 -> 85 deg
TR('tilt', 0, 0.01, 0); TR('tilt', C[27], C[27] + 0.5, 85, 'out');
// on-screen text: hook slam + snap line, CTA (captions are cut under these windows by the caption step)
const TX = (t0, t1, text, x, y, size, o) => tl.text.push(Object.assign({ t0: r3(t0), t1: r3(t1), text, x, y, size, color: '#f2f0ea', anim: 'fade' }, o || {}));
TX(0.0, 2.9, 'HE ATE HIS WIFE.', 540, 330, 92, { anim: 'slam', shadow: '#7a0a18', shadowDx: 6, shadowDy: 8 });
TX(T.snap, C[4] + 0.1, "SHE'S STILL INSIDE.", 540, 330, 72, { anim: 'slam', shadow: '#7a0a18', shadowDx: 5, shadowDy: 7 });
TX(T.cta, DUR - 0.1, 'MONSTER... OR JUST AFRAID?\nCOMMENT.', 540, 300, 58, { anim: 'blink', color: '#ffffff', shadow: '#000', bg: { fill: '#0a0610', stroke: '#b5532a', sw: 5 } });
tl.captionOff = [[0, C[4] + 0.1], [T.cta, DUR]];

// freeze (hatchet peak), slow-mo handled per shot
tl.freeze.push({ t0: r3(T.hatchetEnd - 0.2), dur: 0.1 });

// ================================================================ finish
tl.shots = SHOTS.sort((a, b) => a.t - b.t);
tl.shots.forEach((s) => { delete s.n; });
const CLOSE = new Set(['cu', 'ecu', 'reaction']);
let warn = 0;
for (let i = 1; i < tl.shots.length; i++) { const a = tl.shots[i - 1], b = tl.shots[i]; if (a.type === b.type) { console.log('WARN adjacent same type', a.type, a.t.toFixed(2), b.t.toFixed(2)); warn++; } if (b.t - a.t > 2.6) console.log('note long shot', a.t.toFixed(2), (b.t - a.t).toFixed(2)); }
{ const last = tl.shots[tl.shots.length - 1]; if (END - last.t > 2.6) console.log('note long last shot', last.t.toFixed(2), (END - last.t).toFixed(2)); }
// ---- fx hook (sn-fx): ./fx.js exports (tl, ctx) => void and fills tl.fx / tl.flash / tl.shake / tl.lightsOut / sets.bolts / texts ...
if (fs.existsSync(path.join(__dirname, 'fx.js'))) require('./fx.js')(tl, { C, T, W, SS, A, TR, STEP, r3, CUES, MARK, DUR });
const nClose = tl.shots.filter((s) => CLOSE.has(s.type)).length;
fs.writeFileSync(path.join(__dirname, 'timeline.json'), JSON.stringify(tl));
console.log(`wrote timeline.json: ${tl.shots.length} shots (${nClose} close = ${(100 * nClose / tl.shots.length).toFixed(0)}%), ${tl.cues.length} cues, duration ${DUR}, warnings ${warn}`);
