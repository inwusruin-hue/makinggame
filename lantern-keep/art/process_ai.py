"""Turn the concept images (flat grey background) into transparent game sprites: game/art/ai_*.png
Run: python3 art/process_ai.py <concepts_dir>"""
import sys, os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

SRC = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/lantern-keep/concepts'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'art')

# name -> (file, target height px in the png (drawn at ~half), mirror)
JOBS = {
    'monk': ('monk_cute.png', 124, False), 'knight': ('knight_side.jpg', 124, False),
    'ranger': ('ranger_cute.jpg', 124, False), 'cleric': ('cleric_cute.jpg', 124, False), 'wizard': ('wizard_cute.jpg', 130, False),
    'monk_back': ('monk_back.jpg', 124, False), 'knight_back': ('knight_back.jpg', 124, False),
    'ranger_back': ('ranger_back.jpg', 124, False), 'cleric_back': ('cleric_back.jpg', 124, False), 'wizard_back': ('wizard_back.jpg', 130, True),
    'monk_front': ('monk_front.jpg', 124, False), 'knight_front': ('knight_front.jpg', 124, False),
    'ranger_front': ('ranger_front.jpg', 124, False), 'cleric_front': ('cleric_front.jpg', 124, False), 'wizard_front': ('wizard_front.jpg', 130, False),
    'slime': ('m_slime.jpg', 110, True), 'bat': ('m_bat.jpg', 120, True), 'spider': ('m_spider.jpg', 104, True),
    'archer': ('m_archer.jpg', 150, True), 'ogre': ('m_ogre.jpg', 210, True), 'boss': ('m_boss.jpg', 400, True),
}

CENTER = {'knight': 0.30, 'knight_front': 0.53, 'knight_back': 0.36}

def cut(im, THR=34):
    im = im.convert('RGB')
    w, h = im.size
    mark = (255, 0, 255)
    work = im.copy()
    pts = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]
    for p in pts:
        if work.getpixel(p) != mark:
            ImageDraw.floodfill(work, p, mark, thresh=THR)
    a = np.array(work)
    bg = (a[:, :, 0] == 255) & (a[:, :, 1] == 0) & (a[:, :, 2] == 255)
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    am = Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    if THR > 40:  # low-res sources keep a pale ground shadow: drop pale, colourless pixels in the lower third
        rgb = np.array(im).astype(int); mx = rgb.max(2); mn = rgb.min(2)
        pale = (mn > 150) & ((mx - mn) < 22)
        pale[: int(h * 0.62), :] = False
        am = Image.fromarray(np.where(pale, 0, np.array(am)).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))
    out = im.convert('RGBA'); out.putalpha(am)
    return out

K = 1.02
def sc_(pts): return [(x * K, y * K) for x, y in pts]
# name -> (polygon of the held weapon in source px, pivot where the hand grips it); the part is saved as ai_<name>_part.png
SPLITS = {
    'knight': ([(640, 800), (1400, 925), (1530, 995), (1400, 1040), (640, 935)], (650, 870)),
    'knight_front': ([(470, 860), (615, 895), (560, 975), (400, 1160), (270, 1395), (110, 1535), (60, 1520), (190, 1260), (330, 1040)], (610, 790)),
    'knight_back': ([(895, 885), (1440, 1290), (1535, 1395), (1410, 1400), (880, 1025)], (780, 870)),
    'wizard_front': (sc_([(820, 60), (1125, 60), (1125, 925), (830, 925)]), (940 * K, 950 * K)),
    'wizard_back': (sc_([(20, 120), (300, 120), (300, 915), (20, 915)]), (215 * K, 935 * K)),
    'cleric_front': ([sc_([(0, 40), (360, 40), (360, 470), (290, 640), (240, 640), (200, 500), (0, 480)]), sc_([(280, 730), (350, 730), (455, 1235), (450, 1280), (400, 1260), (380, 1100)])], (265 * K, 690 * K)),
    'cleric_back': ([sc_([(790, 60), (1110, 60), (1110, 420), (960, 640), (905, 640), (880, 430), (790, 420)]), sc_([(890, 1190), (975, 1190), (985, 1340), (900, 1340)])], (925 * K, 660 * K)),
    'wizard': (sc_([(820, 100), (1120, 100), (1120, 930), (830, 930)]), (915 * K, 960 * K)),
    'cleric': ([sc_([(0, 60), (385, 60), (385, 420), (340, 640), (340, 672), (270, 672), (270, 620), (0, 620)]), sc_([(270, 735), (360, 735), (540, 1250), (540, 1360), (390, 1360), (350, 1000)])], (315 * K, 672 * K)),
}

