# BANQUISA: bloques de hormigón helado con carámbanos, valla quitamiedos nevada e iceberg
from duro import *
def bl(h,s):
    def ho(p): d=box(p,(0,0,0),(.69,h,.69),.045); d=re(d,mx(np.abs(p[1])-.018,.655-np.maximum(np.abs(p[0]),np.abs(p[2]))),.01); return d+np.clip(rui(p,2.2,4,s)-.25,0,1)*.16+rui(p,5,2)*.006
    pieza('horm',ho,.012,1.1); pieza('hielo',lambda p:mx(box(p,(0,0,0),(.72,h+.005,.72),.05)-.012+np.clip(.30-rui(p,1.2,3,s+3)-(p[1]/h)*.18,-.03,1)*.22,-9),.012,1.1)
    r=np.random.RandomState(s); C=[(sx*(.70 if a else r.uniform(-.6,.6)),h-.10,(r.uniform(-.6,.6) if a else sx*.70),r.uniform(.18,.55)) for a in(0,1) for sx in(-1,1) for _ in range(6)]
    pieza('hielo',lambda p:u(*[cap(p,(x,y,z),(x,y-l,z),.045,.006) for x,y,z,l in C]),.010,1.1); pieza('nieve',lambda p:mx(box(p,(0,h+.02,0),(.70,.07,.70),.06)+rui(p,1.8,3,s)*.05,-9),.013,1.1)
grupo('bloque',1.1); bl(.69,2); grupo('almena',1.1); bl(.42,6)
grupo('muro',2.3)
pieza('horm',lambda p:placa(p,[(-.32,0),(-.32,.14),(-.14,.42),(-.10,1.05),(.22,1.05),(.30,.4),(.40,.14),(.40,0)],'x',-1,.50,.02)+np.clip(rui(p,2.4,3)-.3,0,1)*.10,.011); pieza('pint',lambda p:u(*[box(p,(0,y,.02),(.5,.17,.035),.012) for y in(1.30,1.72)]),.010); pieza('acero',lambda p:u(box(p,(-.5,1.45,.10),(.05,.50,.07),.01),box(p,(.5,1.45,.10),(.05,.50,.07),.01)),.010); pieza('nieve',lambda p:u(box(p,(0,1.92,.05),(.5,.06,.13),.05),mx(placa(p,[(-.62,-.1),(-.50,.14),(-.30,.24),(-.16,.42),(-.2,-.1)],'x',-1,.5,.04)))+rui(p,2.2,3)*.05,.012); pieza('hielo',lambda p:u(*[cap(p,(x,1.12,-.05),(x,1.12-l,-.05),.03,.005) for x,l in((-.4,.25),(-.28,.14),(-.1,.3),(.05,.16),(.22,.28),(.38,.12))]),.009)
grupo('iceberg',3.6)
def ic(p):
    d=None
    for a,b,c,h,rx,rz,g in((0,0,1.15,2.9,0,0,10),(.95,.35,.75,2.1,-8,16,40),(-.9,.1,.80,2.3,6,-15,70),(.1,-.95,.72,1.8,18,4,25),(-.2,1.0,.62,1.5,-20,6,5)):
        q=rot(rot(rot(mv(p,(a,0,b)),'z',-rz),'x',-rx),'y',g); e=mx(np.abs(q[0]),np.abs(q[0]*.5+q[2]*.866),np.abs(q[0]*.5-q[2]*.866)); e=mx(e-c*.80,(e*.9+q[1]*.75-h*.88)*.8,-q[1]-.1); d=e if d is None else np.minimum(d,e)
    return d+rui(p,1.6,3)*.05
pieza('hielo',ic,.022); pieza('nieve',lambda p:mx(np.maximum(L(p[0],p[2])-1.95,p[1]-.22)*.6+rui(p,1.3,3)*.12,-p[1]-.1),.024)
guarda('fort1',[('bloque', 0, 0.7, 0, 1), ('almena', 0, 1.82, 0, 1), ('muro', 1.6, 0, 0, 1), ('iceberg', 5, 0, 0, 1)])
