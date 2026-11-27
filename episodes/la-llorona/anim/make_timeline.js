// la-llorona timeline (64 shots). Sentence anchors come from audio/sections.json, words from audio/words.json (re-aligned with faster-whisper).
//   node episodes/la-llorona/anim/make_timeline.js  -> anim/timeline.json
// Derived from episodes/kuchisake-onna/anim/make_timeline.js (v5 smoothness rules: no fast sin(), soft ease, hand <= 1.2, slow-mo via shot.slow).
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const AU = path.join(__dirname, '../audio');
const words = JSON.parse(fs.readFileSync(path.join(AU, 'words.json'), 'utf8'));
const SEC = JSON.parse(fs.readFileSync(path.join(AU, 'sections.json'), 'utf8')).sentences;
const CUES = JSON.parse(fs.readFileSync(path.join(AU, 'cues.json'), 'utf8'));
let DUR = 0; try { DUR = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${AU}/mix-test.mp3"`).toString()); } catch (e) { DUR = words[words.length - 1].end + 1.2; }
DUR = Math.round(DUR * 100) / 100;
const SS = (i) => SEC[i].start, SE = (i) => SEC[i].end;     // sentence start / end by index (see sections.json)
const spk = (n) => words.filter((w) => w.speaker === n).map((w) => [w.start, w.end]);

const tl = { fps: 30, duration: DUR, sides: { left: 'llo', right: 'mat' }, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [], cues: [], shots: [], shake: [], flash: [], fx: [], text: [], glitch: [], cinema: [], embers: [], props: [], tints: [], black: [], freeze: [], slow: [], domains: {}, actors: {}, voices: {}, lightsOut: [], sets: {} };
tl.voices = { llo: { words: spk('llorona_whisper') }, cry: { words: spk('llorona_cry') }, narr: { words: spk('narrator') } };
const A = (actor, action, t0, t1, params) => tl.cues.push({ actor, action, t0, t1, params: params || {} });
const SHOTS = []; let PK = 0;
const S = (t, type, o) => { o = Object.assign({}, o || {}); if (!o.push) o.push = type === 'ecu' ? 1.3 : type === 'wide' ? 1.14 : 1.2; if (!o.pan) { PK++; o.pan = [PK % 2 ? 56 : -56, PK % 3 ? -20 : 24]; } SHOTS.push(Object.assign({ t, type }, o)); };
const TR = (name, t0, t1, v, ease) => (tl.tracks[name] = tl.tracks[name] || []).push({ t0, t1, v, ease });
const SH = (t0, dur, amp) => tl.shake.push({ t0, dur, amp });
const FL = (t0, dur, amp, color) => tl.flash.push({ t0, dur, amp, color });
const FX = (type, t0, o) => tl.fx.push(Object.assign({ type, t0 }, o || {}));
const TX = (t0, t1, text, x, y, size, o) => tl.text.push(Object.assign({ t0, t1, text, x, y, size, color: '#eef4fa', anim: 'fade' }, o || {}));
const whip = (dir, dur) => ({ tr: { type: 'whip', dur: dur || 0.2, dir } });
const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

const TN = 'tenochtitlan-night', RC = 'rio-camino', CA = 'casa-adobe', PC = 'plaza-colonial';
const DK = 'domain-dark', INK = 'domain-ink', STN = 'domain-stone', WAT = 'domain-water', CAB = 'domain-cab', WRM = 'domain-warm', RD = 'domain-road', FIR = 'domain-fire';
const GY = 1080;

// ---------------------------------------------------------------- shot start times (sentence anchors)
const ST = [0, 0, 1.3, 2.6, SS(1), 5.7, 7.5, 9.1, SS(2), SS(3), SS(4), 17.2, 19.1, 20.5, 22.6, SS(6), 24.95, SS(7), 28.1, SS(8), 31.4, 32.8, 34.2, 35.6, SS(10), 38.3, SS(11), 42.4, 44.2, SS(13), 48.2, 50.4, 52.2, SS(15), 55.2, SS(16), 59.2, 60.7, 62.4, 64.1, 66.3, SS(19), 69.5, 70.8, 72.3, 74.0, 76.2, 77.9, 80.2, 82.9, 85.2, 87.2, SS(29), 91.4, 93.6, 96.0, 97.7, SS(32), 101.9, SS(34), 106.0, SS(35), 109.0, 110.3, 112.4];
const E_ = (n) => (n < 64 ? ST[n + 1] : DUR);

// ---------------------------------------------------------------- sets config + domains
tl.sets = { 'rio-camino': { truck: { x: 760 } } };
const dom = (a, b, glow, fl) => ({ sky: [a, b], glow, floor: fl || [b, a], motif: 'none', sigil: null, motes: false, mist: false, horizon: 1700 });
tl.domains = { dark: dom('#04060b', '#0a1018', '#27405a'), ink: dom('#120c08', '#2a1c12', '#a8743a'), stone: dom('#0a0f16', '#1a2430', '#5a7898'), water: dom('#05080f', '#0c1a26', '#4a7898'), cab: dom('#05070b', '#0a0d12', '#27405a'), warm: dom('#0e0804', '#24150a', '#d88a3a'), road: dom('#05070b', '#0d1218', '#4a6a88'), fire: dom('#080402', '#1c0e06', '#e0782a') };
tl.domains.water.motes = '#9ab8d8'; tl.domains.stone.mist = '#6a88a8'; tl.domains.road.mist = '#5a7898';

// ---------------------------------------------------------------- tracks
TR('blk', 0, 0.01, 1);            // global blink track for the eye props
for (let t = 1.3, k = 0; t < DUR; t += 2.7 + (k % 3) * 0.55, k++) { TR('blk', t, t + 0.06, 0.08); TR('blk', t + 0.06, t + 0.16, 1); }
TR('lk', 0, 0.01, 0); for (let t = 0.8, k = 0; t < DUR; t += 1.6 + (k % 4) * 0.35, k++) TR('lk', t, t + 1.2, ((k % 5) - 2) * 0.45, 'inOut');
TR('ros', 0, 0.01, 0); for (let t = 0, k = 0; t < DUR; t += 1.1, k++) TR('ros', t, t + 1.1, k % 2 ? 1 : -1, 'inOut');       // rosary / candle slow swing
TR('wag', 0, 0.01, 0); for (let t = 0, k = 0; t < DUR; t += 1.7, k++) TR('wag', t, t + 1.7, k % 2 ? 1 : -1, 'inOut');
TR('head', 0, 0.01, 0); TR('head', 44.1, 44.6, 0.7); TR('head', 44.6, 45.2, 1); TR('head', 68.16, 68.35, 0.3); TR('head', 68.35, 69.2, 0); TR('head', 96.3, 96.7, 0.6); TR('head', 96.7, 97.2, 1);
TR('dash', 0, 0.01, 1); TR('dash', 68.16, 68.3, 0.25); TR('dash', 68.3, 68.45, 0.7); TR('dash', 68.45, 69.0, 0); TR('dash', 96.0, 96.3, 0.4); TR('dash', 96.3, 96.6, 0.15); TR('dash', 96.6, 97.0, 1);
TR('cold', 0, 0.01, 0); TR('cold', 103.5, 104.4, 1, 'inOut');
TR('curtain', 0, 0.01, 0.3); TR('curtain', 106.5, 109, 0.9, 'inOut'); TR('part', 0, 0.01, 0); TR('part', 109.4, 110.3, 0.42, 'inOut'); TR('part', 110.3, 110.9, 1, 'inOut');
TR('drip', 0, 0.01, 0); TR('drip', 104.4, 104.5, 1); TR('puddle', 0, 0.01, 0); TR('puddle', 105.4, 110.5, 1, 'inOut');
TR('wind', 0, 0.01, 1); TR('mist', 0, 0.01, 1);
TR('torch', 0, 0.01, 1); TR('torch', 17.3, 19.0, 0, 'inOut');                          // guard-eye reflection of the dying torches
TR('relief', 0, 0.01, 1); TR('relief', 20.6, 22.0, 0, 'inOut');
TR('inkG', 0, 0.01, 0); TR('inkG', 13.5, 15.2, 1, 'out'); TR('quill', 0, 0.01, 0); TR('quill', 36.7, 38.2, 1, 'inOut');
TR('hold', 0, 0.01, 0); TR('hold', 53.5, 53.9, 1); TR('hold2', 0, 0.01, 0); TR('hold2', 54.5, 54.9, 1); TR('hold3', 0, 0.01, 0); TR('hold3', 55.2, 55.6, 1);   // grandmother's three fingers (set below by words)
TR('shoe', 0, 0.01, 0); TR('shoe', 32.8, 34.2, 1, 'inOut'); TR('hand', 0, 0.01, 0); TR('hand', 26.9, 28.2, 1, 'inOut');
TR('rad', 0, 0.01, 0); TR('rad', 48.3, 50.2, 1, 'inOut');
TR('mw', 0, 0.01, 0); TR('mw', 59.6, 60.6, 0.45, 'inOut'); TR('mw', 82.9, 86.0, 1, 'inOut'); TR('mw', 86.0, 86.2, 1);
TR('fog', 0, 0.01, 0); TR('fog', 74.0, 77.5, 0.5, 'inOut'); TR('fog', 77.9, 80.2, 1, 'in');
TR('fp1', 0, 0.01, 0); for (let i = 0; i < 7; i++) { TR('fp' + (i + 1), 0, 0.01, 0); TR('fp' + (i + 1), 72.4 + i * 0.22, 72.8 + i * 0.22, 1); }
TR('sweat', 0, 0.01, 0); TR('sweat', 76.3, 77.8, 1, 'in');
TR('flame', 0, 0.01, 0); TR('flame', 56.7, 59.0, 1, 'inOut');
TR('lip', 0, 0.01, 0); for (let t = 56.7, k = 0; t < 59.6; t += 0.28, k++) TR('lip', t, t + 0.14, (k % 3) * 0.5 + 0.3); TR('lip', 59.6, 59.8, 0);
TR('ear', 0, 0.01, 0); TR('ear', 42.7, 43.1, 1, 'out');
TR('wf', 0, 0.01, 0); TR('wf', 55.6, 56.6, 1, 'inOut'); TR('wf2', 0, 0.01, 0); TR('wf2', 31.4, 32.0, 0.9);
TR('f1', 0, 0.01, 0); TR('f1', 40.7, 40.8, 0.8); TR('f1', 41.1, 41.3, 0); TR('f1', 44.2, 44.3, 0.0);
TR('f2', 0, 0.01, 0); TR('f2', 41.2, 41.3, 0.8); TR('f2', 41.6, 41.8, 0); TR('f3', 0, 0.01, 0); TR('f3', 41.75, 41.85, 0.8); TR('f3', 42.15, 42.35, 0);
TR('wcl', 0, 0.01, 0); TR('wcl', 109.4, 110.3, 1, 'inOut');
TR('canoe', 0, 0.01, 0); TR('canoe', 5.7, 12, 1, 'inOut');

// ---------------------------------------------------------------- insert props (all `shape` props; placed around (540,900))
const prop = (scene, vis, shapes, o) => tl.props.push(Object.assign({ type: 'shape', x: 0, y: 0, scale: 1, z: 0.5, scene, vis, shapes }, o || {}));
const EYE = (cx, cy, w, h, o) => {   // human eye: socket, sclera, iris (look track), pupil, glints (glint track), lid, brow
  o = o || {}; const sh = [], k = o.k || 1;
  sh.push({ k: 'ell', cx, cy, rx: w * 1.9, ry: h * 3.2, fill: o.skinD || '#2a1c18', op: 0.9 });
  sh.push({ k: 'ell', cx, cy: cy + h * 0.3, rx: w * 1.35, ry: h * 1.9, fill: o.skin || '#7a5444', op: 0.95 });
  sh.push({ k: 'ell', cx, cy, rx: w, ry: h, fill: o.sclera || '#d8d4c8', syTrack: 'blk', pivot: [cx, cy] });
  sh.push({ k: 'ell', cx, cy, rx: h * 0.98, ry: h * 0.98, fill: o.iris || '#4a2a1a', txTrack: 'lk', txK: 7 * k, syTrack: 'blk', pivot: [cx, cy] });
  sh.push({ k: 'ell', cx, cy, rx: h * 0.46, ry: h * 0.46, fill: '#05040a', txTrack: 'lk', txK: 7 * k, syTrack: 'blk', pivot: [cx, cy] });
  sh.push({ k: 'ell', cx: cx - h * 0.3, cy: cy - h * 0.32, rx: h * 0.2, ry: h * 0.2, fill: o.glint || '#ffe2b0', track: o.glintTrack, txTrack: 'lk', txK: 7 * k, syTrack: 'blk', pivot: [cx, cy], op: 0.95 });
  sh.push({ k: 'ell', cx: cx + h * 0.3, cy: cy + h * 0.28, rx: h * 0.09, ry: h * 0.09, fill: o.glint || '#ffe2b0', track: o.glintTrack, txTrack: 'lk', txK: 7 * k, syTrack: 'blk', pivot: [cx, cy], op: 0.7 });
  sh.push({ k: 'poly', pts: [[cx - w * 1.15, cy + h * 0.1], [cx - w * 0.5, cy - h * 1.25], [cx + w * 0.5, cy - h * 1.3], [cx + w * 1.15, cy + h * 0.05], [cx + w * 1.0, cy - h * 0.15], [cx, cy - h * 1.05], [cx - w * 1.0, cy - h * 0.18]], fill: o.lid || '#1a1012' });
  sh.push({ k: 'poly', pts: [[cx - w * 1.2, cy - h * 2.0], [cx, cy - h * 2.55], [cx + w * 1.3, cy - h * 2.1], [cx + w * 1.3, cy - h * 1.7], [cx, cy - h * 2.1], [cx - w * 1.2, cy - h * 1.6]], fill: o.brow || '#14090a', op: 0.9 });
  if (o.old) for (const dy of [h * 1.6, h * 2.0, h * 2.4]) sh.push({ k: 'poly', pts: [[cx - w * 1.3, cy + dy], [cx + w * 1.3, cy + dy + 6], [cx + w * 1.3, cy + dy + 9], [cx - w * 1.3, cy + dy + 3]], fill: '#1a0e0a', op: 0.55 });
  return sh;
};
const FACEPATCH = (cx, cy, c1, c2, w, h) => [{ k: 'poly', pts: R(cx - w, cy - h, 2 * w, 2 * h), fill: c1 }, { k: 'poly', pts: [[cx - w, cy - h], [cx - w * 0.2, cy - h], [cx - w * 0.5, cy + h], [cx - w, cy + h]], fill: c2, op: 0.55 }, { k: 'poly', pts: [[cx - 22, cy - 30], [cx + 22, cy - 30], [cx + 40, cy + h], [cx - 40, cy + h]], fill: c2, op: 0.4 }];
// guard eyes (tent, dark): two scenes windows
const guardEyes = (vis, track) => prop(DK, vis, [{ k: 'poly', pts: R(-300, 300, 1700, 1300), fill: '#0b0d14' }, { k: 'poly', pts: [[-300, 300], [200, 300], [60, 1600], [-300, 1600]], fill: '#161922', op: 0.7 }, { k: 'glow', cx: 540, cy: 900, r: 520, color: '#9ab4d8', op: 0.14 }, ...FACEPATCH(540, 900, '#3a2a24', '#1a1210', 460, 320), ...EYE(430, 880, 78, 34, { skin: '#6a4a3a', skinD: '#2a1a16', iris: '#3a2214', glint: '#ffc880', glintTrack: track }), ...EYE(650, 880, 78, 34, { skin: '#6a4a3a', skinD: '#2a1a16', iris: '#3a2214', glint: '#ffc880', glintTrack: track }), { k: 'glow', cx: 540, cy: 880, r: 380, color: '#ffb870', op: 0.16, track }]);
guardEyes([[7.5, 9.1]], undefined); guardEyes([[17.2, 19.1]], 'torch');
// grandmother eyes (warm)
prop(WRM, [[52.2, 53.13]], [{ k: 'poly', pts: R(-300, 300, 1700, 1300), fill: '#1c0e06' }, { k: 'glow', cx: 560, cy: 900, r: 560, color: '#ffb050', op: 0.22 }, ...FACEPATCH(540, 900, '#6a4a38', '#2a1a12', 460, 320), ...EYE(430, 880, 82, 32, { skin: '#8a6450', skinD: '#3a2418', iris: '#2a1810', old: 1, sclera: '#cfc4b0', glint: '#ffe0a0' }), ...EYE(650, 880, 82, 32, { skin: '#8a6450', skinD: '#3a2418', iris: '#2a1810', old: 1, sclera: '#cfc4b0', glint: '#ffe0a0' }), { k: 'poly', pts: [[540, 840], [570, 1000], [510, 1000]], fill: '#2a1a12', op: 0.5 }, { k: 'glow', cx: 620, cy: 1000, r: 300, color: '#ffc060', op: 0.28, flick: 0.5 }]);
// lips (whisper) + candle
prop(WRM, [[56.65, 59.2]], [{ k: 'poly', pts: R(-300, 300, 1700, 1300), fill: '#180c05' }, { k: 'glow', cx: 560, cy: 900, r: 560, color: '#ffa040', op: 0.2 }, ...FACEPATCH(500, 900, '#6a4a38', '#2a1a12', 360, 360),
  { k: 'ell', cx: 500, cy: 960, rx: 120, ry: 20, fill: '#2a0f0c', op: 0.0 }, { k: 'ell', cx: 500, cy: 900, rx: 112, ry: 16, fill: '#8a4038' }, { k: 'ell', cx: 500, cy: 936, rx: 100, ry: 22, fill: '#a85048' }, { k: 'ell', cx: 500, cy: 920, rx: 96, ry: 9, fill: '#150605', syTrack: 'lip', pivot: [500, 920] }, { k: 'poly', pts: [[380, 910], [500, 880], [620, 910], [500, 900]], fill: '#7a3430', op: 0.9 },
  { k: 'poly', pts: [[500, 840], [520, 760], [530, 850]], fill: '#2a1810', op: 0.4 },
  { k: 'poly', pts: R(784, 940, 36, 300), fill: '#d8c8a0' }, { k: 'ell', cx: 802, cy: 940, rx: 20, ry: 6, fill: '#a89878' },
  { k: 'ell', cx: 802, cy: 880, rx: 15, ry: 40, fill: '#ffb040', track: 'flame', txTrack: 'ros', txK: -9 }, { k: 'ell', cx: 802, cy: 890, rx: 7, ry: 22, fill: '#fff0b8', track: 'flame', txTrack: 'ros', txK: -9 }, { k: 'glow', cx: 802, cy: 880, r: 260, color: '#ffa840', op: 0.5, flick: 0.4, track: 'flame' }]);
// dog eye + ear (dark)
prop(DK, [[42.4, 44.2]], [{ k: 'poly', pts: R(-300, 300, 1700, 1300), fill: '#0a0b10' }, { k: 'glow', cx: 560, cy: 900, r: 520, color: '#8aa0c0', op: 0.16 },
  { k: 'ell', cx: 540, cy: 960, rx: 400, ry: 360, fill: '#3a3228' }, { k: 'ell', cx: 400, cy: 1010, rx: 300, ry: 250, fill: '#241e18', op: 0.8 }, { k: 'poly', pts: [[760, 560], [900, 420], [950, 700], [840, 830]], fill: '#2a241c', tyTrack: 'ear', tyK: -90 }, { k: 'poly', pts: [[790, 600], [880, 500], [900, 700], [830, 780]], fill: '#5a4a3a', op: 0.6, tyTrack: 'ear', tyK: -90 },
  { k: 'ell', cx: 540, cy: 880, rx: 78, ry: 56, fill: '#1c1812' }, { k: 'ell', cx: 540, cy: 880, rx: 54, ry: 54, fill: '#b87a2a', txTrack: 'lk', txK: 8, syTrack: 'blk', pivot: [540, 880] }, { k: 'ell', cx: 540, cy: 880, rx: 30, ry: 30, fill: '#080505', txTrack: 'lk', txK: 8, syTrack: 'blk', pivot: [540, 880] }, { k: 'ell', cx: 524, cy: 864, rx: 11, ry: 11, fill: '#fff0d0', txTrack: 'lk', txK: 8, syTrack: 'blk', pivot: [540, 880] },
  { k: 'poly', pts: [[440, 830], [540, 800], [640, 830], [640, 818], [540, 784], [440, 818]], fill: '#16120e' }]);
// manuscript (stylized glyph page: weeping woman, ink bleeding)
prop(INK, [[13.26, 15.34]], [{ k: 'poly', pts: R(-300, 300, 1700, 1300), fill: '#140c07' }, { k: 'poly', pts: [[160, 320], [900, 300], [930, 1500], [140, 1520]], fill: '#c8a878' }, { k: 'poly', pts: [[160, 320], [260, 320], [250, 1510], [140, 1520]], fill: '#8a6a44', op: 0.5 }, { k: 'poly', pts: [[190, 1400], [880, 1380], [900, 1500], [170, 1510]], fill: '#7a5a38', op: 0.5 }, { k: 'glow', cx: 540, cy: 900, r: 560, color: '#ffd890', op: 0.3, flick: 0.2 },
  // glyph woman: head, hair, long dress, tears
  { k: 'ell', cx: 530, cy: 640, rx: 62, ry: 74, fill: '#2a1a10' }, { k: 'poly', pts: [[470, 620], [500, 560], [580, 560], [610, 640], [620, 880], [450, 880]], fill: '#1a0e08' }, { k: 'poly', pts: [[470, 800], [600, 800], [660, 1240], [420, 1240]], fill: '#3a2616' }, { k: 'poly', pts: [[480, 820], [440, 960], [420, 1000], [470, 950]], fill: '#2a1a10' },
  { k: 'poly', pts: [[600, 820], [660, 940], [690, 920], [630, 800]], fill: '#2a1a10' }, { k: 'ell', cx: 500, cy: 700, rx: 6, ry: 18, fill: '#1a3a5a', op: 0.8, tyTrack: 'inkG', tyK: 60 }, { k: 'ell', cx: 568, cy: 704, rx: 6, ry: 18, fill: '#1a3a5a', op: 0.8, tyTrack: 'inkG', tyK: 80 },
  { k: 'ell', cx: 540, cy: 1180, rx: 230, ry: 70, fill: '#140a05', op: 0.6, sxTrack: 'inkG', syTrack: 'inkG', pivot: [540, 1180] }, { k: 'ell', cx: 540, cy: 1280, rx: 160, ry: 40, fill: '#140a05', op: 0.5, sxTrack: 'inkG', syTrack: 'inkG', pivot: [540, 1280] },
  ...[0, 1, 2, 3].map((i) => ({ k: 'poly', pts: R(260, 420 + i * 40, 520 - (i % 2) * 120, 10), fill: '#2a1a10', op: 0.7 })), ...[0, 1, 2].map((i) => ({ k: 'poly', pts: R(260 + i * 160, 1330, 110, 12), fill: '#2a1a10', op: 0.7 }))]);
// quill on aged paper (candle)
prop(INK, [[36.61, 38.3]], [{ k: 'poly', pts: R(-300, 300, 1700, 1300), fill: '#120a05' }, { k: 'poly', pts: [[120, 600], [980, 560], [1000, 1400], [100, 1440]], fill: '#bfa070' }, { k: 'glow', cx: 600, cy: 880, r: 640, color: '#ffc070', op: 0.38, flick: 0.35 },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ k: 'poly', pts: [[200, 700 + i * 90], [300 + i * 20, 690 + i * 90 + (i % 2) * 8], [440 + i * 40, 710 + i * 90], [520 + (i % 3) * 60, 700 + i * 90], [700 - i * 12, 720 + i * 90], [700 - i * 12, 732 + i * 90], [520, 716 + i * 90], [200, 716 + i * 90]], fill: '#1a0e08', op: 0.4 + i * 0.1, track: 'quill' })),
  { k: 'poly', pts: [[520, 760], [880, 330], [900, 350], [560, 790]], fill: '#e8e0d0', txTrack: 'quill', txK: -190, tyTrack: 'quill', tyK: 40 }, { k: 'poly', pts: [[520, 760], [560, 790], [540, 800]], fill: '#1a0e08', txTrack: 'quill', txK: -190, tyTrack: 'quill', tyK: 40 },
  { k: 'poly', pts: R(840, 1000, 150, 300), fill: '#d8c8a0', op: 0.9 }, { k: 'ell', cx: 915, cy: 1000, rx: 75, ry: 16, fill: '#a89878' }, { k: 'ell', cx: 915, cy: 930, rx: 18, ry: 52, fill: '#ffb040', flick: 0.5 }, { k: 'ell', cx: 915, cy: 940, rx: 8, ry: 28, fill: '#fff0b8', flick: 0.5 }]);
