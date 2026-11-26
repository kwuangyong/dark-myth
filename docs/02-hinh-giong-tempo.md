# 02 · Hình, giọng, tempo (giữ nguyên chất `horror-short`)

Luật bắt buộc, chép từ `horror-short` docs/07 mục 8, 9, 11, 12, 13 và docs/08 mục H, chỉ bỏ phần riêng của trận đánh. Mã tham chiếu đã chạy thật: `docs/reference/apep-vs-thor/` (giọng `audio-anim/make_voice.py` + `post_voice.py`, nhạc `make_music.py`, mix `mix_test.sh`, timeline `anim/make_timeline.js`, dựng `build-anim.sh`). Tập mới **sao chép rồi sửa** từ đó, không viết lại từ đầu.

## 1. Engine (cấm ảnh tĩnh)
- 100% dựng bằng engine khớp xương SVG `tools/anim/`: `rigs.js` · `stage.js` (cảnh, camera, shot) · `sakuga.js` (fx, letterbox, embers, aura, rise) · `render.js` (Playwright → mp4) · timeline `episodes/<slug>/anim/make_timeline.js` cắt theo mốc từ `words.json`.
- **CẤM**: ảnh tĩnh + Ken Burns, slideshow, chữ giải thích dài.
- Nhân vật chưa có rig → producer thêm vào `rigs.js` trước (turnaround + 3 pose chính, Boss duyệt).

## 2. Tạo hình
**Phong cách chung**: flat-vector, **không viền**, khối hình rõ, nền tối có ánh trăng/ánh lửa, máu chỉ ở mức hoạt hình (thần thoại đen tối: ưu tiên bóng và lộ diện, gần như không máu).

| | Con người / thần | Thực thể / quái |
|---|---|---|
| Cảm giác | Mong manh hoặc thần thánh | Kinh dị, bệnh hoạn, bất ổn |
| Shape | Khối vững, đường cong, đối xứng | Tam giác, gai nhọn, **bất đối xứng** (tay quá dài, cổ gãy, miệng xé tới mang tai) |
| Ánh sáng | `rim` rõ; thần có `aura` 2–3 lớp theo nguồn (Hy Lạp vàng–trắng, Bắc Âu xanh băng–trắng, Ai Cập vàng kim–lam, Celtic bạc–xanh trăng, Nhật trắng–đỏ son, Lưỡng Hà đồng–lam) | `aura` màu bệnh hoạn (xanh độc, tím, đỏ máu) + `rim` đủ để không chìm nền |
| Mắt | `glint`, đọc được ở cảnh cận | Phát sáng dị dạng (đồng tử dọc, xoáy) hoặc đen kịt |
| Chi tiết | Ký hiệu/phù chú phát sáng khi dùng phép | Gân sáng, vết nứt, nhầy |
| Nguồn | Theo văn bản gốc; **không lấy thiết kế phim/game/anime** | Như vậy |

- **Quy mô**: thực thể khổng lồ theo lore (Apep, Humbaba…) áp đảo khung hình, nhân vật người ~1/4–1/5; góc thấp + cảnh rộng cực xa, có sương xa. Thực thể cỡ người giữ cỡ người.
- **Ngoại lệ an toàn**: thực thể hình trẻ con → kinh dị bằng mắt, da, tư thế; không máu.

## 3. Animation
- **Mọi nhân vật luôn chuyển động**: idle có thở/đung đưa; không pose đứng im quá 1 cảnh.
- **Anticipation → action → follow-through**: lấy đà 0.2–0.4 s, ra đòn/hành động nhanh 0.1–0.2 s, dư âm (tóc, áo, đuôi) 0.3–0.6 s.
- **Impact / jump-scare frame** = `flash` 0.1–0.15 s + `shake` + recoil, có thể `freeze` 2–4 khung.
- **Thực thể chuyển động giật cục** (stop-start, nghiêng đầu đột ngột); người chuyển động mượt.
- `talk` mở miệng theo biên độ giọng; đổi pose bằng `blend` 0.15–0.25 s; ease `out`/`outBack` cho hành động mạnh, `in` cho rơi/ngã.
- Pose override (`pose:{}`) để tăng `eyeGlow`, đổi tư thế mà không cần action mới.

