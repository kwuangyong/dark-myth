# Thử nghiệm woodcut / paper-cutout (bản nháp 9 s)
Chạy lại: `python3 tools/woodcut/draw_assets.py` (vẽ assets, ~15 s) rồi `python3 tools/woodcut/compose.py` (render 270 khung + ffmpeg, ~70 s trên 4 core). Khung lẻ: `WC_FRAMES=20,150 python3 tools/woodcut/compose.py`.
Cách dựng: compositor Python riêng (PIL/numpy), không sửa engine tools/anim (rủi ro cho tập kuchisake-onna, engine JS không có sẵn loại mảnh ảnh + hatching).
Số mảnh: Nyx 10 (cloak, skirt_L/R, torso, 2x arm up/fore, head, crown) + eye_glow, 2 bàn tay người, 4 lớp nền. Pivot trong assets/parts.json.
Dựng: 12 pose/s stop-motion (jitter seed theo mảnh), camera mượt 30 fps, tro bụi, giấy cũ + hạt + vignette. Không âm thanh, bỏ phần (d).
## Điểm yếu
- Ảnh tham chiếu có chi tiết giải phẫu/khuôn mặt/vải rất dày; ở đây là hình khối đơn giản, tay Nyx và bàn tay người lốm đốm, thô.
- Nền quá rối/sáng, hatching đỏ gợn sóng giống vân hơn là khắc; vòm hang chưa ra vòm đá; sông chưa có hình khắc người/xương.
- Đầu/khăn hơi cứng, khớp vai lộ rìa khi giơ tay; chuyển động chỉ xoay mảnh, chưa có biến dạng.
- Bàn tay người chưa chụm rõ, kích thước/ngón thiếu thuyết phục; vương miện rơi theo tay chưa mượt.
## Ước lượng thêm 1 nhân vật
~8-10 mảnh, 3-5 giờ vẽ code + chỉnh (mỗi mảnh là danh sách đa giác + hatching); rig có sẵn, timeline 1-2 giờ.
## So với ảnh tham chiếu
Đạt: bảng màu, nét viền kem kiểu giấy cắt, bóng đổ, hatching, hạt gỗ. Chưa đạt: độ chi tiết/biểu cảm, nét khắc có hướng theo hình khối. Hiện ở mức ~40-50% độ "đã" của tham chiếu.
