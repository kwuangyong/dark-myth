# Bộ ảnh đầy đủ · Apep vs Thor · bản dài ~8 phút (6–10 phút) · dùng cho Codex

Giả định: bản mở rộng ~480 s, 8 chương, khoảng 100 ảnh. Mỗi ảnh là 1 prompt độc lập, **luôn dán kèm khối STYLE + khối KHÓA NHÂN VẬT**. Xuất PNG 3840×2160 (16:9), tên file = ID. Thư mục đích: `episodes/apep-vs-thor-long/art/`.
Lưu ý engine: ảnh chỉ là **tham chiếu, phông nền, prop, ảnh khung bổ trợ và thumbnail**. Cảnh chính vẫn do engine khớp xương hoạt hình (docs/07 cấm ảnh tĩnh làm cảnh chính). Ảnh khung dùng làm storyboard hoặc b-roll có chuyển động (parallax, push, pan).

## 0. KHỐI STYLE (dán đầu mọi prompt)
```
2D flat-vector cartoon illustration, cinematic anime-sakuga lighting, bold simple shapes, NO black outlines, clean gradients, rim light, soft film grain, dark storm-night palette. Not photorealistic, not 3D render. No Marvel, God of War, Stargate or any film/game design. No text unless asked. No blood, no gore, no logos, no watermark. 16:9, 3840x2160.
```
Phủ định chung: `extra fingers, deformed hands, text artifacts, copyrighted characters, realistic gore, photo, 3D, outline strokes`.

## 0b. KHỐI KHÓA NHÂN VẬT (dán khi có nhân vật)
- **APEP (luôn TRÁI)**: rắn hỗn mang Ai Cập khổng lồ, vảy đen-tím có vân băng, mũ trùm cobra mở rộng, đầu bất đối xứng, miệng xé rộng, mắt vàng-tím phát sáng đồng tử dọc, gai obsidian dọc sống lưng, aura tím độc, thân nhiều vòng cuộn như cầu đá.
- **THOR (luôn PHẢI)**: râu và tóc ĐỎ rối (theo Edda), mắt xanh điện lóe sáng, áo len và da kiểu Viking, đai Megingjörð có rune phát sáng, găng sắt Járngreipr, búa Mjölnir cán ngắn đầu vuông, KHÔNG áo choàng đỏ, KHÔNG giáp Marvel. Mặt luôn thấy rõ. Aura xanh điện–trắng.
- **KID (trung tính)**: tóc rối sẫm, mắt to, pyjama sọc rộng, khăn quàng đỏ, giày đỏ, đèn pin to quá khổ. Luôn nhỏ trong khung. KHÔNG máu.
- **HÌNH NỘM SÁP**: rắn sáp cỡ bàn tay, quấn dây đỏ, đặt trên bàn thờ đá có ba ký hiệu phát sáng (dây, giáo, lửa).
- **SCARAB**: bọ hung vàng phát sáng nhỏ.
- Màu: Apep tím độc `#7B2CBF` + vàng mắt `#FFC400`. Thor xanh điện `#4CC9F0` + trắng, râu đỏ `#C1121F`. Nền đen xanh `#0B1020`.

---
## A. CHARACTER SHEET (14 ảnh · nền xám trung tính, không bối cảnh)
| ID | Prompt (thêm sau STYLE + KHÓA) |
|---|---|
| A01 | APEP turnaround 4 góc (trước, 3/4, bên, sau) toàn thân cuộn, nền xám, nhãn góc nhỏ |
| A02 | APEP đầu cận 3 biểu cảm: ngủ, thôi miên (xoáy mắt), gầm (hàm mở cực đại) |
| A03 | APEP pose hành động: phóng nanh (strike), mũ trùm mở rộng, nhìn từ hơi thấp |
| A04 | APEP pose hành động: cuộn siết (coil-squeeze) quanh một cột đá, thấy rõ vảy |
| A05 | THOR turnaround 4 góc, tư thế đứng, búa cầm tay phải, mặt thấy rõ |
| A06 | THOR 5 biểu cảm: bình thản, gầm, đau (nọc), kiệt sức, quyết tâm |
| A07 | THOR pose ném búa (wind-up → release), hai khung liền nhau |
| A08 | THOR pose gọi sét (búa giơ cao, sét bò lên cán, râu đỏ bay) |
| A09 | THOR pose siết đai Megingjörð, rune phát sáng, `pillar` xanh bùng lên |
| A10 | THOR mất một găng, bàn tay trần quấn dây đỏ quanh nắm đấm, cầm búa |
| A11 | KID turnaround 3 góc + biểu cảm sợ, tò mò, thì thầm |
| A12 | KID chạy (vút ra khỏi khung, quay lưng), và nấp sau tượng đá |
| A13 | Xe dê của Thor: hai con dê Tanngrisnir và Tanngnjóstr kéo xe, tia sét sau bánh xe |
| A14 | Bảng so sánh tỉ lệ: Thor cao bằng 1/5 đầu Apep, KID bằng 1/3 chiều cao Thor |

