# VOLCÁN: sillares de basalto atados con hierro, valla de columnas y brasero
from duro import *
def bl(h,s):
    def ro(p): d=box(p,(0,0,0),(.69,h,.69),.07); return d+rui(p,1.9,4,s)*.075+.045
    pieza('roca',ro,.012,1.1); pieza('oscuro',lambda p:u(*[mx(np.abs(box(p,(0,0,0),(.70,h,.70),.03)+.004)-.020,np.abs(np.abs(p[1])-h*.60)-.055)],mx(np.abs(box(p,(0,0,0),(.70,h,.70),.03)+.004)-.018,np.abs(p[0])-.055)),.010,1.1); pieza('acero',lambda p:pun((np.abs(p[0]),np.abs(p[1]),np.abs(p[2])),[(x,h*.6,.72) for x in(.0,.25,.5)]+[(.72,h*.6,x) for x in(.0,.25,.5)],.034),.008,bajo=1)
    pieza('luza',lambda p:mx(np.abs(rui(p,1.0,2,s+9))-.018,box(p,(0,0,0),(.655,h-.03,.655),.05)+.0),.010,1.1)
grupo('bloque',1.1); bl(.69,1); grupo('almena',1.1); bl(.42,4)
grupo('muro',2.3)
def co(p):
    o=None
    for x,z,r,h in((-.36,.12,.26,1.96),(.05,.16,.27,2.10),(.40,.10,.24,1.86),(-.18,-.12,.20,1.25),(.24,-.13,.20,1.05),(-.48,-.10,.16,.80)):
        a,b=np.abs(p[0]-x),np.abs(p[2]-z); e=mx(mx(a,a*.5+b*.866)-r*.86,p[1]-h-(p[0]-x)*.25,-p[1])*.95; o=e if o is None else np.minimum(o,e)
    return o+rui(p,2.6,3)*.02
pieza('roca',co,.011); pieza('oscuro',lambda p:u(box(p,(0,1.52,-.13),(.51,.06,.03),.01),box(p,(0,.62,-.30),(.51,.06,.03),.01),box(p,(-.5,1.0,-.10),(.04,1.0,.05),.01)),.010); pieza('acero',lambda p:pun(p,[(x,y,z) for x in(-.4,-.13,.13,.4) for y,z in((1.52,-.165),(.62,-.335))],.03),.008)
grupo('brasero',3.2)
pieza('oscuro',lambda p:u(*[tubo(rot(p,'y',a),[(.95,0,0),(.55,1.6,0),(.42,2.8,0),(.85,3.6,0)],[.10,.08,.07,.03]) for a in(0,120,240)],tor(p,(0,1.6,0),.56,.05),mx(np.abs(L(p[0],(p[1]-3.5)*1.2,p[2])-.80)-.05,p[1]-3.45),tor(p,(0,3.42,0),.80,.07),*[cap(rot(p,'y',a),(.80,3.42,0),(1.02,3.95,0),.07,.01) for a in range(0,360,45)]),.022); pieza('luza',lambda p:mx(L(p[0],(p[1]-3.45)*1.4,p[2])-.72+rui(p,3,3)*.12,-9),.024)
guarda('fort3',[('bloque', 0, 0.7, 0, 1), ('almena', 0, 1.82, 0, 1), ('muro', 1.6, 0, 0, 1), ('brasero', 4, 0, 0, 1)])