// stone relief (reverent, stylized spirals + goddess profile), moonlight sweep
const relief = [{ k: 'poly', pts: R(-300, 300, 1700, 1300), fill: '#0a0e14' }, { k: 'poly', pts: [[120, 360], [960, 340], [980, 1480], [100, 1500]], fill: '#46525e', track: 'relief' }, { k: 'poly', pts: [[120, 360], [300, 350], [260, 1490], [100, 1500]], fill: '#2a323c', op: 0.6, track: 'relief' },
  ...[[300, 420, 90], [760, 480, 70], [330, 1260, 80], [760, 1240, 100]].map(([x, y, r]) => ({ k: 'ell', cx: x, cy: y, rx: r, ry: r, fill: 'none', stroke: '#1a222c', sw: 14, track: 'relief' })),
  { k: 'ell', cx: 540, cy: 760, rx: 140, ry: 170, fill: '#58656f', track: 'relief' }, { k: 'poly', pts: [[420, 700], [460, 620], [540, 590], [620, 620], [660, 700], [660, 860], [420, 860]], fill: '#3a4650', track: 'relief' }, { k: 'ell', cx: 490, cy: 750, rx: 20, ry: 12, fill: '#1a222c', track: 'relief' }, { k: 'ell', cx: 590, cy: 750, rx: 20, ry: 12, fill: '#1a222c', track: 'relief' }, { k: 'poly', pts: [[520, 790], [560, 790], [540, 860]], fill: '#2a343e', track: 'relief' }, { k: 'poly', pts: [[480, 900], [600, 900], [680, 1200], [400, 1200]], fill: '#3a4650', track: 'relief' },
  ...[0, 1, 2, 3, 4].map((i) => ({ k: 'poly', pts: R(440 + i * 38, 560 - (i % 2) * 40, 18, 90), fill: '#2a343e', track: 'relief' })),
  { k: 'ell', cx: 380, cy: 1020, rx: 150, ry: 220, fill: '#3a5a3a', op: 0.35, track: 'relief' },
  { k: 'glow', cx: 500, cy: 800, r: 420, color: '#bcd4f0', op: 0.34, txTrack: 'quill', txK: 0 }, { k: 'glow', cx: 300, cy: 700, r: 300, color: '#d8e8ff', op: 0.4, txTrack: 'relief', txK: -220, track: 'relief' }];
