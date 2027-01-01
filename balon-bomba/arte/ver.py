# foto de la forma, sin pintar: ver.py modelo ["grados,altura" ...] -> b/modelo0.png ...  (SOLO=parte enseña solo esa parte)
import bpy,numpy as np,pickle,sys,math
from mathutils import Vector
def limpia(): bpy.ops.wm.read_factory_settings(use_empty=True)
def mete(v,t,nom,suave=True):   # juego (x,y,z) -> blender (x,-z,y)
    m=bpy.data.meshes.new(nom); P=np.stack([v[:,0],-v[:,2],v[:,1]],1).astype(np.float32); m.vertices.add(len(P)); m.vertices.foreach_set('co',P.ravel()); m.loops.add(t.size); m.loops.foreach_set('vertex_index',t.ravel()); m.polygons.add(len(t)); m.polygons.foreach_set('loop_start',np.arange(len(t),dtype=np.int32)*3); m.polygons.foreach_set('use_smooth',np.full(len(t),suave)); m.update(calc_edges=True); o=bpy.data.objects.new(nom,m); bpy.context.collection.objects.link(o); return o
def luz(sc):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.68,.85,1); w.node_tree.nodes['Background'].inputs[1].default_value=.75
    l=bpy.data.lights.new('s','SUN'); l.energy=4; l.angle=.03; l.color=(1,.93,.82); o=bpy.data.objects.new('s',l); o.rotation_euler=(math.radians(48),0,math.radians(35)); sc.collection.objects.link(o)
    s=bpy.data.meshes.new('p'); s.from_pydata([(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[],[(0,1,2,3)]); q=bpy.data.objects.new('p',s); sc.collection.objects.link(q); m=bpy.data.materials.new('p'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.22,.21,.2,1); s.materials.append(m)
def foto(sc,f,a,alt,d,c,W=960,H=540,n=20):
    cam=sc.camera or bpy.data.objects.new('c',bpy.data.cameras.new('c'))
    if not sc.camera: sc.collection.objects.link(cam); sc.camera=cam
    cam.data.angle=math.radians(40); A=math.radians(a); C=Vector((c[0],-c[2],c[1])); q=C+Vector((math.sin(A)*d*math.cos(alt),math.cos(A)*d*math.cos(alt),math.sin(alt)*d)); cam.location=q; cam.rotation_euler=(C-q).to_track_quat('-Z','Y').to_euler()
    sc.render.engine='CYCLES'; sc.cycles.samples=n; sc.cycles.use_denoising=True; sc.cycles.max_bounces=3; sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.filepath=f; sc.view_settings.view_transform='AgX'; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    n=sys.argv[1]; R=pickle.load(open(f'b/{n}.pk','rb')); from mats import MAT
    import os,json
    if os.path.exists(f'b/{n}.grp'):   # monta las partes en su sitio
        J=json.load(open(f'b/{n}.grp')); Q=[]
        for g,x,y,z,e in [q for q in J['e'] if not os.environ.get('SOLO') or q[0] in os.environ['SOLO'].split(',')]:
            k0=J['g'].index(g)*20.
            for v,t,m,k in R:
                if abs(v[:,0].mean()-k0)<10: Q.append(((v-np.array([k0,0,0],np.float32))*np.array([e,1,1],np.float32)+np.array([x,y,z],np.float32),t,m,k))
        R=Q
    limpia(); sc=bpy.context.scene; luz(sc); M={}; lo=np.min([r[0].min(0) for r in R],0); hi=np.max([r[0].max(0) for r in R],0); print(n,lo.round(2),hi.round(2)); c=(lo+hi)/2; dy=max(0.,.3-float(lo[1])) if lo[1]<-.05 else 0.; c[1]+=dy; d=float(np.linalg.norm(hi-lo))*1.75
    for v,t,m,k in R:
        o=mete(v+np.array([0,dy,0],np.float32),t,f'{m}{k}')
        if m not in M:
            q=bpy.data.materials.new(m); q.use_nodes=True; b=q.node_tree.nodes['Principled BSDF']; s=MAT[m]; b.inputs['Base Color'].default_value=(*s['c'],1); b.inputs['Metallic'].default_value=s['m']; b.inputs['Roughness'].default_value=s['r']; M[m]=q
            if s.get('e'): b.inputs['Emission Color'].default_value=(*s['c'],1); b.inputs['Emission Strength'].default_value=5
        o.data.materials.append(M[m])
    for i,(a,h) in enumerate([tuple(map(float,x.split(','))) for x in sys.argv[2:]] or [(-32,.25),(145,.3)]): foto(sc,f'b/{n}{i}.png',a,h,d,c)
