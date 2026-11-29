#!/usr/bin/env bash
# narration + ducked music + sfx -> mix-test.mp3 (-14 LUFS, TP<=-1)
set -euo pipefail; cd "$(dirname "$0")"
MG=${MG:--20}; SG=${SG:--18}
PRE="[0:a]aresample=48000,apad=whole_dur=69,asplit=3[v][sc][sc2];[1:a]aresample=48000,volume=${MG}dB[m0];[m0][sc]sidechaincompress=threshold=0.01:ratio=6:attack=40:release=500:makeup=1:level_sc=1[m];[2:a]aresample=48000,volume=${SG}dB[s0];[s0][sc2]sidechaincompress=threshold=0.01:ratio=8:attack=20:release=400:makeup=1:level_sc=1[s];[v][m][s]amix=inputs=3:normalize=0:duration=longest,volume=8dB,alimiter=limit=0.8:attack=2:release=60"
J=$(ffmpeg -hide_banner -y -i narration.wav -i music.wav -i sfx.wav -filter_complex "$PRE,loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i narration.wav -i music.wav -i sfx.wav -filter_complex "$PRE,loudnorm=I=-14:TP=-1.5:LRA=9:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,alimiter=limit=0.89:level=disabled" -t 68.1 -ar 48000 -b:a 192k mix-test.mp3
ffmpeg -hide_banner -i mix-test.mp3 -af ebur128=peak=true -f null - 2>&1 | grep -A12 "Summary" | grep -E "I:|Peak:"
ffprobe -v error -show_entries format=duration -of csv=p=0 mix-test.mp3
