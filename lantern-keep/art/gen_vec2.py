"""Original vector-illustrated hero sprites for SIEGE (rendered to PNG sheets with cairosvg).
Run: python3 art/gen_vec.py   -> game/art/hero_<class>.png, gear_<class>_<slot>_<tier>.png (9 frames of 128x128)."""
import os, io
import cairosvg
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'art')
S = 128

DEFS = '''<defs>
<linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef4fc"/><stop offset=".5" stop-color="#9db0ca"/><stop offset="1" stop-color="#55678a"/></linearGradient>
<linearGradient id="skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe4c8"/><stop offset="1" stop-color="#e4a47c"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#b8781c"/></linearGradient>
<linearGradient id="epic" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8a8ff"/><stop offset=".55" stop-color="#8048d8"/><stop offset="1" stop-color="#3a1878"/></linearGradient>
<linearGradient id="leather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5c34"/><stop offset="1" stop-color="#4a2c16"/></linearGradient>
%s
</defs>
<style>.o{stroke:#150f20;stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round}.t{stroke:#150f20;stroke-width:1.6;stroke-linejoin:round}</style>'''

def grad(id, a, b, vertical=True):
    return '<linearGradient id="%s" x1="0" y1="0" x2="%d" y2="%d"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (id, 0 if vertical else 1, 1 if vertical else 1, a, b)


# ---- dark-fantasy look: 5-head proportions, narrow eyes, muted palette ----
CLS = {
 'monk':   dict(cloth=('#8a3a1c', '#3a1408'), trim=('#7a1020', '#2a0610'), pants=('#2c2630', '#14101a'), hair=('#1a1420', '#07050a'), eye='#ffb040', shoe=('#d8ccb0', '#7a6c52'), skin=('#e2a47c', '#8a5238')),
 'knight': dict(cloth=('#5a6684', '#1c2236'), trim=('#8a1622', '#3a0610'), pants=('#2a2e3e', '#10121c'), hair=('#2a2028', '#0a080c'), eye='#9ad0ff', shoe=('#3a3a4a', '#14141c'), skin=('#e8b090', '#94583e')),
 'ranger': dict(cloth=('#2e5a3c', '#0e241a'), trim=('#5a3c22', '#241408'), pants=('#2a2620', '#100e0a'), hair=('#1c1c26', '#08080e'), eye='#6aff9a', shoe=('#4a3420', '#1a1008'), skin=('#d8a07c', '#80503a')),
 'cleric': dict(cloth=('#e8e4dc', '#8a8aa0'), trim=('#d8a838', '#6a4608'), pants=('#c8c4d0', '#6c6c84'), hair=('#d8b060', '#6a4a14'), eye='#ffd060', shoe=('#8a6a3a', '#3a280e'), skin=('#f0c4a0', '#9a6446'), robe=True),
 'wizard': dict(cloth=('#4a3a9a', '#120a3a'), trim=('#d8a838', '#6a4608'), pants=('#3a2a7a', '#0e0830'), hair=('#d8dae8', '#7a7e98'), eye='#7ad8ff', shoe=('#3a2418', '#14080a'), skin=('#e0aa88', '#8a5640'), robe=True),
}

def defs_for(c):
    d = ''
    for k in ('cloth', 'trim', 'pants', 'hair', 'shoe', 'skin'):
        d += grad(k, c[k][0], c[k][1])
    return d

def cape(c, tier, body):
    cls = c['name']
    if tier == 0 and not (body and cls in ('knight', 'ranger', 'wizard', 'cleric')): return ''
    if tier:
        col = 'url(#epic)' if tier == 2 else 'url(#trim)'
        hi = '#ffd860' if tier == 2 else '#c0404c'
        return ('<path class="o" d="M52 44 C40 70 36 100 28 120 C44 112 58 112 70 104 L74 48Z" fill="%s"/><path d="M50 50 C44 74 40 98 34 114" stroke="%s" stroke-width="2" fill="none" opacity=".8"/>' % (col, hi))
    if cls == 'knight': return '<path class="o" d="M52 44 C42 66 40 92 34 112 C48 106 60 106 72 98 L74 48Z" fill="url(#trim)"/>'
    if cls == 'ranger': return '<path class="o" d="M48 42 C36 70 34 96 30 116 C46 110 62 112 76 100 L80 46Z" fill="url(#cloth)"/>'
    return ''

