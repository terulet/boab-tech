// Textos: clave: español | catalán | inglés | francés | alemán | italiano | portugués
export const LENG = ['es', 'ca', 'en', 'fr', 'de', 'it', 'pt'], NOMBRE = { es: 'Español', ca: 'Català', en: 'English', fr: 'Français', de: 'Deutsch', it: 'Italiano', pt: 'Português' };
const T = `
jugar: Jugar|Jugar|Play|Jouer|Spielen|Gioca|Jogar
liga: Liga|Lliga|League|Ligue|Liga|Campio\u00adnato|Liga
pique: Pique|Pica't|Showdown|Défi|Zu zweit|Sfida|Desafio
partido: Partido rápido|Partit ràpid|Quick match|Match rapide|Schnelles Spiel|Partita rapida|Partida rápida
dia: Reto del día|Repte del dia|Daily challenge|Défi du jour|Tages\u00adaufgabe|Sfida del giorno|Desafio do dia
sinfin: Sin fin|Sense fi|Endless|Sans fin|Endlos|Senza fine|Sem fim
garaje: Garaje|Garatge|Garage|Garage|Garage|Garage|Garagem
logros: Logros|Assoliments|Trophies|Trophées|Erfolge|Trofei|Troféus
ajustes: Ajustes|Ajustos|Settings|Réglages|Optionen|Opzioni|Ajustes
volver: Volver|Tornar|Back|Retour|Zurück|Indietro|Voltar
seguir: Seguir|Continuar|Resume|Reprendre|Weiter|Riprendi|Continuar
revancha: Revancha|Revenja|Rematch|Revanche|Revanche|Rivincita|Revanche
siguiente: Siguiente|Següent|Next|Suivant|Weiter|Avanti|Próximo
menu: Menú|Menú|Menu|Menu|Menü|Menu|Menu
pausa: Pausa|Pausa|Paused|Pause|Pause|Pausa|Pausa
turbo: Turbo|Turbo|Boost|Turbo|Turbo|Turbo|Turbo
victoria: ¡Victoria!|Victòria!|Victory!|Victoire !|Sieg!|Vittoria!|Vitória!
derrota: Derrota|Derrota|Defeat|Défaite|Niederlage|Sconfitta|Derrota
gana1: Gana el azul|Guanya el blau|Blue wins|Le bleu gagne|Blau gewinnt|Vince il blu|O azul vence
gana2: Gana el rojo|Guanya el vermell|Red wins|Le rouge gagne|Rot gewinnt|Vince il rosso|O vermelho vence
ya: ¡Ya!|Ja!|Go!|Partez !|Los!|Via!|Já!
tu: Tú|Tu|You|Toi|Du|Tu|Você
robot: Robot|Robot|Bot|Robot|Bot|Robot|Robô
puntos: Puntos|Punts|Points|Points|Punkte|Punti|Pontos
record: Récord|Rècord|Best|Record|Rekord|Record|Recorde
nuevo: ¡Récord nuevo!|Rècord nou!|New best!|Nouveau record !|Neuer Rekord!|Nuovo record!|Novo recorde!
mejor: La mejor jugada|La millor jugada|Best play|La meilleure action|Beste Aktion|La giocata migliore|A melhor jogada
desguace: Desguace|Desballestament|Scrapyard|Casse|Schrottplatz|Sfasciacarrozze|Ferro-velho
hielo: Banquisa|Banquisa|Ice Floe|Banquise|Packeis|Banchisa|Banquisa
neon: Azotea Neón|Terrat Neó|Neon Rooftop|Toit Néon|Neondach|Tetto Neon|Terraço Néon
volcan: Volcán|Volcà|Volcano|Volcan|Vulkan|Vulcano|Vulcão
orbita: Órbita|Òrbita|Orbit|Orbite|Orbit|Orbita|Órbita
m_desguace: Rampas de tierra y neumáticos que rebotan|Rampes de terra i pneumàtics que reboten|Dirt ramps and bouncy tyres|Rampes de terre et pneus rebondissants|Erdrampen und federnde Reifen|Rampe di terra e gomme che rimbalzano|Rampas de terra e pneus que saltam
m_hielo: El suelo resbala y los bloques se mueven|El terra rellisca i els blocs es mouen|Slippery floor and moving blocks|Sol glissant et blocs mobiles|Glatter Boden und bewegte Blöcke|Si scivola e i blocchi si muovono|O chão escorrega e os blocos se movem
m_neon: Portales y pistas de aceleración|Portals i pistes d'acceleració|Portals and speed strips|Portails et pistes d'accélération|Portale und Turbostreifen|Portali e piste veloci|Portais e pistas de aceleração
m_volcan: Lava en las bandas y géiseres que lanzan|Lava a les bandes i guèisers que llancen|Lava on the sides and launching geysers|Lave sur les côtés et geysers|Lava am Rand und Geysire|Lava ai lati e geyser che lanciano|Lava nas laterais e gêiseres que lançam
m_orbita: Poca gravedad, dos bombas y un vórtice|Poca gravetat, dues bombes i un vòrtex|Low gravity, two bombs and a vortex|Faible gravité, deux bombes et un vortex|Wenig Schwerkraft, zwei Bomben, ein Strudel|Poca gravità, due bombe e un vortice|Pouca gravidade, duas bombas e um vórtice
duelo: Duelo|Duel|Duel|Duel|Duell|Duello|Duelo
demolicion: Demolición|Demolició|Demolition|Démolition|Abriss|Demolizione|Demolição
patata: Patata caliente|Patata calenta|Hot potato|Patate chaude|Heiße Kartoffel|Patata bollente|Batata quente
resiste: Resiste|Resisteix|Hold out|Résiste|Halte durch|Resisti|Resista
equipo: 2 contra 2|2 contra 2|2 on 2|2 contre 2|2 gegen 2|2 contro 2|2 contra 2
jefe: Jefe|Cap|Boss|Boss|Boss|Boss|Chefe
d_duelo: Mete la bomba en la puerta roja|Fica la bomba a la porta vermella|Push the bomb into the red gate|Pousse la bombe dans la porte rouge|Schieb die Bombe ins rote Tor|Spingi la bomba nella porta rossa|Empurre a bomba até o portão vermelho
d_demolicion: Derriba la fortaleza antes de que acabe el tiempo|Enderroca la fortalesa abans que s'acabi el temps|Wreck the fortress before time runs out|Détruis la forteresse avant la fin du temps|Zerstör die Festung, bevor die Zeit abläuft|Abbatti la fortezza prima che scada il tempo|Derrube a fortaleza antes do tempo acabar
d_patata: Llevas la bomba: ¡choca con otro para pasársela!|Portes la bomba: xoca amb un altre per passar-la!|You carry the bomb: ram someone to pass it!|Tu portes la bombe : percute un rival pour la passer !|Du hast die Bombe: ramme jemanden, um sie loszuwerden!|Hai la bomba: urta qualcuno per passarla!|Você está com a bomba: bata em alguém para passar!
d_resiste: Que ninguna bomba entre en tu puerta azul|Que cap bomba entri a la teva porta blava|Keep every bomb out of your blue gate|Aucune bombe dans ta porte bleue|Keine Bombe darf in dein blaues Tor|Nessuna bomba nella tua porta blu|Nenhuma bomba no seu portão azul
d_equipo: Tú y un compañero contra dos|Tu i un company contra dos|You and a teammate against two|Toi et un équipier contre deux|Du und ein Partner gegen zwei|Tu e un compagno contro due|Você e um parceiro contra dois
d_jefe: Lánzale la bomba, mejor por la espalda|Llança-li la bomba, millor per l'esquena|Hit it with the bomb, best from behind|Lance-lui la bombe, surtout dans le dos|Triff ihn mit der Bombe, am besten von hinten|Colpiscilo con la bomba, meglio alle spalle|Acerte-o com a bomba, melhor pelas costas
e_gana: Gana|Guanya|Win|Gagne|Gewinne|Vinci|Vença
e_media: Con tu base a más de la mitad|Amb la teva base a més de la meitat|With your base above half|Avec ta base à plus de la moitié|Mit mehr als halber Basis|Con la base sopra la metà|Com sua base acima da metade
e_vidas: Pierde como mucho una vida|Perd com a molt una vida|Lose one life at most|Perds une vie au maximum|Verliere höchstens ein Leben|Perdi al massimo una vita|Perca no máximo uma vida
e_rapido: Que sobren 40 segundos|Que sobrin 40 segons|With 40 seconds left|Avec 40 secondes d'avance|Mit 40 Sekunden Rest|Con 40 secondi di anticipo|Com 40 segundos de sobra
e_plenos: Mete 5 bombas en la puerta|Fica 5 bombes a la porta|Score 5 gate hits|Mets 5 bombes dans la porte|5 Bomben ins Tor|Metti 5 bombe in porta|Acerte 5 bombas no portão
e_canon: Da {n} cañonazos|Fes {n} canonades|Land {n} power shots|Fais {n} coups de canon|Schaffe {n} Kanonenschüsse|Fai {n} cannonate|Dê {n} canhonaços
e_danoMin: Llega a {n} de daño|Arriba a {n} de dany|Deal {n} damage|Atteins {n} de dégâts|Erreiche {n} Schaden|Arriva a {n} danni|Chegue a {n} de dano
e_pases: Pasa la bomba {n} veces|Passa la bomba {n} cops|Pass the bomb {n} times|Passe la bombe {n} fois|Gib die Bombe {n}-mal weiter|Passa la bomba {n} volte|Passe a bomba {n} vezes
e_vuelta: Devuelve {n} bombas a su puerta|Torna {n} bombes a la seva porta|Return {n} bombs to their gate|Renvoie {n} bombes dans leur porte|Schick {n} Bomben in ihr Tor zurück|Rimanda {n} bombe nella loro porta|Devolva {n} bombas ao portão deles
e_armas: Usa {n} armas|Fes servir {n} armes|Use {n} weapons|Utilise {n} armes|Setze {n} Waffen ein|Usa {n} armi|Use {n} armas
e_espalda: Dale {n} veces por la espalda|Toca'l {n} cops per l'esquena|Hit it from behind {n} times|Touche-le {n} fois dans le dos|Triff ihn {n}-mal von hinten|Colpiscilo {n} volte alle spalle|Acerte-o {n} vezes pelas costas
canonazo: ¡Cañonazo!|Canonada!|Power shot!|Coup de canon !|Kanonenschuss!|Cannonata!|Canhonaço!
pleno: ¡Pleno!|Ple!|Direct hit!|En plein dedans !|Volltreffer!|Centro!|Na mosca!
embestida: ¡Embestida!|Envestida!|Wrecked!|Percuté !|Gerammt!|Travolto!|Atropelo!
salvada: ¡Salvada!|Salvada!|Clutch save!|Sauvetage !|Gerettet!|Salvata!|Salvou!
espalda: ¡Por la espalda!|Per l'esquena!|From behind!|Dans le dos !|Von hinten!|Alle spalle!|Pelas costas!
mareado: ¡Está mareado!|Està marejat!|It's dizzy!|Il est sonné !|Er ist benommen!|È stordito!|Está tonto!
devuelta: ¡Devuelta!|Retornada!|Returned!|Renvoyée !|Zurück!|Rispedita!|Devolvida!
pasala: ¡Pásala!|Passa-la!|Pass it!|Passe-la !|Weg damit!|Passala!|Passe!
uf: ¡Fuera de aquí!|Fora d'aquí!|Got rid of it!|Bon débarras !|Weg ist sie!|Via di qui!|Livrou-se!
xxl: ¡Bomba gigante!|Bomba gegant!|Giant bomb!|Bombe géante !|Riesenbombe!|Bomba gigante!|Bomba gigante!
oro: ¡La siguiente decide!|La següent decideix!|Next one wins!|La prochaine décide !|Die nächste entscheidet!|La prossima decide!|A próxima decide!
meta: ¡Objetivo cumplido!|Objectiu complert!|Target reached!|Objectif atteint !|Ziel erreicht!|Obiettivo raggiunto!|Meta cumprida!
fase: Fase {n}|Fase {n}|Phase {n}|Phase {n}|Phase {n}|Fase {n}|Fase {n}
eliminado: Eliminado|Eliminat|Knocked out|Éliminé|Raus|Eliminato|Eliminado
vortice: ¡Vórtice!|Vòrtex!|Vortex!|Vortex !|Strudel!|Vortice!|Vórtice!
a_iman: Imán|Imant|Magnet|Aimant|Magnet|Calamita|Ímã
a_cohete: Cohete|Coet|Rocket|Roquette|Rakete|Razzo|Foguete
a_muro: Escudo|Escut|Shield|Bouclier|Schild|Scudo|Escudo
a_hielo: Congelar|Congelar|Freeze|Gel|Einfrieren|Congela|Congelar
a_mecha: Mecha corta|Metxa curta|Short fuse|Mèche courte|Kurze Lunte|Miccia corta|Pavio curto
a_titan: Titán|Tità|Titan|Titan|Titan|Titano|Titã
t_mueve: Arrastra el dedo para conducir|Arrossega el dit per conduir|Drag your finger to drive|Glisse le doigt pour conduire|Zieh mit dem Finger, um zu fahren|Trascina il dito per guidare|Arraste o dedo para dirigir
t_mueve_pc: Conduce con las flechas o WASD|Condueix amb les fletxes o WASD|Drive with arrows or WASD|Conduis avec les flèches ou WASD|Fahre mit Pfeiltasten oder WASD|Guida con le frecce o WASD|Dirija com as setas ou WASD
t_empuja: Empuja la bomba hasta la puerta roja|Empeny la bomba fins a la porta vermella|Push the bomb into the red gate|Pousse la bombe vers la porte rouge|Schieb die Bombe ins rote Tor|Spingi la bomba nella porta rossa|Empurre a bomba até o portão vermelho
t_turbo: Turbo justo antes de tocarla: ¡cañonazo!|Turbo just abans de tocar-la: canonada!|Boost right before you hit it: power shot!|Turbo juste avant de la toucher : coup de canon !|Turbo kurz vor dem Treffer: Kanonenschuss!|Turbo appena prima di toccarla: cannonata!|Turbo logo antes de tocá-la: canhonaço!
t_caja: Coge la caja para tener un arma|Agafa la caixa per tenir una arma|Grab the crate to get a weapon|Prends la caisse pour avoir une arme|Hol dir die Kiste für eine Waffe|Prendi la cassa per avere un'arma|Pegue a caixa para ter uma arma
t_arma: Toca el botón para usar el arma|Toca el botó per fer servir l'arma|Tap the button to use the weapon|Touche le bouton pour utiliser l'arme|Tipp auf den Knopf für die Waffe|Tocca il pulsante per usare l'arma|Toque no botão para usar a arma
p_dos: Dos en este móvil|Dos en aquest mòbil|Two on this phone|Deux sur ce téléphone|Zu zweit an diesem Handy|In due su questo telefono|Dois neste celular
p_dos2: Uno a cada lado de la pantalla|Un a cada costat de la pantalla|One on each side of the screen|Un de chaque côté de l'écran|Jeder auf einer Bildschirmseite|Uno per ogni lato dello schermo|Um de cada lado da tela
p_reta: Retar a un amigo|Reptar un amic|Challenge a friend|Défier un ami|Freund herausfordern|Sfida un amico|Desafiar um amigo
p_reta2: Juega 60 segundos y mándale tu marca|Juga 60 segons i envia-li la teva marca|Play 60 seconds and send your score|Joue 60 secondes et envoie ton score|Spiel 60 Sekunden und schick dein Ergebnis|Gioca 60 secondi e manda il punteggio|Jogue 60 segundos e mande sua marca
p_codigo: Tengo un código|Tinc un codi|I have a code|J'ai un code|Ich habe einen Code|Ho un codice|Tenho um código
p_codigo2: Juega contra el fantasma de tu amigo|Juga contra el fantasma del teu amic|Race your friend's ghost|Joue contre le fantôme de ton ami|Spiel gegen den Geist deines Freundes|Gioca contro il fantasma dell'amico|Jogue contra o fantasma do seu amigo
p_pega: Pega aquí el código|Enganxa aquí el codi|Paste the code here|Colle le code ici|Code hier einfügen|Incolla qui il codice|Cole o código aqui
p_mal: Ese código no vale. Cópialo entero.|Aquest codi no val. Copia'l sencer.|That code doesn't work. Copy all of it.|Ce code ne marche pas. Copie-le en entier.|Der Code passt nicht. Kopiere ihn ganz.|Codice non valido. Copialo tutto.|Esse código não serve. Copie inteiro.
p_manda: Mandar el reto|Enviar el repte|Send challenge|Envoyer le défi|Herausfordern|Manda la sfida|Enviar o desafio
p_copiado: Copiado. Pégaselo a tu amigo.|Copiat. Enganxa-l'hi al teu amic.|Copied. Paste it to your friend.|Copié. Colle-le à ton ami.|Kopiert. Schick es deinem Freund.|Copiato. Incollalo al tuo amico.|Copiado. Cole para o seu amigo.
p_texto: Te reto en Balón Bomba: {n} de daño en 60 segundos. ¿Lo superas? Código:|Et repto a Balón Bomba: {n} de dany en 60 segons. Ho superes? Codi:|I challenge you in Balón Bomba: {n} damage in 60 seconds. Can you beat it? Code:|Je te défie à Balón Bomba : {n} de dégâts en 60 secondes. Tu fais mieux ? Code :|Ich fordere dich in Balón Bomba heraus: {n} Schaden in 60 Sekunden. Schaffst du mehr? Code:|Ti sfido a Balón Bomba: {n} danni in 60 secondi. Fai di meglio? Codice:|Te desafio no Balón Bomba: {n} de dano em 60 segundos. Consegue superar? Código:
rival: Rival|Rival|Rival|Rival|Gegner|Rivale|Rival
dano: Daño|Dany|Damage|Dégâts|Schaden|Danni|Dano
punta: Velocidad|Velocitat|Speed|Vitesse|Tempo|Velocità|Velocidade
giro: Giro|Gir|Handling|Maniabilité|Lenkung|Manovra|Curva
masa: Fuerza|Força|Power|Force|Wucht|Forza|Força
h_canon: Sus cañonazos pegan más fuerte|Les seves canonades peguen més fort|Harder power shots|Coups de canon plus puissants|Stärkere Kanonenschüsse|Cannonate più potenti|Canhonaços mais fortes
h_recarga: El turbo se recarga antes|El turbo es recarrega abans|Boost recharges faster|Le turbo se recharge plus vite|Turbo lädt schneller|Il turbo si ricarica prima|O turbo recarrega antes
h_roca: No lo tumban las embestidas|No el tomben les envestides|Can't be knocked out by rams|Résiste aux percussions|Lässt sich nicht umrammen|Resiste agli urti|Não cai com batidas
h_turbo: El arranque del turbo es más largo|L'arrencada del turbo és més llarga|Longer boost dash|Départ turbo plus long|Längerer Turbostart|Scatto turbo più lungo|Arranque do turbo mais longo
h_pala: La bomba no se le escapa|La bomba no se li escapa|Keeps the bomb under control|Garde la bombe sous contrôle|Hält die Bombe unter Kontrolle|La bomba non le sfugge|A bomba não escapa
h_armas: Las armas le duran más|Les armes li duren més|Weapons last longer|Les armes durent plus|Waffen halten länger|Le armi durano di più|As armas duram mais
elegir: Elegir|Triar|Select|Choisir|Wählen|Scegli|Escolher
puesto: Elegido|Triat|Selected|Choisi|Gewählt|Scelto|Escolhido
faltan: Te faltan {n}|Te'n falten {n}|You need {n} more|Il te manque {n}|Dir fehlen {n}|Te ne mancano {n}|Faltam {n}
pintura: Pintura|Pintura|Paint|Peinture|Lack|Vernice|Pintura
estela: Estela|Estela|Trail|Traînée|Spur|Scia|Rastro
nivel: Rival|Rival|Rival|Rival|Gegner|Rivale|Rival
facil: Tranquilo|Tranquil|Easy|Facile|Leicht|Facile|Fácil
normal: Normal|Normal|Normal|Normal|Normal|Normale|Normal
dificil: Bestia|Bèstia|Beast|Bête|Bestie|Bestia|Fera
ronda: Ronda {n}|Ronda {n}|Round {n}|Manche {n}|Runde {n}|Turno {n}|Rodada {n}
mejora: Elige una mejora|Tria una millora|Pick an upgrade|Choisis une amélioration|Wähle ein Upgrade|Scegli un potenziamento|Escolha uma melhoria
u_punta: Más velocidad|Més velocitat|More speed|Plus de vitesse|Mehr Tempo|Più velocità|Mais velocidade
u_giro: Más giro|Més gir|Better handling|Meilleure maniabilité|Bessere Lenkung|Più manovra|Mais curva
u_masa: Más fuerza|Més força|More power|Plus de force|Mehr Wucht|Più forza|Mais força
u_rec: Turbo más rápido|Turbo més ràpid|Faster boost|Turbo plus rapide|Schnellerer Turbo|Turbo più rapido|Turbo mais rápido
u_vida: Base más dura|Base més dura|Tougher base|Base plus solide|Stärkere Basis|Base più resistente|Base mais forte
u_golpe: Bombas más dañinas|Bombes més danyines|Stronger bombs|Bombes plus fortes|Stärkere Bomben|Bombe più forti|Bombas mais fortes
u_arma: Empiezas con un arma|Comences amb una arma|Start with a weapon|Commence avec une arme|Start mit einer Waffe|Inizi con un'arma|Comece com uma arma
r_luna: Gravedad de luna|Gravetat de lluna|Moon gravity|Gravité lunaire|Mond\u00adschwerkraft|Gravità lunare|Gravidade da lua
r_xxl: Todas las bombas son gigantes|Totes les bombes són gegants|All bombs are giant|Bombes toutes géantes|Alle Bomben sind riesig|Tutte le bombe sono giganti|Todas as bombas são gigantes
r_turbo: Turbo infinito|Turbo infinit|Infinite boost|Turbo infini|Endloser Turbo|Turbo infinito|Turbo infinito
r_doble: Dos bombas a la vez|Dues bombes alhora|Two bombs at once|Deux bombes à la fois|Zwei Bomben zugleich|Due bombe insieme|Duas bombas ao mesmo tempo
r_patin: Todo resbala|Tot rellisca|Everything is slippery|Tout glisse|Alles ist glatt|Si scivola ovunque|Tudo escorrega
hecho: Hecho hoy|Fet avui|Done today|Fait aujourd'hui|Heute geschafft|Fatto oggi|Feito hoje
sonido: Sonido|So|Sound|Son|Ton|Suono|Som
musica: Música|Música|Music|Musique|Musik|Musica|Música
vibra: Vibración|Vibració|Vibration|Vibration|Vibration|Vibrazione|Vibração
temblor: Temblor de cámara|Tremolor de càmera|Camera shake|Tremblement de caméra|Kamerawackeln|Tremolio camera|Tremor da câmera
idioma: Idioma|Idioma|Language|Langue|Sprache|Lingua|Idioma
creditos: Hecho con Three.js (MIT) y la letra Barlow Condensed (OFL)|Fet amb Three.js (MIT) i la lletra Barlow Condensed (OFL)|Made with Three.js (MIT) and the Barlow Condensed font (OFL)|Fait avec Three.js (MIT) et la police Barlow Condensed (OFL)|Erstellt mit Three.js (MIT) und der Schrift Barlow Condensed (OFL)|Fatto con Three.js (MIT) e il font Barlow Condensed (OFL)|Feito com Three.js (MIT) e a fonte Barlow Condensed (OFL)
l_primera: Gana tu primer partido|Guanya el teu primer partit|Win your first match|Gagne ton premier match|Gewinne dein erstes Spiel|Vinci la prima partita|Vença sua primeira partida
l_canon: Da 25 cañonazos|Fes 25 canonades|Land 25 power shots|Fais 25 coups de canon|Schaffe 25 Kanonenschüsse|Fai 25 cannonate|Dê 25 canhonaços
l_canon2: Da 150 cañonazos|Fes 150 canonades|Land 150 power shots|Fais 150 coups de canon|Schaffe 150 Kanonenschüsse|Fai 150 cannonate|Dê 150 canhonaços
l_plenos: Mete 50 bombas en la puerta|Fica 50 bombes a la porta|Score 50 gate hits|Mets 50 bombes dans la porte|50 Bomben ins Tor|Metti 50 bombe in porta|Acerte 50 bombas no portão
l_embes: Embiste a 40 rivales|Envesteix 40 rivals|Wreck 40 rivals|Percute 40 rivaux|Ramme 40 Gegner|Travolgi 40 rivali|Atropele 40 rivais
l_salva: Haz 10 salvadas|Fes 10 salvades|Make 10 clutch saves|Fais 10 sauvetages|Schaffe 10 Rettungen|Fai 10 salvate|Faça 10 salvadas
l_jefes: Vence a los cinco jefes|Venç els cinc caps|Beat all five bosses|Bats les cinq boss|Besiege alle fünf Bosse|Batti i cinque boss|Vença os cinco chefes
l_estr: Consigue 45 estrellas|Aconsegueix 45 estrelles|Earn 45 stars|Obtiens 45 étoiles|Sammle 45 Sterne|Ottieni 45 stelle|Consiga 45 estrelas
l_todas: Consigue las 90 estrellas|Aconsegueix les 90 estrelles|Earn all 90 stars|Obtiens les 90 étoiles|Sammle alle 90 Sterne|Ottieni tutte le 90 stelle|Consiga as 90 estrelas
l_coches: Ten los seis coches|Tingues els sis cotxes|Own all six cars|Possède les six voitures|Besitze alle sechs Autos|Possiedi tutte e sei le auto|Tenha os seis carros
l_sinfin: Llega a la ronda 8 sin fin|Arriba a la ronda 8 sense fi|Reach endless round 8|Atteins la manche 8 sans fin|Erreiche Endlos-Runde 8|Arriva al turno 8 senza fine|Chegue à rodada 8 sem fim
l_combo: Encadena 6 jugadas|Encadena 6 jugades|Chain 6 plays|Enchaîne 6 actions|Verkette 6 Aktionen|Concatena 6 giocate|Encadeie 6 jogadas
l_dias: Completa 7 retos del día|Completa 7 reptes del dia|Finish 7 daily challenges|Termine 7 défis du jour|Schaffe 7 Tagesaufgaben|Completa 7 sfide del giorno|Complete 7 desafios do dia
l_pique: Juega un pique entre dos|Juga un duel entre dos|Play a two-player showdown|Joue un défi à deux|Spiel ein Duell zu zweit|Gioca una sfida in due|Jogue um desafio a dois
logro: Logro conseguido|Assoliment aconseguit|Trophy unlocked|Trophée obtenu|Erfolg erreicht|Trofeo ottenuto|Troféu conquistado
estadio_nuevo: Estadio nuevo|Estadi nou|New arena|Nouveau stade|Neue Arena|Nuovo stadio|Novo estádio
cargando: Cargando|Carregant|Loading|Chargement|Lädt|Carico|Carregando
combo: Racha|Ratxa|Combo|Série|Serie|Serie|Sequência
super: Súper|Súper|Super|Super|Super|Super|Super
lleno: ¡Súper listo!|Súper a punt!|Super ready!|Super prêt !|Super bereit!|Super pronto!|Super pronto!
ko: ¡Destrozado!|Destrossat!|Destroyed!|Détruit !|Zerstört!|Distrutto!|Destruído!
ko_yo: ¡Te han reventado!|T'han rebentat!|You blew up!|Tu as explosé !|Du bist explodiert!|Sei esploso!|Você explodiu!
t_super: ¡Botón encendido: suelta tu súper!|Botó encès: deixa anar el teu súper!|Button lit: unleash your super!|Bouton allumé : lâche ton super !|Knopf leuchtet: Super zünden!|Pulsante acceso: scatena il super!|Botão aceso: solte o seu super!
s_martillo: Martillazo|Cop de martell|Hammer Drop|Coup de marteau|Hammerschlag|Martellata|Martelada
s_tornado: Tornado|Tornado|Tornado|Tornade|Tornado|Tornado|Tornado
s_torreta: Ametralladora|Metralladora|Machine gun|Mitrailleuse|Maschinen\u00adgewehr|Mitragliatrice|Metralhadora
s_reactor: Reactor|Reactor|Afterburner|Réacteur|Nachbrenner|Reattore|Reator
s_terremoto: Terremoto|Terratrèmol|Earthquake|Séisme|Erdbeben|Terremoto|Terremoto
s_salva: Ocho misiles|Vuit míssils|Eight missiles|Huit missiles|Acht Raketen|Otto missili|Oito mísseis
z_martillo: Salta y cae como una bomba|Salta i cau com una bomba|Leaps up and lands like a bomb|Saute et retombe comme une bombe|Springt und schlägt ein wie eine Bombe|Salta e cade come una bomba|Salta e cai como uma bomba
z_tornado: Gira y lanza todo lo que toca|Gira i llança tot el que toca|Spins and flings all it touches|Tourne et projette tout|Dreht sich und schleudert alles weg|Gira e scaglia tutto|Gira e lança tudo o que toca
z_torreta: Dispara solo a la bomba y al rival|Dispara sol a la bomba i al rival|Auto-fires at bomb and rival|Tire seule sur la bombe et le rival|Schießt von allein auf Bombe und Gegner|Spara da sola a bomba e rivale|Atira sozinho na bomba e no rival
z_reactor: Vuela y deja un rastro de fuego|Vola i deixa un rastre de foc|Blasts off, leaving a fire trail|Fonce en laissant une traînée de feu|Rast los und zieht eine Feuerspur|Sfreccia e lascia una scia di fuoco|Dispara e deixa um rastro de fogo
z_terremoto: Rompe el suelo en línea recta|Trenca el terra en línia recta|Splits the ground in a line|Fend le sol en ligne droite|Reißt den Boden in einer Linie auf|Spacca il suolo in linea retta|Racha o chão em linha reta
z_salva: Misiles que persiguen al rival|Míssils que persegueixen el rival|Missiles that chase the rival|Des missiles qui traquent le rival|Raketen, die den Gegner jagen|Missili che inseguono il rivale|Mísseis que perseguem o rival
l_ko: Revienta 25 coches|Rebenta 25 cotxes|Destroy 25 cars|Détruis 25 voitures|Zerstöre 25 Autos|Distruggi 25 auto|Destrua 25 carros
l_super: Usa 30 súper|Fes servir 30 súpers|Use 30 supers|Utilise 30 supers|Zünde 30 Super|Usa 30 super|Use 30 supers
`;
export const textos = Object.fromEntries(LENG.map(l => [l, {}]));
for (const f of T.trim().split('\n')) { const i = f.indexOf(': '), k = f.slice(0, i), v = f.slice(i + 2).split('|'); if (v.length !== LENG.length) throw new Error('faltan idiomas en ' + k + ' ' + v.length); LENG.forEach((l, j) => { textos[l][k] = v[j]; }); }
