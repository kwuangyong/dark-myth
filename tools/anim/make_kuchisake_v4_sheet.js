#!/usr/bin/env node
// Builds episodes/kuchisake-onna/preview/rigs-sheet-v4.png (kimono Kuchisake poses, samurai / doctor / student silhouettes) and sets-sheet-v4.png (6 new backdrops).
//   node tools/anim/make_kuchisake_v4_sheet.js [rigs|sets|all]
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const PV = path.join(__dirname, '../../episodes/kuchisake-onna/preview'); fs.mkdirSync(PV, { recursive: true });
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'kv4-'));
const base = (o) => Object.assign({ fps: 30, duration: 4, camInit: { cx: 540, cy: 960, zoom: 1 }, life: false, tracks: {}, scenes: [{ t0: 0, s: 'domain-sheet' }], domains: { sheet: { sky: ['#3a3a4e', '#56506a'], glow: '#8a7aa0', floor: ['#3a3642', '#2a2630'], motif: 'none', sigil: null, motes: false, mist: false } }, actors: {}, cues: [], shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [], voices: { v: { words: [[0, 9]] } } }, o);
const grid = (items, y) => { const tl = base({}); items.forEach((it, i) => { const x = 180 + 360 * i, a = 'a' + i; tl.actors[a] = { kind: it.kind, x, y: it.y || y, scale: it.scale || 0.62, flip: 1, z: 1, variant: it.variant || 0, rim: it.rim || '#d8d0f0', rimPx: 3 };
  tl.cues.push({ actor: a, action: it.a, t0: 0, t1: it.dur || 3, params: Object.assign({ voice: 'v' }, it.p || {}) }); tl.text.push({ t0: 0, t1: 4, text: it.label, x, y: y + 60, size: 26, color: '#ffe9a0', anim: 'fade' }); }); return tl; };
