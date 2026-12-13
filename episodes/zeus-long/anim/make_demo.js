// zeus-long demo ~10 s (imgkit): cảnh 1-4 + 1 bước ngoặt, ảnh thật từ ../assets và ../cut.
//   node episodes/zeus-long/anim/make_demo.js && node tools/imgkit/render.js --timeline episodes/zeus-long/anim/demo.json --out episodes/zeus-long/preview/demo.mp4
const fs = require('fs'), path = require('path');
const tl = { fps: 30, duration: 10, base: '../', vignette: 0.4, letterbox: 0.06, shots: [], text: [] };
const S = (o) => tl.shots.push(o);
const bgA = (n) => 'assets/' + n + '.png', cut = (n) => 'cut/' + n + '.png';
// 1 (0-1.5) HOOK: Zeus nuốt, Metis nhỏ rơi từ trên xuống
S({ t0: 0, t1: 1.5, bg: { img: bgA('bg-04-dark-interior'), par: 0.3, to: { s: 1.2 } },
  cam: { from: { cx: 960, cy: 540, z: 1.0 }, to: { cx: 900, cy: 480, z: 1.18 }, ease: 'out', hand: 3 },
  layers: [
    { img: cut('zeus-05-swallow'), h: 900, x: 1250, y: 1090, from: { s: 1.0 }, to: { s: 1.1 }, bob: { amp: 3, f: .7 }, par: 1 },
    { img: cut('metis-01'), h: 420, anchor: 'center', from: { x: 1330, y: -80, a: 1, s: 1, rot: 8 }, to: { x: 1365, y: 300, a: 0.0, s: 0.22, rot: 35 }, sil: 0.0, glow: { color: '#ffd25a', r: 40 }, ease: 'in', par: 1, z: 20 } ],
  fx: [{ type: 'flash', at: 0, dur: 0.12, amp: 0.9 }, { type: 'shake', at: 0, dur: 0.4, amp: 14 }, { type: 'embers', n: 30, seed: 4, speed: 40, size: 3 }] });
// 2 (1.5-3) khép miệng, whip xuống tối
S({ t0: 1.5, t1: 3.0, bg: { img: bgA('bg-04-dark-interior'), par: 0.3, from: { s: 1.2 }, to: { s: 1.3 } },
  cam: { from: { cx: 900, cy: 520, z: 1.2 }, to: { cx: 960, cy: 600, z: 1.05 }, ease: 'soft' },
  layers: [{ img: cut('zeus-05-swallow'), h: 900, x: 1250, y: 1090, from: { s: 1.1, sil: 0 }, to: { s: 1.04, sil: 0.5 }, bob: { amp: 3 } }],
  fx: [{ type: 'whip', at: 0, dur: 0.3, dir: 1, px: 600, blur: 30 }, { type: 'tint', color: '#33261a', a: 0.35 }] });
// 3 (3-6) vua trên ngai: crane + parallax
S({ t0: 3.0, t1: 6.0, bg: { img: bgA('bg-03-throne'), par: 0.35, from: { s: 1.12 }, to: { s: 1.12 } },
  cam: { from: { cx: 960, cy: 700, z: 1.0 }, to: { cx: 960, cy: 430, z: 1.12 }, ease: 'soft', hand: 2 },
  layers: [{ img: cut('zeus-03-calm'), h: 760, x: 960, y: 1010, bob: { amp: 2, f: .5, breath: .005 }, par: 1.0 }],
  fx: [{ type: 'embers', n: 45, seed: 9, speed: 50, size: 3 }, { type: 'dip', at: 0, dur: 0.35 }, { type: 'flash', at: 1.7, dur: 0.12, amp: 0.35, color: '#cfd8ff' }] });
// 4 (6-7.6) mặt sợ, push chậm
S({ t0: 6.0, t1: 7.6, bg: { img: bgA('bg-01-temple'), par: 0.3, from: { s: 1.15 }, to: { s: 1.15 } },
  cam: { from: { cx: 960, cy: 600, z: 1.0 }, to: { cx: 960, cy: 560, z: 1.12 }, ease: 'inOut', hand: 3 },
  layers: [{ img: cut('zeus-04-afraid'), h: 800, x: 960, y: 1090, from: { s: 1 }, to: { s: 1.06 }, bob: { amp: 1.5, f: 1.4 } }],
  fx: [{ type: 'tint', color: '#1b2540', a: 0.5 }] });
// 5 (7.6-9.2) BƯỚC NGOẶT: Zeus giơ sét, sét chớp, crash zoom, flash
S({ t0: 7.6, t1: 9.2, bg: { img: bgA('bg-02-sky-storm'), par: 0.4, from: { s: 1.1 }, to: { s: 1.2 } },
  cam: { from: { cx: 960, cy: 520, z: 1.0 }, to: { cx: 900, cy: 470, z: 1.15 }, ease: 'out', hand: 4 },
  layers: [{ img: cut('zeus-02-raise-bolt'), h: 1000, x: 960, y: 1090, from: { x: 880, s: 0.92 }, to: { x: 980, s: 1.0 }, ease: 'outCubic', glow: { color: '#ffd25a', r: 34, pulse: .3, f: 7 }, par: 1.1 }],
  fx: [{ type: 'bolt', at: 0.15, dur: 0.5, x1: 700, y1: -20, x2: 1180, y2: 760, seed: 3, w: 7, branches: 3 }, { type: 'bolt', at: 0.55, dur: 0.4, x1: 1500, y1: -20, x2: 1250, y2: 600, seed: 11, w: 5, branches: 2 },
    { type: 'flash', at: 0.15, dur: 0.25, amp: 0.95 }, { type: 'flash', at: 0.55, dur: 0.2, amp: 0.6 }, { type: 'crash', at: 0.15, dur: 0.6, k: 1.14 }, { type: 'shake', at: 0.15, dur: 0.6, amp: 22 }, { type: 'dust', n: 40, seed: 5 }] });
// 6 (9.2-10) cú lửng: Athena + tối dần + chữ
S({ t0: 9.2, t1: 10.0, bg: { img: bgA('bg-01-temple'), par: 0.3, from: { s: 1.2 }, to: { s: 1.1 } },
  cam: { from: { cx: 960, cy: 540, z: 1.15 }, to: { cx: 960, cy: 540, z: 1.0 }, ease: 'soft' },
  layers: [{ img: cut('zeus-03-calm'), h: 760, x: 640, y: 1010, par: 1 }, { img: cut('athena-01'), h: 840, x: 1330, y: 1030, from: { a: 0, x: 1400 }, to: { a: 1, x: 1330 }, ease: 'outCubic' }],
  fx: [{ type: 'dipout', at: 0.45, dur: 0.35 }] });
tl.text.push({ t0: 0.25, t1: 1.45, text: 'HE SWALLOWED\nHIS OWN *WIFE.*', x: 560, y: 520, size: 120, anim: 'slam', shadow: '#000' });
tl.text.push({ t0: 6.15, t1: 7.5, text: 'SONS OVERTHROW FATHERS.', x: 960, y: 940, size: 66, anim: 'words', reveal: .7 });
tl.text.push({ t0: 8.4, t1: 9.15, text: 'HE *FEARED* HIS OWN CHILDREN', x: 960, y: 140, size: 70, anim: 'fade' });
fs.writeFileSync(path.join(__dirname, 'demo.json'), JSON.stringify(tl));
console.log('demo.json ok');
