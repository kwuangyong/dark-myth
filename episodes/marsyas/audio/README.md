# audio/ marsyas
Voice (v2): **Kokoro offline**, bm_lewis single voice, speed 1.14, plain ffmpeg chain (see gen_voice.py). edge-tts was blocked (speech.platform.bing.com 403 via proxy), faster-whisper model also blocked (huggingface 403). Whisper line: bm_george speed 0.80, voice_fx whisper, -3 dB.
Word times are NOT ASR: syllable-weighted inside each clip, split at inner pauses (error about +-0.1 s). Scene starts anchor on clip/word starts. Re-run transcribe_words.py if a model becomes available.
Files: narration.wav, words.json, scenes-timing.json (36 scenes start/end, stinger cues, whisper_start), captions.ass (+ captions-script.md), music.wav, mix-test.mp3, build_audio.sh, CREDITS.md.
Cues: stingers at scene 1 (hook), 8 (rule, low drone note), 24 (turn, reverse whoosh + impact + heartbeat), 34 (reveal). Music fades at scene 20 (wind only) and scene 31 (cave, only water); HARD CUT 0.45 s before the whisper (silence about 0.45 s), only soft water drip after.
(v1 result: 69.55 s, -14.2 LUFS.)

## v1 -> v2 (owner: less harsh, more natural, gentler, a little background music)
- Voice: v1 = am_onyx/bm_george blend, speed 1.22, voice_fx deep (-2 st rubberband + atempo, 4:1 comp, 3.2 kHz boost). v2 = single bm_lewis, speed 1.14, no pitch shift/saturation; HPF 70 Hz, +1.5 dB 200 Hz, -2 dB 3 kHz, deesser, 2:1 comp, 28 ms 0.1 echo (tiny room), LPF 9.5 kHz. Pauses: 0.30 s sentence, 0.12 s after commas/colons.
- Variant test (first 4 lines, 10 s, speed 1.12; 4-8 kHz energy share / 2-4 kHz / length): bm_george 1.85% / 0.87% (bassy 78% <300 Hz, slow 10.7 s); am_michael 4.49% / 1.99% (most sibilant); bm_lewis 1.40% / 3.70% (10.0 s); blend 0.85% (muddy, 11.1 s). No clipping in any (peak <0.5). Picked bm_lewis: low 4-8k, clear, shortest. Chosen by measurement only, no human listening in this session.
- Final narration: 4-8 kHz share 1.46%, no clipped samples, peak 0.50.
- Whisper: bm_george speed 0.85, -1 st (formant kept), HPF 130, -3 dB at 3.5 kHz (v1 had +5 dB at 6 kHz), echo 70/140 ms, still -3 dB below narration.
- Music: kept drone/wind/heartbeat, added a warm pad (Dm-G-C-Dm) and slow harp/lyre phrases (D Dorian), no drums. Layer swells at scene 3, lowered at 14, silent at 20 (wind only), silent at 24 then soft chord, bright D-major lift at 29-30, hard stop at 31, soft pad returns at 34. Stingers softened (no tanh, darker noise). Music cut 0.45 s before whisper (silent from 63.77 s).
- Mix: music -21 dB (was -15) before sidechain; music about 15 dB under voice in speech (ducked, measured). Limiter 0.82, volume +14.5 dB.
- Result v2: 69.29 s (mp3; narration/scenes 69.26 s, v1 69.52), -14.2 LUFS, LRA 2.8, true peak -1.6 dBFS. Scene starts shift slightly vs v1 (see scenes-timing.json, whisper_start 64.22 vs 63.59): picture producer must re-read it. Old mix kept as mix-test-v1.mp3.
