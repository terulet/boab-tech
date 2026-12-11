#!/usr/bin/env python3
"""Genera la landing de uno o varios inmuebles a partir de los datos del buscador.

Entrada: el JSON exportado por el buscador (Exportar → Elegidos para landing, o el
listado completo con "inmuebles"), o buscador/data/inmuebles.local.json.

Ejemplos:
  python3 landing/generar.py elegidos-landing-2026-12-11.json            # todos los del archivo
  python3 landing/generar.py inmuebles.json --id agencia-6344             # uno concreto
  python3 landing/generar.py inmuebles.json --ref 6344 --agente "Nombre" --telefono +34600000000 --email yo@ejemplo.com

Crea landing/inmuebles/<id>.js y escribe la dirección para abrirla
(landing/?inmueble=<id>). Esos archivos no se suben a GitHub (.gitignore),
porque llevan fotos y textos de terceros. Revisa siempre la landing antes de enviarla.
"""
import argparse, json, math, re, sys, unicodedata
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SALIDA = AQUI / 'inmuebles'

# Centro de cada población y su playa o punto de interés más cercano (coordenadas aproximadas, OSM).
POBLACIONES = {
    'roses':            ('Roses', 42.2619, 3.1767, [("Platja de Roses", 'playa', 42.2598, 3.1700), ("Ciutadella de Roses", 'cultura', 42.2627, 3.1738)]),
    'empuriabrava':     ('Empuriabrava', 42.2470, 3.1205, [("Platja d'Empuriabrava", 'playa', 42.2428, 3.1300), ("Canals i port d'Empuriabrava", 'puerto', 42.2480, 3.1265)]),
    'santa-margarida':  ('Santa Margarida', 42.2545, 3.1450, [("Platja de Santa Margarida", 'playa', 42.2537, 3.1520), ("Centre de Roses", 'pueblo', 42.2619, 3.1767)]),
    'pau':              ('Pau', 42.3160, 3.1170, [("Platja de Roses", 'playa', 42.2598, 3.1700), ("Monestir de Sant Pere de Rodes", 'cultura', 42.3237, 3.1666)]),
    'palau-saverdera':  ('Palau-saverdera', 42.3020, 3.1580, [("Platja de Roses", 'playa', 42.2598, 3.1700), ("Monestir de Sant Pere de Rodes", 'cultura', 42.3237, 3.1666)]),
    'cadaques':         ('Cadaqués', 42.2886, 3.2777, [("Platja Gran de Cadaqués", 'playa', 42.2878, 3.2775), ("Cap de Creus", 'naturaleza', 42.3190, 3.3160)]),
    'llanca':           ('Llançà', 42.3640, 3.1540, [("Platja del Port de Llançà", 'playa', 42.3712, 3.1640), ("Estació de Llançà", 'tren', 42.3627, 3.1480)]),
    'port-de-la-selva': ('El Port de la Selva', 42.3370, 3.2040, [("Platja del Port de la Selva", 'playa', 42.3362, 3.2015), ("Monestir de Sant Pere de Rodes", 'cultura', 42.3237, 3.1666)]),
    'vilajuiga':        ('Vilajuïga', 42.3250, 3.0930, [("Platja de Llançà", 'playa', 42.3712, 3.1640), ("Monestir de Sant Pere de Rodes", 'cultura', 42.3237, 3.1666)]),
    'garriguella':      ('Garriguella', 42.3420, 3.0640, [("Platja de Llançà", 'playa', 42.3712, 3.1640), ("Figueres", 'pueblo', 42.2670, 2.9610)]),
    'lescala':          ("L'Escala", 42.1250, 3.1310, [("Platja de Riells", 'playa', 42.1196, 3.1350), ("Empúries (ruïnes)", 'cultura', 42.1340, 3.1200)]),
}
COMUNES = [
    ("Hospital de Figueres", 'salud', 42.2717, 2.9650),
    ("Estació AVE Figueres-Vilafant", 'tren', 42.2660, 2.9430),
    ("Frontera francesa (La Jonquera)", 'frontera', 42.4190, 2.8740),
    ("Perpinyà / Perpignan", 'ciudad', 42.6990, 2.8950),
    ("Aeroport de Girona", 'avion', 41.9009, 2.7606),
    ("Barcelona", 'ciudad', 41.3874, 2.1686),
]
TIPOS = {
    'piso':    {'es': 'Piso', 'ca': 'Pis', 'en': 'Apartment', 'fr': 'Appartement'},
    'casa':    {'es': 'Casa', 'ca': 'Casa', 'en': 'House', 'fr': 'Maison'},
    'terreno': {'es': 'Terreno', 'ca': 'Terreny', 'en': 'Plot', 'fr': 'Terrain'},
    'local':   {'es': 'Local', 'ca': 'Local', 'en': 'Commercial premises', 'fr': 'Local commercial'},
    'amarre':  {'es': 'Amarre', 'ca': 'Amarratge', 'en': 'Mooring', 'fr': 'Anneau'},
    'garaje':  {'es': 'Garaje', 'ca': 'Garatge', 'en': 'Garage', 'fr': 'Garage'},
    'otro':    {'es': 'Inmueble', 'ca': 'Immoble', 'en': 'Property', 'fr': 'Bien'},
}
EN = {'es': 'en', 'ca': 'a', 'en': 'in', 'fr': 'à'}
# Palabra clave en la descripción (ES/CA/FR) → equipamiento traducido e icono para destacados
EQUIPAMIENTO = [
    (r'vistas? (al|a la|sobre el) mar|vista mar|vistes al mar|vue mer|sea view', 'mar', {'es': 'Vistas al mar', 'ca': 'Vistes al mar', 'en': 'Sea views', 'fr': 'Vue mer'}),
    (r'primera l[ií]nea', 'mar', {'es': 'Primera línea de mar', 'ca': 'Primera línia de mar', 'en': 'Beachfront', 'fr': 'Front de mer'}),
    (r'amarre|amarratge|amarrage|pantal[aá]n', 'mar', {'es': 'Amarre o salida al canal', 'ca': 'Amarratge o sortida al canal', 'en': 'Mooring or canal access', 'fr': 'Anneau ou accès au canal'}),
    (r'piscina|piscine', 'piscina', {'es': 'Piscina', 'ca': 'Piscina', 'en': 'Swimming pool', 'fr': 'Piscine'}),
    (r'jard[ií]n|jard[ií]', 'jardin', {'es': 'Jardín', 'ca': 'Jardí', 'en': 'Garden', 'fr': 'Jardin'}),
    (r'terraza|terrassa|terrasse|solarium|solàrium', 'sol', {'es': 'Terraza', 'ca': 'Terrassa', 'en': 'Terrace', 'fr': 'Terrasse'}),
    (r'barbacoa|barbecue', 'sol', {'es': 'Barbacoa', 'ca': 'Barbacoa', 'en': 'Barbecue', 'fr': 'Barbecue'}),
    (r'garaje|garatge|parking|aparcamiento|plaza de aparcamiento', 'casa', {'es': 'Garaje o parking', 'ca': 'Garatge o pàrquing', 'en': 'Garage or parking', 'fr': 'Garage ou parking'}),
    (r'ascensor|ascenseur', 'casa', {'es': 'Ascensor', 'ca': 'Ascensor', 'en': 'Lift', 'fr': 'Ascenseur'}),
    (r'aire acondicionado|aire condicionat|climatisation|bomba de calor', 'sol', {'es': 'Aire acondicionado', 'ca': 'Aire condicionat', 'en': 'Air conditioning', 'fr': 'Climatisation'}),
    (r'calefacci[oó]n|calefacci[oó]|chauffage|suelo radiante|terra radiant', 'casa', {'es': 'Calefacción', 'ca': 'Calefacció', 'en': 'Heating', 'fr': 'Chauffage'}),
    (r'chimenea|xemeneia|chemin[ée]e', 'casa', {'es': 'Chimenea', 'ca': 'Xemeneia', 'en': 'Fireplace', 'fr': 'Cheminée'}),
    (r'trastero|traster|cave|bodega', 'casa', {'es': 'Trastero', 'ca': 'Traster', 'en': 'Storage room', 'fr': 'Cellier'}),
    (r'amueblad|moblat|meubl', 'casa', {'es': 'Amueblado', 'ca': 'Moblat', 'en': 'Furnished', 'fr': 'Meublé'}),
    (r'reformad|reformat|r[ée]nov', 'estrella', {'es': 'Reformado', 'ca': 'Reformat', 'en': 'Renovated', 'fr': 'Rénové'}),
    (r'licencia tur[ií]stica|llic[eè]ncia tur[ií]stica|hutg|licence touristique', 'estrella', {'es': 'Licencia turística', 'ca': 'Llicència turística', 'en': 'Holiday rental licence', 'fr': 'Licence de location touristique'}),
    (r'placas? solares?|plaques solars|panneaux solaires|fotovolt', 'sol', {'es': 'Placas solares', 'ca': 'Plaques solars', 'en': 'Solar panels', 'fr': 'Panneaux solaires'}),
]


