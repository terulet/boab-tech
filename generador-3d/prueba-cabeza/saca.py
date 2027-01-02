# escribe cabeza-datos.js: cabeza CC0 de MakeHuman en milímetros, y hacia abajo, origen entre los ojos y a la altura de los oídos
from datos import *
u_=u; C=Qs[:nc].copy()
# la boca por dentro: caras que no se ven desde fuera
c=X[C].mean(1); dentro=(np.abs(c[:,0])<.30)&(c[:,1]>7.2)&(c[:,1]<7.85)&(c[:,2]>.5); cara_n=np.cross(X[C[:,2]]-X[C[:,0]],X[C[:,3]]-X[C[:,1]]); cara_n/=np.linalg.norm(cara_n,axis=1,keepdims=True)
A_=X[tri[:,0]];E1=X[tri[:,1]]-A_;E2=X[tri[:,2]]-A_
def tapa(o,d):
    p=np.cross(d,E2); det=(E1*p).sum(1); ok=abs(det)>1e-9; t=o-A_; uu=(t*p).sum(1)/np.where(ok,det,1); q=np.cross(t,E1); v=(q*d).sum(1)/np.where(ok,det,1); k=(q*E2).sum(1)/np.where(ok,det,1)
    return (ok&(uu>=0)&(v>=0)&(uu+v<=1)&(k>1e-4)).any()
dirs=[np.array(d,float)/np.linalg.norm(d) for d in [(0,0,1),(.4,0,1),(-.4,0,1),(0,.5,1),(0,-.5,1),(.9,0,1),(-.9,0,1),(0,1,1),(0,-1,1),(.5,.5,1),(-.5,.5,1),(.5,-.5,1),(-.5,-.5,1)]]
fuera=np.zeros(len(C),bool)
for i in np.where(dentro)[0]: fuera[i]=all(tapa(c[i]+cara_n[i]*2e-3,d) for d in dirs)
# solo el trozo más grande y sin picos: se crece y se encoge
def vecinos(f):
    from collections import defaultdict
    m=defaultdict(list)
    for i,q in enumerate(C):
        for k in range(4): a,b=q[k],q[(k+1)%4]; m[(min(a,b),max(a,b))].append(i)
    ad=defaultdict(list)
    for l in m.values():
        if len(l)==2: ad[l[0]].append(l[1]); ad[l[1]].append(l[0])
    return ad
ad=vecinos(C); mej=[];vis=set()
for s in np.where(fuera)[0]:
    if s in vis: continue
    L=[];st=[s]
    while st:
        x=st.pop()
        if x in vis: continue
        vis.add(x);L.append(x);st+=[y for y in ad[x] if fuera[y]]
    if len(L)>len(mej): mej=L
fu=np.zeros(len(C),bool);fu[mej]=True
for _ in range(4):
    n_=np.array([sum(fu[y] for y in ad[i]) for i in range(len(C))]); fu=(fu&(n_>1))|(n_>2)
print('de dentro de la boca',fu.sum()); C=C[~fu]
ad=vecinos(C); g=-np.ones(len(C),int); ng=0
for s0 in range(len(C)):
    if g[s0]>=0: continue
    st=[s0]
    while st:
        x=st.pop()
        if g[x]>=0: continue
        g[x]=ng; st+=[y for y in ad[x] if g[y]<0]
    ng+=1
print('trozos',np.bincount(g)); C=C[g==np.bincount(g).argmax()]
def bordes(C):
    S={}
    for q in C:
        for k in range(4): S[(q[k],q[(k+1)%4])]=1
    sig={b:a for (a,b) in S if (b,a) not in S}      # al revés: cierra por el otro lado
    L=[]
    while sig:
        a=next(iter(sig)); l=[a]
        while True:
            b=sig.pop(l[-1])
            if b==l[0]: break
            l.append(b)
        L.append(l)
    return L
B_=bordes(C); print('bordes',[(len(l),X[l].mean(0).round(2)) for l in B_])
# tapas: cada agujero, un abanico de cuadriláteros (todos pares) con un vértice nuevo en medio
extra=[];tapas=[];P=X.copy()
for l in B_:
    m=X[l].mean(0); k=len(P)
    if m[1]<7:      # el cuello baja recto otro poco, para que su tapa quede lejos de lo que se usa
        k2=len(P); an=X[l]*[.9,0,.9]+[0,X[l][:,1].min()-.45,m[2]*.1]; P=np.vstack([P,an]); anillo=[k2+i for i in range(len(l))]; extra+=[(k2+i,[l[i]]) for i in range(len(l))]
        tapas+=[[l[i],l[(i+1)%len(l)],anillo[(i+1)%len(l)],anillo[i]] for i in range(len(l))]; l=anillo; k=len(P); m=an.mean(0)
    elif m[1]<8: m[2]-=.06
    else: m[2]-=.10
    extra.append((k,l)); P=np.vstack([P,m]); assert len(l)%2==0
    tapas+=[[l[i],l[i+1],l[(i+2)%len(l)],k] for i in range(0,len(l),2)]
