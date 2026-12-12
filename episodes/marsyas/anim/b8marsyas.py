"""Marsyas: rig tham số (từ v2). Gốc toạ độ vẽ = bàn chân (0,0), cao ~1010 px ở scale 1, hướng mặt = +x khi yaw>0."""
import math, cairo
from b8core import *

GROUND = 1540
DEF = dict(up=0.0, fear=0.0, conf=0.0, lean=0.0, yaw=0.0, nod=0.0, smile=0.0, mopen=0.0, puff=0.0, bend=0.0, crouch=0.0,
           frot=0.0, tap=0.0, look=0.0, sweat=0.0, tilt=0.0, flute=1.0, shake=0.0, earflick=0.0, lowhold=1.0, fapex=None,
           sad=0.0, front=0.0, pupil=1.0, fx=0.0, fy=0.0, hide_legs=0.0, grip=0.0)

def to_local(pt, bend, crouch, dirn=1):
    """điểm thế giới (toạ độ tuyệt đối v2) -> toạ độ cục bộ của thân trên (đã bị crouch + bend)."""
    x, y = pt[0], pt[1] - crouch
    cx, cy = 0, 1125
    a = -bend * dirn; dx, dy = x - cx, y - cy
    return (cx + dx * math.cos(a) - dy * math.sin(a), cy + dx * math.sin(a) + dy * math.cos(a))

