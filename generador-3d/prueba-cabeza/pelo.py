exec(open('pinta.py').read())
mBar=poli([(268,640),(300,715),(345,745),(385,745),(398,715),(440,690),(482,660),(600,660),(645,685),(690,715),(700,745),(745,715),(800,640),(811,640),(811,810),(822,850),(760,935),(680,968),(540,978),(400,968),(320,935),(262,860),(268,815)],5)*(1-poli([(412,774),(470,732),(545,712),(620,728),(686,770),(615,786),(545,792),(475,788)],2))
def enM(M,Pf): return ni.map_coordinates(M,[Pf[:,1]-.5,Pf[:,0]-.5],order=1,mode='constant')
def zonaBarba(X,Pf): zz=X[:,2]; m_=enM(mBar,Pf); m_=np.where(m_<.45,0,m_); return m_*np.clip((zz-OR[2]+.10)/.06,0,1)*~((np.abs(X[:,0])>OX-.01)&(zz<OR[2]+.03))*np.clip((X[:,1]-(7.28-.42*(zz-.3)))/.06,0,1)
# ---- color final de la piel
mp=zonaPelo(X,Pf,ve); mb=zonaBarba(X,Pf); gris=np.median(foto(np.stack([rng.uniform(440,660,4000),rng.uniform(850,930,4000)],1)),0); pix=np.argwhere(mPelo>.95)[:,::-1]+.5; cp=foto(pix); pix=pix[(np.abs(cp-fondo).sum(1)>70)&((cp[:,0]-cp[:,2])/(cp.sum(1)+1)<.075)]; cp=foto(pix); pm=np.median(cp,0); print('pelo',pm.round(),'barba',gris.round())
b2=base_*(1-.7*mb[:,None])+gris*.82*.7*mb[:,None]; w=np.where((mb>.3)&(nv<.35),w*np.clip((nv-.2)/.15,0,1),w)
w=np.where((X[:,1]<7.25)&(mb<.3)&~ojoT,w*np.clip((nv-.62)/.25,0,1),w); C=b2*(1-w[:,None])+col*w[:,None]; C=C*(1-.92*mp[:,None])+pm*.5*.92*mp[:,None]
I=imagen(C); IO=ok.copy()
lg=ni.gaussian_filter(np.log(I.mean(2)+8),1.2)-ni.gaussian_filter(np.log(I.mean(2)+8),7); W_i=imagen(w*(1-mb)*(1-mp)*(1-ojoT))[:,:,0]; W_i=ni.gaussian_filter(W_i,2)*ni.binary_erosion(ok,iterations=10); gx=ni.sobel(lg,1)*W_i; gy=ni.sobel(lg,0)*W_i; NR=np.stack([-gx*.55,-gy*.55,np.ones_like(gx)],-1); NR/=np.linalg.norm(NR,axis=2,keepdims=True)
# ---- hilos
def siembra(n,zona,F_=Fc):
    Tt=tri(F_); a=np.linalg.norm(np.cross(Vc[Tt[:,1]]-Vc[Tt[:,0]],Vc[Tt[:,2]]-Vc[Tt[:,0]]),axis=1); k=n*14; i=rng.choice(len(Tt),k,p=a/a.sum()); r=rng.dirichlet([1,1,1],k); x=(Vc[Tt[i]]*r[:,:,None]).sum(1); nn=(Nc[Tt[i]]*r[:,:,None]).sum(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True); pf,zz=proy(x); m=zona(x,pf); q=np.where(rng.random(k)<m)[0][:n]; return x[q],nn[q]
Nc=normales(Vc,tri(Fc)); fuera=~((np.abs(Vc[:,0])>OX)&(Vc[:,2]>OR[3]-.05)&(Vc[:,2]<OR[2]+.0)&(Vc[:,1]<OR[0]+.02)); arb=cKDTree(Vc[fuera]); Vf,Nf=Vc[fuera],Nc[fuera]
def pega(x):
    d,i=arb.query(x,k=6); g_=1/(d+.01)**2; g_/=g_.sum(1,keepdims=True); n_=(Nf[i]*g_[:,:,None]).sum(1); n_/=np.linalg.norm(n_,axis=1,keepdims=True); h=((x-(Vf[i]*g_[:,:,None]).sum(1))*n_).sum(1); return n_,h
