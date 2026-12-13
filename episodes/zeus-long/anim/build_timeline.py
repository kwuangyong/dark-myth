#!/usr/bin/env python3
"""Biên dịch SHOT LIST của script.md + thời lượng giọng đọc -> anim/timeline.json (engine tools/imgkit) + audio/sfx_events.json + audio/voice_track.json
   python3 episodes/zeus-long/anim/build_timeline.py
Heuristic từ khóa tiếng Việt trong cột Ảnh / Lớp-máy / FX; chỗ nào sai sửa bằng OVERRIDES ở cuối phần cấu hình."""
import re, json, os, sys, random
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
assets = {f[:-4] for f in os.listdir(ROOT / 'assets') if f.endswith('.png')}
voice = json.loads((ROOT / 'audio' / 'voice_lines.json').read_text(encoding='utf-8'))
W, H = 1920, 1080

def resolve(tok):
    if tok in assets: return tok
    c = sorted(a for a in assets if a.startswith(tok + '-'))
    return c[0] if c else None

# ---------------- 1. parse shot list
rows = []
for ln in (ROOT / 'script.md').read_text(encoding='utf-8').replace('\\|', '¦').splitlines():
    m = re.match(r'\|\s*(\d+)\s*\|\s*([\d.]+)-([\d.]+)\s*\|\s*([^|]*?)\s*\|(.*)', ln)
    if not m: continue
    cols = [c.strip() for c in m.group(5).split('|')]
    if len(cols) < 4: continue
    rows.append(dict(n=int(m.group(1)), t0=float(m.group(2)), t1=float(m.group(3)), L=m.group(4).strip(), img=cols[0], cam=cols[1], fx=cols[2], info=cols[3]))
rows.sort(key=lambda r: r['n'])
assert len(rows) == 135, len(rows)

# ---------------- 2. retime theo giọng đọc
TEMPO = 1.25
LEAD = {'L83': 0.7, 'L19': 0.4, 'L06': 0.3}
groups = []
for r in rows:
    if groups and groups[-1]['L'] == r['L'] and r['L'] != '(im)': groups[-1]['rows'].append(r)
    else: groups.append(dict(L=r['L'], rows=[r]))
cur = 0.0; voice_track = []
for g in groups:
    orig = (g['rows'][-1]['t1'] - g['rows'][0]['t0']) / TEMPO
    lid = g['L']; d = voice.get(lid, {}).get('dur', 0) if lid.startswith('L') else 0
    lead = LEAD.get(lid, 0.15)
    need = (lead + d + 0.22) if d else orig
    new = max(orig, need, 1.1 * len(g['rows'])); k = new / orig
    if d: voice_track.append(dict(id=lid, start=round(cur + lead, 3), dur=d, file=voice[lid]['file'], text=voice[lid]['text']))
    t = cur
    for r in g['rows']:
        dd = (r['t1'] - r['t0']) / TEMPO * k; r['T0'] = t; r['T1'] = t + dd; t += dd
    cur = t
total = cur
print('tổng thời lượng sau canh giọng: %.1f s (%.1f phút); script gốc 540 s' % (total, total / 60))

# ---------------- 3. cấu hình layout
BUST = {'zeus-04-afraid', 'zeus-14-shocked'}
WIDE = {'zeus-01-sheet': 1700, 'zeus-02-raise-bolt': 1500, 'zeus-10-throw-bolt': 1500, 'titans-01': 1650, 'nymph-01': 1000, 'zeus-06-headache': 1150, 'zeus-11-after-throw': 1150}
FLIPR = ('zeus-', 'athena-')   # nhìn sang phải mặc định -> lật khi đứng bên PHẢI
NAMES = {'zeus': 'zeus', 'metis': 'metis', 'athena': 'athena', 'cronus': 'cronus', 'rhea': 'rhea', 'hera': 'hera', 'hephaestus': 'hephaestus', 'cyclops': 'cyclops', 'nymph': 'nymph', 'hades': 'hades', 'poseidon': 'poseidon', 'gaia': 'gaia', 'uranus': 'uranus', 'titans': 'titans', 'prometheus': 'prometheus'}

