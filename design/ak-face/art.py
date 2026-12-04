"""
The AK face: every shape as data, traced over the portrait photo (photo pixels, y down).
draw.py puts it into the running VectorCraft, build.py turns the exported SVG into site code.

Shapes that move exist once per mood (sad / neutral / happy, eyes also closed) with exactly the
same points, so the site can interpolate between them.
"""
import math, random

K, OX, OY = 2.0, 170, 70          # photo px -> artboard pt
W, H = 920, 960                   # artboard
INK, PAPER, LIME = '#0a0a0a', '#f5f4ef', '#d4ff00'


def T(p): return ((p[0] - OX) * K, (p[1] - OY) * K)
def f(v): return ('%.1f' % v).rstrip('0').rstrip('.')


# ───────── path helpers ─────────
def path(tokens):
    """'M x y C ...' in photo px -> artboard pt"""
    out, nums = [], []
    for t in tokens.replace(',', ' ').split():
        if t.isalpha():
            out.append(t); nums = []
        else:
            nums.append(float(t))
            if len(nums) == 2:
                out += [f(v) for v in T(nums)]; nums = []
    return ' '.join(out)


def sample(tokens, n=24):
    """flatten 'M .. C .. L ..' to points (photo px)"""
    t = tokens.replace(',', ' ').split(); i = 0; pts = []; cur = None; cmd = None
    while i < len(t):
        if t[i].isalpha(): cmd = t[i]; i += 1
        if cmd in 'ML':
            cur = (float(t[i]), float(t[i + 1])); i += 2; pts.append(cur)
            if cmd == 'M': cmd = 'L'
        elif cmd == 'C':
            a = [float(v) for v in t[i:i + 6]]; i += 6; p0 = cur
            for k in range(1, n + 1):
                u = k / n; v = 1 - u
                pts.append(tuple(v**3 * p0[j] + 3 * v * v * u * a[j] + 3 * v * u * u * a[2 + j] + u**3 * a[4 + j] for j in (0, 1)))
            cur = (a[4], a[5])
    return pts


def resample(pts, n):
    L = [0]
    for a, b in zip(pts, pts[1:]): L.append(L[-1] + math.dist(a, b))
    out = []; j = 0
    for k in range(n + 1):
        s = L[-1] * k / n
        while j < len(L) - 2 and L[j + 1] < s: j += 1
        d = (L[j + 1] - L[j]) or 1; u = (s - L[j]) / d
        out.append((pts[j][0] + (pts[j + 1][0] - pts[j][0]) * u, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * u))
    return out


def fur(tokens, teeth, length, slant=0.5, seed=1, side=1, fade=True):
    """a cut edge: lino-cut teeth along a curve. Same teeth/seed = same point count, so it can morph"""
    r = random.Random(seed); p = resample(sample(tokens), teeth); out = [p[0]]
    for i in range(teeth):
        a, b = p[i], p[i + 1]; tx, ty = b[0] - a[0], b[1] - a[1]; l = math.hypot(tx, ty) or 1; tx /= l; ty /= l
        k = math.sin(math.pi * (i + .5) / teeth) ** .4 if fade else 1
        h = length * (.45 + .75 * r.random()) * k
        out.append((a[0] + tx * l * .5 + side * ty * h + tx * h * slant, a[1] + ty * l * .5 - side * tx * h + ty * h * slant))
        out.append((b[0], b[1]))
    return out


def poly(pts, close=True):
    q = [T(p) for p in pts]
    return 'M ' + ' L '.join(f'{f(x)} {f(y)}' for x, y in q) + (' Z' if close else '')


def hatch(tokens, gap=4.2, w=1.7, angle=58, jag=0, seed=3):
    """solid bars at the logo's diagonal, clipped to a shape"""
    pts = sample(tokens); a = math.radians(-angle); r = random.Random(seed)
    ux, uy = math.cos(a), math.sin(a); nx, ny = -uy, ux
    uv = [(x * ux + y * uy, x * nx + y * ny) for x, y in pts]
    lo, hi = min(v for _, v in uv), max(v for _, v in uv); bars = []; v = lo + gap / 2
    while v < hi:
        xs = []
        for (u0, v0), (u1, v1) in zip(uv, uv[1:] + uv[:1]):
            if (v0 <= v) != (v1 <= v): xs.append(u0 + (u1 - u0) * (v - v0) / (v1 - v0))
        xs.sort()
        for s, e in zip(xs[::2], xs[1::2]):
            s += r.random() * jag; e -= r.random() * jag
            if e - s > 2:
                c = [(s, v - w / 2), (e, v - w / 2), (e, v + w / 2), (s, v + w / 2)]
                bars.append(poly([(u * ux + q * nx, u * uy + q * ny) for u, q in c]))
        v += gap
    return ' '.join(bars)