def leg(c, back, tier, body):
    x = 56 if back else 73
    cls = c['name']
    out = ''
    robe = c.get('robe')
    if body and not robe:
        out += '<path class="o" d="M%d 82 L%d 112 L%d 112 L%d 82Z" fill="url(#pants)"/>' % (x - 8, x - 7, x + 7, x + 8)
        if cls == 'monk':
            out += '<path class="o" d="M%d 100 L%d 100 L%d 112 L%d 112Z" fill="url(#shoe)"/>' % (x - 8, x + 8, x + 7, x - 7)
        out += '<path class="o" d="M%d 108 L%d 108 L%d 122 L%d 122 Q%d 118 %d 116Z" fill="url(#shoe)"/>' % (x - 8, x + 8, x + 14, x - 9, x - 9, x - 8)
    if body and robe:
        out += '<path class="o" d="M%d 114 L%d 114 L%d 122 L%d 122Z" fill="url(#shoe)"/>' % (x - 7, x + 7, x + 12, x - 8)
    if tier:
        bc = 'url(#epic)' if tier == 2 else 'url(#steel)'
        out += '<path class="o" d="M%d 100 L%d 100 L%d 112 L%d 123 L%d 123 L%d 112Z" fill="%s"/><rect class="t" x="%d" y="100" width="16" height="4" fill="url(#gold)"/>' % (x - 8, x + 8, x + 8, x + 14, x - 10, x - 8, bc, x - 8)
    return out

def torso(c, tier, body):
    cls = c['name']; robe = c.get('robe'); out = ''
    if body:
        if robe:
            out += '<path class="o" d="M48 44 L80 44 L86 80 L94 122 C78 126 50 126 34 122 L42 80Z" fill="url(#cloth)"/>'
            out += '<path class="o" d="M60 46 L68 46 L74 124 L54 124Z" fill="url(#trim)" opacity=".95"/>'
            out += '<path class="o" d="M42 80 L86 80 L87 86 L41 86Z" fill="url(#trim)"/>'
        elif cls == 'monk':
            out += '<path class="o" d="M47 44 L81 44 L78 82 L50 82Z" fill="url(#skin)"/>'
            out += '<path d="M64 48 L64 78 M54 56 Q64 62 74 56 M56 68 Q64 73 72 68" stroke="#5a2c1c" stroke-width="1.6" fill="none" opacity=".7"/>'
            out += '<path class="o" d="M48 76 L80 76 L82 86 L46 86Z" fill="url(#trim)"/><path class="o" d="M70 84 L78 100 L70 98 L66 86Z" fill="url(#trim)"/>'
            out += '<path class="o" d="M48 44 L66 44 L82 74 L74 76Z" fill="url(#cloth)"/>'
        elif cls == 'knight':
            out += '<path class="o" d="M47 44 L81 44 L84 90 L44 90Z" fill="url(#cloth)"/>'
            out += '<path class="o" d="M52 46 L76 46 L74 74 L54 74Z" fill="url(#steel)"/>'
            out += '<path class="o" d="M44 80 L84 80 L88 112 L70 108 L58 108 L40 112Z" fill="url(#trim)"/>'
            out += '<path class="o" d="M44 78 L84 78 L84 85 L44 85Z" fill="#14101a"/><rect class="t" x="60" y="78" width="8" height="7" fill="url(#gold)"/>'
        elif cls == 'ranger':
            out += '<path class="o" d="M47 44 L81 44 L82 86 L46 86Z" fill="url(#cloth)"/>'
            out += '<path class="o" d="M48 44 L58 44 L84 82 L74 86Z" fill="url(#trim)"/>'
            out += '<path class="o" d="M46 78 L82 78 L84 88 L44 88Z" fill="url(#trim)"/><circle class="t" cx="64" cy="83" r="3" fill="url(#gold)"/>'
            out += '<path class="o" d="M42 84 L86 84 L90 100 L38 100Z" fill="url(#cloth)" opacity=".9"/>'
        if cls == 'cleric': out += '<path class="t" d="M64 54 L64 78 M56 62 L72 62" stroke="#e8c040" stroke-width="3.4"/>'
        if cls == 'wizard':
            for (sx, sy) in ((52, 100), (74, 108), (48, 114), (80, 96), (64, 66)):
                out += '<path d="M%d %d l1.6 3.6 l3.6 1 l-3.6 1.6 l-1 3.6 l-1.6 -3.6 l-3.6 -1 l3.6 -1.6z" fill="#ffe680"/>' % (sx, sy)
    if tier:
        ar = 'url(#epic)' if tier == 2 else 'url(#steel)'
        out += '<path class="o" d="M48 44 L80 44 L82 76 C72 82 56 82 46 76Z" fill="%s"/>' % ar
        out += '<path class="t" d="M64 44 L64 80" stroke="#ffe680"/><path class="t" d="M48 60 L80 60" stroke="#ffe680" stroke-width="2.4"/><circle class="t" cx="64" cy="60" r="4.4" fill="url(#gold)"/>'
        if tier == 2: out += '<circle cx="64" cy="60" r="2" fill="#b0f0ff"/>'
        for sx in (46, 82):
            out += '<path class="o" d="M%d 40 C%d 36 %d 36 %d 40 L%d 56 L%d 56Z" fill="%s"/>' % (sx - 12, sx - 8, sx + 8, sx + 12, sx + 11, sx - 11, 'url(#gold)' if tier == 2 else ar)
        if tier == 2:
            out += '<path class="o" d="M34 40 L38 24 L46 38Z" fill="url(#gold)"/><path class="o" d="M82 38 L90 24 L94 40Z" fill="url(#gold)"/>'
    return out

