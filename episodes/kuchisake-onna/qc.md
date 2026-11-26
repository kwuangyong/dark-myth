# QC kuchisake-onna (v3 Kenji, build cuối)
- Thời lượng 68.90 s · 1080x1920 · 30 fps · 24.5 MB · LUFS tích hợp -13.9 (mix-test.mp3, loudnorm 2 lượt)
- Số cảnh: 46 (cắt theo words.json, giữ thứ tự + loại shot của SHOT LIST 41 + vài cảnh tách). Cận mặt (cu/ecu) 23/46 = 50%. Không hai cảnh liền cùng loại. Mọi shot có push (1.16–1.4) + pan 64 px, ease soft mặc định, idle life bật, render `--blur 3`.
- `render.js --check`: **180-RULE OK** (Kuchisake TRÁI, Kenji PHẢI; cảnh `versus` 29.0 và 38.9).
- Phụ đề: captions_dyn.py (27 cụm dời xuống y=1590 ở cu/ecu/low); đo pixel thật bằng ffmpeg `subtitles` trên nền đen: 51 cụm, 0 cụm tràn (lề ≥ 20 px). Hook + CTA dùng chữ UI nên bỏ phụ đề.
- Sửa Cổng 2c: ô chỉ dùng dạng gập (umbrella 1) khi đi bộ; noren izakaya chỉ ở dải trên (y 0–250), không che mặt Kenji; ông chủ TRÁI, Kenji PHẢI.
- Sets: station-rain (bảng tin + báo thêm bằng shape prop, đồng hồ 23:57→23:58), underpass (lightsOut theo bước tiếng 42.44 / 43.19 / 43.79 / 45.98, đèn cuối chập chờn lại 46.5 để thấy kéo), izakaya, apartment-kitchen (cold 0→1 trong 61.25–62.4, trước khi vợ quay 62.4); phố đêm + chung cư sáng đèn bằng domain-night + shape (không có mưa).

## Mốc Cổng 3 (sheet: preview/kuchisake-onna-sheet.jpg, 6x3, nhãn = giây)
| Mốc | t (s) |
|---|---|
| Hook: ecu mặt, khẩu trang hạ, chữ slam; low + kéo 1.5; ecu mắt + rewind 2.6–3.0 | 0.0–3.0 |
| 1979 ga mưa (wide, Kenji nhỏ góc phải) / báo bảng tin 5.55 | 3.0–7.9 |
| Kenji cười | 10.1–12.2 |
| Kuchisake mờ nửa sau cột ga (lần 1) | 12.2–14.0 |
| Quán nhậu / lời dặn (xuyên noren) + ecu môi + Kenji nâng ly | 16.7–22.2 |
| Kuchisake mờ cuối hầm sau cột (lần 2) | 22.2–23.9 |
| Hiện rõ + plate KUCHISAKE-ONNA | 23.95–25.6 |
| "Am I pretty?" cu | 25.9 |
| Unmask (ecu dây khẩu trang 30.55, cu đường khâu 32.3) | 30.5–34.2 |
| "Even now?" | 33.0 |
| Kenji chạy / cô đã ở lối ra xa (versus, whip) | 36.5–40.5 |
| Đèn tắt từng bóng | 41.7–46.0 |
| POV, bóng cô tiến mỗi lần chớp (mờ, 4 bước) | 42.9–44.1 |
| Kéo lóe (ecu tip + glint) | 46.4–47.2 |
| Nhớ lời ông chủ (flash 3 khung 50.5) | 48.3–50.6 |
| Pomade x3 (cu, ecu môi, cu sát; hold 3 khung 54.05) | 50.6–54.17 |
| Flinch: ECU mặt Kuchisake, slow-mo 0.45 + crash-zoom, flash + shake | 54.17–55.2 |
| Kenji chạy ra mưa (whip, slow 0.7) | 55.9–57.4 |
| Về nhà: chung cư → cửa → bếp ấm | 57.4–60.5 |
| "Safe." nhạc tắt | 60.55 |
| Bếp xanh lạnh, dây khẩu trang sau tai | 61.55–62.4 |
| Vợ quay lại đeo khẩu trang, mắt đen, thì thầm | 62.4–65.0 |
| CTA trên mặt vợ, hold cuối (ecu 65.0, cu 66.9–68.9) | 65.78–68.9 |

## Lỗi còn lại
- Kuchisake mờ trong cảnh chạy ra mưa 55.9 (#34) không thấy trong khung (camera bám Kenji, cô ở hậu cảnh quá mờ/nhỏ).
- Cảnh ecu kéo 46.9 có mảng đỏ/đèn lồng nhỏ ở góc trên trái (chưa rõ nguồn, có thể áo cô + bokeh); khung 46.9 hơi tối.
- Kenji không có biểu cảm mỉm cười ở "Safe." (idle, `smile` bị ghi đè bởi action); Kenji đứng cạnh ghế thay vì ngồi (rig không có sit).
- Phố đêm trước chung cư không có mưa; thông báo "đi theo nhóm" nhòe nước chỉ là khối mờ; chưa có bóng cao phản chiếu trên đồng hồ.
- Font Bebas Neue chưa cài, phụ đề dùng font dự phòng (đã đo vừa khung).
- Lưu ý engine: `clipRect: null` không gỡ clip khi render tuần tự (chỉ lộ ra khi render thật); dùng hình chữ nhật cực lớn để hủy. Chưa commit.
