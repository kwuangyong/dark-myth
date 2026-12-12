"""36 hàm dựng cảnh: sNN(c, t, d) -> vẽ 1 khung lên ctx 1080x1920. t = giây trong cảnh, d = độ dài cảnh.
Khoảng thời gian tạm lấy từ SHOT LIST (script.md); thay bằng audio/scenes-timing.json qua render.py --timing."""
import math, random, cairo
from b8core import *
from b8bg import *
from b8marsyas import marsyas, to_local
from b8chars import *
from b8props import *

def E(u, a, b): return sm(clamp((u - a) / (b - a)))
def mk(u, t, keys, shake=0.0):
    z, x, y, r = cam_keys(u, keys); return Cam(z, x, y, r, shake, t)
def cdist(c, t, a=.5): pass

MG = 1540   # mặt đất chuẩn (chân nhân vật scale 1)

# ---------------- nền sống ----------------
def meadow_fore(c, t):
    grass_live(c, t, 30, 1800, 1930, 90, 200, seed=21)
def meadow_fore_hi(c, t):
    grass_live(c, t, 26, 1790, 1930, 130, 300, seed=22, cols=("#0b1a1c", "#0f2224"))

def pollen(c, t, a=.5, n=34, col=(1, .85, .4)): dust(c, t, n, col, (.12 * a, .5 * a), seed=7, drift=(14, -16))

def grade(c, t, tint=None, vig=1.0, wash_col=None, wash_a=0, side='right', grain=.22):
    if wash_col: wash(c, wash_col, wash_a, side)
    post(c, t, vig=vig, grain=grain, tint=tint)

def apollo_glow(c, a):
    wash(c, (1, .8, .4), .30 * a, 'right', .8)

def text_block(c, lines, y, size, col, a=1.0, dy=0, italic=False, bold=True, outline=True):
    c.save(); c.push_group()
    for i, s in enumerate(lines):
        text_serif(c, s, 540, y + i * size * 1.18 + dy, size, col=col, italic=italic, bold=bold)
    c.pop_group_to_source(); c.paint_with_alpha(a); c.restore()

# ============================ 1 ============================
def pine_scene(c, t, cam, hide_fn=None, shadow_fn=None, extra=None, fore=True):
    sw = math.sin(t * 1.3) * 6 + math.sin(t * 2.7) * 2.5
    def live(c, t):
        pine_live(c, t, hang=(330, 860))
        if shadow_fn: shadow_fn(c, t)
        if hide_fn: hide_fn(c, t, sw)
        if extra: extra(c, t)
    return Stage(c, t, cam, 'pine', live=live, fore=(lambda c, t: grass_live(c, t, 22, 1800, 1930, 90, 220, seed=24, cols=("#1a0c12", "#12080e"), rim="#ff8a40")) if fore else None)

def s01(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.0, 560, 1000, 0), (1, 1.85, 360, 1120, 0)])
    puff = .5 + .5 * math.sin(t * 3.4 - 1)
    def hide(c, t, sw):
        c.save(); c.translate(330 + sw * 1.2, 862); c.scale(.6, .6); skin_hide(c, t, puff=puff, sway=math.sin(t * 1.6) * .5 + .25, flutter=1.2); c.restore()
    def shd(c, t):
        c.save(); c.rectangle(660 - 58, 300, 130, 1300); c.clip(); c.translate(570 + math.sin(t * 1.6) * 8, 870); c.scale(.62, .62)
        skin_hide(c, t, puff=puff, sway=math.sin(t * 1.6) * .5 + .25, flutter=1.2, shadow=True, alpha=.4, cord=False); c.restore()
    with pine_scene(c, t, cam, hide, shd):
        pass
    c2 = c; dust(c, t, 40, (1, .35, .25), (.2, .6), seed=11, drift=(120, -10), size=(1.5, 3.5))
    leaves_fx(c, t, cols=("#2a3a2a", "#1a2a20", "#3a2a1a"), n=10, dirx=90)
    grade(c, t, vig=1.2)

# ============================ 2 ============================
def s02(c, t, d):
    u = t / d; z0 = 1.7; cc = crash(u, 0.0, .5, 3.0)
    cam = Cam(lerp(1.9, 3.5, cc) + .1 * u, lerp(420, 338, cc), lerp(1060, 900, cc), 0, 0, t)
    k = E(u, 0, 1)
    puff = lerp(1.0, 0.0, E(u, .15, .95))
    swy = lerp(.6, -.7, E(u, .1, 1.0))
    def hide(c, t, sw):
        c.save(); c.translate(330 + sw * 1.2, 862); c.scale(.6, .6); skin_hide(c, t, puff=puff, sway=swy, flutter=1.4, eyes=True); c.restore()
    with pine_scene(c, t, cam, hide, None):
        pass
    dust(c, t, 46, (1, .5, .3), (.2, .6), seed=12, drift=(30, -6), size=(1.5, 4))
    vignette_col(c, (.03, 0, .02), .55 * k + .25)
    grade(c, t, vig=1.4)

# ============================ 3 ============================
def s03(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.5, 440, 1180, 0), (1, 1.5, 700, 1180, 0)])
    mx, g, s = 700, 1560, .95
    fx_ = 520
    k_dn = E(u, 0, .4); k_up = E(u, .45, .95)
    crouch = 175 * k_dn * (1 - k_up); bend = .42 * k_dn * (1 - k_up)
    hold = k_up
    # mục tiêu tay: sáo nằm trên cỏ, ở bên trái Marsyas (giữa 520) -> toạ độ cục bộ
    flx = (fx_ - mx) / s; flw = (flx, MG - 40)
    loc = to_local(flw, bend, crouch, -1)
    fap = (lerp(loc[0], 4, hold), lerp(loc[1], 1085, hold))
    fa_ = E(u, .42, .58)
    def live(c, t):
        if fa_ < .99:
            c.push_group(); flute_prop(c, fx_, g - 24, .03, 1.0, t); c.pop_group_to_source(); c.paint_with_alpha(1 - fa_)
    with Stage(c, t, cam, 'meadow', live=live, fore=meadow_fore):
        with place(c, mx, g, s, 1, shadow=False):
            marsyas(c, t, crouch=crouch, bend=bend, bdir=-1, yaw=-.55 + .45 * k_up, fapex=fap, frot=lerp(1.25, 0, k_up) * (1 if True else 0), flute=fa_, up=0, earflick=E(u, .45, .6) * (1 - E(u, .6, .8)), smile=k_up * .6, conf=k_up * .6, lean=-12 * k_dn * (1 - k_up))
    pollen(c, t); grade(c, t, wash_col=(1, .7, .3), wash_a=.16, side='left')

# ============================ 4 ============================
def athena_masked(drop, t):
    def f(cc):
        cc.save(); cc.translate(-60, 0); cc.scale(1.0, 1.0)
        cc.push_group(); athena_bust(cc, t, drop=drop, puff=1.0, col=(.16, .13, .26), part='body'); cc.pop_group_to_source()
        g = cairo.LinearGradient(0, -140, 0, 20); g.add_color_stop_rgba(0, 0, 0, 0, 1); g.add_color_stop_rgba(1, 0, 0, 0, 0)
        cc.mask(g); cc.restore()
    return f