# ───────── the still parts ─────────
HEAD = ('M 283 240 C 273 208 274 175 284 150 C 297 112 340 85 392 85 C 448 85 496 118 509 166 C 515 190 515 215 512 240 '
        'C 511 265 510 290 508 312 C 507 336 504 352 500 366 C 495 396 482 428 464 446 C 450 460 436 466 420 466 '
        'C 398 466 380 455 362 440 C 336 418 318 398 310 374 C 303 354 301 332 300 312 C 298 286 291 262 283 240 Z')
EAR = 'M 290 246 C 282 236 262 234 258 250 C 255 266 264 288 267 304 C 269 322 274 334 285 333 C 295 332 301 322 301 310 C 301 288 297 262 290 246 Z'
EAR_IN = 'M 266 254 C 266 246 276 246 282 254 C 288 266 290 280 290 292 C 286 288 282 290 281 298 C 281 304 285 306 287 310 C 284 318 277 314 276 304 C 275 292 282 284 279 272 C 276 262 270 260 266 254 Z'
EAR_R = 'M 511 240 C 517 238 521 244 519 252 C 518 258 515 262 510 261 Z'
# the neck goes up behind the ear and the skull, so its end stays covered when the head leans either way
NECK = 'M 300 284 C 299 300 298 316 297 330 C 298 360 294 376 280 386 L 262 400 C 272 440 300 480 350 492 C 396 500 430 482 446 452 L 420 440 L 400 284 Z'
NECK_SHADE = 'M 303 352 C 306 384 326 412 352 434 C 374 452 396 468 424 468 L 440 462 C 430 482 412 490 396 492 C 350 470 318 440 302 400 Z'
SHIRT = ('M 270 386 C 276 432 306 470 352 486 C 396 498 432 486 452 446 L 468 440 L 494 384 C 530 388 566 412 592 446 C 600 470 604 520 604 560 L 170 560 '
         'C 176 510 190 460 214 432 C 232 412 252 396 270 386 Z')
COLLAR = 'M 262 394 C 268 446 302 492 354 506 C 406 516 448 494 466 444'

def hair():
    back = 'M 299 322 C 297 296 293 278 287 258 C 275 236 270 196 281 150 C 294 108 340 80 392 80 C 452 80 502 116 513 168 C 517 192 517 218 513 246 L 509.5 246'
    # the hairline is the same curve on both sides of the forehead's middle (x 415), leaning with the head (the eyes
    # sit 4 px higher on the right); the left one goes on down the temple to the sideburn. Same seed, so the teeth mirror too
    def side(d, rest): # d: +1 right, -1 left
        x = lambda v: 415 + d * v
        y = lambda v, h: h - d * v * .035
        p = lambda v, h: f'{x(v)} {y(v, h):.1f}'
        return f'M {p(0, 151)} C {p(16, 151)} {p(27, 149)} {p(38, 143)} C {p(43, 140)} {p(47, 138)} {p(52, 137)} C {p(63, 139)} {p(78, 147)} {p(85, 162)} ' + rest
    right = fur(side(1, 'C 506 178 510 198 509.5 246'), 30, 4.2, .3, seed=4, side=-1, fade=False)
    left = fur(side(-1, 'C 323 180 324 198 317 214 C 312 232 305 246 305 266 C 304 286 304 304 304 322'), 43, 4.2, .3, seed=4, side=1, fade=False)
    return poly(sample(back) + right[::-1] + left[1:])

HAIR_LIGHT = 'M 392 86 C 446 86 484 110 502 148 C 490 138 480 132 468 126 C 452 119 438 105 400 100 C 372 96 346 102 322 116 C 340 96 364 86 392 86 Z'

HAIR_FADE = 'M 284 206 C 290 200 300 204 306 214 C 308 232 301 246 300 262 C 300 276 301 286 301 296 C 296 286 294 270 291 258 C 284 240 280 224 284 206 Z'

