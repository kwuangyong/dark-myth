---
name: episode
description: Boss (Opus) sản xuất trọn một tập "Dark Myth" (thần thoại đen tối 55–70 s, hoạt hình khớp xương SVG cùng phong cách horror-short) bằng công ty 20 vị trí: đội Haiku (hk-*), đội Sonnet (sn-*), lead Opus (lead-story, lead-art, lead-retention). Dùng khi người dùng gõ /episode <nhân vật hoặc chuyện> hoặc yêu cầu làm một tập mới.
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

Sơ đồ, bảng cổng và quyền sở hữu file: `docs/03-dan-nhac.md`. Agent con không gọi được agent khác: bạn giao việc song song theo kế hoạch của `hk-lead`/`sn-lead`. Mỗi prompt giao việc phải tự đủ: `<slug>`, file vào/ra, tiêu chí xong.

## 2. Tiền kỳ (đội Haiku)
1. `hk-lead` lượt 1 → `plan-tienky.md`.
2. Song song: `hk-lore`, `hk-trend`, `hk-assets` (nếu cần SFX ngoài). Rồi `hk-factcheck`.
3. `hk-lead` lượt 2 → `01-research.md`.
**Cổng 1**: ≥ 3 nguồn có link; chi tiết cốt lõi (quy tắc, cái giá, tạo hình) có độ tin "mạnh" hoặc kể dạng "legend says"; không chủ đề tránh. Thiếu → giao lại đúng người.

## 3. Kịch bản (Haiku phác, Opus mài)
`hk-script` → `script-draft.md`; `hk-shot` → `shots-draft.md`; `lead-story` → `critique-story.md` + bản cuối `script.md` + `hooks.md`; `lead-retention` lượt kịch bản.
**Cổng 2** (Boss tự đọc toàn bộ, ghi `review.md`): docs/01 mục 5 + Cổng 2 bổ sung docs/11. Dưới 8 → trả `lead-story` (tối đa 3 vòng). Dừng ở đây nếu `--until script`.

## 4. Chuẩn bị sản xuất + âm thanh
Song song: `lead-art` → `art-direction.md`; `sn-lead` lượt 1 → `plan-sanxuat.md`; `sn-audio` → `audio/` + `mix-test.mp3` (−14 LUFS, không clip).
Kokoro offline là mặc định; edge-tts cần host `speech.platform.bing.com` (bị chặn thì đọc `read_documentation` topic `environment.network`).
**Cổng 2b**: gửi `mix-test.mp3` cho người dùng nghe. Dừng ở đây nếu `--until audio`.

## 5. Vẽ + dựng (đội Sonnet)
1. Song song `sn-rig` + `sn-set` → `lead-art` soi → **Cổng 2c** (Boss xem sheet).
2. `sn-motion` (sau sn-rig: cùng `rigs.js`).
3. `sn-qc` phụ đề → song song `sn-camera` + `sn-fx` → render nháp → `sn-qc` (`validate-myth.js` + soi khung) → sửa.
4. `sn-lead` lượt cuối: `build.sh` → `render.js --check` → `preview/<slug>.mp4`, sheet, `qc.md`.
**Cổng 3**: song song `lead-art` + `lead-retention` phản biện bản dựng → Boss xem mốc docs/01 mục 6 + docs/02. Lỗi nội dung → `lead-story`; lỗi hình/kỹ thuật → chủ file theo docs/03.

## 6. Chốt
Commit + push. Gửi `preview/<slug>.mp4` cho người dùng bằng SendUserFile. Báo (≤ 15 dòng): thời lượng, LUFS, số cảnh, điểm Cổng 2, điểm còn yếu, lệnh dựng lại. Ghi ngày đăng vào `_registry.md` khi người dùng đăng.

Báo người dùng một dòng sau mỗi cổng.
