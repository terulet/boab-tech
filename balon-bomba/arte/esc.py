# Escultura por código: volúmenes (SDF) -> malla densa por pieza -> malla ligera -> horneado en Blender (Cycles)
import numpy as np, os, sys, time, pickle
from multiprocessing import get_context
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
F=np.float32
# ---- volúmenes: reciben p=(x,y,z) y devuelven distancia
def L(*a): return np.sqrt(sum(v*v for v in a))
def mir(p): return (np.abs(p[0]),p[1],p[2])
def mv(p,c): return tuple(a-b for a,b in zip(p,c))
def rot(p,ax,g):
    a=np.radians(g); c,s=np.cos(a),np.sin(a); x,y,z=p   # gira el espacio: la pieza gira +g sobre el eje
    if ax=='x': return x, c*y+s*z, -s*y+c*z
    if ax=='y': return c*x-s*z, y, s*x+c*z
    return c*x+s*y, -s*x+c*y, z
def sph(p,c,r): return L(*mv(p,c))-r
def ell(p,c,r):
    q=mv(p,c); k0=L(*(a/b for a,b in zip(q,r))); k1=L(*(a/(b*b) for a,b in zip(q,r))); return k0*(k0-1)/np.maximum(k1,1e-6)
def box(p,c,h,r=.03):
    q=[np.abs(a)-(b-r) for a,b in zip(mv(p,c),h)]; return L(*(np.maximum(a,0) for a in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
def cap(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb; a=np.array(a,F); b=np.array(b,F); d=b-a; q=mv(p,a); h=np.clip(sum(u*v for u,v in zip(q,d))/(d@d),0,1); return L(*(u-v*h for u,v in zip(q,d)))-(ra+(rb-ra)*h)
def cil(p,a,b,r,e=.02):
    a=np.array(a,F); b=np.array(b,F); d=b-a; l=np.linalg.norm(d); d=d/l; q=mv(p,(a+b)/2); t=sum(u*v for u,v in zip(q,d)); rr=np.sqrt(np.maximum(sum(u*u for u in q)-t*t,0)); x=rr-(r-e); y=np.abs(t)-(l/2-e); return np.minimum(np.maximum(x,y),0)+L(np.maximum(x,0),np.maximum(y,0))-e
def tor(p,c,R,r,eje='y'):
    q=mv(p,c); i='xyz'.index(eje); o=[q[j] for j in range(3) if j!=i]; return L(L(*o)-R,q[i])-r
def pol(u,v,P):   # distancia con signo a un polígono 2D
    P=np.array(P,F); d=np.full(np.broadcast(u,v).shape,1e9,F); s=np.ones_like(d); n=len(P); j=n-1
    for i in range(n):
        ex,ey=P[j]-P[i]; wx,wy=u-P[i][0],v-P[i][1]; t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1); d=np.minimum(d,(wx-ex*t)**2+(wy-ey*t)**2)
        a=v>=P[i][1]; b=v<P[j][1]; c=ex*wy>ey*wx; f=(a&b&c)|(~a&~b&~c); s=np.where(f,-s,s); j=i
    return s*np.sqrt(d)
def curva(P,n=8,cierra=True):   # Catmull-Rom
    P=np.array(P,float); m=len(P); o=[]
    for i in range(m if cierra else m-1):
        g=(lambda k:P[k%m]) if cierra else (lambda k:P[min(max(k,0),m-1)]); a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for t in np.arange(n)/n: o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not cierra: o.append(P[-1])
    return np.array(o)
def ext(d2,w,h,r=.03):   # extruye un perfil 2D (distancia d2) a |w|<h con cantos redondos
    a=d2+r; b=np.abs(w)-(h-r); return np.minimum(np.maximum(a,b),0)+L(np.maximum(a,0),np.maximum(b,0))-r
def torno(p,c,eje,P,suave=0):   # revolución de un perfil [(t,r)...] alrededor de un eje
    q=mv(p,c); i='xyz'.index(eje); o=[q[j] for j in range(3) if j!=i]; R=L(*o); Q=np.array(P,float); Q=curva(Q,suave,False) if suave else Q
    return pol(q[i],R,np.concatenate([Q,[[Q[-1][0],-.5]],[[Q[0][0],-.5]]]))
def tubo(p,P,r,n=10):   # tubo curvo; r número o lista
    Q=curva(P,n,False); rr=np.interp(np.linspace(0,1,len(Q)),np.linspace(0,1,np.size(r)),np.atleast_1d(r)); d=None
    for i in range(len(Q)-1): e=cap(p,Q[i],Q[i+1],rr[i],rr[i+1]); d=e if d is None else np.minimum(d,e)
    return d
def loft(p,S,eje=2,n=3.):   # secciones (t,cx,cy,rx,ry[,exp]) a lo largo de z, interpoladas con suavidad
    S=np.array([list(s)+[n]*(6-len(s)) for s in S],float); Q=curva(S,12,False); t=p[2]; o=np.argsort(Q[:,0]); Q=Q[o]; g=lambda k:np.interp(t,Q[:,0],Q[:,k]).astype(F); cx,cy,rx,ry,e=(g(k) for k in range(1,6))
    x=np.abs(p[0]-cx)/rx; y=np.abs(p[1]-cy)/ry; k=(x**e+y**e+1e-9)**(1/e); d=(k-1)*np.minimum(rx,ry); return np.maximum(d,np.maximum(Q[0,0]-t,t-Q[-1,0]))
def u(*d):
    o=d[0]
    for e in d[1:]: o=np.minimum(o,e)
    return o
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def sm(a,b,k): return -su(-a,-b,k)      # intersección suave
def re(a,b,k=.02): return sm(a,-b,k)    # resta suave
def cas(d,e): return np.abs(d+e/2)-e/2   # cáscara hacia dentro
def pun(p,C,r,ap=1.,N=None):   # remaches: esferas en muchos puntos
    C=np.array(C,F); sh=np.broadcast(*p).shape; Q=np.stack([np.broadcast_to(a,sh).ravel() for a in p],1); d,_=cKDTree(C).query(Q,distance_upper_bound=.4); return np.minimum(d,.4).reshape(sh).astype(F)-r
def polar(p,c,eje,n,f0=0):   # repite n veces alrededor de un eje; devuelve (radio, tangente, eje) locales
    q=mv(p,c); i='xyz'.index(eje); a,b=[q[j] for j in range(3) if j!=i]; R=L(a,b); t=np.arctan2(b,a)-f0; s=2*np.pi/n; t=(t+s/2)%s-s/2; return R*np.cos(t),R*np.sin(t),q[i]
def tira(f,O,d,N=60):   # lanza puntos O en la dirección d hasta tocar el volumen f (para pegar remaches)
    O=np.array(O,F).reshape(-1,3); d=np.broadcast_to(np.array(d,F),O.shape); d=d/np.linalg.norm(d,axis=1,keepdims=True); t=np.zeros(len(O),F)
    for _ in range(N): t+=np.clip(f(tuple((O+d*t[:,None]).T)),-.05,.3)*.8
    P=O+d*t[:,None]; return P[(np.abs(f(tuple(P.T)))<.02)&(t<6)]
_r=np.random.RandomState(3); _T=_r.rand(32,32,32).astype(F)
def rui(p,f=1.,o=3,s=0):   # ruido suave 3D (-1..1)
    from scipy.ndimage import map_coordinates as mc
    r=0; a=1.; w=0
    for k in range(o): r=r+a*mc(_T,[np.asarray(q)*f+s*7.3+k*5.1 for q in p],order=1,mode='grid-wrap'); w+=a; a*=.5; f*=2.03
    return (r/w*2-1).astype(F)*1.6
# ---- piezas y mallas
PZ=[]; GR=[]; PASO_G=20.; LIM=[5.2]
def grupo(n,lim=None):   # las piezas que siguen forman una parte móvil aparte (se hornean separadas 20 m y comparten textura)
    GR.append(n); LIM[0]=lim or 5.2
def guarda(n,ens=None):   # ens: montaje para la foto [(parte,x,y,z,espejo)]
    import json; GR[:]=GR or ['cuerpo']; os.makedirs('b',exist_ok=True); pickle.dump(mallas(),open(f'b/{n}.pk','wb')); json.dump(dict(g=GR,e=ens or [[g,0,0,0,1] for g in GR]),open(f'b/{n}.grp','w'))
def pieza(mat,f,vox=.016,lim=None,bajo=1): PZ.append((mat,f,vox*float(os.environ.get('GR','1')),lim or LIM[0],bajo,max(0,len(GR)-1)*PASO_G))   # bajo=0: solo se hornea (remaches)
def _malla(a):
    k,mat,vox,lim=a; f=PZ[k if k>=0 else -k-1][1]; n=88; g=np.linspace(-lim,lim,n,dtype=F); h=g[1]-g[0]; d=f(np.meshgrid(g,g,g,indexing='ij',sparse=False)); w=np.argwhere(d<h*1.1)
    if not len(w): return None
    lo=g[w.min(0)]-h*1.0; hi=g[w.max(0)]+h*1.0; V=None
    for paso in (max(vox*2.5,(hi-lo).max()/110),vox):   # afina la caja y luego la buena
        ax=[np.arange(a,b+paso,paso,dtype=F) for a,b in zip(lo,hi)]; m=max(1,len(ax[0])//40); D=np.concatenate([np.asarray(np.broadcast_to(f(np.meshgrid(q,ax[1],ax[2],indexing='ij')),(len(q),len(ax[1]),len(ax[2]))),F) for q in np.array_split(ax[0],m)])
        w=np.argwhere(D<paso*1.2)
        if not len(w): return None
        if paso!=vox: a0=[x[0] for x in ax]; lo,hi=np.array(a0)+w.min(0)*paso-paso*2,np.array(a0)+w.max(0)*paso+paso*2
    v,t,nn,_=marching_cubes(D,0,spacing=(vox,)*3); v+=[x[0] for x in ax]; v[:,0]+=PZ[k if k>=0 else -k-1][5]; return v.astype(F),t[:,::-1].astype(np.int32),mat,k
def mallas(n=4):
    t=time.time(); 
    with get_context('fork').Pool(n) as P: R=[r for r in P.imap(_malla,[(k if b else -k-1,m,v,l) for k,(m,f,v,l,b,_) in enumerate(PZ)]) if r]
    print('piezas',len(R),'de',len(PZ),'tri',sum(len(r[1]) for r in R),round(time.time()-t,1),'s',flush=True); return R
