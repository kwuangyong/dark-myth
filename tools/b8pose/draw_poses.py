"""Draw Nyx whole poses (each pose = one finished cel), crown, eyes, human hand. Output: episodes/_test-b8pose/assets/
usage: python3 draw_poses.py [stand|raise|spread|cup|crown|eyes|hand ...]"""
import os, sys, math, json, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cel import *

HERE = os.path.dirname(os.path.abspath(__file__)); ASSETS = os.path.join(HERE, '..', '..', 'episodes', '_test-b8pose', 'assets')
os.makedirs(ASSETS, exist_ok=True)
CW, CH = 1400, 1250; CX = 700
# palette (dark B8: black, deep red, old gold, bone)
BLK = (66, 46, 62); BLK2 = (80, 56, 74); RED = (148, 22, 32); DRED = (84, 12, 24); GOLD = (214, 166, 60); DGOLD = (140, 90, 24)
BONE = (226, 206, 172); SKIN = (196, 150, 118)
def mir(p): p = np.array(p, float).copy(); p[:, 0] = 2 * CX - p[:, 0]; return p

def hand(c, pos, ang, sc=1.0, flip=False, spread=0.0, curl=0.0, thumb=1.0, col=BONE):
    """Mitten-style B8 hand, local frame: wrist at origin pointing up (-y). ang deg clockwise."""
    f = -1 if flip else 1
    L = [34, 41, 38, 30]; xs = [-19, -6.5, 6.5, 19]
    polys = []; lines = []
    pc = (0, -32)
    polys.append(ellipse_pts(pc, 27, 31))
    polys.append(capsule_pts((-15, -2), 13, (15, -2), 13))
    for i, (x, l) in enumerate(zip(xs, L)):
        a = (i - 1.5) * spread; ll = l * (1 - .55 * curl)
        base = np.array([x, -52.]); tip = base + np.array([math.sin(math.radians(a)), -math.cos(math.radians(a))]) * ll
        tip = tip + np.array([0, 10 * curl * 1.5]) * 0 + np.array([-x * .0, 0])
        if curl > .5: tip = base + np.array([x * .15, -ll * .5])
        polys.append(capsule_pts(base, 6.8, tip, 6.0))
        if i > 0: lines.append((base + np.array([-6.5, -6]), (base + (tip - base) * .85) + np.array([-6.5, 0])))
    ta = -42 - 10 * spread / 10
    tb = np.array([-22., -24.]); tt = tb + np.array([math.sin(math.radians(ta)), -math.cos(math.radians(ta))]) * 28 * thumb
    polys.append(capsule_pts(tb, 8.5, tt, 7.2))
    R = np.array([[math.cos(math.radians(ang)), -math.sin(math.radians(ang))], [math.sin(math.radians(ang)), math.cos(math.radians(ang))]])
    T = lambda p: (np.asarray(p, float) * [f, 1] * sc) @ R.T + np.array(pos)
    polys = [T(p) for p in polys]
    box, m = c.shape(polys, col, smooth=1, shd=8 * sc, ow=3.4 * sc, shtint=(60, 10, 20), rimcol=(255, 160, 80))
    # finger separation lines + palm crease
    for a_, b_ in lines:
        c.stroke(T([a_, b_]), 2.6 * sc, 2.0 * sc, (96, 48, 34), smooth=1, clip=(box, m))
    c.stroke(T([(-16, -40), (-2, -36), (12, -40)]), 2.4 * sc, 2.0 * sc, (110, 58, 40), smooth=2, clip=(box, m))
    return box, m

def star(c, p, r, rot=0, clip=None):
    c.shape(star_pts(p, r, rot), GOLD, smooth=0, shd=r * .25, ow=1.6, rimcol=(255, 235, 150), shtint=(80, 20, 0), clip=clip)