def toks(s):
    out = []
    for m in re.finditer(r'\b(bg|zeus|metis|athena|cronus|rhea|hera|hephaestus|cyclops|nymph|hades|poseidon|gaia|uranus|titans|prometheus|prop|curetes|hecatoncheires)-(\d+)(?:-[a-z]+(?:-[a-z]+)*)?', s):
        t = resolve(m.group(0)) if m.group(0) not in assets else m.group(0)
        out.append((m.group(0), t, m.start(), m.end()))
    return out

def clause_of(text, pos):
    a = max(text.rfind(',', 0, pos), text.rfind('+', 0, pos), text.rfind('→', 0, pos), text.rfind('↔', 0, pos), text.rfind('¦', 0, pos))
    cands = [i for i in (text.find(',', pos), text.find('+', pos), text.find('→', pos), text.find('↔', pos), text.find('¦', pos)) if i >= 0]
    return text[a + 1: min(cands) if cands else len(text)]

def side_of(base, text):
    m = re.search(base + r'[a-z0-9\-]*[^,;|¦]{0,24}?\b(TRÁI|PHẢI)\b', text, re.I) if base else None
    return {'TRÁI': 'L', 'PHẢI': 'R'}.get(m.group(1)) if m else None

GREEK = {  # chữ trên cuộn giấy: văn tự Hy Lạp cổ (hoa) + bản dịch tiếng Anh nhỏ bên dưới
    'HESIOD · THEOGONY (c. 700 BC)': ('ΗΣΙΟΔΟΣ\nΘΕΟΓΟΝΙΑ', 'Hesiod · Theogony (c. 700 BC)'),
    'FIRST: A DAUGHTER': ('ΠΡΩΤΟΝ ΘΥΓΑΤΗΡ', 'First: a daughter'),
    'THEN: A SON': ('ΕΠΕΙΤΑ ΥΙΟΣ', 'Then: a son'),
    'APOLLODORUS 1.3.6 · FROM FEAR OF THAT': ('ΑΠΟΛΛΟΔΩΡΟΣ 1.3.6\nΦΟΒΗΘΕΙΣ', 'Apollodorus 1.3.6 · "from fear of that"'),
    'FEAR': ('ΦΟΒΟΣ', 'Fear'),
    'APOLLODORUS: WITH CHILD': ('ΑΠΟΛΛΟΔΩΡΟΣ\nΕΓΚΥΟΣ', 'Apollodorus: with child'),
    'PINDAR · OLYMPIAN 7 (c. 464 BC)': ('ΠΙΝΔΑΡΟΣ\nΟΛΥΜΠΙΟΝΙΚΑΙ Ζ', 'Pindar · Olympian 7 (c. 464 BC)'),
    'HESIOD: NO ONE': ('ΗΣΙΟΔΟΣ\nΟΥΔΕΙΣ', 'Hesiod: no one'),
    'EQUAL TO HER FATHER': ('ΙΣΗ ΠΑΤΡΙ', 'Equal to her father'),
    'THE SON?': ('Ο ΥΙΟΣ;', 'The son?'),
}
random.seed(7)
timeline = dict(fps=30, base='../', vignette=0.38, letterbox=0.05, shots=[], text=[])
sfx = []
last_bg = 'bg-04-dark-interior'
OVR = {}