OCULTAR = ['procasa']  # nombres que no deben verse en la landing


def norm(s):
    return unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()


def haversine(a, b):
    R = 6371
    dlat, dlng = math.radians(b[0] - a[0]), math.radians(b[1] - a[1])
    h = math.sin(dlat / 2) ** 2 + math.cos(math.radians(a[0])) * math.cos(math.radians(b[0])) * math.sin(dlng / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))


def frases(texto):
    """Arregla mayúsculas al inicio de frase (el recolector a veces lo deja todo en minúsculas)."""
    t = re.sub(r'[ \s]+\n', '\n', (texto or '').replace('\r', '')).strip()
    t = re.sub(r'(^|[.!?¡¿]\s+|\n\s*)([a-záéíóúàèòïüç])', lambda m: m.group(1) + m.group(2).upper(), t)
    t = re.sub(r'([¡¿])([a-záéíóúàèòïüç])', lambda m: m.group(1) + m.group(2).upper(), t)
    for p in [v[0] for v in POBLACIONES.values()] + ['Costa Brava', 'Cap de Creus', 'Empordà', 'Figueres', 'Girona', 'Barcelona']:
        t = re.sub(r'\b' + re.escape(p.lower()) + r'\b', p, t)
    # Quita las frases que nombran a la agencia de origen (la landing va sin marca)
    for nombre in OCULTAR:
        t = re.sub(r'[^.!?\n]*\b' + re.escape(nombre) + r'\b[^.!?\n]*[.!?]?\s*', '', t, flags=re.I)
    t = re.sub(r'\n{3,}', '\n\n', t)
    # El recolector corta la descripción: termina en la última frase completa
    if t and t[-1] not in '.!?…':
        corte = max(t.rfind('. '), t.rfind('.\n'), t.rfind('! '), t.rfind('? '))
        t = t[:corte + 1] if corte > len(t) * 0.5 else t.rstrip() + '…'
    return t.replace('\n', '\n\n') if '\n\n' not in t else t


