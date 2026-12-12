"""Cel-shaded whole-pose drawing helpers (PIL + numpy only).
Every shape: base fill + brush texture + group shadow (2 tones) + warm rim light + thick variable outline.
Coordinates are native px; the canvas is supersampled by SS and downsampled on save."""
import math, numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = (24, 11, 9)           # dark brown-black outline
LIGHT = np.array([1.0, 0.45]); LIGHT = LIGHT / np.hypot(*LIGHT)   # direction TOWARD the light (lava glow, right/below)

def chaikin(p, n):
    p = np.asarray(p, float)
    for _ in range(n):
        q = np.roll(p, -1, 0); p = np.stack([.75 * p + .25 * q, .25 * p + .75 * q], 1).reshape(-1, 2)
    return p

def smooth_open(p, n):
    p = np.asarray(p, float)
    for _ in range(n):
        q = p; m = np.empty((len(q) * 2 - 2, 2)); m[0::2] = .75 * q[:-1] + .25 * q[1:]; m[1::2] = .25 * q[:-1] + .75 * q[1:]
        p = np.vstack([q[:1], m, q[-1:]])
    return p

def capsule_pts(p0, r0, p1, r1, n=7):
    a = np.array(p0, float); b = np.array(p1, float); d = b - a; L = np.hypot(*d) + 1e-6; u = d / L; nn = np.array([-u[1], u[0]])
    pts = [a + nn * r0, b + nn * r1]
    pts += [b + (nn * math.cos(t) + u * math.sin(t)) * r1 for t in np.linspace(0, math.pi, n)[1:-1]]
    pts += [b - nn * r1, a - nn * r0]
    pts += [a - (nn * math.cos(t) + u * math.sin(t)) * r0 for t in np.linspace(0, math.pi, n)[1:-1]]
    return np.array(pts)

def ellipse_pts(c, rx, ry, rot=0, n=48):
    t = np.linspace(0, 2 * math.pi, n, endpoint=False)
    x = rx * np.cos(t); y = ry * np.sin(t); cr, sr = math.cos(rot), math.sin(rot)
    return np.stack([c[0] + x * cr - y * sr, c[1] + x * sr + y * cr], 1)

def star_pts(c, r, rot=0, n=5, inner=.45):
    out = []
    for i in range(n * 2):
        a = rot + i * math.pi / n - math.pi / 2; rr = r if i % 2 == 0 else r * inner
        out.append((c[0] + rr * math.cos(a), c[1] + rr * math.sin(a)))
    return np.array(out)

def vnoise(w, h, cx, cy, seed=0, octaves=1):
    rng = np.random.default_rng(seed); out = np.zeros((h, w), np.float32); amp = 1.; tot = 0.
    for o in range(octaves):
        ax = max(1, int(cx / 2 ** o)); ay = max(1, int(cy / 2 ** o)); gw, gh = w // ax + 3, h // ay + 3
        g = rng.random((gh, gw)).astype(np.float32)
        im = Image.fromarray(g, 'F').resize((gw * ax, gh * ay), Image.BICUBIC)
        out += np.asarray(im)[:h, :w] * amp; tot += amp; amp *= .5
    return out / tot