def hilos(x0,n0,largo,alto,nod,K,rizo,grupo,cae,curva,peina=None,junta=.8):
    """los mechones caminan pegados a la cabeza y se rizan; cada hilo va con su mechón y se junta con él hacia la punta"""
    M=len(x0); ce=rng.choice(M,grupo,replace=False); gr=cKDTree(x0[ce]).query(x0)[1]; fase=rng.uniform(0,6.28,grupo); gira=rng.choice([-1,1],grupo); am=rizo[ce]*rng.uniform(.6,1.35,grupo); vu=curva*rng.uniform(.7,1.35,grupo); des=rng.normal(0,.5,(grupo,3)); L_=largo[ce]*rng.uniform(.75,1.2,grupo); al=alto[ce]; pe=np.zeros((grupo,3)) if peina is None else peina(x0[ce])
    Pg=[];Ng=[];x=x0[ce].copy(); prev=None
    for j in range(nod):
        s=j/(nod-1); n_,h=pega(x); f=x-K; f=f/np.linalg.norm(f,axis=1,keepdims=True)*.9*(1-np.linalg.norm(pe,axis=1,keepdims=True).clip(0,1))+pe+des+np.array([0,-1,0])*cae*(1-np.linalg.norm(pe,axis=1,keepdims=True).clip(0,1)); f-=n_*(f*n_).sum(1,keepdims=True); f/=np.linalg.norm(f,axis=1,keepdims=True)+1e-9; b=np.cross(n_,f)
        a=fase+gira*6.28*vu*s; o=am*min(1,s*2.2); y=x+(al*np.sin(min(1,s*1.5)*1.57)-h)[:,None]*n_+b*(np.sin(a)*o)[:,None]+n_*((np.cos(a)*.75+.45)*o)[:,None]*(s>0); Pg.append(y);Ng.append(n_); x=x+f*(L_/(nod-1))[:,None]
    Pg=np.stack(Pg,1);Ng=np.stack(Ng,1); S_=np.linspace(0,1,nod)[None,:,None]; of=x0-x0[ce][gr]; fr_=rng.normal(0,1,(M,3))*.012; lr=rng.uniform(.8,1.08,M); # cada hilo, un poco más corto o más largo que su mechón
    u_=np.clip(np.linspace(0,1,nod)[None,:]*lr[:,None],0,1)*(nod-1); i0=np.minimum(u_.astype(int),nod-2); t_=(u_-i0)[:,:,None]; gg=Pg[gr]; ii=np.arange(M)[:,None]; H=gg[ii,i0]*(1-t_)+gg[ii,i0+1]*t_
    return H+of[:,None,:]*(1-junta*S_**.8)+fr_[:,None,:]*S_, Ng[gr], gr
def peinado(x):
    """delante, hacia atrás y a los lados, como en la foto"""
    k=np.clip((x[:,2]-.55)/.35,0,1)*np.clip((x[:,1]-8.3)/.25,0,1); d=np.stack([np.sign(x[:,0]+.1)*.75+x[:,0]*.5,np.full(len(x),.35),np.full(len(x),-.6)],1); return d/np.linalg.norm(d,axis=1,keepdims=True)*k[:,None]*.95
