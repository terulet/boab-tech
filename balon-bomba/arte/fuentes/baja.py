import json,subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor as P
def g(u,f=None):
    if f and os.path.exists(f) and os.path.getsize(f)>1000: return
    r=subprocess.run(['curl','-s','--retry','3','-m','120',u]+(['-o',f] if f else []),capture_output=True); return r.stdout
def tx(n):
    try:
        d=json.loads(g(f'https://api.polyhaven.com/files/{n}'))
        for k,s in(('Diffuse','c'),('nor_gl','n'),('arm','m'),('Displacement','h')):
            if k in d: g(d[k]['1k']['jpg']['url'],f't/{n}_{s}.jpg')
            else: print(n,'sin',k)
    except Exception as e: print(n,'ERR',e)
def hd(n):
    try: d=json.loads(g(f'https://api.polyhaven.com/files/{n}')); g(d['hdri']['2k']['hdr']['url'],f'h/{n}.hdr')
    except Exception as e: print(n,'ERR',e)
T='metal_plate metal_plate_02 rusty_metal_02 rusty_metal_04 rusty_metal_03 rust_coarse_01 green_metal_rust blue_metal_plate rusty_painted_metal container_side corrugated_iron_02 factory_wall box_profile_metal_sheet concrete_floor_worn_001 concrete_wall_008 cracked_concrete_wall rough_concrete concrete_layers_02 dirty_concrete asphalt_02 asphalt_04 road_damaged snow_02 snow_03 snow_field_aerial rock_boulder_cracked rock_face_03 aerial_rocks_02 dry_ground_rocks rocks_ground_02 gray_rocks brown_mud_dry dry_mud_field_001 rock_pitted_mossy metal_grate_rusty'.split()
HD='the_sky_is_on_fire kloppenheim_06_puresky industrial_sunset_02_puresky belfast_sunset_puresky evening_road_01_puresky qwantani_dusk_2_puresky qwantani_night_puresky kloppenheim_02_puresky kloppenheim_07_puresky overcast_soil_puresky shanghai_bund rooftop_night kloofendal_misty_morning_puresky'.split()
with P(10) as p: list(p.map(tx,T)); list(p.map(hd,HD))
