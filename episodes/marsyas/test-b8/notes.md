# Đoạn thử B8 tối, Marsyas 10 s (mốc 2c)
Chưa tự duyệt chất lượng; Boss duyệt.

## Cách làm
- `render.py` (pycairo, vector, vẽ trực tiếp mỗi khung ở 1080x1920) -> ffmpeg raw pipe -> `preview.mp4`. `build.sh` dựng lại và xuất `sheet.jpg`. Cần `pip install pycairo`. Render ~20 s.
- Nhân vật vẽ từng phần có viền nâu dày + bóng cel (một dải tối lệch theo hình). Pose là tham số (cánh sáo, vai/khuỷu IK, mày/mắt/miệng) nội suy bằng smootherstep, nên "khung nối" là tự có, không cần cross-dissolve. Có anticipation (hít/chùng xuống trước khi giơ sáo), recoil khi sợ, tay run.
- Nền 5 lớp: trời+mặt trời, đồi/cây, vách hang+vòm, foreground đá, cỏ động; parallax hệ số 0.18/0.4/0.7/1.0/1.18. Lá rơi, bụi, tóc/vải/tai/râu lay liên tục. Camera trôi chậm 0-7 s, push 7-10 s bằng smootherstep (z 1.36 -> 2.6). Bóng Apollo (lyre, vương miện tia sáng) hiện và kéo dài trên vách, vàng ấm dâng lên.
- Đo mượt: 300 khung, không khung nào đứng im (diff trung bình tối thiểu > 0.05), không bước nhảy bất thường sau fade-in (xem số ở báo cáo).

## Chất lượng so với Midas: ước ~45-55%
Đạt: bảng màu tối, viền dày, nền nhiều lớp, mặt biểu cảm, chuyển động mượt.
Yếu:
- Nhân vật còn "búp bê": tay hình capsule cứng, cơ thể phẳng, chân dê ngắn và ít lông; không có độ chi tiết/ánh sáng painterly như ảnh Midas (mẫu là AI-painted).
- Pose nâng sáo: hai cẳng tay chồng lên mặt/râu nên khó đọc; cần vẽ tay đẹp hơn.
- Nền vách là gạch phẳng, thiếu texture; bóng Apollo còn mờ ở khung cuối, nên tăng tương phản.
- Mới có 1 nhân vật, 1 góc máy; mặt chỉ nhìn thẳng (chưa có 3/4, profile).
## Ước thời gian cả tập 60 s theo cách này
~2-3 ngày công: thêm 2-3 nhân vật (Apollo, Athena...), 6-8 nền, ~25-35 cảnh đặt pose + timeline (~1-2 giờ/cảnh sau khi có bộ rig), render ~2 phút/10 s. Để lên ~80% Midas cần thêm hoạ tiết (texture, lông, ánh sáng) hoặc dùng ảnh AI làm nền/pose rồi chỉ animate tham số.