K=np.array([.05,9.05,-.45]); xh,nh=siembra(9500,lambda x,pf:zonaPelo(x,pf,None)*~((np.abs(x[:,0])>OX)&(x[:,1]<OR[0]+.01)&(x[:,2]>OR[3]-.02)&(x[:,2]<OR[2]+.01))); print('hilos',len(xh))
yy,zz=xh[:,1],xh[:,2]; arriba=np.clip((yy-8.35)/.35,0,1); nuca=np.clip((7.9-yy)/.5,0,1)*(zz<.3); pat=np.clip((8.35-yy)/.3,0,1)*(zz>.3)
largo=.27+.14*arriba-.10*nuca-.06*pat; alto=.05+.045*arriba-.03*nuca-.03*pat
pt=np.clip((8.0-yy)/.15,0,1)*(zz>.42); largo=largo*(1-pt)+.13*pt; alto=alto*(1-pt)+.018*pt; HP,HN,hg=hilos(xh,nh,largo,alto,10,K,.05*(.45+.55*arriba+.3*(1-nuca)*(1-pat))*(1-.75*pt),1100,.55,1.25,peinado)
xb,nb=siembra(6500,lambda x,pf:zonaBarba(x,pf)*(1-.8*np.clip((x[:,2]-1.0)/.25,0,1)*np.clip((x[:,1]-6.95)/.1,0,1))); print('barba',len(xb)); BP,BN,bg=hilos(xb,nb,np.full(len(xb),.075),np.full(len(xb),.018),4,np.array([0,8.2,1.2]),np.full(len(xb),.006),900,1.4,.5,None,.3)
def quita(H,NN,mala): q=~mala(H); return H[q],NN[q]
boca=poli([(412,774),(470,734),(545,716),(620,730),(686,770),(615,788),(545,794),(475,790)],1)
def enBoca(H): pf=proy(H.reshape(-1,3))[0]; return (enM(boca,pf).reshape(H.shape[:2])>.4).any(1)
def enCara(H): h=H.reshape(-1,3); pf,zf=proy(h); i=np.clip(pf[:,1].astype(int),0,HF-1),np.clip(pf[:,0].astype(int),0,WF-1); m=(h[:,2]>.45)&(enM(mPelo,pf)<.3)&(zf>zb[i]-.02)&(h[:,1]>7.95); return m.reshape(H.shape[:2]).mean(1)>.22
n0_=len(HP),len(BP); HP,HN=quita(HP,HN,enCara); HP,HN=quita(HP,HN,lambda H:((np.abs(H[:,:,0])>OX-.03)&(H[:,:,1]<7.86)&(H[:,:,2]>OR[3])&(H[:,:,2]<OR[2]+.02)).mean(1)>.3); BP,BN=quita(BP,BN,enBoca); print('quitados',n0_[0]-len(HP),n0_[1]-len(BP))
# color de cada nodo: el de la foto donde se ve; si no, uno de sus pelos
zl=ni.maximum_filter(zb,5)
def tinta(H,masc,lista,osc):
    M,n=H.shape[:2]; h=H.reshape(-1,3); pf,zf=proy(h); i=np.clip(pf[:,1].astype(int),0,HF-1),np.clip(pf[:,0].astype(int),0,WF-1); v_=(zf>zl[i]-.06)&(enM(masc,pf)>.6)&(enM(mFon,pf)<.15); ct=foto(pf); al=lista[rng.integers(0,len(lista),M)]; md_=np.median(lista,0); al=md_+(al-md_)*.75; s=np.tile(np.linspace(0,1,n),M); al=np.repeat(al,n,0)*(osc+(1.05-osc)*s**.6)[:,None]; o=np.where(v_[:,None],ct*.9+al*.1,al); return o.reshape(M,n,3),v_.mean()