def s04(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.0, 540, 1150, 0), (1, 1.5, 540, 1380, 0)])
    drop = E(u, .3, .85)
    def live(c, t):
        # nước: hồ lớn
        water_plane(c, t, 1330, 2100, [(0, "#2a3a5a"), (.4, "#7a4a5a"), (1, "#14202e")], flow=.0, lines=24, seed=5)
        for i in range(3):
            k = ((t * .5 + i / 3) % 1); ring(c, 540 + 30 * (i - 1), 1640, 30 + 380 * k, .55 * (1 - k) * (.3 + drop), col=(.85, .9, 1), lw=4)
        c.save(); c.translate(540, 1950); c.scale(1, 1)
        ripple_group(c, athena_masked(drop, t), t, amp=5 + 6 * drop, freq=.05, strip=4, speed=2.6, x0=-800, x1=800, y0=-780, y1=420)
        c.restore()
        c.save(); c.translate(540, 1950)
        def fl(cc):
            cc.save(); cc.translate(-60, 0); cc.push_group(); athena_bust(cc, t, drop=drop, part='flute'); cc.pop_group_to_source(); cc.paint_with_alpha(1 - E(drop, .8, 1)); cc.restore()
        ripple_group(c, fl, t, amp=4, freq=.05, strip=4, speed=2.6, x0=-800, x1=800, y0=-780, y1=420)
        c.restore()
        # ánh bạc lên bóng
        c.save(); c.new_path(); c.rectangle(0, 1330, 1080, 800); c.clip(); light_shaft(c, 300, 1330, 360, 2100, 40, (.8, .9, 1), .15); c.restore()
        if drop > .55:
            k = (drop - .55) / .45
            ring(c, 700, 1940, 20 + 200 * k, .8 * (1 - k), col=(.9, .95, 1), lw=4); ring(c, 700, 1940, 10 + 120 * k, .8 * (1 - k), col=(.9, .95, 1), lw=3)
    with Stage(c, t, cam, 'spring', live=live, fore=lambda c, t: reeds(c, t, 9, 5, 1930, 1990, 140, 280, ["#12261e", "#0e2018"], head=True, x0=-100, x1=1180)):
        pass
    grade(c, t, vig=1.1, wash_col=(.7, .85, 1), wash_a=.08, side='top')

# ============================ 5 ============================
def s05(c, t, d):
    u = t / d
    orb = E(u, 0, 1)
    cam = Cam(lerp(1.35, 1.7, E(u, 0, 1)), 540 + lerp(-90, 90, orb), lerp(1060, 1000, E(u, 0, 1)), lerp(-.02, .02, orb), 0, t)
    k2 = E(u, .5, .9)
    sway = math.sin(t * 7) * 16 * (1 - k2) + math.sin(t * 4) * 6
    with Stage(c, t, cam, 'meadow', fore=meadow_fore):
        with place(c, 540, 1540, 1, 1, shadow=False):
            marsyas(c, t, up=1 - k2 * .8, lean=sway + 14 * k2, yaw=lerp(-.6, .6, orb), puff=(1 - k2) * .9, frot=1.25 * k2, fapex=(lerp(40, 100, k2), lerp(880, 930, k2)) if k2 > .01 else None,
                    conf=.6 + .4 * k2, smile=k2, tap=1 - k2, earflick=.5, mopen=0)
        notes_fx(c, t, 560, 800, (1, .85, .3), 1, 5, seed=2, size=1.1)
        birds(c, t + 1.2, 640, 700, 8, 1, 1.0, 4)
    pollen(c, t); grade(c, t, wash_col=(1, .75, .3), wash_a=.14, side='left')

# ============================ 6 ============================
def s06(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.05, 560, 1230, 0), (1, 1.5, 580, 1130, 0)])
    k = E(u, .1, .85)
    def live(c, t):
        ell(c, 640, 1720, 440, 90, hexc("#4a3a40")); c.fill_preserve(); c.set_line_width(6); c.set_source_rgba(*hexc(OUT)); c.stroke()
        ell(c, 590, 1690, 220, 26, (1, .8, .5, .25)); c.fill()
    with Stage(c, t, cam, 'meadow_dusk', live=live):
        with place(c, 640, 1715, 1.28, 1, shadow=False):
            apollo(c, t, lyre=k, lyre_low=1, yaw=-.15, smirk=.1, lean=0)
        notes_fx(c, t, 560, 900, (1, .9, .5), 1, 3, seed=5, size=1.2)
        dust(c, t, 36, (1, .9, .6), (.2, .6), seed=8, drift=(10, -20))
    wash(c, (1, .85, .5), .22, 'right'); post(c, t, vig=.9)

# ============================ 7 ============================
def muse_row(c, t, xs, g, s, stand=0.0, tilt_fn=None, gaze=0.0, raise_=0.0, rdir=1, seed=0, ys=None):
    for i, x in enumerate(xs):
        tl = tilt_fn(i) if tilt_fn else math.sin(t * 1.2 + i) * .03
        yy = g + (ys[i] if ys else 0)
        with place(c, x, yy, s * (1 + (0 if not ys else (ys[i] / 600))), 1, shadow=True, shw=130):
            muse(c, t, idx=i, stand=stand, tilt=tl, gaze=gaze, raise_=raise_, rdir=rdir, seed=seed)

def s07(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.45, 330, 1330, 0), (1, 1.45, 760, 1330, 0)])
    mu = [(540 + 470 * math.cos(math.pi * (1 - i / 8) * 1.0 + 0) * 0 + (i - 4) * 112, 0) for i in range(9)]
    xs = [60 + i * 120 for i in range(9)]; ys = [-26 * math.sin(math.pi * i / 8) for i in range(9)]
    step = E(u, .1, .9)
    with Stage(c, t, cam, 'meadow', fore=None):
        for i, x in enumerate(xs):
            with place(c, x, 1430 + ys[i], .3, 1, shw=120):
                muse(c, t, idx=i, stand=0, tilt=math.sin(t * 1.3 + i) * .04)
        with place(c, lerp(200, 300, step), 1585, .52, 1, shadow=False):
            marsyas(c, t, yaw=.45, up=0, conf=.5, tap=.2, lean=4 * step)
        with place(c, lerp(900, 800, step), 1585, .52, 1, shadow=True):
            apollo(c, t, lyre=.9, yaw=-.4, smirk=.2)
        dust(c, t, 30, (1, .85, .5), (.2, .55), seed=9, drift=(8, -10))
    grade(c, t, wash_col=(1, .75, .35), wash_a=.14, side='left')

