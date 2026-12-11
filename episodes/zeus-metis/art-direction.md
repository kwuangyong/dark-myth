# QUYẾT ĐỊNH NGƯỜI DÙNG (2026-12-11, THẮNG mọi mục dưới): BẢN KẾT HỢP
- **(Sửa lần 2, người dùng: chỉ 0–15 s)** **0,0–15,5 s: BÌNH GỐM black-figure**: hook ("Zeus had one rule… So he ate his pregnant wife."), "Because he had seen it before", Cronus định số + nuốt con, Rhea đưa đá tã.
- **15,5–17,0 s: CHUYỂN** (trên "…and baby Zeus survived."): vết rạn lan từ chỗ bé Zeus trên dải tranh khắp thân bình → bình **vỡ tung** đúng 17,0 s (mảnh gốm bay về camera, flash, sub drop) — đứa bé thoát khỏi thế giới của cha.
- **17,0 s → hết: SVG flat-vector** (từ câu "Later, Apollodorus says, Metis…"). Cảnh Metis đưa thuốc cho Cronus dùng rig cronus SVG trong hang othrys.
- SVG flat-vector như cũ (mục "Lưu trữ v1" + rig/set hiện có trong engine), sửa các lỗi đã soi: Hephaestus không được là khối đen thuần (rim + chi tiết, rìu đồng một lưỡi rõ hình), mũ Athena kiểu Corinth/Attic có chóp lông bờm (không mũ phù thủy), giáp vàng; Zeus vai không tròn như bóng, trạng thái hàm mở phải có rim/chi tiết; mặt Metis bớt trơn; set: không để nửa dưới khung đen trống, olympus-storm có bức tường lớn để in bóng Zeus.
- Một mảnh gốm vỡ có thể tái xuất ở cú lửng (trên bàn tiệc) như vật nối hai thế giới (story).

# Art direction v2 · zeus-metis · TRANH BÌNH GỐM BLACK-FIGURE (Lead Art)

**Quyết định người dùng 2026-12-11**: thiết kế v1 (flat-vector horror-short, `preview/rigs-sheet.png`, `preview/sets-sheet.png`) bị bác cả 4 mặt (dáng búp bê giấy, mặt đơn giản, thiếu chất liệu, phong cách không hợp). Tập này **ngoại lệ có chủ ý** với docs/02 "giữ chất horror-short": toàn bộ hình là **tranh trên bình gốm Hy Lạp hình đen (Attic black-figure, ~550–520 TCN, lối Exekias/Amasis)**. Luật chống inauthentic docs/11 #20 càng ủng hộ: tạo hình, bảng màu, bối cảnh khác hẳn mọi tập trước. v1 lưu ở cuối file.

**Chuẩn hình bắt buộc bám (khung mẫu, Lead Art dựng):**
- `episodes/zeus-metis/style/style-a-zeus-metis-dien.png`: khung định vị (Zeus giơ sét, Metis đối diện, ô tranh trên bình).
- `episodes/zeus-metis/style/style-b-zeus-can-mat.png`: cận mặt Zeus nghiêng, râu tóc khắc.
- `episodes/zeus-metis/style/style-c-bong-nuot-binh-ran.png`: đầu-bóng khổng lồ hàm mở hút vệt bạc Metis, bình rạn qua đầu Zeus.
- Mã: `style/style-frame.html` (`?f=a|b|c`), chụp `node episodes/zeus-metis/style/shoot.js [a b c]`. Hàm `zeus()`, `metis()`, `bolt()`, `shadowHead()`, `meander()`, `palmLotusBand()`, `fracture()` và bước quấn trụ + ánh men là **bản tham chiếu** để sn-rig/sn-set port sang `rigs.js`/`sets.js` (không copy nguyên, nhưng tọa độ, tỉ lệ, màu phải khớp).

