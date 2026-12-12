"""Nền + đạo cụ cảnh: cây thông hoàng hôn, vách đá đỏ, đồng cỏ chiều, suối, bờ đất, sông bình minh có sậy, hang nguồn sông, mặt nước phản chiếu.
Mỗi nền = bộ lớp parallax (far/mid/ground đã bake, live/fore vẽ mỗi khung)."""
import math, random, cairo
from b8core import *

def grad(c, stops, x0=0, y0=-250, x1=0, y1=1300, ground=False):
    g = cairo.LinearGradient(x0, y0, x1, y1)
    for o, h in stops: g.add_color_stop_rgba(o, *(hexc(h) if isinstance(h, str) else h))
    c.set_source(g)
    if ground: c.rectangle(-300, y0, SW, OY + SH_ - y0)
    else: c.rectangle(-300, -250, SW, SH_)
    c.fill()

def hills(c, y0, amp, col, seed, lw=0, x0=-300, x1=1400, step=50, bottom=2200):
    r = random.Random(seed); pts = [(x0, bottom)]; ph = [r.random() * 6 for _ in range(3)]; x = x0
    while x <= x1:
        y = y0 + amp * (math.sin(x / 260 + ph[0]) * 0.6 + math.sin(x / 110 + ph[1]) * 0.3 + math.sin(x / 53 + ph[2]) * 0.1); pts.append((x, y)); x += step
    pts.append((x1, bottom)); poly(c, pts, col, lw)

def stars(c, n, seed, y0=-200, y1=600):
    r = random.Random(seed)
    for _ in range(n):
        c.arc(r.uniform(-250, 1350), r.uniform(y0, y1), r.uniform(1, 2.2), 0, 6.3); c.set_source_rgba(1, .95, .8, r.uniform(.3, .8)); c.fill()

def cloud(c, x, y, w, h, seed, cols):
    r = random.Random(seed)
    def blobs(dx=0, dy=0, k=1.0):
        c.new_path(); n = 6
        for i in range(n):
            cx = x + w * (i + .5) / n + dx; rr = h * (0.55 + 0.45 * math.sin(math.pi * (i + .5) / n)) * k * r.uniform(.85, 1.1); c.new_sub_path(); c.arc(cx, y + dy - rr * .3, rr, 0, 6.3)
        c.rectangle(x + dx, y + dy - h * .2, w, h * .5)
    for (dx, dy, k, col) in cols:
        r.seed(seed); blobs(dx, dy, k); c.set_source_rgba(*hexc(col[0], col[1])); c.fill()

def rock_wall(c, x0, y0, x1, y1, base, lit_col, seed, lit_dir=-1, rowh=(120, 190), cw=(150, 300), crack=.45):
    """vách đá lát tảng, sáng một phía (lit_dir=-1: sáng bên trái)."""
    r = random.Random(seed); y = y0
    c.rectangle(x0, y0, x1 - x0, y1 - y0); c.set_source_rgba(*shade(base, .35)); c.fill()
    while y < y1:
        h = r.uniform(*rowh); x = x0 - r.uniform(0, 200)
        while x < x1:
            w = r.uniform(*cw); lit = clamp(1 - (x + w / 2 - x0) / (x1 - x0)) if lit_dir < 0 else clamp((x + w / 2 - x0) / (x1 - x0))
            col = tuple(base[i] * (0.85 + .5 * lit) + r.uniform(-.02, .03) for i in range(3))
            xa, ya, xb, yb = x + 5, y + 5, x + w - 4, y + h - 4
            pts = [(xa + r.uniform(0, 8), ya + r.uniform(0, 6)), (xb - r.uniform(0, 8), ya + r.uniform(0, 6)), (xb + r.uniform(-6, 3), yb - r.uniform(0, 8)), (xa + r.uniform(-3, 6), yb)]
            poly(c, pts, (*col, 1))
            c.save(); c.new_path(); c.move_to(*pts[0])
            for p in pts[1:]: c.line_to(*p)
            c.close_path(); c.clip()
            c.rectangle(xa - 5, ya - 3, w + 10, 16); c.set_source_rgba(*lit_col, 0.08 + .22 * lit); c.fill()
            c.rectangle(xa - 5, yb - 22, w + 10, 30); c.set_source_rgba(.02, .01, .04, .4); c.fill()
            for _ in range(5):
                c.new_path(); c.save(); c.translate(r.uniform(xa, xb), r.uniform(ya, yb)); c.scale(1, .5); c.arc(0, 0, r.uniform(14, 40), 0, 6.3); c.restore()
                c.set_source_rgba(*((1, .6, .4, .06) if r.random() < .5 else (0, 0, .03, .14))); c.fill()
            c.restore()
            c.new_path(); c.move_to(*pts[0])
            for p in pts[1:]: c.line_to(*p)
            c.close_path(); c.set_line_width(4); c.set_source_rgba(*hexc(OUT, .85)); c.stroke()
            if r.random() < crack:
                px, py = r.uniform(xa + 20, xb - 20), ya + r.uniform(5, 20); cr = [(px, py)]
                for _ in range(r.randint(3, 5)): px += r.uniform(-22, 22); py += r.uniform(14, 34); cr.append((px, py))
                pline(c, cr, 3.2, hexc("#04080c", .9)); pline(c, [(a + 3, b) for a, b in cr], 1.6, (*lit_col, .16))
            x += w
        y += h

