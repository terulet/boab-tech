def dibuja(k):   # franjas de avispa y número
    np=k.np; p=k.es('pint'); x,y,z=k.lx,k.y,k.z
    k.pin(p*(y<1.2)*k.franja(z*1.0+np.abs(x)*.6,.62)*(z<.9),[.018,.018,.02]); k.pin(p*(y>1.55)*(np.abs(x)<.11)*(z<1.5),[.018,.018,.02])
    k.pin(k.letra('29',p*(np.abs(x)>.9)*(y>1.4),np.where(x>0,-1,1)*(z-1.95)/.44+.5,(1.89-y)/.30,500,340),[.6,.58,.52])
    k.pin(k.letra('29',p*(y>1.55)*(z>1.6)*(np.abs(x)<.4),x/.8+.5,(z-1.78)/.34,800,340),[.6,.58,.52]); k.hollin=k.es('cromo')*k.ss(1.7,2.2,z)*.9
