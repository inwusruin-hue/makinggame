"""Cut grey bg from AI keep images -> game/art/keep_<n>.png (bottom-centre anchored). Run: python3 art/process_keeps.py"""
import sys; sys.path.insert(0, 'art')
from PIL import Image
import numpy as np
from process_ai import cut
SRC = '/mnt/project-files/lantern-keep/concepts/keeps/keep_%d.jpg'
for i in range(6):
    im = cut(Image.open(SRC % i), 30)
    bb = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    im = im.crop(bb)
    s = 640 / max(im.size)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im.save('game/art/keep_%d.png' % i)
    print(i, im.size)
