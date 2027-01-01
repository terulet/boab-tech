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
    def pin(q,col,gasta=1): k.c=mezcla(k.c,Gf(np.broadcast_to(np.asarray(q,np.float32),x.shape),1.1)*(viejo if gasta else 1),col)   # borde suave; gasta=0: pintura entera, sin que asome la de abajo
    k.pin=pin; k.letra=lambda t,m,U,V,w=900,h=300:m*pon(texto(t,w,h,.86),U,V); k.franja=lambda s,paso=.6:((s/paso)%1<.5)*1.
    for d in(f'dibujos/{n}.py',os.path.join(os.path.dirname(__file__),'dibujos',f'{n}.py')):
        if os.path.exists(d): e=importlib.util.spec_from_file_location('dib',d); m=importlib.util.module_from_spec(e); e.loader.exec_module(m); m.dibuja(k); break
    c,met,rug,d_,ox,su,alt=k.c,k.met,k.rug,k.des,k.ox,k.su,k.alt; suelo=y if not hasattr(k,'suelo') else k.suelo
    # normales de la forma, para proyectar las fotos
    Po=np.stack([Gf(q,.8) for q in p],-1); gx_=np.gradient(Po,axis=1); gy_=np.gradient(Po,axis=0); nn=np.abs(np.cross(gx_,gy_)); nn/=np.maximum(nn.max(-1,keepdims=True),1e-9); nn=nn**6; W=np.moveaxis(nn/np.maximum(nn.sum(-1,keepdims=True),1e-9),-1,0)
    e=a.escala; F=lambda n,q,t:foto(n,q,(k.lx,y,z),t*e,W); G2=lambda n,t:(lambda q:q/np.maximum(q.mean(),1e-4))(F(n,'c',t).mean(-1))
    v_=val.astype(np.float32); med=Gf(can*v_,22)/np.maximum(Gf(v_,22),1e-3); con=np.clip(ss(.05,.24,med-can)+ss(.35,.75,1-can)*.35,0,1)*(1-ss(.15,.6,1-ao));   # canto = más saliente que su alrededor: así las chapas finas no salen peladas
    pint=(met<.3)&~es('goma','vidrio','saco','madera','luz','luza','luzb','luzc','luzm','gola','roca','nieve','hueso','horm','hielo'); metal=(met>=.3)&~es('cromo','laton','bronce')
    # 1 variación: la chapa real manda en los metales; en la pintura solo asoma
    ch1=G2('metal_plate_02',1.7); ch2=G2('rusty_metal_04',1.1); al1=F('metal_plate_02','h',1.7); al1=al1-al1.mean()
    c=c*(1+.07*n1+.05*n2)[...,None]; c=np.where(metal[...,None],c*np.clip(.35+.65*ch1,.35,1.9)[...,None],c); rug=np.where(metal,np.clip(rug+(1-ch1)*.22,.2,.95),rug); alt=alt+np.where(metal,al1*1.4,0)
    c=np.where(pint[...,None],c*np.clip(.86+.14*ch1,.7,1.15)[...,None],c)
    # 2 pintura saltada: el dibujo del desconchón sale de una chapa oxidada de verdad
    R1=F('rusty_metal_02','c',.95); sat=np.clip((R1[...,0]-R1[...,2])/np.maximum(R1[...,0],1e-3),0,1); R4=F('rusty_metal_04','c',1.25); des4=np.clip((R4[...,0]-R4[...,2]*1.05)*9,0,1)*(1-np.clip(R4.mean(-1)*3,0,1))
    baja=ss(.95,.25,suelo/a.alto) if a.polvo else 0*y
    w=ss(.50,.66,con*.85+sat*.26+n3*.16+n2*.10+des4*.14+baja*.10)*d_; w=np.where(pint,w,0); ce=np.where(pint,ss(.40,.52,con*.85+sat*.26+n3*.16+n2*.10+des4*.14+baja*.10)*d_*(1-w),0)
    c=mezcla(c,ce*.85,[.17,.155,.14]); alt=alt-ce*.25   # imprimación en el borde
    acero=np.array([.27,.265,.26],np.float32)*np.clip(ch2,.3,2)[...,None]; rx=F('rust_coarse_01','c',.8)*1.15; ox1=np.clip(ss(.3,.75,n2*.5+(1-ao)*.5+sat*.6+.12)*(.35+ox),0,1)[...,None]; base=acero*(1-ox1)+rx*ox1
    c=c*(1-w[...,None])+base*w[...,None]; met=met*(1-w)+(.85*(1-ox1[...,0]))*w; rug=rug*(1-w)+(.36+.45*ox1[...,0])*w; alt=alt-w*.65
    pul=np.where(~pint&(met>.4),ss(.25,.75,con)*d_,0); c=c*(1+pul[...,None]*1.5); rug=rug-pul*.16
    # 3 óxido real en huecos y chorreando
    q=np.clip(ss(.36,.74,(1-ao)*.5+n2*.36+hil*.36+sat*.18+baja*.10)*ox*(~es('goma','vidrio')),0,1)*np.where(pint,.55,.92); c=c*(1-q[...,None])+rx*(1+.3*n4[...,None])*q[...,None]; met=met*(1-q*.92); rug=rug*(1-q)+.88*q; alt=alt+q*(sat-.5)*.7
    b=es('bronce'); c=np.where(b[...,None],c*np.array([1.1,1.18,1.]),c); rug=np.where(b,.3,rug)
    b=es('roca'); rk=F('rock_boulder_cracked','c',2.6); rk=rk/rk.mean(); rh=F('rock_boulder_cracked','h',2.6); c=np.where(b[...,None],c*np.clip(rk.mean(-1),.2,2.4)[...,None]*(1+.5*(rh-.5))[...,None],c); alt=alt+b*(rh-.5)*3
    b=es('horm'); hc=F('dirty_concrete','c',2.2); hc=hc/hc.mean()*.30; hh=F('cracked_concrete_wall','h',1.6)-.5; c=np.where(b[...,None],hc*(1+.35*hh)[...,None],c); alt=alt+b*hh*2.2; rug=np.where(b,.8,rug); q=b*ss(.35,.8,con+n3*.25)*.7; c=mezcla(c,q,[.36,.34,.31])
    b=es('hielo'); ih=rui(p,2.4*f,4,11); gr=1-ss(0,.06,np.abs(rui(p,1.3*f,3,12))); c=np.where(b[...,None],np.array([.10,.30,.42])*(.7+.6*ih[...,None])+np.array([.5,.62,.68])*(gr*.45+con*.7)[...,None],c); rug=np.where(b,.08+.30*np.clip(ih+.3,0,1),rug); alt=alt+b*(ih*.9+gr*.6)
    b=es('nieve'); sh=F('snow_02','h',1.4)-.5; alt=alt+b*sh*1.5
    b=es('goma'); c=np.where(b[...,None],c*(1+.5*n3[...,None]),c)
    # 4 arañazos, hollín, grasa de rincones, barro y polvo de abajo
    q=ss(.95,1.08,np.abs(arr)+n2*.18)*d_*pint*.4; c=c*(1-q[...,None])+np.minimum(c*1.6+.05,.6)*q[...,None]
    if hasattr(k,'hollin'): q=np.clip(k.hollin,0,1)*.85; c=mezcla(c,q,[.012,.011,.010]); rug=rug*(1-q)+.9*q; met=met*(1-q)
    m=np.clip((ss(.25,.95,1-ao)*.72+ss(.45,1.05,hil*.8+(1-ao)*.6)*.5)*su,0,.88); c=mezcla(c,m,[.018,.014,.011]); rug=rug*(1-m*.7)+.86*m*.7; met=met*(1-m*.45)
    if a.polvo: tie=F('brown_mud_dry','c',.9)*.8; q=ss(.95,.08,suelo/a.alto+n1*.22-(sat-.4)*.2+(k.parte>0)*(.55+ao*.35))*a.polvo*(~es('luz','luza','luzb','luzc','luzm')); c=c*(1-q[...,None])+tie*q[...,None]; rug=rug*(1-q)+.93*q; met=met*(1-q*.85); alt=alt+q*n4*.35
    q=ss(.35,.9,W[1]*(.5+n2*.5))*a.polvo*.30*(~es('luz','luza','luzb','luzc','luzm','vidrio')); c=mezcla(c,q,[.16,.13,.10]); rug=rug*(1-q)+.85*q
    c=c*(.5+.5*np.clip(ao*1.25,0,1))[...,None]*1.10; c=np.where((luz>0)[...,None],g3(i),c)
    # 5 relieve fino sumado al horneado
    N=D['nor'].copy(); alt=alt+n4*.10*(~es('vidrio','luz','luza','cromo')); gy,gx=np.gradient(Gf(alt,.8)); X=N*2-1; X[...,0]-=gx*1.6; X[...,1]+=gy*1.6; X/=np.maximum(np.linalg.norm(X,axis=-1,keepdims=True),1e-6); X=np.where((val&(N.sum(-1)>.05))[...,None],X,np.array([0,0,1.])); X[...,1]*=-1
    M=np.stack([luz,np.clip(rug+n3*.06,.08,1),np.clip(met,0,1)],-1); os.makedirs(a.salida,exist_ok=True)
    im=lambda q,s,f,cal:Image.fromarray((np.clip(q,0,1)*255+.5).astype(np.uint8)).resize((s,s),Image.LANCZOS).save(f'{a.salida}/{n}_{f}.webp',quality=cal,method=5)
    im(srgb(c),a.color,'c',a.calidad); im(X*.5+.5,a.relieve,'n',a.calidad); im(M,a.rug,'m',84); print(n,'oclusión mediana',round(float(np.median(ao[val])),2),'(si es casi 0, las caras están del revés)'); return D
