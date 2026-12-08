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

STEEL = ramp('2a3244', '566a88', '8ca2c4', 'd0e2f6')
GOLD = ramp('5a3c10', 'a87820', 'e0b040', 'fff0a0')
REDC = ramp('3a0a12', '7a1822', 'b02c34', 'e0505a')
GREEN = ramp('10241a', '24442c', '3a6a48', '5c9870')
LEAT = ramp('2a1a10', '4a3018', '6a4a2a', '8a6a42')
WHITE = ramp('8c92aa', 'c8cce2', 'eef0ff', 'ffffff')
PURP = ramp('241440', '44287a', '6a44b4', '9a78e0')
BLOND = ramp('7a5a14', 'b88a24', 'e0b840', 'fff0a0')
GREY = ramp('50505c', '8c8c9c', 'c4c4d4', 'f0f0fa')
BROWN = ramp('1c1008', '3a2412', '5a3a1e', '7a5230')
EPIC = ramp('2a1050', '5a2aa0', '9050e0', 'd8a0ff')
GLOW = ramp('1a3050', '2a70a0', '50b4e8', 'b0f0ff')

STYLES = {
    'monk':    dict(torso=ROBE, trim=TRIM, pants=PANT, hair=HAIR, hands=WRAP, guard=True, robe_len=0),
    'knight':  dict(torso=STEEL, trim=GOLD, pants=ramp('1a2030', '343c52', '4c566e', '68748e'), hair=BROWN, hands=STEEL, guard=False, robe_len=0),
    'ranger':  dict(torso=GREEN, trim=LEAT, pants=BROWN, hair=ramp('0c0c10', '181820', '282834', '383848'), hands=LEAT, guard=False, robe_len=0),
    'cleric':  dict(torso=WHITE, trim=GOLD, pants=WHITE, hair=BLOND, hands=WHITE, guard=False, robe_len=5),
    'wizard':  dict(torso=PURP, trim=GOLD, pants=PURP, hair=GREY, hands=PURP, guard=False, robe_len=5),
}

# frame params: bob, backleg, frontleg, backhand, fronthand, lean, burst, tail
GUARD_FRAMES = [
    (0, (0, 0), (0, 0), (20, 19), (23, 17), 0, False, 0),
    (-1, (0, 0), (0, 0), (20, 18), (23, 16), 0, False, 1),
    (0, (-3, 0), (3, 0), (21, 19), (21, 18), 0, False, 1),
    (-1, (0, 1), (0, 0), (20, 18), (23, 17), 0, False, 2),
    (0, (3, 0), (-3, 0), (23, 18), (21, 19), 0, False, 1),
    (-1, (0, 0), (0, 1), (20, 18), (23, 17), 0, False, 0),
    (0, (-1, 0), (1, 0), (23, 17), (14, 18), -1, False, 2),
    (0, (-3, 0), (4, 0), (19, 18), (30, 15), 2, True, -2),
    (0, (-2, 0), (2, 0), (22, 17), (25, 16), 1, False, 1),
]
FREE_FRAMES = [
    (0, (0, 0), (0, 0), (11, 22), (20, 22), 0, False, 0),
    (-1, (0, 0), (0, 0), (11, 21), (20, 21), 0, False, 1),
    (0, (-3, 0), (3, 0), (14, 22), (17, 22), 0, False, 1),
    (-1, (0, 1), (0, 0), (12, 21), (19, 21), 0, False, 2),
    (0, (3, 0), (-3, 0), (17, 22), (14, 22), 0, False, 1),
    (-1, (0, 0), (0, 1), (12, 21), (19, 21), 0, False, 0),
    (0, (-1, 0), (1, 0), (12, 20), (13, 17), -1, False, 2),
    (0, (-3, 0), (4, 0), (11, 21), (27, 17), 2, False, -2),
    (0, (-2, 0), (2, 0), (12, 21), (23, 20), 1, False, 1),
]

