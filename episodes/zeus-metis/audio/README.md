# audio/ - zeus-metis (script vòng 2, 257 từ). Toàn bộ tổng hợp bằng code, không giấy phép.
**mix-test.mp3 104.81 s, -14.0 LUFS, LRA 2.2, true peak ~ -3.3 dBFS (đã làm sạch rè, xem cuối).** voice_dark.wav 104.2 s. Đỉnh clip giọng cao nhất -2.97 dBFS (không clip); "Not... yet." -4.5 dBFS.
Dựng lại: `cd audio && export PYTHONPATH=../../../tools && python3 make_voice.py && python3 post_voice.py && python3 make_music.py && bash mix_test.sh`
(cần `pip install kokoro-onnx scipy soundfile`; model Kokoro tự tải về ~/.cache/horror-short/kokoro.)
## Giọng
- Lời dẫn: Kokoro 60% am_onyx + 40% bm_george, speed 1.2 (câu hook 1.3), `voice_fx.sh deep`. Các dòng `>` bỏ chú thích ngoặc đơn. Respell chỉ cho TTS: Metis -> "Meetiss" (mi:tis), Rhea -> "Reea"; Apollodorus, Hesiod, Hephaestus, Prometheus, Cronus, Othrys kiểm bằng phonemizer (đúng). Không chạy được transcribe_words.py (huggingface bị proxy chặn) nên words.json căn từ âm thanh (phân đoạn + chia theo âm tiết, độ lệch ~0,1 s).
- "Not... yet.": Kokoro af_nicole (nữ), khô, gần tai, lớp thở nhiễu theo đường bao + lớp bóng lệch 28 ms/+50 cent (-9 dB), nghỉ giữa hai từ 0,34 s.
## Nhịp (sections.json marks, giây): hook 0 / snap 3,1 / hammer 63,0 / hatchet_end 73,28 -> im (chỉ bass thấp) -> crash 74,86 (sub drop + gốm rạn + sét) / music_cut 89,21 (tắt phụt trước "But the wine") / im hẳn DUY NHẤT 96,2-96,98 (0,78 s; mọi chỗ im khác đã lấp) / eye_open 96,98 (stinger ngắn) / whisper 97,48 / CTA 100,66.
Giọng thật nhanh hơn dự kiến META ~3,5 s: sn-camera/sn-fx canh cảnh theo `sections.json` + `words.json`, không theo giờ trong script.
## Nhạc/SFX (make_music.py)
Drone bass-lyre D (Phrygian), lyre gảy thưa, gió bão, sấm; tim đập tăng nhịp từ "But Earth..." đến hết câu rìu; "hammer" = tiếng kim loại trong sọ đi theo nhịp tim; sét, gốm rạn (sàn, "father", bóng tường, crash), chén bạc leng keng/lăn, rượu gợn theo nhịp tim sau cú tắt nhạc. Không trống chiến trận. `cues.json` = mốc cho sn-fx.

## Phụ đề (sn-qc)
- Sinh: `cd episodes/zeus-metis && python3 ../../tools/make_captions.py audio/words.json --script script.md -o audio/captions.ass --max-words 4 --max-chars 18 --size 92` (speaker `whisper` = "Not… yet." chữ 70 %, nghiêng, lavender, fade).
- Sau khi có timeline (sn-camera): `python3 tools/anim/captions_dyn.py episodes/zeus-metis/audio/captions.ass episodes/zeus-metis/anim/timeline.json episodes/zeus-metis/audio/captions-dyn.ass` rồi dựng bằng captions-dyn.ass. Dải thấp mặc định y=1590 (docs/11 an toàn 1560–1700: dùng `--low 1620`).
- QC: `node tools/anim/validate-myth.js episodes/zeus-metis/anim/timeline.json --variant full --allow-long "104 s, Boss duyet" --turn 74.86 --max-shot 2.5`

## Sửa Cổng 3 (điểm 4 retention)
- Words/sections/cues không đổi (cues.json chỉ sinh lại, mốc y nguyên). Chỉ còn một nhịp im: nhạc tắt 89,21 -> im 96,2-96,98 -> stinger mắt 96,98 -> thì thầm 97,48.
- Lấp im thừa trong make_music.py (`bedfill`): drone D + gió thấp + rượu gợn dưới 89,5-96,2 (trước đó chết lặng 93,5-96,5), khe 98,0-98,95 giữa "Not"/"yet" (rất nhỏ), 99,7-100,8 trước CTA.
- 76,9-78,3: nhạc hạ -10 dB từ 77,2 đến 77,85 (khe sau "gold"), sấm "shout" 77,94 trở lại nguyên mức; đo mix: -12 -> -34 dB -> -12.

## Làm sạch rè (nghe thử: "SFX rè rè")
- make_music.py: `noise()` lọc thấp 4,5 kHz; gió giảm noise (700->500 Hz, lớp cao 2,8k -> 1,4k, gain /5), sấm noise 16->9, whoosh gain 5->2,2, sét/clang/crackle giảm hp-noise, bỏ hiss 5-6 kHz (crash, rót rượu), bỏ tanh ở impact/sét/gốm/master; gốm nứt giữ ping 2,7-5,2 kHz (lọc 6 kHz). Mọi SFX fade vào/ra 12 ms trong `put()`; master: hp 25 Hz, lp 7 kHz, trừ DC.
- Phổ >6 kHz (tỷ lệ năng lượng): music.wav 14,0% (-8,5 dB) -> 0,05% (-33 dB); mix-test.mp3 1,54% (-18,1 dB) -> 0,80% (-21,0 dB, phần còn lại là giọng 0,88%). DC ~0, không clip. Giọng voice_dark: không rè đáng kể, giữ nguyên. words/sections/cues không đổi.
