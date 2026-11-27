# QC · la-llorona

- Video: `preview/la-llorona.mp4` 1080x1920, 30 fps, 115.93 s, 13.9 MB (H.264 ~0.9 Mbps, đạt < 15 MB). Bản chất lượng cao: `preview/la-llorona-hq.mp4` 26.8 MB (crf 23, maxrate 4M).
- Audio: `audio/mix-test.mp3` (người dùng đã nghe), tích hợp -14.0 LUFS (đo trên mp4 cuối). Khớp thời lượng với audio (video 115.93 s / mix 115.99 s).
- Số cảnh: 64 (đúng SHOT LIST). Dài nhất #64 3.59 s (hold cuối), còn lại <= 2.7 s; trung bình 1.81 s; ngắn nhất 0.93 s (#3).
- Cận (cu/ecu/insert): 41/64 = 64%. Không có hai cảnh liền cùng loại.
- 180-rule: `render.js --check` in `180-RULE OK`. Lưu ý: casa-adobe có rèm cố định bên PHẢI nên cú lửng (#61-64) Llorona ở PHẢI, Mateo TRÁI (ngược quy ước TRÁI/PHẢI; không cắt qua trục giữa các cảnh liền nhau).
- Chuyển động: mọi cảnh có push + pan (0 cảnh thiếu); hand 0.2-1.2; actor luôn "sống"; đạo cụ chèn có track (chớp mắt, lửa nến, gợn nước, ngòi bút, dấu chân hiện dần). Slow-mo #51 (0.3) và #52 (0.35), crash-zoom tại 88.22 (cue `turn_crash_51`), #53 slow 0.55 rồi về thường; hold 0.4 s slow 0.12 tại "He stopped breathing" (86.5).
- #56: giữ ĐÊM (xe rời sông, không bình minh). #63: hốc mắt tối + vệt nước, không máu, không flash; #64 hold 3.6 s + CTA.
- Phụ đề: `make_captions.py` (words.json căn lại) -> `captions_dyn.py` (39 cue đẩy xuống y=1590 ở cu/ecu/low); 26 cue dài tự ngắt 2 dòng (<= 90% khung). Bỏ phụ đề trùng UI chữ hook (< 3.75 s) và CTA (từ "Would"). Kiểm tay 14 khung mốc: không tràn khung, không che mắt/miệng; chỗ 67.4 s phụ đề đè ngực Mateo (không đè mặt). Không dùng letterbox.
- words.json: đã căn lại bằng faster-whisper (small, int8): 254/265 từ khớp trực tiếp, 11 từ (1509, ten, Tenochtitlan, Cihuacoatl, Nineteenth-century, Safe) nội suy; lời kêu/ thì thầm giữ mốc cũ. Bản ước lượng cũ: `audio/words.estimated.json`.

## Mốc Cổng 3 (khung trong `preview/la-llorona-sheet.jpg`, trái->phải, trên->dưới)
1. Hook 1.5 s (#1-2) · 2. Hook 3.0 s (#3 snap-turn + glint) · 3. 1509 (4.6 s, #4) · 4. Thuộc địa 26.0 s (#16) · 5. Quy tắc 54.0 s (#33, ba ngón) · 6. 56.0 s (#34, cửa sổ) · 7. Leo thang 1: 67.4 s (#40 "weep") · 8. Leo thang 2: 72.8 s (#44 dấu chân) · 9. Leo thang 3: 78.5 s (#47 POV fainter) · 10. #51 crash 88.4 s · 11. #52 90.2 s · 12. #63 110.8 s · 13-14. #64 113.5 / 114.8 s (CTA).

## Lỗi còn lại / đề xuất
- Truck của set rio-camino cố định: cảnh xe "chạy" (#28, #37, #56) chỉ tạo bằng camera + bụi/speed fx.
- Nhân vật phụ (bà ngoại, quý tộc, lính, kỵ binh) là silhouette; mắt/môi/bàn tay inset vẽ bằng shape vector đơn giản.
- Nền casa-adobe ở cú lửng hơi trắng-xanh (tint lạnh dày); có thể giảm `cold` nếu Boss thấy mặt Mateo mất chi tiết.
- Rig llorona sửa theo Cổng 2c (voan ren mờ, tóc gợn sóng, cổ cao ren, tay áo bó, ống tay mảnh): `preview/rigs-sheet.png`. Thêm action `lean-close`, `reach-fall`.

## Sửa v2 (Cổng 3 lỗi nhỏ), audio giữ nguyên
- #33 (53.13 s, "Never answer her"): bỏ insert ba-ngón tối; nay cảnh adobe sáng nến, bà ngoại (silhouette) nắm cổ tay Mateo, mặt Mateo rõ.
- #42 (69.5 s): ecu mắt Mateo zoom 6.0; #43 giữ Llorona lớn hơn trên nước (giữ nguyên).
- #63 (110.3 s): bỏ glint/flare chữ thập; mặt Llorona lộ ngay.
- Phụ đề: `build.sh` thêm bước gom cụm theo nghĩa (danh sách phrase): "HE DID NOT TURN" / "AND HE DID NOT ANSWER", "GRIEF TOOK HER MIND", "THE CRY IS THE SAME:", ...; wrap 2 dòng tránh ngắt sau a/the/and. Còn vài chỗ xuống dòng gần (vd. "WHO ABANDONED / HER", "THEN FROM / THE CEILING") nhưng không cắt cụm.
- Sheet `preview/la-llorona-sheet.jpg` nay 12 khung: #31, #33 (x2), #42 (x2), #43, #52 ("HE DID NOT TURN"), #63 (x3), 2 khung phụ đề.
