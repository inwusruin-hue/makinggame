"""Hand-authored procedural pixel art for SIEGE (dark-fantasy palette). Output: game/art/*.png
Run: python3 art/gen_sprites.py   (original art, no third-party assets)"""
import math, os
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', 'game', 'art')
OL = (0x14, 0x0e, 0x1c, 255)

def H(s):
    s = s.lstrip('#'); return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)

def ramp(*c): return [H(x) for x in c]

SKIN = ramp('8a5a44', 'c98f6a', 'e8b48a', 'f6d2ae')
ROBE = ramp('6b2a12', 'b4501c', 'e67a26', 'ffb04e')
TRIM = ramp('2a0c14', '5c1424', '8c2434', 'c04a44')
WRAP = ramp('7a6a58', 'b8a88c', 'dccfae', 'f6ecd2')
PANT = ramp('2a1c18', '4a3226', '6a4a38', '8a6850')
HAIR = ramp('08060c', '14121e', '24223a', '3a3858')

class Spr:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        s.px = s.im.load()
    def put(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < s.w and 0 <= y < s.h: s.px[x, y] = c
    def ell(s, cx, cy, rx, ry, rp, light=(-0.5, -0.8)):
        for y in range(int(cy - ry - 1), int(cy + ry + 2)):
            for x in range(int(cx - rx - 1), int(cx + rx + 2)):
                u = (x + 0.5 - cx) / rx; v = (y + 0.5 - cy) / ry
                if u * u + v * v <= 1.0:
                    l = -(u * light[0] * -1 + v * light[1] * -1) * -1
                    l = -(u * 0.5 + v * 0.8)
                    r2 = u * u + v * v
                    i = 3 if l > 0.55 else 2 if l > 0.05 else 1 if l > -0.5 else 0
                    if r2 > 0.8 and l < 0: i = 0
                    s.put(x, y, rp[i])
    def rect(s, x0, y0, x1, y1, rp):
        w = max(x1 - x0, 1); h = max(y1 - y0, 1)
        for y in range(int(y0), int(y1)):
            for x in range(int(x0), int(x1)):
                u = ((x + 0.5 - x0) / w) * 2 - 1; v = ((y + 0.5 - y0) / h) * 2 - 1
                l = -(u * 0.5 + v * 0.8)
                i = 3 if l > 0.7 else 2 if l > 0.1 else 1 if l > -0.55 else 0
                s.put(x, y, rp[i])
    def limb(s, x0, y0, x1, y1, r, rp):
        n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
        def stamp(ox, oy, rad, col):
            for k in range(n + 1):
                t = k / n; cx = x0 + (x1 - x0) * t + ox; cy = y0 + (y1 - y0) * t + oy
                for yy in range(int(cy - rad - 1), int(cy + rad + 2)):
                    for xx in range(int(cx - rad - 1), int(cx + rad + 2)):
                        if (xx + 0.5 - cx) ** 2 + (yy + 0.5 - cy) ** 2 <= rad * rad: s.put(xx, yy, col)
        stamp(0.7, 0.8, r, rp[0]); stamp(0, 0, r - 0.2, rp[1]); stamp(-0.5, -0.6, max(r - 1.0, 0.6), rp[2])
    def poly(s, pts, rp):
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
        def inside(px, py):
            c = False; j = len(pts) - 1
            for i in range(len(pts)):
                xi, yi = pts[i]; xj, yj = pts[j]
                if ((yi > py) != (yj > py)) and (px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi): c = not c
                j = i
            return c
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1):
                if inside(x + 0.5, y + 0.5):
                    u = ((x + 0.5 - x0) / max(x1 - x0, 1)) * 2 - 1; v = ((y + 0.5 - y0) / max(y1 - y0, 1)) * 2 - 1
                    l = -(u * 0.5 + v * 0.8)
                    s.put(x, y, rp[3 if l > 0.7 else 2 if l > 0.1 else 1 if l > -0.55 else 0])
    def outline(s, col=OL):
        src = s.im.copy(); sp = src.load()
        for y in range(s.h):
            for x in range(s.w):
                if sp[x, y][3] == 0:
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < s.w and 0 <= ny < s.h and sp[nx, ny][3] > 0 and sp[nx, ny] != col:
                            s.px[x, y] = col; break

