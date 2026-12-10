# 00 · Brief: Apollo, the Plague God (Iliad 1)

**Vùng**: Hy Lạp (chuyện đen tối ít kể). **Slug**: `apollo-plague`. **Bản đầy đủ 90–120 s**, 230–290 từ, ~45–55 cảnh (~1.7–2 s/cảnh), 9:16.
**Lý do làm lại**: bản Antigravity bị chê (hook yếu, cảnh trống, tạo hình thô, không có quy tắc cài → trả giá, cú lửng khó hiểu, lạc sang chính trị Troy). Bản này giữ **cùng chuyện** (Iliad 1.8–100, 430–475) nhưng kể lại như phim kinh dị.

## Góc "ít ai biết" (scout xác minh nguồn)
- Thần **chữa lành** mở đầu dịch hạch bằng cách bắn **la và chó trước**, rồi mới tới người (Il. 1.50–52).
- Apollo "đến như màn đêm" (1.47), tiếng **cung bạc rền vang** trước khi thấy mũi tên (1.49).
- Danh hiệu **Smintheus** trong lời cầu nguyện (1.39): thường được giải là "Mouse-lord" (scholia/Strabo) → chuột + dịch hạch. Ghi rõ phần nào là Homer, phần nào là cách giải của người sau.
- Giàn thiêu cháy dày đặc không ngừng (1.52), chín ngày (1.53).

## Quy tắc sẽ trả giá (cài ở Xung đột)
Lời cầu của thầy tế **Chryses**: "Let the Danaans **pay for my tears with your arrows**" (1.42). Nước mắt = món nợ. Người chạm vào thầy tế của Apollo mắc nợ thần, và thần tính từng giọt.
(Chi tiết đi kèm: vòng nguyệt quế của Apollo trên gậy tế; vua từ chối quà chuộc và đuổi ông già đi.)

## Nhịp (bản đầy đủ)
- **Hook (0–3 s)**: ECU góc thấp: Apollo ngồi trên đồi tối, nụ cười không đổi, dây cung bạc căng ra; **tiếng rền kim loại** + chữ "THE GOD OF HEALING SHOOTS THE DOGS FIRST." (khung đầu = đáng sợ nhất, KHÔNG tiêu đề tĩnh, không cảnh thần sáng chói trước).
- **Nguồn gốc ("Legend says…", ~20–25 s)**: Homer, Iliad quyển 1; ông già Chryses cầm gậy tế quấn vòng của Apollo, đến trại Hy Lạp xin chuộc con gái; nhà vua cười, đuổi đi. Apollo: thần ánh sáng, âm nhạc, chữa lành, nhưng cũng là thần của **dịch bệnh** (cùng một bàn tay). Smintheus.
- **Bối cảnh (~10 s)**: bờ biển trại tàu thành Troy lúc chạng vạng; ông già đi một mình dọc bờ biển ầm ào.
- **Xung đột (~25 s)**: lời cầu nguyện, **cài quy tắc** "pay for my tears with your arrows". Một giọt nước mắt rơi xuống cát. Trên đỉnh Olympus, ánh sáng tắt đi.
- **Leo thang (3 nhịp, nhanh dần 2.0 → 1.2 s)**: (1) Tiếng cung bạc rền; **chó và la** gục trước. (2) Lính ho, da xám, **chuột** ở chân lều; thực thể hiện mờ ở hậu cảnh (người xem thấy trước nhân vật). (3) **Giàn thiêu cháy ngày thứ chín**, khói che mặt trời, không còn ai khóc.
- **Bước ngoặt**: nhà vua trả lại cô gái + bò lễ, và **chính Chryses cầu nguyện lần nữa**. Slow-mo + crash-zoom: giọt nước mắt thứ hai rơi, cung bạc im bặt. Cái giá trả đúng quy tắc: dịch chỉ dừng khi **nước mắt được đền**.
- **Cú lửng (3 nhịp)**: (1) bình yên giả: bờ biển bình minh, lính hát, nhạc ấm. (2) nhạc tắt phụt, không còn tiếng hát; trên đồi, cái bóng dài sai hướng. (3) lộ diện: **mặt Apollo, nụ cười, đồng tử trắng**, dây cung kéo hướng về phía người xem; thì thầm ≤ 5 từ: "*Someone is praying tonight.*" (4 từ). CTA: "Who would you pray against? Comment."

## Bỏ khỏi bản này (lỗi bản cũ)
Calchas, Achilles, hội đồng tướng, "Day 10" chính trị, "Light heals light". Agamemnon chỉ xuất hiện như "nhà vua" ở 3–4 cảnh. Không đi qua Troy War.

## Địa điểm + ánh sáng (tối đa 3)
1. Bờ biển lúc chạng vạng xanh lam (ông già cầu nguyện). 2. Trại tàu/lều: đỏ lửa giàn thiêu, khói. 3. Cú lửng: **cùng bờ biển ở bình minh vàng nhạt** → xanh lạnh khi lộ diện.

## Rig (kiểm `tools/anim/rigs.js`: chưa có Apollo)
- **Mới**: `apollo` (thần: khối vững, đối xứng, `rim` rõ, aura vàng–trắng 2–3 lớp; mặt tối: đồng tử trắng, nụ cười cố định, bóng dài sai hướng, cung bạc có `glint`; ở dạng "đêm" aura chuyển trắng bệnh + xanh độc). `chryses` (ông già, tóc trắng, gậy tế quấn vòng nguyệt quế, mong manh). `king` (Agamemnon, giáp đồng, áo choàng đỏ, mặt lạnh). `soldier` (lính dịch bệnh, da xám, ho; có thể biến thể rig người sẵn có).
- Hiệu ứng mới: `bowclang` (sóng rung theo âm thanh), `plaguefog`, `mice` (đàn chuột nhỏ, bóng), `pyre` (giàn thiêu + khói).
- Turnaround + 3 pose (Apollo: ngồi kéo cung, nụ cười cận, đứng đêm) → **Boss duyệt trước khi dựng**.
- Quy mô: Apollo cao khổng lồ trên đồi, người ~1/5 khung.

## An toàn
Không máu, không cảnh mũi tên đâm người: người ngã chỉ qua bóng/âm thanh/cú rũ xuống. Không thân thể cận cảnh. Chuột và chó chỉ là bóng/cú ngã, không gore.

## Thước đo Cổng 2 (ưu tiên sửa lỗi bản cũ)
Hook đúng khung đáng sợ nhất ở giây 0; quy tắc cài rõ → trả đúng; **không cảnh trống** (mọi shot có nhân vật/thực thể/fx + push/pan); ≥ 40% cận mặt; phụ đề không đứt câu, không đè mặt; tạo hình có aura/glint/mắt đúng docs/02 mục 2.
