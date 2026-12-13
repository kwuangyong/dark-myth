# 12 · Phong cách B8 "Greek Mythology" (từ skill `directing-stickman-videos`)

Nguồn: https://github.com/kaomei/stickman-video-director/tree/main/skills/directing-stickman-videos (đã đọc `b8-greek-mythology.md`, `b8-visual-quality-gates.md`, `cross-platform-code-animation.md`, `b6-b8-cross-platform-production.md`; chưa đọc kỹ `b8-approved-standard.md`, `b8-installed-workflow.md`). Tham khảo thị giác của B8: kênh @HeyHistorically.

Đây là luật **bổ sung** cho `docs/01`, `docs/02`, `docs/11`. Khi mâu thuẫn: nhịp kể và cổng nội dung theo `docs/01`/`11`; tạo hình, dàn cảnh, kiểm tra hình theo file này. Mục tiêu dùng: Shorts 55–70 s và bản YouTube long (xem `docs/research/playbook-9-...`).

## 1. Nhận diện hình (khóa nhân vật)
- Người là **stickman có mặt**: mặt oval trắng (hoặc ngà) có biểu cảm, tóc/râu tô khối, **áo chiton/tunic không tay dài tới gối**, **tay đen nét đơn 4–5 px**, **bàn tay là nắm tròn nhỏ không ngón**. Cấm tay áo rộng, bao tay to, cơ thể tả thực.
- Cả dàn nhân vật **một họ nét vẽ**; phân biệt nhau bằng màu da, tuổi, kiểu tóc/râu, phụ kiện, dáng, không phải bằng phong cách vẽ khác.
- Màu: khối cel đậm, sáng tối thành mảng rõ, ánh sáng có hướng, nét viền nâu sẫm; nền mềm nhưng không xám nhạt, không rực hơn nhân vật.
- **Cổng "tranh thủ nhân vật":** trước khi dựng, xếp mọi nhân vật mới cạnh bảng nhân vật chung để soi độ đồng nhất. Nhân vật mới phải qua kiểm tra này.
- Lưu ý khác biệt với repo này: engine `tools/anim` là rig SVG khớp xương. B8 gốc dùng **cel vẽ nguyên tư thế + code dàn lớp**, tránh tay "khớp máy". Khi dùng rig, giao `producer` thử xem tay/vai có đọc như tay stickman nét đơn không; nếu không, vẽ lại tư thế nguyên khối.

## 2. Dàn cảnh nhiều lớp
- Code **dàn lớp** (xa / giữa / người / gần che), không đẩy-kéo một ảnh phẳng. Mỗi lớp trượt theo phối cảnh với tốc độ khác nhau; lớp gần che rồi **rời đi để lộ nền đầy đủ phía sau**.
- Chân, bóng dưới chân, đồ vật được đỡ phải **bám cùng hệ tọa độ**: không trượt chân, không lơ lửng, nền cùng mặt phẳng không lệch tốc độ, không trôi sau khi máy đã dừng.
- Vượt cửa/cột/đá: lớp gần dọn nhanh, người tiến liên tục, nền xa mở dần; thứ tự che đổi khi người qua mặt phẳng, không đổi đột ngột theo giây.
- Dọn xong thì **dừng máy**: không trôi vô nghĩa sau lời thoại.

## 3. Cấu trúc 6 màn điện ảnh (áp cho cảnh trọng tâm, không bắt buộc cả tập)
1. Mở bằng thế giới trước mặt người (mây/xa lớn) → 2. Cận cánh tay/vật tiếp xúc → 3. Nửa người, nhìn/chớp mắt → 4. Qua cổng đồng bọc, đẩy xuyên cửa thật (không mờ chuyển) → 5. Phòng lạnh→ấm, hai người vai-qua-vai → 6. Kéo xa ra toàn cảnh nhỏ (ví dụ người bị xích trên vách đá). Đặc tính: đi bộ trên nền phẳng không bước kéo kéo (không "chân kéo kéo").

