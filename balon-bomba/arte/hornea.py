# hornea.py modelo tri res vox jaula -> b/modelo.npz (malla ligera + mapas en bruto)
import bpy,numpy as np,pickle,sys,time,math
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from ver import limpia,mete
from mats import MAT
n,tri,res,vox,jau=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]); t0=time.time(); log=lambda *a:print(n,*a,round(time.time()-t0,1),'s',flush=True)
R=[]
for f in n.split('+'): R+=[(v,t[:,::-1],m,k) for v,t,m,k in pickle.load(open(f'b/{f}.pk','rb'))]   # marching cubes las da del revés
IDS=list(MAT); limpia(); sc=bpy.context.scene; C=bpy.context
def sel(*o):
    for q in bpy.data.objects: q.select_set(False)
    for q in o: q.select_set(True)
    C.view_layer.objects.active=o[-1]
def mod(o,tipo,**k):
    m=o.modifiers.new('m',tipo)
    for a,b in k.items(): setattr(m,a,b)
    sel(o); bpy.ops.object.modifier_apply(modifier=m.name)
G=[r for r in R if r[3]>=0]; off=np.cumsum([0]+[len(r[0]) for r in G]); V=np.concatenate([r[0] for r in G]); T=np.concatenate([r[1]+k for r,k in zip(G,off)])
lo=mete(V,T,'bajo'); mod(lo,'REMESH',mode='VOXEL',voxel_size=vox); log('voxel',len(lo.data.polygons))
mod(lo,'TRIANGULATE'); nt=len(lo.data.polygons); mod(lo,'DECIMATE',ratio=min(1,tri*2.2/nt),use_symmetry=False)
def oculta(o,rayos=72):   # quita caras que no se ven desde fuera
    me=o.data; b=BVHTree.FromPolygons([v.co[:] for v in me.vertices],[p.vertices[:] for p in me.polygons]); D=[]; g=math.pi*(3-5**.5)
    for i in range(rayos*2): z=1-(i+.5)/rayos; r=math.sqrt(1-z*z); D.append(Vector((math.cos(g*i)*r,math.sin(g*i)*r,z)))
    m=[]
    for p in me.polygons:
        q=p.center+p.normal*.012; ok=False
        for d in D:
            if d.dot(p.normal)>.12 and b.ray_cast(q,d)[0] is None: ok=True; break
        p.select=not ok; m.append(not ok)
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[bm.faces[i] for i,x in enumerate(m) if x],context='FACES'); bm.to_mesh(me); bm.free(); return sum(m)
h=oculta(lo); mod(lo,'DECIMATE',ratio=min(1,tri/len(lo.data.polygons))); log('ligera',len(lo.data.polygons),'ocultas',h)
import xatlas
me=lo.data; me.calc_loop_triangles(); P0=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',P0); T0=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',T0); LT=np.empty_like(T0); me.loop_triangles.foreach_get('loops',LT)
at=xatlas.Atlas(); at.add_mesh(P0.reshape(-1,3),T0.reshape(-1,3).astype(np.uint32)); co=xatlas.ChartOptions(); co.max_cost=9.; co.normal_deviation_weight=1.1; co.normal_seam_weight=1.; co.roundness_weight=.02; co.straightness_weight=3.; co.max_iterations=3; po=xatlas.PackOptions(); po.resolution=res; po.padding=5 if res>1024 else 3; po.bilinear=True; po.rotate_charts=True; at.generate(co,po)
while at.atlas_count>1 or 0: po.texels_per_unit=at.texels_per_unit*.97; at.generate(co,po)
vm,ix,uv=at[0]; uv=uv/max(uv.max(),1e-6)*(1-2/res) if uv.max()>1 else uv; me.uv_layers.new(name='u'); q=np.zeros((len(me.loops),2),np.float32); q[LT]=uv[ix.ravel()]; me.uv_layers.active.data.foreach_set('uv',q.ravel()); lo.data.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); mod(lo,'WEIGHTED_NORMAL',keep_sharp=False,weight=60); log('uv islas',at.chart_count,'uso',round(at.utilization,2))
# alta: un material por tipo
M={}
def nodo(m):
    q=bpy.data.materials.new(m); q.use_nodes=True; t=q.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); e=t.nodes.new('ShaderNodeEmission'); t.links.new(e.outputs[0],o.inputs[0]); g=t.nodes.new('ShaderNodeNewGeometry'); a=t.nodes.new('ShaderNodeAmbientOcclusion'); a.samples=1; a.inputs['Distance'].default_value=.9; c=t.nodes.new('ShaderNodeAmbientOcclusion'); c.samples=1; c.inside=True; c.inputs['Distance'].default_value=.06 if jau>.03 else .035; M[m]=(q,t,e,g,a,c)
