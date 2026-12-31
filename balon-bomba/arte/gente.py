# Público: personas de proporción real, 8 aspectos x 2 posturas -> gente.webp (color, ropa en magenta) con transparencia. Frente a -z.
import sys,pickle,math,os; sys.argv=sys.argv[:1]
from esc import *; import esc
from duro import mx
def persona(k,alza):
    r=np.random.RandomState(50+k); q=lambda a,b:float(r.uniform(a,b)); an=q(.92,1.08); gor=k%4; largo=k%3==1; muj=k%2
    ch=[0,.0]; hy=.92; hz=0; sy=1.42; sw=.185*an*(.9 if muj else 1.); cw=.125*an
    def E(p): return tuple(a+.012*rui(p,5.,3,i+k) for i,a in enumerate(p))
    H=(q(-.02,.02),1.64,-.03)
    B=[]
    for s in(-1,1):
        S=(s*sw,sy-.03,0)
        if alza: e=(s*(sw+q(.06,.17)),sy+q(.14,.24),-q(.02,.12)); w=(s*(sw+q(-.03,.14)),sy+q(.42,.50),-q(.05,.18))
        else:
            if (k+s)%3==0: e=(s*(sw+.09),sy-.27,-.05); w=(s*.07,sy-.13,-.27)
            else: e=(s*(sw+q(.06,.12)),sy-.28,-q(.0,.06)); w=(s*(sw+q(.0,.08)),sy-q(.30,.46),-q(.16,.28))
        B.append((S,e,w))
    P=[]; sep=q(.09,.14)
    def ropa(p):
        p=E(p); d=ell(p,(0,1.24,0),(sw*1.02,.24,cw)); d=su(d,ell(p,(0,1.02,.0),(sw*.88,.17,cw*.98)),.10); d=su(d,cap(p,(-sw*.85,sy-.03,0),(sw*.85,sy-.03,0),.068),.07)
        if largo: d=su(d,cap(p,(0,.95,0),(0,.70,0),sw*.95,sw*1.0),.06)
        for S,e,w in B: d=su(d,su(cap(p,S,e,.062,.052),cap(p,e,w,.052,.042),.02),.035)
        if gor==1: d=su(d,tor(p,(0,1.50,.035),.085,.035),.04)
        d=re(d,mx(np.abs(p[0])-.004,p[2]-0,.95-p[1]),.008); return d
    def pant(p): p=E(p); return u(*[su(cap(p,(s*sep*.75,.93,0),(s*sep,.50,-.02),.092,.066),cap(p,(s*sep,.50,-.02),(s*sep*1.05,.08,.02),.064,.052),.02) for s in(-1,1)],ell(p,(0,.94,0),(.165*an,.10,.12)))
    pieza('pint',ropa,.0075,2.1); pieza('jean' if k%3 else 'negro',pant,.009,2.1)
    pieza('calz',lambda p:u(*[ell(p,(s*sep*1.05,.045,-.05),(.052,.055,.14)) for s in(-1,1)]),.009,2.1)
    piel='p%d'%(k%4)
    def cab(p): d=su(ell(p,H,(.076,.108,.094)),ell(p,(H[0],1.575,-.055),(.056,.062,.06)),.03); d=su(d,cap(p,(0,1.44,.01),(0,1.56,0),.052),.02); d=su(d,cap(p,(H[0],1.655,-.12),(H[0],1.615,-.138),.012,.017),.012); d=su(d,ell(p,(H[0]-.079,1.625,0),(.012,.030,.02)),.01); d=su(d,ell(p,(H[0]+.079,1.625,0),(.012,.030,.02)),.01); return re(d,u(ell(p,(H[0]-.032,1.648,-.112),(.020,.011,.02)),ell(p,(H[0]+.032,1.648,-.112),(.020,.011,.02)),ell(p,(H[0],1.572,-.118),(.024,.012 if alza else .004,.02))),.008)
    pieza(piel,lambda p:u(cab(p),*[su(ell(p,(w[0],w[1]+(.045 if alza else 0),w[2]-(0 if alza else .04)),(.034,.058 if alza else .04,.03 if alza else .05)),cap(p,w,(w[0],w[1]+.02,w[2]),.034),.02) for S,e,w in B]),.0055,2.1)
    if gor==0: pieza('gorra',lambda p:u(mx(ell(p,(H[0],1.665,0),(.088,.105,.106)),1.675-p[1]),mx(ell(p,(H[0],1.685,-.13),(.07,.014,.08)),-9)),.006,2.1)
    elif gor==2: pieza('gorra',lambda p:mx(ell(p,(H[0],1.655,.005),(.090,.125,.108))+.004*np.sin(p[1]*160),1.66-p[1]),.006,2.1)
    else: pieza('pelo%d'%(k%2),lambda p:mx(ell(p,(H[0],1.655,.015),(.090,.112,.106 if not muj else .112))+.006*rui(p,26,2,k),-(L(p[0]-H[0],(p[1]-1.60)*.75,p[2]+.10)-.083)) if not muj else u(mx(ell(p,(H[0],1.655,.015),(.092,.114,.110))+.006*rui(p,26,2,k),-(L(p[0]-H[0],(p[1]-1.60)*.75,p[2]+.10)-.080)),cap(p,(H[0],1.62,.07),(H[0],1.42,.085),.07,.055)+.006*rui(p,26,2,k)),.006,2.1)
COL=dict(pint=(.6,0,.6),jean=(.035,.055,.11),negro=(.02,.02,.022),calz=(.10,.09,.085),p0=(.55,.31,.20),p1=(.33,.17,.10),p2=(.62,.38,.26),p3=(.10,.05,.032),gorra=(.6,0,.6),pelo0=(.03,.018,.012),pelo1=(.16,.08,.035))
from ver import limpia,mete; import bpy; from mathutils import Vector
from esc import mallas,PZ
limpia(); sc=bpy.context.scene; M={}
for c,v in COL.items():
    q=bpy.data.materials.new(c); q.use_nodes=True; b=q.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*v,1); b.inputs['Roughness'].default_value=.8; M[c]=q
W=.95; HH=2.0
for f in(0,1):
    for k in range(8):
        PZ.clear(); persona(k,f)
        for R in mallas(3): o=mete(R[0]+np.array([(k-3.5)*W,(1-f)*HH*1.12,0],np.float32),R[1],'x'); o.data.materials.append(M[R[2]])
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
l=bpy.data.lights.new('s','SUN'); l.energy=2.4; l.angle=.3; o=bpy.data.objects.new('s',l); o.rotation_euler=(math.radians(38),0,math.radians(150)); sc.collection.objects.link(o)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.type='ORTHO'; cam.data.ortho_scale=8*W
al=math.radians(14); C=Vector((0,0,HH*1.06)); cam.location=C+Vector((0,20*math.cos(al),20*math.sin(al))); cam.rotation_euler=(C-cam.location).to_track_quat('-Z','Y').to_euler()   # juego -z = blender +y
sc.render.engine='CYCLES'; sc.cycles.samples=40; sc.cycles.use_denoising=True; sc.render.film_transparent=True; sc.render.resolution_x=1024; sc.render.resolution_y=580; sc.view_settings.view_transform='Standard'; sc.render.threads_mode='FIXED'; sc.render.threads=2; sc.render.filepath=os.path.abspath('b/gente.png'); bpy.ops.render.render(write_still=True)