def humanoid(cls, f, show_body=True, gear=None):
    """Draw one frame. show_body False => only gear overlay layers (for equipment sheets).
    gear: dict slot->tier (1 rare, 2 epic) drawn on top / behind body."""
    st = STYLES[cls]
    gear = gear or {}
    bob, bl, fl, bh, fh, lean, burst, tail = f
    s = Spr(32, 32)
    gy = 29; by = bob; cx = 15 + lean; hx = cx + 1
    T = st['torso']; R = st['robe_len']
    def body(): return show_body
    # ---- cape (behind everything) ----
    if gear.get('cape'):
        tier = gear['cape']; cr = EPIC if tier == 2 else REDC
        sway = tail * 1.2
        s.poly([(cx - 4, 14 + by), (cx + 1, 14 + by), (cx - 1, 27 + by), (cx - 8 - sway, 28 + by)], cr)
        s.poly([(cx - 4, 14 + by), (cx - 7, 15 + by), (cx - 11 - sway, 27 + by), (cx - 8 - sway, 28 + by)], GOLD if tier == 2 else cr)
    if cls == 'monk' and body():
        s.poly([(cx - 4, 7 + by), (cx - 10, 8 + by + tail), (cx - 12, 11 + by + tail * 1.5), (cx - 9, 10 + by + tail), (cx - 4, 9 + by)], TRIM)
    if cls == 'ranger' and body():   # quiver behind back
        s.poly([(cx - 4, 11 + by), (cx - 7, 13 + by), (cx - 3, 22 + by), (cx - 1, 20 + by)], LEAT)
        for k in range(3): s.put(cx - 6 + k, 11 + by - k % 2, GREY[2])
    # ---- back arm ----
    if body():
        sx, sy = cx - 4, 15 + by
        ex = (sx + bh[0]) / 2 - 1; ey = (sy + bh[1]) / 2 + 1.5
        s.limb(sx, sy, ex, ey, 2.0, T); s.limb(ex, ey, bh[0], bh[1], 1.9, st['hands'] if st['guard'] else SKIN)
        s.ell(bh[0], bh[1], 2.3, 2.3, st['hands'] if st['guard'] else SKIN)
    # ---- back leg ----
    bx = cx - 3 + bl[0]
    if R == 0 and body():
        s.rect(bx - 2, 23 + by, bx + 2, gy - 1 - bl[1], st['pants'])
        s.rect(bx - 2, gy - 3 - bl[1], bx + 2.5, gy - bl[1] + 0.5, WRAP if cls == 'monk' else BROWN)
    # ---- torso ----
    if body():
        s.poly([(cx - 5, 13 + by), (cx + 5, 13 + by), (cx + 5.5, 23 + by), (cx - 5.5, 23 + by)], T)
        if cls == 'monk':
            s.poly([(cx - 1.5, 13 + by), (cx + 2.5, 13 + by), (cx + 1, 19 + by)], SKIN)
            s.rect(cx - 5.5, 20 + by, cx + 5.5, 22 + by, TRIM); s.rect(cx - 1, 20 + by, cx + 1.5, 23 + by, TRIM)
        elif cls == 'knight':
            s.rect(cx - 2, 14 + by, cx + 2, 23 + by, REDC)        # tabard
            s.rect(cx - 5.5, 21 + by, cx + 5.5, 22.6 + by, GOLD)
            s.ell(cx - 5, 14.5 + by, 2.4, 2.2, STEEL); s.ell(cx + 5, 14.5 + by, 2.4, 2.2, STEEL)   # small pauldrons
        elif cls == 'ranger':
            s.poly([(cx - 5, 13 + by), (cx - 2, 13 + by), (cx + 5.5, 22 + by), (cx + 2.5, 22 + by)], LEAT)  # strap
            s.rect(cx - 5.5, 21 + by, cx + 5.5, 23 + by, LEAT)
        elif cls in ('cleric', 'wizard'):
            s.poly([(cx - 5.5, 22 + by), (cx + 5.5, 22 + by), (cx + 7.5 + tail * 0.3, 28 + by), (cx - 7.5 - tail * 0.3, 28 + by)], T)
            s.rect(cx - 5.5, 20 + by, cx + 5.5, 22 + by, GOLD if cls == 'cleric' else GOLD)
            s.poly([(cx - 1, 14 + by), (cx + 1, 14 + by), (cx + 0.5, 27 + by), (cx - 0.5, 27 + by)], GOLD if cls == 'cleric' else GOLD)
    # armor overlay
    if gear.get('armor'):
        tier = gear['armor']; ar = EPIC if tier == 2 else STEEL
        s.poly([(cx - 5, 13 + by), (cx + 5, 13 + by), (cx + 5, 21 + by), (cx, 23 + by), (cx - 5, 21 + by)], ar)
        s.rect(cx - 5, 17 + by, cx + 5, 18.2 + by, GOLD)
        s.put(cx, 16 + by, GLOW[3] if tier == 2 else GOLD[3]); s.put(cx, 15 + by, GLOW[2] if tier == 2 else GOLD[2])
        s.ell(cx - 5.5, 14 + by, 3.2, 2.6, GOLD if tier == 2 else ar); s.ell(cx + 5.5, 14 + by, 3.2, 2.6, GOLD if tier == 2 else ar)
        if tier == 2:
            s.poly([(cx - 7, 12 + by), (cx - 5.5, 9 + by), (cx - 4, 12 + by)], GOLD); s.poly([(cx + 4, 12 + by), (cx + 5.5, 9 + by), (cx + 7, 12 + by)], GOLD)
    # ---- head ----
    if body():
        s.ell(hx, 8.5 + by, 4.6, 4.9, SKIN)
        if cls == 'monk':
            s.poly([(hx - 5, 6 + by), (hx + 5, 6 + by), (hx + 4, 3.5 + by), (hx - 1, 3 + by), (hx - 4, 4 + by)], st['hair'])
            s.rect(hx - 5, 6.5 + by, hx + 5.2, 8.5 + by, TRIM); s.put(hx + 2, 7 + by, TRIM[3])
        elif cls == 'knight':
            s.poly([(hx - 5, 7 + by), (hx + 5, 7 + by), (hx + 4.5, 3.5 + by), (hx - 1, 2.5 + by), (hx - 4.5, 4 + by)], st['hair'])
        elif cls == 'ranger':
            s.poly([(hx - 5.5, 12 + by), (hx - 5.5, 5 + by), (hx - 1, 2 + by), (hx + 5, 5 + by), (hx + 5, 7.5 + by), (hx + 1, 6 + by), (hx - 4, 9 + by), (hx - 3, 12 + by)], GREEN)
            s.rect(hx - 4, 11 + by, hx + 4.6, 13.6 + by, ramp('0c0c14', '181820', '24242e', '30303c'))  # mask
        elif cls == 'cleric':
            s.poly([(hx - 5.5, 10 + by), (hx - 5, 4 + by), (hx, 2.5 + by), (hx + 5, 4.5 + by), (hx + 4.5, 7 + by), (hx - 4, 6 + by)], st['hair'])
            s.poly([(hx - 5.5, 10 + by), (hx - 6.5, 16 + by), (hx - 3.5, 15 + by)], st['hair'])
            s.rect(hx - 4.5, 4.6 + by, hx + 5, 5.8 + by, GOLD)
        elif cls == 'wizard':
            s.poly([(hx - 4.5, 11 + by), (hx - 4, 14 + by), (hx + 1, 17.5 + by), (hx + 3.5, 13 + by), (hx + 4, 11 + by)], GREY)  # beard
            s.poly([(hx - 7, 5.2 + by), (hx + 7, 5.2 + by), (hx + 4, 3.5 + by), (hx - 4, 3.5 + by)], PURP)
            s.poly([(hx - 4.5, 4 + by), (hx + 4.5, 4 + by), (hx + 3 + tail * 0.2, 0.2 + by), (hx - 1, -0.6 + by)], PURP)
            s.rect(hx - 4.5, 3.4 + by, hx + 4.6, 5.2 + by, GOLD)
            s.put(hx + 1, 1 + by, GOLD[3])
        s.put(hx + 2, 9.4 + by, H('fff4e0')); s.put(hx + 3, 9.4 + by, H('1a1020')); s.put(hx + 1, 10.5 + by, SKIN[0])
    # helm overlay
    if gear.get('helm'):
        tier = gear['helm']; hr = EPIC if tier == 2 else STEEL
        s.poly([(hx - 5.2, 8 + by), (hx - 5, 4 + by), (hx - 1, 2 + by), (hx + 4.6, 3.6 + by), (hx + 5.2, 8 + by), (hx + 3, 6.6 + by), (hx - 3, 6.6 + by)], hr)
        s.rect(hx - 5.2, 6 + by, hx + 5.4, 7.2 + by, GOLD)
        s.rect(hx + 2, 6.4 + by, hx + 3.6, 11 + by, hr)   # nose guard
        if tier == 2:
            s.poly([(hx - 5, 5 + by), (hx - 8, 0.5 + by), (hx - 3.5, 3.5 + by)], GOLD); s.poly([(hx + 4, 3.5 + by), (hx + 8, 0.5 + by), (hx + 5.4, 5 + by)], GOLD)
            s.put(hx, 3.5 + by, GLOW[3])
        else:
            s.poly([(hx - 1, 2 + by), (hx + 1, -1 + by), (hx + 2.5, 2.5 + by)], REDC)
    # ---- front leg ----
    fx = cx + 3 + fl[0]
    if R == 0 and body():
        s.rect(fx - 2, 23 + by, fx + 2, gy - 1 - fl[1], st['pants'])
        s.rect(fx - 2, gy - 3 - fl[1], fx + 3, gy - fl[1] + 0.5, WRAP if cls == 'monk' else BROWN)
    if R > 0 and body():
        s.rect(bx - 1, gy - 1 - bl[1], bx + 2, gy + 0.5 - bl[1], BROWN); s.rect(fx - 1, gy - 1 - fl[1], fx + 2.5, gy + 0.5 - fl[1], BROWN)
    if gear.get('boots'):
        tier = gear['boots']; br = GOLD if tier == 2 else BROWN
        if R == 0:
            s.rect(bx - 2.2, gy - 4 - bl[1], bx + 2.6, gy - bl[1] + 0.5, br); s.rect(fx - 2.2, gy - 4 - fl[1], fx + 3.2, gy - fl[1] + 0.5, br)
        else:
            s.rect(bx - 1.5, gy - 2 - bl[1], bx + 2.5, gy + 0.5 - bl[1], br); s.rect(fx - 1.5, gy - 2 - fl[1], fx + 3, gy + 0.5 - fl[1], br)
        if tier == 2: s.put(fx + 2, gy - 3 - fl[1], GLOW[3])
    # ---- front arm ----
    if body():
        sx2, sy2 = cx + 4, 15 + by
        ex2 = (sx2 + fh[0]) / 2 - 0.5; ey2 = (sy2 + fh[1]) / 2 + 1.5
        s.limb(sx2, sy2, ex2, ey2, 2.2, T); s.limb(ex2, ey2, fh[0], fh[1], 2.0, st['hands'] if st['guard'] else SKIN)
        s.ell(fh[0], fh[1], 2.6, 2.6, st['hands'] if st['guard'] else SKIN)
        if st['guard']:
            s.put(fh[0] + 1, fh[1], SKIN[3]); s.put(fh[0] + 1, fh[1] - 1, SKIN[2])
    if gear.get('gloves'):
        tier = gear['gloves']; gr = GOLD if tier == 2 else STEEL
        s.ell(fh[0], fh[1], 2.7, 2.6, gr); s.limb(ex2 if body() else (cx + 4 + fh[0]) / 2, (15 + by + fh[1]) / 2 + 1.5, fh[0], fh[1], 2.3, gr)
        s.ell(bh[0], bh[1], 2.5, 2.4, gr)
        if tier == 2: s.put(fh[0] + 1, fh[1] - 1, GLOW[3])
    s.outline()
    if burst and body():
        for (dx, dy) in ((3, 0), (4, -3), (4, 3), (2, -5), (2, 5), (5, 0)):
            s.put(fh[0] + dx, fh[1] + dy, H('fff2b0'))
        s.put(fh[0] + 3, fh[1] - 1, H('ffffff')); s.put(fh[0] + 3, fh[1] + 1, H('ffd060'))
    return s

