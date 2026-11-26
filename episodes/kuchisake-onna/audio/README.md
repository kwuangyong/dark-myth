# audio/ - kuchisake-onna (script.md, 157 words). All synthesized, no licences.
TTS source: **edge-tts (Microsoft Neural, speech.platform.bing.com reachable through the proxy)** - Kokoro fallback was NOT needed.
Durations: voice_dark.wav 65.33 s, music.wav 66.83 s, **mix-test.mp3 66.86 s, -13.9 LUFS integrated, LRA 3.9, true peak -1.4 dBFS** (no clipping). Mono 48 kHz, 256 kbps.
words.json = per-word marks from edge-tts WordBoundary (scaled to the fx clip, placed on the timeline); transcribe_words.py not needed (faster-whisper not installed).
## Voices (clips/u_NN.wav; parenthetical notes in script lines are not spoken)
- Narrator: Christopher +12% -10Hz -> tools/voice_fx.sh deep, gap 0.32 s.
- Kuchisake ("Am I pretty?", "Even now?"): Aria -10% -8Hz (~20% slower), 3 layers: main -3 st, whisper layer +40 ms (HP 2.2k), hiss/rasp layer (HP 5.2k, crushed), cold echo.
- Kid ("Pomade." x3): Ana -20%, +1.6 st, vibrato (trembling), each repeat louder and higher; gap 0.2 s, so the three words land 47.54 / 48.55 / 49.57.
- Mom ("Am I pretty... now?"): Jenny -24%, dry close whisper + breath layer + faint Kuchisake layer (-5 st, delayed 60 ms, echoed, 0.4 vol).
Lines never start before their anchor (script shot time minus ~0.2 s); narration runs up to ~2 s late in 5-22 s and 50-62 s: the timeline must cut on words.json.
## Key marks (s)
| t | event |
|---|---|
| 0.35-2.65 | hook line "Answer wrong, and she keeps your face." (UI slam 0-2.8, rewind 2.8) |
| 3.00 | "Japan, 1979." | 
| 13.88 | Grandma's rule ("pomade" at ~18.0) |
| 19.18-21.87 | "...stepped out of the fog" |
| 22.25 | Kuchisake "Am I pretty?" |
| 28.30 | Kuchisake "Even now?" (biggest stinger) |
| 32.26 | "The kid ran..." ; 38.12 "dark" lights out (4 stepped ticks) ; 41.56 shears glint |
| 44.80 | "Cornered..." ; 47.54 / 48.55 / 49.57 Pomade x3 |
| 50.15 | flinch stinger + sub drop (slow-mo + crash on shot #32) |
| 54.40 | "The kid ran home" ; 57.53 "Safe." |
| 58.50 | HARD MUSIC CUT (before "But Mom was wearing a mask.") |
| 59.87 | small mask-reveal stinger inside the silence (decays by 60.5) |
| 60.82-62.57 | Mom whisper "Am I pretty... now?" in true silence (music gated 60.6-62.7) |
| 62.89 / 64.17 | CTA "What would YOU answer? Comment." (faint cold rumble returns) |
## Music (make_music.py, no war drums)
Detuned drone + minor shimmer + wind; heartbeat lub-dub 48 -> 138 bpm (60 at the rule, 100 at the chase, 138 at "cornered"), holds its breath through Pomade x3, slows after the flinch, stops at the cut. Stingers: hook mask-drop, fog appearance, "Am I pretty?", "Even now?", flinch + sub drop, mom reveal. cues.json has every time.
## Captions
captions.ass: 55 events, size 92, max 4 words / 22 chars, keyword highlights from the script `*...*`. The hook caption duplicates the [UI] slam text (0.35-3.0): drop one in the timeline. captions_dyn.py still to run once timeline.json exists:
`python3 tools/anim/captions_dyn.py audio/captions.ass anim/timeline.json audio/captions_dyn.ass`
## Mix notes
mix_test.sh: voice + music(-16 dB), +8 dB, lowpass 15 kHz (kills near-Nyquist crackle that gave a false +0.6 dBTP), alimiter level=disabled, loudnorm 2-pass (I=-14, TP=-1.5), resample 48k, final limiter 0.84.
## Rebuild
cd episodes/kuchisake-onna/audio && python3 make_voice.py && python3 post_voice.py && python3 make_music.py && bash mix_test.sh
cd .. && python3 ../../tools/make_captions.py audio/words.json --script script.md --font "Bebas Neue" --size 92 --max-words 4 --max-chars 22 -o audio/captions.ass
Needs: edge-tts (pip), numpy, scipy, ffmpeg with rubberband; HTTPS_PROXY if behind a proxy.
