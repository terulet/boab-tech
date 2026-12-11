/*
 * INMUEBLE DE EJEMPLO — DATOS FICTICIOS
 * Este archivo sirve de modelo. Para un inmueble real, copia este archivo,
 * cámbiale el nombre (p. ej. inmuebles/ref-1234.js), pon "ejemplo": false
 * y rellena los campos. La landing se abre con: landing/?inmueble=ref-1234
 * Los textos pueden ser un string o un objeto { es, ca, en, fr }.
 */
window.INMUEBLE = {
  "ejemplo": true,
  "id": "ejemplo-roses",
  "referencia": "EJ-0001",
  "tipo": { "es": "Casa", "ca": "Casa", "en": "House", "fr": "Maison" },
  "operacion": "venta",
  "titulo": {
    "es": "Casa mediterránea con vistas al mar",
    "ca": "Casa mediterrània amb vistes al mar",
    "en": "Mediterranean house with sea views",
    "fr": "Maison méditerranéenne avec vue mer"
  },
  "subtitulo": {
    "es": "A cinco minutos andando de la cala de Canyelles",
    "ca": "A cinc minuts a peu de la cala de Canyelles",
    "en": "A five-minute walk from Canyelles cove",
    "fr": "À cinq minutes à pied de la crique de Canyelles"
  },
  "precio": 685000,
  "moneda": "EUR",
  "ubicacion": {
    "poblacion": "Roses",
    "zona": "Canyelles",
    "comarca": "Alt Empordà",
    "lat": 42.2508,
    "lng": 3.1905,
    "aproximada": true
  },
  "datos": {
    "superficie_construida": 210,
    "superficie_util": 184,
    "parcela": 620,
    "dormitorios": 4,
    "banos": 3,
    "plantas": 2,
    "ano_construccion": 2004,
    "ano_reforma": 2021,
    "orientacion": { "es": "Sur", "ca": "Sud", "en": "South", "fr": "Sud" },
    "plazas_parking": 2,
    "certificado_energetico": "D",
    "consumo_kwh_m2": 118,
    "ibi_anual": 1450,
    "comunidad_mensual": 0
  },
  "destacados": [
    { "icono": "mar",   "texto": { "es": "Vistas abiertas a la bahía de Roses", "ca": "Vistes obertes a la badia de Roses", "en": "Open views over the Bay of Roses", "fr": "Vue dégagée sur la baie de Roses" } },
    { "icono": "piscina", "texto": { "es": "Piscina de agua salada de 9 × 4 m", "ca": "Piscina d'aigua salada de 9 × 4 m", "en": "9 × 4 m saltwater pool", "fr": "Piscine à l'eau salée de 9 × 4 m" } },
    { "icono": "sol",   "texto": { "es": "Orientación sur: sol todo el año", "ca": "Orientació sud: sol tot l'any", "en": "South-facing: sun all year round", "fr": "Orientée sud : soleil toute l'année" } },
    { "icono": "playa", "texto": { "es": "Cala a 450 m, a pie", "ca": "Cala a 450 m, a peu", "en": "Cove 450 m away, on foot", "fr": "Crique à 450 m, à pied" } }
  ],
  "descripcion": {
    "es": "Imagina despertarte con la luz entrando por el ventanal del dormitorio principal y el Mediterráneo al fondo. Esta casa, reformada en 2021, se reparte en dos plantas pensadas para vivir hacia fuera: un salón de doble altura que se abre a una terraza de 60 m², una cocina con isla que mira al jardín y una piscina de agua salada rodeada de olivos.\n\nArriba, cuatro dormitorios luminosos, tres de ellos con salida a terraza, y el principal con vestidor y baño en suite. Abajo, una bodega y un estudio que puede ser despacho o habitación de invitados.\n\nEstás a cinco minutos a pie de la cala de Canyelles y a diez en coche del centro de Roses, con el Parc Natural del Cap de Creus a la vuelta de la esquina.",
    "fr": "Imaginez-vous réveillé par la lumière qui entre par la baie vitrée de la chambre principale, la Méditerranée en toile de fond. Rénovée en 2021, cette maison s'organise sur deux niveaux pensés pour vivre dehors : un séjour double hauteur ouvert sur une terrasse de 60 m², une cuisine avec îlot face au jardin et une piscine à l'eau salée entourée d'oliviers.\n\nÀ l'étage, quatre chambres lumineuses, dont trois avec accès terrasse, et une suite parentale avec dressing et salle de bains. Au rez-de-chaussée, une cave et un studio idéal comme bureau ou chambre d'amis.\n\nVous êtes à cinq minutes à pied de la crique de Canyelles et à dix minutes en voiture du centre de Roses, avec le Parc naturel du Cap de Creus tout proche.",
    "en": "Picture waking up to light pouring through the master bedroom window, with the Mediterranean beyond. Renovated in 2021, this house spreads over two floors designed for outdoor living: a double-height lounge opening onto a 60 m² terrace, a kitchen with island overlooking the garden, and a saltwater pool framed by olive trees.\n\nUpstairs, four bright bedrooms, three opening onto terraces, and a master suite with walk-in wardrobe and en-suite bathroom. Downstairs, a wine cellar and a studio that works as an office or guest room.\n\nYou're a five-minute walk from Canyelles cove and ten minutes' drive from Roses town centre, with Cap de Creus Natural Park right next door."
  },
  "caracteristicas": [
    { "es": "Piscina de agua salada", "ca": "Piscina d'aigua salada", "en": "Saltwater pool", "fr": "Piscine à l'eau salée" },
    { "es": "Terraza de 60 m²", "ca": "Terrassa de 60 m²", "en": "60 m² terrace", "fr": "Terrasse de 60 m²" },
    { "es": "Aire acondicionado por conductos", "ca": "Aire condicionat per conductes", "en": "Ducted air conditioning", "fr": "Climatisation gainable" },
    { "es": "Suelo radiante", "ca": "Terra radiant", "en": "Underfloor heating", "fr": "Plancher chauffant" },
    { "es": "Cocina con isla equipada", "ca": "Cuina amb illa equipada", "en": "Fitted kitchen with island", "fr": "Cuisine équipée avec îlot" },
    { "es": "Placas solares", "ca": "Plaques solars", "en": "Solar panels", "fr": "Panneaux solaires" },
    { "es": "Garaje para 2 coches", "ca": "Garatge per a 2 cotxes", "en": "Garage for 2 cars", "fr": "Garage pour 2 voitures" },
    { "es": "Bodega", "ca": "Celler", "en": "Wine cellar", "fr": "Cave" },
    { "es": "Jardín con olivos y riego automático", "ca": "Jardí amb oliveres i reg automàtic", "en": "Garden with olive trees and irrigation", "fr": "Jardin avec oliviers et arrosage automatique" },
    { "es": "Barbacoa de obra", "ca": "Barbacoa d'obra", "en": "Built-in barbecue", "fr": "Barbecue maçonné" }
  ],
  /* Fotos: pon la URL o ruta de cada foto en "src". Sin "src" se muestra una ilustración de relleno. */
  "fotos": [
    { "src": "", "titulo": { "es": "Fachada y piscina al atardecer", "ca": "Façana i piscina al capvespre", "en": "Façade and pool at sunset", "fr": "Façade et piscine au coucher du soleil" }, "escena": "atardecer" },
    { "src": "", "titulo": { "es": "Vistas a la bahía desde la terraza", "ca": "Vistes a la badia des de la terrassa", "en": "Bay views from the terrace", "fr": "Vue sur la baie depuis la terrasse" }, "escena": "mar" },
    { "src": "", "titulo": { "es": "Salón de doble altura", "ca": "Saló de doble alçada", "en": "Double-height lounge", "fr": "Séjour double hauteur" }, "escena": "interior" },
    { "src": "", "titulo": { "es": "Cocina con isla", "ca": "Cuina amb illa", "en": "Kitchen with island", "fr": "Cuisine avec îlot" }, "escena": "interior2" },
    { "src": "", "titulo": { "es": "Dormitorio principal", "ca": "Dormitori principal", "en": "Master bedroom", "fr": "Chambre principale" }, "escena": "dormitorio" },
    { "src": "", "titulo": { "es": "Jardín con olivos", "ca": "Jardí amb oliveres", "en": "Olive garden", "fr": "Jardin d'oliviers" }, "escena": "jardin" },
    { "src": "", "titulo": { "es": "Cala de Canyelles, a 450 m", "ca": "Cala de Canyelles, a 450 m", "en": "Canyelles cove, 450 m away", "fr": "Crique de Canyelles, à 450 m" }, "escena": "cala" }
  ],
  /* Opcionales: URL de vídeo (YouTube/Vimeo embed) o de visita virtual 360 (Matterport, Kuula…) */
  "video_url": "",
  "tour_360_url": "",
  "entorno": [
    { "nombre": "Cala de Canyelles Petites", "tipo": "playa",  "lat": 42.2479, "lng": 3.1935 },
    { "nombre": "Platja de l'Almadrava",     "tipo": "playa",  "lat": 42.2445, "lng": 3.2045 },
    { "nombre": "Centre de Roses",           "tipo": "pueblo", "lat": 42.2633, "lng": 3.1757 },
    { "nombre": "Empuriabrava",              "tipo": "pueblo", "lat": 42.2470, "lng": 3.1200 },
    { "nombre": "Cadaqués",                  "tipo": "pueblo", "lat": 42.2888, "lng": 3.2779 },
    { "nombre": "Hospital de Figueres",      "tipo": "salud",  "lat": 42.2717, "lng": 2.9650 },
    { "nombre": "Estació AVE Figueres-Vilafant", "tipo": "tren", "lat": 42.2660, "lng": 2.9430 },
    { "nombre": "Frontera francesa (La Jonquera)", "tipo": "frontera", "lat": 42.4190, "lng": 2.8740 },
    { "nombre": "Aeroport de Girona",        "tipo": "avion",  "lat": 41.9009, "lng": 2.7606 },
    { "nombre": "Barcelona",                 "tipo": "ciudad", "lat": 41.3874, "lng": 2.1686, "minutos_coche": 105 }
  ],
  "un_dia_aqui": [
    { "hora": "08:00", "texto": { "es": "Baño en la cala antes de que llegue nadie", "ca": "Bany a la cala abans que arribi ningú", "en": "A swim in the cove before anyone else arrives", "fr": "Une baignade dans la crique avant tout le monde" } },
    { "hora": "10:30", "texto": { "es": "Café y mercado en el centro de Roses", "ca": "Cafè i mercat al centre de Roses", "en": "Coffee and market in Roses town", "fr": "Café et marché au centre de Roses" } },
    { "hora": "14:00", "texto": { "es": "Comida en la terraza, con la bahía de fondo", "ca": "Dinar a la terrassa, amb la badia de fons", "en": "Lunch on the terrace, overlooking the bay", "fr": "Déjeuner en terrasse, face à la baie" } },
    { "hora": "17:00", "texto": { "es": "Ruta a pie por el Cap de Creus", "ca": "Ruta a peu pel Cap de Creus", "en": "A hike along Cap de Creus", "fr": "Randonnée au Cap de Creus" } },
    { "hora": "20:30", "texto": { "es": "Atardecer junto a la piscina", "ca": "Posta de sol al costat de la piscina", "en": "Sunset by the pool", "fr": "Coucher de soleil au bord de la piscine" } }
  ],
  /* Marca opcional: { "nombre": "Mi agencia", "logo": "ruta/al/logo.png" }. Vacío = distintivo neutro. */
  "marca": { "nombre": "", "logo": "" },
  "agente": {
    "nombre": "Agente de ejemplo",
    "cargo": { "es": "Asesor inmobiliario", "ca": "Assessor immobiliari", "en": "Property advisor", "fr": "Conseiller immobilier" },
    "telefono": "+34600000000",
    "whatsapp": "34600000000",
    "email": "info@example.com",
    "foto": ""
  },
  /* Parámetros de la calculadora (estimación; revisar con la normativa vigente) */
  "hipoteca": { "entrada_pct": 20, "anos": 25, "interes_pct": 2.9 },
  "gastos_compra": {
    "itp_tramos": [ [600000, 10], [900000, 11], [1500000, 12], [null, 13] ],
    "otros_pct": 1.5
  }
};
