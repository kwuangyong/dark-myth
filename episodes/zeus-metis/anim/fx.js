// zeus-metis fx (sn-fx). Called by make_timeline.js: require('./fx.js')(tl, { C, T, W, SS, A, TR, STEP, r3, CUES, MARK, DUR }).
// Rules (art-direction.md): lightning on the pot = gold glaze (gloss bump + faint gold wash), SVG lightning = gold-white bolts (set bolts) ; no white full-frame
// except the two cuts (shatter 17.0, crash 74.86); glints <= 0.1 s, never on the face of a main frame; no blood. Aura gold -> sick purple via `dark` from ~52 s.
module.exports = function (tl, ctx) {
  const { C, T, TR, r3, CUES, DUR } = ctx;
  const GOLD = '#f3cf6a', PALE = '#fff6d6';
  const flash = (t0, dur, amp, color) => tl.flash.push({ t0: r3(t0), dur, amp, color: color || PALE });
  const shake = (t0, dur, amp, hold) => tl.shake.push({ t0: r3(t0), dur, amp, hold: !!hold });
  const fx = (o) => tl.fx.push(o);
  const tr = (n, t0, t1, v, e) => TR(n, r3(t0), r3(t1), v, e);

  // ---------------- stingers (audio/cues.json)
  flash(CUES.stinger_hook, 0.1, 0.35, GOLD); shake(CUES.stinger_hook, 0.3, 14);                    // 0.0 hook stinger (silhouette frame, low amp)
  flash(CUES.lightning_flash, 0.1, 0.4, GOLD); shake(CUES.lightning_flash, 0.25, 10);              // 1.7 gold glaze flash on the pot
  tr('glaze', 1.7, 1.74, 1.5, 'out'); tr('glaze', 1.74, 2.0, 1, 'inOut');
  flash(CUES.snapback, 0.1, 0.3, GOLD); shake(CUES.snapback, 0.35, 22);                            // 3.1 snap "She's still inside"
  fx({ type: 'glint', t0: 1.7, dur: 0.1, actor: 'zeusV', at: 'bolt', color: GOLD, r: 55 });          // #2 glint on the bolt, off the face (<= 0.1 s)
  fx({ type: 'glint', t0: r3(C[12] + 0.4), dur: 0.1, actor: 'metisS', at: 'eye', color: '#cfd8ff', r: 50 });   // #12 Metis silver; none at #24 / #28 (cold eyes)

  // ---------------- vase: crack 15.5..17.0 (track exists in make_timeline), shatter 17.0
  tr('flick', 15.5, 17.0, 1.4, 'in'); tr('flick', 17.0, 17.3, 0.6);                                // coal/crack flicker grows with the cracks
  shake(15.6, 1.4, 6, true);                                                                       // tiny creaking tremor while it cracks
  flash(T.shatter, 0.066, 0.5, '#ffd9a0'); shake(T.shatter, 0.5, 34);                              // 17.0 shatter = 2-frame warm blink (no full white) + sub drop

  // ---------------- bridge 17.0 -> 18.0: pot shards fly (vase scene, shatter capped < 0.78 so sets.js adds no white), hard cut to the SVG hall at CUT, then a mosaic of
  // fired-clay shards (sakuga `bridge`) falls away and reveals the live scene. Ceramic overlay (grain + warm multiply + warm vignette) stays on from here to the end.
  const CUT = 17.25;
  tl.tracks.shatter = [{ t0: 0, t1: 0.01, v: 0 }, { t0: T.shatter, t1: CUT, v: 0.76, ease: 'in' }];
  tl.scenes.forEach((s) => { if (s.t0 === T.shatterEnd) s.t0 = CUT; }); tl.shots.forEach((s) => { if (s.t === T.shatterEnd) s.t = CUT; });
  tl.bridge = { t0: CUT, t1: 18.0, from: 0.22 };
  tr('ceramic', 0, 0.01, 0); tr('ceramic', CUT, CUT + 0.01, 1);
  // SVG actors: warm-earth hard 2 px rim instead of the white/colored glow; no halo auras (art-direction ban)
  for (const k of ['metisS', 'zeusS', 'zeusF', 'hephS', 'athenaS', 'cronusS']) if (tl.actors[k]) { tl.actors[k].rim = '#b5532a'; tl.actors[k].rimHard = 2; }
  tl.cues.forEach((c) => { const p = c.params && c.params.pose; if (p && /S$|F$/.test(c.actor)) { if (p.aura > 0.12) p.aura = 0.12; if (p.glow > 0.08) p.glow = 0.08; } });

  // ---------------- Cronus cave (vase 'dark') embers
  fx({ type: 'dust', t0: C[4], dur: 2.4, x: 1500, y: 1180, n: 8, spread: 500, seed: 4 });         // low fog in the cave

  // ---------------- othrys (#11-#14)
  tr('ember', 0, 0.01, 1); tr('emberPulse', 0, 0.01, 1);
  tr('quake', 0, 0.01, 0); tr('quake', C[13], C[13] + 0.2, 0.45); tr('quake', C[14], C[14] + 0.2, 0);  // #13 retch shakes the hall
  fx({ type: 'sparks', t0: r3(C[13] + 0.35), dur: 1.1, x: 300, y: 800, n: 5, color: GOLD, seed: 13 });      // 5 small gold lights (the swallowed children), no liquid
  fx({ type: 'smoke', t0: C[11], dur: 3.2, x: 300, y: 1000, n: 6, dark: true, seed: 11 });

  // ---------------- olympus storm: bolts as the real light source
  const B = (t, x, seed) => ({ t: r3(t), x, seed });
  const bolts = [B(C[19] + 0.25, 640, 1), B(CUES.bolt_grip, 360, 2), B(CUES.he_became_father_crack, 520, 3), B(C[39] + 0.3, 760, 0), B(71.0, 300, 1), B(72.3, 820, 2), B(CUES.crash_stinger_subdrop, 560, 3)];
  tl.sets['olympus-storm'] = Object.assign(tl.sets['olympus-storm'] || {}, { bolts });
  flash(CUES.bolt_grip, 0.08, 0.3, PALE); shake(CUES.bolt_grip, 0.3, 12);
  flash(CUES.he_became_father_crack, 0.1, 0.3, PALE); shake(CUES.he_became_father_crack, 0.45, 20);   // 52.15 "he became father" crack
  flash(71.0, 0.06, 0.2, PALE); flash(72.3, 0.06, 0.2, PALE);                                       // Hephaestus rim flashes (silhouette)
  flash(CUES.crash_stinger_subdrop, 0.12, 1.0, PALE); shake(CUES.crash_stinger_subdrop, 0.7, 40);  // 74.86 crash cut white + sub drop
  shake(CUES.athena_gold, 0.35, 12);

  // swallow (#26-#27): silver streaks flow into the SHADOW mouth, then the hall dims one step
  tr('suck', 0, 0.01, 0); tr('suckX', 0, 0.01, 420);
  tr('suck', C[26], C[26] + 0.6, 1, 'in'); tr('suck', C[28] - 0.3, C[28], 0, 'out');
  tr('suckX', C[26] - 0.02, C[26], 330);
  tr('storm', C[28] - 0.02, C[28] + 0.3, 0.35, 'out');                                             // electricity a notch darker after she is gone
  // fires lean "against the wind" (#34-#36, ~57.4-60.6)
  tr('braziers', 0, 0.01, 0.3); tr('braziers', C[34] - 0.1, C[34] + 0.2, 0.9); tr('braziers', C[36], C[36] + 0.3, 0.3);
  tr('suck', C[34], C[34] + 0.4, 0.8, 'out'); tr('suckX', C[34] - 0.02, C[34], 400); tr('suck', C[36] - 0.1, C[36] + 0.3, 0);
  tr('storm', C[34] - 0.02, C[34] + 0.2, 0.7);
  fx({ type: 'dust', t0: C[33], dur: 2.2, x: 540, y: 1000, n: 10, spread: 700, seed: 33 });          // far fog down the corridor

  // ---------------- sick aura: gold -> pale -> lavender -> purple (rig `dark`), ramp from 52 s to the crash
  const R0 = CUES.he_became_father_crack, R1 = CUES.crash_stinger_subdrop;
  tl.cues.forEach((c) => {
    if (c.actor === 'zeusS' && c.t0 >= R0 && c.t0 <= R1 + 0.05) { const k = Math.min(1, (c.t0 - R0) / (R1 - R0)); c.params = c.params || {}; const p = c.params.pose = c.params.pose || {};
      p.dark = Math.max(p.dark || 0, r3(0.3 + 0.4 * k)); p.aura = Math.max(p.aura || 0, r3(0.1 + 0.02 * k)); }
    else if (c.actor === 'zeusS' && c.t0 < R0) { const p = ((c.params = c.params || {}).pose = c.params.pose || {}); if (p.dark === undefined) p.dark = 0.12; }
  });
  tl.tints.push({ t0: R0, t1: 66, a: 0.1, color: '#4b1a7a', fadeIn: 3, fadeOut: 1 }, { t0: 66, t1: r3(R1 - 0.2), a: 0.2, color: '#4b1a7a', fadeIn: 2, fadeOut: 0.3 });

  // ---------------- feast
  tr('beat', C[57], C[57] + 0.01, 1);
  for (let i = 0, t = CUES.wine_ripple; i < 5; i++, t += 0.85) { tr('beat', t - 0.05, t + 0.1, 0.35, 'out'); tr('beat', t + 0.1, t + 0.45, 1); }   // wine ripples like a heartbeat from 89.6-90.8
  fx({ type: 'ripple', t0: r3(C[57] + 0.4), dur: 1.6, x: 760, y: 925, r: 150, color: '#e2a83a' });
  tl.lightsOut.push(...[93.6, 94.5, 95.4, 96.2].map((t, i) => ({ t, i, dur: 0.15 })));             // braziers die one by one
  tl.props.push({ type: 'shard', x: 1010, y: 985, scale: 1, z: 3, scene: 'olympus-feast' });
  tr('shardGlow', 0, 0.01, 0); tr('shardGlow', CUES.eye_open_stinger - 0.1, CUES.eye_open_stinger + 0.5, 1, 'out');
  flash(CUES.eye_open_stinger, 0.08, 0.2, '#c8b8ff'); shake(CUES.eye_open_stinger, 0.5, 10);       // 96.98 eye opens (faint lavender, face untouched)
  tl.tints.push({ t0: 96.9, t1: DUR, a: 0.14, color: '#2a1a5a', fadeIn: 1.2, fadeOut: 0.5 });
  shake(CUES.cta, 0.2, 6);

  // ---------------- wall shadow (sakuga wallShadow): sits on the marble wall right behind Zeus (cast from the left braziers), whole figure on the panel, lean <= 8 deg
  tl.actors.zshS.wallShadow = { skew: -6, k: 0.8, sy: 1.12, blur: 2.5 }; tl.actors.zshF.wallShadow = { skew: -6, k: 0.8, sy: 1.12, blur: 2.5 };
  const zxAt = (t) => { const z = tl.cues.filter((c) => c.actor === 'zeusS' && c.params && c.params.x && c.t0 <= t + 0.01 && c.t1 > t).pop(); return z ? z.params.x[0] : 330; };
  tl.cues.filter((c) => c.actor === 'zshS' && c.params && c.params.x).forEach((c) => {
    if (c.action === 'follow') c.params.x = [330, 660]; else c.params.x = [Math.min(zxAt(c.t0) + 150, 600)].concat([Math.min(zxAt(c.t0) + 150, 600)]);
  });

  // tracks are sequential tweens: keep every track sorted by t0 after merging with make_timeline's segments
  for (const k in tl.tracks) tl.tracks[k].sort((a, b) => a.t0 - b.t0);
  tl.flash.sort((a, b) => a.t0 - b.t0);
};
