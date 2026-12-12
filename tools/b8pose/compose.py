"""B8-pose compositor: whole-pose sprites + 3-layer parallax cave -> frames -> mp4 (1920x1080, 30 fps, 10 s).
usage: python3 compose.py            (render all 300 frames + encode)
env B8_FRAMES=0,100,200  render only those frames (no encode).  B8_SCR scratch dir, B8_PROCS worker count."""
import os, sys, json, math, subprocess, numpy as np
from multiprocessing import Pool
from PIL import Image, ImageChops
HERE = os.path.dirname(os.path.abspath(__file__)); EP = os.path.join(HERE, '..', '..', 'episodes', '_test-b8pose')
A = EP + '/assets/'; SCR = os.environ.get('B8_SCR', '/tmp/claude-0/s/149726762177/scratchpad/b8frames')
W, H, FPS, DUR = 1920, 1080, 30, 10.0
CHAR_FPS = 12.0
FEET = (700, 1168)

def sm(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def lerp(a, b, t): return a + (b - a) * t
def T(x, y): return np.array([[1, 0, x], [0, 1, y], [0, 0, 1.]])
def Sc(sx, sy=None): return np.array([[sx, 0, 0], [0, sy if sy is not None else sx, 0], [0, 0, 1.]])
def Rot(d):
    a = math.radians(d); c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.]])

_c = {}
def img(n, mode='RGBA'):
    k = (n, mode)
    if k not in _c: _c[k] = Image.open(A + n + '.png').convert(mode)
    return _c[k]

def blit(cv, im, M, add=False, gain=1.0):
    """affine-draw sprite im with 3x3 matrix M (sprite px -> screen px) onto cv (RGBA, or RGB if add)."""
    w, h = im.size; co = np.array([[0, 0, 1], [w, 0, 1], [w, h, 1], [0, h, 1]]).T; sc = (M @ co)[:2]
    x0 = max(0, int(sc[0].min())); y0 = max(0, int(sc[1].min())); x1 = min(W, int(sc[0].max()) + 1); y1 = min(H, int(sc[1].max()) + 1)
    if x1 <= x0 or y1 <= y0: return
    Mi = np.linalg.inv(M); c = Mi[0, 0] * x0 + Mi[0, 1] * y0 + Mi[0, 2]; f = Mi[1, 0] * x0 + Mi[1, 1] * y0 + Mi[1, 2]
    t = im.transform((x1 - x0, y1 - y0), Image.AFFINE, (Mi[0, 0], Mi[0, 1], c, Mi[1, 0], Mi[1, 1], f), Image.BILINEAR)
    if add:
        if gain != 1.0: t = t.point(lambda v: min(255, int(v * gain)))
        reg = cv.crop((x0, y0, x1, y1)).convert('RGB'); cv.paste(ImageChops.add(reg, t), (x0, y0))
    else: cv.alpha_composite(t, (x0, y0))

# ---------------------------------------------------------------- timeline
SWITCH = [('stand', 0.0), ('raise', 3.0), ('spread', 4.6), ('cup', 6.4)]   # pose changes (s)
XF = 0.25                                                                    # crossfade length (s)
def pose_weights(tq):
    names = [n for n, _ in SWITCH]; w = {n: 0.0 for n in names}
    cur = 0
    for i, (n, ts) in enumerate(SWITCH):
        if tq >= ts: cur = i
    n, ts = SWITCH[cur]
    if cur == 0 or tq >= ts + XF: w[n] = 1.0
    else:
        k = (tq - ts) / XF; w[n] = k; w[SWITCH[cur - 1][0]] = 1.0   # outgoing stays opaque, incoming fades in over it (no see-through)
    return w

def bounce(u):
    """spring: anticipation dip, vault, damped settle (u = seconds since a pose change)."""
    if u < 0: return 0.0
    if u < .12: return -math.sin(math.pi * u / .12) * .6
    v = u - .12; return math.exp(-v * 6.0) * math.cos(v * 15) * 1.0

