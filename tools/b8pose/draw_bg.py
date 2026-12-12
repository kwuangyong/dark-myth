"""Hell-cavern background in 4 layers (far / mid / floor(world-locked) / near). Output: episodes/_test-b8pose/assets/bg_*.png"""
import os, sys, math, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cel import *
HERE = os.path.dirname(os.path.abspath(__file__)); ASSETS = os.path.join(HERE, '..', '..', 'episodes', '_test-b8pose', 'assets')

def jag(rng, x0, y0, x1, y1, n, amp):
    """jagged polyline between two points"""
    t = np.linspace(0, 1, n); p = np.stack([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t], 1)
    nrm = np.array([-(y1 - y0), x1 - x0]) / (np.hypot(x1 - x0, y1 - y0) + 1e-6)
    p[1:-1] += nrm * rng.normal(0, amp, (n - 2, 1)); return p

def stalactite(rng, x, ytop, ln, w, bottom=False):
    sgn = -1 if bottom else 1
    pts = [(x - w, ytop)]
    k = 6
    for i in range(1, k): pts.append((x - w * (1 - i / k) + rng.normal(0, w * .06), ytop + sgn * ln * (i / k) ** .9))
    pts.append((x + rng.normal(0, w * .1), ytop + sgn * ln))
    for i in range(k - 1, 0, -1): pts.append((x + w * (1 - i / k) + rng.normal(0, w * .06), ytop + sgn * ln * (i / k) ** .9))
    pts.append((x + w, ytop)); return np.array(pts)

def gradient(c, stops, axis=0):
    ys = np.linspace(0, 1, c.H if axis == 0 else c.W)
    cols = np.stack([np.interp(ys, [s[0] for s in stops], [s[1][k] for s in stops]) for k in range(3)], 1).astype(np.float32)
    c.rgb[:] = cols[:, None, :] if axis == 0 else cols[None, :, :]; c.a[:] = 1

def far():
    c = Cel(2400, 1350, 1, seed=21); rng = np.random.default_rng(21)
    gradient(c, [(0, (18, 4, 10)), (.35, (52, 10, 18)), (.6, (150, 40, 24)), (.64, (210, 80, 30)), (.7, (130, 30, 22)), (1, (28, 6, 12))])
    c.glow((1650, 860), 1000, (255, 110, 40), .55); c.glow((1650, 840), 380, (255, 200, 110), .55)
    # distant ridges (flat silhouettes, hazy)
    for base, col, amp, seed in ((860, (88, 22, 24), 40, 1), (880, (60, 14, 20), 60, 2)):
        r = np.random.default_rng(seed); xs = np.linspace(-40, 2440, 40); ys = base - amp * (r.random(40)) - 25 * np.sin(xs / 190)
        c.shape(np.vstack([[(-40, 1000)], np.stack([xs, ys], 1), [(2440, 1000)]]), col, smooth=1, shd=20, ow=0, shade=False, rim=False)
    # huge gate on the right: stone arch with glowing opening
    gx, gy = 1650, 870
    c.shape(np.array([(gx - 190, gy), (gx - 190, gy - 280), (gx - 120, gy - 400), (gx, gy - 440), (gx + 120, gy - 400), (gx + 190, gy - 280), (gx + 190, gy)]), (70, 18, 24), smooth=2, shd=24, ow=0, shtint=(40, 0, 20), rimcol=(255, 120, 60))
    c.shape(np.array([(gx - 120, gy), (gx - 120, gy - 270), (gx - 70, gy - 350), (gx, gy - 372), (gx + 70, gy - 350), (gx + 120, gy - 270), (gx + 120, gy)]), (236, 96, 44), smooth=2, shd=10, ow=0, shade=False, rim=False)
    c.glow((gx, gy - 220), 260, (255, 110, 50), .7)
    # distant stalactite ceiling (dark red)
    for x in np.linspace(-50, 2450, 36):
        c.shape(stalactite(rng, x + rng.normal(0, 20), -10, rng.uniform(120, 360), rng.uniform(40, 75)), (36, 8, 16), smooth=1, shd=14, ow=0, rim=False)
    for x in np.linspace(0, 2400, 18):
        c.shape(stalactite(rng, x + rng.normal(0, 40), -10, rng.uniform(200, 480), rng.uniform(70, 120)), (26, 6, 12), smooth=1, shd=14, ow=0, rim=False)
    # lava lake band with highlights
    c.shape(np.array([(-40, 905), (2440, 905), (2440, 1350), (-40, 1350)]), (110, 26, 24), smooth=0, shd=14, ow=0, shade=False, rim=False)
    gradient_lava = np.linspace(0, 1, 445)
    for i, y in enumerate(range(905, 1350, 14)):
        k = max(0, 1 - (y - 905) / 445); w = rng.uniform(60, 260); x = rng.uniform(0, 2400)
        c.stroke([(x - w, y + 5), (x, y), (x + w, y + 6)], 3 + 3 * k, 2, (255, 150 + int(60 * k), 60), smooth=2, alpha=.55 * k + .1)
    c.glow((1650, 960), 700, (255, 110, 40), .35)
    im = Image.fromarray(np.clip(c.rgb, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2)); im.save(os.path.join(ASSETS, 'bg_far.png'))

