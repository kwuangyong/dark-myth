# audio/ - kuchisake-onna (script v3 Kenji, 167 words). All synthesized, no licences.
**mix-test.mp3 68.93 s, -13.9 LUFS, LRA 3.2, true peak -2.8 dBFS.** Mono 48 kHz 256 kbps. voice_dark.wav 68.40 s, music.wav 69.9 s.
Narration runs up to ~2.3 s later than shot times (A Gifu, Earlier, Kenji ran, She flinched, Safe): the timeline must cut on words.json / sections.json, not on script times.
words.json = narrator marks aligned from audio (+-0.1 s; faster-whisper host blocked); character marks single/edge-tts-derived.
## Voices (clips/u_NN.wav; parenthetical notes not spoken; stale u_NN files beyond 25 may remain from v2)
- Narrator: Kokoro 60% am_onyx + 40% bm_george, speed 1.2 -> voice_fx deep, gap 0.32 s (make_narrator_kokoro.py).
- Kuchisake "Am I pretty?" / "Even now?": old multilayer clips (char_cache/), unchanged.
- Kenji "Pomade." x3: adult male (Kokoro am_michael, speed 0.85, vibrato, each repeat louder + higher), 51.10 / 52.31 / 53.59. No child voice.
- Wife "Am I pretty... now?": whisper + faint Kuchisake layer (char_cache/wife_now.wav), 63.68-65.44.
## Key marks (s) - cues.json
| t | event |
|---|---|
| 0.35-2.35 | hook line spoken; hook caption removed from captions.ass (UI slam shows it); tube flicker + hum 0-2.8, rewind 2.8 |
| 3.00 | "Japan, 1979." (rain at the station, loud) |
| 17.3 | distant last train + horn; 16.78 "Earlier..." old owner's rule |
| 21.0-54.2 | rain muffled + echoing in the tunnel, drips, fluorescent hum + flicker; 24.93 appear stinger |
| 26.00 / 33.03 | Kuchisake "Am I pretty?" / "Even now?" (biggest stinger) |
| 36.68 | "Kenji ran" ; 42.64 "out": lights off one by one (steps 42.44, 43.19, 43.79, 45.98; hum steps down to silence) ; 46.48 shears |
| 48.30 | "Cornered" ; 51.10 / 52.31 / 53.59 Pomade x3 (heart holds) |
| 54.17 | flinch stinger + sub drop; rain returns 54.8 |
| 57.42 | "He ran home" ; rain stops ~58.4 (inside apartment) ; 60.63 "Safe." |
| 61.53 | HARD MUSIC CUT (before "But she was wearing a mask.", 61.59-63.08) |
| 62.73 | mask-reveal stinger in silence ; 63.68-65.44 wife whisper in true silence |
| 65.76 / 67.21 | CTA "What would YOU answer?" / "Comment." (ends 67.9) |
## Music (make_music.py, no war drums)
Detuned drone + minor shimmer + wind; heartbeat 48 -> 138 bpm, holds breath during Pomade x3, stops at the cut. Rain (bright outdoors, lowpassed + echo in tunnel), fluorescent hum with flicker and 4 "off" steps, distant train. Stingers: hook, appear, Am I pretty, Even now, flinch + sub drop, wife reveal.
## Captions
captions.ass: 62 events, size 92, max 4 words / <=18 chars per chunk, no hook line. Then: `python3 tools/anim/captions_dyn.py audio/captions.ass anim/timeline.json audio/captions_dyn.ass`
## Rebuild
cd audio && export PYTHONPATH=../../../tools && python3 make_voice.py && python3 make_narrator_kokoro.py && python3 post_voice.py && python3 make_music.py && bash mix_test.sh
cd .. && python3 ../../tools/make_captions.py audio/words.json --script script.md --font "Bebas Neue" --size 92 --max-words 4 --max-chars 18 -o audio/captions.ass  (then drop events starting < 2.9 s)
Needs kokoro-onnx, soundfile, numpy, scipy, ffmpeg with rubberband. char_cache/ holds the Kuchisake + wife clips (edge-tts not re-run).
