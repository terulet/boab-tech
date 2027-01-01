# escan.py nombre triángulos textura salida [escala] [parte del nombre de objeto]: objeto escaneado (gltf CC0 de Poly Haven) -> formato del juego
import bpy,sys,os,json,numpy as np
from PIL import Image
from pinta import malla
n,tri,tam,sal=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; esc=float(sys.argv[5]) if len(sys.argv)>5 else 1.; fil=sys.argv[6] if len(sys.argv)>6 else ''
B=f'../../tex/mo/{n}'; D=os.environ['SALIDA']; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{B}/{n}.gltf'); O=[o for o in bpy.data.objects if o.type=='MESH' and fil in o.name]; print(n,[(o.name,len(o.data.polygons),[m.name for m in o.data.materials]) for o in bpy.data.objects if o.type=='MESH'][:12])
for o in bpy.data.objects: o.select_set(False)
for o in O: o.select_set(True)
bpy.context.view_layer.objects.active=O[0]
bpy.ops.object.transform_apply(location=False,rotation=True,scale=True) if len(O)==1 else (bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'),bpy.ops.object.join())
o=bpy.context.view_layer.objects.active; o.select_set(True); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); me=o.data; mats=[m.name for m in me.materials]
m=o.modifiers.new('t','TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t'); k=len(o.data.polygons)
if k>tri: m=o.modifiers.new('d','DECIMATE'); m.ratio=tri/k; bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.shade_smooth(); me=o.data; me.calc_loop_triangles(); L=len(me.loops); P=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); I=np.empty(L,np.int32); me.loops.foreach_get('vertex_index',I); U=np.empty(L*2,np.float32); me.uv_layers.active.data.foreach_get('uv',U); U=U.reshape(-1,2); N=np.empty(L*3,np.float32); me.corner_normals.foreach_get('vector',N); N=N.reshape(-1,3); TT=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('loops',TT); MI=np.empty(len(me.loop_triangles),np.int32); me.loop_triangles.foreach_get('material_index',MI)
g=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1); P=g(P)*esc; c=(P.min(0)+P.max(0))/2; P=P-np.array([c[0],P[:,1].min(),c[2]],np.float32); U[:,1]=1-U[:,1]
# varios materiales: se juntan a lo ancho en una sola textura
J=json.load(open(f'{B}/{n}.gltf')); im=lambda i:Image.open(f"{B}/{J['images'][J['textures'][i]['source']]['uri']}").convert('RGB'); uso=sorted(set(MI)); W=len(uso); lm=np.empty(L,np.int32); lm[TT]=np.repeat(MI,3); col=[];nor=[];arm=[]
for i in uso:
    q=[z for z in J['materials'] if z['name']==mats[i].split('.0')[0]] or J['materials']; q=q[0]; pb=q['pbrMetallicRoughness']; s=(tam,tam); a=im(pb['baseColorTexture']['index']).resize(s,3); r=im(pb['metallicRoughnessTexture']['index']).resize(s,3) if 'metallicRoughnessTexture' in pb else Image.new('RGB',s,(255,200,0)); w=im(q['normalTexture']['index']).resize(s,3) if 'normalTexture' in q else Image.new('RGB',s,(128,128,255)); col.append(np.asarray(a)); nor.append(np.asarray(w)); arm.append(np.asarray(r))
if W>1:
    U=np.mod(U,1.0001); U[:,0]=(np.searchsorted(uso,lm)+np.clip(U[:,0],.002,.998))/W
col,nor,arm=(np.concatenate(z,1) for z in(col,nor,arm)); ao=arm[...,:1]/255.; col=(col*(.45+.55*ao)).astype(np.uint8); m=np.stack([0*arm[...,0],arm[...,1],arm[...,2]],-1); w2=lambda a,k,q:Image.fromarray(a).save(f'{D}/{sal}_{k}.webp',quality=q,method=5); w2(col,'c',82); w2(nor,'n',80); w2(m[::2,::2],'m',78)
K=np.concatenate([P[I],g(N).round(2),U],1); _,i,inv=np.unique(K.round(5),axis=0,return_index=True,return_inverse=True); json.dump(dict(modelo=sal,montaje=[['cuerpo',0,0,0,1]],partes=[malla('cuerpo',P[I][i],g(N)[i],U[i],inv.ravel()[TT])]),open(f'{D}/{sal}.json','w'),separators=(',',':'))