## 4. Camera & continuity
- **Đa góc (người dùng chốt)**: mỗi câu lời dẫn 2–3 góc; không hai cảnh liền nhau cùng loại shot; xoay wide → mid → cu → ecu → low → over-shoulder → pov → dutch; **≥ 40% cảnh là cận mặt** (cu/ecu: mắt, miệng, tay, biểu cảm).
- **Không khung nào đứng máy**: mọi shot có `push` + `pan`; `dutch` khi điều dị thường xảy ra; `slow` + `crash` ở bước ngoặt; whip-pan nối cảnh theo hướng chuyển động.
- Sau 2–3 cảnh cận phải có 1 cảnh rộng định vị. Giữ trục: thực thể một phía, người phía đối diện trong cùng chuỗi (luật 180° tinh thần như `render.js --check`).
- Tối đa 2–3 địa điểm mỗi tập; cú lửng quay lại địa điểm đã thấy (khác giờ/ánh sáng).
- Letterbox + embers/fog bật trong các nhịp căng.

## 4b. Công thức góc máy kinh dị (Boss chốt từ `docs/research/horror-camera.md` mục 5)
| Nhịp | Góc chính | Chuyển động | Nhịp cắt |
|---|---|---|---|
| Hook | ECU mắt/miệng thực thể, góc thấp | push nhanh → whip | 3 cảnh × 1.5–2 s |
| Bối cảnh | Rộng, nhân vật nhỏ, **khoảng trống lớn** | push-in cực chậm (2–3%/3 s) | 2–2.5 s |
| Cài quy tắc | Cận đạo cụ/tay; qua vai; **quay xuyên vật chắn** (cửa, cột, mành) | push chậm | 2–2.5 s |
| Leo thang | **POV** xen **thực thể mờ ở hậu cảnh** (người xem thấy trước nhân vật); dutch; thấp/cao luân phiên | whip theo chuyển động, push-in POV | nhanh dần 2.0 → 1.6 → 1.2 s |
| Bước ngoặt | Thấp ngang tầm thực thể + cận mặt nhân vật | **hold 2–3 khung** → slow-mo + crash, flash | 2–3 cảnh |
| Cú lửng | Rộng quay lại nơi cũ khác ánh sáng → cận lộ diện | pull-out/push cực chậm, hold cuối 1.5–2 s, không flash | 2–3 cảnh |
- **Ngoại lệ "đứng máy"**: cảnh tĩnh kiểu J-horror dùng push cực chậm 2–3% (không đứng hẳn).
- **Khung dọc 9:16**: mắt nhân vật trên đường 1/3 trên; khoảng trống phía trên/sau lưng để thực thể có thể xuất hiện; dựng riêng cho dọc.

## 5. Giọng đọc & tempo (tempo vừa, dễ hiểu)
- **Lời dẫn mặc định (người dùng chốt 2026-11-26)**: Kokoro-82M blend **60% am_onyx + 40% bm_george** qua `tools/tts_kokoro.py --fx deep`, tempo ~ rate +12%, nghỉ 0.30–0.35 s; mốc từng từ bằng `tools/transcribe_words.py`.
- Dự phòng: edge-tts `en-US-ChristopherNeural` (`--proxy "$HTTPS_PROXY"`, host `speech.platform.bing.com`), pitch −10Hz, **rate +10–15% (mặc định +12%)**, nghỉ giữa câu **0.30–0.35 s**, rồi `tools/voice_fx.sh deep`. Chi tiết chất giọng: `docs/05-giong-doc-tram.md`.
- Giọng nhân vật đa tầng, chậm hơn lời dẫn ~20%: **thực thể** = giọng chính hạ pitch + lớp thì thầm lệch ~40 ms + lớp rít/méo + lớp bóng trầm; **thần** = trầm vang + reverb sảnh; **người** = giọng thường, khô; **trẻ con** = thì thầm.
- Mật độ: **~2.5 từ/giây** (như `horror-short`: 200–240 từ / 85–100 s) → 150–180 từ cho 55–70 s; **~1.7–2 s/cảnh**.

## 6. Nhạc & mix
- Tổng hợp bằng code (sửa từ `docs/reference/apep-vs-thor/audio-anim/make_music.py`): **drone + tim đập/gió**, không trống chiến trận; nhịp tim nhanh dần ở leo thang; stinger tại hook, bước ngoặt, lộ diện; sub drop ở bước ngoặt; **tắt phụt** trước câu thì thầm.
- Mix **−14 LUFS** (loudnorm 2 lượt + limiter), true peak ≤ −1 dBTP.

## 7. Phụ đề & chữ
- `tools/make_captions.py --font "Bebas Neue" --size 92 --max-words 4 --max-chars 22`; không cụm nào vượt câu; từ khóa `*...*` tô đỏ.
- `tools/anim/captions_dyn.py`: dời phụ đề xuống dải thấp ở `cu`/`ecu`/`reaction`/`low`; không đè mặt, không trong letterbox.
- Chữ trên màn chỉ: câu hook, tên thực thể (1 lần), CTA cuối.
