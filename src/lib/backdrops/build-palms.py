"""Draws the palms of the GTA VI theme backdrop. Run: python3 build-palms.py . (writes the two SVGs)."""
import math,random
def frond(cx,cy,ang,L,rng):
    """one frond: a drooping spine with leaflets on both sides"""
    ux,uy=math.cos(ang),math.sin(ang)
    c=abs(ux);droop=L*((.10+.42*c*c) if uy<0 else (.18+.25*c))*rng.uniform(.8,1.2)
    ex,ey=cx+ux*L,cy+uy*L+droop
    mx,my=cx+ux*L*.5,cy+uy*L*.62-L*(.14*c+.04)
    B=lambda t:((1-t)**2*cx+2*t*(1-t)*mx+t*t*ex,(1-t)**2*cy+2*t*(1-t)*my+t*t*ey)
    D=lambda t:(2*(1-t)*(mx-cx)+2*t*(ex-mx),2*(1-t)*(my-cy)+2*t*(ey-my))
    out=[]
    N=17; up=[];dn=[]
    for i in range(7):
        t=i/6;x,y=B(t);dx,dy=D(t);l=math.hypot(dx,dy) or 1;w=L*.016*(1-t)+.4
        up.append((x-dy/l*w,y+dx/l*w));dn.append((x+dy/l*w,y-dx/l*w))
    out.append(up+dn[::-1])
    for i in range(N):
        t=.10+.90*i/(N-1)
        x,y=B(t);dx,dy=D(t);l=math.hypot(dx,dy) or 1;dx/=l;dy/=l
        ln=L*.23*(math.sin(math.pi*min(1,(t*.80+.16)))**.7)*rng.uniform(.8,1.15)
        for s in (1,-1):
            a=math.radians(rng.uniform(38,52)*(1-.5*t))*s
            vx=dx*math.cos(a)-dy*math.sin(a);vy=dx*math.sin(a)+dy*math.cos(a)
            tx,ty=x+vx*ln,y+vy*ln+ln*.22
            w=L*.029
            out.append([(x-dx*w,y-dy*w),(x+vx*ln*.5-dx*w*.2,y+vy*ln*.5+ln*.06),(tx,ty),(x+vx*ln*.5+dx*w*.9,y+vy*ln*.5+ln*.10),(x+dx*w,y+dy*w)])
    return out
def palm(cx,cy,R,base,by,w,seed,n=11):
    rng=random.Random(seed);ps=[]
    for i in range(n):
        a=math.radians(-222+264*i/(n-1)+rng.uniform(-7,7))
        ps+=frond(cx,cy,a,R*rng.uniform(.86,1.1)*(.92 if abs(math.cos(a))<.4 else 1),rng)
    # trunk: gently curved, wider at the foot
    l=[];r=[]
    for i in range(13):
        t=i/12;x=cx+(base-cx)*(t**1.7);y=cy+(by-cy)*t;hw=w*(.34+.30*t)+(w*.16 if i%2 else 0)*.35
        l.append((x-hw,y));r.append((x+hw,y))
    ps.append(l+r[::-1])
    return ps
def path(ps):
    d=''
    for p in ps:
        # same winding everywhere, so overlaps never punch holes
        if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))<0:p=p[::-1]
        px,py=round(p[0][0],1),round(p[0][1],1);d+=f'M{px:g} {py:g}l'
        seg=[]
        for x,y in p[1:]:
            x,y=round(x,1),round(y,1);seg.append(f'{round(x-px,1):g} {round(y-py,1):g}');px,py=x,y
        d+=' '.join(seg).replace(' -','-')+'z'
    return d
def svg(W,palms,f):
    body=''.join(f'<path fill="{c}" fill-opacity="{o}" d="{path(palm(*a))}"/>' for a,c,o in palms)
    open(f,'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 900" width="{W}" height="900">{body}</svg>')
import sys
O=sys.argv[1]
P='#8c1a92'
svg(450,[((262,400,150,243,915,15,5,10),P,.30),((166,540,52,160,915,9,8,8),P,.28),((24,505,76,-2,915,10,3,8),P,.32),((112,262,235,52,915,30,11,11),P,.50)],O+'/gta6-palms-left.svg')
svg(430,[((222,610,74,198,915,11,4,8),P,.34),((256,236,225,278,915,33,23,11),P,.50)],O+'/gta6-palms-right.svg')