## B. PROP (6 ảnh · nền xám)
| ID | Prompt |
|---|---|
| B01 | Hình nộm sáp rắn quấn dây đỏ trên bàn thờ đá, ba ký hiệu dây-giáo-lửa phát sáng vàng |
| B02 | Mjölnir 3 tư thế: đứng, quay vòng khi bay, có sét quấn |
| B03 | Găng sắt Járngreipr (cặp) + đai Megingjörð có rune |
| B04 | Đèn pin to quá khổ của bé: bật (chùm sáng), chớp, tắt, lăn trên cát |
| B05 | Scarab vàng phát sáng 3 góc, có vệt sáng bay |
| B06 | Thuyền mặt trời của Ra (vàng, nhỏ xíu, ở rất xa) trên dòng sông đêm |

## C. PHÔNG NỀN TRỐNG (10 ảnh · không nhân vật)
| ID | Prompt |
|---|---|
| C01 | **Duat**: sông đen dưới lòng đất, gai obsidian, ánh tím độc, sương, mái hang khổng lồ |
| C02 | **Thrudheim**: sảnh cột gỗ khổng lồ, mây giông qua mái, ánh xanh điện–trắng |
| C03 | **Karnak đêm bão (chiến trường chính)**: sông Nile đen TRÁI; bậc đền, cột đá đổ, bàn thờ hình nộm PHẢI tiền cảnh; tượng sphinx đổ xa bên phải; mưa, sét |
| C04 | Karnak bình minh (cho cú lửng): cùng bố cục C03, trời vàng, sông lặng, sương mỏng |
| C05 | Sảnh ngập nước trong đền Karnak, đuốc, đá ướt, bàn thờ phía xa |
| C06 | Bầu trời bão 3 biến thể: sét dày, mây tối dần (Apep nuốt ánh sáng), bình minh |
| C07 | Sông Nile cận cảnh: mặt nước đen gợn, một gợn nước ngược dòng (dấu hiệu cú lửng) |
| C08 | Cùng bố cục C03 nhưng sau trận: cột vỡ, vết cháy, sương khói, vết nứt đất |
| C09 | Bãi đá nơi Apep trồi lên: gò cát và vòng thân "cầu vảy" rỗng (terrain trống) |
| C10 | Hang Duat dưới nước: bóng một con mắt khổng lồ nằm dưới mặt sông (rất mờ) |

---
## D. ẢNH KHUNG THEO CHƯƠNG (tổng ~66 ảnh; mỗi ảnh gắn vào bản dài ~8 phút)

### Chương 1 · Hook + hai màn giới thiệu (0–40 s) · 7 ảnh
| ID | Cảnh |
|---|---|
| D01 | Hook: Thor `pillar` xanh bùng quanh đai trong mưa, râu đỏ bay, góc cực thấp |
| D02 | Mắt Apep cận cực đại, sét phản chiếu trong đồng tử |
| D03 | Beam-clash: tia xanh điện gặp tia tím hỗn mang trên sông Nile, đá văng |
| D04 | Split-roll hai cột MONSTER | GUARDIAN, cột trái nhỏ giọt tím, cột phải hào quang vàng, đang khóa |
| D05 | Intro Apep: trồi lên từ sông Duat, vòng thân lấp khung, quy mô áp đảo |
| D06 | Intro Thor: đáp xuống sảnh Thrudheim, đá nứt dưới giày, búa giơ cao |
| D07 | VS: hai bóng đen đối mặt, tia chớp ở giữa (chừa chỗ cho chữ "VS") |

### Chương 2 · Mở truyện và bối cảnh (40–90 s) · 8 ảnh
| ID | Cảnh |
|---|---|
| D08 | Bé lạc khỏi đội khai quật, đi theo scarab giữa cột đổ, mưa |
| D09 | Bé vào sảnh ngập, chùm đèn pin quét đá ướt |
| D10 | Hình nộm sáp trên bàn thờ, dây đỏ phát nhiệt (cận) |
| D11 | Ba ký hiệu dây-giáo-lửa sáng lần lượt (cận cực đại) |
| D12 | Bàn tay bé với tới dây, scarab đậu lên dây |
| D13 | Dây đỏ đứt, tia lửa nhỏ, lóe sáng |
| D14 | Sông sôi lên, Apep trồi lên, vòng thân lấp khung (góc thấp, dutch) |
| D15 | Cảnh rộng: thân Apep vắt qua sông như cầu vảy, bé tí xíu trên bậc đền |

