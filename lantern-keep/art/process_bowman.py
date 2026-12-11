"""Pixel-art bowman concept -> game/art/ai_bowman*.png (same image used for all views until proper views exist)."""
import sys; sys.path.insert(0, 'art')
from PIL import Image
from process_ai import cut, finish, OUT
import os
im = cut(Image.open('/mnt/project-files/lantern-keep/concepts/pixel/archer.jpg'), 34)
bb = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
c, _, _ = finish(im, bb, False, 130, None)
for n in ['ai_bowman.png', 'ai_bowman_front.png']:
    c.save(os.path.join(OUT, n))
print(c.size)
