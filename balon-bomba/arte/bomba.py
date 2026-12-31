# LA BOMBA: mina naval de asedio. Casco de acero fundido, aros soldados, espoletas y núcleo al rojo tras rejillas. Radio 1
from duro import *
grupo('cuerpo',1.4)
D=np.array([(x,y,z) for x in(-1,1) for y in(-1,1) for z in(-1,1)],F)/np.sqrt(3); E=np.array([(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)],F)
K=np.array([v/np.linalg.norm(v) for v in [(a*x,a*y,0) for a in(1,) for x in(-1,1) for y in(-1,1)]+[(x,0,z) for x in(-1,1) for z in(-1,1)]+[(0,y,z) for y in(-1,1) for z in(-1,1)]],F)
def loc(p,v):   # distancia al eje y altura sobre el eje v
    t=sum(a*b for a,b in zip(p,v)); return np.sqrt(np.maximum(sum(a*a for a in p)-t*t,0)),t
def bola(p):
    R=L(*p); d=R-.90
    for v in D: r,t=loc(p,v); d=re(d,mx(r-.215,.62-t),.015); d=re(d,mx(np.abs(r-.36)-.006,.86-t),.004)
    for i in range(3): d=re(d,np.maximum(np.abs(np.abs(p[i])-.165)-.006,.875-R),.004)
    return d+rui(p,2.6,3)*.007
pieza('blind',bola,.0075)
def aros(p):
    R=L(*p); o=[]
    for i in range(3): a=np.abs(p[i]); o.append(mx(np.maximum(np.abs(R-.925)-.030,a-.115),-9)); o.append(mx(np.abs(R-.955)-.022,np.abs(a-.095)-.020))
    return u(*o)
pieza('ama',aros,.0075); A=[]
for i in range(3):
    for k in range(20):
        an=k/20*6.28318+.157
        if min(abs(((an/1.5708)%1)),1-abs(((an/1.5708)%1)))<.14: continue
        q=[0,0,0]; q[(i+1)%3]=np.cos(an)*.957; q[(i+2)%3]=np.sin(an)*.957; A.append(q)
pieza('acero',lambda p:u(pun(p,np.array(A,F),.030),*[mx(loc(p,v)[0]-.262,np.abs(loc(p,v)[1]-.86)-.045,.205-loc(p,v)[0]) for v in D]),.0065)
pieza('acero',lambda p:u(*[u(cil(p,v*.86,v*.985,.20,.012),cil(p,v*.95,v*1.03,.11,.012)) for v in E]),.007)
def ros(p):   # pernos alrededor de cada espoleta
    P=[]
    for v in E:
        a=np.cross(v,(0,0,1) if abs(v[2])<.5 else (1,0,0)); b=np.cross(v,a)
        for k in range(8): P.append(v*.99+(a*np.cos(k*.7854)+b*np.sin(k*.7854))*.155)
    for v in D:
        a=np.cross(v,(0,1,0)); a/=np.linalg.norm(a); b=np.cross(v,a)
        for k in range(8): P.append(v*.905+(a*np.cos(k*.7854)+b*np.sin(k*.7854))*.234)
    return pun(p,np.array(P,F),.020)
pieza('cromo',ros,.006)
def rej(p):   # rejilla delante del núcleo
    o=[]
    for v in D:
        a=np.cross(v,(0,1,0)); a/=np.linalg.norm(a); b=np.cross(v,a); r,t=loc(p,v); x=sum(m*n for m,n in zip(p,a)); y=sum(m*n for m,n in zip(p,b)); o.append(mx(np.minimum(np.abs(np.abs(x)-.075)-.014,np.abs(y)-.014),np.abs(t-.855)-.016,r-.215))
    return u(*o)
pieza('oscuro',rej,.0065); pieza('luza',lambda p:u(*[cil(p,v*.60,v*.74,.205,.01) for v in D]),.008)
pieza('hueso',lambda p:u(*[cap(p,v*.90,v*1.055,.060,.022) for v in K]),.007); pieza('oscuro',lambda p:u(*[cil(p,v*.88,v*.955,.085,.01) for v in K]),.007)
guarda('bomba',[('cuerpo',0,0,0,1)])