prop(STN, [[19.1, 22.6]], relief);
// shoe floating on moonlit water (ripples)
prop(WAT, [[32.8, 34.2]], [{ k: 'poly', pts: R(-300, 300, 1700, 1300), fill: '#0a1a28' }, { k: 'glow', cx: 640, cy: 600, r: 560, color: '#cfe0ff', op: 0.35 }, { k: 'ell', cx: 640, cy: 560, rx: 70, ry: 70, fill: '#e8f0ff', op: 0.8 },
  ...[0, 1, 2, 3, 4].map((i) => ({ k: 'ell', cx: 640, cy: 760 + i * 54, rx: 240 - i * 28, ry: 5, fill: '#dfeaff', op: 0.4 - i * 0.05, txTrack: 'ros', txK: 14 * (i % 2 ? 1 : -1) })),
  ...[0, 1, 2].map((i) => ({ k: 'ell', cx: 520, cy: 1010, rx: 150 + i * 90, ry: 24 + i * 16, fill: 'none', stroke: '#cfe0ff', sw: 3, op: 0.5 - i * 0.14, txTrack: 'shoe', txK: 8 * i })),
  { k: 'ell', cx: 520, cy: 1030, rx: 140, ry: 26, fill: '#000', op: 0.35 }, { k: 'poly', pts: [[430, 960], [470, 880], [540, 870], [600, 940], [610, 1000], [440, 1004]], fill: '#a8603a', tyTrack: 'ros', tyK: 5 }, { k: 'poly', pts: [[430, 990], [610, 986], [620, 1012], [434, 1016]], fill: '#4a2a1a', tyTrack: 'ros', tyK: 5 }, { k: 'poly', pts: [[470, 890], [540, 880], [560, 920], [480, 940]], fill: '#c8825a', op: 0.7, tyTrack: 'ros', tyK: 5 }, { k: 'poly', pts: [[480, 940], [560, 920], [585, 950], [490, 962]], fill: '#1a0e08', op: 0.6, tyTrack: 'ros', tyK: 5 }]);
// storyteller by the fire (profile silhouette: chin, lips, eye lit by flame)
prop(FIR, [[38.3, 40.51]], [{ k: 'poly', pts: R(-300, 300, 1700, 1300), fill: '#0a0503' }, { k: 'glow', cx: 900, cy: 1000, r: 760, color: '#ff8a30', op: 0.55, flick: 0.4 },
  { k: 'poly', pts: [[240, 500], [520, 470], [620, 560], [650, 700], [700, 780], [650, 830], [690, 880], [650, 940], [640, 1020], [560, 1180], [300, 1400], [150, 1400]], fill: '#120a06' },
  { k: 'poly', pts: [[600, 640], [650, 700], [700, 780], [650, 830], [690, 880], [650, 940], [630, 960], [610, 780]], fill: '#a8582a', op: 0.7, flick: 0.3 }, { k: 'ell', cx: 612, cy: 730, rx: 18, ry: 9, fill: '#ffd890', flick: 0.2 }, { k: 'ell', cx: 616, cy: 731, rx: 7, ry: 7, fill: '#2a1408' },
  { k: 'ell', cx: 654, cy: 905, rx: 24, ry: 8, fill: '#c86a3a', op: 0.9, syTrack: 'lip', pivot: [654, 905] }, { k: 'poly', pts: [[600, 960], [660, 940], [620, 1060]], fill: '#8a4a2a', op: 0.5, flick: 0.3 },
  { k: 'poly', pts: [[760, 1400], [860, 1000], [960, 1400]], fill: '#4a1a08' }, { k: 'poly', pts: [[790, 1400], [880, 1060], [960, 1400]], fill: '#e86a20', flick: 0.5 }, { k: 'poly', pts: [[830, 1400], [890, 1160], [940, 1400]], fill: '#ffd070', flick: 0.5 }]);
// hands: noble pulls away (PC scene, nearer layer), warm ring
const HAND = (x, y, flip, track, col, ring) => { const f = flip, s = []; s.push({ k: 'poly', pts: [[x, y], [x + f * 160, y - 10], [x + f * 330, y - 14], [x + f * 360, y + 30], [x + f * 160, y + 48], [x, y + 70]], fill: col, txTrack: track, txK: f * 160 }); for (let i = 0; i < 4; i++) s.push({ k: 'poly', pts: [[x + f * 320, y - 6 + i * 16], [x + f * 450, y - 10 + i * 15 + 8], [x + f * 450, y + 6 + i * 15 + 8], [x + f * 320, y + 8 + i * 16]], fill: col, txTrack: track, txK: f * 160 }); if (ring) s.push({ k: 'ell', cx: x + f * 400, cy: y + 22, rx: 9, ry: 16, fill: 'none', stroke: '#ffe08a', sw: 5, txTrack: track, txK: f * 160 }); return s; };
prop(PC, [[26.55, 28.1]], [{ k: 'poly', pts: R(-300, 300, 1700, 1500), fill: '#0a0814', op: 0.82 }, { k: 'glow', cx: 540, cy: 900, r: 560, color: '#ffb870', op: 0.3, flick: 0.3 }, ...HAND(60, 880, 1, 'hand', '#d8b496', 1).map((s) => Object.assign({}, s, { txK: 0, txTrack: undefined })), ...HAND(1020, 900, -1, 'hand', '#8a6a52', 0)], { z: 4 });
// pickup interior: windshield view, dash, wheel, rosary, mirror, radio, gauges
const cabShapes = [
  { k: 'poly', pts: R(-700, 0, 2600, 1800), fill: '#06080c' },
  { k: 'poly', pts: [[-700, 200], [600, 230], [540, 980], [-700, 980]], fill: '#0a1a30' }, { k: 'poly', pts: [[-700, 560], [580, 560], [560, 980], [-700, 980]], fill: '#12303c' }, { k: 'poly', pts: [[-700, 640], [575, 650], [570, 720], [-700, 720]], fill: '#1e5a6a', op: 0.75 },
  { k: 'ell', cx: 120, cy: 420, rx: 150, ry: 150, fill: '#cfe0ff', op: 0.18 }, { k: 'ell', cx: 120, cy: 420, rx: 40, ry: 40, fill: '#f0f6ff' }, { k: 'ell', cx: 110, cy: 690, rx: 14, ry: 60, fill: '#e8f2ff', op: 0.5 }, { k: 'ell', cx: 110, cy: 690, rx: 70, ry: 6, fill: '#e8f2ff', op: 0.35 },
  { k: 'poly', pts: [[-700, 560], [-400, 520], [-150, 560], [100, 530], [400, 570], [580, 548], [580, 600], [-700, 600]], fill: '#07121a' },
  { k: 'poly', pts: [[560, 230], [680, 210], [700, 1000], [540, 1000]], fill: '#05070a' },
  { k: 'poly', pts: [[690, 260], [1500, 300], [1500, 900], [690, 900]], fill: '#0a1626' }, { k: 'poly', pts: [[690, 620], [1500, 640], [1500, 700], [690, 690]], fill: '#164252', op: 0.5 }, { k: 'ell', cx: 1000, cy: 440, rx: 120, ry: 120, fill: '#cfe0ff', op: 0.1 }];
