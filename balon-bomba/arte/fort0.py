# DESGUACE: balas de coches prensados, valla de contenedor con neumáticos, garita, rebotador y caja de armas
from duro import *
def bala(seed,h):   # coches aplastados en capas
    r=np.random.RandomState(seed); K=[]
    for i in range(26): K.append((r.uniform(-.55,.55),r.uniform(-h+.1,h-.1),r.uniform(-.55,.55),r.uniform(.25,.62),r.uniform(.05,.16),r.uniform(.25,.62),r.uniform(0,180),r.uniform(-16,16),i%4))
    def f(p,c):
        o=None; q0=tuple(a+.10*rui(p,1.7,2,k+seed) for k,a in enumerate(p))
        for x,y,z,a,b,e,g,t,m in K:
            if m!=c: continue
            d=box(rot(rot(mv(q0,(x,y,z)),'y',g),'x',t),(0,0,0),(a,b,e),.02); d=np.maximum(d,-(np.abs(d+.03)-.008) if 0 else d); o=d if o is None else np.minimum(o,d)
        return np.maximum(o+rui(p,4.,3)*.025,box(p,(0,0,0),(.70,h,.70),.05)+.015*rui(p,5,2))
    return f
def bloque(seed,h=.69):
    f=bala(seed,h)
    for c,m in enumerate(('chat1','chat2','chat3','oscuro')): pieza(m,lambda p,c=c:f(p,c),.012,1.1)
    pieza('acero',lambda p:mx(box(p,(0,0,0),(.64,h-.05,.64),.05)+rui(p,2.6,4)*.10,-9),.013,1.1); pieza('goma',lambda p:np.maximum(tor(rot(mv(p,(.25,.05,-.56)),'x',72),(0,0,0),.24,.085),box(p,(0,0,0),(.72,h,.72),.04)),.012,1.1)
    pieza('negro',lambda p:u(*[mx(np.abs(box(p,(0,0,0),(.71,h,.71),.05))-.010,np.abs(p[0]-x)-.028) for x in(-.33,.33)]),.010,1.1)
grupo('bloque',1.1); bloque(3)
grupo('almena',1.1); bloque(8,.42)
grupo('muro',2.3)
def pan(p): return mx(np.abs(p[2]-.10+.035*np.clip(np.sin(p[0]*6.28318/.22)*2.2,-1,1))-.012,np.abs(p[0])-.50,np.abs(p[1]-1.02)-.92)
pieza('pint',pan,.010); pieza('oscuro',lambda p:u(box(p,(-.5,1.0,.12),(.05,1.0,.10),.01),box(p,(.5,1.0,.12),(.05,1.0,.10),.01),box(p,(0,1.96,.10),(.5,.05,.11),.01),box(p,(0,.06,.12),(.5,.06,.16),.01),box(p,(0,1.42,.02),(.5,.05,.03),.01)),.011)
pieza('goma',lambda p:u(*[mx(torno(p,(x,.17+i*.29,-.24),'y',curva([(-.13,.17),(-.15,.23),(-.09,.27),(.09,.27),(.15,.23),(.13,.17)],4,False)),-(L(p[0]-x,p[2]+.24)-.16)) for x in(-.25,.25) for i in range(4)]),.011); pieza('acero',lambda p:pun(p,[(x,y,.0) for x in(-.5,.5) for y in(.3,.8,1.3,1.8)],.022),.007,bajo=0)
grupo('rebota',3.2)
pieza('goma',lambda p:u(*[mx(torno(p,(0,.32+i*.52,0),'y',curva([(-.24,.95),(-.27,1.35),(-.18,1.60),(.18,1.60),(.27,1.35),(.24,.95)],4,False)),-(L(p[0],p[2])-.9)) for i in range(4)]),.022); pieza('ama',lambda p:u(cil3(p,(0,1.2,0),'y',.62,1.35,.04),tor(p,(0,2.40,0),1.05,.09)),.02); pieza('oscuro',lambda p:u(*[box(polar(p,(0,2.40,0),'y',6),(.8,0,0),(.30,.05,.06),.02)],cil3(p,(0,2.5,0),'y',.40,.12,.03)),.016); pieza('luza',lambda p:cil3(p,(0,2.72,0),'y',.25,.16,.05),.014)
guarda('fort0',[('bloque', 0, 0.7, 0, 1), ('almena', 0, 1.82, 0, 1), ('muro', 1.6, 0, 0, 1), ('rebota', 4.2, 0, 0, 1)])
