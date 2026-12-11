#!/usr/bin/env python3
"""Recolector de inmuebles en venta para el buscador de Procasa.

Llena buscador/data/inmuebles.json, que el buscador web lee al abrirse.

Fuentes soportadas (sólo vías permitidas, sin scraping):

  idealista  API oficial de Idealista (https://developers.idealista.com).
             Necesita credenciales propias: IDEALISTA_API_KEY e IDEALISTA_API_SECRET.
             La cuota gratuita es pequeña (del orden de 100 peticiones al mes),
             así que el script cachea cada respuesta en collector/cache/ y
             gasta una petición por población, tipo y página.

  csv        Importa un CSV (o JSON) propio: exportaciones de tu CRM, de
             Inmovilla, de la MLS, o un listado hecho a mano con la
             plantilla collector/plantilla.csv.

Ejemplos:
  python3 collector/recolectar.py idealista                  # todas las poblaciones
  python3 collector/recolectar.py idealista --poblaciones roses,cadaques --tipos homes,premises
  python3 collector/recolectar.py csv mis_inmuebles.csv
  python3 collector/recolectar.py resumen

Sólo usa la biblioteca estándar de Python 3.9+.
"""
from __future__ import annotations

import argparse
import base64
import csv
import datetime as dt
import hashlib
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "buscador" / "data" / "inmuebles.json"
CACHE = Path(__file__).resolve().parent / "cache"

# Mismas poblaciones que buscador/poblaciones.js
POBLACIONES = {
    "roses":            ("Roses", 42.2619, 3.1767),
    "empuriabrava":     ("Empuriabrava", 42.2470, 3.1205),
    "santa-margarida":  ("Santa Margarida", 42.2545, 3.1450),
    "pau":              ("Pau", 42.3160, 3.1170),
    "palau-saverdera":  ("Palau-saverdera", 42.3020, 3.1580),
    "cadaques":         ("Cadaqués", 42.2886, 3.2777),
    "llanca":           ("Llançà", 42.3640, 3.1540),
    "port-de-la-selva": ("El Port de la Selva", 42.3370, 3.2040),
    "vilajuiga":        ("Vilajuïga", 42.3250, 3.0930),
    "garriguella":      ("Garriguella", 42.3420, 3.0640),
    "lescala":          ("L'Escala", 42.1250, 3.1310),
}


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", str(s or "")).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def poblacion_id(nombre: str) -> str:
    n = norm(nombre)
    for pid, (nom, *_ ) in POBLACIONES.items():
        if norm(nom) == n or pid == n.replace(" ", "-"):
            return pid
    for pid, (nom, *_ ) in POBLACIONES.items():
        if norm(nom) in n or (n and n in norm(nom)):
            return pid
    return nombre or ""


def cerca(lat, lng, max_km=3.0):
    """Población configurada más cercana a unas coordenadas."""
    if lat is None or lng is None:
        return None
    best, dist = None, 1e9
    for pid, (_, plat, plng) in POBLACIONES.items():
        d = ((lat - plat) * 111) ** 2 + ((lng - plng) * 82) ** 2
        if d < dist:
            best, dist = pid, d
    return best if dist ** 0.5 <= max_km else None


# --------------------------------------------------------------------------
# Almacén
# --------------------------------------------------------------------------
def cargar() -> dict:
    if SALIDA.exists():
        data = json.loads(SALIDA.read_text("utf-8"))
        return {it["id"]: it for it in data.get("inmuebles", [])}
    return {}


def guardar(items: dict, fuente: str) -> None:
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    lista = sorted(items.values(), key=lambda i: (i.get("poblacion", ""), i.get("precio") or 0))
    data = {
        "generado": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
        "ultima_fuente": fuente,
        "total": len(lista),
        "inmuebles": lista,
    }
    SALIDA.write_text(json.dumps(data, ensure_ascii=False, indent=1), "utf-8")
    print(f"Guardados {len(lista)} inmuebles en {SALIDA.relative_to(RAIZ)}")


