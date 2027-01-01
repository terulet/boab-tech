# ÓRBITA: módulos presurizados de casco blanco, valla técnica con tubos
from duro import *
def bl(h):
    def cu(p):
        q=(np.abs(p[0]),np.abs(p[1]),np.abs(p[2])); d=box(p,(0,0,0),(.69,h,.69),.10); m=np.maximum(q[0],q[2]); n=np.minimum(q[0],q[2]); d=re(d,mx(np.abs(np.maximum(n,q[1]*.44/(h*.68))-.44)-.012,.66-m),.006); d=re(d,mx(n-.20,q[1]-h*.32,.65-m),.012); return d
    pieza('blanco',cu,.010,1.1); pieza('oscuro',lambda p:u(*[mx(np.abs(((p[1]/.075)%1)-.5)*.075-.018,np.minimum(np.abs(p[0]),np.abs(p[2]))-.19,np.abs(p[1])-h*.30,np.abs(np.maximum(np.abs(p[0]),np.abs(p[2]))-.665)-.02)],mx(box((np.abs(p[0]),np.abs(p[1]),np.abs(p[2])),(.60,h-.08,.60),(.10,.10,.10),.04)-.004)),.009,1.1); pieza('cromo',lambda p:pun((np.abs(p[0]),np.abs(p[1]),np.abs(p[2])),[(.33,h*.5,.695),(.695,h*.5,.33),(.33,h*.1,.695),(.695,h*.1,.33)],.02),.006,bajo=0); pieza('luzb',lambda p:mx(np.abs(np.abs(p[1])-h*.82)-.014,np.abs(np.maximum(np.abs(p[0]),np.abs(p[2]))-.688)-.010,np.minimum(np.abs(p[0]),np.abs(p[2]))-.16),.007,1.1)
grupo('bloque',1.1); bl(.69); grupo('almena',1.1); bl(.42)
grupo('muro',2.3)
pieza('blanco',lambda p:re(placa(p,[(-.20,0),(-.20,.30),(-.04,.62),(-.04,1.55),(-.14,1.80),(-.06,2.02),(.28,2.02),(.36,0)],'x',-1,.49,.025),mx(np.abs(np.abs(p[0])-.30)-.010,p[2]-.02,np.abs(p[1]-1.08)-.40),.006),.010); pieza('oscuro',lambda p:u(box(p,(-.5,1.0,.10),(.035,1.02,.24),.01),box(p,(.5,1.0,.10),(.035,1.02,.24),.01),lamas(p,(0,1.08,-.05),(.24,.34,.02),8,'y',.45)),.010); pieza('acero',lambda p:u(*[cap(p,(-.6,y,-.11),(.6,y,-.11),.032) for y in(.70,.80)],*[box(p,(x,.75,-.09),(.03,.10,.05),.008) for x in(-.3,.3)]),.010); pieza('luzb',lambda p:mx(np.abs(p[1]-1.68)-.018,np.abs(p[2]+.10)-.03,np.abs(p[0])-.42),.009)
guarda('fort4',[('bloque', 0, 0.7, 0, 1), ('almena', 0, 1.82, 0, 1), ('muro', 1.6, 0, 0, 1)])
