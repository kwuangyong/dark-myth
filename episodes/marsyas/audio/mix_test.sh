#!/usr/bin/env bash
# narration + music (sidechain-ducked under voice) -> loudnorm 2-pass -14 LUFS -> mix-test.mp3
set -euo pipefail; cd "$(dirname "$0")"
D=$(python3 -c "import json;print(json.load(open('scenes-timing.json'))['duration'])")
PRE="[0:a]aresample=48000,apad=whole_dur=$D,asplit=2[v][vs];[1:a]aresample=48000,volume=-21dB[m0];[m0][vs]sidechaincompress=threshold=0.03:ratio=3.5:attack=20:release=350[m];[v][m]amix=inputs=2:normalize=0:duration=first,volume=14.5dB,alimiter=limit=0.82:attack=5:release=80"
J=$(ffmpeg -hide_banner -y -i narration.wav -i music.wav -t "$D" -filter_complex "$PRE,loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i narration.wav -i music.wav -t "$D" -filter_complex "$PRE,loudnorm=I=-14:TP=-1.5:LRA=9:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 -b:a 192k mix-test.mp3
ffmpeg -hide_banner -i mix-test.mp3 -af ebur128=peak=true -f null - 2>&1 | grep -A12 "Summary" | grep -E "I:|LRA:|Peak:" | tee lufs.txt
ffprobe -v error -show_entries format=duration -of csv=p=0 mix-test.mp3
