"""Pixel-art hero skins: concepts/pixel/<job>_side.jpg + _back.jpg -> game/art/px_<job>.png / px_<job>_back.png (transparent, facing right).
Run: python3 art/process_px.py [concepts_pixel_dir]"""
import sys, os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
SRC = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/lantern-keep/concepts/pixel'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'art')
JOBS = {'monk': ('monk', 124), 'knight': ('knight', 124), 'ranger': ('ranger', 124), 'cleric': ('cleric', 130), 'wizard': ('wizard', 130), 'bowman': ('archer', 124)}

def cut(im, THR=34):
    im = im.convert('RGB'); w, h = im.size; mark = (255, 0, 255); work = im.copy()
    for p in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
        if work.getpixel(p) != mark: ImageDraw.floodfill(work, p, mark, thresh=THR)
    a = np.array(work); bg = (a[:, :, 0] == 255) & (a[:, :, 1] == 0) & (a[:, :, 2] == 255)
    am = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert('RGBA'); out.putalpha(am); return out

for name, (f, th) in JOBS.items():
    for suf in ('', '_back'):
        im = cut(Image.open(os.path.join(SRC, '%s%s.jpg' % (f, '_side' if suf == '' else '_back'))))
        bb = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
        im = im.crop(bb); s = th / im.height
        im = im.resize((max(1, round(im.width * s)), th), Image.LANCZOS)
        c = Image.new('RGBA', (im.width + 8, th + 4), (0, 0, 0, 0)); c.alpha_composite(im, (4, 0))
        c.save(os.path.join(OUT, 'px_%s%s.png' % (name, suf))); print(name, suf, c.size)
