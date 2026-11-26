# Format "Dark Myth": luật bắt buộc

Kênh Shorts/TikTok tiếng Anh, hoạt hình khớp xương 2D (engine `tools/anim`, phong cách vẽ giữ nguyên từ `horror-short`). Góc kể: **phần đáng sợ, ít người biết của thần thoại**, "the myth they didn't tell you". Cơ sở thị trường: `docs/research/myth-market-A.md`, `docs/research/myth-market-B.md`.

## 1. Thông số
- Dài **55–70 s** (bản ngắn) hoặc **90–120 s** (bản đầy đủ, có đoạn nguồn gốc — người dùng duyệt 2026-11-26), 9:16, ~1.7–2 s/cảnh. Lời dẫn ~2.5 từ/s: **150–180 từ** (ngắn) / **230–290 từ** (đầy đủ), tempo vừa, ngôi thứ ba, giọng trầm (docs/05).
- Cấm: ảnh tĩnh / slideshow, máu me, gore cận cảnh, nội dung tình dục. Kinh dị bằng không khí, bóng, âm thanh và lộ diện.
- Mỗi cảnh có chuyển động máy (push/pan/dutch) + chuyển động nhân vật. Không cảnh đứng im > 1 s.

## 2. Nhịp tập
| Mốc | Thời gian | Nội dung |
|---|---|---|
| Hook | 0–3 s | Khung đáng sợ nhất của chuyện (in medias res) + một câu hỏi/khẳng định gây sốc. Ví dụ: "She asks one question. Every answer kills you." |
| Nguồn gốc (bản đầy đủ) | sau hook, 20–25 s | "Legend says…": các bản gốc tích, ghi rõ giai thoại vs có nguồn. |
| Bối cảnh | 3–12 s | Tua ngược: ai, ở đâu, thời nào; nguồn gốc thần thoại (1 câu). |
| Xung đột | 12–35 s | Lời nguyền / tội lỗi / luật cấm được cài vào. **Cài quy tắc** sẽ được trả giá ở cuối. |
| Leo thang | 35–50 s | Hậu quả tăng dần, 2–3 nhịp, mỗi nhịp đáng sợ hơn. |
| Bước ngoặt | 50–60 s | Cái giá phải trả, dựa đúng quy tắc đã cài. Slow-mo + crash-zoom. |
| Cú lửng | 60–70 s | 3 nhịp: bình yên giả → nhạc tắt + dấu hiệu → lộ diện bằng hình + câu thì thầm ≤ 5 từ + CTA ("Would you answer? Comment."). |

## 3. Lore
- Chỉ nhân vật trong `docs/09-kho-nhan-vat.md` hoặc được Boss thêm vào: thần thoại / truyền thuyết **Public Domain**.
- ≥ 3 nguồn; mọi chi tiết cốt lõi phải có nguồn. Chi tiết sáng tạo ghi "(story)" trong kịch bản.
- **Tránh**: Wendigo và tín ngưỡng bản địa Bắc Mỹ còn sống; Slavic (nhạy cảm chính trị); creepypasta có tác giả (bản quyền).
- Tỉ lệ vùng: Nhật ~40% · Ai Cập + Lưỡng Hà ~30% · Hy Lạp + Bắc Âu ~30% (chỉ chuyện ít biết/đen tối; không Medusa, Loki, Ragnarök kể lại).

## 4. Âm thanh
- Chi tiết giọng, tempo, nhạc, phụ đề, tạo hình: `docs/02-hinh-giong-tempo.md`.
- Ambient drone + tim đập/gió, không trống chiến trận. Stinger tại hook, bước ngoặt và lộ diện. Nhạc tắt phụt trước câu thì thầm.
- Mix −14 LUFS. Phụ đề động, không đè mặt.

## 5. Bảng chấm kịch bản (Cổng 2, mỗi mục 0–2, đạt ≥ 8/10)
| Tiêu chí | 2 điểm khi |
|---|---|
| Hook | 0–3 s khung có thật trong chuyện + câu gây sốc; người lạ xem hiểu ngay có gì đáng sợ |
| Mạch lạc + tempo | 150–180 từ cho 55–70 s, câu liền ý có từ nối, mỗi câu ≤ 1 từ khóa `*...*` |
| Lore | ≥ 3 nguồn, chi tiết cốt lõi đúng nguồn, góc "ít ai biết" rõ ràng, sáng tạo ghi (story) |
| Phân cảnh | 30–40 cảnh, mọi cảnh có chuyển động máy, slow-mo + crash ở bước ngoặt, không slideshow |
| Kết + an toàn | Bước ngoặt trả giá đúng quy tắc đã cài; cú lửng 3 nhịp lộ diện bằng hình; không gore, không chủ đề tránh |

## 6. Cổng 3: mốc phải xem
Hook · khung bối cảnh · cảnh cài quy tắc · từng nhịp leo thang · bước ngoặt (slow-mo + crash) · lộ diện cú lửng · phụ đề không đè mặt · không ảnh tĩnh.

## 7. Thí điểm
3 tập đầu, mỗi vùng một tập: **Kuchisake-onna** (Nhật), **Apep** (Ai Cập), **Erysichthon** (Hy Lạp). Đăng cách nhau vài ngày, so tỉ lệ xem hết và view sau 7 ngày, ghi vào `episodes/_registry.md`, rồi dồn sức vào vùng thắng.
