"""Square 1080 x 1080 blueprint picture of the logo. Run next to nds_logo.py; it writes an HTML page to screenshot at 1080 x 1080."""
import os,sys;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
import nds_logo as n
N=1080;T='font-family="IBM Plex Sans Arabic,IBM Plex Sans,Segoe UI,sans-serif"'
def pic(bg,ink,mute,p,g,c1,c2,grid,shape,fill):
    s=7.6;cy=430;w=lambda v:f'{v/s:.3f}';seen={(round(X,2),round(y,2),r):(X,y,r) for (x,y),r in n.CIRCLES for X in(x,64-x)}.values()
    ring=''.join(f'<circle cx="{x:.3f}" cy="{y:.3f}" r="{r:.3f}" stroke="{c1 if r==n.RED else c2}"/>' for x,y,r in seen);dots=''.join(f'<circle cx="{X:.3f}" cy="{Y:.3f}" r="{w(7)}"/>' for x,Y in(n.TIP,n.SIDE,n.LOW,n.BLADE,n.END) for X in {x,64-x})
    t=f'translate({N/2-32*s:.2f} {cy-n.O[1]*s:.2f}) scale({s})'
    return f'<defs><pattern id="q" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="{grid}"/></pattern><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="#fff"/><stop offset=".78" stop-color="#000"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="{N}" height="{N}"><rect width="{N}" height="{N}" fill="url(#f)"/></mask></defs><rect width="{N}" height="{N}" fill="{bg}"/><g mask="url(#m)"><rect width="{N}" height="{N}" fill="url(#q)"/><g transform="{t}" fill="none" stroke-width="{w(1.4)}" opacity=".75">{ring}</g></g><g transform="{t}"><circle cx="32" cy="{n.O[1]}" r="{n.R}" fill="none" stroke="{mute}" stroke-width="{w(1.8)}" stroke-dasharray="{w(9)} {w(8)}"/><path d="{shape}" fill="{p}" fill-opacity="{fill}" stroke="{p}" stroke-width="{w(4)}" stroke-linejoin="round"/><path d="{n.GREEN}" fill="{g}" fill-opacity="{fill}" stroke="{g}" stroke-width="{w(4)}" stroke-linejoin="round"/><g fill="{bg}" stroke="{ink}" stroke-width="{w(3)}">{dots}</g></g><text x="{N/2}" y="940" text-anchor="middle" fill="{ink}" font-size="48" font-weight="500" {T}>NDS Vanilla</text>'
D=('#0c111b','#ffffff','#9da4ae','#e5e7eb','#54c08a','#fb7185','#7dabff','#151c29')
P={'outline-tint-dark':(D,n.LINED,.16)}
for k,(c,sh,f) in P.items(): open(os.path.join(H,f'{k}.html'),'w',encoding='utf-8').write(f'<meta charset="utf-8"><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="{N}" height="{N}">{pic(*c,sh,f)}</svg>')
