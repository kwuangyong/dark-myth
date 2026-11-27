#!/usr/bin/env node
// Builds episodes/la-llorona/preview/rigs-sheet.png and sets-sheet.png (rig turnarounds + poses, backdrops).
//   node episodes/la-llorona/anim/make_sheets.js [rigs|sets|all] [onlyPanelIndex]
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '../../..'), ENG = path.join(ROOT, 'tools/anim');
const PV = path.join(__dirname, '../preview'); fs.mkdirSync(PV, { recursive: true });
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'llo-'));
const base = (o) => Object.assign({ fps: 30, duration: 4, camInit: { cx: 540, cy: 960, zoom: 1 }, life: false, tracks: {}, scenes: [{ t0: 0, s: 'domain-sheet' }], domains: { sheet: { sky: ['#1c2a3c', '#34485c'], glow: '#6a8aa8', floor: ['#26323e', '#18202a'], motif: 'none', sigil: null, motes: false, mist: false } }, actors: {}, cues: [], shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [], voices: { v: { words: [[0, 9]] } } }, o);
const grid = (items, y) => { const tl = base({}); items.forEach((it, i) => { const x = 180 + 360 * i + (it.dx || 0), a = 'a' + i; tl.actors[a] = { kind: it.kind, x, y: it.y || y, scale: it.scale || 0.62, flip: it.flip || 1, z: 1, variant: it.variant || 0, rim: it.rim || '#cfe6ff', rimPx: 3 };
  tl.cues.push({ actor: a, action: it.a, t0: 0, t1: it.dur || 3, params: Object.assign({ voice: 'v' }, it.p || {}) }); tl.text.push({ t0: 0, t1: 4, text: it.label, x, y: (it.ly || y + 60), size: 26, color: '#ffe9a0', anim: 'fade' }); }); return tl; };