def head(c):
    """Black veil, eyes slit, hair, tilted brows: shared by all poses (same position so poses crossfade cleanly)."""
    hc = (CX, 252)
    # long hair / hood mass behind the head
    hair = np.array([(CX - 150, 190), (CX - 130, 110), (CX - 60, 80), (CX + 60, 80), (CX + 135, 115), (CX + 155, 200),
                     (CX + 175, 330), (CX + 150, 440), (CX + 95, 400), (CX - 95, 400), (CX - 160, 450), (CX - 180, 330)])
    c.shape(hair, (22, 16, 26), smooth=3, shd=22, ow=4.4, shtint=(30, 0, 24))
    # neck/veil drape down the chest
    drape = np.array([(CX - 100, 340), (CX + 100, 340), (CX + 125, 430), (CX + 10, 520), (CX - 8, 505), (CX - 115, 430)])
    c.shape(drape, (36, 28, 40), smooth=3, shd=16, ow=4)
    # head (veiled face)
    face = ellipse_pts(hc, 108, 124)
    box, m = c.shape(face, (40, 32, 44), smooth=1, shd=26, ow=5, shtint=(40, 0, 30))
    # forehead wrap (above eyes) with gold trim
    wrap = np.array([(CX - 112, 235), (CX - 100, 160), (CX - 50, 126), (CX + 50, 126), (CX + 100, 160), (CX + 112, 235), (CX + 60, 214), (CX, 208), (CX - 60, 214)])
    c.shape(wrap, (52, 14, 28), smooth=2, shd=14, ow=3.6, shtint=(30, 0, 20), clip=(box, m))
    c.stroke([(CX - 108, 200), (CX - 60, 168), (CX, 160), (CX + 60, 168), (CX + 108, 200)], 5, 5, GOLD, smooth=3, clip=(box, m))
    c.stroke([(CX - 108, 212), (CX - 60, 180), (CX, 172), (CX + 60, 180), (CX + 108, 212)], 2.2, 2.2, DGOLD, smooth=3, clip=(box, m))
    # eye band: dusky skin strip (only visible part of the face)
    band = np.array([(CX - 106, 240), (CX - 70, 226), (CX - 20, 236), (CX, 242), (CX + 20, 236), (CX + 70, 226), (CX + 106, 240),
                     (CX + 76, 276), (CX + 20, 272), (CX, 268), (CX - 20, 272), (CX - 76, 276)])
    bb, bm = c.shape(band, (170, 124, 100), smooth=2, shd=12, ow=3.4, shtint=(70, 10, 30), clip=(box, m))
    # deep almond sockets, outer corners up (menacing)
    for sx in (-1, 1):
        al = []
        for tt in np.linspace(0, 2 * math.pi, 36, endpoint=False):
            x = 40 * math.cos(tt); y = 13 * math.sin(tt) * (1 - .3 * abs(math.cos(tt)) ** 3); r_ = .22 * sx
            al.append((CX + sx * 52 + x * math.cos(r_) - y * math.sin(r_), 255 + x * math.sin(r_) + y * math.cos(r_)))
        c.shape(np.array(al), (26, 8, 14), smooth=1, shd=6, ow=2.6, shade=False, rim=False, clip=(bb, bm))
    # brow ridge (angry, in the line colour)
    for sx in (-1, 1):
        c.stroke([(CX + sx * 90, 224), (CX + sx * 55, 224), (CX + sx * 16, 238)], 9, 5, OUT, smooth=2, clip=(box, m))
    # veil: lower face cloth with nose bridge ridge, folds
    veil = np.array([(CX - 112, 270), (CX - 78, 284), (CX - 20, 278), (CX, 272), (CX + 20, 278), (CX + 78, 284), (CX + 112, 270),
                     (CX + 100, 330), (CX + 46, 372), (CX, 392), (CX - 46, 372), (CX - 100, 330)])
    vb, vm = c.shape(veil, (30, 24, 36), smooth=2, shd=18, ow=4.2, shtint=(40, 0, 30), clip=(box, m))
    # nose ridge
    c.shape(np.array([(CX - 10, 262), (CX + 10, 262), (CX + 18, 318), (CX, 334), (CX - 18, 318)]), (50, 40, 52), smooth=2, shd=8, ow=2.4, clip=(vb, vm))
    for pts in ([(CX - 70, 300), (CX - 40, 322), (CX - 14, 350)], [(CX + 70, 300), (CX + 40, 322), (CX + 14, 350)],
                [(CX - 40, 340), (CX - 22, 362), (CX - 4, 378)], [(CX + 40, 340), (CX + 22, 362), (CX + 4, 378)]):
        c.stroke(pts, 4, 1.6, OUT, smooth=2, clip=(vb, vm))
    for pts in ([(CX - 84, 296), (CX - 56, 318)], [(CX + 84, 296), (CX + 56, 318)]):
        c.stroke(pts, 3, 1.5, (88, 40, 52), smooth=1, clip=(vb, vm), alpha=.8)
    # side hair locks in front of cheeks
    for sx in (-1, 1):
        lock = np.array([(CX + sx * 104, 170), (CX + sx * 128, 250), (CX + sx * 134, 360), (CX + sx * 112, 440), (CX + sx * 92, 360), (CX + sx * 96, 250)])
        c.shape(lock, (26, 18, 30), smooth=3, shd=14, ow=3.6, shtint=(30, 0, 24))
        c.stroke([(CX + sx * 108, 220), (CX + sx * 118, 300), (CX + sx * 110, 400)], 3, 1.5, (60, 40, 70), smooth=2, alpha=.8)
    # little veil end pendants w/ gold bead
    c.shape(ellipse_pts((CX, 402), 9, 9), GOLD, shd=4, ow=2)