ntot=len(P); Cc=np.concatenate([C,np.array(tapas)]); assert not bordes(Cc)
usa=np.unique(np.concatenate([Cc.ravel(),Qs[nc:].ravel()])); inv=-np.ones(len(P),int);inv[usa]=np.arange(len(usa)); Cc=inv[Cc]; P=P[usa]; ojoD=inv[np.unique(Qs[nc:][X[Qs[nc:,0]][:,0]>0])];ojoI=inv[np.unique(Qs[nc:][X[Qs[nc:,0]][:,0]<0])]
def lleva(M):      # M sobre los vértices de la malla entera
    d=np.zeros((len(X)+len(extra),3)); assert d.shape==(ntot,3); d[:len(X)]=M[u]
    for k,l in sorted(extra,key=lambda q:q[0]): d[k]=d[l].mean(0)
    return d[usa]
ore=(np.abs(P[:,0])>.745)&(P[:,1]>7.7)&(P[:,1]<8.32); ZO=P[ore][:,2].mean(); YO=P[ojoD][:,1].mean(); print('oídos z',ZO,'ojos y',YO,P[ojoD].mean(0),np.ptp(P[ojoD],0))
mm=lambda M:M*[100,-100,100]
base=mm(P-[0,YO,ZO]); Cc=Cc[:,::-1]
# formas
T_=[]
def mas(n,M,t): T_.append((n,centra(mm(lleva(M))) if t=='m' else mm(lleva(M)),t))
def centra(M):  # los macros mueven el cuerpo entero (altura): se deja quieto el medio de los ojos
    return M-M[np.concatenate([ojoI,ojoD])].mean(0)
o=objetivo; M0=medio
def macro(r,q,p='averageweight',g='averagemuscle'): return sum(o(f'macrodetails/{e}-{r}-{q}') for e in ('caucasian',))+o(f'macrodetails/universal-{r}-{q}-{g}-{p}')
mas('suave',macro('female','young')-M0,'m');mas('mayor',macro('male','old')-M0,'m');mas('nino',(macro('male','child')+macro('female','child'))/2-M0,'m')
mas('delgado',macro('male','young','minweight')-M0,'m');mas('lleno',macro('male','young','maxweight')-M0,'m')
lista='''head/head-age head/head-back-scale-depth:d head/head-fat head/head-scale-depth:d head/head-scale-horiz head/head-scale-vert head/head-angle@in,out:d forehead/forehead-scale-vert forehead/forehead-temple forehead/forehead-nubian:d forehead/forehead-trans@backward,forward:d
eyebrows/eyebrows-trans@down,up eyebrows/eyebrows-angle@down,up eyebrows/eyebrows-trans@backward,forward:d
nose/nose-compression@compress,uncompress:d nose/nose-curve@concave,convex:d nose/nose-flaring nose/nose-greek:d nose/nose-hump:d nose/nose-point@down,up:d nose/nose-point-width nose/nose-base@down,up nose/nose-scale-depth:d nose/nose-scale-horiz nose/nose-scale-vert nose/nose-trans@down,up nose/nose-volume:d nose/nose-width1 nose/nose-width2 nose/nose-width3 nose/nose-nostrils-width nose/nose-septumangle:d
mouth/mouth-angles@down,up mouth/mouth-cupidsbow mouth/mouth-lowerlip-height mouth/mouth-lowerlip-volume:d mouth/mouth-scale-horiz mouth/mouth-scale-vert mouth/mouth-trans@down,up mouth/mouth-trans@backward,forward:d mouth/mouth-upperlip-height mouth/mouth-upperlip-volume:d mouth/mouth-laugh-lines@in,out:d mouth/mouth-philtrum-volume:d
chin/chin-bones chin/chin-height chin/chin-jaw-drop chin/chin-prognathism:d chin/chin-prominent:d chin/chin-width
eyes/*-eye-height1 eyes/*-eye-height2 eyes/*-eye-height3 eyes/*-eye-scale eyes/*-eye-trans@down,up eyes/*-eye-trans@in,out eyes/*-eye-corner1@down,up eyes/*-eye-corner2@down,up eyes/*-eye-bag:d eyes/*-eye-eyefold@down,up
cheek/*-cheek-bones cheek/*-cheek-inner:d cheek/*-cheek-volume:d cheek/*-cheek-trans@down,up ears/*-ear-scale ears/*-ear-scale-vert ears/*-ear-trans@down,up ears/*-ear-wing ears/*-ear-lobe:d
neck/neck-scale-horiz neck/neck-scale-depth:d neck/neck-double:d'''.split()
for k in lista:
    k,_,t=k.partition(':'); r,s=(k.split('@')+['decr,incr'])[:2]
    for w in s.split(','):
        M=sum(o((r.replace('*',q))+'-'+w) for q in (['l','r'] if '*' in r else [''])) ; mas(r.split('/')[1].replace('*-','')+'-'+w,M,t or 'f')
