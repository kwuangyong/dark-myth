#!/bin/bash
# Dựng lại đoạn thử B8 tối v2 (cần: pip install pycairo numpy pillow; ffmpeg)
set -e; cd "$(dirname "$0")"
python3 render.py preview-v2.mp4
ffmpeg -y -loglevel error -i preview-v2.mp4 -vf "select='not(mod(n+21\,25))',scale=270:480,tile=6x2" -frames:v 1 -q:v 3 sheet-v2.jpg
