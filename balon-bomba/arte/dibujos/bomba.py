def dibuja(k):   # franjas de peligro en los aros, calaveras no: rótulos de explosivo
    np=k.np; a=k.es('ama'); b=k.es('blind'); x,y,z=k.lx,k.y,k.z; k.suelo=np.full_like(x,.6); ne=[.018,.017,.018]
    for u,v,w in((x,y,z),(y,z,x),(z,x,y)): k.pin(a*(np.abs(w)<.12)*k.franja(np.arctan2(u,v)*.955+w*.8,.30),ne)
    k.pin(k.letra('DANGER',b*(z>0)*(y>.05)*(y<.42),x/.0001*0+(np.arctan2(x,z)-.785)/.62+.5,(.36-y)/.16,1100,300),[.62,.30,.02]); k.pin(k.letra('DANGER',b*(z<0)*(y>.05)*(y<.42),(np.arctan2(-x,-z)-.785)/.62+.5,(.36-y)/.16,1100,300),[.62,.30,.02])
    k.hollin=0
    for sx in(-1,1):
        for sy in(-1,1):
            for sz in(-1,1): k.hollin=k.hollin+k.ss(.46,.24,np.sqrt((x-sx*.52)**2+(y-sy*.52)**2+(z-sz*.52)**2))*b*.8