for k in ('square','rectangular','oval','round','triangular','invertedtriangular','diamond'): mas('head-'+k,o('head/head-'+k),'f')
b64=lambda a:base64.b64encode(a.tobytes()).decode(); F_=[];tot=0
for n,M,t in T_:
    m=np.abs(M).max(1)>.12
    if t=='m': m[:]=True
    p=2 if t=='m' else 1; e=np.abs(M).max()/(32767 if p==2 else 127) or 1; i=np.where(m)[0]; bits=np.packbits(m,bitorder='little'); q=np.round(M[i]/e).astype(np.int16 if p==2 else np.int8); F_.append({'n':n,'t':t,'p':p,'e':round(float(e),9),'b':b64(bits),'d':b64(q)}); tot+=len(i)
ori=[int(x) for x in np.where(ore)[0]]
def cer(x,y,mir=True):
    N2=np.zeros_like(P); t3=np.concatenate([Cc[:,[0,1,2]],Cc[:,[0,2,3]]]); f=np.cross(base[t3[:,1]]-base[t3[:,0]],base[t3[:,2]]-base[t3[:,0]]); [np.add.at(N2,t3[:,k],f) for k in range(3)]
    g=(N2[:,2]>0); g[np.concatenate([ojoI,ojoD])]=False; g[-len(extra):]=False; d=np.where(g,(P[:,0]-x)**2+(P[:,1]-y)**2-.002*P[:,2],9e9); return int(d.argmin())
par=lambda x,y:[cer(-x,y),cer(x,y)]
lat=lambda y,zmin:[int(np.where((abs(P[:,1]-y)<.05)&(P[:,2]-ZO>zmin)&~ore,s*P[:,0],-9).argmax()) for s in (-1,1)]
ri=[[int(inv[v]) for v in l] for k,l in extra if len(l)==28 and 8<X[l][:,1].mean()]; ri.sort(key=lambda l:P[l][:,0].mean()); print('rim',[base[l].min(0).round(1).tolist()+base[l].max(0).round(1).tolist() for l in ri])
pun={'cejas':par(.3,8.345),'nariz':[cer(0,7.68)],'labioA':[cer(0,7.56)],'labioB':[cer(0,7.505)],'menton':[int(np.where((P[:,2]-ZO>.82)&(P[:,1]>7)&(abs(P[:,0])<.02),-P[:,1],-9).argmax())],'coronilla':[int(P[:,1].argmax())],'lado':lat(8.2,.12),'aleta':par(.165,7.8),'comisura':par(.235,7.5),'quijada':lat(7.53,.1),'punta':[cer(0,7.83)]}
for k,v in pun.items(): print(k,base[v].round(1).tolist())
js={'n':len(P),'pos':b64(np.round(base*100).astype(np.int16)),'quads':b64(Cc.astype(np.uint16)),'nq':len(Cc),'ojos':[[int(x) for x in ojoI],[int(x) for x in ojoD]],'orejas':ori,'puntos':pun,'parpados':ri,'formas':F_}
t=json.dumps(js,separators=(',',':'))
M_=abs(base[:,0])<2; print('perfil (y,z)',sorted([(round(a),round(b)) for a,b in base[M_][:,1:]])); print('normal hacia fuera',(np.cross(base[Cc[:,2]]-base[Cc[:,0]],base[Cc[:,3]]-base[Cc[:,1]])*(base[Cc].mean(1)-[0,20,0])).sum(1).mean())
open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','cabeza-datos.js'),'w').write('''/**
 * Una cabeza humana media y las formas con las que se cambia (ancho, nariz, labios, mandíbula, edad…), en milímetros.
 * Sale de MakeHuman (malla y formas), que sus autores dejaron libres de derechos con licencia CC0: https://github.com/makehumancommunity/makehuman
 * Los números van en base64 para que pese poco. Los usa cabeza.js.
 */
const CABEZA_DATOS = '''+t+';\nif (typeof module !== "undefined") module.exports = CABEZA_DATOS;\n'); print(len(P),len(Cc),len(T_),tot,len(t)/1e6,'MB')