# ============================ 8 ============================
def shadow_fig(c, kind, x, y, length, ang, col=(.01, .005, .03), a=.82, t=0.0, wob=0.0):
    """bóng người đổ dài trên mặt đất (dùng cho Marsyas: sừng + tai nhọn; Apollo: vầng tia + đàn)."""
    c.save(); c.translate(x, y); c.rotate(ang)
    # thân: dải thon từ gốc (0,0) tới đầu (length,0)
    c.new_path(); c.move_to(0, -60); c.curve_to(length * .3, -74, length * .7, -40, length * .92, -34); c.line_to(length * .92, 34); c.curve_to(length * .7, 40, length * .3, 74, 0, 60); c.close_path()
    c.set_source_rgba(*col, a); c.fill()
    hx = length * 1.0; r = 62
    c.new_path(); c.arc(hx, 0, r, 0, 6.3); c.fill()
    if kind == 'marsyas':
        for sd in (-1, 1):
            c.new_path(); c.move_to(hx - 10, sd * 40); c.curve_to(hx + 30, sd * 100, hx + 90, sd * 130, hx + 130, sd * 150 + wob * sd); c.line_to(hx + 60, sd * 60); c.close_path(); c.fill()
            c.new_path(); c.move_to(hx - 6, sd * 44); c.line_to(hx - 70, sd * 120 + wob); c.line_to(hx + 20, sd * 66); c.close_path(); c.fill()
    else:
        for k in range(9):
            an = -1.3 + k * .32; c.new_path(); c.move_to(hx + math.cos(an) * 60, math.sin(an) * 60); c.line_to(hx + math.cos(an) * 130, math.sin(an) * 130)
            c.set_line_width(9); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*col, a); c.stroke()
        c.new_path(); c.move_to(length * .6, 20); c.curve_to(length * .6 + 40, 60, length * .6 + 120, 60, length * .6 + 150, 20); c.set_line_width(14); c.stroke()
    c.restore()

def shadow_person(c, kind, x0, y0, L, ang, t=0.0, a=.7, wob=0.0):
    """bóng một NGƯỜI nằm trên cỏ, kéo dài về phía camera (+y): chân ở (x0,y0) -> đầu ở cuối; rộng dần (phối cảnh)."""
    col = (.01, .005, .03)
    c.save(); c.translate(x0, y0); c.rotate(ang); c.push_group()
    c.set_source_rgba(*col, 1)
    # hai chân (hai dải tách ở gốc), thân, vai, cổ, đầu
    for sd in (-1, 1):
        c.new_path(); c.move_to(sd * 6, 0); c.curve_to(sd * 20, L * .14, sd * 34, L * .3, sd * 30, L * .46)
        c.line_to(sd * 4, L * .46); c.curve_to(sd * 6, L * .3, sd * 2, L * .14, sd * 0, 0); c.close_path()
        c.set_line_width(28); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND); c.fill_preserve(); c.stroke()
    c.new_path(); c.move_to(-34, L * .44); c.curve_to(-44, L * .58, -58, L * .64, -84, L * .68); c.line_to(-80, L * .74); c.curve_to(-40, L * .76, -20, L * .78, -16, L * .8)
    c.line_to(16, L * .8); c.curve_to(20, L * .78, 40, L * .76, 80, L * .74); c.line_to(84, L * .68); c.curve_to(58, L * .64, 44, L * .58, 34, L * .44); c.close_path(); c.fill()
    # cánh tay buông hai bên
    for sd in (-1, 1):
        c.new_path(); c.move_to(sd * 82, L * .7); c.curve_to(sd * 98, L * .8, sd * 96, L * .92, sd * 84, L * .98); c.set_line_width(24); c.stroke()
    c.new_path(); c.rectangle(-14, L * .78, 28, L * .08); c.fill()
    hr = 58; hy = L * .96
    c.new_path(); c.save(); c.translate(0, hy); c.scale(.92, 1.0); c.arc(0, 0, hr, 0, 6.3); c.restore(); c.fill()
    if kind == 'marsyas':
        for sd in (-1, 1):
            c.new_path(); c.move_to(sd * 40, hy - 10); c.curve_to(sd * 90, hy - 20, sd * 130, hy - 40 + wob, sd * 160, hy - 80 + wob); c.line_to(sd * 110, hy + 14); c.close_path(); c.fill()   # tai nhọn
            c.new_path(); c.move_to(sd * 22, hy + 40); c.curve_to(sd * 50, hy + 70, sd * 74, hy + 90, sd * 90, hy + 130); c.line_to(sd * 54, hy + 80); c.close_path(); c.fill() # sừng
    else:
        for k in range(9):
            an = k * .35 - 1.4 + 1.57; c.new_path(); c.move_to(math.cos(an) * 56, hy + math.sin(an) * 56); c.line_to(math.cos(an) * 120, hy + math.sin(an) * 120)
            c.set_line_width(9); c.stroke()
        c.new_path(); c.arc(-130, L * .86, 52, 1.2, 5.2); c.set_line_width(14); c.stroke()      # đàn lia
        c.new_path(); c.move_to(-92, L * .74); c.line_to(-110, L * .84); c.set_line_width(18); c.stroke()
    c.pop_group_to_source(); c.paint_with_alpha(a); c.restore()

def s08(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.35, 540, 1380, 0), (1, 1.5, 540, 1560, 0)])
    k = E(u, .05, .85)
    def live(c, t):
        # hai bóng NGƯỜI: tách (A) -> chồng lên nhau (B); chân ở xa, đầu về phía camera
        shadow_person(c, 'marsyas', lerp(340, 480, k), 1510, 560, lerp(.1, -.05, k), t=t, a=.7, wob=math.sin(t * 8) * 4)
        shadow_person(c, 'apollo', lerp(760, 610, k), 1510, 560, lerp(-.1, .05, k), t=t, a=.7)
    with Stage(c, t, cam, 'meadow_dusk', live=live, fore=None):
        pass
    dust(c, t, 36, (1, .8, .4), (.2, .5), seed=11, drift=(8, -10))
    grade(c, t, wash_col=(1, .6, .3), wash_a=.12, side='right')
    a = E(u, .1, .45)
    lines = ["THE WINNER MAY DO", "ANYTHING HE LIKES", "TO THE LOSER"]
    c.save(); c.push_group()
    for i, s_ in enumerate(lines):
        text_serif(c, s_, 540, 300 + i * 104 + (1 - a) * 28, 82, col=(.62, .06, .12, 1), spacing=2, edge=(1, .9, .75, .95))
    c.pop_group_to_source(); c.paint_with_alpha(a); c.restore()
    c.save(); c.push_group(); text_serif(c, "Apollodorus, Bibliotheca 1.4.2", 540, 640, 34, col=(1, .92, .75, 1), bold=False, italic=True); c.pop_group_to_source(); c.paint_with_alpha(E(u, .3, .6) * .9); c.restore()

# ============================ 9, 10 ============================
def face_scene(c, t, d, who, bg='meadow', keys=None, kw=None, glint=False, wash_c=None, fore=None, g=1540, s=1.0, x=540, shake=0, rim=None, tint=None, vig=1.0):
    u = t / d; cam = mk(u, t, keys, shake)
    with Stage(c, t, cam, bg, fore=fore):
        with place(c, x, g, s, 1, shadow=False):
            (apollo if who == 'a' else marsyas)(c, t, **kw)
        dust(c, t, 28, (1, .85, .5), (.15, .5), seed=6, drift=(8, -10))
    return cam

def s09(c, t, d):
    u = t / d; k = E(u, .15, .8)
    face_scene(c, t, d, 'a', 'meadow_dusk', [(0, 2.5, 560, 790, 0), (1, 3.1, 556, 782, 0)], dict(smirk=k, yaw=-.28, gaze=0, aura=.9, tilt=-.02))
    wash(c, (1, .85, .5), .3, 'right', .9)
    gx, gy = 540 + 6 * 0, 960 - 8
    g = (math.sin(t * 7) * .5 + .5) * E(u, .4, .6)
    post(c, t, vig=.9)
    c.save(); c.translate(498, 905); c.set_source_rgba(1, 1, .9, .85 * g); pline(c, [(-26, 0), (26, 0)], 4, (1, 1, .9, .85 * g)); pline(c, [(0, -26), (0, 26)], 4, (1, 1, .9, .85 * g)); c.restore()