def body_common(c, wing=False, open_cloak=0.0):
    hem = 1168
    # cloak back
    back = np.array([(588, 400), (812, 400), (872, 640), (905, 860), (950, 1040), (975, hem - 8), (905, hem + 6), (850, hem - 12), (790, hem + 6),
                     (700, hem - 10), (610, hem + 6), (550, hem - 12), (495, hem + 6), (425, hem - 8), (450, 1040), (495, 860), (528, 640)])
    c.shape(back, BLK, smooth=2, shd=30, ow=5.2, shtint=(40, 0, 36))
    # red lining opening
    op = np.array([(662, 420), (738, 420), (800, 800), (835, hem), (565, hem), (600, 800)])
    c.shape(op, RED, smooth=2, shd=24, ow=3.6, shtint=(90, 0, 20), rimcol=(255, 110, 60))
    # dress
    dr = np.array([(672, 430), (728, 430), (772, 800), (790, hem - 4), (610, hem - 4), (628, 800)])
    c.shape(dr, (56, 16, 28), smooth=2, shd=20, ow=3.4, shtint=(50, 0, 28))
    for x in (-34, 0, 34): c.stroke([(CX + x * .4, 470), (CX + x * 1.0, 800), (CX + x * 1.7, hem - 10)], 4, 2.2, (26, 6, 14), smooth=2, alpha=.9)
    c.stroke([(618, 1120), (700, 1132), (782, 1120)], 8, 8, GOLD, smooth=2)
    c.stroke([(622, 1138), (700, 1150), (778, 1138)], 3, 3, DGOLD, smooth=2)
    # belt
    c.shape(np.array([(642, 640), (758, 640), (762, 668), (638, 668)]), DGOLD, smooth=1, shd=6, ow=3)
    c.shape(star_pts((CX, 654), 16, 0, 4, .35), (235, 190, 80), smooth=0, shd=4, ow=2)
    # front panels (black) with red lining strip on the inner edge
    for sg in (-1, 1):
        def X(x): return CX + sg * (x - CX) * (-1 if sg > 0 else 1) * (-1 if sg > 0 else 1)
    pl = np.array([(588, 400), (664, 418), (648, 700), (606, 1000), (592, hem), (520, hem + 8), (470, 1040), (505, 800), (540, 600)])
    pr = mir(pl)
    # red strip on inner edges
    for pp in (pl, pr):
        sh = pp.copy(); sh[:, 0] += (14 if pp is pl else -14); c.shape(sh, (170, 26, 34), smooth=2, shd=10, ow=0, shtint=(90, 0, 20), rim=False, noout=True)
    pLm = c.shape(pl, BLK, smooth=2, shd=26, ow=4.6, shtint=(40, 0, 36))
    pRm = c.shape(pr, BLK, smooth=2, shd=26, ow=4.6, shtint=(40, 0, 36))
    # fold strokes
    for sg, pm in ((-1, pLm), (1, pRm)):
        for k in range(5):
            x0 = CX + sg * (50 + 12 * k); x1 = CX + sg * (80 + 38 * k)
            c.stroke([(x0, 440 + 20 * k), ((x0 + x1) / 2, 760), (x1, 1120)], 5, 2, (12, 8, 14), smooth=2, clip=pm, alpha=.9)
    # stars on panels
    rng = np.random.default_rng(7)
    for sg, pm in ((-1, pLm), (1, pRm)):
        for (dx, y, r) in [(86, 480, 15), (150, 560, 12), (100, 700, 17), (170, 820, 13), (80, 900, 12), (150, 1000, 16), (110, 1100, 11), (205, 930, 10), (212, 700, 10)]:
            star(c, (CX + sg * dx, y), r, rng.uniform(-.4, .4), clip=pm)
    # moon-gold hem trim
    for sg in (-1, 1):
        c.stroke([(CX + sg * 112, hem - 18), (CX + sg * 180, hem - 6), (CX + sg * 260, hem - 20), (CX + sg * 330, hem - 4)], 5, 5, DGOLD, smooth=2, alpha=.9)

