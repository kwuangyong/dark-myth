#!/usr/bin/env node
// Builds episodes/kuchisake-onna/preview/rigs-sheet-v3.png : Kenji (turnaround, wet, fear / shout / cower, walk / run / laugh / look-back, umbrella), Barkeep, Wife (cook / turn / masked).
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const OUT = process.argv[2] || path.join(__dirname, '../../episodes/kuchisake-onna/preview/rigs-sheet-v3.png'), TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'kv3-'));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const base = (o) => Object.assign({ fps: 30, duration: 4, camInit: { cx: 540, cy: 960, zoom: 1 }, life: false, tracks: {}, scenes: [{ t0: 0, s: 'domain-sheet' }], domains: { sheet: { sky: ['#3a3a4e', '#56506a'], glow: '#8a7aa0', floor: ['#3a3642', '#2a2630'], motif: 'none', sigil: null, motes: false, mist: false } }, actors: {}, cues: [], shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [], voices: { v: { words: [[0, 9]] } } }, o);
const grid = (items, kind, scale, y) => { const tl = base({}); items.forEach((it, i) => { const x = 180 + 360 * i, a = 'a' + i; tl.actors[a] = { kind: it.kind || kind, x, y, scale: it.scale || scale, flip: 1, z: 1, variant: it.variant || 0 };
  tl.cues.push({ actor: a, action: it.a, t0: 0, t1: it.dur || 2, params: Object.assign({ voice: 'v' }, it.p || {}) }); tl.text.push({ t0: 0, t1: 4, text: it.label, x, y: y + 60, size: 28, color: '#ffe9a0', anim: 'fade' }); }); return tl; };
const K = 'kenji', S = 0.88, Y = 1090;
const panels = [
  ['KENJI turnaround: front / 3-4 / back (dry, briefcase)', grid([{ a: 'idle', label: 'FRONT', p: { case: 1 } }, { a: 'idle', label: '3/4 (sx .5)', p: { case: 1 }, }, { a: 'idle', label: 'BACK', p: { back: 1, case: 1 } }], K, S, Y), 1.0, { 1: { sx: 0.5 } }],
  ['KENJI wet (rain) / umbrella closed / umbrella open', grid([{ a: 'idle', label: 'WET 1.0', p: { wet: 1, case: 1 } }, { a: 'idle', label: 'umbrella 1 (closed)', p: { umbrella: 1, case: 1 } }, { a: 'walk', label: 'umbrella 2 (open, walk)', p: { umbrella: 2, case: 1, wet: 0.4 } }], K, 0.7, Y), 1.15],
  ['KENJI fear 0 / 0.6 / 1.0 (cu look)', grid([{ a: 'idle', label: 'fear 0', p: { fear: 0 } }, { a: 'idle', label: 'fear 0.6', p: { fear: 0.6 } }, { a: 'freeze', label: 'FREEZE fear 1', p: { fear: 1, wet: 0.6 } }], K, S, Y), 1.0],
  ['KENJI shout (Pomade!) / cower / laugh', grid([{ a: 'shout', label: 'SHOUT', p: { wet: 0.5 } }, { a: 'cower', label: 'COWER', p: { wet: 0.5 }, dur: 1.2 }, { a: 'laugh', label: 'LAUGH', p: { case: 1 } }], K, S, Y), 1.4],
  ['KENJI walk / run / look-back', grid([{ a: 'walk', label: 'WALK (case)', p: { case: 1 } }, { a: 'run', label: 'RUN', p: { case: 1, wet: 1 } }, { a: 'look-back', label: 'LOOK-BACK u .85', dur: 2, p: { case: 1 } }], K, S, Y), 1.7],
  ['BARKEEP idle / wipe / lean-warn', grid([{ a: 'idle', kind: 'barkeep', label: 'IDLE' }, { a: 'wipe', kind: 'barkeep', label: 'WIPE', p: {} }, { a: 'lean-warn', kind: 'barkeep', label: 'LEAN-WARN', p: {} }], 'barkeep', 0.95, Y), 1.6],
  ['WIFE cook (back) / turn / masked + black eyes', grid([{ a: 'cook', kind: 'wife', label: 'WIFE cook (back)' }, { a: 'turn', kind: 'wife', dur: 2, label: 'TURN (u .45)' }, { a: 'idle', kind: 'wife', label: 'MASK + black eyes', p: { mask: 1, eyeDark: 1 } }], 'wife', 0.95, Y), 0.9],
  ['KENJI cu: talk / laugh / fear 1 (faces)', grid([{ a: 'talk', label: 'talk', p: {} }, { a: 'laugh', label: 'laugh', p: {} }, { a: 'freeze', label: 'fear 1', p: { fear: 1 } }], K, 2.2, 2000), 1.4, null, true],
];
const imgs = [];
panels.forEach(([nm, tl, t, over, face], i) => { if (over) for (const k in over) tl.cues.forEach((c) => { if (c.actor === 'a' + k) c.params.pose = over[k]; });
  const f = path.join(TMP, `p${i}.json`); fs.writeFileSync(f, JSON.stringify(tl)); const d = path.join(TMP, `d${i}`); const r = spawnSync('node', [path.join(__dirname, 'render.js'), '--timeline', f, '--dump', String(t), '--dump-dir', d, '--scale', '0.75', '--blur', '1'], { encoding: 'utf8' }); if (r.status) { console.error(r.stdout, r.stderr); process.exit(1); } imgs.push(path.join(d, fs.readdirSync(d)[0])); });
const names = panels.map((p) => p[0]), faces = panels.map((p) => !!p[4]);
const py = `from PIL import Image, ImageDraw\nimgs=${JSON.stringify(imgs)}\nnames=${JSON.stringify(names)}\nfaces=${JSON.stringify(faces).replace(/true/g,"True").replace(/false/g,"False")}\nW,Hh=810,1440\nS=Image.new('RGB',(W*2,640*4),(8,8,16));d=ImageDraw.Draw(S)\nfor i,p in enumerate(imgs):\n    im=Image.open(p).convert('RGB').resize((W,Hh)).crop((0,330,W,970)) if not faces[i] else Image.open(p).convert('RGB').resize((W,Hh)).crop((0,440,W,1080));x=(i%2)*W;y=(i//2)*640;S.paste(im,(x,y));d.text((x+10,y+10),names[i],fill=(255,230,150))\nS.save(${JSON.stringify(OUT)});print(S.size)`;
const r2 = spawnSync('python3', ['-c', py], { encoding: 'utf8' }); console.log(r2.stdout, r2.stderr);
