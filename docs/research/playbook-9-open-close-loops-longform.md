# Playbook 9: "Open & Close Loops" (video tham khảo IG DgwBNw0RkcV) → áp dụng cho YouTube long

Nguồn: https://www.instagram.com/p/DgwBNw0RkcV/ (phân tích bằng vidIQ, 54,6 s, ngày 2026-12-13). Lưu ý: đây là bản phân tích máy, chưa có người xem lại khung hình; số liệu cắt/giây là ước lượng.

## 1. Video này là gì
- Dạng: **fake podcast / skit hai người + motion graphics 2D**, chủ đề dạy làm content. Tự **chứng minh luận điểm bằng chính video** ("it worked on you too").
- Khung 9:16: nửa trên video người nói (card bo góc), nửa dưới nền trắng + nét vẽ đen–trắng, điểm nhấn **đỏ** (dấu hỏi, vòng lặp).
- Cắt 1–2 s/cut, luân phiên hai người (áo xanh hỏi / áo đỏ đáp). Camera tĩnh, cận trung.
- SFX đồng bộ từng icon (whoosh, pop, click, ting); nhạc lofi nhẹ; phụ đề từng từ, chữ đậm giữa khung, tương phản mạnh.

## 2. Cơ chế cốt lõi: chuỗi vòng lặp
Mỗi câu = **đóng vòng cũ + mở vòng mới**. Ví dụ trong video: anh trai mất tích → xe ở sân bay → vé một chiều đi Vegas → để cưới một cô gái. Người nghe liên tục "wait, what?".

Cấu trúc 54 s:
| Giây | Vai trò |
|---|---|
| 0–4 | Hook: câu hỏi nỗi đau + đáp án lạ ("Open and close loops") |
| 4–19 | Giải thích cơ chế (hỏi → đáp → câu hỏi mới) |
| 20–43 | Demo sống bằng một câu chuyện nhiều nút thắt |
| 44–49 | Tóm mô hình |
| 50–54 | Payoff tự chứng minh + CTA |

## 3. Nó khớp gì với Dark Myth sẵn có
Đây chính là cơ chế nhịp **hook → xung đột → leo thang → bước ngoặt → cú lửng** trong `docs/01` và luật hook/giữ chân ở `docs/11`. Giá trị mới là làm nó **tường minh và đo được**:
- Viết kịch bản dưới dạng **sổ vòng lặp** (loop ledger): mỗi câu ghi `đóng: <vòng nào>` / `mở: <vòng nào>`. Câu nào không mở vòng mới thì bị xem là đoạn chùng, cắt hoặc viết lại.
- Thần thoại hợp đặc biệt: lời tiên tri, lời thề, cái giá phải trả tự nhiên là vòng mở dài hạn.

## 4. Chuyển sang YouTube long (8–15 phút) — đề xuất
Short chỉ chạy một chuỗi vòng liên tục. Long phải **xếp tầng vòng**:
1. **Vòng chính (cả tập):** một câu hỏi lớn nêu ở 0:00–0:30, chỉ đóng ở cuối tập (ví dụ "cái giá của lời thề này là gì?").
2. **Vòng chương (mỗi 2–3 phút):** mỗi chương đóng một vòng trung và mở một vòng trung mới, kết chương bằng cú lửng nhỏ. Đây là chỗ giữ retention ở các điểm tụt (≈ phút 1, 3, 6).
3. **Vòng vi mô (mỗi câu, 5–10 s):** y như video tham khảo, đóng/mở liên tục.
4. **Lời hứa trả sau (forward reference):** "ở cuối tôi sẽ nói vì sao…" rồi phải trả thật.
5. **Payoff tự chứng minh:** ở cuối, quay lại vòng 0:00 để người xem nhận ra mình bị dẫn dắt (hợp với cú lửng của format).

Hình thức: giữ chất Dark Myth (SVG, tông tối, giọng trầm) thay vì fake podcast; mượn từ video này (a) điểm nhấn **một màu** (đỏ) cho vòng/dấu hỏi, (b) SFX khớp từng nét/icon, (c) phụ đề từng từ, (d) cắt 1–2 s ở đoạn leo thang, nhưng nới 3–6 s ở đoạn bối cảnh để long không mệt.

## 5. Việc nên làm tiếp (chờ Boss/người dùng chọn)
1. Thêm mục "sổ vòng lặp" vào mẫu `script.md` của `writer` và một dòng chấm ở Cổng 2 (tỉ lệ câu có mở vòng mới ≥ 90 %).
2. Chọn một tập Short đã làm (ví dụ `kuchisake-onna`) mở rộng thành bản long thử nghiệm để kiểm tầng vòng.
3. Giao `scout` lấy 3–5 kênh thần thoại/kinh dị long 8–15 phút làm mẫu (cấu trúc chương, retention) và `vidiq_video_watch` để teardown, rồi viết `docs/12-format-long.md`.
