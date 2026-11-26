# QC kuchisake-onna (build cuối, audio Kokoro onyx/george)
- Thời lượng mp4: 67.27 s (audio mix-test.mp3 67.34 s) · 1080x1920 · 13.9 MB · LUFS tích hợp -14.0, LRA 4.0, peak -2.5 dBFS
- Số cảnh: **56** (vượt 45–50 Boss gợi ý: thêm 5 cảnh để không có shot nào > ~3 s; Boss quyết nếu muốn gộp). Cận mặt (cu/ecu/reaction): 29/56 = 52%. Không hai cảnh liền nhau cùng loại (make_timeline.js tự kiểm). Mỗi shot có push + pan.
- `render.js --check`: **180-RULE OK** (Kuchisake TRÁI, bé PHẢI). Không HP/ROUND/split-roll/VS/beam. validate.js (luật Battle Spin) không chạy theo yêu cầu.
- Rig: bỏ quầng đỏ quanh miệng khi mask<1 (glow mắt thu nhỏ còn ~12% khi tháo khẩu trang); variant 0 áo đỏ. Thêm `mother` variant 1 (bà, tóc bạc), action `walk` + `warn` cho mother.
- Cảnh mới (dựng bằng domain + shape prop, không sửa stage.js): `domain-dusk` (phố 1979, bảng tin có tờ báo), `domain-night` (4 đèn đường tắt từng cột, nhà sáng đèn ở xa), `domain-kitchen` (ấm, hồi tưởng + về nhà), `domain-kitchenC` (cùng bếp, xanh lạnh, đèn chập chờn).
- Build: `bash episodes/kuchisake-onna/build.sh` (đọc lại words.json + mix-test.mp3 mỗi lần; mốc cắt bám theo từ).

## Mốc Cổng 3 (khung trong preview/kuchisake-onna-sheet.jpg, 5x3)
| Mốc | t (s) |
|---|---|
| Hook: mặt nạ hạ, đường khâu, chữ "ANSWER WRONG. SHE KEEPS YOUR FACE." (ecu miệng → bé → low + kéo), glitch rewind 2.8 | 0.0-2.8 |
| 1979 + tờ báo (wide → insert → low bảng tin → bé đọc) | 3.0-8.5 |
| Nhóm trẻ về theo cô giáo, bé tách ra một mình | 8.5-13.1 |
| Lời bà (bếp ấm, flashback) | 14.0-18.7 |
| Cô xuất hiện từ sương + plate KUCHISAKE-ONNA | 18.7-22.0 |
| "Am I pretty?" (cu dutch 5) | 22.0 |
| Say no / yes: ecu mắt bé, tháo khẩu trang (unmask) | 23.5-28.3 |
| "Even now?" (ecu đường khâu, dutch 8, flash + shake) | 28.3 |
| Bé chạy / cô đã đứng ở góc phố (whip) | 32.0-35.1 |
| Đầu nghiêng 90 độ (low, dutch) + ecu mắt | 35.1-36.5 |
| Đèn đường tắt từng cột (4 cột, tint tối dần) | 37.6-39.0 |
| Kéo lộ ra, glint ecu | 40.4-41.8 |
| Cornered + flashback bà (bếp ấm 0.5 s) | 44.8-47.6 |
| Pomade x3 (ecu môi, cu, ecu mắt cô; slow 0.5 + crash-zoom) | 47.7-50.3 |
| Giật đầu (cu slow 0.4 + crash-zoom + flash + shake + impact) | 50.8-52.2 |
| Bé chạy về nhà (whip, đèn nhà bật) | 54.4-55.6 |
| Bếp ấm, mẹ nấu / "Safe" (ots) | 55.6-58.7 |
| Nhạc tắt, bếp xanh, mẹ quay (turn 58.8-60.1, low → cu mặt + khẩu trang + mắt đen, stinger 60.05) | 58.7-61.0 |
| Thì thầm "Am I pretty... now?" (ecu mắt đen push chậm → cu dutch) | 61.0-63.1 |
| CTA hiện trên ecu mặt mẹ (khẩu trang + mắt đen) | 63.1-67.3 |

## Lỗi còn lại / lưu ý
- Font Bebas Neue không cài được (apt không có) -> phụ đề dùng font dự phòng rộng hơn; đã hạ cỡ 92 -> 80 trong build.sh. Nên cài trên máy dựng cuối.
- Phụ đề hook (trùng UI slam) và phụ đề CTA (trùng UI) bị lọc trong build.sh; `captions_dyn.py` dời 27 phụ đề xuống y=1590 ở cu/ecu/low. Vài phụ đề dải giữa còn đè thân (không đè mặt), vd. 4.6 s "JAPAN 1979" trên người bé.
- Bé luôn cầm đèn pin (kể cả trong bếp/hồi tưởng; chùm sáng tắt nhưng thân đèn còn). Chấp nhận được hoặc thêm param `flash` cho rig kid.
- Cảnh cu bé lúc `cower` (44.8 s) hơi lệch khung do đầu nghiêng; chưa hoàn hảo.
- Chưa chạy lại hết khung ở scale đầy đủ ngoài các mốc trong sheet; chưa kiểm từng khung giữa các mốc.
- Không commit.

## Sửa sau Cổng 3 v1
- Cú lửng: mẹ `turn` 58.8-60.1 rồi cu/ecu mặt đeo khẩu trang + mắt đen suốt thì thầm; CTA nằm trên mặt mẹ (bỏ cảnh bé cuối).
- Mặt bé sợ: thêm param `fear` cho rig kid (đồng tử run, mày nhíu xiên, miệng méo rung) + action `fear`, `fear-talk`; dùng ở cower, Pomade, chạy, đối mặt.
- Phụ đề: gộp cụm lẻ ("GRANDMA'S WARNING CAME FIRST:", "AND SHE MAKES YOU MATCH"). Cu bé 44.8 s căn lại khung (vẫn hơi nghiêng vì pose cower).
- Chưa làm: hạ khẩu trang lộ khóe miệng khâu (Boss ghi "có thể").
