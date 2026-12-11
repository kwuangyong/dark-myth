# Art direction · zeus-metis (Lead Art, lượt 1: trước sản xuất)

Nguồn: `00-brief.md` (research chưa có phần tạo hình; khi `research/lore.md` có chi tiết trang phục/đạo cụ khác, theo lore và báo Lead Art). Phong cách: flat-vector không viền, khối + `rim`, như `rigs.js` (thor/kuchisake). Không lấy thiết kế phim/game (God of War, Disney Hercules), không dùng lại `buildThor`.

## 1. Bảng màu (khác hẳn Kuchisake: không xanh huỳnh quang, không đỏ áo, không mưa)
Chủ đạo cả tập: **vàng sét + cẩm thạch lam + chàm sao bạc**; đỏ than chỉ ở hang Cronus. Đỏ chỉ dùng cho từ khóa phụ đề.

| Địa điểm | Nền / trời | Khối chính | Bóng sâu | Ánh chính | Điểm nhấn |
|---|---|---|---|---|---|
| A. Hang Othrys / ngai Cronus | `#07050a` | đá `#2a1a18`, `#1a1214` | `#0b0708` | than `#c2340f` → `#ff5a1f`, lõi `#ff8a3d` | khói `#3a1e1a`; mắt Cronus `#ff3b12`; đá quấn tã vải `#8c7a62` |
| B. Điện Olympus đêm bão | trời `#0d1424`, mây `#1e2a40` / `#2c3a56` | cẩm thạch sáng `#8a96a8`, bóng `#4a5568` | `#1a2030` | sét lõi `#fff6d6`, quầng `#ffd45a` | gân cẩm thạch `#b8c2d2`; bụi/lá bay (không mưa) |
| C1. Olympus tiệc (ấm) | `#1a1210` | cẩm thạch ấm `#c9a27a`, `#8a6a4c` | `#2a1c14` | lửa vạc `#ffb347`, `#e0702a` | vàng cốc `#e8b84a`, nho/rượu `#4a1f3a` (không hồng) |
| C2. Olympus tiệc → lạnh (cú lửng) | `#0a0b1e` | cẩm thạch `#3b3f6a`, `#262a50` | `#10122a` | chàm `#3d3dbf` → lõi `#7d7bff` | sao bạc `#d8dcf0` dưới da áo Zeus |

- B là nhà chính (~60% thời lượng). Sét là **nguồn sáng thật**: mỗi tia sét = khung cẩm thạch bật `#fff6d6` 2–3 khung rồi về lam. Cột cẩm thạch làm vật chắn tiền cảnh (quay xuyên cột).
- C2 phải là **cùng điện C1**, cùng bố cục, chỉ đổi đèn: vạc tắt từng ngọn (0.15 s/ngọn), không flash.
- `sn-set`: set `othrys`, `olympus` (param `storm` 0..1, `bolt` sự kiện sét), `olympus-feast` (param `warm` 1→0, `brazier` tắt theo `lightsOut`). Tường cẩm thạch phẳng lớn ở `olympus` để in bóng Zeus (mục 3).

## 2. Rig (sn-rig, `rigs.js`; mỗi rig có sheet turnaround + 3 pose + **hàng thu nhỏ 1/4** trong `preview/zeus-metis-rigs-sheet.png`)
Chiều cao chuẩn: Zeus = Thor (~ −560 đỉnh đầu); Metis 0.95; Athena 0.92; Hephaestus 0.9; Cronus ×3.5 (áp đảo khung, Zeus 1/4–1/5 trong cảnh A).

### zeus
- Khối: thân **hình thang ngược** vai rất rộng (rộng vai ≈ 2.3 đầu), đầu nhỏ so với vai; râu + tóc trắng-xám **một khối lớn có răng cưa** đổ xuống ngực (đọc được ở 1/4 như "đầu sư tử"). Không mũ, không vương miện (tách khỏi hình Thor/vua cổ tích).
- Màu: da ô-liu `#c99a72` / `#9c6f4e`; tóc-râu `#e8e4dc` / `#a8a39a`; chiton kem `#e9e2cf` / `#b9b09a`; himation **tím-chàm** `#2e2357` / `#1c1640`, sáng `#4a3f86`, viền meander vàng `#d9a63a`. Tia sét cầm tay: zigzag 3 đoạn `#fff6d6` + quầng `#ffd45a`.
- Phân biệt Thor: không áo lam `#405686`, không tóc đỏ, không giáp; Zeus mặc vải rủ, chân trần/sandal.
- Tham số: `jaw` 0..1 bình thường, **1..2 = mở bất thường** (chỉ hợp lệ khi `sil` > 0.7); `sil` 0..1 (thân thành bóng `#0b0b14` + rim); `aura` (độ lớn) + `dark` 0..1 (vàng `#ffd45a`/`#fff3c4` → tím bệnh `#8a3cff`/`#4b1a7a`, 3 lớp); `belly` 0..1 (vệt chàm `#5b5cff` + chấm bạc `#d8dcf0` dưới chiton, nhịp như tim, không xuyên da thịt); `pain` 0..1 (hai tay lên thái dương, lông mày gập, vai co, run chậm `shiv`); `eyeWhite` 0..1 (mắt trắng dã, chỉ cuối tập); `smile` + `eyeCold` (cười miệng nhưng mắt không cười: lông mày phẳng, mí dưới căng); `bolt` 0/1 + `boltGlow`; `cup` (kylix vàng, cảnh tiệc); `talk`, `brow`, `look`, `hair`/`beard`/`cloak` (gió bão).
- Biểu cảm cần: oai (cằm nâng), lời ngọt giả (`smile`+`eyeCold`), sợ (sau lời tiên tri: mắt lệch đi, tay siết sét), đau (`pain`), gào, cười tiệc, khựng (tay đặt bụng).
- Action: `idle-regal` (thở, áo bay), `speak-sweet` (nghiêng người, tay mở), `grip-bolt`, `clutch-head`, `roar`, `toast`, `hand-belly`.

