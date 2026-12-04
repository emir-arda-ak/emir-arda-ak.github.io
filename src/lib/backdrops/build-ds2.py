"""Draws the DS2 theme backdrop: a pale moon, floating rocks on tar threads, a wet plain.
Run: python3 build-ds2.py . (writes four SVGs, all greys, dark enough for light text on top)."""
import math, random, sys

FOG = (60, 72, 80)


def mix(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def hexc(c):
    return '#%02x%02x%02x' % tuple(max(0, min(255, round(v))) for v in c)


def inside(p, poly):
    r = False
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if (y1 > p[1]) != (y2 > p[1]) and p[0] < (x2 - x1) * (p[1] - y1) / (y2 - y1) + x1:
            r = not r
    return r


def delaunay(pts):
    big = 1e5
    P = pts + [(-big, -big), (big, -big), (0, big)]
    n = len(pts)
    tris = [(n, n + 1, n + 2)]

    def incirc(t, p):
        (ax, ay), (bx, by), (cx, cy) = (P[i] for i in t)
        d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
        if abs(d) < 1e-9:
            return False
        ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d
        uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d
        return math.hypot(p[0] - ux, p[1] - uy) < math.hypot(ax - ux, ay - uy)

    for i in range(n):
        bad = [t for t in tris if incirc(t, P[i])]
        edges = {}
        for t in bad:
            for e in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                k = tuple(sorted(e))
                edges[k] = edges.get(k, 0) + 1
        tris = [t for t in tris if t not in bad] + [(e[0], e[1], i) for e, c in edges.items() if c == 1]
    return [t for t in tris if max(t) < n]


def rock(cx, cy, rx, ry, rot, depth, seed, n=14, inner=13, rough=.2):
    """a faceted boulder; depth 0 = near and dark, 1 = lost in the fog"""
    g = random.Random(seed)
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    place = lambda a, k: (cx + (math.cos(a) * rx * k) * c - (math.sin(a) * ry * k) * s, cy + (math.cos(a) * rx * k) * s + (math.sin(a) * ry * k) * c)
    out = [place(2 * math.pi * (i + g.uniform(-.3, .3)) / n, g.uniform(1 - rough, 1 + rough * .6)) for i in range(n)]
    ins = [place(g.uniform(0, 6.28), math.sqrt(g.uniform(.02, .6))) for _ in range(inner)]
    pts = out + ins
    h = [g.uniform(0, .25) for _ in out] + [g.uniform(.4, 1) for _ in ins]
    R = (rx + ry) / 2
    res = [f'<path fill="{hexc(mix((20, 26, 30), FOG, depth))}" d="M{" ".join(f"{x:.0f} {y:.0f}" for x, y in out)}z"/>']
    for t in delaunay(pts):
        a, b, d = (pts[i] for i in t)
        m = ((a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3)
        if not inside(m, out):
            continue
        # facet normal from the three heights, light from above
        u = (b[0] - a[0], b[1] - a[1], (h[t[1]] - h[t[0]]) * R * .8)
        v = (d[0] - a[0], d[1] - a[1], (h[t[2]] - h[t[0]]) * R * .8)
        nx, ny, nz = u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]
        l = math.sqrt(nx * nx + ny * ny + nz * nz) or 1
        if nz < 0:
            nx, ny, nz = -nx, -ny, -nz
        light = max(0, (nx * .15 - ny * .8 + nz * .35) / l)
        col = mix(mix((11, 15, 18), (58, 68, 75), light), FOG, depth)
        d_ = f'M{a[0]:.0f} {a[1]:.0f} {b[0]:.0f} {b[1]:.0f} {d[0]:.0f} {d[1]:.0f}z'
        res.append(f'<path fill="{hexc(col)}" stroke="{hexc(col)}" d="{d_}"/>')
    return ''.join(res)


def thread(x, y1, y2, w, depth, g):
    """tar, falling upwards"""
    col = hexc(mix((10, 13, 16), FOG, depth))
    b = y1 + (y2 - y1) * g.uniform(.55, .8)
    return f'<path fill="{col}" d="M{x:.1f} {y1:.0f}L{x + w * .35:.1f} {b:.0f} {x + w:.1f} {b + 26:.0f} {x + w * .3:.1f} {y2:.0f} {x - w * .3:.1f} {y2:.0f} {x - w:.1f} {b + 26:.0f} {x - w * .35:.1f} {b:.0f}z"/>'


def svg(name, W, H, body, extra=''):
    open(f'{sys.argv[1]}/{name}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"{extra}>{body}</svg>')


g = random.Random(7)
left = rock(250, 560, 90, 210, 14, .72, 21) + rock(395, 250, 52, 58, 10, .55, 4, 11, 8) + rock(330, 470, 30, 36, 0, .6, 9, 9, 6)
for x, a, b, d in ((395, -10, 210, .5), (410, 290, 560, .55), (300, -10, 130, .6), (340, 500, 700, .6), (440, 60, 420, .65), (478, 380, 620, .72)):
    left += thread(x, a, b, 2.6, d, g)
left += rock(120, 330, 110, 250, -8, .42, 12, 16, 18) + rock(40, 130, 130, 210, 18, .12, 5, 16, 18) + rock(215, 760, 190, 110, -12, .34, 8, 16, 18) + rock(40, 800, 190, 170, 6, .06, 17, 16, 20)
for x, a, b, d in ((150, -10, 300, .2), (262, 180, 640, .3), (286, -10, 420, .34)):
    left += thread(x, a, b, 4, d, g)
svg('ds2-rocks-left', 500, 900, left)

right = rock(330, 560, 90, 200, -10, .7, 33) + rock(120, 420, 44, 76, -22, .5, 14, 11, 9) + rock(200, 250, 40, 34, 8, .6, 15, 9, 6)
for x, a, b, d in ((125, 60, 340, .55), (112, 500, 720, .5), (200, -10, 215, .6), (214, 290, 520, .6), (60, 240, 600, .72), (160, 480, 660, .62)):
    right += thread(x, a, b, 2.6, d, g)
right += rock(365, 190, 130, 330, -34, .26, 41, 18, 22, .16) + rock(360, 700, 150, 230, 10, .36, 23, 16, 18) + rock(500, 420, 110, 270, 8, .1, 27, 16, 18) + rock(460, 830, 210, 150, -8, .05, 29, 16, 20)
for x, a, b, d in ((250, 380, 800, .28), (300, -10, 200, .2), (420, 520, 760, .16)):
    right += thread(x, a, b, 4, d, g)
svg('ds2-rocks-right', 560, 900, right)

# moon: one flat disc with quiet seas and rays
m = '<circle cx="400" cy="400" r="392" fill="#4a565e"/>'
g = random.Random(3)
for cx, cy, r, o in ((270, 250, 120, .5), (330, 350, 90, .4), (500, 230, 80, .3), (250, 450, 70, .35), (560, 400, 60, .25), (470, 520, 110, .22), (340, 560, 60, .3)):
    pts = []
    for i in range(10):
        a = i / 10 * 6.283
        k = r * g.uniform(.82, 1.12)
        pts.append(f'{cx + math.cos(a) * k:.0f} {cy + math.sin(a) * k * .85:.0f}')
    m += f'<path fill="#3a454c" fill-opacity="{o}" d="M{" ".join(pts)}z"/>'
for _ in range(34):
    a, d = g.uniform(0, 6.28), math.sqrt(g.random()) * 350
    r = g.uniform(2, 11)
    x, y = 400 + math.cos(a) * d, 400 + math.sin(a) * d
    m += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.0f}" fill="#364148" fill-opacity=".45"/>'
svg('ds2-moon', 800, 800, m)

# wet plain and a far ridge
W, H = 1600, 300
g = random.Random(11)


def ridge(y, amp, step, col):
    pts, x = [f'0 {H}'], 0
    while x <= W:
        pts.append(f'{x} {y + g.uniform(-amp, amp):.0f}')
        x += round(step * g.uniform(.6, 1.4))
    return f'<path fill="{col}" d="M{" ".join(pts)} {W} {y} {W} {H}z"/>'


b = ridge(64, 22, 46, '#2c363d') + ridge(104, 12, 60, '#20282d')
b += ridge(146, 6, 70, '#151b1f')
for _ in range(60):
    y = 160 + g.random() ** 1.4 * 130
    w = g.uniform(20, 150) * (.4 + (y - 160) / 130)
    x = g.uniform(0, W)
    b += f'<path fill="#4a565e" fill-opacity="{g.uniform(.10, .34):.2f}" d="M{x:.0f} {y:.0f}l{w / 2:.0f}-1.5 {w / 2:.0f} 1.5-{w / 2:.0f} 1.5z"/>'
svg('ds2-plain', W, H, b, ' preserveAspectRatio="xMidYMax slice"')
