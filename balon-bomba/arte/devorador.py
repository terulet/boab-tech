# DEVORADOR: trituradora de asteroides. Boca de tuneladora con tres coronas de dientes y plasma dentro, cuatro garras y propulsores
from duro import *
grupo('cuerpo',6.0); G=.026; C=(0,2.75)
rr=lambda p:L(p[0],p[1]-2.75)
def cu(p):
    d=torno(p,(0,2.75,0),'z',curva([(-2.55,2.05),(-2.2,2.30),(-1.0,2.42),(.6,2.25),(2.0,1.62),(2.7,1.15)],5,False)); d=re(d,torno(p,(0,2.75,0),'z',[(-3.2,1.98),(-2.4,1.80),(-1.0,1.0),(-.4,.0)]),.03); A=np.arctan2(p[0],p[1]-2.75); k=np.abs(((A/6.28318*8)%1)-.5)/8*6.28318*rr(p)
    d=re(d,mx(k-.05,2.0-rr(p) if 0 else 1.5-rr(p),np.abs(p[2]+.2)-2.0),.015); d=re(d,mx(np.abs(np.abs(p[2]+.7)-.85)-.025,1.4-rr(p)),.012); return d+rui(p,.7,2)*.006
pieza('blanco',cu,G)
def pla(p):
    A=np.arctan2(p[0],p[1]-2.75); k=np.abs((((A/6.28318*8)+.0)%1)-.5)*8/8; s=np.abs(torno(p,(0,2.75,0),'z',curva([(-2.55,2.05),(-2.2,2.30),(-1.0,2.42),(.6,2.25),(2.0,1.62),(2.7,1.15)],5,False))-.06)-.06; v=np.abs((((A/6.28318*8)+.5)%1)-.5); return mx(s,(v-.33)*1.6,np.abs(p[2]+.7)-.72)
pieza('negro',pla,G); PR=[(np.sin(a+o)*9,2.75+np.cos(a+o)*9,z) for a in np.arange(8)*.7854 for o in(-.20,.20) for z in(-1.3,-.1)]
for x,y,z in PR: pass
def pe(p):
    P=[]
    for x,y,z in PR: a=np.arctan2(x,y-2.75); r=np.interp(z,[-1.3,-.1],[2.52,2.50]); P.append((np.sin(a)*r,2.75+np.cos(a)*r,z))
    return pun(p,P,.055,.7)
pieza('cromo',pe,.016,bajo=0)
# boca: aro y coronas de dientes
def aro(p): return u(torno(p,(0,2.75,0),'z',curva([(-2.95,1.86),(-2.98,2.10),(-2.72,2.38),(-2.30,2.44),(-2.25,2.2),(-2.5,1.85)],4,True)) if 0 else re(cil3(p,(0,2.75,-2.62),'z',2.42,.32,.08),cil3(p,(0,2.75,-2.6),'z',1.92,1.,.03),.03),mx(np.abs(rr(p)-2.42)-.08,np.abs(polar(p,(0,2.75,0),'z',16)[1])-.16,np.abs(p[2]+2.6)-.24))
pieza('oscuro',aro,G)
def die(p):
    o=[]
    for n,r0,r1,z,w,f in((16,1.98,1.18,-2.62,.20,0),(12,1.62,.86,-2.05,.18,.26),(9,1.22,.50,-1.50,.17,.1)):
        a,b,e=polar(p,(0,2.75,z),'z',n,f); t=np.clip((r0-a)/(r0-r1),0,1); o.append(mx(np.abs(b)-w*(1-t)**.8,np.abs(e+t*.42)-.11*(1-t)-.012,a-r0-.10,r1-a)*.8)
    return u(*o)