def cam_for(cam, fxt, dur):
    c = cam.lower(); z0, z1, cx0, cx1, cy0, cy1, rot, hand, ease = 1.0, 1.06, 960, 960, 540, 540, 0, 2, 'soft'
    if re.search(r'pull-back|pull-out|dolly-out|kéo|lùi|zoom out', c): z0, z1 = 1.12, 1.0
    elif 'cực chậm' in c: z0, z1 = 1.0, 1.03
    elif re.search(r'push nhanh|snap|crash', c): z0, z1, ease = 1.0, 1.2, 'out'
    elif re.search(r'push|zoom|xuyên|đẩy', c): z0, z1 = 1.0, 1.12
    if re.search(r'pan trái|truck trái|track.*trái', c): cx0, cx1 = 1060, 860
    elif re.search(r'pan phải|truck phải|track.*phải|dolly over', c): cx0, cx1 = 860, 1060
    if re.search(r'tilt-up|crane|hạ máy', c): cy0, cy1, z1 = (640, 440, max(z1, 1.08)) if 'hạ máy' not in c else (440, 640, max(z1, 1.08))
    if 'dutch' in c: rot = 4
    if 'góc thấp' in c: cy0, cy1, z1 = 600, 620, max(z1, 1.12)
    if re.search(r'rung|handheld', c + ' ' + fxt.lower()): hand = 4
    return dict(from_=dict(cx=cx0, cy=cy0, z=z0, rot=0), to=dict(cx=cx1, cy=cy1, z=z1, rot=rot), ease=ease, hand=hand)

