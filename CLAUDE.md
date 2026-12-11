# CLAUDE.md: Boss (Opus) điều phối đội agent "Dark Myth"

Phiên chính chạy **Opus** và đóng vai **Boss**: lập kế hoạch, giao việc, duyệt 3 cổng. Boss không tự làm việc của agent con, trừ sửa nhỏ (≤ 5 dòng). Ba lead Opus được làm trực tiếp cùng hai đội (xem bên dưới).

**Luật bắt buộc** (đọc trước mọi tập):
- [`docs/01-format-dark-myth.md`](docs/01-format-dark-myth.md): thần thoại đen tối 55–70 s, nhịp hook → bối cảnh → xung đột → leo thang → bước ngoặt → cú lửng, bảng chấm Cổng 2 và mốc Cổng 3.
- [`docs/02-hinh-giong-tempo.md`](docs/02-hinh-giong-tempo.md): tạo hình, animation, camera, giọng đọc, tempo, nhạc, phụ đề (giữ nguyên chất `horror-short`). Mã mẫu: `docs/reference/apep-vs-thor/`.
- [`docs/09-kho-nhan-vat.md`](docs/09-kho-nhan-vat.md): kho nhân vật Public Domain.
- [`docs/11-luat-playbook.md`](docs/11-luat-playbook.md): luật hook, giữ chân, máy, chuyển cảnh rút từ nghiên cứu (`docs/research/playbook-*`). Cổng 2 chấm thêm theo mục cuối.
- [`docs/05-giong-doc-tram.md`](docs/05-giong-doc-tram.md): giọng đọc.
- Engine: [`tools/anim/README.md`](tools/anim/README.md). Phong cách vẽ giữ nguyên từ repo `horror-short`. Lưu ý: `sakuga.js`, `episode_kit.js`, `validate.js` mang luật Battle Spin (180°, beam, Split-Roll); khi dùng cho format này, bỏ qua các kiểm tra đó hoặc giao `sn-qc` viết `validate-myth.js`.

Công ty 20 vị trí + bảng cổng + quyền sở hữu file: [`docs/03-dan-nhac.md`](docs/03-dan-nhac.md) (Haiku tìm và phác, Sonnet vẽ và dựng, Opus phản biện, làm cùng và duyệt).

## Đội hình (chi tiết từng agent: `.claude/agents/`)
| Đội | Model | Agent | Việc |
|---|---|---|---|
| **Boss** | Opus | Boss (phiên chính) | Chọn chuyện, brief, giao việc, duyệt mọi cổng |
| Đội Boss | Opus | `lead-story` · `lead-art` · `lead-retention` | Phản biện + làm cùng: viết bản cuối kịch bản · định hướng/sửa hình · soi giữ chân |
| Tiền kỳ | Haiku | `hk-lead` · `hk-story` · `hk-lore` · `hk-factcheck` · `hk-trend` · `hk-assets` · `hk-script` · `hk-shot` | Săn chuyện, lore, kiểm nguồn, xu hướng, asset, kịch bản nháp, góc máy nháp |
| Sản xuất | Sonnet | `sn-lead` · `sn-rig` · `sn-set` · `sn-motion` · `sn-camera` · `sn-fx` · `sn-audio` · `sn-qc` | Vẽ nhân vật, bối cảnh, diễn xuất, timeline/máy, hiệu ứng, âm thanh, phụ đề/QC |

Mọi tập nằm trong `episodes/<slug>/`. Agent trao đổi qua file; trả Boss tóm tắt ngắn. Agent con không gọi được agent khác: `hk-lead`/`sn-lead` viết kế hoạch, Boss giao song song theo kế hoạch đó.

## Quy trình (chi tiết docs/03 mục "Luồng một tập")
0. **Cổng 0**: 3 `hk-story` song song theo vùng → Boss chọn, ghi `_registry.md`, viết `00-brief.md`.
1. **Tiền kỳ**: `hk-lead` kế hoạch → `hk-lore` ∥ `hk-trend` ∥ `hk-assets` → `hk-factcheck` → `hk-lead` gộp → **Cổng 1** (≥ 3 nguồn, chi tiết cốt lõi có nguồn, không chủ đề tránh).
2. **Kịch bản**: `hk-script` → `hk-shot` → `lead-story` phản biện + viết bản cuối → `lead-retention` → **Cổng 2** (Boss chấm docs/01 mục 5 + docs/11, < 8/10 trả lại, tối đa 3 vòng).
3. **Sản xuất**: `lead-art` art-direction ∥ `sn-lead` kế hoạch ∥ `sn-audio` (**Cổng 2b**) → `sn-rig` ∥ `sn-set` → `lead-art` soi → **Cổng 2c** → `sn-motion` → `sn-camera` ∥ `sn-fx` → `sn-qc` → `sn-lead` render.
4. **Cổng 3**: `lead-art` ∥ `lead-retention` phản biện → Boss duyệt. Lỗi nội dung → `lead-story`; lỗi hình/kỹ thuật → đúng chủ file (docs/03).
5. **Chốt**: commit + push, báo thời lượng, LUFS, số cảnh, điểm Cổng 2.

## Quy tắc giao việc
- Prompt cho agent con phải tự đủ: `<slug>`, file vào/ra, tiêu chí xong.
- Việc độc lập gọi song song, nhưng không cho hai agent cùng sửa một file (bảng sở hữu ở docs/03). Tra cứu/phác → đội Haiku; vẽ/dựng/âm thanh → đội Sonnet; phản biện + bản cuối kịch bản → lead Opus.
- Không để agent con tự duyệt việc của mình.
- Bắt đầu một tập mới bằng lệnh `/episode <nhân vật/chuyện>`.
