"""NDS Vanilla logo, drawn in open lines. Needs: pip install skia-pathops fonttools. Then shrink the SVGs: python scripts/optimize-assets.py docs-assets/img/logo --apply
Two circle sizes draw every outer curve: RED, and BLUE = 1.618 x RED for the lower edge of the leaves. The gap is as wide as the line. RED is the one size where the leaf comes out at 1.618 x the line, so blue, red, leaf and line are whole golden steps apart."""
import math,re
import pathops as P
from pathops import LineCap,LineJoin,op,PathOp
from fontTools.pens.svgPathPen import SVGPathPen
PHI=(1+5**.5)/2;RED=28.977504;BLUE=RED*PHI;LINE=RED/PHI**4;GAP=LINE
O_Y=35.40;O=(32.0,O_Y);R=35.0                                                        # outer circle: every tip sits on it at an exact angle
def tip(deg): a=math.radians(deg);return O[0]+R*math.sin(a),O[1]-R*math.cos(a)
TIP,SIDE,LOW,BLADE,END=tip(0),tip(45),tip(90),tip(120),tip(-150)
dist=math.dist
def through(p,q,r):                                                          # centre of the circle p -> q, clockwise on screen
    d=dist(p,q);h=math.sqrt(r*r-d*d/4);return (p[0]+q[0])/2-h*(q[1]-p[1])/d,(p[1]+q[1])/2+h*(q[0]-p[0])/d
def arc(pen,p,q,r,cw=True):
    c=through(p,q,r) if cw else through(q,p,r);a=math.atan2(p[1]-c[1],p[0]-c[0]);t=(math.atan2(q[1]-c[1],q[0]-c[0])-a)%(2*math.pi);t=t if cw else t-2*math.pi
    n=max(1,math.ceil(abs(t)/.4));s=t/n;k=4/3*math.tan(s/4);f=lambda w,e:(c[0]+r*(math.cos(w)-e*math.sin(w)),c[1]+r*(math.sin(w)+e*math.cos(w)))
    for i in range(n): pen.curveTo(f(a+i*s,k),f(a+(i+1)*s,-k),q if i==n-1 else f(a+(i+1)*s,0))
def shape(start,arcs,tail=(),mir=False):
    m=lambda p:(64-p[0],p[1]) if mir else p;z=P.Path();pen=z.getPen();pen.moveTo(m(start));cur=start
    for q,r,cw in arcs: arc(pen,m(cur),m(q),r,cw!=mir);cur=q
    for q in tail: pen.lineTo(m(q))
    pen.closePath();return z
def stroke(p,w,join=LineJoin.MITER_JOIN,lim=8):
    q=P.Path(p);q.stroke(w,LineCap.BUTT_CAP,join,lim);q.convertConicsToQuads(.0005);q.simplify(fix_winding=True);return q
def u(*a):
    r=a[0]
    for x in a[1:]: r=op(r,x,PathOp.UNION)
    return r
sub=lambda a,b:op(a,b,PathOp.DIFFERENCE);both=lambda a,b:op(a,b,PathOp.INTERSECTION);halo=lambda p:u(p,stroke(p,2*GAP,LineJoin.ROUND_JOIN))
# ---- leaves: one red circle on top, one blue below, both from tail tip to leaf tip
ca=through(END,BLADE,RED)                                                     # upper edge: one circle from tail tip to leaf tip
SAG=lambda r:r-math.sqrt(r*r-dist(END,BLADE)**2/4);THICK=SAG(RED)-SAG(BLUE)      # the two circles set how thick a leaf is
assert abs(THICK/LINE-PHI)<1e-6,"RED no longer fits the leaf tips: solve THICK = PHI * LINE again"
LA=[(BLADE,RED,True),(END,BLUE,False)]
leaves=[shape(END,LA,mir=x) for x in(False,True)];under=[shape(END,LA,[(60.5,95),(12,95)],x) for x in(False,True)];cut=u(*map(halo,leaves),*under)
box=P.Path();b=box.getPen();b.moveTo((0,0));b.lineTo((32,0));b.lineTo((32,80));b.lineTo((0,80));b.closePath()
green=u(leaves[0],sub(leaves[1],both(halo(leaves[0]),box)))
# ---- petals: one shape, five times; every petal points away from the same spot
middle=lambda y:shape((32,y),[(TIP,RED,True),((32,y),RED,True)])
lo,hi=42.0,49.0
for _ in range(40):                                                          # the bottom point stops exactly one gap above the leaves
    m=(lo+hi)/2;x=both(middle(m),cut)
    if len(list(x.segments)) and abs(x.area)>1e-6: hi=m
    else: lo=m
