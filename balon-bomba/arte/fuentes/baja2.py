import json,subprocess,os
from concurrent.futures import ThreadPoolExecutor as P
g=lambda u,f=None: subprocess.run(['curl','-s','--retry','3','-m','200',u]+(['-o',f] if f else []),capture_output=True).stdout
M='concrete_road_barrier_02 old_tyre Barrel_01 barrel_03 rusted_wheel_rim_01 namaqualand_boulder_05 namaqualand_boulder_03 moon_rock_01 moon_rock_03 moon_rock_05 moon_rock_06 rock_face_02 rock_07 flood_lights overhead_crane old_military_crate portable_generator modular_factory_facade'.split()
def m(n):
    try:
        d=json.loads(g(f'https://api.polyhaven.com/files/{n}'))['gltf']['1k']['gltf']; b=f'mo/{n}'; os.makedirs(b+'/textures',exist_ok=True); g(d['url'],f'{b}/{n}.gltf')
        for k,v in d['include'].items():
            assert '..' not in k and not k.startswith('/'); os.makedirs(os.path.dirname(f'{b}/{k}') or b,exist_ok=True); g(v['url'],f'{b}/{k}')
        return n,'ok'
    except Exception as e: return n,repr(e)
with P(8) as p: print([r for r in p.map(m,M) if r[1]!='ok'])
