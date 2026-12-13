# tools/imgkit: engine lớp ảnh (HTML + Playwright + ffmpeg)

Dựng video từ ảnh cel (nền + nhân vật tách nền) với máy, parallax và hiệu ứng. Không dùng rig SVG của tools/anim.

    python3 tools/imgkit/cutout.py ASSETS_DIR CUT_DIR            # tách nền trắng ảnh nhân vật/đạo cụ (bỏ qua bg-*)
    node tools/imgkit/render.js --timeline tl.json --out out.mp4 [--audio a.wav] [--scale 1] [--workers 4]
    node tools/imgkit/render.js --timeline tl.json --dump 0.5,2 --dump-dir DIR --scale 0.5   # chỉ vài khung PNG

Tốc độ đo được: ~90 ms/khung ở scale 0.75 (4 lõi). 9 phút (16.200 khung) ước tính ~25 phút.

## Timeline JSON (giây; toạ độ trên khung 1920x1080)
`{fps, duration, base:'../' (thư mục chứa ảnh, tương đối so với file json), vignette, letterbox, fx:[...] toàn cục, text:[...], shots:[...]}`
Shot `{t0,t1, bg:{img,par,from,to}, cam:{from:{cx,cy,z,rot},to:{...},ease,hand}, layers:[...], fx:[...], text:[...]}`
- bg: phủ kín, tự kẹp để không lộ mép; `par` 0..1 = độ trượt parallax (nền xa thấp, người cao).
- layer: `{img, h|w, x,y (chân/giữa), anchor:'foot'|'center', par, z, from:{x,y,s,rot,a,sil,blur,br,sat}, to:{...}, ease, flip, bob:{amp,f,breath}, sway, pulse, glow:{color,r,pulse,f}, flicker}`; `sil` 0..1 làm tối thành bóng.
- fx (`at` tương đối đầu shot, hoặc `abs:true`): flash, shake, crash(zoom k), bolt (sét có nhánh), embers, dust, fog, tint, vignette, dip (từ đen vào), dipout (ra đen), whip (trượt+mờ).
- text: `{t0,t1,text,x,y,size,color,anim:'slam'|'words'|'fade'}`; `*từ*` thành chữ đỏ.
Mẫu: episodes/zeus-long/anim/make_demo.js. Chưa có: chuyển cảnh trộn hai shot (crossfade), slow-mo thật (hiện chỉ giả bằng zoom/flash), lớp video, tự đồng bộ theo từ giọng đọc.
