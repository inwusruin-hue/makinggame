"""Procedural ground textures (one per zone theme) for the castle-defense map. Run: python3 art/gen_ground.py
Writes game/art/ground_<n>.jpg at 1280x720 (drawn 2x over the 2560x1440 world with linear filtering)."""
import os
import numpy as np
from PIL import Image, ImageFilter

W, H = 1280, 720
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'art')
rng = np.random.default_rng(7)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

def noise(cell, seed=0):
    r = np.random.default_rng(seed + cell * 7)
    a = r.random((H // cell + 3, W // cell + 3)).astype(np.float32)
    im = Image.fromarray((a * 255).astype(np.uint8)).resize((W + cell * 3, H + cell * 3), Image.BICUBIC)
    return np.asarray(im)[:H, :W].astype(np.float32) / 255.0

def fbm(seed=0, cells=(160, 80, 40, 20, 10), w=(1.0, 0.6, 0.35, 0.2, 0.12)):
    s = sum(noise(c, seed) * k for c, k in zip(cells, w))
    s = s / sum(w)
    return (s - s.min()) / (s.max() - s.min())

def voronoi(cell, seed=1, jitter=0.78):
    r = np.random.default_rng(seed)
    gx, gy = W // cell + 3, H // cell + 3
    sx = (np.arange(gx)[None, :] + 0.5 + (r.random((gy, gx)) - 0.5) * jitter) * cell
    sy = (np.arange(gy)[:, None] + 0.5 + (r.random((gy, gx)) - 0.5) * jitter) * cell
    cx = (xx // cell).astype(int) + 1
    cy = (yy // cell).astype(int) + 1
    d1 = np.full((H, W), 1e9, np.float32); d2 = d1.copy(); ids = np.zeros((H, W), np.int32)
    sxx = np.zeros((H, W), np.float32); syy = sxx.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            px = sx[cy + dy, cx + dx]; py = sy[cy + dy, cx + dx]
            d = np.hypot(xx - (px - cell), yy - (py - cell))
            m1 = d < d1
            d2 = np.where(m1, d1, np.minimum(d2, d))
            ids = np.where(m1, (cy + dy) * 997 + (cx + dx), ids)
            sxx = np.where(m1, px - cell, sxx); syy = np.where(m1, py - cell, syy)
            d1 = np.where(m1, d, d1)
    return d1, d2, ids, sxx, syy

def smooth(a, lo, hi):
    t = np.clip((a - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)

def hash01(ids, seed=0):
    return ((ids * 2654435761 + seed * 40503) % 1000003) / 1000003.0

def col(c): return np.array(c, np.float32)[None, None, :]

THEMES = [
    dict(base=(0.17, 0.18, 0.22), var=0.05, edge=(0.05, 0.055, 0.07), accent=(0.13, 0.30, 0.14), acc_amt=0.30, road=(0.30, 0.31, 0.37), plaza=(0.33, 0.35, 0.42), wall=(0.11, 0.10, 0.12), light=(1.0, 0.82, 0.55), glow=None),
    dict(base=(0.11, 0.16, 0.12), var=0.05, edge=(0.03, 0.05, 0.035), accent=(0.14, 0.34, 0.14), acc_amt=0.85, road=(0.24, 0.27, 0.22), plaza=(0.26, 0.31, 0.25), wall=(0.09, 0.08, 0.06), light=(0.8, 1.0, 0.6), glow=None),
    dict(base=(0.40, 0.32, 0.20), var=0.05, edge=(0.2, 0.15, 0.09), accent=(0.55, 0.46, 0.28), acc_amt=0.5, road=(0.52, 0.44, 0.30), plaza=(0.56, 0.48, 0.34), wall=(0.28, 0.2, 0.12), light=(1.0, 0.85, 0.55), glow=None),
    dict(base=(0.20, 0.28, 0.36), var=0.05, edge=(0.08, 0.12, 0.18), accent=(0.85, 0.95, 1.0), acc_amt=0.55, road=(0.34, 0.45, 0.55), plaza=(0.38, 0.50, 0.60), wall=(0.16, 0.22, 0.3), light=(0.8, 0.92, 1.0), glow=None),
    dict(base=(0.13, 0.08, 0.08), var=0.04, edge=(0.03, 0.02, 0.02), accent=(0.9, 0.3, 0.05), acc_amt=0.0, road=(0.22, 0.12, 0.11), plaza=(0.27, 0.14, 0.13), wall=(0.10, 0.05, 0.05), light=(1.0, 0.55, 0.3), glow=(1.0, 0.38, 0.08)),
]

def make(ti):
    T = THEMES[ti]
    base = col(T['base']); edgec = col(T['edge'])
    d1, d2, ids, sx, sy = voronoi(88 if ti != 2 else 130, seed=11 + ti)
    edge = d2 - d1
    tone = hash01(ids, ti)
    big = fbm(ti)
    mid = fbm(ti + 20, cells=(60, 30, 15), w=(1.0, 0.6, 0.3))
    fine = noise(3, ti) * 0.5 + noise(2, ti + 5) * 0.5
    # flagstone body: per-stone tone, light from the top-left, soft bevel
    shade = ((xx - sx) * -0.55 + (yy - sy) * -0.8) / 60.0
    stone = base * (0.78 + 0.35 * tone[..., None] + T['var'] * 8 * (big[..., None] - 0.5))
    stone = stone * (1.0 + 0.10 * np.clip(shade, -1, 1)[..., None]) * (0.93 + 0.14 * mid[..., None]) * (0.96 + 0.08 * fine[..., None])
    bev = smooth(edge, 0.0, 6.0)[..., None]
    hi = smooth(edge, 3.0, 9.0) * (1.0 - smooth(edge, 9.0, 14.0))
    stone = stone * (0.55 + 0.45 * bev) + (hi * np.clip(shade, 0, 1) * 0.07)[..., None]
    mortar = smooth(edge, 0.0, 2.2)[..., None]
    img = edgec * (1 - mortar) + stone * mortar
    # cracks
    crack = noise(18, 40 + ti)
    cm = (np.abs(crack - 0.5) < 0.012) & (hash01(ids, 3) > 0.55)
    img = np.where(cm[..., None], img * 0.55, img)
    # theme accent
    acc = col(T['accent'])
    if ti == 0 or ti == 1:  # moss creeping in from the joints and patches
        m = smooth(big * 0.6 + (1.0 - smooth(edge, 0, 18)) * 0.5 + mid * 0.2, 0.75 - T['acc_amt'] * 0.25, 1.05)[..., None]
        grass = acc * (0.7 + 0.6 * fine[..., None]) * (0.7 + 0.5 * mid[..., None])
        img = img * (1 - m * 0.85) + grass * m * 0.85
    elif ti == 2:  # wind-blown sand drifts
        r = np.sin((xx * 0.012 + yy * 0.02) + big * 9.0) * 0.5 + 0.5
        m = smooth(big, 0.45, 0.8)[..., None]
        img = img * (1 - m * 0.55) + (acc * (0.85 + 0.25 * r[..., None])) * m * 0.55
    elif ti == 3:  # frost + glossy streaks
        m = smooth(big * 0.7 + (1 - smooth(edge, 0, 22)) * 0.45, 0.6, 1.0)[..., None]
        img = img * (1 - m * 0.7) + acc * (0.8 + 0.3 * fine[..., None]) * m * 0.7
        gl = smooth(np.sin((xx - yy) * 0.03 + mid * 6) * 0.5 + 0.5, 0.86, 1.0)[..., None]
        img = img + gl * 0.06
    elif ti == 4:  # glowing magma in the joints and cracks
        gm = (1.0 - smooth(edge, 0.0, 7.0)) * (0.6 + 0.5 * mid) + cm * 0.6
        g = col(T['glow'])
        img = img + g * gm[..., None] * 0.75
        img = img + g * (smooth(big, 0.7, 1.0) * 0.12)[..., None]
    # cross road + plaza + outer wall
    cy0, cx0 = H / 2, W / 2
    road_h = (np.abs(yy - cy0) < 40)
    road_v = (np.abs(xx - cx0) < 40)
    road = (road_h | road_v)
    brick_w, brick_h = 22, 11
    row = (yy // brick_h).astype(int)
    bx = ((xx + (row % 2) * brick_w / 2) % brick_w)
    by = (yy % brick_h)
    bid = (((xx + (row % 2) * brick_w / 2) // brick_w).astype(int) * 31 + row * 17)
    mortar2 = ((bx < 1.2) | (by < 1.2)).astype(np.float32)
    rc = col(T['road']) * (0.86 + 0.28 * hash01(bid, 9)[..., None]) * (0.95 + 0.1 * fine[..., None])
    rc = rc * (1 - 0.45 * mortar2[..., None])
    rd = np.minimum(np.abs(yy - cy0) if True else 0, 1e9)
    dist_edge_h = 40 - np.abs(yy - cy0); dist_edge_v = 40 - np.abs(xx - cx0)
    de = np.where(road_h & road_v, np.maximum(dist_edge_h, dist_edge_v), np.where(road_h, dist_edge_h, dist_edge_v))
    ra = smooth(de, 0, 2.5)[..., None] * road[..., None]
    rc = rc * (0.7 + 0.3 * smooth(de, 0, 9)[..., None])  # soft curb shadow
    img = img * (1 - ra) + rc * ra
    # runic plaza
    pr = np.hypot(xx - cx0, yy - cy0)
    pm = smooth(165 - pr, 0, 2.5)[..., None]
    pt = col(T['plaza']) * (0.92 + 0.16 * fine[..., None]) * (0.96 + 0.08 * np.sin(pr * 0.5)[..., None] * 0.5 + 0.04)
    ring = ((np.abs(pr - 150) < 1.6) | (np.abs(pr - 118) < 1.0) | (np.abs(pr - 60) < 1.0)).astype(np.float32)
    pt = pt * (1 - ring[..., None] * 0.4) + col(T['light']) * ring[..., None] * 0.14
    pt = pt * (0.78 + 0.35 * smooth(160 - pr, 0, 160)[..., None])
    img = img * (1 - pm) + pt * pm
    # ambient occlusion along the outer wall + wall blocks
    dwall = np.minimum(np.minimum(xx, W - 1 - xx), np.minimum(yy, H - 1 - yy))
    ao = 0.55 + 0.45 * smooth(dwall, 32, 120)
    img = img * ao[..., None]
    wallm = (dwall < 32)
    wr = (np.minimum(yy, H - 1 - yy) < 32)
    wc = np.where(wr, xx, yy)
    wrow = (np.where(wr, 0, 1))
    blk = ((wc // 40).astype(int) * 13 + (np.minimum(yy, H - 1 - yy) // 16).astype(int) * 7 + (np.minimum(xx, W - 1 - xx) // 16).astype(int) * 5)
    wcol = col(T['wall']) * (0.8 + 0.4 * hash01(blk, 5)[..., None]) * (0.92 + 0.16 * fine[..., None])
    wedge = smooth(dwall, 28, 32)[..., None]
    wcol = wcol * (0.7 + 0.5 * smooth(dwall, 0, 28)[..., None])  # lit top edge
    img = np.where(wallm[..., None], wcol * (1 - 0.35 * wedge), img)
    # warm light pool around the keep + corner vignette
    lp = np.exp(-(pr / 360.0) ** 2)
    img = img * (0.88 + 0.22 * lp[..., None]) + col(T['light']) * (0.05 * lp)[..., None]
    vig = 1.0 - 0.28 * smooth(np.hypot((xx - cx0) / cx0, (yy - cy0) / cy0), 0.7, 1.5)
    img = img * vig[..., None]
    # film grain
    img = img * (0.985 + 0.03 * noise(1, ti + 9)[..., None])
    out = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    out = out.filter(ImageFilter.GaussianBlur(0.4))
    out.save(os.path.join(OUT, 'ground_%d.jpg' % ti), quality=84)
    print('ground', ti, os.path.getsize(os.path.join(OUT, 'ground_%d.jpg' % ti)))

for ti in range(5): make(ti)