class Cel:
    def __init__(s, w, h, ss=2, seed=0):
        s.w, s.h, s.ss = w, h, ss; s.W, s.H = w * ss, h * ss
        s.rgb = np.zeros((s.H, s.W, 3), np.float32); s.a = np.zeros((s.H, s.W), np.float32)
        # brush texture: soft blotches + diagonal streaks, mean 0
        n1 = vnoise(s.W, s.H, 90 * ss // 2, 90 * ss // 2, seed + 1, 3)
        n2 = vnoise(s.W, s.H, 6 * ss, 70 * ss, seed + 2, 2)
        im = Image.fromarray(n2, 'F').rotate(28, resample=Image.BILINEAR)
        s.tex = ((n1 - .5) * .8 + (np.asarray(im) - .5) * .9).astype(np.float32)
        s.edgen = vnoise(s.W, s.H, 14 * ss, 14 * ss, seed + 3, 2)
        s.rng = np.random.default_rng(seed)

    # --- helpers
    def _prep(s, polys, smooth, rough=0.0):
        out = []
        for p in polys:
            p = np.asarray(p, float) * s.ss
            if smooth: p = chaikin(p, smooth)
            out.append(p)
        return out

    def _crop(s, polys, margin):
        allp = np.vstack(polys); m = margin * s.ss
        x0 = max(0, int(allp[:, 0].min() - m)); y0 = max(0, int(allp[:, 1].min() - m))
        x1 = min(s.W, int(allp[:, 0].max() + m) + 1); y1 = min(s.H, int(allp[:, 1].max() + m) + 1)
        return x0, y0, x1, y1

    def mask_of(s, polys, box):
        x0, y0, x1, y1 = box
        im = Image.new('L', (x1 - x0, y1 - y0), 0); d = ImageDraw.Draw(im)
        for p in polys: d.polygon([(a - x0, b - y0) for a, b in p], fill=255)
        return np.asarray(im)

    def shape(s, polys, col, smooth=2, shd=16, ow=3.2, shade=True, rim=True, rimcol=(255, 150, 70), shtint=(40, 0, 30),
              clip=None, lit=1.0, noout=False, hl=None):
        """polys: list of point arrays (union) or one array. col: base RGB. returns (box, bool mask)."""
        if isinstance(polys, np.ndarray) and polys.ndim == 2: polys = [polys]
        P = s._prep(polys, smooth); box = s._crop(P, shd * 3 + ow * 2 + 6); x0, y0, x1, y1 = box
        m8 = s.mask_of(P, box); mb = m8 > 127
        if clip is not None:
            cb, cm = clip; full = np.zeros((s.H, s.W), bool); full[cb[1]:cb[3], cb[0]:cb[2]] = cm
            mb &= full[y0:y1, x0:x1]; m8 = (mb * 255).astype(np.uint8)
        col = np.array(col, np.float32); sl = (slice(y0, y1), slice(x0, x1))
        tex = s.tex[sl][..., None]
        base = col[None, None, :] * (1 + .10 * tex)
        out = np.broadcast_to(base, (y1 - y0, x1 - x0, 3)).copy()
        mf = Image.fromarray(m8)
        if shade:
            d = shd * s.ss; en = s.edgen[sl]
            def shifted_in(dist):
                # float mask of (p - L*dist in m): shift mask along LIGHT
                v = LIGHT * dist
                im = mf.transform(mf.size, Image.AFFINE, (1, 0, -v[0], 0, 1, -v[1]), Image.BILINEAR)
                return np.asarray(im.filter(ImageFilter.GaussianBlur(1.2 * s.ss))).astype(np.float32) / 255
            tint = np.array(shtint, np.float32)
            for dist, k in ((d * 2.0, .72), (d * .95, .52)):
                sh = mb & ((shifted_in(dist) + (en - .5) * .9) < .5)
                dark = col * k + tint * (1 - k) * .55
                dark = dark[None, None, :] * (1 + .10 * tex)
                out = np.where(sh[..., None], dark, out)
        if rim:
            d = shd * .45 * s.ss; en = s.edgen[sl]
            v = -LIGHT * d
            im = mf.transform(mf.size, Image.AFFINE, (1, 0, -v[0], 0, 1, -v[1]), Image.BILINEAR)
            inn = np.asarray(im.filter(ImageFilter.GaussianBlur(.8 * s.ss))).astype(np.float32) / 255
            rm = mb & ((inn + (en - .5) * .7) < .5)
            rc = np.array(rimcol, np.float32) * lit
            mix = np.clip(out * .45 + rc[None, None, :] * .62, 0, 255)
            out = np.where(rm[..., None], mix, out)
        if hl is not None:   # list of (polys,col,alpha) soft cel highlights inside shape
            pass
        if not noout and ow > 0:
            sg = ow * s.ss / 2.05
            bl = np.asarray(mf.filter(ImageFilter.GaussianBlur(sg))).astype(np.float32) / 255
            thr = np.clip(.97 - .34 * (s.edgen[sl] - .35), .62, .985)         # thick-thin line
            edge = mb & (bl < thr)
            out = np.where(edge[..., None], np.array(OUT, np.float32)[None, None, :] * (1 + .25 * tex), out)
        # write
        reg = s.rgb[sl]; reg[mb] = out[mb]; s.a[sl][mb] = 1.0
        return (box, mb)

    def stroke(s, pts, w0, w1, col, smooth=3, clip=None, alpha=1.0):
        """tapered brush stroke along a polyline (native px)."""
        p = smooth_open(np.asarray(pts, float) * s.ss, smooth) if smooth else np.asarray(pts, float) * s.ss
        box = s._crop([p], max(w0, w1) + 4); x0, y0, x1, y1 = box
        im = Image.new('L', (x1 - x0, y1 - y0), 0); d = ImageDraw.Draw(im)
        # dense resample so the brush has no beads
        seg = np.hypot(*(p[1:] - p[:-1]).T); cum = np.concatenate([[0], np.cumsum(seg)]); tot = max(cum[-1], 1e-6); k = max(2, int(tot / (0.8 * s.ss)))
        u = np.linspace(0, tot, k); p = np.stack([np.interp(u, cum, p[:, 0]), np.interp(u, cum, p[:, 1])], 1)
        n = len(p)
        for i, q in enumerate(p):
            r = (w0 + (w1 - w0) * i / max(1, n - 1)) * s.ss / 2
            d.ellipse([q[0] - x0 - r, q[1] - y0 - r, q[0] - x0 + r, q[1] - y0 + r], fill=255)
        mb = np.asarray(im) > 127
        if clip is not None:
            cb, cm = clip; full = np.zeros((s.H, s.W), bool); full[cb[1]:cb[3], cb[0]:cb[2]] = cm; mb &= full[y0:y1, x0:x1]
        sl = (slice(y0, y1), slice(x0, x1)); c = np.array(col, np.float32)
        reg = s.rgb[sl]
        if alpha >= 1: reg[mb] = c * (1 + .08 * s.tex[sl][mb][:, None])
        else: reg[mb] = reg[mb] * (1 - alpha) + c * alpha
        if alpha >= 1: s.a[sl][mb] = 1.0

    def glow(s, c, r, col, k=1.0):
        """additive soft radial glow (does not touch alpha)."""
        c = np.array(c, float) * s.ss; R = r * s.ss
        x0 = max(0, int(c[0] - R)); x1 = min(s.W, int(c[0] + R)); y0 = max(0, int(c[1] - R)); y1 = min(s.H, int(c[1] + R))
        yy, xx = np.mgrid[y0:y1, x0:x1]; d = np.hypot(xx - c[0], yy - c[1]) / R
        g = np.clip(1 - d, 0, 1) ** 2.2 * k
        s.rgb[y0:y1, x0:x1] = np.clip(s.rgb[y0:y1, x0:x1] + g[..., None] * np.array(col, np.float32), 0, 255)

    def save(s, path, trim=False):
        rgb = np.clip(s.rgb, 0, 255).astype(np.uint8); a = (np.clip(s.a, 0, 1) * 255).astype(np.uint8)
        im = Image.fromarray(np.dstack([rgb, a]), 'RGBA').convert('RGBa')
        im = im.resize((s.w, s.h), Image.LANCZOS).convert('RGBA'); im.save(path); return im
