"""Apollo, Muse, bóng Athena, người đưa tang, BỘ DA (vải phẳng). Gốc toạ độ = bàn chân (trừ bộ da: điểm treo)."""
import math, cairo, random
from b8core import *

# ============================ Smooth path helper ============================
def smooth_path(c, pts, closed=True):
    n = len(pts); c.move_to(*pts[0])
    for i in range(n if closed else n - 1):
        p0 = pts[(i - 1) % n]; p1 = pts[i]; p2 = pts[(i + 1) % n]; p3 = pts[(i + 2) % n]
        c.curve_to(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1])
    if closed: c.close_path()

# ============================ APOLLO ============================
A_SKIN = hexc("#edc08e"); A_HAIR = hexc("#e8b84a"); A_HAIR_D = hexc("#a8701e"); A_CHI = hexc("#efe2c4"); A_CLOAK = hexc("#d98a2a"); A_GOLD = hexc("#ffd060")
A_DEF = dict(lyre=0.0, flip=0.0, pl=0.0, point=0.0, pdir=-1, finger=0.0, smirk=0.0, yaw=0.0, gaze=0.0, noblink=0.0, lean=0.0,
             hold_side=-1, pdy=10.0, tilt=0.0, lyre_vis=1.0, aura=1.0, down=0.0, lyre_low=0.0)

def lyre_draw(c, scale=1.0, glow=0.0, t=0.0):
    c.save(); c.scale(scale, scale)
    def arms(cc):
        cc.move_to(-74, -128); cc.curve_to(-96, 0, -56, 96, -16, 104); cc.line_to(16, 104); cc.curve_to(56, 96, 96, 0, 74, -128)
        cc.line_to(60, -128); cc.curve_to(76, -4, 46, 70, 0, 80); cc.curve_to(-46, 70, -76, -4, -60, -128); cc.close_path()
    cel(c, arms, hexc("#b87a32"), .65, sd=(6, 6), rimw=4)
    cel(c, lambda cc: ell(cc, 0, 96, 40, 34), hexc("#5a3a22"), .6, sd=(5, 5), rimw=4)
    cel(c, capsule(1, (-80, -128), (80, -128), 9), hexc("#d4a040"), .7, sd=(0, 4), rimw=4)
    for k in range(7):
        x0 = -48 + k * 16; x1 = x0 * 0.55
        pline(c, [(x0, -120), (x1, 78)], 2.4, hexc("#ffe9a8", .85))
    g = (math.sin(t * 5) * .5 + .5) * glow
    if glow > 0:
        c.new_path(); c.arc(-30 + 60 * ((t * .7) % 1), -40, 6, 0, 6.3); c.set_source_rgba(1, 1, .85, .9 * g); c.fill()
    c.restore()