def beard():
    outer = 'M 299 300 C 300 330 301 354 309 376 C 317 400 336 421 361 443 C 380 459 398 470 420 470 C 438 470 452 463 467 449 C 485 430 495 400 499 372'
    inner = 'M 499 372 C 496 375 493 382 490 390 C 486 406 478 420 468 428 C 456 437 444 437 432 436 C 420 436 408 440 396 436 C 382 430 372 420 366 408 C 360 396 352 384 340 376 C 326 366 314 350 308 326 C 305 316 304 308 303 298'
    return poly(sample(outer) + fur(inner, 58, 6.5, -.3, seed=9, side=1))

NOSE = ('M 452 287 C 449 302 451 318 460 331 C 468 341 469 353 459 361 C 453 369 442 372 431 371 C 421 370 415 365 409 361 '
        'C 400 357 397 349 400 341 C 401 337 404 333 408 331 C 404 338 403 345 406 350 C 410 356 417 356 421 361 C 427 367 440 367 449 361 '
        'C 461 356 464 345 457 335 C 448 322 446 304 452 287 Z')
NOSTRIL = 'M 411 358 C 417 355 424 358 427 365 C 421 366 415 364 411 358 Z'
NOSE_SHADE = 'M 449 296 C 447 314 450 326 456 334 C 462 342 463 352 455 358 C 470 360 478 350 474 338 C 466 326 458 312 455 294 Z'


# ───────── the moving parts ─────────
MOODS = {
    'sad':     dict(L=(4, 15), R=(-5, 21), mid=0, open=0, cheek=0.2, low=-.4, outer=4.5, browIn=-11, browOut=6, lid=3, bag=2.8),
    'neutral': dict(L=(0, 0), R=(0, 0), mid=0, open=0, cheek=0.5, low=0, outer=0, browIn=0, browOut=0, lid=1.4, bag=1.5),
    'happy':   dict(L=(-9, -9), R=(8, -8), mid=2, open=14, cheek=3, low=4.2, outer=-1, browIn=-1, browOut=-4, lid=.6, bag=2.2),
    # the split on the start page: building (concentrated) and questioning (one brow up). R / L at the end: one side only
    'focus':   dict(L=(3, 2), R=(-5, 5), mid=-.5, open=0, cheek=.4, low=2.6, outer=-.5, browIn=6.5, browOut=1, lid=3.4, bag=2.4),
    'doubt':   dict(L=(7, 5), R=(3, -4), mid=1, open=0, cheek=.3, low=0, outer=0, browIn=0, browOut=0, lid=1.4, bag=1.7,
                    cheekR=1.8, browInR=-13, browOutR=-14, lidR=-1.2, lowR=-.6, browInL=5, browOutL=1, lidL=3.6, lowL=2.4),
}

def one(m, side):
    """the mood as seen by one side of the face"""
    return {**m, **{k[:-1]: v for k, v in m.items() if k[-1] == side and len(k) > 1}}

def spine(m):
    """the line between the lips: two cubics, left corner -> middle -> right corner"""
    lx, ly = 381 + m['L'][0], 392 + m['L'][1]; rx, ry = 471 + m['R'][0], 384 + m['R'][1]; y = 394.5 + m['mid']
    return ([(lx, ly), (lx + 11, ly + (y - ly) * .72), (408, y), (424, y)], [(424, y), (440, y), (rx - 12, ry + (y - ry) * .72), (rx, ry)])

def split(b, u, tail):
    l = lambda p, q: (p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u)
    p01, p12, p23 = l(b[0], b[1]), l(b[1], b[2]), l(b[2], b[3]); a, c = l(p01, p12), l(p12, p23); d = l(a, c)
    return [d, c, p23, b[3]] if tail else [b[0], p01, a, d]

def band(A, B, top, bot):
    """closed shape around two cubics: offsets (start, c1, c2, middle, c3, c4, end) above and below"""
    P = A + B[1:]; up = [(x, y + o) for (x, y), o in zip(P, top)]; lo = [(x, y + o) for (x, y), o in zip(P, bot)][::-1]
    c = lambda q: ' C ' + ' '.join(f'{x} {y}' for x, y in q[:3]) + ' C ' + ' '.join(f'{x} {y}' for x, y in q[3:])
    return path(f'M {up[0][0]} {up[0][1]}' + c(up[1:]) + f' L {lo[0][0]} {lo[0][1]}' + c(lo[1:]) + ' Z')

def mouth(m):
    o = m['open']; A, B = spine(m)
    return band(A, B, (-.6, -1.6, -1.8, -1.2, -1.8, -1.6, -.6), (1, 2.2 + o * .62, 2.8 + o, 3 + o, 2.8 + o, 2.2 + o * .62, 1))

