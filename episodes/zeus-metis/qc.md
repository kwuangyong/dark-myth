# QC final - zeus-metis (sn-lead render)
File: preview/zeus-metis.mp4 (83 MB). Dựng: `bash episodes/zeus-metis/build.sh` (render ~44 phút, 4 worker).

| Mục | Kết quả |
|---|---|
| Video | h264 yuv420p 1080x1920, 30/1 CFR (dt bất thường = 0), 3143 frame, ~6,15 Mb/s, CRF 17 (render khung CRF 16) |
| Audio | AAC 192k (đo 183k), 48 kHz |
| Thời lượng | video 104,767 s, audio 104,770 s, start 0/0 -> lệch A/V ~3 ms (< 50 ms). Timeline 104,81 s (thiếu 1 frame, do -shortest/làm tròn) |
| Loudness | -14,0 LUFS, LRA 2,1 LU, true peak -3,5 dBFS (<= -1) |
| mpdecimate | giữ 3093/3143 frame; 50 frame bị coi là trùng (cảnh tĩnh/mờ/đen ngắn), không có khoảng nhảy > 0,1 s |
| 180-RULE | OK |
| validate-myth | 0 FAIL, 1 WARN (cảnh dài > 2,5 s tại 99,8, đã cho phép), 15 PASS; 68 cảnh, 47% cận mặt, crash 74,1 / 83,7, hook 1,5 s |
| Sheet | preview/final-sheet.jpg (24 khung): không khung đen/lỗi; khung 21 (~92 s) gần tối có chủ đích (khoảng im 96,2-96,98) |

## Lỗi còn lại (không sửa, file của agent khác)
- Phụ đề (--low 1620) vài chỗ đè thân/ngực nhân vật ở cảnh trung (vd "MARRIED HER", "BUT NO ONE", "LEANED TOWARD HIM"); không đè mặt. Chủ: sn-qc/sn-camera nếu muốn nâng khung.
- Khung "NOT" (~97,5 s) phụ đề nhỏ nằm sát đáy, ổn.
- captions_dyn.py cảnh báo DeprecationWarning (vô hại).