def camera(t):
    e = lambda x: sm(x)
    z = lerp(.62, .95, e(t / 3.0)); z += .05 * e((t - 3) / 3.0) + .12 * e((t - 6.0) / 1.7)
    z += .055 * math.exp(-max(0, t - 7.75) * 9) * (t >= 7.75)            # crash push at the grab
    fx = 700 - 60 * e((t - 6.0) / 1.6) - 45 * e((t - 8.0) / 1.6)
    fy = lerp(620, 430, e(t / 3.0)); fy += -30 * e((t - 3) / 3.0) - 100 * e((t - 6.0) / 1.6)
    sx = sy = 0.0
    if t >= 7.75:
        k = math.exp(-(t - 7.75) * 8); sx = 9 * k * math.sin((t - 7.75) * 70); sy = 7 * k * math.cos((t - 7.75) * 63)
    return z, fx, fy, sx, sy

def screen_M(t):
    z, fx, fy, sx, sy = camera(t); return T(960 + sx, 540 + sy) @ Sc(z) @ T(-fx, -fy), z, (fx, fy)

# parallax layer: (name, kL, layer centre, p, dim)
LAYERS = [('bg_far', 1.0, (1200, 800), .28, .62), ('bg_mid', 1.0, (1300, 900), .58, .78)]
Z0, F0 = .62, (700, 620)
def layer_M(t, kL, Lc, p):
    z, fx, fy, sx, sy = camera(t); s = kL * (z / Z0) ** p
    return T(960 + sx * p, 540 + sy * p) @ T(-(fx - F0[0]) * z * p, -(fy - F0[1]) * z * p) @ Sc(s) @ T(-Lc[0], -Lc[1])

# ---------------------------------------------------------------- figure
def warp(im, tq, pose):
    """whole-image soft deformation: cloak hem + wings sway (PIL MESH, grid 50 px)."""
    w, h = im.size; g = 50; data = []
    for y in range(0, h, g):
        for x in range(0, w, g):
            def d(px, py):
                a = max(0.0, (py - 520) / 650.0) ** 1.3 * 7.5
                wing = 0.0
                if pose == 'spread' and (px < 560 or px > 840) and py > 380: wing = 11 * min(1, (py - 380) / 300) * (abs(px - 700) - 140) / 520
                return (a + wing) * math.sin(tq * 3.1 + py / 170.0 + px / 330.0) + 0.5 * a * math.sin(tq * 5.3 + px / 90.0)
            q = [(x, y), (x, y + g), (x + g, y + g), (x + g, y)]
            src = []
            for px, py in q: src += [px + d(px, py), py]
            data.append(((x, y, x + g, y + g), src))
    return im.transform((w, h), Image.MESH, data, Image.BILINEAR)

def fig_xform(t, tq):
    """matrix of the whole figure about its feet: breathing, pose-change spring, recoil on the grab."""
    sy = 1 + .006 * math.sin(tq * 2.4); sx = 1 - .003 * math.sin(tq * 2.4); rot = 0.6 * math.sin(tq * 1.3); dy = 0.0; dx = 0.0
    for _, ts in SWITCH[1:]:
        b = bounce(tq - ts); sy += .045 * b; sx -= .022 * b; dy -= 10 * b; rot += 1.6 * b
    if tq >= 7.7:                       # recoil: crown yanked off
        u = tq - 7.7; k = math.exp(-u * 3.2) * math.cos(u * 8)
        rot += -4.5 * (1 - math.exp(-u * 14)) * math.exp(-u * 1.1) * 1.0 + 0 * k; sy -= .02 * math.exp(-u * 8); dy += 8 * math.exp(-u * 6)
    return T(FEET[0] + dx, FEET[1] + dy) @ Rot(rot) @ Sc(sx, sy) @ T(-FEET[0], -FEET[1]), rot