def s10(c, t, d):
    u = t / d; nod = math.sin(math.pi * E(u, .15, .75))
    face_scene(c, t, d, 'm', 'meadow', [(0, 2.45, 540, 800, 0), (1, 2.9, 540, 790, 0)], dict(yaw=.32, nod=nod * .9, smile=1, conf=1, earflick=E(u, .3, .45) * (1 - E(u, .5, .7)), flute=0.0, lean=0))
    wash(c, (1, .7, .35), .22, 'left', .9); post(c, t, vig=1.0)

# ============================ 11 ============================
def s11(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.65, 300, 1400, 0), (1, 1.65, 790, 1400, 0)])
    with Stage(c, t, cam, 'meadow_dusk', fore=None):
        for i in range(9):
            x = 20 + i * 150; ph = i * .9
            sw = E((t / d * 1.0 + .0), 0, 1)
            tl = math.sin(t * 1.5 + ph) * .1 + math.sin(t * .9 + ph * 2) * .04
            with place(c, x, 1610, .5, 1, shw=130):
                muse(c, t, idx=i, stand=0, tilt=tl, gaze=math.sin(t * 1.5 + ph))
        leaves_fx(c, t, n=14, dirx=60, seed=31)
    grade(c, t, wash_col=(1, .6, .3), wash_a=.14, side='left')

# ============================ 12 ============================
def s12(c, t, d):
    u = t / d; orb = E(u, 0, 1); cam = Cam(lerp(1.9, 2.15, orb), 540 + lerp(70, -70, orb), 1050, lerp(.02, -.02, orb), 0, t)
    fr = math.sin(t * 5) * .06
    with Stage(c, t, cam, 'meadow', fore=meadow_fore):
        with place(c, 540, 1540, 1, 1, shadow=False):
            marsyas(c, t, up=1, yaw=lerp(.5, -.5, orb), puff=1, tap=1, lean=math.sin(t * 7) * 10, frot=fr + math.sin(t * 2.4) * .05, mopen=0, conf=.8, earflick=.4)
        notes_fx(c, t, 470, 860, (.45, .95, .55), -1, 5, seed=8, size=1.1)
        dust(c, t, 30, (.6, 1, .6), (.2, .6), seed=15, drift=(-10, -22))
    grade(c, t, wash_col=(1, .7, .3), wash_a=.14, side='left')

# ============================ 13, 16: lyre ============================
def lyre_scene(c, t, d, flip, back=False):
    u = t / d
    keys = [(0, 2.8, 480, 1040, 0), (1, 3.2, 470, 1030, 0)] if not back else [(0, 3.2, 470, 1030, 0), (1, 2.3, 500, 1060, 0)]
    cam = mk(u, t, keys)
    with Stage(c, t, cam, 'meadow_dusk', fore=None):
        with place(c, 540, 1540, 1, 1, shadow=False):
            apollo(c, t, lyre=1, flip=flip, pl=1, yaw=-.1, smirk=.1, aura=1.0, hold_side=-1)
        notes_fx(c, t, 440, 900, (1, .9, .45), 1, 5, seed=4, size=1.3)
        dust(c, t, 36, (1, .9, .6), (.2, .65), seed=17, drift=(10, -20))
    wash(c, (1, .85, .5), .26, 'right'); post(c, t, vig=1.0)

def s13(c, t, d): lyre_scene(c, t, d, 0.0)
def s16(c, t, d): lyre_scene(c, t, d, 1.0, back=True)

# ============================ 14 ============================
def s14(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 2.0, 540, 1180, 0), (1, 2.0, 540, 1300, 0)])
    with Stage(c, t, cam, 'meadow_dusk', fore=None):
        for i, x in enumerate((330, 640, 950)):
            with place(c, x, 1620, .95, 1, shadow=False):
                muse(c, t, idx=[0, 3, 6][i], stand=0, tilt=0.0, gaze=lerp(-1, 1, E(u, .1, .9)) * (1 if i != 1 else 1), seed=i)
        dust(c, t, 24, (1, .8, .5), (.15, .4), seed=19, drift=(6, -8))
    wash(c, (1, .5, .25), .1, 'left'); post(c, t, vig=1.15)

# ============================ 15 ============================
def s15(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.35, 560, 1130, 0), (1, 1.75, 560, 1080, 0)])
    fl = E(u, .15, .85)
    with Stage(c, t, cam, 'meadow_dusk', fore=None):
        with place(c, 540, 1540, 1, 1, shadow=True):
            apollo(c, t, lyre=1, flip=fl, pl=.7, yaw=.28, smirk=.15, hold_side=-1)
        notes_fx(c, t, 450, 880, (1, .9, .45), 1, 4, seed=6)
    wash(c, (1, .85, .5), .22, 'right'); post(c, t, vig=1.0)
    a = E(u, .4, .6)
    c.save(); c.push_group(); text_serif(c, "UPSIDE DOWN", 540, 1415 - (1 - a) * 20, 104, col=(1, .93, .72, 1), spacing=3); c.pop_group_to_source(); c.paint_with_alpha(a); c.restore()

# ============================ 17 ============================
def s17(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.35, 540, 1110, 0), (1, 1.65, 540, 1080, 0)])
    k = E(u, .1, .85)
    with Stage(c, t, cam, 'meadow_dusk', fore=None):
        with place(c, 540, 1540, 1, 1, shadow=True):
            apollo(c, t, lyre=0.0, lyre_low=1, hold_side=1, point=k, pdir=-1, pdy=10, yaw=-.35, smirk=.3, gaze=-.5)
        dust(c, t, 30, (1, .85, .5), (.15, .5), seed=21, drift=(12, -10))
    wash(c, (1, .8, .4), .22, 'left'); post(c, t, vig=1.0)

# ============================ 18 ============================
def s18(c, t, d):
    u = t / d; fear = E(u, .15, .85)
    cam = mk(u, t, [(0, 2.2, 540, 900, 0), (1, 2.6, 540, 900, .07)], shake=1.5 * fear)
    with Stage(c, t, cam, 'meadow_dusk', fore=None):
        with place(c, 540, 1540, 1, 1, shadow=False):
            marsyas(c, t, up=0.0, fapex=(30, 1030), frot=.1, yaw=.28, nod=.9, fear=fear, mopen=fear * .6, sweat=fear, shake=fear, conf=1 - fear, look=0, lean=0, grip=0)
        dust(c, t, 24, (1, .7, .4), (.15, .4), seed=22, drift=(6, -8))
    wash(c, (1, .6, .3), .14 + .08 * math.sin(t * 9) * fear, 'left'); post(c, t, vig=1.1)

# ============================ 19 ============================
def s19(c, t, d):
    u = t / d; twist = E(u, .12, .55); stuck = E(u, .55, .62)
    rot = lerp(0, 1.8, twist) - stuck * .25
    cam = mk(u, t, [(0, 1.95, 570, 960, 0), (1, 2.1, 580, 975, 0)], shake=0)
    with Stage(c, t, cam, 'meadow_dusk', fore=None):
        with place(c, 540, 1540, 1, 1, shadow=False):
            marsyas(c, t, up=0, frot=rot, fapex=(10, 1060), yaw=.2, fear=.5, mopen=.3, grip=1, lean=0, shake=0)
        dust(c, t, 26, (1, .7, .4), (.2, .55), seed=23, drift=(8, -8))
    post(c, t, vig=1.2)

