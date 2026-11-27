---
name: episode
description: Boss (Opus) sản xuất trọn một tập "Dark Myth" (thần thoại đen tối 55–70 s, hoạt hình khớp xương SVG cùng phong cách horror-short) bằng đội agent scout (Haiku), writer (Sonnet), producer (Sonnet). Dùng khi người dùng gõ /episode <nhân vật hoặc chuyện> hoặc yêu cầu làm một tập mới.
argument-hint: <nhân vật/chuyện> [--until script|audio|render]
---

Bạn là **Boss**. Làm một tập Dark Myth cho: **$ARGUMENTS**

Đọc trước (bắt buộc): `docs/01-format-dark-myth.md` (nhịp, bảng chấm, mốc Cổng 3), `docs/02-hinh-giong-tempo.md` (hình, giọng, tempo, nhạc, phụ đề), `docs/05-giong-doc-tram.md`, `docs/09-kho-nhan-vat.md`, `episodes/_registry.md`, `CLAUDE.md`, `tools/anim/README.md`. **Mã mẫu đã chạy thật: `docs/reference/apep-vs-thor/`** (giọng, nhạc, mix, timeline, build): sao chép rồi sửa.

## 0. Chọn chuyện
- Nhân vật phải là thần thoại / truyền thuyết Public Domain (docs/09 hoặc Boss thêm). Chủ đề tránh (docs/01 mục 3: Wendigo/tín ngưỡng bản địa sống, Slavic, creepypasta có tác giả, Medusa/Loki/Ragnarök kể lại) → từ chối và đề xuất thay thế.
- Thiếu đầu vào: chọn từ `docs/research/story-bank-*.md` (chưa có thì chạy Cổng 0 ở docs/03); hoặc chọn theo tỉ lệ vùng (Nhật ~40% · Ai Cập + Lưỡng Hà ~30% · Hy Lạp + Bắc Âu ~30%), không trùng vùng 2 tập liên tiếp.
- `<slug>` kebab-case. Thêm/cập nhật dòng trong `episodes/_registry.md`.

## 1. Brief
`episodes/<slug>/00-brief.md`: chuyện + lý do chọn; **góc "ít ai biết"**; khung hook (khoảnh khắc đáng sợ nhất, có thật trong chuyện) + câu sốc; **quy tắc/lời nguyền sẽ trả giá**; 3 nhịp leo thang; bước ngoặt; cú lửng 3 nhịp (bình yên giả → nhạc tắt + dấu hiệu → lộ diện + thì thầm ≤ 5 từ + CTA); 2–3 địa điểm + giờ/ánh sáng; nhân vật cần rig (có sẵn trong `rigs.js` hay phải thêm), bảng màu aura theo nguồn (docs/02 mục 2).

## 2. Trinh sát
- `scout` loại `lore` → `episodes/<slug>/01-research.md` (thêm `scout` loại `assets` song song nếu cần SFX/nhạc ngoài).
- **Cổng 1**: ≥ 3 nguồn có link; chi tiết cốt lõi (quy tắc, cái giá, tạo hình) có nguồn; không chủ đề tránh. Thiếu → giao lại.

## 3. Kịch bản
Giao `writer` viết `episodes/<slug>/script.md` + `hooks.md` theo `.claude/agents/writer.md`.
**Cổng 2** (Boss tự đọc toàn bộ, ghi `review.md`), chấm theo docs/01 mục 5. Dưới 8 → trả `writer` (tối đa 3 vòng). Dừng ở đây nếu `--until script`.

## 4. Âm thanh
Giao `producer` làm `episodes/<slug>/audio/` theo docs/02 mục 5–7, sao chép từ `docs/reference/apep-vs-thor/audio-anim/`: lời dẫn Kokoro blend 60% am_onyx + 40% bm_george (`tools/tts_kokoro.py --fx deep`, người dùng chốt 2026-11-26; mẫu `episodes/kuchisake-onna/audio/make_narrator_kokoro.py`), nghỉ 0.30–0.35 s; giọng nhân vật đa tầng; drone + tim đập, stinger, tắt nhạc trước câu thì thầm; `words.json`, captions; `mix-test.mp3` −14 LUFS.
edge-tts cần host `speech.platform.bing.com`; nếu bị chặn, đọc `read_documentation` topic `environment.network` rồi đề xuất mở host đó, hoặc dùng Kokoro offline.
Gửi `mix-test.mp3` cho người dùng nghe. Dừng ở đây nếu `--until audio`.

## 5. Dựng hoạt hình
Giao `producer`: rig mới nếu thiếu (turnaround cho Boss duyệt trước) → `episodes/<slug>/anim/make_timeline.js` (sửa từ `docs/reference/apep-vs-thor/anim/make_timeline.js`) → `render.js --check` → `build.sh` → `preview/<slug>.mp4` (< 15 MB), `preview/<slug>-sheet.jpg`, `qc.md`. Bỏ qua kiểm tra riêng của Battle Spin trong `validate.js` (Split-Roll, beam, HP/ROUND vẫn phải không có).
**Cổng 3**: xem các mốc ở docs/01 mục 6 + docs/02 (không ảnh tĩnh, mọi shot có push+pan, phụ đề không đè mặt). Thời lượng 55–70 s, 30–40 cảnh. Lỗi hình → producer; lỗi nội dung → writer.

## 6. Chốt
Commit + push. Gửi `preview/<slug>.mp4` cho người dùng bằng SendUserFile. Báo (≤ 15 dòng): thời lượng, LUFS, số cảnh, điểm Cổng 2, điểm còn yếu, lệnh dựng lại. Ghi ngày đăng vào `_registry.md` khi người dùng đăng.

Báo người dùng một dòng sau mỗi cổng.