def sleeve_cuff(c, wrist, ang, rx=58, ry=20):
    """red lining ellipse at bell-sleeve opening + gold rim; ang = direction of forearm (deg, screen)"""
    rot = math.radians(ang) + math.pi / 2
    c.shape(ellipse_pts(wrist, ry, rx, rot=rot - math.pi / 2 + math.pi / 2 - math.pi / 2), RED, smooth=1, shd=12, ow=4, shtint=(90, 0, 20), rimcol=(255, 120, 60))

def sleeve(c, S, E, W, r_s=40, r_e=40, r_w=62, stars=True):
    cap1 = capsule_pts(S, r_s, E, r_e); cap2 = capsule_pts(E, r_e, W, r_w, n=9)
    box, m = c.shape([cap1, cap2], BLK, smooth=1, shd=24, ow=4.8, shtint=(40, 0, 36))
    # fold strokes along the arm
    for off in (-.45, 0.05, .5):
        a = np.array(S) + (np.array(E) - np.array(S)) * 0
        d = np.array(W) - np.array(E); n = np.array([-d[1], d[0]]) / (np.hypot(*d) + 1e-6)
        pts = [np.array(S) + n * off * r_s, np.array(E) + n * off * r_e, np.array(W) + n * off * r_w]
        c.stroke(pts, 4, 1.8, (12, 8, 14), smooth=2, clip=(box, m), alpha=.9)
    if stars:
        for t_ in (.25, .55, .85):
            p = np.array(E) + (np.array(W) - np.array(E)) * t_ if t_ > .4 else np.array(S) + (np.array(E) - np.array(S)) * (t_ * 1.6)
            star(c, p + np.array([0, -8]), 11, .3, clip=(box, m))
    return box, m

def cuff(c, W, dirv, rx=64, ry=22):
    """bell opening at W; dirv = unit direction of forearm."""
    ang = math.atan2(dirv[1], dirv[0])
    c.shape(ellipse_pts(W, ry, rx, rot=ang), RED, smooth=1, shd=14, ow=4.2, shtint=(90, 0, 20), rimcol=(255, 120, 60))
    c.shape(ellipse_pts(W, ry * .55, rx * .65, rot=ang), (60, 8, 20), smooth=1, shd=6, ow=0, shade=False, rim=False)
    # gold trim on near rim
    pts = [W + np.array(dirv) * 0 + np.array([-dirv[1], dirv[0]]) * rx * t + np.array(dirv) * -ry * math.sqrt(max(0, 1 - t * t)) for t in np.linspace(-1, 1, 14)]
    c.stroke(pts, 5, 5, GOLD, smooth=1)

def drape(c, pts, col=BLK, clip=None):
    return c.shape(np.array(pts), col, smooth=2, shd=20, ow=4.4, shtint=(40, 0, 36))

def unit(a, b): d = np.array(b, float) - np.array(a, float); return d / (np.hypot(*d) + 1e-6)

def pose_stand():
    c = Cel(CW, CH, 2, seed=1)
    body_common(c)
    # sleeves hanging, slightly forward
    for sg in (-1, 1):
        def Q(x, y): return (CX + sg * (CX - x), y)
        S = Q(598, 430); E = Q(548, 640); W = Q(525, 840)
        sleeve(c, S, E, W, 40, 44, 58)
        cuff(c, np.array(W), unit(E, W), 60, 20)
        hand(c, np.array(W) + np.array([sg * 4, 22]), 180 - sg * -6 * 0 + (-8 if sg < 0 else 8), 1.3, flip=(sg > 0), curl=.25, spread=3)
    head(c)
    return c

