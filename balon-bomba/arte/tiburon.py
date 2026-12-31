# TIBURÓN: morro de escualo con dientes, aleta en el lomo, branquias y cola
from piezas import *
grupo('cuerpo',3.2); X,RR=1.02,.52; Z=(-1.05,1.2)
def cu(p):
    q=mir(p); d=loft(p,[(-2.65,0,.98,.1,.08,2.2),(-2.2,0,.95,.5,.26,2.3),(-1.4,0,.88,.84,.42,2.6),(-.2,0,.9,.94,.46,2.8),(1.0,0,.9,.86,.42,2.6),(1.9,0,.95,.46,.26,2.3),(2.35,0,1.05,.2,.14,2.1)])
    for z in Z: d=su(d,np.maximum(cil(q,(.5,RR,z),(1.2,RR,z),RR+.15,.06),.4-p[1]),.14)
    d=paso_(d,q,1.0,RR,Z,.03); d=re(d,ell(p,(0,.62,-2.25),(.78,.2,.62)),.03)
    for k in range(3): d=re(d,np.maximum(np.abs(p[2]+.12-.17*k+.3*(p[1]-.9))-.022,np.maximum(np.abs(p[1]-.95)-.2,.7-q[0])),.015)
    return d
pieza('pint',cu,.012); pieza('blanco',lambda p:np.maximum(cu(p)-.007,p[1]-.62-.12*np.sin(p[2]*2.2)),.013); pieza('gola',lambda p:ell(p,(0,.62,-2.0),(.7,.17,.62)),.012)
AR=[(x,.80-.18*x*x,-2.62+x*x*.62) for x in np.linspace(-.62,.62,9)]; AB=[(x,.47+.05*x*x,-2.42+x*x*.6) for x in np.linspace(-.56,.56,8)]
pieza('hueso',lambda p:u(*[cap(p,(a,b,c),(a*1.02,b-.2,c-.02),.075,.008) for a,b,c in AR],*[cap(p,(a,b,c),(a*1.02,b+.16,c-.04),.065,.008) for a,b,c in AB]),.008)
def ale(p): return np.maximum(np.abs(p[0])-.07+.05*np.clip(p[1]-1.3,0,1),pol(p[2],p[1],curva([(-.1,1.2),(.55,2.05),(.78,2.08),(.62,1.6),(.95,1.2)],5)))
def col(p): return np.maximum(np.abs(p[0])-.05,pol(p[2],p[1],curva([(1.95,1.0),(2.5,1.75),(2.68,1.72),(2.42,1.1),(2.55,.62),(2.4,.6),(2.05,.85)],4)))
pieza('pint',lambda p:u(ale(p),col(p),np.maximum(np.abs(p[1]-.62+.25*(mir(p)[0]-.9))-.035,pol(p[2],mir(p)[0],[(-.35,.8),(.35,.8),(.5,1.5),(.3,1.5)]))),.01)
pieza('vidrio',lambda p:loft(p,[(-1.15,0,1.2,.4,.08,2.4),(-.5,0,1.36,.52,.16,2.4),(.05,0,1.36,.46,.14,2.4),(.4,0,1.26,.34,.06,2.4)]),.011)
pieza('luza',lambda p:ell(mir(p),(.6,1.1,-1.9),(.09,.09,.15)),.008); pieza('negro',lambda p:u(ell(mir(p),(.645,1.12,-1.93),(.07,.03,.1)),box(p,(0,.42,.1),(.8,.08,1.6),.04)),.009); pieza('luz',lambda p:box(mir(p),(.4,.9,1.95),(.14,.05,.12),.03),.009)
pieza('cromo',lambda p:u(*[re(cap(mir(p),(.5,.5,1.6),(.62,.52,2.15),.1),sph(mir(p),(.64,.52,2.24),.09),.01)]),.009)
grupo('rueda',1.1); rueda_(RR,.24,16); guarda('tiburon',cuatro(X,RR,*Z))
