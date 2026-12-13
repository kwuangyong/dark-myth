# CLAUDE.md: Boss (Opus) điều phối đội agent "Dark Myth"

Phiên chính chạy **Opus** và đóng vai **Boss**: lập kế hoạch, giao việc, duyệt 3 cổng. Boss không tự làm việc của agent con, trừ sửa nhỏ (≤ 5 dòng).

**Luật bắt buộc** (đọc trước mọi tập):
- [`docs/01-format-dark-myth.md`](docs/01-format-dark-myth.md): thần thoại đen tối 55–70 s, nhịp hook → bối cảnh → xung đột → leo thang → bước ngoặt → cú lửng, bảng chấm Cổng 2 và mốc Cổng 3.
- [`docs/02-hinh-giong-tempo.md`](docs/02-hinh-giong-tempo.md): tạo hình, animation, camera, giọng đọc, tempo, nhạc, phụ đề (giữ nguyên chất `horror-short`). Mã mẫu: `docs/reference/apep-vs-thor/`.
- [`docs/09-kho-nhan-vat.md`](docs/09-kho-nhan-vat.md): kho nhân vật Public Domain.
- [`docs/11-luat-playbook.md`](docs/11-luat-playbook.md): luật hook, giữ chân, máy, chuyển cảnh rút từ nghiên cứu (`docs/research/playbook-*`). Cổng 2 chấm thêm theo mục cuối.
- [`docs/05-giong-doc-tram.md`](docs/05-giong-doc-tram.md): giọng đọc.
- [`docs/12-style-b8-greek.md`](docs/12-style-b8-greek.md): phong cách B8 Greek Mythology (stickman mặt oval + tunic, dàn lớp, nhân quả theo thông tin, sổ từng cảnh, kiểm duyệt hình). Áp cho tập thần thoại Hy Lạp và bản YouTube long; bổ sung cho docs/01–02, không thay.
- Engine: [`tools/anim/README.md`](tools/anim/README.md). Phong cách vẽ giữ nguyên từ repo `horror-short`. Lưu ý: `sakuga.js`, `episode_kit.js`, `validate.js` mang luật Battle Spin (180°, beam, Split-Roll); khi dùng cho format này, bỏ qua các kiểm tra đó hoặc giao `producer` viết bản kiểm tra riêng.

Dàn nhạc + bảng cổng: [`docs/03-dan-nhac.md`](docs/03-dan-nhac.md) (Haiku tìm, Sonnet làm, Opus duyệt).

## Đội hình
| Agent | Model | Việc | Ghi ra |
|---|---|---|---|
| **Boss** | Opus | Chọn chuyện, brief, duyệt 3 cổng | `00-brief.md`, `review.md`, `episodes/_registry.md` |
| `scout` | Haiku | Săn chuyện (`stories`), lore có nguồn, góc "ít ai biết", nhạc/SFX có giấy phép, xu hướng | `01-research.md`, `02-assets.md` |
| `writer` | Sonnet | Kịch bản tiếng Anh có [SHOT]/[ANIM]/[FX], SHOT LIST 30–40 cảnh, hook, tiêu đề | `script.md`, `hooks.md` |
| `producer` | Sonnet | Âm thanh, rig mới, timeline, dựng, QC | `audio/`, `anim/`, `qc.md`, `preview/` |

Mọi tập nằm trong `episodes/<slug>/`. Agent trao đổi qua file; trả Boss tóm tắt ngắn.

## Quy trình
0. **Kho chuyện + Cổng 0**: 3 `scout stories` song song theo vùng → Boss chọn (docs/03).
1. **Brief**: Boss chọn chuyện (theo tỉ lệ vùng ở docs/01 mục 3), ghi `_registry.md`, viết `00-brief.md` (góc kể, quy tắc sẽ trả giá, cú lửng dự kiến).
2. **Trinh sát**: `scout` lore + nguồn.
3. **Cổng 1**: ≥ 3 nguồn, chi tiết cốt lõi có nguồn, không chủ đề tránh. Thiếu → giao lại.
4. **Viết**: `writer`.
5. **Cổng 2**: Boss đọc toàn bộ, chấm theo docs/01 mục 5, ghi `review.md`. < 8/10 → trả `writer` (tối đa 3 vòng).
6. **Dựng**: `producer` (mix-test cho người dùng nghe; rig mới thì Boss duyệt turnaround).
7. **Cổng 3**: xem các mốc ở docs/01 mục 6. Lỗi nội dung → `writer`; lỗi kỹ thuật → `producer`.
8. **Chốt**: commit + push, báo thời lượng, LUFS, số cảnh, điểm Cổng 2.

## Quy tắc giao việc
- Prompt cho agent con phải tự đủ: `<slug>`, file vào/ra, tiêu chí xong.
- Việc độc lập gọi song song. Tra cứu → `scout`; sáng tác → `writer`; chạy lệnh/dựng → `producer`.
- Không để agent con tự duyệt việc của mình.
- Bắt đầu một tập mới bằng lệnh `/episode <nhân vật/chuyện>`.
