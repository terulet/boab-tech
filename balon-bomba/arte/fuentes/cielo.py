import numpy as np; from PIL import Image
D='../mod'; W,H=2048,1024; yy,xx=np.mgrid[0:H,0:W]; el=(.5-(yy+.5)/H)*180; az=(xx+.5)/W*360
def pon(n,a,rot=0): a=np.roll(a,int(rot/360*W),1)[:H//2+48]; np.nan_to_num(a,copy=False,nan=0,posinf=12); Image.fromarray((np.cbrt(np.clip(a/8,0,1))*255+np.random.rand(*a.shape[:2],1)).clip(0,255).astype(np.uint8)).save(f'{D}/{n}.webp',**(dict(lossless=True) if n in('cielo1','cielo3') else dict(quality=97)),method=6)   # los cielos lisos, sin pérdida: si no, salen cuadros; m=a[:H//2]; print(n,'media',m.mean((0,1)).round(3),'horizonte',a[H//2-30:H//2-4].mean((0,1)).round(3))
L=lambda n:np.nan_to_num(np.load(f'hn/{n}.npy').astype(np.float32),posinf=60000)
def norm(a,m,tope=12): a=np.minimum(a,np.percentile(a,99.93)*3); return np.clip(a*m/np.median(a[:H//2].mean(-1)),0,tope)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); lum=lambda a:a@np.array([.3,.59,.11],np.float32)
h=np.exp(-np.maximum(el,0)/14)[...,None]
a=norm(L('evening_road_01_puresky'),.42); l=lum(a)[...,None]; a=a*.85+l*np.array([1.1,.9,.75])*.2; a=a*(1-h)+(a*.35+l*np.array([1.75,1.0,.5])*.75)*h; pon('cielo0',a,0)
a=norm(L('kloppenheim_07_puresky'),.16,6); l=lum(a)[...,None]; a=a*.35+l*np.array([.55,.95,1.35])*.65; a=a*2.1
def onda(f,k): return sum(np.sin(np.radians(az)*q+k*q*1.7)/q**.6 for q in f)
for b,al,fu,k in((13,13,1.5,.3),(26,17,.95,2.1),(8,8,.6,4.4)):   # aurora: tres cortinas con rayos
    e0=b+4*onda((1,2,3),k)+1.2*onda((7,11),k); d=el-e0; ray=.45+.55*np.clip(.5+.5*onda((23,37,61,97),k)/1.0,0,1); ma=ss(-.2,.9,onda((1,2,3,5),k*2.3)+.35); I=ss(-1.2,.8,d)*np.exp(-np.maximum(d,0)/(al*(.6+.6*ray)))*ray*ma*fu; t=ss(2,al*1.6,d)[...,None]; a=a+I[...,None]*(np.array([.10,1.0,.55])*(1-t)+np.array([.55,.22,1.1])*t)
pon('cielo1',a)
a=norm(L('shanghai_bund'),.05,8); am=(a[...,0]>a[...,2]*1.6)[...,None]; a=np.where(am,lum(a)[...,None]*np.array([1.1,.55,.9])*.35,a); a=a*np.array([1.,.8,1.35]); a+=np.array([.16,.02,.15])*np.exp(-np.maximum(el,0)/9)[...,None]; pon('cielo2',a)
a=norm(L('overcast_soil_puresky'),.16); l=lum(a)[...,None]; c=l**1.7*3.2*np.array([1.,.42,.24]); c+=np.array([2.2,.42,.06])*np.exp(-np.maximum(el,0)/7)[...,None]*(.55+l*2.2); pon('cielo3',c)