def pose_raise():
    c = Cel(CW, CH, 2, seed=2)
    body_common(c)
    for sg in (-1, 1):
        def Q(x, y): return np.array((CX + sg * (CX - x), y), float)
        S = Q(598, 436); E = Q(500, 640); W = Q(438, 470) if sg < 0 else Q(450, 455)
        # hanging bell drape under forearm
        dpts = [E + (S - E) * 0 + np.array([0, 28]), W + np.array([-sg * -8, 40]), W + np.array([sg * 10, 150]), E + np.array([sg * -20, 160])]
        sleeve(c, S, E, W, 40, 40, 58, stars=(sg < 0))
        d = unit(E, W)
        cuff(c, W, d, 62, 20)
        hand(c, W + d * 4, -sg * -14 + (-14 if sg < 0 else 14) * 0 + (-22 if sg < 0 else 22), 1.35, flip=(sg > 0), spread=9, curl=0, thumb=1.1)
    head(c)
    return c

def pose_spread():
    c = Cel(CW, CH, 2, seed=3)
    # wings behind body: red lining facing the viewer
    for sg in (-1, 1):
        def Q(x, y): return np.array((CX + sg * (CX - x), y), float)
        wing = np.array([Q(598, 430), Q(200, 392), Q(214, 520), Q(236, 600), Q(262, 568), Q(290, 690), Q(322, 668), Q(352, 800), Q(392, 780), Q(418, 930), Q(458, 906), Q(480, 1060), Q(520, 1040), Q(540, 1150), Q(570, 760)])
        box, m = c.shape(wing, (128, 18, 30), smooth=2, shd=36, ow=5, shtint=(80, 0, 20), rimcol=(255, 110, 60))
        for k, (a, b) in enumerate([((540, 450), (330, 940)), ((470, 440), (270, 680)), ((600, 520), (480, 1100))]):
            c.stroke([Q(*a), (Q(*a) + Q(*b)) / 2 + np.array([0, 20]), Q(*b)], 7, 2, (66, 8, 20), smooth=2, clip=(box, m), alpha=.95)
        c.stroke([Q(214, 520), Q(240, 600), Q(266, 580), Q(294, 690), Q(326, 672), Q(356, 800), Q(396, 784), Q(422, 930), Q(462, 910)], 4, 4, DGOLD, smooth=2, clip=(box, m))
        # black outer rim of the cape along the arm
    body_common(c)
    for sg in (-1, 1):
        def Q(x, y): return np.array((CX + sg * (CX - x), y), float)
        S = Q(598, 430); E = Q(400, 400); W = Q(205, 355)
        sleeve(c, S, E, W, 40, 44, 66)
        d = unit(E, W)
        cuff(c, W, d, 66, 22)
        hand(c, W + d * 6, (-84 if sg < 0 else 84), 1.4, flip=(sg > 0), spread=14, curl=0, thumb=1.2)
    head(c)
    return c

def orb(c, p, r):
    c.glow(p, r * 4.5, (255, 90, 40), .7)
    c.shape(ellipse_pts(p, r, r), (232, 70, 34), smooth=1, shd=r * .5, ow=3.6, shtint=(80, 0, 10), rimcol=(255, 210, 110))
    c.shape(ellipse_pts(np.array(p) + [4, 5], r * .62, r * .62), (255, 160, 60), smooth=1, shd=r * .25, ow=0, rim=False, shade=False)
    c.shape(ellipse_pts(np.array(p) + [6, 8], r * .3, r * .3), (255, 235, 150), smooth=1, ow=0, rim=False, shade=False)
    c.stroke([(p[0] - r * .55, p[1] - r * .45), (p[0] - r * .2, p[1] - r * .7)], 4, 2, (255, 230, 190), smooth=1)

def pose_cup():
    c = Cel(CW, CH, 2, seed=4)
    body_common(c)
    for sg in (-1, 1):
        def Q(x, y): return np.array((CX + sg * (CX - x), y), float)
        S = Q(598, 436); E = Q(540, 650); W = Q(640, 735)
        sleeve(c, S, E, W, 40, 42, 60, stars=(sg < 0))
        d = unit(E, W); cuff(c, W, d, 62, 20)
    orb(c, (CX, 612), 42)
    for sg in (-1, 1):
        def Q(x, y): return np.array((CX + sg * (CX - x), y), float)
        W = Q(640, 735)
        hand(c, W + np.array([sg * 4, -8]), 0 + (38 if sg < 0 else -38), 1.3, flip=(sg > 0), spread=-6, curl=.35, thumb=1.0)
    c.glow((CX, 630), 170, (255, 80, 40), .28)
    head(c)
    return c

