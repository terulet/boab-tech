from ajusta import *
from scipy.interpolate import RBFInterpolator
from scipy import ndimage as ni
p=np.load('p.npy'); c=p[:6]; Y=malla(p[6:]); R=rota(c[:3]); FO=np.asarray(Image.open('foto-cara.png').convert('RGB')).astype(float); HF,WF=FO.shape[:2]
labios=[]
for x,a in ((0,(545,743)),(-.12,(482,748)),(.12,(610,746)),(-.2,(447,757)),(.2,(647,755))):
    for dy in (.028,-.022): labios.append((cerca(x,7.318+dy-.35*abs(x)*.25),(a[0],a[1]-2*np.sign(dy))))
# 1. lo que aún no cae en su sitio se lleva con un estirado suave, en el plano de la foto
for vuelta in range(3):
    q,z=proy(Y,c); k=DIST/(DIST-z)*c[3]*100; A=[];DD=[]
    for i,pt in zip(L,P): A.append(Y[i]); d=(pt-q[i])/k[i]; DD.append(R.T@np.array([d[0],-d[1],0]))
    for i,pt in labios: A.append(Y[i]); d=(np.array(pt)-q[i])/k[i]; DD.append(R.T@np.array([d[0],-d[1],0]))
    for m,nn,pt,_ in apoyos:
        j=np.where(m)[0]; i=j[(q[j]@nn).argmax()]; d=-((q[i]@nn)-np.dot(nn,pt))*nn/k[i]; A.append(Y[i]); DD.append(R.T@np.array([d[0],-d[1],0]))
    for pt in ([0,8.6,-.8],[0,8,-.9],[0,7.3,-.6],[.5,8.5,-.5],[-.5,8.5,-.5],[0,6.3,-.5],[0,6.3,.6]): A.append(np.array(pt)); DD.append(np.zeros(3))
    A=np.array(A);DD=np.array(DD); _,ui=np.unique(A.round(3),axis=0,return_index=True); Y=Y+RBFInterpolator(A[ui],DD[ui],kernel='linear',smoothing=.01)(Y)
q,z=proy(Y,c); print('puntos',np.hypot(*(q[L]-P).T).round(1).max(),'apoyos',np.abs([(q[m]@nn).max()-np.dot(nn,pt) for m,nn,pt,_ in apoyos]).round(1))
# 2. solo la cabeza y los ojos; suavizado Catmull-Clark
uvq=UV[QT].mean(1); cab=(QG==ids[0])&(uvq[:,0]>.632)&(uvq[:,1]>.14)&(uvq[:,1]<.83); ojo=QG!=ids[0]; cen=Y[Q].mean(1); cue=(QG==ids[0])&~cab&(uvq[:,1]>.8)&(uvq[:,0]<.62)&(cen[:,1]>6.45)&(abs(cen[:,0])<1.1); print('caras',cab.sum(),ojo.sum())
def suaviza(V,F,lineal=False):
    u=np.unique(F); inv=np.zeros(F.max()+1,int); inv[u]=np.arange(len(u)); F=inv[F]; V=V[u]; n=len(V); m=len(F)
    E=np.stack([F,np.roll(F,-1,1)],-1).reshape(-1,2); Es=np.sort(E,1); ue,ie=np.unique(Es,axis=0,return_inverse=True); ie=ie.reshape(m,4); ne=len(ue); fc=V[F].mean(1); mid=V[ue].mean(1); cnt=np.bincount(ie.ravel(),minlength=ne)
    if lineal: pe,pv=mid,V
    else:
        sf=np.zeros((ne,V.shape[1])); [np.add.at(sf,ie[:,k],fc) for k in range(4)]; bo=cnt<2; pe=np.where(bo[:,None],mid,(V[ue].sum(1)+sf)/4)
        val=np.bincount(ue.ravel(),minlength=n); sm=np.zeros_like(V); [np.add.at(sm,ue[:,k],mid) for k in(0,1)]; nf=np.bincount(F.ravel(),minlength=n); sF=np.zeros_like(V); [np.add.at(sF,F[:,k],fc) for k in range(4)]
        pv=(sF/np.maximum(nf,1)[:,None]+2*sm/np.maximum(val,1)[:,None]+(val-3)[:,None]*V)/np.maximum(val,1)[:,None]
        sb=np.zeros_like(V); nb=np.zeros(n); [ (np.add.at(sb,ue[bo][:,k],mid[bo]),np.add.at(nb,ue[bo][:,k],1)) for k in (0,1)]; b_=nb>0; pv[b_]=(sb[b_]/nb[b_][:,None]+V[b_])/2
    NV=np.concatenate([pv,pe,fc]); e=n+ie; f=n+ne+np.arange(m); NF=np.concatenate([np.stack([F[:,k],e[:,k],f,e[:,(k+3)%4]],1) for k in range(4)]); return NV,NF
def dos(V,F,Tq,k=1):
    U,Fu=UV.copy(),Tq
    for _ in range(k): V,F=suaviza(V,F); U,Fu=suaviza(U,Fu,True)
    return V,F,U,Fu
Vc,Fc,Uc,Fuc=dos(Y,Q[cab|cue],QT[cab|cue],1); Vo,Fo,Uo,Fuo=dos(Y,Q[ojo],QT[ojo],1)
yo_=Y[esOr]; np.savez('geo.npz',OR=np.array([yo_[:,1].max(),yo_[:,1].min(),yo_[:,2].max(),yo_[:,2].min(),np.abs(yo_[:,0]).min()]),Vc=Vc,Fc=Fc,Uc=Uc,Fuc=Fuc,Vo=Vo,Fo=Fo,c=c); print('vértices',len(Vc),'caras',len(Fc))
V=np.concatenate([Vc,Vo]); F=np.concatenate([Fc,Fo+len(Vc)]); T3=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])
ims=[sombrea(V,T3,g,0,700,900)[0] for g in(0,.7,1.5708)]; o=Image.new('RGB',(2100,900)); [o.paste(i,(k*700,0)) for k,i in enumerate(ims)]; o.save('c1.png')