def grass_live(c, t, n=46, y0=1780, y1=1900, hmin=90, hmax=230, cols=("#13262a", "#0f1f24", "#1a3330"), seed=21, rim="#f0a050", span=(-250, 1330)):
    r = random.Random(seed)
    for i in range(n):
        x = r.uniform(*span); y = r.uniform(y0, y1); h = r.uniform(hmin, hmax); ph = r.uniform(0, 6)
        sw = math.sin(t * 1.7 + ph + x / 200) * 14 + math.sin(t * 3.3 + ph) * 4
        c.new_path(); c.move_to(x - 10, y + 40); c.curve_to(x - 6, y - h * .5, x + sw * .5, y - h * .8, x + sw, y - h); c.curve_to(x + sw * .5 + 10, y - h * .8, x + 8, y - h * .4, x + 10, y + 40); c.close_path()
        c.set_source_rgba(*hexc(r.choice(cols))); c.fill_preserve(); c.set_line_width(4); c.set_source_rgba(*hexc(OUT)); c.stroke()
        pline(c, [(x - 5, y + 30), (x - 3 + sw * .3, y - h * .5), (x + sw * .8 - 2, y - h * .9)], 2.5, hexc(rim, .35))

def reeds(c, t, n, seed, y0, y1, hmin, hmax, cols, x0=-250, x1=1330, sway=1.0, head=True, rim="#ffd080", lean=0.0):
    r = random.Random(seed)
    for i in range(n):
        x = r.uniform(x0, x1); y = r.uniform(y0, y1); h = r.uniform(hmin, hmax); ph = r.uniform(0, 6)
        sw = (math.sin(t * 1.3 + ph + x / 260) * 22 + math.sin(t * 2.9 + ph * 2) * 6) * sway + lean * h * .25
        col = hexc(r.choice(cols))
        for b in range(2):
            o = (b - .5) * 16; bs = sw * (1 + b * .3)
            c.new_path(); c.move_to(x + o - 6, y); c.curve_to(x + o - 4, y - h * .5, x + o + bs * .5, y - h * .8, x + o + bs, y - h); c.curve_to(x + o + bs * .5 + 7, y - h * .8, x + o + 6, y - h * .5, x + o + 6, y); c.close_path()
            c.set_source_rgba(*col); c.fill_preserve(); c.set_line_width(3.2); c.set_source_rgba(*hexc(OUT)); c.stroke()
        if head and r.random() < .6:
            hx = x + sw; hy = y - h
            c.save(); c.translate(hx, hy); c.rotate(sw * .012); cel(c, capsule(1, (0, 0), (0, 44), 9), hexc("#6a3a1e"), .6, sd=(3, 3), rimw=3, rim=(1, .8, .4, .5)); c.restore()
        pline(c, [(x - 2, y - 8), (x + sw * .5, y - h * .7)], 2.2, hexc(rim, .35))

