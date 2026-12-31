def dibuja(k):   # banda negra mate en capó y techo, número a plantilla en la puerta, fauces en el ariete
    np=k.np; p=k.es('pint'); x,y,z=k.lx,k.y,k.z; ax=np.abs(x)
    k.pin(p*((ax<.46)&(y>.9))*1.,[.018,.018,.02]); k.pin(p*((ax>.50)&(ax<.525)&(y>.9))*.9,[.5,.48,.44])
    b=k.es('blind'); k.pin(k.letra('07',b*(ax>.8),np.where(x>0,-1,1)*(z-.09)/.50+.5,(.79-y)/.31,640,400)*.9,[.55,.53,.48])
    k.hollin=k.ss(.34,.05,np.hypot(z+.35,(y-.92)*1.3))*(ax>.9)+k.ss(.30,.05,np.hypot(ax-.47,(y-.42)))*(z>2.0)
    # dos tonos: aletas en negro mate con filo claro y bajos oscuros
    ax=np.abs(x); al=p*(ax>0.865)*((np.hypot(z-(-1.38),y-0.47)<0.82)|(np.hypot(z-(1.28),y-0.47)<0.82)); k.pin(al,[.030,.030,.033],0); k.pin(p*(ax<.865)*(y<.62)*(np.abs(z)<2.3),[.030,.030,.033],0); s=np.where(x>0,-1,1)
    k.pin(p*(ax>.6)*(ax<.865)*(np.abs(y-.90)<.018),[.55,.53,.48]); k.pin(p*(np.abs(ax-.60)<.035)*(y>.88)*(z<-.6),[.55,.53,.48])
