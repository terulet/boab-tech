def dibuja(k):
    np=k.np; x,y,z=k.lx,k.y,k.z; ax=np.abs(x); s=np.where(x>0,-1,1); ne=[.016,.016,.018]; bl=[.58,.56,.51]; am=[.62,.30,.012]
    a=k.es('negro'); k.pin(k.letra('GHOST',a*(y>1.9)*(ax<1.4),x/2.0+.5,(z-.95)/.55,1300,400),[.20,.20,.22]); k.pin(a*(np.abs(z-3.1)<.06)*(y>2.0),[.35,.02,.18]); k.des=k.des*.45; k.ox=k.ox*.15; k.su=k.su*.6
