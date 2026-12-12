"""b8core: helpers dùng chung (cairo vector, cel, easing, camera, hậu kỳ). Tái dùng từ test-b8/render.py (v2)."""
import cairo, math, random
import numpy as np
from PIL import Image, ImageFilter

W, H, FPS = 1080, 1920, 30
OUT = "#24120a"          # viền nâu


# ---------- easing / màu ----------
def sm(x):
    x = max(0.0, min(1.0, x)); return x * x * x * (x * (6 * x - 15) + 10)   # smootherstep ease-in-out
def seg(t, a, b): return sm((t - a) / (b - a)) if b != a else (1.0 if t >= a else 0.0)
def lerp(a, b, u): return a + (b - a) * u
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def hexc(h, a=1):
    h = h.lstrip('#'); return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)
def shade(c, k): return (c[0] * k, c[1] * k, c[2] * k, c[3] if len(c) > 3 else 1.0)
def mixc(a, b, u): return tuple(lerp(a[i], b[i], u) for i in range(4))

def mixp(A, B, u):
    """nội suy hai pose (dict số) theo u (đã ease bởi người gọi nếu cần)."""
    out = dict(A)
    for k, v in B.items():
        a = A.get(k, v)
        out[k] = lerp(a, v, u) if isinstance(v, (int, float)) and isinstance(a, (int, float)) else v
    return out


# ---------- hình cơ bản ----------
CURZ = [1.3]
def LW(): return max(2.6, 4.6 * (1.4 / CURZ[0]) ** 0.7)

def capsule(p, a, b, w):
    def f(c):
        dx, dy = b[0] - a[0], b[1] - a[1]; ang = math.atan2(dy, dx)
        c.arc(a[0], a[1], w, ang + math.pi / 2, ang + 3 * math.pi / 2); c.arc(b[0], b[1], w * p, ang - math.pi / 2, ang + math.pi / 2); c.close_path()
    return f

def ik(sh, tg, l1, l2, bend):
    dx, dy = tg[0] - sh[0], tg[1] - sh[1]; d = min(math.hypot(dx, dy), l1 + l2 - 1); d = max(d, abs(l1 - l2) + 1)
    a = math.atan2(dy, dx); c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d); c = max(-1, min(1, c)); b = math.acos(c) * bend
    el = (sh[0] + l1 * math.cos(a + b), sh[1] + l1 * math.sin(a + b))
    a2 = math.atan2(tg[1] - el[1], tg[0] - el[0]); h = (el[0] + l2 * math.cos(a2), el[1] + l2 * math.sin(a2))
    return el, h

def cel(ctx, path, col, sh=0.62, lw=5, sd=(16, 20), outline=True, shadow=True, rim=(1, .66, .3, .5), rimw=7, sh2=None):
    ctx.new_path(); path(ctx); ctx.set_source_rgba(*col); ctx.fill()
    ctx.save(); ctx.new_path(); path(ctx); ctx.clip()
    if shadow:
        for kk, mul in [(sh, 1.0)] + ([(sh2, 1.9)] if sh2 else []):
            ctx.new_path(); ctx.rectangle(-4000, -4000, 8000, 8000)
            ctx.translate(-sd[0] * mul, -sd[1] * mul); path(ctx); ctx.translate(sd[0] * mul, sd[1] * mul)
            ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); ctx.set_source_rgba(*shade(col, kk)); ctx.fill()
    if rim:
        ctx.new_path(); ctx.rectangle(-4000, -4000, 8000, 8000)
        ctx.translate(rimw, rimw * 0.3); path(ctx); ctx.translate(-rimw, -rimw * 0.3)
        ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); ctx.set_source_rgba(*rim); ctx.fill()
    ctx.restore()
    if outline:
        ctx.new_path(); path(ctx); ctx.set_line_width(LW()); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_source_rgba(*hexc(OUT)); ctx.stroke()

def pline(c, pts, w, col):
    c.new_path(); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgba(*col); c.stroke()

def fold_lines(c, lines, col, w=3.4):
    for ln in lines:
        c.new_path(); c.move_to(*ln[0]); c.curve_to(*ln[1], *ln[2], *ln[3]); c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*col); c.stroke()