## 1. Quy ước black-figure (luật vẽ, không tùy hứng)
1. **Nền** = đất nung cam để trơn (không vẽ trời, không phối cảnh, không ánh sáng trong tranh). Không gian = một dải đất (ground line) + khoảng trống. Bối cảnh chỉ gợi bằng 1 vật (cột Doric, ngai, vạc) vẽ cùng lối đen.
2. **Hình** = bóng đen bóng phẳng (men đen). Mọi chi tiết bên trong là **nét khắc** lộ màu đất (`#d0844c`), mảnh, đều, đầu tròn. Không tô khối, không gradient trên người, không rim light, không đổ bóng.
3. **Màu thêm** chỉ hai: **đỏ tía** (dải buộc tóc, vạt áo, gấu, lá vòng, xen kẽ cánh palmette) và **trắng** (da nữ, chấm ba điểm trên vải, mắt nữ). Vàng **chỉ** cho sét (xem mục 6).
4. **Da phụ nữ TRẮNG**: Metis, Athena, Gaia (nếu có). Nét mặt nữ vẽ **đen mảnh** lên lớp trắng (không khắc). Mắt nữ = hạnh nhân hẹp + chấm đồng tử đen. Mắt nam = hạnh nhân **chính diện trên mặt nghiêng** + vòng tròng khắc + chấm.
5. **Mặt luôn nghiêng** (profile); thân có thể xoay 3/4 (vai rộng chính diện, hông và chân nghiêng). Không vẽ mặt chính diện, trừ Gorgon (không dùng tập này).
6. **Chữ khắc tên** (ΖΕΥΣ, ΜΕΤΙΣ, ΑΘΕΝΑ…) viết dọc cạnh đầu, nét men loãng: đúng lối gốm, thay cho plate tên. Mỗi nhân vật chỉ ghi tên một lần ở khung giới thiệu (docs/02 "tên một lần").
7. **Red-figure / đảo màu**: chỉ được dùng ở 2 khoảnh khắc: (a) **Athena ra đời** (bước ngoặt): khung đảo, nền đen, hình đất nung, như bình chuyển kỹ thuật; (b) **khung kết cú lửng** nếu cần nhấn "thế giới đã đổi chủ". Ngoài hai chỗ này, cấm đảo.

## 2. Tỉ lệ và dáng (gốm cổ, không búp bê giấy)
- Chiều cao 7 đầu (Zeus 7.0, Metis 6.8, Athena 6.6, Hephaestus 6.4 nhưng vai rộng hơn Zeus).
- **Nam**: vai rất rộng (≈ 1.6 đầu), ngực nở, **eo thắt** (≈ 0.85 đầu), mông-đùi khỏe, bắp chân căng rõ (đường cong bắp ở mặt sau ống chân), mắt cá khắc tròn, bàn chân dài phẳng. Tay khép chụm, ngón dài.
- **Nữ**: thân dạng **cột** (peplos ôm thẳng tới mắt cá, hơi nở hông), cổ dài, một tay nắm vạt váy trước eo, tay kia giơ lòng bàn tay (lời nói).
- **Mặt nghiêng**: trán dốc nối **sống mũi thẳng một đường**, mắt hạnh to, môi nhỏ, cằm nam ẩn trong râu.
- **Râu**: khối nhọn hình nêm chĩa xuống-trước, khắc **nét song song lượn hội tụ** về mũi râu (cận: 16–18 nét; toàn thân: 8). Ria rủ xuống, không cuộn lên (cuộn lên = mặt cười vui).
- **Tóc**: lọn dài sau lưng dạng **chuỗi hạt** (cận: đường dọc + vòng cung hạt; xa: đường dọc + gạch ngang), hàng **xoắn tròn** dưới dải buộc trán, đỉnh đầu nét lượn tỏa.
- **Vải**: nếp **xếp ly dọc** khắc trên chiton, vạt himation rủ từ cẳng tay thành **mép bậc thang zigzag** nhọn đuôi; viền đỏ một mép; hoa văn **ba chấm trắng**, chữ thập/sao khắc trên váy nữ.
- **Dáng hành động** (chỉ dùng tư thế có trong gốm cổ): Zeus Keraunios (chân bước rộng, tay sau giơ sét ngang trên đầu, tay trước duỗi), **chạy quỳ** (Knielauf: một gối gần chạm đất, thân thẳng, tay vung, cho cảnh chạy/hoảng/Athena lao ra), ngồi ngai nghiêng (tiệc), cúi gập ôm đầu (đau), đứng giơ lòng bàn tay (nữ nói), Athena Promachos (giáo giơ cao, khiên tròn trước ngực). Động = đổi tư thế theo khung khóa của gốm + nội suy khớp; **không** nhún nhảy cao su, không squash-stretch.

