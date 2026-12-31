# Trozos comunes de los coches de Balón Bomba. Frente a -z, suelo en y=0.
from esc import *
def rueda_(r,w,taco=14,llanta='acero'):   # neumático con tacos y llanta honda, eje x, centrada en el origen; cara vista hacia +x
    def gom(p):
        d=torno(p,(0,0,0),'x',curva([(-w,r*.62),(-w*1.02,r*.86),(-w*.72,r*.985),(0,r),(w*.72,r*.985),(w*1.02,r*.86),(w,r*.62)],5,False)); d=re(d,cil(p,(-w*2,0,0),(w*2,0,0),r*.6,.01),.01)
        a=np.arctan2(p[2],p[1]); R=L(p[1],p[2]); t=np.abs(((a/6.28318*taco+np.sign(p[0])*.25)%1)-.5)/taco*6.283*r; return np.maximum(d,-np.maximum(np.maximum(.035*r/.5-t,r*.93-R),.02-np.abs(p[0])))
    pieza('goma',gom,.011,1.1)
    def lla(p):
        d=torno(p,(0,0,0),'x',[(-w*.7,0),(-w*.7,r*.6),(w*.86,r*.62),(w*.86,r*.54),(w*.25,r*.48),(w*.15,r*.2),(w*.7,r*.17),(w*.8,0)]); R=L(p[1],p[2]); a=np.arctan2(p[2],p[1]); k=np.abs(((a/6.28318*5)%1)-.5)/5*6.283*R
        return u(d,np.maximum(np.maximum(k-.05*r/.5,R-r*.56),np.abs(p[0]-w*.42)-w*.26))
    pieza(llanta,lla,.009,1.1)
    pieza('cromo',lambda p:u(*[sph(p,(w*.62,r*.3*np.cos(k*1.2566),r*.3*np.sin(k*1.2566)),r*.05) for k in range(5)],sph(p,(w*.74,0,0),r*.13)),.007,1.1)
def cuatro(x,r,zd,zt,x2=None,r2=None):
    x2=x2 or x; y2=r2 or r; return [('cuerpo',0,0,0,1),('rueda',x,r,zd,1),('rueda',-x,r,zd,-1),('rueda',x2,y2,zt,1),('rueda',-x2,y2,zt,-1)]
def paso_(d,q,x,r,zs,k=.05,h=.6):   # hueco de rueda
    for z in zs: d=re(d,cil(q,(x-h,r,z),(x+h,r,z),r+.1,.03),k)
    return d
def aleta_(q,x,r,z,w,t=.07):   # guardabarros abombado sobre la rueda
    R=L(q[1]-r,q[2]-z); return np.maximum(np.maximum(np.abs(R-(r+.17))-t,np.abs(q[0]-x)-w),r*.75-q[1])
def remaches(f,O,d,r=.018,ap=.6): P=tira(f,O,d); pieza('acero',lambda p:pun(p,P,r,ap),.007,3.2,bajo=0) if len(P) else None