def crown():
    c = Cel(520, 400, 3, seed=5)
    oc = np.array((260, 215.)); ro = 150; ic = np.array((260, 150.)); ri = 128
    t = np.linspace(0, 2 * math.pi, 600, endpoint=False)
    O = np.stack([oc[0] + ro * np.cos(t), oc[1] + ro * np.sin(t)], 1); I = np.stack([ic[0] + ri * np.cos(t), ic[1] + ri * np.sin(t)], 1)
    keep = O[np.hypot(O[:, 0] - ic[0], O[:, 1] - ic[1]) >= ri]
    keep = keep[np.argsort(np.arctan2(keep[:, 1] - oc[1], keep[:, 0] - oc[0]) % (2 * math.pi))]
    # arc through bottom: angles around pi/2; rotate so ordering is contiguous
    ang = np.arctan2(keep[:, 1] - oc[1], keep[:, 0] - oc[0]); ang = (ang - math.pi / 2 + math.pi) % (2 * math.pi) - math.pi; keep = keep[np.argsort(ang)]
    inn = I[np.hypot(I[:, 0] - oc[0], I[:, 1] - oc[1]) <= ro]
    ang2 = np.arctan2(inn[:, 1] - ic[1], inn[:, 0] - ic[0]); ang2 = (ang2 - math.pi / 2 + math.pi) % (2 * math.pi) - math.pi; inn = inn[np.argsort(-ang2)]
    poly = np.vstack([keep, inn])
    box, m = c.shape(poly, GOLD, smooth=1, shd=18, ow=5.2, shtint=(110, 40, 0), rimcol=(255, 240, 170), lit=1.1)
    # facet cuts
    c.stroke([(150, 205), (260, 282), (372, 205)], 4, 4, (150, 98, 26), smooth=3, clip=(box, m), alpha=.8)
    c.stroke([(128, 150), (140, 190)], 6, 2, (255, 240, 180), smooth=1, clip=(box, m))
    c.shape(star_pts((260, 120), 22, 0, 5, .42), (240, 200, 90), smooth=0, shd=6, ow=3.4, rimcol=(255, 240, 170))
    c.shape(ellipse_pts((260, 322), 13, 13), (170, 18, 30), smooth=1, shd=5, ow=3.2, rimcol=(255, 130, 100))
    c.save(os.path.join(ASSETS, 'crown.png'))

def eyes():
    """additive eye glow layers (RGB on black), canvas 400x180 centred on the eye band; variants: calm, narrow, wide"""
    W_, H_ = 400, 180
    out = {}
    for name, (ew, eh, tilt) in {'calm': (30, 12, .0), 'narrow': (32, 8, .24), 'wide': (30, 21, -.05)}.items():
        c = Cel(W_, H_, 2, seed=9)
        for sx in (-1, 1):
            cx_, cy_ = 200 + sx * 52, 90
            c.glow((cx_, cy_), 58, (255, 70, 30), .55)
            almond = []
            for tt in np.linspace(0, 2 * math.pi, 40, endpoint=False):
                x = ew * math.cos(tt); y = eh * math.sin(tt) * (1 - .35 * abs(math.cos(tt)) ** 3)
                r_ = tilt * sx  # inner corner lower
                almond.append((cx_ + x * math.cos(r_) - y * math.sin(r_), cy_ + x * math.sin(r_) + y * math.cos(r_)))
            c.shape(np.array(almond), (255, 214, 120), smooth=1, shd=3, ow=0, shade=False, rim=False)
            c.shape(np.array([(cx_ + (p[0] - cx_) * .55, cy_ + (p[1] - cy_) * .6) for p in almond]), (255, 250, 220), smooth=1, ow=0, shade=False, rim=False)
        rgb = np.clip(c.rgb, 0, 255).astype(np.uint8)
        # glow() writes rgb additively onto zeros; shapes overwrite alpha, so store rgb only (additive layer)
        im = Image.fromarray(rgb).resize((W_, H_), Image.LANCZOS); im.save(os.path.join(ASSETS, f'eyes_{name}.png'))
    json.dump({'size': [W_, H_], 'center_world': [700, 256]}, open(os.path.join(ASSETS, 'eyes.json'), 'w'))