MB=lo;C=middle(MB);LEN=MB-TIP[1];SPOT=O
def base(t): q=dist(t,SPOT);return t[0]+(SPOT[0]-t[0])*LEN/q,t[1]+(SPOT[1]-t[1])*LEN/q
SIDEB,LOWB=base(SIDE),base(LOW)
U,L=([shape(b_,[(t,RED,True),(b_,RED,True)],mir=x) for x in(False,True)] for t,b_ in((SIDE,SIDEB),(LOW,LOWB)))
cs=through(SIDEB,SIDE,RED);assert cs[1]>O_Y,"wrong side: this circle must sit low, or it erases the petal"
h=math.sqrt(RED*RED-(cs[0]-32)**2);OPEN=shape((32,cs[1]+h),[((32,cs[1]-h),RED,True),((32,cs[1]+h),RED,True)])  # where the side petals' lower circles overlap: it opens the middle petal like the other four
def trim(p):                                                                  # a cut line never runs out into a thread: parts thinner than half a line go
    t=LINE/2;e=sub(p,stroke(p,t));return both(u(e,stroke(e,t,LineJoin.MITER_JOIN,6)),p)
def petals():
    inner=lambda p:both(p,stroke(p,2*LINE));hU=u(halo(C),*map(halo,U))
    out=[sub(sub(inner(C),cut),OPEN)]+[sub(sub(inner(p),halo(C)),cut) for p in U]+[sub(sub(inner(p),hU),cut) for p in L]
    return [trim(p) for p in out]
def d(*ps):
    o=''
    for p in ps:
        q=P.Path(p);q.convertConicsToQuads(.0005);s=SVGPathPen(None,ntos=lambda v:f'{v:.3f}'.rstrip('0').rstrip('.'));q.draw(s);o+=s.getCommands()
    return o
LINED,GREEN=d(*petals()),d(green)
CIRCLES=[(through((32,MB),TIP,RED),RED),(through(SIDEB,SIDE,RED),RED),(through(SIDE,SIDEB,RED),RED),(through(LOWB,LOW,RED),RED),(through(LOW,LOWB,RED),RED),(ca,RED),(through(END,BLADE,BLUE),BLUE)]
VIEW=f'-4.5 {round(O[1]-36.5,2):g} 73 73'
if __name__=='__main__':
    import sys,os
    out=sys.argv[1] if len(sys.argv)>1 else '.';NS=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VIEW}"'
    def put(n,x): open(os.path.join(out,n),'w',newline='\n').write(x+'\n');print(n,len(x),'bytes')
    two=lambda p,g:f'{NS}><path fill="{p}" d="{LINED}"/><path fill="{g}" d="{GREEN}"/></svg>'
    put('logo.svg',f'{NS} fill="currentColor"><path d="{LINED}{GREEN}"/></svg>');put('logo-color.svg',two('#161616','#1b8354'));put('logo-color-dark.svg',two('#e5e7eb','#54c08a'))
    put('favicon.svg',f'{NS}><style>@media (prefers-color-scheme:dark){{.p{{fill:#e5e7eb}}.s{{fill:#54c08a}}}}</style><path class="p" fill="#161616" d="{LINED}"/><path class="s" fill="#1b8354" d="{GREEN}"/></svg>')  # light colors stay on the paths: SVGO drops the dark ones otherwise
    print('circles %.2f %.2f | line %.2f gap %.2f leaf %.2f'%(RED,BLUE,LINE,GAP,THICK));print('tips off the outer circle:',*('%.4f'%(dist(p,O)-R) for p in(TIP,SIDE,LOW,BLADE,END)));print('middle petal bottom %.2f, tail end %.2f %.2f'%(MB,*END))