EYE_BLINK = [1.2, 2.6, 4.05, 5.25, 6.8, 8.45, 9.5]
def eye_state(tq):
    # type weights
    if tq < 3.0: ty = 'calm'
    elif tq < 4.6: ty = 'wide'
    elif tq < 6.1: ty = 'narrow'
    elif tq < 7.75: ty = 'wide'
    else: ty = 'narrow'
    op = 1.0
    for b in EYE_BLINK:
        if abs(tq - b) < 1 / CHAR_FPS * .6: op = .12
        elif abs(tq - b - 1 / CHAR_FPS) < .5 / CHAR_FPS: op = .55
    gain = .88 + .12 * math.sin(tq * 6.0)
    gain += .35 * sm((tq - 4.45) / .3) * (tq < 6.0) + .5 * (7.7 <= tq < 8.4) * (1 - sm((tq - 7.7) / .7)) + .2 * sm((tq - 6.0) / .5)
    return ty, op, gain

def hand_state(t, tq):
    """returns None or (tip_world(x,y), kind, ang, crown_attached)."""
    if tq < 6.0: return None
    tip_t = np.array([589.0, 66.0])   # world point pinched: left horn of the crown
    if tq < 7.35:
        u = (tq - 6.0) / 1.35; e = 1 - (1 - sm(u)) ** 2.4; ov = .045 * math.sin(min(1, u) * math.pi) * (u > .8)
        p = np.array([lerp(-520, tip_t[0], e), lerp(10, tip_t[1], e)]) + np.array([0, 6 * math.sin(u * 5) * (1 - u)])
        kind = 'open' if tq < 7.0 else 'pinch'; att = False
    elif tq < 7.75:
        p = tip_t + np.array([1.2 * math.sin(tq * 40), 1.0 * math.cos(tq * 35)]); kind = 'pinch'; att = False
    else:
        u = tq - 7.75; ease = (u / 1.6); mv = -(ease ** 2.1) * 1500 + 22 * math.sin(min(1, u / .12) * math.pi)   # tiny forward nudge, then yank left
        p = tip_t + np.array([mv, -20 * ease ** 2]); kind = 'pinch'; att = True
    return p, kind, 12.0, att

def figure_layer(cv, t, tq, Mscr):
    Mf, rot = fig_xform(t, tq)
    M0 = Mscr @ Mf
    wts = pose_weights(tq)
    for n, w_ in wts.items():
        if w_ <= .001: continue
        im = warp(img('pose_' + n), tq, n)
        if w_ < .999:
            im = im.copy(); a = im.getchannel('A').point(lambda v, k=w_: int(v * k)); im.putalpha(a)
        blit(cv, im, M0)
    # crown (follows head with a small lag bounce) unless pulled away
    hs = hand_state(t, tq); att = bool(hs and hs[3])
    cr = img('crown')
    if not att:
        lag = sum(bounce(tq - ts) for _, ts in SWITCH[1:]) * -6
        extra = 0.0
        if 7.7 <= tq: extra = 0
        Mc = M0 @ T(700, 138 + lag) @ Sc(.85) @ T(-260, -365)
        blit(cv, cr, Mc)
    # eyes: additive glow on the head
    ty, op, gain = eye_state(tq)
    eyes = img('eyes_' + ty, 'RGB')
    Me = M0 @ T(700, 255) @ Sc(1, max(.05, op)) @ T(-200, -90)
    blit(cv, eyes, Me, add=True, gain=gain * (1.0 if op > .3 else .5))
    return hs

def hand_layer(cv, hs, t, tq, Mscr):
    p, kind, ang, att = hs
    hj = json.load(open(A + 'hand.json')); tip = np.array(hj['tips']['pinch' if kind == 'pinch' else 'open'] if kind in hj['tips'] else hj['tips']['pinch'])
    cr = img('crown'); s = 1.05
    tip_p = np.array(hj['tips']['pinch']); tip_o = np.array(hj['tips']['open'])
    gap = np.array([1112., 272.])
    def Mh(sp):
        return Mscr @ T(*p) @ Rot(ang) @ Sc(s) @ T(-sp[0], -sp[1])
    if att:
        u = tq - 7.75; tilt = -28 * sm(u / .8) + 3 * math.sin(tq * 30) * math.exp(-u * 3)
        Mc = Mscr @ T(*p) @ Rot(tilt) @ Sc(.85) @ T(-130, -272)
        blit(cv, cr, Mc)
    if kind == 'open':
        blit(cv, img('hand_open'), Mh(tip_o))
    else:
        blit(cv, img('hand_pinch'), Mh(gap))

