#!/usr/bin/env node
// node tools/anim/make_erysichthon_sheet.js rigs|sets [out.png]  -> episodes/erysichthon/preview/{rigs,sets}-sheet.png
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const MODE = process.argv[2] || 'rigs', OUT = process.argv[3] || path.join(__dirname, `../../episodes/erysichthon/preview/${MODE}-sheet.png`), TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'es-'));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const mk = (scene, actors, cues, extra) => Object.assign({ fps: 30, duration: 6, camInit: { cx: 540, cy: 960, zoom: 1 }, tracks: {}, scenes: [{ t0: 0, s: scene }], actors, cues, shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [], voices: { v: { words: [[0, 9]] } } }, extra || {});
const A = (kind, x, o) => Object.assign({ kind, x, y: 1080, scale: 0.9, flip: 1, z: 1 }, o || {}), Q = (actor, action, params) => ({ actor, action, t0: 0, t1: 6, params: params || {} });
const sh = (o) => ({ shots: [Object.assign({ t: 0, type: 'wide', cx: 540, cy: 900, zoom: 1, hand: 0 }, o)] });
const TR = (n, v) => ({ [n]: [{ t0: 0, t1: 0.01, v }] });
let P;
if (MODE === 'rigs') P = [
  ['ERYX G1 (plump, crown, axe)', mk('grove-dusk', { a: A('eryx', 540, { variant: 0, scale: 0.95 }) }, [Q('a', 'axe-raise', { axe: 1 })], sh({ cy: 760, zoom: 1.0 })), 2],
  ['ERYX G2 (hollow cheeks, gobble)', mk('banquet-hall', { a: A('eryx', 540, { variant: 1, scale: 0.95 }) }, [Q('a', 'gobble')], sh({ cy: 760 })), 1.2],
  ['ERYX G3 (skeletal, oversized robe)', mk('banquet-hall', { a: A('eryx', 540, { variant: 2, scale: 0.95 }) }, [Q('a', 'hold-arm')], { ...sh({ cy: 760 }), tracks: TR('candles', 0.2) }), 2],
  ['ERYX G3 face (ecu)', mk('hall-wall', { a: A('eryx', 540, { variant: 2, scale: 0.95 }) }, [Q('a', 'stare-hollow')], sh({ type: 'cu', actor: 'a', fill: 0.85, zoom: undefined })), 2],
  ['DEMETER (gold aura, hand raised)', mk('wheat-field', { a: A('demeter', 540, { scale: 1.1, aura: { colors: ['#d9b44a', '#fff0b0'], r: 300, h: 300 } }) }, [Q('a', 'raise-hand')], sh({ cy: 740 })), 2],
  ['DRYAD (bust, veil) + OAK bleeding', mk('grove-dusk', { o: A('oak', 400, { scale: 0.62 }), d: A('dryad', 400, { scale: 0.9, y: 1150, z: 2 }) }, [{ actor: 'o', action: 'idle', t0: 0, t1: 6, params: { bleed: 1 } }, Q('d', 'curse-whisper', { glow: 1 })], sh({ cx: 480, cy: 820, zoom: 0.95 })), 2],
  ['OREAD + dragon chariot', mk('scythia', { c: A('chariot', 300, { scale: 0.8, y: 900 }), o: A('oread', 380, { scale: 0.8, y: 810, z: 2 }) }, [Q('c', 'glide-down'), Q('o', 'ride')], sh({ cx: 560, cy: 640, zoom: 0.95 })), 2],
  ['FAMINE (gnaw grass, grey-green)', mk('scythia', { f: A('famine', 540, { scale: 0.95 }) }, [Q('f', 'gnaw-grass')], sh({ cy: 780 })), 2],
  ['FAMINE reveal (void eyes, glint)', mk('stump-sun', { f: A('famine', 540, { scale: 0.95 }) }, [Q('f', 'lean-out-trunk')], sh({ type: 'cu', actor: 'f', fill: 0.95, zoom: undefined })), 2],
  ['DAUGHTER (plead) + shadow beasts', mk('market-dawn', { d: A('daughter', 380, { scale: 0.95 }), h: A('beast', 760, { variant: 0, scale: 0.7, sil: 1 }), b: A('beast', 930, { variant: 1, scale: 0.55, y: 760, sil: 1 }) }, [Q('d', 'plead-eyes'), Q('h', 'walk'), Q('b', 'fly')], sh({ cy: 820 })), 2],
  ['OAK sprout (wither .0 -> .6)', mk('stump-sun', { s: A('oak', 400, { variant: 1, scale: 1.2 }) }, [{ actor: 's', action: 'wither', t0: 0, t1: 5, params: {} }], sh({ cx: 520, cy: 820, zoom: 1.1 })), 3.2],
  ['DEER + HORSE (sold), eryx G1 laughing', mk('gate-house', { d: A('beast', 300, { variant: 2, scale: 0.8 }), h: A('beast', 560, { variant: 0, scale: 0.8 }), k: A('eryx', 880, { variant: 0, flip: -1, scale: 0.9 }) }, [Q('d', 'idle'), Q('h', 'rear'), Q('k', 'laugh-swing')], sh({ cy: 820 })), 1.5],
]; else P = [
  ['GROVE-DUSK', mk('grove-dusk', {}, [], sh({})), 1],
  ['BANQUET-HALL (feast, 6 candles)', mk('banquet-hall', { a: A('eryx', 700, { variant: 0, flip: -1 }) }, [Q('a', 'feast')], sh({})), 1],
  ['BANQUET-HALL (empty, 1 candle)', mk('banquet-hall', { a: A('eryx', 540, { variant: 2 }) }, [Q('a', 'slump')], { ...sh({}), tracks: { ...TR('candles', 0.14), ...TR('feast', 0), ...TR('hdim', 0.4) } }), 1],
  ['HALL-WALL (shadow play)', mk('hall-wall', { a: A('eryx', 640, { variant: 2, scale: 1.3, sil: 1, flip: -1 }) }, [Q('a', 'mouth-reach')], { ...sh({ cy: 960 }), actors: { a: A('eryx', 640, { variant: 2, scale: 1.3, flip: -1 }) } }), 1.4],
  ['SCYTHIA (frozen, barren)', mk('scythia', { f: A('famine', 800, { scale: 0.9, flip: -1, sil: 0.6 }) }, [Q('f', 'gnaw-grass', { back: 1 })], sh({})), 1],
  ['WHEAT-FIELD (Demeter)', mk('wheat-field', { d: A('demeter', 400, { scale: 1.1, aura: { colors: ['#d9b44a', '#fff0b0'], r: 300, h: 300 } }) }, [Q('d', 'nod-slow')], sh({})), 2],
  ['GATE-HOUSE (closed) flag low', mk('gate-house', {}, [], { ...sh({}), tracks: TR('flagLow', 1) }), 1],
  ['MARKET-DAWN (dawn 0.8)', mk('market-dawn', { d: A('daughter', 380) }, [Q('d', 'shiver')], { ...sh({}), tracks: TR('dawn', 0.8) }), 1],
  ['STUMP-SUN (false peace)', mk('stump-sun', { s: A('oak', 300, { variant: 2, scale: 1.0, y: 1050 }) }, [{ actor: 's', action: 'idle', t0: 0, t1: 6, params: {} }], sh({})), 1],
  ['STUMP-SUN gloom 0.9 (withered)', mk('stump-sun', { s: A('oak', 300, { variant: 2, scale: 1.0, y: 1050 }), f: A('famine', 800, { flip: -1, scale: 0.9 }) }, [{ actor: 's', action: 'wither', t0: 0, t1: 0.1, params: { wither: 1 } }, Q('f', 'stare')], { ...sh({}), tracks: TR('gloom', 0.9) }), 1],
];
for (const p of P) for (const a of Object.values(p[1].actors)) if (a.sil !== undefined) a.sil = a.sil;
const imgs = [];
P.forEach(([n, tl, t], i) => { const f = path.join(TMP, `p${i}.json`); fs.writeFileSync(f, JSON.stringify(tl)); const d = path.join(TMP, `d${i}`); const r = spawnSync('node', [path.join(__dirname, 'render.js'), '--timeline', f, '--dump', String(t), '--dump-dir', d, '--scale', '0.5', '--blur', '1'], { encoding: 'utf8' }); if (r.status || /PAGE ERROR/.test(r.stderr + r.stdout)) { console.error(n, r.stdout, r.stderr); } imgs.push(path.join(d, fs.readdirSync(d)[0])); });
const cols = 4, rows = Math.ceil(P.length / cols);
const py = `from PIL import Image, ImageDraw\nimgs=${JSON.stringify(imgs)}\nnames=${JSON.stringify(P.map((p) => p[0]))}\nS=Image.new('RGB',(540*${cols},960*${rows}),(8,8,16));d=ImageDraw.Draw(S)\nfor i,p in enumerate(imgs):\n    im=Image.open(p).convert('RGB').resize((540,960));x=(i%${cols})*540;y=(i//${cols})*960;S.paste(im,(x,y));d.rectangle((x,y,x+540,y+22),fill=(0,0,0));d.text((x+6,y+5),names[i],fill=(255,230,150))\nS.save(${JSON.stringify(OUT)});print(S.size)`;
const r2 = spawnSync('python3', ['-c', py], { encoding: 'utf8' }); console.log(r2.stdout, r2.stderr);
