# audio/ - apollo-plague (all synthesized, no licences)
Durations: voice_dark.wav 90.25 s, music.wav 91.45 s, **mix-test.mp3 91.39 s, -13.9 LUFS integrated (ebur128), LRA 1.6, true peak -3.3 dBTP**.
Note: real runtime is ~91 s (script.md estimated ~105 s; v2: rate +3%, gap 0.35 s, 0.5 s before sentences 10 and 19). Timeline must follow words.json / units.json, not the script estimate.
Voice: Kokoro-82M blend 60% am_onyx + 40% bm_george, speed 1.03, `voice_fx.sh deep`; sentence 25 = same voice at speed 1.0 + `voice_fx.sh whisper`. One clip per sentence (clips/u_NN.wav), gap 0.35 s (0.5 s before 10 and 19), hook line starts at 0.25 s, 0.80 s silence before the whisper.
Sentence times: see units.json (s). Key: 2 starts 3.5 | 10 starts 37.47 | 11 "heard" ~41.7 | 19 starts 68.09, "heard" ~69.1 | 22 starts 76.8 | 24 ends 85.14 (MUSIC CUT, verified silent after) | whisper 85.94-87.76 | CTA 88.11-90.25.
words.json: faster-whisper model host (huggingface.co) is blocked by the agent proxy, so marks come from make_words.py (per-sentence clip, energy segmentation + syllable-weighted spread). Sentence start/end exact; inner words ~+-0.08 s. Field "sent" = sentence number. Re-run `tools/transcribe_words.py` if the host is opened.
Music cues: see cues.json. Stingers #1 0.0 (silver bow ring + impact), #2 at 2nd "heard" (impact + sub drop), #3 very quiet at whisper start. The "heard" low note (D2) is the same sample at sentences 11 and 19. Heartbeat 44 bpm -> 136 bpm over sentences 12-16. Strings + paean 76.8-85.1 s, hard cut, true silence 85.14-85.90 s. No drums.
Captions: captions.ass, 81 events, Bebas Neue 92, max 4 words / 22 chars, keywords red, none crosses a sentence. captions_dyn.py not run (needs anim/timeline.json, not built yet): `python3 tools/anim/captions_dyn.py audio/captions.ass anim/timeline.json build/captions-dyn.ass`.
## Rebuild
cd episodes/apollo-plague/audio && python3 make_voice.py && python3 make_words.py && python3 make_music.py && bash mix_test.sh
python3 ../../../tools/make_captions.py words.json --script ../script.md --font "Bebas Neue" --size 92 --max-words 4 --max-chars 22 -o captions.ass
Needs: kokoro-onnx, soundfile, numpy, scipy, ffmpeg (rubberband). Models in ~/.cache/horror-short/kokoro/ (GitHub releases reachable).
