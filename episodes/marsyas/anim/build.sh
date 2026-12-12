#!/usr/bin/env bash
# Dựng lại bản đầy đủ Marsyas: video không tiếng -> phụ đề (libass) -> ghép mix-test.mp3 -> sheet -> QC.
# Chạy: bash episodes/marsyas/anim/build.sh   (khoảng 5 phút render)
set -euo pipefail
export PYTHONDONTWRITEBYTECODE=1
cd "$(dirname "$0")"
AU=../audio; PV=../preview; mkdir -p "$PV"
# 1) hình (timing audio v2). Có thể bỏ qua nếu video.mp4 đã mới.
[ "${SKIP_RENDER:-0}" = 1 ] || python3 render.py --full video.mp4 --timing $AU/scenes-timing.json
# 2) phụ đề: Bebas Neue không có trong môi trường này -> dùng Inter Display (Bold) cỡ 70, đặt ở y=1470
FONT="Inter Display"
if fc-list | grep -qi "bebas neue"; then FONT="Bebas Neue"; SZ=92; else SZ=70; fi
sed -e "s/,Bebas Neue,92,/,$FONT,$SZ,/" -e "s/pos(540,1344)/pos(540,1470)/" $AU/captions.ass > captions-build.ass   # y=1470: dưới râu/cằm các cảnh cận mặt
# 3) đốt phụ đề + ghép tiếng, h264 + aac, 1080x1920 30 fps
CRF=${CRF:-31}
ffmpeg -y -loglevel error -i video.mp4 -i $AU/mix-test.mp3 -vf "subtitles=captions-build.ass" -map 0:v -map 1:a \
  -c:v libx264 -preset medium -crf $CRF -pix_fmt yuv420p -r 30 -c:a aac -b:a 160k -shortest -movflags +faststart $PV/marsyas.mp4
# 4) sheet 12 khung đều + QC
python3 qc.py