## 4. Kể chuyện bằng thông tin
- Mỗi lần cắt hoặc chạy máy **thêm đúng một thông tin nhìn thấy được**; hết thông tin thì dừng. Zoom đơn thuần không phải cảnh mới.
- Mỗi cảnh một mục tiêu nhìn chính. Quy tắc **không để chủ thể "đứng hình" quá 2,5 s** (cảnh dài chỉ được nếu có hành động, tiết lộ hoặc phản ứng thật).
- Mở bằng câu hỏi nhìn hiểu được; thân bài chạy theo nhân quả (tiên đoán → hành động → hậu quả); kết bằng **trả lời đúng câu hỏi mở đầu** rồi đứng yên cho kịp đọc, không kết bằng việc chỉ còn lời kể giải thích.
- Cú tiếp xúc quyết định (tay–vật–hậu quả) quay trong **một cảnh** thấy rõ tiếp xúc và thay đổi đầu tiên. Hiệu ứng lan sang chỗ khác: thấy nó đến nơi rồi mục tiêu mới đổi.
- Luật không bịa: không phép thuật vô căn cứ; cửa chưa mở thì vẫn đóng; mối đe dọa chưa lộ thì chưa hiện. Giữ đúng dữ kiện thần thoại có nguồn (Cổng 1).
- Nối với `docs/research/playbook-9`: mỗi cú thông tin mới chính là một "vòng mở/đóng".

## 5. Sổ từng cảnh (shot ledger)
Mỗi cảnh một dòng, với 30–40 cảnh của Short và toàn bộ cảnh của bản long, không chỉ vài giây đầu:
`in/out/lời` · `nhìn gì / thông tin mới` · `tài sản/trạng thái` · `chiều sâu/che` · `máy: điểm đầu-cuối, lý do, lúc dừng` · `bố cục theo tỉ lệ (9:16 riêng, 16:9 riêng)` · `trái/phải của thân người vs trái/phải màn hình` · `liên tục: ánh nhìn, hướng màn hình, vật thuộc ai` · `luật/tiếp xúc` · `âm/phụ đề`.
- Tỉ lệ 9:16 và 16:9 **thiết kế riêng**, không cắt giữa; toàn thân phải đủ đầu–chân, cận cảnh không lộ đáy nửa người.
- Ghi tay thuộc về bên nào của thân người, tay vào từ đâu, khuỷu hồi về đâu, nắm ở đâu.
- Cảnh không có tài sản (góc nhìn, hành động) thì ghi là thiếu hụt, không bịa để tăng số cảnh.

## 6. Quy trình kiểm duyệt (gắn vào cổng của `docs/03`)
1. **Bảng đề xuất đạo diễn (trước khi vẽ/dựng):** khóa kịch bản + giọng, bảng nhân vật, kiểm tra toàn bộ cảnh và tiếp xúc, khung tư thế then chốt. Boss duyệt bản đó rồi `producer` mới dựng. (Tương ứng chặn trước Cổng 3.)
2. **Tư thế then chốt** → **bản xem trước ~20 s** → render.
3. Khi duyệt ở Cổng 3, chấm riêng từng mục, không gộp "đạt chung":
   - Họ nét vẽ chung và nhân vật cạnh nhau.
   - Bố cục theo tỉ lệ.
   - Hướng tay/trái–phải thân người (xem khung then chốt và video thật).
   - Chuyển động không gian: chân/bóng, nền, đồ đỡ, không trôi.
   - Nhân quả đọc được (xem câm ở 1×): có đủ kích hoạt, thay đổi đầu, kết quả.
   - Cắt cảnh che mất tiếp xúc then chốt, mục tiêu phản ứng sớm, hoặc phải nhờ lời kể bù hình → **trả lại**.
4. Kiểm âm/phụ đề/nhạc có thật trong MP4 cuối (theo `docs/03`, `docs/05`). Không lấy "render xong" hoặc "file hợp lệ" thay cho đã xem hình; nếu không xem/nghe được thì ghi `pending`.
5. Chỉ sửa phạm vi bị ảnh hưởng, giữ phần đã duyệt.

## 7. Điều rút từ repo kia mà chưa áp dụng ngay
- Tập lệnh `scripts/autopilot.mjs`, bộ tài sản `assets/b8/olympian-pantheon-v1` (chân dung Zeus/Poseidon/Hades/Athena/Prometheus) và kiểm bằng chứng SHA-256 phụ thuộc vào pipeline ảnh qua API và render FFmpeg cục bộ. Không đủ cơ sở để nhập thẳng; nếu muốn dùng gói nhân vật đó làm tham chiếu hình cho tập thần Hy Lạp, cần kiểm giấy phép từng tệp trước (chưa kiểm).
- Skill gốc được viết chủ yếu cho phong cách "ấm vàng, hoạt hình vui"; Dark Myth cần giữ tông tối. Kết hợp: giữ **hình nhân vật + dàn lớp + luật nhân quả** của B8, nhưng đặt vào **bảng màu và ánh sáng tối** của `docs/02`.
