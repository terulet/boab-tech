# foto del modelo terminado, con la malla ligera y sus texturas: verl.py modelo ["grados,altura" ...] -> b/lmodelo0.png ...
import os,bpy,sys,json,struct,base64,numpy as np
from ver import limpia,mete,luz,foto
import os
n=sys.argv[1]
def tinta(f,col):   # misma cuenta que el juego: la pintura magenta se cambia por el color elegido
    from PIL import Image
    a=np.asarray(Image.open(f).convert('RGB'),np.float32)/255; a=np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4); k=np.maximum(np.minimum(a[...,0],a[...,2])-a[...,1],0)/.6; a=np.maximum(a-np.stack([.6*k,0*k,.6*k],-1),0)+np.array(col,np.float32)*k[...,None]*1.05; a=np.where(a<.0031308,a*12.92,1.055*np.clip(a,0,1)**(1/2.4)-.055); g=os.path.abspath(f'b/t{n}.png'); Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(g); return g
D=os.environ.get('SALIDA','../web/mod'); Q=json.load(open(f'{D}/{n}.json')); J={q['nombre']:base64.b64decode(q['malla']) for q in Q['partes']}; limpia(); sc=bpy.context.scene; luz(sc); lo=[];hi=[]
def pon(n,dy=0,dz=0,dx=0,e=1,pa=None):
    b=J[pa]; nv,ni=struct.unpack('<2I',b[:8]); f=np.frombuffer(b,'<f4',6,8); o=32; P=np.frombuffer(b,'<u2',nv*4,o).reshape(-1,4)[:,:3]/65535*f[3:]+f[:3]; o+=nv*8; N=np.frombuffer(b,'i1',nv*4,o).reshape(-1,4)[:,:3]/127.; o+=nv*4; U=np.frombuffer(b,'<f4',nv*2,o).reshape(-1,2); o+=nv*8; I=np.frombuffer(b,'<u2',ni,o).astype(np.int32)
    if e<0: P=P*[-1,1,1]; N=N*[-1,1,1]; I=I.reshape(-1,3)[:,::-1].ravel()
    P=P+[dx,dy,dz]; lo.append(P.min(0)); hi.append(P.max(0)); q=mete(P.astype(np.float32),I.reshape(-1,3),n); u=q.data.uv_layers.new(name='u'); u.data.foreach_set('uv',np.stack([U[I][:,0],1-U[I][:,1]],1).astype(np.float32).ravel()); q.data.normals_split_custom_set_from_vertices(np.stack([N[:,0],-N[:,2],N[:,1]],1))
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; B=t.nodes['Principled BSDF']; q.data.materials.append(m)
    def im(k,cs):
        i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(tinta(f'{D}/{n}_c.webp',[float(q) for q in os.environ.get('TINTE','.012,.075,.30').split(',')]) if k=='c' else os.path.abspath(f'{D}/{n}_{k}.webp')); i.image.colorspace_settings.name=cs; return i
    t.links.new(im('c','sRGB').outputs[0],B.inputs['Base Color']); s=t.nodes.new('ShaderNodeSeparateColor'); t.links.new(im('m','Non-Color').outputs[0],s.inputs[0]); t.links.new(s.outputs[1],B.inputs['Roughness']); t.links.new(s.outputs[2],B.inputs['Metallic']); nm=t.nodes.new('ShaderNodeNormalMap'); x=im('n','Non-Color'); s2=t.nodes.new('ShaderNodeSeparateColor'); c2=t.nodes.new('ShaderNodeCombineColor'); iv=t.nodes.new('ShaderNodeMath'); iv.operation='SUBTRACT'; iv.inputs[0].default_value=1; t.links.new(x.outputs[0],s2.inputs[0]); t.links.new(s2.outputs[0],c2.inputs[0]); t.links.new(s2.outputs[1],iv.inputs[1]); t.links.new(iv.outputs[0],c2.inputs[1]); t.links.new(s2.outputs[2],c2.inputs[2]); t.links.new(c2.outputs[0],nm.inputs['Color']); t.links.new(nm.outputs[0],B.inputs['Normal'])
    mu=t.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=5; t.links.new(s.outputs[0],mu.inputs[0]); t.links.new(mu.outputs[0],B.inputs['Emission Strength']); t.links.new(t.nodes[2].outputs[0] if 0 else B.inputs['Base Color'].links[0].from_socket,B.inputs['Emission Color'])
SOLO=[q for q in os.environ.get('SOLO','').split(',') if q]
E=[q for q in Q['montaje'] if not SOLO or q[0] in SOLO]
def suelo(g): f=np.frombuffer(J[g],'<f4',6,8); return float(f[1])
dy=max(0.,.3-min(y+suelo(g) for g,x,y,z,e in E)) if min(y+suelo(g) for g,x,y,z,e in E)<-.05 else 0.
for g,x,y,z,e in E: pon(n,y+dy,z,x,e,g)
lo=np.min(lo,0); hi=np.max(hi,0); c=(lo+hi)/2; d=float(np.linalg.norm(hi-lo))*1.25
for i,a in enumerate(sys.argv[2:] or ['-30,.2','150,.35']): foto(sc,f'b/l{n}{i}.png',*map(float,a.split(',')),d,c)
