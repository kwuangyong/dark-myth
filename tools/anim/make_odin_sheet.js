#!/usr/bin/env node
// node tools/anim/make_odin_sheet.js rigs|sets [out.png]  -> episodes/odin-aun/preview/{rigs,sets}-sheet.png
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const MODE = process.argv[2] || 'rigs', OUT = process.argv[3] || path.join(__dirname, `../../episodes/odin-aun/preview/${MODE}-sheet.png`), TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'od-'));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const mk = (scene, actors, cues, extra) => Object.assign({ fps: 30, duration: 6, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [{ t0: 0, s: scene }], actors, cues, shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [], voices: { v: { words: [[0, 9]] } } }, extra || {});
const A = (kind, x, o) => Object.assign({ kind, x, y: 1080, scale: 0.9, flip: 1, z: 1 }, o || {}), Q = (actor, action, params) => ({ actor, action, t0: 0, t1: 6, params: params || {} });
const sh = (o) => ({ shots: [Object.assign({ t: 0, type: 'wide', cx: 540, cy: 900, zoom: 1, hand: 0 }, o)] });
const TR = (n, v) => ({ [n]: [{ t0: 0, t1: 0.01, v }] });
let P;
const HALL = (a) => ({ ...TR('fire', 1), ...TR('torches', 1), ...TR('sons', a || 0) });
const SIL = (o) => Object.assign(o, {});
if (MODE === 'rigs') P = [
  ['AUN A (60, crown, fur cloak)', mk('uppsala-hall', { a: A('aun', 360, { variant: 0, scale: 0.95 }) }, [Q('a', 'breathe')], { ...sh({ cx: 400, cy: 760 }), tracks: HALL(9) }), 2],
  ['AUN B (white hair, bent, trembling)', mk('uppsala-hall', { a: A('aun', 360, { variant: 1, scale: 0.95 }) }, [Q('a', 'tremble')], { ...sh({ cx: 400, cy: 760 }), tracks: HALL(4) }), 2],
  ['AUN C (thin, in bed pose seated)', mk('uppsala-hall', { a: A('aun', 360, { variant: 2, scale: 0.95 }) }, [Q('a', 'breathe-labored')], { ...sh({ cx: 400, cy: 760 }), tracks: HALL(2) }), 2],
  ['AUN D (skin+bones, horn)', mk('uppsala-hall', { a: A('aun', 360, { variant: 3, scale: 0.95, y: 1010 }) }, [Q('a', 'drink-horn')], { ...sh({ cx: 400, cy: 760 }), tracks: HALL(0) }), 2.5],
  ['AUN A face (ecu)', mk('uppsala-hall', { a: A('aun', 360, { variant: 0, scale: 0.95 }) }, [Q('a', 'eyes-shift')], { ...sh({ type: 'cu', actor: 'a', fill: 0.85, zoom: undefined }), tracks: HALL(9) }), 2],
  ['AUN D face (child eyes, milk)', mk('uppsala-hall', { a: A('aun', 360, { variant: 3, scale: 0.95, y: 1010 }) }, [Q('a', 'milk-chin')], { ...sh({ type: 'cu', actor: 'a', fill: 0.85, zoom: undefined }), tracks: HALL(0) }), 2],
  ['ODIN full (hat, cloak, 2 ravens)', mk('yggdrasil', { o: A('odin', 540, { scale: 0.95, aura: { colors: ['#8fb3d9', '#e8f4ff'], r: 260, h: 260, motes: true } }) }, [Q('o', 'stand-still', { glow: 1 })], sh({ cy: 720, zoom: 1.0 })), 2],
  ['ODIN face (ecu, one eye)', mk('yggdrasil', { o: A('odin', 540, { scale: 0.95 }) }, [Q('o', 'glare')], sh({ type: 'cu', actor: 'o', fill: 0.85, zoom: undefined })), 2],
  ['ODIN low angle + step-out', mk('mounds', { o: A('odin', 540, { scale: 1.0 }) }, [Q('o', 'step-out')], { ...sh({ type: 'low', actor: 'o', zoom: 1.0, ground: 0.9 }), tracks: { ...TR('night', 1), ...TR('branches', 1) } }), 2],
  ['EGIL (teen, afraid)', mk('uppsala-hall', { e: A('egil', 540, { scale: 0.88, flip: -1 }) }, [Q('e', 'tremble')], { ...sh({ cy: 780 }), tracks: HALL(0) }), 2],
  ['EGIL face (ecu)', mk('uppsala-hall', { e: A('egil', 540, { scale: 0.88, flip: -1 }) }, [Q('e', 'clutch-cloak')], { ...sh({ type: 'cu', actor: 'e', fill: 0.85, zoom: undefined }), tracks: HALL(0) }), 2],
  ['FOLK (people) + MONK', mk('scriptorium', { m: A('folk', 330, { variant: 1, scale: 0.9, y: 1050 }), p: A('folk', 760, { variant: 0, scale: 0.9, flip: -1 }), q: A('folk', 920, { variant: 0, scale: 0.9, flip: -1 }) }, [Q('m', 'write'), Q('p', 'block'), Q('q', 'block')], sh({ cy: 780 })), 2],
]; else P = [
  ['UPPSALA-HALL (9 empty seats, fire)', mk('uppsala-hall', {}, [], { ...sh({}), tracks: HALL(0) }), 1],
  ['UPPSALA-HALL (9 sons, dim)', mk('uppsala-hall', {}, [], { ...sh({}), tracks: { ...HALL(9), ...TR('dim', 0.2) } }), 1],
  ['UPPSALA-HALL (3 sons, torches fading, door open)', mk('uppsala-hall', {}, [], { ...sh({}), tracks: { ...TR('fire', 0.5), ...TR('torches', 0.4), ...TR('sons', 3), ...TR('door', 1), ...TR('dim', 0.3) } }), 1],
  ['YGGDRASIL (hanged shadow, tiny, far left)', mk('yggdrasil', {}, [], { ...sh({ cx: 500, cy: 700 }), tracks: TR('hang', 1) }), 1],
  ['SACRED GROVE (temple, 9 tiny shadows)', mk('sacred-grove', {}, [], { ...sh({}), tracks: TR('hang', 1) }), 1],
  ['BATTLEFIELD (fog)', mk('battlefield', {}, [], sh({})), 1],
  ['SCRIPTORIUM (candle)', mk('scriptorium', {}, [], sh({})), 1],
  ['ALTAR YARD', mk('altar-yard', {}, [], sh({})), 1],
  ['MOUNDS day', mk('mounds', {}, [], sh({})), 1],
  ['MOUNDS night + branches', mk('mounds', {}, [], { ...sh({}), tracks: { ...TR('night', 1), ...TR('branches', 1) } }), 1],
  ['MOUNDS night: 9 hanging shadows', mk('mounds', {}, [], { ...sh({ cy: 780 }), tracks: { ...TR('night', 1), ...TR('branches', 1), ...TR('hang', 1), ...TR('hangfar', 1) } }), 1],
];
for (const p of P) for (const a of Object.values(p[1].actors)) if (a.sil !== undefined) a.sil = a.sil;
const imgs = [];
P.forEach(([n, tl, t], i) => { const f = path.join(TMP, `p${i}.json`); fs.writeFileSync(f, JSON.stringify(tl)); const d = path.join(TMP, `d${i}`); const r = spawnSync('node', [path.join(__dirname, 'render.js'), '--timeline', f, '--dump', String(t), '--dump-dir', d, '--scale', '0.5', '--blur', '1'], { encoding: 'utf8' }); if (r.status || /PAGE ERROR/.test(r.stderr + r.stdout)) { console.error(n, r.stdout, r.stderr); } imgs.push(path.join(d, fs.readdirSync(d)[0])); });
const cols = 4, rows = Math.ceil(P.length / cols);
const py = `from PIL import Image, ImageDraw\nimgs=${JSON.stringify(imgs)}\nnames=${JSON.stringify(P.map((p) => p[0]))}\nS=Image.new('RGB',(540*${cols},960*${rows}),(8,8,16));d=ImageDraw.Draw(S)\nfor i,p in enumerate(imgs):\n    im=Image.open(p).convert('RGB').resize((540,960));x=(i%${cols})*540;y=(i//${cols})*960;S.paste(im,(x,y));d.rectangle((x,y,x+540,y+22),fill=(0,0,0));d.text((x+6,y+5),names[i],fill=(255,230,150))\nS.save(${JSON.stringify(OUT)});print(S.size)`;
const r2 = spawnSync('python3', ['-c', py], { encoding: 'utf8' }); console.log(r2.stdout, r2.stderr);