def water_plane(c, t, y0, y1, cols, x0=-300, x1=1400, ripples=True, speed=1.0, flow=0.0, lines=14, seed=2, rimw=0):
    """mặt nước nằm ngang: gradient + vệt sáng chạy + lăn tăn (live)."""
    g = cairo.LinearGradient(0, y0, 0, y1)
    for o, h in cols: g.add_color_stop_rgba(o, *hexc(h))
    c.rectangle(x0, y0, x1 - x0, y1 - y0); c.set_source(g); c.fill()
    r = random.Random(seed)
    for i in range(lines):
        y = lerp(y0, y1, (i + .5) / lines + .02 * r.random()); k = (y - y0) / (y1 - y0)
        ph = r.uniform(0, 6); xx = (r.uniform(x0, x1) + t * (flow * (20 + 60 * k) + 14) * speed) % (x1 - x0) + x0
        wl = 80 + 200 * k
        a = .16 + .2 * math.sin(t * 1.4 + ph) ** 2
        pline(c, [(xx - wl, y), (xx, y + 3 * math.sin(t + ph)), (xx + wl * .6, y)], 2.4 + 3 * k, (1, .92, .8, a))

def ring(c, x, y, rad, a, rx=1.0, ry=.28, col=(.8, .9, 1.0), lw=3):
    c.save(); c.translate(x, y); c.scale(rx, ry); c.arc(0, 0, max(rad, .1), 0, 6.3); c.restore(); c.set_source_rgba(*col, a); c.set_line_width(lw); c.stroke()

# ============================ BAKES ============================
def _sky(c, kind):
    if kind == 'gold':
        grad(c, [(0, "#1d2448"), (.35, "#4a3256"), (.62, "#b0504a"), (.82, "#e87c42"), (1, "#ffc060")], 0, -250, 0, 1300)
        sun = (230, 1150, "#ffe08a", "#f09040")
    elif kind == 'dusk':
        grad(c, [(0, "#150c22"), (.4, "#3a1a36"), (.65, "#8a2c3a"), (.85, "#c8442e"), (1, "#f08a3a")], 0, -250, 0, 1300)
        sun = (260, 1190, "#f6a05a", "#c8442e")
    elif kind == 'red':
        grad(c, [(0, "#140818"), (.35, "#3a1024"), (.62, "#7a1c2c"), (.84, "#c8402a"), (1, "#f08a38")], 0, -250, 0, 1300)
        sun = (760, 1170, "#ffb860", "#c8402a")
    elif kind == 'dawn':
        grad(c, [(0, "#25365a"), (.35, "#6a6a8e"), (.62, "#e09a86"), (.82, "#ffc888"), (1, "#fff0b0")], 0, -250, 0, 1300)
        sun = (640, 1130, "#fffbd0", "#ffd890")
    else:
        grad(c, [(0, "#0a1822"), (1, "#16303a")], 0, -250, 0, 1300); return
    sx, sy, c1, c2 = sun
    rg = cairo.RadialGradient(sx, sy, 10, sx, sy, 700); rg.add_color_stop_rgba(0, *hexc(c1, .95)); rg.add_color_stop_rgba(.25, *hexc(c2, .5)); rg.add_color_stop_rgba(1, *hexc(c2, 0))
    c.set_source(rg); c.paint()
    c.arc(sx, sy, 92, 0, 6.3); c.set_source_rgba(*hexc(c1)); c.fill()
    if kind in ('gold', 'dusk', 'red'): stars(c, 50, 3, -250, 450)
    cl = {'gold': [("#6a2c48", .9), ("#c8584a", .85), ("#f09a52", .8)], 'dusk': [("#3a1830", .9), ("#8a2c40", .85), ("#d8643a", .8)],
          'red': [("#2a0c1c", .92), ("#7a1c30", .85), ("#d8503a", .75)], 'dawn': [("#8a7090", .8), ("#e0a090", .85), ("#ffd8a0", .8)]}[kind]
    for i, (x, y, w, h) in enumerate([(60, 700, 520, 60), (640, 560, 460, 50), (-150, 930, 420, 48), (700, 880, 420, 52), (200, 470, 380, 36)]):
        cloud(c, x, y, w, h, i + 4, [(0, 0, 1.0, cl[0]), (-6, -9, .93, cl[1]), (-14, -20, .8, cl[2])])

