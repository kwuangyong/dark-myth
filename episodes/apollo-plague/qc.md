# QC apollo-plague

- File: preview/apollo-plague.mp4 1080x1920 30 fps, 93.24 s (audio 93.26 s), 13.5 MB (CRF 30, maxrate 1350k; under 15 MB).
- LUFS measured on mp4: -14.0 (LRA 1.6); true peak mix -3.6 dBTP (mp4 AAC sample peak -2.1 dBFS). Rebuilt after sentence 17 change (+1.89 s on everything after it).
- Shots: 55, cut by words.json/units.json. Contact sheet: preview/apollo-plague-sheet.jpg.
- Checks: render.js --check "180-RULE OK". validate.js: 4 FAIL are Battle Spin only (WHO SURVIVES text, split-roll intro, VS / WHO WINS CTA, sides left/right). No HUD/HP, no ROUND, finishing-blow slow-mo + crash PASS, duration PASS. WARN shot 68.1 has no push/pan (frame is the stinger hold).

## Gate 3 milestones (frames self-viewed)
- 0 s: Apollo close-up, closed thin smile, drawing string; hook text fades in over it. OK.
- Shot 19 (33.4 s) and 43 (~70.0 s): same kneeling Chryses framing (same actor params) = match cut. OK.
- 36.0 s tear: shot of Chryses in tears/prayer, viewed on sheet. OK.
- Shot 44 (69.98 s): slow-mo, crash zoom at 70.95 (cue heard_note_2) with flash and shake; Apollo face filling frame, thin smile, white pupils. OK.
- Music cut 87.03 s: matches cues.json; frame at 87.4 s shows soldiers at dawn, singing stopped caption. OK.
- Shot 53 (87.83 s): revshadow now opaque black wedge (w 300, opacity .97) toward the sun; reads clearly but looks like a hard black slab, not a figure-shaped shadow.
- Text on screen: hook, HOMER · ILIAD 1, APOLLO, SMINTHEUS · STRABO 13.1.48, CTA only.
- Captions: lower band on cu/ecu/low shots, none over faces in sampled frames.

## Weak points
- Shot 53 shadow is now readable but blocky (no Apollo silhouette attached).
- Shot 41 added small girl silhouette beside ship for 'the girl' (not a separate shot; count stays 55); she overlaps the ship hull slightly.
- Pyre shots 36-38 muddy red.
- Shot 12 statue close-up odd; ransom bundle not drawn.
- Hook text shows a faint ghost edge in the first frames of fade-in.
