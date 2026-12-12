# Họp chiến lược: Shorts engine vs video dài AI (góc Producer: kỹ thuật, thời gian, chi phí)

Ký hiệu: [ĐO] = số lấy từ tools/anim/README.md; [ƯỚC] = tôi suy ra, chưa đo; [KHÔNG CHẮC] = không có dữ liệu, không bịa số.
Tôi không thấy mô tả giá/credit của các tool vidIQ sinh video/ảnh/giọng/nhạc trong phiên này. Mọi chi phí AI bên dưới tính theo đơn vị (số clip, số lần sinh), không theo tiền.

## 1. Engine hiện tại cho video 10 phút
- [ĐO] ~90 ms/khung (4 lõi, scale 1); 100 s (3000 khung) ≈ 4,5–5 phút + ~1 phút encode. `--scale 0.5` ≈ 70 ms/khung.
- 10 phút = 600 s x 30 = 18.000 khung. 18.000 x 90 ms = 27 phút + encode ~6 phút ≈ **33–35 phút máy** [ƯỚC từ số đo]. Ghi chú: mặc định mới `--blur 3` lấy 3 mẫu/khung nên có thể chậm hơn số đo (README nói `--blur 1` nhanh gấp 3); nếu đúng thì có thể ~60–100 phút [KHÔNG CHẮC, chưa đo].
- Máy không phải nút thắt. Nút thắt là **công sáng tác timeline**: 90 s hiện cần SHOT LIST 30–40 cảnh, tức 10 phút ≈ 200–270 shot [ƯỚC]. Mỗi shot cần cue nhân vật, camera, fx, cắt theo từ.
- Giới hạn nội dung: engine chỉ có các rig đã làm (grim, vry, kid, cerberus, bec, apep, thor, kuchisake...) và vài scene (forest, grave, room, church, cabin, domain). Video dài 10 phút cần nhiều nhân vật và bối cảnh mới hơn: mỗi rig mới là việc thủ công + Boss duyệt turnaround [ƯỚC: 0,5–1 ngày/rig].
- Rủi ro lặp: docs/10 đã cấm cảnh lặp rig quá 3 lần liền. Ở 10 phút, rig/scene lặp gây mệt mắt.
- Giọng: Kokoro TTS 10 phút chạy được (chỉ tốn máy). Nhạc: nhạc tổng hợp bằng code, 10 phút cần nhiều biến thể để khỏi lặp.

## 2. Pipeline "hoàn toàn AI"
Bước: (1) kịch bản + shot list; (2) ảnh khóa nhân vật/phong cách; (3) sinh clip 4–8 s từ ảnh (image-to-video); (4) giọng; (5) nhạc/SFX; (6) ghép + phụ đề (ffmpeg, captions); (7) QC từng clip.
- Số clip cho 10 phút: 600 s / 4–8 s = **75–150 clip dùng được** (trung bình 6 s: 100 clip) [ƯỚC]. Cắt nhanh kiểu playbook (đổi cảnh mỗi 2–4 s) cần gần 150–250 clip hoặc cắt 1 clip thành 2–3 đoạn.
- Tỉ lệ bỏ: clip AI thường hỏng (tay, mặt trôi, chuyển động lạ) nên cần sinh lại; giả định 2–4 lần sinh/clip dùng được → **~200–600 lượt sinh** [ƯỚC, tỉ lệ này chưa đo trong hệ này]. Cộng ảnh khóa: mỗi cảnh 3–6 ảnh nháp.
- Credit/giá: [KHÔNG CHẮC] tool vidIQ nào có sinh video, độ dài/độ phân giải mỗi lượt, giá credit. Boss cần hỏi/đọc mô tả tool và chạy thử 3 clip để có giá thực trước khi quyết. Docs/10 cũng ghi vidIQ "tốn credit", Boss gọi trực tiếp, không giao agent con.
- Công cụ khả dụng cho phần còn lại: ghép/mix/phụ đề dùng được toàn bộ tools/ hiện có (narration.py, make_captions.py, loudnorm).
- Khung 9:16 hay 16:9: video dài thường 16:9; engine hiện cố định 1080x1920, nên bất kỳ bản dài nào cũng cần thêm layout 1920x1080 [ƯỚC: 1–2 ngày sửa stage/render, mọi scene dựng cho dọc].