def bake_meadow(kind='gold'):
    far, c = newlayer(); _sky(c, kind)
    pal = {'gold': ("#3a2a48", "#2a2540"), 'dusk': ("#2a1a34", "#1e1428")}[kind]
    hills(c, 1230, 50, hexc(pal[0]), 1); hills(c, 1330, 45, hexc(pal[1]), 2)
    mid, c = newlayer(); r = random.Random(8)
    hills(c, 1380, 40, hexc("#1f3a3a" if kind == 'gold' else "#1a2a30"), 5, 6)
    for x in range(-250, 1400, 150):
        h = r.uniform(220, 380); y = 1400 + 25 * math.sin(x / 120)
        poly(c, [(x - 10, y), (x - 6, y - h * .45), (x + 6, y - h * .45), (x + 10, y)], hexc("#1a1c1c"), 5)
        for k in range(4):
            cx = x + r.uniform(-45, 45); cy = y - h * .45 - k * 40 * r.random() - 30; rr = r.uniform(50, 85)
            c.new_path(); blob(c, cx, cy, rr, int(cx), 7, .08); c.set_source_rgba(*hexc("#27474a" if kind == 'gold' else "#203840")); c.fill_preserve(); c.set_line_width(6); c.set_source_rgba(*hexc(OUT)); c.stroke()
    hills(c, 1500, 30, hexc("#2a4a3c" if kind == 'gold' else "#22382e"), 6, 7)
    gnd, c = newlayer(); r = random.Random(12)
    # đồng cỏ: nền + dải sáng xiên + hoa + đá nhỏ
    grad(c, [(0, "#4a6a3a" if kind == 'gold' else "#3a4a30"), (.25, "#2e4a30"), (1, "#101c18")], 0, 1480, 0, 2150, ground=True)
    c.save(); c.rectangle(-300, 1480, SW, 700); c.clip()
    c.new_path(); c.move_to(-300, 1480)
    for x in range(-300, 1400, 50): c.line_to(x, 1480 + 8 * math.sin(x / 40))
    c.set_line_width(7); c.set_source_rgba(*hexc(OUT)); c.stroke()
    for _ in range(70):
        x = r.uniform(-250, 1350); y = r.uniform(1500, 2100); k = (y - 1480) / 600
        c.save(); c.translate(x, y); c.scale(1 + 2 * k, 1 + 2 * k)
        pline(c, [(0, 0), (-3, -16 - 8 * r.random())], 3, hexc(r.choice(["#5a7a3a", "#3a5a34", "#7a9a48"]), .8)); pline(c, [(0, 0), (6, -14)], 3, hexc("#4a6a34", .8))
        if r.random() < .25: ell(c, -3, -22, 4, 4, hexc(r.choice(["#ffd860", "#ffb0a0", "#fff0c8"]), .9))
        c.restore()
    for _ in range(18):
        x = r.uniform(-250, 1350); y = r.uniform(1560, 2050); ell(c, x, y, r.uniform(30, 80), r.uniform(6, 16), (0, 0, 0, .1))
    c.restore()
    g = cairo.LinearGradient(-300, 0, 1400, 0); g.add_color_stop_rgba(0, *hexc("#f0903a", .28)); g.add_color_stop_rgba(.6, *hexc("#c05a3a", .06)); g.add_color_stop_rgba(1, *hexc("#050a14", .35))
    c.rectangle(-300, 1480, SW, 800); c.set_source(g); c.fill()
    return dict(far=far, mid=mid, ground=gnd)

