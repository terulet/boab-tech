# TRITURADOR: compactadora gigante con mandíbula hidráulica, grúa rota y cubo de chatarra; núcleo al rojo detrás
from piezas import *
grupo('cuerpo',6.2)
def cu(p):
    d=su(loft(p,[(-3.2,0,1.9,2.2,.9,6),(-1,0,2.0,2.5,1.15,6),(3.4,0,2.0,2.4,1.1,6)]),box(p,(0,3.4,1.3),(2.1,1.0,1.9),.15),.1); d=re(d,box(p,(0,4.3,1.3),(1.8,.8,1.6),.1),.05); return d+rui(p,.8,3)*.04
pieza('ama',cu,.035)
def cab(p): return loft(p,[(-3.6,0,3.0,1.1,.4,5),(-2.6,0,3.5,1.25,.75,5),(-1.2,0,3.5,1.25,.7,5)])+rui(p,1,2)*.02
pieza('ama',cab,.03); pieza('vidrio',lambda p:box(p,(0,3.72,-3.05),(1.0,.3,.35),.08),.03)
pieza('luz',lambda p:u(*[ell(rot(mv(mir(p),(.55,3.72,-3.42)),'z',-22),(0,0,0),(.36,.13,.1))]),.02)
pieza('oscuro',lambda p:u(*[aleta_(mir(p),2.5,1.15,z,.62,.09) for z in(-2.3,.4,2.9)],box(p,(0,1.0,.2),(1.9,.4,3.4),.1)),.035)
def rue(p): return u(*[u(torno(mir(p),(2.5,1.15,z),'x',curva([(-.5,.5),(-.55,1.0),(-.3,1.15),(.3,1.15),(.55,1.0),(.5,.5)],4,False))) for z in(-2.3,.4,2.9)])
pieza('goma',rue,.035); pieza('acero',lambda p:u(*[torno(mir(p),(2.5,1.15,z),'x',[(-.2,0),(-.2,.62),(.4,.62),(.35,.4),(.55,.2),(.6,0)]) for z in(-2.3,.4,2.9)]),.03)
def jaw(p,s):   # mandíbulas arriba y abajo
    y=1.75+s*1.0; q=rot(mv(p,(0,y,-3.3)),'x',s*16); return box(q,(0,0,-1.1),(2.35-.0*q[1],.24,1.25),.1)
pieza('acero',lambda p:u(jaw(p,1),jaw(p,-1),box(mir(p),(2.4,1.75,-3.2),(.18,.9,.5),.08)),.032)
def di(p):
    o=[]
    for s in(1,-1):
        q=rot(mv(p,(0,1.75+s,-3.3)),'x',s*16)
        o+=[cap(mir(q),(x,-s*.15,-2.2+.02*k),(x,-s*(.85 if k%2 else .6),-2.35),.24,.03) for k,x in enumerate((.3,.95,1.6,2.15))]; o+=[cap(mir(q),(2.2,-s*.15,z),(2.2,-s*.6,z-.05),.2,.03) for z in(-1.6,-.9)]
    return u(*o)
pieza('hueso',di,.024)
def cha(p):   # chatarra en la caja
    r=np.random.RandomState(4); o=[]
    for i in range(14): c=(r.uniform(-1.4,1.4),r.uniform(3.9,4.7),r.uniform(.1,2.5)); o.append(box(rot(rot(mv(p,c),'y',r.uniform(0,180)),'x',r.uniform(-40,40)),(0,0,0),(r.uniform(.3,.7),r.uniform(.12,.35),r.uniform(.3,.6)),.05))
    return u(*o)
pieza('rojo',cha,.032); pieza('acero',lambda p:u(tubo(p,[(1.6,3.6,-.4),(1.7,5.2,-.2),(.9,5.9,-1.6),(.3,5.5,-2.6)],[.26,.2,.16,.1]),tubo(p,[(.3,5.5,-2.6),(.0,5.1,-2.9),(.2,4.8,-2.6)],[.1,.09,.03])),.028)
pieza('cromo',lambda p:u(*[re(cap(mir(p),(2.0,2.6,-.5),(2.15,4.9,-.3),.2),sph(mir(p),(2.16,5.0,-.3),.17),.02)]),.026)
pieza('oscuro',lambda p:u(tor(p,(0,2.0,3.55),1.0,.17,'z'),*[box(rot(mv(p,(0,2.0,3.6)),'z',a),(0,0,0),(.07,1.0,.08),.03) for a in(30,90,150)]),.028); pieza('luza',lambda p:sph(p,(0,2.0,3.2),.85),.03); pieza('luzb',lambda p:sph(mir(p),(1.8,2.55,-3.2),.2),.022)
guarda('triturador',[('cuerpo',0,0,0,1)])