prop(CAB, undefined, cabShapes, { z: 0.2 });
// fog on glass (grows) + footprints approaching on the road seen through the windshield
prop(CAB, [[74.0, 80.2]], [...[[-300, 700, 300, 90], [0, 780, 340, 100], [-150, 860, 380, 110], [250, 740, 300, 90], [150, 640, 260, 80]].map(([x, y, rx, ry]) => ({ k: 'ell', cx: x, cy: y, rx, ry, fill: '#cfdcea', op: 0.34, track: 'fog', sxTrack: 'fog', syTrack: 'fog', pivot: [x, y] })),
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ k: 'ell', cx: 150 + (i % 2 ? 26 : -26) - i * 22, cy: 640 + i * 44, rx: 12 + i * 3.4, ry: 22 + i * 6, fill: '#a8d0f0', op: 0.7, track: 'fp' + (i + 1) })),
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ k: 'ell', cx: 150 + (i % 2 ? 26 : -26) - i * 22, cy: 650 + i * 44, rx: 22 + i * 5, ry: 8 + i * 2, fill: '#cfe6ff', op: 0.25, track: 'fp' + (i + 1) }))], { z: 0.6 });
const fogOnly = [...[[-300, 700, 300, 90], [0, 780, 340, 100], [-150, 860, 380, 110], [250, 740, 300, 90], [150, 640, 260, 80], [-420, 620, 280, 100], [60, 560, 300, 80]].map(([x, y, rx, ry]) => ({ k: 'ell', cx: x, cy: y, rx: rx * 1.4, ry: ry * 1.4, fill: '#dfe8f2', op: 0.4, track: 'fog', sxTrack: 'fog', syTrack: 'fog', pivot: [540, 900] }))];
prop(CAB, [[77.9, 80.2]], fogOnly, { z: 0.7 });
// dash (front, z high), gauges, wheel, radio, mirror, rosary
const DASH = [{ k: 'poly', pts: [[-700, 990], [300, 970], [900, 1000], [1500, 1010], [1500, 1800], [-700, 1800]], fill: '#0c0a0c' }, { k: 'poly', pts: [[-700, 990], [300, 970], [900, 1000], [1500, 1010], [1500, 1030], [900, 1020], [300, 992], [-700, 1012]], fill: '#2a2226', op: 0.8 },
  { k: 'poly', pts: [[-700, 1060], [1500, 1080], [1500, 1800], [-700, 1800]], fill: '#070608' },
  { k: 'ell', cx: 200, cy: 1160, rx: 230, ry: 96, fill: 'none', stroke: '#1c1618', sw: 34 }, { k: 'ell', cx: 200, cy: 1160, rx: 230, ry: 96, fill: 'none', stroke: '#3a2e30', sw: 6, op: 0.7 }, { k: 'poly', pts: [[170, 1160], [230, 1160], [236, 1330], [164, 1330]], fill: '#141012' },
  { k: 'ell', cx: -60, cy: 1090, rx: 110, ry: 42, fill: '#05080a' }, { k: 'ell', cx: -60, cy: 1090, rx: 90, ry: 34, fill: '#ffb040', op: 0.55, track: 'dash' }, { k: 'glow', cx: -60, cy: 1090, r: 280, color: '#ffb040', op: 0.5, track: 'dash' },
  { k: 'ell', cx: 280, cy: 1050, rx: 70, ry: 26, fill: '#ffb040', op: 0.4, track: 'dash' }, { k: 'glow', cx: 280, cy: 1050, r: 220, color: '#ffb040', op: 0.4, track: 'dash' },
  { k: 'poly', pts: R(600, 1050, 360, 110), fill: '#16161a' }, { k: 'poly', pts: R(620, 1066, 160, 28), fill: '#0a1a18' }, { k: 'poly', pts: R(626, 1072, 148, 16), fill: '#6ac8b0', op: 0.5, track: 'rad', flick: 0.8 }, { k: 'ell', cx: 840, cy: 1096, rx: 30, ry: 30, fill: '#2a2a30' }, { k: 'ell', cx: 900, cy: 1096, rx: 24, ry: 24, fill: '#2a2a30' }, { k: 'glow', cx: 700, cy: 1080, r: 200, color: '#6ac8b0', op: 0.3, track: 'rad', flick: 0.6 },
  { k: 'glow', cx: 700, cy: 1000, r: 420, color: '#ffb040', op: 0.28, track: 'dash' }];
prop(CAB, undefined, DASH, { z: 6 });
// mirror + rosary + reflection streak (white rises behind the seat)
const MIR = (op) => [{ k: 'poly', pts: R(-60, -20, 240, 110), fill: '#1c1c22' }, { k: 'poly', pts: R(-48, -10, 216, 90), fill: '#10181e' }, { k: 'poly', pts: R(-48, -10, 216, 40), fill: '#1c2c38', op: 0.6 },
  { k: 'poly', pts: [[0, 80], [30, 10], [80, 10], [110, 80]], fill: '#e4eef8', op: op || 0, track: 'mw', tyTrack: 'mw', tyK: -30 }, { k: 'ell', cx: 55, cy: 14, rx: 22, ry: 24, fill: '#e4eef8', op: 0.0, track: 'mw' }];
prop(CAB, undefined, [{ k: 'poly', pts: [[40, -240], [60, -240], [64, -20], [36, -20]], fill: '#0a0a0e' }, ...MIR(0.9).map((s) => Object.assign({ cx: s.cx }, s)), ...MIR(0.0).slice(0, 0)], { x: 560, y: 450, z: 3 });
tl.props.push({ type: 'shape', x: 600, y: 540, scale: 1, z: 3.1, scene: CAB, rotTrack: 'ros', rotK: 7, shapes: [{ k: 'poly', pts: [[-2, 0], [2, 0], [3, 90], [-3, 90]], fill: '#4a3a2a' }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ k: 'ell', cx: 0, cy: 12 + i * 15, rx: 6, ry: 6.5, fill: '#7a2a2a' })), { k: 'poly', pts: [[-3, 100], [3, 100], [3, 130], [12, 130], [12, 138], [3, 138], [3, 160], [-3, 160], [-3, 138], [-12, 138], [-12, 130], [-3, 130]], fill: '#d8c48a' }] });
// mirror close view (insert #49): bigger copy in its own scene window
const MIRBIG = [{ k: 'poly', pts: R(-300, 300, 1700, 1500), fill: '#06070a' }, { k: 'poly', pts: R(120, 420, 840, 460), fill: '#1c1c22' }, { k: 'poly', pts: R(156, 452, 768, 396), fill: '#0a1218' }, { k: 'poly', pts: R(156, 452, 768, 130), fill: '#16262e', op: 0.7 },
  { k: 'poly', pts: [[250, 848], [250, 760], [830, 760], [830, 848]], fill: '#050a0e' }, { k: 'poly', pts: [[260, 780], [820, 780], [820, 848], [260, 848]], fill: '#0c161c' },
  { k: 'poly', pts: [[430, 848], [450, 700], [490, 640], [590, 640], [630, 700], [650, 848]], fill: '#e8f2fa', op: 0.9, track: 'mw', tyTrack: 'mw', tyK: -90 }, { k: 'ell', cx: 540, cy: 620, rx: 70, ry: 80, fill: '#dfeaf6', op: 0.0, track: 'mw' }, { k: 'glow', cx: 540, cy: 700, r: 360, color: '#cfe0ff', op: 0.5, track: 'mw' }, ...[0, 1, 2].map((i) => ({ k: 'ell', cx: 470 + i * 60, cy: 880 + i * 8, rx: 7, ry: 12, fill: '#a8d0f0', op: 0.7, track: 'mw', tyTrack: 'mw', tyK: 40 }))];
prop(CAB, [[82.9, 85.2]], MIRBIG, { z: 7 });
// dash close (insert #41): gauge needles fall
prop(CAB, [[68.16, 69.5]], [{ k: 'poly', pts: R(-300, 700, 1700, 1100), fill: '#0a0808', op: 1 }, { k: 'ell', cx: 300, cy: 1100, rx: 230, ry: 230, fill: '#050606' }, { k: 'ell', cx: 300, cy: 1100, rx: 200, ry: 200, fill: '#1a1408' }, { k: 'glow', cx: 300, cy: 1100, r: 340, color: '#ffb040', op: 0.7, track: 'dash', flick: 0.4 }, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ k: 'poly', pts: R(298 - 2 + Math.cos((-200 + i * 28) * Math.PI / 180) * 170, 1100 + Math.sin((-200 + i * 28) * Math.PI / 180) * 170, 4, 4), fill: '#ffd890', op: 0.7, track: 'dash' })),
  { k: 'poly', pts: [[296, 1100], [304, 1100], [306, 930], [294, 930]], fill: '#ff4a2a', tyTrack: 'dash', tyK: 0, syTrack: 'dash', pivot: [300, 1100] }, { k: 'ell', cx: 300, cy: 1100, rx: 20, ry: 20, fill: '#2a2224' },
  { k: 'ell', cx: 760, cy: 1100, rx: 150, ry: 150, fill: '#050606' }, { k: 'ell', cx: 760, cy: 1100, rx: 128, ry: 128, fill: '#1a1408' }, { k: 'glow', cx: 760, cy: 1100, r: 280, color: '#ffb040', op: 0.55, track: 'dash', flick: 0.4 }, { k: 'poly', pts: [[756, 1100], [764, 1100], [766, 990], [754, 990]], fill: '#ff4a2a', syTrack: 'dash', pivot: [760, 1100] }, { k: 'ell', cx: 760, cy: 1100, rx: 14, ry: 14, fill: '#2a2224' }, { k: 'glow', cx: 540, cy: 880, r: 320, color: '#8ab8f0', op: 0.2 }], { z: 7 });
