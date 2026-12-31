def dibuja(k):
    np=k.np; k.suelo=np.full_like(k.y,1.); a=k.es('ama'); k.pin(a*(k.parte==3)*k.franja(np.arctan2(k.lx,k.z)*1.2+k.y,.7),[.02,.02,.02]); k.pin(a*(k.parte==4)*k.franja(k.lx+k.y+k.z,.14),[.02,.02,.02]); k.suelo=np.where(k.parte==2,k.y*1.3,1.2)
