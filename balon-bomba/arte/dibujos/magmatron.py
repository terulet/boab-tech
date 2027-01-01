def dibuja(k):
    np=k.np; x,y,z=k.lx,k.y,k.z; ax=np.abs(x); s=np.where(x>0,-1,1); ne=[.016,.016,.018]; bl=[.58,.56,.51]; am=[.62,.30,.012]
    r=k.es('rojo'); k.pin(r*(np.abs(((y+ax*.2)/1.1)%1-.5)<.10),am); k.suelo=y; k.hollin=k.ss(1.9,1.2,np.sqrt(x**2+(y-4.15)**2+(z-.6)**2))*k.es('blind','oscuro')*.7+k.ss(5.0,5.7,y)*k.es('cromo')
