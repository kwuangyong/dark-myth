#!/usr/bin/env node
// render.js - deterministic frame renderer: Playwright Chromium -> JPEG/PNG frames -> ffmpeg mp4.
// node tools/anim/render.js --timeline tl.json --out out.mp4 [--audio mix.wav] [--scale 1] [--workers 4]
//      [--fps 30] [--blur 3] [--shutter 0.5] [--from s --to s] [--png] [--dump 1.5,4,7.2 --dump-dir dir]   (dump = only write those frames, no video)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
(async () => {
  const tlPath = arg('timeline'); if (!tlPath) { console.error('usage: render.js --timeline tl.json --out out.mp4'); process.exit(1); }
  const tl = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
  const fps = +arg('fps', tl.fps || 30), scale = +arg('scale', 1), workers = +arg('workers', 4), png = !!arg('png', false);
  const blur = Math.max(1, Math.round(+arg('blur', tl.blur || 3))), shutter = +arg('shutter', 0.5);   // blur = sub-samples per output frame (temporal supersampling = motion blur), shutter = fraction of a frame period the 'shutter' stays open
  const tFrom = +arg('from', 0), tTo = +arg('to', tl.duration), f0 = Math.round(tFrom * fps), total = Math.min(Math.round(tl.duration * fps), Math.round(tTo * fps)) - f0, out = arg('out', 'out.mp4');
  const dump = arg('dump', null), tmp = path.resolve(arg('dump-dir', fs.mkdtempSync(path.join(require('os').tmpdir(), 'anim-'))));
  fs.mkdirSync(tmp, { recursive: true });
  const cuts = (tl.shots || []).map((x) => x.t).sort((a, b) => a - b);   // sub-samples never cross a hard shot cut (no ghost frame)
  function subJobs() {
    const L = []; for (let i = 0; i < total; i++) {
      const t = (f0 + i) / fps; let lo = 0, hi = tl.duration - 1e-3; for (const c of cuts) { if (c <= t + 1e-6) lo = c; else { hi = c - 1e-3; break; } }
      for (let k = 0; k < blur; k++) { const off = blur === 1 ? 0 : (k / (blur - 1) - 0.5) * shutter / fps; L.push({ t: Math.min(hi, Math.max(lo, t + off)), name: 'f' + String(i * blur + k).padStart(5, '0') }); }
    } return L;
  }
  const jobs = dump ? String(dump).split(',').map((s) => ({ t: +s, name: 'd_' + (+s).toFixed(2).padStart(6, '0') })) : subJobs();
  if (arg('check', false)) { const b0 = await chromium.launch(); const pg = await b0.newPage({ viewport: { width: 1080, height: 1920 } }); await pg.goto('file://' + path.join(__dirname, 'index.html')); await pg.evaluate((x) => window.loadTimeline(x), tl); const bad = await pg.evaluate(() => window.checkSides()); console.log(bad.length ? '180-RULE: ' + bad.length + ' frames with sides swapped (t, left.x, right.x):\n' + bad.map((q) => q.join(' ')).join('\n') : '180-RULE OK'); await b0.close(); return; }
  const ext = png || dump ? 'png' : 'jpg', url = 'file://' + path.join(__dirname, 'index.html');
  const browser = await chromium.launch(); const t0 = Date.now();
  const run = async (w) => {
    const ctx = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: scale });
    const page = await ctx.newPage(); page.on('pageerror', (e) => { console.error('PAGE ERROR', e.message); });
    await page.goto(url); await page.evaluate((x) => window.loadTimeline(x), tl);
    for (let i = w; i < jobs.length; i += workers) {
      await page.evaluate((t) => (window.renderFrameAsync ? window.renderFrameAsync(t) : window.renderFrame(t)), jobs[i].t);
      await page.screenshot(Object.assign({ path: path.join(tmp, jobs[i].name + '.' + ext) }, ext === 'jpg' ? { type: 'jpeg', quality: 93 } : { type: 'png' }));
    }
    await ctx.close();
  };
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, (_, w) => run(w)));
  await browser.close();
  const secs = (Date.now() - t0) / 1000;
  console.log(`rendered ${jobs.length} sub-frames (${total} output @ ${fps} fps, blur x${blur}) in ${secs.toFixed(1)} s = ${(secs / jobs.length * 1000).toFixed(0)} ms/frame (workers=${workers}, scale=${scale})`);
  if (dump) { console.log('dumped to ' + tmp); return; }
  const a = ['-y', '-framerate', String(fps * blur), '-i', path.join(tmp, 'f%05d.' + ext)];
  const au = arg('audio', null); if (au) a.push('-i', au);
  a.push('-vf', (blur > 1 ? `tmix=frames=${blur},select='eq(mod(n\\,${blur})\\,${blur - 1})',setpts=N/(${fps}*TB),` : '') + 'scale=1080:1920:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', String(arg('crf', 20)), '-r', String(fps));
  if (au) a.push('-c:a', 'aac', '-b:a', '160k', '-shortest'); a.push('-movflags', '+faststart', out);
  const r = spawnSync('ffmpeg', a, { stdio: 'inherit' }); if (r.status) process.exit(r.status);
  if (!arg('keep-frames', false)) fs.rmSync(tmp, { recursive: true, force: true });
  console.log('wrote ' + out);
})();
