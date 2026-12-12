# audio/ marsyas
Voice: **Kokoro offline** (am_onyx 60% + bm_george 40%, speed 1.22, voice_fx deep). edge-tts was blocked (speech.platform.bing.com 403 via proxy), faster-whisper model also blocked (huggingface 403). Whisper line: bm_george speed 0.80, voice_fx whisper, -3 dB.
Word times are NOT ASR: syllable-weighted inside each clip, split at inner pauses (error about +-0.1 s). Scene starts anchor on clip/word starts. Re-run transcribe_words.py if a model becomes available.
Files: narration.wav, words.json, scenes-timing.json (36 scenes start/end, stinger cues, whisper_start), captions.ass (+ captions-script.md), music.wav, mix-test.mp3, build_audio.sh, CREDITS.md.
Cues: stingers at scene 1 (hook), 8 (rule, low drone note), 24 (turn, reverse whoosh + impact + heartbeat), 34 (reveal). Music fades at scene 20 (wind only) and scene 31 (cave, only water); HARD CUT 0.45 s before the whisper (silence about 0.45 s), only soft water drip after.
Result: 69.55 s, -14.2 LUFS, LRA 3.4, sample peak -3.6 dBFS. Captions: 55 events, default y=1344; run tools/anim/captions_dyn.py once the timeline exists.
