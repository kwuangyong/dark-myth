#!/usr/bin/env node
// Builds episodes/kuchisake-onna/preview/sets-sheet.png : 4 new backdrops, underpass at 3 lamp levels, blurred entity in the background.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const OUT = process.argv[2] || path.join(__dirname, '../../episodes/kuchisake-onna/preview/sets-sheet.png'), TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ks-'));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const mk = (scene, actors, cues, extra) => Object.assign({ fps: 30, duration: 6, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [{ t0: 0, s: scene }], actors, cues, shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [], voices: { v: { words: [[0, 9]] } } }, extra || {});
const A = (kind, x, o) => Object.assign({ kind, x, y: 1080, scale: 0.9, flip: 1, z: 1 }, o || {}), Q = (actor, action, params) => ({ actor, action, t0: 0, t1: 6, params: params || {} });
const lights = [{ t: 1, i: 5 }, { t: 1.3, i: 6 }, { t: 2, i: 4 }, { t: 2.2, i: 3 }, { t: 2.4, i: 7 }];
const ghost = { kind: 'kuchisake', x: 860, y: 1080, scale: 0.62, flip: -1, z: -1, variant: 0 };
const P = [
  ['STATION-RAIN (late night, pillar fg, clock, puddles)', mk('station-rain', { k: A('kenji', 400), }, [Q('k', 'walk', { umbrella: 2, case: 1, wet: 0.5 })], { sets: { 'station-rain': { fg: [{ type: 'pillar', x: -330, w: 170 }] } } }), 1.3],
  ['UNDERPASS all lamps on', mk('underpass', { k: A('kenji', 380) }, [Q('k', 'idle', { case: 1, wet: 0.4 })], { lightsOut: lights }), 0.2],
  ['UNDERPASS lamps 5,6 out, 4 + 3 dying', mk('underpass', { k: A('kenji', 380) }, [Q('k', 'idle', { case: 1, wet: 0.4, fear: 0.5 })], { lightsOut: lights }), 1.9],
  ['UNDERPASS lamps 3-7 out', mk('underpass', { k: A('kenji', 380) }, [Q('k', 'freeze', { case: 1, wet: 0.4, fear: 1 })], { lightsOut: lights }), 4],
  ['IZAKAYA (counter near layer, lanterns, noren fg)', mk('izakaya', { b: A('barkeep', 1000, { scale: 0.95 }), k: A('kenji', 230) }, [Q('b', 'wipe', { glass: 1, cloth: 1 }), Q('k', 'talk', { voice: 'v', case: 1, wet: 0.5 })], { sets: { izakaya: { fg: [{ type: 'noren', x: 40, w: 440, y: 40, len: 560 }] } } }), 1.2],
  ['APARTMENT-KITCHEN warm (cold = 0)', mk('apartment-kitchen', { w: A('wife', 540, { scale: 0.95 }) }, [Q('w', 'cook')]), 1],
  ['APARTMENT-KITCHEN cold (cold = 1)', mk('apartment-kitchen', { w: A('wife', 540, { scale: 0.95 }) }, [Q('w', 'cook', { mask: 0 })], { tracks: { cold: [{ t0: 0, t1: 0.01, v: 1 }] } }), 1],
  ['STATION: Kuchisake blurred in the background (blur 4, dim .55, sil .5)', mk('station-rain', { k: A('kenji', 330), q: Object.assign({}, ghost) }, [Q('k', 'freeze', { fear: 0.7, case: 1, wet: 0.8 }), Q('q', 'stand-wait', { blur: 4, dim: 0.55, sil: 0.5, alpha: [1, 1] })]), 1],
];
const imgs = [];
P.forEach(([n, tl, t], i) => { const f = path.join(TMP, `p${i}.json`); fs.writeFileSync(f, JSON.stringify(tl)); const d = path.join(TMP, `d${i}`); const r = spawnSync('node', [path.join(__dirname, 'render.js'), '--timeline', f, '--dump', String(t), '--dump-dir', d, '--scale', '0.5', '--blur', '1'], { encoding: 'utf8' }); if (r.status) { console.error(r.stdout, r.stderr); process.exit(1); } imgs.push(path.join(d, fs.readdirSync(d)[0])); });
const py = `from PIL import Image, ImageDraw\nimgs=${JSON.stringify(imgs)}\nnames=${JSON.stringify(P.map((p) => p[0]))}\nS=Image.new('RGB',(540*4,960*2),(8,8,16));d=ImageDraw.Draw(S)\nfor i,p in enumerate(imgs):\n    im=Image.open(p).convert('RGB').resize((540,960));x=(i%4)*540;y=(i//4)*960;S.paste(im,(x,y));d.rectangle((x,y,x+540,y+22),fill=(0,0,0));d.text((x+6,y+5),names[i],fill=(255,230,150))\nS.save(${JSON.stringify(OUT)});print(S.size)`;
const r2 = spawnSync('python3', ['-c', py], { encoding: 'utf8' }); console.log(r2.stdout, r2.stderr);
