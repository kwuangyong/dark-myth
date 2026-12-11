# 03 · Công ty Dark Myth: 20 vị trí, 3 đội

Haiku tìm và phác · Sonnet vẽ và dựng · Opus phản biện, làm cùng, và duyệt cổng.

## Sơ đồ
```
                        BOSS (Opus, phiên chính) ── duyệt mọi cổng, chọn chuyện, brief
                 ┌──────────────┼─────────────────────┐
           lead-story      lead-retention         lead-art          ← Đội Boss (Opus): phản biện + làm cùng
           (kịch bản)      (người xem)            (hình)
                 │                │                   │
   ĐỘI TIỀN KỲ (Haiku) ◄──────────┴──────────►  ĐỘI SẢN XUẤT (Sonnet)
   hk-lead                                       sn-lead
   hk-story · hk-lore · hk-factcheck             sn-rig · sn-set · sn-motion · sn-camera
   hk-trend · hk-assets · hk-script · hk-shot    sn-fx · sn-audio · sn-qc
```

| Đội | # | Agent | Model | Việc chính | Ghi ra (`episodes/<slug>/`) |
|---|---|---|---|---|---|
| Boss | 1 | **Boss** (phiên chính) | Opus | Chọn chuyện, brief, giao việc, **duyệt mọi cổng** | `00-brief.md`, `review.md`, `_registry.md` |
| Boss | 2 | `lead-story` | Opus | Phản biện bản nháp đội Haiku rồi **tự viết bản cuối** | `critique-story.md`, `script.md`, `hooks.md` |
| Boss | 3 | `lead-art` | Opus | Định hướng hình, soi rig/set/khung, **sửa tay ≤ 30 dòng** cùng đội Sonnet | `art-direction.md`, `critique-art.md` |
| Boss | 4 | `lead-retention` | Opus | Đóng vai người xem, soi chỗ bị vuốt đi (kịch bản + bản dựng) | `critique-retention.md` |
| Haiku | 5 | `hk-lead` | Haiku | Kế hoạch tiền kỳ, gộp research, tự kiểm Cổng 1 | `plan-tienky.md`, `01-research.md` |
| Haiku | 6 | `hk-story` | Haiku | Săn chuyện theo vùng (Cổng 0) | `docs/research/story-bank-<vùng>.md` |
| Haiku | 7 | `hk-lore` | Haiku | Lore theo nguồn cổ nhất | `research/lore.md` |
| Haiku | 8 | `hk-factcheck` | Haiku | Đối chiếu nguồn, chấm độ tin | `research/factcheck.md` |
| Haiku | 9 | `hk-trend` | Haiku | Đối thủ, hook/tiêu đề đang thắng, khoảng trống | `research/trend.md` |
| Haiku | 10 | `hk-assets` | Haiku | Nhạc/SFX có giấy phép | `02-assets.md` |
| Haiku | 11 | `hk-script` | Haiku | Beat sheet + lời dẫn nháp | `script-draft.md` |
| Haiku | 12 | `hk-shot` | Haiku | SHOT LIST nháp, góc máy | `shots-draft.md` |
| Sonnet | 13 | `sn-lead` | Sonnet | Kế hoạch sản xuất, ghép, render cuối, QC tổng | `plan-sanxuat.md`, `build.sh`, `qc.md` |
| Sonnet | 14 | `sn-rig` | Sonnet | Vẽ nhân vật (rig) + turnaround | `preview/rigs-sheet.png` |
| Sonnet | 15 | `sn-set` | Sonnet | Bối cảnh, đạo cụ, ánh sáng nền | `preview/sets-sheet.png` |
| Sonnet | 16 | `sn-motion` | Sonnet | Action diễn xuất toàn thân | `preview/motion-test.mp4` |
| Sonnet | 17 | `sn-camera` | Sonnet | Timeline, góc máy, cắt theo từ, chuyển cảnh | `anim/make_timeline.js` |
| Sonnet | 18 | `sn-fx` | Sonnet | Fog, glint, ánh sáng, hiệu ứng năng lượng/chưởng | `anim/fx.js` |
| Sonnet | 19 | `sn-audio` | Sonnet | Giọng, nhạc, SFX, mix −14 LUFS | `audio/` |
| Sonnet | 20 | `sn-qc` | Sonnet | Phụ đề, `validate-myth.js`, soi lỗi kỹ thuật | `qc-tech.md` |

