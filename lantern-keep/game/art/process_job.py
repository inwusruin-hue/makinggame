"""Build per-job skin textures from a Gemini 8-direction sheet (transparent, 8 figures left->right:
S, SE, E, NE, N, NW, W, SW). Usage: python3 art/process_job.py <job> <sheet.png>
Writes art/pj_<job>.png (E), _front (S), _back (N), _df (SE), _db (NE); right-facing, game flips for left."""
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
job, path = sys.argv[1], sys.argv[2]
im = Image.open(path).convert('RGBA')
a = np.array(im)[:, :, 3] > 10
cols = a.any(0); segs = []; s = None
for x, v in enumerate(cols):
    if v and s is None: s = x
    if not v and s is not None: segs.append((s, x)); s = None
if s is not None: segs.append((s, len(cols)))
m = []
for sg in segs:
    if m and sg[0] - m[-1][1] < 12: m[-1] = (m[-1][0], sg[1])
    else: m.append(sg)
if len(m) != 8:  # figures touch (weapons overlap): cut at the emptiest column near each eighth
    x0, x1 = m[0][0], m[-1][1]; cc = a.sum(0); wd = (x1 - x0) / 8.0; cuts = [x0]
    for k in range(1, 8):
        c0 = int(x0 + k * wd); lo, hi = c0 - int(wd * 0.25), c0 + int(wd * 0.25)
        cuts.append(lo + int(np.argmin(cc[lo:hi])))
    cuts.append(x1); m = [(cuts[i], cuts[i + 1]) for i in range(8)]
cells = []
for (x0, x1) in m:
    c = im.crop((x0, 0, x1, im.height)); arr = np.array(c); mk = arr[:, :, 3] > 10
    lab, k = ndi.label(ndi.binary_dilation(mk, iterations=2))  # keep the figure + its own weapon, drop specks and neighbours' blades
    ids = list(range(1, k + 1)); area = ndi.sum(mk, lab, ids); big = 1 + int(np.argmax(area)); keep = np.zeros_like(mk)
    for i in ids:
        ys, xs = np.where(lab == i)
        edge = xs.min() <= 1 or xs.max() >= mk.shape[1] - 2
        near = abs(xs.mean() - np.where(lab == big)[1].mean()) < mk.shape[1] * 0.45
        if i == big or (area[i - 1] > 60 and near and not edge): keep |= (lab == i)
    arr[~(keep & mk)] = 0
    c = Image.fromarray(arr); c = c.crop(c.getbbox()); cells.append(c)
hs = sorted(c.height for c in cells)
sc = 120.0 / hs[len(hs) // 2]
mw = max(c.width for c in cells)
sc = min(sc, 124.0 / mw)
for name, i in [('pj_%s' % job, 2), ('pj_%s_front' % job, 0), ('pj_%s_back' % job, 4), ('pj_%s_df' % job, 1), ('pj_%s_db' % job, 3)]:
    c = cells[i]; r = c.resize((max(1, round(c.width * sc)), max(1, round(c.height * sc))), Image.NEAREST if False else Image.LANCZOS)
    o = Image.new('RGBA', (128, 128), (0, 0, 0, 0)); o.alpha_composite(r, ((128 - r.width) // 2, 126 - r.height)); o.save('art/%s.png' % name)
print('ok', job, round(sc, 3))
