#!/usr/bin/env node
// Builds episodes/zeus-metis/preview/sets-sheet.png : othrys, olympus-storm, olympus-feast, 2 lighting states each (+ props).
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const OUT = process.argv[2] || path.join(__dirname, '../../episodes/zeus-metis/preview/sets-sheet.png'), TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'zs-'));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const mk = (scene, actors, cues, extra) => Object.assign({ fps: 30, duration: 8, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [{ t0: 0, s: scene }], actors, cues, shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [], voices: { v: { words: [[0, 9]] } } }, extra || {});
const A = (kind, x, o) => Object.assign({ kind, x, y: 1080, scale: 0.9, flip: 1, z: 1 }, o || {}), Q = (actor, action, params) => ({ actor, action, t0: 0, t1: 8, params: params || {} });
const T = (v) => [{ t0: 0, t1: 0.01, v }];
const bolts = [{ t: 2, x: 80, seed: 0 }, { t: 5, x: 1000, seed: 1 }];
const stone = { type: 'stone-swaddle', x: 300, y: 1090, scale: 1.6, z: 2 };
const outAll = [0.2, 0.35, 0.5, 0.65].map((t, i) => ({ t: t + 1, i }));
const P = [
  ['OTHRYS ember 1: coals, throne, empty swaddles, stone prop', mk('othrys', { k: A('kenji', 540, { scale: 0.5 }) }, [Q('k', 'idle')], { props: [stone] }), 1],
  ['OTHRYS ember .3 + suck toward x=900, quake', mk('othrys', { k: A('kenji', 540, { scale: 0.5 }) }, [Q('k', 'idle')], { props: [Object.assign({ track: 'unwrap' }, stone)], tracks: { ember: T(0.3), suck: T(1), suckX: T(900), quake: T(1), unwrap: T(0.8), swGlow: T(1) } }), 1],
  ['OLYMPUS-STORM no bolt (marble, pillar fg, dead vats)', mk('olympus-storm', { k: A('kenji', 540) }, [Q('k', 'idle')], { sets: { 'olympus-storm': { bolts } } }), 1],
  ['OLYMPUS-STORM bolt (t = +0.03 s) through arch', mk('olympus-storm', { k: A('kenji', 540) }, [Q('k', 'idle')], { sets: { 'olympus-storm': { bolts } } }), 2.03],
  ['OLYMPUS-FEAST warm (vats lit, table, kylix)', mk('olympus-feast', { k: A('kenji', 540) }, [Q('k', 'idle')], { props: [{ type: 'kylix', x: 760, y: 925, scale: 0.9, z: 3 }], tracks: { beat: T(0) } }), 1],
  ['OLYMPUS-FEAST cold (all vats out, indigo, wine beating)', mk('olympus-feast', { k: A('kenji', 540) }, [Q('k', 'idle')], { lightsOut: outAll, props: [{ type: 'kylix', x: 760, y: 925, scale: 0.9, z: 3 }], tracks: { beat: T(1) } }), 4],
];
const imgs = [];
P.forEach(([n, tl, t], i) => { const f = path.join(TMP, `p${i}.json`); fs.writeFileSync(f, JSON.stringify(tl)); const d = path.join(TMP, `d${i}`); const r = spawnSync('node', [path.join(__dirname, 'render.js'), '--timeline', f, '--dump', String(t), '--dump-dir', d, '--scale', '0.5', '--blur', '1'], { encoding: 'utf8' }); if (r.status) { console.error(r.stdout, r.stderr); process.exit(1); } imgs.push(path.join(d, fs.readdirSync(d)[0])); });
const py = `from PIL import Image, ImageDraw\nimgs=${JSON.stringify(imgs)}\nnames=${JSON.stringify(P.map((p) => p[0]))}\nS=Image.new('RGB',(540*3,960*2),(8,8,16));d=ImageDraw.Draw(S)\nfor i,p in enumerate(imgs):\n    im=Image.open(p).convert('RGB').resize((540,960));x=(i%3)*540;y=(i//3)*960;S.paste(im,(x,y));d.rectangle((x,y,x+540,y+22),fill=(0,0,0));d.text((x+6,y+5),names[i],fill=(255,230,150))\nS.save(${JSON.stringify(OUT)});print(S.size)`;
const r2 = spawnSync('python3', ['-c', py], { encoding: 'utf8' }); console.log(r2.stdout, r2.stderr);
