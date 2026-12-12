# Phong cách tham chiếu B8: hoạt hình 2D vẽ nguyên tư thế (kiểu "Midas")

> **Trạng thái: THAM CHIẾU, chưa phải luật.** Chủ kênh thích kiểu vẽ này (2026-12-12). Tài liệu này ghi lại nó là gì và làm thế nào, để Boss quyết có áp dụng cho tập nào không. Chưa thay `docs/02` hay engine hiện có.

Nguồn: repo MIT [`kaomei/stickman-video-director`](https://github.com/kaomei/stickman-video-director), style B8 "Greek Mythology". Ảnh mẫu và giấy phép ở [`docs/reference/b8-style/`](reference/b8-style/) (xem `SOURCE.md` ở đó).

## 1. Phong cách trông như thế nào
Quan sát từ mẫu 20 s đã được tác giả duyệt (ảnh `midas-frames-sheet.jpg`, `character-style-board.jpg`):
- Hoạt hình 2D màu ấm, **viền nâu đậm dày**, mảng màu cel có bóng theo nhóm và chút vân cọ; ánh sáng có hướng (nắng xiên, bóng đổ).
- **Nhân vật có mặt biểu cảm**, tay tròn nhỏ, cổ tay hẹp; cùng một họ nét cho mọi nhân vật, nhưng mỗi người khác nhau về tóc, râu, áo, màu da.
- **Nền chi tiết, nhiều lớp** (gạch đá, cột, lá), phụ đề chữ có chân ở cuối khung.
- Cắt cảnh theo thông tin: toàn cảnh, cận tay chạm vật, cận mặt phản ứng, kết quả.

## 2. Làm bằng cách nào (rút từ tài liệu B8 của repo nguồn)
- **Vẽ nguyên tư thế (whole-cel), không ghép khớp bằng code.** Mỗi tư thế quan trọng là một hình vẽ hoàn chỉnh (đứng, với tay, cầm cốc, bàn tay + cẳng tay chạm vật). Code chỉ bố trí lớp, dịch chuyển, xoay nhẹ, đổi tư thế, nhịp camera. Tài liệu nguồn nói thẳng: tránh tay chân ghép khớp mặc định.
- **Phân lớp:** nhân vật, nền (xa, giữa, gần), đạo cụ là các lớp riêng; camera có đích và có điểm dừng, không "zoom ảnh tĩnh".
- **Sổ cảnh (shot ledger):** mỗi cảnh ghi nhìn gì, người xem biết thêm gì, ai chạm gì và kết quả, camera dừng khi nào. Xóa một chuyển động mà thông tin không đổi thì chuyển động đó chỉ là trang trí.
- **Duyệt trước khi hoạt hình:** bản vẽ bố cục từng cảnh → tư thế chính → đoạn thử ngắn → mới dựng cả phim.
- **Dọc 9:16 vẽ riêng**, không cắt từ ngang; chú ý tay trái/phải theo thân nhân vật, không phải theo khung hình.
- **Chi phí:** repo nguồn vẽ các tư thế bằng công cụ sinh ảnh AI (code chỉ dựng). Vẽ thuần Python để đạt chi tiết này rất tốn công (bản thử Nyx của ta ước đạt 40–50% chất lượng).

## 3. Điều cần cân nhắc
- Phong cách này **sáng và ấm**, hợp truyện giải thích, ít hợp mood kinh dị. Muốn dùng cho nội dung tối thì giữ họ nét (viền dày, cel, nhân vật biểu cảm) và đổi bảng màu, ánh sáng, nền.
- Mẫu nguồn là người que/hoạt hình vui, không có luật không-gore; mọi nội dung vẫn tuân luật của kênh.
- Ảnh và video mẫu là của tác giả repo nguồn (MIT, cần giữ ghi công); không coi là nhân vật của kênh.

## 4. Áp dụng cho Dark Myth
- Hiện luật `docs/02` giữ phong cách `horror-short` (flat-vector tối, khớp xương). Bản thử tranh khắc gỗ ở `episodes/_test-woodcut/` là hướng khác. B8 là hướng thứ ba, **chưa được chọn**.
- Nếu muốn thử: một đoạn 10 s "Nyx" vẽ nguyên tư thế (3–4 tư thế: đứng, tay nâng, tay dang) trong bảng màu tối, nhân vật biểu cảm theo họ nét B8, rồi so với bản tranh khắc gỗ và bản khớp xương.
- Việc thử giao `producer`; Boss duyệt qua mốc 2c (rig/hình mới).
