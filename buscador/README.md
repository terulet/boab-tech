# Buscador de inmuebles · Alt Empordà

Herramienta para reunir en un solo sitio los inmuebles en venta (pisos, casas, chalets, terrenos, locales…) de las poblaciones de trabajo, verlos ordenados y en un mapa, y elegir los que irán a una landing para compradores.

Poblaciones configuradas: Roses, Empuriabrava, Santa Margarida, Pau, Palau-saverdera, Cadaqués, Llançà, El Port de la Selva, Vilajuïga, Garriguella y L'Escala. Se pueden añadir más desde la propia página (se geolocalizan con OpenStreetMap) o editando `poblaciones.js`.

## Qué hace

- **Listado y mapa sincronizados.** Pulsar una ficha la muestra en el mapa; pulsar un punto resalta la ficha. Los colores indican el tipo de inmueble. Sin coordenadas, el inmueble se sitúa junto al centro de su población y se marca como «ubicación aproximada».
- **Filtros:** población (pulsa un chip para activarlo o quitarlo; doble clic deja solo esa), tipo, precio, m², habitaciones, tipo de anunciante (particular, agencia, banco, subasta), estado y texto libre.
- **Orden:** más recientes, precio, superficie, población y **€/m² ascendente**, que pone arriba los posibles chollos.
- **Resumen:** número de inmuebles, precio mediano, €/m² mediano y cuántos son de particulares.
- **Particulares:** filtro propio, porque son los vendedores a los que una agencia puede ofrecer sus servicios.
- **Posibles duplicados:** se marcan los anuncios con el mismo tipo, población, precio y superficie parecidos (el mismo piso publicado en dos portales).
- **Seguimiento:** cada inmueble tiene un estado (nuevo, visto, contactado, elegido, descartado) y notas internas.
- **★ Elegir para landing** y *Exportar → Elegidos para landing (JSON)*: entrega los datos para montar la landing.
- **Importar / exportar** CSV y JSON (CSV con `;`, compatible con Excel).
- **Buscar en portales:** abre, para cada población, la búsqueda en Idealista, Fotocasa, Habitaclia, pisos.com, Milanuncios, Wallapop, los servicers bancarios (Solvia, Servihabitat, Aliseda, Altamira, Haya) y las Subastas del BOE.
- **Ejemplos ficticios** (menú Exportar) para probar la herramienta. Van marcados como *EJEMPLO FICTICIO* y se quitan con un clic.

Lo que se añade o edita en la página se guarda en el navegador (localStorage).

**Los datos recopilados no se suben a GitHub.** El recolector los guarda en `buscador/data/inmuebles.local.json`, y la dirección de la agencia en `collector/agencia.local.json`. Los dos ficheros están en `.gitignore` porque el repositorio es público. Por eso, con datos reales, el buscador se usa en local con `recolectar.py servir`.

## Cómo llenarlo de inmuebles

0. **Web de la agencia colaboradora (automático, recomendado):**
   ```bash
   python3 collector/recolectar.py agencia --url https://web-de-la-agencia   # solo la 1.ª vez
   python3 collector/recolectar.py agencia                                   # para actualizar
   python3 collector/recolectar.py servir                                    # abre el buscador
   ```
   Lee el listado completo de la web y luego la ficha de cada inmueble de las poblaciones configuradas, para sacar las coordenadas y todas las fotos. Va a 1 ficha cada 2 s y guarda las fichas ya leídas, así que la primera carga tarda unos 20 minutos y las siguientes, segundos. Los inmuebles que desaparecen de la web se marcan como retirados, y los cambios de precio quedan en un histórico.

1. **API oficial de Idealista (automático).** Pide credenciales en <https://developers.idealista.com/access-request> y ejecuta:
   ```bash
   export IDEALISTA_API_KEY=...  IDEALISTA_API_SECRET=...
   python3 collector/recolectar.py idealista            # 11 poblaciones × pisos/casas y locales
   python3 collector/recolectar.py resumen
   ```
   Gasta 1 consulta por población, tipo y página (22 consultas con la configuración por defecto) y guarda cada respuesta en `collector/cache/` para no repetirlas en el mismo mes. Detecta si el anunciante es particular, guarda las coordenadas reales y registra los cambios de precio.
2. **CSV propio:** exportaciones del CRM, de Inmovilla, de la MLS o una hoja hecha a mano con `collector/plantilla.csv`:
   ```bash
   python3 collector/recolectar.py csv mi_listado.csv --fuente "MLS"
   ```
   También se puede importar directamente desde la página con *Importar CSV/JSON*.
3. **Botón de captura (sin API, empieza ya):** *Exportar → Botón de captura* y arrastra **+ Guardar inmueble** a la barra de marcadores. Con un anuncio abierto en cualquier portal, púlsalo: se abre el buscador con el enlace, título, foto, precio, m², habitaciones, baños, población y «particular» ya rellenados. Solo lee la página que tú tienes abierta y cuando tú lo pulsas.
4. **A mano:** *Buscar en portales* → abrir el anuncio → *+ Añadir inmueble* y pegar el enlace. La fuente se detecta sola.

## Fuentes y condiciones de uso (revisión inicial, no es asesoramiento jurídico)

| Fuente | Acceso | Uso en la herramienta |
|---|---|---|
| Web de la agencia colaboradora | Catálogo público, sin robots.txt. Su aviso legal prohíbe reproducir, distribuir o transformar los contenidos sin autorización. | Solo lectura para uso interno, despacio y sin publicar nada. Para usar sus fotos o textos en una landing pública hace falta su permiso. |
| Idealista | API oficial con credenciales y cuota limitada. Sus condiciones prohíben extraer el portal con robots. | Recolector automático vía API. |
| Fotocasa, Habitaclia, Milanuncios (Adevinta) y pisos.com | Sin API pública. Las condiciones prohíben la extracción automática. | Enlaces de búsqueda y alta manual. |
| Wallapop | Sin API pública para inmuebles. | Enlaces de búsqueda y alta manual. |
| Solvia, Servihabitat, Aliseda, Altamira, Haya | Webs públicas sin API. | Enlaces de búsqueda. Algunos trabajan con agencias colaboradoras: conviene darse de alta. |
| Subastas BOE | Portal público oficial. | Enlace de búsqueda. |
| MLS / Inmovilla / CRM de la agencia | Intercambio entre agencias, con datos propios. | Importación CSV. |

Por qué no se hace scraping de los portales:

- Las condiciones de uso lo prohíben.
- En la UE, las bases de datos de anuncios están protegidas por el derecho *sui generis* (Ley de Propiedad Intelectual, art. 133 y siguientes; TJUE C‑202/12 *Innoweb*).
- Los teléfonos y nombres de particulares son datos personales (RGPD). La herramienta solo guarda el tipo de anunciante y, como mucho, el nombre comercial de la agencia. Para contactar a un particular, hazlo desde el propio portal.

## Mapa

Teselas de CARTO/OpenStreetMap (uso ligero gratuito, con atribución). Leaflet y Leaflet.markercluster van incluidos en `vendor/` (licencias BSD‑2 y MIT), así que la página no depende de CDNs.