for r in rows:
    n, dur = r['n'], r['T1'] - r['T0']
    img_t, cam_t, fx_t = r['img'], r['cam'], r['fx']
    full = img_t + ' ; ' + cam_t
    tk = [(raw, res, s, e) for raw, res, s, e in toks(img_t) if res or raw.startswith(('curetes', 'hecatoncheires'))]
    bgs = [t for t in tk if t[0].startswith('bg-')]
    S = dict(t0=round(r['T0'], 3), t1=round(r['T1'], 3), layers=[], fx=[], text=[], n=n)
    if bgs and bgs[0][1]: last_bg = bgs[0][1]
    if 'nền đen' in img_t.lower(): S['bgcolor'] = '#000'
    else: S['bg'] = dict(img='assets/%s.png' % last_bg, par=0.4, from_=dict(s=1.14), to=dict(s=1.14))
    chars = [t for t in tk if not t[0].startswith(('bg-', 'prop-')) and t[1]]
    props = [t for t in tk if t[0].startswith('prop-') and t[1]]
    # trạng thái qualifier từng token
    def q(t):
        cl = clause_of(img_t, t[2]).lower(); tail = img_t[t[3]:t[3] + 16].lower()
        return dict(close=('cận' in cl), small='(nhỏ' in cl, sil=bool(re.search(r'bóng|tô tối|silhouette', cl)), ghost=bool(re.search(r'ghost|mờ|ký ức|giảm màu', cl)), fall='(ngã' in cl or '(quỳ' in cl)
    # vị trí
    seen = []
    for t in chars:
        if t[1] not in [s[1] for s in seen]: seen.append(t)
    chars = [(('zeus-05-swallow','zeus-05-swallow',t[2],t[3]) if t[1]=='zeus-01-sheet' else t) for t in seen]
    nchar = len(chars); xs = {}
    base_pos = {1: [960], 2: [600, 1330], 3: [450, 960, 1470], 4: [380, 780, 1180, 1540]}.get(min(nchar, 4), [960])
    for i, t in enumerate(chars):
        b = t[1].split('-')[0]; sd = side_of(b, img_t + ' ; ' + cam_t)
        x = {'L': 560, 'R': 1360}.get(sd, base_pos[i] if i < len(base_pos) else 960)
        if nchar == 1 and sd is None: x = 960
        xs[t[1]] = (x, sd)
    layers = []
    for i, t in enumerate(chars):
        nm = t[1]; qq = q(t); x, sd = xs[nm]
        flip = (x > 1000 and nm.startswith(FLIPR)) or (nchar >= 2 and nm.startswith('zeus-') and sd == 'R')
        L = dict(img='cut/%s.png' % nm, x=x, z=10 + i, par=1.0, bob=dict(amp=3, f=0.55 + 0.07 * i, breath=0.005), flip=bool(flip))
        if nm in BUST: L.update(h=920, y=1135, anchor='foot')
        elif nm in WIDE: L.update(w=WIDE[nm], y=1050 if nm != 'titans-01' else 1040)
        elif nm == 'metis-02-shrunk': L.update(h=760, anchor='center', y=540)
        else: L.update(h=980 if qq['close'] else 800, y=1180 if qq['close'] else 1045)
        if qq['small']: L['h'] = 420; L['y'] = 900 if 'w' not in L else L['y']; L.pop('w', None)
        if qq['sil']: L['sil'] = 0.92
        if qq['ghost']: L.update(a=0.5, sat=0.25)
        if qq['fall']: L['rot'] = 6
        if re.search(r'\bvào\b|bước vào', img_t.lower()) and i == 0 and x < 1000: L['from_'] = dict(x=x - 500, a=0.0); L['to'] = dict(x=x, a=1.0); L['ease'] = 'outCubic'
        elif nchar == 1 and 'close' not in qq: L['from_'] = dict(s=1.0); L['to'] = dict(s=1.045)
        layers.append(L)
    has_scroll = any(t[1] == 'prop-07-scroll-prophecy' for t in props)
    for i, t in enumerate(props):
        nm = t[1]; qq = q(t); px = 960; py = 560
        if chars and nm != 'prop-07-scroll-prophecy': px = xs[chars[0][1]][0] + (0 if nchar == 1 else 0); py = 330
        if nm == 'prop-07-scroll-prophecy': L = dict(img='cut/%s.png' % nm, w=1150, anchor='center', x=960, y=540, z=30, par=1.0, glow=dict(color='#ffcf70', r=14))
        elif nm == 'prop-01-bolt': L = dict(img='cut/%s.png' % nm, w=1000, anchor='center', x=px if chars else 960, y=py if chars else 540, z=31, glow=dict(color='#ffd25a', r=30, pulse=0.3, f=6), rot=-8)
        elif nm == 'prop-05-hand-reaching': L = dict(img='cut/%s.png' % nm, h=900, anchor='foot', x=px, y=760, z=32, from_=dict(y=-100), to=dict(y=760), ease='out', par=1.1)
        elif nm == 'prop-06-eye-close': L = dict(img='cut/%s.png' % nm, w=1500, anchor='center', x=960, y=560, z=30, from_=dict(s=1.0), to=dict(s=1.1))
        elif nm == 'prop-03-axe': L = dict(img='cut/%s.png' % nm, w=900, anchor='center', x=1400 if chars else 960, y=480, z=32, rot=-25, from_=dict(rot=-60), to=dict(rot=15), ease='in')
        elif nm == 'prop-04-crown': L = dict(img='cut/%s.png' % nm, h=230 if chars else 560, anchor='center', x=px, y=165 if chars else 540, z=32, glow=dict(color='#ffd25a', r=18), bob=dict(amp=8, f=.5))
        elif nm == 'prop-08-egg-light': L = dict(img='cut/%s.png' % nm, h=520 if not chars else 380, anchor='center', x=px if not chars else px, y=540 if not chars else 640, z=32, pulse=dict(s=.05, f=1.2, a=0.0), glow=dict(color='#ffd25a', r=40, pulse=.5, f=1.2))
        elif nm == 'prop-02-stone-swaddled': L = dict(img='cut/%s.png' % nm, h=520, anchor='center', x=960 if not chars else 1300, y=560, z=32, rot=-6, from_=dict(rot=-12), to=dict(rot=4))
        elif nm == 'prop-09-potion-cup': L = dict(img='cut/%s.png' % nm, h=420, anchor='center', x=1040 if chars else 960, y=620, z=32, glow=dict(color='#7dff8a', r=22))
        else: L = dict(img='cut/%s.png' % nm, h=500, anchor='center', x=px, y=py, z=32)
        if has_scroll and nm != 'prop-07-scroll-prophecy':
            side = 1640 if i % 2 else 280
            L.update(h=300, x=side, y=720, anchor='center'); L.pop('w', None); L.pop('from', None); L.pop('to', None); L.pop('from_', None); L.pop('to_', None); L.pop('rot', None)
        layers.append(L)
    # hecatoncheires -> nhân bản bàn tay
    if any(t[0].startswith('hecatoncheires') for t in tk) or n == 56:
        for k in range(5): layers.append(dict(img='cut/prop-05-hand-reaching.png', h=700 + 40 * k, anchor='foot', x=300 + 330 * k, y=900 + 20 * k, z=20 + k, sil=0.8, from_=dict(y=900 + 20 * k - 60), to=dict(y=900 + 20 * k + 10), bob=dict(amp=6, f=.4, ph=k)))
    # cảnh đặc biệt
    if n in (1, 2, 99):
        zl = [l for l in layers if 'zeus-05' in l['img']][:1]
        if zl: zl[0].update(x=1250, y=1090, h=900)
        layers = [l for l in layers if 'metis' not in l['img']]
        layers.append(dict(img='cut/metis-01.png', h=420, anchor='center', z=50, from_=dict(x=1330, y=-80, a=1, s=1, rot=8), to=dict(x=1365, y=300, a=0, s=0.22, rot=35), ease='in', glow=dict(color='#ffd25a', r=40)))
    if n == 54:
        layers.append(dict(img='cut/prop-01-bolt.png', w=1100, anchor='center', z=40, from_=dict(x=800, y=520, a=1, rot=-6), to=dict(x=2100, y=600, a=1, rot=-6), ease='in', glow=dict(color='#ffd25a', r=34)))
        layers = [l for l in layers if not (l['img'].endswith('prop-01-bolt.png') and 'from_' not in l)]
    if n == 1: layers = [l for l in layers if 'prop-05' not in l['img']]   # tay khổng lồ che mặt Zeus ở hook
    S['layers'] = layers
    # camera
    c = cam_for(cam_t, fx_t, dur); S['cam'] = dict(**{'from': c['from_'], 'to': c['to']}, ease=c['ease'], hand=c['hand'])
    # fx
    ft = fx_t.lower() + ' ' + cam_t.lower()
    F = S['fx']
    if 'whip' in cam_t.lower(): F.append(dict(type='whip', at=0, dur=0.3, dir=-1 if 'trái' in cam_t.lower() else 1, px=600, blur=30)); sfx.append((S['t0'], 'whoosh'))
    if re.search(r'flash', ft): F.append(dict(type='flash', at=0.05 if n != 69 else 0.0, dur=0.25, amp=1.0 if 'trắng' in ft else 0.6, color='#ffe9a8' if 'vàng' in ft else '#ffffff')); sfx.append((S['t0'], 'boom' if ('trắng' in ft or 'mạnh' in ft) else 'hit'))
    if re.search(r'rung mạnh|shockwave|chấn', ft): F.append(dict(type='shake', at=0.0, dur=0.7, amp=22)); sfx.append((S['t0'], 'boom'))
    elif re.search(r'rung|shake', ft): F.append(dict(type='shake', at=0.0, dur=0.5, amp=9))
    if re.search(r'crash|snap zoom', ft): F.append(dict(type='crash', at=0.0, dur=0.6, k=1.14))
    if re.search(r'\bsét\b|chớp|arc điện', ft) and 'sét xa' not in ft:
        xx = random.randint(700, 1300); F.append(dict(type='bolt', at=0.15, dur=0.45, x1=xx, y1=-20, x2=xx + random.randint(-250, 250), y2=random.randint(500, 800), seed=n, w=6, branches=2)); F.append(dict(type='flash', at=0.15, dur=0.2, amp=0.45, color='#e8eeff')); sfx.append((S['t0'] + 0.15, 'crack'))
    elif re.search(r'sét xa|chớp|sét chớp', ft): F.append(dict(type='flash', at=0.4, dur=0.15, amp=0.25, color='#cfd8ff'))
    if re.search(r'embers|lửa|tia lửa|đuốc', ft): F.append(dict(type='embers', n=40, seed=n, speed=45, size=3))
    if re.search(r'bụi|tro|muối|hạt', ft): F.append(dict(type='dust', n=45, seed=n + 100))
    if re.search(r'sương|khói|mây|fog|hơi', ft): F.append(dict(type='fog', n=7, seed=n, a=0.16, color='rgba(170,175,205,', y=800))
    if re.search(r'sao\b', ft): F.append(dict(type='embers', n=50, seed=n + 7, speed=6, size=2, color='#e8eeff', glow=6))
    if re.search(r'tối dần|ánh lạnh|lạnh dần|vignette tối|đuốc tắt|tắt', ft): F.append(dict(type='tint', color='#1c2342', a=0.45))
    if re.search(r'tim đập', ft): sfx.append((S['t0'], 'heart'))
    if re.search(r'stinger', ft): sfx.append((S['t0'], 'stinger'))
    if re.search(r'gulp', ft): sfx.append((S['t0'] + 0.3, 'gulp'))
    if re.search(r'thud', ft): sfx.append((S['t0'], 'gulp'))
    if re.search(r'rumble', ft): sfx.append((S['t0'], 'rumble'))
    if re.search(r'cắt đen|smash cut|fade', ft): F.append(dict(type='dipout', at=max(0, dur - 0.4), dur=0.4))
    if re.search(r'desaturate|giảm màu|ký ức', ft): F.append(dict(type='tint', color='#7b7f92', a=0.4))
    # chữ trên màn hình
    qts = re.findall(r'["“]([^"”]+)["”]', img_t + ' ' + cam_t + ' ' + fx_t)
    qts = [t for t in qts if len(t) > 0 and not re.search(r'[à-ỹĐđ]', t) and (sum(c.isupper() for c in t) >= 0.6 * max(1, sum(c.isalpha() for c in t)))]
    red = 'đỏ' in (img_t + cam_t + fx_t).lower()
    if n == 135: qts = ['HE SWALLOWED HIS OWN WIFE.', 'WOULD YOU HAVE SWALLOWED HER?']
    if n == 51: qts = ['THUNDER · LIGHTNING · BOLT']
    on_scroll = any(l['img'].endswith('prop-07-scroll-prophecy.png') for l in layers)
    for i, tx in enumerate(qts[:3]):
        if tx.strip() in ('?',): tx = '?'
        a0 = S['t0'] + 0.25 + i * (dur * 0.35); a1 = S['t1'] - (0.15 if i == len(qts[:3]) - 1 else dur * (0.65 - 0.35 * i) - 0.1)
        if a1 <= a0 + 0.4: a1 = min(S['t1'], a0 + max(1.2, dur * 0.6))
        T = dict(t0=round(a0, 3), t1=round(a1, 3), text=tx, anim='slam' if red or n in (4, 11, 14, 23, 42, 69, 91, 125, 132) else 'fade', size=84 if len(tx) < 26 else 62)
        if on_scroll and tx in GREEK:
            grk, eng = GREEK[tx]; nl = grk.count('\n') + 1; ink = '#8c1420' if tx == 'FEAR' else '#3b2710'
            timeline['text'].append(dict(t0=T['t0'], t1=T['t1'], text=grk, x=960, y=470 if nl > 1 else 500, size=66 if nl > 1 else 88, color=ink, shadow='#e9d6a8', font='FreeSerif, serif', anim='fade'))
            timeline['text'].append(dict(t0=T['t0'], t1=T['t1'], text=eng, x=960, y=650, size=32, color='#5a3b1a', shadow='#e9d6a8', font='FreeSerif, serif', anim='fade'))
            continue
        if on_scroll: T.update(x=960, y=540, size=min(T['size'], 54), color='#3b2710', shadow='#e9d6a8')
        else: T.update(x=960, y=250 if not chars else 190, color='#e2202e' if red else '#f4f1ea', shadow='#000')
        if tx.startswith('?'): T.update(size=240, y=540, color='#e2202e')
        if red and not on_scroll and not tx.startswith('?'): T.update(bg=True)
        timeline['text'].append(T)
    timeline['shots'].append(S)