def finish(im, bb, mir, th, cxf):
    im = im.crop(bb)
    if mir: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    s = th / im.height
    im = im.resize((max(1, round(im.width * s)), th), Image.LANCZOS)
    if cxf:  # keep the body on the sprite's centre line even when a weapon sticks out sideways
        cx = int(im.width * cxf)
        half = max(cx, im.width - cx) + 4
        c = Image.new('RGBA', (half * 2, th + 4), (0, 0, 0, 0))
        c.alpha_composite(im, (half - cx, 0))
        return c, s, half - cx
    c = Image.new('RGBA', (im.width + 8, th + 4), (0, 0, 0, 0))
    c.alpha_composite(im, (4, 0))
    return c, s, 4

def main():
    for name, (f, th, mir) in JOBS.items():
        im = cut(Image.open(os.path.join(SRC, f)), 62 if f.endswith(".png") else 34)
        bb = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
        cxf = CENTER.get(name)
        if name in SPLITS:  # split the held weapon off so it can swing on its own
            poly, pv = SPLITS[name]
            m = Image.new('L', im.size, 0)
            for pg in (poly if isinstance(poly[0], list) else [poly]): ImageDraw.Draw(m).polygon(pg, fill=255)
            al = np.array(im.getchannel('A')); mk = np.array(m.filter(ImageFilter.MaxFilter(9))) > 0
            body = im.copy(); body.putalpha(Image.fromarray(np.where(mk, 0, al).astype(np.uint8)))
            part = im.copy(); part.putalpha(Image.fromarray(np.where(mk, al, 0).astype(np.uint8)))
            c, sc, ox = finish(body, bb, mir, th, cxf); c.save(os.path.join(OUT, 'ai_%s.png' % name))
            cb, _, _ = finish(part, bb, mir, th, cxf); cb.save(os.path.join(OUT, 'ai_%s_part.png' % name))
            print(name, 'PIVOT', round(((bb[2] - pv[0]) if mir else (pv[0] - bb[0])) * sc + ox, 1), round((pv[1] - bb[1]) * sc, 1), 'size', c.size)
            continue
        c, _, _ = finish(im, bb, mir, th, cxf)
        c.save(os.path.join(OUT, 'ai_%s.png' % name))
        print(name, c.size)

# monk / ranger: the real arms (forearm + fist or dagger, drawn in the art) are cut out so they can punch / slash; polygons are in sprite px
ARMS = {
    'monk': {
        '': {'A': [(66, 48), (88, 46), (92, 56), (86, 66), (68, 66), (64, 58)], 'B': [(14, 44), (34, 44), (42, 56), (38, 68), (16, 66), (12, 52)]},
        '_front': {'A': [(50, 48), (62, 48), (62, 68), (50, 68)], 'B': [(14, 48), (28, 48), (30, 68), (14, 68)]},
        '_back': {'A': [(40, 48), (54, 48), (54, 84), (40, 84)], 'B': [(0, 48), (14, 48), (14, 84), (0, 84)]},
    },
}
def split_arms():
    for style, views in ARMS.items():
        for v, d in views.items():
            p = os.path.join(OUT, 'ai_%s%s.png' % (style, v))
            im = Image.open(p).convert('RGBA'); al = np.array(im.getchannel('A'))
            body = al.copy()
            for k, poly in d.items():
                m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255)
                mk = np.array(m) > 0
                part = im.copy(); part.putalpha(Image.fromarray(np.where(mk, al, 0).astype(np.uint8)))
                part.save(os.path.join(OUT, 'ai_%s%s_arm%s.png' % (style, v, k)))
                body = np.where(mk, 0, body)
            im.putalpha(Image.fromarray(body.astype(np.uint8))); im.save(p)

main()
split_arms()
