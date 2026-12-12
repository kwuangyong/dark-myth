# Thử nghiệm B8 "vẽ nguyên tư thế" cho Nyx (đoạn 10 s, không âm thanh)

Xuất: `b8pose-test.mp4` (h264, yuv420p, 1920x1080, 30 fps, 300 khung, 10.0 s; ffprobe đã kiểm), `frames/` (4 khung), `sheet.jpg`.
Nội dung: 0-3 s push-in vào Nyx; 3.0 s tay nâng, 4.6 s tay dang; 6.4 s chụm cầm viên đá đỏ; bàn tay người từ trái vào 6.0 s, chụm sừng trăng 7.4 s, giật vương miện 7.75 s, kéo ra khỏi khung bên trái ~9.4 s.

## Chạy lại (từ thư mục gốc repo)
```
python3 tools/b8pose/draw_poses.py     # 4 tư thế + vương miện + mắt + 2 bàn tay người -> episodes/_test-b8pose/assets/
python3 tools/b8pose/draw_bg.py        # nền 4 lớp (far / mid / floor khoá thế giới / near)
python3 tools/b8pose/compose.py        # render 300 khung + ffmpeg -> b8pose-test.mp4   (B8_FRAMES=0,120,238 để chỉ render vài khung; B8_PROCS=n)
python3 tools/b8pose/measure.py <nhãn> <lệnh...>   # đo thời gian/CPU/RAM (bọc quanh bất kỳ lệnh nào ở trên)
```
Khung tạm ghi ở `/tmp/claude-0/s/149726762177/scratchpad/b8frames` (đổi bằng env `B8_SCR`).
Mã: `tools/b8pose/cel.py` (bộ vẽ cel: tô nền + vân cọ + 2 tầng bóng theo nhóm + viền sáng ấm + viền dày đậm nhạt), `draw_poses.py`, `draw_bg.py`, `compose.py`. Không dùng AI/vidIQ; tự vẽ bằng PIL + numpy. Không tái dùng `tools/woodcut` (chỉ tham khảo cấu trúc compositor).

## Cách làm
- Mỗi tư thế là MỘT hình hoàn chỉnh (hàm vẽ riêng: tay áo, bàn tay, áo choàng khác hình), không ghép khớp. Đầu/khăn dùng chung một hàm nên mọi tư thế có đầu cùng vị trí; crossfade sạch.
- Vương miện và mắt phát sáng là lớp riêng (vương miện để bị lấy; mắt để nhấp nháy và đổi 3 kiểu: calm/narrow/wide, cộng sáng).
- Chuyển động: nhân vật 12 khung/giây (giật), camera 30 khung/giây mượt; mỗi lần đổi tư thế: nhún trước (anticipation), vọt, lò xo tắt dần (co giãn + xoay nhẹ + dịch dọc), crossfade 0,25 s (tư thế cũ giữ đặc, tư thế mới hiện dần đè lên); áo choàng và "cánh" dang đung đưa bằng biến dạng lưới (PIL MESH) cả hình; vương miện trễ nhịp khi người nhún; giật lùi khi bị lấy mất; camera crash-push + rung tắt dần lúc giật vương miện.
- Nền: far (p=0.28: vòm, cổng lửa, hồ dung nham), mid (p=0.58: cột, vòm sườn, sông dung nham, vách), floor (khoá thế giới, nền đá + bóng chạm đất), near (p=1.25: răng đá, mỏm đá tối góc) + tro bay. Ánh sáng từ phải-dưới (dung nham): viền sáng cam nằm cạnh phải/dưới mỗi mảng, bóng ở cạnh trái/trên.

## SỐ ĐO TÀI NGUYÊN (máy 4 nhân CPU, 16 GB RAM)
Số đo THẬT (đo bằng `tools/b8pose/measure.py`):
| Việc | Thời gian chạy (wall) | CPU-giây | RAM đỉnh |
|---|---|---|---|
| `draw_poses.py` (4 tư thế + vương miện + mắt + 2 tay) | 25,6 s (tư thế ~4,8-5,7 s mỗi cái, 1 nhân) | 26,0 | 439 MB (1 tiến trình) |
| `draw_bg.py` (4 lớp nền) | 7,8 s | 8,1 | 325 MB |
| `compose.py` render 300 khung + ffmpeg | 86,5 s = 0,29 s/khung (4 nhân) | 334,7 (≈ 1,1 CPU-giây/khung) | 1.639 MB cả nhóm tiến trình (4 worker + chính); tiến trình lớn nhất 623 MB |
- Số nhân dùng: 4 (Pool theo `os.cpu_count()`); việc vẽ tư thế chỉ dùng 1 nhân.
- Dung lượng assets PNG: 4,6 MB (16 tệp: 4 tư thế, vương miện, 3 mắt, 2 tay, 4 nền). Khung 1080p PNG tạm: ~3,3 MB/khung (nén thấp), ~1 GB cho 300 khung.
- mp4: 18,3 MB cho 10 s (crf 18, có hạt nhiễu phim làm phình bitrate; crf 23 ước còn khoảng 6-8 MB).