## 3. Rủi ro kỹ thuật (xếp theo mức nặng)
1. **Nhất quán nhân vật**: mỗi clip AI sinh riêng, mặt/trang phục/tỉ lệ trôi. Cách giảm: ảnh tham chiếu cố định, image-to-video từ ảnh khóa, thiết kế nhân vật ít chi tiết (bóng, mắt sáng). Vẫn không bảo đảm; khả năng chấp nhận được cao hơn với cảnh bóng/sương/quái mơ hồ, thấp hơn với cận mặt người.
2. **Chi phí credit**: không đoán được trước, nhân với tỉ lệ sinh lại. Một tập hỏng có thể đốt hết ngân sách. Nên đặt trần credit/tập.
3. **Thời gian QC**: xem 100–250 clip, mỗi clip cần xem 1–3 lần: [ƯỚC] 2–4 giờ chỉ để QC/chọn clip, chưa kể sinh lại. Engine thì deterministic: sửa là chạy lại, không có "xổ số".
4. **Mất phong cách riêng**: flat-vector không viền (horror-short) là thứ phân biệt kênh. Clip AI thường ra phong cách mặc định/điện ảnh giả thực, dễ lẫn kênh AI hàng loạt. docs/11 có mục chống "inauthentic content" và playbook-8 nghiên cứu kênh kinh dị AI: đọc lại trước khi quyết. Rủi ro chính sách YouTube về nội dung lặp/sản xuất hàng loạt không phải việc của producer nhưng ảnh hưởng thật [KHÔNG CHẮC mức độ].
5. **Âm thanh-hình khớp**: engine cắt theo từ chính xác (`words.json`); clip AI độ dài cố định phải cắt theo lời, mất khớp-từ, mất cú "freeze/crash-zoom" tại bước ngoặt.
6. **Bản quyền/giấy phép đầu ra AI**: [KHÔNG CHẮC] điều khoản của từng tool; Boss phải kiểm tra.

## 4. Phương án lai
- Shorts: giữ nguyên engine (rig, hook, split-roll, cut theo từ). Không đụng.
- AI dùng cho: B-roll nền (bầu trời, rừng, sương, biển, phế tích) làm lớp nền bên dưới/ghép chuyển cảnh; cảnh rộng khó vẽ rig; texture; ảnh thumbnail. Tránh dùng AI cho cận mặt nhân vật chính.
- Video dài kiểu lai: ghép 3–5 Shorts đã làm (cùng chủ đề/thần thoại) thành "tuyển tập" 5–8 phút, thêm cầu nối bằng B-roll AI + lời dẫn. Dùng lại tài sản có sẵn: giờ công thấp nhất cho bản dài [ƯỚC].
- Thử nghiệm nhỏ trước khi cam kết: 1 tuần, 1 tập lai 3–4 phút (3 Shorts + 20–30 clip AI nền). Đo: giờ công thực, credit thực, tỉ lệ clip dùng được, số liệu xem.

## 5. Bảng so sánh (toàn bộ số giờ/chi phí là [ƯỚC], độ chính xác thấp)
| | Shorts-engine (hiện tại) | Long-engine (10 phút, engine) | Long-AI (10 phút) | Lai |
|---|---|---|---|---|
| Giờ công/tập (người + agent) | ~vài giờ, đã thành dây chuyền (1 video/ngày, docs/10) | ~3–6 ngày: 200–270 shot, rig/scene mới, layout 16:9 | ~1,5–3 ngày: 100–250 clip, sinh lại + QC 2–4 h | Shorts như cũ; bản dài tuyển tập ~1–2 ngày |
| Thời gian máy | ~6 phút/100 s | ~35 phút (có thể 60–100 nếu blur 3 chậm) | Chờ sinh clip (không rõ) | Như Shorts + ít clip AI |
| Chi phí tiền/credit | ~0 (máy sẵn có) | ~0 (máy), tốn công | KHÔNG CHẮC; đơn vị ~200–600 lượt sinh/tập | Thấp: ~20–60 lượt sinh/tập |
| Rủi ro | Thấp, đã kiểm chứng | Trung bình: lặp rig, công sức | Cao: nhất quán, credit, QC, giống kênh AI hàng loạt | Trung bình–thấp |
| Độ độc đáo | Cao (phong cách riêng) | Cao | Thấp–trung bình | Cao (giữ lõi) |

## Khuyến nghị
**Không đổi hẳn sang Long-AI. Chọn phương án Lai theo kiểu thử nghiệm**: giữ engine cho Shorts, làm 1 bản dài 3–5 phút ghép Shorts + B-roll AI, đo rồi mới mở rộng.

3 lý do:
1. Phong cách flat-vector riêng + dây chuyền engine là tài sản đã chạy (deterministic, ~0 chi phí biên); Long-AI đánh đổi nó lấy "xổ số" clip và rủi ro bị xếp chung kênh AI hàng loạt.
2. Chi phí credit và giờ QC của Long-AI không biết trước (tôi không có giá vidIQ); lai giới hạn phơi nhiễm ở 20–60 lượt sinh/tập nên sai thì rẻ.
3. Bản dài tuyển tập tận dụng rig/lore/giọng sẵn có, giờ công thấp nhất trong các phương án dài; thành bại đo được bằng dữ liệu thật trước khi cam kết.

Việc cần Boss làm để biến [KHÔNG CHẮC] thành số thật: đọc mô tả giá của tool sinh video vidIQ; chạy 3 clip thử cùng ảnh khóa nhân vật để đo tỉ lệ nhất quán; đo `--blur 3` ở 30 s đoạn để biết thời gian máy thật.
