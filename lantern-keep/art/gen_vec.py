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

# ---- class looks ----
CLS = {
 'monk': dict(cloth=('#f08a2c', '#a8460e'), trim=('#7a1c24', '#4a0e18'), pants=('#5a4636', '#33261c'), hair=('#2a2230', '#0e0a14'), eye='#c0561a',
              shoe=('#e8dcc0', '#a89878'), skin_hands=True),
 'knight': dict(cloth=('#d8e2f0', '#7f93b4'), trim=('#d23a40', '#7e1824'), pants=('#3c4660', '#22283a'), hair=('#7a5236', '#2e1c12'), eye='#2e6ad0',
                shoe=('#7a5236', '#3e2410')),
 'ranger': dict(cloth=('#4a8a5a', '#1e4430'), trim=('#8a5c34', '#4a2c16'), pants=('#4a3a2a', '#271c12'), hair=('#2c2c3c', '#0c0c14'), eye='#40b870',
                shoe=('#6a4a2a', '#352212')),
 'cleric': dict(cloth=('#ffffff', '#b4bcd8'), trim=('#f0c850', '#b07818'), pants=('#e8ecf8', '#a8b0cc'), hair=('#ffd870', '#c8901c'), eye='#e8a020',
                shoe=('#c8a060', '#7a5a2a'), robe=True),
 'wizard': dict(cloth=('#7a52d0', '#321a6e'), trim=('#f0c850', '#b07818'), pants=('#5a3aa8', '#2a1664'), hair=('#e8eaf2', '#9a9eb8'), eye='#58b8f0',
                shoe=('#5a3a28', '#2a1a10'), robe=True),
}

def defs_for(c):
    d = ''
    for k in ('cloth', 'trim', 'pants', 'hair', 'shoe'):
        d += grad(k, c[k][0], c[k][1])
    return d

# ---- pieces. Neutral pose: facing right, feet at y=122, hip y=96, shoulder (84,74)/(46,74) ----
def cape(c, tier, body):
    if tier == 0: return ''
    col = 'url(#epic)' if tier == 2 else '#a02030'
    hi = '#ffd860' if tier == 2 else '#e05a5e'
    return ('<path class="o" d="M48 70 C32 86 28 106 24 118 C38 112 52 112 64 106 L68 74Z" fill="%s"/>'
            '<path d="M46 74 C38 90 34 102 30 112" stroke="%s" stroke-width="2.4" fill="none"/>' % (col, hi))

def leg(c, back, tier, body):
    x = 50 if back else 76
    out = ''
    robe = c.get('robe')
    if body and not robe:
        out += '<path class="o" d="M%d 94 L%d 114 L%d 114 L%d 94Z" fill="url(#pants)"/>' % (x - 7, x - 7, x + 7, x + 7)
        out += '<path class="o" d="M%d 112 L%d 112 L%d 122 L%d 122 Q%d 118 %d 117Z" fill="url(#shoe)"/>' % (x - 8, x + 8, x + 12, x - 9, x - 9, x - 8)
    if body and robe:
        out += '<path class="o" d="M%d 112 L%d 112 L%d 121 L%d 121Z" fill="url(#shoe)"/>' % (x - 7, x + 7, x + 11, x - 8)
    if tier:
        bc = 'url(#epic)' if tier == 2 else 'url(#steel)'
        out += '<path class="o" d="M%d 106 L%d 106 L%d 114 L%d 123 L%d 123 L%d 114Z" fill="%s"/>' % (x - 8, x + 8, x + 8, x + 13, x - 10, x - 8, bc)
        out += '<rect class="t" x="%d" y="106" width="16" height="4" fill="url(#gold)"/>' % (x - 8)
    return out

