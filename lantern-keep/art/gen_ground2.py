"""Ground textures from the hand-painted stone image (concepts/ground_stone_ai.jpg), recoloured per zone,
with a painted road, plaza and wall border. Run: python3 art/gen_ground2.py -> game/art/ground_<n>.jpg (1600x900)."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

SRC = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/lantern-keep/concepts/ground_stone_ai.jpg'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'art')
W, H = 1600, 900
src = Image.open(SRC).convert('RGB').resize((W, H), Image.LANCZOS)
a = np.asarray(src).astype(np.float32) / 255.0
lum = (a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11)
lum = (lum - np.percentile(lum, 2)) / (np.percentile(lum, 98) - np.percentile(lum, 2))
lum = np.clip(lum, 0, 1)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

def smooth(v, lo, hi):
    t = np.clip((v - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)

def ramp(l, stops):
    xs = [s[0] for s in stops]
    out = np.zeros(l.shape + (3,), np.float32)
    for c in range(3):
        out[..., c] = np.interp(l, xs, [s[1][c] for s in stops])
    return out

def theme_img(ti):
    if ti == 0:
        return np.clip(a * 1.04, 0, 1)
    if ti == 1:  # forest: greener, mossier
        base = ramp(lum, [(0, (0.06, 0.12, 0.07)), (0.5, (0.22, 0.38, 0.17)), (1, (0.55, 0.72, 0.35))])
        m = np.clip((a[..., 1] - a[..., 0]) * 3.5, 0, 1)[..., None]  # keep original moss/flowers bright
        return np.clip(base * (1 - m * 0.4) + a * m * 0.4 + 0.0, 0, 1)
    if ti == 2:  # desert
        return ramp(lum, [(0, (0.22, 0.14, 0.08)), (0.5, (0.62, 0.46, 0.26)), (1, (0.95, 0.82, 0.55))])
    if ti == 3:  # frozen
        return ramp(lum, [(0, (0.10, 0.20, 0.34)), (0.5, (0.45, 0.65, 0.82)), (1, (0.93, 0.98, 1.0))])
    # lava: dark basalt, joints (dark lines) glow
    base = ramp(lum, [(0, (0.05, 0.02, 0.05)), (0.55, (0.20, 0.10, 0.17)), (1, (0.42, 0.24, 0.30))])
    glow = (1 - smooth(lum, 0.0, 0.28))[..., None]
    g = np.array([1.0, 0.42, 0.08], np.float32)[None, None, :]
    return np.clip(base + g * glow * 0.85, 0, 1)

TH = [
    dict(road=(0.78, 0.72, 0.62), plaza=(0.86, 0.84, 0.92), edge=(0.12, 0.10, 0.16), warm=(1.0, 0.85, 0.6)),
    dict(road=(0.66, 0.62, 0.44), plaza=(0.70, 0.78, 0.60), edge=(0.05, 0.10, 0.06), warm=(0.9, 1.0, 0.65)),
    dict(road=(0.92, 0.80, 0.58), plaza=(0.98, 0.88, 0.66), edge=(0.30, 0.18, 0.08), warm=(1.0, 0.85, 0.55)),
    dict(road=(0.82, 0.92, 1.0), plaza=(0.92, 0.97, 1.0), edge=(0.08, 0.16, 0.30), warm=(0.8, 0.92, 1.0)),
    dict(road=(0.40, 0.22, 0.26), plaza=(0.46, 0.26, 0.30), edge=(0.05, 0.02, 0.04), warm=(1.0, 0.55, 0.3)),
]

def make(ti):
    T = TH[ti]
    img = theme_img(ti)
    cx, cy = W / 2, H / 2
    rw = 44  # road half-width (zoom 1600/2560 = 0.625 -> 70px world)
    road_h = np.abs(yy - cy) < rw
    road_v = np.abs(xx - cx) < rw
    de = np.where(road_h & road_v, np.maximum(rw - np.abs(yy - cy), rw - np.abs(xx - cx)), np.where(road_h, rw - np.abs(yy - cy), rw - np.abs(xx - cx)))
    road = (road_h | road_v).astype(np.float32)
    # painted road: lightened stones with soft outline on both sides
    rc = img * 0.75 + np.array(T["road"], np.float32)[None, None, :] * (0.12 + 0.3 * lum[..., None])
    outline = (1 - smooth(np.abs(de - 2.0), 0, 2.5)) * road
    soft = smooth(de, 0, 3) * road
    img = img * (1 - soft[..., None] * 0.92) + rc * soft[..., None] * 0.92
    img = img * (1 - outline[..., None] * 0.65) + np.array(T['edge'], np.float32)[None, None, :] * outline[..., None] * 0.65
    # plaza disc
    pr = np.hypot(xx - cx, yy - cy)
    pm = smooth(206 - pr, 0, 3)
    pl = img * 0.7 + np.array(T["plaza"], np.float32)[None, None, :] * (0.15 + 0.3 * lum[..., None])
    img = img * (1 - pm[..., None] * 0.93) + pl * pm[..., None] * 0.93
    for r, w, k in [(204, 3.0, 0.55), (150, 2.0, 0.35), (92, 2.0, 0.3)]:
        ring = (1 - smooth(np.abs(pr - r), 0, w))
        img = img * (1 - ring[..., None] * k) + np.array(T['edge'], np.float32)[None, None, :] * ring[..., None] * k
    # painted wall band + ambient shadow
    dwall = np.minimum(np.minimum(xx, W - 1 - xx), np.minimum(yy, H - 1 - yy))
    wallw = 40
    blocks = (((xx // 54).astype(int) + (yy // 27).astype(int) * 3) % 7) / 7.0
    wcol = np.array(T['edge'], np.float32)[None, None, :] * 1.6 + 0.10 * blocks[..., None]
    mort = (((xx % 54) < 2) | ((yy % 27) < 2)) & (dwall < wallw)
    wcol = wcol * (1 - 0.4 * mort[..., None])
    wm = (dwall < wallw).astype(np.float32)
    img = img * (1 - wm[..., None]) + wcol * wm[..., None]
    ol = (1 - smooth(np.abs(dwall - wallw), 0, 2.5))
    img = img * (1 - ol[..., None] * 0.7) + np.array(T['edge'], np.float32)[None, None, :] * 0.4 * ol[..., None] * 0.7
    ao = 0.62 + 0.38 * smooth(dwall, wallw, wallw + 120)
    img = img * ao[..., None]
    # soft warm pool around the keep, gentle corner vignette
    lp = np.exp(-(pr / 420.0) ** 2)
    img = img * (0.94 + 0.10 * lp[..., None]) + np.array(T['warm'], np.float32)[None, None, :] * (0.035 * lp)[..., None]
    vg = 1.0 - 0.16 * smooth(np.hypot((xx - cx) / cx, (yy - cy) / cy), 0.8, 1.5)
    img = img * vg[..., None]
    out = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    p = os.path.join(OUT, 'ground_%d.jpg' % ti)
    out.save(p, quality=86)
    print('ground', ti, os.path.getsize(p))

for t in range(5): make(t)