def bake_pine():
    far, c = newlayer(); _sky(c, 'red')
    hills(c, 1230, 50, hexc("#3a1a30"), 11); hills(c, 1330, 42, hexc("#2a1228"), 12)
    mid, c = newlayer(); r = random.Random(3)
    hills(c, 1420, 36, hexc("#1c0e1c"), 13, 6)
    for x in range(-250, 1400, 130):   # thông xa
        h = r.uniform(160, 300); y = 1430 + 20 * math.sin(x / 100)
        poly(c, [(x - 8, y), (x - 5, y - h * .6), (x + 5, y - h * .6), (x + 8, y)], hexc("#140a14"), 4)
        for k in range(3): ell(c, x + r.uniform(-18, 18), y - h * .6 - k * 24, r.uniform(50, 80), r.uniform(16, 24), hexc("#1a1424")); c.fill_preserve() if False else None
    gnd, c = newlayer(); r = random.Random(14)
    grad(c, [(0, "#3a1a24"), (.2, "#241018"), (1, "#0a0608")], 0, 1480, 0, 2150, ground=True)
    c.new_path(); c.move_to(-300, 1480)
    for x in range(-300, 1400, 40): c.line_to(x, 1480 + 10 * math.sin(x / 50))
    c.set_line_width(7); c.set_source_rgba(*hexc(OUT)); c.stroke()
    for _ in range(40):
        x = r.uniform(-250, 1350); y = r.uniform(1500, 2100); ell(c, x, y, r.uniform(20, 70), r.uniform(5, 14), (0, 0, 0, .2))
        pline(c, [(x, y), (x - 6, y - 18)], 3, hexc("#4a2a1c", .9))
    return dict(far=far, mid=mid, ground=gnd)

def pine_live(c, t, tx=660, base=1560, lean=0.0, hang=(330, 860), shadow_rise=0.0):
    """cây thông lớn (live: lá lay TRÁI→PHẢI), cành trái có móc treo tại `hang`."""
    sw = math.sin(t * 1.3) * 6 + math.sin(t * 2.7) * 2.5
    def trunk(cc):
        cc.move_to(tx - 60, base); cc.curve_to(tx - 52, 1100, tx - 30 + lean, 700, tx - 22 + lean, 180); cc.line_to(tx + 24 + lean, 180); cc.curve_to(tx + 38 + lean, 700, tx + 64, 1100, tx + 74, base); cc.close_path()
    cel(c, trunk, hexc("#3a1a20"), .55, sd=(20, 0), sh2=.4, rimw=9, rim=(1, .55, .25, .55))
    c.save(); c.new_path(); trunk(c); c.clip(); r = random.Random(4)
    for y in range(200, 1560, 46):
        x = tx + r.uniform(-30, 30); fold_lines(c, [((x, y), (x + 8, y + 14), (x - 6, y + 30), (x + 4, y + 46))], hexc("#150810", .6), 3.4)
    c.restore()
    # cành trái dài, móc treo
    bx0, by0 = tx - 20 + lean, 900
    br = [(bx0, by0), (bx0 - 120, by0 - 40), (hang[0] + 120 + sw, hang[1] - 40), (hang[0] + sw * 1.2, hang[1] - 30)]
    c.new_path(); c.move_to(*br[0]); c.curve_to(*br[1], *br[2], *br[3]); c.set_line_width(34); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*hexc(OUT)); c.stroke()
    c.new_path(); c.move_to(*br[0]); c.curve_to(*br[1], *br[2], *br[3]); c.set_line_width(24); c.set_source_rgba(*hexc("#3e1c20")); c.stroke()
    c.new_path(); c.move_to(bx0, by0 - 8); c.curve_to(br[1][0], br[1][1] - 8, br[2][0], br[2][1] - 8, br[3][0], br[3][1] - 8); c.set_line_width(5); c.set_source_rgba(1, .55, .25, .55); c.stroke()
    cluster(c, t, hang[0] - 40 + sw, hang[1] - 70, 1.0, 2)
    # cành phải, cành cao
    for (ex, ey, k, sd) in [(tx + 300, 650, 1.15, 3), (tx + 220, 430, 1.0, 4), (tx - 240, 380, 1.1, 5), (tx + 40, 210, 1.3, 6), (tx + 330, 980, .9, 7)]:
        sx = tx + (24 if ex > tx else -24) + lean; sy = ey + 90
        c.new_path(); c.move_to(sx, sy); c.curve_to((sx + ex) / 2, sy - 20, ex - 60, ey + 10, ex + sw, ey); c.set_line_width(20 * k); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*hexc("#2a1218")); c.stroke()
        cluster(c, t, ex + sw * 1.2, ey - 30, k, sd)

