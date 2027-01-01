def dibuja(k):
    np=k.np; x,y,z=k.lx,k.y,k.z; ax=np.abs(x); s=np.where(x>0,-1,1); ne=[.016,.016,.018]; bl=[.58,.56,.51]; am=[.62,.30,.012]
    b=k.es('blanco'); A=np.arctan2(x,y-2.75); k.pin(b*(np.abs(z-.22)<.09)*(np.hypot(x,y-2.75)<2.6),[.42,.05,.02]); k.pin(k.letra('ORB-7 MINING',b*(y>3)*(np.abs(A)<.7),A/1.2+.5,(z-.55)/.6,1900,420),ne); k.pin(b*(np.hypot(x,y-2.75)>2.75)*k.franja(z+y*.4,.7)*(z<-2.0),am); k.ox=k.ox*.4
    k.hollin=k.ss(2.5,3.3,z)*b+k.ss(-1.6,-2.4,z)*b*.5
