"""Draws the site's arrows (← ↑ → ↓ ↖ ↗ ↘ ↙) as a small webfont: mitred tip, flat ends, nothing round.
Archivo and JetBrains Mono ship without them, so browsers fell back to the round system arrows.
Run: python3 build-arrows.py (needs fontTools). Used in app.css (@font-face 'AK Arrows').
"""
import math, os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

HERE = os.path.dirname(os.path.abspath(__file__))


def straight(length, h, s):
    """Pointing right, centred on 0/0. h = half head height, s = stroke."""
    x0, x1, t = -length / 2, length / 2, s * math.sqrt(2)
    k = x1 - t - s / 2  # where the head's inner edge meets the shaft
    return [(x1, 0), (x1 - h, h), (x1 - h - t, h), (k, s / 2), (x0, s / 2), (x0, -s / 2), (k, -s / 2), (x1 - h - t, -h), (x1 - h, -h)]


def diagonal(side, s):
    """Pointing up right, centred on 0/0: an L with a 45° shaft."""
    a, d, L = side / 2, s / math.sqrt(2), side * 0.74
    q = d / 2
    return [(a, a), (a, a - L), (a - s, a - L), (a - s, a - s - d), (-a + 2 * q, -a), (-a, -a + 2 * q), (a - s - d, a - s), (a - L, a - s), (a - L, a)]


def turn(p, f):
    return [f(x, y) for x, y in p]


def build(name, file, adv, length, h, side, s, cy, asc, desc, mono):
    r, ne = straight(length, h, s), diagonal(side, s)
    shapes = {
        0x2190: turn(r, lambda x, y: (-x, y)), 0x2191: turn(r, lambda x, y: (y, x)),
        0x2192: r, 0x2193: turn(r, lambda x, y: (y, -x)),
        0x2196: turn(ne, lambda x, y: (-x, y)), 0x2197: ne,
        0x2198: turn(ne, lambda x, y: (x, -y)), 0x2199: turn(ne, lambda x, y: (-x, -y)),
    }
    glyphs, metrics, cmap = {}, {}, {}
    pen = TTGlyphPen(None)
    glyphs['.notdef'], metrics['.notdef'] = pen.glyph(), (adv, 0)
    for cp, pts in shapes.items():
        xs = [x for x, _ in pts]
        w = adv if mono else round(max(xs) - min(xs) + adv - length)
        pts = [(round(x - (min(xs) + max(xs)) / 2 + w / 2), round(y + cy)) for x, y in pts]
        area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))
        if area > 0:
            pts.reverse()  # TrueType outlines run clockwise
        pen = TTGlyphPen(None)
        pen.moveTo(pts[0])
        for p in pts[1:]:
            pen.lineTo(p)
        pen.closePath()
        n = f'uni{cp:04X}'
        glyphs[n], metrics[n], cmap[cp] = pen.glyph(), (w, min(x for x, _ in pts)), n
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(list(glyphs))
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=asc, descent=desc)
    fb.setupNameTable({'familyName': name, 'styleName': 'Regular'})
    fb.setupOS2(sTypoAscender=asc, sTypoDescender=desc, usWinAscent=asc, usWinDescent=-desc)
    fb.setupPost()
    fb.font.flavor = 'woff'
    fb.save(os.path.join(HERE, file))


# beside Archivo: proportional, three strokes. cy = half the cap height
for weight, s in (('regular', 84), ('bold', 132), ('black', 158)):
    build('AK Arrows', f'ak-arrows-{weight}.woff', 920, 820, 330, 600, s, 343, 878, -210, False)
# beside JetBrains Mono: one 760 cell each, two strokes
for weight, s in (('regular', 76), ('bold', 112)):
    build('AK Arrows Mono', f'ak-arrows-mono-{weight}.woff', 760, 680, 270, 510, s, 365, 1020, -300, True)
