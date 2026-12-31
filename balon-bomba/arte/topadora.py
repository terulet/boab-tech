# TOPADORA: excavadora corta con pala curva enorme, cabina atrás y ruedas gordas
from piezas import *
grupo('cuerpo',3.2); X,RR=1.12,.68; Z=(-.75,1.2)
def cu(p):
    q=mir(p); d=su(loft(p,[(-1.5,0,1.0,.56,.34,5),(-.4,0,1.06,.62,.38,5),(.3,0,1.08,.66,.38,5)]),loft(p,[(.1,0,.98,.7,.36,6),(1.9,0,1.0,.78,.4,6)]),.06); d=su(d,box(p,(0,2.18,.95),(.78,.07,.72),.05),.01); return d+rui(p,1.8,2)*.006
pieza('pint',cu,.013); pieza('vidrio',lambda p:box(p,(0,1.72,.95),(.62,.42,.56),.08),.014)
pieza('oscuro',lambda p:u(*[box(mir(p),(.66,1.75,z),(.05,.44,.05),.02) for z in(.36,1.52)],box(p,(0,.62,.2),(.5,.2,1.5),.05),*[box(p,(0,1.0+i*.12,-1.52),(.42,.025,.03),.01) for i in range(-2,3)]),.012)
def pala(p): c=p[1]-.75; z=-2.02-.34*np.clip(np.abs(c)/.72,0,1.3)**2; d=np.maximum(np.maximum(np.abs(p[2]-z)*.75-.07,np.abs(c)-.74),np.abs(p[0])-1.42); return u(d,np.maximum(np.maximum(np.abs(mir(p)[0]-1.4)-.05,np.abs(c)-.76),np.abs(p[2]+2.12)-.32),*[box(p,(x,.8,-1.92),(.06,.6,.08),.02) for x in(-.8,0,.8)])
pieza('pint',pala,.013); pieza('acero',lambda p:u(box(p,(0,.1,-2.4),(1.46,.08,.14),.02),*[cap(p,(x,.12,-2.4),(x,.08,-2.68),.09,.03) for x in np.linspace(-1.25,1.25,6)]),.011)
pieza('acero',lambda p:u(tubo(mir(p),[(.72,1.05,.4),(.84,1.1,-.6),(.76,.7,-1.9)],[.11,.11,.1]),cil(mir(p),(.5,1.25,-.5),(.5,.95,-1.3),.09)),.012); pieza('cromo',lambda p:u(cil(mir(p),(.5,.98,-1.2),(.5,.78,-1.9),.05),re(tubo(p,[(.3,1.3,-.8),(.3,2.0,-.8),(.3,2.2,-.68)],.08),sph(p,(.3,2.24,-.62),.075),.01)),.009)
pieza('luza',lambda p:u(cil(p,(0,2.24,1.2),(0,2.42,1.2),.12),),.009); pieza('luzb',lambda p:u(box(mir(p),(.55,2.2,.24),(.12,.07,.05),.02),box(mir(p),(.4,1.24,-1.5),(.1,.07,.05),.02)),.009); pieza('luz',lambda p:box(mir(p),(.6,1.2,1.92),(.1,.1,.04),.02),.009)
pieza('ama',lambda p:u(box(p,(0,.9,1.98),(.8,.26,.1),.03)),.012); pieza('negro',lambda p:u(*[aleta_(mir(p),X,RR,z,.26,.035) for z in Z]),.012)
grupo('rueda',1.2); rueda_(RR,.32,10,'ama'); guarda('topadora',cuatro(X,RR,*Z))
