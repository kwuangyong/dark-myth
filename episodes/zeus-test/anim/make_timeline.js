// zeus-test: ~5 s silent look-dev of Zeus (B8 style, docs/12) on the tools/anim engine. Hook: "HE SWALLOWED HIS OWN WIFE." (Hesiod, Theogony: Metis)
//   node episodes/zeus-test/anim/make_timeline.js && node tools/anim/render.js --timeline episodes/zeus-test/anim/timeline.json --out episodes/zeus-test/preview/zeus-test.mp4
const fs = require('fs'), path = require('path');
const DUR = 5;
const tl = { fps: 30, duration: DUR, tracks: {}, cues: [], shots: [], shake: [], flash: [], fx: [], text: [], glitch: [], cinema: [], embers: [], props: [] };
const A = (actor, action, t0, t1, params) => tl.cues.push({ actor, action, t0, t1, params: params || {} });
const S = (t, type, o) => tl.shots.push(Object.assign({ t, type }, o || {}));
const SH = (t0, dur, amp) => tl.shake.push({ t0, dur, amp });
const FL = (t0, dur, amp, color) => tl.flash.push({ t0, dur, amp, color });
const TX = (t0, t1, text, x, y, size, o) => tl.text.push(Object.assign({ t0, t1, text, x, y, size, color: '#f2f0ea', anim: 'fade' }, o || {}));
tl.domains = { olymp: { sky: ['#05060f', '#2a2850'], glow: '#ffe39a', floor: ['#1a1d3c', '#06070f'], motif: 'columns', rock: '#171b3a', sigil: null, motes: '#cfd8ff' } };
const FY = 1080;
tl.actors = { zeus: { kind: 'zeus', x: 540, y: FY, scale: 1.25, flip: 1, z: 2, rim: '#ffe39a', rimPx: 5 } };
// 0.0-1.4 LOW: looming Zeus, thunder flicker, hook text
A('zeus', 'stare', 0, 1.4, {});
S(0, 'low', { scene: 'domain-olymp', actor: 'zeus', zoom: 1.5, push: 1.12, ground: 0.9, hand: 2 });
FL(0.5, 0.12, 0.35, '#cfd8ff'); FL(0.85, 0.08, 0.25, '#cfd8ff');
TX(0.25, 1.4, 'HE SWALLOWED\nHIS OWN WIFE.', 540, 300, 104, { anim: 'slam', shadow: '#c4121f', shadowDx: 6, shadowDy: 8 }); SH(0.25, 0.3, 10);
// 1.4-2.5 ECU on the eye: solid black eye + one white dot
A('zeus', 'stare', 1.4, 2.5, {});
S(1.4, 'ecu', { actor: 'zeus', at: 'eye', zoom: 6, push: 1.1 });
tl.cinema.push([0, 5]);
FL(1.4, 0.1, 0.5, '#ffffff'); TX(1.55, 2.5, 'A PROPHECY SAID\nHER SON WOULD RISE.', 540, 1500, 64, { anim: 'fade' });
// 2.5-4.0 WIDE: raise the bolt
A('zeus', 'raise-bolt', 2.5, 3.9, {});
S(2.5, 'wide', { cx: 540, cy: 760, zoom: 1.0, push: 1.08 });
FL(3.7, 0.2, 0.6, '#fff2aa'); SH(3.6, 0.4, 10);
// 3.9-5.0 HURL + white-out
A('zeus', 'hurl', 3.9, 4.4, {}); A('zeus', 'after-hurl', 4.4, DUR, {});
S(3.9, 'wide', { cx: 540, cy: 760, zoom: 1.0, push: 1.14, crash: { at: 0.05, dur: 0.3, k: 1.15 } });
FL(4.0, 0.35, 1.0, '#ffffff'); SH(4.0, 0.6, 22);
tl.glitch.push([4.0, 4.12]);
fs.writeFileSync(path.join(__dirname, 'timeline.json'), JSON.stringify(tl));
console.log('timeline ok', DUR, 's');