def cluster(c, t, x, y, k, seed):
    """chùm lá thông dẹt (ô dù), rim cam bên trái."""
    r = random.Random(seed); sw = math.sin(t * 1.5 + seed) * 6
    for i in range(4):
        cx = x + (i - 1.5) * 70 * k + sw * (i % 2); cy = y - abs(i - 1.5) * 18 * k + r.uniform(-8, 8)
        cel(c, lambda cc, cx=cx, cy=cy, i=i: blob(cc, cx, cy, 84 * k, seed * 10 + i, 9, .07), hexc("#14201c"), .6, sd=(10, 14), rimw=8, rim=(1, .55, .22, .5))
        for j in range(26):
            a = j / 26 * 6.2832 + r.uniform(-.1, .1); px = cx + math.cos(a) * 80 * k; py = cy + math.sin(a) * 76 * k
            pline(c, [(px, py), (px + math.cos(a) * 24 * k + sw * .4, py + math.sin(a) * 24 * k)], 3.2, hexc("#14201c", 1))
        for _ in range(10):
            a = r.uniform(3.6, 6.0); px = cx + math.cos(a) * 52 * k; py = cy + math.sin(a) * 40 * k
            pline(c, [(px, py), (px + 22 * k, py + 8 * k)], 3, hexc("#2c4a42", .8))

def bake_cliff():
    far, c = newlayer(); _sky(c, 'red')
    mid, c = newlayer()
    gnd, c = newlayer()
    rock_wall(c, -300, -250, 1380, 2150, hexc("#4a2028")[:3], (1, .6, .3), 21, -1, rowh=(130, 210), cw=(170, 340), crack=.5)
    g = cairo.LinearGradient(-300, 0, 1300, 0); g.add_color_stop_rgba(0, *hexc("#ff7a2a", .45)); g.add_color_stop_rgba(.5, *hexc("#b03a2a", .12)); g.add_color_stop_rgba(1, *hexc("#08040a", .6))
    c.rectangle(-300, -250, SW, SH_); c.set_source(g); c.fill()
    return dict(far=far, mid=mid, ground=gnd)

def bake_spring():
    far, c = newlayer(); _sky(c, 'gold'); hills(c, 1180, 50, hexc("#3a2a48"), 31); hills(c, 1260, 40, hexc("#2a2540"), 32)
    mid, c = newlayer(); r = random.Random(33); hills(c, 1300, 30, hexc("#1f3a3a"), 34, 6)
    for x in range(-250, 1400, 170):
        h = r.uniform(240, 400); y = 1320; poly(c, [(x - 10, y), (x - 6, y - h * .45), (x + 6, y - h * .45), (x + 10, y)], hexc("#1a1c1c"), 5)
        for k in range(3): cx = x + r.uniform(-45, 45); cy = y - h * .45 - k * 40 * r.random() - 30; c.new_path(); blob(c, cx, cy, r.uniform(55, 88), int(cx), 7, .08); c.set_source_rgba(*hexc("#27474a")); c.fill_preserve(); c.set_line_width(6); c.set_source_rgba(*hexc(OUT)); c.stroke()
    gnd, c = newlayer(); r = random.Random(35)
    grad(c, [(0, "#4a6a3a"), (.3, "#2a4a30"), (1, "#101c18")], 0, 1320, 0, 1700, ground=True)
    # bờ đá quanh hồ nước (nước vẽ live)
    for i in range(26):
        x = -280 + i * 62 + r.uniform(-8, 8); ell(c, x, 1400 + r.uniform(-10, 14), r.uniform(40, 70), r.uniform(18, 30), hexc("#5a5058")); c.fill_preserve(); c.set_line_width(5); c.set_source_rgba(*hexc(OUT)); c.stroke()
        ell(c, x - 6, 1392, 26, 7, (1, .8, .5, .25)); c.fill()
    return dict(far=far, mid=mid, ground=gnd)