def apollo(c, t, **kw):
    P = dict(A_DEF); P.update(kw)
    Y = P['yaw']; lean = P['lean']; breath = math.sin(t * 2.0) * .5 + .5
    wind = math.sin(t * 1.9) + .5 * math.sin(t * 3.7 + 1)
    c.save()
    # aura sau lưng
    if P['aura'] > 0.01:
        rg = cairo.RadialGradient(0, -640, 30, 0, -640, 520 + 30 * breath); rg.add_color_stop_rgba(0, 1, .95, .7, .55 * P['aura']); rg.add_color_stop_rgba(.5, 1, .75, .3, .22 * P['aura']); rg.add_color_stop_rgba(1, 1, .6, .2, 0)
        c.set_source(rg); c.rectangle(-700, -1300, 1400, 1500); c.fill()
    # áo choàng: bay về TRÁI
    fl = wind * 14 + 40 * P['flip'] * 0
    def cloak(cc):
        cc.move_to(-70, -650); cc.curve_to(-170 + fl, -600, -260 + fl * 2, -420, -310 + fl * 2.6, -190 + wind * 10); cc.line_to(-250 + fl * 2, -120 + wind * 8)
        for i in range(4): cc.line_to(-250 + fl * 2 + (i + 1) * 40, -120 + (14 if i % 2 else -6) + wind * 6)
        cc.curve_to(-30, -300, 40, -450, 60, -650); cc.close_path()
    cel(c, cloak, A_CLOAK, .6, sd=(16, 0), sh2=.48, rimw=8, rim=(1, .85, .5, .5))
    c.save(); c.new_path(); cloak(c); c.clip()
    fold_lines(c, [((-80, -620), (-150 + fl, -480), (-200 + fl * 2, -330), (-250 + fl * 2.4, -170)), ((-40, -600), (-90 + fl, -440), (-130 + fl * 2, -300), (-170 + fl * 2.2, -140))], hexc("#6a2a08", .5), 4)
    fold_lines(c, [((-100, -630), (-170 + fl, -500), (-220 + fl * 2, -360), (-280 + fl * 2.5, -200))], hexc("#ffcf80", .4), 3)
    c.restore()
    # chân + dép
    k_down = P['down']
    for side in (-1, 1):
        hip = (side * 42, -420); knee = (side * 52 + lean * .2, -215); ank = (side * 54 + lean * .4, -26)
        cel(c, capsule(.55, hip, knee, 40), A_SKIN, .7, sd=(13, 0), rimw=7)
        cel(c, capsule(.5, knee, ank, 26), A_SKIN, .7, sd=(10, 0), rimw=5)
        cel(c, lambda cc, ank=ank, side=side: (cc.move_to(ank[0] - 30, ank[1]), cc.curve_to(ank[0] - 30, ank[1] + 28, ank[0] + 20, ank[1] + 28, ank[0] + 44 * (1 if side > 0 or Y >= 0 else -1), ank[1] + 26), cc.line_to(ank[0] + 40 * (1 if side > 0 or Y >= 0 else -1), ank[1] + 8), cc.line_to(ank[0] - 30, ank[1] - 2), cc.close_path()), hexc("#8a5a2a"), .65, sd=(4, 4), rimw=4)
        for yy in (-150, -100): pline(c, [(knee[0] - 22, yy), (knee[0] + 22, yy + 10)], 3, hexc("#8a5a2a", .9))
    # chiton
    sw = wind * 6
    def chiton(cc):
        cc.move_to(-96, -640); cc.curve_to(-120, -560, -110, -480, -118, -340 + 0); cc.line_to(-130 + sw, -250); cc.line_to(130 + sw, -250); cc.line_to(118, -340); cc.curve_to(110, -480, 120, -560, 96, -640); cc.curve_to(40, -664, -40, -664, -96, -640); cc.close_path()
    c.save(); c.translate(lean * .5 + Y * 10, 0)
    # thân
    def torso(cc):
        cc.move_to(-80, -648); cc.curve_to(-60, -672, 60, -672, 80, -648); cc.curve_to(92, -560, 78, -480, 74, -410); cc.line_to(-74, -410); cc.curve_to(-78, -480, -92, -560, -80, -648); cc.close_path()
    cel(c, torso, A_SKIN, .7, sd=(14, 0), rimw=8)
    cel(c, chiton, A_CHI, .66, sd=(18, 0), sh2=.5, rimw=8, rim=(1, .9, .6, .55))
    c.save(); c.new_path(); chiton(c); c.clip()
    for x in (-86, -48, -8, 34, 76):
        fold_lines(c, [((x, -420), (x - 6, -350), (x + 4, -300), (x - 2 + sw, -252))], hexc("#8a6a40", .5), 3.6)
    c.restore()
    # viền vàng gấu áo + thắt lưng + khăn chéo vai
    cel(c, capsule(1, (-130 + sw, -252), (130 + sw, -252), 9), A_GOLD, .75, sd=(0, 4), rimw=4)
    cel(c, capsule(1, (-96, -420), (96, -420), 12), A_GOLD, .72, sd=(0, 4), rimw=4)
    def sash(cc):
        cc.move_to(-80, -648); cc.line_to(-30, -660); cc.curve_to(20, -600, 60, -520, 92, -430); cc.line_to(92, -392); cc.curve_to(40, -470, -20, -540, -86, -600); cc.close_path()
    cel(c, sash, hexc("#f7ecd0"), .7, sd=(10, 8), rimw=5)
    cel(c, lambda cc: cc.arc(-74, -640, 14, 0, 6.3), A_GOLD, .7, sd=(4, 4), rimw=3)
    c.restore()
    # cổ + tay + đàn
    hx = lean + Y * 6; hy = -775 + breath * -2
    cel(c, capsule(1, (lean * .6, -668), (hx * .9, hy + 60), 30), hexc("#cf9c6c"), .8, sd=(9, 0))
    shs = [(-86 + lean * .5, -630), (86 + lean * .5, -630)]
    hs = P['hold_side']; pl_i = 0 if hs > 0 else 1   # tay gảy = tay còn lại
    hold_i = 0 if hs < 0 else 1
    lyre_up = P['lyre']; fl_ = P['flip']; lowv = P['lyre_low']
    chest = (hs * 112, -560); lowp = (hs * 150, -400)
    lc = (lerp(lowp[0], chest[0], lyre_up), lerp(lowp[1], chest[1], lyre_up))
    lang = lerp(.25 * hs, 0.0, lyre_up) + math.pi * fl_ + math.sin(t * 1.3) * .015
    lscale = .95
    lc = (lc[0], lc[1] + 0 - 2 * breath)
    def lyre_pt(dx, dy):
        x, y = dx * lscale, dy * lscale; ca, sa = math.cos(lang), math.sin(lang)
        return (lc[0] + x * ca - y * sa, lc[1] + x * sa + y * ca)
    tg = {}
    hold_t = lyre_pt(hs * -20, 30)                      # nắm thân đàn
    pl_t = lyre_pt(-hs * 10 + 8 * math.sin(t * 6) * P['pl'], -20 + 40 * (math.sin(t * 6) * .5 + .5) * P['pl'] + (1 - P['pl']) * 0)
    rest = lambda i: (shs[i][0] + (-1 if i == 0 else 1) * 40 + lean * .3, shs[i][1] + 250 + P['down'] * 0)
    pt_dir = P['pdir']; pi_ = 0 if pt_dir < 0 else 1
    pt_t = (shs[pi_][0] + pt_dir * 270, shs[pi_][1] + P['pdy'] + 8 * math.sin(t * 2.2))
    fing_t = (shs[0 if P['pdir'] < 0 else 1][0] + (-1 if P['pdir'] < 0 else 1) * 26, shs[0 if P['pdir'] < 0 else 1][1] - 260 + P['finger'] * -0)
    T = [None, None]
    use_lyre = lyre_up > 0.02 or lowv > 0.02 or P['lyre_vis'] > 0.5
    for i in (0, 1):
        if i == hold_i and use_lyre: T[i] = hold_t if lyre_up > .02 else (lc[0] + hs * 4, lc[1] - 20)
        elif i == pl_i and use_lyre and lyre_up > .02: T[i] = pl_t
        else: T[i] = rest(i)
    pnt = P['point']; fng = P['finger']
    if pnt > 0.01 or fng > 0.01:
        tgt = pt_t if pnt >= fng else fing_t
        k = max(pnt, fng)
        T[pi_] = (lerp(T[pi_][0], tgt[0], k), lerp(T[pi_][1], tgt[1], k))
    arms = []
    for i in (0, 1):
        el, h = ik(shs[i], T[i], 135, 128, 1 if i == 0 else -1)
        arms.append((el, h))
    # arm phía sau (hold) vẽ trước đàn
    def draw_arm(i):
        el, h = arms[i]
        thin_arm(c, shs[i], el, h, skin=A_SKIN, sleeve=hexc("#f7ecd0"))
    draw_arm(hold_i)
    if use_lyre:
        c.save(); c.translate(*lc); c.rotate(lang); lyre_draw(c, lscale, glow=1.0, t=t); c.restore()
    draw_arm(pl_i)
    for i in (0, 1):
        el, h = arms[i]; a = math.atan2(h[1] - el[1], h[0] - el[0])
        mode = 'open'
        if i == pi_ and fng > .5: mode = 'point'; a = -math.pi / 2
        elif i == pi_ and pnt > .5: mode = 'open'
        if i in (hold_i,) and use_lyre and lyre_up > .02: mode = 'fist'
        hand(c, h, a, skin=A_SKIN, mode=mode)
    # đầu
    c.save(); c.translate(hx, hy); c.rotate(P['tilt'] + Y * .03)
    def hairb(cc):
        s1 = wind * 6; cc.move_to(-104, -20); cc.curve_to(-140 + s1, -100, -100, -190, 0, -196); cc.curve_to(100, -190, 140 + s1, -100, 104, -20); cc.curve_to(130 + s1, 30, 124 + s1 * 1.5, 100, 108 + s1 * 2, 150); cc.curve_to(60, 60, -60, 60, -108 + s1 * 2, 150); cc.curve_to(-124 + s1 * 1.5, 100, -130 + s1, 30, -104, -20); cc.close_path()
    cel(c, hairb, A_HAIR, .66, sd=(14, 0), rimw=8, rim=(1, .95, .7, .6))
    for sd_ in (-1, 1):
        far = max(0, sd_ * Y); c.save(); c.scale(1 - .3 * far, 1)
        cel(c, lambda cc, sd=sd_: ell(cc, sd * 86, 4, 16, 24), A_SKIN, .7, sd=(5, 5), rimw=3); c.restore()
    def face(cc):
        cc.move_to(-80, -82); cc.curve_to(-90, -10, -76, 60, -40, 112); cc.curve_to(-18, 138, 18, 138, 40, 112); cc.curve_to(76, 60, 90, -10, 80, -82); cc.curve_to(60, -128, -60, -128, -80, -82); cc.close_path()
    cel(c, face, A_SKIN, .74, sd=(11 + Y * 8, 4), rimw=7, rim=(1, .9, .6, .6))
    # tóc mái + lọn
    def fringe(cc):
        s1 = wind * 3; cc.move_to(-88, -70); cc.curve_to(-96, -160, 96, -160, 88, -70); cc.curve_to(70, -110, 40, -110, 20 + s1, -90); cc.curve_to(-10, -116, -50, -108, -88, -70); cc.close_path()
    cel(c, fringe, A_HAIR, .7, sd=(8, 6), rimw=6, rim=(1, .95, .7, .6))
    for k in range(5):
        x = -60 + k * 30; fold_lines(c, [((x, -140), (x - 8, -120), (x + 6, -105), (x - 2, -92))], hexc("#a8701e", .6), 3)
    # tóc xoăn rủ hai bên (lọn lượn sóng)
    for sd_ in (-1, 1):
        for j in range(3):
            o = math.sin(t * 1.7 + j + sd_) * 4 + wind * 2
            cel(c, lambda cc, sd=sd_, j=j, o=o: blob(cc, sd * (104 + j * 6) + o, 20 + j * 46, 26 - j * 3, 12 + j + (sd > 0) * 5, 8, .06), A_HAIR, .66, sd=(8, 8), rimw=5, rim=(1, .95, .7, .5))
    # vòng nguyệt quế
    for k in range(9):
        a = math.pi + (k / 8) * math.pi; x = math.cos(a) * 98; y = -92 + math.sin(a) * 60 - 28
        c.save(); c.translate(x, y); c.rotate(a + math.pi / 2 + .5)
        cel(c, lambda cc: (cc.move_to(0, 0), cc.curve_to(8, -18, 20, -24, 30, -22), cc.curve_to(26, -6, 14, 8, 0, 0), cc.close_path()), hexc("#c8a030"), .7, sd=(3, 3), rimw=3, rim=(1, .95, .6, .6))
        c.restore()
    # mặt
    FX = Y * 26
    c.save(); c.translate(FX, 0)
    ey = -20
    blink = 1 - (0.9 * max(0, 1 - abs((t % 4.1) - 2.0) * 14)) * (1 - P['noblink'])
    for sd_ in (-1, 1):
        far = max(0, sd_ * Y); ex = sd_ * (34 - 5 * far); rx = 17 * (1 - .28 * far); ry = 11 * blink
        c.new_path(); c.save(); c.translate(ex, ey); c.scale(1, ry / rx); c.arc(0, 0, rx, 0, 6.3); c.restore(); c.set_source_rgba(.97, .95, .9, 1); c.fill_preserve(); c.set_line_width(LW() * .9); c.set_source_rgba(*hexc(OUT)); c.stroke()
        c.save(); c.new_path(); c.save(); c.translate(ex, ey); c.scale(1, ry / rx); c.arc(0, 0, rx, 0, 6.3); c.restore(); c.clip()
        px = P['gaze'] * 6 + Y * 5
        c.new_path(); c.arc(ex + px, ey, 10, 0, 6.3); c.set_source_rgba(*hexc("#6aa0b8")); c.fill()
        c.new_path(); c.arc(ex + px, ey, 5.4, 0, 6.3); c.set_source_rgba(*hexc("#101820")); c.fill()
        c.new_path(); c.arc(ex + px + 3, ey - 3, 2.8, 0, 6.3); c.set_source_rgba(1, 1, 1, .95); c.fill(); c.restore()
        c.new_path(); c.move_to(ex - rx - 2, ey - 2); c.curve_to(ex - rx * .4, ey - ry - 9, ex + rx * .4, ey - ry - 9, ex + rx + 2, ey - 2); c.set_line_width(LW() * 1.5); c.set_source_rgba(*hexc(OUT)); c.stroke()
        by = -58 - 3 * P['smirk'] * (1 if sd_ > 0 else 0)
        c.new_path(); c.move_to(sd_ * 12, by + 4); c.curve_to(sd_ * 30, by - 6, sd_ * 48, by - 8, sd_ * 62, by + 2 - 3 * P['smirk'] * (sd_ > 0)); c.set_line_width(7); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*hexc("#7a4a18")); c.stroke()
    c.new_path(); c.move_to(0, -4); c.curve_to(7 + Y * 8, 18, 7 + Y * 8, 28, -2 + Y * 4, 32); c.set_line_width(LW() * .8); c.set_source_rgba(*hexc(OUT, .6)); c.stroke()
    my = 70; sk = P['smirk']
    c.new_path(); c.move_to(-24, my + 1); c.curve_to(-8, my + 5 - 2 * sk, 10, my + 3 - 4 * sk, 26, my - 3 - 12 * sk); c.set_line_width(5.5); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*hexc("#8a3a2a")); c.stroke()
    if sk > .3: pline(c, [(26, my - 3 - 12 * sk), (31, my - 8 - 14 * sk)], 3.6, hexc("#8a3a2a", .9 * sk))
    ell(c, -52, 40, 18, 11, hexc("#e8806a", .22)); ell(c, 52, 40, 18, 11, hexc("#e8806a", .22))
    c.restore()
    # tia vương miện sáng nhẹ
    c.restore()
    c.restore()

