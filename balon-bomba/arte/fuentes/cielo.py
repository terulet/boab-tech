import numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G
D='../mod'; W,H=2048,1024; yy,xx=np.mgrid[0:H,0:W]; el=(.5-(yy+.5)/H)*180; az=(xx+.5)/W*360
def pon(n,a,rot=0): a=np.roll(a,int(rot/360*W),1)[:H//2+48]; np.nan_to_num(a,copy=False,nan=0,posinf=12); Image.fromarray((np.cbrt(np.clip(a/8,0,1))*255+np.random.rand(*a.shape)*.9).astype(np.uint8)).save(f'{D}/{n}.webp',quality=90,method=6); m=a[:H//2]; print(n,'media',m.mean((0,1)).round(3),'horizonte',a[H//2-30:H//2-4].mean((0,1)).round(3))
L=lambda n:np.nan_to_num(np.load(f'hn/{n}.npy').astype(np.float32),posinf=60000)
def norm(a,m,tope=12): a=np.minimum(a,np.percentile(a,99.93)*3); return np.clip(a*m/np.median(a[:H//2].mean(-1)),0,tope)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); lum=lambda a:a@np.array([.3,.59,.11],np.float32)
h=np.exp(-np.maximum(el,0)/14)[...,None]
a=norm(L('evening_road_01_puresky'),.42); l=lum(a)[...,None]; a=a*.85+l*np.array([1.1,.9,.75])*.2; a=a*(1-h)+(a*.35+l*np.array([1.75,1.0,.5])*.75)*h; pon('cielo0',a,0)
a=norm(L('kloppenheim_07_puresky'),.16,6); l=lum(a)[...,None]; a=a*.35+l*np.array([.55,.95,1.35])*.65; pon('cielo1',a)
a=norm(L('shanghai_bund'),.05,8); am=(a[...,0]>a[...,2]*1.6)[...,None]; a=np.where(am,lum(a)[...,None]*np.array([1.1,.55,.9])*.35,a); a=a*np.array([1.,.8,1.35]); a+=np.array([.16,.02,.15])*np.exp(-np.maximum(el,0)/9)[...,None]; pon('cielo2',a)
a=norm(L('overcast_soil_puresky'),.16); l=lum(a)[...,None]; c=l**1.7*3.2*np.array([1.,.42,.24]); c+=np.array([2.2,.42,.06])*np.exp(-np.maximum(el,0)/7)[...,None]*(.55+l*2.2); pon('cielo3',c)