# ============================ 20 ============================
def s20(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 2.3, 560, 930, 0), (1, 2.9, 560, 900, 0)])
    with Stage(c, t, cam, 'meadow_dusk', fore=None):
        with place(c, 540, 1540, 1, 1, shadow=False):
            # tay hạ xuống ôm sáo trước bụng, miệng khép im lặng (môi mím, run nhẹ)
            marsyas(c, t, up=0, frot=.25, fapex=(30, 1070), grip=1, yaw=.1, fear=.55, mopen=0, smile=0, sad=.5, shake=0, lean=0, sweat=.5, pupil=.9)
        dust(c, t, 24, (1, .8, .5), (.15, .4), seed=24, drift=(6, -8))
    post(c, t, vig=1.3, tint=(0, 0, .02, .08))

# ============================ 21 ============================
def s21(c, t, d):
    u = t / d; cc = crash(u, 0, .35, 3.2)
    cam = Cam(lerp(2.1, 3.3, cc), 548, lerp(800, 790, cc), 0, 0, t)
    with Stage(c, t, cam, 'meadow_dusk', fore=None):
        with place(c, 540, 1540, 1, 1, shadow=False):
            apollo(c, t, yaw=.12, smirk=0, gaze=0, noblink=1.0, aura=1.0, tilt=0)
    wash(c, (.9, .95, 1), .2, 'right', .9); post(c, t, vig=1.1, tint=(.4, .5, .7, .06))

# ============================ 22 ============================
def s22(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.4, 420, 1320, 0), (1, 1.4, 700, 1320, 0)])
    k = E(u, .05, .6); sh = E(u, .1, .9)
    with Stage(c, t, cam, 'meadow_dusk', fore=None):
        for i in range(9):
            x = 50 + i * 118
            with place(c, x, 1440 - 22 * math.sin(math.pi * i / 8), .3, 1, shw=120):
                muse(c, t, idx=i, stand=k, tilt=0.0, gaze=.8, raise_=k, rdir=1, seed=i)
        with place(c, lerp(230, 120, sh), 1590, lerp(.5, .38, sh), 1, shadow=False):
            marsyas(c, t, yaw=.3, conf=0, sad=.5 * sh, nod=.4 * sh, flute=1, lean=-6)
        with place(c, 860, 1590, .55, 1, shadow=True):
            apollo(c, t, lyre=.9, yaw=-.3, smirk=.3)
        light = lambda: None
        dust(c, t, 30, (1, .85, .5), (.2, .6), seed=26, drift=(8, -12))
    wash(c, (1, .8, .4), .12 + .22 * sh, 'right', .9); post(c, t, vig=1.0)

# ============================ 23 ============================
def s23(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.3, 600, 1260, 0), (1, 1.6, 600, 1190, 0)])
    k = E(u, .25, .85); f = 1 - E(u, .2, .8)
    with Stage(c, t, cam, 'meadow_dusk', fore=None):
        with place(c, 640, 1620, 1.15, 1, shadow=False):
            apollo(c, t, lyre=0, lyre_low=1, hold_side=1, finger=f, point=k, pdir=-1, pdy=lerp(10, 190, k), yaw=-.3, smirk=.2, gaze=-.7, lean=0)
        with place(c, 270, 1760, .6, 1, shadow=False):
            marsyas(c, t, yaw=.5, sad=.6, nod=.5, conf=0, lean=-4)
        # bóng Apollo phủ lên Marsyas
        g = cairo.LinearGradient(700, 1500, 100, 1760); g.add_color_stop_rgba(0, 0, 0, .02, .0); g.add_color_stop_rgba(1, 0, 0, .02, .55 * E(u, .15, .8))
        c.set_source(g); c.rectangle(-300, 1300, 1500, 700); c.fill()
    wash(c, (1, .8, .4), .2, 'right', .9); post(c, t, vig=1.15)

# ============================ 24 ============================
def s24(c, t, d):
    u = t / d; te = t * .45     # slow-mo
    cc = crash(u, .0, .6, 2.6)
    cam = Cam(lerp(2.2, 4.3, cc), 540, lerp(840, 772, cc), 0, 0, te)
    hz = E(u, .1, .85)
    with Stage(c, t, cam, 'meadow_dusk', fore=None):
        with place(c, 540, 1540, 1, 1, shadow=False):
            marsyas(c, te, yaw=.12, fear=lerp(.1, .45, hz), mopen=lerp(.3, 0, hz), pupil=1 - .75 * hz, sad=hz, conf=0, nod=.15 * hz, flute=0, lean=0, sweat=.3)
    vignette_col(c, (.28, .02, .05), .75 * hz + .15, .3)
    wash(c, (1, .6, .3), .25 * (1 - hz), 'left', .9)
    post(c, t, vig=1.4, tint=(.3, .02, .04, .1 * hz))

# ============================ 25 ============================
def s25(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.0, 560, 1380, 0), (1, 1.15, 560, 760, 0)])
    k = E(u, .15, .9)
    def shd(c, t):
        c.save(); c.rectangle(660 - 60, 260, 134, 1330); c.clip()
        c.translate(626, lerp(1520, 840, k)); c.scale(.42, lerp(.5, 1.1, k))
        skin_hide(c, t, puff=0, sway=.2, flutter=.4, shadow=True, alpha=.55, cord=True); c.restore()
    def hide(c, t, sw):
        # móc treo trống
        c.new_path(); c.arc(330 + sw * 1.2, 860, 10, 0, 6.3); c.set_source_rgba(*hexc("#1a0c12")); c.fill()
        pline(c, [(330 + sw * 1.2, 840), (330 + sw * 1.2, 940 + 20 * math.sin(t * 2))], 5, hexc("#1a0c12"))
    with pine_scene(c, t, cam, hide, shd):
        birds(c, t, 420, 620, 12, 1, 1.4, 6, size=1.4)
        birds(c, t + .5, 720, 420, 7, -1, 1.2, 9, size=1.1)
    smoke(c, t, (.55, .12, .12), 12, 4, .16)
    grade(c, t, vig=1.3, tint=(.1, 0, .02, .06))
    c.save(); c.push_group(); text_serif(c, "Apollodorus, Bibliotheca 1.4.2", 540, 1560, 32, col=(1, .86, .7, 1), bold=False, italic=True); c.pop_group_to_source(); c.paint_with_alpha(.85 * E(u, .1, .3)); c.restore()

# ============================ 26 ============================
def s26(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.15, 380, 1000, 0), (1, 1.2, 700, 980, 0)])
    sw = math.sin(t * 3.2) * (1 - E(u, .2, .9)) * .9 + .12
    def live(c, t):
        c.save(); c.translate(560, 340); c.rotate(.18 + sw * .06); c.scale(1.0, 1.1)
        skin_hide(c, t, puff=0.3, sway=sw, flutter=.25 * (1 - E(u, .2, 1)), shadow=True, alpha=.82, cord=True, col_shadow=(.03, .01, .04)); c.restore()
        c.save(); c.translate(440, 400); c.rotate(.18)
        c.restore()
    with Stage(c, t, cam, 'cliff', live=live, fore=None):
        pass
    dark = E(u, .0, 1)
    c.set_source_rgba(.02, 0, .03, .45 * dark); c.paint()
    leaves_fx(c, t, cols=("#3a2018", "#5a2a18", "#2a1010"), n=12, dirx=18, seed=41)
    dust(c, t, 50, (1, .5, .3), (.15, .5), seed=29, drift=(-12, 30), size=(1.2, 3))
    smoke(c, t, (.4, .1, .1), 9, 6, .12)
    post(c, t, vig=1.3)

