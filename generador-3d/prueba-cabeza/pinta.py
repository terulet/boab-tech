import sys
from base import *
from scipy import ndimage as ni
from scipy.spatial import cKDTree
g=np.load('geo.npz'); Vc,Fc,Uc,Fuc,Vo,Fo,c=[g[k] for k in('Vc','Fc','Uc','Fuc','Vo','Fo','c')]; rng=np.random.default_rng(7)
FO=np.asarray(Image.open('foto-cara.png').convert('RGB')).astype(float); HF,WF=FO.shape[:2]; DIST=32.; C0=np.array([0,7.8,0.])
def rota(a):
    cx,sx,cy,sy,cz,sz=np.cos(a[0]),np.sin(a[0]),np.cos(a[1]),np.sin(a[1]),np.cos(a[2]),np.sin(a[2]); return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])
R=rota(c[:3])
def proy(Y):
    q=(Y-C0)@R.T; k=DIST/(DIST-q[:,2])*c[3]*100; return np.stack([q[:,0]*k+c[4]*100,-q[:,1]*k+c[5]*100],1),q[:,2]
def foto(P): return np.stack([ni.map_coordinates(FO[:,:,e],[P[:,1]-.5,P[:,0]-.5],order=1,mode='nearest') for e in range(3)],1)
tri=lambda F:np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])
W=2048; ATL=2048
# uv propias: la cabeza a la izquierda; el cuello (otra carta) y los ojos a la derecha
uq=Uc[Fuc].mean(1); esCab=uq[:,0]>.63; U=Uc.copy(); k=2000/ .69
Uh=np.stack([(U[:,0]-.632)*k+6,(.862-U[:,1]-0)*k+6],1); esU=np.zeros(len(U),bool); esU[np.unique(Fuc[esCab])]=True
n0=U[np.unique(Fuc[~esCab])]; m_,M_=n0.min(0),n0.max(0); kn=900/max(M_-m_); Un=np.stack([(U[:,0]-m_[0])*kn+1110,(M_[1]-U[:,1])*kn+900],1); UA=np.where(esU[:,None],Uh,Un)
oj=proy(Vo)[0]; io=Vo[:,0]>0; UO=np.zeros((len(Vo),2)); 
for s,x0 in((0,1120),(1,1420)): q=io==s; d=oj[q]; a,b_=d.min(0),d.max(0); UO[q]=(d-a)/(b_-a).max()*260+[x0,20]
V=np.concatenate([Vc,Vo]); F=np.concatenate([Fc,Fo+len(Vc)]); FU=np.concatenate([Fuc,Fo+len(UA)]); UA=np.concatenate([UA,UO]); T,TU=tri(F),tri(FU); N=normales(V,T)
P,z=proy(V); zb,ib,_=pinta(P,z,T,None,WF,HF)
# cocer: cada punto de la textura sabe dónde está en la cabeza
_,it,bt=pinta(UA,np.zeros(len(UA)),TU,None,ATL,ATL); ok=it>=0; t=it[ok]; B=bt[ok]; X=(V[T[t]]*B[:,:,None]).sum(1); Nx=(N[T[t]]*B[:,:,None]).sum(1); Nx/=np.linalg.norm(Nx,axis=1,keepdims=True)
Pf,zf=proy(X); ojoC=C0+R.T@np.array([0,0,DIST]); v=ojoC-X; v/=np.linalg.norm(v,axis=1,keepdims=True); nv=(Nx*v).sum(1)
ix=np.clip(Pf[:,0].astype(int),0,WF-1); iy=np.clip(Pf[:,1].astype(int),0,HF-1); zmax=ni.maximum_filter(zb,3)[iy,ix]; ve=(zf>zmax-.035)&(Pf[:,0]>1)&(Pf[:,0]<WF-2)&(Pf[:,1]>1)&(Pf[:,1]<HF-2)
# máscaras en la foto: pelo, barba, cuello de la camisa, fondo
from PIL import ImageDraw
def poli(ps,b=3): im=Image.new('L',(WF,HF)); ImageDraw.Draw(im).polygon([tuple(map(float,q)) for q in ps],fill=255); return ni.gaussian_filter(np.asarray(im)/255.,b)
LIN=[(252,655),(262,560),(268,440),(285,350),(318,272),(372,222),(440,232),(505,202),(580,186),(650,186),(700,212),(742,262),(772,330),(792,420),(806,520),(824,640)]
mPelo=poli([(0,566),(205,570),(236,596)]+LIN+[(838,600),(862,556),(950,552),(950,0),(0,0)],3); mCuello=poli([(0,1150),(0,930),(286,985),(300,1030),(380,1085),(470,1112),(640,1112),(730,1085),(800,1030),(815,985),(950,930),(950,1150)],4)
fondo=np.median(FO[:40].reshape(-1,3),0); mFon=ni.gaussian_filter(((np.abs(FO-fondo).sum(2)<42)).astype(float),2)
at=lambda M:ni.map_coordinates(M,[Pf[:,1]-.5,Pf[:,0]-.5],order=1,mode='nearest')
w=ve*np.clip((nv-.16)/.3,0,1)*(1-np.clip(at(mFon)*2.5,0,1)); pelo=at(mPelo)*ve; w*=(1-np.clip(pelo*1.6,0,1))*(1-np.clip(at(mCuello)*1.6,0,1))
ojoT=t%len(F)>=len(Fc); w=np.where(ojoT,1.,w); col=foto(Pf)
# la piel que no se ve: la de MakeHuman (dominio público), con el tono de la foto
SK=np.asarray(Image.open('bajado/u/usr/share/makehuman/data/skins/textures/old_lightskinned_male_diffuse.png').convert('RGB')).astype(float); Uo_=np.concatenate([Uc,np.zeros((len(Vo),2))]); us=(Uo_[TU[t]]*B[:,:,None]).sum(1); sk=np.stack([ni.map_coordinates(SK[:,:,e],[(1-us[:,1])*2048-.5,us[:,0]*2048-.5],order=1) for e in range(3)],1)
ll=lambda a:np.log(a+6)
def imagen(a,e=1): I=np.zeros((ATL,ATL,a.shape[1] if a.ndim>1 else 1)); I[ok]=a if a.ndim>1 else a[:,None]; return I
# color de baja frecuencia: se difunde en 3D desde lo visto (sin barba ni cejas) hacia lo que no
lum=col@[.3,.59,.11]; roj=(col[:,0]-col[:,2])/(col.sum(1)+1); buena=(w>.9)&~ojoT&(roj>.13)&(lum>70); s=rng.choice(np.where(buena)[0],9000); dif=ll(col[s])-ll(sk[s]); tr=cKDTree(X[s]*[1,1,1]); m=rng.choice(len(X),60000,replace=False); d,i=tr.query(X[m],k=400); g_=1/(d+.12)**2; suav=(dif[i]*g_[:,:,None]).sum(1)/g_.sum(1)[:,None]; d,i=cKDTree(X[m]).query(X,k=6); g_=1/(d+.01); tono=(suav[i]*g_[:,:,None]).sum(1)/g_.sum(1)[:,None]
base_=np.exp(ll(sk)+tono)-6; md=np.median(base_[~ojoT&(w<.05)],0)
# cabeza con pelo debajo: color de pelo, para que no asome piel
def zonaPelo(X,Pf,ve):
    """0..1: dónde nace el pelo de la cabeza, también donde la foto no llega"""
    x,y,zz=np.abs(X[:,0]),X[:,1],X[:,2]; pe=ni.map_coordinates(mPelo,[Pf[:,1]-.5,Pf[:,0]-.5],order=1,mode='nearest')
    orT,orB,orZ0,orZ1=OR; s=lambda a,b,v:np.clip((v-a)/(b-a),0,1)
    detras=s(orZ1+.1,orZ1+.02,zz)*s(7.12,7.3,y); encima=s(orT-.06,orT+.02,y)*s(orZ0+.33,orZ0+.2,zz); pat=s(orZ0-.06,orZ0-.02,zz)*s(orZ0+.31,orZ0+.24,zz)*s(7.40,7.52,y)
    atras=np.maximum(np.maximum(detras,encima),pat); f=s(.25,.5,zz)*0+ (pe>.5)*(zz>orZ0+.15)*(y>7.9); return np.maximum(atras,f*1.)
OR=tuple(g['OR'][:4]); OX=g['OR'][4]; print('oreja',np.round(g['OR'],2))