def teeth(m):
    s = m['open'] / 14; A, B = spine(m); A, B = split(A, .16, True), split(B, .86, False)
    t = [v * s for v in (1.6, 1.8, 1.8, 2, 1.8, 1.8, 1.6)]
    return band(A, B, t, [v * s for v in (2.6, 6.5, 9, 9.4, 9, 6.5, 2.6)])

def lip(m):
    o, d = m['open'], m['mid']
    y = 404 + d + o * .85
    return path(f'M 404 {y} C 412 {y+3.4} 438 {y+3.4} 446 {y-1.5} C 440 {y+7} 412 {y+8} 404 {y} Z')

def moustache(m):
    lx, ly = 368 + m['L'][0] * .9, 391 + m['L'][1] * (.75 if m['L'][1] < 0 else .5); rx, ry = 486 + m['R'][0] * .7, 389 + m['R'][1] * (.75 if m['R'][1] < 0 else .45)
    d = m['mid'] * .6 - max(m['L'][1], 0) * .25
    top = f'M {lx} {ly} C {lx+1} {ly-9} {lx+10} {ly-14} 391 {375+d} C 402 {372+d} 408 364 416 {365+d} C 426 {373+d} 444 {374+d} 452 {370+d} C 458 {366+d} 464 {366+d} {rx-15} {ry-19} C {rx-7} {ry-15} {rx} {ry-9} {rx} {ry}'
    bot = f'M {rx} {ry} C {rx-8} {ry-6} {rx-15} {ry-7} 461 {382+d+min(m["R"][1],0)*.3} C 450 {384+d} 440 {388+d} 428 {388.5+d} C 412 {389+d} 398 {388+d} 385 {389+d+min(m["L"][1],0)*.35} C {lx+12} {ly-1} {lx+5} {ly} {lx} {ly}'
    return poly(fur(top, 20, 2.6, .2, seed=12, side=1) + fur(bot, 22, 4, .1, seed=5, side=1)[1:])

def goatee(m):
    """what hangs from the moustache ends to the jaw, left and right, plus the soul patch"""
    o = m['open'] * .55 + m['mid'] * .5
    return poly(fur(f'M 410 {411+o} L 448 {409+o} L 440 {421+o} L 431 {436+o} L 420 {423+o} L 410 {411+o}', 15, 2.6, .1, seed=8, side=1, fade=False))

def strand(m, side):
    if side == 'L':
        lx, ly = 368 + m['L'][0] * .9, 391 + m['L'][1] * (.75 if m['L'][1] < 0 else .5)
        a = f'M {lx-1} {ly-8} C {lx-7} {ly+6} {lx-8} 404 362 416'; b = f'M 378 424 C {lx+3} 414 {lx} {ly+10} {lx+5} {ly-4}'
    else:
        rx, ry = 486 + m['R'][0] * .7, 389 + m['R'][1] * (.75 if m['R'][1] < 0 else .45)
        a = f'M {rx-5} {ry-5} C {rx-4} {ry+10} {rx-9} {ry+20} 468 428'; b = f'M 478 422 C {rx-2} 412 {rx+2} {ry+6} {rx+1} {ry-8}'
    return poly(fur(a, 9, 2.8, .3, seed=21, side=-1 if side == 'R' else 1) + fur(b, 9, 2.4, .2, seed=22, side=-1 if side == 'R' else 1))

def cheek(m, side):
    c = m['cheek']
    if side == 'L':
        x, y = m['L']; return path(f'M 397 349 C 384 {360} {372+x} {368+y*.4} {364+x} {384+y*.6} C {372+x+c} {370+y*.4+c} {386+c} {362+c} 397 349 Z')
    x, y = m['R']; return path(f'M 470 350 C 480 358 {486+x*.7} {366+y*.4} {489+x*.7} {380+y*.6} C {484+x*.7-c*.6} {368+y*.4+c} {478-c*.6} {360+c} 470 350 Z')

EYES = {  # outer, inner, top y, bottom y, centre x
    'L': dict(o=(348, 285), i=(406, 287), top=271, bot=295.5, cx=378, brow=((410, 256), (410, 267), (331, 266))),
    'R': dict(o=(502, 282), i=(450, 287), top=270.5, bot=294.5, cx=475, brow=((459, 259), (460, 268), (512, 262))),
}