# ============================ 27 ============================
def s27(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.3, 540, 1020, 0), (1, 1.5, 540, 1480, 0)])
    bow = E(u, .1, .8)
    def live(c, t):
        for i, (x, s_) in enumerate([(170, .78), (420, .86), (690, .8), (930, .74)]):
            with place(c, x, 1500 + (i % 2) * 36, s_, 1, shadow=False):
                mourner(c, t, idx=i, bow=clamp(bow * 1.0 - i * .06))
        # giọt nước rơi + vũng + mạch nước chảy
        for i, x in enumerate((200, 470, 740, 960)):
            drip(c, t, x + 40, 1130 + 40 * math.sin(i), 1580 + (i % 2) * 36, period=1.1 + .15 * i, seed=i)
        k = E(u, .3, 1)
        c.new_path(); c.move_to(300, 1590)
        for j in range(1, 14): c.line_to(300 + j * 40, 1590 + 40 * k * math.sin(j * .5 + t) + 4 * j)
        c.set_line_width(5 + 20 * k); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(.5, .72, .86, .35 + .3 * k); c.stroke()
    with Stage(c, t, cam, 'bank', live=live, fore=None):
        pass
    mist(c, t, 1400, 1700, .12)
    post(c, t, vig=1.2, tint=(.05, .12, .2, .06))
    c.save(); c.push_group(); text_serif(c, "Ovid, Metamorphoses 6", 540, 1700, 32, col=(.85, .92, 1, 1), bold=False, italic=True); c.pop_group_to_source(); c.paint_with_alpha(.85 * E(u, .2, .4)); c.restore()

# ============================ 28 ============================
def river_water(c, t, x_src, x_end, y, wmax, k, flow=-1):
    """sông mở rộng từ mạch (x_src) về x_end; phản chiếu trời hoàng hôn + vệt nắng + sương."""
    n = 36; top = []; bot = []
    for i in range(n + 1):
        f = i / n; x = lerp(x_src, x_end, f); hw = (14 + wmax * (.35 + .65 * k)) * (f ** .75) + 6
        yc = y + 26 * math.sin(f * 3 + 1) + f * 30
        top.append((x, max(yc - hw * .55, 1490 + 7 * math.sin(x / 90.0)))); bot.append((x, yc + hw * 1.1))
    pts = top + bot[::-1]
    y_top = min(p[1] for p in top); y_bot = max(p[1] for p in bot)
    c.save(); c.new_path(); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.close_path(); c.clip()
    g = cairo.LinearGradient(0, y_top, 0, y_bot)
    for o, h in ((0, "#ffe2b0"), (.2, "#f2a878"), (.45, "#b0607a"), (.75, "#3a4a72"), (1, "#14223c")): g.add_color_stop_rgba(o, *hexc(h))
    c.set_source(g); c.paint()
    r = random.Random(3)
    # phản chiếu mây + mặt trời
    for i in range(7):
        xx = r.uniform(x_end, x_src); yy = lerp(y_top, y_bot, r.uniform(.08, .5))
        ell(c, xx + math.sin(t * .8 + i) * 18, yy, r.uniform(90, 190), r.uniform(10, 20), (1, .72, .45, .35)); c.fill()
    for i in range(12):
        yy = lerp(y_top, y_bot, i / 12 + .02); w = 60 + 12 * i + 14 * math.sin(t * 2 + i)
        pline(c, [(300 - w, yy), (300 + w, yy)], 3 + i * .5, (1, .95, .7, .5 - .03 * i))
    for i in range(26):   # vệt nước chạy
        xx = (r.uniform(x_end, x_src) + flow * t * (30 + r.random() * 60)) % abs(x_src - x_end) + min(x_src, x_end); yy = lerp(y_top, y_bot, r.uniform(.05, .95))
        pline(c, [(xx - 90, yy), (xx, yy + 3), (xx + 50, yy)], 3, (1, .95, .85, .32))
    c.restore()
    c.new_path(); c.move_to(*top[0])
    for p in top[1:]: c.line_to(*p)
    c.set_line_width(5); c.set_source_rgba(*hexc(OUT, .8)); c.stroke()

def s28(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.3, 780, 1500, 0), (1, 1.2, 330, 1560, 0)]); k = E(u, 0, 1)
    def live(c, t):
        poly(c, [(850, 1500), (960, 1440), (1040, 1520), (1000, 1640), (880, 1620)], hexc("#2a2430"), 6)
        river_water(c, t, 930, -420, 1580, 560, k, flow=-1)
        mist(c, t, 1420, 1900, .22 + .12 * k, col=(1, .85, .75), n=10, seed=8)
        for i in range(6): drip(c, t + i * .2, 930 + i * 4, 1380, 1580, 1.0, seed=i, size=.8)
    with Stage(c, t, cam, 'bank', live=live, fore=lambda c, t: reeds(c, t, 10, 9, 1900, 1980, 150, 320, ["#10241c", "#0c1c16"], head=False)):
        pass
    mist(c, t, 1380, 1700, .2 + .12 * k, n=10)
    post(c, t, vig=1.1, tint=(.1, .25, .3, .05))

# ============================ 29 ============================
def river_live(c, t, y0=1480, k=1.0):
    water_plane(c, t, y0, 2000, [(0, "#ffe0a8"), (.25, "#c8a0a0"), (.6, "#4a6a86"), (1, "#18304a")], flow=0, lines=30, seed=7)
    # cột nắng phản chiếu trên nước
    for i in range(10):
        yy = y0 + 20 + i * 36; w = 50 + 12 * i + 14 * math.sin(t * 2 + i)
        pline(c, [(640 - w, yy), (640 + w, yy)], 4 + i * .7, (1, .95, .7, .38 - .02 * i))
    # bờ + sậy giữa
    reeds(c, t, 30, 12, y0 + 25, y0 + 55, 120, 260, ["#38502e", "#2e4428", "#4a6a38"], x0=-280, x1=1360, sway=.8, rim="#ffe8a0")

def s29(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.15, 460, 1290, 0), (1, 1.3, 600, 1500, 0)])
    with Stage(c, t, cam, 'river', live=river_live, fore=lambda c, t: reeds(c, t, 18, 14, 1900, 1990, 340, 640, ["#243a22", "#1c3020", "#2e4a2a"], head=True, sway=1.2, rim="#ffe8a0")):
        birds(c, t, 200, 900, 9, 1, 1.0, 7, size=.9, a=.6)
        dust(c, t, 30, (1, .95, .7), (.2, .6), seed=30, drift=(8, -10))
        mist(c, t, 1380, 1560, .22, col=(1, .9, .8), n=7)
    post(c, t, vig=.8, tint=(1, .8, .5, .03), grain=.2)

