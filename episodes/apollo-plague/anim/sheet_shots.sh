#!/bin/bash
# contact sheet: one frame per shot (mid-shot) -> ../preview/apollo-plague-sheet.jpg
cd "$(dirname "$0")"; mkdir -p ../preview /tmp/aps
T=$(node -e "const t=require('./timeline.json');const s=t.shots;console.log(s.map((x,i)=>((x.t+(i+1<s.length?s[i+1].t:t.duration))/2).toFixed(2)).join(','))")
rm -rf /tmp/aps/*; node ../../../tools/anim/render.js --timeline timeline.json --dump "$T" --dump-dir /tmp/aps --scale 0.25 --blur 1 | tail -1
python3 - <<'PY'
import glob
from PIL import Image, ImageDraw
fs=sorted(glob.glob('/tmp/aps/*.png')); cols=11; tw,th=216,384
rows=(len(fs)+cols-1)//cols; S=Image.new('RGB',(cols*tw,rows*th),(0,0,0))
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGB').resize((tw,th)); ImageDraw.Draw(im).text((4,4),str(i+1),fill=(255,255,0)); S.paste(im,((i%cols)*tw,(i//cols)*th))
S.save('../preview/apollo-plague-sheet.jpg',quality=82); print(S.size)
PY