def monk(f):
    """f: (name, bob, backleg(dx,lift), frontleg(dx,lift), backhand(x,y), fronthand(x,y), lean, burst)"""
    bob, bl, fl, bh, fh, lean, burst, tail = f
    s = Spr(32, 32)
    gy = 29
    by = bob
    cx = 15 + lean
    # headband tails (behind)
    s.poly([(cx - 4, 7 + by), (cx - 10, 8 + by + tail), (cx - 12, 11 + by + tail * 1.5), (cx - 9, 10 + by + tail), (cx - 4, 9 + by)], TRIM)
    # back arm (darker, far side)
    sx, sy = cx - 4, 15 + by
    ex = (sx + bh[0]) / 2 - 1; ey = (sy + bh[1]) / 2 + 1.5
    s.limb(sx, sy, ex, ey, 2.0, ROBE); s.limb(ex, ey, bh[0], bh[1], 1.9, WRAP)
    s.ell(bh[0], bh[1], 2.4, 2.4, WRAP); s.put(bh[0] + 1, bh[1] - 1, SKIN[2])
    # back leg
    bx = cx - 3 + bl[0]
    s.rect(bx - 2, 23 + by, bx + 2, gy - 1 - bl[1], PANT)
    s.rect(bx - 2, gy - 3 - bl[1], bx + 2.5, gy - bl[1] + 0.5, WRAP)
    # torso
    s.poly([(cx - 5, 13 + by), (cx + 5, 13 + by), (cx + 5.5, 23 + by), (cx - 5.5, 23 + by)], ROBE)
    # open chest (skin V) + collar
    s.poly([(cx - 1.5, 13 + by), (cx + 2.5, 13 + by), (cx + 1, 19 + by)], SKIN)
    s.put(cx - 1, 13 + by, ROBE[0]); s.put(cx + 2, 13 + by, ROBE[0])
    # belt
    s.rect(cx - 5.5, 20 + by, cx + 5.5, 22 + by, TRIM)
    s.rect(cx - 1, 20 + by, cx + 1.5, 23 + by, TRIM)
    # head
    hx = cx + 1
    s.ell(hx, 8.5 + by, 4.6, 4.9, SKIN)
    s.poly([(hx - 5, 6 + by), (hx + 5, 6 + by), (hx + 4, 3.5 + by), (hx - 1, 3 + by), (hx - 4, 4 + by)], HAIR)  # hair cap
    s.rect(hx - 5, 6.5 + by, hx + 5.2, 8.5 + by, TRIM)  # headband
    s.put(hx + 2, 7 + by, TRIM[3])
    s.put(hx + 2, 10 + by, H('fff4e0')); s.put(hx + 3, 10 + by, H('1a1020'))  # eye
    s.put(hx + 1, 9 + by, SKIN[0])
    # front leg
    fx = cx + 3 + fl[0]
    s.rect(fx - 2, 23 + by, fx + 2, gy - 1 - fl[1], PANT)
    s.rect(fx - 2, gy - 3 - fl[1], fx + 3, gy - fl[1] + 0.5, WRAP)
    # front arm
    sx2, sy2 = cx + 4, 15 + by
    ex2 = (sx2 + fh[0]) / 2 - 0.5; ey2 = (sy2 + fh[1]) / 2 + 1.5
    s.limb(sx2, sy2, ex2, ey2, 2.2, ROBE); s.limb(ex2, ey2, fh[0], fh[1], 2.0, WRAP)
    s.ell(fh[0], fh[1], 2.7, 2.7, WRAP); s.put(fh[0] + 1, fh[1], SKIN[3]); s.put(fh[0] + 1, fh[1] - 1, SKIN[2])
    s.outline()
    if burst:
        for (dx, dy) in ((3, 0), (4, -3), (4, 3), (2, -5), (2, 5), (5, 0)):
            s.put(fh[0] + dx, fh[1] + dy, H('fff2b0'))
        s.put(fh[0] + 3, fh[1] - 1, H('ffffff')); s.put(fh[0] + 3, fh[1] + 1, H('ffd060'))
    return s