# ============================ 30 ============================
def s30(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.6, 600, 1180, 0), (1, 2.3, 580, 1120, 0)])
    def fore(c, t):
        reeds(c, t, 10, 15, 1900, 1990, 700, 1100, ["#243a22", "#2e4a2a"], x0=-100, x1=1200, head=True, sway=.7, rim="#ffe8a0")
    def live(c, t):
        river_live(c, t)
        # sậy chính cận cảnh
        r = random.Random(3)
        for i in range(3):
            x = 470 + i * 130; h = 560 + i * 60; sw = math.sin(t * 1.9 + i) * 9 + math.sin(t * 6 + i) * 2
            c.new_path(); c.move_to(x - 8, 1560); c.curve_to(x - 5, 1560 - h * .5, x + sw * .5, 1560 - h * .8, x + sw, 1560 - h); c.curve_to(x + sw * .5 + 10, 1560 - h * .8, x + 9, 1560 - h * .5, x + 9, 1560)
            c.set_source_rgba(*hexc("#3a5a30")); c.fill_preserve(); c.set_line_width(4); c.set_source_rgba(*hexc(OUT)); c.stroke()
            pline(c, [(x - 2, 1540), (x + sw * .6, 1560 - h * .75)], 3, (1, .92, .6, .5))
            for j in range(4):
                dx = x + sw * ((1 - (j + .5) * .14) * .9); yy = 1560 - h * (.35 + .13 * j)
                drip(c, t + j * .4 + i * .3, dx + 4, yy, yy + 330, 1.5, seed=i * 4 + j, size=.9)
                ell(c, dx + 7, yy, 6, 9, (.95, 1, 1, .8))
    with Stage(c, t, cam, 'river', live=live, fore=None):
        dust(c, t, 34, (1, .95, .7), (.25, .7), seed=31, drift=(6, -8), size=(1.5, 4))
    post(c, t, vig=.9, tint=(1, .85, .55, .03))

# ============================ 31 ============================
def cave_column(c, x, y0, y1, w, tone=1.0):
    """cột đá/nhũ lớn: thân thon + rim sáng lạnh bên trái + vân."""
    def body(cc):
        cc.move_to(x - w * .55, y0); cc.curve_to(x - w * .3, (y0 + y1) * .4, x - w * .5, (y0 + y1) * .6, x - w * .6, y1); cc.line_to(x + w * .6, y1)
        cc.curve_to(x + w * .5, (y0 + y1) * .6, x + w * .3, (y0 + y1) * .4, x + w * .55, y0); cc.close_path()
    cel(c, body, shade(hexc("#1a4250"), tone), .55, sd=(26, 0), sh2=.4, rimw=10, rim=(.5, .85, 1, .5))
    c.save(); c.new_path(); body(c); c.clip()
    for i in range(7):
        xx = x - w * .45 + i * w * .15
        fold_lines(c, [((xx, y0), (xx + 10, (y0 + y1) * .4), (xx - 8, (y0 + y1) * .7), (xx + 4, y1))], (.03, .1, .14, .5), 4)
    c.restore()

def s31(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.0, 540, 1000, 0), (1, 2.1, 540, 1060, 0)])
    def live(c, t):
        r = random.Random(7)
        for i in range(14):   # ánh nước xanh gợn trên vách
            x = r.uniform(-200, 1300); y = r.uniform(300, 1500); ph = r.uniform(0, 6)
            ell(c, x + 20 * math.sin(t * .9 + ph), y, 90 + 30 * math.sin(t * 1.3 + ph), 22, (.4, .8, .95, .12 + .05 * math.sin(t * 2 + ph)), rot=.2); c.fill()
        # cột đá xa (mờ) và gần (tối) cho chiều sâu
        c.save(); c.push_group()
        for x, w in ((300, 110), (780, 120)): cave_column(c, x, 380, 1520, w, .8)
        c.pop_group_to_source(); c.paint_with_alpha(.55); c.restore()
        # sàn nước lớn + phản chiếu cột sáng
        water_plane(c, t, 1480, 2050, [(0, "#3a8aa0"), (.3, "#1e5468"), (1, "#06202c")], x0=-200, x1=1300, lines=16, seed=9)
        for i in range(9):
            yy = 1500 + i * 52; w = 110 + 22 * i + 18 * math.sin(t * 2 + i)
            pline(c, [(540 - w, yy), (540 + w, yy)], 4 + i * .8, (.7, .95, 1, .34 - .025 * i))
        rr = random.Random(5)
        for i in range(11):   # nhũ đá treo trên vòm, có rim sáng
            x = 40 + i * 100 + rr.uniform(-24, 24); y0 = 300 + 170 * math.sin(math.pi * i / 10) * -1 + 200; hh = rr.uniform(120, 330)
            poly(c, [(x - 34, y0 - 40), (x + 34, y0 - 40), (x + 4, y0 + hh)], hexc("#103a48"), 5)
            pline(c, [(x - 20, y0 - 30), (x - 2, y0 + hh - 20)], 4, (.55, .9, 1, .6))
        for i in range(8):   # măng đá trong nước
            x = 100 + i * 120 + rr.uniform(-30, 30); yb = 1560 + rr.uniform(0, 160); hh = rr.uniform(90, 230)
            poly(c, [(x - 40, yb), (x + 40, yb), (x + 4, yb - hh)], hexc("#143e4c"), 5)
            pline(c, [(x - 24, yb - 6), (x - 2, yb - hh + 18)], 4, (.55, .9, 1, .5))
            ring(c, x, yb + 6, 40 + 14 * math.sin(t * 1.3 + i), .35, col=(.6, .9, 1), lw=3)
        light_shaft(c, 540, 380, 540, 1600, 360, (.6, .95, 1), .30)
        light_shaft(c, 240, 420, 300, 1600, 150, (.6, .95, 1), .14)
        for i in range(3): drip(c, t, 250 + i * 270, 700, 1560, 2.0 + .3 * i, seed=i, size=1.0)
        mist(c, t, 1250, 1650, .28, n=8)
    with Stage(c, t, cam, 'cave_mouth', live=live, fore=lambda c, t: (cave_column(c, -20, 0, 2000, 260, .6), cave_column(c, 1100, 0, 2000, 260, .6))):
        pass
    dark = E(u, .45, 1.0)
    rg = cairo.RadialGradient(540, 1000, 140, 540, 1000, 1100); rg.add_color_stop_rgba(0, 0, .02, .04, 0); rg.add_color_stop_rgba(1, 0, .02, .04, .3 + .35 * dark)
    c.set_source(rg); c.paint()
    post(c, t, vig=1.1, tint=(.05, .15, .22, .08))
    c.save(); c.push_group()
    text_serif(c, "Herodotus 7.26  ·  Xenophon, Anabasis 1.2.8", 540, 330, 34, col=(.82, .93, 1, 1), bold=False, italic=True)
    c.pop_group_to_source(); c.paint_with_alpha(.9 * E(u, .05, .25) * (1 - E(u, .85, 1))); c.restore()

# ============================ 32, 33 ============================
def cave_live(c, t, sway=0.0, puff=0.0, s=.78, hx=540, hy=240, tremble=0.0, flutter=.15):
    pline(c, [(hx, -250), (hx, hy - 30)], 8, hexc("#2a2420"))
    c.new_path(); c.arc(hx, hy - 34, 12, 0, 6.3); c.set_source_rgba(*hexc("#4a3a30")); c.fill_preserve(); c.set_line_width(3.5); c.set_source_rgba(*hexc(OUT)); c.stroke()
    c.save(); c.translate(hx, hy)
    c.rotate(sway * .04); c.scale(s, s)
    skin_hide(c, t, puff=puff, sway=sway, flutter=flutter + tremble, cord=False, tone=.7, rimc=(.45, .8, 1, .5))
    c.restore()