// radio dial close (insert #30)
prop(CAB, [[48.2, 50.4]], [{ k: 'poly', pts: R(-300, 700, 1700, 1100), fill: '#0a0a0c' }, { k: 'poly', pts: R(60, 800, 960, 360), fill: '#18181c' }, { k: 'poly', pts: R(110, 850, 600, 150), fill: '#071410' }, ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((i) => ({ k: 'poly', pts: R(130 + i * 38, 880, 3, 26 + (i % 5 === 0 ? 24 : 0)), fill: '#6ac8b0', op: 0.8 })), { k: 'poly', pts: R(126, 880, 4, 100), fill: '#ff6a4a', txTrack: 'rad', txK: 560 },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ k: 'poly', pts: [[120, 930 + i * 12], [200, 925 + i * 12], [300, 940 + i * 12], [420, 928 + i * 12], [520, 944 + i * 12], [700, 930 + i * 12], [700, 934 + i * 12], [120, 936 + i * 12]], fill: '#9af0d8', op: 0.25, flick: 0.9 })),
  { k: 'ell', cx: 800, cy: 1000, rx: 70, ry: 70, fill: '#2a2a30' }, { k: 'ell', cx: 800, cy: 1000, rx: 50, ry: 50, fill: '#3a3a42' }, { k: 'poly', pts: [[796, 960], [804, 960], [806, 1000], [794, 1000]], fill: '#c8c8d0', rotTrack: 'rad' }, { k: 'glow', cx: 400, cy: 940, r: 520, color: '#6ac8b0', op: 0.35, flick: 0.7 }], { z: 7 });
// canoe (silhouette) on the lake right side (TN)
tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 0.3, scene: TN, shapes: [{ k: 'poly', pts: [[760, 968], [1000, 958], [1060, 940], [1000, 984], [780, 992]], fill: '#05080e', txTrack: 'canoe', txK: -60 }, { k: 'poly', pts: [[900, 960], [920, 880], [926, 880], [910, 960]], fill: '#05080e', txTrack: 'canoe', txK: -60 }, { k: 'ell', cx: 900, cy: 1000, rx: 170, ry: 8, fill: '#dfeaff', op: 0.2, txTrack: 'canoe', txK: -60 }] });
// the road: wet footprints appearing in the headlight dust (insert #44)
prop(RD, [[72.3, 74.0]], [{ k: 'poly', pts: R(-300, 300, 1700, 1500), fill: '#10141a' }, { k: 'poly', pts: [[-300, 300], [1500, 300], [1500, 640], [-300, 640]], fill: '#0a0e14' }, { k: 'glow', cx: 560, cy: 1000, r: 800, color: '#ffe8b0', op: 0.3 }, ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => ({ k: 'ell', cx: 90 + ((i * 97) % 900), cy: 760 + ((i * 131) % 600), rx: 14 + (i % 4) * 6, ry: 5, fill: '#5a5448', op: 0.7 })),
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ k: 'ell', cx: 280 + i * 70 + (i % 2 ? 40 : -40), cy: 640 + i * 110, rx: 46 + i * 7, ry: 74 + i * 11, fill: '#050a10', op: 0.9, track: 'fp' + (i + 1) })), ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ k: 'ell', cx: 280 + i * 70 + (i % 2 ? 40 : -40), cy: 620 + i * 110, rx: 20 + i * 3, ry: 12 + i * 2, fill: '#8ab8e0', op: 0.7, track: 'fp' + (i + 1) })), ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ k: 'ell', cx: 280 + i * 70 + (i % 2 ? 40 : -40), cy: 700 + i * 110, rx: 40 + i * 6, ry: 8 + i, fill: '#8ab8e0', op: 0.4, track: 'fp' + (i + 1) }))]);
// small white figure seen through the grandmother's window + far figures across the dusk river (RC)
tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 0.6, scene: CA, vis: [[55.2, 56.65]], shapes: [{ k: 'poly', pts: [[736, 706], [756, 706], [772, 760], [720, 760]], fill: '#e8f2fa', op: 0.9, track: 'wf', txTrack: 'ros', txK: 2 }, { k: 'ell', cx: 746, cy: 692, rx: 9, ry: 11, fill: '#e8f2fa', op: 0.9, track: 'wf', txTrack: 'ros', txK: 2 }, { k: 'poly', pts: [[736, 690], [756, 690], [760, 730], [732, 730]], fill: '#05080e', op: 0.8, track: 'wf', txTrack: 'ros', txK: 2 }, { k: 'glow', cx: 746, cy: 730, r: 70, color: '#cfe6ff', op: 0.6, track: 'wf' }] });
tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 0.3, scene: RC, vis: [[31.4, 32.8]], shapes: [...[[820, 944], [880, 950]].map(([x, y]) => ({ k: 'ell', cx: x, cy: y - 24, rx: 12, ry: 30, fill: '#cfe0f4', op: 0.4, track: 'wf2', txTrack: 'ros', txK: 2 })), ...[[820, 944], [880, 950]].map(([x, y]) => ({ k: 'ell', cx: x, cy: y - 62, rx: 8, ry: 9, fill: '#cfe0f4', op: 0.4, track: 'wf2' })), { k: 'glow', cx: 850, cy: 930, r: 160, color: '#cfe0ff', op: 0.3, track: 'wf2' }] });
// grandmother's three fingers on the wall (shadow) (insert #33)
const FING = (x, tr) => [{ k: 'poly', pts: [[x - 26, 1100], [x + 26, 1100], [x + 20, 760], [x - 20, 760]], fill: '#3a2012', syTrack: tr, pivot: [x, 1100], sxTrack: tr }, { k: 'ell', cx: x, cy: 770, rx: 24, ry: 32, fill: '#3a2012', syTrack: tr, pivot: [x, 1100], sxTrack: tr }];
prop(WRM, [[53.13, 53.13]], [{ k: 'poly', pts: R(-300, 300, 1700, 1500), fill: '#2a1a0e' }, { k: 'glow', cx: 560, cy: 900, r: 700, color: '#ffb050', op: 0.35, flick: 0.4 }, ...Array.from({ length: 9 }, (_, i) => ({ k: 'ell', cx: 100 + ((i * 211) % 900), cy: 500 + ((i * 173) % 900), rx: 90 + (i % 3) * 40, ry: 60 + (i % 4) * 30, fill: i % 2 ? '#4a2c18' : '#8a5a34', op: 0.14 })),
  { k: 'poly', pts: [[160, 1500], [220, 1160], [920, 1160], [960, 1500]], fill: '#3a2012', op: 0.55 }, { k: 'poly', pts: [[240, 1180], [900, 1180], [880, 1100], [260, 1100]], fill: '#2a180c' },
  ...FING(360, 'hold3').map((s) => Object.assign({}, s, { op: 1 })), ...FING(480, 'hold2'), ...FING(600, 'hold'), { k: 'poly', pts: [[300, 1100], [720, 1100], [740, 1300], [280, 1300]], fill: '#3a2012' }, { k: 'poly', pts: [[310, 1100], [440, 1100], [420, 1300], [296, 1300]], fill: '#5a381c', op: 0.5 }]);
// sweat drop for ecu eye (cab) and mouth-vapour breath (inserted as props in the cab scene)
tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 8, scene: CAB, vis: [[76.2, 77.9]], shapes: [{ k: 'ell', cx: 790, cy: 600, rx: 9, ry: 15, fill: '#cfe6ff', op: 0.85, tyTrack: 'sweat', tyK: 150 }] });
// footprints leading to the curtain + wet finger (casa-adobe, cold)
tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 0.5, scene: CA, vis: [[107.59, 112.4]], shapes: [...[0, 1, 2, 3, 4, 5].map((i) => ({ k: 'ell', cx: 610 + i * 46, cy: 1054 + (i % 2) * 10, rx: 16, ry: 7, fill: '#2a4a68', op: 0.8 })), ...[0, 1, 2, 3, 4, 5].map((i) => ({ k: 'ell', cx: 610 + i * 46, cy: 1052 + (i % 2) * 10, rx: 8, ry: 3, fill: '#9ac4e8', op: 0.7 }))] });
tl.props.push({ type: 'shape', x: 0, y: 0, scale: 1, z: 7, scene: CA, vis: [[109.0, 110.5]], shapes: [{ k: 'poly', pts: [[1010, 620], [880, 668], [800, 704], [790, 716], [800, 722], [884, 700], [1010, 672]], fill: '#aac0d0', track: 'wcl', txTrack: 'wcl', txK: -60 }, { k: 'poly', pts: [[1010, 624], [880, 670], [806, 706], [880, 678], [1010, 640]], fill: '#e8f2fa', op: 0.4, track: 'wcl', txTrack: 'wcl', txK: -60 }, { k: 'ell', cx: 788, cy: 724, rx: 3, ry: 8, fill: '#cfe6ff', op: 0.9, tyTrack: 'ros', tyK: 4, txTrack: 'wcl', txK: -60 }] });