const K = (a, label, p, o) => Object.assign({ kind: 'kuchisake', variant: 2, a, label, p: Object.assign({}, p) }, o || {});
const Y = 1090;
const rigPanels = [
  ['KIMONO: idle (front, gentle face) / walk-slow / look-mirror', grid([K('idle', 'IDLE'), K('walk-slow', 'WALK-SLOW'), K('look-mirror', 'LOOK-MIRROR')], Y), 1.4],
  ['KIMONO: recoil / kneel-sob (cover) / cover-mouth', grid([K('recoil', 'RECOIL'), K('kneel-sob', 'KNEEL-SOB'), K('cover-mouth', 'COVER-MOUTH (after the curse)')], Y), 1.3],
  ['KIMONO: lie (clinic mat) / flinch-eyes / MODERN trench sniff-recoil', grid([K('lie', 'LIE'), K('flinch-eyes', 'FLINCH-EYES'), { kind: 'kuchisake', variant: 0, a: 'sniff-recoil', label: 'MODERN sniff-recoil', p: {} }], Y), 1.2],
  ['KIMONO close-ups: calm / flinch / cover', grid([K('look-mirror', 'calm', {}, { scale: 2.2, y: 2060 }), K('flinch-eyes', 'flinch', {}, { scale: 2.2, y: 2060 }), K('cover-mouth', 'cover', {}, { scale: 2.2, y: 2060 })], 2000), 1.3, true],
  ['SAMURAI husband: idle / raise-hand-shadow / smirk (cold face)', grid([{ kind: 'samurai', a: 'idle', label: 'IDLE' }, { kind: 'samurai', a: 'raise-hand-shadow', label: 'RAISE-HAND' }, { kind: 'samurai', a: 'smirk', label: 'SMIRK (face 1)' }], Y), 1.1],
  ['DOCTOR (oiled hair, sheen): idle / lean-over / scoop', grid([{ kind: 'doctor', a: 'idle', label: 'IDLE' }, { kind: 'doctor', a: 'lean-over', label: 'LEAN-OVER' }, { kind: 'doctor', a: 'scoop', label: 'SCOOP' }], Y), 1.2],
  ['STUDENTS 1979 (silhouette): girl huddle / boy whisper / girl look-door', grid([{ kind: 'student', variant: 0, a: 'huddle', label: 'GIRL HUDDLE' }, { kind: 'student', variant: 1, a: 'whisper', label: 'BOY WHISPER' }, { kind: 'student', variant: 0, a: 'look-door', label: 'GIRL LOOK-DOOR' }], Y), 1.1],
  ['DOCTOR + SAMURAI cu (heads)', grid([{ kind: 'doctor', a: 'idle', label: 'doctor cu', scale: 2.2, y: 2000 }, { kind: 'samurai', a: 'smirk', label: 'samurai cu', scale: 2.2, y: 2000 }, { kind: 'student', variant: 0, a: 'whisper', label: 'student cu', scale: 2.2, y: 2000 }], 1940), 1.2, true],
];
const mk = (scene, actors, cues, extra) => Object.assign({ fps: 30, duration: 6, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [{ t0: 0, s: scene }], actors, cues, shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [], voices: { v: { words: [[0, 9]] } } }, extra || {});
const A = (kind, x, o) => Object.assign({ kind, x, y: 1080, scale: 0.9, flip: 1, z: 1 }, o || {}), Q = (actor, action, params) => ({ actor, action, t0: 0, t1: 6, params: params || {} });
const setPanels = [
  ['EDO-NIGHT (veranda, shoji, lanterns, gate)', mk('edo-night', { k: A('kuchisake', 260, { variant: 2, scale: 0.8 }), h: A('samurai', 1050, { scale: 0.85, flip: -1, rim: '#ffb870', rimPx: 4 }) }, [Q('k', 'look-mirror'), Q('h', 'raise-hand-shadow')]), 1.4],
  ['EDO-NIGHT wide: street + gate, small kimono', mk('edo-night', { k: A('kuchisake', 200, { variant: 2, scale: 0.55 }) }, [Q('k', 'walk-slow')], { shots: [{ t: 0, type: 'wide', cx: 360, cy: 800, zoom: 0.7 }] }), 1.4],
  ['CLINIC (round lamp, mat, drawers)', mk('clinic', { k: A('kuchisake', 120, { variant: 2, scale: 0.8 }), d: A('doctor', 640, { scale: 0.85, flip: -1, rim: '#ffd890', rimPx: 4 }) }, [Q('k', 'lie'), Q('d', 'lean-over')]), 1.6],
  ['CLASSROOM-1979 (board, desks, door to dark corridor)', mk('classroom-1979', { s1: A('student', 760, { variant: 0, flip: -1, scale: 0.8 }), s2: A('student', 960, { variant: 1, flip: -1, scale: 0.8 }), q: A('kuchisake', -330, { variant: 0, scale: 0.7, flip: 1 }) }, [Q('s1', 'huddle'), Q('s2', 'whisper'), Q('q', 'stand-wait', { blur: 3.5, dim: 0.5, sil: 0.5 })]), 1.6],
  ['GIFU-STREET 1979 (dusk)', mk('gifu-street', { s1: A('student', 1200, { variant: 0, flip: -1, scale: 0.55 }), s2: A('student', 1300, { variant: 1, flip: -1, scale: 0.55 }) }, [Q('s1', 'idle'), Q('s2', 'idle')]), 1],
  ['SCHOOLYARD (huddle right, tall shadow at the gate left)', mk('schoolyard', { s1: A('student', 840, { variant: 0, flip: -1, scale: 0.7 }), s2: A('student', 960, { variant: 1, flip: -1, scale: 0.7 }), q: A('kuchisake', 150, { variant: 0, scale: 0.8 }) }, [Q('s1', 'huddle'), Q('s2', 'huddle'), Q('q', 'stand-wait', { blur: 4, dim: 0.5, sil: 0.6 })]), 1.2],
  ['SCHOOL-GATE summer (orange sun, empty)', mk('school-gate', {}, []), 1],
  ['STATION (v3) with new silhouettes? n/a: classroom door close', mk('classroom-1979', { q: A('kuchisake', -330, { variant: 0, scale: 0.9 }) }, [Q('q', 'stand-wait', { blur: 2, dim: 0.7, sil: 0.4 })], { shots: [{ t: 0, type: 'wide', cx: -300, cy: 760, zoom: 1.6 }] }), 1],
];
function run(panels, out, W, Hh, cols, rows, scale) {
  const imgs = []; panels.forEach(([nm, tl, t, face], i) => { const f = path.join(TMP, `p${i}.json`); fs.writeFileSync(f, JSON.stringify(tl)); const d = path.join(TMP, `d${out}${i}`);
    const r = spawnSync('node', [path.join(__dirname, 'render.js'), '--timeline', f, '--dump', String(t), '--dump-dir', d, '--scale', String(scale), '--blur', '1'], { encoding: 'utf8' }); if (r.status) { console.error(r.stdout, r.stderr); process.exit(1); } imgs.push(path.join(d, fs.readdirSync(d)[0])); });
  const faces = panels.map((p) => !!p[3]), names = panels.map((p) => p[0]); const isRig = out.includes('rigs');
  const py = `from PIL import Image, ImageDraw\nimgs=${JSON.stringify(imgs)}\nnames=${JSON.stringify(names)}\nfaces=${JSON.stringify(faces).replace(/true/g, 'True').replace(/false/g, 'False')}\nW,Hh=${W},${Hh}\nrig=${isRig ? 'True' : 'False'}\nS=Image.new('RGB',(W*${cols},${isRig ? 640 : Hh}*${rows}),(8,8,16));d=ImageDraw.Draw(S)\nfor i,p in enumerate(imgs):\n    im=Image.open(p).convert('RGB').resize((W,Hh))\n    if rig: im=im.crop((0,330,W,970)) if not faces[i] else im.crop((0,440,W,1080))\n    x=(i%${cols})*W;y=(i//${cols})*(640 if rig else Hh);S.paste(im,(x,y));d.rectangle((x,y,x+W,y+20),fill=(0,0,0));d.text((x+6,y+5),names[i],fill=(255,230,150))\nS.save(${JSON.stringify(out)});print(S.size)`;
  const r2 = spawnSync('python3', ['-c', py], { encoding: 'utf8' }); console.log(r2.stdout, r2.stderr);
}
const what = process.argv[2] || 'all';
if (what !== 'sets') run(rigPanels, path.join(PV, 'rigs-sheet-v4.png'), 810, 1440, 2, 4, 0.75);
if (what !== 'rigs') run(setPanels, path.join(PV, 'sets-sheet-v4.png'), 540, 960, 4, 2, 0.5);
