# Playbook 3 · Hook, giữ chân, camera, chuyển cảnh (scout, 2026-11-29)

> Boss lưu hộ từ báo cáo scout. Số liệu retention/watch time lấy từ blog bán công cụ: **chưa xác thực**. Câu mẫu hook chỉ để minh họa, phải đối chiếu nguồn lore trước khi dùng.

## 1. Mô hình hook
| Hook | Cách làm | Câu mẫu | Engine |
|---|---|---|---|
| Triple hook | context → lean → snapback (câu 3 lật ngược) | "Kronos ate his children. One escaped and hid the truth. The truth: he caused the feast." | câu 1 chữ + ECU · câu 2 `push` chậm · câu 3 `whip` + `flash` 0.1 s |
| Quiz hook | Câu hỏi người xem tự đoán; đáp ở câu 6–8 | "Which god was too dangerous to say his name?" | chữ câu hỏi giữ màn |
| Open loop | Hứa điều chỉ giải ở cuối (Zeigarnik; bằng chứng chủ yếu giai thoại) | "Stay for the part they tried to erase." | chữ hook làm cú lửng |
| In medias res | Mở giữa hành động, lùi bối cảnh sau 3–5 s | "The sword is already through his chest. Three hours earlier, he was laughing." | `ecu` + `shake` → `slow` |
| Pattern interrupt | Phá điều người xem đoán được, không chỉ tiếng lạ | — | `flash` + tắt phụt nhạc, im 0.3 s |

## 2. Giữ chân
- Re-hook mỗi 15–20 s (kinh nghiệm cộng đồng; kiểm bằng biểu đồ giữ chân trong Studio).
- **But / Therefore** (Parker & Stone): nối cảnh bằng "but"/"therefore", không "and then" → dùng kiểm SHOT LIST.
- Payoff: trả open loop ở cuối; cú lửng quay lại địa điểm cũ, ánh sáng khác (khớp docs/02 4b).
- Kết nối lại với đầu để kích xem lại (chưa có số đo độc lập).

## 3. Góc máy
| Kỹ thuật | Khi dùng | Engine 2D |
|---|---|---|
| Dutch 8–15° | Dị thường, mất thăng bằng | xoay camera trong `stage.js` |
| Low angle | Thực thể lớn | góc thấp + sương nền xa |
| POV | Leo thang, người xem thấy trước | camera gắn đầu nhân vật |
| Push-in | Căng dần | `push` 2–3% mỗi 3 s |
| Snap zoom | Jump-scare, đòn đánh | `push` + `shake` 0.1–0.15 s |
| Rack focus giả lập | Tiền cảnh/hậu cảnh | blur hậu cảnh, sáng tiền cảnh |
- Battle Spin: whip theo hướng đòn, dutch khi va chạm (đề xuất, chưa có nguồn).
- 9:16: mắt nhân vật ở 1/3 trên, chừa khoảng trên cho thực thể.

## 4. Chuyển cảnh
- **Match cut**: cùng hình/hành động nối hai cảnh (xương → vệ tinh, *2001*). Thần thoại: vật cũ thành vật mới.
- **Whip pan**: giấu cắt khi đổi địa điểm.
- **Smash cut**: bước ngoặt, cú lửng.
- **J-cut**: tiếng thực thể vang trước khi thấy nó. **L-cut**: tiếng gió kéo sang cảnh sau.
- Mask transition: chưa có nguồn; đề xuất vòng sáng = hồi tưởng, mờ đen = thời gian trôi.

## 5. Sound design tạo nhịp (đề xuất, không có nguồn mở tốt)
Stinger ở hook/bước ngoặt/lộ diện · tắt phụt nhạc 0.3 s trước câu thì thầm · tim đập nhanh dần theo nhịp cắt 2.0 → 1.6 → 1.2 s · sub drop đúng frame `flash` · J/L lệch 0.2–0.4 s.

## 6. Phụ đề động
Word-by-word khi lời chậm, có từ mạnh; tránh dày khi hình phức tạp. Engine: `make_captions.py` 4 từ/dòng, từ khóa đỏ; `captions_dyn.py` dời xuống thấp ở `cu`/`ecu`.

## Thư viện 20 kỹ thuật ưu tiên
1 Triple hook · 2 Quiz hook · 3 Open loop + payoff · 4 In medias res · 5 Pattern interrupt + tắt nhạc · 6 Re-hook 15–20 s · 7 But/Therefore · 8 Cú lửng về địa điểm cũ · 9 Dutch · 10 Low angle · 11 POV · 12 Push-in chậm · 13 Snap zoom + shake · 14 Rack focus giả lập · 15 Match cut · 16 Whip pan · 17 Smash cut · 18 J-cut · 19 L-cut · 20 Phụ đề word-by-word.

## Nguồn
- https://www.opus.pro/blog/youtube-shorts-hook-formulas · https://www.opus.pro/blog/the-science-of-hooks
- https://dev.to/bulkdl/hook-engineering-the-science-of-the-first-3-seconds-in-short-form-video-2026-2jp9
- https://www.socialmediaexaminer.com/youtube-shorts-hooks-and-curiosity-loops-that-explode-your-views/
- https://postiz.com/blog/how-to-write-viral-hooks-social-media-psychology
- https://hookpoint.com/blog/why-unfinished-business-haunts-your-brain-and-how-to-use-it
- https://perell.com/note/but-therefore-rule/ · https://thehustle.co/storytelling-secrets-netted-matt-stone-trey-parker-600-million
- https://www.masterclass.com/articles/how-to-use-j-cuts-and-l-cuts-in-video-editing (403, chỉ trích đoạn tìm kiếm) · https://vimeo.com/blog/post/guide-to-film-cuts
- https://en.wikipedia.org/wiki/Match_cut · https://nofilmschool.com/2001-space-odyssey-greatest-cut-in-movie-history · https://nofilmschool.com/essential-cuts-every-video-editor-needs-know · https://www.studiobinder.com/blog/match-cuts-types-of-cuts/
- https://www.adobe.com/creativecloud/video/production/cinematography/camera-shots-and-angles/dutch-angle-shot · https://www.videomaker.com/how-to/shooting/composition/what-is-the-low-angle-shot/ · https://fiveable.me/lists/camera-angles
- https://www.opus.pro/blog/best-caption-presets-styles-boost-retention · https://www.capcut.com/create/caption-timing-viewer-attention
- https://www.toonboom.com/?p=14408 (The Gate, 2D horror)

**Gap:** chưa có kênh 2D thần thoại đen tối làm ví dụ; chưa có nguồn sound design.
