import numpy as np, zipfile, io
from PIL import Image
D='./'
b=np.load(D+'bajado/u/usr/share/makehuman/data/3dobjs/base.npz',allow_pickle=False)
V0=b['coord'].astype(float); Fq=b['fvert'].astype(int); FT=b['fuvs'].astype(int); UV=b['texco'].astype(float); G=b['group']
_s=b['fgstr'].tobytes().decode('latin1'); _i=b['fgidx']; GN=[_s[a:(_i[j+1] if j+1<len(_i) else None)] for j,a in enumerate(_i)]
_z=zipfile.ZipFile(D+'bajado/d/makehuman/data/targets.npz'); _n=_z.namelist()
def objetivo(nombre):
    """una forma (target) como (índices, desplazamientos)"""
    c=[x for x in _n if x.endswith('/'+nombre+'.index.npy')]; assert len(c)>=1,nombre
    p=c[0][:-10]; i=np.load(io.BytesIO(_z.read(p+'.index.npy'))); v=np.load(io.BytesIO(_z.read(p+'.vector.npy')))
    return i.astype(int), v*(1e-3 if v.dtype.kind in 'iu' else 1.)
def base(viejo=.5, musculo=.3, peso=.2):
    V=V0.copy()
    for ed,w in (('young',1-viejo),('old',viejo)):
        i,d=objetivo('caucasian-male-'+ed); V[i]+=w*d
        for m,wm in (('averagemuscle',1-musculo),('maxmuscle',musculo)):
            for p,wp in (('averageweight',1-peso),('maxweight',peso)):
                i,d=objetivo(f'universal-male-{ed}-{m}-{p}'); V[i]+=w*wm*wp*d
    return V
def pinta(P2,z,tris,col,W,H):
    """rasteriza: P2 en píxeles, z hacia el ojo; devuelve imagen, z, id y baricéntricas"""
    zb=np.full((H,W),-1e9); idb=np.full((H,W),-1,int); B=np.zeros((H,W,3))
    for t,(a,b_,c) in enumerate(tris):
        p=P2[[a,b_,c]]; x0,y0=np.floor(p.min(0)).astype(int); x1,y1=np.ceil(p.max(0)).astype(int); x0=max(x0,0);y0=max(y0,0);x1=min(x1,W-1);y1=min(y1,H-1)
        if x0>x1 or y0>y1: continue
        d=(p[1,0]-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(p[1,1]-p[0,1])
        if abs(d)<1e-9: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
        u=((X-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(Y-p[0,1]))/d; v=((p[1,0]-p[0,0])*(Y-p[0,1])-(X-p[0,0])*(p[1,1]-p[0,1]))/d
        q=(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6)
        if not q.any(): continue
        zz=z[a]*(1-u-v)+z[b_]*u+z[c]*v; s=(slice(y0,y1+1),slice(x0,x1+1)); q&=zz>zb[s]
        zb[s][q]=zz[q]; idb[s][q]=t; B[s][q]=np.stack([1-u-v,u,v],-1)[q]
    return zb,idb,B
def normales(V,T):
    n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); N=np.zeros_like(V)
    for k in range(3): np.add.at(N,T[:,k],n)
    return N/np.maximum(1e-12,np.linalg.norm(N,axis=1,keepdims=True))
def sombrea(V,T,giro=0,alza=0,W=900,H=1000,caja=None):
    c,s=np.cos(giro),np.sin(giro); R=np.array([[c,0,-s],[0,1,0],[s,0,c]]); ca,sa=np.cos(alza),np.sin(alza); R=np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])@R
    N=normales(V,T)@R.T; Q=V@R.T; u=np.unique(T); m,M=(Q[u].min(0),Q[u].max(0)) if caja is None else caja; e=min((W-40)/(M[0]-m[0]),(H-40)/(M[1]-m[1])); P=np.stack([(Q[:,0]-(m[0]+M[0])/2)*e+W/2,H/2-(Q[:,1]-(m[1]+M[1])/2)*e],1)
    zb,ib,B=pinta(P,Q[:,2],T,None,W,H); im=np.full((H,W,3),235.); q=ib>=0; n=(N[T[ib[q]]]*B[q][:,:,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True); l=np.clip(n@np.array([.45,.5,.74]),0,1)*.75+np.clip(n@np.array([-.7,.1,.7]),0,1)*.25
    im[q]=(40+205*l)[:,None]*np.array([1,.93,.88]); return Image.fromarray(np.clip(im,0,255).astype('uint8')),P,ib
