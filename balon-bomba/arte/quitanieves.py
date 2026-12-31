# QUITANIEVES: cuña en V con púas de hielo, cuernos de carnero y dos turbinas de ventisca
from piezas import *
grupo('cuerpo',6.2)
def cu(p): d=su(loft(p,[(-2.4,0,2.0,1.5,.8,4),(-.5,0,2.2,2.0,1.2,4.5),(2.2,0,2.3,2.1,1.3,4.5),(3.6,0,2.1,1.6,.9,4)]),loft(p,[(-2.2,0,3.2,1.0,.5,4),(-.9,0,3.8,1.3,.8,4),(1.2,0,3.6,1.3,.7,4)]),.2); return d+rui(p,.8,3)*.03
pieza('blanco',cu,.034); pieza('turq',lambda p:np.maximum(cu(p)-.035,np.minimum(np.abs(p[0])-.35,np.abs(p[2]-1.8)-.22)),.034)
def ve(p): ax=np.abs(p[0]); c=p[1]-1.3; z=-4.4+ax*.82-.35*np.clip(np.abs(c)/1.2,0,1.3)**2; return np.maximum(np.maximum(np.abs(p[2]-z)*.7-.13,np.abs(c)-1.25-.22*ax*.4),ax-3.0)+rui(p,1,2)*.02
pieza('acero',ve,.032); pieza('ama',lambda p:np.maximum(ve(p)-.03,np.abs(p[1]-2.35-.08*np.abs(p[0]))-.22),.032)
pieza('nieve',lambda p:u(*[cap(mir(p),(x,.4,-4.7+x*.82),(x*1.05,.2+.1*(k%2),-5.75+x*.8+.3*(k%2)),.26,.02) for k,x in enumerate((0.05,.65,1.25,1.85,2.45))]),.024)
def cue(p): return tubo(mir(p),[(.8,4.1,-.9),(1.6,4.9,-.4),(2.5,4.6,.3),(2.8,3.6,.0),(2.6,3.1,-.9),(3.0,3.1,-1.6)],[.46,.44,.38,.3,.2,.04],8)
pieza('hueso',lambda p:cue(p)+.03*np.sin((p[1]+p[2])*9),.028)
pieza('luzc',lambda p:u(ell(rot(mv(mir(p),(.6,3.45,-2.42)),'z',-24),(0,0,0),(.42,.16,.3))),.022); pieza('negro',lambda p:box(p,(0,3.45,-2.2),(1.12,.36,.36),.12),.03)
def tu(p): return torno(mir(p),(2.35,3.0,1.6),'z',curva([(-1.5,.55),(-1.35,.85),(-.4,.95),(.8,.85),(1.2,.7),(1.2,.6),(.4,.7),(-.9,.75),(-1.3,.6)],4))
pieza('acero',tu,.03); pieza('oscuro',lambda p:u(torno(mir(p),(2.35,3.0,1.6),'z',[(-1.2,0),(-1.1,.2),(.5,.25),(1.0,0)]),np.maximum(np.maximum(np.abs(polar(mir(p),(2.35,3.0,1.6),'z',9)[1])-.04,L(mir(p)[0]-2.35,p[1]-3)-.75),np.abs(p[2]-.6)-.15)),.028)
def oru(p):
    q=mir(p); z=np.clip(q[2],-1.6,2.9); r=L(q[2]-z,q[1]-.95); d=np.maximum(np.maximum(r-.95,.5-r),np.abs(q[0]-2.0)-.6); t=np.abs(((q[2]+np.arctan2(q[1]-.95,q[2]-z)*.4)/.5)%1-.5)*.5; return np.minimum(d,np.maximum(np.maximum(r-1.04,.9-r),np.maximum(t-.12,np.abs(q[0]-2.0)-.65)))*.8
pieza('oscuro',oru,.032); pieza('acero',lambda p:u(*[cil(mir(p),(1.7,.95,z),(2.55,.95,z),.44,.05) for z in(-1.6,-.1,1.4,2.9)]),.03)
pieza('nieve',lambda p:u(*[ell(p,(x,y,z),(a,.2,b)) for x,y,z,a,b in((0,4.45,.2,.9,.8),(-.9,3.55,2.4,.7,.6),(.9,3.5,2.7,.6,.6),(1.6,4.0,1.4,.5,.6),(-1.6,4.0,1.7,.5,.5))])+rui(p,2,2)*.03,.03)
pieza('oscuro',lambda p:u(tor(p,(0,2.1,3.65),.9,.17,'z'),box(p,(0,2.1,3.7),(.07,.9,.08),.03),box(p,(0,2.1,3.7),(.9,.07,.08),.03)),.028); pieza('luza',lambda p:sph(p,(0,2.1,3.25),.8),.03)
guarda('quitanieves',[('cuerpo',0,0,0,1)])