const L = (a, label, p, o) => Object.assign({ kind: 'llorona', a, label, p: Object.assign({}, p) }, o || {});
const M = (a, label, p, o) => Object.assign({ kind: 'mateo', a, label, p: Object.assign({}, p) }, o || {});
const Y = 1090, CU = { scale: 1.5, y: 1800, ly: 1500 };
const rigPanels = [
  ['LLORONA turnaround, hair closed: FRONT / 3-4 / PROFILE', grid([L('idle', 'FRONT'), L('idle', '3/4', { turn: 0.6 }), L('idle', 'PROFILE', { turn: 1 })], Y), 1.4],
  ['LLORONA turnaround, face revealed (cover 0)', grid([L('idle', 'FRONT', { cover: 0 }), L('idle', '3/4', { cover: 0, turn: 0.6 }), L('idle', 'PROFILE', { cover: 0, turn: 1 })], Y), 1.4],
  ['LLORONA poses: glide / head-back-cry / reach', grid([L('glide', 'GLIDE'), L('head-back-cry', 'HEAD-BACK-CRY', {}, {}), L('reach', 'REACH')], Y), 1.8],
  ['LLORONA: sway-sob / hands-wring / reveal (mid) ', grid([L('sway-sob', 'SWAY-SOB'), L('hands-wring', 'HANDS-WRING'), L('reveal', 'REVEAL mid', {}, { dur: 3 })], Y), 1.5],
  ['LLORONA face close-ups: hair closed / half parted / revealed', grid([L('idle', 'closed', { cover: 1 }, CU), L('idle', 'half', { cover: 0.55 }, CU), L('whisper', 'revealed (whisper)', {}, CU)], 1800), 1.4, true],
  ['LLORONA COLONIAL (bun, dry dress): front / 3-4 / look-up', grid([L('idle', 'BUN FRONT', { bun: 1 }, { variant: 1 }), L('idle', 'BUN 3/4', { bun: 1, turn: 0.6 }, { variant: 1 }), L('look-up', 'LOOK-UP', {}, { variant: 1 })], Y), 1.4],
  ['MATEO turnaround: FRONT / 3-4 / PROFILE', grid([M('idle', 'FRONT'), M('idle', '3/4', { turn: 0.6 }), M('idle', 'PROFILE', { turn: 1 })], Y), 1.4],
  ['MATEO poses: walk / smirk-laugh / look-back', grid([M('walk', 'WALK'), M('smirk-laugh', 'SMIRK-LAUGH'), M('look-back', 'LOOK-BACK', {}, { dur: 2.5 })], Y), 1.3],
  ['MATEO faces: smirk / fear / hold-breath (eyes wide)', grid([M('smirk', 'SMIRK', {}, { scale: 2.2, y: 2000, ly: 1950 }), M('fear', 'FEAR', {}, { scale: 2.2, y: 2000, ly: 1950 }), M('hold-breath', 'HOLD-BREATH', {}, { scale: 2.2, y: 2000, ly: 1950 })], 2000), 1.4, true],
  ['MATEO cap off (home) / fear full body / talk', grid([M('idle', 'CAP OFF', { cap: 0 }), M('hold-breath', 'HOLD-BREATH', {}), M('fear', 'FEAR', { look: -1 })], Y), 1.4],
  ['SILHOUETTES: grandmother / colonial noble / Aztec guard', grid([{ kind: 'abuela', a: 'wag-finger', label: 'ABUELA' }, { kind: 'noble', a: 'idle', label: 'NOBLE' }, { kind: 'guard', a: 'idle', label: 'AZTEC GUARD' }], Y), 1.4],
  ['SILHOUETTES: cavalry rider (ride-slow) + noble walk + guard look-up', grid([{ kind: 'rider', a: 'ride-slow', label: 'CAVALRY', scale: 0.5, dx: 50 }, { kind: 'noble', a: 'walk', label: 'NOBLE WALK' }, { kind: 'guard', a: 'look-up', label: 'GUARD LOOK-UP' }], Y), 1.4],
];
const mk = (scene, actors, cues, extra) => Object.assign({ fps: 30, duration: 6, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [{ t0: 0, s: scene }], actors, cues, shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [], voices: { v: { words: [[0, 9]] } } }, extra || {});
const A = (kind, x, o) => Object.assign({ kind, x, y: 1080, scale: 0.9, flip: 1, z: 1 }, o || {}), Q = (actor, action, params) => ({ actor, action, t0: 0, t1: 6, params: params || {} });
const setPanels = [
  ['TENOCHTITLAN lake night: causeway, temple, torches', mk('tenochtitlan-night', { l: A('llorona', 180, { scale: 0.7, rim: '#cfe6ff', rimPx: 3 }), g: A('guard', 900, { scale: 0.75, flip: -1, rim: '#ffb870', rimPx: 4 }) }, [Q('l', 'glide'), Q('g', 'stand-guard')]), 1.4],
  ['TENOCHTITLAN wide (small figures, temple + torches)', mk('tenochtitlan-night', { l: A('llorona', 120, { scale: 0.45 }) }, [Q('l', 'idle-sway')], { shots: [{ t: 0, type: 'wide', cx: 540, cy: 760, zoom: 0.75 }] }), 1.4],
  ['RIO + CAMINO: dirt road, river, pickup, headlights', mk('rio-camino', { m: A('mateo', 760, { scale: 0.75, flip: -1 }), l: A('llorona', 120, { scale: 0.62, z: -1 }) }, [Q('m', 'hold-breath'), Q('l', 'idle-sway')]), 1.4],
  ['RIO + CAMINO wide, pickup', mk('rio-camino', { l: A('llorona', 80, { scale: 0.5, z: -1 }) }, [Q('l', 'idle-sway')], { shots: [{ t: 0, type: 'wide', cx: 540, cy: 860, zoom: 0.8 }] }), 1.4],
  ['CASA ADOBE warm (curtain, candle, table)', mk('casa-adobe', { m: A('mateo', 400, { scale: 0.85, flip: 1 }) }, [Q('m', 'idle', { cap: 0 })]), 1],
  ['CASA ADOBE cold (cold = 1): Llorona behind the curtain', mk('casa-adobe', { m: A('mateo', 420, { scale: 0.85, cap: 0 }), l: A('llorona', 880, { scale: 0.8, flip: -1, z: -1 }) }, [Q('m', 'hold-breath', { cap: 0 }), Q('l', 'whisper')], { tracks: { cold: [{ t0: 0, t1: 0.01, v: 1 }], curtain: [{ t0: 0, t1: 0.01, v: 1 }] } }), 1],
  ['PLAZA COLONIAL dusk-night (arcades, iron lanterns)', mk('plaza-colonial', { l: A('llorona', 260, { scale: 0.8, variant: 1 }), n: A('noble', 900, { scale: 0.85, flip: -1, rim: '#ffb870', rimPx: 4 }) }, [Q('l', 'look-up'), Q('n', 'stand-still')]), 1.4],
  ['ABUELA kitchen (adobe, candle): reuse casa-adobe warm + grandmother', mk('casa-adobe', { a: A('abuela', 330, { scale: 0.85, rim: '#ffcf8a', rimPx: 4 }), m: A('mateo', 760, { scale: 0.85, flip: -1, cap: 0 }) }, [Q('a', 'grip-wrist'), Q('m', 'smile-fade', { cap: 0 })]), 1],
];
function run(panels, out, W, Hh, cols, rows, scale, only) {
  const imgs = []; panels.forEach(([nm, tl, t, face], i) => { if (only !== undefined && i !== only) { imgs.push(null); return; } const f = path.join(TMP, `p${i}.json`); fs.writeFileSync(f, JSON.stringify(tl)); const d = path.join(TMP, `d${out.length}_${i}`);
    const r = spawnSync('node', [path.join(ENG, 'render.js'), '--timeline', f, '--dump', String(t), '--dump-dir', d, '--scale', String(scale), '--blur', '1'], { encoding: 'utf8' }); if (r.status) { console.error(r.stdout, r.stderr); process.exit(1); } imgs.push(path.join(d, fs.readdirSync(d)[0])); });
  const isRig = out.includes('rigs'), outp = only !== undefined ? path.join(TMP, 'one_' + only + '.png') : out;
  const faces = panels.map((p) => !!p[3]), names = panels.map((p) => p[0]); const RH = isRig ? 640 : Hh;
  const py = `from PIL import Image, ImageDraw\nimgs=${JSON.stringify(imgs).replace(/null/g, "None")}\nnames=${JSON.stringify(names)}\nfaces=${JSON.stringify(faces).replace(/true/g, 'True').replace(/false/g, 'False')}\nW,Hh=${W},${Hh}\nrig=${isRig ? 'True' : 'False'}\nS=Image.new('RGB',(W*${cols},${RH}*${rows}),(8,8,16));d=ImageDraw.Draw(S)\nfor i,p in enumerate(imgs):\n    if p is None: continue\n    im=Image.open(p).convert('RGB').resize((W,Hh))\n    if rig: im=im.crop((0,330,W,970)) if not faces[i] else im.crop((0,440,W,1080))\n    x=(i%${cols})*W;y=(i//${cols})*${RH};S.paste(im,(x,y));d.rectangle((x,y,x+W,y+20),fill=(0,0,0));d.text((x+6,y+5),names[i],fill=(255,230,150))\nS.save(${JSON.stringify(outp)});print(S.size, ${JSON.stringify(outp)})`;
  const r2 = spawnSync('python3', ['-c', py], { encoding: 'utf8' }); console.log(r2.stdout, r2.stderr);
}
const what = process.argv[2] || 'all', only = process.argv[3] !== undefined ? +process.argv[3] : undefined;
if (what !== 'sets') run(rigPanels, path.join(PV, 'rigs-sheet.png'), 810, 1440, 2, 6, 0.75, only);
if (what !== 'rigs') run(setPanels, path.join(PV, 'sets-sheet.png'), 540, 960, 4, 2, 0.5, only);
