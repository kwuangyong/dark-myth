# anim/: bộ hình B8 tối cho Marsyas (bước 1)

Chỉ code: pycairo + numpy + PIL + ffmpeg. Không ảnh sinh, không credit. 1080x1920, 30 fps. Tái dùng `test-b8/render.py` (v2).
Cần `pip install pycairo` (đã có trong môi trường). Chạy từ bất kỳ đâu; script tự thêm thư mục vào `sys.path`. Đặt `PYTHONDONTWRITEBYTECODE=1` nếu không muốn `__pycache__`.

## Module
| File | Nội dung |
|---|---|
| `b8core.py` | easing (smootherstep), `cel` (3 tông + rim + viền), tay có ngón, IK, `Cam` + `cam_keys` (nội suy log-zoom) + `crash`, chữ có chân (`text_serif`), hậu kỳ (vignette, hạt giấy), nốt nhạc, bụi, lá |
| `b8marsyas.py` | Marsyas tham số: `marsyas(c,t,up,fear,conf,yaw,nod,smile,mopen,puff,bend,crouch,frot,fapex,flute,front,sad,pupil,tap,...)`. Mặt 3/4 bằng `yaw` (-0.6..0.6). `to_local()` đổi điểm thế giới sang toạ độ thân trên khi cúi |
| `b8chars.py` | `apollo` (đứng, nâng/gảy/lộn ngược đàn, chỉ tay, 1 ngón, bình thản/nhếch môi, nhìn thẳng ống kính, yaw), `muse` (9 váy khác màu, ngồi→đứng, nghiêng đầu, liếc mắt, giơ tay), `athena_bust` + `ripple_group` (bóng má phồng, gợn nước), `mourner` (bóng cúi), `skin_hide` (BỘ DA: tấm da phẳng, mép rách, phồng/xẹp, bay, hốc mắt chỉ khi `eyes=True`; `shadow=True` cho bóng) |
| `b8bg.py` | các nền bake + `Stage` (parallax: far 0.15, mid 0.4, nền đất 1.0, nhân vật 1.0, tiền cảnh 1.3): `pine`, `cliff`, `meadow`, `meadow_dusk`, `spring`, `bank`, `river`, `cave_mouth`, `cave_in`, `cave_water`; cây thông sống (`pine_live`), sậy, cỏ, mặt nước, vòng sóng |
| `b8props.py` | `place` (đặt nhân vật theo chân/scale), sáo nằm, chim, sương, giọt nước, khói, cột sáng |
| `scenes.py` | 36 hàm `s01..s36(c, t, d)`; `SCENE_FNS`, `DEFAULT_TIMING` (lấy từ SHOT LIST) |
| `render.py` | CLI dựng |

## Dựng
```
cd episodes/marsyas/anim
python3 render.py --sheet sheet-36.jpg                 # contact sheet 36 cảnh (mỗi cảnh 1 khung giữa), ~6 s
python3 render.py --sheet s.jpg --scenes 1-9 --cols 5 --scale .3 --at .8   # chọn cảnh / thời điểm (0..1)
python3 render.py --scene 24 --t 1.2 out.png           # 1 khung
python3 render.py --full out.mp4 [--scenes 10-20]      # video không tiếng (libx264 crf 22)
```

## Gắn timing (khi có `audio/scenes-timing.json`)
```
python3 render.py --full video.mp4 --timing ../audio/scenes-timing.json
```
`--timing` nhận: list `[{"n":1,"start":0.0,"end":1.6},...]`, hoặc dict `{"1":[0,1.6],...}` (cũng có khoá `scenes`), hoặc list `[[s,e],...]`. Độ dài cảnh `d = end - start` được truyền vào hàm cảnh, mọi chuyển động chạy theo `u = t/d` (0..1) nên tự co giãn đúng giọng đọc. Số khung = `round(d*30)`. Nếu muốn khớp cuối cảnh sát từng từ, sau khi ghép: `ffmpeg -i video.mp4 -i audio/mix.mp3 -map 0:v -map 1:a -shortest out.mp4`.
Chỉnh nhịp từng cảnh: các mốc `E(u, a, b)` trong `scenes.py` (a, b là phần trăm cảnh). Đổi mốc khi giọng đọc nhấn từ khác.

## Quy ước
- Hệ toạ độ thế giới = khung 1080x1920; camera `Cam(z, x, y, rot, shake)`; `mk(u,t,[(u,z,x,y,rot)...])` nội suy ease-in-out, `crash()` cho crash-zoom, slow-mo ở cảnh 24 bằng `te = t*0.45` cho nhân vật.
- Đổi pose = nội suy tham số (smootherstep) nên khung nối có sẵn; sáo nhặt ở cảnh 3 đổi bằng cross-dissolve.
- Chuyển động phụ luôn chạy: thở, tai/râu/tóc/áo lay, cỏ/sậy, bụi, lá, ánh sáng. Không có cảnh nào đứng im.
- Chữ trên khung: cảnh 8 (luật + nhãn Apollodorus), 15 (UPSIDE DOWN), 25/27/31 (nhãn nguồn), 36 (CTA). Phụ đề lời đọc vẫn do `make_captions.py`/`captions_dyn.py`. Chữ không đè mặt.
- An toàn nội dung: không máu, không cảnh lột da; bộ da là tấm da phẳng; cảnh 25-27 chỉ có bóng; hốc mắt rỗng chỉ ở cảnh 2 và 35.

## Thời gian render
~0.08–0.16 s/khung (1080x1920, 4 lõi, 1 tiến trình). 36 cảnh = ~2060 khung ≈ 4–5 phút. Contact sheet 36 cảnh ≈ 6 s. Có thể chạy `--scenes` song song vài tiến trình rồi nối bằng ffmpeg concat.
