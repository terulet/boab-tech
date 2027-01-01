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
d_duelo: Bomba a la puerta roja. Si explota en tu lado, el daño es tuyo|Bomba a la porta vermella. Si explota al teu costat, el dany és teu|Bomb into the red gate. If it blows on your side, you take the hit|Bombe dans la porte rouge. Si elle explose chez toi, c'est toi qui prends|Bombe ins rote Tor. Knallt sie auf deiner Seite, trifft es dich|Bomba nella porta rossa. Se esplode dalla tua parte, il danno è tuo|Bomba no portão vermelho. Se explodir do seu lado, o dano é seu
d_demolicion: Derriba la fortaleza: el cañonazo perfecto hace casi el triple|Enderroca la fortalesa: la canonada perfecta fa gairebé el triple|Wreck the fortress: a perfect shot does almost triple damage|Détruis la forteresse : le tir parfait fait presque le triple|Zerstör die Festung: ein perfekter Schuss zählt fast dreifach|Abbatti la fortezza: il tiro perfetto vale quasi il triplo|Derrube a fortaleza: o chute perfeito vale quase o triplo
d_patata: Llevas la bomba: ¡choca con otro para pasársela!|Portes la bomba: xoca amb un altre per passar-la!|You carry the bomb: ram someone to pass it!|Tu portes la bombe : percute un rival pour la passer !|Du hast die Bombe: ramme jemanden, um sie loszuwerden!|Hai la bomba: urta qualcuno per passarla!|Você está com a bomba: bata em alguém para passar!
d_patata2: ¡Huye de la bomba! El círculo se cierra|Fuig de la bomba! El cercle es tanca|Run from the bomb! The circle is closing|Fuis la bombe ! Le cercle se referme|Weg von der Bombe! Der Kreis wird enger|Scappa dalla bomba! Il cerchio si stringe|Fuja da bomba! O círculo está fechando
c_patata: Pásala chocando antes de que te explote|Passa-la xocant abans que t'exploti|Ram someone to pass it before it blows|Passe-la en percutant avant qu'elle explose|Gib sie per Rammstoß weiter, bevor sie knallt|Passala speronando prima che esploda|Passe a bomba batendo antes que exploda
d_resiste: Que ninguna bomba entre en tu puerta azul|Que cap bomba entri a la teva porta blava|Keep every bomb out of your blue gate|Aucune bombe dans ta porte bleue|Keine Bombe darf in dein blaues Tor|Nessuna bomba nella tua porta blu|Nenhuma bomba no seu portão azul
d_equipo: Tú y un compañero contra dos|Tu i un company contra dos|You and a teammate against two|Toi et un équipier contre deux|Du und ein Partner gegen zwei|Tu e un compagno contro due|Você e um parceiro contra dois
d_jefe: Lánzale la bomba, mejor por la espalda|Llança-li la bomba, millor per l'esquena|Hit it with the bomb, best from behind|Lance-lui la bombe, surtout dans le dos|Triff ihn mit der Bombe, am besten von hinten|Colpiscilo con la bomba, meglio alle spalle|Acerte-o com a bomba, melhor pelas costas
e_gana: Gana|Guanya|Win|Gagne|Gewinne|Vinci|Vença
e_media: Con tu base a más de la mitad|Amb la teva base a més de la meitat|With your base above half|Avec ta base à plus de la moitié|Mit mehr als halber Basis|Con la base sopra la metà|Com sua base acima da metade
e_cuarto: Con tu base a más de un cuarto|Amb la base a més d'un quart|With over a quarter of your base left|Avec plus d'un quart de ta base|Mit mehr als einem Viertel deiner Basis|Con più di un quarto della base|Com mais de um quarto da base
e_vidas: Pierde como mucho una vida|Perd com a molt una vida|Lose one life at most|Perds une vie au maximum|Verliere höchstens ein Leben|Perdi al massimo una vita|Perca no máximo uma vida
e_rapido: Que sobren 20 segundos|Que sobrin 20 segons|With 20 seconds left|Avec 20 secondes de reste|Mit 20 Sekunden Rest|Con 20 secondi di margine|Com 20 segundos de sobra
e_plenos: Que sobren 15 segundos|Que sobrin 15 segons|Finish with 15 seconds left|Finis avec 15 secondes de reste|Mit 15 Sekunden Rest|Finisci con 15 secondi rimasti|Acabe com 15 segundos de sobra
e_canon: Da {n} cañonazos|Fes {n} canonades|Land {n} power shots|Fais {n} coups de canon|Schaffe {n} Kanonenschüsse|Fai {n} cannonate|Dê {n} canhonaços
e_danoMin: Llega a {n} de daño|Arriba a {n} de dany|Deal {n} damage|Atteins {n} de dégâts|Erreiche {n} Schaden|Arriva a {n} danni|Chegue a {n} de dano
e_pases: Pasa la bomba {n} veces|Passa la bomba {n} cops|Pass the bomb {n} times|Passe la bombe {n} fois|Gib die Bombe {n}-mal weiter|Passa la bomba {n} volte|Passe a bomba {n} vezes
e_vuelta: Devuelve {n} bombas a su puerta|Torna {n} bombes a la seva porta|Return {n} bombs to their gate|Renvoie {n} bombes dans leur porte|Schick {n} Bomben in ihr Tor zurück|Rimanda {n} bombe nella loro porta|Devolva {n} bombas ao portão deles
e_armas: Usa {n} armas|Fes servir {n} armes|Use {n} weapons|Utilise {n} armes|Setze {n} Waffen ein|Usa {n} armi|Use {n} armas
e_espalda: Dale {n} veces por la espalda|Toca'l {n} cops per l'esquena|Hit it from behind {n} times|Touche-le {n} fois dans le dos|Triff ihn {n}-mal von hinten|Colpiscilo {n} volte alle spalle|Acerte-o {n} vezes pelas costas
canonazo: ¡Cañonazo!|Canonada!|Power shot!|Coup de canon !|Kanonenschuss!|Cannonata!|Canhonaço!
pleno: ¡Pleno!|Ple!|Direct hit!|En plein dedans !|Volltreffer!|Centro!|Na mosca!
embestida: ¡Embestida!|Envestida!|Rammed!|Percuté !|Gerammt!|Che botta!|Batida!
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
t_empuja: Mete la bomba en la puerta roja antes de que explote|Fica la bomba a la porta vermella abans que exploti|Get the bomb into the red gate before it blows|Mets la bombe dans la porte rouge avant qu'elle explose|Bring die Bombe ins rote Tor, bevor sie knallt|Porta la bomba nella porta rossa prima che esploda|Leve a bomba ao portão vermelho antes que exploda
t_turbo: Turbo justo antes de tocarla: ¡cañonazo!|Turbo just abans de tocar-la: canonada!|Boost right before you hit it: power shot!|Turbo juste avant de la toucher : coup de canon !|Turbo kurz vor dem Treffer: Kanonenschuss!|Turbo appena prima di toccarla: cannonata!|Turbo logo antes de tocá-la: canhonaço!
t_caja: Coge la caja para tener un arma|Agafa la caixa per tenir una arma|Grab the crate to get a weapon|Prends la caisse pour avoir une arme|Hol dir die Kiste für eine Waffe|Prendi la cassa per avere un'arma|Pegue a caixa para ter uma arma
t_arma: Toca el botón para usar el arma|Toca el botó per fer servir l'arma|Tap the button to use the weapon|Touche le bouton pour utiliser l'arme|Tipp auf den Knopf für die Waffe|Tocca il pulsante per usare l'arma|Toque no botão para usar a arma
p_dos: Dos en este móvil|Dos en aquest mòbil|Two on this phone|Deux sur ce téléphone|Zu zweit an diesem Handy|In due su questo telefono|Dois neste celular
p_dos2: Uno a cada lado de la pantalla|Un a cada costat de la pantalla|One on each side of the screen|Un de chaque côté de l'écran|Jeder auf einer Bildschirmseite|Uno per ogni lato dello schermo|Um de cada lado da tela
p_reta: Retar a un amigo|Reptar un amic|Challenge a friend|Défier un ami|Freund herausfordern|Sfida un amico|Desafiar um amigo
p_reta2: Juega 60 segundos y mándale tu marca|Juga 60 segons i envia-li la teva marca|Play 60 seconds and send your score|Joue 60 secondes et envoie ton score|Spiel 60 Sekunden und schick dein Ergebnis|Gioca 60 secondi e manda il punteggio|Jogue 60 segundos e mande sua marca
p_codigo: Tengo un código|Tinc un codi|I have a code|J'ai un code|Ich habe einen Code|Ho un codice|Tenho um código
p_codigo2: Pégalo y juega su misma partida|Enganxa'l i juga la mateixa partida|Paste it and play the same match|Colle-le et joue le même match|Einfügen und dasselbe Spiel spielen|Incollalo e gioca la stessa partita|Cole e jogue a mesma partida
p_pega: Pega aquí el código|Enganxa aquí el codi|Paste the code here|Colle le code ici|Code hier einfügen|Incolla qui il codice|Cole o código aqui
p_mal: Ese código no vale. Cópialo entero.|Aquest codi no val. Copia'l sencer.|That code doesn't work. Copy all of it.|Ce code ne marche pas. Copie-le en entier.|Der Code passt nicht. Kopiere ihn ganz.|Codice non valido. Copialo tutto.|Esse código não serve. Copie inteiro.
p_manda: Mandar el reto|Enviar el repte|Send challenge|Envoyer le défi|Herausfordern|Manda la sfida|Enviar o desafio
p_copiado: Copiado. Pégaselo a tu amigo.|Copiat. Enganxa-l'hi al teu amic.|Copied. Paste it to your friend.|Copié. Colle-le à ton ami.|Kopiert. Schick es deinem Freund.|Copiato. Incollalo al tuo amico.|Copiado. Cole para o seu amigo.
p_texto: Te reto en Balón Bomba: {n} de daño en 60 segundos. ¿Lo superas? Código:|Et repto a Balón Bomba: {n} de dany en 60 segons. Ho superes? Codi:|I challenge you in Balón Bomba: {n} damage in 60 seconds. Can you beat it? Code:|Je te défie à Balón Bomba : {n} de dégâts en 60 secondes. Tu fais mieux ? Code :|Ich fordere dich in Balón Bomba heraus: {n} Schaden in 60 Sekunden. Schaffst du mehr? Code:|Ti sfido a Balón Bomba: {n} danni in 60 secondi. Fai di meglio? Codice:|Eu te desafio no Balón Bomba: {n} de dano em 60 segundos. Consegue superar? Código:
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
niv: Nivel {n}|Nivell {n}|Level {n}|Niveau {n}|Stufe {n}|Livello {n}|Nível {n}
tramo: Tramo superado: ronda {n}|Tram superat: ronda {n}|Checkpoint: round {n}|Étape franchie : manche {n}|Etappe geschafft: Runde {n}|Tappa superata: round {n}|Etapa vencida: rodada {n}
ayuda: El rival afloja un poco. ¡Otra vez!|El rival afluixa una mica. Torna-hi!|The rival eases off a bit. Go again!|Le rival lève un peu le pied. Encore !|Der Gegner lässt etwas nach. Nochmal!|Il rivale molla un po'. Riprova!|O rival alivia um pouco. De novo!
otra_prueba: Prueba otra|Prova'n una altra|Try another|Essaie une autre|Andere Prüfung|Prova un'altra|Tente outra
aro_10: Al nivel 10, aro dorado en la pista|Al nivell 10, cercle daurat a la pista|Level 10: golden ring on the pitch|Niveau 10 : anneau doré en piste|Stufe 10: goldener Ring im Spiel|Livello 10: anello dorato in campo|Nível 10: anel dourado em campo
aro_oro: ¡Aro dorado conseguido!|Cercle daurat aconseguit!|Golden ring unlocked!|Anneau doré obtenu !|Goldener Ring erhalten!|Anello dorato ottenuto!|Anel dourado conquistado!
tope: Al máximo|Al màxim|Maxed|Au max|Maximal|Al massimo|No máximo
g_coche: Coche|Cotxe|Car|Auto|Auto|Auto|Carro
g_taller: Taller|Taller|Workshop|Atelier|Tuning|Officina|Oficina
g_pintura: Pintura|Pintura|Paint|Peinture|Lack|Vernice|Pintura
g_motor: Motor|Motor|Engine|Moteur|Motor|Motore|Motor
g_motor2: Corre más y recarga antes el turbo|Corre més i recarrega abans el turbo|Faster, and boost refills sooner|Plus rapide, turbo rechargé plus tôt|Schneller, Turbo lädt früher|Più veloce, turbo più pronto|Mais rápido, turbo volta antes
g_golpe: Parachoques|Para-xocs|Bumper|Pare-chocs|Stoßstange|Paraurti|Para-choques
g_golpe2: Tus bombas hacen más daño|Les teves bombes fan més mal|Your bombs hit harder|Tes bombes font plus de dégâts|Deine Bomben treffen härter|Le tue bombe fanno più danni|Suas bombas causam mais dano
g_blinda: Blindaje|Blindatge|Armor|Blindage|Panzerung|Corazza|Blindagem
g_blinda2: Coche y base aguantan más|Cotxe i base aguanten més|Car and base last longer|Voiture et base plus solides|Auto und Basis halten mehr aus|Auto e base più resistenti|Carro e base aguentam mais
reinicia: Reiniciar|Reiniciar|Restart|Recommencer|Neu starten|Ricomincia|Reiniciar
seguro: ¿Seguro?|Segur?|Sure?|Sûr ?|Sicher?|Sicuro?|Tem certeza?
gira: Poned el móvil en vertical, uno en cada punta|Poseu el mòbil en vertical, un a cada punta|Hold the phone upright, one player at each end|Mettez le téléphone à la verticale, un à chaque bout|Stellt das Handy hochkant, je einer an jedem Ende|Mettete il telefono in verticale, uno per lato|Coloquem o celular na vertical, um em cada ponta
zurdo: Mandos para zurdos|Comandaments per a esquerrans|Left-handed controls|Commandes pour gauchers|Steuerung für Linkshänder|Comandi per mancini|Controles para canhotos
nosalva: Aviso: no se puede guardar la partida|Avís: no es pot desar la partida|Warning: progress cannot be saved|Attention : sauvegarde impossible|Achtung: Speichern nicht möglich|Attenzione: impossibile salvare|Aviso: não é possível salvar
solo: Solo contra dos|Sol contra dos|One against two|Seul contre deux|Allein gegen zwei|Uno contro due|Um contra dois
caza: Caza|Cacera|Hunt|Chasse|Jagd|Caccia|Caçada
d_solo: Tú solo contra dos: mete la bomba en su puerta|Tu sol contra dos: fica la bomba a la seva porta|You alone against two: get the bomb into their gate|Seul contre deux : mets la bombe dans leur porte|Du allein gegen zwei: Bombe in ihr Tor|Tu contro due: metti la bomba nella loro porta|Você contra dois: bomba no portão deles
d_caza: Sin puertas: revienta coches a turbazos y con armas|Sense portes: rebenta cotxes a cops de turbo i amb armes|No gates: wreck cars with boost rams and weapons|Sans portes : détruis des voitures au turbo et aux armes|Ohne Tore: Zerstöre Autos mit Turbo und Waffen|Niente porte: distruggi auto con turbo e armi|Sem portões: destrua carros com turbo e armas
f_triturador: Haz que choque contra la pared. Mareado sufre el doble|Fes que xoqui contra la paret. Marejat pateix el doble|Make it crash into the wall. Dizzy, it takes double|Fais-le percuter le mur. Sonné, il souffre deux fois plus|Lass ihn gegen die Wand krachen. Benommen nimmt er doppelt Schaden|Fallo sbattere contro il muro. Stordito subisce il doppio|Faça-o bater na parede. Tonto, sofre o dobro
f_quitanieves: Su pala devuelve la bomba: dale por detrás o de lado|La seva pala torna la bomba: dona-li per darrere o de costat|Its plow throws the bomb back: hit it from behind or the side|Sa pelle renvoie la bombe : vise le dos ou le côté|Sein Schild wirft die Bombe zurück: triff ihn von hinten oder seitlich|La pala respinge la bomba: colpisci da dietro o di lato|A pá devolve a bomba: acerte por trás ou de lado
f_espectro: Al disparar se recalienta y brilla: dale entonces|Quan dispara es reescalfa i brilla: dona-li llavors|It overheats and glows after firing: hit it then|Il surchauffe et brille après ses tirs : frappe à ce moment|Nach dem Schuss überhitzt er und leuchtet: dann treffen|Dopo gli spari si surriscalda e brilla: colpisci allora|Ao atirar, superaquece e brilha: acerte nessa hora
f_magmatron: Embístelo dos veces con turbo para abrir su coraza|Envesteix-lo dos cops amb turbo per obrir-li la cuirassa|Ram it twice with boost to crack its armor open|Percute-le deux fois au turbo pour ouvrir son armure|Ramme ihn zweimal mit Turbo, um den Panzer zu öffnen|Speronalo due volte col turbo per aprire la corazza|Bata nele duas vezes com turbo para abrir a couraça
f_devorador: Cuando se trague la bomba, embístelo por un lado o por detrás: de frente muerde|Quan s'empassi la bomba, envesteix-lo pel costat o per darrere: de cara mossega|When it swallows the bomb, ram its side or back: the front bites|Quand il avale la bombe, percute-le de côté ou par-derrière : de face, il mord|Schluckt er die Bombe, ramme ihn von der Seite oder hinten: vorne beißt er|Quando ingoia la bomba, speronalo di lato o da dietro: davanti morde|Quando engolir a bomba, bata de lado ou por trás: de frente ele morde
j_desvia: ¡La devuelve!|La torna!|Thrown back!|Renvoyée !|Zurückgeworfen!|Respinta!|Devolveu!
j_raja: ¡Otra vez!|Un altre cop!|Once more!|Encore une fois !|Noch einmal!|Ancora una!|Mais uma vez!
j_abre: ¡Ahora! Dale|Ara! Dona-li|Now! Hit it|Maintenant ! Frappe|Jetzt! Drauf|Adesso! Colpisci|Agora! Acerte
t_rodea: ¡Tu puerta! Rodea la bomba antes de empujar|La teva porta! Envolta la bomba abans d'empènyer|Your own gate! Go around the bomb, then push|Ta porte ! Contourne la bombe avant de pousser|Dein Tor! Erst um die Bombe herum, dann schieben|La tua porta! Gira intorno alla bomba, poi spingi|Seu portão! Contorne a bomba antes de empurrar
copa: Copa semanal|Copa setmanal|Weekly Cup|Coupe de la semaine|Wochenpokal|Coppa settimanale|Copa semanal
copa2: Siete pruebas y tres vidas. Ganar te da una vida; perder o salir a medias te la quita. Gana la copa y subes de división.|Set proves i tres vides. Guanyar et dona una vida; perdre o sortir a mitges te la treu. Guanya la copa i puges de divisió.|Seven rounds, three lives. A win gives you a life; losing or quitting takes one. Win the cup to move up a division.|Sept épreuves, trois vies. Gagner rend une vie ; perdre ou quitter en coûte une. Gagne la coupe pour monter de division.|Sieben Runden, drei Leben. Ein Sieg gibt ein Leben, Verlieren oder Abbrechen kostet eins. Hol den Pokal und steig auf.|Sette prove, tre vite. Vincere dà una vita; perdere o uscire la toglie. Vinci la coppa e sali di divisione.|Sete provas, três vidas. Ganhar dá uma vida; perder ou sair tira uma. Ganhe a copa e suba de divisão.
division: División {n}|Divisió {n}|Division {n}|Division {n}|Division {n}|Divisione {n}|Divisão {n}
copa_dias: {n} días|{n} dies|{n} days|{n} jours|{n} Tage|{n} giorni|{n} dias
copa_dias_1: Último día|Últim dia|Last day|Dernier jour|Letzter Tag|Ultimo giorno|Último dia
copa_gana: Copa de división {n}|Copa de divisió {n}|Division {n} Cup|Coupe de division {n}|Pokal der Division {n}|Coppa di divisione {n}|Copa da divisão {n}
copa_otra: Siguiente división|Divisió següent|Next division|Division suivante|Nächste Division|Prossima divisione|Próxima divisão
copa_cero: Empezar otra vez|Començar de nou|Start over|Recommencer|Von vorn|Ricominciare|Começar de novo
copa_cae: Sin vidas: la copa vuelve a la prueba 1|Sense vides: la copa torna a la prova 1|Out of lives: the cup goes back to round 1|Plus de vies : retour à l'épreuve 1|Keine Leben mehr: zurück zu Runde 1|Vite finite: si torna alla prova 1|Sem vidas: a copa volta à prova 1
copa_sale: Salir o reiniciar cuesta una vida|Sortir o reiniciar costa una vida|Quitting or restarting costs a life|Quitter ou recommencer coûte une vie|Abbrechen oder Neustart kostet ein Leben|Uscire o ricominciare costa una vita|Sair ou reiniciar custa uma vida
c_esmeralda: Esmeralda|Maragda|Emerald|Émeraude|Smaragd|Smeraldo|Esmeralda
pint_esmeralda: Pintura nueva: esmeralda|Pintura nova: maragda|New paint: emerald|Nouvelle peinture : émeraude|Neuer Lack: Smaragd|Nuova vernice: smeraldo|Pintura nova: esmeralda
pr_copa: Llega a la división 5|Arriba a la divisió 5|Reach division 5|Atteins la division 5|Erreiche Division 5|Arriva in divisione 5|Chegue à divisão 5
l_copa: Gana una copa semanal|Guanya una copa setmanal|Win a Weekly Cup|Gagne une coupe de la semaine|Gewinne einen Wochenpokal|Vinci una coppa settimanale|Ganhe uma copa semanal
l_copa5: Gana 5 copas semanales|Guanya 5 copes setmanals|Win 5 Weekly Cups|Gagne 5 coupes de la semaine|Gewinne 5 Wochenpokale|Vinci 5 coppe settimanali|Ganhe 5 copas semanais
e_armas_1: Usa un arma|Fes servir una arma|Use a weapon|Utilise une arme|Setze eine Waffe ein|Usa un'arma|Use uma arma
racha_dia_1: Primer día de racha|Primer dia de ratxa|Streak: day 1|Série : 1er jour|Serie: Tag 1|Primo giorno di serie|Primeiro dia da sequência
sf_sale: Si sales o reinicias, solo puedes repetir esta ronda una vez|Si surts o reinicies, només pots repetir aquesta ronda un cop|If you quit or restart, you can replay this round only once|Si tu quittes ou recommences, tu ne peux rejouer cette manche qu'une fois|Bei Abbruch oder Neustart kannst du diese Runde nur einmal wiederholen|Se esci o ricominci, puoi ripetere questo round una sola volta|Se sair ou reiniciar, só pode repetir esta rodada uma vez
sf_ult: Si sales o reinicias ahora, pierdes la ronda|Si surts o reinicies ara, perds la ronda|Quit or restart now and you lose the round|Quitter ou recommencer maintenant fait perdre la manche|Abbruch oder Neustart kostet dich jetzt die Runde|Se esci o ricominci ora, perdi il round|Se sair ou reiniciar agora, perde a rodada
golpe_final: El golpe final|El cop final|The final blow|Le coup final|Der letzte Treffer|Il colpo finale|O golpe final
ya_compra: ¡Ya puedes comprar {n}!|Ja pots comprar {n}!|You can buy {n} now!|Tu peux acheter {n} !|{n} ist jetzt drin!|Puoi comprare {n}!|Já pode comprar {n}!
nueva_est: Estela nueva: {n}|Estela nova: {n}|New trail: {n}|Nouvelle traînée : {n}|Neue Spur: {n}|Nuova scia: {n}|Novo rastro: {n}
nueva_pin: Pintura nueva: {n}|Pintura nova: {n}|New paint: {n}|Nouvelle peinture : {n}|Neuer Lack: {n}|Nuova vernice: {n}|Nova pintura: {n}
c_campeon: Campeón|Campió|Champion|Champion|Champion|Campione|Campeão
c_zafiro: Zafiro|Safir|Sapphire|Saphir|Saphir|Zaffiro|Safira
c_leyenda: Leyenda|Llegenda|Legend|Légende|Legende|Leggenda|Lenda
c_temp: Temporada {n}|Temporada {n}|Season {n}|Saison {n}|Saison {n}|Stagione {n}|Temporada {n}
pr_temp: Gana 2 copas esta temporada|Guanya 2 copes aquesta temporada|Win 2 cups this season|Gagne 2 coupes cette saison|Gewinne 2 Pokale in dieser Saison|Vinci 2 coppe in questa stagione|Ganhe 2 copas nesta temporada
pr_copa10: Llega a la división 10|Arriba a la divisió 10|Reach division 10|Atteins la division 10|Erreiche Division 10|Arriva in divisione 10|Chegue à divisão 10
pr_copa15: Llega a la división 15|Arriba a la divisió 15|Reach division 15|Atteins la division 15|Erreiche Division 15|Arriva in divisione 15|Chegue à divisão 15
pr_copa20: Llega a la división 20|Arriba a la divisió 20|Reach division 20|Atteins la division 20|Erreiche Division 20|Arriva in divisione 20|Chegue à divisão 20
al_mejor: al mejor de 3|al millor de 3|best of 3|en 2 manches gagnantes|zwei Siege zählen|al meglio di 3|melhor de 3
d_local: Mete la bomba en la puerta del otro|Fica la bomba a la porta de l'altre|Push the bomb into the other gate|Pousse la bombe dans la porte adverse|Bombe ins Tor des anderen|Spingi la bomba nella porta avversaria|Empurre a bomba para o portão do outro
d_caza2: Sin puertas: revienta el otro coche 3 veces|Sense portes: rebenta l'altre cotxe 3 cops|No gates: wreck the other car 3 times|Sans portes : détruis l'autre voiture 3 fois|Ohne Tore: Schrotte das andere Auto dreimal|Senza porte: distruggi l'altra auto 3 volte|Sem portões: destrua o outro carro 3 vezes
sig_ronda: Siguiente ronda|Següent ronda|Next round|Manche suivante|Nächste Runde|Prossimo round|Próxima rodada
cambiar: Cambiar|Canviar|Change|Changer|Ändern|Cambia|Mudar
e_limite_1: Mete {n} con menos de 3 segundos en la mecha|Fica'n {n} amb menys de 3 segons de metxa|Score {n} bomb with under 3 seconds left|Marque {n} bombe à moins de 3 secondes|Triff einmal unter 3 Sekunden|Segna {n} bomba con meno di 3 secondi|Marque {n} bomba com menos de 3 segundos
mas_premios: Y {n} premios más|I {n} premis més|And {n} more rewards|Et {n} autres primes|Und {n} weitere Prämien|E altri {n} premi|E mais {n} prêmios
metas_sem: Metas de la semana|Fites de la setmana|This week's goals|Objectifs de la semaine|Wochenziele|Obiettivi della settimana|Metas da semana
metas_todas: Las tres metas|Les tres fites|All three goals|Les trois objectifs|Alle drei Ziele|Tutti e tre gli obiettivi|As três metas
pr_div: Sube a la división {n}|Puja a la divisió {n}|Reach division {n}|Atteins la division {n}|Erreiche Division {n}|Arriva in divisione {n}|Chegue à divisão {n}
pr_divs: Cada división trae un premio|Cada divisió porta un premi|Every division has a prize|Chaque division a son prix|Jede Division bringt einen Preis|Ogni divisione ha un premio|Cada divisão traz um prêmio
pide_jefe: Gana a {n}|Guanya a {n}|Beat {n}|Bats {n}|Besiege {n}|Batti {n}|Vença {n}
abre_copa: ¡Abiertos: Copa semanal y Sin fin!|Oberts: Copa setmanal i Sense fi!|Unlocked: Weekly Cup and Endless!|Débloqués : Coupe et Sans fin !|Frei: Wochenpokal und Endlos!|Sbloccati: Coppa e Senza fine!|Liberados: Copa semanal e Sem fim!
mot_dem: Te faltaron {n} de daño.|T'han faltat {n} de dany.|You were {n} damage short.|Il te manquait {n} de dégâts.|Dir fehlten {n} Schaden.|Ti mancavano {n} danni.|Faltaram {n} de dano.
mot_pat: Te quedaste con la bomba: pásala antes de que corra la mecha.|T'has quedat la bomba: passa-la abans que s'acabi la metxa.|You were left holding the bomb: pass it on sooner.|Tu as gardé la bombe : passe-la plus tôt.|Du hattest die Bombe: Gib sie früher weiter.|Ti è rimasta la bomba: passala prima.|Você ficou com a bomba: passe antes.
mot_caza: Te faltaron {n} coches.|T'han faltat {n} cotxes.|You were {n} cars short.|Il te manquait {n} voitures.|Dir fehlten {n} Autos.|Ti mancavano {n} auto.|Faltaram {n} carros.
mot_caza_1: Te faltó {n} coche.|T'ha faltat {n} cotxe.|You were {n} car short.|Il te manquait {n} voiture.|Dir fehlte {n} Auto.|Ti mancava {n} auto.|Faltou {n} carro.
mot_ko: Te destrozaron {n} veces.|T'han destrossat {n} vegades.|You were destroyed {n} times.|Tu as été détruit {n} fois.|Du wurdest {n}-mal zerstört.|Ti hanno distrutto {n} volte.|Destruíram você {n} vezes.
mot_ko_1: Te destrozaron {n} vez.|T'han destrossat {n} vegada.|You were destroyed once.|Tu as été détruit {n} fois.|Du wurdest einmal zerstört.|Ti hanno distrutto {n} volta.|Destruíram você {n} vez.
mot_prop: Metiste {n} bombas en tu puerta: rodéala antes de empujar.|Has ficat {n} bombes a la teva porta: envolta-la abans d'empènyer.|You pushed {n} bombs into your own gate: go around first.|Tu as mis {n} bombes dans ta porte : contourne d'abord.|{n} Bomben gingen ins eigene Tor: Fahr erst herum.|Hai messo {n} bombe nella tua porta: girale intorno.|Você pôs {n} bombas no seu portão: dê a volta antes.
mot_prop_1: Metiste {n} bomba en tu puerta: rodéala antes de empujar.|Has ficat {n} bomba a la teva porta: envolta-la abans d'empènyer.|You pushed a bomb into your own gate: go around first.|Tu as mis une bombe dans ta porte : contourne d'abord.|Eine Bombe ging ins eigene Tor: Fahr erst herum.|Hai messo una bomba nella tua porta: girale intorno.|Você pôs {n} bomba no seu portão: dê a volta antes.
mot_mecha: {n} bombas explotaron en tu lado: sácalas antes del 3.|{n} bombes han explotat al teu costat: treu-les abans del 3.|{n} bombs blew up on your side: clear them before 3.|{n} bombes ont explosé chez toi : dégage-les avant 3.|{n} Bomben explodierten bei dir: Räum sie vor der 3 weg.|{n} bombe sono esplose da te: via prima del 3.|{n} bombas explodiram do seu lado: tire antes do 3.
mot_mecha_1: Una bomba explotó en tu lado: sácala antes del 3.|Una bomba ha explotat al teu costat: treu-la abans del 3.|A bomb blew up on your side: clear it before 3.|Une bombe a explosé chez toi : dégage-la avant 3.|Eine Bombe explodierte bei dir: Räum sie vor der 3 weg.|Una bomba è esplosa da te: via prima del 3.|Uma bomba explodiu do seu lado: tire antes do 3.
mot_gol: Te metieron {n} bombas: vuelve a defender a tiempo.|T'han ficat {n} bombes: torna a defensar a temps.|They scored {n} bombs: get back to defend in time.|Ils ont marqué {n} bombes : reviens défendre à temps.|{n} Bomben kassiert: Geh rechtzeitig zurück.|Hai subito {n} bombe: torna a difendere in tempo.|Você levou {n} bombas: volte a defender a tempo.
mot_gol_1: Te metieron una bomba: vuelve a defender a tiempo.|T'han ficat una bomba: torna a defensar a temps.|They scored a bomb: get back to defend in time.|Ils ont marqué une bombe : reviens défendre à temps.|Eine Bombe kassiert: Geh rechtzeitig zurück.|Hai subito una bomba: torna a difendere in tempo.|Você levou uma bomba: volte a defender a tempo.
mot_queda: Al rival le quedaba un {n} %.|Al rival li quedava un {n} %.|Your rival had {n}% left.|Il restait {n} % au rival.|Dem Gegner blieben {n} %.|Al rivale restava il {n} %.|Restavam {n} % ao rival.
mot_super: Y tenías el súper listo.|I tenies el súper a punt.|And your super was ready.|Et ton super était prêt.|Und dein Super war bereit.|E avevi il super pronto.|E o seu súper estava pronto.
comparte: Compartir la jugada|Compartir la jugada|Share this play|Partager l'action|Aktion teilen|Condividi l'azione|Compartilhar a jogada
p_reta3: Elige prueba y estadio. Tu amigo jugará lo mismo: tu coche y las mismas bombas.|Tria prova i estadi. El teu amic jugarà el mateix: el teu cotxe i les mateixes bombes.|Pick a mode and an arena. Your friend gets the same car and the same bombs.|Choisis un mode et un stade. Ton ami aura la même auto et les mêmes bombes.|Wähl Modus und Arena. Dein Freund bekommt dasselbe Auto und dieselben Bomben.|Scegli prova e stadio. Il tuo amico avrà la stessa auto e le stesse bombe.|Escolha prova e estádio. Seu amigo terá o mesmo carro e as mesmas bombas.
p_llega: ¡Te han retado!|T'han reptat!|You've been challenged!|On te défie !|Dein Duell wartet!|Ti hanno sfidato!|Você foi desafiado!
p_acepta: Aceptar el reto|Acceptar el repte|Accept|Accepter le défi|Annehmen|Accetta la sfida|Aceitar o desafio
p_texto2: Te reto en Balón Bomba: {n} puntos en {m}, 60 segundos. ¿Los superas?|Et repto a Balón Bomba: {n} punts a {m}, 60 segons. Els superes?|I challenge you in Balón Bomba: {n} points in {m}, 60 seconds. Can you beat it?|Je te défie à Balón Bomba : {n} points en {m}, 60 secondes. Tu fais mieux ?|Ich fordere dich in Balón Bomba heraus: {n} Punkte in {m}, 60 Sekunden. Schaffst du mehr?|Ti sfido a Balón Bomba: {n} punti in {m}, 60 secondi. Ce la fai?|Eu desafio você no Balón Bomba: {n} pontos em {m}, 60 segundos. Você supera?
nocarga: No se ha podido cargar. Prueba otra vez.|No s'ha pogut carregar. Torna-ho a provar.|Couldn't load. Try again.|Échec du chargement. Réessaie.|Laden fehlgeschlagen. Versuch es noch mal.|Caricamento non riuscito. Riprova.|Não foi possível carregar. Tente de novo.
sin3d: Este dispositivo no puede mostrar gráficos 3D ahora. Cierra el juego y vuelve a abrirlo.|Aquest dispositiu no pot mostrar gràfics 3D ara. Tanca el joc i torna'l a obrir.|This device can't show 3D graphics right now. Close the game and open it again.|Cet appareil ne peut pas afficher la 3D. Ferme le jeu et rouvre-le.|Dieses Gerät kann gerade keine 3D-Grafik zeigen. Schließ das Spiel und öffne es neu.|Questo dispositivo non può mostrare grafica 3D ora. Chiudi il gioco e riaprilo.|Este aparelho não consegue mostrar gráficos 3D agora. Feche o jogo e abra de novo.
perfecto: ¡Perfecto!|Perfecte!|Perfect!|Parfait !|Perfekt!|Perfetto!|Perfeito!
p_llega2: ¡{n} te reta!|{n} et repta!|{n} challenges you!|{n} te défie !|{n} fordert dich!|{n} ti sfida!|{n} desafiou você!
p_apodo: Tu nombre (opcional)|El teu nom (opcional)|Your name (optional)|Ton nom (facultatif)|Dein Name (optional)|Il tuo nome (facoltativo)|Seu nome (opcional)
d_cazan: Revienta {n} coches a turbazos, con armas o con la bomba|Rebenta {n} cotxes a cops de turbo, amb armes o amb la bomba|Wreck {n} cars with boost rams, weapons or the bomb|Détruis {n} voitures : turbo, armes ou bombe|Zerstöre {n} Autos: Turbo, Waffen oder Bombe|Distruggi {n} auto con turbo, armi o bomba|Destrua {n} carros com turbo, armas ou a bomba
e_cazab: Que te revienten como mucho una vez|Que et rebentin com a molt un cop|Get wrecked once at most|Sois détruit une fois au maximum|Höchstens einmal zerstört werden|Fatti distruggere al massimo una volta|Seja destruído no máximo uma vez
recupera: Recuperar la partida anterior|Recupera la partida anterior|Restore previous save|Restaurer l'ancienne partie|Alten Spielstand laden|Recupera la partita precedente|Recuperar o jogo anterior
sinred: No llega la conexión. Tu partida está a salvo.|No arriba la connexió. La teva partida està fora de perill.|No connection. Your save is safe.|Pas de connexion. Ta partie est en sécurité.|Keine Verbindung. Dein Spielstand ist sicher.|Nessuna connessione. La tua partita è al sicuro.|Sem conexão. Seu jogo está seguro.
t_ahogo: Turbo ahogado: deja que cargue un tercio y sale el cañonazo|Turbo ofegat: deixa que carregui un terç i surt la canonada|Boost stalled: let it fill one third for a power shot|Turbo calé : laisse-le remonter d'un tiers pour tirer fort|Turbo abgewürgt: Lade ein Drittel für den Kanonenschuss|Turbo soffocato: fallo salire di un terzo per la cannonata|Turbo afogado: deixe carregar um terço para o canhonaço
w_iman: Imán: engancha la bomba y llévala contigo|Imant: enganxa la bomba i porta-la amb tu|Magnet: grab the bomb and carry it|Aimant : accroche la bombe et emporte-la|Magnet: Schnapp die Bombe und nimm sie mit|Magnete: aggancia la bomba e portala via|Ímã: prenda a bomba e leve com você
w_titan: Titán: unos segundos gigante. ¡Arrolla!|Tità: uns segons gegant. Arrasa!|Titan: giant for a few seconds. Smash!|Titan : géant quelques secondes. Fonce !|Titan: Kurz riesig. Walz alles platt!|Titano: gigante per qualche secondo. Travolgi!|Titã: gigante por alguns segundos. Atropele!
w_muro: Muro: cierra tu puerta 5 segundos|Mur: tanca la teva porta 5 segons|Wall: shuts your gate for 5 seconds|Mur : ferme ta porte 5 secondes|Mauer: Schließt dein Tor für 5 Sekunden|Muro: chiude la tua porta per 5 secondi|Muro: fecha seu portão por 5 segundos
w_mecha: Mecha corta: la bomba explota en 2 segundos|Metxa curta: la bomba explota en 2 segons|Short fuse: the bomb blows in 2 seconds|Mèche courte : la bombe saute dans 2 secondes|Kurze Lunte: Die Bombe geht in 2 Sekunden hoch|Miccia corta: la bomba esplode in 2 secondi|Pavio curto: a bomba explode em 2 segundos
w_hielo: Hielo: congela a los rivales cercanos|Gel: congela els rivals propers|Ice: freezes nearby rivals|Glace : gèle les rivaux proches|Eis: Friert nahe Gegner ein|Ghiaccio: congela i rivali vicini|Gelo: congela os rivais próximos
w_cohete: Cohete: persigue solo al rival|Coet: persegueix sol el rival|Rocket: chases the rival by itself|Fusée : poursuit le rival toute seule|Rakete: Verfolgt den Gegner von selbst|Razzo: insegue il rivale da solo|Foguete: persegue o rival sozinho
pruebas: Sus pruebas|Les seves proves|Car trials|Ses épreuves|Seine Prüfungen|Le sue prove|Suas provas
pru_exp: Tres pruebas hechas para este coche. Si las ganas, te llevas su pintura.|Tres proves fetes per a aquest cotxe. Si les guanyes, t'emportes la seva pintura.|Three trials made for this car. Win them all to get its paint.|Trois épreuves faites pour cette auto. Gagne-les pour avoir sa peinture.|Drei Prüfungen für dieses Auto. Gewinne alle und du bekommst seinen Lack.|Tre prove fatte per questa auto. Vincile e avrai la sua vernice.|Três provas feitas para este carro. Vença todas e leve a pintura dele.
pru_exp2: ¡Pruébalo gratis! Tres pruebas con este coche, aunque aún no sea tuyo.|Prova'l gratis! Tres proves amb aquest cotxe, encara que no sigui teu.|Try it free! Three trials with this car, even if you don't own it yet.|Essaie-la gratuitement ! Trois épreuves, même si elle n'est pas à toi.|Gratis testen! Drei Prüfungen, auch wenn es dir noch nicht gehört.|Provala gratis! Tre prove con questa auto, anche se non è ancora tua.|Teste de graça! Três provas com este carro, mesmo sem ser seu.
pru_ok: Prueba superada: {n} de 3|Prova superada: {n} de 3|Trial cleared: {n} of 3|Épreuve réussie : {n} sur 3|Prüfung geschafft: {n} von 3|Prova superata: {n} di 3|Prova superada: {n} de 3
c_edi: Edición {n}|Edició {n}|{n} edition|Édition {n}|Edition {n}|Edizione {n}|Edição {n}
pr_edi: Gana las 3 pruebas de {n}|Guanya les 3 proves de {n}|Win all 3 {n} trials|Gagne les 3 épreuves de {n}|Gewinne alle 3 Prüfungen: {n}|Vinci le 3 prove di {n}|Vença as 3 provas de {n}
sinimagen: Recuperando la imagen…|Recuperant la imatge…|Restoring graphics…|Récupération de l'image…|Bild wird wiederhergestellt…|Ripristino dell'immagine…|Recuperando a imagem…
e_espalda_1: Dale una vez por la espalda|Toca'l un cop per l'esquena|Hit it from behind once|Touche-le une fois dans le dos|Triff ihn einmal von hinten|Colpiscilo una volta alle spalle|Acerte-o uma vez pelas costas
ola: Oleada {n}|Onada {n}|Wave {n}|Vague {n}|Welle {n}|Ondata {n}|Onda {n}
sinimagen2: El móvil ha cerrado los gráficos|El mòbil ha tancat els gràfics|The phone closed the graphics|Le téléphone a coupé l'affichage|Das Handy hat die Grafik beendet|Il telefono ha chiuso la grafica|O celular fechou os gráficos
priv: Privacidad|Privacitat|Privacy|Confidentialité|Datenschutz|Privacy|Privacidade
priv_t: El juego no recoge ningún dato. Tu partida se guarda solo en este móvil.|El joc no recull cap dada. La teva partida es desa només en aquest mòbil.|The game collects no data. Your progress is stored only on this phone.|Le jeu ne collecte aucune donnée. Ta partie reste sur ce téléphone.|Das Spiel sammelt keine Daten. Dein Spielstand bleibt nur auf diesem Handy.|Il gioco non raccoglie dati. I tuoi progressi restano solo su questo telefono.|O jogo não coleta nenhum dado. Seu progresso fica só neste celular.
recupe: Tu partida estaba dañada: he recuperado la anterior|La teva partida estava malmesa: he recuperat l'anterior|Your save was damaged: the previous one is back|Ta partie était abîmée : la précédente est revenue|Spielstand beschädigt: der vorige ist zurück|Salvataggio danneggiato: ripristinato il precedente|Seu jogo estava danificado: recuperei o anterior
r_cuello: Paso estrecho en el centro|Pas estret al centre|Narrow midfield|Goulot au centre|Engpass in der Mitte|Strettoia al centro|Passagem estreita no meio
r_embudo: Rocas en las esquinas|Roques a les cantonades|Rocky corners|Rochers dans les coins|Felsen in den Ecken|Rocce negli angoli|Rochas nos cantos
r_pilares: Cuatro rocas que rebotan|Quatre roques que reboten|Four bouncy rocks|Quatre rochers rebondissants|Vier Prallfelsen|Quattro rocce rimbalzanti|Quatro rochas que rebatem
esquiva: ¡Esquivada!|Esquivada!|Dodged!|Esquivé !|Ausgewichen!|Schivata!|Esquivou!
pase_per: ¡Pase redondo!|Passada rodona!|Perfect pass!|Passe parfaite !|Perfekt abgegeben!|Passaggio perfetto!|Passe perfeito!
t_pase: Turbo justo antes de chocar: pase redondo. Si te persiguen, así la esquivas|Turbo just abans de xocar: passada rodona. Si et persegueixen, així l'esquives|Boost right before contact: perfect pass. If you're chased, it dodges|Turbo juste avant le choc : passe parfaite. Si on te poursuit, tu esquives|Turbo kurz vor dem Rammen: perfekt abgegeben. Wirst du gejagt, weichst du so aus|Turbo appena prima dell'urto: passaggio perfetto. Se ti inseguono, così schivi|Turbo logo antes de bater: passe perfeito. Se te perseguem, assim você esquiva
k_bomba: Te pilló la explosión: aléjate cuando quede poca mecha|T'ha enxampat l'explosió: allunya't quan quedi poca metxa|Caught in the blast: back off when the fuse is short|Pris dans l'explosion : éloigne-toi quand la mèche est courte|Von der Explosion erwischt: Abstand halten, wenn die Lunte kurz ist|Preso dall'esplosione: allontanati quando la miccia è corta|A explosão te pegou: afaste-se quando o pavio estiver curto
k_golpe: Te embistieron con turbo: muévete o embiste tú antes|T'han envestit amb turbo: mou-te o envesteix tu abans|Rammed at full boost: keep moving or hit first|Percuté au turbo : bouge ou frappe le premier|Mit Turbo gerammt: bleib in Bewegung oder ramme zuerst|Speronato col turbo: muoviti o colpisci per primo|Atingido com turbo: mexa-se ou bata primeiro
k_misil: Te dio un misil: dale al turbo cuando llegue|T'ha tocat un míssil: fes turbo quan arribi|Hit by a missile: boost as it arrives|Touché par un missile : turbo quand il arrive|Von einer Rakete getroffen: Turbo, wenn sie kommt|Colpito da un missile: turbo quando arriva|Um míssil te acertou: use o turbo quando ele chegar
k_fuego: Pisaste el fuego: crúzalo con turbo o rodéalo|Has trepitjat el foc: creua'l amb turbo o envolta'l|You drove into fire: boost through or go around|Tu as roulé dans le feu : traverse au turbo ou contourne|Ins Feuer gefahren: mit Turbo durch oder außen herum|Sei finito nel fuoco: attraversalo col turbo o aggiralo|Você pisou no fogo: passe com turbo ou desvie
k_circulo: El círculo rayado avisa: sal antes de que caiga|El cercle ratllat avisa: surt abans que caigui|Striped circle means danger: get out before it hits|Le cercle rayé prévient : sors avant l'impact|Der gestreifte Kreis warnt: raus, bevor es einschlägt|Il cerchio a strisce avvisa: esci prima del colpo|O círculo listrado avisa: saia antes que caia
k_rayo: Te dio el rayo: sal de la franja en cuanto aparezca|T'ha tocat el raig: surt de la franja quan aparegui|Hit by the beam: leave the strip as soon as it shows|Touché par le rayon : quitte la bande dès qu'elle apparaît|Vom Strahl getroffen: raus aus dem Streifen, sobald er erscheint|Colpito dal raggio: esci dalla striscia appena appare|O raio te acertou: saia da faixa assim que aparecer
s_martillo_b: Doble martillazo|Doble martell|Double Hammer|Double marteau|Doppel\u00adhammer|Doppio martello|Martelada dupla
s_tornado_b: Huracán|Huracà|Hurricane|Ouragan|Hurrikan|Uragano|Furacão
s_torreta_b: Balas de hielo|Bales de gel|Ice bullets|Balles de glace|Eiskugeln|Proiettili di ghiaccio|Balas de gelo
s_reactor_b: Rastro de fuego|Rastre de foc|Fire trail|Traînée de feu|Feuerspur|Scia di fuoco|Rastro de fogo
s_terremoto_b: Tres grietas|Tres esquerdes|Triple crack|Trois failles|Drei Spalten|Tre crepe|Três fendas
s_salva_b: Misiles a la bomba|Míssils a la bomba|Bomb seekers|Missiles à bombe|Bombensucher|Missili alla bomba|Mísseis na bomba
z_martillo_b: Dos saltos seguidos, cada uno algo más flojo|Dos salts seguits, cadascun una mica més fluix|Two slams in a row, each a bit weaker|Deux sauts de suite, un peu moins forts|Zwei Sprünge, jeder etwas schwächer|Due salti di fila, un po' più deboli|Dois saltos seguidos, cada um mais fraco
z_tornado_b: Más ancho y más largo. No atrapa la bomba: la lanza|Més ample i més llarg. No atrapa la bomba: la llança|Wider and longer. It launches the bomb instead of holding it|Plus large et plus long. Il lance la bombe sans la garder|Breiter und länger. Schleudert die Bombe, statt sie zu halten|Più largo e più lungo. Lancia la bomba invece di tenerla|Mais largo e longo. Lança a bomba em vez de segurar
z_torreta_b: Hacen menos daño, pero congelan|Fan menys mal, però congelen|Less damage, but they freeze|Moins de dégâts, mais elles gèlent|Weniger Schaden, aber sie frieren ein|Meno danni, ma congelano|Menos dano, mas congelam
z_reactor_b: Dura menos, pero el fuego se queda en la pista|Dura menys, però el foc es queda a la pista|Shorter, but the fire stays on the pitch|Plus court, mais le feu reste en piste|Kürzer, aber das Feuer bleibt liegen|Dura meno, ma il fuoco resta in pista|Dura menos, mas o fogo fica na pista
z_terremoto_b: Más cortas y en abanico, sin rocas|Més curtes i en ventall, sense roques|Shorter, fanned out, no rocks|Plus courtes, en éventail, sans rochers|Kürzer und aufgefächert, ohne Felsen|Più corte e a ventaglio, senza rocce|Mais curtas e em leque, sem rochas
z_salva_b: Los ocho empujan la bomba hacia su puerta|Tots vuit empenyen la bomba cap a la seva porta|All eight push the bomb at their goal|Les huit poussent la bombe vers leur but|Alle acht treiben die Bombe zum Tor|Tutti e otto spingono la bomba verso la porta|Os oito empurram a bomba para o gol deles
sup_10: Nivel 10: segundo súper, {n}|Nivell 10: segon súper, {n}|Level 10: second super, {n}|Niveau 10 : second super, {n}|Stufe 10: zweiter Super, {n}|Livello 10: secondo super, {n}|Nível 10: segundo super, {n}
sup_cam: Tocar para cambiar de súper|Toca per canviar de súper|Tap to swap super|Touche pour changer de super|Tippen: Super wechseln|Tocca per cambiare super|Toque para trocar o super
grande: Letra grande|Lletra gran|Larger text|Grand texte|Große Schrift|Testo grande|Letra grande
reto_sale: Si sales o reinicias, gastas un intento|Si surts o reinicies, gastes un intent|Quitting or restarting uses up a try|Quitter ou recommencer coûte un essai|Abbrechen oder Neustart kostet einen Versuch|Uscire o ricominciare consuma un tentativo|Sair ou reiniciar gasta uma tentativa
p_donde: Copia este mensaje y abre en el juego: {a} > {b}.|Copia aquest missatge i obre al joc: {a} > {b}.|Copy this message, then open in the game: {a} > {b}.|Copie ce message puis ouvre dans le jeu : {a} > {b}.|Kopiere diese Nachricht und öffne im Spiel: {a} > {b}.|Copia questo messaggio e apri nel gioco: {a} > {b}.|Copie esta mensagem e abra no jogo: {a} > {b}.
t_flojo: Gol flojo: con el cañonazo perfecto quita mucho más|Gol fluix: amb la canonada perfecta treu molt més|Weak goal: a perfect power shot hurts far more|But mou : un coup de canon parfait fait bien plus mal|Schwaches Tor: ein perfekter Kanonenschuss trifft viel härter|Gol debole: la cannonata perfetta toglie molto di più|Gol fraco: o canhonaço perfeito tira muito mais
j_salto: ¡Salta! Apártate|Salta! Aparta't|It's jumping! Move|Il saute ! Écarte-toi|Er springt! Weg da|Salta! Spostati|Vai pular! Saia daí
j_avalancha: ¡Avalancha! Busca el hueco|Allau! Busca el forat|Avalanche! Find the gap|Avalanche ! Trouve le trou|Lawine! Such die Lücke|Valanga! Trova il varco|Avalanche! Ache a brecha
muerde: ¡Muerde! Por detrás|Mossega! Per darrere|It bites! Go behind|Il mord ! Par-derrière|Er beißt! Von hinten|Morde! Da dietro|Ele morde! Por trás
j_barrido: ¡Rayo giratorio! Corre|Raig giratori! Corre|Spinning beam! Run|Rayon tournant ! Fonce|Drehstrahl! Lauf|Raggio rotante! Corri|Raio giratório! Corra
p_int: Le costó {n} intentos. Tú tienes los mismos.|Li va costar {n} intents. Tu en tens els mateixos.|It took {n} tries. You get the same.|Il lui a fallu {n} essais. Tu en as autant.|Dafür brauchte es {n} Versuche. Du hast genauso viele.|Ci sono voluti {n} tentativi. Tu ne hai altrettanti.|Foram {n} tentativas. Você tem as mesmas.
p_int_1: Lo hizo a la primera. Tú tienes un intento.|Ho va fer a la primera. Tu tens un intent.|Done on the first try. You get one too.|Réussi du premier coup. Tu as un essai.|Im ersten Versuch geschafft. Du hast auch einen.|Fatto al primo colpo. Tu hai un tentativo.|Feito de primeira. Você tem uma tentativa.
p_queda: Te quedan {n} intentos|Et queden {n} intents|{n} tries left|Il te reste {n} essais|Noch {n} Versuche|Ti restano {n} tentativi|Restam {n} tentativas
p_queda_1: Te queda un intento|Et queda un intent|One try left|Il te reste un essai|Noch ein Versuch|Ti resta un tentativo|Resta uma tentativa
ma_super: Segundo súper|Segon súper|Second super|Deuxième super|Zweiter Super|Secondo super|Segundo super
ma_furia: Empiezas con un cuarto de súper|Comences amb un quart de súper|Start with a quarter super|Tu pars avec un quart de super|Start mit einem Viertel Super|Inizi con un quarto di super|Você começa com um quarto do super
ma_arma: Empiezas con un arma|Comences amb una arma|Start with a weapon|Tu pars avec une arme|Start mit einer Waffe|Inizi con un'arma|Você começa com uma arma
ma_furia2: Empiezas con medio súper|Comences amb mig súper|Start with half a super|Tu pars avec un demi-super|Start mit halbem Super|Inizi con mezzo super|Você começa com meio super
ma_final: Maestro del coche|Mestre del cotxe|Car master|Maître de l'auto|Meister des Autos|Maestro dell'auto|Mestre do carro
roto: No se pudo leer tu partida. Empiezas de nuevo.|No s'ha pogut llegir la teva partida. Comences de nou.|Your save couldn't be read. Starting fresh.|Sauvegarde illisible. Tu recommences à zéro.|Dein Spielstand ist nicht lesbar. Du fängst neu an.|Salvataggio illeggibile. Ricominci da capo.|Não deu para ler seu jogo. Começando do zero.
n_bruto: Bruto|Brut|Bruiser|Brute|Bruto|Bruto|Bruto
n_avispa: Avispa|Vespa|Wasp|Guêpe|Wespe|Vespa|Vespa
n_yunque: Yunque|Enclusa|Anvil|Enclume|Amboss|Incudine|Bigorna
n_cometa: Cometa|Cometa|Comet|Comète|Komet|Cometa|Cometa
n_topadora: Topadora|Topadora|Dozer|Bulldozer|Planierer|Ruspa|Trator
n_tiburon: Tiburón|Tauró|Shark|Requin|Hai|Squalo|Tubarão
b_triturador: Triturador|Triturador|Grinder|Broyeur|Schredder|Trituratore|Triturador
b_quitanieves: Quitanieves|Llevaneus|Snowplow|Chasse-neige|Schneepflug|Spazzaneve|Limpa-neve
b_espectro: Espectro|Espectre|Specter|Spectre|Phantom|Spettro|Espectro
b_magmatron: Magmatron|Magmatron|Magmatron|Magmatron|Magmatron|Magmatron|Magmatron
b_devorador: Devorador|Devorador|Devourer|Dévoreur|Verschlinger|Divoratore|Devorador
sorpresa: Sorpresa|Sorpresa|Surprise|Surprise|Zufall|Sorpresa|Surpresa
truco: Truco:|Truc:|Trick:|Astuce :|Trick:|Trucco:|Truque:
evento: Evento de la semana|Esdeveniment de la setmana|Weekly event|Événement de la semaine|Event der Woche|Evento della settimana|Evento da semana
ev_ok: Evento superado: {n} de 3|Esdeveniment superat: {n} de 3|Event cleared: {n} of 3|Événement réussi : {n} sur 3|Event geschafft: {n} von 3|Evento superato: {n} di 3|Evento superado: {n} de 3
pru_m: Maestra|Mestra|Master|Maître|Meister|Maestra|Mestre
pru_maes: ¡Prueba maestra superada!|Prova mestra superada!|Master trial cleared!|Épreuve de maître réussie !|Meisterprüfung geschafft!|Prova maestra superata!|Prova mestre superada!
pr_maestro: Gana 3 pruebas maestras|Guanya 3 proves mestres|Win 3 master trials|Gagne 3 épreuves de maître|Gewinne 3 Meisterprüfungen|Vinci 3 prove maestre|Vença 3 provas mestre
c_maestro: Maestra|Mestra|Master|Maître|Meister|Maestra|Mestre
r_gigante: Coches gigantes|Cotxes gegants|Giant cars|Voitures géantes|Riesige Autos|Auto giganti|Carros gigantes
r_lluvia: Lluvia de fuego|Pluja de foc|Rain of fire|Pluie de feu|Feuerregen|Pioggia di fuoco|Chuva de fogo
r_racimo: Las bombas sueltan metralla|Les bombes deixen anar metralla|Bombs burst into shrapnel|Les bombes éclatent en morceaux|Bomben streuen Splitter|Le bombe lanciano schegge|As bombas soltam estilhaços
r_fino: Solo el golpe perfecto hace daño de verdad|Només el cop perfecte fa mal de debò|Only perfect hits do real damage|Seul le coup parfait fait vraiment mal|Nur perfekte Treffer tun richtig weh|Solo il colpo perfetto fa davvero male|Só a batida perfeita causa dano de verdade
r_seco: Sin turbo|Sense turbo|No boost|Sans turbo|Ohne Turbo|Senza turbo|Sem turbo
e_embes_1: Embiste una vez|Envesteix una vegada|Ram once|Percute une fois|Ramme einmal|Sperona una volta|Atropele uma vez
en_plenos_1: Mete una bomba|Fica una bomba|Score a bomb|Marque une bombe|Triff einmal ins Tor|Segna una bomba|Marque uma bomba
e_sup_1: Usa un súper|Fes servir un súper|Use a super|Utilise un super|Nutze einen Super|Usa un super|Use um super
e_vuelta_1: Devuelve una bomba a su puerta|Torna una bomba a la seva porta|Return a bomb to their gate|Renvoie une bombe dans leur porte|Schick eine Bombe in ihr Tor zurück|Rimanda una bomba nella loro porta|Devolva uma bomba ao portão deles
e_pases_1: Pasa la bomba una vez|Passa la bomba un cop|Pass the bomb once|Passe la bombe une fois|Gib die Bombe einmal weiter|Passa la bomba una volta|Passe a bomba uma vez
e_canon_1: Da un cañonazo|Fes una canonada|Land a power shot|Fais un coup de canon|Schaffe einen Kanonenschuss|Fai una cannonata|Dê um canhonaço
e_portal_1: Marca una tras pasar por un portal|Marca'n una després d'un portal|Score one through a portal|Marque une fois via un portail|Triff einmal durch ein Portal|Segna una volta passando da un portale|Marque uma por um portal
asc: Ascenso|Ascens|Ranked|Classé|Rangliste|Classificata|Ranqueada
as_0: Chatarra|Ferralla|Scrap|Ferraille|Schrott|Rottame|Sucata
as_1: Hierro|Ferro|Iron|Fer|Eisen|Ferro|Ferro
as_2: Acero|Acer|Steel|Acier|Stahl|Acciaio|Aço
as_3: Cromo|Crom|Chrome|Chrome|Chrom|Cromo|Cromo
as_4: Titanio|Titani|Titanium|Titane|Titan|Titanio|Titânio
as_5: Leyenda|Llegenda|Legend|Légende|Legende|Leggenda|Lenda
c_titanio: Titanio|Titani|Titanium|Titane|Titan|Titanio|Titânio
as_exp: Gana y subes; pierde y bajas. Cada paso trae rivales más duros|Guanya i puges; perd i baixes. Cada pas porta rivals més durs|Win to climb, lose to drop. Every step brings tougher rivals|Gagne et tu montes, perds et tu descends. Les rivaux durcissent|Siege bringen dich hoch, Niederlagen runter. Die Gegner werden härter|Vinci e sali, perdi e scendi. A ogni passo rivali più duri|Ganhe e suba; perca e desça. A cada passo, rivais mais duros
as_sube: ¡Subes a {n}!|Puges a {n}!|Promoted to {n}!|Promu : {n} !|Aufstieg: {n}!|Sali a {n}!|Subiu para {n}!
as_baja: Bajas a {n}|Baixes a {n}|Dropped to {n}|Tu descends : {n}|Abstieg: {n}|Scendi a {n}|Caiu para {n}
as_pr: Premio de liga: {n}|Premi de lliga: {n}|League reward: {n}|Prime de ligue : {n}|Ligabonus: {n}|Premio di lega: {n}|Prêmio da liga: {n}
as_sale: Si sales o reinicias, cuenta como derrota|Si surts o reinicies, compta com a derrota|Quitting or restarting counts as a loss|Quitter ou recommencer compte comme une défaite|Abbrechen oder Neustart zählt als Niederlage|Uscire o ricominciare vale come sconfitta|Sair ou reiniciar conta como derrota
pr_asc3: Llega a Cromo en Ascenso|Arriba a Crom a Ascens|Reach Chrome in Ranked|Atteins Chrome en Classé|Erreiche Chrom in der Rangliste|Arriva a Cromo in Classificata|Chegue a Cromo na Ranqueada
pr_asc4: Llega a Titanio en Ascenso|Arriba a Titani a Ascens|Reach Titanium in Ranked|Atteins Titane en Classé|Erreiche Titan in der Rangliste|Arriva a Titanio in Classificata|Chegue a Titânio na Ranqueada
pr_asc5: Llega a Leyenda en Ascenso|Arriba a Llegenda a Ascens|Reach Legend in Ranked|Atteins Légende en Classé|Erreiche Legende in der Rangliste|Arriva a Leggenda in Classificata|Chegue a Lenda na Ranqueada
pegado: ¡Muy pegado!|Massa enganxat!|Too close!|Trop près !|Zu nah!|Troppo vicino!|Perto demais!
pronto: ¡Muy pronto!|Massa aviat!|Too early!|Trop tôt !|Zu früh!|Troppo presto!|Cedo demais!
robs: Tuercas, Chispa, Remache, Bujía, Pistón, Biela|Rosca, Espurna, Rebló, Bugia, Pistó, Biela|Nuts, Spark, Rivet, Sparkplug, Piston, Crank|Boulon, Étincelle, Rivet, Bougie, Piston, Bielle|Schraube, Funke, Niete, Kerze, Kolben, Pleuel|Bullone, Scintilla, Rivetto, Candela, Pistone, Biella|Parafuso, Faísca, Rebite, Vela, Pistão, Biela
as_dev: La partida se cerró sola: recuperas tus puntos de Ascenso|La partida s'ha tancat sola: recuperes els punts d'Ascens|The match closed by itself: your rank points are back|La partie s'est fermée toute seule : tes points de classement sont rendus|Das Spiel wurde unerwartet beendet: Deine Rangpunkte sind zurück|La partita si è chiusa da sola: recuperi i punti classifica|A partida fechou sozinha: seus pontos de ranking voltaram
anterior: Anterior|Anterior|Previous|Précédent|Zurück|Precedente|Anterior
fallo: No se ha podido abrir|No s'ha pogut obrir|Could not open|Ouverture impossible|Start fehlgeschlagen|Impossibile aprire|Não foi possível abrir
otra_vez: Probar otra vez|Torna-ho a provar|Try again|Réessayer|Nochmal versuchen|Riprova|Tentar de novo
repara: Empezar de cero|Comença de zero|Start fresh|Repartir de zéro|Neu anfangen|Ricomincia da zero|Começar do zero
repara2: Borra lo guardado (queda una copia)|Esborra la partida (en queda una còpia)|Clears your save (a copy is kept)|Efface la sauvegarde (copie gardée)|Löscht den Spielstand (Kopie bleibt)|Cancella i dati (resta una copia)|Apaga o progresso (fica uma cópia)
c_azul: Azul|Blau|Blue|Bleu|Blau|Blu|Azul
c_naranja: Naranja|Taronja|Orange|Orange|Orange|Arancione|Laranja
c_lima: Lima|Llima|Lime|Citron vert|Limette|Lime|Lima
c_rosa: Rosa|Rosa|Pink|Rose|Pink|Rosa|Rosa
c_turquesa: Turquesa|Turquesa|Turquoise|Turquoise|Türkis|Turchese|Turquesa
c_amarillo: Amarillo|Groc|Yellow|Jaune|Gelb|Giallo|Amarelo
c_morado: Morado|Morat|Purple|Violet|Lila|Viola|Roxo
c_blanco: Blanco|Blanc|White|Blanc|Weiß|Bianco|Branco
c_negro: Negro|Negre|Black|Noir|Schwarz|Nero|Preto
c_oro: Oro|Or|Gold|Or|Gold|Oro|Ouro
c_cromo: Cromo|Crom|Chrome|Chrome|Chrom|Cromo|Cromo
c_lava: Lava|Lava|Lava|Lave|Lava|Lava|Lava
c_fuego: Fuego|Foc|Fire|Feu|Feuer|Fuoco|Fogo
c_hielo: Hielo|Gel|Ice|Glace|Eis|Ghiaccio|Gelo
c_veneno: Veneno|Verí|Poison|Poison|Gift|Veleno|Veneno
c_neon: Neón|Neó|Neon|Néon|Neon|Neon|Néon
c_arcoiris: Arcoíris|Arc de Sant Martí|Rainbow|Arc-en-ciel|Regenbogen|Arcobaleno|Arco-íris
faltan: Te faltan {n}|Te'n falten {n}|You need {n} more|Il te manque {n}|Dir fehlen {n}|Te ne mancano {n}|Faltam {n}
pintura: Pintura|Pintura|Paint|Peinture|Lack|Vernice|Pintura
estela: Estela|Estela|Trail|Traînée|Spur|Scia|Rastro
nivel: Rival|Rival|Rival|Rival|Gegner|Rivale|Rival
facil: Tranquilo|Tranquil|Easy|Facile|Leicht|Facile|Fácil
normal: Normal|Normal|Normal|Normal|Normal|Normale|Normal
dificil: Bestia|Bèstia|Beast|Bête|Bestie|Bestia|Fera
ronda: Ronda {n}|Ronda {n}|Round {n}|Manche {n}|Runde {n}|Round {n}|Rodada {n}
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
l_embes: Embiste a 40 rivales|Envesteix 40 rivals|Ram 40 rivals|Percute 40 rivaux|Ramme 40 Gegner|Travolgi 40 rivali|Atropele 40 rivais
l_salva: Haz 10 salvadas|Fes 10 salvades|Make 10 clutch saves|Fais 10 sauvetages|Schaffe 10 Rettungen|Fai 10 salvate|Faça 10 defesas
l_jefes: Vence a los cinco jefes|Venç els cinc caps|Beat all five bosses|Bats les cinq boss|Besiege alle fünf Bosse|Batti i cinque boss|Vença os cinco chefes
l_estr: Consigue 45 estrellas|Aconsegueix 45 estrelles|Earn 45 stars|Obtiens 45 étoiles|Sammle 45 Sterne|Ottieni 45 stelle|Consiga 45 estrelas
l_todas: Consigue las 90 estrellas|Aconsegueix les 90 estrelles|Earn all 90 stars|Obtiens les 90 étoiles|Sammle alle 90 Sterne|Ottieni tutte le 90 stelle|Consiga as 90 estrelas
l_coches: Ten los seis coches|Tingues els sis cotxes|Own all six cars|Possède les six voitures|Besitze alle sechs Autos|Possiedi tutte e sei le auto|Tenha os seis carros
l_sinfin: Llega a la ronda 8 sin fin|Arriba a la ronda 8 sense fi|Reach endless round 8|Atteins la manche 8 sans fin|Erreiche Endlos-Runde 8|Arriva al turno 8 senza fine|Chegue à rodada 8 sem fim
l_combo: Encadena 6 jugadas|Encadena 6 jugades|Chain 6 plays|Enchaîne 6 actions|Verkette 6 Aktionen|Concatena 6 giocate|Encadeie 6 jogadas
l_dias: Completa 7 retos del día|Completa 7 reptes del dia|Finish 7 daily challenges|Termine 7 défis du jour|Schaffe 7 Tagesaufgaben|Completa 7 sfide del giorno|Complete 7 desafios do dia
l_pique: Juega un pique o un reto|Juga un duel o un repte|Play a showdown or a challenge|Joue un duel ou un défi|Spiel ein Duell oder eine Herausforderung|Gioca un duello o una sfida|Jogue um duelo ou um desafio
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
z_tornado: Atrapa la bomba y la lanza hacia donde mires|Atrapa la bomba i la llança cap on miris|Grabs the bomb and throws it where you face|Attrape la bombe et la lance devant toi|Fängt die Bombe und wirft sie nach vorn|Afferra la bomba e la lancia dove guardi|Pega a bomba e a lança para onde você aponta
z_torreta: Dispara solo a la bomba y al rival|Dispara sol a la bomba i al rival|Auto-fires at bomb and rival|Tire seule sur la bombe et le rival|Schießt von allein auf Bombe und Gegner|Spara da sola a bomba e rivale|Atira sozinho na bomba e no rival
z_reactor: Vuela, deja fuego y enciende la bomba|Vola, deixa foc i encén la bomba|Flies, leaves fire and lights the bomb|Vole, laisse du feu et allume la bombe|Rast, hinterlässt Feuer, zündet die Bombe|Vola, lascia fuoco e accende la bomba|Voa, deixa fogo e acende a bomba
z_terremoto: Rompe el suelo y levanta un muro de rocas|Trenca el terra i aixeca un mur de roques|Splits the ground and raises a rock wall|Fend le sol et dresse un mur de roche|Spaltet den Boden, hebt eine Felswand|Spacca il suolo e alza un muro di rocce|Quebra o chão e ergue um muro de rochas
z_salva: Misiles que persiguen al rival|Míssils que persegueixen el rival|Missiles that chase the rival|Des missiles qui traquent le rival|Raketen, die den Gegner jagen|Missili che inseguono il rivale|Mísseis que perseguem o rival
hoy: Hoy|Avui|Today|Du jour|Heute|Oggi|Hoje
racha: Días seguidos|Dies seguits|Day streak|Jours de suite|Tage in Folge|Giorni di fila|Dias seguidos
racha_ya: Hecho por hoy. Vuelve mañana a por el siguiente.|Fet per avui. Torna demà a pel següent.|Done for today. Come back tomorrow for the next one.|C'est fait. Reviens demain pour le suivant.|Für heute erledigt. Morgen geht es weiter.|Fatto per oggi. Torna domani per il prossimo.|Feito por hoje. Volte amanhã para o próximo.
racha_falta: Gana una partida o llega a 400 puntos para cobrar el de hoy.|Guanya una partida o arriba a 400 punts per cobrar el d'avui.|Win a match or reach 400 points to claim today's.|Gagne une partie ou atteins 400 points pour prendre celui du jour.|Gewinne eine Partie oder hol 400 Punkte, um dir den heutigen zu holen.|Vinci una partita o arriva a 400 punti per prendere quello di oggi.|Vença uma partida ou chegue a 400 pontos para receber o de hoje.
racha_dia: Día {n} seguido|Dia {n} seguit|Day {n} in a row|{n}e jour de suite|Tag {n} in Folge|Giorno {n} di fila|Dia {n} seguido
primera_dia: Primera victoria del día|Primera victòria del dia|First win of the day|Première victoire du jour|Erster Sieg des Tages|Prima vittoria del giorno|Primeira vitória do dia
encargos: Encargos de hoy|Encàrrecs d'avui|Today's jobs|Missions du jour|Aufträge für heute|Incarichi di oggi|Tarefas de hoje
en_canon: Da {n} cañonazos|Fes {n} canonades|Land {n} power shots|Fais {n} coups de canon|Schaffe {n} Kanonenschüsse|Fai {n} cannonate|Dê {n} canhonaços
en_plenos: Mete {n} bombas|Fica {n} bombes|Score {n} bombs|Marque {n} bombes|Triff {n}-mal ins Tor|Segna {n} bombe|Marque {n} bombas
en_ko: Revienta {n} coches|Rebenta {n} cotxes|Wreck {n} cars|Détruis {n} voitures|Zerstöre {n} Autos|Distruggi {n} auto|Destrua {n} carros
en_sup: Usa {n} súper|Fes servir {n} súpers|Use {n} supers|Utilise {n} supers|Nutze {n} Supers|Usa {n} super|Use {n} supers
en_limite: Mete {n} bombas al límite|Fica {n} bombes al límit|Score {n} last-second bombs|Marque {n} bombes à la limite|Triff {n}-mal im letzten Moment|Segna {n} bombe al limite|Marque {n} bombas no limite
en_embes: Embiste {n} veces|Envesteix {n} vegades|Ram {n} times|Percute {n} fois|Ramme {n}-mal|Sperona {n} volte|Atropele {n} vezes
en_armas: Usa {n} armas|Fes servir {n} armes|Use {n} weapons|Utilise {n} armes|Nutze {n} Waffen|Usa {n} armi|Use {n} armas
en_gana: Gana {n} partidas|Guanya {n} partides|Win {n} matches|Gagne {n} parties|Gewinne {n} Partien|Vinci {n} partite|Ganhe {n} partidas
en_toques: Golpea la bomba {n} veces|Colpeja la bomba {n} vegades|Hit the bomb {n} times|Frappe la bombe {n} fois|Triff die Bombe {n}-mal|Colpisci la bomba {n} volte|Bata na bomba {n} vezes
en_todos: Los tres encargos|Els tres encàrrecs|All three jobs|Les trois missions|Alle drei Aufträge|Tutti e tre gli incarichi|As três tarefas
pint_cromo: Pintura nueva: cromo|Pintura nova: crom|New paint: chrome|Nouvelle peinture : chrome|Neuer Lack: Chrom|Nuova vernice: cromo|Pintura nova: cromado
pint_lava: Pintura nueva: lava|Pintura nova: lava|New paint: lava|Nouvelle peinture : lave|Neuer Lack: Lava|Nuova vernice: lava|Pintura nova: lava
pr_racha: Premio por 7 días seguidos|Premi per 7 dies seguits|Prize for 7 days in a row|Prix pour 7 jours de suite|Preis für 7 Tage in Folge|Premio per 7 giorni di fila|Prêmio por 7 dias seguidos
pr_pesadilla: Gana 15 pruebas de Pesadilla|Guanya 15 proves de Malson|Win 15 Nightmare missions|Gagne 15 épreuves Cauchemar|Gewinne 15 Albtraum-Prüfungen|Vinci 15 prove Incubo|Ganhe 15 provas de Pesadelo
pesadilla: Pesadilla|Malson|Nightmare|Cauchemar|Albtraum|Incubo|Pesadelo
contra: contra {n}|contra {n}|vs {n}|contre {n}|gegen {n}|contro {n}|contra {n}
limite: ¡Al límite! ×1,5|Al límit! ×1,5|Last second! ×1.5|À la limite ! ×1,5|Letzte Sekunde! ×1,5|Al limite! ×1,5|No limite! ×1,5
roce: + súper|+ súper|+ super|+ super|+ Super|+ super|+ super
traga: ¡Se la ha tragado!|Se l'ha empassada!|It swallowed the bomb!|Il l'a avalée !|Er hat sie verschluckt!|L'ha ingoiata!|Engoliu!
t_tripa: ¡Embístelo con turbo por un lado o por detrás!|Envesteix-lo amb turbo pel costat o per darrere!|Boost into its side or back!|Percute-le au turbo de côté ou par-derrière !|Ramm ihn mit Turbo von der Seite oder hinten!|Speronalo col turbo di lato o da dietro!|Bata nele com turbo de lado ou por trás!
t_mecha: ¡Va a explotar! Que no te pille en tu lado|Explotarà! Que no t'enxampi al teu costat|It's about to blow! Get it off your side|Elle va exploser ! Pas de ton côté !|Gleich knallt es! Nicht auf deiner Seite!|Sta per esplodere! Via dalla tua metà!|Vai explodir! Tire-a do seu lado!
t_suelta: ¡La tienes! Apunta y toca otra vez|La tens! Apunta i torna a tocar|Got it! Aim and tap again|Tu l'as ! Vise et touche encore|Du hast sie! Zielen, nochmal tippen|Presa! Mira e tocca ancora|Você pegou! Aponte e toque de novo
j_triturador: ¡Imán gigante!|Imant gegant!|Giant magnet!|Aimant géant !|Riesenmagnet!|Magnete gigante!|Ímã gigante!
j_quitanieves: ¡Ventisca!|Torb!|Blizzard!|Blizzard !|Schneesturm!|Bufera!|Nevasca!
j_espectro: ¡Sale por el portal!|Surt pel portal!|Out of the portal!|Il sort du portail !|Aus dem Portal!|Esce dal portale!|Sai pelo portal!
j_magmatron: ¡Deja fuego a su paso!|Deixa foc al seu pas!|Trail of fire!|Traînée de feu !|Feuerspur!|Scia di fuoco!|Rastro de fogo!
j_devorador: ¡Quiere comerse la bomba!|Es vol menjar la bomba!|It wants to eat the bomb!|Il veut manger la bombe !|Er will die Bombe fressen!|Vuole mangiare la bomba!|Ele quer comer a bomba!
r_corta: Mechas cortas|Metxes curtes|Short fuses|Mèches courtes|Kurze Lunten|Micce corte|Pavios curtos
e_ko: Revienta {n} coches|Rebenta {n} cotxes|Wreck {n} cars|Détruis {n} voitures|Zerstöre {n} Autos|Distruggi {n} auto|Destrua {n} carros
e_limite: Mete {n} con menos de 3 segundos|Fica'n {n} amb menys de 3 segons|Score {n} with under 3 seconds left|Marque {n} à moins de 3 secondes|Triff {n}-mal unter 3 Sekunden|Segna {n} con meno di 3 secondi|Marque {n} com menos de 3 segundos
e_portal: Marca {n} tras pasar por un portal|Marca {n} després d'un portal|Score {n} through a portal|Marque {n} via un portail|Triff {n}-mal durch ein Portal|Segna {n} passando da un portale|Marque {n} por um portal
e_ko_1: Revienta un coche|Rebenta un cotxe|Wreck a car|Détruis une voiture|Zerstöre ein Auto|Distruggi un'auto|Destrua um carro
e_salvadas_1: Haz una salvada|Fes una salvada|Make a save|Fais un sauvetage|Rette einmal|Fai un salvataggio|Faça uma defesa
e_salvadas: Haz {n} salvadas|Fes {n} salvades|Make {n} saves|Fais {n} sauvetages|Rette {n}-mal|Fai {n} salvataggi|Faça {n} defesas
e_sup: Usa {n} súper|Fes servir {n} súpers|Use {n} supers|Utilise {n} supers|Nutze {n} Supers|Usa {n} super|Use {n} supers
e_embes: Embiste {n} veces|Envesteix {n} vegades|Ram {n} times|Percute {n} fois|Ramme {n}-mal|Sperona {n} volte|Atropele {n} vezes
e_mejorCombo: Encadena {n} jugadas|Encadena {n} jugades|Chain {n} plays|Enchaîne {n} actions|Verkette {n} Aktionen|Concatena {n} azioni|Encadeie {n} jogadas
arma: Arma|Arma|Weapon|Arme|Waffe|Arma|Arma
l_limite: Mete 20 bombas al límite|Fica 20 bombes al límit|Score 20 last-second bombs|Marque 20 bombes à la limite|Triff 20-mal im letzten Moment|Segna 20 bombe al limite|Marque 20 bombas no limite
l_racha: Juega 7 días seguidos|Juga 7 dies seguits|Play 7 days in a row|Joue 7 jours de suite|Spiele 7 Tage in Folge|Gioca 7 giorni di fila|Jogue 7 dias seguidos
l_pesa: Gana 10 pruebas de Pesadilla|Guanya 10 proves de Malson|Win 10 Nightmare missions|Gagne 10 épreuves Cauchemar|Gewinne 10 Albtraum-Prüfungen|Vinci 10 prove Incubo|Ganhe 10 provas de Pesadelo
l_ko: Revienta 25 coches|Rebenta 25 cotxes|Destroy 25 cars|Détruis 25 voitures|Zerstöre 25 Autos|Distruggi 25 auto|Destrua 25 carros
l_super: Usa 30 súper|Fes servir 30 súpers|Use 30 supers|Utilise 30 supers|Zünde 30 Super|Usa 30 super|Use 30 supers
`;
export const textos = Object.fromEntries(LENG.map(l => [l, {}]));
for (const f of T.trim().split('\n')) { const i = f.indexOf(': '), k = f.slice(0, i), v = f.slice(i + 2).split('|'); if (v.length !== LENG.length) throw new Error('faltan idiomas en ' + k + ' ' + v.length); LENG.forEach((l, j) => { textos[l][k] = v[j]; }); }