def arm(c, back, tier, body):
    cls = c['name']
    sx, hx, hy = (49, 42, 78) if back else (79, 88, 78)
    out = ''
    bare = cls == 'monk'
    sl = 'url(#skin)' if bare else 'url(#cloth)'
    if body:
        out += '<path class="o" d="M%d 44 C%d 56 %d 68 %d 74 L%d 76 C%d 64 %d 54 %d 50Z" fill="%s"/>' % (sx - 7, sx - 12 if back else sx + 2, hx - 8, hx - 6, hx + 6, hx + 8, sx + 8 if back else sx + 12, sx + 6, sl)
        if bare: out += '<path class="o" d="M%d 62 L%d 62 L%d 76 L%d 76Z" fill="url(#shoe)"/>' % (hx - 8, hx + 8, hx + 8, hx - 8)
        out += '<circle class="o" cx="%d" cy="%d" r="6.6" fill="%s"/>' % (hx, hy + 2, 'url(#shoe)' if bare else 'url(#skin)')
    if tier:
        gc = 'url(#epic)' if tier == 2 else 'url(#steel)'
        out += '<circle class="o" cx="%d" cy="%d" r="8" fill="%s"/><rect class="o" x="%d" y="64" width="14" height="9" rx="2" fill="url(#gold)"/>' % (hx, hy + 2, gc, hx - 7)
        if tier == 2: out += '<circle cx="%d" cy="%d" r="2" fill="#b0f0ff"/>' % (hx + 1, hy + 2)
    return out