def marsyas(c, t, **kw):
    P = dict(DEF); P.update(kw)
    up = P['up']; fear = P['fear']; conf = P['conf']; yaw = P['yaw']; crouch = P['crouch']; bend = P['bend']
    breath = math.sin(t * 2.3) * 0.5 + 0.5; sway = math.sin(t * 1.1) * 5
    wind = math.sin(t * 2.0) + 0.5 * math.sin(t * 4.1 + 1)
    shake = P['shake'] * math.sin(t * 38) * 2.2
    lean = P['lean']; bob = breath * 5
    ground = GROUND
    c.save(); c.translate(0, -GROUND)      # -> toạ độ tuyệt đối v2 (chân ở y=1540, giữa x=0)
    k_c = clamp(crouch / 200.0)
    # bóng đổ dưới chân (nắng bên trái, bóng sang phải)
    c.save(); c.translate(70, ground + 10); c.scale(1, .12); c.arc(0, 0, 300, 0, 6.3); c.restore(); c.set_source_rgba(0, 0, 0, .38); c.fill()
    # --- chân dê: đùi -> gối -> hock ngược -> ống -> guốc chẻ ---
    tapv = P['tap'] * max(0, math.sin(t * 9.5))
    def leg(side):
        hip = (side * 52, lerp(1130, 1330, k_c) - bob * 0.4 * (1 - k_c))
        knee = (side * lerp(88, 138, k_c) + lean * 0.2, lerp(1285, 1405, k_c))
        hock = (side * lerp(52, 62, k_c) + lean * 0.35, lerp(1420, 1492, k_c))
        lift = tapv * 26 if side > 0 else 0
        fet = (side * lerp(66, 74, k_c) + lean * 0.5 + lift * .3, ground - 34 + lerp(0, -30, k_c) - lift)
        cel(c, capsule(0.5, hip, knee, 44), FUR, 0.6, sd=(16, 0), sh2=0.45, rimw=8)
        cel(c, capsule(0.42, knee, hock, 23), FUR, 0.6, sd=(10, 0), rimw=6)
        cel(c, capsule(0.8, hock, fet, 13), FUR, 0.6, sd=(7, 0), rimw=4)
        for p, dr in ((knee, side), (hock, -side)):
            def tuft(cc, p=p, dr=dr):
                cc.move_to(p[0] - 10, p[1] - 6); cc.line_to(p[0] + dr * 30, p[1] + 4); cc.line_to(p[0] + dr * 8, p[1] + 22); cc.line_to(p[0] - 10, p[1] + 14); cc.close_path()
            cel(c, tuft, hexc("#6e4a32"), 0.65, sd=(4, 4), rim=None)
        for hs in (-1, 1):
            def hf(cc, hs=hs):
                x0 = fet[0] + hs * 3; cc.move_to(x0 - (hs < 0) * 14, fet[1] - 2); cc.line_to(x0 + (hs > 0) * 14, fet[1] - 2)
                cc.line_to(x0 + hs * 18 + (hs > 0) * 6, fet[1] + 40 + 6); cc.line_to(x0 + hs * 2 - (hs < 0) * 6, fet[1] + 46); cc.close_path()
            cel(c, hf, hexc("#2a1c18"), 0.7, sd=(4, 3), rimw=3)
    leg(-1); leg(1)
    # --- thân trên (crouch kéo xuống; bend xoay quanh hông) ---
    c.save(); c.translate(0, crouch)
    dirn = 1 if yaw >= 0 else -1
    bsg = (1 if P.get('bdir', 1) > 0 else -1)
    c.save(); c.translate(0, 1125); c.rotate(bend * bsg * .3); c.translate(0, -1125)   # váy chỉ xoay nhẹ theo hông
    sw = wind * 10
    def cloth(cc):
        cc.move_to(-92, 1110); cc.line_to(92, 1110); cc.curve_to(110 + sw * .4, 1190, 120 + sw, 1250, 100 + sw * 1.4, 1300)
        for i in range(5):
            x = 100 + sw * 1.4 - (i + 1) * 40; cc.line_to(x + 20, 1300 + (14 if i % 2 else -2) + sw * .4)
        cc.curve_to(-120 + sw, 1250, -105, 1180, -92, 1110); cc.close_path()
    cel(c, cloth, CLOTH, 0.62, sd=(20, 0), sh2=0.5, rimw=9)
    c.save(); c.new_path(); cloth(c); c.clip()
    fold_lines(c, [((-50, 1118), (-60, 1180), (-58, 1240), (-66 + sw, 1300)), ((-8, 1118), (-10, 1190), (-6, 1250), (-14 + sw, 1306)), ((38, 1118), (48, 1180), (50, 1240), (58 + sw, 1304))], hexc("#3a0e12", .55), 4)
    fold_lines(c, [((-28, 1125), (-32, 1190), (-30, 1240), (-36 + sw, 1296))], hexc("#e06a4a", .35), 3)
    c.restore()
    cel(c, capsule(1, (-96, 1118), (96, 1118), 14), hexc("#e0a63c"), 0.7, sd=(0, 6), rimw=6)
    pline(c, [(-70, 1112), (70, 1112)], 2.4, hexc("#fff0b0", .6))
    c.restore()
    c.translate(0, 1125); c.rotate(bend * bsg); c.translate(0, -1125)
    top = 960 - bob * 0.6
    def torso(cc):
        cc.move_to(-92, top); cc.curve_to(-70, top - 18, 70, top - 18, 92, top); cc.curve_to(100, 1030, 82, 1090, 76, 1125); cc.line_to(-76, 1125); cc.curve_to(-82, 1090, -100, 1030, -92, top); cc.close_path()
    c.save(); c.translate(lean * 0.5 + yaw * 10, 0); c.scale(1 - 0.12 * abs(yaw), 1)
    cel(c, torso, SKIN, 0.72, sd=(16, 0), rimw=8)
    c.save(); c.new_path(); torso(c); c.clip()
    for sdx in (-1, 1):
        c.new_path(); c.arc(sdx * 40, top + 58, 30, 0.15, 2.95); c.set_line_width(4.5); c.set_source_rgba(*hexc(OUT, .5)); c.stroke()
    fold_lines(c, [((0, top + 22), (0, top + 60), (0, top + 90), (0, top + 124))], hexc(OUT, .45), 4)
    for yy in (top + 110, top + 140): pline(c, [(-36, yy), (-8, yy + 4)], 3.4, hexc(OUT, .35)); pline(c, [(36, yy), (8, yy + 4)], 3.4, hexc(OUT, .35))
    def sash(cc):
        cc.move_to(-96, top - 6); cc.line_to(-40, top - 14); cc.curve_to(10, top + 50, 60, top + 110, 100, top + 158); cc.line_to(100, top + 205); cc.curve_to(40, top + 150, -30, top + 90, -96, top + 66); cc.close_path()
    cel(c, sash, CLOTH, 0.6, sd=(14, 10), sh2=0.5, rimw=6)
    c.save(); c.new_path(); sash(c); c.clip()
    fold_lines(c, [((-70, top + 4), (-20, top + 30), (30, top + 90), (70, top + 150)), ((-80, top + 34), (-30, top + 55), (20, top + 115), (60, top + 180))], hexc("#3a0e12", .5), 4)
    fold_lines(c, [((-60, top - 4), (-10, top + 22), (35, top + 78), (80, top + 138))], hexc("#e06a4a", .4), 3)
    c.restore(); c.restore()
    cel(c, lambda cc: cc.arc(-70, top + 12, 16, 0, 6.3), hexc("#e8b040"), 0.7, sd=(5, 5), rimw=4)
    c.new_path(); c.arc(-75, top + 7, 5, 0, 6.3); c.set_source_rgba(1, .95, .7, .85); c.fill()
    c.restore()
    # --- sáo aulos (hai ống) + tay ---
    nod = P['nod']
    apex_hold = (4, 1085); apex_mouth = (40 + yaw * 20, 872 - 4 * breath)
    apex = (lerp(apex_hold[0], apex_mouth[0], up) + lean * 0.5 + shake, lerp(apex_hold[1], apex_mouth[1], up) - bob * 0.5 + shake * 0.6)
    if P['fapex'] is not None:
        fa_ = P['fapex']; apex = (fa_[0], fa_[1])
    L = 235; rot = P['frot']
    aA = lerp(-0.34, 0.60, up) + rot; aB = lerp(0.34, 0.30, up) + rot
    tubes = [(apex, (apex[0] + L * math.sin(aA), apex[1] + L * math.cos(aA))), (apex, (apex[0] + L * math.sin(aB), apex[1] + L * math.cos(aB)))]
    fa = lerp(0.62, 0.55, up); fb = lerp(0.42, 0.93, up)
    handpts = [(apex[0] + fa * L * math.sin(aA), apex[1] + fa * L * math.cos(aA)), (apex[0] + fb * L * math.sin(aB), apex[1] + fb * L * math.cos(aB))]
    shs = [(-90 + lean * 0.5, top + 22), (90 + lean * 0.5, top + 22)]
    hx = lean * 0.9 + math.sin(t * 1.3) * 2 + yaw * 6; hy = 790 - bob * 0.8 + nod * 40
    tilt = lerp(0, 0.02, breath) + P['tilt'] + nod * 0.1 + lean * 0.002
    cel(c, capsule(1, (lean * 0.6, top - 30), (hx * 0.9, hy + 70), 34), SKIN_D, 0.8, sd=(10, 0))
    def draw_arms_flute():
        e0, h0 = ik(shs[0], handpts[0], 125, 125, 1)
        e1, h1 = ik(shs[1], handpts[1], 125, 120, -1)
        thin_arm(c, shs[0], e0, h0)
        if P['flute'] > 0.01:
            c.push_group()
            for i, (a, b) in enumerate(tubes):
                cel(c, capsule(1, a, b, 13), WOOD, 0.65, sd=(5, 0), sh2=0.5, rimw=4)
                for f in (0.35, 0.6, 0.85):
                    p = (lerp(a[0], b[0], f), lerp(a[1], b[1], f)); c.new_path(); c.arc(p[0], p[1], 3.5, 0, 6.3); c.set_source_rgba(*hexc(OUT)); c.fill()
                for f in (0.2, 0.5, 0.78):
                    p = (lerp(a[0], b[0], f), lerp(a[1], b[1], f)); an = math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi / 2
                    pline(c, [(p[0] - 13 * math.cos(an), p[1] - 13 * math.sin(an)), (p[0] + 13 * math.cos(an), p[1] + 13 * math.sin(an))], 3, hexc("#6a4420", .8))
                c.new_path(); c.arc(b[0], b[1], 17, 0, 6.3); c.set_source_rgba(*hexc("#8a5a2a")); c.fill(); c.set_source_rgba(*hexc(OUT)); c.set_line_width(LW()); c.arc(b[0], b[1], 17, 0, 6.3); c.stroke()
            c.pop_group_to_source(); c.paint_with_alpha(min(1.0, P['flute']))
        thin_arm(c, shs[1], e1, h1)
        hand(c, h0, math.atan2(h0[1] - e0[1], h0[0] - e0[0]) + 0.5 * up, mode='fist' if P['grip'] > .5 else 'open')
        hand(c, h1, math.atan2(h1[1] - e1[1], h1[0] - e1[0]) + 0.4 * up, mode='fist' if P['grip'] > .5 else 'open')
    if not P['front']: draw_arms_flute()
    # --- đầu ---
    c.save(); c.translate(hx, hy); c.rotate(tilt)
    Y = yaw
    def hairback(cc):
        s1 = wind * 7; cc.move_to(-100, -20); cc.curve_to(-150 + s1, -110, -90, -190, 0, -185); cc.curve_to(90, -190, 150 + s1, -110, 100, -20); cc.curve_to(120 + s1 * 1.3, 40, 130 + s1 * 1.8, 80, 100 + s1 * 2, 110); cc.curve_to(60, 40, -60, 40, -100 + s1 * 2, 110); cc.curve_to(-130 + s1 * 1.8, 80, -120 + s1 * 1.3, 40, -100, -20); cc.close_path()
    cel(c, hairback, HAIR, 0.7, sd=(14, 0), rimw=8)
    for sd_ in (-1, 1):
        def horn(cc, sd=sd_):
            cc.move_to(sd * 38, -150); cc.curve_to(sd * 62, -205, sd * 98, -225, sd * 112, -262); cc.curve_to(sd * 86, -250, sd * 50, -228, sd * 20, -170); cc.close_path()
        c.save(); c.translate(Y * 16 * (1 if sd_ * Y > 0 else 0.4), 0); c.scale(1 - 0.18 * max(0, sd_ * Y), 1)
        cel(c, horn, hexc("#d8c9a0"), 0.7, sd=(6, 6), sh2=0.6, rimw=4)
        for f in (0.3, 0.55): pline(c, [(sd_ * (40 + f * 60), -160 - f * 85), (sd_ * (60 + f * 60), -150 - f * 80)], 2.5, hexc("#8a7a58", .8))
        c.restore()
    fl = math.sin(t * 3.1) * 0.05 + fear * 0.14 + P['earflick'] * math.sin(t * 24) * 0.08 - P['sad'] * 0.22
    for sd_ in (-1, 1):
        def ear(cc, sd=sd_):
            cc.move_to(sd * 84, -26); cc.curve_to(sd * 130, -45, sd * 170, -85 - fl * 200, sd * 210, -100 - fl * 300); cc.curve_to(sd * 180, -30, sd * 140, 20, sd * 92, 48); cc.close_path()
        c.save(); c.scale(1 - 0.32 * max(0, sd_ * Y), 1); c.translate(-Y * 22 * (sd_ * Y > 0), 0)
        cel(c, ear, SKIN, 0.68, sd=(8, 8), rimw=6)
        def inner(cc, sd=sd_):
            cc.move_to(sd * 98, -24); cc.curve_to(sd * 130, -48, sd * 160, -70 - fl * 150, sd * 186, -84 - fl * 250); cc.curve_to(sd * 160, -20, sd * 130, 10, sd * 100, 26); cc.close_path()
        c.new_path(); inner(c); c.set_source_rgba(*hexc("#b8564a", .55)); c.fill(); c.restore()
    def face(cc):
        cc.move_to(-84, -70); cc.curve_to(-96, -5, -80, 70, -44, 105); cc.curve_to(-20, 130, 20, 130, 44, 105); cc.curve_to(80, 70, 96, -5, 84, -70); cc.curve_to(60, -125, -60, -125, -84, -70); cc.close_path()
    cel(c, face, SKIN, 0.72, sd=(11 + Y * 8, 4), rimw=7)
    # đặc trưng khuôn mặt dời theo yaw (3/4)
    FX = Y * 26
    c.save(); c.translate(FX, 0)
    puff = P['puff']
    for sd_ in (-1, 1):
        rr = 20 + puff * 16 * (1 if sd_ * Y <= .3 else .7)
        ell(c, sd_ * 56, 40, rr, rr * 0.6 + puff * 10, hexc("#e0604a", 0.28 + 0.14 * fear + 0.15 * puff))
    c.restore()
    c.save(); c.translate(Y * 12, 0)
    def beard(cc):
        s1 = wind * 3; cc.move_to(-76, 40); cc.curve_to(-70, 100, -40, 160 + s1, 0, 185); cc.curve_to(40, 160 + s1, 70, 100, 76, 40); cc.curve_to(46, 66, 20, 72, 0, 66); cc.curve_to(-20, 72, -46, 66, -76, 40); cc.close_path()
    cel(c, beard, HAIR, 0.7, sd=(10, 8), rimw=7)
    c.save(); c.new_path(); beard(c); c.clip()
    for k in range(6):
        x = -52 + k * 21; fold_lines(c, [((x, 70), (x - 6, 110), (x + 4, 140), (x * 0.5, 178 + wind * 3))], hexc("#7a5034", .55), 3)
    for k in range(3):
        x = -30 + k * 30; fold_lines(c, [((x, 80), (x + 4, 110), (x - 4, 140), (x * 0.6, 170))], hexc("#150a06", .55), 3.4)
    c.restore(); c.restore()
    def fringe(cc):
        cc.move_to(-90, -60); cc.curve_to(-70, -150, 70, -150, 90, -60); cc.curve_to(60, -100, 30, -84, 0, -96); cc.curve_to(-30, -84, -60, -100, -90, -60); cc.close_path()
    cel(c, fringe, HAIR, 0.7, sd=(8, 6), rimw=6)
    # tóc xoăn: cuộn lượn sóng chồng lớp (không còn tròn trơn)
    curls = [(-112, -104, 34), (-84, -158, 36), (-34, -184, 38), (28, -186, 38), (80, -160, 36), (110, -106, 34)]
    for k, (cx, cy, rr) in enumerate(curls):
        o = math.sin(t * 2.2 + k * 1.3) * 5 + wind * 4; cx2 = cx + o * 0.6; cy2 = cy + o * 0.3
        cel(c, lambda cc, cx2=cx2, cy2=cy2, rr=rr, k=k: blob(cc, cx2, cy2, rr, 90 + k, 6 + k % 3, 0.16, k), HAIR, 0.62, sd=(10, 12), sh2=0.45, rimw=7)
        c.new_path(); c.arc(cx2 - 4, cy2 - 3, rr * 0.55, 3.5, 5.3); c.set_line_width(4); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*hexc("#8a5a38", .85)); c.stroke()
        c.new_path(); c.arc(cx2 + 5, cy2 + 4, rr * 0.3, 0.2, 4.0); c.set_line_width(3); c.set_source_rgba(*hexc(OUT, .7)); c.stroke()
        c.new_path(); c.arc(cx2 + 2, cy2 + 1, rr * 0.78, 5.6, 7.7); c.set_line_width(3); c.set_source_rgba(*hexc(OUT, .45)); c.stroke()
    # mắt
    c.save(); c.translate(FX, 0)
    ey = -22
    blink = 1 - (0.9 * max(0, 1 - abs((t % 3.4) - 1.7) * 14))
    open_ = lerp(lerp(0.55, 0.62, conf), 1.25, fear) * blink * (1 - 0.35 * P['sad'])
    for sd_ in (-1, 1):
        far = max(0, sd_ * Y)
        ex = sd_ * (36 - 6 * far); rx = (19 + fear * 3) * (1 - 0.3 * far); ry = 17 * open_
        c.new_path(); c.save(); c.translate(ex, ey); c.scale(1, ry / rx); c.arc(0, 0, rx, 0, 6.3); c.restore(); c.set_source_rgba(.97, .94, .88, 1); c.fill_preserve(); c.set_line_width(LW() * 0.9); c.set_source_rgba(*hexc(OUT)); c.stroke()
        px = P['look'] + math.sin(t * 20) * fear * 0.8 + Y * 5
        pr = lerp(9.5, 6, fear) * (1 - 0.3 * far) * (1 - 0.45 * (1 - P['pupil']))
        c.save(); c.new_path(); c.save(); c.translate(ex, ey); c.scale(1, ry / rx); c.arc(0, 0, rx, 0, 6.3); c.restore(); c.clip()
        c.new_path(); c.arc(ex + px, ey, pr + 3.5, 0, 6.3); c.set_source_rgba(*hexc("#8a5226")); c.fill()
        c.new_path(); c.arc(ex + px, ey, pr, 0, 6.3); c.set_source_rgba(*hexc("#160a05")); c.fill()
        c.new_path(); c.arc(ex + px + 3, ey - 4, 3.4, 0, 6.3); c.set_source_rgba(1, 1, 1, .95); c.fill()
        c.new_path(); c.arc(ex + px - 3, ey + 4, 1.6, 0, 6.3); c.set_source_rgba(1, 1, 1, .6); c.fill()
        c.restore()
        lid = ey - ry + (1 - open_) * 4
        c.new_path(); c.move_to(ex - rx - 3, ey - ry * 0.2); c.curve_to(ex - rx * 0.5, lid - 7, ex + rx * 0.5, lid - 7, ex + rx + 3, ey - ry * 0.2); c.set_line_width(LW() * 1.5); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*hexc(OUT)); c.stroke()
        c.new_path(); c.move_to(ex - rx * .7, ey + ry + 6); c.curve_to(ex - rx * .3, ey + ry + 9, ex + rx * .3, ey + ry + 9, ex + rx * .7, ey + ry + 6); c.set_line_width(2.6); c.set_source_rgba(*hexc(OUT, .5)); c.stroke()
        inner_y = -50 - 12 * fear + 4 * conf + 10 * P['sad']; outer_y = lerp(-56, -66, conf) + 8 * fear - 8 * P['sad']
        sx = (1 - 0.3 * far)
        c.new_path(); c.move_to(sd_ * 12, inner_y - 2 * (1 - fear)); c.curve_to(sd_ * 30 * sx, lerp(inner_y, outer_y, .5) - 6, sd_ * 50 * sx, outer_y - 4, sd_ * 64 * sx, outer_y + lerp(2, 10, fear))
        c.set_line_width(13); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*hexc(OUT)); c.stroke()
    # mũi (dài ra hướng yaw)
    c.new_path(); c.move_to(0, -6); c.curve_to(11 + Y * 14, 18, 11 + Y * 14, 30, -2 + Y * 6, 34); c.set_line_width(LW()); c.set_source_rgba(*hexc(OUT, .75)); c.stroke()
    ell(c, 8 + Y * 12, 28, 7, 7, hexc("#e8b080", .5))
    my = 62
    if P['mopen'] > 0.05:
        w = lerp(22, 17, fear); hh = lerp(2, 18, P['mopen'])
        c.save(); c.translate(0, my + 4); c.scale(1, hh / w); c.arc(0, 0, w, 0, 6.3); c.restore(); c.set_source_rgba(*hexc("#3a0e10")); c.fill_preserve(); c.set_line_width(LW()); c.set_source_rgba(*hexc(OUT)); c.stroke()
    elif up > 0.6:
        c.new_path(); c.arc(8, my, 9, 0, 6.3); c.set_source_rgba(*hexc("#3a0e10")); c.fill_preserve(); c.set_line_width(LW()); c.set_source_rgba(*hexc(OUT)); c.stroke()
    else:
        sm_ = P['smile']
        mp = ((-28, my + 4 * P['sad']), (-10, my + 8 + 10 * sm_ - 10 * P['sad']), (14, my + 4 + 8 * sm_ - 10 * P['sad']), (34, my - 6 - 10 * sm_ + 6 * P['sad'] + 8 * P['sad']))
        c.move_to(*mp[0]); c.curve_to(*mp[1], *mp[2], *mp[3]); c.set_line_width(15); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*hexc("#c98468", .85)); c.stroke()
        c.move_to(*mp[0]); c.curve_to(*mp[1], *mp[2], *mp[3]); c.set_line_width(6); c.set_source_rgba(*hexc(OUT)); c.stroke()
    c.restore()
    if P['sweat'] > 0.1:
        c.new_path(); c.save(); c.translate(100, -60 + ((t * 1.0) * 40) % 90); c.move_to(0, -14); c.curve_to(10, 2, 9, 12, 0, 12); c.curve_to(-9, 12, -10, 2, 0, -14); c.restore()
        c.set_source_rgba(*hexc("#bfe3f0", .85 * P['sweat'])); c.fill()
    c.restore()   # đầu
    if P['front']: draw_arms_flute()
    c.restore()   # thân trên
    c.restore()   # tuyệt đối