def fmt_dist(km, lang):
    if km < 1:
        m = int(round(km * 1000 / 10.0) * 10)
        return {'es': f'a {m} m', 'ca': f'a {m} m', 'en': f'{m} m', 'fr': f'à {m} m'}[lang]
    d = f'{km:.1f}'.replace('.', ',' if lang != 'en' else '.')
    return {'es': f'a {d} km', 'ca': f'a {d} km', 'en': f'{d} km', 'fr': f'à {d} km'}[lang]


def construir(it, args):
    pob_id = it.get('poblacion') or ''
    pob = POBLACIONES.get(pob_id)
    pob_nombre = it.get('poblacion_nombre') or (pob[0] if pob else pob_id.replace('-', ' ').title())
    lat, lng = it.get('lat'), it.get('lng')
    aprox = False
    if lat is None or lng is None:
        if not pob:
            sys.exit(f'{it.get("id")}: sin coordenadas y población desconocida ({pob_id})')
        lat, lng, aprox = pob[1], pob[2], True
    else:
        lat, lng = round(float(lat), 3), round(float(lng), 3)  # ~100 m: no revela el portal exacto
        aprox = True
    tipo = TIPOS.get(it.get('tipo'), TIPOS['otro'])
    desc = frases(it.get('descripcion'))
    texto_busqueda = norm(desc + ' ' + (it.get('titulo') or ''))

    entorno, playa_km = [], None
    if pob:
        entorno.append({'nombre': ("Centre d'" if norm(pob[0])[0] in 'aeiou' else 'Centre de ') + pob[0], 'tipo': 'pueblo', 'lat': pob[1], 'lng': pob[2]})
        for nombre, t, la, ln in pob[3]:
            entorno.append({'nombre': nombre, 'tipo': t, 'lat': la, 'lng': ln})
            if t == 'playa':
                playa_km = haversine((lat, lng), (la, ln))
    for nombre, t, la, ln in COMUNES:
        entorno.append({'nombre': nombre, 'tipo': t, 'lat': la, 'lng': ln})
    vistos, entorno_ok = set(), []
    for p in entorno:
        if p['nombre'] not in vistos and haversine((lat, lng), (p['lat'], p['lng'])) > 0.05:
            vistos.add(p['nombre']); entorno_ok.append(p)

    equip, iconos = [], []
    for patron, ico, txt in EQUIPAMIENTO:
        if re.search(patron, desc.lower()) or re.search(patron, texto_busqueda):
            equip.append(txt); iconos.append((ico, txt))

    m2, hab, ban, precio = it.get('m2'), it.get('habitaciones'), it.get('banos'), it.get('precio')
    destacados = []
    if playa_km is not None and playa_km < 3:
        destacados.append({'icono': 'playa', 'texto': {l: f"{'Playa' if l == 'es' else 'Platja' if l == 'ca' else 'Beach' if l == 'en' else 'Plage'} {fmt_dist(playa_km, l)}" for l in EN}})
    for ico, txt in iconos:
        if len(destacados) >= 4: break
        if txt not in [d['texto'] for d in destacados]:
            destacados.append({'icono': ico, 'texto': txt})
    if len(destacados) < 4 and m2 and precio:
        eur = f"{round(precio / m2):,}".replace(',', '.')
        destacados.append({'icono': 'estrella', 'texto': {'es': f'{eur} €/m²', 'ca': f'{eur} €/m²', 'en': f'€{eur}/m²'.replace('.', ','), 'fr': f'{eur} €/m²'.replace('.', ' ')}})

    titulo = {l: f"{tipo[l]} {EN[l]} {pob_nombre}" for l in EN}
    sub = {}
    if playa_km is not None and playa_km < 5:
        sub = {l: {'es': 'Playa', 'ca': 'Platja', 'en': 'Beach', 'fr': 'Plage'}[l] + ' ' + fmt_dist(playa_km, l) for l in EN}
    fotos = [{'src': u, 'titulo': {l: f"{titulo[l]} · {i + 1}" for l in EN}} for i, u in enumerate(it.get('fotos') or [])]

    ref = str(it.get('ref') or it.get('id'))
    data = {
        'ejemplo': False,
        'id': it['id'],
        'referencia': ref,
        'tipo': tipo,
        'titulo': titulo,
        'subtitulo': sub,
        'precio': precio,
        'moneda': 'EUR',
        'ubicacion': {'poblacion': pob_nombre, 'zona': '', 'comarca': 'Alt Empordà', 'lat': lat, 'lng': lng, 'aproximada': aprox},
        'datos': {k: v for k, v in {'superficie_construida': m2, 'dormitorios': hab, 'banos': ban}.items() if v},
        'destacados': destacados,
        'descripcion': {'es': desc},
        'caracteristicas': equip,
        'fotos': fotos,
        'video_url': '', 'tour_360_url': '',
        'entorno': entorno_ok,
        'un_dia_aqui': [],
        'marca': {'nombre': args.marca or '', 'logo': args.logo or ''},
        'agente': {'nombre': args.agente or 'Tu nombre', 'cargo': {'es': 'Asesor inmobiliario', 'ca': 'Assessor immobiliari', 'en': 'Property advisor', 'fr': 'Conseiller immobilier'},
                   'telefono': args.telefono or '', 'whatsapp': re.sub(r'\D', '', args.telefono or ''), 'email': args.email or '', 'foto': ''},
        'hipoteca': {'entrada_pct': 20, 'anos': 25, 'interes_pct': 2.9},
        'gastos_compra': {'itp_tramos': [[600000, 10], [900000, 11], [1500000, 12], [None, 13]], 'otros_pct': 1.5},
        '_origen': {'id': it.get('id'), 'fecha_captura': it.get('fecha_captura')},
    }
    if it.get('tipo') in ('terreno', 'amarre', 'garaje', 'local'):
        data['datos'] = {k: v for k, v in data['datos'].items() if k == 'superficie_construida'}
    return data


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('archivo')
    ap.add_argument('--id', action='append', help='id del inmueble (repetible)')
    ap.add_argument('--ref', action='append', help='referencia del inmueble (repetible)')
    ap.add_argument('--agente'); ap.add_argument('--telefono'); ap.add_argument('--email')
    ap.add_argument('--marca', help='nombre de marca a mostrar (por defecto, ninguna)')
    ap.add_argument('--logo', help='ruta o URL del logo (por defecto, ninguno)')
    args = ap.parse_args()

    raw = json.loads(Path(args.archivo).read_text(encoding='utf-8'))
    items = raw.get('inmuebles', raw) if isinstance(raw, dict) else raw
    if args.id or args.ref:
        items = [i for i in items if i.get('id') in (args.id or []) or str(i.get('ref')) in (args.ref or [])]
    elif isinstance(raw, dict) and len(items) > 20:
        sys.exit(f'El archivo tiene {len(items)} inmuebles: indica cuáles con --id o --ref, o exporta solo los elegidos.')
    if not items:
        sys.exit('No hay inmuebles que generar.')
    SALIDA.mkdir(exist_ok=True)
    for it in items:
        data = construir(it, args)
        nombre = re.sub(r'[^a-z0-9_-]', '', data['id'].lower())
        js = ('/* Generado por landing/generar.py a partir del buscador. Revisa y completa antes de enviar.\n'
              ' * Para traducir la descripción añade "fr", "en" o "ca" en "descripcion". */\n'
              f'window.INMUEBLE = {json.dumps(data, ensure_ascii=False, indent=2)};\n')
        (SALIDA / f'{nombre}.js').write_text(js, encoding='utf-8')
        print(f'✓ {data["titulo"]["es"]} · {data["precio"]:,} € · {len(data["fotos"])} fotos → landing/?inmueble={nombre}'.replace(',', '.'))


if __name__ == '__main__':
    main()