def poly(c, pts, col, lw=0, close=True):
    c.new_path(); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    if close: c.close_path()
    c.set_source_rgba(*col)
    if lw:
        c.fill_preserve(); c.set_line_width(lw); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgba(*hexc(OUT)); c.stroke()
    else: c.fill()

def ell(c, x, y, rx, ry, col=None, rot=0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, ry / rx if rx else 1); c.new_path(); c.arc(0, 0, rx, 0, 6.2832); c.restore()
    if col is not None: c.set_source_rgba(*col); c.fill()

def blob(c, cx, cy, r, seed, n=7, jit=0.14, rot=0.0):
    """hình tròn lượn sóng (dùng cho cuộn tóc để khỏi như bóng tròn)."""
    rr = random.Random(seed); ph = rr.random() * 6; pts = []
    for i in range(n * 12):
        a = i / (n * 12) * 6.2832
        k = 1 + jit * math.sin(a * n + ph) + 0.05 * math.sin(a * 3 + ph * 2)
        pts.append((cx + math.cos(a + rot) * r * k, cy + math.sin(a + rot) * r * k * 0.94))
    c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.close_path()

# ---------- tay có ngón ----------
SKIN = hexc("#c98a5a"); SKIN_D = hexc("#a86a42"); FUR = hexc("#5a3a26"); HAIR = hexc("#3a1e12")
CLOTH = hexc("#8a2a2c"); WOOD = hexc("#c79a4a"); GOLD = hexc("#f0b846")

def hand(c, hp, ang, skin=SKIN, mode='open', curl=0.0):
    """bàn tay: lòng tay + 4 ngón + ngón cái. mode 'point' = trỏ ngón trỏ, 'fist' = nắm."""
    ux, uy = math.cos(ang), math.sin(ang); px, py = -uy, ux
    pc = (hp[0] + ux * 5, hp[1] + uy * 5)
    cel(c, lambda cc: ell(cc, pc[0], pc[1], 15, 14.5), skin, 0.68, sd=(5, 5), rimw=4)
    lens = [11, 14, 15, 12]
    for i, k in enumerate((-1.5, -0.5, 0.5, 1.5)):
        ln = lens[i]
        if mode == 'point':
            ln = 26 if i == 0 else 4
        elif mode == 'fist': ln = 5
        b = (pc[0] + ux * 9 + px * k * 6.6, pc[1] + uy * 9 + py * k * 6.6)
        tp = (b[0] + ux * ln + px * curl * 3 * k, b[1] + uy * ln + py * curl * 3 * k)
        cel(c, capsule(0.85, b, tp, 4.9), skin, 0.68, sd=(3, 3), rim=None)
    b = (pc[0] - px * 12, pc[1] - py * 12); tp = (b[0] + ux * 13 - px * 4, b[1] + uy * 13 - py * 4)
    cel(c, capsule(0.85, b, tp, 6.4), skin, 0.68, sd=(3, 3), rim=None)

def thin_arm(c, sh, el, h, skin=SKIN, w1=17, w2=11.5, sleeve=None):
    cel(c, capsule(0.68, sh, el, w1), skin, 0.66, sd=(9, 6), rimw=5)
    cel(c, capsule(0.58, el, h, w2), skin, 0.66, sd=(7, 5), rimw=4)
    c.new_path(); c.arc(el[0], el[1], w2 - 0.5, 0, 6.3); c.set_source_rgba(*skin); c.fill()
    if sleeve:
        cel(c, capsule(0.9, sh, (lerp(sh[0], el[0], .55), lerp(sh[1], el[1], .55)), w1 + 5), sleeve, 0.7, sd=(8, 6), rimw=5)


# ---------- lớp nền & camera ----------
OX, OY, SW, SH_ = -300, -250, 1680, 2400
def newlayer():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, SW, SH_); c = cairo.Context(s); c.translate(-OX, -OY); return s, c

