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

## Bổ sung từ web (2026-11-29)

Phương pháp: WebSearch + WebFetch trên trang vidIQ (channel stats), Nexlev, Feedspot, trang chính thức yokai.jp. Số lấy từ snapshot của tracker, không phải YouTube Studio. Mỗi số ghi ngày snapshot. "Chưa xác minh" là số không tra được hoặc số mâu thuẫn giữa các nguồn. Không suy ra số nào ngoài các trang đã mở.

Lưu ý: vidIQ và Nexlev không cho số Shorts/long riêng cho các kênh dưới đây. Tỉ lệ Shorts chỉ ghi khi trang có nói rõ.

### Kênh niche Dark Myth (B), 7 kênh có số

| Kênh | Sub | Tổng view | Số video | Tham gia | Upload gần nhất | Format / ghi chú |
|---|---|---|---|---|---|---|
| ParaHaunt (@ParaHauntYT) | 467K (Nexlev 27/11/2026); 458K (Nexlev 15/11) | 268.2M | 80 | 24/05/2025 | chưa xác minh (trang mâu thuẫn: 4.41 video/tháng vs ~0.9/tháng) | Hoạt hình sinh vật, urban legend, SCP. Trang ghi "Has Shorts: Yes", không có tỉ lệ. 30 ngày đến 27/11: +26K sub, 19.1M view |
| Urban Legends Animated | 179K (vidIQ 29/11/2026) | 16.3M | 438 | 14/09/2017 | 22/11/2026, "10 Best Urban Legends Horror Animated - New 11 - 2026" | Horror animated, phần lớn long-form. 3 video trong 28 ngày. Sub 169K (vidIQ 12/2024) → 179K: tăng chậm |
| Spooky Animation (@spookyanimation) | 439K (vidIQ 28/11/2026) | 18.2M | 45 | 10/03/2019 | 15/11/2026 | Ma dân gian tiếng Bengali. Ít video (~5.8/năm) nhưng top view cao. Không đổi sub 28 ngày |
| Mythology & Fiction Explained | 1.55M (vidIQ 29/11/2026) | 157.0M | 296 | 20/09/2017 | 16/10/2026 | Long-form, nhiều tiêu đề "Dark & Tragic". Không đăng 28 ngày trước snapshot |
| Mythology Explained (@mythologyexplained) | 220K (vidIQ 29/11/2026) | 22.2M | 241 | 07/02/2021 | 18/09/2026 | Long-form: Hy Lạp, Ai Cập, Địa ngục. Không đăng 28 ngày trước snapshot |
| Mysteries of Mythology (@mysteriesofmythology) | 209K (vidIQ 29/11); 205K (18/11) | 18.5M | 61 | 05/10/2023 | 3 video trong 28 ngày | Long-form. Sub tăng ~4K trong 10 ngày (ước, từ các snapshot vidIQ khác nhau). Host (Mr E) nói đã đổi từ AI narration sang giọng người và tranh vẽ thủ công, AI chỉ cho việc phụ trợ |
| Mythology - Folklore A-Z | 138K (vidIQ 28/11/2026, số làm tròn) | 12.0M | 406 | 02/04/2016 | 26/11/2026 (chuỗi Titan) | Long-form, dạng "Part N". Mô tả có "horror series, urban legends, occult lore" |
| Yours Mythically (@yoursmythically) | 303K (vidIQ 28/11/2026) | 148.0M | 395 | 26/05/2022 | 23/09/2026 | Long-form, ~7 video/tháng (tính từ tổng). Top video từ 2022 vẫn chiếm phần lớn view |

