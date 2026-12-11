# audio/ - zeus-metis (script vòng 2, 257 từ). Toàn bộ tổng hợp bằng code, không giấy phép.
**mix-test.mp3 104.81 s, -14.0 LUFS, LRA 2.1, true peak -3.2 dBFS.** voice_dark.wav 104.2 s. Đỉnh clip giọng cao nhất -2.97 dBFS (không clip); "Not... yet." -4.5 dBFS.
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