def bake_bank():
    far, c = newlayer(); _sky(c, 'dusk'); hills(c, 1260, 50, hexc("#2a1a34"), 41); hills(c, 1340, 40, hexc("#1a1428"), 42)
    mid, c = newlayer(); r = random.Random(43); hills(c, 1400, 30, hexc("#162a30"), 44, 6)
    for x in range(-250, 1400, 160):
        h = r.uniform(200, 340); y = 1420; poly(c, [(x - 8, y), (x - 5, y - h * .5), (x + 5, y - h * .5), (x + 8, y)], hexc("#10181c"), 5)
        for k in range(3): cx = x + r.uniform(-40, 40); cy = y - h * .5 - k * 36 * r.random() - 24; c.new_path(); blob(c, cx, cy, r.uniform(48, 76), int(cx), 7, .08); c.set_source_rgba(*hexc("#1a3036")); c.fill_preserve(); c.set_line_width(6); c.set_source_rgba(*hexc(OUT)); c.stroke()
    gnd, c = newlayer(); r = random.Random(45)
    grad(c, [(0, "#3a3a44"), (.2, "#26242e"), (1, "#0a0a10")], 0, 1480, 0, 2150, ground=True)
    c.new_path(); c.move_to(-300, 1480)
    for x in range(-300, 1400, 40): c.line_to(x, 1480 + 8 * math.sin(x / 50))
    c.set_line_width(7); c.set_source_rgba(*hexc(OUT)); c.stroke()
    for _ in range(60):
        x = r.uniform(-250, 1350); y = r.uniform(1510, 2100); ell(c, x, y, r.uniform(20, 70), r.uniform(5, 14), (0, 0, 0, .25))
        ell(c, x - 8, y - 4, r.uniform(14, 40), r.uniform(3, 8), (.6, .75, .9, .16))
    return dict(far=far, mid=mid, ground=gnd)

def bake_river():
    far, c = newlayer(); _sky(c, 'dawn'); hills(c, 1150, 50, hexc("#8a6a80"), 51); hills(c, 1230, 44, hexc("#5a4a68"), 52)
    mid, c = newlayer(); r = random.Random(53); hills(c, 1290, 32, hexc("#3a4a52"), 54, 5)
    for x in range(-250, 1400, 150):
        h = r.uniform(180, 300); y = 1310; poly(c, [(x - 8, y), (x - 5, y - h * .5), (x + 5, y - h * .5), (x + 8, y)], hexc("#2a2c32"), 5)
        for k in range(3): cx = x + r.uniform(-40, 40); cy = y - h * .5 - k * 34 * r.random() - 24; c.new_path(); blob(c, cx, cy, r.uniform(46, 74), int(cx), 7, .08); c.set_source_rgba(*hexc("#3a5a52")); c.fill_preserve(); c.set_line_width(5); c.set_source_rgba(*hexc(OUT)); c.stroke()
    gnd, c = newlayer(); r = random.Random(55)
    grad(c, [(0, "#6a7a4a"), (.15, "#3a5a3a"), (1, "#101c18")], 0, 1360, 0, 2150, ground=True)
    return dict(far=far, mid=mid, ground=gnd)

def bake_cave_mouth():
    far, c = newlayer(); _sky(c, 'dawn'); hills(c, 1150, 60, hexc("#6a5a70"), 61); hills(c, 1260, 50, hexc("#3a4a58"), 62)
    mid, c = newlayer(); hills(c, 1300, 40, hexc("#2a4a4a"), 63, 5)
    gnd, c = newlayer()
    rock_wall(c, -300, -250, 1380, 2150, (.22, .34, .40), (.7, .9, 1.0), 64, 1, rowh=(140, 220), cw=(180, 340), crack=.5)
    c.save(); c.set_operator(cairo.OPERATOR_CLEAR); c.new_path(); c.move_to(110, 1700); c.line_to(110, 1020); c.curve_to(110, 640, 330, 520, 540, 520); c.curve_to(750, 520, 970, 640, 970, 1020); c.line_to(970, 1700); c.close_path(); c.fill(); c.restore()
    c.new_path(); c.move_to(110, 1700); c.line_to(110, 1020); c.curve_to(110, 640, 330, 520, 540, 520); c.curve_to(750, 520, 970, 640, 970, 1020); c.line_to(970, 1700)
    c.set_line_width(14); c.set_source_rgba(*hexc(OUT)); c.stroke()
    # trong hang: tối xanh (lớp riêng phía sau đá = chèn vào mid)
    inner, ci = newlayer()
    grad(ci, [(0, "#06121a"), (1, "#0a2430")], 0, 500, 0, 1700)
    rg = cairo.RadialGradient(540, 1500, 40, 540, 1400, 700); rg.add_color_stop_rgba(0, *hexc("#3a8aa0", .9)); rg.add_color_stop_rgba(1, *hexc("#0a2430", 0)); ci.set_source(rg); ci.paint()
    return dict(far=far, mid=mid, inner=inner, ground=gnd)

