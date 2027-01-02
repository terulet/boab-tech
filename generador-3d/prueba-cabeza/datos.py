# de MakeHuman (CC0) a un archivo pequeño para la página: la cabeza, el cuello, los ojos y sus formas
import numpy as np, base64, json, re
import os
MH=os.environ.get('MAKEHUMAN','makehuman')+'/makehuman/data/'      # copia de github.com/makehumancommunity/makehuman (malla y formas: CC0)
V=[];VT=[];F=[];G=[];g=''
for l in open(MH+'3dobjs/base.obj'):
    s=l.split()
    if not s: continue
    if s[0]=='v': V.append([float(x) for x in s[1:4]])
    elif s[0]=='vt': VT.append([float(x) for x in s[1:3]])
    elif s[0]=='g': g=s[1]
    elif s[0]=='f': F.append([[int(k) for k in x.split('/')[:2]] for x in s[1:]]); G.append(g)
V=np.array(V);VT=np.array(VT);Q=np.array([[a[0]-1 for a in f] for f in F]);T=np.array([[a[1]-1 for a in f] for f in F]);G=np.array(G); print(V.shape,Q.shape,set(x for x in G if not x.startswith('joint')))
def objetivo(r):
    M=np.zeros_like(V); ok=False
    for l in open(MH+'targets/'+r+'.target'):
        s=l.split()
        if s and s[0]!='#': M[int(s[0])]=[float(x) for x in s[1:4]]
    return M
medio=objetivo('macrodetails/caucasian-male-young')+objetivo('macrodetails/universal-male-young-averagemuscle-averageweight'); B=V+medio
uq=VT[T].mean(1); cen=B[Q].mean(1); body=G=='body'
cab=body&(uq[:,0]>.632)&(cen[:,1]>6.45)&(np.abs(cen[:,0])<1); cue=body&~cab&(uq[:,1]>.8)&(uq[:,0]<.62)&(cen[:,1]>6.5)&(np.abs(cen[:,0])<.66); ojo=np.isin(G,['helper-l-eye','helper-r-eye'])
# un cuello sin flecos: solo lo que queda por encima de un corte
sel=cab|cue|ojo; u=np.unique(Q[sel]); inv=-np.ones(len(V),int); inv[u]=np.arange(len(u)); Qs=inv[Q[sel]]; X=B[u]; cuerpo=np.zeros(len(u),bool); cuerpo[np.unique(inv[Q[cab|cue]])]=True; nc=len(Q[cab|cue]); Qs=np.concatenate([inv[Q[cab|cue]],inv[Q[ojo]]]); print('vértices',len(u),'caras',len(Qs),'de ojos',len(Qs)-nc)
tri=np.concatenate([Qs[:,[0,1,2]],Qs[:,[0,2,3]]]); n=np.cross(X[tri[:,1]]-X[tri[:,0]],X[tri[:,2]]-X[tri[:,0]]); N=np.zeros_like(X); [np.add.at(N,tri[:,k],n) for k in range(3)]
def cerca(x,y): c=cuerpo&(N[:,2]>0); d=np.where(c,(X[:,0]-x)**2+(X[:,1]-y)**2-.002*X[:,2],9e9); return int(d.argmin())
if __name__=='__main__':
    from base import sombrea
    from PIL import Image,ImageDraw
    c=(np.array([-.95,6.45,-2]),np.array([.95,9.2,2])); im,P,_=sombrea(X,tri,0,0,900,1250,c); d=ImageDraw.Draw(im); m,M=c; e=min(860/(M[0]-m[0]),1210/(M[1]-m[1]))
    for k in np.arange(6.5,9.2,.1): y=625-(k-(m[1]+M[1])/2)*e; d.line((0,y,900,y),fill=(255,190,150)); d.text((2,y),f'{k:.1f}',fill=(200,0,0))
    for k in np.arange(-.9,.95,.1): x=(k)*e+450; d.line((x,0,x,1250),fill=(150,190,255)); d.text((x,2),f'{k:.1f}',fill=(0,0,200))
    l=sombrea(X,tri,np.pi/2,0,900,1250)[0]; o=Image.new('RGB',(1800,1250)); o.paste(im,(0,0)); o.paste(l,(900,0)); o.save('d0.png'); print(X[Qs[nc:]].reshape(-1,3).min(0),X[Qs[nc:]].reshape(-1,3).max(0)); print(sorted(os.listdir(MH+'targets/macrodetails'))[:30])