def apollo_shadow(c, t, alpha=.96, col=(.01, .01, .03), flow=0.0):
    """bóng Apollo (dùng khi đổ lên mặt đất / vách)."""
    c.save(); wind = math.sin(t * 1.9)
    def body(cc):
        cc.new_path(); cc.move_to(-70, 0); cc.curve_to(-60, -300, -90, -500, -86, -640); cc.curve_to(-60, -672, -50, -700, -60, -740)
        cc.curve_to(-110, -800, -50, -960, 0, -950); cc.curve_to(50, -960, 110, -800, 60, -740); cc.curve_to(50, -700, 60, -672, 86, -640)
        cc.curve_to(110, -500, 80, -300, 70, 0); cc.close_path()
    body(c); c.set_source_rgba(*col, alpha); c.fill()
    c.restore()

# ============================ MUSE ============================
MUSE_COLS = ["#8a3a5a", "#3a6a8a", "#5a8a4a", "#c07a30", "#7a4a8a", "#3a8a82", "#a84a3a", "#6a6ab0", "#b0a040"]
def muse(c, t, idx=0, stand=0.0, tilt=0.0, gaze=0.0, raise_=0.0, seed=0, detail=1.0, rdir=1):
    """stand: 0 ngồi, 1 đứng. tilt: nghiêng đầu (rad, + = sang phải). gaze: -1 trái, 1 phải. raise_: giơ tay chỉ về hướng rdir."""
    col = hexc(MUSE_COLS[idx % 9]); coll = shade(col, 1.25)
    r = random.Random(100 + idx); skin = mixc(hexc("#e8b88a"), hexc("#b87850"), r.random() * .6)
    hair = hexc(r.choice(["#2a1a14", "#4a2a18", "#6a4a2a", "#1a1418", "#8a5a30"]))
    ph = idx * 1.7 + seed; wind = math.sin(t * 1.6 + ph) + .5 * math.sin(t * 3.1 + ph)
    c.save()
    st = sm(stand)
    sit_h = 290; std_h = 640
    top_y = lerp(-sit_h - 70, -std_h - 70, st) - 6 * math.sin(t * 1.9 + ph) * .5
    # váy
    def dress(cc):
        w = lerp(210, 120, st); hh = lerp(sit_h, std_h, st); sw = wind * 6
        cc.move_to(-lerp(70, 62, st), top_y + 70); cc.curve_to(-w * .7, top_y + hh * .35, -w - 10 + sw, -hh * .25, -w - 16 + sw, 0)
        for i in range(5):
            x = -w - 16 + sw + (i + 1) * (2 * w + 32) / 5; cc.line_to(x, 0 + (10 if i % 2 else -4))
        cc.curve_to(w + 10 + sw, -hh * .25, w * .7, top_y + hh * .35, lerp(70, 62, st), top_y + 70); cc.close_path()
    cel(c, dress, col, .62, sd=(14, 0), sh2=.5, rimw=8)
    c.save(); c.new_path(); dress(c); c.clip()
    for x in (-60, -20, 22, 62):
        fold_lines(c, [((x * .6, top_y + 110), (x * 1.1, top_y + 200), (x * 1.5, -140), (x * 1.9, 0))], shade(col, .55), 4)
    fold_lines(c, [((-30, top_y + 100), (-50, top_y + 200), (-70, -120), (-90, 0))], (1, .8, .6, .25), 3)
    c.restore()
    cel(c, capsule(1, (-64, top_y + 100), (64, top_y + 100), 10), hexc("#e8c070"), .7, sd=(0, 4), rimw=4)
    # tay
    sh_l = (-62, top_y + 58); sh_r = (62, top_y + 58)
    tgt_l = (-86, top_y + 215); tgt_r = (86 + 0, top_y + 215)
    rs = sh_r if rdir > 0 else sh_l
    if raise_ > .01:
        tt = (rs[0] + rdir * 220, rs[1] - 160 - 30 * math.sin(t * 3 + ph) * 0)
        if rdir > 0: tgt_r = (lerp(tgt_r[0], tt[0], sm(raise_)), lerp(tgt_r[1], tt[1], sm(raise_)))
        else: tgt_l = (lerp(tgt_l[0], tt[0], sm(raise_)), lerp(tgt_l[1], tt[1], sm(raise_)))
    for sh, tg, bd in ((sh_l, tgt_l, 1), (sh_r, tgt_r, -1)):
        el, h = ik(sh, tg, 95, 92, bd)
        thin_arm(c, sh, el, h, skin=skin, w1=14, w2=10, sleeve=shade(col, 1.05))
        hand(c, h, math.atan2(h[1] - el[1], h[0] - el[0]), skin=skin)
    # cổ + đầu
    hx = 0; hy = top_y + 8
    cel(c, capsule(1, (0, top_y + 70), (0, hy + 30), 22), shade(skin, .86), .8, sd=(7, 0))
    c.save(); c.translate(hx, hy); c.rotate(tilt)
    def hb(cc):
        cc.move_to(-62, -10); cc.curve_to(-80, -70, -50, -112, 0, -112); cc.curve_to(50, -112, 80, -70, 62, -10); cc.curve_to(78, 50, 60, 96, 36 + wind * 3, 120 + wind * 4); cc.curve_to(0, 60, -10, 60, -36, 120); cc.curve_to(-60, 96, -78, 50, -62, -10); cc.close_path()
    cel(c, hb, hair, .66, sd=(10, 0), rimw=6)
    cel(c, lambda cc: blob(cc, 0, -118, 30, 200 + idx, 6, .12), hair, .62, sd=(7, 8), rimw=5)     # búi tóc
    def face(cc):
        cc.move_to(-48, -46); cc.curve_to(-56, 0, -46, 40, -24, 64); cc.curve_to(-8, 80, 8, 80, 24, 64); cc.curve_to(46, 40, 56, 0, 48, -46); cc.curve_to(30, -78, -30, -78, -48, -46); cc.close_path()
    cel(c, face, skin, .74, sd=(7, 3), rimw=5)
    def fr(cc):
        cc.move_to(-52, -44); cc.curve_to(-40, -92, 40, -92, 52, -44); cc.curve_to(26, -62, 8, -54, 0, -62); cc.curve_to(-8, -54, -26, -62, -52, -44); cc.close_path()
    cel(c, fr, hair, .7, sd=(5, 4), rimw=4)
    cel(c, capsule(1, (-50, -64), (50, -64), 5), hexc("#e8c070"), .7, sd=(0, 2), rimw=3, outline=False)     # dải băng đầu
    gx = gaze * 5
    for sd_ in (-1, 1):
        ex = sd_ * 21; ey = -10
        ell(c, ex, ey, 11, 8, (.97, .95, .9, 1)); c.set_source_rgba(*hexc(OUT)); ell(c, ex, ey, 11, 8); c.set_line_width(LW() * .8); c.stroke()
        c.save(); ell(c, ex, ey, 11, 8); c.clip(); c.new_path(); c.arc(ex + gx, ey, 5.4, 0, 6.3); c.set_source_rgba(*hexc("#241410")); c.fill()
        c.new_path(); c.arc(ex + gx + 2, ey - 2, 1.8, 0, 6.3); c.set_source_rgba(1, 1, 1, .9); c.fill(); c.restore()
        c.new_path(); c.move_to(ex - 13, ey - 8); c.curve_to(ex - 5, ey - 17, ex + 5, ey - 17, ex + 13, ey - 8); c.set_line_width(4.5); c.set_source_rgba(*hexc(OUT)); c.stroke()
    c.new_path(); c.move_to(-9, 40); c.curve_to(-3, 43, 3, 43, 9, 40); c.set_line_width(3.8); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*hexc("#7a3a2a")); c.stroke()
    pline(c, [(0, 6), (3, 22), (-3, 25)], 3, hexc(OUT, .55))
    c.restore(); c.restore()

