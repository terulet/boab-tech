# AZOTEA NEÓN: módulos de servidor blindados, valla de pantalla, y generador portátil de escudo
from duro import *
def bl(h):
    def cu(p):
        q=(np.abs(p[0]),np.abs(p[1]),np.abs(p[2])); d=box(p,(0,0,0),(.69,h,.69),.03); m=np.maximum(q[0],q[2]); d=re(d,mx(np.abs(q[1]-h*.62)-.012,.665-m),.006); d=re(d,mx(np.minimum(q[0],q[2])-.46,.64-m,np.abs(((p[1]/.085)%1)-.5)*-.085+.026,q[1]-h*.50),.006); return re(d,mx(np.abs(q[0]-q[2])-.02,.90-(q[0]+q[2])*.70),.008)
    pieza('negro',cu,.010,1.1); pieza('blind',lambda p:u(mx(box((np.abs(p[0]),np.abs(p[1]),np.abs(p[2])),(.60,h-.09,.60),(.105,.105,.105),.015)),box(p,(0,h,0),(.42,.025,.42),.01)),.010,1.1); pieza('luzb',lambda p:mx(np.abs(np.abs(p[1])-h*.62)-.010,np.abs(np.maximum(np.abs(p[0]),np.abs(p[2]))-.672)-.008,np.minimum(np.abs(p[0]),np.abs(p[2]))-.44),.007,1.1); pieza('acero',lambda p:pun((np.abs(p[0]),np.abs(p[1]),np.abs(p[2])),[(.55,h-.05,.705),(.65,h-.15,.705),(.705,h-.05,.55),(.705,h-.15,.65)],.018),.006,bajo=0)
grupo('bloque',1.1); bl(.69); grupo('almena',1.1); bl(.42)
grupo('muro',2.3)
pieza('negro',lambda p:u(placa(p,[(-.16,0),(-.10,.5),(-.02,1.9),(.10,2.02),(.26,2.02),(.34,.0)],'x',-1,.485,.015)),.010); pieza('blind',lambda p:u(*[placa(p,[(-.22,0),(-.15,.5),(-.07,1.95),(.10,2.10),(.30,2.10),(.38,.0)],'x',.44,.505,.01)],mx(placa(p,[(-.19,.10),(-.135,.52),(-.05,.52),(-.05,.10)],'x',-1,.40,.01))),.010); pieza('oscuro',lambda p:lamas(p,(0,1.10,-.085),(.36,.42,.03),9,'y',.4,-14),.009); pieza('luzb',lambda p:u(*[mx(np.abs(p[0]-x)-.012,np.abs(p[1]-1.2)-.55,np.abs(p[2]+.085-(p[1]-1.2)*.055)-.02) for x in(-.41,.41)]),.008)
guarda('fort2',[('bloque', 0, 0.7, 0, 1), ('almena', 0, 1.82, 0, 1), ('muro', 1.6, 0, 0, 1)])
