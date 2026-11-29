# Playbook 4 đối thủ (vidIQ) - PARTIAL

Ngày: 2026-11-29. Nguồn số liệu: vidIQ, công cụ `vidiq_channel_search` (1 lần, 5 credit). Trạng thái: CHƯA HOÀN THÀNH do hết credit.

## Tình trạng công cụ

- Số dư đầu phiên: 6 credit (gói còn 6/150, reset 2026-12-08).
- Đã dùng: 1 lần `vidiq_channel_search` (niche "animated mythology battle who would win", en, sort theo sub) = 5 credit. Còn 1 credit.
- Hai lần `vidiq_channel_search` khác (niche "mythology shorts", "dark folklore mythology horror stories") bị từ chối do thiếu credit, không bị trừ.
- Chưa có: `vidiq_channel_stats`, `vidiq_channel_videos`, `vidiq_outliers`, `vidiq_keyword_research`, `vidiq_video_transcript`, `vidiq_similar_channels`, `vidiq_youtube_search`. Mọi công cụ này tốn 5 credit.
- Hệ quả: không có bảng từ khóa, không có video outlier, không có transcript hook. Các mục đó để trống, không suy đoán.
- Để hoàn thành: nâng gói hoặc mua credit (cần khoảng 40-60 credit cho đủ 5-8 kênh mỗi niche, 10 từ khóa, 3 transcript), rồi chạy lại.

## Bảng đối thủ (từ 1 lần tìm kiếm, niche Battle Spin / myth battle)

Số liệu là snapshot của vidIQ (subs, lifetime avg views/video, số video 1 năm qua). Không có outlier score vì chưa gọi `vidiq_outliers`.

| Kênh | Sub | Video | Avg view/video | Format | Ghi chú liên quan |
|---|---|---|---|---|---|
| GODs' School (@godsschool) | 922k | 159 | ~702k | Shorts (41 short/năm) | Thần Hy Lạp, hoạt hình 2D. Đối thủ mạnh nhất của hướng Battle Spin (A) về mảng thần thoại, nhưng là series, không phải battle |
| Kcraft3D (@kcraft3d) | 272k | 331 | ~1.16M | Shorts (162 short/năm) | Có subniche "Mythology Retellings", 3D. Sub 1 năm +127%. Đối thủ đáng chú ý cho cả A và B |
| Future Tales (@futuretalesyt) | 212k | 118 | ~354k | Long (24 long/năm) | Battle recreation (game-style). Lượt xem 1 năm -68%, dấu hiệu bão hòa |
| hollnes animated (@hollnes2d) | 19.2k | 9 | ~647k | Long | Dark mythology, mythical creatures. Đang breakout (sub 30 ngày +7.9%, view 30 ngày +20%). Ứng viên học hỏi trực tiếp cho B (Dark Myth) |
| Merrily Horror Animations (@merrilyhorroranimations) | 113k | 156 | ~101k | Long | Horror + folklore, animated. Đăng cuối 2025-12-13, có thể đã ngừng |
| Shree Krishna Leela Toon Tv (@shreekrishnaleelatoontv) | 67.8k | 194 | ~145k | Long + Shorts | Thần thoại Ấn Độ, 2D. Tham khảo niche, khác khán giả chính |
| StickVerse (@smartiework) | 53.2k | 1 | ~3.8M | Shorts | "Who would win" stickman. Chỉ có 1 video, không đủ mẫu để kết luận |
| MAKE JOKE HORROR (@makejokehorror) | 7.4M | 106 | ~23.6M | Long | Animated horror comedy, không phải thần thoại. Chỉ tham khảo về quy mô |

Nhiễu, loại khỏi phân tích: WatchcarTV, happy TV, izumi.lyric, Elza Ana, im back (object shows), ERROR 100K, Trinetra 3D (AI, Hindi).

## Mô thức tiêu đề / hook / thumbnail thắng

Chưa đủ dữ liệu. Chưa có tiêu đề outlier, chưa có thumbnail, chưa có transcript. Không đưa ra mô thức nào ở đây.

## Từ khóa

Chưa có. Danh sách dự kiến cần kiểm tra khi có credit: "dark mythology", "japanese yokai", "greek myth horror", "god vs god", "mythology battle", "who would win mythology", "myth battle animation".

## Khoảng trống thị trường (sơ bộ, từ bảng kênh)

- Battle Spin (A): mảng "thần thoại hoạt hình battle" có kênh lớn (GODs' School, Kcraft3D) nhưng nhiều kênh đang đi xuống (Future Tales). Hướng "battle có luật, có lý do" chưa thấy kênh dẫn đầu rõ.
- Dark Myth (B): hollnes animated (19k sub, breakout) cho thấy khán giả "dark mythology" đang tìm kiếm. Mảng horror folklore có Merrily (113k) nhưng đăng đã thưa. Khoảng trống có thể là thần thoại Nhật/yokai dạng Shorts 9:16 chất lượng cao. Cần xác nhận bằng keyword và outlier.

## 5 bài học áp dụng ngay (mức sơ bộ, chưa có dữ liệu outlier)

1. Dark Myth nên theo dõi và phân tích hollnes animated (format long, dark mythology, đang breakout) trước khi chốt format Shorts.
2. Kcraft3D cho thấy Shorts thần thoại có thể đạt ~1M view trung bình khi đăng dày (162 short/năm). Tần suất đăng cao là một đòn bẩy cần kiểm chứng.
3. Future Tales giảm mạnh lượt xem 1 năm, nên tránh chỉ chạy battle recreation dựa trên clip phim có bản quyền.
4. Các kênh lớn thường dùng chuỗi ngắn (series) như GODs' School. Thử nghiệm chuỗi tập trong Dark Myth có thể giúp giữ người xem.
5. Trước khi chốt tiêu đề và thumbnail, cần một lượt `vidiq_outliers` và `vidiq_keyword_research` để có số liệu thật. Không chốt dựa trên bảng này.