_pp = {}
def post(cv, i, t):
    if 'v' not in _pp:
        yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W * .5) / (W * .5), (yy - H * .5) / (H * .5))
        _pp['v'] = (1 - .55 * np.clip(r - .45, 0, 1.2) ** 1.7).astype(np.float32)
        warm = np.clip((xx / W) * .65 + (yy / H) * .45 - .3, 0, 1) ** 1.5
        _pp['w'] = (warm[..., None] * np.array([.10, .028, .010], np.float32)).astype(np.float32)
        from cel import vnoise
        _pp['paper'] = (0.90 + .16 * (.6 * vnoise(W, H, 3, 3, 5) + .4 * vnoise(W, H, 60, 40, 6, 2))).astype(np.float32)
        _pp['g'] = [np.random.default_rng(50 + k).normal(0, .018, (H, W)).astype(np.float32) for k in range(3)]
    a = np.asarray(cv.convert('RGB')).astype(np.float32) / 255
    a = 1 - (1 - a) * (1 - _pp['w'])
    a = a * _pp['paper'][..., None] * _pp['v'][..., None]
    a = a + _pp['g'][(i // 2) % 3][..., None]
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

def embers(cv, t, tq):
    from PIL import ImageDraw
    d = ImageDraw.Draw(cv); z, fx, fy, sx, sy = camera(t); Mi = layer_M(t, 1.0, (960, 540), 1.2)
    for k in range(70):
        r = np.random.default_rng(k); x0, y0 = r.uniform(-300, 2200), r.uniform(0, 1400); vy = r.uniform(30, 90); vx = r.uniform(-12, 20)
        x = x0 + vx * t + 14 * math.sin(t * 1.7 + k); y = (y0 - vy * t) % 1400 - 150
        q = (Mi @ np.array([x, y, 1.]))[:2]
        sz = r.uniform(2, 5.5) * (0.6 + .4 * math.sin(t * 7 + k)) * (z / Z0) ** .5
        if -20 < q[0] < W + 20 and -20 < q[1] < H + 20:
            col = (255, 190, 80, 255) if k % 3 == 0 else (240, 70, 30, 255)
            d.polygon([(q[0], q[1] - sz), (q[0] + sz * .8, q[1]), (q[0], q[1] + sz * 1.3), (q[0] - sz * .8, q[1])], fill=col)

def frame(i):
    t = i / FPS; tq = math.floor(t * CHAR_FPS + 1e-6) / CHAR_FPS
    cv = Image.new('RGBA', (W, H), (0, 0, 0, 255))
    for n, kL, Lc, p, dim in LAYERS:
        key = n + '_dim'
        if key not in _c:
            a = np.asarray(img(n)).astype(np.float32); a[..., :3] *= dim; _c[(key, 'RGBA')] = Image.fromarray(a.astype(np.uint8))
        blit(cv, _c[(key, 'RGBA')], layer_M(t, kL, Lc, p))
    Mscr, z, f = screen_M(t)
    # world-locked floor (world x -900.., y 1050..)
    blit(cv, img('bg_floor'), Mscr @ T(-900, 1050))
    hs = figure_layer(cv, t, tq, Mscr)
    if hs: hand_layer(cv, hs, t, tq, Mscr)
    embers(cv, t, tq)
    blit(cv, img('bg_near'), layer_M(t, 2 / 3, (1650, 900), 1.25))
    return post(cv, i, t)

def job(i):
    frame(i).save(f'{SCR}/f{i:04d}.png', compress_level=1); return i

if __name__ == '__main__':
    os.makedirs(SCR, exist_ok=True); n = int(DUR * FPS); only = os.environ.get('B8_FRAMES')
    idx = [int(x) for x in only.split(',')] if only else list(range(n))
    procs = int(os.environ.get('B8_PROCS', os.cpu_count() or 4))
    with Pool(procs) as p: list(p.imap_unordered(job, idx, chunksize=2))
    if not only:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{SCR}/f%04d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
                        '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', EP + '/b8pose-test.mp4'], check=True)
