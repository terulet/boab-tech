# MAGMATRÓN: escarabajo de roca con cuerno, grietas de lava y seis patas
from piezas import *
grupo('cuerpo',6.4)
def ro(p):
    d=ell(p,(0,2.3,1.0),(2.9,1.9,3.0)); d=su(d,ell(p,(0,1.9,-2.2),(1.7,1.2,1.4)),.35); return d+rui(p,.55,4)*.16
def gri(p): a=np.abs(rui(p,.62,2,3)); b=np.abs(rui(p,.5,2,8)); return np.minimum(a,b)*.55-.035
pieza('roca',lambda p:re(ro(p),np.maximum(gri(p),-(ro(p)+.3)),.03),.036); pieza('luza',lambda p:ro(p)+.13,.045)
def pla(p):
    o=None
    for i,(z,y,s) in enumerate(((-.6,3.7,1.1),(1.0,4.2,1.35),(2.6,3.6,1.1))):
        for sg in(-1,1): q=rot(rot(mv(p,(sg*.95,y,z)),'z',-sg*28),'x',-12); e=box(q,(0,0,0),(s*.8,.3,s*.7),.16)+rui(p,1.1,3)*.07; o=e if o is None else np.minimum(o,e)
    return o
pieza('roca',pla,.036); pieza('roca',lambda p:tubo(p,[(0,2.6,-2.8),(0,3.5,-4.0),(0,4.9,-4.4),(0,5.7,-3.8)],[.62,.5,.3,.05])+rui(p,1.4,3)*.05,.03); pieza('roca',lambda p:tubo(mir(p),[(.9,1.4,-3.0),(1.7,1.1,-4.2),(1.2,1.0,-5.2),(.4,1.0,-5.4)],[.42,.38,.24,.04])+rui(p,1.6,3)*.04,.028)
pieza('luza',lambda p:u(ell(rot(mv(mir(p),(.85,2.45,-3.15)),'z',-26),(0,0,0),(.4,.17,.26)),tubo(p,[(0,4.6,-4.42),(0,5.2,-4.25),(0,5.72,-3.78)],[.24,.2,.09])),.024)
def pat(p): q=mir(p); return u(*[tubo(q,[(1.9,2.0,z),(3.3,2.9,z*1.25-.1),(3.9,1.4,z*1.45-.2),(4.1,.1,z*1.5-.4)],[.5,.42,.36,.12]) for z in(-1.5,.9,3.0)])+rui(p,1.2,3)*.06
pieza('roca',pat,.034); pieza('luza',lambda p:u(*[sph(mir(p),(3.32,2.88,z*1.25-.1),.44) for z in(-1.5,.9,3.0)])+rui(p,2,2)*.04,.028)
pieza('acero',lambda p:u(tor(p,(0,2.3,3.85),1.0,.18,'z'),*[box(rot(mv(p,(0,2.3,3.9)),'z',a),(0,0,0),(.07,1.0,.08),.03) for a in(0,60,120)]),.028); pieza('luza',lambda p:sph(p,(0,2.3,3.45),.9),.03)
guarda('magmatron',[('cuerpo',0,0,0,1)])
