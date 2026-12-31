# Fotos CC0 de Poly Haven -> texturas del juego: color dividido por su media (el tono lo pone el juego) y relieve con la altura en el azul
import numpy as np,sys; from PIL import Image
D='../mod'; S={'dirty_concrete':1024,'dry_ground_rocks':1024,'rock_boulder_cracked':1024,'snow_02':1024,'asphalt_02':1024,'metal_plate':512,'rock_pitted_mossy':1024,'gray_rocks':768,'metal_plate_02':1024,'metal_grate_rusty':768,'rusty_metal_04':768,'factory_wall':512,'rock_face_03':768,'rusty_painted_metal':768,'container_side':512}
lin=lambda v:np.where(v<.04045,v/12.92,((v+.055)/1.055)**2.4); srg=lambda v:np.where(v<.0031308,v*12.92,1.055*v**(1/2.4)-.055)
for n,s in S.items():
    c=lin(np.asarray(Image.open(f't/{n}_c.jpg').convert('RGB').resize((s,s),3),np.float32)/255); c=np.clip(c/c.mean((0,1))*.3,0,1); w=np.asarray(Image.open(f't/{n}_n.jpg').convert('RGB').resize((s,s),3),np.float32)/255; h=np.asarray(Image.open(f't/{n}_h.jpg').convert('L').resize((s,s),3),np.float32); a,b=np.percentile(h,(1,99)); w=w.copy(); w[...,2]=np.clip((h-a)/max(b-a,1),0,1)
    for k,v,q in(('c',srg(c),74),('n',w,72)): Image.fromarray((v*255+.5).astype(np.uint8)).save(f'{D}/t_{n}_{k}.webp',quality=q,method=6)