# frame params: bob, backleg, frontleg, backhand, fronthand, lean, burst, tail
MONK_FRAMES = [
    (0, (0, 0), (0, 0), (20, 19), (23, 17), 0, False, 0),      # idle0 guard
    (-1, (0, 0), (0, 0), (20, 18), (23, 16), 0, False, 1),     # idle1
    (0, (-3, 0), (3, 0), (21, 19), (21, 18), 0, False, 1),     # walk0 contact
    (-1, (0, 1), (0, 0), (20, 18), (23, 17), 0, False, 2),     # walk1 pass
    (0, (3, 0), (-3, 0), (23, 18), (21, 19), 0, False, 1),     # walk2 contact
    (-1, (0, 0), (0, 1), (20, 18), (23, 17), 0, False, 0),     # walk3 pass
    (0, (-1, 0), (1, 0), (23, 17), (14, 18), -1, False, 2),    # atk0 windup
    (0, (-3, 0), (4, 0), (19, 18), (30, 15), 2, True, -2),     # atk1 strike
    (0, (-2, 0), (2, 0), (22, 17), (25, 16), 1, False, 1),     # atk2 recover
]

def slime(rx, ry, cy, eye_dy=0, squish=0):
    s = Spr(32, 32)
    G = ramp('15472f', '2a8a46', '58c45e', 'b4f490')
    s.ell(16, cy, rx, ry, G)
    s.ell(16, cy + ry * 0.35, rx * 0.62, ry * 0.4, ramp('104028', '1f7a3c', '2a8a46', '3a9a52'))  # darker core
    # rim light on top-left
    s.ell(10.5, cy - ry * 0.45, 2.6, 1.6, ramp('d8ffc0', 'e8ffd8', 'f4ffe8', 'ffffff'))
    s.put(8, cy - ry * 0.2, H('ffffff'))
    # bubbles
    s.put(21, cy + 1, H('8ce090')); s.put(22, cy + 2, H('8ce090')); s.put(19, cy + ry * 0.55, H('6ccc78'))
    # eyes
    ey = cy - 1 + eye_dy
    for ex in (12.5, 19.5):
        s.ell(ex, ey, 2.2, 2.8, ramp('9a9aa8', 'd8d8e8', 'f4f4ff', 'ffffff'))
        s.put(ex + 0.5, ey + 0.5, H('0c0814')); s.put(ex + 0.5, ey + 1.5, H('0c0814')); s.put(ex - 0.5, ey - 0.5, H('ffffff'))
    # mouth
    for mx in (14, 15, 16, 17, 18): s.put(mx, ey + 4.5, H('0d3a22'))
    s.put(13, ey + 4, H('0d3a22')); s.put(19, ey + 4, H('0d3a22'))
    s.outline(H('0b2416'))
    return s

