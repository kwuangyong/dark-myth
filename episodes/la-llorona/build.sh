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
# regroup cues into meaning phrases (never cut mid-clause): flatten to words, re-chunk by phrase list
PHR="""IN 1509|TEN YEARS BEFORE|CORTÉS LANDED|TENOCHTITLAN HEARD|A WOMAN WEEPING|IN THE NIGHT|OH MY CHILDREN|SHE CRIED|WHERE SHALL I TAKE YOU|THE FLORENTINE CODEX RECORDS IT|AS THE SIXTH OMEN|OF THE EMPIRE'S FALL|SOME SCHOLARS LINK HER|TO THE GODDESS CIHUACOATL|THEN THE SPANISH CAME|AND THE STORY CHANGED|LEGEND SAYS|SHE LOVED A NOBLEMAN|WHO ABANDONED HER|GRIEF TOOK HER MIND|AND SHE LOST HER CHILDREN|BESIDE THE RIVER|NOW SHE MUST WALK THE WATER|FOREVER SEARCHING|NINETEENTH-CENTURY TELLERS|CALLED HER LUISA|OR ROSALÍA|EVERYWHERE|THE CRY IS THE SAME:|AY MIS HIJOS|TODAY IN A RIVER VILLAGE|A DRIVER NAMED MATEO|LAUGHED AT THE OLD WARNINGS|HIS GRANDMOTHER|HAD MADE HIM SWEAR|NEVER ANSWER HER|NEVER FOLLOW HER|AND NEVER TURN AROUND|THEY SAY|THE FAINTER SHE SOUNDS|THE CLOSER SHE STANDS|MATEO ONLY SMILED|AND DROVE HOME|ALONG THE DARK RIVER ROAD|THEN FAR ACROSS THE WATER|A WOMAN BEGAN TO WEEP|HIS ENGINE DIED|THE CRY CALLED A NAME|HIS NAME|WET FOOTPRINTS CREPT|ACROSS THE ROAD|TOWARD HIS DOOR|THE CRY GREW FAINTER|FAINTER|FAINTER|AND MATEO FINALLY UNDERSTOOD|FAINTER MEANT CLOSER|HE STOPPED BREATHING|HE DID NOT TURN|AND HE DID NOT ANSWER|SOMETHING COLD AND WHITE|SLID PAST HIS SHOULDER|THEN DISSOLVED|THE CRY FADED|INTO THE RIVER|AND MATEO LIVED|HE REACHED HIS HOUSE|AND EVERYTHING WAS QUIET|SAFE|THEN FROM THE CEILING|WATER BEGAN TO DRIP|BEHIND THE CURTAIN|SHE LIFTED HER HEAD|DÓNDE ESTÁN""".split('|')
def nw(t): return re.sub(r"[^A-Z0-9ÉÍÓÁÚÑ'-]",'',re.sub(r'\{[^}]*\}','',t).upper())
PH=[[nw(w) for w in p.split()] for p in PHR]
PH.sort(key=len,reverse=True)
def fmt(x): h=int(x//3600); m=int(x%3600//60); return '%d:%02d:%05.2f'%(h,m,x%60)
hd2=[l for l in out if not l.startswith('Dialogue:')]; W=[]
for l in out:
    if not l.startswith('Dialogue:'): continue
    pr=l.split(',',9); a=ts(pr[1]); b=ts(pr[2]); tg=pr[9].split('}',1)[0]+'}'; tk=pr[9].split('}',1)[1].replace('\\\\N',' ').split()
    n=len(tk)
    for k,t in enumerate(tk): W.append((a+(b-a)*k/n, a+(b-a)*(k+1)/n, t, tg, l))
i=0; res2=[]
while i<len(W):
    L=1
    for ph in PH:
        if [nw(W[i+k][2]) for k in range(min(len(ph),len(W)-i))]==ph: L=len(ph); break
    g=W[i:i+L]; pr=g[0][4].split(',',9); pr[1]=fmt(g[0][0]); pr[2]=fmt(g[-1][1]); pr[9]=g[0][3]+' '.join(x[2] for x in g)+'\n'
    res2.append(','.join(pr)); i+=L
out=hd2+res2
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
                a=re.sub(r'\{[^}]*\}','',' '.join(ws[:k])); b=re.sub(r'\{[^}]*\}','',' '.join(ws[k:])); m=max(wid(a),wid(b))+(400 if ws[k-1].strip('{}').upper().split('}')[-1] in ('A','THE','WHO','AND','TO','OF','HIS','HER','IN','OR','THEN','AS','FROM','HE','SHE') else 0)+(300 if len(ws[k:])==1 and len(b)<=4 else 0)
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