// ---------------------------------------------------------------- actors
const SCN_LLO = [TN, RC, PC, CA, CAB, STN, WAT, RD];
tl.actors = {
  llo: { kind: 'llorona', variant: 0, x: 0, y: GY, scale: 0.8, flip: 1, z: 2, scenes: SCN_LLO, rim: '#cfe6ff', rimPx: 3 },
  lloB: { kind: 'llorona', variant: 1, x: 260, y: GY, scale: 0.8, flip: 1, z: 2, scenes: [PC, RC], rim: '#ffd8a8', rimPx: 3 },
  f1: { kind: 'llorona', variant: 0, x: 900, y: 975, scale: 0.26, flip: 1, z: 1, scenes: [RC] }, f2: { kind: 'llorona', variant: 0, x: 1280, y: 965, scale: 0.22, flip: 1, z: 1, scenes: [RC] }, f3: { kind: 'llorona', variant: 0, x: 1560, y: 965, scale: 0.24, flip: 1, z: 1, scenes: [RC] },
  mat: { kind: 'mateo', x: 700, y: 1300, scale: 1.1, flip: -1, z: 2, scenes: [CA, CAB], rim: '#ffcf90', rimPx: 3 },
  abu: { kind: 'abuela', x: 330, y: GY, scale: 0.85, flip: 1, z: 2, scenes: [CA], rim: '#ffcf8a', rimPx: 4 },
  nob: { kind: 'noble', x: 900, y: GY, scale: 0.85, flip: -1, z: 3, scenes: [PC], rim: '#ffb870', rimPx: 4 },
  gua: { kind: 'guard', x: 900, y: GY, scale: 0.75, flip: -1, z: 3, scenes: [TN], rim: '#ffb870', rimPx: 4 },
  rid1: { kind: 'rider', x: 1100, y: GY, scale: 0.55, flip: 1, z: 3, scenes: [TN], rim: '#cfd8e8', rimPx: 4 }, rid2: { kind: 'rider', x: 1300, y: GY, scale: 0.5, flip: 1, z: 3, scenes: [TN], rim: '#cfd8e8', rimPx: 4 },
};
tl.actors.mat.vis = [[45.95, 48.2], [50.4, 55.2], [59.2, 60.7], [66.3, 69.0 + 0.5], [69.5, 77.9], [80.2, 91.4], [96.0, 97.7], [99.79, DUR]];
tl.actors.lloB.vis = [[24.95, 29.92], [31.4, 32.8]]; tl.actors.abu.vis = [[50.4, 52.2], [53.13, 56.65]];
tl.actors.nob.vis = [[24.95, 29.92]]; tl.actors.rid1.vis = [[22.6, 25.0]]; tl.actors.rid2.vis = [[22.6, 25.0]]; tl.actors.gua.vis = [[0, 0.01]];
tl.actors.f1.vis = [[40.5, 42.5]]; tl.actors.f2.vis = [[40.5, 42.5]]; tl.actors.f3.vis = [[40.5, 42.5]];
tl.actors.llo.vis = [[0, 3.83], [3.83, 22.6], [20.5, 22.0], [22.6, 24.0], [24.95, 28.1], [29.92, 31.4], [34.2, 40.5], [44.2, 45.95], [60.7, 62.4], [64.1, 66.3], [70.8, 72.3], [87.2, 96.0], [107.59, DUR]];
tl.actors.llo.vis = [[0, 19.1], [20.5, 24.0], [29.92, 31.4], [34.2, 40.5], [44.2, 45.95], [60.7, 62.4], [64.1, 66.3], [70.8, 72.3], [87.2, 96.0], [107.59, DUR]];
const LP = (x0, x1, y, s, flip, o) => Object.assign({ x: [x0, x1], y: [y, y], scale: s, flip, alpha: [1, 1] }, o || {});
const ghost = (o) => Object.assign({ aura: 0.6 }, o);

// ================================================================ ACTORS: HOOK (river, night)
A('llo', 'head-turn-start', 0, 1.3, LP(-120, -120, 985, 0.8, 1));
A('llo', 'idle-sway', 1.3, 2.6, LP(-120, -120, 985, 0.8, 1, { cover: 1 }));
A('llo', 'snap-turn', 2.6, 3.83, LP(-120, -120, 985, 0.8, 1));
// ================================================================ TENOCHTITLAN 1509
A('llo', 'walk-glide', ST[4], ST[5], LP(120, 330, 1076, 0.32, 1));
A('llo', 'glide', ST[5], ST[6] - 0.2, LP(250, 560, GY, 0.85, 1));
A('llo', 'sway-sob', ST[6] - 0.2, ST[7], LP(560, 600, GY, 0.85, 1));
A('llo', 'hands-wring', ST[7], ST[8], LP(520, 520, GY, 0.9, 1));
A('llo', 'head-back-cry', ST[8], ST[9], LP(520, 520, GY, 1.0, 1));
A('llo', 'idle-sway', ST[9], ST[14], LP(280, 300, 1078, 0.4, 1));
A('gua', 'stand-guard', ST[6], ST[7], {}); A('gua', 'idle', 0, 0.01, { x: [900, 900], y: [GY, GY], scale: 0.75, flip: -1 });
tl.actors.gua.vis = [[ST[10], ST[11]]];
A('gua', 'stand-guard', ST[10], ST[11], { x: [1000, 1000], y: [GY, GY], scale: 0.7, flip: -1 });
// stone relief -> hair
A('llo', 'idle', ST[13], ST[14], LP(540, 540, 1500, 1.9, 1, { alpha: [0, 1], cover: 1, aura: 0.5 }));
// dawn riders (right) vs Llorona (left) fading back
A('llo', 'fade-back', ST[14], ST[15] + 0.3, LP(180, 120, GY, 0.55, 1, { alpha: [1, 0.2] }));
A('rid1', 'ride-slow', ST[14], ST[16], { x: [1500, 640], y: [GY, GY], scale: 0.55, flip: -1, speed: 0.7 });
A('rid2', 'ride-slow', ST[14], ST[16], { x: [1750, 840], y: [GY, GY], scale: 0.5, flip: -1, speed: 0.7 });
A('rid1', 'ride-slow', ST[15], ST[16], { x: [900, 160], y: [GY, GY], scale: 1.05, flip: -1, speed: 0.9 });
A('rid2', 'ride-slow', ST[15], ST[16], { x: [1500, 700], y: [GY, GY], scale: 0.7, flip: -1, speed: 0.9 });
// ================================================================ COLONIAL PLAZA (bun variant)
A('lloB', 'look-up', ST[16], ST[17], LP(260, 280, GY, 0.82, 1, { bun: 1 }));
A('nob', 'stand-still', ST[16], ST[18], LP(900, 900, GY, 0.85, -1));
A('lloB', 'idle', ST[17], ST[18], LP(280, 280, GY, 0.82, 1, { bun: 1 }));
A('nob', 'walk', ST[18], ST[19], { x: [900, 1520], y: [GY, GY], scale: 0.85, flip: 1, speed: 0.55 });
A('lloB', 'reach-fall', ST[18], ST[19], LP(280, 280, GY, 0.82, 1, { bun: 1 }));
A('llo', 'idle', ST[19], ST[20], LP(400, 400, GY, 1.0, 1, { cover: 0.55, aura: 0.5 }));
// dusk river bank
A('lloB', 'idle-sway', ST[20], ST[21], LP(120, 150, 1000, 0.55, 1, { bun: 1 }));
// follow shot: Llorona glides along the water edge
A('llo', 'glide', ST[22], ST[23], LP(-260, 1000, 1000, 0.9, 1, ghost({ cover: 1 })));
A('llo', 'head-turn-start', ST[23], ST[23] + 0.9, LP(1000, 1000, 1000, 0.9, 1, { turn: -0.6, cover: 1 }));
A('llo', 'idle', ST[23] + 0.9, ST[24], LP(1000, 1000, 1000, 0.9, 1, { turn: 0.6, cover: 1 }));
// village flashes
A('f1', 'idle-sway', 40.5, 42.5, { x: [900, 900], y: [975, 975], scale: 0.26, flip: 1, alpha: [0, 0] }); A('f2', 'idle-sway', 40.5, 42.5, { x: [1280, 1280], y: [965, 965], scale: 0.22, flip: 1, alpha: [0, 0] }); A('f3', 'idle-sway', 40.5, 42.5, { x: [1560, 1560], y: [965, 965], scale: 0.24, flip: 1, alpha: [0, 0] });
// ================================================================ MODERN: truck + Mateo
A('llo', 'idle-sway', ST[28], ST[29], LP(-260, -260, 976, 0.38, 1, { alpha: [0.5, 0.5] }));
A('mat', 'smirk-laugh', ST[29], ST[30], LP(700, 700, 1300, 1.1, -1));
A('mat', 'smirk', ST[30] - 0.0, ST[31], LP(700, 700, 1300, 1.1, -1));
A('mat', 'smile-fade', ST[31], ST[32], { x: [780, 780], y: [GY, GY], scale: 0.85, flip: -1, cap: 0 });
A('abu', 'grip-wrist', ST[31], ST[32], { x: [330, 330], y: [GY, GY], scale: 0.85, flip: 1 });
A('abu', 'grip-wrist', ST[33], ST[34], { x: [330, 330], y: [GY, GY], scale: 0.85, flip: 1 });
A('mat', 'fear', ST[33], ST[34], { x: [780, 780], y: [GY, GY], scale: 0.85, flip: -1, cap: 0 });
A('abu', 'wag-finger', ST[34], ST[35], { x: [900, 900], y: [GY, GY], scale: 0.9, flip: -1 });
A('mat', 'smirk', ST[36], ST[37], LP(700, 700, 1300, 1.1, -1));
A('llo', 'idle-sway', ST[37], ST[38], LP(-200, -200, 985, 0.5, 1, { alpha: [0.6, 0.7] }));
A('llo', 'idle-sway', ST[39], ST[40], LP(-150, -150, 990, 0.7, 1, { alpha: [1, 1], aura: 0.9 }));
A('mat', 'smirk-fade', ST[40], ST[41], LP(700, 700, 1300, 1.1, -1));
A('mat', 'fear', ST[41], ST[42], LP(700, 700, 1300, 1.1, -1, { look: -0.6 }));
A('mat', 'fear', ST[42], ST[43], LP(700, 700, 1300, 1.1, -1, { look: -0.4 }));
A('llo', 'idle-sway', ST[43], ST[44], LP(-100, -60, 1010, 1.1, 1, { clipY: 905, aura: 0.9 }));
A('mat', 'hold-breath', ST[44], ST[48], LP(700, 700, 1300, 1.1, -1));
A('mat', 'fear', ST[48], ST[49], LP(700, 700, 1300, 1.1, -1, { look: -0.3 }));
A('mat', 'hold-breath', ST[49], ST[54], LP(700, 700, 1300, 1.1, -1));
A('llo', 'lean-close', ST[51] - 0.05, ST[51] + 1.0, LP(380, 400, 1380, 1.55, 1, ghost({ alpha: [0, 1] })));
A('llo', 'lean-close', ST[51] + 1.0, ST[53], LP(400, 480, 1380, 1.55, 1, ghost({ alpha: [1, 1] })));
A('llo', 'glide', ST[53], ST[54], LP(60, 1250, 1390, 1.35, 1, ghost({ alpha: [0.9, 0.9], trail: 34 })));
A('llo', 'fade-back', ST[54], ST[55], LP(-120, -120, 1000, 0.8, 1, { alpha: [1, 0], aura: 0.2 }));
A('mat', 'fear', ST[55], ST[56], LP(700, 700, 1300, 1.1, -1, { look: -0.2 }));
A('mat', 'idle', ST[56], ST[57], LP(700, 700, 1300, 1.1, -1, { pose: { fear: 0.5 } }));
// ================================================================ HOME (adobe, warm -> cold)
A('mat', 'walk', ST[57], ST[58] - 0.2, { x: [-40, 340], y: [GY, GY], scale: 0.85, flip: 1, speed: 0.7, cap: 1 });
A('mat', 'idle', ST[58] - 0.2, ST[58] + 0.7, { x: [520, 520], y: [GY, GY], scale: 0.9, flip: 1, cap: 0, pose: { smile: 0.2 } });
A('mat', 'idle', ST[58] + 0.7, ST[59], { x: [520, 520], y: [GY, GY], scale: 0.9, flip: 1, cap: 0, pose: { smile: 0.9, fear: 0 } });
A('mat', 'idle', ST[59], ST[60], { x: [520, 520], y: [GY, GY], scale: 0.9, flip: 1, cap: 0, pose: { smile: 0.4, fear: 0.3, look: 0.0 } });
A('mat', 'hold-breath', ST[60], ST[61], { x: [600, 600], y: [GY, GY], scale: 0.9, flip: 1, cap: 0, look: 0.2 });
A('mat', 'idle', ST[61], ST[62], { x: [500, 500], y: [GY, GY], scale: 0.9, flip: 1, cap: 0, back: 1, pose: { fear: 0.9 } });
A('mat', 'hold-breath', ST[62], ST[63], { x: [500, 500], y: [GY, GY], scale: 0.9, flip: 1, cap: 0, back: 1 });
A('mat', 'hold-breath', ST[63], ST[64] + 0.01, { x: [760, 760], y: [GY, GY], scale: 0.9, flip: 1, cap: 0, back: 1 });
A('mat', 'hold-breath', ST[64], DUR, { x: [760, 760], y: [GY, GY], scale: 0.9, flip: 1, cap: 0, back: 1, blur: 3, dim: 0.65 });
A('llo', 'idle-sway', ST[61], ST[62], LP(860, 860, GY, 1.0, -1, { cover: 1, aura: 0.55, alpha: [0.9, 0.9] }));
A('llo', 'reveal', ST[62], ST[63], LP(860, 860, GY, 1.0, -1, { alpha: [0.9, 1] }));
A('llo', 'whisper', ST[63], DUR, LP(860, 860, GY, 1.0, -1, { voice: 'llo', cover: 0 }));

