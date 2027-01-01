def dibuja(k):   # franjas de obra en hoja y aletas, rótulo
    np=k.np; p=k.es('pint'); a=k.es('acero'); x,y,z=k.lx,k.y,k.z; ax=np.abs(x); am=[.62,.30,.012]; ne=[.018,.018,.02]; bl=[.58,.56,.5]
    h=a*(z<-2.28)*(y>.86); k.pin(h,am); k.pin(h*k.franja(x+y*.8,.34),ne); la=p*(ax>1.36); k.pin(la*k.franja(z+y,.26)*(y<.99),ne)
    k.pin(k.letra('DOZER',p*(ax<.6)*(y>1.40)*(z<-.6),x/.95+.5,(z+1.62)/.42,1000,400),bl); k.pin(k.letra('44',p*(ax>.6)*(ax<.85)*(y<1.46),np.where(x>0,-1,1)*(z-.15)/.6+.5,(1.40-y)/.38,600,380),bl); k.hollin=k.ss(2.1,2.6,y)*k.es('cromo')
    # dos tonos: aletas en negro mate con filo claro y bajos oscuros
    ax=np.abs(x); al=p*(ax>0.85)*((np.hypot(z-(-1.05),y-0.62)<0.98)|(np.hypot(z-(1.32),y-0.62)<0.98)); k.pin(al*(y>.70),[.030,.030,.033],0); k.pin(p*(ax<.85)*(np.abs(y-1.18)<.03)*(ax>.4),[.55,.53,.48])