# ============================ ATHENA (bóng phản chiếu) ============================
def ripple_group(c, draw_fn, t, amp=7, freq=0.045, strip=5, speed=2.4, x0=-700, x1=700, y0=-900, y1=300, damp=1.0):
    c.push_group(); draw_fn(c); pat = c.pop_group()
    y = y0
    while y < y1:
        dx = math.sin(y * freq + t * speed) * amp * damp + math.sin(y * freq * 2.3 - t * speed * 1.3) * amp * .4 * damp
        c.save(); c.rectangle(x0, y, x1 - x0, strip + 0.6); c.clip(); c.translate(dx, 0); c.set_source(pat); c.paint(); c.restore()
        y += strip

def athena_bust(c, t, drop=0.0, puff=1.0, col=(0.16, 0.14, 0.26), part='all'):
    """bóng Athena nhìn nghiêng (hướng +x): mũ trụ + mào, má phồng tròn, môi chu thổi aulos; drop 0..1: má xẹp, sáo rơi xuống nước."""
    d_ = sm(drop); p = puff * (1 - sm(clamp(drop * 2.2)))
    def sil(cc):
        # thân + cổ
        cc.move_to(-250, 0); cc.curve_to(-240, -140, -170, -214, -60, -246); cc.line_to(-46, -330); cc.line_to(46, -320); cc.line_to(56, -250); cc.curve_to(160, -224, 240, -140, 250, 0); cc.close_path()
        # đầu nghiêng
        cc.new_path() if False else None
    def head(cc):
        cc.move_to(-48, -300); cc.curve_to(-56, -340, -104, -352, -122, -420); cc.curve_to(-132, -500, -84, -540, 0, -546); cc.curve_to(70, -548, 96, -512, 96, -470)
        cc.curve_to(92, -452, 98, -440, 104, -426); cc.curve_to(114, -412, 128, -404, 128, -396)      # sống mũi
        cc.curve_to(120, -386, 106, -386, 104, -380)                                                  # dưới mũi
        cc.curve_to(116, -376, 124, -370, 122, -362)                                                  # môi trên chu
        cc.curve_to(124, -352, 118, -346, 106, -346)                                                  # môi dưới chu
        cc.curve_to(98, -336, 92, -318, 70, -300); cc.line_to(50, -282); cc.line_to(46, -300); cc.close_path()
    def draw_all(cc, fill=True):
        sil(cc); cc.set_source_rgba(*col, 1); cc.fill_preserve()
        head(cc); cc.fill()
        # MÁ PHỒNG: hai vòng tròn rõ (má gần + má xa ló sau)
        rr = 28 + 40 * p
        cc.new_path(); cc.arc(64 + 14 * p, -352 + 6 * p, rr, 0, 6.3); cc.fill()
        # mũ trụ: vòm + vành + mào
        cc.new_path(); cc.move_to(-132, -420); cc.curve_to(-144, -540, -70, -606, 8, -606); cc.curve_to(84, -604, 118, -548, 108, -470); cc.line_to(86, -468); cc.curve_to(70, -500, 20, -500, -30, -476); cc.curve_to(-60, -450, -80, -430, -100, -410); cc.close_path(); cc.fill()
        cc.new_path(); cc.move_to(-30, -600); cc.curve_to(-60, -700, -190, -720, -270, -650); cc.curve_to(-210, -650, -160, -610, -110, -570); cc.close_path(); cc.fill()
        cc.new_path(); cc.move_to(-100, -420); cc.line_to(-70, -330); cc.line_to(-20, -322); cc.line_to(-24, -440); cc.close_path(); cc.fill()   # giáp má
    # rim sáng nước quanh bóng
    if part != 'flute': _athena_body(c, t, drop, p, col, draw_all)
    if part != 'body': _athena_flute(c, t, drop, d_)

