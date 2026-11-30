# Bàn giao odin-aun (cho Codex)

Trạng thái 2026-11-30 19:25 (+07): Cổng 1, 2 ĐẠT (review.md). Âm thanh xong (audio/mix-test.mp3, words.json, captions.ass). Timeline viết (anim/make_timeline.js). Rig/set mới + render chưa xong.

Việc còn lại:
1. Thêm rig/set theo META trong script.md vào tools/anim/myth_rigs.js, myth_sets.js (mẫu: rig erysichthon). Odin: mũ rộng vành, áo choàng xanh xám, một mắt, 2 quạ. Aun 4 giai đoạn già. Không gore: bóng treo chỉ ở xa.
2. Lời câu 21 dùng: "So Aun ordered his last son to the altar."
3. Chạy: node tools/anim/render.js --check, rồi bash episodes/odin-aun/build.sh (sao chép từ episodes/erysichthon/build.sh, đổi slug) → preview/odin-aun.mp4 1080x1920 30fps 90–120 s.
4. Kiểm: phụ đề không đè mặt, mọi shot có push+pan, LUFS −14. Ghi qc.md.
Môi trường: pip install kokoro-onnx scipy pillow faster-whisper (chỉ khi dựng lại âm thanh).
