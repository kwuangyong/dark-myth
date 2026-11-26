#!/usr/bin/env node
// Builds episodes/kuchisake-onna/preview/rigs-sheet.png : Kuchisake-onna (front / 3-4 / back, ask / unmask / raise-scissors, beige variant, twitch) + Mother (cook, turn, masked).
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const OUT = process.argv[2] || path.join(__dirname, '../../episodes/kuchisake-onna/preview/rigs-sheet.png'), TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'kuchi-'));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const base = (o) => Object.assign({ fps: 30, duration: 4, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [{ t0: 0, s: 'domain-sheet' }], domains: { sheet: { sky: ['#3a3a4e', '#56506a'], glow: '#8a7aa0', floor: ['#3a3642', '#2a2630'], motif: 'none', sigil: null, motes: false, mist: false } }, actors: {}, cues: [], shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [], voices: { v: { words: [[0, 9]] } } }, o);
const grid = (items, kind, scale, y) => { const tl = base({}); items.forEach((it, i) => { const x = 180 + 360 * i, a = 'a' + i; tl.actors[a] = { kind: it.kind || kind, x, y, scale: it.scale || scale, flip: 1, z: 1, variant: it.variant || 0, aura: it.aura }; if (!it.aura) delete tl.actors[a].aura;
  tl.cues.push({ actor: a, action: it.a, t0: 0, t1: it.dur || 2, params: Object.assign({ voice: 'v' }, it.p || {}) }); tl.text.push({ t0: 0, t1: 4, text: it.label, x, y: y + 60, size: 28, color: '#ffe9a0', anim: 'fade' }); }); return tl; };
const A = { colors: ['#d6281c', '#ffe0dc', '#ffffff'], r: 190, h: 330, motes: false };
const panels = [
  [grid([{ a: 'stand-wait', label: 'FRONT (stand-wait)', p: { pose: { aura: 0 } } }, { a: 'idle', label: '3/4 (sx .5)', p: { pose: { sx: 0.5, aura: 0 } } }, { a: 'idle', label: 'BACK', p: { pose: { back: 1, aura: 0 } } }], 'kuchisake', 0.82, 1090), 1.0],
  [grid([{ a: 'ask', dur: 2, label: 'ASK (head tilt)' }, { a: 'unmask', dur: 2, label: 'UNMASK' }, { a: 'raise-scissors', dur: 2, label: 'RAISE-SCISSORS' }], 'kuchisake', 0.82, 1090), 1.9],
  [grid([{ a: 'twitch', dur: 3, label: 'TWITCH (jerk)', p: { mask: 0, scissors: 1 } }, { a: 'walk', variant: 1, label: 'WALK beige', p: { speed: 0.8 } }, { a: 'talk', variant: 1, label: 'TALK beige (+aura)', aura: A }], 'kuchisake', 0.82, 1090), 0.62],
  [grid([{ a: 'cook', kind: 'mother', label: 'MOTHER cook (back)' }, { a: 'turn', kind: 'mother', dur: 2, label: 'TURN (u .45)' }, { a: 'idle', kind: 'mother', label: 'MASK + black eyes', p: { mask: 1, eyeDark: 1 } }], 'mother', 0.95, 1090), 0.88],
];
const imgs = [];
panels.forEach(([tl, t], i) => { const f = path.join(TMP, `p${i}.json`); fs.writeFileSync(f, JSON.stringify(tl)); const d = path.join(TMP, `d${i}`); const r = spawnSync('node', [path.join(__dirname, 'render.js'), '--timeline', f, '--dump', String(t), '--dump-dir', d, '--scale', '0.75'], { encoding: 'utf8' }); if (r.status) { console.error(r.stdout, r.stderr); process.exit(1); } imgs.push(path.join(d, fs.readdirSync(d)[0])); });
const py = `from PIL import Image, ImageDraw\nimgs=${JSON.stringify(imgs)}\nnames=['KUCHISAKE-ONNA turnaround (red coat)','KUCHISAKE poses: ask / unmask / raise-scissors','KUCHISAKE: twitch / walk (beige) / talk (beige, aura)','MOTHER: cook / turn / masked + black eyes']\nW,Hh=810,1440\nS=Image.new('RGB',(W*2,640*2),(8,8,16));d=ImageDraw.Draw(S)\nfor i,p in enumerate(imgs):\n    im=Image.open(p).convert('RGB').resize((W,Hh)).crop((0,330,W,970));x=(i%2)*W;y=(i//2)*640;S.paste(im,(x,y));d.text((x+10,y+10),names[i],fill=(255,230,150))\nS.save(${JSON.stringify(OUT)});print(S.size)`;
const r2 = spawnSync('python3', ['-c', py], { encoding: 'utf8' }); console.log(r2.stdout, r2.stderr);
