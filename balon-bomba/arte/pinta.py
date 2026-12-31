# pinta.py modelo [--color 1024 --relieve 1024 --rug 512 --escala 1 --polvo .55 --calidad 86 --salida ../web/mod]
# b/modelo.npz -> modelo_c.webp (color), modelo_n.webp (relieve), modelo_m.webp (R luz propia, G rugosidad, B metal) y modelo.json (mallas por parte)
# Los dibujos propios (franjas, rótulos, colores) van en dibujos/modelo.py con una función dibuja(k): ver dibujos/ejemplo.py
import argparse,base64,importlib.util,json,os,struct,types
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import gaussian_filter as Gf
from esc import rui
from mats import MAT
IDS=list(MAT); PASO=20.
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
srgb=lambda v:np.where(v<.0031308,v*12.92,1.055*np.clip(v,0,1)**(1/2.4)-.055)
LETRA=os.environ.get('LETRA','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
def texto(t,w,h,f=.8):
    i=Image.new('L',(w,h)); d=ImageDraw.Draw(i); q=ImageFont.truetype(LETRA,int(h*f)); b=d.textbbox((0,0),t,font=q); d.text(((w-b[2]-b[0])/2,(h-b[3]-b[1])/2),t,255,font=q); return np.asarray(i,np.float32)/255
def pon(img,u,v):
    h,w=img.shape; k=(u>=0)&(u<1)&(v>=0)&(v<1); return np.where(k,img[np.clip((v*h).astype(int),0,h-1),np.clip((u*w).astype(int),0,w-1)],0)
def mezcla(c,q,col): q=np.clip(q,0,1)[...,None]; return c*(1-q)+np.asarray(col,np.float32)*q
def pinta(n,a):
    D=np.load(f'b/{n}.npz'); i=np.clip((D['id']*32).astype(int),0,len(IDS)-1); p=np.moveaxis(D['pos'],-1,0).astype(np.float32); x,y,z=p
    ao=Gf(D['ao'],1.); can=Gf(D['can'],.7); val=D['a']>0; g=lambda k:np.array([MAT[m].get(k,0) for m in IDS],np.float32)[i]
    k=types.SimpleNamespace(n=n,x=x,y=y,z=z,ao=ao,can=can,ss=ss,rui=rui,np=np); k.c=np.array([MAT[m]['c'] for m in IDS],np.float32)[i]
    k.met,k.rug,k.des,k.ox,k.su,luz=(g(q) for q in('m','r','d','o','s','e')); k.alt=np.zeros_like(x)
    k.es=es=lambda *a:np.isin(i,[IDS.index(m) for m in a if m in IDS]); f=1/a.escala
    k.n1=n1=rui(p,.9*f,4); k.n2=n2=rui(p,3.3*f,4,1); k.n3=n3=rui(p,11*f,3,2); k.n4=n4=rui(p,30*f,2,3); k.hil=hil=rui((x*9*f,y*.9*f,z*9*f),1,3,4); arr=rui((x*2.2*f+y*7*f,y*30*f,z*2.4*f),1,2,5)
    k.parte=np.round(x/PASO).astype(int); k.lx=x-k.parte*PASO; viejo=ss(-.85,-.5,n3+n2*.5)   # la pintura de los dibujos también se gasta
    def pin(q,col): k.c=mezcla(k.c,q*viejo,col)
    k.pin=pin; k.letra=lambda t,m,U,V,w=900,h=300:m*pon(texto(t,w,h,.86),U,V); k.franja=lambda s,paso=.6:((s/paso)%1<.5)*1.
    for d in(f'dibujos/{n}.py',os.path.join(os.path.dirname(__file__),'dibujos',f'{n}.py')):
        if os.path.exists(d): e=importlib.util.spec_from_file_location('dib',d); m=importlib.util.module_from_spec(e); e.loader.exec_module(m); m.dibuja(k); break
    c,met,rug,d_,ox,su,alt=k.c,k.met,k.rug,k.des,k.ox,k.su,k.alt; suelo=y if not hasattr(k,'suelo') else k.suelo
    # 1 variación y cantos gastados (can marca los cantos)
    c=c*(1+.10*n1+.07*n2)[...,None]; con=np.clip(ss(.03,.30,1-can)*(1-ss(.1,.5,1-ao)),0,1)*ss(.22,.42,can); pint=(met<.3)&~es('goma','vidrio','saco','madera','luz','luza','gola')
    w=ss(.42,.62,con*.95+n3*.22+n2*.18)*d_; chip=ss(.80,.92,n3*.7+n2*.5+con*.35)*d_; w=np.where(pint,np.maximum(w,chip),0); borde=np.where(pint,np.clip(Gf(w,2.2)*2.2,0,1)*(1-w),0)
    c=mezcla(c,borde*.7,[.075,.034,.016]); c=c*(1-w[...,None])+np.array([.30,.295,.285],np.float32)*(1+.3*n4[...,None])*w[...,None]; met=met*(1-w)+.85*w; rug=rug*(1-w)+.38*w; alt=alt-w*.5
    pul=np.where(~pint&(met>.4),ss(.25,.75,con)*d_,0); c=c*(1+pul[...,None]*1.1); rug=rug-pul*.14
    # 2 óxido: en huecos y chorreando
    q=np.clip(ss(.34,.8,(1-ao)*.6+n2*.42+hil*.36)*ox*(~es('goma','vidrio')),0,1)*.85; c=c*(1-q[...,None])+np.array([.19,.072,.022])*(1+.45*n3[...,None])*(1+.25*n4[...,None])*q[...,None]; met=met*(1-q*.9); rug=rug*(1-q)+.86*q; alt=alt+q*n4*.4
    # 3 materiales con carácter: verdín, trama y veta
    b=es('bronce'); c=np.where(b[...,None],c*np.array([1.1,1.18,1.]),c); rug=np.where(b,.3,rug); q=b*ss(.42,.95,(1-ao)*.95+n2*.35+hil*.25)*.85; c=c*(1-q[...,None])+np.array([.055,.20,.155])*(1+.4*n3[...,None])*q[...,None]; met=met*(1-q*.8); rug=rug*(1-q)+.8*q
    b=es('saco'); tr=np.sin(x*150)*np.sin(y*170)*.5+np.sin(z*150)*np.sin(y*170)*.5; alt=alt+b*tr*.5; c=np.where(b[...,None],c*(1+.12*tr[...,None]+.16*n2[...,None]),c)
    b=es('madera'); ve=rui((x*16,y*16,z*1.2),1,3,6); c=np.where(b[...,None],c*(1+.6*ve[...,None]),c); alt=alt+b*ve*.6
    # 4 arañazos, mugre de rincones y polvo de abajo
    q=ss(.93,1.05,np.abs(arr)+n2*.18)*d_*pint*.45; c=c*(1-q[...,None])+np.minimum(c*1.6+.05,.6)*q[...,None]
    m=np.clip((ss(.25,.95,1-ao)*.62+ss(.45,1.05,hil*.8+(1-ao)*.6)*.42)*su,0,.8); c=mezcla(c,m,[.028,.02,.014]); rug=rug*(1-m*.7)+.88*m*.7; met=met*(1-m*.45)
    if a.polvo: q=ss(1.15,.1,suelo+n1*.35)*a.polvo*(~es('luz','luza')); c=c*(1-q[...,None])+np.array([.20,.155,.105])*(1+.3*n2[...,None])*q[...,None]; rug=rug*(1-q)+.92*q; met=met*(1-q*.8)
    c=c*(.6+.4*np.clip(ao*1.25,0,1))[...,None]*1.12; c=np.where((luz>0)[...,None],g3(i),c)
    # 5 relieve fino sumado al horneado
    N=D['nor'].copy(); alt=alt+n4*.10*(~es('vidrio','luz','luza','cromo')); gy,gx=np.gradient(Gf(alt,.8)); X=N*2-1; X[...,0]-=gx*1.6; X[...,1]+=gy*1.6; X/=np.maximum(np.linalg.norm(X,axis=-1,keepdims=True),1e-6); X=np.where((val&(N.sum(-1)>.05))[...,None],X,np.array([0,0,1.])); X[...,1]*=-1
    M=np.stack([luz,np.clip(rug+n3*.06,.08,1),np.clip(met,0,1)],-1); os.makedirs(a.salida,exist_ok=True)
    im=lambda q,s,f,cal:Image.fromarray((np.clip(q,0,1)*255+.5).astype(np.uint8)).resize((s,s),Image.LANCZOS).save(f'{a.salida}/{n}_{f}.webp',quality=cal,method=5)
    im(srgb(c),a.color,'c',a.calidad); im(X*.5+.5,a.relieve,'n',a.calidad); im(M,a.rug,'m',84); print(n,'oclusión mediana',round(float(np.median(ao[val])),2),'(si es casi 0, las caras están del revés)'); return D
def g3(i): return np.array([MAT[m]['c'] for m in IDS],np.float32)[i]
def malla(n,P,N,U,I):   # posiciones 16 bits, normales 8 bits, UV en coma flotante, índices 16 bits
    assert len(P)<65536,'demasiados vértices para una parte'; lo,hi=P.min(0),P.max(0); s=np.maximum(hi-lo,1e-5); q=np.concatenate([np.round((P-lo)/s*65535).astype('<u2'),np.zeros((len(P),1),'<u2')],1); nq=np.concatenate([np.round(N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)*127).astype('i1'),np.zeros((len(N),1),'i1')],1)
    b=struct.pack('<2I6f',len(P),len(I),*lo,*s)+q.tobytes()+nq.tobytes()+U.astype('<f4').tobytes()+I.astype('<u2').tobytes(); print(' ',n,len(I)//3,'triángulos',lo.round(2),hi.round(2)); return dict(nombre=n,malla=base64.b64encode(b).decode())
if __name__=='__main__':
    A=argparse.ArgumentParser(); A.add_argument('modelo'); A.add_argument('--salida',default=os.environ.get('SALIDA','../web/mod'))
    for q,v in(('color',1024),('relieve',1024),('rug',512),('calidad',86)): A.add_argument('--'+q,type=int,default=v)
    A.add_argument('--escala',type=float,default=1.); A.add_argument('--polvo',type=float,default=.55); a=A.parse_args(); n=a.modelo; D=pinta(n,a); J=json.load(open(f'b/{n}.grp')); I=D['I'].reshape(-1,3); G=np.round(D['P'][I][:,:,0].mean(1)/PASO).astype(int); R=[]
    for j,q in enumerate(J['g']): t=I[G==j]; u,v=np.unique(t.ravel(),return_inverse=True); R.append(malla(q,D['P'][u]-np.array([PASO*j,0,0],np.float32),D['N'][u],D['U'][u],v))
    json.dump(dict(modelo=n,montaje=J['e'],partes=R),open(f'{a.salida}/{n}.json','w'),separators=(',',':'))