def head(c, tier, body):
    cls = c['name']; out = ''
    ec = c['eye']
    if body:
        back = {
            'monk': '<path class="o" d="M48 26 C46 6 82 4 82 24 C80 12 54 12 48 26Z" fill="url(#hair)"/><path class="o" d="M66 6 L62 -6 L74 4Z" fill="url(#hair)"/>',
            'knight': '<path class="o" d="M52 28 C46 4 84 2 84 26 L88 44 L80 36 L52 36Z" fill="url(#hair)"/><path class="o" d="M80 28 L96 40 L88 46 L78 36Z" fill="url(#hair)"/>',
            'ranger': '<path class="o" d="M44 56 C38 22 52 4 68 4 C86 4 94 22 88 56 L78 46 L54 46Z" fill="url(#cloth)"/>',
            'cleric': '<path class="o" d="M48 52 C42 18 54 6 68 6 C84 6 90 22 84 52 C80 34 74 26 66 26 C58 26 54 34 52 52Z" fill="url(#hair)"/>',
            'wizard': '<path class="o" d="M48 40 C48 14 84 14 84 40 L86 62 L48 62Z" fill="url(#hair)"/>',
        }[cls]
        out += back
        out += '<rect class="o" x="59" y="36" width="12" height="10" fill="url(#skin)"/>'
        out += '<path class="o" d="M52 24 C52 12 80 12 80 24 L80 32 C80 42 72 48 66 48 C60 48 52 42 52 32Z" fill="url(#skin)"/>'
        # eyes: narrow, shadowed
        out += '<path d="M57 26 L66 25" stroke="#1a0e0e" stroke-width="2.4" stroke-linecap="round"/><path d="M69 25 L78 26" stroke="#1a0e0e" stroke-width="2.4" stroke-linecap="round"/>'
        out += '<path d="M58 29.5 Q62 27 66 29.5 Q62 31.5 58 29.5Z" fill="#fff"/><path d="M69 29.5 Q73 27 77 29.5 Q73 31.5 69 29.5Z" fill="#fff"/>'
        out += '<circle cx="63" cy="29.4" r="1.9" fill="%s"/><circle cx="74" cy="29.4" r="1.9" fill="%s"/><circle cx="63" cy="29.4" r=".9" fill="#0a0610"/><circle cx="74" cy="29.4" r=".9" fill="#0a0610"/>' % (ec, ec)
        out += '<path d="M68 31 L66.5 36 L69.5 36.5" stroke="#9a5a44" stroke-width="1.4" fill="none" stroke-linecap="round"/>'
        out += '<path d="M62 41 Q67 42.6 72 41" stroke="#6a2a2a" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
        out += '<path d="M53 34 Q56 40 60 43" stroke="#000" stroke-width="2.2" fill="none" opacity=".15"/>'
        front = {
            'monk': '<path class="o" d="M52 24 C52 10 80 10 80 24 C76 18 66 16 58 20Z" fill="url(#hair)"/><rect class="o" x="51" y="20" width="30" height="5" rx="2" fill="url(#trim)"/><path d="M58 31 l-1 7" stroke="#8a2a2a" stroke-width="1.6"/>',
            'knight': '<path class="o" d="M52 26 C52 8 82 8 80 26 C76 16 66 14 58 20 L56 30Z" fill="url(#hair)"/><path class="o" d="M52 42 C60 50 74 50 80 42 L82 50 C74 58 58 58 50 50Z" fill="url(#trim)"/>',
            'ranger': '<path class="o" d="M50 30 C50 10 82 8 82 30 C76 18 62 16 50 30Z" fill="url(#cloth)"/><path class="o" d="M52 36 C60 46 74 46 80 36 L84 46 C76 56 58 56 50 46Z" fill="#14161c"/>',
            'cleric': '<path class="o" d="M52 24 C52 12 80 12 80 24 C74 18 64 22 62 30 C58 24 54 24 52 24Z" fill="url(#hair)"/><path class="t" d="M52 20 L80 20" stroke="#e8c040" stroke-width="3"/><circle cx="66" cy="20" r="2.4" fill="#fff0a0" class="t"/>',
            'wizard': '<path class="o" d="M52 28 C52 18 80 18 80 28 C74 24 62 24 52 28Z" fill="url(#hair)"/><path class="o" d="M52 40 C54 58 62 70 66 72 C70 70 78 58 80 40 C74 50 58 50 52 40Z" fill="url(#hair)"/><path class="o" d="M34 22 C48 16 84 16 98 22 C90 28 78 24 66 26 C54 24 42 28 34 22Z" fill="url(#cloth)"/><path class="o" d="M48 20 C52 6 64 -8 90 -14 C80 -4 82 8 84 20Z" fill="url(#cloth)"/><path class="t" d="M50 18 C66 22 78 22 84 18" stroke="#d8a838" stroke-width="3" fill="none"/>',
        }[cls]
        out += front
    if tier:
        hc = 'url(#epic)' if tier == 2 else 'url(#steel)'
        out += '<path class="o" d="M50 30 C46 8 84 6 82 30 L78 28 C76 18 70 14 66 14 C60 14 56 18 54 28Z" fill="%s"/><rect class="o" x="50" y="19" width="32" height="6" rx="2" fill="url(#gold)"/>' % hc
        if tier == 2: out += '<path class="o" d="M52 16 L40 -2 L58 10Z" fill="url(#gold)"/><path class="o" d="M80 16 L92 -2 L74 10Z" fill="url(#gold)"/><path class="o" d="M62 10 L66 -8 L70 10Z" fill="url(#gold)"/><circle cx="66" cy="22" r="2.6" fill="#b0f0ff"/>'
        else: out += '<path class="o" d="M60 12 L66 0 L74 12Z" fill="#c8303a"/>'
    return out