def cave_fx(c, t, hx=540, a=1.0):
    c.save()
    light_shaft(c, 200, -200, 420, 1700, 150, (.55, .85, 1), .10 * a)
    light_shaft(c, 760, -200, 640, 1700, 90, (.55, .85, 1), .06 * a)
    c.restore()
    for i, x in enumerate((300, 700, 450)): drip(c, t, x, -100, 1560, 2.2 + i * .4, seed=i, size=.9)
    mist(c, t, 1300, 1700, .15, n=6)

def s32(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.05, 540, 1000, 0), (1, 1.3, 540, 960, 0)])
    k = E(u, .2, .9)
    with Stage(c, t, cam, 'cave_in', live=lambda c, t: (water_plane(c, t, 1560, 2000, [(0, "#1a3a4a"), (1, "#06141e")], lines=10, seed=3), cave_live(c, t, sway=.03 * math.sin(t * .8) * k, puff=.15, s=.8, hy=260), cave_fx(c, t)), fore=None):
        pass
    post(c, t, vig=1.3, tint=(.02, .08, .14, .1))

def s33(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.6, 540, 760, 0), (1, 2.1, 540, 700, 0)])
    amp = E(u, 0, .45) * (1 - E(u, .65, 1.0))
    sway = math.sin(t * 11) * .9 * amp + math.sin(t * 5.3) * .5 * amp
    with Stage(c, t, cam, 'cave_in', live=lambda c, t: (cave_live(c, t, sway=sway, puff=.25 * amp, s=.8, hy=260, tremble=.6 * amp, flutter=.05), cave_fx(c, t)), fore=None):
        pass
    post(c, t, vig=1.4, tint=(.02, .08, .14, .1))

# ============================ 34, 35 ============================
def hide_shadow_on_water(c, t, scale, tilt=0.0, eyes=False, alpha=.9, puff=.2):
    c.save(); c.translate(540, 1320); c.scale(scale * .62, scale * .62)
    ripple_group(c, lambda cc: (cc.save(), cc.rotate(tilt), skin_hide(cc, t, puff=puff, sway=0, flutter=.3, shadow=True, alpha=alpha, cord=False, eyes=eyes, col_shadow=(.0, .02, .05)), cc.restore()), t, amp=7, freq=.04, strip=5, speed=2.2, x0=-800, x1=800, y0=-300, y1=1100)
    c.restore()

def s34(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.0, 540, 1100, 0), (1, 1.35, 540, 1180, 0)])
    k = E(u, .05, .9)
    def live(c, t):
        water_plane(c, t, 0, 2000, [(0, "#06161e"), (.5, "#0c2a36"), (1, "#041018")], lines=26, seed=11)
        light_shaft(c, 400, -100, 540, 1900, 160, (.5, .85, 1), .10)
        sc = lerp(.15, 1.45, k)
        c.save(); c.translate(0, 1300 - 1320); hide_shadow_on_water(c, t, sc, eyes=False, alpha=.9); c.restore()
        for i in range(3):
            kk = (t * .45 + i / 3) % 1; ring(c, 540, 1300 + 140 * (i - 1) * 0 + 400, 40 + 600 * kk, .4 * (1 - kk), rx=1.0, ry=.3, col=(.6, .85, 1), lw=3)
    with Stage(c, t, cam, 'cave_water', live=live, fore=None):
        pass
    mist(c, t, 400, 1500, .1, n=6)
    post(c, t, vig=1.4, tint=(0, .06, .1, .1))

def s35(c, t, d):
    u = t / d; cc = crash(u, 0, .4, 3.2); tilt = E(u, .35, .95) * .22
    cam = Cam(lerp(1.35, 3.0, cc), 540, lerp(1200, 1450, cc), 0, 0, t)
    def live(c, t):
        water_plane(c, t, 0, 2000, [(0, "#06161e"), (.5, "#0c2a36"), (1, "#041018")], lines=26, seed=11)
        light_shaft(c, 400, -100, 540, 1900, 160, (.5, .85, 1), .10)
        hide_shadow_on_water(c, t, 1.45, tilt=tilt, eyes=True, alpha=.92, puff=.35 + .2 * E(u, .35, .95))
        for i in range(2):
            kk = (t * .45 + i / 2) % 1; ring(c, 540, 1700, 40 + 600 * kk, .35 * (1 - kk), col=(.6, .85, 1), lw=3)
    with Stage(c, t, cam, 'cave_water', live=live, fore=None):
        pass
    post(c, t, vig=1.6, tint=(0, .05, .1, .14))

# ============================ 36 ============================
def s36(c, t, d):
    u = t / d; cam = mk(u, t, [(0, 1.9, 540, 1500, 0), (1, 1.15, 540, 1250, 0)])
    k = E(u, .0, .8)
    def live(c, t):
        water_plane(c, t, 0, 2000, [(0, "#04101a"), (.5, "#0a2230"), (1, "#03090f")], lines=22, seed=13)
        ripple_amp = 1 - k
        for i in range(5):
            kk = ((t * .5 + i / 5) % 1); rad = 80 + 700 * kk * (1 - .6 * k)
            ring(c, 540, 1300, rad, .5 * (1 - kk) * (1 - .8 * k), col=(.6, .85, 1), lw=3)
        drip(c, t, 540, 800, 1300, 2.0, seed=0, size=1.2)
    with Stage(c, t, cam, 'cave_water', live=live, fore=None):
        pass
    post(c, t, vig=1.6, tint=(0, .04, .08, .12))
    a = E(u, .3, .6)
    c.save(); c.push_group()
    text_serif(c, "Would you take the bet?", 540, 560, 74, col=(.95, .93, .86, 1), spacing=1)
    text_serif(c, "Comment.", 540, 668, 62, col=(.85, .75, .5, 1), italic=True, bold=False)
    c.pop_group_to_source(); c.paint_with_alpha(a); c.restore()

# ============================ ĐĂNG KÝ ============================
SCENE_FNS = {i + 1: f for i, f in enumerate([s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12, s13, s14, s15, s16, s17, s18, s19, s20, s21, s22, s23, s24, s25, s26, s27, s28, s29, s30, s31, s32, s33, s34, s35, s36])}
# thời gian tạm từ SHOT LIST (script.md)
DEFAULT_TIMING = [(0.0, 1.6), (1.6, 3.6), (3.6, 5.8), (5.8, 7.8), (7.8, 9.6), (9.6, 11.4), (11.4, 13.2), (13.2, 15.2), (15.2, 16.8), (16.8, 18.6), (18.6, 20.4), (20.4, 22.4),
                  (22.4, 24.2), (24.2, 26.0), (26.0, 28.0), (28.0, 30.0), (30.0, 31.8), (31.8, 33.6), (33.6, 35.6), (35.6, 37.2), (37.2, 39.0), (39.0, 40.6), (40.6, 42.4), (42.4, 44.8),
                  (44.8, 46.6), (46.6, 48.6), (48.6, 50.4), (50.4, 52.2), (52.2, 54.2), (54.2, 56.2), (56.2, 58.2), (58.2, 60.4), (60.4, 62.4), (62.4, 64.4), (64.4, 66.6), (66.6, 68.6)]