def _athena_body(c, t, drop, p, col, draw_all):
    c.save(); c.push_group(); draw_all(c); c.pop_group_to_source(); c.paint()
    c.restore()
    c.save(); c.new_path(); draw_all(c); c.set_line_width(11); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgba(.8, .93, 1, .8); c.stroke(); c.restore()
    c.save(); c.new_path(); draw_all(c); c.set_source_rgba(*col, 1); c.fill(); c.restore()
    c.new_path(); c.arc(64 + 14 * p, -352 + 6 * p, 28 + 40 * p + 3, -1.0, 1.9); c.set_line_width(5); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(.85, .95, 1, .75); c.stroke()
    # mắt nhắm gắng sức: vệt sáng nhỏ để đọc ra mặt
    c.new_path(); c.move_to(46, -440); c.curve_to(62, -450, 76, -446, 86, -436); c.set_line_width(5); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(.75, .9, 1, .5); c.stroke()

def _athena_flute(c, t, drop, d_):
    fy = sm(drop) * 360; fa = sm(drop) * 1.5
    c.save(); c.translate(122, -354 + fy); c.rotate(fa + .06 * math.sin(t * 4) * (1 - d_))
    for sg, L in ((-1, 250), (1, 230)):
        ang = sg * .09
        c.new_path(); c.move_to(0, 0); c.line_to(L * math.cos(ang), L * math.sin(ang) + sg * 8)
        c.set_line_width(20); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(.06, .05, .12, 1); c.stroke()
        c.new_path(); c.move_to(4, sg * 2 - 6); c.line_to(L * math.cos(ang), L * math.sin(ang) + sg * 8 - 6); c.set_line_width(4); c.set_source_rgba(.75, .9, 1, .55); c.stroke()
    c.restore()