Ngoài bảng (số không xác minh được, không dùng để kết luận):
- Myth Stories - Animated Legends: 20.2K (Feedspot, không có ngày).
- Mythos The Historian: 68.2K (Feedspot, không có ngày).
- Mythical Factory: 20.2K (Feedspot, không có ngày).
- もののけ (Nhật): 563K (một kết quả tìm kiếm, ngày 02/11/2026). Chưa xác minh nội dung có phải yokai dạng Shorts.
- Yokai Igusa Hanakoto: nội dung tiếng Nhật, video dài trên 1 giờ, số liệu bị chặn đăng nhập. Chưa xác minh.
- Yo-kai Watch Official: khoảng 188K (trang thống kê bên thứ ba, không phải dark myth). Loại khỏi phân tích.
- hollnes animated (@hollnes2d): không tìm được qua tìm kiếm. Trang YouTube trả về không có số liệu. Số 19.2K từ vidIQ ở file gốc không kiểm chứng lại được. Chưa xác minh.
- Merrily Horror Animations: không xác minh số mới (FindAChannel: thêm 04/2021, cập nhật 03/2026). Số 113K trong file gốc chưa xác minh lại.
- Social Blade của ShortComic, Artemis Mythos và các kênh tương tự đòi đăng nhập. Chưa xác minh.
- Monstrum (PBS Digital Studios): đã ngừng, không có số mới.

### Mô thức tiêu đề (từ các top video có số liệu, khoảng 35 tiêu đề)

Các mẫu lặp:
- Số + danh sách + "[Animation]" hoặc "Explained": "6 Japanese Urban Legends [Animation]" (ParaHaunt, 1.6M view, khoảng 11 tháng trước), "6 Deep Sea Creatures [Animation]" (741K), "5 GODS so Powerful Even the GODS Feared Them - Greek Mythology Explained" (752K), "5 Monsters so Powerful Even the GODS & TITANS Feared Them - Greek Mythology Explained" (1.17M).
- "You Were Never Told" + "Dark & Tragic": "The History of Fairies | The Dark & Tragic Stories You Were Never Told" (1.23M), "Paradise Lost | The Story of Lucifer You Were Never Told" (4.05M).
- Sự thật/cấm kỵ: "TRUTH about Hades from Greek Mythology" (823K), "The FORBIDDEN Books Removed from Religion" (6.2K, đăng gần đây, không tiêu biểu).
- Series có số: "The Demons Of King Solomon: Testament of Solomon Complete ... | Demonology" (2.44M), "(Part 16)", "(Part 20)".
- Mega/Compilation + năm: "50+ Terrifying Horror Creatures Animated | Mega Compilation" (214K), "10 Best Urban Legends Horror Animated - New 11 - 2026" (cập nhật năm trong tiêu đề).
- Dạng "Chủ đề | phụ đề": "Vampires | Superstition, Horror, and Blood" (625K), "Sleepy Hollow | Mythology Behind ..." (Mythology Unleashed, video mới nhất 28/10/2026).

Từ khóa lặp nhiều nhất trong mẫu: Animated, Explained, Horror Stories, Urban Legends, Mythology, Creatures, Feared, Dark, Never Told, Truth, Compilation, Part N, Demonology, Terrifying.

Thumbnail và hook 3 giây: chưa xác minh. Các trang đã mở chỉ có chữ, không có ảnh hay transcript. Không đưa ra mô thức thumbnail hay hook nào. Cần mở video thật hoặc chạy `vidiq_video_transcript` khi có credit.

### Khoảng trống thị trường (sơ bộ, từ mẫu nhỏ)

- Phần lớn top video là sinh vật/IP (SCP, Trevor Henderson, Doctor Nowhere, Deep Sea) hoặc danh sách "sức mạnh" của thần. Trong mẫu này chưa thấy kênh nào kể một câu chuyện thần thoại gốc có luật và cái giá trong 60–120 giây. Đây là hướng cần kiểm chứng, không phải kết luận.
- Yokai/Nhật bằng tiếng Anh dạng Shorts: không tìm được kênh nào có số đáng tin. Tín hiệu: "6 Japanese Urban Legends" đạt 1.6M view ở ParaHaunt, cho thấy khán giả EN quan tâm chủ đề Nhật.
- Ma dân gian ngoài Âu-Mỹ: Spooky Animation (tiếng Bengali) đạt 2.9M view trên một video. Ngách này nằm ngoài tiếng Anh, ít đối thủ bản địa cạnh tranh trực tiếp với EN.
- Phần lớn kênh lớn đăng long-form. Chưa thấy kênh Shorts thần thoại đen tối lớn nào rõ ràng trong mẫu.