// ================================================================ SHOTS (64)
const HK = 3.83;
S(ST[1], 'ecu', { scene: RC, actor: 'llo', at: 'head', zoom: 2.3, push: 1.4, dutch: -3, dutchTo: 1, hand: 1.0 });                                                    // 1 hook: wet hair, head begins to turn
S(ST[2], 'wide', { actor: 'llo', cx: -20, cy: 800, zoom: 0.9, push: 1.12, pan: [40, -10], dutch: 3, dutchTo: 0, ...whip(-1, 0.25) });                                        // 2 white shape in the middle of the river
S(ST[3], 'ecu', { actor: 'llo', at: 'eye', zoom: 3.2, push: 1.3, hand: 1.2 });                                                                                              // 3 snap look into the lens
S(ST[4], 'wide', { scene: TN, cx: 520, cy: 780, zoom: 0.78, push: 1.14, pan: [60, -10] });                                                                                // 4 causeway, temple, tiny white figure
S(ST[5], 'follow', { actor: 'llo', dx: 120, dy: -300, zoom: 1.25, push: 1.12, pan: [-50, 8] });                                                                           // 5 she walks the causeway; canoe on the water
S(ST[6], 'insert', { scene: DK, cx: 540, cy: 890, zoom: 1.7, push: 1.22, pan: [-24, -10], hand: 0.8 });                                                                   // 6 guard's eyes open (tent)
S(ST[7], 'ecu', { scene: TN, actor: 'llo', at: 'hand', zoom: 3.0, push: 1.2, dutch: 2, dutchTo: -1, ...whip(1, 0.2) });                                                  // 7 thin hands wring the wet dress
S(ST[8], 'low', { actor: 'llo', zoom: 1.2, ground: 0.9, push: 1.14, dutch: 4, dutchTo: 1, hand: 0.8 });                                                                   // 8 head back, the cry; rings on the lake
S(ST[9], 'insert', { scene: INK, cx: 540, cy: 900, zoom: 1.25, push: 1.22, pan: [30, 40] });                                                                              // 9 codex page, ink bleeding
S(ST[10], 'wide', { scene: TN, cx: 800, cy: 700, zoom: 0.7, push: 1.12, pan: [-60, -4] });                                                                                  // 10 torches die one by one
S(ST[11], 'insert', { scene: DK, cx: 540, cy: 890, zoom: 1.7, push: 1.22, pan: [28, -8], hand: 0.8 });                                                                    // 11 guard's eyes: torch reflection shrinks
S(ST[12], 'ecu', { scene: STN, cx: 540, cy: 900, zoom: 1.25, push: 1.2, pan: [-30, 30], dutch: 2, dutchTo: 0 });                                                          // 12 stone relief, moonlight on the carving
S(ST[13], 'cu', { actor: 'llo', fill: 0.9, push: 1.12, pan: [20, 30], dutch: -2, dutchTo: 1 });                                                                            // 13 relief dissolves into wet hair
S(ST[14], 'wide', { scene: TN, cx: 640, cy: 800, zoom: 0.85, push: 1.12, pan: [-70, -8], ...whip(1, 0.22) });                                                             // 14 grey dawn: cavalry from the right
S(ST[15], 'low', { actor: 'rid1', zoom: 1.2, ground: 0.9, push: 1.14, dutch: 3, dutchTo: 0, hand: 1.0, ...whip(-1, 0.2) });                                                // 15 hooves on stone
S(ST[16], 'insert', { scene: PC, cx: 520, cy: 840, zoom: 1.2, push: 1.14, pan: [40, 6] });                                                                                  // 16 colonial plaza, lanterns (bun, kind eyes)
S(ST[17], 'ecu', { cx: 540, cy: 900, zoom: 1.5, push: 1.22, pan: [-20, 8] });                                                                                               // 17 hands: her ring, his hand pulls out
S(ST[18], 'follow', { actor: 'nob', dx: -260, dy: -260, zoom: 1.2, push: 1.12, pan: [-60, 6], ...whip(1, 0.2) });                                                            // 18 he walks away, she reaches
S(ST[19], 'ecu', { scene: PC, actor: 'llo', at: 'eye', zoom: 3.4, push: 1.26, hand: 0.8 });                                                                                 // 19 eye, tear, lantern light
S(ST[20], 'wide', { scene: RC, cx: 400, cy: 820, zoom: 0.85, push: 1.1, pan: [60, -4] });                                                                                    // 20 dusk river bank, two faint shapes across the water
S(ST[21], 'insert', { scene: WAT, cx: 540, cy: 900, zoom: 1.3, push: 1.2, pan: [-26, 20] });                                                                                 // 21 small shoe drifts on the river
S(ST[22], 'follow', { scene: RC, actor: 'llo', dx: 0, dy: -290, zoom: 1.0, push: 1.1, pan: [90, 0], ...whip(-1, 0.2) });                                                    // 22 LA LLORONA glides along the water
S(ST[23], 'cu', { actor: 'llo', fill: 0.9, push: 1.14, pan: [-30, 16], hand: 0.8 });                                                                                         // 23 head turns left, right: searching
S(ST[24], 'insert', { scene: INK, cx: 560, cy: 900, zoom: 1.25, push: 1.2, pan: [-34, 20] });                                                                               // 24 quill on aged paper
S(ST[25], 'ecu', { scene: FIR, cx: 560, cy: 900, zoom: 1.2, push: 1.2, pan: [40, -10] });                                                                                    // 25 old storyteller by the fire
S(ST[26], 'wide', { scene: RC, cx: 1250, cy: 800, zoom: 0.95, push: 1.1, pan: [-70, 6] });                                                                                   // 26 river village; pale shapes flash in the dark
S(ST[27], 'insert', { scene: DK, cx: 540, cy: 900, zoom: 1.4, push: 1.22, pan: [20, -10] });                                                                                 // 27 old dog's eye, ear pricks
S(ST[28], 'wide', { scene: RC, cx: 500, cy: 860, zoom: 0.95, push: 1.12, pan: [70, -6], hand: 1.0 });                                                                          // 28 pickup on the river road, a pale shape mid-river
S(ST[29], 'cu', { scene: CAB, actor: 'mat', fill: 0.6, dy: -60, push: 1.14, pan: [-20, 10], hand: 0.9 });                                                                    // 29 Mateo smirks behind the wheel
S(ST[30], 'insert', { cx: 560, cy: 1000, zoom: 1.4, push: 1.2, pan: [-40, 10], hand: 0.9 });                                                                                 // 30 radio dial, static
S(ST[31], 'wide', { scene: CA, cx: 540, cy: 800, zoom: 1.15, push: 1.14, pan: [20, 12] });                                                                                    // 31 memory: grandmother grips his wrist
S(ST[32], 'insert', { scene: WRM, cx: 540, cy: 900, zoom: 1.7, push: 1.22, pan: [-24, -8] });                                                                                // 32 her old eyes, candle
S(ST[33], 'cu', { scene: CA, cx: 640, cy: 700, zoom: 1.5, push: 1.12, pan: [20, -10] });                                                                                                // 33 three fingers (shadow on adobe)
S(ST[34], 'low', { scene: CA, cx: 800, cy: 640, zoom: 1.2, ground: 0.9, push: 1.1, pan: [40, 0] });                                                                         // 34 through the window: far river, small white shape
S(ST[35], 'ecu', { scene: WRM, cx: 520, cy: 920, zoom: 1.5, push: 1.2, pan: [20, -12] });                                                                                    // 35 lips whisper, candle leans
S(ST[36], 'cu', { scene: CAB, actor: 'mat', fill: 0.62, dy: -70, push: 1.14, pan: [20, 10], dutch: -2, dutchTo: 1 });                                                       // 36 smirk; faint white in the mirror
S(ST[37], 'wide', { scene: RC, cx: 440, cy: 870, zoom: 0.95, push: 1.14, pan: [60, -4] });                                                                                    // 37 truck again, the shape clearer
S(ST[38], 'insert', { scene: RC, cx: 584, cy: 1020, zoom: 2.4, push: 1.1, pan: [-320, -80], rack: { bg: 5, fg: 0 }, hand: 1.0 });                                          // 38 wheel, headlights sweep the water; rack to the far shape
S(ST[39], 'wide', { scene: RC, cx: 260, cy: 830, zoom: 0.9, push: 1.14, pan: [-40, -8], dutch: 3, dutchTo: 1 });                                                            // 39 far across the water she weeps; rings
S(ST[40], 'cu', { scene: CAB, actor: 'mat', fill: 0.6, dy: -60, push: 1.16, pan: [-18, 10], hand: 0.8 });                                                                    // 40 smile dies, radio lowered
S(ST[41], 'insert', { scene: CAB, cx: 540, cy: 1060, zoom: 1.25, push: 1.2, pan: [20, 10], hand: 1.2 });                                                                     // 41 dash dies
S(ST[42], 'ecu', { scene: CAB, actor: 'mat', at: 'eye', zoom: 6.0, push: 1.2, dutch: 4, dutchTo: 2, hand: 1.0 });                                                          // 42 eyes widen, a whisper calls his name
S(ST[43], 'low', { scene: RC, actor: 'llo', dx: 220, zoom: 1.0, ground: 0.9, push: 1.12, dutch: 5, dutchTo: 2, hand: 1.0, ...whip(1, 0.2) });                              // 43 closer, half her body on the water
S(ST[44], 'insert', { scene: RD, cx: 540, cy: 1000, zoom: 1.1, push: 1.16, pan: [20, 90] });                                                                                  // 44 wet footprints appear
S(ST[45], 'wide', { scene: CAB, cx: 440, cy: 760, zoom: 1.2, push: 1.14, pan: [-40, 20], hand: 0.8 });                                                                      // 45 through the fogged glass, prints at his door
S(ST[46], 'ecu', { scene: CAB, actor: 'mat', at: 'eye', zoom: 4.4, push: 1.2, hand: 1.0, rack: { bg: 3, fg: 0 } });                                                         // 46 sweat; the cry fades (nhip 3)
S(ST[47], 'insert', { scene: CAB, cx: 150, cy: 640, zoom: 1.3, push: 1.5, pan: [-30, 0], hand: 1.0 });                                                                       // 47 POV: empty river, fog presses in
S(ST[48], 'cu', { scene: CAB, actor: 'mat', fill: 0.62, dy: -60, push: 1.18, dutch: 3, dutchTo: 5, hand: 1.0 });                                                            // 48 he understands
S(ST[49], 'insert', { cx: 540, cy: 640, zoom: 1.2, push: 1.2, pan: [10, -30], hand: 1.0 });                                                                                    // 49 mirror: wet white rising behind the seat
S(ST[50], 'ecu', { scene: CAB, actor: 'mat', at: 'mouth', zoom: 4.6, push: 1.1, hand: 0.4 });                                                                                 // 50 lips shut: he stops breathing
S(ST[51], 'low', { scene: CAB, actor: 'mat', zoom: 1.0, ground: 0.92, dx: -60, push: 1.1, dutch: 4, dutchTo: 6, slow: 0.3, hand: 1.0, crash: { at: CUES.turn_crash_51, dur: 0.14, k: 1.9 } });   // 51 slow-mo + crash
S(ST[52], 'ecu', { actor: 'mat', at: 'eye', zoom: 4.8, push: 1.08, pan: [4, 4], slow: 0.35, hand: 0.6, crash: { at: ST[52] + 0.02, dur: 0.14, k: 1.25 } });                  // 52 eyes locked ahead: he does not turn
S(ST[53], 'insert', { scene: CAB, cx: 700, cy: 820, zoom: 1.5, push: 1.1, pan: [-120, 6], slow: 0.55, hand: 0.9 });                                                           // 53 white slides past his shoulder
S(ST[54], 'wide', { scene: RC, cx: 200, cy: 840, zoom: 0.92, push: 1.1, pan: [50, -4] });                                                                                    // 54 dissolves into river mist
S(ST[55], 'cu', { scene: CAB, actor: 'mat', fill: 0.62, dy: -60, push: 1.16, pan: [-18, 8], hand: 1.2 });                                                                      // 55 breath returns, engine starts
S(ST[56], 'follow', { scene: RC, cx: 560, cy: 880, zoom: 1.0, push: 1.12, pan: [320, 0], hand: 0.9, ...whip(1, 0.25) });                                                     // 56 leaving the river (still night)
S(ST[57], 'wide', { scene: CA, cx: 400, cy: 780, zoom: 1.0, push: 0.9, pan: [30, 10] });                                                                                      // 57 home, warm window, pull-out
S(ST[58], 'cu', { scene: CA, actor: 'mat', fill: 0.62, push: 1.14, pan: [-14, 8] });                                                                                           // 58 relief: cap off, "Safe."
S(ST[59], 'insert', { scene: CA, cx: 430, cy: 640, zoom: 1.4, push: 1.2, pan: [0, 230] });                                                                                   // 59 music cuts; a drop forms on the ceiling and falls
S(ST[60], 'ecu', { actor: 'mat', at: 'eye', zoom: 4.0, push: 1.2, pan: [0, 10], hand: 0.6 });                                                                                 // 60 his eye; the puddle spreads
S(ST[61], 'wide', { scene: CA, cx: 700, cy: 760, zoom: 1.1, push: 0.92, pan: [60, 10] });                                                                                     // 61 cold room, prints lead to the curtain
S(ST[62], 'insert', { cx: 880, cy: 700, zoom: 2.5, push: 1.18, pan: [-18, 6], hand: 0.6 });                                                                                   // 62 wet finger lifts the curtain
S(ST[63], 'ecu', { actor: 'llo', at: 'eye', zoom: 3.0, push: 1.06, pan: [3, 3], hand: 0.2 });                                                                                  // 63 reveal: dark sockets, no blood, whisper
S(ST[64], 'cu', { actor: 'llo', fill: 0.62, dx: -30, push: 1.05, pan: [2, 2], hand: 0.2 });                                                                                   // 64 hold on the face

