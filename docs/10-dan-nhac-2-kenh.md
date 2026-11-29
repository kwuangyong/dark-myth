# 10 · Dàn nhạc 2 kênh YouTube + Content Factory (bản đề xuất 2026-11-29)

Mục tiêu: 1 quy trình chung, 3 đầu ra, không loãng file.

| Đầu ra | Ngôn ngữ | Nền tảng | Format |
|---|---|---|---|
| **Battle Spin** | EN | YouTube kênh A | Đối đầu thần thoại (luật 180°, beam, Split-Roll) |
| **Dark Myth** | EN | YouTube kênh B | Kể chuyện đầy đủ, chi tiết, dài hơn |
| **Content Factory** | VI | Facebook + TikTok | Quiz hook + triple hook, giọng nam miền Bắc |

## 1. Chia vai: Haiku tìm · Sonnet làm · Opus duyệt · vidIQ đo

| Tầng | Ai | Việc |
|---|---|---|
| Dữ liệu | **vidIQ** (Boss gọi trực tiếp, không giao agent con) | `outliers`, `keyword_research`, `trending_videos`, `similar_channels` trước Cổng 0; `score_title`, `generate_titles`, `score_thumbnail` trước khi đăng; `channel_analytics`, `video_stats`, `comment_insights` sau 7 ngày |
| Nghiên cứu | **Haiku** `scout` | Lore ≥ 3 nguồn, góc ít ai biết, asset có giấy phép; đọc kết quả vidIQ Boss đưa để lọc chuyện |
| Sản xuất | **Sonnet** `writer` | 1 kịch bản gốc EN → bản VI (quiz + triple hook) là **bản chuyển thể**, không viết lại từ đầu |
| Sản xuất | **Sonnet** `producer` | Giọng, mix, rig, render; xuất nhiều tỉ lệ từ 1 timeline |
| Duyệt | **Opus** Boss | Cổng 0–3, quyết định chọn chuyện dựa trên số vidIQ, không theo cảm tính |

Lý do vidIQ ở tay Boss: tốn credit, kết quả cần phán đoán; agent con chỉ nhận bản tóm tắt.

## 2. Một chuyện → ba sản phẩm ("cook once, serve 3")

```
Cổng 0 (vidIQ + scout stories) → chọn 1 nhân vật
  ├─ Dark Myth long (EN, 3–6 phút, 16:9) ← sản phẩm chính, chất lượng cao nhất
  │    ├─ Dark Myth Short (EN, 55–70 s, 9:16) cắt từ long, trỏ về long
  │    └─ Bản VI (FB/TikTok): cùng hình, lời mới quiz + triple hook
  └─ Battle Spin (EN): dùng lại rig nhân vật, ghép đối thủ
```

- Rig, lore, nhạc làm **một lần**, dùng 3 nơi → bù chi phí cho bản dài.
- Horror short view thấp ⇒ chuyển trọng tâm Dark Myth sang **bản dài 3–6 phút** (nhiều cảnh, nhiều hình, lore sâu). Short chỉ còn vai trò mồi.

## 3. Format Dark Myth bản dài (đề xuất sửa docs/01)
| Mốc | Thời lượng | Nội dung |
|---|---|---|
| Cold open | 0–15 s | Khung đáng sợ nhất + câu hỏi |
| Nguồn gốc | ~45 s | Các bản cổ, ghi nguồn |
| Chương 1–3 | mỗi ~60 s | Cài quy tắc → leo thang → trả giá; mỗi chương có hook nhỏ cuối chương |
| Cú lửng + CTA | ~20 s | Như cũ |
- ~400–800 từ, 90–150 cảnh, ~2–3 s/cảnh. Cổng 2 thêm tiêu chí: **giữ chân giữa video** (mỗi 45–60 s một câu hỏi mở).
- Cổng 3 thêm: retention ước lượng — không cảnh lặp rig quá 3 lần liền.

## 4. Đồng bộ Content Factory (VI) với bản fix hôm nay
- Giọng nam miền Bắc, tốc độ đọc và chuỗi âm thanh đã fix với Codex = **chuẩn khóa**; ghi vào `docs/05` mục VI, `producer` không tự đổi.
- Kịch bản VI: **Quiz hook** (0–2 s, câu hỏi chọn A/B) → **Triple hook**: (1) context, (2) lean — nghiêng về một đáp án, (3) snapback — lật ngược. Rồi mới kể.
- Áp triple hook ngược lại cho EN Short (nó hợp format ngắn), giữ cold open cho bản dài.

## 5. Gọn repo: không loãng file
**Một repo, ba format, chung engine.** Đề xuất cấu trúc:
```
docs/            luật chung (giọng, hình, dàn nhạc) — mỗi format 1 file luật duy nhất
  formats/dark-myth.md · battle-spin.md · factory-vi.md
tools/anim/      engine chung; luật Battle Spin tách thành validate-battle.js
episodes/<slug>/ MỘT thư mục cho mỗi nhân vật, chứa mọi đầu ra:
  00-brief.md  research.md  script.md (EN long + short + VI ở các mục)
  review.md    audio/  anim/  out/{long,short,vi,battle}.mp4
episodes/_registry.md  1 bảng: slug · format · nền tảng · số vidIQ 7 ngày
```
Quy tắc: gộp `01-research.md`+`02-assets.md` → `research.md`; gộp `hooks.md` vào `script.md`; `preview/` và bản nháp không commit (thêm `.gitignore`), chỉ commit bản render cuối.
Nếu repo `horror-short`/Battle Spin đang tách riêng: chuyển engine về một nơi (repo này) và để repo kia chỉ tham chiếu — tránh 2 bản engine lệch nhau.

## 6. Lịch tuần đề xuất
| Ngày | Việc |
|---|---|
| T2 | vidIQ quét + 3 `scout stories` song song → Cổng 0 (chọn 2 chuyện) |
| T3–T4 | scout lore + writer (EN long + VI) song song cho 2 chuyện → Cổng 1–2 |
| T5–T6 | producer dựng tuần tự: long → cắt short → bản VI → Cổng 3 |
| T7 | Đăng; Boss dùng vidIQ `score_title`/thumbnail trước khi đăng |
| +7 ngày | vidIQ analytics → ghi registry → điều chỉnh tỉ lệ vùng/format |
Nhịp mục tiêu: 1 long + 2–3 short EN + 2–3 clip VI mỗi tuần; Battle Spin 1–2 tập/tuần khi có rig sẵn.

## 7. Việc cần chốt trước khi triển khai
1. Duyệt chuyển Dark Myth sang bản dài 16:9 (3–6 phút) làm sản phẩm chính?
2. Content Factory VI nằm repo nào — gộp vào đây hay giữ riêng?
3. Kết nối kênh YouTube với vidIQ (`vidiq_connect_youtube_channel`) để Boss đọc analytics thật.
