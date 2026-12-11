# Critique Art: zeus-metis

## Bản dựng nháp (lead-art, trước Cổng 3)
Nguồn: `preview/zeus-metis-draft.mp4`, trích 1 khung/2 s (52 khung, sheet tạm 8x6). Không tự sửa code ở lượt này (lỗi đều > 30 dòng hoặc cần chủ file).

| Giây | Lỗi | Mức | Người sửa |
|---|---|---|---|
| 0–16 | Gốm đạt: đúng art-direction, giữ làm chuẩn. | - | - |
| 16→18 | Cắt gốm sang SVG không cầu nối: đỏ-đen phẳng sang da người có gradient, mắt tròn trắng. Chất lệch rõ. | Nặng | sn-rig + sn-fx |
| 20, 30, 40 | Metis cận: mắt trố tròng trắng to, mặt trơn, cổ/ngực khối chữ nhật da. | Nặng | sn-rig |
| 24, 46, 60–62, 70, 86–96 | Zeus cận: mặt trơn, quầng sáng trắng-vàng quanh người (vi phạm danh sách cấm: quầng sáng làm mất sợ), râu khối tam giác xám. | Nặng | sn-rig + sn-fx (bỏ glow) |
| 26–28, 34, 38, 50–54, 58, 68, 74, 82–84, 98 | Cảnh rộng: nhân vật cao < 15% khung, không đọc được ở 1/4 kích thước. Nhân vật ≥ 30% khung hoặc đẩy máy vào. | Nặng | sn-camera |
| 28, 42, 48–58, 64–68, 80–84, 94–100 | Bóng Zeus trên tường: khối chữ nhật/cột đen vô nghĩa, không ra người. Cần bóng = silhouette rig chiếu xiên (skewX, scaleY 1.6), mép mờ. | Nặng | sn-fx |
| 32, 36, 44 | Nhân vật bị cắt mép/khung trống (chỉ có tay, chỉ có set). | Nặng | sn-camera |
| ~44 (#22) | Zeus lệch trái ra khỏi khung. | Nặng | sn-camera |
| 64, 84 | Zeus mặt bị cắt nửa ở mép dưới/trái. | Nhẹ | sn-camera |
| 72 | Búa Hephaistos bay một mình, tay cầm là khối đen; không rõ ai. | Nhẹ | sn-motion |
| 78–80 | Athena giáp vàng sáng rực, mặt ngây, dáng đứng tạo dáng. | Nhẹ | sn-rig + sn-motion |
| 94–97 | Mắt nữ trong bóng: đọc được, giữ. | Đạt | - |
| 100–102 | Khung cuối tím, Zeus nhỏ, kết yếu. | Nhẹ | sn-camera |

## Đưa SVG gần chất gốm (không vẽ lại)
1. **Bảng màu**: ép mọi nhân vật SVG về 4 tông đất nung: đen bóng #1a0f0a, cam đất #b5532a, kem #e8d3b0, đỏ son #7a1f12. Bỏ xanh dương Metis, bỏ trắng tinh Zeus, bỏ vàng neon Athena. Làm bằng bảng thay màu trong rig (một map màu), không vẽ lại path.
2. **Viền tối**: stroke #1a0f0a 3–4 px quanh mọi phần thân (stroke-linejoin round), như nét vẽ men đen.
3. **Nét khắc**: thêm 3–6 đường mảnh màu kem trên râu, tóc, nếp áo (incised line kiểu black-figure); mắt thành hình hạnh nhân có đồng tử đen, bỏ tròng trắng tròn.
4. **Grain + rim**: lớp feTurbulence (baseFrequency 0.9, opacity 0.12) phủ toàn khung SVG; rim light cam đất 2 px phía nguồn lửa thay cho glow trắng.
5. **Cầu nối 16–18 s**: 6–8 khung cross-dissolve qua lớp gốm có texture nứt, giữ grain cùng tham số.

Sheet đã xem: `preview/draft-sheet.jpg`, khung trích 2 s ở scratchpad.