def mid():
    W_, H_ = 2600, 1450
    c = Cel(W_, H_, 1, seed=22); rng = np.random.default_rng(22)
    # lava river crossing behind Nyx (layer y 840-980) with outlined banks
    bank = np.array([(-40, 960), (400, 930), (900, 955), (1500, 925), (2100, 950), (2640, 930), (2640, 1500), (-40, 1500)])
    c.shape(bank, (58, 28, 34), smooth=2, shd=26, ow=5, shtint=(40, 4, 20), rimcol=(255, 130, 60))
    river = np.array([(-40, 1020), (500, 985), (1100, 1010), (1700, 990), (2300, 1015), (2640, 1000), (2640, 1075), (2100, 1100), (1500, 1070), (900, 1105), (300, 1085), (-40, 1100)])
    rb, rm = c.shape(river, (236, 96, 34), smooth=2, shd=18, ow=5, shtint=(120, 20, 0), rimcol=(255, 230, 140), shade=True)
    for k in range(18):
        x = rng.uniform(0, 2500); y = rng.uniform(1010, 1090); w = rng.uniform(80, 220)
        c.stroke([(x - w, y + 4), (x, y), (x + w, y + 5)], 6, 3, (255, 214, 110), smooth=2, clip=(rb, rm))
    c.glow((1300, 1030), 900, (255, 100, 40), .22)
    # rock walls left and right (outlined, rim lit from lava on their inner-right faces)
    wl = np.vstack([[(-40, -40), (420, -40)], jag(rng, 420, -40, 330, 500, 7, 22), jag(rng, 330, 500, 460, 980, 8, 26), [(-40, 980)]])
    c.shape(wl, (50, 24, 32), smooth=1, shd=34, ow=6, shtint=(40, 0, 24), rimcol=(255, 120, 55))
    wr = np.vstack([[(W_ + 40, -40), (2180, -40)], jag(rng, 2180, -40, 2300, 500, 7, 22), jag(rng, 2300, 500, 2160, 980, 8, 26), [(W_ + 40, 980)]])
    c.shape(wr, (54, 26, 34), smooth=1, shd=34, ow=6, shtint=(40, 0, 24), rimcol=(255, 120, 55))
    # great pillars
    for px, wd, col in ((640, 120, (68, 34, 42)), (1960, 105, (62, 30, 40)), (1130, 70, (50, 24, 32))):
        pol = np.vstack([jag(rng, px - wd, -20, px - wd + 6, 1000, 9, 4), jag(rng, px + wd + 4, 1000, px + wd, -20, 9, 4)])
        pb, pm = c.shape(pol, col, smooth=1, shd=30, ow=6, shtint=(40, 0, 28), rimcol=(255, 130, 60))
        for k in range(5):  # carved bands
            yy = 140 + k * 175
            c.stroke([(px - wd + 4, yy), (px, yy + 14), (px + wd - 2, yy)], 6, 6, (30, 12, 18), smooth=2, clip=(pb, pm))
        for k in range(8):  # cracks
            x = px + rng.uniform(-wd * .8, wd * .8); y = rng.uniform(50, 900)
            c.stroke([(x, y), (x + rng.uniform(-18, 18), y + 40), (x + rng.uniform(-24, 24), y + 90)], 3, 1.5, (24, 8, 14), smooth=1, clip=(pb, pm))
        # capital
        c.shape(np.array([(px - wd - 36, 60), (px + wd + 36, 60), (px + wd + 20, 124), (px - wd - 20, 124)]), (84, 42, 50), smooth=1, shd=14, ow=5, shtint=(40, 0, 24), rimcol=(255, 150, 70))
    # ribbed arches between pillars
    for (x0, x1, yb, hh) in ((640, 1960, 160, 260), (640, 1130, 190, 140), (1130, 1960, 190, 150)):
        t = np.linspace(0, 1, 40); xs = x0 + (x1 - x0) * t; ys = yb - hh * np.sin(np.pi * t)
        c.stroke(np.stack([xs, ys], 1), 34, 34, (46, 20, 30), smooth=1)
        c.stroke(np.stack([xs, ys + 8], 1), 5, 5, (30, 8, 16), smooth=1)
        c.stroke(np.stack([xs + 3, ys - 14], 1), 4, 4, (200, 100, 60), smooth=1, alpha=.7)
    # stalactites from the ceiling
    for x in np.linspace(60, 2540, 24):
        c.shape(stalactite(rng, x + rng.normal(0, 30), -20, rng.uniform(100, 380), rng.uniform(34, 70)), (46, 20, 28), smooth=1, shd=14, ow=4.6, shtint=(40, 0, 24), rimcol=(255, 130, 60))
    # hanging chains + faint carved eyes on the walls
    for x in (900, 1540, 2060):
        y = 60
        for k in range(14):
            c.shape(ellipse_pts((x + 3 * math.sin(k * .7), y), 11, 17, rot=.4 if k % 2 else -.4), (74, 54, 58), smooth=1, shd=6, ow=3, shtint=(30, 0, 20))
            y += 24
    c.save(os.path.join(ASSETS, 'bg_mid.png'))

