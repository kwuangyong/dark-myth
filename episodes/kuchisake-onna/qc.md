# QC kuchisake-onna (v4: Edo + 1979 + Kenji, build cuối)
- Thời lượng 98.70 s · 1080x1920 · 30 fps · 31.9 MB (<40) · LUFS tích hợp -13.9 (mix-test.mp3 = preview/mix-v4.mp3, TP -2.8 dBFS, LRA 2.4) · render `--blur 3`.
- Số cảnh: 75 (65 trong SHOT LIST + cảnh tách theo lời + 6 flash 2-3 khung); cận mặt (cu/ecu) 37/75 = 49%; không hai cảnh liền cùng loại; mọi shot có push + pan.
- `render.js --check`: **180-RULE OK**. `validate.js`: 3 FAIL + 4 WARN, đều là kiểm tra luật Battle Spin (Split-Roll, VS, beam) — bỏ qua theo CLAUDE.md, chưa viết validate-myth.js.
- Phụ đề: make_captions (≤4 từ, ≤18 ký tự) + captions_dyn (44 cụm dời xuống dải thấp); build.sh tự ngắt 2 dòng 18 cụm quá rộng (đo bằng độ rộng font Inter Bold 80). Chưa chạy lại phép đo pixel thật như v3. Hook + CTA dùng chữ UI nên bỏ phụ đề.
- Âm thanh mới: lời dẫn Kokoro 60/40 speed 1.2 + deep (không đọc chú thích), chồng "Who will call you beautiful now?" (bm_lewis, trầm, reverb sảnh gỗ), Edo đêm (côn trùng, gió, đèn lồng kẽo kẹt, tiếng dao + bước chân), tiếng giấy báo, thì thầm trẻ em không rõ lời, ve sầu, rồi mưa/tàu/huỳnh quang như v3.
- Rig mới: `kuchisake` variant 2 (kimono Edo, búi tóc, không khẩu trang/đường khâu, mặt đẹp; `cover` = tay áo che miệng), `samurai` (chồng, mặt lạnh param `face`), `doctor` (tóc bóng `sheen`), `student` (nữ/nam, bóng). Set mới: edo-night, clinic, classroom-1979, gifu-street, schoolyard, school-gate (sheet: preview/rigs-sheet-v4.png, sets-sheet-v4.png). Không cảnh rạch, không máu.
- Sửa lỗi Cổng 3 v3: (1) ECU kéo đổi sang zoom 4.4 (mảng đỏ là vòng tay cầm kéo, nay ra ngoài khung); (2) CTA nền tối viền đỏ, chữ trắng; (3) Kuchisake rõ hơn khi Kenji chạy ra mưa (blur 1.2, scale 0.9, khung rộng); (4) "Safe." có cận Kenji thở phào (pose smile/mouth).

## Mốc Cổng 3 (sheet: preview/kuchisake-onna-sheet.jpg, 26 khung, nhãn = giây)
hook 0.8 · Edo đẹp 4.6/6.9 · chồng nguyền 9.2 · tay che miệng 10.6 · mặt chồng 12.9 · bác sĩ/pomade 17.5 · mũi nhăn 21.0 · báo 1979 26.9 · thì thầm 29.4 · lớp học 32.1 · nghỉ hè 35.0 · "never left" 36.9 · Kenji cười 41.0 · Kuchisake mờ ga 43.0 · quán 46.6 · Am I pretty 57.3 · Even now 62.9 · hầm đèn tắt 72.8 · kéo 75.8 · Pomade 80.1 · flinch 83.4 · Kenji ra mưa 85.4 · Safe 90.5 · vợ 94.2 · CTA 96.6.

## Lỗi còn lại
- Cảnh cu chồng (12.9 s): phụ đề "WHO WILL CALL" nằm sát cằm silhouette (không đè mắt/môi).
- Cận học sinh (29.4 s, 32.8 s) là bóng tối lớn, ít chi tiết; cận bác sĩ (19 s) tối.
- Cảnh insert tay che miệng (10.6 s) sát điểm whip nên mờ nhòe; tối ưu: dời 0.2 s.
- Kim nằm (clinic) lật khung dutch -84; chưa soi kỹ từng khung ở 0.6 s đầu cảnh nằm.
- Mưa không có ở phố đêm chung cư; tên "Gifu" cảnh phố chỉ là biển hiệu (薬/食堂/酒).
- Chưa nghe âm thanh thực (chỉ đo LUFS/đỉnh); Boss/người dùng nghe mix-v4.mp3.