def torso(c, tier, body):
    out = ''
    cls = c['name']
    robe = c.get('robe')
    if body:
        if robe:
            out += '<path class="o" d="M44 70 L84 70 L92 120 C78 124 50 124 36 120Z" fill="url(#cloth)"/>'
            out += '<path class="o" d="M60 72 L68 72 L72 122 L56 122Z" fill="url(#trim)"/>'
            out += '<path class="o" d="M42 96 L86 96 L88 102 L40 102Z" fill="url(#trim)"/>'
        else:
            out += '<path class="o" d="M44 70 L84 70 L88 100 C76 106 54 106 40 100Z" fill="url(#cloth)"/>'
        if cls == 'monk':
            out += '<path class="o" d="M56 70 L72 70 L66 90Z" fill="url(#skin)"/>'
            out += '<path class="o" d="M40 92 L88 92 L89 100 C76 106 52 106 39 100Z" fill="url(#trim)"/>'
            out += '<path class="t" d="M64 92 L64 100" stroke="#ffc060"/>'
        elif cls == 'knight':
            out += '<path class="o" d="M58 72 L70 72 L74 102 C68 104 62 104 56 102Z" fill="url(#trim)"/>'
            out += '<path class="o" d="M40 92 L88 92 L89 100 C76 106 52 106 39 100Z" fill="url(#gold)"/>'
            out += '<circle class="t" cx="64" cy="84" r="3.4" fill="url(#gold)"/>'
        elif cls == 'ranger':
            out += '<path class="o" d="M44 70 L58 70 L88 98 L76 104Z" fill="url(#trim)"/>'
            out += '<path class="o" d="M40 92 L88 92 L89 100 C76 106 52 106 39 100Z" fill="url(#trim)"/>'
            out += '<circle class="t" cx="64" cy="96" r="3" fill="url(#gold)"/>'
        elif cls == 'cleric':
            out += '<path class="t" d="M64 78 L64 94 M57 85 L71 85" stroke="#d09020" stroke-width="3.4"/>'
        elif cls == 'wizard':
            for (sx, sy) in ((54, 86), (72, 108), (50, 108), (78, 84)):
                out += '<path d="M%d %d l2 4 l4 1 l-4 2 l-1 4 l-2 -4 l-4 -1 l4 -2z" fill="#ffe680"/>' % (sx, sy)
    if tier:
        ar = 'url(#epic)' if tier == 2 else 'url(#steel)'
        out += '<path class="o" d="M46 70 L82 70 L84 96 C74 102 54 102 44 96Z" fill="%s"/>' % ar
        out += '<path class="t" d="M64 70 L64 100" stroke="#ffe680"/><path class="t" d="M46 84 L82 84" stroke="#ffe680" stroke-width="2.4"/>'
        out += '<circle class="t" cx="64" cy="84" r="4.4" fill="url(#gold)"/>'
        if tier == 2: out += '<circle cx="64" cy="84" r="2" fill="#b0f0ff"/>'
        for sx in (44, 84):
            out += '<ellipse class="o" cx="%d" cy="72" rx="10" ry="8.5" fill="%s"/>' % (sx, 'url(#gold)' if tier == 2 else ar)
            out += '<path d="M%d 68 q6 -4 12 0" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>' % (sx - 6)
        if tier == 2:
            out += '<path class="o" d="M34 66 L38 54 L46 64Z" fill="url(#gold)"/><path class="o" d="M82 64 L90 54 L94 66Z" fill="url(#gold)"/>'
    return out

def arm(c, back, tier, body):
    sx, hx, hy = (46, 40, 98) if back else (84, 94, 98)
    out = ''
    cls = c['name']
    sleeve = 'url(#skin)' if cls == 'monk' else 'url(#cloth)'
    if body:
        out += '<path class="o" d="M%d 72 C%d 82 %d 92 %d %d L%d %d C%d 90 %d 82 %d 78Z" fill="%s"/>' % (sx - 6, sx - 12 if back else sx + 4, hx - 6, hx - 4, hy - 4, hx + 6, hy - 4, hx + 4, sx + 10 if back else sx + 6, sx + 6, sleeve)
        if cls == 'monk': out += '<path class="o" d="M%d 86 L%d 94 L%d 96 L%d 88Z" fill="url(#shoe)"/>' % (hx - 8, hx - 8, hx + 6, hx + 6)
        out += '<circle class="o" cx="%d" cy="%d" r="6.8" fill="%s"/>' % (hx, hy, 'url(#shoe)' if cls == 'monk' else 'url(#skin)')
        if not back and cls == 'monk':
            out += '<path class="t" d="M%d %d l5 -2 M%d %d l6 1" stroke="#a89878"/>' % (hx - 2, hy - 3, hx - 2, hy + 1)
    if tier:
        gc = 'url(#epic)' if tier == 2 else 'url(#steel)'
        out += '<circle class="o" cx="%d" cy="%d" r="7.8" fill="%s"/>' % (hx, hy, gc)
        out += '<rect class="o" x="%d" y="86" width="13" height="8" rx="2" fill="url(#gold)"/>' % (hx - 6.5)
        if tier == 2: out += '<circle cx="%d" cy="%d" r="2" fill="#b0f0ff"/>' % (hx + 1, hy)
    return out

