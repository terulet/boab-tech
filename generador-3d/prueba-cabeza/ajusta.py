import re
from base import *
from scipy.optimize import least_squares
from scipy.spatial import cKDTree
B=base(.55,.35,.3)
ids=[i for i,n in enumerate(GN) if n in('body','helper-l-eye','helper-r-eye')]; sel=np.isin(G,ids)&(B[Fq][:,:,1].min(1)>6.25); Q=Fq[sel]; QT=FT[sel]; QG=G[sel]
u=np.unique(Q); inv=-np.ones(len(B),int); inv[u]=np.arange(len(u)); Q=inv[Q]; X=B[u]; cuerpo=np.zeros(len(u),bool); cuerpo[np.unique(Q[QG==ids[0]])]=True
T=np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]]); N=normales(X,T)
def cerca(x,y,z=None,frente=True):
    c=cuerpo&((N[:,2]>.1)|(not frente)); d=(X[:,0]-x)**2+(X[:,1]-y)**2+(0 if z is None else (X[:,2]-z)**2)-(0 if z is not None else .002*X[:,2]); d=np.where(c,d,9e9); return int(d.argmin())
# pares (malla |x|,y  ·  foto izquierda  ·  foto derecha  ·  peso)
pares=[((.155,8.0),(467,499),(597,494),1.5),((.435,8.0),(345,506),(727,496),1.5),((.30,8.048),(405,483),(668,478),1.5),((.30,7.968),(405,511),(670,503),1.5),((.165,7.645),(462,638),(617,634),1.3),((.245,7.302),(425,768),(672,764),1.3),
 ((.30,8.15),(400,428),(690,420),.7),((.13,8.12),(492,432),(585,425),.7),((.49,8.09),(308,470),(765,462),.6)]
medio=[((0,7.53),(541,652),1.3),((0,7.68),(541,592),1.),((0,7.99),(536,458),.8),((0,7.375),(543,722),1.),((0,7.24),(546,770),1.)]
L=[];P=[];W=[]
for (x,y),a,b,w in pares: L+=[cerca(-x,y),cerca(x,y)]; P+=[a,b]; W+=[w,w]
for (x,y),a,w in medio: L.append(cerca(x,y)); P.append(a); W.append(w)
# el centro de la boca: el borde del labio de arriba y el de abajo, juntos
oreja=cuerpo&(abs(X[:,0])>.66)&(X[:,1]>7.57)&(X[:,1]<8.15)&(X[:,2]>-.75-0)&(X[:,2]<9)
Zo=X[:,2]; print('z oreja',Zo[oreja].min(),Zo[oreja].max())
cara=cuerpo&(X[:,1]>6.9)&(X[:,1]<7.56)&(X[:,2]>.55); print('cara',cara.sum())
craneo=cuerpo&(X[:,1]>8.2); cuello=cuerpo&(X[:,1]<7.1)&(X[:,1]>6.75)
n=lambda a,b:np.array([a,b])/np.hypot(a,b)
esOr=cuerpo&(abs(X[:,0])>.74)&(X[:,1]>7.57)&(X[:,1]<8.15)
izq,der=X[:,0]<0,X[:,0]>0
apoyos=[ # región, normal (foto), punto, peso
 (esOr&izq,n(-1,0),(166,620),1.),(esOr&der,n(1,0),(901,605),1.),(esOr&izq,n(-.25,-1),(188,581),1.),(esOr&der,n(.25,-1),(888,566),1.),(esOr&izq,n(-.1,1),(243,819),1.),(esOr&der,n(.1,1),(838,803),1.),
 (cara,n(-1,0),(272,770),.8),(cara,n(1,0),(811,770),.8),(cara,n(-.95,.3),(292,855),1),(cara,n(.95,.3),(792,850),1),(cara,n(-.6,.8),(332,904),1),(cara,n(.6,.8),(748,902),1),(cara,n(-.25,.97),(420,935),1),(cara,n(.25,.97),(660,935),1),(cara,n(0,1),(541,940),1),
 (craneo,n(0,-1),(540,112),.5),(craneo,n(-1,0),(208,420),.4),(craneo,n(1,0),(850,420),.4),(craneo,n(-.7,-.7),(300,205),.4),(craneo,n(.7,-.7),(765,200),.4),
 (cuello,n(-1,0),(291,950),.8),(cuello,n(1,0),(799,950),.8)]
