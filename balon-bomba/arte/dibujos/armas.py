def dibuja(k):
    np=k.np; k.suelo=np.full_like(k.y,1.); a=k.es('ama'); k.pin(a*(k.parte==0)*k.franja(k.lx+k.y+k.z,.14),[.02,.02,.02]); k.pin(a*(k.parte==2)*k.franja(k.lx+k.y,.36),[.02,.02,.02])