// ================================================================ FX / flashes / shakes
// hook
FL(2.6, 0.07, 0.8, '#e8f4ff'); SH(2.6, 0.3, 4); FX('glint', 2.65, { actor: 'llo', at: 'eye', color: '#cfe6ff', r: 90, dur: 0.5 });
FX('ripple', 1.4, { x: -120, y: 1010, dur: 2, r: 360, color: '#bfd8f0' });
FX('smoke', 0.2, { x: -120, y: 1040, n: 8, spread: 300, dark: false });
// origin
FX('ripple', ST[8] + 0.1, { x: 520, y: 1060, dur: 2.2, r: 700, color: '#cfe6ff' });
FX('sparks', ST[5], { x: 700, y: 900, n: 10 });
FX('smoke', ST[10], { x: 800, y: 700, n: 8, spread: 200 });
FX('dust', ST[15] + 0.1, { x: 640, y: 1060, n: 16, r: 90 }); FX('dust', ST[15] + 0.9, { x: 440, y: 1060, n: 14, r: 90 }); SH(ST[15], 0.5, 3);
FX('ripple', ST[22] + 0.1, { x: 120, y: 995, dur: 1.4, r: 300, color: '#cfe6ff' });
FX('ripple', ST[39] + 0.8, { x: -150, y: 990, dur: 2.4, r: 760, color: '#cfe6ff' });
FX('ripple', ST[43], { x: -90, y: 1010, dur: 1.6, r: 420, color: '#cfe6ff' });
FX('dust', ST[28], { x: 560, y: 1060, n: 10, r: 60 }); FX('dust', ST[37], { x: 560, y: 1060, n: 8, r: 60 });
FX('dust', ST[38] + 0.2, { x: 590, y: 1050, n: 14, r: 70 });
FX('glint', ST[19] + 0.3, { actor: 'llo', at: 'eye', color: '#ffd8a0', r: 70, dur: 0.6 });
// escalation
SH(68.16, 0.4, 3); FL(68.16, 0.08, 0.4, '#ffd890');
SH(ST[47], 0.5, 2); FL(CUES.fainter ? 81.75 : 81.7, 0.1, 0.55, '#ffd08a'); tl.glitch.push([81.72, 81.86]);
// turn
SH(CUES.turn_crash_51, 0.6, 9); FL(CUES.turn_crash_51, 0.08, 0.8, '#e8f4ff'); FL(CUES.turn_crash_51 + 0.2, 0.06, 0.5, '#e8f4ff');
FX('speed', CUES.turn_crash_51, { x: 700, y: 780, n: 14 });
tl.slow.push({ t0: 86.5, t1: 86.9, rate: 0.12 });
SH(91.05, 0.4, 5); FL(91.1, 0.1, 0.45, '#e8f4ff');
FX('smoke', 94.2, { x: -60, y: 960, n: 12, spread: 260 }); FX('ripple', 94.6, { x: -120, y: 1010, dur: 2.0, r: 520, color: '#cfe6ff' });
FX('dust', ST[56] + 0.2, { x: 560, y: 1060, n: 16, r: 80 }); FX('speed', ST[56], { x: 700, y: 900, n: 12 });
SH(96.3, 0.6, 3); SH(ST[55] + 0.2, 0.3, 3);
FX('ripple', 105.6, { x: 420, y: 1062, dur: 1.4, r: 260, color: '#cfe6ff' }); FX('ripple', 107.4, { x: 420, y: 1062, dur: 1.4, r: 260, color: '#cfe6ff' });

// ================================================================ tints / embers / text
tl.tints.push({ t0: ST[10], t1: ST[12], a: 0.55, color: '#02040a', fadeIn: 1.6, fadeOut: 0.4 });         // torches go out
tl.tints.push({ t0: ST[14], t1: ST[16], a: 0.26, color: '#8a98a8', fadeIn: 0.4, fadeOut: 0.3 });          // grey dawn
tl.tints.push({ t0: ST[20], t1: ST[21], a: 0.22, color: '#3a5a88', fadeIn: 0.3, fadeOut: 0.2 });          // dusk river
tl.tints.push({ t0: ST[57], t1: ST[59], a: 0.0, color: '#ffb050' });
tl.embers.push([ST[4], ST[16] - 0.1, '#ffb070'], [ST[16], ST[20] - 0.1, '#ffd890'], [ST[57], ST[59], '#ffd8a0'], [ST[59], DUR, '#9ad0e8']);
TX(0.15, 3.2, "IF HER CRY SOUNDS FAR AWAY,\nSHE'S ALREADY BEHIND YOU.", 540, 300, 58, { anim: 'slam', color: '#f4f8ff', shadow: '#000' });
TX(34.3, 36.0, 'LA LLORONA', 540, 420, 108, { anim: 'pop', color: '#e8f4ff', shadow: '#000', glow: '#7ab0d8' });
TX(ST[64] - 0.1, DUR - 0.15, 'WOULD YOU TURN AROUND?\nCOMMENT.', 540, 300, 54, { anim: 'blink', color: '#ffffff', shadow: '#000', bg: { fill: '#06101a', stroke: '#6aa8d8', sw: 4 } });

// ---------------------------------------------------------------- finish
tl.shots = SHOTS.sort((a, b) => a.t - b.t);
const CLOSE = new Set(['cu', 'ecu', 'reaction', 'insert']);
const SCRIPT_CLOSE = [1, 3, 6, 7, 9, 11, 12, 13, 17, 19, 21, 23, 24, 25, 27, 29, 30, 32, 33, 35, 36, 38, 40, 41, 42, 44, 46, 47, 48, 49, 50, 52, 55, 58, 59, 60, 62, 63, 64];
let warn = 0;
for (let i = 1; i < tl.shots.length; i++) { const a = tl.shots[i - 1], b = tl.shots[i]; if (a.type === b.type) { console.log('WARN adjacent same type', a.type, a.t.toFixed(2), b.t.toFixed(2)); warn++; } if (b.t - a.t > 3.0) console.log('note long shot', a.t.toFixed(2), (b.t - a.t).toFixed(2)); }
tl.shake.sort((a, b) => a.t0 - b.t0);
const nClose = tl.shots.filter((s) => CLOSE.has(s.type)).length;
fs.writeFileSync(path.join(__dirname, 'timeline.json'), JSON.stringify(tl));
console.log(`wrote timeline.json: ${tl.shots.length} shots (${nClose} close = ${(100 * nClose / tl.shots.length).toFixed(0)}%), ${tl.cues.length} cues, duration ${DUR}, warnings ${warn}`);