for r in R:
    if r[2] not in M: nodo(r[2])
ms=list(M); of=np.cumsum([0]+[len(r[0]) for r in R]); o=mete(np.concatenate([r[0] for r in R]),np.concatenate([r[1]+k for r,k in zip(R,of)]),'hi')
for m in ms: o.data.materials.append(M[m][0])
o.data.polygons.foreach_set('material_index',np.concatenate([np.full(len(r[1]),ms.index(r[2]),np.int32) for r in R])); hi=[o]
def pase(k):
    for m,(q,t,e,g,a,c) in M.items():
        i=e.inputs[0]
        for l in list(i.links): t.links.remove(l)
        if k=='id': i.default_value=((IDS.index(m)+.5)/32,0,0,1)
        elif k=='pos': t.links.new(g.outputs['Position'],i)
        elif k=='ao': t.links.new(a.outputs['AO'],i)
        elif k=='can': t.links.new(c.outputs['AO'],i)
lm=bpy.data.materials.new('b'); lm.use_nodes=True; im=lm.node_tree.nodes.new('ShaderNodeTexImage'); lm.node_tree.nodes.active=im; lo.data.materials.clear(); lo.data.materials.append(lm)
sc.render.engine='CYCLES'; sc.cycles.use_denoising=False; sc.render.threads_mode='FIXED'; sc.render.threads=int(sys.argv[6]) if len(sys.argv)>6 else 4; b=sc.render.bake; b.use_selected_to_active=True; b.cage_extrusion=jau; b.max_ray_distance=jau*2.6; b.margin=6; b.margin_type='EXTEND'; O={}
for k,s in (('id',1),('pos',1),('nor',4),('ao',20),('can',12)):
    g=bpy.data.images.new(k,res,res,alpha=True,float_buffer=True); g.colorspace_settings.name='Non-Color'; im.image=g; sc.cycles.samples=s
    if k!='nor': pase(k)
    sel(*hi,lo); bpy.ops.object.bake(type='NORMAL' if k=='nor' else 'EMIT'); a=np.empty(res*res*4,np.float32); g.pixels.foreach_get(a); a=a.reshape(res,res,4)[::-1]; O[k]=a[...,:3].copy() if k in('pos','nor') else a[...,0].copy(); O['a']=a[...,3].copy(); log(k)
me=lo.data; me.calc_loop_triangles(); L=len(me.loops); P=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); I=np.empty(L,np.int32); me.loops.foreach_get('vertex_index',I); U=np.empty(L*2,np.float32); me.uv_layers.active.data.foreach_get('uv',U); U=U.reshape(-1,2); N=np.empty(L*3,np.float32); me.corner_normals.foreach_get('vector',N); N=N.reshape(-1,3); TT=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('loops',TT)
g=lambda a:np.stack([a[...,0],a[...,2],-a[...,1]],-1); O['pos']=g(O['pos']); U[:,1]=1-U[:,1]
K=np.concatenate([g(P)[I],g(N).round(2),U],1); _,i,inv=np.unique(K.round(5),axis=0,return_index=True,return_inverse=True); np.savez(f'b/{n}.npz',P=g(P)[I][i],N=g(N)[i],U=U[i],I=inv.ravel()[TT],**O); log('hecho',len(i),'v')
