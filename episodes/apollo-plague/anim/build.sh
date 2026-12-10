#!/bin/bash
# apollo-plague full build: timeline -> silent frames render -> dynamic captions + audio burn -> preview/apollo-plague.mp4
set -e
cd "$(dirname "$0")"; E=..; R=../../../tools; mkdir -p $E/preview build
node make_timeline.js
node $R/anim/render.js --timeline timeline.json --out build/raw.mp4 --blur ${BLUR:-2} --workers ${WORKERS:-4} --crf 14
python3 $R/anim/captions_dyn.py $E/audio/captions.ass timeline.json build/captions-dyn.ass
ffmpeg -y -i build/raw.mp4 -i $E/audio/mix-test.mp3 -vf "ass=build/captions-dyn.ass" -c:v libx264 -preset medium -crf ${CRF:-28} -maxrate 1500k -bufsize 3000k -pix_fmt yuv420p -c:a aac -b:a 128k -shortest -movflags +faststart $E/preview/apollo-plague.mp4
ls -l $E/preview/apollo-plague.mp4