pieza('hueso',die,.022); pieza('acero',lambda p:u(*[mx(np.abs(rr(p)-r)-.13,np.abs(p[2]-z)-.13) for r,z in((1.70,-2.05),(1.30,-1.50))]),G); pieza('luzm',lambda p:sph(p,(0,2.75,-.55),.78)+rui(p,2,3)*.12,.03); pieza('luzc',lambda p:u(tor(p,(0,2.75,-2.96),2.16,.035,'z'),mx(np.abs(rr(p)-1.98)-.05,np.abs(p[2]+2.30)-.03)),.018)
# garras
AN=(45,135,225,315)
def gar(p,k):
    o=[]
    for a in AN:
        q=rot(mv(p,(0,2.75,0)),'z',a); B=(0,2.45,-.6); E1=(0,3.35,-1.7); E2=(0,3.05,-3.3); E3=(0,2.05,-4.15)
        if k==0: o+=[mx(np.abs(q[0])-.24,pol(q[2],q[1],[(-.2,2.2),(-1.0,2.2),(-1.95,3.12),(-1.75,3.58),(-1.3,3.52),(-.2,2.75)])),mx(np.abs(q[0])-.19,pol(q[2],q[1],[(-1.5,3.2),(-1.7,3.6),(-3.2,3.42),(-3.45,3.0),(-3.2,2.78)]))]
        elif k==1: o+=[mx(np.abs(q[0])-(.15-.05*np.clip((-q[2]-3.3)/.9,0,1)),pol(q[2],q[1],[(-3.05,3.30),(-3.75,3.22),(-4.25,2.62),(-4.05,1.55),(-3.85,2.35),(-3.40,2.78)]))]
        elif k==2: o+=[cil(q,(-.34,*E1[1:]),(.34,*E1[1:]),.27,.03),cil(q,(-.30,*E2[1:]),(.30,*E2[1:]),.24,.03),cil(q,(-.36,2.45,-.55),(.36,2.45,-.55),.30,.03)]
        else: o+=[cap(q,(s*.30,2.75,-.5),(s*.30,3.55,-1.55),.075) for s in(-1,1)]+[cap(q,(0,3.72,-1.7),(0,3.45,-3.0),.07)]
    return u(*o)
pieza('blanco',lambda p:gar(p,0)-.02,G); pieza('hueso',lambda p:gar(p,1),G); pieza('oscuro',lambda p:gar(p,2),G); pieza('cromo',lambda p:gar(p,3),.02)
# popa: propulsores, depósitos y radiadores
def pro(p): o=[re(torno(mir(p),(x,y,2.6),'z',curva([(-.5,.30),(.0,.42),(.7,.62),(1.2,.72)],4,False)),torno(mir(p),(x,y,2.6),'z',[(.2,.0),(.35,.35),(1.4,.70)]),.01) for x,y in((.85,3.35),(.85,2.05))]; return u(*o)
pieza('oscuro',pro,G); pieza('luzc',lambda p:u(*[cil3(mir(p),(x,y,3.05),'z',.40,.06) for x,y in((.85,3.35),(.85,2.05))]),.024)
pieza('ama',lambda p:u(*[cap(mir(p),(2.15,2.75,.8),(2.0,2.75,2.3),.42)]),G); pieza('acero',lambda p:u(*[tor(mir(p),(2.13-z*.03,2.75,z+.8),.43,.05,'z') for z in(0,.75,1.5)],tubo(mir(p),[(1.95,3.15,1.2),(1.4,3.9,1.0),(.6,4.3,.6)],.08),tubo(mir(p),[(1.9,2.3,2.4),(1.4,1.5,2.0),(.7,1.1,1.0)],.08),*[cap(p,(x,4.4,1.2),(x*1.4,5.7,1.9),.03,.015) for x in(-.35,.35)]),.02)
pieza('luz',lambda p:u(*[box(rot(mv(p,(0,2.75,0)),'z',a),(0,2.40,.55),(.30,.05,.06),.02) for a in(0,90,180,270)]),.022)
guarda('devorador',[('cuerpo',0,0,0,1)])
