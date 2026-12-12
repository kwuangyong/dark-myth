# QC marsyas (tu dong boi anim/qc.py)

| Muc | Gia tri | Ket qua |
|---|---|---|
| Thoi luong | 69.26 s | DAT (55-70) |
| Kich thuoc / fps | 1080x1920 / 30/1 | DAT |
| Codec | h264 + aac | DAT |
| Dung luong | 13.6 MB | DAT (<15) |
| LUFS file cuoi | -14.3 LUFS, true-peak -1.5 dBTP | DAT (-14 +-1) |
| So canh | 36 | DAT |
| Doan dung im dai nhat (khung gan nhu y het) | 4 khung | DAT (<=5) |
| Tong so khung video | 2079 (69.30 s) | |

Canh co ty le dinh/trung vi chenh lech khung lien ke cao nhat (de nghi xem; cat canh la binh thuong, da loai khung cat):

| Canh | Khung | median diff | peak diff | peak/median | freeze max |
|---|---|---|---|---|---|
| 21 | 62 | 0.45 | 16.91 | 37.5 | 0 |
| 2 | 51 | 0.91 | 10.99 | 12.1 | 0 |
| 24 | 63 | 2.25 | 10.64 | 4.7 | 0 |
| 19 | 54 | 1.34 | 4.70 | 3.5 | 0 |
| 10 | 85 | 1.74 | 5.38 | 3.1 | 0 |
| 8 | 90 | 0.68 | 1.63 | 2.4 | 4 |

Bang day du so khung/canh: 1:66, 2:51, 3:114, 4:67, 5:42, 6:55, 7:50, 8:90, 9:39, 10:85, 11:87, 12:33, 13:33, 14:39, 15:78, 16:46, 17:58, 18:37, 19:54, 20:41, 21:62, 22:74, 23:64, 24:63, 25:60, 26:60, 27:27, 28:44, 29:38, 30:50, 31:99, 32:36, 33:27, 34:57, 35:64, 36:89

Khung xem: `preview/marsyas-sheet.jpg` (12 khung deu, co phu de), `preview/qc-gate3.jpg` (canh 24 x5, 34 x3, 35 x3).

## Kiem tra bang mat (producer tu xem, khong tu duyet chat luong)
Khung xem: marsyas-sheet.jpg (12 khung), qc-gate3.jpg (c24 x5, c34 x3, c35 x3).

### Cong 3 (docs/01 muc 6)
- [x] Hook (canh 1-2, 0-3.9 s): bo da treo mem + crash-zoom vao hoc mat o canh 2, phu de "HE LOST A MUSIC CONTEST".
- [x] Boi canh (canh 3-7): Marsyas nhat sao, Athena thoi sao tren nuoc, Apollo + Muse.
- [x] Cai quy tac (canh 8): chu "THE WINNER MAY DO ANYTHING..." + hai bong nguoi chong len nhau; chu khong che bong.
- [~] 3 leo thang: thay Apollo gay dan, lat nguoc, Marsyas sao ket "no note came out" trong sheet 20-40 s; CHUA doi chieu tung canh voi SHOT LIST, Boss nen kiem.
- [x] Buoc ngoat (canh 24): zoom cham + crash, mat Marsyas chuyen sang buon/ngam (qc-gate3 c24@0.1..0.95), hinh hoa 0.45x.
- [x] Lo dien (canh 34-35): bong bo da tren nuoc, hoc mat sang (c35). Hoc mat chi o canh 2 va 35.
- [x] Phu de khong de mat: dat o y=1470 (duoi cam/rau); khong nam trong letterbox (khong co letterbox).
- [x] Khong anh tinh: khung gan nhu y het dai nhat <= 4 khung; moi canh co may + chuyen dong nhan vat/nuoc/la.
- [x] Khong gore: khong mau, khong giai phau; bo da la tam da thuoc phang treo, canh 25-27 chi co bong.

### Con yeu / loi con lai (thanh that)
- Canh 34-35: bong bo da tren nuoc o toi, hinh khoi nhoe, kho doc la "tam da" (canh 35 chi la mot khoi dau co hai hoc mat sang).
- Canh 1, 2, 32, 33: bo da da la tam treo mem (co hook, dau cup, hai tay ao rong, day ragged) nhung van con dang ao ho-di (vai + hai tay) khoi dang nguoi; chua co nep chung/ xep sau.
- Canh 4: bong Athena nghieng (profile) doc duoc ma phong va sao, nhung cay lau che mot phan; ong sao roi nhanh va chim.
- Canh 3: cui mem hon (hong+goi) nhung chan va vay van la hinh khoi, khop mong gap kha cung.
- Chu: font Bebas Neue khong co trong moi truong nay, dung Inter Display Bold (khac phong cach ke hoach).
- Muc 7 (mat nghieng 3/4 ro hon, tay Apollo/Muse dang ong, toc xoan do cuon) CHUA lam.
- Canh 21 va canh 2: dinh chenh lech khung cao do crash-zoom co chu y (khong phai giat loi).
- Dung luong: crf 31 de duoi 15 MB; hat giay lam nen anh hoi mem.
