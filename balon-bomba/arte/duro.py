# Superficie dura: perfiles de coche reales, juntas, chapas atornilladas, rejillas y tubos. Frente a -z, suelo en y=0.
from esc import *
def tab(t,P): P=np.array(P,F); return np.interp(t,P[:,0],P[:,1]).astype(F)
def mx(*d):
    o=d[0]
    for e in d[1:]: o=np.maximum(o,e)
    return o
def casco(p,lado,ancho,seccion=((0,0),(3,0)),k=.025):   # perfil lateral (z,y) x planta (z,semiancho) x sección (y,entrante)
    x=np.abs(p[0]); w=tab(p[2],ancho)-tab(p[1],seccion); return sm(pol(p[2],p[1],lado),(x-w)*.94,k)
def placa(p,P,eje,a,b,r=.008,k=0):   # polígono 2D extruido entre a y b en un eje; eje x usa |x|
    if eje=='x': U,V,W=p[2],p[1],np.abs(p[0])
    elif eje=='z': U,V,W=(np.abs(p[0]) if k else p[0]),p[1],p[2]
    else: U,V,W=(np.abs(p[0]) if k else p[0]),p[2],p[1]
    return ext(pol(U,V,P),W-(a+b)/2,(b-a)/2,r)
def ranura(d,l,a=.007,h=.02): return re(d,np.maximum(np.abs(l)-a,-(d+h)),.004)   # junta fina donde l=0, de hondo h
def junta(d,p,P,eje='x',a=.007,h=.02,ex=0):   # contorno de panel
    U,V=dict(x=(p[2],p[1]),z=(p[0],p[1]),y=(np.abs(p[0]),p[2]))[eje]; return ranura(d,pol(U,V,P)+ex,a,h)
def lamas(p,c,h,n,eje='y',g=.5,inc=0,r=.006):   # rejilla de lamas dentro de una caja (medias medidas h)
    i='xyz'.index(eje); q=mv(p,c); paso=2*h[i]/n; o=list(q); o[i]=q[i]-paso*np.clip(np.round(q[i]/paso-.5)+.5,-n/2+.5,n/2-.5); o=tuple(o)
    if inc: o=rot(o,'x' if eje!='x' else 'z',inc)
    m=[a for a in h]; m[i]=paso*g/2; return box(o,(0,0,0),m,min(r,min(m)*.45))
def cil3(p,c,eje,r,h,e=.01):
    a=list(c); b=list(c); i='xyz'.index(eje); a[i]-=h; b[i]+=h; return cil(p,a,b,r,e)
def tubos(p,Ls,r): return u(*[tubo(p,P,r,1) if len(P)==2 else tubo(p,P,r,6) for P in Ls])
def perno(f,O,d,r=.014,ap=.55,mat='acero'):
    P=tira(f,O,d)
    if len(P): pieza(mat,lambda p:pun(p,P,r,ap),.006,3.4,bajo=0)
def fila(a,b,n): return [tuple(np.array(a)+(np.array(b)-np.array(a))*i/max(n-1,1)) for i in range(n)]
def esp(L_): return L_+[(-x,y,z) for x,y,z in L_]
def arco(p,x0,x1,r,z,g=.03,ab=.12,corte=None):   # aleta ensanchada: hombro redondeado hacia fuera, nervio, branquias y labio
    q=mir(p); e=np.clip((q[0]-(x1-.17*r/.5))/(.17*r/.5),0,1.3); R=L(q[1]-r,(q[2]-z)*.97); H=np.maximum(np.abs(q[2]-z)*.92+np.abs(q[1]-r)*.38,np.abs(q[1]-r)); A=su(R*.5+H*.5,H,.02)*.5+(R*.35+H*.65)*.5+e*e*.085*r/.5; d=np.abs(A-(r+ab))-g
    n=np.abs(np.abs(q[0]-(x0+(x1-x0)*.52))-.0)-.012; d=np.minimum(d,mx(np.abs(A-(r+ab+g))-.012,n))   # nervio
    w=q[2]-z; b=mx(np.abs(((w/.085)%1)-.5)*.085-.014,np.abs(q[0]-(x0+(x1-x0)*.24))-(x1-x0)*.15,np.abs(w)-.21*r/.5,r-q[1]); d=re(d,b,.006)   # branquias
    c=(r*.62 if corte is None else corte); return mx(d,np.abs(q[0]-(x0+x1)/2)-(x1-x0)/2,c+np.abs(w)*0-q[1])
    q=mir(p); R=L(q[1]-r,q[2]-z); A=np.maximum(np.abs(q[2]-z)*.92+np.abs(q[1]-r)*.38,np.abs(q[1]-r)); d=np.abs(A-(r+ab))-g; return mx(d,np.abs(q[0]-(x0+x1)/2)-(x1-x0)/2,(r*.62 if corte is None else corte)-q[1])
def huecos(d,p,x,r,zs,ab=.1,h=.7):
    q=mir(p)
    for z in zs: A=np.maximum(np.abs(q[2]-z)*.92+np.abs(q[1]-r)*.38,np.abs(q[1]-r)); d=re(d,mx(A-(r+ab),x-h-q[0],-(q[1]-r)-9),.012)
    return d
def faro(q,c,r,l=.07,reja=1):   # (carcasa, cristal, reja) mirando a -z
    x,y,z=c; a=re(cil(q,(x,y,z+l),(x,y,z-l),r+.022,.01),cil(q,(x,y,z-l*2.),(x,y,z-l*.25),r,.005),.006)
    if reja: a=u(a,*[np.maximum(cap(q,(x+s*r*.5,y-r,z-l),(x+s*r*.5,y+r,z-l),.007),-9) for s in(-1,0,1)],cap(q,(x-r,y,z-l),(x+r,y,z-l),.007))
    return a,cil(q,(x,y,z),(x,y,z-l*.45),r*.96,.01)