def frames_for(cls): return GUARD_FRAMES if STYLES[cls]['guard'] else FREE_FRAMES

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

def sheet(frames, name, fw=32, fh=32):
    sh = Image.new('RGBA', (fw * len(frames), fh), (0, 0, 0, 0))
    for i, fr in enumerate(frames): sh.paste(fr.im, (fw * i, 0))
    sh.save(os.path.join(OUT, name))

SLOTS = ['helm', 'armor', 'cape', 'gloves', 'boots']

def main():
    os.makedirs(OUT, exist_ok=True)
    for cls in STYLES:
        fr = frames_for(cls)
        sheet([humanoid(cls, f) for f in fr], 'hero_%s.png' % cls)
        for slot in SLOTS:
            for tier in (1, 2):
                sheet([humanoid(cls, f, show_body=False, gear={slot: tier}) for f in fr], 'gear_%s_%s_%d.png' % (cls, slot, tier))
    sheet([slime(11.5, 7.2, 21.5), slime(9.5, 9.0, 20.0, -1)], 'slime.png')
    sheet([ogre(0), ogre(1)], 'ogre.png', 48, 48)
    # preview: every class bare + fully geared (rare, epic)
    prev = Image.new('RGBA', (32 * 9 * 3 + 20, 5 * 3 * 32 * 3 // 1 + 20), (28, 26, 36, 255))
    y = 5
    for cls in STYLES:
        fr = frames_for(cls)
        row = Image.new('RGBA', (32 * 9, 32), (0, 0, 0, 0))
        for i, f in enumerate(fr[:9]): row.alpha_composite(humanoid(cls, f).im, (32 * i, 0))
        prev.alpha_composite(row.resize((32 * 9 * 3, 96), Image.NEAREST), (10, y))
        for tier in (1, 2):
            row2 = Image.new('RGBA', (32 * 9, 32), (0, 0, 0, 0))
            for i, f in enumerate(fr[:9]):
                g = {sl: tier for sl in SLOTS}
                full = humanoid(cls, f, show_body=True, gear=g)
                row2.alpha_composite(full.im, (32 * i, 0))
            y += 96
            prev.alpha_composite(row2.resize((32 * 9 * 3, 96), Image.NEAREST), (10, y))
        y += 96
    prev.save('/tmp/sprite_preview.png')

if __name__ == '__main__':
    main()