KEEP = []
def blur_surface(s, rad):
    w, h = s.get_width(), s.get_height()
    im = Image.frombuffer('RGBA', (w, h), bytes(s.get_data()), 'raw', 'BGRA', s.get_stride(), 1).filter(ImageFilter.GaussianBlur(rad))
    arr = bytearray(im.tobytes('raw', 'BGRA')); KEEP.append(arr)
    return cairo.ImageSurface.create_for_data(arr, cairo.FORMAT_ARGB32, w, h, w * 4)

class Cam:
    def __init__(self, z=1.0, x=540, y=960, rot=0.0, shake=0.0, t=0.0):
        self.z, self.x, self.y, self.rot, self.shake, self.t = z, x, y, rot, shake, t
        if shake:
            self.x += math.sin(t * 43.1) * shake + math.sin(t * 17.3 + 1) * shake * .6
            self.y += math.sin(t * 37.7 + 2) * shake + math.sin(t * 23.9) * shake * .5
            self.rot += math.sin(t * 29) * shake * 0.0006

def cam_keys(u, keys, ease=sm):
    """keys: list of (u, z, x, y, rot). Nội suy ease-in-out từng đoạn; trả (z,x,y,rot)."""
    if u <= keys[0][0]: return keys[0][1:]
    for a, b in zip(keys, keys[1:]):
        if u <= b[0]:
            k = ease((u - a[0]) / max(1e-6, b[0] - a[0]))
            # zoom nội suy theo log để push-in đều
            z = math.exp(lerp(math.log(a[1]), math.log(b[1]), k))
            return (z, lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k))
    return keys[-1][1:]

def crash(u, a, b, power=3.2):
    """crash-zoom: dừng gấp (ease-out mạnh) từ u=a đến u=b."""
    k = clamp((u - a) / (b - a)); return 1 - (1 - k) ** power

def layer_xf(c, cam, p, zk, ox=0, oy=0):
    zl = 1 + (cam.z - 1) * zk
    c.translate(540, 960); c.scale(zl, zl)
    c.translate(-(540 + (cam.x - 540) * p), -(960 + (cam.y - 960) * p * (1 if zk > .8 else .75)))
    c.translate(ox, oy)

def draw_surf(c, surf, cam, p, zk):
    c.save(); layer_xf(c, cam, p, zk)
    c.set_source_surface(surf, OX, OY); c.get_source().set_filter(cairo.FILTER_GOOD); c.paint(); c.restore()


