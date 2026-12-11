#!/usr/bin/env node
// sn-motion test: one clip per zeus-metis action (rigs.js ACTIONS) -> episodes/zeus-metis/preview/motion-test.mp4 (540x960 draft).
//   node episodes/zeus-metis/anim/motion_test.js            # writes motion_test.json + renders the mp4 (scale 0.5, ~5 min)
//   node episodes/zeus-metis/anim/motion_test.js --frames   # writes preview/motion-frames.png (4 frames per clip) for a quick look
//   ONLY=substr filters clips by label.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '../../..'), PREV = path.join(ROOT, 'episodes/zeus-metis/preview'); fs.mkdirSync(PREV, { recursive: true });
const D = 2.4, SIL = { zeus: 1 };
// [label, kind, action, {scale,y,x,flip,variant,params,dur,sil,scene,pose}]
const Z = (a, o) => ['zeus ' + a, 'zeus', a, Object.assign({ scale: 0.9, y: 1560 }, o || {})];
const clips = [
  ['bf zeus keraunos-hold', 'zeus-bf', 'bf-keraunos-hold', { scale: 1.0, y: 1560, scene: 'clay', flip: -1 }],
  ['bf zeus jaw-wide (sil)', 'zeus-bf', 'bf-jaw-wide', { scale: 1.0, y: 1560, scene: 'clay', sil: 1, flip: -1 }],
  ['bf zeus eat', 'zeus-bf', 'bf-eat', { scale: 1.0, y: 1560, scene: 'clay', flip: -1 }],
  ['bf cronus idle-breathe', 'cronus-bf', 'bf-idle-breathe', { scale: 0.62, y: 1560, scene: 'clay' }],
  ['bf cronus eye-open', 'cronus-bf', 'bf-eye-open', { scale: 0.62, y: 1560, scene: 'clay' }],
  ['bf cronus sickle-turn', 'cronus-bf', 'bf-sickle-turn', { scale: 0.62, y: 1560, scene: 'clay', dur: 3 }],
  ['bf cronus lean-swallow', 'cronus-bf', 'bf-lean-swallow', { scale: 0.62, y: 1560, scene: 'clay' }],
  ['bf cronus jaw-close', 'cronus-bf', 'bf-jaw-close', { scale: 0.62, y: 1560, scene: 'clay' }],
  ['bf rhea swaddle', 'rhea-bf', 'bf-swaddle', { scale: 1.2, y: 1560, scene: 'clay' }],
  ['bf rhea offer-up', 'rhea-bf', 'bf-offer-up', { scale: 1.2, y: 1560, scene: 'clay' }],
  ['bf babe wriggle', 'babe-bf', 'bf-wriggle', { scale: 1.6, y: 1300, scene: 'clay' }],
  Z('idle-regal'), Z('speak-sweet', { params: { say: 1 } }), Z('grip-bolt'), Z('listen-wary'), Z('fear-jaw'),
  Z('walk', { x: [250, 830], params: { speed: 0.8 }, dur: 3 }), Z('stride-throne', { x: [250, 800], dur: 3 }), Z('sit-enthroned'), Z('spin-head'), Z('clutch-head'), Z('pain', { params: { v: 0.3 } }),
  Z('kneel-collapse', { dur: 3 }), Z('reach-up-brace'), Z('roar'), Z('toast', { variant: 1 }), Z('smile-fade', { variant: 1, dur: 2.8 }), Z('hand-belly'), Z('stare-white'),
  ['shadow follow (walk)', 'zeus-shadow', 'follow', { scale: 0.55, y: 1500, scene: 'wall', params: { lag: 3, walk: 1 }, x: [300, 780], dur: 3 }],
  ['shadow jaw-open', 'zeus-shadow', 'jaw-open', { scale: 0.55, y: 1500, scene: 'wall', params: { lag: 2 }, dur: 3 }],
  ['shadow hunch-cronus', 'zeus-shadow', 'hunch-cronus', { scale: 0.55, y: 1500, scene: 'wall', dur: 3 }],
  ['shadow eye-open', 'zeus-shadow', 'eye-open', { scale: 0.55, y: 1500, scene: 'wall' }],
  ...['calm', 'offer-cup', 'wary', 'plead', 'recoil', 'shift-water', 'shift-fire', 'shift-bird'].map((a) => ['metis ' + a, 'metis', a, { scale: 1.0, y: 1560 }]),
  ['metis swallowed-fade', 'metis', 'swallowed-fade', { scale: 1.0, y: 1560, params: { alpha: [1, 0] }, dur: 2.8 }],
  ['cronus swallow', 'cronus', 'swallow', { scale: 0.2, y: 1600, scene: 'ember' }], ['cronus retch', 'cronus', 'retch', { scale: 0.2, y: 1600, scene: 'ember', dur: 3 }],
  ['cronus rage', 'cronus', 'rage', { scale: 0.2, y: 1600, scene: 'ember' }], ['cronus raise-sickle', 'cronus', 'raise-sickle', { scale: 0.2, y: 1600, scene: 'ember' }],
  ['athena rise-from-light', 'athena', 'rise-from-light', { scale: 0.95, y: 1560, dur: 3, params: { alpha: [0.4, 1] } }], ['athena shout', 'athena', 'shout', { scale: 0.95, y: 1560 }],
  ['athena stand-guard', 'athena', 'stand-guard', { scale: 0.95, y: 1560 }], ['athena spear-raise', 'athena', 'spear-raise', { scale: 0.95, y: 1560 }],
  ['heph raise-hatchet', 'hephaestus', 'raise-hatchet', { scale: 0.9, y: 1560, sil: 0 }], ['heph swing-stop', 'hephaestus', 'swing-stop', { scale: 0.9, y: 1560, sil: 0 }],
];
const ONLY = process.env.ONLY, use = clips.filter((c) => !ONLY || c[0].includes(ONLY));
const tl = { fps: 30, duration: 0, camInit: { cx: 540, cy: 960, zoom: 1 }, life: false, tracks: {}, scenes: [], blend: 0.2, voices: { v: { words: [[0, 999]] } },
  domains: { dark: { sky: ['#2a2c44', '#3a3c5c'], glow: '#6a6aa0', floor: ['#34364c', '#242638'], motif: 'none', sigil: null, motes: false, mist: false },
    wall: { sky: ['#8a96a8', '#7a869a'], glow: '#b8c2d2', floor: ['#6a758a', '#505a6e'], motif: 'none', sigil: null, motes: false, mist: false },
    clay: { sky: ['#c8692f', '#d98042'], glow: '#d98042', floor: ['#b85c28', '#a9521f'], motif: 'none', sigil: null, motes: false, mist: false },
    ember: { sky: ['#2a1210', '#3a1a14'], glow: '#8a2a14', floor: ['#3a1a14', '#241010'], motif: 'none', sigil: null, motes: false, mist: false } },
  actors: {}, cues: [], shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [] };
