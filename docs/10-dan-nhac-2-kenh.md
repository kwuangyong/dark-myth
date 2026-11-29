# 10 · Dàn nhạc 2 kênh YouTube + Content Factory (bản đề xuất 2026-11-29)

Mục tiêu: 1 quy trình chung, 3 đầu ra, không loãng file.

| Đầu ra | Ngôn ngữ | Nền tảng | Format |
|---|---|---|---|
| **Battle Spin** | EN | YouTube kênh A | Đối đầu thần thoại (luật 180°, beam, Split-Roll) |
| **Dark Myth** | EN | YouTube kênh B | Kể chuyện đầy đủ, chi tiết, nhiều hình hơn (Shorts 9:16) |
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

## 2. Một chuyện → nhiều sản phẩm
Rig, lore, nhạc làm **một lần**, dùng cho Dark Myth (EN) và Battle Spin (EN). Content Factory (VI) là **repo riêng**, chỉ đồng bộ chuẩn hook/giọng, không gộp file.

## 3. Dark Myth: đầy đủ, chi tiết hơn (không phải bản dài)
- Giữ 9:16, ưu tiên bản đầy đủ 90–120 s đã duyệt ở docs/01; kịch bản có nguồn gốc, chi tiết lore cụ thể, nhiều cảnh/hình hơn (không cảnh lặp rig quá 3 lần liền).
- Chất lượng hình, âm thanh là tiêu chí Cổng 3, không chạy theo thời lượng.

## 4. Đồng bộ chuẩn hook với Content Factory (repo riêng)
- Giọng nam miền Bắc, tốc độ đọc và chuỗi âm thanh đã fix với Codex = **chuẩn khóa**; ghi vào `docs/05` mục VI, `producer` không tự đổi.
- Kịch bản VI: **Quiz hook** (0–2 s, câu hỏi chọn A/B) → **Triple hook**: (1) context, (2) lean — nghiêng về một đáp án, (3) snapback — lật ngược. Rồi mới kể.
- Áp triple hook cho Dark Myth và Battle Spin (EN).

## 5. Gọn repo: không loãng file
**Một repo, ba format, chung engine.** Đề xuất cấu trúc:
```
docs/            luật chung (giọng, hình, dàn nhạc) — mỗi format 1 file luật duy nhất
  formats/dark-myth.md · battle-spin.md · factory-vi.md
tools/anim/      engine chung; luật Battle Spin tách thành validate-battle.js
episodes/<slug>/ MỘT thư mục cho mỗi nhân vật, chứa mọi đầu ra:
  00-brief.md  research.md  script.md (gồm hooks, tiêu đề)
  review.md    audio/  anim/  out/final.mp4
episodes/_registry.md  1 bảng: slug · format · nền tảng · số vidIQ 7 ngày
```
Quy tắc: gộp `01-research.md`+`02-assets.md` → `research.md`; gộp `hooks.md` vào `script.md`; `preview/` và bản nháp không commit (thêm `.gitignore`), chỉ commit bản render cuối.
Content Factory (VI) ở repo riêng: chỉ chép chuẩn hook/giọng sang, không chép engine.

## 6. Lịch tuần đề xuất
| Ngày | Việc |
|---|---|
| T2 | vidIQ quét + 3 `scout stories` song song → Cổng 0 (chọn 2 chuyện) |
| T3–T4 | scout lore + writer song song cho 2 chuyện → Cổng 1–2 |
| T5–T6 | producer dựng tuần tự: Dark Myth → Battle Spin → Cổng 3 |
| T7 | Đăng; Boss dùng vidIQ `score_title`/thumbnail trước khi đăng |
| +7 ngày | vidIQ analytics → ghi registry → điều chỉnh tỉ lệ vùng/format |
Nhịp mục tiêu: 2–3 Dark Myth mỗi tuần; Battle Spin 1–2 tập/tuần khi có rig sẵn.

## 7. Nghiên cứu playbook (đang chạy)
3 `scout` song song → `docs/research/playbook-1-marketing-tam-ly.md`, `playbook-2-thuat-toan-seo-thumbnail.md`, `playbook-3-hook-camera-chuyen-canh.md`. Boss duyệt rồi rút thành luật vào docs/01, docs/02.