# ---------- chữ (font có chân như mẫu Midas) ----------
def text_serif(c, s, x, y, size, col=(1, .94, .8, 1), bold=True, italic=False, align='center', shadow=True, spacing=0, edge=None):
    c.save(); c.select_font_face("DejaVu Serif" if not italic else "Liberation Serif", cairo.FONT_SLANT_ITALIC if italic else cairo.FONT_SLANT_NORMAL,
                                 cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(size)
    ext = c.text_extents(s); wd = ext.x_advance + spacing * len(s)
    x0 = x - wd / 2 if align == 'center' else x
    if shadow:
        c.move_to(x0 + 3, y + 4); c.text_path(s); c.set_source_rgba(0.03, .01, .02, .8); c.set_line_width(7); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke()
    if edge:
        c.move_to(x0, y); c.text_path(s); c.set_source_rgba(*edge); c.set_line_width(5); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke()
    c.move_to(x0, y); c.set_source_rgba(*col); c.show_text(s); c.restore()

def wrap_text(c, s, size, maxw, bold=True):
    c.save(); c.select_font_face("DejaVu Serif", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL); c.set_font_size(size)
    words = s.split(); lines = []; cur = ""
    for w in words:
        t = (cur + " " + w).strip()
        if c.text_extents(t).x_advance > maxw and cur: lines.append(cur); cur = w
        else: cur = t
    lines.append(cur); c.restore(); return lines


# ---------- hậu kỳ ----------
_POST = {}
def post_assets():
    if _POST: return _POST
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
    rg = cairo.RadialGradient(540, 900, 350, 540, 960, 1250); rg.add_color_stop_rgba(0, 0, 0, 0, 0); rg.add_color_stop_rgba(1, 0.02, 0.02, 0.05, .72)
    c.set_source(rg); c.paint(); _POST['vig'] = s
    rs = np.random.RandomState(4)
    n = rs.rand(H // 2, W // 2).astype(np.float32)
    im = Image.fromarray((n * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)), dtype=np.float32)
    st = np.zeros_like(a)
    for k in range(-9, 10, 3): st += np.roll(np.roll(a, k, 1), k // 3, 0)
    st /= 7; st = (st - st.mean()) / (st.std() + 1e-6)
    v = np.clip(128 + st * 34, 0, 255).astype(np.uint8)
    rgba = np.zeros((H, W, 4), np.uint8); rgba[..., 0] = v; rgba[..., 1] = v; rgba[..., 2] = v; rgba[..., 3] = 255
    arr = bytearray(rgba[..., [2, 1, 0, 3]].tobytes()); KEEP.append(arr)
    _POST['grain'] = cairo.ImageSurface.create_for_data(arr, cairo.FORMAT_ARGB32, W, H, W * 4)
    return _POST

def post(c, t, vig=1.0, grain=0.22, tint=None):
    P = post_assets()
    if tint: c.set_source_rgba(*tint); c.paint()
    c.save(); c.set_source_surface(P['vig'], 0, 0); c.paint_with_alpha(vig); c.restore()
    c.save(); c.set_operator(cairo.OPERATOR_SOFT_LIGHT); c.set_source_surface(P['grain'], 0, 0); c.paint_with_alpha(grain); c.restore()

def dust(c, t, n=26, col=(1, .8, .4), a=(.15, .5), seed=5, drift=(10, -14), size=(1.5, 3.5)):
    r = random.Random(seed)
    for i in range(n):
        x = (r.uniform(0, 1080) + t * r.uniform(*[drift[0] * .5, drift[0] * 1.8]) + math.sin(t + i) * 14) % 1080
        y = (r.uniform(0, 1920) + t * r.uniform(drift[1] * 1.8, drift[1] * .5)) % 1920
        c.new_path(); c.arc(x, y, r.uniform(*size), 0, 6.3); c.set_source_rgba(col[0], col[1], col[2], r.uniform(*a)); c.fill()

def leaves_fx(c, t, cols=("#a0602a", "#d89a38", "#7a2a2a"), n=9, dirx=28, seed=77):
    r = random.Random(seed)
    for i in range(n):
        x0 = r.uniform(-100, 1180); sp = r.uniform(40, 90); ph = r.uniform(0, 10); y0 = r.uniform(-100, 1900)
        y = (y0 + t * sp) % 2100 - 150; x = x0 + math.sin(t * 1.2 + ph) * 50 + t * dirx
        rot = t * r.uniform(-2, 2) + ph
        c.save(); c.translate(x % 1300 - 100, y); c.rotate(rot)
        c.move_to(-14, 0); c.curve_to(-6, -14, 6, -14, 14, 0); c.curve_to(6, 12, -6, 12, -14, 0); c.set_source_rgba(*hexc(r.choice(cols), .9)); c.fill_preserve()
        c.set_line_width(3); c.set_source_rgba(*hexc(OUT)); c.stroke(); c.restore()

def notes_fx(c, t, x0, y0, col, dirx=1, n=5, seed=3, size=1.0):
    """nốt nhạc bay lên theo hướng dirx (liên tục, chạy vòng)."""
    r = random.Random(seed)
    for i in range(n):
        ph = (t * 0.45 + i / n + r.random() * .05) % 1.0
        x = x0 + dirx * (ph * 330 + r.uniform(-20, 20)) + math.sin(ph * 9 + i) * 28
        y = y0 - ph * 520 + r.uniform(-30, 30)
        a = math.sin(ph * math.pi) * .95
        c.save(); c.translate(x, y); c.scale(size, size); c.rotate(-0.3 + math.sin(t * 3 + i) * .15)
        ell(c, 0, 0, 13, 9.5, (*col, a)); pline(c, [(11, 0), (11, -42)], 4.2, (*col, a))
        if i % 2 == 0: pline(c, [(11, -42), (28, -32)], 4.8, (*col, a))
        c.restore()