## 3. Khung, diềm, bình
- Tranh nằm trong **ô (panel) đất nung** trên thân **amphora đen**. Trên ô: **chuỗi palmette-sen** (palmette 9 cánh đen/đỏ xen + nụ sen ngược, nối bằng dây cung). Dưới chân: vạch đất + **diềm meander** (phím Hy Lạp). Vai bình: **lưỡi gà đỏ/đen**. Chân bình: **tia đen** trên nền đất. Thân đen có 2 vạch đỏ mảnh.
- Các diềm là **vật thể của bình**, nên khi máy quay lướt, diềm cong theo thân (mục 5), còn hình người nằm phẳng trên mặt cong.

## 4. Chất liệu (mỗi khung phải có đủ 5)
1. **Ánh men cong**: vệt phản chiếu cửa sổ dọc, mềm, bám pháp tuyến trụ; mạnh trên men đen, rất nhẹ trên đất. Đặt **lệch khỏi mặt nhân vật** (ở mép ô hoặc thân đen). Không để vệt sáng đè mắt.
2. **Tối dần hai mép** theo cos góc trụ (bình tròn), không vignette tròn kiểu phim.
3. **Hạt + đốm nung**: nhiễu mịn toàn khung (±6/255), đất có loang nung rất nhẹ (không sọc gỗ).
4. **Mòn**: men đen bong lấm tấm lộ đất (thưa, ≤ 2% diện tích hình); lớp trắng bong lộ đen (tay, chân Metis; **không trên mặt**, đốm đen trên mặt trắng đọc thành máu/dãi).
5. **Rạn/ghép mảnh**: 2–3 đường gãy phục chế mảnh (lõi `#26120a` + mép sáng `#f0b27a` lệch 1 px) ở khung thường; đứt gãy lớn chỉ từ bước ngoặt.

## 5. Máy quay (bình là sân khấu)
- **Diềm chạy ngang**: các cảnh liên tiếp nằm trên cùng một dải tranh quanh bình; chuyển cảnh = **bình xoay** (pan ngang theo thân trụ, 0.6–0.9 s, ease-in-out), không cắt cứng trong cùng một hồi. Đổi hồi (nguồn gốc → Olympus → bước ngoặt) = sang **bình khác** hoặc mặt sau (tối qua thân đen).
- Góc nhìn: θmax (nửa cung nhìn thấy) 60° ở toàn cảnh (thấy rõ đây là bình), 45–50° ở trung cảnh, ≤ 28° ở cận (gần như phẳng). **Push-in** = giảm θmax + phóng; cận mặt/cận tay luôn là push vào chi tiết **trên mặt bình**.
- Mắt máy hơi trên tâm ô: diềm trên cong ∩, diềm dưới cong ∪ nhẹ (bow 0.13).
- Không xoay nghiêng khung (dutch) quá 4°, không rung tay kiểu found-footage (lạc phong cách). Rung chỉ khi rìu bổ: 3 khung, biên độ 6 px, như bình bị gõ.
- Kỹ thuật tham chiếu: vẽ tranh **trải phẳng** rộng `W·θmax/sinθmax`, quấn từng cột theo `u = θ/θmax`, `sinθ = s·sinθmax`; ánh sáng trộn sau (xem `render()` trong style-frame.html).