### zeus-shadow (bóng in tường, rig riêng hoặc layer của set B/C)
Bóng phẳng `#05050c` opacity 0.85 trên tường cẩm thạch, méo phối cảnh (cao 1.4×). Tham số riêng: `lag` (trễ 0–4 khung so với Zeus), `sjaw` (hàm bóng mở độc lập), `sEye` 0..1 (**một con mắt phụ nữ** mở trong bóng: mắt hạnh nhân, tròng bạc `#cfd8ff` của Metis, không glint lớn). Đây là công cụ "chỉ gợi" chính.

### metis
- Khối: dáng **cao mảnh, thẳng đứng như cột**, tóc dài thẳng tới gối thành một mảng đen-lam `#12162e` tách khỏi thân bằng khe hở; khăn choàng hình lưỡi liềm sau vai. Đọc ở 1/4: "cột + mảng tóc dài + chấm sao".
- Màu: da sáng `#e8cdb4` / `#c4a68e`; váy peplos **xanh đêm** `#1d2f5e` / `#13203f` (lam, khác tím của Zeus) lấm tấm sao bạc `#cfd8ff` (8–14 chấm, `twinkle`); mắt bạc `#cfd8ff` có tròng rõ.
- Tham số: `glow` (ánh bạc quanh cô, dùng lúc bị hút), `shift` 0..3 (người/nước/lửa/chim: rig mờ dần `alpha` + fx tương ứng do sn-fx; silhouette chim/sóng/ngọn lửa là shape đơn giản giữ màu sao bạc để khán giả biết vẫn là cô), `fear`, `plead`, `wary` (nghi ngờ lời ngọt: mắt liếc, cằm thu), `hair`, `talk`, `sil`.
- Biểu cảm: khôn ngoan bình thản (trước), nghi ngờ, sợ (không la hét, mắt mở to + lùi), giọng từ bên trong = không thấy cô, chỉ ánh chàm.
- Trang phục kín, không cảnh ôm/gần gũi; khoảng cách vợ chồng ≥ 1 vai trong mọi khung.

### cronus (≤ 6 cảnh, cảnh A)
- Khối: **tam giác gù** khổng lồ, vai lệch (bất đối xứng), tay dài quá gối, râu tua tam giác rách; lưỡi liềm (harpe) cong lớn là đường cong duy nhất sáng. Chủ yếu silhouette `#0b0708` + rim than `#c2340f` 10 px.
- Tham số: `jaw` (mở nuốt: bóng, không thấy bên trong), `eyeGlow` (mắt than, mắt trái to hơn), `retch` 0..1 (gập người, vai giật; các con bật ra là **5 bóng sáng vàng nhỏ** fx, không chất lỏng), `sickle`, `rage`. Đá quấn tã là prop riêng `stone-swaddle`.
- **Vần hình bắt buộc**: một khung Cronus-nuốt (bóng nghiêng, hàm mở, ánh sáng hút vào) phải có bố cục y hệt khung Zeus-nuốt ở cảnh B (sn-camera khóa cùng góc, cùng cỡ cảnh).

### athena
- Khối: mũ Corinth có **chóp lông dựng cao** (tam giác), khiên tròn lớn, giáo thẳng đứng: ba hình học (tam giác + tròn + thẳng) đọc được ở 1/4.
- Màu: giáp đồng `#b87333` / `#7a4a22`, sáng `#f0b070`; chóp lông chàm `#2b2a6b` (nối với mẹ); áo dưới giáp kem `#e9e2cf`; mắt xám bạc `#cfd8ff` (giống Metis).
- Tham số: `shout` (hét trận, miệng mở vuông, cằm nâng), `rise` 0..1 (bước ra khỏi vệt sáng, chân trước tiên chạm đất), `spear`, `shield`, `glow` (ánh vàng-trắng vệt sinh ra), `look`.
- Xuất hiện **trưởng thành, mặc giáp đủ**; không hình hài nhi, không thấy thân Zeus quanh cô.