# ============================ NGƯỜI ĐƯA TANG (bóng) ============================
def mourner(c, t, idx=0, bow=0.0, col=(0.05, 0.05, 0.1), seed=0):
    r = random.Random(300 + idx); ph = idx * 1.3 + seed; sway = math.sin(t * 1.1 + ph) * 3
    hgt = 720 + r.uniform(-40, 40); bow = sm(bow)
    c.save()
    def body(cc):
        cc.move_to(-92, 0); cc.curve_to(-80, -hgt * .35, -70, -hgt * .6, -44 + sway, -hgt * .78 + bow * 90)
        cc.curve_to(-34, -hgt * .85 + bow * 90, 34, -hgt * .85 + bow * 90, 44 + sway, -hgt * .78 + bow * 90)
        cc.curve_to(70, -hgt * .6, 80, -hgt * .35, 92, 0)
        for i in range(4): cc.line_to(92 - (i + 1) * 46, (8 if i % 2 else -4))
        cc.close_path()
    c.new_path(); body(c); c.set_source_rgba(*col, 1); c.fill()
    # đầu cúi (lệch về trước theo bow)
    hxx = bow * 70 + sway; hyy = -hgt * .86 + bow * 112
    c.save(); c.translate(hxx, hyy); c.rotate(bow * 0.85)
    c.new_path(); c.move_to(-46, 34); c.curve_to(-60, -40, -36, -84, 0, -84); c.curve_to(36, -84, 60, -40, 46, 34); c.curve_to(30, 52, -30, 52, -46, 34); c.close_path()
    c.set_source_rgba(*col, 1); c.fill(); c.restore()
    # tay đưa lên mặt (cúi đầu khóc)
    c.new_path(); c.move_to(-50, -hgt * .62); c.curve_to(-20 + bow * 40, -hgt * .66 + bow * 30, 10 + bow * 50, -hgt * .78 + bow * 90, 20 + bow * 44, -hgt * .84 + bow * 78)
    c.set_line_width(26); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*col, 1); c.stroke()
    # rim lạnh
    c.new_path(); body(c); c.set_line_width(4); c.set_source_rgba(.45, .62, .75, .35); c.stroke()
    c.restore()

