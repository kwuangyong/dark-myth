#!/usr/bin/env bash
# Build la-llorona: timeline (from audio/words.json) -> check -> captions -> render -> mp4 + sheet.
#   bash episodes/la-llorona/build.sh [--scale 1]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; TOOLS="$HERE/../../tools"; B="$HERE/build"; AU="$HERE/audio"; SLUG=la-llorona
mkdir -p "$B" "$HERE/preview"
node "$HERE/anim/make_timeline.js"
D=$(python3 -c "import json;print(json.load(open('$HERE/anim/timeline.json'))['duration'])")
node "$TOOLS/anim/render.js" --timeline "$HERE/anim/timeline.json" --check
ffmpeg -v error -y -i "$AU/mix-test.mp3" -t "$D" -af "afade=t=out:st=$(python3 -c "print($D-0.4)"):d=0.4" -ar 48000 "$B/mix.wav"
# drop captions that duplicate the hook UI text (before the first narration sentence after the hook)
python3 "$TOOLS/make_captions.py" "$AU/words.json" --script "$HERE/script.md" --font "Bebas Neue" --size 92 -o "$B/captions-raw.ass"
python3 - <<PY
import re
H=3.75
def ts(x):
    h,m,s=x.split(':'); return int(h)*3600+int(m)*60+float(s)
import json
WH=[w for w in json.load(open('$AU/words.json')) if w['word'].lower()=='would'][-1]['start']   # CTA is on screen as UI text: drop its captions too
out=[l.replace(',Bebas Neue,92,',',Bebas Neue,80,') for l in open('$B/captions-raw.ass',encoding='utf-8') if not (l.startswith('Dialogue:') and (ts(l.split(',',2)[1])<H-0.05 or ts(l.split(',',2)[1])>=WH-0.05))]
# merge orphan short cues (e.g. "CAME FIRST:", "AND SHE") into the neighbouring cue so a phrase is never left alone
hdr=[l for l in out if not l.startswith('Dialogue:')]; ev=[l for l in out if l.startswith('Dialogue:')]
def plain(l): return re.sub(r'\{[^}]*\}','',l.split(',',9)[9]).strip()
def merge(a,b):
    pa=a.split(',',9); pb=b.split(',',9); pa[2]=pb[2]; pa[9]=pa[9].rstrip('\n')+' '+pb[9].split('}',1)[1] if '}' in pb[9] else pa[9]; return ','.join(pa)
i=0; res=[]
while i<len(ev):
    a=ev[i]
    if i+1<len(ev):
        b=ev[i+1]; na=len(plain(a).split()); nb=len(plain(b).split()); da=ts(a.split(',',3)[2])-ts(a.split(',',3)[1])
        if abs(ts(a.split(',',3)[2])-ts(b.split(',',3)[1]))<0.05 and na+nb<=5 and (da<0.7 or plain(a).endswith(':') ) and (na<=2 or plain(a).endswith(':')):
            ev[i+1]=merge(a,b); i+=1; continue
        if plain(b).endswith(':') and abs(ts(a.split(',',3)[2])-ts(b.split(',',3)[1]))<0.05 and na+nb<=4:
            ev[i+1]=merge(a,b); i+=1; continue
    res.append(a); i+=1
out=hdr+res
# width check with the real fallback font (Inter Bold): break into 2 lines when wider than 90% of the frame (incl. 104% pop overshoot)
from PIL import ImageFont
FT=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf',80)
def wid(t): return FT.getlength(t)*1.04+len(t)
fixed=[]; nfix=0
for l in out:
    if l.startswith('Dialogue:'):
        pr=l.split(',',9); tag,_,txt=pr[9].partition('}'); txt=txt.rstrip('\n'); plain_t=re.sub(r'\{[^}]*\}','',txt)
        if wid(plain_t)>0.9*1080:
            ws=txt.split(' '); best=None
            for k in range(1,len(ws)):
                a=re.sub(r'\{[^}]*\}','',' '.join(ws[:k])); b=re.sub(r'\{[^}]*\}','',' '.join(ws[k:])); m=max(wid(a),wid(b))
                if best is None or m<best[0]: best=(m,k)
            k=best[1]; txt=' '.join(ws[:k])+'\\\\N'+' '.join(ws[k:]); pr[9]=tag+'}'+txt+'\n'; l=','.join(pr); nfix+=1
    fixed.append(l)
out=fixed; print('wrapped',nfix,'wide captions to 2 lines')
open('$B/captions.ass','w',encoding='utf-8').write(''.join(out))
PY
python3 "$TOOLS/anim/captions_dyn.py" "$B/captions.ass" "$HERE/anim/timeline.json" "$B/captions-dyn.ass"
node "$TOOLS/anim/render.js" --timeline "$HERE/anim/timeline.json" --out "$B/video.mp4" --crf 18 "$@"
ffmpeg -v error -y -i "$B/video.mp4" -i "$B/mix.wav" -vf "subtitles='$B/captions-dyn.ass'" -c:v libx264 -preset medium -crf 23 -maxrate 4000k -bufsize 8000k -pix_fmt yuv420p -c:a aac -b:a 128k -shortest -movflags +faststart "$HERE/preview/$SLUG.mp4"
ffmpeg -v error -y -i "$HERE/preview/$SLUG.mp4" -vf "fps=20/$D,scale=270:-2,tile=5x4" -frames:v 1 -update 1 -q:v 3 "$B/auto-sheet.jpg"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$HERE/preview/$SLUG.mp4"
ffmpeg -hide_banner -i "$HERE/preview/$SLUG.mp4" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated" || true
ls -l "$HERE/preview/$SLUG.mp4"