def floor():
    """world-locked stone floor: canvas covers world x -900..2300, y 1050..1700 (origin below)"""
    W_, H_ = 3200, 700
    c = Cel(W_, H_, 1, seed=23); rng = np.random.default_rng(23)
    gradient(c, [(0, (74, 34, 40)), (.5, (44, 20, 28)), (1, (22, 8, 14))]); c.a[:] = 1
    # slabs in perspective rows
    y = 0; row = 0
    while y < H_:
        h = 36 + row * 26; x = -rng.uniform(0, 200)
        while x < W_:
            w = rng.uniform(220, 420) * (1 + row * .22)
            sl = np.array([(x, y), (x + w - 8, y + rng.normal(0, 2)), (x + w, y + h), (x + rng.normal(0, 3), y + h + 3)])
            tone = rng.uniform(.85, 1.12); base = np.array([86, 44, 50]) * tone * (1 - .3 * y / H_)
            c.shape(sl, tuple(base), smooth=0, shd=10 + row * 2, ow=4 + row * .6, shtint=(40, 0, 24), rimcol=(255, 120, 55), lit=.55)
            if rng.random() < .22:  # glowing crack
                cx = x + w * rng.uniform(.2, .8); c.stroke([(cx, y + 4), (cx + rng.uniform(-30, 30), y + h * .5), (cx + rng.uniform(-40, 40), y + h - 2)], 5, 2.5, (255, 130, 50), smooth=1)
            x += w
        y += h; row += 1
    # lava light pools right
    c.glow((2000, 120), 900, (255, 90, 40), .35)
    # contact shadow under Nyx (world x 700, y 1170 -> canvas 1600, 120)
    sh = Image.new('L', (W_, H_), 0); d = ImageDraw.Draw(sh); d.ellipse([1600 - 330, 110 - 52, 1600 + 330, 110 + 52], fill=255)
    sh = np.asarray(sh.filter(ImageFilter.GaussianBlur(26))).astype(np.float32) / 255
    c.rgb = (c.rgb * (1 - .75 * sh[..., None])).astype(np.float32)
    c.save(os.path.join(ASSETS, 'bg_floor.png'))

def near():
    """foreground silhouettes, 3300x1800 representing 2200x1200 screen px (kL = 2/3)"""
    W_, H_ = 3300, 1800
    c = Cel(W_, H_, 1, seed=24); rng = np.random.default_rng(24)
    NB = (14, 6, 12)
    for x in np.linspace(-50, 3350, 16):   # ceiling teeth
        c.shape(stalactite(rng, x + rng.normal(0, 50), -30, rng.uniform(150, 420), rng.uniform(60, 120)), NB, smooth=1, shd=16, ow=0, rim=True, rimcol=(255, 110, 50), lit=.5, shtint=(10, 0, 6))
    # big outcrops in the bottom corners
    bl = np.vstack([[(-60, 1860), (-60, 1180)], jag(rng, -60, 1180, 380, 1230, 6, 24), jag(rng, 380, 1230, 760, 1440, 6, 22), jag(rng, 760, 1440, 980, 1860, 6, 20)])
    c.shape(bl, NB, smooth=1, shd=22, ow=0, rimcol=(255, 110, 50), lit=.55, shtint=(10, 0, 6))
    br = np.vstack([[(3360, 1860), (3360, 1260)], jag(rng, 3360, 1260, 2900, 1300, 6, 24), jag(rng, 2900, 1300, 2540, 1500, 6, 22), jag(rng, 2540, 1500, 2360, 1860, 6, 20)])
    c.shape(br, NB, smooth=1, shd=22, ow=0, rimcol=(255, 110, 50), lit=.55, shtint=(10, 0, 6))
    # sharp spikes on the outcrops
    for x, y in ((140, 1190), (260, 1215), (2980, 1270), (3100, 1250)):
        c.shape(stalactite(rng, x, y + 40, 150, 30, bottom=True), NB, smooth=0, shd=10, ow=0, rimcol=(255, 110, 50), lit=.5, shtint=(10, 0, 6))
    c.save(os.path.join(ASSETS, 'bg_near.png'))

if __name__ == '__main__':
    os.makedirs(ASSETS, exist_ok=True)
    for n, f in (('far', far), ('mid', mid), ('floor', floor), ('near', near)):
        if len(sys.argv) > 1 and n not in sys.argv[1:]: continue
        t = time.time(); f(); print(n, f'{time.time() - t:.1f}s', flush=True)
