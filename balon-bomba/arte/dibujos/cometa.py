def dibuja(k):   # flecha negra central, franja fina y número
    np=k.np; p=k.es('pint'); x,y,z=k.lx,k.y,k.z; ax=np.abs(x); ne=[.016,.016,.018]; bl=[.6,.58,.53]
    k.pin(p*(ax<.10+.11*(z+2.4)*.5)*(y>.35)*(z<1.0),ne); k.pin(p*(np.abs(ax-(.125+.055*(z+2.4)))<.012)*(y>.35)*(z<1.0),bl); k.pin(p*(z>1.95)*(y>1.3)*(ax<.5),ne)
    k.pin(k.letra('XR1',p*(y>1.3)*(z>1.95),x/1.0+.5,(z-1.98)/.27,1000,300),bl); k.pin(k.letra('01',p*(ax>.818)*(y>.9),np.where(x>0,-1,1)*(z-1.85)/.55+.5,(1.32-y)/.32,600,340),bl)
    k.hollin=k.ss(1.75,2.25,z)*k.es('acero')+k.ss(.6,.2,np.hypot(ax*.7,(y-.98)))*(z>1.6)*.7
    # dos tonos: aletas en negro mate con filo claro y bajos oscuros
    s=np.where(x>0,-1,1); k.pin(p*(y<.40),[.030,.030,.033],0); t=(z*s*0+z)*.8+y*1.6; k.pin(p*(ax>.55)*(y<.95)*(np.abs(t-.95)<.16),ne); k.pin(p*(ax>.55)*(y<.95)*(np.abs(t-1.18)<.03),bl); k.pin(p*(ax>.55)*(y<.95)*(np.abs(t-.72)<.02),bl)
