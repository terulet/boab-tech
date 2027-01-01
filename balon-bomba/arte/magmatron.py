# MAGMATRON: perforadora de seis patas. Broca espiral, caldera al rojo en una jaula, pistones y chimeneas
from duro import *
grupo('cuerpo',6.2); G=.026
LAD=[(-2.2,2.3),(-2.6,2.9),(-2.1,3.9),(-.6,4.5),(1.9,4.4),(3.0,3.6),(2.9,2.4),(2.0,1.9),(-1.4,1.9)]; ANC=[(-2.8,.9),(-1.2,1.75),(1.2,1.85),(3.1,1.15)]; SEC=[(1.9,.45),(2.7,0),(3.4,0),(4.5,.55)]
B0=lambda p:casco(p,LAD,ANC,SEC,.05)
def cu(p): d=B0(p); d=re(d,cil3(p,(0,4.3,.6),'y',1.20,1.1,.03),.03); d=re(d,mx(lamas(mir(p),(1.8,3.05,.6),(.25,.42,1.0),9,'z',.5),-9),.012); return d+rui(p,.7,3)*.02
pieza('blind',cu,G)
pieza('roca',lambda p:mx(B0(p)-.16+rui(p,1.1,4)*.42+.10,-(L(p[0],p[2]-.6)-1.45),2.6-p[1],p[2]-2.4),.032)
def pla(p): s=np.abs(B0(p)-.05)-.05; return u(mx(s,placa(p,[(-2.0,2.7),(-1.7,3.7),(-.9,4.0),(-.9,2.6)],'x',.3,3)),mx(s,np.abs(p[0])-.6,p[2]+1.3,3.1-p[1]),mx(s,placa(p,[(1.9,2.7),(1.9,3.9),(2.5,3.6),(2.6,2.7)],'x',.3,3)))
pieza('oscuro',pla,G); perno(pla,[(9,y,z) for y,z in((2.8,-1.8),(3.5,-1.6),(3.7,-1.05),(2.75,-1.05),(2.85,2.05),(3.6,2.05),(3.4,2.4))],(-1,0,0),.055); perno(pla,[(-9,y,z) for y,z in((2.8,-1.8),(3.5,-1.6),(3.7,-1.05),(2.75,-1.05),(2.85,2.05),(3.6,2.05),(3.4,2.4))],(1,0,0),.055)
# caldera
pieza('luza',lambda p:sph(p,(0,4.15,.6),1.02)+rui(p,2.2,3)*.10,.03)
def jau(p): q=mv(p,(0,4.15,.6)); R=L(*q); A=np.arctan2(q[0],q[2]); return u(mx(np.abs(R-1.22)-.055,np.abs(((A/6.28318*10)%1)-.5)/10*6.28318*L(q[0],q[2])-.07,-q[1]-.1),mx(np.abs(R-1.22)-.075,np.abs(np.abs(q[1]-.55)-.0)-.07),tor(p,(0,4.42,.6),1.25,.13,'y'),mx(np.abs(R-1.24)-.08,.30-(1.24-q[1]),q[1]*0+(1.10-q[1])) if 0 else cil3(p,(0,5.40,.6),'y',.28,.09))
pieza('oscuro',jau,.024)
# broca
def bro(p):
    t=(-p[2]-2.5); R=L(p[0],p[1]-2.95); r=np.interp(t,[0,.5,2.4,2.9],[1.02,.98,.22,.0]).astype(F); A=np.arctan2(p[1]-2.95,p[0]); h=np.abs(((A/6.28318*2+t*1.25)%1)-.5); return mx(R-r*(.80+.34*(np.clip(.30-h,0,.12)/.12)),-t,t-2.88)*.75
pieza('acero',bro,.022)
DI=[]
for i in range(17):
    t=.16+i*.150; a=-(t*1.25)*np.pi; r=float(np.interp(t,[0,.5,2.4,2.9],[1.02,.98,.22,.0]))
    for w in(0,np.pi): DI.append((np.cos(a+w),np.sin(a+w),r,t))
pieza('hueso',lambda p:u(*[cap(p,(c*r*.92,2.95+s_*r*.92,-2.5-t),(c*(r*1.05+.20),2.95+s_*(r*1.05+.20),-2.62-t),.10,.02) for c,s_,r,t in DI]),.022); pieza('oscuro',lambda p:u(cil3(p,(0,2.95,-2.42),'z',1.18,.20,.04),*[box(polar(p,(0,2.95,-2.40),'z',10),(1.18,0,0),(.10,.12,.17),.02)]),G); pieza('luz',lambda p:tor(p,(0,2.95,-2.66),.98,.06,'z'),.022)
# patas
PT=[(-1.35,-1.9,-3.6),(.45,.55,.6),(2.0,2.9,4.0)]
def pat(p,k):
    q=mir(p); o=[]
    for a,b,c in PT:
        A=(1.55,2.75,a); B=(2.95,4.15,b); C=(3.75,.55,c*.92); D=(3.85,.0,c)
        if k==0: o+=[u(cap(q,A,B,.27,.22),cap(q,(2.95,4.15,b),(3.55,1.6,(b+c*.92*2)/3),.25,.17))]
        elif k==1: o+=[cil(q,(A[0],A[1],a-.38),(A[0],A[1],a+.38),.36,.03),cil(q,(B[0],B[1],b-.34),(B[0],B[1],b+.34),.34,.03),cap(q,(1.75,3.55,a),(2.7,4.45,b),.10),cap(q,(3.35,3.9,b),(3.85,1.9,(b+c*2)/3),.10)]
        elif k==2: o+=[cap(q,(3.5,1.75,(b+c*.92*2)/3),C,.13),cap(q,(2.0,3.8,a+(b-a)*.25),(2.75,4.5,b),.055),cap(q,(3.7,2.6,(b+c*2)/3),(3.8,1.2,c*.95),.055)]
        else: o+=[cap(q,C,(3.95,-.02,c),.30,.05),*[cap(q,(3.8,.45,c*.95),(3.85+np.cos(w)*.62,.02,c+np.sin(w)*.62),.15,.03) for w in(-1.0,.3,1.6)]]
    return u(*o)
pieza('rojo',lambda p:pat(p,0),G); pieza('oscuro',lambda p:pat(p,1),G); pieza('cromo',lambda p:pat(p,2),.022); pieza('hueso',lambda p:pat(p,3),G)
pieza('cromo',lambda p:u(*[re(u(cap(mir(p),(.95,3.9,2.1),(1.15,5.5,2.5),.20),cap(mir(p),(1.0,4.2,2.2),(1.08,4.9,2.35),.27)),cap(mir(p),(1.13,5.3,2.45),(1.2,5.9,2.6),.15),.01)]),.022)
pieza('oscuro',lambda p:u(*[tubo(mir(p),[(.9,3.7,-1.5),(1.5,4.4,-.9),(1.35,4.7,.2),(1.2,4.45,.6)],.09),tubo(mir(p),[(.6,3.4,2.9),(1.2,2.6,3.3),(1.3,2.1,2.4)],.12)],lamas(p,(0,3.0,2.95),(.75,.45,.07),7,'y',.4,20,.015)),.022); pieza('luza',lambda p:box(p,(0,3.0,2.84),(.74,.45,.06),.02),G)
FA=[(.55,3.95,-1.85),(.95,3.72,-1.80)]; pieza('negro',lambda p:u(*[faro(mir(p),c,.15,.10)[0] for c in FA]),.02); pieza('luza',lambda p:u(*[faro(mir(p),c,.15,.10)[1] for c in FA]),.02)
guarda('magmatron',[('cuerpo',0,0,0,1)])