HC,a1=tinta(HP,mPelo,cp,.55); px=np.argwhere(mBar>.9)[:,::-1]+.5; cb=foto(px); gb=(cb[:,0]-cb[:,2])/cb.sum(1)<.16; BC,a2=tinta(BP,mBar,cb[gb],.8); print('con color de la foto',a1.round(2),a2.round(2))
def tubos(H,NN,CO,r0,r1,x0,y0):
    """tres lados por hilo; su color va en una tira de 2 px"""
    M,n=H.shape[:2]; d=np.gradient(H,axis=1); d/=np.linalg.norm(d,axis=2,keepdims=True)+1e-9; a=np.cross(d,NN); a/=np.linalg.norm(a,axis=2,keepdims=True)+1e-9; b=np.cross(a,d); r=np.linspace(1,0,n)**.7*(r0-r1)+r1; r=r[None,:,None]*rng.uniform(.7,1.3,M)[:,None,None]
    P3=[];N3=[]
    for k in range(3): w_=k*2.0944+.52; q=a*np.cos(w_)+b*np.sin(w_); P3.append(H+q*r); m=q*.55+NN*.75; N3.append(m/np.linalg.norm(m,axis=2,keepdims=True))
    P3=np.stack(P3,2).reshape(-1,3);N3=np.stack(N3,2).reshape(-1,3); col_=(ATL-x0-4)//2; f=np.arange(M)//col_; cc=np.arange(M)%col_; X0=x0+cc*2+1.; tu=np.zeros((M,n,2)); tu[:,:,0]=X0[:,None]; tu[:,:,1]=y0+f[:,None]*(n+1)+np.arange(n)[None,:]+.5
    for j in range(n): 
        for e in (0,1): I[(y0+f*(n+1)+j),(x0+cc*2+e)]=CO[:,j]
    for e in (0,1): I[(y0+f*(n+1)+n),(x0+cc*2+e)]=CO[:,n-1]
    IO[y0:y0+(f.max()+1)*(n+1),x0:]=True; tu=np.repeat(tu.reshape(-1,2),3,0); base_i=(np.arange(M)[:,None]*n+np.arange(n-1)[None,:]).ravel()*3; q=[]
    for k in range(3): a_,b_=base_i+k,base_i+(k+1)%3; q+=[np.stack([a_,b_,b_+3],1),np.stack([a_,b_+3,a_+3],1)]
    return P3,N3,tu,np.concatenate(q),y0+(f.max()+1)*(n+1)
