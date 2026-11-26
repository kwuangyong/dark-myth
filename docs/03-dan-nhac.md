# 03 · Dàn nhạc agent: Haiku tìm, Sonnet làm, Opus duyệt

| Tầng | Model | Agent | Làm | Không làm |
|---|---|---|---|---|
| Nghiên cứu | **Haiku** | `scout` | `stories` (săn chuyện theo vùng), `lore` (nghiên cứu sâu 1 chuyện), `assets` (nhạc/SFX có giấy phép), `trend` | Chọn chuyện, viết, dựng |
| Sản xuất | **Sonnet** | `writer` | Kịch bản `script.md`, `hooks.md` | Tự duyệt |
| Sản xuất | **Sonnet** | `producer` | Giọng, nhạc, mix, rig, timeline, render, QC | Tự duyệt, sửa nội dung kịch bản |
| Duyệt | **Opus** | Boss (phiên chính) | Chọn chuyện, brief, **mọi cổng**, quyết định cuối | Làm thay agent con (trừ sửa ≤ 5 dòng) |

## Các cổng (chỉ Opus chuyển cổng)
| Cổng | Sau bước | Opus kiểm | Trượt → |
|---|---|---|---|
| **0 · Chọn chuyện** | `scout stories` | Hook đủ sốc, góc ít ai biết thật, ít đối thủ, đúng tỉ lệ vùng, không chủ đề tránh | `scout` săn thêm |
| **1 · Research** | `scout lore` | ≥ 3 nguồn, quy tắc + cái giá + tạo hình có nguồn | `scout` |
| **2 · Kịch bản** | `writer` | Bảng chấm docs/01 mục 5, ≥ 8/10, tối đa 3 vòng | `writer` |
| **2b · Âm thanh** | `producer` mix-test | Giọng/tempo đúng docs/02 mục 5, −14 LUFS; người dùng nghe | `producer` |
| **2c · Rig mới** | `producer` turnaround | Đúng phong cách docs/02 mục 2, theo nguồn | `producer` |
| **3 · Bản dựng** | `producer` render | Mốc docs/01 mục 6 + docs/02 | nội dung → `writer`, kỹ thuật → `producer` |

## Luồng chạy
1. Kho chuyện: Opus giao **3 `scout stories` song song** (vd. Nhật / Ai Cập + Lưỡng Hà / Hy Lạp + Bắc Âu) → Cổng 0, Opus chọn và ghi `episodes/_registry.md`.
2. Mỗi tập: `/episode <chuyện>` chạy Cổng 1 → 3.
3. Nhiều tập cùng lúc: research và kịch bản các tập độc lập được giao song song; `producer` dựng tuần tự (tốn máy).
4. Agent trao đổi qua file, trả Opus tóm tắt ≤ 150 từ. Prompt giao việc phải tự đủ: slug, file vào/ra, tiêu chí xong.
