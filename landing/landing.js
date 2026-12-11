/* Landing de inmueble — plantilla rellenable.
 * Marca opcional en los datos: "marca": { "nombre": "…", "logo": "ruta.png" }. Sin marca se muestra un distintivo neutro.
 * Datos: landing/inmuebles/<id>.js (define window.INMUEBLE).
 * Uso: landing/?inmueble=<id>&lang=fr   (por defecto: ejemplo-roses, idioma del navegador)
 */
(() => {
  'use strict';

  const I18N = {
    es: {
      fotos_aviso: "Recorrido hecho solo con las fotos reales del inmueble, sin añadir nada; el movimiento de cámara es simulado.",
      ia_aviso: "Recorrido animado con IA a partir de las fotos reales del inmueble; los movimientos de cámara son recreados.",
      cine_edit: 'Elegir fotos',
      cine_hint: 'Desliza: el scroll es la cámara',
      fly_hint: 'Desliza para recorrerla', fly_end: "Ven a verla en persona",
      nav_galeria: 'Galería', nav_vivienda: 'La casa', nav_entorno: 'Entorno', nav_numeros: 'Números',
      cta_visita: 'Reservar visita', cta_visita_corto: 'Visitar', compartir: 'Compartir', precio: 'Precio',
      m2: 'm² construidos', habs: 'dormitorios', banos: 'baños', parcela: 'm² de parcela',
      enamorar_eyebrow: 'Por qué te vas a enamorar', enamorar_titulo: 'Lo que no sale en los portales',
      galeria_eyebrow: 'Galería', galeria_titulo: 'Recórrela antes de venir', ver_todas: n => `Ver las ${n} fotos`,
      video: 'Vídeo', tour: 'Visita virtual 360°', media_pendiente: 'Espacio reservado: aquí irá el vídeo y la visita virtual 360° cuando el inmueble los tenga.',
      vivienda_eyebrow: 'La vivienda', vivienda_titulo: 'Pensada para vivir hacia fuera', caracteristicas: 'Equipamiento',
      datos_clave: 'Datos clave', cert_energetico: 'Certificado energético',
      d_ref: 'Referencia', d_tipo: 'Tipo', d_construida: 'Construida', d_util: 'Útil', d_parcela: 'Parcela', d_dorm: 'Dormitorios', d_banos: 'Baños', d_plantas: 'Plantas', d_ano: 'Año', d_reforma: 'Reformada', d_orient: 'Orientación', d_parking: 'Parking', d_ibi: 'IBI anual', d_comunidad: 'Comunidad',
      entorno_eyebrow: 'Ubicación y entorno', entorno_titulo: p => `Todo lo que tienes cerca en ${p}`,
      radar_nota: 'Distancias reales en línea recta · escala logarítmica', ver_mapa: 'Abrir en Google Maps',
      ubic_aprox: 'Ubicación aproximada para proteger la privacidad del propietario. Tiempos estimados.',
      a_pie: 'a pie', en_coche: 'en coche', km_linea: 'km en línea recta',
      un_dia: p => `Un día cualquiera en ${p}`,
      numeros_eyebrow: 'Los números', numeros_titulo: 'Cuánto cuesta de verdad',
      numeros_lead: 'Cuota mensual orientativa y coste total de compra, impuestos incluidos. Mueve los controles.',
      calc_entrada: 'Entrada', calc_anos: 'Plazo', calc_interes: 'Interés', calc_cuota: 'Cuota mensual estimada',
      l_precio: 'Precio', l_entrada: 'Entrada', l_hipoteca: 'Hipoteca', l_itp: 'ITP (impuesto de transmisiones)', l_otros: 'Notaría, registro y gestoría (aprox.)', l_total: 'Necesitas aportar', l_coste: 'Coste total de compra',
      anos: 'años',
      calc_aviso: 'Estimación sin valor contractual. ITP según tramos de Catalunya para vivienda de segunda mano; consulta tu caso con un asesor.',
      contacto_eyebrow: 'Contacto', contacto_titulo: 'Ven a verla en persona', contacto_lead: 'Te enseñamos la casa cuando te venga bien, también por videollamada si estás lejos.',
      f_nombre: 'Nombre', f_telefono: 'Teléfono', f_cuando: '¿Cuándo te va bien?', f_mensaje: 'Mensaje (opcional)',
      f_privacidad: 'Acepto que se usen estos datos solo para contactarme sobre este inmueble.',
      f_enviar_wa: 'Enviar por WhatsApp', f_enviar_email: 'Enviar por email',
      cuando: ['Esta semana', 'Este fin de semana', 'La semana que viene', 'Videollamada', 'Solo quiero más información'],
      f_error: 'Rellena nombre y teléfono y acepta la casilla de privacidad.',
      msg: (d, t) => `Hola, me interesa el inmueble ${d.ref} (${t}).\nNombre: ${d.nombre}\nTeléfono: ${d.telefono}\nCuándo: ${d.cuando}${d.mensaje ? '\n' + d.mensaje : ''}`,
      copiado: 'Enlace copiado', footer_aviso: 'La información de este inmueble es orientativa y no constituye oferta contractual.',
      aviso_ejemplo: 'INMUEBLE DE EJEMPLO · datos y fotos ficticios para mostrar la plantilla',
      foto_relleno: 'Foto de ejemplo', llamar: 'Llamar', mes: '/mes',
    },
    ca: {
      fotos_aviso: "Recorregut fet només amb les fotos reals de l'immoble, sense afegir-hi res; el moviment de càmera és simulat.",
      ia_aviso: "Recorregut animat amb IA a partir de les fotos reals de l'immoble; els moviments de càmera són recreats.",
      cine_edit: 'Triar fotos',
      cine_hint: 'Llisca: el scroll és la càmera',
      fly_hint: 'Llisca per recórrer-la', fly_end: "Vine a veure-la en persona",
      nav_galeria: 'Galeria', nav_vivienda: 'La casa', nav_entorno: 'Entorn', nav_numeros: 'Números',
      cta_visita: 'Reservar visita', cta_visita_corto: 'Visitar', compartir: 'Compartir', precio: 'Preu',
      m2: 'm² construïts', habs: 'dormitoris', banos: 'banys', parcela: 'm² de parcel·la',
      enamorar_eyebrow: 'Per què te n\'enamoraràs', enamorar_titulo: 'El que no surt als portals',
      galeria_eyebrow: 'Galeria', galeria_titulo: 'Recorre-la abans de venir', ver_todas: n => `Veure les ${n} fotos`,
      video: 'Vídeo', tour: 'Visita virtual 360°', media_pendiente: 'Espai reservat: aquí hi anirà el vídeo i la visita virtual 360° quan l\'immoble els tingui.',
      vivienda_eyebrow: 'L\'habitatge', vivienda_titulo: 'Pensada per viure cap a fora', caracteristicas: 'Equipament',
      datos_clave: 'Dades clau', cert_energetico: 'Certificat energètic',
      d_ref: 'Referència', d_tipo: 'Tipus', d_construida: 'Construïda', d_util: 'Útil', d_parcela: 'Parcel·la', d_dorm: 'Dormitoris', d_banos: 'Banys', d_plantas: 'Plantes', d_ano: 'Any', d_reforma: 'Reformada', d_orient: 'Orientació', d_parking: 'Pàrquing', d_ibi: 'IBI anual', d_comunidad: 'Comunitat',
      entorno_eyebrow: 'Ubicació i entorn', entorno_titulo: p => `Tot el que tens a prop a ${p}`,
      radar_nota: 'Distàncies reals en línia recta · escala logarítmica', ver_mapa: 'Obrir a Google Maps',
      ubic_aprox: 'Ubicació aproximada per protegir la privacitat del propietari. Temps estimats.',
      a_pie: 'a peu', en_coche: 'en cotxe', km_linea: 'km en línia recta',
      un_dia: p => `Un dia qualsevol a ${p}`,
      numeros_eyebrow: 'Els números', numeros_titulo: 'Quant costa de veritat',
      numeros_lead: 'Quota mensual orientativa i cost total de compra, impostos inclosos. Mou els controls.',
      calc_entrada: 'Entrada', calc_anos: 'Termini', calc_interes: 'Interès', calc_cuota: 'Quota mensual estimada',
      l_precio: 'Preu', l_entrada: 'Entrada', l_hipoteca: 'Hipoteca', l_itp: 'ITP (impost de transmissions)', l_otros: 'Notaria, registre i gestoria (aprox.)', l_total: 'Necessites aportar', l_coste: 'Cost total de compra',
      anos: 'anys',
      calc_aviso: 'Estimació sense valor contractual. ITP segons trams de Catalunya per a habitatge de segona mà; consulta el teu cas amb un assessor.',
      contacto_eyebrow: 'Contacte', contacto_titulo: 'Vine a veure-la en persona', contacto_lead: 'T\'ensenyem la casa quan et vagi bé, també per videotrucada si ets lluny.',
      f_nombre: 'Nom', f_telefono: 'Telèfon', f_cuando: 'Quan et va bé?', f_mensaje: 'Missatge (opcional)',
      f_privacidad: 'Accepto que es facin servir aquestes dades només per contactar-me sobre aquest immoble.',
      f_enviar_wa: 'Enviar per WhatsApp', f_enviar_email: 'Enviar per correu',
      cuando: ['Aquesta setmana', 'Aquest cap de setmana', 'La setmana que ve', 'Videotrucada', 'Només vull més informació'],
      f_error: 'Omple nom i telèfon i accepta la casella de privacitat.',
      msg: (d, t) => `Hola, m'interessa l'immoble ${d.ref} (${t}).\nNom: ${d.nombre}\nTelèfon: ${d.telefono}\nQuan: ${d.cuando}${d.mensaje ? '\n' + d.mensaje : ''}`,
      copiado: 'Enllaç copiat', footer_aviso: 'La informació d\'aquest immoble és orientativa i no constitueix oferta contractual.',
      aviso_ejemplo: 'IMMOBLE D\'EXEMPLE · dades i fotos fictícies per mostrar la plantilla',
      foto_relleno: 'Foto d\'exemple', llamar: 'Trucar', mes: '/mes',
    },
    en: {
      fotos_aviso: "Tour made only from the property's real photos, with nothing added; the camera movement is simulated.",
      ia_aviso: "Tour animated with AI from the property's real photos; camera movements are recreated.",
      cine_edit: 'Choose photos',
      cine_hint: 'Scroll: you are the camera',
      fly_hint: 'Scroll to walk through it', fly_end: "Come and see it in person",
      nav_galeria: 'Gallery', nav_vivienda: 'The house', nav_entorno: 'Area', nav_numeros: 'Numbers',
      cta_visita: 'Book a viewing', cta_visita_corto: 'Visit', compartir: 'Share', precio: 'Price',
      m2: 'm² built', habs: 'bedrooms', banos: 'bathrooms', parcela: 'm² plot',
      enamorar_eyebrow: 'Why you\'ll fall in love', enamorar_titulo: 'What the listings don\'t tell you',
      galeria_eyebrow: 'Gallery', galeria_titulo: 'Walk through it before you come', ver_todas: n => `See all ${n} photos`,
      video: 'Video', tour: '360° virtual tour', media_pendiente: 'Reserved space: the video and 360° virtual tour will appear here once available.',
      vivienda_eyebrow: 'The home', vivienda_titulo: 'Designed for outdoor living', caracteristicas: 'Features',
      datos_clave: 'Key facts', cert_energetico: 'Energy certificate',
      d_ref: 'Reference', d_tipo: 'Type', d_construida: 'Built', d_util: 'Usable', d_parcela: 'Plot', d_dorm: 'Bedrooms', d_banos: 'Bathrooms', d_plantas: 'Floors', d_ano: 'Year built', d_reforma: 'Renovated', d_orient: 'Orientation', d_parking: 'Parking', d_ibi: 'Property tax (IBI)', d_comunidad: 'Community fees',
      entorno_eyebrow: 'Location & area', entorno_titulo: p => `Everything close to you in ${p}`,
      radar_nota: 'Real straight-line distances · logarithmic scale', ver_mapa: 'Open in Google Maps',
      ubic_aprox: 'Approximate location to protect the owner\'s privacy. Times are estimates.',
      a_pie: 'on foot', en_coche: 'by car', km_linea: 'km as the crow flies',
      un_dia: p => `An ordinary day in ${p}`,
      numeros_eyebrow: 'The numbers', numeros_titulo: 'What it really costs',
      numeros_lead: 'Indicative monthly payment and total purchase cost, taxes included. Move the sliders.',
      calc_entrada: 'Deposit', calc_anos: 'Term', calc_interes: 'Interest', calc_cuota: 'Estimated monthly payment',
      l_precio: 'Price', l_entrada: 'Deposit', l_hipoteca: 'Mortgage', l_itp: 'Transfer tax (ITP)', l_otros: 'Notary, registry & admin (approx.)', l_total: 'Cash you need', l_coste: 'Total purchase cost',
      anos: 'years',
      calc_aviso: 'Non-binding estimate. ITP uses Catalonia\'s resale brackets; check your own case with an advisor.',
      contacto_eyebrow: 'Contact', contacto_titulo: 'Come and see it', contacto_lead: 'We\'ll show you around whenever suits you, or by video call if you\'re far away.',
      f_nombre: 'Name', f_telefono: 'Phone', f_cuando: 'When suits you?', f_mensaje: 'Message (optional)',
      f_privacidad: 'I agree that these details may be used only to contact me about this property.',
      f_enviar_wa: 'Send via WhatsApp', f_enviar_email: 'Send by email',
      cuando: ['This week', 'This weekend', 'Next week', 'Video call', 'Just more information'],
      f_error: 'Please fill in name and phone and tick the privacy box.',
      msg: (d, t) => `Hello, I'm interested in property ${d.ref} (${t}).\nName: ${d.nombre}\nPhone: ${d.telefono}\nWhen: ${d.cuando}${d.mensaje ? '\n' + d.mensaje : ''}`,
      copiado: 'Link copied', footer_aviso: 'Property information is for guidance only and is not a contractual offer.',
      aviso_ejemplo: 'SAMPLE PROPERTY · fictitious data and photos to showcase the template',
      foto_relleno: 'Sample photo', llamar: 'Call', mes: '/month',
    },
    fr: {
      fotos_aviso: "Visite réalisée uniquement avec les photos réelles du bien, sans rien ajouter ; le mouvement de caméra est simulé.",
      ia_aviso: "Visite animée par IA à partir des photos réelles du bien ; les mouvements de caméra sont recréés.",
      cine_edit: 'Choisir les photos',
      cine_hint: 'Faites défiler : le scroll est la caméra',
      fly_hint: 'Faites défiler pour la visiter', fly_end: "Venez la découvrir en vrai",
      nav_galeria: 'Galerie', nav_vivienda: 'La maison', nav_entorno: 'Environs', nav_numeros: 'Budget',
      cta_visita: 'Réserver une visite', cta_visita_corto: 'Visiter', compartir: 'Partager', precio: 'Prix',
      m2: 'm² construits', habs: 'chambres', banos: 'salles de bains', parcela: 'm² de terrain',
      enamorar_eyebrow: 'Pourquoi vous allez l\'adorer', enamorar_titulo: 'Ce que les annonces ne disent pas',
      galeria_eyebrow: 'Galerie', galeria_titulo: 'Visitez-la avant de venir', ver_todas: n => `Voir les ${n} photos`,
      video: 'Vidéo', tour: 'Visite virtuelle 360°', media_pendiente: 'Espace réservé : la vidéo et la visite virtuelle 360° apparaîtront ici dès qu\'elles seront disponibles.',
      vivienda_eyebrow: 'Le bien', vivienda_titulo: 'Pensée pour vivre dehors', caracteristicas: 'Équipements',
      datos_clave: 'Points clés', cert_energetico: 'DPE (certificat énergétique)',
      d_ref: 'Référence', d_tipo: 'Type', d_construida: 'Construite', d_util: 'Habitable', d_parcela: 'Terrain', d_dorm: 'Chambres', d_banos: 'Salles de bains', d_plantas: 'Niveaux', d_ano: 'Année', d_reforma: 'Rénovée', d_orient: 'Exposition', d_parking: 'Parking', d_ibi: 'Taxe foncière (IBI)', d_comunidad: 'Charges',
      entorno_eyebrow: 'Situation et environs', entorno_titulo: p => `Tout ce qui est proche à ${p}`,
      radar_nota: 'Distances réelles à vol d\'oiseau · échelle logarithmique', ver_mapa: 'Ouvrir dans Google Maps',
      ubic_aprox: 'Emplacement approximatif pour protéger la vie privée du propriétaire. Temps estimés.',
      a_pie: 'à pied', en_coche: 'en voiture', km_linea: 'km à vol d\'oiseau',
      un_dia: p => `Une journée ordinaire à ${p}`,
      numeros_eyebrow: 'Le budget', numeros_titulo: 'Ce que cela coûte vraiment',
      numeros_lead: 'Mensualité indicative et coût total d\'achat, taxes comprises. Déplacez les curseurs.',
      calc_entrada: 'Apport', calc_anos: 'Durée', calc_interes: 'Taux', calc_cuota: 'Mensualité estimée',
      l_precio: 'Prix', l_entrada: 'Apport', l_hipoteca: 'Prêt', l_itp: 'Droits de mutation (ITP)', l_otros: 'Notaire, registre et gestion (env.)', l_total: 'Apport nécessaire', l_coste: 'Coût total d\'achat',
      anos: 'ans',
      calc_aviso: 'Estimation sans valeur contractuelle. ITP selon le barème catalan pour l\'ancien ; vérifiez votre cas avec un conseiller.',
      contacto_eyebrow: 'Contact', contacto_titulo: 'Venez la découvrir', contacto_lead: 'Nous vous la faisons visiter quand vous voulez, ou en visioconférence si vous êtes loin.',
      f_nombre: 'Nom', f_telefono: 'Téléphone', f_cuando: 'Quand êtes-vous disponible ?', f_mensaje: 'Message (facultatif)',
      f_privacidad: 'J\'accepte que ces données soient utilisées uniquement pour me contacter au sujet de ce bien.',
      f_enviar_wa: 'Envoyer par WhatsApp', f_enviar_email: 'Envoyer par e-mail',
      cuando: ['Cette semaine', 'Ce week-end', 'La semaine prochaine', 'Visioconférence', 'Juste plus d\'informations'],
      f_error: 'Indiquez votre nom et téléphone et cochez la case de confidentialité.',
      msg: (d, t) => `Bonjour, le bien ${d.ref} (${t}) m'intéresse.\nNom : ${d.nombre}\nTéléphone : ${d.telefono}\nQuand : ${d.cuando}${d.mensaje ? '\n' + d.mensaje : ''}`,
      copiado: 'Lien copié', footer_aviso: 'Les informations sur ce bien sont indicatives et ne constituent pas une offre contractuelle.',
      aviso_ejemplo: 'BIEN D\'EXEMPLE · données et photos fictives pour présenter le modèle',
      foto_relleno: 'Photo d\'exemple', llamar: 'Appeler', mes: '/mois',
    },
  };
  const LANGS = Object.keys(I18N);
  const LOCALE = { es: 'es-ES', ca: 'ca-ES', en: 'en-GB', fr: 'fr-FR' };

  const params = new URLSearchParams(location.search);
  const id = (params.get('inmueble') || 'ejemplo-roses').replace(/[^a-z0-9_-]/gi, '');
  const browserLang = (navigator.language || 'es').slice(0, 2);
  let lang = params.get('lang') || localStorage.getItem('landing-lang') || (LANGS.includes(browserLang) ? browserLang : 'es');
  if (!LANGS.includes(lang)) lang = 'es';

  const $ = s => document.querySelector(s);
  const el = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (html) e.innerHTML = html; return e; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tx = v => v == null ? '' : typeof v === 'string' || typeof v === 'number' ? String(v) : (v[lang] ?? v.es ?? Object.values(v)[0] ?? '');
  const T = (k, ...a) => { const v = I18N[lang][k] ?? I18N.es[k]; return typeof v === 'function' ? v(...a) : v; };
  const money = (n, dec = 0) => new Intl.NumberFormat(LOCALE[lang], { style: 'currency', currency: D.moneda || 'EUR', maximumFractionDigits: dec, minimumFractionDigits: dec }).format(n);
  const num = n => new Intl.NumberFormat(LOCALE[lang]).format(n);

  let D;

  /* ---------- Ilustraciones de relleno (cuando una foto no tiene src) ---------- */
  const SCENES = {
    atardecer: ['#2b1d3a', '#c4513a', '#f7b267', '#1f4e5f', '#efe6da'],
    mar:       ['#3f7fa6', '#8cc4dd', '#f4e3c3', '#1e5f80', '#f7f3ee'],
    interior:  ['#efe6da', '#e2d3c1', '#f9f3ea', '#b99f86', '#ffffff'],
    interior2: ['#e8ddd0', '#d6c3ad', '#fbf6ef', '#8a6f58', '#ffffff'],
    dormitorio:['#dfe6ea', '#c9d6dd', '#fbf7f2', '#7d93a0', '#ffffff'],
    jardin:    ['#86b3c9', '#cfe3e8', '#e9dfc8', '#55704a', '#f7f3ee'],
    cala:      ['#5aa0c4', '#a7d3e4', '#e9d8b4', '#17607e', '#f7f3ee'],
  };
  function sceneSVG(name, label, seed = 0) {
    const [a, b, c, d, e] = SCENES[name] || SCENES.mar;
    const inside = name.startsWith('interior') || name === 'dormitorio';
    const uid = 's' + seed + Math.random().toString(36).slice(2, 7);
    const body = inside ? `
      <rect width="1600" height="1000" fill="url(#g${uid})"/>
      <rect x="220" y="120" width="560" height="620" rx="8" fill="${b}"/>
      <rect x="250" y="150" width="500" height="560" fill="url(#w${uid})"/>
      <path d="M250 560 Q500 520 750 560 V710 H250Z" fill="${d}" opacity=".35"/>
      <rect x="860" y="120" width="440" height="620" rx="8" fill="${b}" opacity=".6"/>
      <rect x="0" y="740" width="1600" height="260" fill="${d}" opacity=".25"/>
      <rect x="${name === 'dormitorio' ? 820 : 900}" y="600" width="${name === 'dormitorio' ? 620 : 520}" height="${name === 'dormitorio' ? 180 : 140}" rx="26" fill="${e}"/>
      <rect x="${name === 'dormitorio' ? 840 : 930}" y="560" width="${name === 'dormitorio' ? 580 : 460}" height="70" rx="22" fill="${c}"/>
      <circle cx="1420" cy="300" r="70" fill="${d}" opacity=".25"/>
      <rect x="1410" y="370" width="20" height="230" fill="${d}" opacity=".35"/>
      <defs><linearGradient id="g${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${a}"/></linearGradient>
      <linearGradient id="w${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc9df"/><stop offset=".62" stop-color="#e8f2f4"/><stop offset=".63" stop-color="#3f86a8"/><stop offset="1" stop-color="#2d6f8f"/></linearGradient></defs>`
    : `
      <rect width="1600" height="1000" fill="url(#g${uid})"/>
      <circle cx="${name === 'atardecer' ? 560 : 1250}" cy="${name === 'atardecer' ? 560 : 220}" r="${name === 'atardecer' ? 110 : 70}" fill="${c}" opacity=".95"/>
      <rect y="600" width="1600" height="400" fill="${d}"/>
      <path d="M0 600 Q400 590 800 604 T1600 598 V640 H0Z" fill="#fff" opacity=".12"/>
      <path d="M0 520 C260 430 420 470 620 540 C760 590 860 600 980 600 H0Z" fill="${d}" opacity=".85"/>
      <path d="M0 1000 V700 C300 660 520 700 760 760 C980 815 1260 820 1600 780 V1000Z" fill="${e}" opacity="${name === 'jardin' ? .0 : .95}"/>
      ${name === 'jardin' ? `<rect y="640" width="1600" height="360" fill="#8fa66b"/><g fill="#55704a">${[150, 520, 900, 1320].map((x, i) => `<rect x="${x + 40}" y="${600 - i * 10}" width="22" height="170" fill="#6b5640"/><ellipse cx="${x + 50}" cy="${570 - i * 10}" rx="130" ry="90"/>`).join('')}</g>` : ''}
      ${name === 'atardecer' ? house(760, 560, .9) : ''}
      ${name === 'mar' ? `<rect x="0" y="780" width="1600" height="220" fill="#d9cbb5"/><rect x="0" y="770" width="1600" height="16" fill="#fffdf9"/>${[120, 420, 720, 1020, 1320].map(x => `<rect x="${x}" y="700" width="10" height="72" fill="#fffdf9"/>`).join('')}<rect x="0" y="700" width="1600" height="10" fill="#fffdf9"/><rect x="1080" y="820" width="380" height="24" rx="10" fill="#fff"/><rect x="1100" y="844" width="12" height="70" fill="#8a6f58"/><rect x="1430" y="844" width="12" height="70" fill="#8a6f58"/>` : ''}
      <defs><linearGradient id="g${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/></linearGradient></defs>`;
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(label)}">${body}</svg>`;
  }
  function house(x, y, k) {
    const w = (a, b, c, d) => `<rect x="${x + a * k}" y="${y + b * k}" width="${c * k}" height="${d * k}"`;
    return `${w(0, 60, 560, 200)} fill="#f4ede3"/>${w(300, -60, 340, 120)} fill="#fbf6ef"/>${w(-10, 50, 580, 14)} fill="#d9cbb5"/>${w(290, -70, 360, 14)} fill="#d9cbb5"/>
      ${w(40, 110, 120, 110)} fill="#2a2f3a"/>${w(190, 110, 90, 110)} fill="#f7b267" opacity=".85"/>${w(320, 110, 200, 110)} fill="#2a2f3a"/>${w(330, -30, 120, 70)} fill="#f7b267" opacity=".9"/>${w(480, -30, 130, 70)} fill="#2a2f3a"/>
      ${w(-120, 260, 900, 50)} fill="#efe6da"/>${w(60, 280, 620, 70)} fill="#4fb0d0"/>${w(60, 280, 620, 10)} fill="#fff" opacity=".5"/>
      <ellipse cx="${x + 760 * k}" cy="${y + 120 * k}" rx="${90 * k}" ry="${70 * k}" fill="#3e5a3a"/>${w(752, 150, 16, 120)} fill="#5b4736"/>`;
  }
  function mediaFor(f, i) {
    if (f.src) {
      const img = el('img', { src: f.src, alt: tx(f.titulo), loading: i ? 'lazy' : 'eager', referrerpolicy: 'no-referrer' });
      if (f.src_m) { img.srcset = `${f.src_m} 900w, ${f.src} 2400w`; img.sizes = '100vw'; }
      img.addEventListener('error', () => { const ph = mediaFor({ ...f, src: '' }, i); if (img.classList.contains('on')) ph.classList.add('on'); img.replaceWith(ph); }, { once: true });
      return img;
    }
    const tmp = document.createElement('div'); tmp.innerHTML = sceneSVG(f.escena || 'mar', tx(f.titulo), i);
    const svg = tmp.firstElementChild; svg.classList.add('ph'); return svg;
  }

  /* ---------- Iconos ---------- */
  const ICONS = {
    mar: '<path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 20c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><circle cx="12" cy="7" r="3"/>',
    piscina: '<path d="M2 18c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M7 14V5a2 2 0 0 1 4 0M13 14V5a2 2 0 0 1 4 0M7 9h6"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    playa: '<path d="M3 20h18M6 20c1-5 4-8 9-9M12 4a8 8 0 0 1 8 7H4a8 8 0 0 1 8-7z"/>',
    casa: '<path d="M3 11l9-7 9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
    jardin: '<path d="M12 22V12M12 12c-4 0-6-3-6-7 4 0 6 3 6 7zM12 12c4 0 6-3 6-7-4 0-6 3-6 7z"/>',
    estrella: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  };
  const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[k] || ICONS.estrella}</svg>`;
  const POI_ICON = { playa: '🏖️', pueblo: '🏘️', salud: '🏥', tren: '🚄', avion: '✈️', ciudad: '🌆', frontera: '🇫🇷', colegio: '🏫', super: '🛒', golf: '⛳', puerto: '⛵', naturaleza: '🌿' };

  /* ---------- Geo ---------- */
  const rad = d => d * Math.PI / 180;
  function haversine(a, b) {
    const R = 6371, dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function bearing(a, b) {
    const y = Math.sin(rad(b.lng - a.lng)) * Math.cos(rad(b.lat));
    const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lng - a.lng));
    return Math.atan2(y, x);
  }
  function travel(p, km) {
    if (km <= 1.6) return { min: p.minutos_pie ?? Math.max(1, Math.round(km * 1.3 / 4.8 * 60)), modo: 'a_pie' };
    const speed = km < 8 ? 38 : km < 40 ? 62 : 85;
    return { min: p.minutos_coche ?? Math.max(2, Math.round(km * 1.3 / speed * 60 / 5) * 5 || 2), modo: 'en_coche' };
  }
  const fmtMin = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;

  /* ---------- Render ---------- */
  function render() {
    document.documentElement.lang = lang;
    document.body.classList.toggle('theme-dark', D.tema === 'oscuro');
    document.querySelectorAll('[data-t]').forEach(n => {
      const v = T(n.dataset.t);
      if (D.tema === 'oscuro' && n.tagName === 'H2') { const w = v.split(' '), k = Math.max(1, Math.round(w.length / 3)); n.innerHTML = `${esc(w.slice(0, -k).join(' '))} <em>${esc(w.slice(-k).join(' '))}</em>`; }
      else n.textContent = v;
    });
    document.querySelectorAll('.langs button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));

    const u = D.ubicacion || {}, d = D.datos || {};
    const lugar = [u.zona, u.poblacion].filter(Boolean).join(', ');
    const titulo = tx(D.titulo);
    const marca = D.marca || {};
    document.title = [titulo, u.poblacion, marca.nombre].filter(Boolean).join(' · ');
    const brandHTML = marca.logo ? `<img src="${esc(marca.logo)}" alt="${esc(marca.nombre || '')}">`
      : `<span class="mark">${icon('casa')}</span><span class="mark-text">${esc(marca.nombre || [u.poblacion, u.comarca].filter(Boolean).join(' · '))}</span>`;
    $('#marca').innerHTML = brandHTML; $('#marca').setAttribute('aria-label', marca.nombre || titulo);
    $('#marca-footer').innerHTML = brandHTML;
    setMeta('description', `${titulo} · ${lugar} · ${money(D.precio)}`);
    setMeta('og:title', `${titulo} · ${money(D.precio)}`, true);

    // Aviso de ejemplo
    const banner = $('#aviso-ejemplo');
    banner.hidden = !D.ejemplo; banner.textContent = T('aviso_ejemplo');
    placeTopbar();

    // Hero
    $('#hero-eyebrow').textContent = `${tx(D.tipo)} · ${lugar} · ${u.comarca || ''}`.replace(/ · $/, '');
    if (D.tema === 'oscuro') { const w = titulo.split(' '), k = Math.max(1, Math.round(w.length / 3)); $('#hero-titulo').innerHTML = `${esc(w.slice(0, -k).join(' '))} <em>${esc(w.slice(-k).join(' '))}</em>`; }
    else $('#hero-titulo').textContent = titulo;
    $('#hero-sub').textContent = tx(D.subtitulo);
    $('#hero-precio').textContent = money(D.precio);
    const stats = [[d.superficie_construida, 'm2'], [d.dormitorios, 'habs'], [d.banos, 'banos'], [d.parcela, 'parcela']].filter(s => s[0]);
    $('#hero-stats').innerHTML = stats.map(([v, k]) => `<li><b>${num(v)}</b>${esc(T(k))}</li>`).join('');
    const hm = $('#hero-media'); hm.innerHTML = '';
    const portada = (D.portada || [0, 1, 2, 3]).map(i => (D.fotos || [])[i]).filter(Boolean);
    portada.forEach((f, i) => { const m = mediaFor(f, i); if (!i) m.classList.add('on'); hm.appendChild(m); });
    if ((D.fotos || []).slice(0, 4).some(f => !f.src)) hm.insertAdjacentHTML('beforeend', `<span class="ph-badge hero-badge">${esc(T('foto_relleno'))}</span>`);

    // Destacados
    const conFoto = (D.destacados || []).some(h => h.foto != null && (D.fotos || [])[h.foto]);
    $('#destacados').classList.toggle('photo-cards', conFoto);
    $('#destacados').innerHTML = (D.destacados || []).map((h, i) => conFoto
      ? `<figure class="highlight hl-photo reveal" style="transition-delay:${i * 90}ms" data-foto="${h.foto}"><div class="hl-media"></div><figcaption><span class="hl-n">${String(i + 1).padStart(2, '0')}</span><p>${richT(tx(h.texto))}</p>${h.detalle ? `<small>${esc(tx(h.detalle))}</small>` : ''}</figcaption></figure>`
      : `<div class="highlight reveal" style="transition-delay:${i * 90}ms"><div class="ico">${icon(h.icono)}</div><p>${esc(tx(h.texto))}</p></div>`).join('');
    if (conFoto) document.querySelectorAll('.hl-photo').forEach(n => { const f = D.fotos[+n.dataset.foto]; if (f) n.querySelector('.hl-media').appendChild(mediaFor(f, 400)); });

    // Manifiesto
    const ml = D.manifiesto || [];
    $('#manifiesto').hidden = !ml.length;
    $('#manifiesto-lineas').innerHTML = ml.map(l => `<p class="mf-line">${richT(tx(l))}</p>`).join('');

    // Momentos: fotos a pantalla completa con una frase, intercaladas entre secciones
    document.querySelectorAll('.momento').forEach(n => n.remove());
    (D.momentos || []).forEach(m => {
      const f = (D.fotos || [])[m.foto], after = document.getElementById(m.despues);
      if (!f || !after) return;
      const sec = el('section', { class: 'momento' });
      const box = el('div', { class: 'momento-media' }); box.appendChild(mediaFor(f, 500)); sec.appendChild(box);
      sec.insertAdjacentHTML('beforeend', `<div class="momento-shade"></div><div class="wrap momento-txt">${m.eyebrow ? `<p class="eyebrow light reveal">${esc(tx(m.eyebrow))}</p>` : ''}<h2 class="reveal">${richT(tx(m.texto))}</h2></div>`);
      after.after(sec);
    });

    // Banda de visita
    const cv = D.cta_visita;
    $('#cta-visita').hidden = !cv;
    if (cv) {
      const cm = $('#cta-media'); cm.innerHTML = ''; const cf = (D.fotos || [])[cv.foto]; if (cf) cm.appendChild(mediaFor(cf, 600));
      $('#cta-eyebrow').textContent = tx(cv.eyebrow || '');
      $('#cta-titulo').innerHTML = richT(tx(cv.titulo || ''));
      $('#cta-lead').textContent = tx(cv.lead || '');
      $('#cta-video').textContent = tx(cv.video || '');
      $('#cta-video').hidden = !cv.video;
      $('#cta-video').href = waLink(tx(cv.video_msg || cv.video || '').replace('{ref}', D.referencia));
      $('#cta-pasos').innerHTML = (cv.pasos || []).map((p, i) => `<li><b>${String(i + 1).padStart(2, '0')}</b><span>${esc(tx(p))}</span></li>`).join('');
    }

    // Galería
    const fotos = D.fotos || [], grid = $('#galeria-grid'); grid.innerHTML = '';
    const visibles = Math.min(fotos.length, 5);
    const orden = (D.galeria_orden || fotos.map((_, i) => i)).filter(i => fotos[i]);
    orden.slice(0, visibles).map(i => [fotos[i], i]).forEach(([f, i], k) => {
      const b = el('button', { type: 'button', class: 'g reveal', 'aria-label': tx(f.titulo) });
      b.appendChild(mediaFor(f, i));
      b.insertAdjacentHTML('beforeend', `${f.src ? '' : `<span class="ph-badge">${esc(T('foto_relleno'))}</span>`}<figcaption>${esc(tx(f.titulo))}</figcaption>`);
      if (k === visibles - 1 && fotos.length > visibles) b.insertAdjacentHTML('beforeend', `<span class="more">+${fotos.length - visibles}</span>`);
      b.addEventListener('click', () => openLB(i));
      grid.appendChild(b);
    });
    $('#btn-ver-todas').textContent = T('ver_todas', fotos.length);
    const extra = $('#media-extra'); extra.innerHTML = '';
    const embeds = [[D.video_url, 'video'], [D.tour_360_url, 'tour']].filter(e => e[0]);
    embeds.forEach(([src, k]) => extra.insertAdjacentHTML('beforeend', `<div><p class="eyebrow light">${esc(T(k))}</p><iframe src="${esc(src)}" title="${esc(T(k))}" allow="fullscreen; xr-spatial-tracking; autoplay" allowfullscreen loading="lazy"></iframe></div>`));
    if (!embeds.length && D.ejemplo) extra.innerHTML = `<p class="small-note">🎥 ${esc(T('video'))} · 🧭 ${esc(T('tour'))} — ${esc(T('media_pendiente'))}</p>`;
    extra.hidden = !extra.innerHTML;

    // Vivienda
    $('#descripcion').innerHTML = tx(D.descripcion).split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('');
    $('#caracteristicas').innerHTML = (D.caracteristicas || []).map(c => `<li>${esc(tx(c))}</li>`).join('');
    const facts = [
      ['d_ref', D.referencia], ['d_tipo', tx(D.tipo)],
      ['d_construida', d.superficie_construida && `${num(d.superficie_construida)} m²`], ['d_util', d.superficie_util && `${num(d.superficie_util)} m²`],
      ['d_parcela', d.parcela && `${num(d.parcela)} m²`], ['d_dorm', d.dormitorios], ['d_banos', d.banos], ['d_plantas', d.plantas],
      ['d_ano', d.ano_construccion], ['d_reforma', d.ano_reforma], ['d_orient', tx(d.orientacion)], ['d_parking', d.plazas_parking],
      ['d_ibi', d.ibi_anual && money(d.ibi_anual)], ['d_comunidad', d.comunidad_mensual ? money(d.comunidad_mensual) + T('mes') : d.comunidad_mensual === 0 ? '—' : ''],
    ].filter(f => f[1] !== undefined && f[1] !== null && f[1] !== '');
    $('#datos-clave').innerHTML = facts.map(([k, v]) => `<div><dt>${esc(T(k))}</dt><dd>${esc(v)}</dd></div>`).join('');
    const COLORS = { A: '#1a8f3a', B: '#4caf3d', C: '#a5c93a', D: '#f2d22e', E: '#f3a72a', F: '#ea6b24', G: '#d7262a' };
    const ce = (d.certificado_energetico || '').toUpperCase();
    $('#energia').innerHTML = Object.entries(COLORS).map(([l, c]) => `<span class="${l === ce ? 'on' : ''}" style="background:${c}${l === 'D' ? ';color:#231f20' : ''}">${l}</span>`).join('');
    $('#energia').parentElement.hidden = !ce;

    renderEntorno();
    renderCalc();
    if (D.experiencia === 'cine' && (D.recorrido || []).length) { $('#vuelo').hidden = true; FLY.ready = false; buildCine(); } else { $('#cine').hidden = true; CINE.ready = false; buildFly(); }

    // Contacto
    const a = D.agente || {};
    const ini = (a.nombre || 'P').trim().split(/\s+/).map(w => w[0].toUpperCase()).slice(0, 2).join('');
    $('#agente').innerHTML = `<div class="agent-photo">${a.foto ? `<img src="${esc(a.foto)}" alt="">` : esc(ini)}</div>
      <div><strong>${esc(a.nombre)}</strong><small>${esc(tx(a.cargo))}</small>
      <div class="agent-links">${a.telefono ? `<a href="tel:${esc(a.telefono)}">📞 ${esc(T('llamar'))}</a>` : ''}${a.whatsapp ? `<a href="${waLink('')}" target="_blank" rel="noopener">💬 WhatsApp</a>` : ''}${a.email ? `<a href="mailto:${esc(a.email)}">✉️ Email</a>` : ''}</div></div>`;
    $('#hero-whatsapp').href = waLink(T('msg', { ref: D.referencia, nombre: '', telefono: '', cuando: '' }, titulo).split('\n')[0]);
    $('#hero-whatsapp').hidden = !a.whatsapp;
    $('#f-cuando').innerHTML = T('cuando').map(c => `<option>${esc(c)}</option>`).join('');

    $('#footer-ref').textContent = `${titulo} · ${lugar} · Ref. ${D.referencia}`;
    $('#sticky-ref').textContent = `Ref. ${D.referencia}`;
    $('#sticky-precio').textContent = money(D.precio);

    observeReveal();
  }

  function setMeta(name, content, og) {
    let m = document.querySelector(og ? `meta[property="${name}"]` : `meta[name="${name}"]`);
    if (!m) { m = el('meta', og ? { property: name } : { name }); document.head.appendChild(m); }
    m.setAttribute('content', content);
  }
  function richT(v) { return esc(v || '').replace(/\*([^*]+)\*/g, '<em>$1</em>'); }
  function waLink(text) { return `https://wa.me/${(D.agente || {}).whatsapp || ''}?text=${encodeURIComponent(text)}`; }

  /* ---------- Entorno: radar ---------- */
  function renderEntorno() {
    const u = D.ubicacion || {}, home = { lat: u.lat, lng: u.lng };
    $('#entorno-titulo').textContent = T('entorno_titulo', u.poblacion || '');
    const pois = (D.entorno || []).map(p => { const km = haversine(home, p); return { ...p, km, ang: bearing(home, p), t: travel(p, km) }; }).sort((a, b) => a.km - b.km);

    $('#poi-list').innerHTML = pois.map((p, i) => `<li data-i="${i}"><span class="poi-ico">${POI_ICON[p.tipo] || '📍'}</span>
      <span><span class="poi-name">${esc(p.nombre)}</span><span class="poi-km">${p.km < 1 ? Math.round(p.km * 1000) + ' m' : p.km.toFixed(1).replace('.', LOCALE[lang].startsWith('en') ? '.' : ',') + ' ' + esc(T('km_linea'))}</span></span>
      <span class="poi-time">${fmtMin(p.t.min)}<small>${esc(T(p.t.modo))}</small></span></li>`).join('');

    // Escala logarítmica: 0.2 km → radio 40, maxKm → radio 260
    const C = 300, R0 = 40, R1 = 225, minK = 0.2, maxK = Math.max(5, ...pois.map(p => p.km)) * 1.1;
    const r = km => R0 + (Math.log(Math.max(km, minK) / minK) / Math.log(maxK / minK)) * (R1 - R0);
    const rings = [0.5, 2, 10, 50, 150].filter(k => k < maxK);
    let s = `<defs><radialGradient id="rg"><stop offset="0" stop-color="#ef572e" stop-opacity=".35"/><stop offset="1" stop-color="#ef572e" stop-opacity="0"/></radialGradient></defs>
      <rect x="-110" width="820" height="600" fill="#231f20"/>`;
    rings.forEach(k => { s += `<circle cx="${C}" cy="${C}" r="${r(k)}" fill="none" stroke="rgba(255,255,255,.13)" stroke-dasharray="3 5"/><text x="${C + 4}" y="${C - r(k) - 4}" fill="rgba(255,255,255,.38)" font-size="11" font-family="Inter,sans-serif">${k < 1 ? k * 1000 + ' m' : k + ' km'}</text>`; });
    s += `<line x1="${C}" y1="28" x2="${C}" y2="572" stroke="rgba(255,255,255,.06)"/><line x1="28" y1="${C}" x2="572" y2="${C}" stroke="rgba(255,255,255,.06)"/>
      <text x="${C}" y="20" text-anchor="middle" fill="rgba(255,255,255,.5)" font-size="12" font-weight="700" font-family="Inter,sans-serif">N</text>`;
    s += `<circle cx="${C}" cy="${C}" r="90" fill="url(#rg)"><animate attributeName="r" values="30;110;30" dur="4s" repeatCount="indefinite"/></circle>`;
    const pts = pois.map((p, i) => { const rr = r(p.km), x = C + Math.sin(p.ang) * rr, y = C - Math.cos(p.ang) * rr; return { p, i, x, y, ly: y + 4, right: x >= C }; });
    [true, false].forEach(side => {
      const g = pts.filter(q => q.right === side).sort((a, b) => a.ly - b.ly);
      for (let k = 1; k < g.length; k++) if (g[k].ly - g[k - 1].ly < 16) g[k].ly = g[k - 1].ly + 16;
    });
    pts.forEach(({ p, i, x, y, ly, right }) => {
      const label = p.nombre.length > 22 ? p.nombre.slice(0, 20) + '…' : p.nombre;
      const lx = x + (right ? 12 : -12);
      s += `<g class="radar-dot" data-i="${i}"><line x1="${C}" y1="${C}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(239,87,46,.25)"/>
        <circle class="pt" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="#ef572e" stroke="#231f20" stroke-width="3"/>
        <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${right ? 'start' : 'end'}" fill="rgba(255,255,255,.8)" font-size="13" font-family="Inter,sans-serif">${esc(label)}</text></g>`;
    });
    s += `<circle cx="${C}" cy="${C}" r="17" fill="#fff"/><path d="M${C - 8} ${C + 1}l8-7 8 7v8h-16z" fill="#ef572e"/>`;
    const svg = $('#radar'); svg.innerHTML = s; svg.setAttribute('aria-label', T('entorno_titulo', u.poblacion || ''));

    const hl = i => { document.querySelectorAll('.radar-dot, .poi-list li').forEach(n => n.classList.toggle('hl', n.dataset.i === String(i))); };
    document.querySelectorAll('.radar-dot, .poi-list li').forEach(n => { n.addEventListener('mouseenter', () => hl(n.dataset.i)); n.addEventListener('mouseleave', () => hl(-1)); n.addEventListener('click', () => hl(n.dataset.i)); });

    $('#btn-mapa').href = `https://www.google.com/maps/search/?api=1&query=${u.lat},${u.lng}`;
    $('#nota-ubicacion').textContent = u.aproximada ? T('ubic_aprox') : '';

    const dia = D.un_dia_aqui || [];
    $('#un-dia').hidden = !dia.length;
    $('#un-dia-titulo').textContent = T('un_dia', u.poblacion || '');
    $('#timeline').innerHTML = dia.map((m, i) => `<li class="reveal" style="transition-delay:${i * 80}ms"><time>${esc(m.hora)}</time><p>${esc(tx(m.texto))}</p></li>`).join('');
  }

  /* ---------- Cine: el scroll es la cámara ----------
   * Cada capítulo es una foto a pantalla completa. Al avanzar, la cámara se acerca
   * al punto de interés ("foco") y atraviesa la imagen hacia la siguiente.
   * Con ?editar=1 aparece un botón para elegir qué foto va en cada capítulo. */
  const CINE = { ready: false, p: 0, target: 0, scenes: [] };
  const rich = s => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
  const editKey = () => `landing-recorrido-${D.id}`;
  function recorrido() {
    try { const saved = JSON.parse(localStorage.getItem(editKey()) || 'null'); if (saved && params.get('editar')) return D.recorrido.map((c, i) => ({ ...c, foto: saved[i] ?? c.foto })); } catch (_) {}
    return D.recorrido;
  }
  function buildCine() {
    const sec = $('#cine'), frames = $('#cine-frames'), texts = $('#cine-texts'), idx = $('#cine-index');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    sec.hidden = false; frames.innerHTML = ''; texts.innerHTML = ''; idx.innerHTML = '';
    CINE.scenes = recorrido().map((c, i) => {
      const f = (D.fotos || [])[c.foto] || (D.fotos || [])[i] || {};
      const fr = el('div', { class: 'cine-frame' }); fr.appendChild(mediaFor(f, 200 + i));
      const [fx, fy] = c.foco || [50, 50]; fr.style.transformOrigin = `${fx}% ${fy}%`;
      frames.appendChild(fr);
      const tx_ = el('div', { class: 'cine-text' }, `<small>${String(i + 1).padStart(2, '0')} — ${esc(tx(c.etiqueta))}</small><h3 class="display">${rich(tx(c.titulo))}</h3>`);
      texts.appendChild(tx_);
      const li = el('li', {}, `<button type="button"><b>${String(i + 1).padStart(2, '0')}</b><span>${esc(tx(c.etiqueta))}</span></button>`);
      li.querySelector('button').addEventListener('click', () => {
        const run = sec.offsetHeight - innerHeight, n = CINE.scenes.length;
        scrollTo({ top: sec.offsetTop + run * ((i + 0.35) / n), behavior: 'smooth' });
      });
      idx.appendChild(li);
      return { fr, tx: tx_, li, c };
    });
    // Vídeo del recorrido (opcional): un clip por capítulo, encadenados; el scroll lo reproduce
    CINE.video = null; CINE.tiempos = (D.video_recorrido && D.video_recorrido.tiempos) || null;
    const vr = D.video_recorrido;
    if (vr && vr.src && !reduce) {
      const vsrc = innerWidth < 900 && vr.src_movil ? vr.src_movil : vr.src;
      $('#cine-ia').textContent = T(vr.aviso === 'fotos' ? 'fotos_aviso' : 'ia_aviso'); $('#cine-ia').hidden = false;
      const v = el('video', { class: 'cine-video', muted: '', playsinline: '', preload: 'auto', poster: vr.poster || '' });
      v.muted = true; v.playsInline = true;
      frames.appendChild(v);
      const loadVideo = async () => {
        try {
          const res = await fetch(vsrc); if (!res.ok) throw new Error(res.status);
          const blob = await res.blob(); v.src = URL.createObjectURL(blob);
        } catch (_) { v.src = vsrc; } // file:// u otros: carga directa
        v.addEventListener('loadedmetadata', () => { CINE.video = v; v.pause(); sec.classList.add('has-video'); }, { once: true });
      };
      loadVideo();
    }
    sec.style.height = `${CINE.scenes.length * (vr && vr.src ? 160 : 130) + 60}vh`;
    $('#cine-hint').textContent = T('cine_hint');
    $('#cine-edit').hidden = !params.get('editar');
    $('#cine-edit').textContent = T('cine_edit') || 'Elegir fotos';
    CINE.ready = true; CINE.reduce = reduce;
    tickCine(true);
  }
  function tickCine(force) {
    const sec = $('#cine'), r = sec.getBoundingClientRect(), run = sec.offsetHeight - innerHeight;
    CINE.target = Math.min(1, Math.max(0, -r.top / Math.max(1, run)));
    const now = performance.now(), dt = Math.min(100, now - (CINE.t || now)); CINE.t = now;
    CINE.p += (CINE.target - CINE.p) * (force === true ? 1 : 1 - Math.exp(-dt / 120));
    const n = CINE.scenes.length;
    let s = CINE.p * (CINE.video ? n : n - 0.15);
    // Si el vídeo trae los segundos en que empieza cada capítulo, los rótulos siguen al vídeo
    const T = CINE.tiempos;
    if (CINE.video && CINE.video.duration && T && T.length === n) {
      const t = CINE.p * CINE.video.duration; let j = 0;
      while (j < n - 1 && t >= T[j + 1]) j++;
      const end = j < n - 1 ? T[j + 1] : CINE.video.duration;
      s = j + Math.min(1, (t - T[j]) / Math.max(0.1, end - T[j]));
    }
    if (CINE.video && CINE.video.duration) {
      const want = Math.min(CINE.video.duration - 0.05, CINE.p * CINE.video.duration);
      if (Math.abs(CINE.video.currentTime - want) > 0.03 && !CINE.video.seeking) CINE.video.currentTime = want;
    }
    let active = 0;
    CINE.scenes.forEach((sc, j) => {
      const l = s - j; // 0..1 dentro del capítulo
      let o = 0, scale = 1, blur = 0, dx = 0;
      if (l >= -0.3 && l < 0) { o = (l + 0.3) / 0.3; scale = 1 + l * 0.25; }           // aparece desde dentro de la anterior
      else if (l >= 0 && l <= 0.8) { o = 1; scale = 1 + l * 0.32; dx = (j % 2 ? -1 : 1) * l * 1.5; } // la cámara avanza
      else if (l > 0.8 && l < 1.15) { const k = (l - 0.8) / 0.35; o = 1 - k; scale = 1.256 + k * 0.9; blur = k * 8; dx = (j % 2 ? -1 : 1) * (1.2 + k * 2); } // atraviesa
      if (j === 0 && l < 0) { o = 1; scale = 1; }
      if (j === n - 1 && l > 0.8) { o = 1; scale = 1 + Math.min(l, 1.2) * 0.32; blur = 0; }
      if (CINE.reduce) { scale = 1; blur = 0; dx = 0; }
      sc.fr.style.opacity = o.toFixed(3);
      sc.fr.style.visibility = o > 0.005 ? 'visible' : 'hidden';
      sc.fr.style.zIndex = String(n - j);
      sc.fr.style.transform = `translate3d(${dx.toFixed(2)}%,0,0) scale(${scale.toFixed(4)})`;
      sc.fr.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
      // Rótulo: entra desde abajo, se queda y se va hacia arriba
      let to = 0, ty = 30;
      if (l > 0.05 && l < 0.25) { to = (l - 0.05) / 0.2; ty = 30 * (1 - to); }
      else if (l >= 0.25 && l <= 0.7) { to = 1; ty = 0; }
      else if (l > 0.7 && l < 0.9) { to = 1 - (l - 0.7) / 0.2; ty = -40 * (1 - to); }
      if (j === n - 1 && l >= 0.25) { to = 1; ty = 0; }
      sc.tx.style.opacity = to.toFixed(3);
      sc.tx.style.transform = `translate3d(0,${ty.toFixed(1)}px,0)`;
      if (l >= (CINE.video ? 0.1 : -0.1)) active = j;
    });
    CINE.scenes.forEach((sc, j) => sc.li.classList.toggle('on', j === active));
    $('#cine-chapter').textContent = `${String(active + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    $('#cine-bar').style.width = (CINE.p * 100).toFixed(1) + '%';
    $('#cine-hint').style.opacity = CINE.p < 0.02 ? 1 : 0;
    $('#sticky-cta').classList.toggle('hide-fly', r.top <= 0 && r.bottom >= innerHeight);
  }
  (function loopCine() {
    if (CINE.ready) { const r = $('#cine').getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) tickCine(); }
    requestAnimationFrame(loopCine);
  })();
  // Editor: elegir la foto de cada capítulo (se guarda en este navegador y se puede copiar)
  let pickFor = 0;
  function openPicker() {
    const n = CINE.scenes.length, cur = recorrido();
    const act = CINE.scenes.findIndex(sc => sc.li.classList.contains('on')); pickFor = Math.max(0, act);
    $('#picker-title').textContent = `Capítulo ${pickFor + 1} de ${n}: ${tx(cur[pickFor].etiqueta)} — pulsa la foto que le corresponde`;
    const g = $('#picker-grid'); g.innerHTML = '';
    (D.fotos || []).forEach((f, i) => {
      const b = el('button', { type: 'button', class: cur[pickFor].foto === i ? 'on' : '' }); b.appendChild(mediaFor(f, 300 + i));
      b.insertAdjacentHTML('beforeend', `<span>${i}</span>`);
      b.addEventListener('click', () => {
        const saved = recorrido().map(c => c.foto); saved[pickFor] = i;
        localStorage.setItem(editKey(), JSON.stringify(saved));
        $('#picker').hidden = true; buildCine();
      });
      g.appendChild(b);
    });
    $('#picker').hidden = false;
  }
  $('#cine-edit').addEventListener('click', openPicker);
  $('#picker-close').addEventListener('click', () => { $('#picker').hidden = true; });
  $('#picker-copy').addEventListener('click', async () => {
    const txt = JSON.stringify(recorrido().map(c => c.foto));
    try { await navigator.clipboard.writeText(txt); toast('Copiado: ' + txt); } catch (_) { prompt('Copia esto:', txt); }
  });

  /* ---------- Vuelo 3D con scroll ----------
   * Cada foto es un plano en el espacio a distinta profundidad. El scroll de la
   * sección mueve la cámara hacia delante; la cámara se balancea hacia la foto
   * que tiene más cerca y el ratón inclina ligeramente la escena. */
  const FLY = { items: [], depth: 0, p: 0, target: 0, mx: 0, my: 0, camX: 0, camY: 0, ready: false };
  function buildFly() {
    const sec = $('#vuelo'), world = $('#fly-world');
    const fotos = (D.fotos || []).slice(0, 14);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    sec.hidden = fotos.length < 3;
    if (sec.hidden) return;
    world.innerHTML = ''; FLY.items = [];
    const W = innerWidth, H = innerHeight, mobile = W < 700;
    const cardW = mobile ? W * 0.7 : Math.min(W * 0.36, 560), cardH = cardW * 460 / 770;
    const GAP = mobile ? 640 : 720, spread = mobile ? W * 0.2 : W * 0.3;
    const textos = (D.destacados || []).map(d => tx(d.texto));
    let z = -400, k = 0;
    const add = (node, x, y, zz, ry, kind, meta = {}) => {
      node.classList.add('fly-item'); world.appendChild(node);
      FLY.items.push({ node, x, y, z: zz, ry, kind, ...meta });
    };
    // Título inicial
    const t0 = el('div', { class: 'fly-text' }, `<p>${esc(tx(D.tipo))} · ${esc((D.ubicacion || {}).poblacion || '')}</p><h3>${esc(tx(D.titulo))}</h3>`);
    add(t0, 0, -20, z, 0, 'text'); z -= GAP * 2.2;
    fotos.forEach((f, i) => {
      const side = i % 2 ? 1 : -1;
      const fig = el('figure', { class: 'fly-photo' }); fig.style.width = cardW + 'px'; fig.style.height = cardH + 'px';
      fig.appendChild(mediaFor(f, i + 100));
      const x = side * spread * (0.8 + ((i * 37) % 10) / 25), y = ((i * 53) % 7 - 3) * (mobile ? 14 : 22);
      add(fig, x, y, z, -side * (mobile ? 10 : 16), 'photo', { idx: i, w: cardW, h: cardH, titulo: tx(f.titulo) });
      z -= GAP;
      if (i % 3 === 2 && textos[k]) { z -= GAP * 0.5; add(el('div', { class: 'fly-text' }, `<h3>${esc(textos[k++])}</h3>`), 0, 0, z, 0, 'text'); z -= GAP * 1.6; }
    });
    // Tarjeta final con precio y llamada a la acción
    const end = el('div', { class: 'fly-end' }, `<small>${esc(T('precio'))}</small><strong>${esc(money(D.precio))}</strong><span>${esc(T('fly_end'))}</span><a class="btn btn-orange" href="#contacto">${esc(T('cta_visita'))}</a>`);
    end.style.pointerEvents = 'auto';
    z -= GAP * 0.8;
    add(end, 0, 0, z, 0, 'end');
    FLY.depth = -z - 160;
    // Partículas de luz para dar sensación de profundidad
    for (let i = 0; i < (mobile ? 40 : 90); i++) {
      const d = el('span', { class: 'fly-dot' });
      add(d, (Math.random() - .5) * W * 1.6, (Math.random() - .5) * H * 1.4, -Math.random() * FLY.depth - 200, 0, 'dot');
    }
    sec.classList.toggle('static', reduce);
    sec.style.height = reduce ? '' : `${Math.max(4, fotos.length * 0.7 + 2) * 100}vh`;
    $('#fly-hint').textContent = T('fly_hint');
    FLY.total = fotos.length; FLY.ready = !reduce;
    tickFly(true);
  }
  function flyProgress() {
    const sec = $('#vuelo'), r = sec.getBoundingClientRect(), run = sec.offsetHeight - innerHeight;
    return Math.min(1, Math.max(0, -r.top / Math.max(1, run)));
  }
  function tickFly(force) {
    if (!FLY.ready) return;
    FLY.target = flyProgress();
    const now = performance.now(), dt = Math.min(100, now - (FLY.t || now)); FLY.t = now;
    FLY.p += (FLY.target - FLY.p) * (force === true ? 1 : 1 - Math.exp(-dt / 140));
    const camZ = FLY.p * FLY.depth;
    // La cámara se acerca lateralmente a la foto más próxima por delante
    let near = null, best = Infinity;
    for (const it of FLY.items) if (it.kind !== 'dot') { const d = -(it.z + camZ); if (d > 150 && d < best) { best = d; near = it; } }
    const tx_ = near ? near.x * 0.28 : 0, ty_ = near ? near.y * 0.4 : 0;
    const kc = force === true ? 1 : 1 - Math.exp(-dt / 400);
    FLY.camX += (tx_ - FLY.camX) * kc; FLY.camY += (ty_ - FLY.camY) * kc;
    const W = $('#fly-world');
    W.style.transform = `rotateX(${(-FLY.my * 3).toFixed(2)}deg) rotateY(${(FLY.mx * 4).toFixed(2)}deg) translate3d(${(-FLY.camX).toFixed(1)}px, ${(-FLY.camY).toFixed(1)}px, ${camZ.toFixed(1)}px)`;
    let cap = null, textD = null, textO = 0;
    for (const it of FLY.items) if (it.kind === 'text') { const d = it.z + camZ; if (d > -1100 && d < 200) { textD = d; textO = Math.min(1, (200 - d) / 300) * Math.min(1, (d + 1100) / 500); } }
    for (const it of FLY.items) {
      const d = it.z + camZ; // < 0 delante de la cámara
      let o;
      if (d > 300) o = 0;                       // ya ha pasado
      else if (d > -60) o = (300 - d) / 360;    // desvanece al atravesarla
      else if (d < -5200) o = 0;                // demasiado lejos (niebla)
      else if (d < -3200) o = (d + 5200) / 2000;
      else o = 1;
      if (it.kind === 'dot') o *= 0.7;
      if (textD !== null && (it.kind === 'photo' || it.kind === 'end') && d < textD) o *= 1 - textO * 0.92; // despeja lo que queda detrás del texto
      if (it.kind === 'text') o = d > -1100 && d < 200 ? Math.min(1, (200 - d) / 300) * Math.min(1, (d + 1100) / 500) : 0;
      it.node.style.opacity = o.toFixed(3);
      it.node.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      const w = it.w || it.node.offsetWidth, h = it.h || it.node.offsetHeight;
      it.node.style.transform = `translate3d(${(it.x - w / 2).toFixed(1)}px, ${(it.y - h / 2).toFixed(1)}px, ${it.z}px) rotateY(${it.ry}deg)`;
      if (it.kind === 'photo' && d < -100 && d > -1400 && (!cap || d > cap.d)) cap = { it, d };
    }
    if (cap) { $('#fly-count').textContent = `${String(cap.it.idx + 1).padStart(2, '0')} / ${String(FLY.total).padStart(2, '0')}`; $('#fly-caption').textContent = cap.it.titulo; }
    $('#fly-bar').style.width = (FLY.p * 100).toFixed(1) + '%';
    $('#fly-hint').style.opacity = FLY.p < 0.03 ? .75 : 0;
    const r = $('#vuelo').getBoundingClientRect();
    $('#sticky-cta').classList.toggle('hide-fly', r.top <= 0 && r.bottom >= innerHeight);
  }
  (function loop() {
    if (FLY.ready) { const r = $('#vuelo').getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) tickFly(); }
    requestAnimationFrame(loop);
  })();
  addEventListener('pointermove', e => { FLY.mx = e.clientX / innerWidth - .5; FLY.my = e.clientY / innerHeight - .5; }, { passive: true });
  let flyResize; addEventListener('resize', () => { clearTimeout(flyResize); flyResize = setTimeout(() => { if (D && !$('#vuelo').hidden) buildFly(); }, 250); });

  /* ---------- Calculadora ---------- */
  const calcState = {};
  function itp(precio) {
    const tramos = (D.gastos_compra || {}).itp_tramos || [[600000, 10], [900000, 11], [1500000, 12], [null, 13]];
    let prev = 0, total = 0;
    for (const [hasta, pct] of tramos) {
      const tope = hasta == null ? Infinity : hasta;
      if (precio > prev) total += (Math.min(precio, tope) - prev) * pct / 100;
      prev = tope;
    }
    return total;
  }
  function renderCalc() {
    const h = D.hipoteca || {};
    calcState.entrada ??= h.entrada_pct ?? 20; calcState.anos ??= h.anos ?? 25; calcState.interes ??= h.interes_pct ?? 3;
    $('#in-entrada').value = calcState.entrada; $('#in-anos').value = calcState.anos; $('#in-interes').value = calcState.interes;
    updateCalc();
  }
  function updateCalc() {
    const P = D.precio, e = +calcState.entrada, n = +calcState.anos, i = +calcState.interes;
    const entrada = P * e / 100, prestamo = P - entrada, r = i / 100 / 12, m = n * 12;
    const cuota = r ? prestamo * r / (1 - Math.pow(1 + r, -m)) : prestamo / m;
    const imp = itp(P), otros = P * ((D.gastos_compra || {}).otros_pct ?? 1.5) / 100;
    $('#out-entrada').textContent = `${e}%`; $('#out-anos').textContent = `${n} ${T('anos')}`; $('#out-interes').textContent = `${i.toFixed(1)}%`;
    $('#cuota').innerHTML = `${money(cuota)}<small style="font-size:.35em;opacity:.7"> ${esc(T('mes'))}</small>`;
    const lines = [['l_precio', P], ['l_hipoteca', prestamo], ['l_entrada', entrada], ['l_itp', imp], ['l_otros', otros], ['l_total', entrada + imp + otros, 'total'], ['l_coste', P + imp + otros]];
    $('#calc-lines').innerHTML = lines.map(([k, v, c]) => `<div class="${c || ''}"><dt>${esc(T(k))}</dt><dd>${money(v)}</dd></div>`).join('');
  }
  ['entrada', 'anos', 'interes'].forEach(k => $('#in-' + k).addEventListener('input', ev => { calcState[k] = ev.target.value; updateCalc(); }));

  /* ---------- Visor de fotos ---------- */
  let lbIndex = 0;
  function openLB(i) { lbIndex = i; $('#lightbox').hidden = false; document.body.style.overflow = 'hidden'; showLB(); }
  function closeLB() { $('#lightbox').hidden = true; document.body.style.overflow = ''; }
  function showLB() {
    const f = D.fotos[lbIndex], box = $('#lb-media'); box.innerHTML = ''; box.appendChild(mediaFor(f, lbIndex));
    $('#lb-caption').textContent = `${lbIndex + 1} / ${D.fotos.length} · ${tx(f.titulo)}${f.src ? '' : ' · ' + T('foto_relleno')}`;
  }
  const step = d => { lbIndex = (lbIndex + d + D.fotos.length) % D.fotos.length; showLB(); };
  $('.lb-close').addEventListener('click', closeLB);
  $('.lb-prev').addEventListener('click', () => step(-1));
  $('.lb-next').addEventListener('click', () => step(1));
  $('#lightbox').addEventListener('click', e => { if (e.target.id === 'lightbox') closeLB(); });
  document.addEventListener('keydown', e => { if ($('#lightbox').hidden) return; if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  let tx0 = null;
  $('#lightbox').addEventListener('touchstart', e => { tx0 = e.touches[0].clientX; }, { passive: true });
  $('#lightbox').addEventListener('touchend', e => { if (tx0 == null) return; const dx = e.changedTouches[0].clientX - tx0; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); tx0 = null; });
  $('#btn-ver-todas').addEventListener('click', () => openLB(0));

  /* ---------- Formulario ---------- */
  $('#form-contacto').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, via = (e.submitter || {}).dataset?.via || 'whatsapp';
    const datos = { ref: D.referencia, nombre: f.nombre.value.trim(), telefono: f.telefono.value.trim(), cuando: f.cuando.value, mensaje: f.mensaje.value.trim() };
    const err = $('#form-error');
    if (!datos.nombre || !datos.telefono || !f.privacidad.checked) { err.textContent = T('f_error'); err.hidden = false; return; }
    err.hidden = true;
    const texto = T('msg', datos, tx(D.titulo));
    const a = D.agente || {};
    const url = via === 'email' ? `mailto:${a.email}?subject=${encodeURIComponent(`Ref. ${D.referencia} · ${tx(D.titulo)}`)}&body=${encodeURIComponent(texto)}` : waLink(texto);
    window.open(url, '_blank', 'noopener');
  });

  /* ---------- Compartir ---------- */
  $('#btn-compartir').addEventListener('click', async () => {
    const data = { title: document.title, url: location.href };
    try { if (navigator.share) return await navigator.share(data); await navigator.clipboard.writeText(location.href); toast(T('copiado')); } catch (_) { /* cancelado */ }
  });
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2200); }

  /* ---------- Idioma ---------- */
  document.querySelectorAll('.langs button').forEach(b => b.addEventListener('click', () => {
    lang = b.dataset.lang; localStorage.setItem('landing-lang', lang);
    const p = new URLSearchParams(location.search); p.set('lang', lang); history.replaceState(null, '', '?' + p);
    render();
  }));

  /* ---------- Efectos ---------- */
  let io;
  function observeReveal() {
    if (!('IntersectionObserver' in window)) { document.querySelectorAll('.reveal').forEach(n => n.classList.add('in')); return; }
    io ??= new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .12 });
    document.querySelectorAll('.reveal:not(.in)').forEach(n => io.observe(n));
  }
  function placeTopbar() {
    const b = $('#aviso-ejemplo'), off = b.hidden ? 0 : Math.max(0, b.offsetHeight - scrollY);
    $('#topbar').style.top = off + 'px';
  }
  addEventListener('resize', placeTopbar);
  addEventListener('scroll', () => {
    const y = scrollY, h = innerHeight;
    placeTopbar();
    $('#topbar').classList.toggle('solid', y > 60);
    $('#sticky-cta').classList.toggle('show', y > h * .8 && y < document.body.scrollHeight - h * 1.6);
  }, { passive: true });
  setInterval(() => {
    const items = [...document.querySelectorAll('#hero-media > *')]; if (items.length < 2) return;
    const cur = items.findIndex(n => n.classList.contains('on'));
    items[cur].classList.remove('on'); items[(cur + 1) % items.length].classList.add('on');
  }, 6500);

  /* ---------- Carga de datos ---------- */
  function start(data) {
    D = data;
    if (!D || !D.precio) { document.body.innerHTML = '<p style="padding:40px;font-family:sans-serif">No se han encontrado los datos del inmueble.</p>'; return; }
    render();
  }
  if (window.INMUEBLE) start(window.INMUEBLE);
  else {
    const s = document.createElement('script');
    s.src = `inmuebles/${id}.js`;
    s.onload = () => start(window.INMUEBLE);
    s.onerror = () => start(null);
    document.head.appendChild(s);
  }
})();