# v5 (làm mượt + Pomade sạch + 4 lỗi nhỏ Cổng 3 v4)
- Bản cuối: preview/kuchisake-onna.mp4 98.71 s, 1080x1920, 30 fps, 31.2 MB, render `--blur 3` (khung crash/slow-mo kiểm tra: không nhân ảnh), 75 cảnh, 180-RULE OK. Mix: preview/mix-v5.mp3 −14.0 LUFS, LRA 2.2, TP −3.4 dBFS. Sheet: preview/kuchisake-onna-sheet.jpg. Bản nháp 540x960: preview/kuchisake-onna-draft.mp4.
- **Giật, số liệu (vị trí marker đầu theo khung, thế giới, rms phần > ~3 Hz)**: Kuchisake `twitch` 64.0–66.3 s: 22.9 px rms, tần số đỉnh 4.9 Hz, 61/69 khung gia tốc > 3 px → 3.9 px, 3/69 (v5). Kenji `freeze` 47.2–49.8 s: 2.48 → 1.65 px, 6 → 0 khung giật. Đoạn 62–70 s: 14.0 → 5.3 px (còn lại là jerk chủ ý + chạy/đi). Camera: hp-rms ≤ 0.3–1.5 px (cx, tần số ≤ 0.7 Hz), không phải nguồn giật. Nguồn: twitch 9 lần/s + rung 11 Hz (7 cue ≈ 15 s), run sợ 5–7 Hz × zoom ECU 3–4, `shake` random mỗi khung, `talk` tay/mày theo biên độ thô, rung tay 1.5 (nhiều shot 2–5), blend 0.2 s. `life` idle (0.26 Hz, ±2.2 px) KHÔNG phải nguồn.
- **Sửa engine**: hand mặc định 0.4, chặn 1.2 (`handMax`); blend 0.35 s; `shake` = value-noise liên tục; `ampS` (talk); run sợ qua `shiv` ≤ 2 Hz biên độ ≤ 0.6 px; Kuchisake `twitch` gần như im (nghiêng đầu chậm mỗi 2.2 s), `jerk` chỉ 3 chỗ: 63.8 s (sau "Even now"), 38.9 s (hiện ra), 82.7 s (flinch). README "Độ mượt v5". Hook debug `markerScreen`/`camAt`.
- Clip so sánh (62–70 s, 540x960, blur 1): preview/jitter-before.mp4 (engine + twitch cũ) / preview/jitter-after.mp4.
- **Pomade**: lỗi cũ: RMS −0.2 dBFS (clip vuông; `volume` ×2.9 rồi `alimiter` tự nâng mức) + vibrato 6.5 Hz + rubberband. Mới: Kokoro am_michael "Pomade."/"Pomade!"/"Pomade!!", resample +0/3.5/7%, nén nhẹ, vang hầm nhẹ, không vibrato; đỉnh −9.5/−5.8/−3.5 dBFS (0 mẫu > 0.89); RMS vùng tiếng −22.7/−20.4/−17.2 dB (rep 3 lớn hơn lời dẫn −18.1). `post_voice.py` limiter `level=disabled`. Giọng thì thầm vợ (`char_cache/wife_now.wav`) vẫn đỉnh 0 dBFS sau cache cũ: chưa kiểm clip.
- **4 lỗi nhỏ**: (1) 10.6 s bỏ whip, glint 0.4 → 0.1 s, insert dời khung sleeve; (2) 80.1 s Kenji fill 0.95, dx −60, dy 45: mặt trọn khung, mắt ≈ 1/3 trên; (3) rim doctor `#ffe8b0` 9 px, student `#e4d8ff` 8 px; (4) cận chồng 12.3 s phụ đề `cap:'top'`.
- Còn lại: validate.js FAIL luật Battle Spin (bỏ qua); chưa nghe âm thực; cận học sinh vẫn là bóng đen (đã thêm rim); chưa kiểm pixel phụ đề từng cụm.
