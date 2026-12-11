#!/usr/bin/env node
// Builds episodes/zeus-metis/preview/rigs-sheet.png: per rig turnaround (flip +1 / -1) + 3 poses (pose override), expression table, and a 1/4-size silhouette lineup.
//   node tools/anim/make_zeus_sheet.js [out.png]
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const OUT = process.argv[2] || path.join(__dirname, '../../episodes/zeus-metis/preview/rigs-sheet.png'); fs.mkdirSync(path.dirname(OUT), { recursive: true });
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'zr-'));
const base = (o) => Object.assign({ fps: 30, duration: 4, camInit: { cx: 540, cy: 960, zoom: 1 }, life: false, tracks: {}, scenes: [{ t0: 0, s: 'domain-sheet' }], domains: { sheet: { sky: ['#2a2c44', '#3a3c5c'], glow: '#6a6aa0', floor: ['#34364c', '#242638'], motif: 'none', sigil: null, motes: false, mist: false } }, actors: {}, cues: [], shots: [{ t: 0, type: 'wide', cx: 540, cy: 960, zoom: 1 }], props: [], fx: [], text: [], voices: { v: { words: [[0, 9]] } } }, o);
// items: {kind, a, label, p (pose override), flip, scale, y, sil, rim, rimPx}
const grid = (items, y, bg) => { const tl = base(bg || {}), n = items.length, sp = 1080 / n;
  items.forEach((it, i) => { const x = sp * (i + 0.5), a = 'a' + i; tl.actors[a] = { kind: it.kind, x: x + (it.dx || 0), y: it.y || y, scale: it.scale, flip: it.flip || 1, z: 1, variant: it.variant || 0, rim: it.rim || '#cfd8ff', rimPx: it.rimPx || 3 };
    tl.cues.push({ actor: a, action: it.a || 'idle', t0: 0, t1: 3, params: Object.assign({ voice: 'v', pose: it.p || {} }, it.sil ? { sil: it.sil } : {}) });
    tl.text.push({ t0: 0, t1: 4, text: it.label, x, y: (it.ly || y + 46), size: it.ls || 13, color: '#ffe9a0', anim: 'fade' }); });
  return tl; };