_F={}
def lin(a): return np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4)
def foto(n,q,p,paso,W):   # material fotografiado proyectado por los tres ejes (W: pesos por eje)
    if (n,q) not in _F:
        a=np.asarray(Image.open(f'fotos/{n}_{q}.jpg').convert('RGB' if q=='c' else 'L').resize((1024,1024)),np.float32)/255; _F[n,q]=lin(a) if q=='c' else a
    a=_F[n,q]; x,y,z=p; o=0
    for w,(u,v) in zip(W,((z,y),(x,z),(x,y))):
        U=(u/paso%1)*1023.99; V=((-v/paso)%1)*1023.99; r=a[V.astype(int),U.astype(int)]; o=o+(r*w[...,None] if r.ndim==3 else r*w)
    return o
def g3(i): return np.array([MAT[m]['c'] for m in IDS],np.float32)[i]
def malla(n,P,N,U,I):   # posiciones 16 bits, normales 8 bits, UV en coma flotante, índices 16 bits
    assert len(P)<65536,'demasiados vértices para una parte'; lo,hi=P.min(0),P.max(0); s=np.maximum(hi-lo,1e-5); q=np.concatenate([np.round((P-lo)/s*65535).astype('<u2'),np.zeros((len(P),1),'<u2')],1); nq=np.concatenate([np.round(N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)*127).astype('i1'),np.zeros((len(N),1),'i1')],1)
    b=struct.pack('<2I6f',len(P),len(I),*lo,*s)+q.tobytes()+nq.tobytes()+U.astype('<f4').tobytes()+I.astype('<u2').tobytes(); print(' ',n,len(I)//3,'triángulos',lo.round(2),hi.round(2)); return dict(nombre=n,malla=base64.b64encode(b).decode())
if __name__=='__main__':
    A=argparse.ArgumentParser(); A.add_argument('modelo'); A.add_argument('--salida',default=os.environ.get('SALIDA','../web/mod'))
    for q,v in(('color',1024),('relieve',1024),('rug',512),('calidad',86)): A.add_argument('--'+q,type=int,default=v)
    A.add_argument('--escala',type=float,default=1.); A.add_argument('--polvo',type=float,default=.55); A.add_argument('--alto',type=float,default=1.); a=A.parse_args(); n=a.modelo; D=pinta(n,a); J=json.load(open(f'b/{n}.grp')); I=D['I'].reshape(-1,3); G=np.round(D['P'][I][:,:,0].mean(1)/PASO).astype(int); R=[]
    for j,q in enumerate(J['g']): t=I[G==j]; u,v=np.unique(t.ravel(),return_inverse=True); R.append(malla(q,D['P'][u]-np.array([PASO*j,0,0],np.float32),D['N'][u],D['U'][u],v))
    json.dump(dict(modelo=n,montaje=J['e'],partes=R),open(f'{a.salida}/{n}.json','w'),separators=(',',':'))
