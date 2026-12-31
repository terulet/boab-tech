def dibuja(k):
    np=k.np; x,y,z=k.lx,k.y,k.z; ax=np.abs(x); s=np.where(x>0,-1,1); a=k.es('negro'); ss=k.ss; H=lambda i,j:np.modf(np.abs(np.sin(i*127.1+j*311.7)*43758.5))[0]
    k.pin(k.letra('GHOST',a*(y>1.9)*(ax<1.4),x/2.0+.5,(z-.95)/.55,1300,400),[.34,.34,.37])
    # chapas: filas a lo largo con cortes desplazados, cada una con su tono, junta hundida y remaches en el borde
    pf,pc=.74,1.02; i=np.floor(z/pf); u=ax/pc+H(i,3.)*.9; j=np.floor(u); fz=(z/pf-i)*pf; fx=(u-j)*pc; b=np.minimum(np.minimum(fz,pf-fz),np.minimum(fx,pc-fx)); t=H(i,j); ju=a*(b<.016)
    k.c=k.c*(1+a*(t-.38)*1.5)[...,None]; k.pin(a*(t>.80),[.075,.018,.055]); k.pin(a*(t<.13),[.10,.105,.115]); k.pin(ju,[.004,.004,.005]); k.alt=k.alt-ju*.9
    q=.155; rz=(z/q-np.round(z/q))*q; rx=(ax/q-np.round(ax/q))*q; rem=a*(np.hypot(np.where(np.abs(fz-.05)<np.abs(fx-.05),fz-.05,fx-.05),np.where(np.abs(fz-.05)<np.abs(fx-.05),rx,rz))<.020); k.pin(rem,[.24,.24,.26]); k.alt=k.alt+rem*.8
    # franjas de aviso junto a las hélices, marcas de derribo y rejillas
    k.pin(a*(ax>2.35)*(np.abs(z-.2)<.16)*k.franja(ax+z,.30),[.60,.30,.012]); k.pin(a*(np.abs(z+2.6)<.13)*(ax<1.3)*k.franja(ax+z,.30),[.60,.30,.012])
    k.pin(a*(np.abs(z-2.55)<.15)*(ax>.35)*(ax<1.15)*((ax/.16)%1<.42),[.55,.53,.48]); re=a*(np.abs(z+1.25)<.26)*(ax>.55)*(ax<1.5)*((z/.085)%1<.5); k.pin(re,[.003,.003,.003]); k.alt=k.alt-re*.8
    k.pin(a*(np.abs(z-3.1)<.06)*(y>2.0),[.35,.02,.18]); k.des=k.des*1.25; k.ox=k.ox*.55; k.su=k.su*1.0
    k.hollin=ss(.75,.2,np.hypot(ax-1.0,(z+4.2)*.6))*.7