def fusionar(items: dict, nuevos: list[dict]) -> tuple[int, int]:
    añadidos = actualizados = 0
    for it in nuevos:
        prev = items.get(it["id"])
        if prev:
            actualizados += 1
            # conserva la primera fecha de captura y el histórico de precio
            it["fecha_captura"] = prev.get("fecha_captura", it["fecha_captura"])
            hist = prev.get("historial_precio", [])
            if prev.get("precio") and it.get("precio") and prev["precio"] != it["precio"]:
                hist = hist + [{"fecha": dt.date.today().isoformat(), "precio": prev["precio"]}]
            if hist:
                it["historial_precio"] = hist
        else:
            añadidos += 1
        items[it["id"]] = it
    return añadidos, actualizados


# --------------------------------------------------------------------------
# Idealista (API oficial)
# --------------------------------------------------------------------------
IDEALISTA_TOKEN = "https://api.idealista.com/oauth/token"
IDEALISTA_SEARCH = "https://api.idealista.com/3.5/es/search"
TIPO_IDEALISTA = {"homes": "piso", "premises": "local", "offices": "local", "garages": "garaje", "lands": "terreno"}
TIPOLOGIA = {
    "flat": "piso", "apartment": "piso", "studio": "piso", "penthouse": "atico", "duplex": "atico",
    "chalet": "chalet", "independantHouse": "chalet", "independentHouse": "chalet",
    "semidetachedHouse": "adosado", "terracedHouse": "adosado", "countryHouse": "casa",
    "house": "casa", "villa": "chalet",
}


def idealista_token() -> str:
    key, secret = os.environ.get("IDEALISTA_API_KEY"), os.environ.get("IDEALISTA_API_SECRET")
    if not key or not secret:
        sys.exit("Faltan IDEALISTA_API_KEY e IDEALISTA_API_SECRET. Solicítalas en https://developers.idealista.com/access-request")
    auth = base64.b64encode(f"{key}:{secret}".encode()).decode()
    req = urllib.request.Request(
        IDEALISTA_TOKEN,
        data=urllib.parse.urlencode({"grant_type": "client_credentials", "scope": "read"}).encode(),
        headers={"Authorization": f"Basic {auth}", "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"},
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)["access_token"]


def idealista_pagina(token_fn, params: dict, refrescar: bool) -> dict:
    clave = hashlib.sha1(json.dumps(params, sort_keys=True).encode()).hexdigest()[:16]
    f = CACHE / f"idealista-{dt.date.today():%Y-%m}-{clave}.json"
    if f.exists() and not refrescar:
        return json.loads(f.read_text("utf-8"))
    req = urllib.request.Request(
        IDEALISTA_SEARCH,
        data=urllib.parse.urlencode(params).encode(),
        headers={"Authorization": f"Bearer {token_fn()}", "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"},
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            data = json.load(r)
    except urllib.error.HTTPError as e:
        cuerpo = e.read().decode(errors="replace")[:300]
        raise SystemExit(f"Idealista respondió {e.code}: {cuerpo}")
    CACHE.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps(data, ensure_ascii=False), "utf-8")
    time.sleep(1.1)  # la API limita a 1 petición por segundo
    return data


def idealista_a_inmueble(e: dict, tipo_busqueda: str, pid: str) -> dict:
    det = e.get("detailedType") or {}
    tipo = TIPOLOGIA.get(det.get("subTypology") or "") or TIPOLOGIA.get(det.get("typology") or "") \
        or TIPOLOGIA.get(e.get("propertyType") or "") or TIPO_IDEALISTA.get(tipo_busqueda, "otro")
    contacto = e.get("contactInfo") or {}
    user_type = (contacto.get("userType") or "").lower()
    lat, lng = e.get("latitude"), e.get("longitude")
    titulo = (e.get("suggestedTexts") or {}).get("title") or f"{tipo.capitalize()} en {e.get('municipality', '')}"
    return {
        "id": f"idealista-{e.get('propertyCode')}",
        "ref": e.get("propertyCode"),
        "fuente": "Idealista",
        "url": e.get("url"),
        "titulo": titulo,
        "tipo": tipo,
        "poblacion": cerca(lat, lng) or poblacion_id(e.get("municipality", "")) or pid,
        "direccion": ", ".join(x for x in [e.get("address"), e.get("district")] if x),
        "precio": e.get("price"),
        "m2": e.get("size"),
        "habitaciones": e.get("rooms"),
        "banos": e.get("bathrooms"),
        "lat": lat,
        "lng": lng,
        "fotos": [e["thumbnail"]] if e.get("thumbnail") else [],
        "descripcion": (e.get("description") or "")[:600],
        "tipo_anunciante": "particular" if user_type == "private" else ("agencia" if user_type else ""),
        "anunciante": contacto.get("commercialName") or "",
        "obra_nueva": bool(e.get("newDevelopment")),
        "fecha_captura": dt.date.today().isoformat(),
    }