## 6. Kinh dị trong phong cách này (không máu)
- **Bóng đen nuốt nền**: men đen lan trên đất nung; ở khung c là **đầu-bóng Zeus khổng lồ**, men loãng sẫm `#1a0b06` (opacity 0.9), **cứng mép**, tràn khỏi ô tranh qua cả diềm palmette (thứ không thể có trên gốm thật = điều sai). Tan dần xuống dưới.
- **Hàm mở bất thường chỉ ở dạng bóng**: tách khối râu quay quanh bản lề má (≈ 26°), khe miệng lộ nền; **vệt bạc** từ Metis chảy ngược **vào miệng bóng**, không vào miệng người. Người thật (Zeus đen) vẫn ngậm miệng, tay chỉ vươn.
- **Metis bị hút**: cả người chuyển sang **bạc** (`#f4f6f6`→`#a7b0b5`, viền xám 1.6 px), thân dưới mờ thành sợi bạc dọc bốc lên; mặt và mắt vẫn rõ tới khung cuối của cảnh.
- **Sét = vệt men vàng** (`#94601a`/`#e2a83a`/`#f3cf6a`): thoi thon hai đầu, mỗi đầu 3 lưỡi lửa có gân, viền vàng sẫm. Lóe sét = vàng chảy dọc theo vạch đất/diềm 2–3 khung, **không** flash trắng cả khung.
- **Bình rạn ở bước ngoặt**: khi rìu bổ, **đứt gãy góc cạnh** chạy từ miệng bình xuống **đúng đỉnh đầu Zeus** (khung c đã gài trước ở dạng mảnh); cắt trắng 0.12 s ngay trước chạm; khung sau: đường nứt mở rộng thành khe sáng, Athena (red-figure, mục 1.7) bước ra từ khe. Không thấy đầu tách.
- **Mắt Metis trong bóng Zeus** (cú lửng): trong khối đen không khắc của Zeus (hoặc đầu-bóng), mở **một mắt nữ**: hạnh nhân trắng `#ebe0c4` + đồng tử đen + lông mày trắng mảnh. Chỉ dùng ở cú lửng (không cùng khung với mặt Metis thật).
- "Chỉ gợi" trước 50 s: bóng cùng hướng nhưng **trễ 2–3 khung** khi Zeus quay; một khung bóng to hơn người 10%; vết rạn mảnh xuất hiện thêm từng cái sau mỗi lời nói dối. Không lộ đầu-bóng trước cảnh nuốt (trừ hook 0–3 s).

## 7. Bảng màu (hex)
| Dùng cho | Hex |
|---|---|
| Đất nung (nền ô, diềm) | `#c8692f`; sáng `#d98042`; tối `#a9521f`; đất mới gãy `#dba071` |
| Men đen | `#15100d`; ánh nâu chỗ men mỏng `#3b2418` |
| Nét khắc | `#d0844c` |
| Đỏ tía thêm | `#7e2c22` |
| Trắng thêm (da nữ) | `#ebe0c4`; tối `#cdbf9f` |
| Vàng sét | `#94601a` / `#e2a83a` / `#f3cf6a` |
| Bạc Metis (khi bị hút) | `#f4f6f6` / `#dfe4e6` / `#a7b0b5`; viền `#3c3f42` |
| Bóng (men loãng sẫm) | `#1a0b06` |
| Rạn | lõi `#26120a`, mép `#f0b27a` |
| Cảnh Othrys (Cronus) | cùng hệ, **bình khác**: đất sẫm hơn `#a9521f`, đỏ tía nhiều hơn (áo, mắt), không vàng |
| Cảnh tiệc → lạnh (cú lửng) | tiệc: thêm đỏ tía + trắng chấm; lạnh: hạ sáng đất 25% và đẩy lam nhẹ trong bước hậu kỳ (không đổi màu vẽ) |
Cấm: xanh lá, tím, hồng, lam điện, gradient trên hình người, mọi màu ngoài bảng.

