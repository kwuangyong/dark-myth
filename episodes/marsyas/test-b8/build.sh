#!/bin/bash
# Dựng lại đoạn thử B8 tối (cần: pip install pycairo numpy pillow; ffmpeg)
set -e; cd "$(dirname "$0")"
python3 render.py preview.mp4
ffmpeg -y -loglevel error -i preview.mp4 -vf "select='not(mod(n\,25))',scale=270:480,tile=6x2" -frames:v 1 -q:v 3 sheet.jpg
