# python3 gem_snap.py <capture.png> <TW> <TH> <palette "r,g,b r,g,b ..."> <out.png>
# 제미나이 그림을 브라우저에서 줄이고 색을 줄인 뒤 4배로 띄운 화면 캡처 → 칸 가운데 색을 팔레트로 맞춰 원래 도트(TW×TH)로 복원
import sys
from PIL import Image
cap, TW, TH, pal, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]
P = [tuple(int(v) for v in c.split(',')) for c in pal.split()]
KEY = (0, 255, 0); OUTL = (24, 12, 20)
cands = [KEY, OUTL] + P
im = Image.open(cap).convert('RGB'); W, H = im.size
sx, sy = W / TW, H / TH
px = im.load()
res = Image.new('RGBA', (TW, TH)); rp = res.load()
dist_sum = 0; n = 0; worst = 0
for y in range(TH):
    for x in range(TW):
        cx, cy = (x + .5) * sx, (y + .5) * sy
        acc = [0, 0, 0]; k = 0
        for ddx in (-0.6, 0.6):
            for ddy in (-0.6, 0.6):
                c = px[min(W - 1, int(cx + ddx)), min(H - 1, int(cy + ddy))]
                acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2]; k += 1
        c = (acc[0] / k, acc[1] / k, acc[2] / k)
        best, bd = None, 1e9
        for q in cands:
            d = (c[0] - q[0]) ** 2 + (c[1] - q[1]) ** 2 + (c[2] - q[2]) ** 2
            if d < bd: bd, best = d, q
        dist_sum += bd ** .5; n += 1; worst = max(worst, bd ** .5)
        rp[x, y] = (0, 0, 0, 0) if best == KEY else best + (255,)
res.save(out)
print('saved', out, 'mean snap dist %.2f worst %.1f' % (dist_sum / n, worst))
