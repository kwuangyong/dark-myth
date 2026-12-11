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
| Nghiên cứu | **Haiku** đội `hk-*` | Lore ≥ 3 nguồn, góc ít ai biết, asset có giấy phép; đọc kết quả vidIQ Boss đưa để lọc chuyện |
| Sản xuất | **Haiku phác + Opus** `hk-script` → `lead-story` | 1 kịch bản gốc EN → bản VI (quiz + triple hook) là **bản chuyển thể**, không viết lại từ đầu |
| Sản xuất | **Sonnet** đội `sn-*` | Giọng, mix, rig, render; xuất nhiều tỉ lệ từ 1 timeline |
| Duyệt | **Opus** Boss | Cổng 0–3, quyết định chọn chuyện dựa trên số vidIQ, không theo cảm tính |

Lý do vidIQ ở tay Boss: tốn credit, kết quả cần phán đoán; agent con chỉ nhận bản tóm tắt.

## 2. Một chuyện → nhiều sản phẩm
Rig, lore, nhạc làm **một lần**, dùng cho Dark Myth (EN) và Battle Spin (EN). Content Factory (VI) là **repo riêng**, chỉ đồng bộ chuẩn hook/giọng, không gộp file.

## 3. Dark Myth: đầy đủ, chi tiết hơn (không phải bản dài)
- Giữ 9:16, ưu tiên bản đầy đủ 90–120 s đã duyệt ở docs/01; kịch bản có nguồn gốc, chi tiết lore cụ thể, nhiều cảnh/hình hơn (không cảnh lặp rig quá 3 lần liền).
- Chất lượng hình, âm thanh là tiêu chí Cổng 3, không chạy theo thời lượng.

## 4. Đồng bộ chuẩn hook với Content Factory (repo riêng)
- Giọng nam miền Bắc, tốc độ đọc và chuỗi âm thanh đã fix với Codex = **chuẩn khóa**; ghi vào `docs/05` mục VI, `sn-audio` không tự đổi.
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

## 6. Nhịp hằng ngày (dây chuyền lệch pha)
Mỗi ngày **đăng 1 video** (xen kẽ Dark Myth / Battle Spin), đồng thời 3 tập khác ở 3 công đoạn khác nhau:

| Khung | Ai | Việc | Ra |
|---|---|---|---|
| Sáng · 15 phút | Boss | Đọc số 24–48 h của video hôm qua (Studio; vidIQ khi có credit) → ghi `_registry.md`; chọn việc hôm nay | 1 dòng registry |
| Sáng | đội Haiku | Lore tập **N+3** (≥ 3 nguồn) | `research.md` → Cổng 1 |
| Sáng | `hk-script` + `lead-story` | Kịch bản tập **N+2** theo playbook: triple/quiz hook, re-hook 15–20 s, but/therefore, cú lửng | `script.md` → Cổng 2 |
| Trưa–chiều | đội Sonnet | Dựng tập **N+1** (giọng, mix −14 LUFS, render) | `out/final.mp4` → Cổng 3 |
| Tối | Boss | Đăng tập **N**: tiêu đề (2–3 phương án, chấm điểm), khung đầu làm thumbnail, mô tả + Related Video, ghim comment câu hỏi | video lên |

- Kho đệm: luôn giữ **2 tập đã qua Cổng 3** chưa đăng → ngày nào máy/dựng hỏng vẫn có video.
- Chủ nhật: không đăng; 3 `hk-story` song song → Cổng 0 chọn 6 chuyện tuần sau; Boss tổng kết tuần (tập thắng/thua, vì sao) và cập nhật luật.
- Dark Myth ~4/tuần, Battle Spin ~2/tuần (Battle Spin dùng lại rig đã có).
- Luật thử nghiệm: mỗi tuần chỉ đổi **1 biến** (kiểu hook, độ dài, giờ đăng) để biết cái gì có tác dụng.
- Content Factory (VI, repo riêng) chạy song song cùng nhịp, chỉ chia chuẩn hook/giọng.

## 7. Nghiên cứu playbook (xong 2026-11-29)
3 agent Haiku song song → `docs/research/playbook-1-marketing-tam-ly.md`, `playbook-2-thuat-toan-seo-thumbnail.md`, `playbook-3-hook-camera-chuyen-canh.md`. Boss duyệt rồi rút thành luật vào docs/01, docs/02.
