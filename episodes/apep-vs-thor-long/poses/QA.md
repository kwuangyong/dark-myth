# Apep vs Thor · Ghi chú dựng hình

78 PNG RGB 3840 × 2160 gồm 32 ảnh Thor, 22 ảnh Apep, 7 ảnh bé (K02a và K02b là hai bước chạy), 4 ảnh xe, 2 tờ đạo cụ, 8 phông và 3 tiền cảnh. Nguồn tạo ở độ phân giải thấp hơn rồi căn và phóng lên khung 4K. Nên kiểm tra độ nét khi zoom cận.

## Kiểm tra và ghép lớp

- Đã kiểm tra kích thước, kiểu màu và SHA-256 từng ảnh. Không có tệp PNG trùng nội dung nhị phân. Trong manifest.csv, x và y tính từ góc trái trên, khung bao tính cả đạo cụ và tia sáng. Mô tả theo kịch bản.
- BG01–08 phủ kín màn hình. 70 ảnh còn lại dùng nền RGB (0,255,0). Tách đúng màu trước khi thu nhỏ hoặc làm mờ để tránh viền xanh. Chỉ FG01–03 chủ ý chạm biên.
- Thor ở phải nhìn trái, Apep ở trái hướng phải khi thấy đầu. Mốc chân thông thường y = 1836. T06, T11, T15 đang bay. T19, P17, P21 là cận cảnh. Cỡ hình thay đổi khi co người, giơ búa, có xe hoặc trải thân ngang. Khi chuyển động nên căn theo hông và chân trụ.
- H01 chia 2 × 2 tại x = 1920 và y = 1080. H02 chia ba cột rộng 1280 px, từ nguyên đến đứt dây rồi nứt. T32 có sẵn xe, K05 và T25 có sẵn bệ.

## Điểm cần lưu ý khi dựng

- T03–04, T10, T17, T20, T22–23, T26–29 có bàn tay thu nhỏ, ngón chồng nhau hoặc khuất sau cán búa, dây và găng. Không xác nhận được từng ngón ở mọi góc. Giữ trung cảnh khi đổi tay. T25 có găng ở tay cầm búa và tay trần chạm tượng, vị trí găng thay đổi khi nối T27.
- T10 có sẵn nhánh sét ở lòng bàn tay. T17 và T29 cũng có sét, tránh phủ trùng. T16 dùng vệt xanh thiên lam nhạt để giữ chi tiết khi tách nền. T19 có gân quanh mắt khá mờ.
- P08 có giọt nọc nhỏ, tránh mở rộng ngưỡng tách màu. P14 và P15 có chênh lệch đường vảy, có thể dùng khói khi chuyển. P13 là mô vảy riêng, BG07 là toàn cảnh.
- K02a thấy đế giày trái, K02b thấy đế phải. K05 có chi tiết trên vai rất nhỏ. G01 và G03 có dáng gần nhau, nên thêm nhịp nảy của xe ở G03.
