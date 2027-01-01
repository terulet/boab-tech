def dibuja(k):
    np=k.np; x,y,z=k.lx,k.y,k.z; ax=np.abs(x); s=np.where(x>0,-1,1); ne=[.016,.016,.018]; bl=[.58,.56,.51]; am=[.62,.30,.012]
    a=k.es('ama'); r=k.es('rojo'); k.pin(a*(z<-3.0)*(y>3.28)*k.franja(x+z,.7),ne); k.pin(a*(ax>2.45)*(z<-3)*k.franja(z+y,.8)*(np.abs(y-3.0)<.45),ne)
    k.pin(k.letra('MK-13',r*(ax>1.6),s*(z-1.6)/2.6+.5,(3.5-y)/1.0,1100,400),bl); k.pin(k.letra('13',a*(ax>1.7)*(z>-3)*(z<-.9),s*(z+1.75)/1.2+.5,(2.6-y)/.8,600,400),ne)
    k.hollin=k.ss(1.7,.9,np.hypot(x,y-2.5))*(z>3.5)*.9+k.ss(5.1,5.7,y)