def ogre(step):
    s = Spr(48, 48)
    SK = ramp('243416', '46602a', '78983e', 'b0cc66')
    BR = ramp('1e1208', '3e2a14', '5e4222', '7e5a32')
    WD = ramp('2a1a0e', '4a3018', '6a4a26', '8a643a')
    by = 0 if step == 0 else -1
    lx = -2 if step == 0 else 2
    # back arm
    s.limb(14, 22 + by, 10, 33 + by, 3.2, SK); s.ell(10, 34 + by, 3.4, 3.4, SK)
    # legs
    s.rect(15 + lx, 36, 22 + lx, 45 - (1 if step == 1 else 0), BR); s.rect(14 + lx, 43 - (1 if step == 1 else 0), 23 + lx, 46 - (1 if step == 1 else 0), ramp('1a1008', '2a1c10', '3a2a18', '4a3822'))
    s.rect(26 - lx, 36, 33 - lx, 45 - (1 if step == 0 else 0), BR); s.rect(25 - lx, 43 - (1 if step == 0 else 0), 34 - lx, 46 - (1 if step == 0 else 0), ramp('1a1008', '2a1c10', '3a2a18', '4a3822'))
    # torso
    s.ell(24, 26 + by, 12.5, 11.5, SK)
    s.ell(25, 29 + by, 7.5, 6.5, ramp('4e6a2e', '7a9a40', '9ab850', 'bcd870'))  # belly
    # belt + loincloth
    s.rect(12, 33 + by, 37, 37 + by, BR)
    s.rect(21, 33 + by, 28, 41 + by, ramp('4a1818', '7a2a24', '9a3a30', 'ba4c40'))
    s.put(24, 35 + by, H('d8b040')); s.put(25, 35 + by, H('f0d060'))
    # head
    s.ell(25, 12 + by, 8, 7.5, SK)
    s.rect(20, 14 + by, 31, 19 + by, SK)  # jaw
    s.poly([(19, 8 + by), (31, 8 + by), (30, 5 + by), (22, 4 + by)], ramp('0c0a08', '1a1612', '2a241c', '3a3228'))  # hair
    # brow + eyes
    s.rect(21, 9 + by, 31, 11 + by, ramp('0c0a08', '1c1610', '2c241a', '3a3022'))
    s.put(23, 11 + by, H('ffd030')); s.put(24, 11 + by, H('ffe870')); s.put(28, 11 + by, H('ffd030')); s.put(29, 11 + by, H('ffe870'))
    s.put(24, 12 + by, H('1a1008')); s.put(29, 12 + by, H('1a1008'))
    # mouth + tusks
    for mx in range(22, 30): s.put(mx, 17 + by, H('1a0c0c'))
    s.poly([(22, 17 + by), (24, 17 + by), (23, 13 + by + 2)], ramp('a89c80', 'd8ccb0', 'f0e8d0', 'ffffff'))
    s.poly([(28, 17 + by), (30, 17 + by), (29, 15 + by)], ramp('a89c80', 'd8ccb0', 'f0e8d0', 'ffffff'))
    # ear
    s.poly([(17, 11 + by), (13, 9 + by), (17, 15 + by)], SK)
    # front arm + club
    s.limb(35, 21 + by, 39, 31 + by, 3.4, SK); s.ell(39, 32 + by, 3.6, 3.6, SK)
    cs = -1 if step == 0 else 1
    s.limb(39, 31 + by, 42 + cs, 8 + by, 2.6, WD)
    s.ell(42 + cs, 6 + by, 4.4, 5.6, WD)
    for sx, sy in ((38 + cs, 3), (45 + cs, 4), (40 + cs, 9), (45 + cs, 9), (42 + cs, 1)):
        s.put(sx, sy + by, H('9ca0b0')); s.put(sx + (1 if sx > 41 else -1), sy + by, H('c8ccd8'))
    s.outline()
    return s

def main():
    os.makedirs(OUT, exist_ok=True)
    frames = [monk(f) for f in MONK_FRAMES]
    sheet = Image.new('RGBA', (32 * len(frames), 32), (0, 0, 0, 0))
    for i, fr in enumerate(frames): sheet.paste(fr.im, (32 * i, 0))
    sheet.save(os.path.join(OUT, 'monk.png'))
    sl = [slime(11.5, 7.2, 21.5), slime(9.5, 9.0, 20.0, -1)]
    sh = Image.new('RGBA', (64, 32), (0, 0, 0, 0))
    for i, fr in enumerate(sl): sh.paste(fr.im, (32 * i, 0))
    sh.save(os.path.join(OUT, 'slime.png'))
    og = [ogre(0), ogre(1)]
    sh = Image.new('RGBA', (96, 48), (0, 0, 0, 0))
    for i, fr in enumerate(og): sh.paste(fr.im, (48 * i, 0))
    sh.save(os.path.join(OUT, 'ogre.png'))
    # preview sheet (x8, dark bg) for review
    prev = Image.new('RGBA', (32 * 9 * 4 + 20, 32 * 4 + 48 * 4 + 20), (28, 26, 36, 255))
    prev.alpha_composite(Image.open(os.path.join(OUT, 'monk.png')).resize((32 * 9 * 4, 128), Image.NEAREST), (10, 5))
    prev.alpha_composite(Image.open(os.path.join(OUT, 'slime.png')).resize((256, 128), Image.NEAREST), (10, 140))
    prev.alpha_composite(Image.open(os.path.join(OUT, 'ogre.png')).resize((384, 192), Image.NEAREST), (300, 140))
    prev.save('/tmp/sprite_preview.png')

if __name__ == '__main__':
    main()