const marks = []; let t = 0;
use.forEach(([label, kind, action, o], i) => { const dur = o.dur || D, a = 'a' + i, t1 = t + dur;
  tl.scenes.push({ t0: t, s: 'domain-' + (o.scene || 'dark') });
  tl.actors[a] = { kind, x: Array.isArray(o.x) ? o.x[0] : (o.x || 540), y: o.y, scale: o.scale, flip: o.flip || 1, z: 1, variant: o.variant || 0, vis: [[t, t1]], rim: '#cfd8ff', rimPx: o.scene === 'clay' ? 0 : 3 };
  const p = Object.assign({}, o.params || {}); if (Array.isArray(o.x)) p.x = o.x; if (o.sil !== undefined) p.sil = o.sil; if (o.pose) p.pose = o.pose; if (kind === 'metis' || kind === 'zeus') p.voice = p.say ? undefined : p.voice;
  tl.cues.push({ actor: a, action, t0: t, t1, params: p });
  tl.text.push({ t0: t, t1, text: label, x: 540, y: 1790, size: 34, color: '#ffe9a0', anim: 'fade' }); marks.push([label, t, t1]); t = t1; });
tl.duration = t; const OUTJ = path.join(__dirname, 'motion_test.json'); fs.writeFileSync(OUTJ, JSON.stringify(tl));
const R = path.join(ROOT, 'tools/anim/render.js');
if (process.argv.includes('--frames')) {
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'mt-')), times = []; marks.forEach(([, a, b]) => [0.25, 0.7, 1.3, b - a - 0.1].forEach((k) => times.push((a + k).toFixed(2))));
  const r = spawnSync('node', [R, '--timeline', OUTJ, '--dump', times.join(','), '--dump-dir', dir, '--scale', '0.5', '--blur', '1'], { encoding: 'utf8' }); if (r.status) { console.error(r.stdout, r.stderr); process.exit(1); }
  console.log(dir, fs.readdirSync(dir).length); fs.writeFileSync(path.join(__dirname, '.framedir'), dir);
} else {
  const r = spawnSync('node', [R, '--timeline', OUTJ, '--out', path.join(PREV, 'motion-test.mp4'), '--scale', '0.5', '--crf', '26'], { encoding: 'utf8', stdio: 'inherit' }); process.exit(r.status || 0);
}