def eye(m, side, closed=False):
    e = EYES[side]; (ox, oy), (ix, iy) = e['o'], e['i']; s = 1 if ix > ox else -1
    oy += m['outer']; t, b = e['top'] + m['lid'], e['bot'] - m['low'] * 1.6
    if closed: t = b = (e['top'] + 2 * e['bot']) / 3 ; t += 1; b += 1
    w = abs(ix - ox)
    # handles go past top/bottom so the curve reaches them
    return (f'M {ox} {oy} C {ox+s*w*.2} {t-1.5+m["outer"]*.6} {ox+s*w*.34} {t} {ox+s*w*.52} {t} C {ox+s*w*.76} {t} {ix-s*w*.1} {iy-6 if not closed else iy+2} {ix} {iy} ',
            f'C {ix-s*w*.1} {iy+2.5 if not closed else iy+2.2} {ox+s*w*.72} {b} {ox+s*w*.5} {b} C {ox+s*w*.3} {b} {ox+s*w*.12} {b-3 if not closed else b} {ox} {oy} Z')

def eye_open(m, side, closed=False): return path(''.join(eye(m, side, closed)))

def lid(m, side, closed=False):
    """upper lash line: the upper edge with weight, tail past the outer corner"""
    e = EYES[side]; up = eye(m, side, closed)[0]
    n = [float(v) for v in up.replace('M', '').replace('C', '').split()]
    P = [(n[k], n[k + 1]) for k in range(0, len(n), 2)]; s = 1 if P[-1][0] > P[0][0] else -1
    w = 4.6
    o = P[0]; i = P[-1]
    back = [(i[0], i[1]), (P[5][0], P[5][1] - w * .75), (P[4][0], P[4][1] - w), (P[3][0], P[3][1] - w), (P[2][0], P[2][1] - w), (P[1][0] - s * 1, P[1][1] - w * .6), (o[0] - s * 4, o[1] - 1 + (2 if closed else 0))]
    return path(f'M {o[0]-s*4} {o[1]-1+(2 if closed else 0)} L {o[0]} {o[1]} C ' + ' '.join(f'{x} {y+.9}' for x, y in P[1:4]) + ' C ' + ' '.join(f'{x} {y+(.9 if k < 2 else 0)}' for k, (x, y) in enumerate(P[4:])) +
                ' C ' + ' '.join(f'{x} {y}' for x, y in back[1:4]) + ' C ' + ' '.join(f'{x} {y}' for x, y in back[4:]) + ' Z')

def under(m, side, closed=False):
    """lower lash line"""
    e = EYES[side]; lo = eye(m, side, closed)[1]; up = eye(m, side, closed)[0]
    n = [float(v) for v in lo.replace('Z', '').replace('C', '').split()]
    P = [(n[k], n[k + 1]) for k in range(0, 12, 2)]; i = up.split()[-2:]; i = (float(i[0]), float(i[1])); w = 2.4
    return path(f'M {i[0]} {i[1]} C ' + ' '.join(f'{x} {y-.7}' for x, y in P[:3]) + ' C ' + ' '.join(f'{x} {y-(.7 if k < 2 else 0)}' for k, (x, y) in enumerate(P[3:])) +
                ' C ' + ' '.join(f'{x} {y}' for x, y in (P[4], (P[3][0], P[3][1] + w), (P[2][0], P[2][1] + w))) +
                f' C {P[1][0]} {P[1][1]+w} {P[0][0]} {P[0][1]+w*.6} {i[0]} {i[1]} Z')

def bag(m, side):
    """the line under the eye. Master's thesis, not attitude"""
    e = EYES[side]; (ox, oy), (ix, iy) = e['o'], e['i']; s = 1 if ix > ox else -1; w = abs(ix - ox)
    b = e['bot'] + 5.5 - m['low'] * .9; t = m['bag']
    return path(f'M {ix-s*1} {iy+9} C {ix-s*w*.14} {b+3.5} {ox+s*w*.6} {b+6} {ox+s*w*.28} {b+2.5} C {ox+s*w*.6} {b+6+t*1.3} {ix-s*w*.12} {b+4+t*1.3} {ix-s*1} {iy+9} Z')

