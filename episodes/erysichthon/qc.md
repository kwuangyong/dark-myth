# QC erysichthon (v1 build)
- Video: preview/erysichthon.mp4 63.10 s, 1080x1920, 30 fps, 15.6 MB, render `--blur 3`. Mix: audio/mix-test.mp3 (= preview/mix-test.mp3) -14.0 LUFS (loudnorm 2 pass).
- Cảnh: 41 (39 SHOT LIST + 2 cảnh thêm trong cửa sổ lời nguyền #9b/#9c vì câu nguyền dài 4 s). Cận mặt (cu/ecu/insert) 22/41 = 54%. Không hai cảnh liền cùng loại. Mọi shot có push + pan (pull-out ở #29, #35).
- `render.js --check`: 180-RULE OK (chỉ áp cho shot versus; không dùng versus). Vua luôn PHẢI, sồi/dryad/Demeter/Famine/con gái TRÁI (đặt tay trong timeline). validate.js (luật Battle Spin) bỏ qua.
- Giọng: Kokoro 60% am_onyx + 40% bm_george, speed 1.12 + preset deep, nghỉ 0.33 s (+nghỉ kịch tính trước "bled", "curse", "left", "Still hungry?"). Nymph = 3 lớp (chính, -7 bán cung, đôi cao) + vang. Famine thì thầm = nữ + lớp trầm, giảm 3 dB. Mốc từng từ: faster-whisper tiny.en (bản thay bằng phân bổ theo âm tiết khi lệch số từ: hook, legend, bone, left).
- Nhạc: drone + gió + tim đập tăng nhịp + stinger hook (0 s, 2.1 s), crash bước ngoặt (từ "arm"), lộ diện (57.25 s); tiếng chặt, rên cây, mưa lá, nghiến cỏ, bụng sôi, xu bạc, nhai khô, nến tắt, chim (bình yên giả). Nhạc tắt phụt tại 55.47 s, 0.4 s im, nhai trong gió, rồi thì thầm 57.50 s.
- Rig mới (tools/anim/myth_rigs.js): eryx G1/G2/G3, demeter, dryad, oread, daughter, famine, oak (sồi chảy dòng đỏ sẫm / chồi), chariot (xe rồng), beast (ngựa/chim/hươu bóng). Set (myth_sets.js): grove-dusk, banquet-hall, hall-wall, scythia, wheat-field, gate-house, market-dawn, stump-sun. Sheet: preview/rigs-sheet.png, sets-sheet.png. Người hầu/người mua dùng lại rig bóng `doctor`/`samurai`.
- Sửa engine nhỏ: rigs.js xuất mkFace/applyFace..., stage.js nạp HEADSZ/HEADOFF của myth, index.html nạp 2 file mới.
- Không gore: dòng đỏ sẫm trên vỏ sồi; tự ăn thân chỉ bằng bóng tường + âm thanh.

## Mốc Cổng 3 (preview/erysichthon-sheet.jpg, 20 khung: 0.4 · 1.5 · 3.2 · 4.2 · 10 · 14 · 17.3 · 21.3 · 26 · 30 · 33.3 · 38 · 39.3 · 46.7 crash · 47.3 · 51 · 54.7 · 58.7 · 61 · 62.3 s)

## Lỗi còn lại
- Chưa nghe âm thực (chỉ đo LUFS); rig vẽ đơn giản, tay/chân dryad+Famine hơi cứng, Famine mờ trong sương cuối (tint gloom).
- Dryad hiện nguyên áo đen dưới cổ (clipRect cắt thô); vết thương sồi giống quả táo đỏ ở cận.
- Mốc từng từ 4 câu là phân bổ theo âm tiết (lệch ≤ 0.2 s). Phụ đề chưa đo pixel từng cụm; 8 cụm quá rộng ngắt 2 dòng.
- Cảnh #31 crash/slow-mo, #32 bóng cắn tay chưa soi từng khung; bóng "cắn" chỉ là cánh tay giơ + hàm mở.
- Video dài hơn voice 1.8 s đuôi (hold CTA 3.7 s).
