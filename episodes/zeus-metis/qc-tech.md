# qc-tech zeus-metis (sn-qc, lượt 1)
## Phụ đề: audio/captions.ass
- 96 cụm từ 257 từ, 0 cụm > 4 từ hoặc > 18 ký tự, 23 từ khóa đỏ (từ `*...*`), chú thích ngoặc không đọc.
- "NOT" (97,5) / "YET" (99,0) là speaker whisper: chữ 70 %, nghiêng, lavender, fade; đang 2 cụm riêng (nghỉ 1,5 s giữa hai từ).
- Mặc định y=1344; chưa chạy captions_dyn (chờ timeline). Lệnh ở audio/README.md.
- WARN: máy không có font Oswald/Bebas (fc-list rỗng); render.js/ffmpeg sẽ rơi về font khác. Cần nạp `fonts/Oswald-Bold.ttf`.
- WARN: chữ UI hook "HE ATE HIS WIFE." / "SHE'S STILL INSIDE." (tl.text) trùng vùng phụ đề 0–5 s: giữ phụ đề ở dải thấp (captions_dyn) hoặc tắt phụ đề 0–3,1 s.
## validate-myth.js (tools/anim/validate-myth.js)
Kiểm: HUD/ROUND/HP/VS/split (FAIL), thời lượng theo `--variant short|full` (ngoại lệ `--allow-long`), số cảnh, cảnh dài, push+pan, cảnh > 3 s không cue nhân vật, 2 cảnh liền cùng loại (FAIL), cận mặt ≥ 45 %, slow + crash (FAIL nếu thiếu; `--turn` ±4 s), khoảng đen > 2 s, chữ chồng, hook ≤ 3,2 s.
Chạy thử kuchisake-onna: 0 FAIL, 1 WARN (chữ chồng 55,6), 15 PASS (98,7 s, 75 cảnh, cận mặt 49 %).
Chưa kiểm được (cần bản dựng): bbox phụ đề vs mặt, khung đen/nhòe, lệch khung, LUFS, cue ±1 frame. Chạy lại khi có `anim/timeline.json` và khung nháp.
