# YUNQUE: camión acorazado, alto y cuadrado, con un yunque de acero por morro y dos chimeneas
from piezas import *
grupo('cuerpo',3.2); X,RR=1.08,.62; Z=(-1.25,1.25)
def cu(p):
    q=mir(p); d=su(loft(p,[(-1.95,0,.98,.9,.38,6),(-.7,0,1.02,1.0,.44,7),(2.0,0,1.02,1.04,.42,7)]),loft(p,[(-.75,0,1.4,.86,.3,6),(-.45,0,1.68,.86,.42,7),(1.9,0,1.62,.92,.4,7)]),.05); d=paso_(d,q,1.05,RR,Z,.03,.45)
    for z in(.35,1.1): d=re(d,np.maximum(np.maximum(np.abs(p[2]-z)-.014,1.0-p[1]),.5-np.abs(p[0])),.01)
    return d+rui(p,1.6,2)*.007
pieza('pint',cu,.014)
P1=lambda p:u(box(mir(p),(.98,1.62,1.5),(.06,.26,.32),.03),box(mir(p),(.98,1.62,.72),(.06,.26,.32),.03),box(p,(0,2.1,.9),(.7,.05,.8),.03),box(p,(0,1.46,-1.3),(.7,.05,.5),.03))
pieza('blind',P1,.011); remaches(P1,[(1.4,1.62+y,z+k) for z in(1.5,.72) for y in(-.19,.19) for k in(-.25,.25)]+[(-1.4,1.62+y,z+k) for z in(1.5,.72) for y in(-.19,.19) for k in(-.25,.25)][:0],(-1,0,0))
pieza('vidrio',lambda p:u(box(p,(0,1.76,-.66),(.7,.13,.12),.03),box(mir(p),(.87,1.78,-.12),(.06,.11,.26),.02)),.011)
pieza('blind',lambda p:u(*[box(p,(x,1.76,-.8),(.03,.18,.04),.01) for x in(-.35,0,.35)],box(p,(0,1.95,-.78),(.78,.05,.12),.02)),.01)
def yun(p):   # yunque: cuerno a cada lado, cintura y base
    q=mir(p); return su(su(box(p,(0,1.05,-2.3),(.82,.15,.3),.05),cap(q,(.8,1.08,-2.3),(1.32,1.14,-2.28),.16,.03),.08),su(box(p,(0,.78,-2.22),(.5,.2,.2),.05),box(p,(0,.48,-2.28),(.8,.12,.28),.05),.12),.1)
pieza('acero',yun,.012); pieza('oscuro',lambda p:u(box(p,(0,.62,0),(.9,.16,1.95),.05),box(mir(p),(.6,.8,-2.0),(.12,.14,.2),.03)),.015)
pieza('cromo',lambda p:u(*[re(cap(mir(p),(.98,1.0,-.62),(.98,2.45,-.62),.1),cil(mir(p),(.98,2.4,-.62),(.98,2.8,-.62),.07),.01),*[cil(mir(p),(.98,1.3+i*.16,-.62),(.98,1.36+i*.16,-.62),.125) for i in range(5)]]),.01)
pieza('luza',lambda p:u(*[box(p,(x,2.12,-.5),(.1,.05,.06),.02) for x in(-.5,-.17,.17,.5)]),.008); pieza('luzb',lambda p:box(mir(p),(.68,1.2,-1.96),(.15,.09,.05),.03),.009); pieza('luz',lambda p:box(mir(p),(.8,1.2,2.03),(.1,.16,.04),.02),.009)
pieza('pint',lambda p:u(*[aleta_(mir(p),X,RR,z,.28,.05) for z in Z]),.012); pieza('negro',lambda p:box(p,(0,.75,2.12),(.95,.14,.12),.05),.012)
grupo('rueda',1.1); rueda_(RR,.28,12,'oscuro'); guarda('yunque',cuatro(X,RR,*Z))