# ---------------- 3b. đợt 4: tranh nguyên cảnh + nền/biểu cảm mới (áp sau khi sinh cảnh)
# n: (scene, cam_from(cx,cy,z) | None, cam_to | None)
SCENES = {
    16: ('scene-02-rhea-hands-stone', None, None), 17: ('scene-01-cronus-swallows', None, None), 24: ('scene-03-rhea-flees', None, None),
    28: ('scene-04-crete-cave', None, None), 29: ('scene-04-crete-cave', (1100, 500, 1.2), (1500, 470, 2.1)), 30: ('scene-02-rhea-hands-stone', (700, 540, 1.0), (900, 540, 1.1)),
    32: ('scene-02-rhea-hands-stone', (960, 600, 1.1), (1000, 620, 1.6)), 33: ('scene-01-cronus-swallows', (960, 540, 1.0), (1100, 560, 1.4)),
    37: ('scene-05-metis-potion', None, None), 39: ('scene-06-siblings-emerge', (960, 540, 1.0), (960, 560, 1.18)),
    40: ('scene-07-titanomachy-wide', (960, 540, 1.0), (960, 540, 1.15)), 41: ('scene-07-titanomachy-wide', (900, 560, 1.2), (480, 560, 1.7)), 42: ('scene-07-titanomachy-wide', (1100, 560, 1.2), (1450, 600, 1.7)),
    44: ('scene-07-titanomachy-wide', (960, 400, 1.3), (960, 540, 1.0)), 45: ('scene-08-tartarus-freed', None, None), 46: ('scene-08-tartarus-freed', (1000, 560, 1.2), (1400, 580, 1.7)),
    47: ('scene-09-forge-bolt', None, None), 49: ('scene-09-forge-bolt', (1100, 600, 1.2), (780, 790, 1.8)), 50: ('scene-10-bolt-gift', None, None),
    54: ('scene-11-zeus-hurls', (800, 430, 1.05), (1100, 560, 1.2)), 56: ('scene-12-titans-chained', (960, 300, 1.2), (960, 700, 1.15)), 57: ('scene-12-titans-chained', (960, 760, 1.0), (960, 700, 1.3)),
    60: ('scene-13-zeus-crowned', (960, 400, 1.0), (960, 440, 1.25)), 65: ('scene-14-night-watch', None, None), 76: ('scene-15-gaia-uranus-whisper', None, None),
    94: ('scene-16-cunning-words', None, None), 95: ('scene-16-cunning-words', (960, 540, 1.05), (700, 560, 1.5)),
    96: ('scene-17-metis-shapes', None, None), 97: ('scene-17-metis-shapes', (1000, 540, 1.2), (1300, 460, 1.6)),
    99: ('scene-18-swallow-light', None, None), 100: ('scene-18-swallow-light', (960, 540, 1.0), (900, 480, 1.3)),
    106: ('scene-19-headache-throne', None, None), 107: ('scene-20-axe-raised', None, None), 114: ('scene-20-axe-raised', (960, 540, 1.0), (700, 350, 1.8)),
    115: ('scene-21-light-bursts', (960, 540, 1.05), (960, 500, 1.3)), 116: ('scene-22-athena-emerges', None, None), 123: ('scene-23-hera-angry', None, None),
    125: ('scene-24-final-tableau', (960, 540, 1.15), (960, 540, 1.0)), 127: ('scene-24-final-tableau', (1100, 600, 1.2), (1100, 600, 1.05)), 129: ('scene-24-final-tableau', (960, 540, 1.0), (700, 420, 1.7)),
}
BGSWAP = {10: 'bg-20-dark-cave', 12: 'bg-23-stone-gate', 14: 'bg-19-titan-hall', 21: 'bg-19-titan-hall', 25: 'bg-18-sea-open', 36: 'bg-21-olive-hills', 59: 'bg-22-temple-day', 62: 'bg-22-temple-day',
          66: 'bg-17-night-stars', 70: 'bg-16-garden', 71: 'bg-16-garden', 72: 'bg-16-garden', 73: 'bg-16-garden', 75: 'bg-17-night-stars', 92: 'bg-16-garden', 93: 'bg-16-garden', 102: 'bg-20-dark-cave', 103: 'bg-20-dark-cave', 104: 'bg-22-temple-day', 105: 'bg-22-temple-day', 120: 'bg-22-temple-day', 123: 'bg-16-garden'}