def brow(m, side):
    I, O = m['browIn'], m['browOut']
    if side == 'L':
        up = f'M 331 {267+O} C 338 {259+O} 349 {252+O*.7} 363 {249+O*.4+I*.1} C 378 {249+I*.35} 396 {252+I*.8} 411 {255+I}'
        lo = f'M 411 {255+I} C 412 {260+I} 411 {265+I} 408 {268+I} C 396 {268+I*.85} 384 {263+I*.45} 372 {262+O*.25+I*.2} C 358 {260+O*.6} 344 {263+O*.9} 331 {267+O}'
    else:
        up = f'M 456 {258+I} C 464 {254+I*.8} 480 {249+I*.4+O*.2} 494 {249+O*.5} C 502 {250+O*.8} 507 {255+O} 510 {262+O}'
        lo = f'M 510 {262+O} C 505 {259+O} 499 {259+O*.7} 490 {260+O*.4+I*.2} C 480 {262+I*.5} 470 {266+I*.8} 459 {269+I} C 456 {266+I} 455 {262+I} 456 {258+I}'
    return poly(fur(up, 14, 2.4, .5 if side == 'R' else -.5, seed=31, side=1) + resample(sample(lo), 16)[1:])


# ───────── the whole sheet ─────────
def still():
    """(layer, name, d, fill, stroke, weight), bottom to top"""
    return [
        ('bust', 'neck', path(NECK), PAPER, INK, 6),
        ('bust', 'neck-shade', hatch(NECK_SHADE), INK, None, 0),
        ('bust', 'shirt', path(SHIRT), INK, None, 0),
        ('bust', 'collar', path(COLLAR), None, PAPER, 3),
        ('head', 'ear-r', path(EAR_R), PAPER, INK, 6),
        ('head', 'ear', path(EAR), PAPER, INK, 6),
        ('head', 'ear-in', path(EAR_IN), INK, None, 0),
        ('head', 'skull', path(HEAD), PAPER, INK, 6),
        ('head', 'hair', hair(), INK, None, 0),
        ('head', 'hair-fade', hatch(HAIR_FADE, 5.4, 1.7, 58, 5, 7), PAPER, None, 0),
        ('head', 'hair-light', hatch(HAIR_LIGHT, 5.4, 1.9, 58, 6), LIME, None, 0),
        ('head', 'beard', beard(), INK, None, 0),
    ]

def moving(name):
    """(name, d, fill) for one mood, bottom to top"""
    m = MOODS[name]; o = []
    for s in 'LR':
        q = one(m, s)
        o += [(f'eye{s}', eye_open(q, s), PAPER), (f'bag{s}', bag(q, s), INK), (f'under{s}', under(q, s), INK), (f'lid{s}', lid(q, s), INK), (f'brow{s}', brow(q, s), INK)]
    o += [('cheekL', cheek(one(m, 'L'), 'L'), INK), ('cheekR', cheek(one(m, 'R'), 'R'), INK), ('strandL', strand(m, 'L'), INK), ('strandR', strand(m, 'R'), INK),
          ('goatee', goatee(m), INK), ('mouth', mouth(m), INK), ('teeth', teeth(m), PAPER), ('lip', lip(m), INK), ('moustache', moustache(m), INK)]
    return o

def closed():
    m = MOODS['neutral']
    return [(f'{n}{s}', fn(m, s, True), INK) for s in 'LR' for n, fn in (('eye', eye_open), ('under', under), ('lid', lid))]

NOSES = [('nose-shade', hatch(NOSE_SHADE, 4.2, 1.6), INK), ('nose', path(NOSE), INK), ('nostril', path(NOSTRIL), INK)]
IRIS = {'L': (378, 282.5), 'R': (475, 281.5)}
IRIS_R = 12.2

def svg(mood):
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">', f'<rect width="{W}" height="{H}" fill="{PAPER}"/><circle cx="450" cy="530" r="400" fill="{LIME}" stroke="{INK}" stroke-width="6"/>']
    for _, n, d, fl, st, w in still(): o.append(f'<path d="{d}" fill="{fl or "none"}" stroke="{st or "none"}" stroke-width="{w}"/>')
    ms = moving(mood)
    for n, d, fl in ms:
        o.append(f'<path d="{d}" fill="{fl}"/>')
        if n.startswith('eye'):
            s = n[-1]; x, y = T(IRIS[s]); R = IRIS_R * K
            o.append(f'<clipPath id="c{s}"><path d="{d}"/></clipPath><g clip-path="url(#c{s})"><circle cx="{x}" cy="{y}" r="{R}" fill="{INK}"/><rect x="{x+3}" y="{y-13}" width="9" height="9" fill="{PAPER}"/></g>')
        if n == 'browR':
            for _, d2, f2 in NOSES: o.append(f'<path d="{d2}" fill="{f2}"/>')
    return '\n'.join(o) + '</svg>'

if __name__ == '__main__':
    import sys
    for m in MOODS: open(f'{sys.argv[1]}/{m}.svg', 'w').write(svg(m))
