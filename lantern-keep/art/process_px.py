"""Pixel-art hero skins: concepts/pixel/<job>_side.jpg + _back.jpg -> game/art/px_<job>.png / px_<job>_back.png (transparent, facing right).
Run: python3 art/process_px.py [concepts_pixel_dir]"""
import sys, os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
SRC = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/lantern-keep/concepts/pixel'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'art')
# true low-res pixel sprites: ~96 rows tall, hard alpha edge, limited palette (drawn 1 texel = 1 screen px)
JOBS = {'monk': ('monk', 96), 'knight': ('knight', 96), 'ranger': ('ranger', 96), 'cleric': ('cleric', 100), 'wizard': ('wizard', 100), 'bowman': ('archer', 96)}

def cut(im, THR=34):
    im = im.convert('RGB'); w, h = im.size; mark = (255, 0, 255); work = im.copy()
    for p in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
        if work.getpixel(p) != mark: ImageDraw.floodfill(work, p, mark, thresh=THR)
    a = np.array(work); bg = (a[:, :, 0] == 255) & (a[:, :, 1] == 0) & (a[:, :, 2] == 255)
    am = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert('RGBA'); out.putalpha(am); return out

for name, (f, th) in JOBS.items():
    for suf in ('', '_back', '_front'):
        im = cut(Image.open(os.path.join(SRC, '%s%s.jpg' % (f, '_side' if suf == '' else suf))))
        bb = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
        im = im.crop(bb); s = th / im.height
        im = im.resize((max(1, round(im.width * s)), th), Image.BOX)
        al = np.array(im.getchannel('A')) > 110
        rgb = im.convert('RGB').quantize(colors=44, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
        out = rgb.convert('RGBA'); out.putalpha(Image.fromarray(np.where(al, 255, 0).astype(np.uint8)))
        c = Image.new('RGBA', (im.width + 4, th + 4), (0, 0, 0, 0)); c.alpha_composite(out, (2, 2))
        c.save(os.path.join(OUT, 'px_%s%s.png' % (name, suf))); print(name, suf, c.size)