# ============================ BỘ DA (tấm da thuộc treo mềm) ============================
_HR = [(0, 0), (34, 28), (62, 86), (68, 150), (56, 214), (72, 252)]            # mũ/đầu bao cụp (nửa phải)
_BR = [(150, 272), (222, 306), (262, 392), (270, 540), (282, 720), (290, 870), (300, 950), (284, 922), (270, 1000), (254, 936), (238, 972),
       (224, 860), (208, 700), (192, 540), (178, 450), (172, 560), (168, 720), (174, 880), (178, 975), (152, 1008), (140, 952), (112, 1040), (86, 978), (58, 1048), (30, 986), (0, 1030)]

def skin_dx(t, y, x, flutter, ph, sway, puff):
    u = clamp((y - 250) / 750.0)
    sl = 1.0 + (0.9 if abs(x) > 176 else 0.0)      # tay áo rỗng đung đưa nhiều hơn
    wv = 5 * math.sin(y / 33.0 + x / 60.0 + ph)
    fx = (math.sin(t * 2.1 + y / 130.0 + ph) * 14 + math.sin(t * 3.7 + y / 70.0 + ph * 2) * 5) * u * flutter * sl
    return wv * u + fx + sway * u * 46

def skin_outline(t, puff=0.0, sway=0.0, flutter=1.0, stretch=1.0, ph=0.0):
    """toạ độ cục bộ: (0,0) = điểm treo. Tấm da mềm: đầu bao cụp, vai, hai tay áo rỗng, thân xẹp, đáy rách tua."""
    slump = .38 + sway * .05
    def hd(x, y, sg):
        dx, dy = x * sg, y - 250
        return (dx * math.cos(slump) - dy * math.sin(slump), 250 + dx * math.sin(slump) + dy * math.cos(slump))
    wide = lambda y: .90 + .24 * puff * (1 if 250 < y < 960 else .4)
    right = [hd(x, y, 1) for x, y in _HR] + _BR
    left = [(-x * (1 + .05 * math.sin(y / 80.0)), y + 5 * math.sin(y / 50.0)) for x, y in _BR[:-1]]
    lefth = [hd(x, y, -1) for x, y in _HR[1:]]
    pts = right + left[::-1] + lefth[::-1]
    out = []
    for (x, y) in pts:
        if y > 250: x = x * wide(y)
        out.append((x + skin_dx(t, y, x, flutter, ph, sway, puff), y * stretch))
    return out

