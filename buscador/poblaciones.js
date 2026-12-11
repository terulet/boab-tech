// Poblaciones del Alt Empordà configuradas por defecto.
// Coordenadas aproximadas del centro de cada núcleo (OpenStreetMap).
// "municipio" es el término municipal al que pertenece el núcleo, útil para
// buscar en portales que no distinguen urbanizaciones.
window.POBLACIONES = [
  { id: 'roses',             nombre: 'Roses',                municipio: 'Roses',                 lat: 42.2619, lng: 3.1767 },
  { id: 'empuriabrava',      nombre: 'Empuriabrava',         municipio: "Castelló d'Empúries",   lat: 42.2470, lng: 3.1205 },
  { id: 'santa-margarida',   nombre: 'Santa Margarida',      municipio: 'Roses',                 lat: 42.2545, lng: 3.1450 },
  { id: 'pau',               nombre: 'Pau',                  municipio: 'Pau',                   lat: 42.3160, lng: 3.1170 },
  { id: 'palau-saverdera',   nombre: 'Palau-saverdera',      municipio: 'Palau-saverdera',       lat: 42.3020, lng: 3.1580 },
  { id: 'cadaques',          nombre: 'Cadaqués',             municipio: 'Cadaqués',              lat: 42.2886, lng: 3.2777 },
  { id: 'llanca',            nombre: 'Llançà',               municipio: 'Llançà',                lat: 42.3640, lng: 3.1540 },
  { id: 'port-de-la-selva',  nombre: 'El Port de la Selva',  municipio: 'El Port de la Selva',   lat: 42.3370, lng: 3.2040 },
  { id: 'vilajuiga',         nombre: 'Vilajuïga',            municipio: 'Vilajuïga',             lat: 42.3250, lng: 3.0930 },
  { id: 'garriguella',       nombre: 'Garriguella',          municipio: 'Garriguella',           lat: 42.3420, lng: 3.0640 },
  { id: 'lescala',           nombre: "L'Escala",             municipio: "L'Escala",              lat: 42.1250, lng: 3.1310 },
];

// Fuentes donde buscar manualmente. Se abren como búsqueda en Google
// restringida a cada sitio para que el enlace no se rompa si el portal
// cambia sus URLs. Sólo se abren en el navegador del usuario: la
// herramienta no descarga nada de estos sitios.
window.FUENTES = [
  { id: 'idealista',   nombre: 'Idealista',     sitio: 'idealista.com',        grupo: 'Portales' },
  { id: 'fotocasa',    nombre: 'Fotocasa',      sitio: 'fotocasa.es',          grupo: 'Portales' },
  { id: 'habitaclia',  nombre: 'Habitaclia',    sitio: 'habitaclia.com',       grupo: 'Portales' },
  { id: 'pisoscom',    nombre: 'pisos.com',     sitio: 'pisos.com',            grupo: 'Portales' },
  { id: 'milanuncios', nombre: 'Milanuncios',   sitio: 'milanuncios.com',      grupo: 'Particulares' },
  { id: 'wallapop',    nombre: 'Wallapop',      sitio: 'es.wallapop.com',      grupo: 'Particulares' },
  { id: 'solvia',      nombre: 'Solvia',        sitio: 'solvia.es',            grupo: 'Bancos y servicers' },
  { id: 'servihabitat',nombre: 'Servihabitat',  sitio: 'servihabitat.com',     grupo: 'Bancos y servicers' },
  { id: 'aliseda',     nombre: 'Aliseda',       sitio: 'alisedainmobiliaria.com', grupo: 'Bancos y servicers' },
  { id: 'altamira',    nombre: 'Altamira',      sitio: 'altamirainmuebles.com',grupo: 'Bancos y servicers' },
  { id: 'haya',        nombre: 'Haya',          sitio: 'haya.es',              grupo: 'Bancos y servicers' },
  { id: 'boe',         nombre: 'Subastas BOE',  sitio: 'subastas.boe.es',      grupo: 'Subastas' },
];