LAYSWAP = {14: ('cronus-01', 'cronus-03-suspicious'), 21: ('cronus-01', 'cronus-03-suspicious'), 57: ('cronus-01', 'cronus-04-defeated'), 90: ('zeus-03-calm', 'zeus-15-smirk'), 89: ('zeus-03-calm', 'zeus-16-sidelong'),
           92: ('metis-01', 'metis-04-trusting'), 103: ('metis-03-sad', 'metis-05-alarmed'), 80: ('prop-01-bolt', 'prop-10-hand-on-bolt'), 120: ('athena-01', 'athena-03-calm'), 32: ('prop-05-hand-reaching', 'prop-12-cronus-hand'), 104: ('zeus-03-calm', 'zeus-19-relieved')}
for S in timeline['shots']:
    n = S['n']
    if n in SCENES:
        sc, cf, ct = SCENES[n]
        S['bg'] = dict(img='assets/%s.png' % sc, par=1.0, **{'from': dict(s=1.02), 'to': dict(s=1.02)}); S.pop('bgcolor', None)
        S['layers'] = [l for l in S['layers'] if 'prop-07' in l['img']]
        if cf: S['cam'].update({'from': dict(cx=cf[0], cy=cf[1], z=cf[2], rot=0), 'to': dict(cx=ct[0], cy=ct[1], z=ct[2], rot=0)})
        else: S['cam'].update({'from': dict(cx=960, cy=540, z=1.0, rot=0), 'to': dict(cx=960, cy=540, z=1.1, rot=0)})
        S['cam']['hand'] = 2
        continue
    if n in BGSWAP and 'bg' in S: S['bg']['img'] = 'assets/%s.png' % BGSWAP[n]
    if n in LAYSWAP:
        o, nw = LAYSWAP[n]
        for l in S['layers']:
            if l['img'].endswith('/%s.png' % o): l['img'] = 'cut/%s.png' % nw
    if n == 57:
        S['layers'].append(dict(img='cut/prop-15-chain-links.png', w=900, anchor='center', x=960, y=900, z=40, from_=dict(y=1000), to_=dict(y=840), ease='out'))