h1=tubos(HP,HN,HC,.0085,.003,1100,300); h2=tubos(BP,BN,BC,.0052,.002,1100,h1[4]+4); print('filas',h2[4])
# ---- cuello de la camisa
def yDe(px,py): q=(np.abs(P[:len(Vc)]-[px,py])).sum(1)+np.where(z[:len(Vc)]>zb[np.clip(P[:len(Vc),1].astype(int),0,HF-1),np.clip(P[:len(Vc),0].astype(int),0,WF-1)]-.05,0,500); return Vc[q.argmin()]
fr=yDe(545,1080); la=yDe(300,1000); print('cuello',fr.round(2),la.round(2)); th=np.linspace(0,2*np.pi,97); zc=np.median(Vc[(np.abs(Vc[:,1]-la[1])<.1)][:,2]); alt=lambda t:la[1]-.02+(fr[1]+.02-la[1])*(.5+.5*np.cos(t))**1.3+.08*(.5-.5*np.cos(t))
ang=np.arctan2(Vc[:,0],Vc[:,2]-zc); rad=np.hypot(Vc[:,0],Vc[:,2]-zc); rr=np.array([np.max(np.r_[rad[(np.abs(np.angle(np.exp(1j*(ang-t))))<.15)&(np.abs(Vc[:,1]-alt(t))<.09)],[]]) if ((np.abs(np.angle(np.exp(1j*(ang-t))))<.15)&(np.abs(Vc[:,1]-alt(t))<.09)).any() else np.nan for t in th]); rr=np.where(np.isnan(rr),np.nanmedian(rr),rr)+.015; rr=ni.gaussian_filter1d(rr[:-1],3,mode='wrap'); rr=np.r_[rr,rr[0]]
per=[(-.012,-.10),(.004,0),(.03,.02),(.055,.0),(.075,-.15),(.11,-.32)]; CV=np.array([[ (rr[i]+a)*np.sin(t),alt(t)+b,zc+(rr[i]+a)*np.cos(t)] for a,b in per for i,t in enumerate(th)]); m=97; CV[-97:,1]=alt(0.)-.16; CV[-194:-97,1]=np.minimum(CV[-194:-97,1],alt(th)-.1); cf=np.array([[j*m+i,j*m+i+1,(j+1)*m+i+1,(j+1)*m+i] for j in range(len(per)-1) for i in range(m-1)]); ct=tri(cf)[:,::-1]
n_=normales(CV,ct); 
if (n_[3*m]*[0,0,1]).sum()<0: ct=ct[:,::-1]; n_=normales(CV,ct)
CU=np.array([[1710+i*3.2,10+j*40] for j in range(len(per)) for i in range(m)],float); IO[0:240,1700:]=True; I[0:240,1700:]=[33,31,31]; I[150:240,1700:1727]=[205,203,200]; I[150:240,2000:]=[205,203,200]
caras=tri(Fc); q=alt(np.arctan2(Vc[:,0],Vc[:,2]-zc)); baja=Vc[:,1]<q-.04; k1=~baja[caras].all(1)
# ---- juntar
TS=np.concatenate([caras[k1],tri(Fo)+len(Vc)]); TUS=np.concatenate([tri(Fuc)[k1],tri(Fo)+len(UA)-len(Vo)]); par,inv=np.unique(np.stack([TS.ravel(),TUS.ravel()],1),axis=0,return_inverse=True); par=par; inv=inv.reshape(-1,3)
pos=[V[par[:,0]]];nor=[N[par[:,0]]];uv=[UA[par[:,1]]];idx=[inv]; o=len(par)
for a,b,c_,d in ((h1[0],h1[1],h1[2],h1[3]),(h2[0],h2[1],h2[2],h2[3]),(CV,n_,CU,ct)): pos.append(a);nor.append(b);uv.append(c_);idx.append(d+o);o+=len(a)
pos,nor,uv,idx=map(np.concatenate,(pos,nor,uv,idx)); uv=uv/ATL
e1=pos[idx[:,1]]-pos[idx[:,0]];e2=pos[idx[:,2]]-pos[idx[:,0]];d1=uv[idx[:,1]]-uv[idx[:,0]];d2=uv[idx[:,2]]-uv[idx[:,0]]; de=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1]; sg=np.sign(de); ta=(e1*d2[:,[1]]-e2*d1[:,[1]])*sg[:,None]; bi=(e2*d1[:,[0]]-e1*d2[:,[0]])*sg[:,None]; TA=np.zeros_like(pos);BI=np.zeros_like(pos)
for k in range(3): np.add.at(TA,idx[:,k],ta);np.add.at(BI,idx[:,k],bi)
TA-=nor*(TA*nor).sum(1,keepdims=True); l=np.linalg.norm(TA,axis=1,keepdims=True); TA=np.where(l>1e-9,TA/np.maximum(l,1e-9),[1,0,0]); hw=np.where((np.cross(nor,TA)*BI).sum(1)<0,-1,1)
ind=ni.distance_transform_edt(~IO,return_distances=False,return_indices=True); I=I[ind[0],ind[1]]
hi=np.zeros((ATL,ATL),bool); hi[290:h2[4],1096:]=True; MR=np.zeros((ATL,ATL,4),'uint8'); MR[...,0]=255; MR[...,1]=150; MR[...,3]=255; MR[hi,1]=185; MR[:290,1110:1690,1]=40; MR[:245,1700:,1]=190
al=np.full((ATL,ATL,1),255.); RF=np.vstack([R]); S='sal/'; np.save('R.npy',R); import os; os.makedirs(S,exist_ok=True)
for n,a in dict(pos=pos*10,nor=nor,uv=uv,tan=np.c_[TA,hw]).items(): a.astype('<f4').tofile(S+n)
idx.astype('<u4').tofile(S+'idx'); np.concatenate([I,al],2).clip(0,255).round().astype('uint8').tofile(S+'tex'); np.concatenate([(NR*127.5+127.5),al],2).round().astype('uint8').tofile(S+'nrm'); MR.tofile(S+'mr'); Image.fromarray(I.clip(0,255).astype('uint8')).resize((1024,1024)).save('atlas.png'); print('triángulos',len(idx))