def cmd_idealista(a) -> None:
    pids = [p.strip() for p in a.poblaciones.split(",")] if a.poblaciones else list(POBLACIONES)
    for p in pids:
        if p not in POBLACIONES:
            sys.exit(f"Población desconocida: {p}. Opciones: {', '.join(POBLACIONES)}")
    tipos = [t.strip() for t in a.tipos.split(",")]
    tok: list[str] = []
    token_fn = lambda: tok[0] if tok else (tok.append(idealista_token()) or tok[0])  # noqa: E731

    items = cargar()
    nuevos, peticiones = [], 0
    for pid in pids:
        nombre, lat, lng = POBLACIONES[pid]
        for tipo in tipos:
            for pagina in range(1, a.max_paginas + 1):
                params = {
                    "country": "es", "operation": "sale", "propertyType": tipo, "locale": "es",
                    "center": f"{lat},{lng}", "distance": a.radio, "maxItems": 50, "numPage": pagina,
                    "order": "publicationDate", "sort": "desc",
                }
                data = idealista_pagina(token_fn, params, a.refrescar)
                peticiones += 1
                lista = data.get("elementList", [])
                nuevos += [idealista_a_inmueble(e, tipo, pid) for e in lista]
                print(f"  {nombre:<20} {tipo:<9} pág. {pagina}: {len(lista)} anuncios (total {data.get('total', '?')})")
                if pagina >= (data.get("totalPages") or 1):
                    break
    añadidos, actualizados = fusionar(items, nuevos)
    print(f"Idealista: {añadidos} nuevos, {actualizados} actualizados, {peticiones} consultas (las repetidas este mes salen de la caché).")
    guardar(items, "idealista")


# --------------------------------------------------------------------------
# CSV / JSON propio
# --------------------------------------------------------------------------
ALIAS = {
    "titulo": ["titulo", "title", "nombre"], "url": ["url", "enlace", "link"],
    "precio": ["precio", "price", "pvp"], "m2": ["m2", "superficie", "size", "metros"],
    "m2_parcela": ["m2_parcela", "parcela", "plot"], "habitaciones": ["habitaciones", "dormitorios", "rooms", "hab"],
    "banos": ["banos", "bathrooms"], "poblacion": ["poblacion", "municipio", "localidad", "town", "city"],
    "tipo": ["tipo", "type", "tipologia"], "direccion": ["direccion", "address", "zona"],
    "lat": ["lat", "latitud", "latitude"], "lng": ["lng", "lon", "longitud", "longitude"],
    "tipo_anunciante": ["tipo_anunciante", "anunciante_tipo"], "anunciante": ["anunciante", "agencia", "vendedor"],
    "fuente": ["fuente", "portal", "source"], "fotos": ["fotos", "foto", "imagen", "images"],
    "descripcion": ["descripcion", "description"], "ref": ["ref", "referencia"], "notas": ["notas", "notes"],
    "fecha_publicacion": ["fecha_publicacion", "publicado"],
}


def numero(v):
    if v in (None, ""):
        return None
    if isinstance(v, (int, float)):
        return v
    s = re.sub(r"[^\d,.\-]", "", str(v))
    s = re.sub(r"\.(?=\d{3}(\D|$))", "", s).replace(",", ".")
    try:
        f = float(s)
        return int(f) if f.is_integer() else f
    except ValueError:
        return None


def coord(v):
    try:
        return float(str(v).replace(",", ".")) if v not in (None, "") else None
    except ValueError:
        return None


