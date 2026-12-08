import math
G='#17453b'; Y='#bd9f5a'; I='#f7f2e8'; N='#14294a'
pt=lambda ps:'M'+' L'.join('%.1f %.1f'%p for p in ps)+'Z'
# ---- arches as point lists
def horse(cx,base,r,cy,open_=22,k=.80):
    a0=math.radians(max(open_,32)); k=math.cos(a0); ps=[(cx-r*k,base)]
    n=40
    for i in range(n+1):
        t=math.pi+a0-(math.pi+2*a0)*i/n
        ps.append((cx+r*math.cos(t),cy-r*math.sin(t)))
    ps.append((cx+r*k,base)); return ps
def ogive(cx,base,w,top,h):
    ps=[(cx-w,base)]
    for i in range(11):
        t=i/10; ps.append((cx-w*math.cos(t*math.pi/2)**.8 if t<1 else cx,top+h-h*math.sin(t*math.pi/2)**1.0))
    L=ps[1:-1]; ps+= [(2*cx-x,y) for x,y in reversed(L)]
    ps.append((cx+w,base)); return ps
def box(x0,y0,x1,y1): return [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
def merlons(x0,x1,y,n,h,f=.56):
    w=(x1-x0)/(n-1+f); return [box(x0+i*w,y-h,x0+i*w+w*f,y+.6) for i in range(n)]
# ---- stroke letters (own drawing, cap height 100)
GL={'I':(0,'M0 0V100'),'U':(76,'M0 0V62A38 38 0 0 0 76 62V0'),'Y':(86,'M0 0L43 54L86 0M43 52V100'),
'B':(74,'M0 100V0H42A24 24 0 0 1 42 48H0H46A26 26 0 0 1 46 100H0V0'),
'S':(72,'M68 15C60 5 50 0 37 0C18 0 5 10 5 25C5 41 18 45 37 49C57 53 72 58 72 75C72 91 57 100 37 100C21 100 9 94 0 84'),
'M':(88,'M0 100V0L44 62L88 0V100'),'E':(58,'M58 0H0V100H58M0 49H52'),'Z':(68,'M0 0H68L0 100H70'),'N':(76,'M0 100V0L76 100V0'),
'P':(66,'M0 100V0H38A29 29 0 0 1 38 58H0'),'L':(54,'M0 0V100H54'),'A':(86,'M0 100L43 0L86 100M15 67H71'),'T':(76,'M0 0H76M38 0V100'),
'F':(56,'M56 0H0V100M0 50H50'),'O':(100,'M0 50A50 50 0 1 1 100 50A50 50 0 1 1 0 50Z'),'R':(68,'M0 100V0H38A28 28 0 0 1 38 56H0M34 56L68 100')}
def word(s,x,y,h,sw,gap,col,anchor='start'):
    k=h/100; out=[]; adv=0
    for i,c in enumerate(s):
        if s[i-1:i+1] in('LA','AT','PL') and i: adv-=14
        if c==' ': adv+=gap*.4+26; continue
        b={'İ':'I','Ü':'U'}.get(c,c); w,d=GL[b]
        extra=''
        if c=='İ': extra='<circle cx="0" cy="-34" r="%.1f" fill="%s"/>'%(sw*.52,col)
        if c=='Ü': extra='<circle cx="15" cy="-34" r="{0}" fill="{1}"/><circle cx="61" cy="-34" r="{0}" fill="{1}"/>'.format(sw*.52,col)
        out.append('<g transform="translate(%.1f 0)"><path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-miterlimit="3"/>%s</g>'%(adv,d,col,sw,extra)); adv+=w+gap
    W=(adv-gap+sw)*k; ox=x+sw*k/2-(W/2 if anchor=='middle' else 0)
    return '<g transform="translate(%.1f %.1f) scale(%.4f)">%s</g>'%(ox,y,k,''.join(out)),W
# ---- parts
def cap(ink,dx=0,dy=0,s=1):
    return f'<g transform="translate({dx} {dy}) scale({s})" fill="{ink}"><path d="M0 14L131 0L242 84L107 97Z"/><path d="M43 58L104 106L180 99L169 137Q150 144 95 141Q60 124 32 98Z"/><path d="M214 88h6v38h-6z"/><circle cx="217" cy="133" r="9"/><path d="M211 140h12l6 12v23q-12 5-23 0v-23z"/></g>'
def gate_persp(ink):
    sk=lambda ps,m=-.115:[(x,y+m*(x-640)) for x,y in ps]
    P=lambda *L:''.join(pt(sk(p)) for p in L)
    o=''
    # crest
    o+=P(box(681,296,757,326),box(689,303,749,326)[::-1])
    o+=P(*merlons(683,755,297,6,9,.6))
    o+=P([(719+9*math.cos(t*.3),314+9*math.sin(t*.3)) for t in range(21)])
    # attic bands
    o+=P(box(624,326,822,354),box(632,333,814,347)[::-1])
    o+=P(box(630,354,818,394),box(639,361,809,386)[::-1])
    # body edges
    o+=P(box(634,394,642,552)); o+=P(box(808,394,817,552))
    # panels
    o+=P(box(651,404,675,424),box(775,404,799,424))
    # main arch: reveal
    o+=P(horse(724,552,44,462,24,.80),horse(734,556,29,470,24,.72)[::-1])
    o+=P(ogive(662,552,11,478,20),ogive(786,552,11,478,20))
    o+=P(box(658,446,666,466),box(782,446,790,466))
    # left tower
    o+=P(box(550,430,642,449)); o+=P(*merlons(550,640,431,6,14)); o+=P(box(556,448,563,552))
    o+=P(ogive(600,552,15,472,24)); o+=P(box(595,456,605,465))
    # right tower
    o+=P(box(817,430,912,449)); o+=P(*merlons(817,910,431,6,14)); o+=P(box(817,448,825,552)); 
    o+=P(ogive(864,552,17,472,26)); o+=P(box(859,456,869,465))
    s=''
    # side faces
    a=sk([(821,326)])[0]; b=sk([(810,440)])[0]
    s+=pt([a,(868,348),(868,372),(858,380),(858,406),b,sk([(810,330)])[0]])
    s+=pt([sk([(912,416)])[0],(962,404),(962,552),sk([(905,552)])[0],sk([(905,449)])[0],sk([(912,449)])[0]])
    return o,s
def A(ink,gold):
    o,s=gate_persp(ink)
    cx,cy,R,r=728,360,238,219
    ring=f'M{cx} {cy-R}'  # broken ring, drawn as stroke
    def p(a,rad=228.5): t=math.radians(a); return cx+rad*math.cos(t),cy+rad*math.sin(t)
    a0,a1=-86,-13
    x0,y0=p(a0);x1,y1=p(112);x2,y2=p(a1);x3,y3=p(20)
    ringp=f'<path d="M{x0:.1f} {y0:.1f}A228.5 228.5 0 0 0 {x1:.1f} {y1:.1f}M{x2:.1f} {y2:.1f}A228.5 228.5 0 0 1 {x3:.1f} {y3:.1f}" fill="none" stroke="{ink}" stroke-width="19"/>'
    clip='<clipPath id="ca"><path d="M490 100H960V420Q905 520 735 556Q690 564 600 560L490 420Z"/></clipPath><clipPath id="cb"><circle cx="728" cy="360" r="222"/></clipPath>'
    swoosh=f'<path d="M604 602C772 616 928 568 984 476C1008 436 1005 398 988 366C990 424 968 466 905 508C825 560 720 592 604 602Z" fill="{gold}"/>'
    return f'<defs>{clip}</defs>{ringp}<g clip-path="url(#cb)"><g clip-path="url(#ca)"><path d="{o}" fill="{ink}" fill-rule="nonzero"/><path d="{s}" fill="{ink}"/></g></g>{swoosh}{cap(ink,775,112,1)}'
def gate_front(simple=False):
    o='';c=100
    P=lambda *L:''.join(pt(p) for p in L)
    if simple:
        o+=P(box(66,60,134,150)); o+=P(box(60,74,140,82)); o+=P(box(82,48,118,62))
        o+=P(box(32,92,66,150),box(134,92,168,150)); o+=P(*merlons(30,66,92,3,10),*merlons(134,170,92,3,10))
        h=P(horse(100,151,21,114,24,.8))
        return o,h
    o+=P(box(66,56,134,150),box(62,60,138,66),box(60,74,140,80),box(82,44,118,57)); o+=P([(100,34),(107,44),(93,44)]); o+=P(*merlons(82,118,45,5,5))
    o+=P(box(34,96,66,150),box(134,96,166,150),box(31,92,69,98),box(131,92,169,98)); o+=P(*merlons(31,66,93,5,7),*merlons(134,169,93,5,7))
    h=P(box(74,84,126,91)); h+=P(horse(100,151,20,117,24,.8)); h+=P(ogive(76,151,4.6,124,10),ogive(124,151,4.6,124,10))
    h+=P(box(68,69,132,71.5)); h+=P(ogive(50,151,7,118,11),ogive(150,151,7,118,11)); h+=P([(50+4.4*math.cos(t*.3),107+4.4*math.sin(t*.3)) for t in range(21)],[(150+4.4*math.cos(t*.3),107+4.4*math.sin(t*.3)) for t in range(21)])
    h+=P([(100+4.6*math.cos(t*.3),51+3.4*math.sin(t*.3)) for t in range(21)])
    return o,h
def B(ink,gold,paper):
    o,h=gate_front()
    return f'<circle cx="100" cy="100" r="98" fill="{ink}"/><circle cx="100" cy="100" r="90" fill="none" stroke="{gold}" stroke-width="2.6"/><g transform="translate(0 4)"><path d="{o}" fill="{paper}"/><path d="{h}" fill="{ink}"/><path d="M30 156H170" stroke="{gold}" stroke-width="4"/></g>'
def Bfav(ink,gold,paper):
    o,h=gate_front(True)
    return f'<circle cx="100" cy="100" r="100" fill="{ink}"/><g transform="translate(0 2)"><path d="{o}" fill="{paper}"/><path d="{h}" fill="{ink}"/><path d="M28 157H172" stroke="{gold}" stroke-width="9"/></g>'
def C(ink,gold,heavy=False):
    w=19 if not heavy else 23
    d=pt(horse(100,196,60,132,36))+pt(horse(100,196,60-w,132,36)[::-1])
    return (f'<mask id="mc{int(heavy)}" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200"><rect width="200" height="200" fill="#fff"/><path d="M100 -2L206 46L100 94L-6 46Z" fill="#000"/></mask>'
     f'<g mask="url(#mc{int(heavy)})"><path d="{d}" fill="{ink}"/></g>'
     f'<path d="M100 6L190 46L100 86L10 46Z" fill="{ink}"/><path d="M180 50V104" stroke="{gold}" stroke-width="{7 if not heavy else 11}"/><path d="M180 98l9 30h-18z" fill="{gold}"/>')
def D(ink,gold,n=9):
    out=[];cx,cy=100,94;ro,ri=88,50
    a0=-30;tot=180+60
    for i in range(n):
        g=1.2
        t0=math.radians(180-a0-tot*i/n-g); t1=math.radians(180-a0-tot*(i+1)/n+g)
        # angle measured CCW, y up
        arc=lambda r,s,e:[(cx+r*math.cos(s+(e-s)*k/8),cy-r*math.sin(s+(e-s)*k/8)) for k in range(9)]
        out.append(f'<path d="{pt(arc(ro,t0,t1)+arc(ri,t1,t0))}" fill="{gold if i%2 else ink}"/>')
    base=cy+ri*math.sin(math.radians(30)); xo=ro*math.cos(math.radians(30)); xi=ri*math.cos(math.radians(30))
    yb=196; y0=cy+ro*math.sin(math.radians(30))+4
    for s in(-1,1):
        xs=sorted([cx+s*(xi-1),cx+s*(xo+3)])
        out.append(f'<path d="{pt(box(xs[0]+3,y0+12,xs[1]-3,yb))}" fill="{ink}"/><path d="{pt(box(xs[0]-3,y0,xs[1]+3,y0+9))}" fill="{ink}"/>')
    return ''.join(out)
marks={'A':('480 100 540 520',A),'B':('0 0 200 200',lambda i,g:B(i,g,I if i!=I else G)),'C':('0 0 200 200',C),'D':('0 0 200 200',D)}
def svg(vb,b,extra=''): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" {extra}>{b}</svg>'
def inner(k,ink,gold,x,y,w,h):
    vb,f=marks[k]; return f'<svg x="{x}" y="{y}" width="{w}" height="{h}" viewBox="{vb}">{f(ink,gold)}</svg>'
def horiz(k,ink,gold):
    a,w1=word('İÜ YBS',222,74,76,20,40,ink); b,w2=word('MEZUN PLATFORMU',222,172,20,15,52,ink)
    s=w1/w2; 
    return inner(k,ink,gold,0,10,200,190)+a+b,222+max(w1,w2)+14
def vert(k,ink,gold):
    a,_=word('İÜ YBS',260,296,84,24,44,ink,'middle'); b,w=word('MEZUN PLATFORMU',260,408,21,15,46,ink,'middle')
    l=260-w/2; return inner(k,ink,gold,135,0,250,240)+a+b+f'<path d="M{l-62:.0f} 418H{l-18:.0f}M{l+w+18:.0f} 418H{l+w+62:.0f}" stroke="{gold}" stroke-width="4"/>'
def fav(k,ink,gold):
    if k=='A': # cap + arch simplified in ring
        o,h=gate_front(True)
        return f'<g transform="translate(-4 14)"><path d="{o}" fill="{ink}"/><path d="{h}" fill="{I if ink!=I else G}"/></g><path d="M10 176C96 204 190 176 196 112C206 176 110 220 10 176Z" fill="{gold}"/>'+cap(ink,78,0,.46)
    if k=='B': return Bfav(ink,gold,I)
    if k=='C': return C(ink,gold,True)
    return D(ink,gold,7)
if __name__=='__main__':
    for k in 'ABCD':
        for nm,ink,gold in(('yesil',G,Y),('acik',I,'#d3b468'),('lacivert',N,'#c5a35a')):
            h,w=horiz(k,ink,gold)
            open(f'{k}-yatay-{nm}.svg','w').write(svg(f'-10 0 {w+10:.0f} 220',h)); open(f'{k}-dikey-{nm}.svg','w').write(svg('0 0 520 450',vert(k,ink,gold)))
        open(f'{k}-favicon.svg','w').write(svg('0 0 200 200',fav(k,G,Y)))
    nm={'A':'Kapı, kep ve altın kavis (attığın logoya en yakın)','B':'Yuvarlak kapı mührü','C':'Kep ve at nalı kemer','D':'Çizgili Beyazıt kemeri'}
    H='<meta charset=utf-8><style>body{margin:0;background:#e9e6df;font:600 22px Inter,system-ui;color:#222}.g{display:grid;grid-template-columns:1fr 1fr;gap:24px;padding:24px}.c{background:#fff}.t{padding:18px 24px;border-bottom:1px solid #ddd}.v{display:block;height:330px;margin:24px auto}.h{height:84px;background:#f7f2e8;display:flex;align-items:center;padding:0 24px}.h svg{height:60px}.k{background:#0d1b2e}.f{display:flex;gap:28px;align-items:center;padding:18px 24px}</style><div class=g>'
    for k in 'ABCD':
        h,w=horiz(k,G,Y);hk,_=horiz(k,I,'#d3b468');vb=f'-4 0 {w+10:.0f} 210'
        H+=f'<div class=c><div class=t>{k} · {nm[k]}</div>{svg("0 0 520 440",vert(k,G,Y),"class=v")}<div class=h>{svg(vb,h)}</div><div class="h k">{svg(vb,hk)}</div><div class=f>'+''.join(svg('0 0 200 200',fav(k,G,Y),f'width={z} height={z}') for z in(96,48,32,16))+'<span style="font-size:16px;font-weight:400">favicon</span></div></div>'
    open('sheet.html','w').write(H+'</div>')