def human_hand():
    """Human forearm + hand coming from the left. Hand points right. Two states: open (reaching) and pinch."""
    SK = (222, 188, 150); SKS = (120, 70, 52); s = 1.55
    tips = {}
    for kind in ('open', 'pinch'):
        c = Cel(1500, 560, 2, seed=11 if kind == 'open' else 12)
        wx, wy = 900, 280
        # forearm: curved B8-style limb (capsule chain along a bezier) + dark sleeve at far left
        pts = []; rad = []
        for t in np.linspace(0, 1, 26):
            x = -80 + (wx + 6 + 80) * t; y = wy + 86 * (1 - t) ** 2 * 1.0 - 14 * math.sin(math.pi * t) + 0 * t
            pts.append((x, y)); rad.append(21 + 9 * t ** 1.5)
        arm = [capsule_pts(pts[i], rad[i], pts[i + 1], rad[i + 1], n=5) for i in range(len(pts) - 1)]
        box, m = c.shape(arm, SK, smooth=0, shd=14, ow=6.4, shtint=(70, 10, 30), rimcol=(255, 170, 90))
        sl = [(0, wy + 40), (200, wy + 30), (230, wy + 108), (0, wy + 132)]
        c.shape(np.array([(0, wy + 20), (190, wy + 20), (215, wy + 100), (0, wy + 130)]), (58, 14, 30), smooth=1, shd=14, ow=5.4, shtint=(40, 0, 30))
        W0 = np.array([wx, wy])
        def P(p): return W0 + np.array(p, float) * s
        polys = [ellipse_pts(P((62, 0)), 62 * s, 50 * s)]; lines = []
        if kind == 'open':
            for i, (dy, l, r_) in enumerate([(-33, 112, 14), (-11, 126, 14.5), (11, 118, 14), (32, 92, 13)]):
                polys.append(capsule_pts(P((95, dy)), r_ * s, P((95 + l, dy * 1.25 - 4 * (i == 0))), (r_ - 2.5) * s, n=6))
                if i: lines.append([P((130, dy - 14)), P((95 + l * .85, dy * 1.25 - 14))])
            polys.append(capsule_pts(P((50, 40)), 16 * s, P((125, 74)), 13.5 * s))
            tips['open'] = list(P((95 + 126 * .92, -11)))
        else:
            for ch, r_ in (([(80, -30), (125, -42), (166, -14)], (15, 13, 9.5)), ([(72, 40), (122, 38), (166, 6)], (17, 14, 9.5))):
                for i in range(2):
                    polys.append(capsule_pts(P(ch[i]), r_[i] * s, P(ch[i + 1]), r_[i + 1] * s, n=6))
            for dy in (-6, 12, 30):
                polys.append(ellipse_pts(P((108, dy * .8)), 24 * s, 14 * s, rot=.25))
            tips['pinch'] = list(P((168, -4)))
        hb, hm = c.shape(polys, SK, smooth=1, shd=12, ow=6.2, shtint=(70, 10, 30), rimcol=(255, 170, 90))
        if kind == 'pinch':
            for y_ in (-4, 12, 28):
                c.stroke([P((92, y_ * .8)), P((128, y_ * .8 + 4))], 4, 3, SKS, smooth=1, clip=(hb, hm))
        for ln in lines: c.stroke(ln, 3.8, 2.4, SKS, smooth=1, clip=(hb, hm))
        c.stroke([P((14, -40)), P((10, 0)), P((14, 40))], 3, 2, (150, 96, 70), smooth=2, clip=(hb, hm), alpha=.7)
        c.save(os.path.join(ASSETS, f'hand_{kind}.png'))
    json.dump({'tips': tips, 'size': [1500, 560], 'wrist': [900, 280]}, open(os.path.join(ASSETS, 'hand.json'), 'w'))

JOBS = {'stand': pose_stand, 'raise': pose_raise, 'spread': pose_spread, 'cup': pose_cup}
if __name__ == '__main__':
    want = sys.argv[1:] or ['stand', 'raise', 'spread', 'cup', 'crown', 'eyes', 'hand']
    t0 = time.time()
    for w in want:
        t1 = time.time()
        if w in JOBS: JOBS[w]().save(os.path.join(ASSETS, f'pose_{w}.png'))
        elif w == 'crown': crown()
        elif w == 'eyes': eyes()
        elif w == 'hand': human_hand()
        print(f'{w}: {time.time() - t1:.1f}s', flush=True)
    print(f'TOTAL {time.time() - t0:.1f}s')
