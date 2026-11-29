#!/usr/bin/env bash
# Rebuild episode GLAMR: timeline -> 180-rule check -> captions -> frames -> mp4 + contact sheet.
#   bash episodes/glamr/build.sh [--scale 1] [--blur 3]    (needs node + playwright chromium, ffmpeg, python3 + PIL, fonts-bebas-neue)
# Audio is taken from audio/mix-test.mp3 AT BUILD TIME (so a new music/SFX mix is picked up by re-running this script).
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; TOOLS="$HERE/../../tools"; B="$HERE/build"; AU="$HERE/audio"; TL="$HERE/anim/timeline.json"
mkdir -p "$B" "$HERE/preview"
node "$HERE/anim/make_timeline.js"
D=$(python3 -c "import json;print(json.load(open('$TL'))['duration'])")
node "$TOOLS/anim/render.js" --timeline "$TL" --check
ffmpeg -v error -y -i "$AU/mix-test.mp3" -t "$D" -af "afade=t=out:st=$(python3 -c "print($D-0.4)"):d=0.4" -ar 48000 "$B/mix.wav"
python3 "$TOOLS/anim/captions_dyn.py" "$AU/captions.ass" "$TL" "$B/captions-dyn.ass"
node "$TOOLS/anim/render.js" --timeline "$TL" --out "$B/video.mp4" --crf 18 "$@"
ffmpeg -v error -y -i "$B/video.mp4" -i "$B/mix.wav" -vf "subtitles='$B/captions-dyn.ass'" -c:v libx264 -preset medium -crf 23 -maxrate 1300k -bufsize 2600k -pix_fmt yuv420p -c:a aac -b:a 128k -shortest -movflags +faststart "$HERE/preview/glamr.mp4"
python3 "$HERE/anim/make_sheet.py" "$HERE/preview/glamr.mp4" "$HERE/preview/glamr-sheet.jpg"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$HERE/preview/glamr.mp4"
ffmpeg -hide_banner -i "$HERE/preview/glamr.mp4" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated" || true
ls -l "$HERE/preview/glamr.mp4"