def cmd_csv(a) -> None:
    ruta = Path(a.fichero)
    texto = ruta.read_text("utf-8-sig")
    if ruta.suffix.lower() == ".json":
        j = json.loads(texto)
        filas = j if isinstance(j, list) else j.get("inmuebles", [])
    else:
        dialecto = csv.Sniffer().sniff(texto.splitlines()[0], delimiters=";,\t")
        filas = list(csv.DictReader(texto.splitlines(), dialect=dialecto))
    items = cargar()
    nuevos = []
    for f in filas:
        f = {norm(k).replace(" ", "_"): v for k, v in f.items() if k}
        r = {campo: next((f[al] for al in alias if f.get(al) not in (None, "")), None) for campo, alias in ALIAS.items()}
        if not (r["titulo"] or r["url"]):
            continue
        fotos = r["fotos"] if isinstance(r["fotos"], list) else [x.strip() for x in re.split(r"[|\n]", r["fotos"] or "") if x.strip()]
        ident = "u" + hashlib.sha1((r["url"] or f"{r['titulo']}|{r['precio']}|{r['poblacion']}").encode()).hexdigest()[:12]
        nuevos.append({
            **{k: v for k, v in r.items() if v not in (None, "")},
            "id": f.get("id") or ident,
            "precio": numero(r["precio"]), "m2": numero(r["m2"]), "m2_parcela": numero(r["m2_parcela"]),
            "habitaciones": numero(r["habitaciones"]), "banos": numero(r["banos"]),
            "lat": coord(r["lat"]), "lng": coord(r["lng"]),
            "poblacion": poblacion_id(r["poblacion"] or ""),
            "fuente": r["fuente"] or a.fuente,
            "fotos": fotos,
            "fecha_captura": dt.date.today().isoformat(),
        })
    añadidos, actualizados = fusionar(items, nuevos)
    print(f"{ruta.name}: {añadidos} nuevos, {actualizados} actualizados.")
    guardar(items, f"csv:{ruta.name}")


def cmd_resumen(_a) -> None:
    items = list(cargar().values())
    if not items:
        print("No hay inmuebles todavía.")
        return
    por = {}
    for it in items:
        por.setdefault(it.get("poblacion") or "?", []).append(it)
    print(f"{'Población':<20}{'Nº':>5}{'Mediana €':>14}{'€/m²':>8}{'Particul.':>11}")
    for pid, lst in sorted(por.items(), key=lambda kv: -len(kv[1])):
        precios = sorted(i["precio"] for i in lst if i.get("precio"))
        m2 = sorted(i["precio"] / i["m2"] for i in lst if i.get("precio") and i.get("m2"))
        med = precios[len(precios) // 2] if precios else 0
        mm2 = m2[len(m2) // 2] if m2 else 0
        parts = sum(1 for i in lst if i.get("tipo_anunciante") == "particular")
        nombre = POBLACIONES.get(pid, (pid,))[0]
        print(f"{nombre:<20}{len(lst):>5}{med:>14,.0f}{mm2:>8,.0f}{parts:>11}")


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    i = sub.add_parser("idealista", help="Descarga anuncios con la API oficial de Idealista")
    i.add_argument("--poblaciones", help="ids separados por comas (por defecto todas)")
    i.add_argument("--tipos", default="homes,premises", help="homes, premises, offices, garages… (por defecto homes,premises)")
    i.add_argument("--radio", type=int, default=2500, help="radio en metros alrededor de cada población")
    i.add_argument("--max-paginas", type=int, default=1, help="páginas de 50 anuncios por población y tipo")
    i.add_argument("--refrescar", action="store_true", help="ignora la caché de este mes")
    i.set_defaults(fn=cmd_idealista)
    c = sub.add_parser("csv", help="Importa un CSV o JSON propio")
    c.add_argument("fichero")
    c.add_argument("--fuente", default="Manual", help="nombre de la fuente si el fichero no lo indica")
    c.set_defaults(fn=cmd_csv)
    r = sub.add_parser("resumen", help="Resumen por población")
    r.set_defaults(fn=cmd_resumen)
    a = p.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
