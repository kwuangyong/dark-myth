# QC apollo-plague

- File: preview/apollo-plague.mp4, 1080x1920 30 fps, 91.35 s (audio 91.4 s), 15.9 MB (slightly over 15 MB: 91 s of full-screen gradients and glow at CRF 28 / 1500k cap; lowering further bands visibly).
- LUFS measured on mp4: -14.0 (LRA 1.6).
- Shots: 55, cut by words.json/units.json. Contact sheet: preview/apollo-plague-sheet.jpg.
- Checks: render.js --check "180-RULE OK". validate.js: 4 FAIL are Battle Spin only (WHO SURVIVES text, split-roll intro, VS / WHO WINS CTA, sides left/right). No HUD/HP, no ROUND, finishing-blow slow-mo + crash PASS, duration PASS. WARN shot 68.1 has no push/pan (frame is the stinger hold).

## Gate 3 milestones (frames self-viewed)
- 0 s: Apollo close-up, closed thin smile, drawing string; hook text fades in over it. OK.
- Shot 19 (33.4 s) and 43 (66.3 s): same kneeling Chryses framing (same actor params) = match cut. OK.
- 36.0 s tear: shot of Chryses in tears/prayer, viewed on sheet. OK.
- Shot 44 (68.1 s): slow-mo, crash zoom at 69.06 with flash and shake; Apollo face filling frame, thin smile, white pupils. OK.
- Music cut 85.14 s: matches cues.json; frame at 85.5 s shows soldiers at dawn, singing stopped caption. OK.
- Shot 53 (84.7 s): revshadow falling toward the sun. Weak: shadow reads faintly at 85.5 s.
- Text on screen: hook, HOMER · ILIAD 1, APOLLO, SMINTHEUS · STRABO 13.1.48, CTA only.
- Captions: lower band on cu/ecu/low shots, none over faces in sampled frames.

## Weak points
- Shot 53 shadow low contrast.
- Pyre shots 36-38 muddy red.
- Shot 12 statue close-up odd; ransom bundle not drawn.
- Hook text shows a faint ghost edge in the first frames of fade-in.
- File size 0.9 MB over target.