def bidon(q,c,h=(.09,.2,.15)):   # bidón de combustible con aspa
    x,y,z=c; o=mv(q,c); d=box(o,(0,0,0),h,.03); e=np.minimum(np.abs(o[1]*h[2]-o[2]*h[1]),np.abs(o[1]*h[2]+o[2]*h[1]))/L(h[1],h[2]); d=re(d,mx(e-.012,h[0]-.012-np.abs(o[0]),np.abs(o[1])-h[1]*.8,np.abs(o[2])-h[2]*.8),.01); return u(d,cil3(o,(0,h[1]+.02,-h[2]*.6),'y',.028,.03),box(o,(0,h[1]+.03,h[2]*.2),(.018,.015,h[2]*.5),.01))
def cadena(p,A,B,n,r=.016,cae=.1):
    o=None
    for i in range(n): t=(i+.5)/n; c=[a+(b-a)*t for a,b in zip(A,B)]; c[1]-=cae*4*t*(1-t); q=mv(p,c); e=tor((q[0]*(1 if i%2 else 1.),q[1],q[2]),(0,0,0),.035,r*.6,'z' if i%2 else 'y'); o=e if o is None else np.minimum(o,e)
    return o
def rueda_(r,w,n=22,llanta='oscuro',estilo='acero',hondo=.35):   # neumático de tacos y llanta honda con aro atornillado; cara vista +x
    a=lambda p:np.arctan2(p[2],p[1])
    def gom(p):
        R=L(p[1],p[2]); d=torno(p,(0,0,0),'x',curva([(-w*.86,r*.6),(-w*1.0,r*.76),(-w*.93,r*.9),(-w*.8,r*.945),(0,r*.955),(w*.8,r*.945),(w*.93,r*.9),(w*1.0,r*.76),(w*.86,r*.6)],4,False)); d=re(d,cil(p,(-w*2,0,0),(w*2,0,0),r*.585,.01),.01)
        A=a(p); X=np.abs(p[0]); T=[]
        for x0,h,f,g in((w*.80,w*.24,0,.62),(w*.30,w*.24,.5,.60)):
            fa=((A/6.28318*n+f*(1 if 1 else 0)+np.where(p[0]>0,0,.5)+(X-x0)*1.1)%1)-.5; t=np.abs(fa)/n*6.28318*r; T.append(mx(t-g*np.pi*r/n,np.abs(X-x0)-h,np.abs(R-r*.955)-r*.045))
        return u(d,*[su(t,d+.012,.012) if 0 else t for t in T],np.maximum(np.abs(R-r*.80)-.006,X-w*1.012))
    pieza('goma',gom,.0085,1.1)
    def lla(p):
        R=L(p[1],p[2]); A=a(p); d=torno(p,(0,0,0),'x',[(-w*.8,0),(-w*.8,r*.58),(w*.95,r*.6),(w*.95,r*.52),(w*hondo,r*.49),(w*(hondo-.12),r*.42),(w*(hondo-.02),r*.2),(w*(hondo+.35),r*.17),(w*(hondo+.42),0)])
        if estilo=='acero':   # llanta militar: ventanas trapezoidales y nervios
            k=np.abs((A/6.28318*8)%1-.5)/8*6.28318*R; d=re(d,mx(k-r*.10*(R/r/.36),np.abs(R-r*.36)-r*.075,-p[0]),.010); d=u(d,mx(np.abs(((A/6.28318*8+.5)%1)-.5)/8*6.28318*R-.012,np.abs(R-r*.34)-r*.13,np.abs(p[0]-w*hondo*.92)-w*.16))
        else:   # radios
            k=np.abs(((A/6.28318*7)%1)-.5)/7*6.28318*R; f=w*(hondo+.05)+(R/r-.2)*w*.75; b=mx(k-r*.062-.10*np.maximum(R-r*.30,0),R-r*.54,np.abs(p[0]-f)-w*.13); b=re(b,mx(k-r*.020-.05*np.maximum(R-r*.30,0),np.abs(R-r*.38)-r*.11,f-p[0]),.006); d=u(re(d,mx(np.abs(R-r*.36)-r*.16,-p[0]),.01),b,mx(np.abs(R-r*.34)-r*.155,np.abs(p[0]+w*.05)-.012))
        return d
    pieza(llanta,lla,.007,1.1)
    pieza('acero',lambda p:mx(np.abs(L(p[1],p[2])-r*.565)-r*.045,np.abs(p[0]-w*.99)-.012)-.004,.0065,1.1)
    N=16; pieza('cromo',lambda p:u(pun(p,[(w*1.05,r*.565*np.cos(k*6.28318/N),r*.565*np.sin(k*6.28318/N)) for k in range(N)],.014,1.),*[cil3(p,(w*(hondo+.05),r*.27*np.cos(k*1.2566),r*.27*np.sin(k*1.2566)),'x',.018,.03,.005) for k in range(5)],cil3(p,(w*(hondo+.42),0,0),'x',r*.11,.035)),.006,1.1)
def cuatro(x,r,zd,zt,x2=None,r2=None):
    x2=x2 or x; y2=r2 or r; return [('cuerpo',0,0,0,1),('rueda',x,r,zd,1),('rueda',-x,r,zd,-1),('rueda',x2,y2,zt,1),('rueda',-x2,y2,zt,-1)]