### Chương 3 · Thor chắn đòn, bé chạy đi (90–130 s) · 6 ảnh
| ID | Cảnh |
|---|---|
| D16 | Apep phóng nanh về phía bé (thấy nanh, whip hướng phải) |
| D17 | Thor đáp xuống bằng xe dê trong tia sét, đỡ nanh bằng Mjölnir |
| D18 | Bé quay lưng chạy vút ra khỏi khung về phía tượng sphinx |
| D19 | Bé nấp sau tượng sphinx đổ, đèn pin tắt (cận, an toàn) |
| D20 | Cảnh rộng định vị: Apep TRÁI, Thor PHẢI, bàn thờ tiền cảnh, sphinx xa |
| D21 | OTS qua vai Thor nhìn lên đầu Apep khổng lồ |

### Chương 4 · Nhịp 1, thăm dò (130–210 s) · 10 ảnh
| ID | Cảnh |
|---|---|
| D22 | Thor lấy đà ném búa (cận, găng sắt nắm cán, rune sáng) |
| D23 | Mjölnir bay, vệt `slash` cong, whip sang trái |
| D24 | Búa đập vảy Apep, vảy bắn tung, flash |
| D25 | Búa bay về, găng sắt bắt lấy (glint) |
| D26 | Địa hình trồi: vòng thân và gò vảy nhô lên dưới chân Thor |
| D27 | OTS Thor nhảy từ vòng thân này sang vòng khác, đầu Apep ở xa |
| D28 | Xe dê phóng dọc cầu vảy, bánh xe tóe lửa, sét sau xe |
| D29 | Thor gọi sét: sét bò lên cán búa, râu đỏ sáng |
| D30 | Tia sét xanh bắn trúng vòng thân Apep, vảy nổ, khói |
| D31 | Vết thương khép lại: vảy liền lại, ánh tím chạy dọc vết |

### Chương 5 · Nhịp 2, leo thang (210–290 s) · 10 ảnh
| ID | Cảnh |
|---|---|
| D32 | Apep gầm: góc cực thấp, hàm mở, đá rơi |
| D33 | Quả cầu bóng tối bay về phía Thor (orbs, whip phải) |
| D34 | Thor bị hất lùi, giày cày đá ướt |
| D35 | Apep uống ánh sáng bão: mây tối dần, lõi tím lớn trong miệng |
| D36 | Match cut: mắt phát sáng → lõi tia tím |
| D37 | Beam-clash lần 1: tím đụng xanh điện, hòa |
| D38 | Impact Frame: đen trắng đảo màu, sóng xung kích, mưa bị đè phẳng |
| D39 | Hai bên bị hất lùi, cột đá nứt toác |
| D40 | Thor quỳ một gối, thở dốc, hơi nước bốc từ búa |
| D41 | Apep liếc nhìn: mắt xoáy thôi miên cận cực đại |

### Chương 6 · Nhịp 3, lật kèo (290–370 s) · 10 ảnh
| ID | Cảnh |
|---|---|
| D42 | Thor đông cứng, vòng thân nâng lên quấn quanh (mặt vẫn thấy) |
| D43 | Nanh cắm vai Thor, nọc xanh lục lan theo gân (không máu) |
| D44 | Thor xé thoát, găng sắt văng xuống sông |
| D45 | Thor loạng choạng chín bước trên đá, búa bốc khói trong tay trần |
| D46 | Apep nhìn xuống Thor đang quỳ: "The night is mine." (góc cực thấp) |
| D47 | Quả cầu lạc bay về tượng sphinx (whip phải) |
| D48 | Chỗ nấp: cát bắn, chùm đèn pin chớp trắng (không thấy bé) |
| D49 | Đèn pin lăn trên cát rồi tắt phụt (ẩn ý) |
| D50 | Match cut: ống kính tối → mắt Thor, bão trong đồng tử |
| D51 | Bàn tay trần nắm chặt đai Megingjörð, rune bùng sáng |

