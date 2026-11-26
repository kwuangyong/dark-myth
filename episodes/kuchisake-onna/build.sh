#!/usr/bin/env bash
# Build kuchisake-onna: timeline (from audio/words.json) -> check -> captions -> render -> mp4 + sheet.
#   bash episodes/kuchisake-onna/build.sh [--scale 1]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; TOOLS="$HERE/../../tools"; B="$HERE/build"; AU="$HERE/audio"; SLUG=kuchisake-onna
mkdir -p "$B" "$HERE/preview"
node "$HERE/anim/make_timeline.js"
D=$(python3 -c "import json;print(json.load(open('$HERE/anim/timeline.json'))['duration'])")
node "$TOOLS/anim/render.js" --timeline "$HERE/anim/timeline.json" --check
ffmpeg -v error -y -i "$AU/mix-test.mp3" -t "$D" -af "afade=t=out:st=$(python3 -c "print($D-0.4)"):d=0.4" -ar 48000 "$B/mix.wav"
# drop captions that duplicate the hook UI text (before the first narration sentence after the hook)
python3 - <<PY
import re
H=3.0
def ts(x):
    h,m,s=x.split(':'); return int(h)*3600+int(m)*60+float(s)
import json
WH=[w for w in json.load(open('$AU/words.json')) if w['word'].lower()=='what'][-1]['start']   # CTA is on screen as UI text: drop its captions too
out=[l.replace(',Bebas Neue,92,',',Bebas Neue,80,') for l in open('$AU/captions.ass',encoding='utf-8') if not (l.startswith('Dialogue:') and (ts(l.split(',',2)[1])<H-0.05 or ts(l.split(',',2)[1])>=WH-0.05))]
open('$B/captions.ass','w',encoding='utf-8').write(''.join(out))
PY
python3 "$TOOLS/anim/captions_dyn.py" "$B/captions.ass" "$HERE/anim/timeline.json" "$B/captions-dyn.ass"
node "$TOOLS/anim/render.js" --timeline "$HERE/anim/timeline.json" --out "$B/video.mp4" --crf 18 "$@"
ffmpeg -v error -y -i "$B/video.mp4" -i "$B/mix.wav" -vf "subtitles='$B/captions-dyn.ass'" -c:v libx264 -preset medium -crf 23 -maxrate 1500k -bufsize 3000k -pix_fmt yuv420p -c:a aac -b:a 128k -shortest -movflags +faststart "$HERE/preview/$SLUG.mp4"
ffmpeg -v error -y -i "$HERE/preview/$SLUG.mp4" -vf "fps=20/$D,scale=270:-2,tile=5x4" -frames:v 1 -update 1 -q:v 3 "$B/auto-sheet.jpg"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$HERE/preview/$SLUG.mp4"
ffmpeg -hide_banner -i "$HERE/preview/$SLUG.mp4" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated" || true
ls -l "$HERE/preview/$SLUG.mp4"
