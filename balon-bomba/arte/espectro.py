# ESPECTRO: nave tanque negra que flota, un solo ojo, cresta de cuchillas y cañón de neón
from piezas import *
grupo('cuerpo',6.4)
def cu(p): d=loft(p,[(-4.4,0,1.6,.3,.2,2.4),(-3.0,0,1.9,1.5,.6,2.6),(-.5,0,2.2,2.5,1.0,2.8),(1.8,0,2.3,2.6,1.1,2.8),(3.4,0,2.2,1.7,.8,2.6),(3.9,0,2.2,1.2,.6,2.6)]); q=mir(p); d=re(d,box(rot(mv(q,(1.5,2.4,-1.6)),'y',24),(0,0,0),(.12,1.2,1.7),.04),.03); return d
pieza('negro',cu,.034)
def ala(p): q=mir(p); return np.maximum(np.abs(q[1]-2.0-.25*(q[0]-2))-.16+.03*(q[0]-2),pol(q[0],p[2],[(1.8,-1.2),(3.9,-3.6),(4.2,-3.4),(3.7,1.4),(4.1,3.2),(3.5,3.0),(1.8,2.2)]))
pieza('morado',ala,.03); pieza('luzm',lambda p:u(np.maximum(np.abs(ala(p))-.03,np.abs(p[1]-2.0-.25*(mir(p)[0]-2))-.05) if 0 else tubo(mir(p),[(2.0,2.0,-1.5),(3.95,2.5,-3.55),(3.75,2.45,1.4),(4.05,2.55,3.1)],.07,3)),.024)
pieza('acero',lambda p:u(tor(p,(0,2.75,-2.55),.95,.2,'z'),*[cap(rot(mv(p,(0,2.75,-2.55)),'z',a),(0,1.0,0),(0,1.5,.5),.16,.03) for a in range(0,360,45)]),.028); pieza('luzm',lambda p:ell(p,(0,2.75,-2.5),(.8,.8,.45)),.028); pieza('negro',lambda p:ell(p,(0,2.75,-2.9),(.13,.62,.14)),.022)
def cre(p): return u(*[np.maximum(np.abs(p[0])-.12+.05*np.clip(p[1]-3,0,2),pol(p[2],p[1],[(z,2.8),(z+1.0,4.2+k*.35),(z+1.35,4.3+k*.35),(z+1.0,2.8)])) for k,z in enumerate((-1.5,-.3,.9))])
pieza('acero',cre,.028); pieza('acero',lambda p:u(re(cap(mir(p),(1.6,1.5,-1.0),(1.6,1.4,-4.6),.26),cil(mir(p),(1.6,1.4,-4.3),(1.6,1.4,-5.2),.16),.02),*[cil(mir(p),(1.6,1.45,-2.4-k*.5),(1.6,1.45,-2.6-k*.5),.36) for k in range(4)]),.028)
pieza('luzc',lambda p:u(*[tor(p,(0,.95,z),1.0,.13,'y') for z in(-1.6,1.6)],*[cil(mir(p),(1.6,1.45,-2.72-k*.5),(1.6,1.45,-2.78-k*.5),.33,.01) for k in range(3)]),.026); pieza('oscuro',lambda p:u(*[torno(p,(0,1.3,z),'y',[(-.4,0),(-.4,.8),(-.1,1.3),(.5,1.2),(.5,0)]) for z in(-1.6,1.6)]),.032)
pieza('oscuro',lambda p:u(tor(p,(0,2.2,4.0),.85,.17,'z'),*[cap(rot(mv(p,(0,2.2,4.05)),'z',a),(0,.9,0),(0,.3,.1),.1,.03) for a in range(0,360,60)]),.028); pieza('luza',lambda p:sph(p,(0,2.2,3.6),.78),.03)
guarda('espectro',[('cuerpo',0,0,0,1)])
