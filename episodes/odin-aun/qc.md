# QC odin-aun (bản đầy đủ v1)
- Video: preview/odin-aun.mp4 100.5 s, 1080x1920, 30 fps CFR, 25.3 MB, render `--blur 3`. Mix: audio/mix-test.mp3 (-14.0 LUFS, loudnorm 2 lượt + limiter). Nháp cũ: preview/odin-aun-draft.mp4 (540x960).
- Cảnh: 68 (đúng SHOT LIST); cận mặt (cu/ecu/insert) 39/68 = 57%; mọi shot có push + pan (pull-out ở #60). `render.js --check`: 180-RULE OK (không dùng versus); validate.js (Battle Spin) bỏ qua.
- Âm thanh: giọng 60% am_onyx + 40% bm_george (deep), nghỉ ~0.33 s; Odin 3 lớp trầm vang + vang. 9 tiếng gõ (cues.json "knocks"): 30.3 · 41.5 · 43.1 · 44.8 · 47.2 · 49.2 · 52.9 · 59.4 · 63.6 s, xong trước Egil (68.6 s); chữ SON I-IX đồng bộ. Stinger hook (0 s, 3.2 s), crash "no" (77.2 s), lộ diện (94.3 s). Nhạc tắt 0.3 s ở "Swedes" (74.6 s), nhạc yên bình gò mộ tắt phụt ở "crows" (85.1 s), drone tắt phụt 0.42 s trước thì thầm (91.8 s). Chưa nghe thực, chỉ đo LUFS/RMS.
- Rig mới (tools/anim/myth_rigs.js): aun v0-3, odin (mũ, một mắt xanh băng, 2 quạ), egil, folk (dân/tu sĩ/người hầu). Set mới (myth_sets.js): uppsala-hall (tracks sons/fire/torches/door/dim), yggdrasil, sacred-grove, battlefield, scriptorium, altar-yard, mounds (night/branches/hangM/swayK). Sheet: preview/rigs-sheet.png, sets-sheet.png. Bóng treo luôn xa, chỉ là dây + khối đen, không gore.
- Phụ đề: captions-dyn.ass (34 cụm chuyển xuống dải thấp ở cu/ecu/low), 11 cụm rộng ngắt 2 dòng, đã lược phụ đề trùng UI ở hook và CTA. Xem sheet: chữ nằm dưới mặt (đè râu/áo, không đè mắt-mũi-miệng); chưa đo pixel từng cụm.

## Mốc Cổng 3 (preview/odin-aun-sheet.jpg, 27 khung, nhãn giây)
Hook 0.5 · 2.0 · 3.2 | bối cảnh 4.7 · 26.5 | quy tắc 33.0 · 38.5 | leo thang theo từng tiếng gõ 30.6 · 41.7 · 45.0 · 47.5 · 49.4 · 53.0 · 59.5 · 63.7 | bước ngoặt slow-mo + crash 76.2 · 77.3 · 77.9 · 78.9 | cú lửng 81.8 · 85.5 · 89.2 · 91.9 · 92.6 · 94.0 · 95.6 · 99.5. Không ảnh tĩnh.

## Lỗi còn lại
- Đã sửa 8 lỗi: dây #5 (cuộn dây quanh cành), mười ngón #27 (hai bàn tay xòe), cốc #37 (ly có chân), sữa sừng (vệt sữa dày), Aun C đã nằm trên giường, cận #33 đã vào giữa, glint mắt nhỏ lại (x0.26), 9 bóng treo #65 thấy đủ 9 trên cành xa.
- Glint mắt ở cận Odin #24 (33 s) vẫn hơi lớn; dây #5 vẫn đơn giản (cuộn dây trên cành).
- Slow-mo #56 tối (tint đen 0.28 + crash): khung 77.3 s gần như đen, chủ ý nhưng Boss xem lại; chưa soi từng khung crash.
- Rig vẽ đơn giản: tay/chân cứng khi bế ghế, Aun D tay như que, quạ vai Odin chỉ là khối đen ở cận.
- Mốc từng từ 6 câu (legend, monk, carried, swedes, today, cta) là phân bổ theo âm tiết (lệch ≤ 0.2 s). Nhịp cắt bị nén ~8% so với kịch bản vì giọng ngắn hơn (100.5 s thay 107.4 s).
- Chưa nghe âm thực; Boss duyệt turnaround rig (preview/rigs-sheet.png).
