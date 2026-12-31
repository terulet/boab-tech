# DEVORADOR: boca redonda del espacio, tres coronas de dientes, ojos alrededor y tentáculos mecánicos
from piezas import *
grupo('cuerpo',6.6); Y=2.7
def cu(p): d=ell(p,(0,Y,.6),(2.7,2.4,3.0)); d=re(d,ell(p,(0,Y,-3.0),(1.75,1.75,2.6)),.12); q=polar(p,(0,Y,0),'z',10); return d+.07*np.cos(np.arctan2(p[1]-Y,p[0])*10)*np.clip(.5+p[2]*.3,0,1)+rui(p,.8,3)*.04
pieza('morado',cu,.036); pieza('gola',lambda p:cas(ell(p,(0,Y,-3.0),(1.74,1.74,2.58)),.06) if 0 else np.maximum(cas(ell(p,(0,Y,-3.0),(1.8,1.8,2.62)),.08),-1.9-p[2]),.032)
def di(p):
    o=[]
    for r,z,n,l,f in((1.95,-2.0,12,1.0,0),(1.6,-1.35,10,.8,.3),(1.2,-.8,8,.6,.1)): a,t,x=polar(p,(0,Y,z),'z',n,f); o.append(cap((a,t,x),(r,0,0),(r-l*.75,0,-l*.6),.2,.02))
    return u(*o)
pieza('hueso',di,.024); pieza('acero',lambda p:u(tor(p,(0,Y,-2.0),2.05,.26,'z')),.032); pieza('luzm',lambda p:sph(p,(0,Y,-.2),.75),.03)
def ojo(p,k,R): a,t,x=polar(p,(0,Y,-1.1),'z',6,.52); return sph((a,t,x),(2.35,0,0),R)
pieza('blanco',lambda p:ojo(p,0,.5),.026); pieza('luza',lambda p:(lambda q:sph(q,(2.62,0,-.22),.3))(polar(p,(0,Y,-1.1),'z',6,.52)),.022); pieza('negro',lambda p:(lambda q:sph(q,(2.76,0,-.36),.16))(polar(p,(0,Y,-1.1),'z',6,.52)),.018)
def ten(p): q=mir(p); return u(tubo(q,[(1.7,1.5,1.0),(3.0,.8,.6),(3.8,.6,-.9),(3.6,1.0,-2.6),(3.0,.9,-3.9)],[.52,.46,.4,.3,.07]),tubo(q,[(1.7,1.6,2.2),(3.0,.8,2.8),(4.1,.6,2.2),(4.6,1.4,1.0)],[.5,.42,.34,.07]),tubo(q,[(1.4,4.2,1.6),(2.4,5.3,1.4),(3.3,5.2,.2),(3.6,4.4,-.8)],[.42,.36,.28,.06]))+.03*np.sin((p[2]+p[0])*8)
pieza('oscuro',ten,.032); pieza('luzc',lambda p:u(*[sph(mir(p),c,r) for c,r in(((3.05,1.22,.55),.16),((3.82,1.0,-.9),.15),((3.62,1.32,-2.5),.13),((4.1,.95,2.2),.14),((2.42,5.66,1.38),.14),((3.32,5.5,.2),.12))]),.02)
pieza('blind',lambda p:np.maximum(cas(ell(p,(0,Y,.6),(2.95,2.65,3.25)),.2),np.minimum(1.0-p[2],np.abs(p[0])*0+9) if 0 else np.maximum(1.2-p[2],np.abs(((np.arctan2(p[1]-Y,p[0])/6.2832*5)%1)-.5)*L(p[0],p[1]-Y)*1.25-.95)),.034)
pieza('acero',lambda p:tor(p,(0,Y,3.7),.95,.18,'z'),.028); pieza('luza',lambda p:sph(p,(0,Y,3.35),.85),.03)
guarda('devorador',[('cuerpo',0,0,0,1)])