def bake_cave_in():
    far, c = newlayer(); grad(c, [(0, "#04101a"), (1, "#0c2430")], 0, -250, 0, 1500)
    mid, c = newlayer(); r = random.Random(71)
    for i in range(22):  # thạch nhũ + khối đá xa
        x = r.uniform(-250, 1330); h = r.uniform(120, 330); w = r.uniform(26, 60)
        poly(c, [(x - w, -250), (x + w, -250), (x + 4, -250 + h)], hexc("#0a1c24"), 5)
    gnd, c = newlayer()
    rock_wall(c, -300, -250, 1380, 2150, (.10, .17, .2), (.4, .8, .95), 72, 1, rowh=(150, 230), cw=(200, 360), crack=.55)
    g = cairo.RadialGradient(540, 980, 100, 540, 980, 1000); g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, .01, .02, .04, .78)
    c.set_source(g); c.rectangle(-300, -250, SW, SH_); c.fill()
    return dict(far=far, mid=mid, ground=gnd)

def bake_cave_water():
    far, c = newlayer(); grad(c, [(0, "#04101a"), (1, "#06161e")], 0, -250, 0, 1500)
    mid, c = newlayer(); gnd, c = newlayer()
    return dict(far=far, mid=mid, ground=gnd)

BAKERS = dict(meadow=lambda: bake_meadow('gold'), meadow_dusk=lambda: bake_meadow('dusk'), pine=bake_pine, cliff=bake_cliff, spring=bake_spring,
              bank=bake_bank, river=bake_river, cave_mouth=bake_cave_mouth, cave_in=bake_cave_in, cave_water=bake_cave_water)
_CACHE = {}
def get_bg(name):
    if name not in _CACHE:
        if len(_CACHE) >= 3: _CACHE.pop(next(iter(_CACHE)))
        _CACHE[name] = BAKERS[name]()
    return _CACHE[name]

# ============================ STAGE ============================
class Stage:
    """with Stage(c,t,cam,'meadow', live=fn) as st: ... vẽ nhân vật ở mặt phẳng p=1 (hệ toạ độ thế giới 1080x1920)."""
    def __init__(self, c, t, cam, name, live=None, fore=None, fore_cb=None, far_p=.15, far_z=.2):
        self.c, self.t, self.cam, self.name, self.live, self.fore, self.far_p, self.far_z = c, t, cam, name, live, fore, far_p, far_z
        CURZ[0] = cam.z
    def __enter__(self):
        c, cam = self.c, self.cam; bg = get_bg(self.name); self.bg = bg
        c.set_source_rgb(.02, .02, .04); c.paint()
        c.save(); c.translate(540, 960); c.rotate(cam.rot); c.translate(-540, -960)
        draw_surf(c, bg['far'], cam, self.far_p, self.far_z)
        draw_surf(c, bg['mid'], cam, .4, .45)
        if 'inner' in bg: draw_surf(c, bg['inner'], cam, .55, .6)
        draw_surf(c, bg['ground'], cam, 1.0, 1.0)
        c.save(); layer_xf(c, cam, 1.0, 1.0)
        if self.live: self.live(c, self.t)
        return self
    def __exit__(self, *a):
        c, cam = self.c, self.cam
        c.restore()
        if self.fore:
            c.save(); layer_xf(c, cam, 1.3, 1.18); self.fore(c, self.t); c.restore()
        c.restore()
