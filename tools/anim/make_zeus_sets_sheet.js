#!/usr/bin/env node
// Builds episodes/zeus-metis/preview/sets-sheet-v2.png : vase (rot, crack, shatter, dark), othrys, olympus-storm (marble wall), olympus-feast (+ shard prop).
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const OUT = process.argv[2] || path.join(__dirname, '../../episodes/zeus-metis/preview/sets-sheet-v2.png'), TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'zs-'));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const mk = (scene, actors, cues, extra) => Object.assign({ fps: 30, duration: 8, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [{ t0: 0, s: scene }], actors, cues, shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [], voices: { v: { words: [[0, 9]] } } }, extra || {});
const A = (kind, x, o) => Object.assign({ kind, x, y: 1080, scale: 0.9, flip: 1, z: 1 }, o || {}), Q = (actor, action, params) => ({ actor, action, t0: 0, t1: 8, params: params || {} });
const T = (v) => [{ t0: 0, t1: 0.01, v }];
const bolts = [{ t: 2, x: 80, seed: 0 }, { t: 5, x: 1000, seed: 1 }];
const stone = { type: 'stone-swaddle', x: 300, y: 1090, scale: 1.6, z: 2 };
const outAll = [0.2, 0.35, 0.5, 0.65].map((t, i) => ({ t: t + 1, i }));
const vaseA = { k: A('kenji', 380, { y: 1395, scale: 1.3 }), m: A('kenji', 800, { y: 1395, scale: 1.2, flip: -1 }) }, vaseC = [Q('k', 'idle', { sil: 1 }), Q('m', 'idle', { sil: 1 })];
const vz = (tracks, o) => mk('vase', vaseA, vaseC, Object.assign({ tracks }, o || {}));
const shard = { type: 'shard', x: 625, y: 992, scale: 1.3, z: 3 };
const P = [
  ['VASE rot 0 (theta 60), glaze 1', vz({}), 1],
  ['VASE rot mid (rot 0.35, theta 48)', vz({ rot: T(0.35), theta: T(48), glazeShift: T(0.25) }, { shots: [{ t: 0, type: 'wide', cx: 700, cy: 960, zoom: 1 }] }), 1],
  ['VASE crack 0.6 (glow in cracks)', vz({ crack: T(0.6) }), 1],
  ['VASE shatter 0.5 (shards toward camera)', vz({ crack: T(1), shatter: T(0.5) }), 1],
  ['VASE dark (Cronus cave), crack 0.3', vz({ dark: T(1), crack: T(0.3), flick: T(1) }, { sets: { vase: { coals: [200, 880] } } }), 1],
  ['OTHRYS ember 1 (floor + fg now filled), stone', mk('othrys', { k: A('kenji', 540, { scale: 0.5 }) }, [Q('k', 'idle')], { props: [stone] }), 1],
  ['OLYMPUS-STORM (big marble wall, steps)', mk('olympus-storm', { k: A('kenji', 540) }, [Q('k', 'idle')], { sets: { 'olympus-storm': { bolts } } }), 1],
  ['OLYMPUS-STORM bolt (t = +0.03 s)', mk('olympus-storm', { k: A('kenji', 540) }, [Q('k', 'idle')], { sets: { 'olympus-storm': { bolts } } }), 2.03],
  ['OLYMPUS-FEAST warm + shard prop on table', mk('olympus-feast', { k: A('kenji', 540) }, [Q('k', 'idle')], { props: [{ type: 'kylix', x: 760, y: 925, scale: 0.9, z: 3 }, shard], tracks: { beat: T(0), shardGlow: T(1) } }), 1],
  ['OLYMPUS-FEAST cold (vats out), shard glows', mk('olympus-feast', { k: A('kenji', 540) }, [Q('k', 'idle')], { lightsOut: outAll, props: [{ type: 'kylix', x: 760, y: 925, scale: 0.9, z: 3 }, shard], tracks: { beat: T(1), shardGlow: T(1) } }), 4],
];
const imgs = [];
P.forEach(([n, tl, t], i) => { const f = path.join(TMP, `p${i}.json`); fs.writeFileSync(f, JSON.stringify(tl)); const d = path.join(TMP, `d${i}`); const r = spawnSync('node', [path.join(__dirname, 'render.js'), '--timeline', f, '--dump', String(t), '--dump-dir', d, '--scale', '0.5', '--blur', '1'], { encoding: 'utf8' }); if (r.status) { console.error(r.stdout, r.stderr); process.exit(1); } imgs.push(path.join(d, fs.readdirSync(d)[0])); });
const py = `from PIL import Image, ImageDraw\nimgs=${JSON.stringify(imgs)}\nnames=${JSON.stringify(P.map((p) => p[0]))}\nS=Image.new('RGB',(540*5,960*2),(8,8,16));d=ImageDraw.Draw(S)\nfor i,p in enumerate(imgs):\n    im=Image.open(p).convert('RGB').resize((540,960));x=(i%5)*540;y=(i//5)*960;S.paste(im,(x,y));d.rectangle((x,y,x+540,y+22),fill=(0,0,0));d.text((x+6,y+5),names[i],fill=(255,230,150))\nS.save(${JSON.stringify(OUT)});print(S.size)`;
const r2 = spawnSync('python3', ['-c', py], { encoding: 'utf8' }); console.log(r2.stdout, r2.stderr);