ƯỚC LƯỢNG (suy từ số đo trên, đánh dấu ước lượng):
- Video 8 phút = 14.400 khung. Render ≈ 14.400 x 0,29 s ≈ 70 phút trên 4 nhân (ước lượng, giả định mọi cảnh phức tạp tương đương; cảnh nhiều lớp/tay chồng có thể 1,5x). Nên đẩy khung thẳng vào ffmpeg qua pipe: lưu PNG hết sẽ cần ~47 GB (ước lượng).
- mp4 8 phút ≈ 880 MB ở crf 18 / hạt như hiện tại; ≈ 300-400 MB ở crf 23 (ước lượng).
- RAM: không tăng theo độ dài (mỗi khung độc lập), vẫn ~1,6 GB.
- Số tư thế cho 1 nhân vật mới: bản thử này dùng 4 tư thế + 2 bàn tay + 1 phụ kiện. Một nhân vật dùng được cho tập 55-70 s cần khoảng 8-12 tư thế (đứng, nâng, dang, chụm, chỉ, co người/giật lùi, quay lưng, nhìn nghiêng, 1-2 tư thế đặc thù tập) + 3-4 biểu cảm mặt + tay/cẳng tay cho từng thao tác chạm vật ≈ 12-18 hình (ước lượng).
- Giờ công vẽ: máy chạy mỗi tư thế ~5 s, nhưng công thật là thiết kế hình + chỉnh tay qua nhiều vòng nhìn-sửa. Bản này tôi viết mã vẽ 4 tư thế/vương miện/tay/nền trong vài chục vòng chỉnh; ước lượng 2-4 giờ người cho 1 tư thế đạt mức này (khi đã có thư viện `cel.py` và đầu/thân dùng chung), tức ~25-45 giờ cho 1 nhân vật mới 12 tư thế ở mức B8 thật sự đạt, cộng 3-4 giờ/nền mỗi bối cảnh (ước lượng, chưa có số đo giờ công thật).

## Nhận xét thẳng
So với mẫu Midas (B8 thật):
- Họ nét đạt khoảng 45-55%: viền dày nâu đen, mảng cel, bóng hai tầng, viền sáng ấm, bảng màu tối đã ra "hoạt hình có hồn" hơn hẳn vector phẳng. Nhưng mẫu Midas có chi tiết giải phẫu, nếp vải theo hình khối, tóc và râu có khối, mặt có biểu cảm thật. Nyx của ta là khối đơn giản: nếp áo là các vạch song song đều, đầu/khăn là hình bầu dục cứng, biểu cảm chỉ qua hai con mắt sáng + 3 kiểu mắt (khăn che mặt giúp che điểm yếu này, nhưng cũng là lý do ít cảm xúc).
- Bàn tay vẫn thô: ngón là viên nhộng, thiếu độ cong/khớp; bàn tay người "OK sign" đọc được là chụm nhưng không có ngón gập đẹp như hình tham chiếu; cẳng tay là cái ống dài (đúng kiểu Midas nhưng nét kém).
- Nền: nhiều lớp, có chiều sâu và ánh sáng hướng, nhưng vẫn là hình khối phẳng tô cel đơn giản; không có chi tiết (gạch, hoa văn, bóng cây) như nền Midas.
- Ghost/ảnh nối: crossfade 0,25 s vẫn lộ tay cũ-mới chồng nhau vài khung (có chủ ý, nhưng nhìn rõ ở khung 93-100).
So với bản khắc gỗ (`_test-woodcut`):
- B8-pose sáng rõ, dễ đọc, nhân vật có thể đóng kịch (tư thế nguyên khối + mắt đổi kiểu). Bản khắc gỗ có mood "cổ tranh" mạnh hơn nhưng tay/mảnh bị lốm đốm; B8-pose sạch hơn, ít thô hơn, ít "giấy cắt" hơn.
- Bù lại B8-pose ít mood kinh dị: tông cam đỏ sáng của hồ dung nham gần giống phim hoạt hình phiêu lưu hơn là thần thoại đen tối; cần hạ độ sáng nền thêm nếu chọn hướng này.
- Chi phí: mỗi nhân vật cần vẽ nhiều tư thế hơn nhiều so với rig ghép khớp hay khắc gỗ; đổi lại chuyển động dựa vào đổi hình nên tay chân không bị "gãy khớp".

## Điểm CHƯA đạt (nói thẳng)
1. Chưa đạt chất lượng Midas: ~45-55% (cùng mức ước 40-50% ghi ở docs/12). Chênh lệch nằm ở nếp vải/hình khối/tay/mặt, vì vẽ bằng đa giác code chứ không phải AI sinh ảnh hay tay người vẽ.
2. Nếp áo choàng đều tăm tắp (vạch song song), không theo khối cơ thể; áo dang "cánh dơi" trông hơi phẳng.
3. Đầu quay không được (chỉ một hướng nhìn thẳng); muốn nhìn nghiêng/quay lưng phải vẽ thêm tư thế mới.
4. Vương miện bay lơ lửng phía trên đầu (không đặt trên đầu hẳn), do tách riêng để lấy đi; có thể thấy khoảng hở.
5. Bàn tay người: kích thước (hơi lớn, màu hơi nhợt do ánh sáng/hạt), ngón thiếu độ gập; chụm "sừng trăng" đọc được nhưng chưa thật (không có ngón đè lên vật).
6. Nền chưa tối đủ cho "dark myth": đã giảm sáng (far x0,62, mid x0,78) nhưng cổng lửa và sông dung nham vẫn cam sáng.
7. Giật 12 fps + biến dạng lưới trông ổn nhưng chưa có "smear/giữa khung" cho cú giật vương miện; đang dùng rung camera thay thế.
8. Chưa có phụ đề, âm thanh (theo đề bài).