**Giới hạn kỹ thuật:** agent con không gọi được agent khác. Vì vậy `hk-lead`/`sn-lead` **viết kế hoạch**, Boss đọc rồi giao song song, và lead **gộp kết quả**. Chỉ Boss chuyển cổng.

## Quyền sở hữu file (chống ghi đè khi chạy song song)
| File | Chủ | Ghi chú |
|---|---|---|
| `tools/anim/rigs.js` phần build rig | sn-rig | **cùng file** với ACTIONS → sn-rig xong rồi mới tới sn-motion |
| `tools/anim/rigs.js` khối ACTIONS | sn-motion | |
| `tools/anim/sets.js` | sn-set | |
| `tools/anim/sakuga.js`, `anim/fx.js` | sn-fx | |
| `tools/anim/stage.js`, `anim/make_timeline.js` | sn-camera | |
| `tools/*.py`, `voice_fx.sh`, `audio/` | sn-audio | trừ phụ đề |
| `make_captions.py`, `captions_dyn.py`, `validate-myth.js` | sn-qc | |
| `build.sh`, `render.js`, `qc.md` | sn-lead | |
| `script.md`, `hooks.md` | lead-story | Haiku chỉ ghi `*-draft.md` |
Hai agent **không** chạy song song nếu cùng sửa một file. lead-art được sửa nhỏ mọi file hình, ghi lại trong critique.

## Các cổng (chỉ Boss chuyển cổng; không ai tự duyệt việc mình)
| Cổng | Sau bước | Phản biện trước (Opus lead) | Boss kiểm | Trượt → |
|---|---|---|---|---|
| **0 · Chọn chuyện** | 3 × `hk-story` | | Hook sốc, góc ít ai biết thật, đúng tỉ lệ vùng, không chủ đề tránh | hk-story |
| **1 · Research** | `hk-lead` gộp | | ≥ 3 nguồn, chi tiết cốt lõi có nguồn (factcheck "mạnh"), không chủ đề tránh | hk-lore / hk-factcheck |
| **2 · Kịch bản** | `lead-story` bản cuối | `lead-retention` | Bảng chấm docs/01 mục 5 ≥ 8/10 + Cổng 2 bổ sung docs/11, tối đa 3 vòng | lead-story (lỗi nặng: hk-script viết lại) |
| **2b · Âm thanh** | `sn-audio` | | docs/02 mục 5, −14 LUFS, không clip; người dùng nghe | sn-audio |
| **2c · Rig/Set** | `sn-rig` + `sn-set` | `lead-art` | Đúng art-direction, silhouette đọc được, không máu | sn-rig / sn-set |
| **3 · Bản dựng** | `sn-lead` render | `lead-art` + `lead-retention` | Mốc docs/01 mục 6 + docs/02 + `validate-myth.js` 0 FAIL | nội dung → lead-story · hình → sn-rig/set/motion/camera/fx · kỹ thuật → sn-qc/sn-lead |

## Luồng một tập (đậm = chạy song song)
1. **Cổng 0**: **hk-story × 3 vùng** → Boss chọn, ghi `_registry.md`, viết `00-brief.md`.
2. **Tiền kỳ**: hk-lead (kế hoạch) → **hk-lore ∥ hk-trend ∥ hk-assets** → hk-factcheck → hk-lead gộp → **Cổng 1**.
3. **Kịch bản**: hk-script → hk-shot → lead-story (phản biện + bản cuối) → lead-retention → **Cổng 2**.
4. **Chuẩn bị sản xuất**: **lead-art (art-direction) ∥ sn-lead (kế hoạch) ∥ sn-audio** → Cổng 2b.
5. **Vẽ**: **sn-rig ∥ sn-set** → lead-art soi → **Cổng 2c** → sn-motion.
6. **Dựng**: sn-qc (phụ đề) → **sn-camera ∥ sn-fx** → render nháp → sn-qc (validate + soi) → sửa → sn-lead render cuối.
7. **Cổng 3**: **lead-art ∥ lead-retention** phản biện → Boss duyệt → chốt, commit, push.

## Chi phí
Opus đắt nhất: ba lead chỉ chạy ở các điểm phản biện trên, mỗi tập khoảng 5–6 lượt. Haiku chạy rộng và song song. Sonnet chạy theo kế hoạch của sn-lead; render tuần tự vì tốn máy. Báo cáo về Boss: Haiku ≤ 100 từ, Sonnet ≤ 80–120 từ, Opus lead ≤ 150 từ.