### Chương 7 · Nhịp 4, đòn quyết định (370–430 s) · 9 ảnh
| ID | Cảnh |
|---|---|
| D52 | Đai Megingjörð thức tỉnh: `pillar` lớn, sóng xung kích hất nước và đá |
| D53 | Thor bước tới bàn thờ, dây đỏ cuối cùng còn âm ỉ |
| D54 | OTS: Apep nạp tia tím lớn nhất, hàm mở, mắt vàng |
| D55 | Thor giật hình nộm, tháo dây đỏ quấn quanh nắm tay trần, nắm cán búa |
| D56 | Beam-clash lần 2: Apep đẩy lùi Thor, sợi đỏ len trong sét |
| D57 | Cận miệng Thor nghiến răng, hình nộm giơ cao ("Bound by cord. Burned by fire.") |
| D58 | Hình nộm cháy chảy trong sét, đầu Apep co giật |
| D59 | Speed ramp: tia sét quấn dây đỏ xuyên thủng tia tím, slow-mo, Impact Frame đảo màu |
| D60 | Crash-zoom vào mắt Apep, dây đỏ cháy qua con ngươi |

### Chương 8 · Hậu trận và cú lửng (430–480 s) · 8 ảnh
| ID | Cảnh |
|---|---|
| D61 | Apep co giật, dây đỏ phát sáng quấn quanh thân, chìm xuống sông, bão thưa dần |
| D62 | Bình minh xám, Thor khập khiễng tới sphinx, búa trên vai |
| D63 | Chỗ nấp: đèn pin tắt, góc khăn đỏ, giày Thor bước vào khung |
| D64 | Thor giơ Mjölnir hạ xuống trên chỗ tối, `pillar` mềm xanh–trắng, sấm êm |
| D65 | Đèn pin sáng lại ấm, một bàn tay nhỏ nắm lấy (không máu) |
| D66 | Thor quỳ bên bé, bàn tay trần bỏng, thì thầm lời dặn "Never cut the cord." |
| D67 | Bình minh vàng ở Karnak, sông lặng, đội khai quật xa xa, Thor đã đi |
| D68 | Cú lửng: dây đỏ trên hình nộm cháy dở tự thắt lại rồi đứt từng sợi (cận) |
| D69 | Hình nộm nứt, sông gợn ngược dòng |
| D70 | Dưới mặt nước đen, một con mắt rắn khổng lồ mở ra, phát sáng tím (khung cuối giữ ~3 s) |

---
## E. CHỮ TRÊN MÀN VÀ UI (6 ảnh · nền trong suốt PNG)
| ID | Nội dung |
|---|---|
| E01 | "WHO SURVIVES?" font Bebas Neue, trắng viền đỏ đậm, hiệu ứng slam |
| E02 | Bảng danh hiệu `APEP · EGYPTIAN SERPENT OF CHAOS` (khung tối, vạch tím) |
| E03 | Bảng danh hiệu `THOR · NORSE GOD OF THUNDER` (khung tối, vạch xanh điện) |
| E04 | "VS" khổng lồ, nứt vỡ, nửa tím nửa xanh điện |
| E05 | "WHO WINS? COMMENT" nhấp nháy |
| E06 | "Is it really sealed?" mờ ảo, viền tím nhấp nháy |

## F. THUMBNAIL (3 ảnh · 1280×720, thêm bản dọc 1080×1920)
| ID | Prompt |
|---|---|
| F01 | Dùng prompt đầy đủ trong `thumbnail-prompt-codex.md` (Apep TRÁI khổng lồ, Thor PHẢI nhỏ, beam-clash giữa, chữ "WHO WINS?") |
| F02 | Biến thể cận: mắt Apep chiếm nửa khung, bóng Thor nhỏ đối diện, tia chớp giữa, chữ "SERPENT vs THUNDER" |
| F03 | Biến thể bí ẩn: hình nộm sáp dây đỏ đứt ở tiền cảnh, Apep trồi sau lưng, chữ "CAN IT BE SEALED?" |

---
## G. Cách giao Codex (gợi ý)
1. Làm **A, B, C trước** (30 ảnh nền tảng), duyệt từng sheet rồi mới làm D.
2. Với D: dán STYLE + KHÓA + dòng cảnh; thêm ảnh sheet A/B làm **ảnh tham chiếu** để giữ nhân vật nhất quán.
3. Đặt tên theo ID, lưu `art/`. Gửi mình danh sách ảnh lỗi (sai tay, sai bên TRÁI/PHẢI, râu không đỏ, có máu) để sửa prompt.
4. Thứ tự ưu tiên khi thiếu thời gian: A01, A05, A11, C03, C04, D01–D07, D52–D60, D68–D70, F01.
