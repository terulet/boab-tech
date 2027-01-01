# ESPECTRO: cañonera furtiva sin piloto. Facetas de caza invisible, dos turbinas en las alas, cañón de raíles y cicatrices de neón
from duro import *
grupo('cuerpo',5.6); G=.024; Y=2.1
def fac(p,PL,arr,aba,k=.03):   # planta (|x|,z), techo y suelo: lista de (nx,ny,nz,d)
    x=np.abs(p[0]); y=p[1]-Y; d=pol(x,p[2],PL)
    for nx,ny,nz,c in arr+aba: n=np.sqrt(nx*nx+ny*ny+nz*nz); d=sm(d,(nx*x+ny*y+nz*p[2]-c)/n,k)
    return d
PL=[(-.6,-4.5),(.32,-4.5),(1.35,-1.7),(4.1,.9),(4.1,2.0),(2.3,2.6),(1.7,4.0),(.7,3.5),(-.6,3.5)]
AR=[(.42,1,0,1.02),(.10,1,-.30,1.30),(.30,1,.34,1.55),(0,1,0,1.12),(.62,1,.05,1.75)]; AB=[(.10,-1,-.14,.62),(.16,-1,.10,.74)]
B0=lambda p:fac(p,PL,AR,AB)
def cu(p):
    d=B0(p); q=mir(p); d=re(d,cil3(q,(2.65,Y,.85),'y',1.02,3.,.02),.03)
    for P in([(.0,-3.4),(.55,-3.0),(.95,-1.6),(.0,-1.2)],[(.0,-1.0),(1.05,-1.2),(1.35,.3),(.0,.8)],[(.0,1.0),(1.35,.6),(1.5,2.3),(.0,3.0)]): d=np.where(p[1]>Y,junta(d,p,P,'y',.018,.05),d)
    d=re(d,box(q,(1.05,Y+.35,3.6),(.42,.28,.6),.02),.02); return d+rui(p,.7,2)*.004
pieza('negro',cu,G)
def pla(p):   # segunda piel de chapas facetadas
    d=np.abs(B0(p)-.03)-.03; o=[]
    for P in([(.12,-3.1),(.50,-2.8),(.82,-1.7),(.12,-1.45)],[(1.55,-1.25),(2.0,-.75),(1.60,-.15),(1.45,-.5)],[(.15,1.25),(1.15,1.0),(1.25,2.1),(.15,2.6)],[(3.55,.55),(3.95,.98),(3.95,1.8),(3.6,1.6)]): o.append(mx(d,pol(np.abs(p[0]),p[2],P),Y-p[1]))
    return u(*o)
pieza('blind',pla,G); perno(pla,[(s*x,9,z) for s in(-1,1) for x,z in((.25,-2.85),(.25,-1.6),(.7,-1.8),(.3,1.4),(1.0,1.2),(1.1,2.0),(.3,2.4),(3.7,.9),(3.8,1.7))],(0,-1,0),.045)
# turbinas de ala
def duc(p): q=mir(p); return u(torno(q,(2.65,Y,.85),'y',curva([(-.42,1.00),(-.36,1.16),(.30,1.20),(.40,1.08),(.22,.99),(-.30,.96)],4,True)) if 0 else re(cil3(q,(2.65,Y-.02,.85),'y',1.17,.40,.08),cil3(q,(2.65,Y,.85),'y',.97,3.,.02),.03),*[mx(np.abs((q[0]-2.65)*np.cos(a)+(q[2]-.85)*np.sin(a))-.045,L(q[0]-2.65,q[2]-.85)-1.0,np.abs(p[1]-Y-.22)-.06) for a in(.5,2.07)])
pieza('oscuro',duc,G)
def asp(p): q=mir(p); r,t,e=polar(q,(2.65,Y,.85),'y',9); return u(mx(np.abs(t*.75+e*.66)-.022,r-.94,np.abs(e+.02)-.14),torno(q,(2.65,Y,.85),'y',[(-.25,0),(-.2,.20),(.12,.22),(.26,.10),(.30,0)]))
pieza('acero',asp,G); pieza('luzc',lambda p:u(mx(np.abs(L(mir(p)[0]-2.65,p[2]-.85)-1.115)-.022,np.abs(p[1]-Y-.39)-.03),cil3(mir(p),(2.65,Y-.30,.85),'y',.93,.03)),.022)
# cañón de raíles
def can(p): q=mir(p); return u(*[box(q,(.17,Y-.55,-3.6),(.07,.13,1.9),.015)],*[box(p,(0,Y-.55,z),(.32,.21,.09),.02) for z in(-5.2,-4.6,-4.0,-3.4,-2.8)],box(p,(0,Y-.62,-1.7),(.46,.30,.65),.04))
pieza('acero',can,.02); pieza('luzm',lambda p:box(p,(0,Y-.55,-3.7),(.055,.05,1.6),.01),.018)
# ojos y cicatrices
def neo(p):
    x=np.abs(p[0]); s=np.maximum(np.abs(B0(p)-.012)-.018,-9); a=mx(s,np.abs((x-.30)-(p[2]+4.2)*.36+.02)-.022,p[2]+1.7,Y+.0-p[1]); b=mx(s,np.abs((p[2]-.35)-(x-1.6)*.92)*.73-.022,x-3.4,1.62-x,-9*1.) if 0 else mx(s,np.abs(x-1.42)-.022,np.abs(p[2]-1.0)-1.2,Y-p[1]); c=mx(s,np.abs(p[2]-2.55+(x-2.3)*.30)-.02,np.abs(x-3.1)-.7,Y-p[1]); return u(a,b,c)
pieza('luzm',neo,.018); pieza('luzc',lambda p:mx(np.abs(B0(p)-.012)-.022,np.abs(p[1]-(Y+.33)-(np.abs(p[0])-.35)*.35)-.045,np.abs(np.abs(p[0])-.38)-.24,p[2]+3.2),.018)
pieza('oscuro',lambda p:u(*[re(re(box(mir(p),(1.05,Y+.35,3.55),(.46,.32,.5),.03),box(mir(p),(1.05,Y+.35,4.1),(.36,.22,.7),.02),.01),mx(9+0*p[0]),.01),lamas(mir(p),(1.05,Y+.35,3.75),(.36,.22,.12),5,'y',.25)]),.022); pieza('luzc',lambda p:box(mir(p),(1.05,Y+.35,3.42),(.35,.21,.05),.01),.022)
def ale(p): q=rot(mv(mir(p),(1.35,Y+.75,3.0)),'z',-24); return placa(q,[(-1.0,-.2),(.35,1.55),(1.05,1.65),(.95,-.2)],'x',-.04,.04,.02) if 0 else ext(pol(q[2],q[1],[(-1.0,-.3),(.35,1.55),(1.05,1.65),(.95,-.3)]),q[0],.05,.02)
pieza('negro',ale,G)
def mis(p): q=mir(p); return u(*[u(cap(q,(x,Y-.72,-.2),(x,Y-.72,1.5),.13),cap(q,(x,Y-.72,-.2),(x,Y-.72,-.55),.13,.02),mx(np.minimum(np.abs(q[0]-x),np.abs(p[1]-Y+.72))-.015,L(q[0]-x,p[1]-Y+.72)-.32,np.abs(p[2]-1.4)-.17)) for x in(1.15,1.6)])
pieza('acero',mis,.02)
guarda('espectro',[('cuerpo',0,0,0,1)])