const RIGS = {
  zeus: { rim: '#ffd45a', sc: 0.5, fy: 1100, crop: [730, 1150], face: { scale: 1.75, y: 1850, cropY: [690, 1100] }, poses: [
    ['OAI idle (bolt, aura gold)', { aura: 0.9, dark: 0.08, boltGlow: 0.6, head: -4 }],
    ['SO: fear + grip bolt', { fear: 1, look: 1, aura: 0.8, dark: 0.4, aR: [70, 130], boltAng: 150, boltGlow: 1, brow: 0.2, bodyRot: -4 }],
    ['DAU: clutch-head (pain)', { pain: 1, aura: 0.9, dark: 0.7, bolt: 0, eyeCold: 0 }]],
    faces: [['neutral', {}], ['loi ngot: smile+eyeCold', { smile: 1, eyeCold: 1, aura: 0.7 }], ['gian / gao', { brow: 1, talk: 1.2, aura: 1, dark: 0.5 }], ['mat trang da', { eyeWhite: 1, aura: 1.2, dark: 1, jaw: 0.3 }]],
    extra: [['SIL jaw 1.8 (suck)', { jaw: 1.8, suck: 1, aura: 0.8, dark: 0.4, bolt: 0 }, 1], ['BELLY 1 + hand-belly', { belly: 1, aR: [50, 118], aura: 0.5, dark: 0.9, bolt: 0, cup: 0, smile: 0, eyeCold: 0.5 }], ['TIEC: cup + smile (variant 1)', { smile: 1, eyeCold: 1, cup: 1, aL: [60, 110] }]] },
  metis: { rim: '#cfd8ff', sc: 0.5, fy: 1100, crop: [730, 1150], face: { scale: 2.2, y: 1900, cropY: [480, 900] }, poses: [
    ['BINH THAN (stars twinkle)', {}], ['SO: fear + lui', { fear: 1, bodyRot: -5, look: -0.8, aL: [-30, -20], aR: [30, 40] }], ['CAU XIN: plead + glow', { plead: 1, glow: 1, head: 4 }]],
    faces: [['neutral', {}], ['nghi: wary', { wary: 1, brow: 0.3 }], ['so: fear', { fear: 1 }], ['noi: talk', { talk: 0.7 }]],
    extra: [['SHIFT 1 nuoc', { shift: 1, glow: 0.6 }], ['SHIFT 2 lua', { shift: 2, glow: 0.6 }], ['SHIFT 3 chim', { shift: 3, glow: 0.6 }]] },
  athena: { rim: '#f0b070', sc: 0.45, fy: 1100, crop: [700, 1150], face: { scale: 2.0, y: 1900, cropY: [330, 900] }, poses: [
    ['DUNG (gold armour)', {}], ['HET TRAN: shout', { shout: 1, glow: 0.6, spear: -6 }], ['RISE 0.5: buoc ra vet sang', { rise: 0.45, glow: 1 }]],
    faces: [['neutral', {}], ['hat tran shout', { shout: 1 }], ['nhin: look', { look: 1 }], ['cuoi nhat', { smile: 0.6, brow: 0 }]], extra: [['KHIEN 0.4', { shield: 0.4 }], ['GIAO nghieng', { spear: 14 }], ['GLOW 1.2', { glow: 1.2 }]] },
  hephaestus: { rim: '#fff3c4', rimPx: 6, sc: 0.42, fy: 1100, crop: [650, 1150], sil: 1, poses: [
    ['IDLE (hatchet low)', {}], ['RAISE 1 (hatchet overhead)', { raise: 1 }], ['SWING: smear (cat truoc cham)', { raise: 1, swing: 0.8 }]],
    faces: null, extra: [['RAISE 0.5', { raise: 0.5 }], ['SWING 0.4', { raise: 1, swing: 0.4 }]] },
  cronus: { rim: '#c2340f', rimPx: 10, sc: 0.13, fy: 1150, crop: [780, 1220], poses: [
    ['IDLE (hunch, sickle up)', {}], ['JAW OPEN 1 (nuot)', { jaw: 1, eyeGlow: 1.4 }], ['RETCH 1 + rage', { retch: 1, rage: 1, sickle: 220 }]],
    faces: [['neutral', {}], ['rage', { rage: 1 }], ['jaw 1.2', { jaw: 1.2 }]], face: { scale: 0.4, y: 1900, cropY: [990, 1330], dx: -98 }, extra: [['SICKLE 150', { sickle: 150 }], ['EYE 0.4', { eyeGlow: 0.4 }]] },
};
const panels = [];   // [title, timeline, cropY0, cropY1]
const act = { zeus: 'idle', metis: 'idle', athena: 'idle', hephaestus: 'idle', cronus: 'idle' };
for (const k of Object.keys(RIGS)) {
  const R = RIGS[k], mk = (label, p, extra) => { const o = Object.assign({ kind: k, a: 'idle', label, p, scale: R.sc, rim: R.rim, rimPx: R.rimPx || 3, sil: R.sil }, extra || {}); if (o.sil) o.rimPx = Math.max(o.rimPx, 8); return o; };
  const turn = [mk('front flip+1', {}), mk('back flip-1', {}, { flip: -1 })].concat(R.poses.map(([l, p]) => mk(l, p)));
  panels.push([k.toUpperCase() + ': turnaround + 3 poses', grid(turn, R.fy), R.crop[0], R.crop[1], 0]);
  const ex = R.extra.map(([l, p, s]) => mk(l, p, { sil: s || R.sil })); if (k === 'zeus') ex[2].variant = 1;
  panels.push([k.toUpperCase() + ': variants / extra states', grid(ex, R.fy), R.crop[0], R.crop[1], 0]);
  if (R.faces) { const F = R.face; panels.push([k.toUpperCase() + ': expression table (close-ups)', grid(R.faces.map(([l, p]) => mk(l, p, { scale: F.scale, y: F.y, ly: F.y + 60 - 1200 * 0 + 0, sil: undefined, dx: F.dx || 0, ls: 20 })), F.y), F.cropY[0], F.cropY[1], 1]); }
}
{ const Z = (l, p, s) => ({ kind: 'zeus', a: 'idle', label: l, p, scale: 1.3, y: 1720, rim: '#ffd45a', rimPx: 8, sil: s, ls: 13, ly: 1780 });
  panels.push(['ZEUS ECU: silhouette jaw 1.8 + suck / pain / belly', grid([Z('sil jaw 1.8', { jaw: 1.8, suck: 1, aura: 0.5, dark: 0.3, bolt: 0 }, 1), Z('pain 1', { pain: 1, aura: 0.3, dark: 0.7, bolt: 0 }), Z('belly 1', { belly: 1, aura: 0.3, dark: 0.9, smile: 1, eyeCold: 1 })], 1720), 820, 1340, 0]); }