def head(c, tier, body):
    cls = c['name']
    out = ''
    hair_back = {
        'monk': '<path class="o" d="M42 40 C36 24 52 12 68 14 C86 12 98 28 92 42 L86 34 C78 26 58 26 46 40Z" fill="url(#hair)"/><path class="o" d="M44 36 L26 40 L34 48 L48 44Z" fill="url(#trim)"/>',
        'knight': '<path class="o" d="M40 44 C36 22 52 12 68 14 C86 14 96 28 92 44 C88 34 80 28 70 28 C58 28 50 34 44 52Z" fill="url(#hair)"/>',
        'ranger': '<path class="o" d="M38 58 C32 30 50 10 70 12 C90 12 100 30 94 52 L88 40 C80 26 60 26 52 40 L46 58Z" fill="url(#cloth)"/>',
        'cleric': '<path class="o" d="M38 60 C30 30 48 12 68 14 C90 14 98 34 92 50 C90 36 80 28 66 28 C52 28 46 38 46 60Z" fill="url(#hair)"/>',
        'wizard': '<path class="o" d="M40 46 C36 30 48 20 66 20 C84 20 94 32 92 46 L86 66 C78 80 66 86 54 80 C46 72 42 60 40 46Z" fill="url(#hair)"/>',
    }[cls]
    if body:
        out += hair_back
        out += '<rect class="o" x="58" y="60" width="14" height="12" fill="#e4a47c"/>'
        out += '<ellipse class="o" cx="66" cy="42" rx="25" ry="23" fill="url(#skin)"/>'
        # face
        ec = c['eye']
        out += '<path d="M69 34 q8 -4 16 0" stroke="#201410" stroke-width="3" fill="none" stroke-linecap="round"/>'
        out += '<path d="M48 36 q8 -4 14 -1" stroke="#201410" stroke-width="3" fill="none" stroke-linecap="round"/>'
        out += '<ellipse cx="77" cy="45" rx="6" ry="7.2" fill="#fff" class="t"/><ellipse cx="79" cy="46" rx="4" ry="5.3" fill="%s"/><ellipse cx="79" cy="46.5" rx="2" ry="3" fill="#0c1020"/><circle cx="80.4" cy="43.8" r="1.8" fill="#fff"/>' % ec
        out += '<ellipse cx="55" cy="46" rx="5.2" ry="6.6" fill="#fff" class="t"/><ellipse cx="57" cy="47" rx="3.5" ry="4.8" fill="%s"/><ellipse cx="57" cy="47.5" rx="1.8" ry="2.7" fill="#0c1020"/><circle cx="58.2" cy="44.8" r="1.5" fill="#fff"/>' % ec
        out += '<path d="M66 53 l3 2" stroke="#b0705a" stroke-width="2" fill="none" stroke-linecap="round"/>'
        out += '<path d="M61 60 q5 3 10 0" stroke="#8a3a3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
        out += '<ellipse cx="49" cy="54" rx="4" ry="2.4" fill="#ff8a8a" opacity=".4"/><ellipse cx="85" cy="54" rx="4" ry="2.4" fill="#ff8a8a" opacity=".4"/>'
        # front hair
        front = {
            'monk': '<path class="o" d="M42 36 C54 22 78 22 92 34 C84 32 78 36 74 42 C68 32 56 32 50 40Z" fill="url(#hair)"/><rect class="o" x="42" y="34" width="50" height="6" rx="3" fill="url(#trim)"/>',
            'knight': '<path class="o" d="M42 36 C52 22 76 22 90 34 C84 32 78 36 74 40 C70 32 58 32 52 42 C48 38 44 38 42 36Z" fill="url(#hair)"/>',
            'ranger': '<path class="o" d="M40 44 C42 26 56 16 70 16 C86 16 94 30 92 44 C86 32 70 28 58 34 C52 36 46 40 40 44Z" fill="url(#cloth)"/><path class="o" d="M42 52 C54 60 78 60 90 52 L92 64 C78 70 54 70 40 64Z" fill="#1a1a28" opacity=".92"/>',
            'cleric': '<path class="o" d="M42 38 C52 22 78 22 90 36 C82 30 70 34 66 42 C62 34 52 34 46 44Z" fill="url(#hair)"/><path class="o" d="M46 30 L52 20 L58 30 M62 26 L66 14 L72 26" fill="url(#gold)"/>',
            'wizard': '<path class="o" d="M40 40 C46 24 62 22 70 30 C78 22 92 28 92 40 C84 34 76 36 70 42 C62 34 50 34 40 40Z" fill="url(#hair)"/><path class="o" d="M24 36 C44 28 86 28 106 36 C96 40 82 38 66 40 C50 38 36 40 24 36Z" fill="url(#cloth)"/><path class="o" d="M40 34 C44 16 60 -2 82 -6 C78 6 82 16 92 34Z" fill="url(#cloth)"/><path class="t" d="M42 32 C60 38 80 38 92 32" stroke="#f0c850" stroke-width="3" fill="none"/>',
        }[cls]
        out += front
        if cls == 'wizard':
            out += '<path class="o" d="M54 60 C58 78 70 88 80 80 C86 74 86 64 82 58 C76 66 62 66 54 60Z" fill="url(#hair)"/>'
        if cls == 'monk':
            out += '<path class="t" d="M52 28 q8 -4 16 -2" stroke="#fff" opacity=".4" fill="none"/>'
    if tier:
        hc = 'url(#epic)' if tier == 2 else 'url(#steel)'
        out += '<path class="o" d="M40 44 C38 22 52 12 68 12 C86 12 96 26 92 44 L86 40 C84 30 76 26 66 28 C56 28 48 32 46 42Z" fill="%s"/>' % hc
        out += '<rect class="o" x="40" y="32" width="52" height="7" rx="3" fill="url(#gold)"/>'
        if tier == 2:
            out += '<path class="o" d="M42 26 L30 8 L50 20Z" fill="url(#gold)"/><path class="o" d="M90 26 L102 8 L84 20Z" fill="url(#gold)"/><path class="o" d="M60 14 L66 -2 L72 14Z" fill="url(#gold)"/><circle cx="66" cy="34.5" r="3" fill="#b0f0ff"/>'
        else:
            out += '<path class="o" d="M58 14 L66 2 L76 14Z" fill="#c8303a"/>'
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
    parts.append('<g transform="translate(%.1f %.1f) rotate(%.1f 64 100)">%s</g>' % (lean * 0.5 - sway, bob, sway * 1.4, cape(c, t('cape'), body)))
    parts.append('<g transform="rotate(%.1f 50 96)">%s</g>' % (lb, leg(c, True, t('boots'), body)))
    parts.append('<g transform="rotate(%.1f 46 74) translate(0 %.1f)">%s</g>' % (ab, bob, arm(c, True, t('gloves'), body)))
    parts.append('<g transform="rotate(%.1f 76 96)">%s</g>' % (lf, leg(c, False, t('boots'), body)))
    parts.append('<g transform="translate(%.1f %.1f)">%s%s</g>' % (lean, bob, torso(c, t('armor'), body), head(c, t('helm'), body)))
    parts.append('<g transform="rotate(%.1f 84 74) translate(%.1f %.1f)">%s</g>' % (af, lean, bob, arm(c, False, t('gloves'), body)))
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