### hephaestus (2–3 cảnh, chỉ silhouette)
- Khối: vai u lớn, cổ ngắn, tay cực to; chân phải hơi khuỳnh (đứng lệch); **rìu hai lưỡi (labrys)** là hình nhận diện, luôn giơ cao trên đầu thành hình "con bướm" rõ.
- `#0e0c10` + rim sét `#fff3c4` 8 px; lưỡi rìu có một đường sáng `#dfe6f0`. Tham số: `raise` 0..1, `swing` (chỉ tới đỉnh + mờ chuyển động, cắt trước khi chạm), `sil`=1 cố định. Nguồn ghi "some say" (có bản là Prometheus): không vẽ mặt, để mơ hồ.

## 3. "Chỉ gợi" mặt tối của Zeus trước 50 s
Hook 0–3 s được phép ECU hàm mở bất thường **ở dạng silhouette**. Từ 3 s đến 50 s, Zeus trên hình luôn là "vua oai", cái tối chỉ rỉ ra qua:
1. **Bóng trên tường làm khác người**: `lag` 2–3 khung khi ông quay đầu; một lần (gần cài quy tắc) bóng `sjaw` 0.3 trong khi Zeus ngậm miệng mỉm cười. Không nhấn, không SFX lớn.
2. **Aura**: `dark` ≤ 0.15 nền; mỗi tia sét lóe 1–2 khung `dark` 0.4 (tím chớp qua vàng). Sau 50 s tăng dần 0.3 → 0.7; cú lửng 1.0.
3. **Mắt**: cận lời ngọt dùng `eyeCold`; trong bóng hậu cảnh, mắt Zeus **không glint** (hốc tối) trong khi mắt Metis có ánh bạc.
4. **Vần hình với Cronus** (mục 2): khán giả tự nối "cha → con".
5. Âm đi trước hình: tiếng nuốt trầm/khí hút ngược, gõ kim loại trong sọ; hình chỉ đáp lại bằng `belly` nhấp nháy, không lộ.
Lộ hẳn (cú lửng): tiệc → lạnh, `hand-belly` + `belly` 1, ECU bóng tường `sEye` mở, `eyeWhite` 1 ở khung kết.

## 4. Cảnh nuốt và bổ đầu (không máu, không chi tiết)
- **Nuốt**: kể bằng **bóng trên tường** + ánh sáng. Metis ở `shift` cuối thu thành đốm sáng bạc; bóng Zeus `sjaw` 1.6; các vệt sáng bạc (fx `suck`, 12–20 vệt) chảy ngược vào miệng **bóng**, không vào miệng người. Cắt: cận tay Zeus khép lại / cận cổ họng không (không cảnh nuốt cơ thể). Hậu: điện tối đi một nấc, sao bạc trên váy rơi lả tả như tro rồi tắt.
- **Bổ đầu**: Zeus `pain` gục, góc thấp; Hephaestus silhouette giơ labrys trên nền sét → hold 2–3 khung → slow-mo xuống → **crash cut trắng** `#fff6d6` (0.12 s) **trước khi chạm**. Khung sau: **vết nứt sáng dọc trên bóng tường** (không trên thân Zeus), từ đó Athena bước ra. Cận Zeus sau đó: tay ôm đầu, tóc phủ, không vết thương. Cấm thấy đầu tách, sọ, máu, vết rìu.

## 5. Danh sách cấm (Lead Art sẽ trích khung kiểm ở lượt 3)
1. Quầng sáng hồng/đỏ quanh nhân vật đáng sợ (lỗi Kuchisake). Aura Zeus chỉ vàng → tím; nội suy qua trắng `#fff3c4` → lavender `#c8b8ff` → tím, **không** nội suy RGB thẳng (ra cam-hồng ở giữa).
2. Silhouette thành **khối đen vô nghĩa** (lỗi "quả trứng đen"): mọi silhouette phải có khe âm (tay tách thân, cổ thắt, đạo cụ nhô ra) + rim ≥ 8 px. Kiểm bằng hàng 1/4 trên sheet.
3. Cận mặt tối đen không chi tiết (lỗi học sinh/bác sĩ): cu/ecu luôn thấy mắt + 2 tông da + rim.
4. Glint/lóe che mặt ở khung chính: glint ≤ 0.1 s, không đè mắt; sét lóe không làm trắng mặt nhân vật đang nói.
5. Nhân vật đứng tạo dáng: mỗi cảnh một động từ (nói, siết, lùi, quay, ôm đầu, nâng cốc). Zeus không "đứng chống nạnh oai" quá 1 cảnh.
6. Máu, vết thương, nội tạng, cảnh thân thể vào miệng; Metis gợi cảm hoặc cảnh gần gũi.
7. Lặp tập trước: không mưa xiên, không đèn huỳnh quang xanh lá, không bảng màu đỏ-áo/tím-đêm của Kuchisake; không màu/khối Thor.
8. Hình Athena hài nhi; mặt Hephaestus; tia sét kiểu "chớp xanh điện" (sét tập này vàng-trắng).
9. Chữ giải thích trên hình (ngoài hook, tên một lần, CTA).