# ---------------- 4. phụ đề (theo từng cụm, chia theo độ dài ký tự)
for v in voice_track:
    words = v['text'].split(); chunks, cur_c = [], []
    for w in words:
        cur_c.append(w)
        if len(cur_c) >= 5 and (w[-1] in '.,;:?!' or len(cur_c) >= 7): chunks.append(cur_c); cur_c = []
    if cur_c: chunks.append(cur_c)
    tot = sum(len(' '.join(c)) for c in chunks) or 1; t = v['start']
    for c in chunks:
        d = v['dur'] * len(' '.join(c)) / tot
        timeline['text'].append(dict(t0=round(t, 3), t1=round(t + d, 3), text=' '.join(c), x=960, y=968, size=46, color='#ffffff', shadow='#000', anim='sub'))
        t += d
timeline['duration'] = round(total + 0.5, 2)
# sửa tên khóa 'from_' -> 'from'
def fix(o):
    if isinstance(o, dict): return {('from' if k == 'from_' else 'to' if k == 'to_' else k): fix(v) for k, v in o.items()}
    if isinstance(o, list): return [fix(x) for x in o]
    return o
timeline = fix(timeline)
(ROOT / 'anim' / 'timeline.json').write_text(json.dumps(timeline, ensure_ascii=False), encoding='utf-8')
(ROOT / 'audio' / 'voice_track.json').write_text(json.dumps(dict(total=timeline['duration'], lines=voice_track), ensure_ascii=False), encoding='utf-8')
(ROOT / 'audio' / 'sfx_events.json').write_text(json.dumps(sorted(sfx)), encoding='utf-8')
print('shots', len(timeline['shots']), 'texts', len(timeline['text']), 'sfx', len(sfx), 'dur', timeline['duration'])
