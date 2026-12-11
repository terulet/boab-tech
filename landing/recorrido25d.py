# Recorrido 2.5D hecho SOLO con las fotos reales (sin IA): cada foto se modela como suelo + fondo + techo
# y una cámara virtual avanza dentro de ella; las tomas se encadenan con fundidos.
# Uso: python3 recorrido25d.py salida.mp4 carpeta_fotos
# SHOTS: (foto, horizonte, contacto suelo-fondo, contacto techo-fondo o None, deriva lateral, avance),
# en píxeles de la foto de 770x460. Después codifica con -g 4 como indica el README.
import numpy as np, sys, os, subprocess
from PIL import Image, ImageFilter
SRC=sys.argv[2] if len(sys.argv)>2 else 'fotos'  # carpeta con 0.jpg, 1.jpg...; W,H=1280,720; FPS=30
# foto, horizonte, contacto suelo-fondo, contacto techo-fondo (None = sin techo), deriva lateral, avance
SHOTS=[(18,200,270,None, 0.10,0.45),(2,240,305,None,-0.10,0.40),(0,213,216,None,0.15,0.30),
       (3,249,252,None,-0.12,0.35),(21,246,327,110,0.10,0.40),(19,250,347,140,-0.10,0.40),
       (25,200,300,120,0.10,0.40),(17,180,340,85,-0.08,0.40),(11,214,335,None,0.10,0.40),
       (13,230,360,None,-0.10,0.40),(8,240,300,140,0.10,0.40),(1,220,224,None,0.0,0.30)]
SW,SH=770,460; UP=2; f=459.0; ZOOM=1.12
HOLD=3.4; XF=0.8
def load(i):
    im=Image.open(f'{SRC}/{i}.jpg').convert('RGB').resize((SW*UP,SH*UP),Image.LANCZOS)
    im=im.filter(ImageFilter.UnsharpMask(radius=2,percent=60,threshold=2))
    return np.asarray(im).astype(np.float32)
Xo,Yo=np.meshgrid(np.arange(W)+0.5,np.arange(H)+0.5)
fo=f*(W/SW)*ZOOM
def render(img,sh,t):
    _,yh,yc,yt,drift,adv=sh
    zc=f/(yc-yh)
    hc=np.inf if yt is None else zc*(yh-yt)/f
    e=t*t*(3-2*t)*0.6+t*0.4   # suave pero sin pararse
    cz=min(adv*zc,2.2)*e; cx=drift*e; cy=-0.04*e
    dx=(Xo-W/2)/fo; dy=(Yo-H/2-(yh-SH/2)*(W/SW)*ZOOM*0)/fo
    # principal point vertical = horizonte de la foto, centrado en pantalla con desplazamiento
    off=(yh-SH/2)/f
    dy=(Yo-H/2)/fo+off
    T=np.full(dx.shape,(zc-cz),np.float32)
    with np.errstate(divide='ignore',invalid='ignore'):
        tf=np.where(dy>1e-6,(1-cy)/dy,np.inf)
        tcl=np.where(dy<-1e-6,(-hc-cy)/dy,np.inf) if np.isfinite(hc) else np.inf
    T=np.minimum(T,np.minimum(tf,tcl))
    Px=cx+T*dx; Py=cy+T*dy; Pz=cz+T
    sx=(SW/2+f*Px/Pz)*UP-0.5; sy=(yh+f*Py/Pz)*UP-0.5
    sx=np.clip(sx,0,SW*UP-1.001); sy=np.clip(sy,0,SH*UP-1.001)
    x0=sx.astype(np.int32); y0=sy.astype(np.int32); ax=(sx-x0)[...,None]; ay=(sy-y0)[...,None]
    a=img[y0,x0]; b=img[y0,x0+1]; c=img[y0+1,x0]; d=img[y0+1,x0+1]
    return (a*(1-ax)+b*ax)*(1-ay)+(c*(1-ax)+d*ax)*ay
def main(out):
    imgs={s[0]:load(s[0]) for s in SHOTS}
    n=len(SHOTS); seg=HOLD+XF; total=n*HOLD
    N=int(total*FPS)
    p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',
      '-an','-c:v','libx264','-preset','slow','-crf','20','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    span=HOLD+XF  # cada toma dura HOLD + XF (se solapa XF con la siguiente)
    for k in range(N):
        tt=k/FPS; acc=None
        for i,sh in enumerate(SHOTS):
            s0=i*HOLD; s1=s0+span if i<n-1 else s0+HOLD
            if s0-1e-9<=tt<s1:
                # peso: entra en XF, sale en XF
                w=1.0
                if i>0 and tt<s0+XF: w=(tt-s0)/XF
                if i<n-1 and tt>s0+HOLD: w=min(w,1-(tt-s0-HOLD)/XF)
                w=w*w*(3-2*w)
                fr=render(imgs[sh[0]],sh,(tt-s0)/span)
                acc=fr*w if acc is None else acc+fr*w
                wsum=w if 'wsum' not in dir() else wsum
        # normaliza
        ws=0; 
        for i,sh in enumerate(SHOTS):
            s0=i*HOLD; s1=s0+span if i<n-1 else s0+HOLD
            if s0-1e-9<=tt<s1:
                w=1.0
                if i>0 and tt<s0+XF: w=(tt-s0)/XF
                if i<n-1 and tt>s0+HOLD: w=min(w,1-(tt-s0-HOLD)/XF)
                ws+=w*w*(3-2*w)
        fr=np.clip(acc/max(ws,1e-6),0,255).astype(np.uint8)
        p.stdin.write(fr.tobytes())
        if k%100==0: print(k,N,flush=True)
    p.stdin.close(); p.wait()
if __name__=='__main__': main(sys.argv[1])
