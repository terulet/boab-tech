def dibuja(k):
    np=k.np; x,y,z=k.lx,k.y,k.z; ax=np.abs(x); s=np.where(x>0,-1,1); ne=[.016,.016,.018]; bl=[.58,.56,.51]; am=[.62,.30,.012]
    a=k.es('ama'); r=k.es('rojo'); k.pin(r*(ax>3.1)*k.franja(z*1.0+y,.9),bl); k.pin(k.letra('09',a*(ax>1.3),s*(z-.4)/1.1+.5,(2.75-y)/.8,560,400),ne); k.pin(a*(np.abs(y-3.35)<.10)*(z<.8),ne)
    k.hollin=k.ss(4.8,5.6,y)*(z>2)