# frame: (bob, lean, legB rot, legF rot, armB rot, armF rot, capeSway)
FRAMES = [
    (0, 0, 0, 0, 0, 0, 0), (-1.8, 0, 0, 0, 2, -2, 1),
    (0, 0, -16, 16, 12, -14, 2), (-2, 0, -6, 6, 5, -6, 3), (0, 0, 16, -16, -14, 12, 2), (-2, 0, 6, -6, -5, 5, 3),
    (0, -3, 0, 0, 14, 40, 3), (0, 4, 0, 6, -10, -78, -3), (0, 2, 0, 2, 4, -34, 1),
]

def frame_svg(cls, f, gear, body):
    c = dict(CLS[cls]); c['name'] = cls
    bob, lean, lb, lf, ab, af, sway = f
    g = gear or {}
    t = lambda sl: g.get(sl, 0)
    parts = []
    parts.append('<g transform="translate(%.1f %.1f) rotate(%.1f 64 60)">%s</g>' % (lean * 0.5 - sway, bob, sway * 1.4, cape(c, t('cape'), body)))
    parts.append('<g transform="rotate(%.1f 56 84)">%s</g>' % (lb, leg(c, True, t('boots'), body)))
    parts.append('<g transform="rotate(%.1f 49 46) translate(0 %.1f)">%s</g>' % (ab, bob, arm(c, True, t('gloves'), body)))
    parts.append('<g transform="rotate(%.1f 73 84)">%s</g>' % (lf, leg(c, False, t('boots'), body)))
    parts.append('<g transform="translate(%.1f %.1f)">%s%s</g>' % (lean, bob, torso(c, t('armor'), body), head(c, t('helm'), body)))
    parts.append('<g transform="rotate(%.1f 79 46) translate(%.1f %.1f)">%s</g>' % (af, lean, bob, arm(c, False, t('gloves'), body)))
    shadow = '<ellipse cx="64" cy="122" rx="28" ry="5" fill="#000" opacity=".28"/>' if body else ''
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="%d" height="%d">%s%s%s</svg>' % (S, S, DEFS % defs_for(c), shadow, ''.join(parts))

def render(svg, size=S):
    png = cairosvg.svg2png(bytestring=svg.encode(), output_width=size, output_height=size)
    return Image.open(io.BytesIO(png)).convert('RGBA')

def sheet(cls, gear=None, body=True):
    sh = Image.new('RGBA', (S * len(FRAMES), S), (0, 0, 0, 0))
    for i, f in enumerate(FRAMES):
        sh.paste(render(frame_svg(cls, f, gear, body)), (S * i, 0))
    return sh

def main():
    for cls in CLS:
        sheet(cls).save(os.path.join(OUT, 'hero_%s.png' % cls))
        for slot in ('cape', 'armor', 'helm', 'gloves', 'boots'):
            for tier in (1, 2):
                sheet(cls, {slot: tier}, False).save(os.path.join(OUT, 'gear_%s_%s_%d.png' % (cls, slot, tier)))
    # preview
    P = Image.new('RGBA', (S * 5 * 2, S * 3 * 2), (30, 34, 40, 255))
    for ci, cls in enumerate(CLS):
        for r, gear in enumerate((None, {k: 1 for k in ('cape', 'armor', 'helm', 'gloves', 'boots')}, {k: 2 for k in ('cape', 'armor', 'helm', 'gloves', 'boots')})):
            im = render(frame_svg(cls, FRAMES[0], None, True)); 
            full = Image.new('RGBA', (S, S))
            full.alpha_composite(render(frame_svg(cls, FRAMES[0], None, True)))
            if gear:
                full.alpha_composite(render(frame_svg(cls, FRAMES[0], gear, False)))
            P.alpha_composite(full.resize((S * 2, S * 2)), (ci * S * 2, r * S * 2))
    P.convert('RGB').save('/tmp/vec_preview.png')

if __name__ == '__main__':
    main()