### Rủi ro

- ParaHaunt dùng SCP và IP của creator (Trevor Henderson, Doctor Nowhere). Dark Myth không nên bắt chước dạng này nếu không có giấy phép. Dùng thần thoại Public Domain (docs/09).
- Mysteries of Mythology: host chuyển từ AI narration sang giọng người. Đây là tín hiệu về phản ứng khán giả với nội dung AI, chưa đủ để kết luận.
- Số liệu lệch giữa các snapshot (Mysteries of Mythology 205K–209K; ParaHaunt 458K–467K). Dùng khoảng, không dùng một con số.

### 5 bài học áp dụng ngay (cập nhật 2026-11-29)

1. Thử mẫu "N + chủ thể + [Animation]" trên 2–3 video Dark Myth đầu tiên (ví dụ "6 Japanese Yokai ... [Animation]"), đo CTR và giữ chân 3 giây. Đây là mẫu có số liệu tốt nhất trong bảng (ParaHaunt 1.6M).
2. Dùng cụm "Dark & Tragic", "You Were Never Told", "Truth", "Forbidden" làm gợi ý, không sao chép công thức. Kiểm tra CTR bằng keyword khi có credit vidIQ.
3. Dạng "Part N" và "Testament" (Folklore A-Z, 2.44M view) cho thấy chuỗi tập giữ người xem. Lên kế hoạch 3 tập cùng một vùng thần thoại thay vì tập rời.
4. Tránh dựa vào IP người khác (SCP, Trevor Henderson). Mọi chuyện Dark Myth phải có nguồn Public Domain và ghi nguồn đầy đủ (docs/09).
5. Dùng Yours Mythically và Mythology & Fiction Explained làm mốc long-form, nhưng không lấy số của họ làm mục tiêu Shorts. Tỉ lệ Shorts của họ chưa xác minh.

Nguồn đã mở:
- vidIQ: [Mysteries of Mythology](https://vidiq.com/youtube-stats/channel/@mysteriesofmythology/about/), [Mythology Explained](https://vidiq.com/youtube-stats/channel/UCMNO5DyuBpWRlWwTjqaP6RQ), [Mythology Unleashed](https://vidiq.com/youtube-stats/channel/UCe47i2ioMTQeaUf96MY5sRQ), [Yours Mythically](https://vidiq.com/youtube-stats/channel/UC-bmkur852vEy6JuBHXlXDg), [Mythology - Folklore A-Z](https://vidiq.com/youtube-stats/channel/UCsz8Fs56FY_96oJ9JSEpmHQ), [Mythology & Fiction Explained](https://vidiq.com/youtube-stats/channel/UCH4Bz5Swatl5iHSuCT_Hlxg), [Urban Legends Animated](https://vidiq.com/youtube-stats/channel/UCTZcAMWLl2JeuFL_Z2RoGIg), [Spooky Animation](https://vidiq.com/youtube-stats/channel/UCwl1G2kRaVzTj8aaz3Yt9dg)
- Nexlev: [ParaHaunt](https://www.nexlev.io/youtube-stats/@parahauntyt)
- Feedspot: [20 Mythology YouTubers in 2026](https://videos.feedspot.com/mythology_youtube_channels/)
- Yokai.jp: [first YouTube Short](https://yokai.jp/en/updates/first-youtube-short) (ngày 21/08/2026, qua kết quả tìm kiếm, chưa mở trực tiếp)
- FindAChannel: [Merrily Horror Animations](https://www.findachannel.net/Channels/merrily-mary-vo/)

Không mở được: youtube.com/@hollnes2d (trang rỗng), vidIQ của kênh darkrealities7878 trên Social Blade (403). Hướng Battle Spin (A) không có bổ sung đáng kể trong lượt này, ngoài mẫu "5 X so Powerful Even the GODS Feared Them" của Mythology Explained, cần kiểm chứng riêng.
