def dibuja(k):   # fauces y ojo de caza de la Segunda Guerra Mundial, número y franjas
    np=k.np; p=k.es('pint'); x,y,z=k.lx,k.y,k.z; ax=np.abs(x); ne=[.014,.013,.014]; bl=[.62,.60,.54]; ro=[.32,.012,.010]
    t=(z+2.34)/1.02; boca=p*(y<1.02)*(z<-1.98)*(ax>.0)*1.; lab=(np.abs(y-.80)<.155)*(z<-1.99)
    k.pin(p*lab,ro); u=np.where(ax>.80,z*1.,x); di=np.abs((u/.115%1)-.5)*2; k.pin(p*lab*((np.abs(y-.80)>.155-.10*(1-di))),bl); k.pin(p*(np.abs(np.abs(y-.80)-.165)<.014)*(z<-1.98),ne)
    e=np.hypot((z+1.02)*.9,(y-1.02)*1.3)*(1+9*(ax<.6)); 
    k.pin(p*(np.abs(ax)<.30)*(y>1.1)*(z<-.9)*(ax>.0)*(z>-2.1),ne); k.pin(k.letra('66',p*(ax>.75)*(np.abs(z+.15)<.5),np.where(x>0,-1,1)*(z+.15)/.62+.5,(1.10-y)/.36,640,380),bl)
    k.pin(k.letra('66',p*(y>1.68)*(ax<.6),x/.9+.5,(z-.02)/.42,700,360),bl); k.pin(p*(ax>.8)*(np.abs(y-.62)<.02),bl); k.hollin=k.ss(.5,.9,z)*k.es('cromo')*.8
    # dos tonos: aletas en negro mate con filo claro y bajos oscuros
    ax=np.abs(x); al=p*(ax>0.9)*((np.hypot(z-(-1.5),y-0.5)<0.86)|(np.hypot(z-(1.42),y-0.5)<0.86)); k.pin(al,[.030,.030,.033],0); k.pin(p*(ax>.7)*(ax<.9)*(y<.60),[.030,.030,.033],0)
