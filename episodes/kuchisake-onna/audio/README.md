# audio/ - kuchisake-onna (script.md, 157 words). All synthesized, no licences.
TTS: **narrator = Kokoro-82M blend 60% am_onyx + 40% bm_george -> voice_fx.sh deep** (make_narrator_kokoro.py, speed 1.2 ~ rate +12% tempo; model in ~/.cache/horror-short/kokoro). Characters (Kuchisake, kid, mom) stay edge-tts (make_voice.py).
Durations: voice_dark.wav 65.80 s, music.wav 67.30 s, **mix-test.mp3 67.34 s, -13.9 LUFS integrated, LRA 3.8, peak -2.5 dBFS (TP <= -1)** (no clipping). Mono 48 kHz, 256 kbps.
words.json = narrator marks ALIGNED from audio (syllable-weighted inside detected speech segments; faster-whisper model host huggingface is blocked by the proxy, so transcribe_words.py could not run; +-0.1 s accuracy); character marks from edge-tts WordBoundary.
## Voices (clips/u_NN.wav; parenthetical notes in script lines are not spoken)
- Narrator: Kokoro am_onyx 0.6 + bm_george 0.4, speed 1.2 -> tools/voice_fx.sh deep, gap 0.32 s.
- Kuchisake ("Am I pretty?", "Even now?"): Aria -10% -8Hz (~20% slower), 3 layers: main -3 st, whisper layer +40 ms (HP 2.2k), hiss/rasp layer (HP 5.2k, crushed), cold echo.
- Kid ("Pomade." x3): Ana -20%, +1.6 st, vibrato (trembling), each repeat louder and higher; gap 0.2 s, so the three words land 47.54 / 48.55 / 49.57.
- Mom ("Am I pretty... now?"): Jenny -24%, dry close whisper + breath layer + faint Kuchisake layer (-5 st, delayed 60 ms, echoed, 0.4 vol).
Lines never start before their anchor (script shot time minus ~0.2 s); narration runs up to ~2 s late in 5-22 s and 50-62 s: the timeline must cut on words.json.
## Key marks (s)
| t | event |
|---|---|
| 0.35-2.38 | hook line spoken (UI slam 0-2.8, rewind 2.8); hook caption REMOVED from captions.ass (UI slam shows the text) |
| 3.00 | "Japan, 1979." |
| 14.10 | Grandma's rule ("pomade" 17.11) |
| 18.74-21.31 | "...stepped out of the fog" (appear stinger 21.31) |
| 22.00 | Kuchisake "Am I pretty?" |
| 28.30 | Kuchisake "Even now?" (biggest stinger) |
| 31.96 | "The kid ran..." ; 37.62 "dark" lights out ; 41.48 shears |
| 44.80 | "Cornered..." ; 47.67 / 48.69 / 49.71 Pomade x3 |
| 50.29 | flinch stinger + sub drop (slow-mo + crash) |
| 54.40 | "The kid ran home" ; 57.77 "Safe." |
| 58.66 | HARD MUSIC CUT (before "But Mom was wearing a mask.", ends 60.43) |
| 60.08 | mask-reveal stinger inside the silence |
| 61.03-62.78 | Mom whisper "Am I pretty... now?" in true silence |
| 63.10 / 64.63 | CTA "What would YOU answer?" / "Comment." (ends 65.3) |
## Music (make_music.py, no war drums)
Detuned drone + minor shimmer + wind; heartbeat lub-dub 48 -> 138 bpm (60 at the rule, 100 at the chase, 138 at "cornered"), holds its breath through Pomade x3, slows after the flinch, stops at the cut. Stingers: hook mask-drop, fog appearance, "Am I pretty?", "Even now?", flinch + sub drop, mom reveal. cues.json has every time.
## Captions
captions.ass: 53 events, size 92, max 4 words / 22 chars, keyword highlights from the script `*...*`. Hook caption already removed. captions_dyn.py still to run once timeline.json exists:
`python3 tools/anim/captions_dyn.py audio/captions.ass anim/timeline.json audio/captions_dyn.ass`
## Mix notes
mix_test.sh: voice + music(-16 dB), +8 dB, lowpass 15 kHz (kills near-Nyquist crackle that gave a false +0.6 dBTP), alimiter level=disabled, loudnorm 2-pass (I=-14, TP=-1.5), resample 48k, final limiter 0.84.
## Rebuild
cd episodes/kuchisake-onna/audio && python3 make_voice.py && python3 make_narrator_kokoro.py (SPEED=1.2) && python3 post_voice.py && python3 make_music.py && bash mix_test.sh
cd .. && python3 ../../tools/make_captions.py audio/words.json --script script.md --font "Bebas Neue" --size 92 --max-words 4 --max-chars 22 -o audio/captions.ass
Needs: kokoro-onnx, soundfile, edge-tts (pip), numpy, scipy, ffmpeg with rubberband; HTTPS_PROXY if behind a proxy.
