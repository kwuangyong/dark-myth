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

---
# v2 (preview-v2.mp4, sheet-v2.jpg): 2 vòng lặp, render ~45 s/10 s
## v1 -> v2 đổi gì
- Viền: một độ dày đều (~4-5 px ở 1080, giảm theo zoom camera), thay cho 6-9 px lẫn lộn.
- Tay: cánh tay/cẳng tay thon (tapered), cổ tay hẹp; bàn tay tròn có 3 ngón + ngón cái; không còn capsule dày. Pose sáo: sáo hạ lệch sang phải miệng, cẳng tay đi phía dưới râu, mặt không bị che.
- Cel 3 tông (gốc / bóng / rim cam từ hoàng hôn bên trái) cho da, lông, vải, tóc; nếp vải ở khố và dây choàng chéo có trâm vàng; cơ ngực/bụng theo nhóm; tóc xoăn có mảng sáng, râu có sợi sáng/tối; sừng có khía.
- Chân dê dài hơn: đùi, gối, cổ chân ngược (hock), ống chân, móng guốc chẻ đôi, búi lông; bóng đổ dưới chân kéo sang phải (nắng bên trái).
- Mặt: mi mắt dày, mống mắt nâu + đồng tử + 2 highlight, má hồng, tai có lòng tai, mày dày hơn.
- Nền: vách gạch có mortar tối, mảng đá lốm đốm, vết nứt, rêu, sáng trên/tối dưới từng viên; hoàng hôn ấm bên trái; bóng lá 3 tầng lay chậm + vệt nắng xiên lên vách (mask theo vách); trời có mây mảng 3 tông; cột đá cận cảnh làm mờ nhẹ (blur 2.6) và cành lá/cỏ cận cảnh có rim.
- Chất liệu: noise vân tĩnh (soft-light) + hạt sáng tĩnh, cả khung.
- Apollo: bóng đặc hơn, viền vàng, vầng sáng sau lưng, đàn lia có dây, tia vương miện; Marsyas lùi (lean + trượt 30 px) ở 7-8 s.
- Giữ: ease-in-out, anticipation/recoil, khung nối bằng tham số, 5 lớp parallax, chuyển động phụ, 30 fps, 1080x1920, đúng 10 s, không gore. `build.sh` ra `preview-v2.mp4` + `sheet-v2.jpg` (12 khung, bỏ khung đen đầu).
## Chất lượng so với Midas (nói thật): ~60-65% (v1 ~50%)
Còn yếu: nhân vật vẫn kiểu rối khớp (tay hơi que, vai/ngực chưa liền khối, bàn tay nhỏ); tóc xoăn còn như bóng tròn; chân/guốc mảnh; mặt chỉ chính diện; gạch nền còn đều, ít "vẽ tay"; bóng Apollo hơi nặng nề, đàn lia ở mép khung; noise là noise số, chưa phải màu nước/brush thật; không có độ chuyển sắc painterly của ảnh AI mẫu.
## Ước thời gian cả tập 60 s (làm tay bằng code)
~3-4 ngày công (rig mới thêm khoảng 0,5-1 ngày/nhân vật, nền 6-8 cảnh ~1 ngày, đặt pose + timeline ~1-1,5 giờ/cảnh x 30 cảnh), render ~5 phút/60 s. Muốn >=80% Midas vẫn nên dùng ảnh AI cho nền/mặt rồi chỉ animate tham số.
