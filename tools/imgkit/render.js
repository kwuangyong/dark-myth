#!/usr/bin/env node
// imgkit/render.js - image-layer renderer: Playwright Chromium -> JPEG frames -> ffmpeg mp4.
//   node tools/imgkit/render.js --timeline tl.json --out out.mp4 [--audio mix.wav] [--scale 1] [--workers 4] [--crf 20]
//   node tools/imgkit/render.js --timeline tl.json --dump 0.5,2,4 --dump-dir DIR [--scale 0.5]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const { spawnSync } = require('child_process');
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : (A[i + 1] === undefined || A[i + 1].startsWith('--') ? true : A[i + 1]); };
(async () => {
  const tlPath = path.resolve(arg('timeline')); const tl = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
  tl.base = tl.base ? (tl.base.startsWith('/') ? 'file://' + tl.base : 'file://' + path.resolve(path.dirname(tlPath), tl.base)) : 'file://' + path.dirname(tlPath);
  if (!tl.base.endsWith('/')) tl.base += '/';
  const fps = tl.fps || 30, dur = tl.duration || Math.max(...tl.shots.map((s) => s.t1)), scale = +arg('scale', 1), workers = +arg('workers', 4);
  const W = 2 * Math.round(1920 * scale / 2), H = 2 * Math.round(1080 * scale / 2);
  const dump = arg('dump', null), dumpDir = arg('dump-dir', null);
  const range = arg('range', null);   // --range t0,t1: chỉ render đoạn [t0,t1) (video không tiếng), khung đánh số lại từ 0
  const times = dump ? String(dump).split(',').map(Number) : (range ? (() => { const [r0, r1] = String(range).split(',').map(Number); const f0 = Math.round(r0 * fps), f1 = Math.round(r1 * fps); return Array.from({ length: f1 - f0 }, (_, i) => (f0 + i) / fps); })() : Array.from({ length: Math.round(dur * fps) }, (_, i) => i / fps));
  const tmp = dump ? path.resolve(dumpDir || 'dump') : fs.mkdtempSync(path.join(os.tmpdir(), 'imgkit-'));
  fs.mkdirSync(tmp, { recursive: true });
  const browser = await chromium.launch(); const t0 = Date.now();
  const url = 'file://' + path.join(__dirname, 'index.html');
  const work = async (wi) => {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
    page.on('pageerror', (e) => console.error('PAGEERR', e.message));
    await page.goto(url); await page.evaluate((x) => window.loadTimeline(x), tl);
    for (let i = wi; i < times.length; i += workers) {
      await page.evaluate((t) => window.renderFrame(t), times[i]);
      const name = dump ? 'f_' + times[i].toFixed(2) : String(i).padStart(6, '0');
      await page.screenshot({ path: path.join(tmp, name + (dump ? '.png' : '.jpg')), ...(dump ? { type: 'png' } : { type: 'jpeg', quality: 92 }) });
    }
    await page.close();
  };
  await Promise.all(Array.from({ length: Math.min(workers, times.length) }, (_, i) => work(i)));
  await browser.close();
  console.log(`rendered ${times.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s (${((Date.now() - t0) / times.length).toFixed(0)} ms/frame, scale ${scale})`);
  if (dump) { console.log('dumped to ' + tmp); return; }
  const out = path.resolve(arg('out', 'out.mp4')); fs.mkdirSync(path.dirname(out), { recursive: true });
  const a = ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(tmp, '%06d.jpg')];
  if (arg('audio', false)) a.push('-i', path.resolve(arg('audio')));
  a.push('-vf', `scale=${W}:${H}`, '-c:v', 'libx264', '-preset', 'medium', '-crf', String(arg('crf', 20)), '-pix_fmt', 'yuv420p');
  if (arg('audio', false)) a.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
  a.push(out); const r = spawnSync('ffmpeg', a, { stdio: 'inherit' }); if (r.status) process.exit(r.status);
  fs.rmSync(tmp, { recursive: true, force: true }); console.log('wrote ' + out);
})();
