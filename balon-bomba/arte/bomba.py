# LA BOMBA: bola de hierro con aros remachados, ocho ojos de fuego y púas romas. Radio 1
from piezas import *
grupo('cuerpo',1.4)
D=np.array([(x,y,z) for x in(-1,1) for y in(-1,1) for z in(-1,1)],F)/np.sqrt(3); E=np.array([(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)],F)
def bola(p):
    d=sph(p,(0,0,0),.9)
    for v in D: d=re(d,sph(p,v*.99,.27),.02)
    return d+rui(p,3,2)*.006
pieza('negro',bola,.008); AN=lambda p:u(*[np.maximum(L(*p)-.955,np.abs(p[i])-.1) for i in range(3)]); pieza('ama',lambda p:np.maximum(AN(p),-(L(*p)-.8)),.008)
pieza('acero',lambda p:u(*[u(cil(p,v*.8,v*1.0,.24,.03),cil(p,v*.95,v*1.05,.13,.03)) for v in E]),.008); pieza('luza',lambda p:u(*[sph(p,v*.76,.2) for v in D]),.008)
def aro(p,v): t=sum(a*b for a,b in zip(p,v)); r=np.sqrt(np.maximum(sum(a*a for a in p)-t*t,0)); return L(r-.25,t-.87)-.045
pieza('acero',lambda p:u(*[aro(p,v) for v in D]),.007)
R=[]
for i in range(3):
    for k in range(16):
        a=k/16*6.2832+.196
        for s in(-.06,.06): q=[0,0,0]; q[i]=s; q[(i+1)%3]=np.cos(a)*.955; q[(i+2)%3]=np.sin(a)*.955; R.append(q)
pieza('oscuro',lambda p:pun(p,np.array(R,F),.02),.006,bajo=0); guarda('bomba',[('cuerpo',0,0,0,1)])
