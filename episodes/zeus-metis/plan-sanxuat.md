# Plan sản xuất zeus-metis (sn-lead, lượt 1)
Mốc thật (audio/sections.json, words.json, cues.json; mix 104,2 s, giọng nhanh hơn META ~3,5 s): canh theo `words.json`, KHÔNG theo giây trong script. Script 64 cảnh ghi tới 106,5 s: sn-camera co tỉ lệ theo marks (hook 0, snap 3,1, cronus 5,24, apollodorus 17,56, married 27,68, warned 32,81, swallow_her 41,6, father 52,15, hammer 63,02, crash 74,86, athena 75,01, son 83,95, feast 85,81, music_cut 89,21, eye_open 96,98, cta 100,66). Cảnh cuối phải kết ≤ 104,17.

## Thứ tự và song song (bảng sở hữu docs/03)
1. Song song, khác file: sn-audio (chỉ vá nếu lệch cues), sn-qc (phụ đề + validate-myth.js), sn-camera bước A (khung make_timeline + stage.js HEADSZ/HEADOFF).
2. sn-motion (rigs.js khối ACTIONS; rig đã xong nên bắt đầu ngay, không chờ sn-rig). sn-rig/sn-set chỉ vá nếu sn-motion báo lỗi rig/set.
3. Sau motion: sn-camera bước B (ánh xạ cue vào action) song song sn-fx (anim/fx.js).
4. sn-qc soi bản ghép; sn-lead build.sh, render --check, qc.md.