def skin_hide(c, t, puff=0.0, sway=0.0, flutter=1.0, eyes=False, shadow=False, alpha=1.0, stretch=1.0, cord=True, ph=0.0, col_shadow=(.02, .02, .05), hollow_tilt=0.0, tone=1.0, rimc=(1, .62, .3, .55)):
    """tấm da/vải thuộc treo mềm: KHÔNG cơ, KHÔNG xương, KHÔNG máu, không có thân người bên trong."""
    pts = skin_outline(t, puff, sway, flutter, stretch, ph)
    c.save()
    c.rotate(sway * 0.05)
    if cord and shadow:
        pline(c, [(0, -260), (0, 0)], 7, (*col_shadow, alpha))
    if shadow:
        c.new_path(); smooth_path(c, pts); c.set_source_rgba(*col_shadow, alpha); c.fill()
        if eyes:
            for sd in (-1, 1):
                ell(c, sd * 30 + hollow_tilt * 8, 122, 14, 20 + 4 * puff, (.62, .85, .95, .85 * alpha))
        c.restore(); return
    if cord:   # móc sắt + vòng da kéo đỉnh đầu bao
        c.new_path(); c.arc(0, -4, 15, 0, 6.3); c.set_line_width(6); c.set_source_rgba(.22, .14, .1, 1); c.stroke()
        pline(c, [(0, -30), (0, -90)], 9, (.22, .14, .1, 1))
    base = shade(hexc("#8a6a48"), tone); edge = shade(hexc("#4a3220"), tone)
    path = lambda cc: smooth_path(cc, pts)
    cel(c, path, base, .66, sd=(16, 6), sh2=.5, rimw=8, rim=rimc)
    c.save(); c.new_path(); path(c); c.clip()
    r_ = random.Random(5)
    for _ in range(22):
        ell(c, r_.uniform(-260, 260), r_.uniform(280, 980), r_.uniform(18, 50), r_.uniform(14, 40), (*(shade(hexc('#4a3220'), tone)[:3]), .20), rot=r_.uniform(0, 3))
    c.new_path()
    c.new_path(); smooth_path(c, pts); c.set_line_width(18); c.set_source_rgba(edge[0], edge[1], edge[2], .5); c.stroke()
    wd = .90 + .24 * puff
    def vline(x0, y0, y1, col, w, amp=10):
        p = []; n = 9
        for i in range(n + 1):
            y = lerp(y0, y1, i / n); xx = (x0 + amp * math.sin(y / 70.0 + x0)) * wd
            p.append((xx + skin_dx(t, y, xx, flutter, ph, sway, puff), y * stretch))
        pline(c, p, w, col)
    for x0, a_, b_ in ((-120, 300, 900), (-60, 290, 960), (-6, 280, 980), (52, 290, 940), (112, 300, 900)):   # nếp dọc thân
        vline(x0, a_, b_, hexc("#2a1a0c", .42), 4.2)
        vline(x0 + 7, a_ + 10, b_ - 20, hexc("#e8b070", .16 + .2 * puff), 3)
    for sd in (-1, 1):                                                    # nếp tay áo rỗng
        vline(sd * 236, 340, 900, hexc("#2a1a0c", .4), 4)
        vline(sd * 205, 460, 880, hexc("#2a1a0c", .30), 3.4)
    # nếp chéo từ vai xuống (da chùng treo vào móc) + nếp cụp ở đầu bao
    fold_lines(c, [((-60, 262), (-80, 300), (-120, 330), (-160, 340)), ((60, 262), (80, 300), (120, 330), (160, 340))], hexc("#2a1a0c", .45), 4)
    fold_lines(c, [((-50, 238), (-20, 258), (20, 244), (54, 236))], hexc("#2a1a0c", .5), 5)
    fold_lines(c, [((-30, 40), (-34, 110), (-24, 170), (-8, 220))], hexc("#2a1a0c", .35), 3.6)
    c.restore()
    if eyes:
        for sd in (-1, 1):
            x = sd * 31; y = 122
            c.new_path(); ell(c, x, y, 15, 22 + 4 * puff); c.set_source_rgba(.02, .01, .02, 1); c.fill_preserve(); c.set_line_width(LW()); c.set_source_rgba(*hexc(OUT)); c.stroke()
    c.restore()
