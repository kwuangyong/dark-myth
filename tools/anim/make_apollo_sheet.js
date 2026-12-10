#!/usr/bin/env node
// Turnaround / pose sheets for ep apollo-plague.
//   node tools/anim/make_apollo_sheet.js [main|extra|sets|all] [--out DIR]
// main  -> episodes/apollo-plague/anim/turnaround-sheet.png  (apollo, chryses, king, soldier: 3 poses + close-up face each)
// extra -> episodes/apollo-plague/anim/poses-extra.png        (remaining apollo / chryses / king / soldier poses, beasts, ship, statue, girl)
// sets  -> episodes/apollo-plague/anim/sets-sheet.png         (4 new backdrops)
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const OUT = path.resolve(arg('out', path.join(__dirname, '../../episodes/apollo-plague/anim'))); fs.mkdirSync(OUT, { recursive: true });
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'apo-'));
const what = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'all';
const base = (o) => Object.assign({ fps: 30, duration: 14, camInit: { cx: 540, cy: 960, zoom: 1 }, life: false, tracks: {}, scenes: [{ t0: 0, s: 'domain-sheet' }], domains: { sheet: { sky: ['#2a2848', '#4a4268'], glow: '#9a88b8', floor: ['#3c3650', '#26223a'], motif: 'none', sigil: null, motes: false, mist: false } }, actors: {}, cues: [], shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [], voices: { v: { words: [[0, 99]] } } }, o);
// one rig, N cues of 3 s each (dump mid-cue) + optional face close-up at the end
function rigTl(spec) {
  const tl = base({}), sc = spec.scale || 0.8, y = spec.y || 1090;
  tl.actors.a = Object.assign({ kind: spec.kind, x: 540, y, scale: sc, flip: 1, z: 1, variant: spec.variant || 0, rim: spec.rim || '#e6e0ff', rimPx: 3 }, spec.actor || {});
  spec.poses.forEach((p, i) => tl.cues.push({ actor: 'a', action: p.a, t0: i * 3, t1: i * 3 + 3, params: Object.assign({ voice: 'v', blend: 0.01 }, p.p || {}) }));
  const n = spec.poses.length; tl.duration = n * 3 + 3;
  tl.shots = [{ t: 0, type: 'wide', cx: 540, cy: spec.cy || (y - 330 * sc), zoom: spec.zoom || 1.8 }];
  const times = spec.poses.map((_, i) => i * 3 + 2.4);
  if (spec.face) { const f = spec.face; tl.cues.push({ actor: 'a', action: f.a, t0: n * 3, t1: n * 3 + 3, params: Object.assign({ voice: 'v', blend: 0.01 }, f.p || {}) }); tl.shots.push({ t: n * 3, type: 'ecu', actor: 'a', at: 'head', zoom: 5.0 / sc }); times.push(n * 3 + (f.at || 1.2)); }
  tl.__times = times; tl.__labels = spec.poses.map((p) => p.l || p.a).concat(spec.face ? [spec.face.l || 'FACE'] : []); return tl;
}
const A = (a, l, p) => ({ a, l, p });
const MAIN = [
  { name: 'APOLLO (sit-draw / descend / plague-hand / face: white pupils)', kind: 'apollo', scale: 0.7, rim: '#ffe6a0', cy: 760, zoom: 1.5,
    actor: { aura: { colors: ['#ffe9a0', '#fff6d0', '#ffffff'], r: 260, h: 330 } },
    poses: [A('idle', 'SIT + DRAW', {}), A('descend', 'DESCEND (cape)', {}), A('plague-hand', 'PLAGUE-HAND (fog)', { plague: 1, eyeGlow: 0.0 })],
    face: { a: 'smile-tilt', l: 'FACE: smile, white pupils', p: { plague: 1, eyeGlow: 1 }, fill: 0.9, at: 0.5, dy: 30 } },
  { name: 'CHRYSES (walk / bow / kneel+staff / face: weeping)', kind: 'chryses', scale: 0.95, poses: [A('walk', 'WALK (cloak, staff)'), A('bow', 'BOW'), A('kneel-raise', 'KNEEL + STAFF UP')], face: { a: 'cry', l: 'FACE: tear', fill: 0.85, at: 1.5, dy: 40 } },
  { name: 'KING AGAMEMNON (talk / sweep / back / face: clench)', kind: 'king', scale: 0.88, rim: '#ffb070', poses: [A('talk', 'TALK'), A('sweep', 'SWEEP (gauntlet)', {}), A('back', 'BACK TO US')], face: { a: 'clench', l: 'FACE: jaw clench', fill: 0.85, at: 1.2, dy: 30 } },
  { name: 'SOLDIER plague (cough / droop / snap-turn) + dawn singing face', kind: 'soldier', scale: 0.92, poses: [A('cough', 'COUGH (sick)', { sick: 1 }), A('droop', 'DROOP'), A('snap-turn', 'SNAP-TURN')], face: { a: 'sing', l: 'FACE: dawn variant (singing)', fill: 0.85, at: 1.2, dy: 30, p: {} } },
];
// the dawn variant face is a different variant -> separate actor override
MAIN[3].faceVariant = 1;
const EXTRA = [
  { name: 'APOLLO extra: open-hand / lower-bow / aim-cam / string-snap', kind: 'apollo', scale: 0.7, rim: '#ffe6a0', cy: 760, zoom: 1.5, poses: [A('open-hand', 'OPEN-HAND (motes)'), A('lower-bow', 'LOWER-BOW slack', { }), A('aim-cam', 'AIM-CAM'), A('string-snap', 'STRING SNAP')] },
  { name: 'CHRYSES extra: idle / pray(kneel eyes closed) / cry / hug', kind: 'chryses', scale: 0.95, poses: [A('idle', 'IDLE'), A('pray', 'PRAY'), A('cry', 'CRY'), A('hug', 'HUG shadow')] },
  { name: 'KING extra: idle / clench ; SOLDIER: idle sick / sing dawn / walk', kind: 'king', scale: 0.88, rim: '#ffb070', poses: [A('idle', 'KING IDLE'), A('clench', 'KING CLENCH')] },
  { name: 'dog / mule / mouse / stone mouse', kind: 'dog', scale: 1, zoom: 1.2, y: 1090, cy: 900, poses: [A('alert', 'DOG alert'), A('collapse', 'DOG collapse')] },
];
const PROPS = [
  ['DOG idle | alert | collapse (silhouette)', 'dog', 0, [['idle', 0], ['alert', 0], ['collapse', 0]], 0.9, 1.5, 900, { sil: 1 }],
  ['MULE idle | sag | collapse', 'mule', 0, [['idle', 0], ['sag', 0], ['collapse', 0]], 0.62, 1.5, 900, {}],
  ['MOUSE | run | STONE glint', 'mouse', 0, [['idle', 0], ['run', 0], ['glint', 1]], 2.2, 1.5, 1000, {}],
  ['SHIP + Odysseus | + girl shadow | statue + mouse', 'ship', 1, [['wave', 0]], 0.9, 1.1, 800, {}],
  ['STATUE apollo (torch) | glint', 'statue_apollo', 0, [['idle', 0], ['glint', 0]], 0.95, 1.4, 760, {}],
  ['GIRL silhouette idle | reach', 'girl_silhouette', 0, [['idle', 0], ['reach', 0]], 1.2, 1.5, 840, { sil: 0 }],
];
function dump(tl, name, scale) {
  const f = path.join(TMP, name + '.json'); fs.writeFileSync(f, JSON.stringify(tl)); const d = path.join(TMP, 'd_' + name);
  const r = spawnSync('node', [path.join(__dirname, 'render.js'), '--timeline', f, '--dump', tl.__times.join(','), '--dump-dir', d, '--scale', String(scale), '--blur', '1'], { encoding: 'utf8' });
  if (r.status) { console.error(r.stdout, r.stderr); process.exit(1); } return fs.readdirSync(d).sort().map((x) => path.join(d, x));
}
function montage(rows, out, cols, cw, ch) {
  const py = `from PIL import Image, ImageDraw\nrows=${JSON.stringify(rows)}\nS=Image.new('RGB',(${cols}*${cw},len(rows)*(${ch}+22)),(8,8,16));d=ImageDraw.Draw(S)\nfor r,(nm,imgs,labs) in enumerate(rows):\n    y=r*(${ch}+22);d.rectangle((0,y,${cols}*${cw},y+20),fill=(0,0,0));d.text((6,y+5),nm,fill=(255,230,150))\n    for c,(p,l) in enumerate(zip(imgs,labs)):\n        im=Image.open(p).convert('RGB').resize((${cw},${ch}));S.paste(im,(c*${cw},y+22));d.text((c*${cw}+6,y+28),l,fill=(255,255,255))\nS.save(${JSON.stringify(out)});print(S.size)`;
  const r = spawnSync('python3', ['-c', py], { encoding: 'utf8' }); console.log(r.stdout, r.stderr);
}
function doRigs(list, out) {
  const rows = []; list.forEach((spec, i) => {
    const tl = rigTl(spec); if (spec.faceVariant) { /* second actor for the dawn face */ tl.actors.a.variant = 0; }
    let imgs = dump(tl, 'r' + i, 0.5);
    if (spec.faceVariant) { const tl2 = rigTl(Object.assign({}, spec, { poses: [A('sing', 'x')], face: { a: 'sing', fill: 0.85, at: 1.2, dy: 30 }, variant: 1 })); const im2 = dump(tl2, 'r' + i + 'b', 0.5); imgs = imgs.slice(0, 3).concat([im2[im2.length - 1]]); }
    rows.push([spec.name, imgs, tl.__labels]); }); montage(rows, out, 4, 360, 640);
}
function doProps(out) {
  const rows = PROPS.map(([nm, kind, variant, poses, scale, zoom, cy, ex], i) => {
    const tl = base({ duration: poses.length * 3 + 1 }); tl.actors.a = Object.assign({ kind, x: 540, y: 1090, scale, flip: 1, z: 1, variant, rim: '#e6e0ff', rimPx: 3 }, ex.sil !== undefined ? {} : {});
    if (kind === 'ship') { tl.actors.b = { kind: 'ship', x: 540, y: 1090, scale: 0.9, flip: 1, z: 1, variant: 0 }; tl.actors.a.variant = 1; tl.actors.a.x = 0; tl.actors.a.y = 1090; tl.actors.a.scale = 0.9; }
    poses.forEach(([a, sil], k) => tl.cues.push({ actor: 'a', action: a, t0: k * 3, t1: k * 3 + 3, params: { voice: 'v', blend: 0.01, sil: ex.sil !== undefined ? ex.sil : 0 } }));
    tl.shots = [{ t: 0, type: 'wide', cx: 540, cy, zoom }]; tl.__times = poses.map((_, k) => k * 3 + 2.5); tl.__labels = poses.map((p) => p[0]);
    if (kind === 'ship') { tl.actors.a.x = 540; delete tl.actors.b; tl.shots = [{ t: 0, type: 'wide', cx: 540, cy: 800, zoom: 1.1 }]; tl.cues.push({ actor: 'a', action: 'idle', t0: 3.01, t1: 6, params: {} }); tl.__times = [2.5]; tl.__labels = ['ship + Odysseus + girl shadow']; }
    return [nm, dump(tl, 'p' + i, 0.5), tl.__labels]; });
  montage(rows, out, 3, 360, 640);
}
function doSets(out) {
  const mk = (scene, actors, cues, shots, tracks) => base({ duration: 6, scenes: [{ t0: 0, s: scene }], actors, cues, shots, tracks: tracks || {}, scenes_: 0 });
  const act = (kind, x, o) => Object.assign({ kind, x, y: 1080, scale: 0.8, flip: 1, z: 1 }, o || {}), Q = (a, ac, p) => ({ actor: a, action: ac, t0: 0, t1: 6, params: p || {} });
  const W = (cx, cy, zoom) => [{ t: 0, type: 'wide', cx, cy, zoom }];
  const panels = [
    ['CHRYSE-SHORE dusk: Chryses walking, empty sky', mk('chryse-shore', { c: act('chryses', 420, { scale: 0.7 }) }, [Q('c', 'walk')], W(540, 960, 1)), 'dusk'],
    ['CHRYSE-SHORE dawn: soldiers sing, sun LEFT', mk('chryse-shore', { s1: act('soldier', 520, { variant: 1, scale: 0.8 }), s2: act('soldier', 700, { variant: 1, scale: 0.8 }) }, [Q('s1', 'sing'), Q('s2', 'sing')], W(540, 960, 1), { dawn: [{ t0: 0, t1: 0.1, v: 1 }] }), 'dawn'],
    ['CAMP-RED: tents, fires, hulls, hill glow (plague 0.6)', mk('camp-red', { s: act('soldier', 620, { variant: 0, scale: 0.85 }) }, [Q('s', 'cough', { sick: 1 })], W(540, 960, 1), { plague: [{ t0: 0, t1: 0.1, v: 0.6 }] }), 'camp'],
    ['TEMPLE-CHRYSE: statue_apollo, torches, niche', mk('temple-chryse', { st: act('statue_apollo', 540, { scale: 0.62, y: 1100 }) }, [Q('st', 'idle')], W(540, 900, 1), {}), 'temple'],
    ['APOLLO-HILL: crest right, god seated (sick 0.5)', mk('apollo-hill', { a: act('apollo', 860, { scale: 0.62, y: 904, rim: '#9ab8ff', rimPx: 4 }) }, [Q('a', 'idle', { plague: 0.5 })], W(540, 860, 1), { sick: [{ t0: 0, t1: 0.1, v: 0.5 }] }), 'hill'],
    ['APOLLO-HILL low shot (giant over the camp lights)', mk('apollo-hill', { a: act('apollo', 860, { scale: 1.1, y: 904, rim: '#9ab8ff', rimPx: 5 }) }, [Q('a', 'idle')], [{ t: 0, type: 'low', actor: 'a', zoom: 1.0, scene: 'apollo-hill' }], {}), 'hillLow'],
  ];
  const imgs = panels.map(([nm, tl, k], i) => { delete tl.scenes_; tl.__times = [2]; return dump(tl, 's' + i, 0.5)[0]; });
  const py = `from PIL import Image, ImageDraw\nimgs=${JSON.stringify(imgs)}\nnames=${JSON.stringify(panels.map((p) => p[0]))}\nS=Image.new('RGB',(3*540,2*(960+20)),(8,8,16));d=ImageDraw.Draw(S)\nfor i,p in enumerate(imgs):\n    x=(i%3)*540;y=(i//3)*980;S.paste(Image.open(p).convert('RGB').resize((540,960)),(x,y+20));d.text((x+6,y+5),names[i],fill=(255,230,150))\nS.save(${JSON.stringify(out)});print(S.size)`;
  console.log(spawnSync('python3', ['-c', py], { encoding: 'utf8' }).stdout);
}
if (what === 'main' || what === 'all') doRigs(MAIN, path.join(OUT, 'turnaround-sheet.png'));
if (what === 'extra' || what === 'all') { doRigs(EXTRA.slice(0, 3), path.join(OUT, 'poses-extra.png')); doProps(path.join(OUT, 'props-sheet.png')); }
if (what === 'sets' || what === 'all') doSets(path.join(OUT, 'sets-sheet.png'));
