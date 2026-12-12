#!/usr/bin/env bash
# Rebuild all audio for marsyas. Run from anywhere. Needs: kokoro-onnx soundfile numpy scipy, ffmpeg (rubberband, libass).
# Kokoro model in ~/.cache/horror-short/kokoro/ (github release model-files-v1.0). edge-tts is blocked offline; if it opens up, swap gen_voice.py.
set -euo pipefail; cd "$(dirname "$0")"
python3 gen_voice.py --speed 1.14          # per-sentence Kokoro clips + voice_fx deep (whisper preset for the last-line whisper)
python3 place_voice.py                      # narration.wav, words.json, scenes-timing.json, captions-script.md
python3 make_music.py                       # music.wav (synth drone, wind, heartbeat, stingers, SFX)
bash mix_test.sh                            # mix-test.mp3 -14 LUFS
python3 ../../../tools/make_captions.py words.json --script captions-script.md --font "Bebas Neue" --size 92 --max-words 4 --max-chars 22 -o captions.ass
# anim side (after timeline exists): python3 ../../../tools/anim/captions_dyn.py captions.ass ../anim/timeline.json captions-dyn.ass
