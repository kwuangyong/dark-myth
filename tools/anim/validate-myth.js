#!/usr/bin/env node
// validate-myth.js - timeline check for the "Dark Myth" format (docs/01, docs/11). NOT the Battle Spin rules.
//   node tools/anim/validate-myth.js episodes/<slug>/anim/timeline.json [--variant short|full] [--turn <sec>] [--max-shot 2.5] [--allow-long "reason"] [--strict]
// variant: short 55-70 s / full 90-120 s (auto from duration if omitted). --allow-long records a documented duration exception (WARN -> PASS).
// FAIL = hard rule (duration way off, HUD/ROUND/split-roll, 2 adjacent same-type shots, no slow/crash). WARN = target missed. Exit 1 on FAIL (or WARN with --strict).
const fs = require('fs');
const argv = process.argv.slice(2), tlPath = argv.find((a) => a.endsWith('.json'));
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
if (!tlPath) { console.error('usage: validate-myth.js timeline.json [--variant short|full] [--turn sec] [--max-shot 2.5] [--allow-long reason] [--strict]'); process.exit(2); }
const tl = JSON.parse(fs.readFileSync(tlPath, 'utf8')), out = { PASS: [], WARN: [], FAIL: [] }, R = (l, m) => out[l].push(m);
const shots = (tl.shots || []).slice().sort((a, b) => a.t - b.t), D = tl.duration, texts = tl.text || [], cues = tl.cues || [];
const variant = opt('variant', D <= 80 ? 'short' : 'full'), f1 = (x) => x.toFixed(1);
const lens = shots.map((s, i) => (i + 1 < shots.length ? shots[i + 1].t : D) - s.t);
const FACE = new Set(['cu', 'ecu', 'reaction']);

// 1. forbidden Battle Spin elements
if (tl.hud) R('FAIL', 'timeline has `hud` (HP bars forbidden)'); else R('PASS', 'no HUD/HP');
const bad = texts.filter((x) => /\b(ROUND|HP|VS|FIGHT|K\.?O\.?)\b/.test(String(x.text)));
bad.length ? R('FAIL', `Battle Spin text at ${bad.map((x) => f1(x.t0)).join(', ')}`) : R('PASS', 'no ROUND/HP/VS text');
(tl.splits || tl.split) ? R('FAIL', 'split-roll present') : R('PASS', 'no split-roll');

// 2. duration
const [lo, hi] = variant === 'short' ? [55, 70] : [90, 120], allow = opt('allow-long', null);
if (D >= lo && D <= hi) R('PASS', `duration ${f1(D)} s (${variant} ${lo}-${hi})`);
else if (allow) R('PASS', `duration ${f1(D)} s outside ${lo}-${hi}, documented exception: ${allow}`);
else R((D < lo - 10 || D > hi + 10) ? 'FAIL' : 'WARN', `duration ${f1(D)} s outside ${variant} ${lo}-${hi}`);

// 3. shot count and length
const [nlo, nhi] = variant === 'short' ? [28, 42] : [50, 80];
(shots.length >= nlo && shots.length <= nhi) ? R('PASS', `${shots.length} shots (${nlo}-${nhi})`) : R('WARN', `${shots.length} shots outside ${nlo}-${nhi}`);
const maxShot = +opt('max-shot', 3.2), longs = shots.filter((s, i) => lens[i] > maxShot);
longs.length ? R('WARN', `shots longer than ${maxShot} s at ${longs.map((s) => f1(s.t)).join(', ')}`) : R('PASS', `no shot longer than ${maxShot} s`);

// 4. camera: every shot has push + pan
const nopp = shots.filter((s) => !(s.push && s.push !== 1) || !(s.pan || s.follow || s.type === 'follow' || s.dx || s.dy || s.dutch));
nopp.length ? R('WARN', `${nopp.length} shot(s) missing push or pan/follow/dutch: ${nopp.map((s) => f1(s.t)).join(', ')}`) : R('PASS', 'every shot has push + pan');

// 5. character motion in long shots (> 3 s): any cue overlapping >= 50 %
const still = shots.filter((s, i) => lens[i] > 3 && !(cues.some((c) => Math.min(c.t1, s.t + lens[i]) - Math.max(c.t0, s.t) >= lens[i] * 0.5)));
still.length ? R('WARN', `${still.length} shot(s) > 3 s without character cue: ${still.map((s) => f1(s.t)).join(', ')}`) : R('PASS', 'no shot > 3 s without character motion');

// 6. no two adjacent shots of the same type
const adj = shots.filter((s, i) => i && s.type === shots[i - 1].type);
adj.length ? R('FAIL', `${adj.length} adjacent same-type shots at ${adj.map((s) => f1(s.t) + ' ' + s.type).join(', ')}`) : R('PASS', 'no two adjacent same-type shots');

// 7. close-up share >= 45 %
const face = shots.filter((s) => FACE.has(s.type)).length, pct = 100 * face / (shots.length || 1);
pct >= 45 ? R('PASS', `face close-ups (cu/ecu/reaction) ${pct.toFixed(0)} % (>= 45)`) : R('WARN', `face close-ups ${pct.toFixed(0)} % < 45`);

// 8. turning point: slow + crash
const slows = shots.filter((s) => s.slow), crashes = shots.filter((s) => s.crash), tslow = (tl.slow || []);
const turn = opt('turn', null);
(slows.length || tslow.length) ? R('PASS', `slow-mo: ${slows.length} shot(s) + ${tslow.length} global`) : R('FAIL', 'no slow-mo (`slow`) at the turning point');
crashes.length ? R('PASS', `crash: ${crashes.map((s) => f1(s.t)).join(', ')}`) : R('FAIL', 'no `crash` shot at the turning point');
if (turn != null && (slows.length || crashes.length)) {
  const t = +turn, near = [...slows, ...crashes].some((s) => Math.abs(s.t - t) <= 4);
  near ? R('PASS', `slow/crash within 4 s of turn ${t}`) : R('WARN', `slow/crash not within 4 s of turn ${t}`);
}

// 9. dark gaps > 2 s and overlapping on-screen text
const blk = (tl.black || []).filter((b) => (b[1] - b[0]) > 2 || (b.t1 - b.t0) > 2);
blk.length ? R('WARN', `${blk.length} black gap(s) > 2 s`) : R('PASS', 'no black gap > 2 s');
const ov = texts.filter((a, i) => texts.some((b, j) => j > i && a.t0 < b.t1 && b.t0 < a.t1));
ov.length ? R('WARN', `overlapping on-screen text at ${ov.map((x) => f1(x.t0)).join(', ')}`) : R('PASS', 'no overlapping on-screen text');
const first = shots[0];
(first && lens[0] <= 3.2) ? R('PASS', `hook shot ${f1(lens[0])} s`) : R('WARN', 'first shot > 3.2 s (hook)');

for (const l of ['FAIL', 'WARN', 'PASS']) out[l].forEach((m) => console.log(`${l}  ${m}`));
console.log(`\n${out.FAIL.length} FAIL, ${out.WARN.length} WARN, ${out.PASS.length} PASS  [${variant}]`);
process.exit(out.FAIL.length || (argv.includes('--strict') && out.WARN.length) ? 1 : 0);