## sn-motion (rigs.js ACTIONS) -> preview/motion-test.mp4
Ưu tiên diễn xuất toàn thân (vai, hông, trọng tâm, vạt áo trễ), mỗi action có anticipation + overshoot, không đứng tạo dáng.
**Bình gốm (kind `-bf`, 0–17 s gốc, ~0–15,5 s thật):**
- zeus-bf: `bf-keraunos-hold` (S#1–2: ngực nở, cằm nâng, bolt nghiêng), `bf-jaw-wide`/`sil` (#1 hàm mở bất thường; chỉ hợp lệ khi sil>0.7)
- cronus-bf: `bf-idle-breathe` (#4), `bf-eye-open` (#5, eyeGlow), `bf-sickle-turn` (#6: sickle + quay đầu chậm sang giá tã), `bf-lean-swallow` (#7: nghiêng người, jaw 1.0; #10 jaw 1→0)
- rhea-bf: `bf-swaddle` (#8: hold, bundle quấn vào, stone 1), `bf-offer-up` (#9 silhouette lưng, offer + nA/fA tay nâng, bước nhẹ)
- babe-bf: `bf-wriggle` (Zeus bé thoát, 15,5–17,0)
**SVG (từ 17,0 s gốc):**
- zeus: `idle-regal`, `speak-sweet` (+smile+eyeCold, #24), `grip-bolt` (#22, run tay), `listen-wary` (#20, look lệch), `fear-jaw` (#21), `walk` (#23, #30 bước dài), `stride-throne`/`sit-enthroned` (#15,#31), `spin-head` (#36), `clutch-head` + `shiv` (#38), `pain` 0→1 (#37, #46), `kneel-collapse` (#42–46, #53), `reach-up-brace` (#44 hai tay giơ đỡ), `roar` (nếu dùng), `toast` + `smile` (#56), `smile-fade` (#58), `hand-belly` + `belly` nhịp tim 0.15→0.8 (#29, #40, #59), `eyeCold`, `eyeWhite` (#64 chỉ cảnh này).
- zeus-shadow: `follow` (lag 2–3, #3 #30 #39), `jaw-open` sjaw 0.3→1.6 (#3, #26, #39), `hunch-cronus` (#31 scaleX 1.2 lean), `eye-open` sEye 0→1 (#62, #63).
- metis: `calm` (#12, #17), `offer-cup` hand-cup (#11), `wary` (#25), `plead`/`recoil` (#20, #24), `shift-water/fire/bird` (#26 nếu có), `swallowed-fade` glow 1→alpha 0 (#26), `idle`.
- cronus (SVG, hang othrys, #13 cảnh Metis đưa thuốc): `retch` (#13 gập người), `rage`.
- athena: `rise-from-light` (#48 rise 0→0.6, glow), `shout` (#50), `stand-guard`/`spear-raise` (#52–53).
- hephaestus: `raise-hatchet` 0.5→1 (#42), `swing-stop` (#45, dừng trước chạm).
- prop: chén lăn rỗng (#27, tái dùng #11), `kylix` beat (#57), `stone-swaddle` unwrap 1→0 (#8).
Xong khi: motion-test.mp4 mỗi action ≥ 1 clip, không rig xuyên/giật, silhouette đọc được ở 1/4 khung.

## sn-camera (anim/make_timeline.js, stage.js)
- stage.js: thêm `zeus-bf`, `cronus-bf`, `rhea-bf`, `babe-bf` vào HEADSZ/HEADOFF (zeus-bf đầu ~(8,-517) trước flip, cỡ ~190; cronus-bf/babe-bf nhân baked ×1.6/×2.4; rhea theo marker head).
- make_timeline.js: đọc words.json/sections.json, ánh xạ 64 cảnh (cắt theo từ; cảnh hook #1–#3 cứng theo snap 3,1: cắt thẳng #3→#4 không dip đen, J-cut "Because…" 4,9 gốc).
- #1–#10 (0–15,5 s thật): chuyển [SHOT] sang camera bình xoay: `cx` = bình xoay, `rot`, `theta` push-in; ecu/cu = giảm theta + zoom, KHÔNG dùng pan 3D. #7 KHUNG A và #26 KHUNG B cùng thông số cam (push 1.0→1.08, ground 0.88, sy 1.12); #55/#60 KHUNG C1/C2 cùng cam.
- Rạn 15,5–17,0 (crack 0→1), vỡ đúng 17,0 (`shatter`), flash trắng cắt sang SVG othrys/olympus; apollodorus_plate 17,56.
- Slow-mo #46–47 (0,4/0,3), crash 74,86 (+ 78,35 gốc quy theo cue), khoảng im 73,28–74,86 và 96,2–96,98, music_cut 89,21 (cắt sang C1 ở "But"), hold cuối #64.
- Đa số cảnh 1,2–2,3 s, tránh 180-RULE kiểu Battle Spin (bỏ qua theo CLAUDE.md), `--check` phải OK.

## sn-fx (anim/fx.js, sakuga.js)
- Sét: bolts[{t,x,seed}] tại 1,7 (flash hook), 36,59 (bolt_grip), 33,6–35 gốc (#19), 71–73 (rim sét `#fff3c4` 8 px Hephaestus). Glint mắt: bật ở #2, #12; **tắt** ở #24, #28 (mắt không glint).
- Rạn/vỡ bình khớp cues: track `crack` 15,5→17,0 theo "baby Zeus survived", `shatter` ở 17,0; sub drop. Than othrys `ember`/`suck` (#4–#7 #10 theo `suckX` về miệng).
- Aura: vàng → trắng → lavender → tím chàm theo `dark` (#37 aura dark 0.3; tới #47 crash); stinger 0,0, 3,1, 74,86 (sub-drop), 96,98 (eye_open), 100,3.
- Chàm `#5b5cff` bụng nhịp tim (#29, #40, #59); `lightsOut` i 0..3 mỗi 0,15 s (#59, ~96); `shardGlow` trên bàn tiệc; rượu gợn #57 `beat`; bóng nứt #48 `#fff6d6`→vàng; sao bạc rơi #27.
Xong khi: mỗi cue trong cues.json có hiệu ứng khớp ≤ 1 frame (1/30 s).

## sn-qc
- Phụ đề: `captions_dyn.py`/`make_captions.py` từ words.json (từ nhấn, vùng an toàn y 1560–1700, không đè mặt), chữ UI "HE ATE HIS WIFE." (slam 0,0) và "SHE'S STILL INSIDE." (3,0 gốc ≈ snap 3,1).
- Viết `tools/anim/validate-myth.js`: thay luật 180°/beam/Split-Roll; kiểm số cảnh 30–40+ (ở đây 64: cảnh ≤ 2,5 s), hook ≤ 3 s, tỉ lệ cận mặt, không ô chữ chồng, cue trong ±1 frame, thời lượng 55–70 s hoặc ghi rõ ngoại lệ 104 s, LUFS −14±1, không cảnh tối > 2 s liên tục (trừ silence).
- `qc-tech.md`: soi rig xuyên, mặt trống, màn đen thừa.

## Rủi ro
1. Độ dài 104 s vượt khung 55–70 s của docs/01: Boss đã duyệt Cổng 2, nhưng validate-myth phải có ngoại lệ có ghi chú.
2. Script 106,5 s vs audio 104,2 s: lệch ~2,3 s dồn dần; sn-camera co theo marks, không cứng giây.
3. bf rig nằm ngoài HEADSZ/HEADOFF: cu/ecu hỏng framing tới khi sn-camera thêm (chặn bước A).
4. Shatter chỉ đúng khi render qua render.js (snapshot async): không xem bằng trình duyệt thường.
5. Cảnh tối dày (othrys, silhouette, `sil`): kiểm hình đọc được, rim phải bật.
6. Slow-mo #46–47 + 2 khoảng im: dễ lệch mix, kiểm cues.silence.
7. Nhiều cận mặt/ecu mắt: nguy cơ vượt % cận mặt, sn-qc đếm.
8. Việc motion lớn (~40 action): cắt phạm vi theo cảnh dùng thật, không làm action thừa.
