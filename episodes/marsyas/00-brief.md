# Brief: marsyas (Hy Lạp · Apollo × Marsyas)

Ngày: 2026-12-12 · Boss · Trạng thái: chờ Cổng 1

## Chuyện + lý do chọn
Satyr Marsyas nhặt cây sáo aulos Athena vứt bỏ, thách Apollo thi nhạc, thua và bị Apollo xử theo luật "kẻ thắng muốn làm gì kẻ thua cũng được". Hạng A trong danh sách Hy Lạp: hook sốc ngay giây đầu, quy tắc rõ, nguồn cổ dồi dào (Ovid *Met.* 6.382–400, Apollodorus 1.4.2, Hyginus *Fab.* 165, Herodotus 7.26, Xenophon *Anab.* 1.2.8). Vùng Hy Lạp; tập Nhật (kuchisake-onna) đang dựng nên không trùng vùng liền kề.

## Góc "ít ai biết"
Cuộc thi **bị gài**. Marsyas đồng ý luật "người thắng muốn làm gì kẻ thua cũng được" mà không hỏi giá. Khi hai bên hòa, Apollo đòi **lật ngược nhạc cụ rồi chơi và hát**. Đàn lia làm được, sáo thì không (Diodorus/Hyginus; scout xác minh). Marsyas thua bởi một điều kiện chưa từng có trong thỏa thuận ban đầu.

## Khung hook (0–3 s)
Bộ da rỗng treo trên cây thông, gió làm nó phập phồng như đang thở. Câu sốc: *"He lost a music contest. The prize was his skin."*
**Không gore:** chỉ thấy bộ da treo, bóng trên vách và cảnh quay ngoài khung, không cảnh lột da.

## Quy tắc sẽ trả giá (cài ở xung đột, 12–35 s)
"The winner may do anything he likes to the loser." Marsyas gật đầu mà không nghĩ.

## 3 nhịp leo thang
1. Hai bên hòa, các Muse không phân thắng bại.
2. Apollo lật ngược đàn lia, vừa chơi vừa hát (tiếng hát làm không khí đổi).
3. Marsyas thử lật cây sáo: không phát ra nốt nào, mặt bình thản của Apollo.

## Bước ngoặt (50–60 s)
Apollo nhắc đúng luật đã cài. Slow-mo + crash-zoom vào mặt Marsyas lúc hiểu ra. Cái giá chỉ dựng bằng bóng đổ trên vách hang, không thấy hành động.

## Cú lửng 3 nhịp (60–70 s)
1. Bình yên giả: dòng sông Marsyas ở Celaenae, bình minh, sậy lay.
2. Nhạc tắt, bộ da treo trong hang (Herodotus/Xenophon) rung nhẹ khi có gió.
3. Lộ diện: bóng bộ da hiện trên mặt nước. Thì thầm ≤ 5 từ (story): *"Play it right side up."* CTA: "Would you take the bet? Comment."

## Địa điểm + ánh sáng
- Đồng cỏ có Muse, chiều vàng.
- Hang nguồn sông ở Celaenae, tối xanh, ánh nước.
- Cây thông, hoàng hôn đỏ sẫm.

## Nhân vật / rig
- **Apollo**: đã có rig ở nhánh `origin/claude/eager-edison-3tdpsh` (tập apollo-plague). Cần kiểm tra, không dựng lại.
- **Marsyas**: rig mới (satyr, tai nhọn, chân dê). Boss duyệt turnaround trước khi dựng.
- Props: aulos (sáo đôi), đàn lia, bộ da (prop riêng).
- Aura: Hy Lạp vàng–trắng cho Apollo; Marsyas `rim` ấm để không chìm nền.

## Phong cách hình (CHỦ KÊNH CHỐT 2026-12-12: hướng mới B8 tối)
- Họ nét B8 như mẫu "Midas": viền nâu dày, cel ấm có bóng theo nhóm, mặt biểu cảm, nền nhiều lớp, vẽ nguyên tư thế. Đổi bảng màu sang tối (hang xanh, hoàng hôn đỏ sẫm, vàng Apollo làm điểm sáng). Tham chiếu: `docs/12` ở nhánh `origin/claude/magical-sagan-5yr6xv`.
- **Yêu cầu chuyển động: mượt.** 30 fps; mọi dịch chuyển dùng easing (ease-in-out, không tuyến tính); đổi tư thế phải có khung nối (in-between) hoặc cross-dissolve ngắn, không nhảy cắt giữa hai pose; camera push/pan có gia tốc và điểm dừng; lớp nền xa/giữa/gần trượt lệch tốc độ (parallax); thêm chuyển động phụ (thở, tóc, vải, lá) để không có khung nào đứng im.
- Việc thử: producer làm 1 đoạn 10 s (Marsyas đứng, cầm sáo, hoảng sợ) để Boss duyệt độ mượt trước khi dựng cả tập (mốc 2c).
- Giữ luật kênh: không gore, mọi cảnh có chuyển động máy.