// shadow + lineup
const sh = (label, p, extra) => Object.assign({ kind: 'zeus-shadow', a: 'idle', label, p, scale: 0.5, rim: '#8a96a8', rimPx: 2 }, extra || {});
const wall = { domains: { sheet: { sky: ['#8a96a8', '#7a869a'], glow: '#b8c2d2', floor: ['#6a758a', '#505a6e'], motif: 'none', sigil: null, motes: false, mist: false } } };
panels.push(['ZEUS-SHADOW on marble: neutral / lag / sjaw 1.6 / sEye 1', grid([sh('neutral', {}), sh('sjaw 0.3 (smile)', { sjaw: 0.3 }), sh('sjaw 1.6 suck', { sjaw: 1.6 }), sh('sEye 1 (her eye)', { sEye: 1, sjaw: 0.2 })], 1250, wall), 700, 1330, 0]);
const L = (kind, p, o) => Object.assign({ kind, a: 'idle', label: kind, p: p || {}, scale: 0.25, sil: 1, ls: 18 }, o || {});
panels.push(['1/4 SILHOUETTE LINEUP (sil=1 + rim): zeus / metis / athena / hephaestus / cronus / shadow', grid([L('zeus', { bolt: 1 }, { rim: '#ffd45a' }), L('metis', {}, { rim: '#cfd8ff' }), L('athena', {}, { rim: '#f0b070' }), L('hephaestus', { raise: 1 }, { rim: '#fff3c4', rimPx: 8 }), L('cronus', {}, { rim: '#c2340f', rimPx: 10, scale: 0.0875 * 1 }), L('zeus-shadow', {}, { sil: 0, rim: '#8a96a8' })], 1100, wall), 700, 1130, 0]);
panels.push(['SAME lineup, flat colour (sil=0), 1/4 size', grid([L('zeus', {}, { sil: 0, rim: '#ffd45a' }), L('metis', {}, { sil: 0, rim: '#cfd8ff' }), L('athena', {}, { sil: 0, rim: '#f0b070' }), L('hephaestus', { raise: 1 }, { sil: 0, rim: '#fff3c4' }), L('cronus', {}, { sil: 0, rim: '#c2340f', scale: 0.0875 })], 1100), 700, 1130, 0]);
const imgs = [];
panels.forEach(([nm, tl, c0, c1, face], i) => { const f = path.join(TMP, `p${i}.json`); fs.writeFileSync(f, JSON.stringify(tl)); const d = path.join(TMP, `d${i}`);
  const r = spawnSync('node', [path.join(__dirname, 'render.js'), '--timeline', f, '--dump', '1.2', '--dump-dir', d, '--scale', '0.75', '--blur', '1'], { encoding: 'utf8' }); if (r.status) { console.error(r.stdout, r.stderr); process.exit(1); } imgs.push(path.join(d, fs.readdirSync(d)[0])); });
const py = `from PIL import Image, ImageDraw
imgs=${JSON.stringify(imgs)}
meta=${JSON.stringify(panels.map((p) => [p[0], p[2], p[3]]))}
W=810; rows=[]
for p,(n,c0,c1) in zip(imgs,meta):
    im=Image.open(p).convert('RGB'); a=int(c0*0.75); b=int(c1*0.75); rows.append((n,im.crop((0,a,W,b))))
# two columns
COL=2; hs=[r[1].size[1]+22 for r in rows]
import math
colh=[0,0]; pos=[]
for i,h in enumerate(hs):
    c=0 if colh[0]<=colh[1] else 1; pos.append((c,colh[c])); colh[c]+=h
S=Image.new('RGB',(W*COL,max(colh)),(8,8,16)); d=ImageDraw.Draw(S)
for (n,im),(c,y) in zip(rows,pos):
    d.rectangle((c*W,y,c*W+W,y+20),fill=(0,0,0)); d.text((c*W+6,y+5),n,fill=(255,230,150)); S.paste(im,(c*W,y+22))
S.save(${JSON.stringify(OUT)}); print(S.size)`;
const r2 = spawnSync('python3', ['-c', py], { encoding: 'utf8' }); console.log(r2.stdout, r2.stderr);