L=np.array(L);P=np.array(P,float);W=np.array(W)
nom=[]; 
for k in ('head-age','head-back-scale-depth','head-fat','head-scale-depth','head-scale-horiz','head-scale-vert','nose-compression@compress,uncompress','nose-curve@concave,convex','nose-flaring','nose-greek','nose-hump','nose-nostrils-angle@down,up','nose-nostrils-width','nose-point@down,up','nose-point-width','nose-base@down,up','nose-scale-depth','nose-scale-horiz','nose-scale-vert','nose-trans@down,up','nose-volume','nose-width1','nose-width2','nose-width3','mouth-angles@down,up','mouth-cupidsbow','mouth-lowerlip-height','mouth-lowerlip-volume','mouth-scale-horiz','mouth-scale-vert','mouth-trans@down,up','mouth-upperlip-height','mouth-upperlip-volume','mouth-lowerlip-width','mouth-philtrum-volume','mouth-laugh-lines@in,out','chin-bones','chin-height','chin-jaw-drop','chin-prognathism','chin-prominent','chin-width','forehead-scale-vert','forehead-temple','forehead-nubian','eyebrows-trans@down,up','eyebrows-angle@down,up','neck-scale-horiz','neck-scale-vert','neck-scale-depth','neck-double',
 '*eye-height1','*eye-height2','*eye-height3','*eye-push1@in,out','*eye-push2@in,out','*eye-scale','*eye-trans@down,up','*eye-trans@in,out','*eye-corner1@down,up','*eye-corner2@down,up','*eye-bag','*eye-eyefold@down,up','*cheek-bones','*cheek-inner','*cheek-volume','*cheek-trans@down,up','*ear-scale','*ear-scale-vert','*ear-scale-depth','*ear-trans@down,up','*ear-wing','*ear-lobe','*ear-flap'):
    r,s=(k.split('@')+['decr,incr'])[:2]; nom+=[(r,t) for t in s.split(',')]
for k in ('head-square','head-rectangular','head-oval','head-round','head-triangular','head-invertedtriangular','head-diamond','chin-triangle'): nom.append((k,''))
def mat(r,t):
    M=np.zeros((len(B),3)); 
    for q in ([r] if r[0]!='*' else ['l-'+r[1:],'r-'+r[1:]]):
        i,d=objetivo(q+('-'+t if t else '')); M[i]+=d
    return M[u]
D=np.stack([mat(*k) for k in nom]); print('formas',D.shape,'mayor',abs(D).max())
DURO=np.array([3.5 if re.match(r'nose-(greek|hump|curve|scale-depth|point|volume|compr)|head-(scale-depth|back|age)|chin-prog|neck-(scale-depth|double)|mouth-philt',k[0]) else 1. for k in nom])
DIST=32.
def rota(a):
    cx,sx,cy,sy,cz,sz=np.cos(a[0]),np.sin(a[0]),np.cos(a[1]),np.sin(a[1]),np.cos(a[2]),np.sin(a[2])
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])
C0=np.array([0,7.8,0.])
def proy(Y,c):
    q=(Y-C0)@rota(c[:3]).T; k=DIST/(DIST-q[:,2])*c[3]*100; return np.stack([q[:,0]*k+c[4]*100,-q[:,1]*k+c[5]*100],1),q[:,2]
def malla(w): return X+np.tensordot(w,D,1)
def res(p,todo=False):
    c,w=p[:6],p[6:]; Y=malla(w); q,_=proy(Y,c); r=((q[L]-P)*W[:,None]/4).ravel(); a=[]
    for m,nn,pt,pe in apoyos: a.append(((q[m]@nn).max()-np.dot(nn,pt))*pe/5)
    return np.concatenate([r,a,w*2.2*reg*DURO])
import sys
reg=float(sys.argv[1]) if len(sys.argv)>1 and __name__=="__main__" else 1.
if __name__=='__main__':
    p0=np.r_[[-.2,0,0,4.4,5.41,5.6],np.zeros(len(nom))+.02]; lo=np.r_[[-.8,-.3,-.2,3,4,4],np.zeros(len(nom))]; hi=np.r_[[.8,.3,.2,6,7,8],np.ones(len(nom))]
    s=least_squares(res,p0,bounds=(lo,hi),max_nfev=60,x_scale=np.r_[[.1,.1,.1,.3,.2,.2],np.ones(len(nom))*.3]); p=s.x; np.save('p.npy',p)
    print('camara',p[:6].round(3),'coste',s.cost); q,_=proy(malla(p[6:]),p[:6]); e=np.hypot(*(q[L]-P).T); print('error puntos px',e.round(1)); print('apoyos',[round(float((q[m]@nn).max()-np.dot(nn,pt)),1) for m,nn,pt,_ in apoyos])
    print([(nom[i][0]+'-'+nom[i][1],round(p[6+i],2)) for i in np.argsort(-p[6:])[:30]])