## 8. Danh sách cấm (Lead Art trích khung kiểm ở lượt 3)
1. Bất cứ thứ gì giống phim/game (God of War, Hercules Disney, Assassin's Creed): cơ bắp 3D, ánh rim, mặt chính diện, giáp chi tiết kiểu game.
2. Silhouette thành khối đen vô nghĩa: mọi hình đen phải có **khe âm** (tay tách thân, khoảng giữa hai chân, đầu-cổ-râu rời) và đọc được ở 1/4.
3. Hình đen **không khắc** ở cận (trừ bóng có chủ ý): cận luôn có mắt, ria, râu, tóc khắc.
4. Đốm đen/đỏ trên mặt trắng; đỏ chảy dọc; bất cứ gì đọc như máu.
5. Mặt cười vui ở Zeus (ria cuộn lên, má cong), trừ cảnh tiệc có `smile`.
6. Vệt ánh men đè mắt hoặc mặt đang nói.
7. Quầng sáng/glow quanh Zeus; glow duy nhất được phép là ánh bạc mờ quanh Metis khi bị hút (opacity ≤ 0.35).
8. Đảo red-figure ngoài 2 khoảnh khắc ở mục 1.7.
9. Nhân vật đứng tạo dáng: mỗi cảnh một động từ (giơ sét, nói, lùi, ôm đầu, nâng cốc, chạy quỳ).
10. Chữ hiện đại trên tranh (ngoài phụ đề và hook); chữ Hy Lạp chỉ là tên khắc.

## 9. Tham số rig/set cần có (giao sn-rig / sn-set)
**Chung mọi rig gốm** (`sn-rig`, port từ `zeus()`/`metis()`):
- `inc` 0/1 (nét khắc), `incW` px màn hình (toàn thân 1.6–1.8, cận 3.2–3.6; **non-scaling**), `detail` `lo|hi` (số nét râu/tóc/ly), `sil` 0/1 (bóng thuần, tắt đỏ/trắng/khắc), `fill` (màu bóng), `wear` seed + mật độ, `flipX` (nhìn trái/phải; nhân vật nữ vẽ nhìn phải rồi lật).
- Khớp: `armBack`, `armFront`, `legBack`, `legFront` là chuỗi `[x,y,wTrái,wPhải]` qua `limb()` (dải bo, bắp chân/đùi lệch bề), để nội suy giữa **tư thế khóa** `keraunos | knielauf | speak | clutch-head | enthroned | reach | promachos`.
**zeus**: `bolt` 0/1 + `boltGlaze` 0..1 (vệt chảy vàng), `pose` như trên, `drape` (vạt himation lắc chậm theo tay), `jaw` 0 cố định (hàm người không mở), `smile` (chỉ tiệc: ria hơi nâng, mắt không đổi), `bellyEye` 0..1 (mắt nữ trong khối đen, chỉ khi `sil`=1).
**zeus-shadow** (`shadowHead()` + thân): `scale` 1–5, `rot`, `sjaw` 0..30° (quay quanh bản lề má), `lag` 0–4 khung, `fade` (mask tan dưới), `opacity` 0.85–0.93, `sEye` 0..1.
**metis**: `silver` 0..1 (trắng/đen → bạc toàn thân, kèm viền xám), `dissolve` 0..1 (mask thân dưới + sợi bạc dọc), `streak` 0..1 (số và độ dài vệt bạc tới đích `target(x,y)`), `palm` (lòng bàn tay giơ), `step`.
**athena**: `redFigure` 0/1, `rise` 0..1 (bước ra khỏi khe nứt), `spear`, `shield` (khiên tròn có hình huy hiệu: cú, khắc), `shout`.
**hephaestus**: luôn `sil` có khắc tối thiểu (không mặt), `labrys` raise/swing, mũ thợ (pilos) đỉnh nhọn.
**cronus**: vẽ cùng lối, khổ ×1.6, mắt hạnh trắng thêm (không đỏ phát sáng), lưỡi liềm (harpe) đen viền đỏ.
**Set** (`sn-set`, port từ `vaseFrame()/panelBands()/lowerBody()` + `render()`):
- `vase` `amphora|hydria|kylix-tondo` (kylix tondo tròn cho cảnh tiệc), `thetaMax` 20–65°, `rotate` (độ, cho pan diềm), `eyeY`, `bow` 0.13, `spec` [θ chính, θ phụ], `specGain`.
- `panel` [x0,y0,x1,y1], `ground` y, `bands` (tongues, palmLotus, meander, rays: bật/tắt, cỡ), `prop` (`column|throne|krater|none`).
- `crackSeed`, `crack` 0..1 (độ lan, nối điểm đích = đỉnh đầu Zeus), `crackOpen` 0..1 (khe sáng cho Athena), `restoreLines` 0..3.
- `flood` 0..1 (men đen lan nền), `cold` 0..1 (hạ đất 25% + đẩy lam nhẹ cho cú lửng), `grain` seed.

## 10. Ghi chú cho người làm
- Thứ tự vẽ: thân đen → khắc → đỏ/trắng → vòng lá → **mòn** (filter trên nhóm) → quấn trụ → ánh men → hạt. Ánh men luôn sau cùng, không bao giờ nằm "trong" tranh.
- Kiểm 1/4: thu khung 270×480, mọi nhân vật vẫn đọc ra (Zeus: sét + râu nhọn + bước rộng; Metis: cột trắng-đen + tay giơ; bóng: đầu khổng lồ hàm mở).
- Phụ đề: vùng an toàn là thân đen dưới ô tranh (y 1560–1700) hoặc trên diềm lưỡi gà; không đặt chữ trên mặt nhân vật.

---

# Lưu trữ v1 (đã bị người dùng bác 2026-12-11; chỉ để tham khảo lịch sử)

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
