"""Build the base-character skin (px_base*.png, base_walk_*.png) from the approved candidates.
Sources (never modified): art_candidates/pixellab_base_8dir_sheet_v1.png (8 idle dirs, 128px, order S,SE,E,NE,N,NW,W,SW)
                          art_candidates/walk_gemini/gemini_walk_4dir_6f_original.png (4 rows front/back/left/right x 6 frames)
Run from the game folder: python3 art/process_base.py
"""
from PIL import Image
sheet = Image.open('art_candidates/pixellab_base_8dir_sheet_v1.png').convert('RGBA')
def cell(i): return sheet.crop((i * 128, 0, i * 128 + 128, 128))
# right-facing views only; the game flips them for the left side
for name, i in [('px_base', 2), ('px_base_front', 0), ('px_base_back', 4), ('px_base_df', 1), ('px_base_db', 3)]:
    cell(i).save('art/%s.png' % name)
g = Image.open('art_candidates/walk_gemini/gemini_walk_4dir_6f_original.png').convert('RGBA')
W, H = g.size
cw, ch = W // 6, H // 4
cells = [[g.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)) for c in range(6)] for r in range(4)]
hs = sorted(cl.getbbox()[3] - cl.getbbox()[1] for row in cells[:2] for cl in row)  # front/back frames: standing height
mh = hs[len(hs) // 2]
s0 = 122.0 / mh
for r, tag in [(0, 'f'), (1, 'b'), (3, 's')]:  # row 3 = facing right
    mw = max(cl.getbbox()[2] - cl.getbbox()[0] for cl in cells[r])
    s = min(s0, 120.0 / mw)
    for c in range(6):
        cl = cells[r][c]
        bb = cl.getbbox()
        sm = cl.resize((max(1, int(cw * s)), max(1, int(ch * s))), Image.LANCZOS)
        out = Image.new('RGBA', (128, 128), (0, 0, 0, 0))
        bot = int(bb[3] * s)
        out.alpha_composite(sm, ((128 - sm.width) // 2, 126 - bot))
        out.save('art/base_walk_%s_%d.png' % (tag, c))
print('ok')
