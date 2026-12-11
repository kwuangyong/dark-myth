#!/usr/bin/env bash
# Build zeus-metis: timeline -> check -> validate -> render frames -> mux audio mix + captions.
#   bash episodes/zeus-metis/build.sh [--scale 1]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; TOOLS="$HERE/../../tools"; B="$HERE/build"; AU="$HERE/audio"; SLUG=zeus-metis
mkdir -p "$B" "$HERE/preview"
node "$HERE/anim/make_timeline.js"
D=$(python3 -c "import json;print(json.load(open('$HERE/anim/timeline.json'))['duration'])")
node "$TOOLS/anim/render.js" --timeline "$HERE/anim/timeline.json" --check
node "$TOOLS/anim/validate-myth.js" "$HERE/anim/timeline.json" --variant full --allow-long "104 s, Boss duyet" --turn 74.86 --max-shot 2.5
python3 "$TOOLS/anim/captions_dyn.py" "$AU/captions.ass" "$HERE/anim/timeline.json" "$B/captions-dyn.ass" --low 1620
node "$TOOLS/anim/render.js" --timeline "$HERE/anim/timeline.json" --out "$B/video.mp4" --crf 16 "$@"
ffmpeg -v error -y -i "$AU/mix-test.mp3" -t "$D" -ar 48000 "$B/mix.wav"
ffmpeg -v error -y -i "$B/video.mp4" -i "$B/mix.wav" -vf "subtitles='$B/captions-dyn.ass'" -r 30 -fps_mode cfr -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$HERE/preview/$SLUG.mp4"
ffmpeg -v error -y -i "$HERE/preview/$SLUG.mp4" -vf "fps=24/$D,scale=270:-2,tile=6x4" -frames:v 1 -update 1 -q:v 3 "$HERE/preview/final-sheet.jpg"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$HERE/preview/$SLUG.mp4"
ffmpeg -hide_banner -i "$HERE/preview/$SLUG.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -A12 Summary | grep -E "I:|Peak:" || true
