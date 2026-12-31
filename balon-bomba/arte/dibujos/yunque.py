def dibuja(k):   # plantillas militares y franjas de peligro en la defensa
    np=k.np; p=k.es('pint'); b=k.es('blind'); x,y,z=k.lx,k.y,k.z; bl=[.55,.53,.48]; s=np.where(x>0,-1,1)
    k.pin(k.letra('ANVIL-3',b*(np.abs(x)>.8),s*(z+.20)/.62+.5,(1.12-y)/.22,1100,380),bl); k.pin(k.letra('88',p*(y>1.85)*(np.abs(x)<.9)*(z>1.05),x/.9+.5,(z-1.12)/.5,700,400),bl)
    k.pin(k.es('acero')*(z<-2.45)*(np.abs(y-.7)<.14)*k.franja(x+y,.30),[.60,.30,.015]); k.pin(k.es('acero')*(z<-2.45)*(np.abs(y-.7)<.14)*(1-k.franja(x+y,.30)),[.02,.02,.022]); k.pin(p*(np.abs(y-1.355)<.02)*(z>-1),bl)
    k.hollin=k.ss(1.9,2.4,y)*(np.abs(x)>1.0)
    # dos tonos: aletas en negro mate con filo claro y bajos oscuros
    ax=np.abs(x); al=p*(ax>0.86)*((np.hypot(z-(-1.42),y-0.56)<0.92)|(np.hypot(z-(1.3),y-0.56)<0.92)); k.pin(al,[.030,.030,.033],0); k.pin(p*(ax<.9)*(y<.80),[.030,.030,.033],0)
