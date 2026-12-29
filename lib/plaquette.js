/* 28/12/2026 (l'agence : « quand on tape le dossier, qu'on n'ait pas besoin de refaire la plaquette, retourner chercher les informations ») :
   LA PLAQUETTE au nom du défunt (15 × 6,5 cm d'office, imprimée à l'agence puis pressée), depuis la page d'un défunt (dossier.html).
   - Un toucher sur « Plaquette » : l'aperçu est déjà rempli par le dossier. On relit, on corrige, on imprime.
   - Le même jour, l'agence : « on met juste la date de décès et la date de naissance, juste l'année » : prénom NOM, puis « 1941 – 2026 ».
     Jamais le jour ni le mois. « Tu mets le nom de naissance, oui ou non ; les infos sont toutes reprises » : à l'écran, l'aperçu,
     ce choix (seulement si le dossier connaît le nom) et « Imprimer ». Une case ne se montre que si l'information manque ;
     « Corriger » les montre toutes. Une année absente se tape ici ; le dossier n'est jamais modifié d'ici
     (une année seule n'est pas une date de naissance) : ce qui est tapé reste sur la ligne du Journal, pour la prochaine fois.
   - Le même jour, l'agence (13 h 05) : « que tu puisses mettre année complète ou année seule ; les dimensions, les écritures, que ce soit
     diversifié » : Dates (année seule d'office), 4 écritures, 4 motifs et les plaques Peleman du tarif 2026 (FMT). Sans rien toucher :
     année seule. La mise en page suit la plaque : en hauteur, ou motif à gauche si elle est basse.
   - 29/12/2026, l'agence (photo de l'éditeur Peleman : « que ça puisse prédéfiniment se rentrer ») : d'office, la présentation qu'elle fait
     à la main : plaque 15 × 8,5 cm en haut d'une A4, écriture penchée, « Prénom NOM », « Née NOM », les années, puis « Pompes Funèbres
     BURKHARD » en petit (sur toutes les plaques d'au moins 15 × 5 cm). L'écriture est la plus proche trouvée, pas la même.
   - La feuille : un PDF A4 en taille réelle, traits de coupe aux 4 coins. PAS de miroir dans le PDF : il se règle dans l'imprimante.
   - Journal dossiers : UNE ligne par défunt, Etape PLQ. Motif « prenom=…;nom=…;nee=…;ne=1941;mort=2026 », seulement ce qui diffère
     du dossier (« non » = laissé vide). « …Mq » = le dossier ne le savait pas : dès qu'il le sait, c'est lui qui compte. Et « dates=1;fmt=…;ecr=…;motif=… » s'ils ont été changés.
   - 29/12/2026, l'agence (« on fait tout le temps les mêmes plaquettes, qu'on ait à chaque fois de multiples propositions » ; « en 3 clics » ;
     « c'est surtout pour les plaquettes de cercueil » ; « qu'on ne passe plus du tout par le site Peleman ») : Plaquette, un modèle, Imprimer.
     Les modèles (MOD) se montrent tous déjà remplis ; le choix « Motif » est devenu un modèle. « Sa photo » et « Votre image » : le fichier
     reste sur l'ordinateur, il n'est ni envoyé ni gardé.
     Au Journal : « mod=… » remplace « motif=… » (encore lu), et « phrase=… ».
   - 29/12/2026, l'agence (photos : des plaquettes 15 × 6,5 imprimées avec le gabarit 15 × 8,5, « ça donne des plaquettes dégueulasses » ; « réutiliser
     la page pour faire de l'économie, une fois la partie haute, une fois la partie basse ») : 15 × 6,5 d'office, et LA FEUILLE : 4 places de 15 × 6,5
     (3 de 15 × 8,5) sur une A4. On remplit DU BAS VERS LE HAUT : la partie imprimée se découpe en bas, le haut de la feuille reste intact, entre
     toujours le premier dans l'imprimante, et les places qui restent ne bougent pas. Le miroir de l'imprimante n'y change rien : tout est centré.
     L'ordinateur retient les places prises (localStorage, des hauteurs, aucun nom). « Avec la suivante » : plusieurs plaquettes en un seul passage.
   - 29/12/2026, l'agence : « quand c'est une femme, il y a toujours le nom de naissance, il ne faut pas le demander » : le choix Oui / Non ne reste que pour
     un homme ou une civilité inconnue. S'il manque au dossier, sa case se montre ; le même nom n'est pas écrit deux fois ; un ancien « nee=non » ne compte plus.
     « Quand on met les dates complètes, il ne faut pas mettre le mois, il faut mettre 12/09/1949 » : toujours en chiffres.
   - 29/12/2026, première vraie impression : « que ça fasse peut-être 1 mm de plus pour qu'on puisse la poser » : un contour gris à 1 mm de la plaque remplace
     les traits de coupe ; la plaque se pose dedans, face contre la feuille. La feuille était sortie à l'endroit : le miroir reste un réglage de l'imprimante
     (« Image miroir », notice Peleman), jamais dans le PDF (sinon deux miroirs) ; la fenêtre le rappelle.
   - 29/12/2026, l'agence : « que ça propose tout le temps différents motifs, différentes écritures, peut-être des fonds de couleur, de façon facile et
     diversifiée » : 8 propositions à la fois (« Autres propositions »), des fonds de couleur. Jamais sur une plaque dorée.
   - 29/12/2026, l'agence : « de la diversité : un homme, une femme, une cérémonie religieuse ou pas, des signes, des thèmes, des cadres, des moulures, des fleurs,
     des fonds » : lib/plaquette-decors.js. Les propositions se rangent par famille ; « Conseillées » (conseil) en mêle 24, différentes d'un défunt à l'autre, d'après la
     civilité et le LIEU de la cérémonie écrit au dossier (une église, un temple, une mosquée…). Jamais d'après le nom ; lieu absent ou civil : aucun signe religieux dans
     les conseillées. Tout reste accessible à tous dans les familles. « Signe » et « Cadre » se changent sur n'importe quelle proposition.
     La religion ne se garde pas : un signe religieux choisi n'est pas écrit au Journal (« choix=1 » : les propositions se rouvrent).
   - 29/12/2026, l'agence (« je vois toujours pas comment » ; « on peut faire encore beaucoup mieux, la présentation » ; « quand elle est faite, boum, validé avec un gros truc
     vert » ; « tu arrives sur la première image et on doit retourner en arrière pour tout voir : c'est pas bon » ; « surtout pas de noir ») :
     1. on arrive TOUJOURS sur toutes les plaquettes, en grand (.pq3), celle déjà choisie marquée ; 12 conseillées, puis 12 autres jamais répétées ; une famille se montre entière.
     2. on en touche une : elle est en grand (.pq1), on glisse vers les autres, chacune en 3 ambiances (ambs, modele), les réglages à côté se voient tout de suite.
     3. « Imprimer » : le grand signe vert « Plaquette faite » (.pq4), seulement si c'est noté au Journal ; « Annuler » la remet à faire.
     Les 16 modèles noirs ou très sombres sont retirés (un ancien « mod=… » inconnu rouvre les propositions). Dates complètes d'office, l'année seule si le dossier ne sait qu'elle.
     La composition soignée est dans lib/plaquette-belles.js. Au Journal : « dates=1 » ou « dates=an », « amb=… ».
  Se charge après le script de dossier.html et se sert de ses fonctions (jouDe, neeDe, scJournal, peindre…).
   PFPLAQUE.tuile(d)   l'état sous la tuile (appelé par voir())   ·   PFPLAQUE.ouvrir(d)   ·   PFPLAQUE.liste()   #sujet=plaquette : les défunts à venir */
(function(){
 "use strict";
 if(window.PFPLAQUE) return;
 const NOIR="#111";
 /* les plaques Peleman : largeur, hauteur, coin arrondi (mm), référence du tarif 2026, précision */
 const FMT={"15x6.5":[150,65,4,"SP4.0090"],"15x5":[150,50,4,"SP4.0004"],"15x8.5":[150,85,4,"SP4.0007"],"15x8.5d":[150,85,4,"SP4.0009","dorée"],"18x9":[180,90,4,"SP4.0077"],"21x6.5":[210,65,4,"SP4.0011"],"19x3.5":[190,35,3,"SP4.0091"],
  "14.2x2.2":[142,22,0,"SP4.0029","inter"],"14.2x2.2d":[142,22,0,"SP4.0030","inter dorée"],"14.2x3":[142,30,0,"SP4.0112","double inter"],"12x4":[120,40,0,"SP4.0016"],"10x3":[100,30,0,"SP4.0094"],"8.5x3":[85,30,3,"SP4.0088"],"8x5":[80,50,0,"SP4.0033","souple, pour urne"]};
 const GRP=[["Plaques",["15x6.5","15x8.5","15x8.5d","15x5","18x9","21x6.5","19x3.5"]],["Inters",["14.2x2.2","14.2x2.2d","14.2x3"]],["Petites",["12x4","10x3","8.5x3","8x5"]]];
 const DEF="15x6.5", FP=3, MG=5, PAS=1, A4H=297;                                       // d'office ; débord autour de la plaque, marge en haut et en bas de la feuille, espace entre deux places (mm)
 const cm=k=>{ const f=FMT[k], n=x=>String(x/10).replace(".",","); return n(f[0])+" × "+n(f[1])+" cm"; };
 const ECR={habituelle:"Habituelle",classique:"Classique",romaine:"Romaine",moderne:"Moderne",gravee:"Gravée",main:"Manuscrite",elegante:"Élégante"};
 /* les modèles : n = nom, f = famille, ecr = écriture d'office. Le fond : im = une image (lib/plaquette-images), img = « photo » ou « image » (un fichier choisi),
    fond = deux couleurs en dégradé, tex = un tissu par-dessus. z = la place du texte (parts de la largeur), y = la partie gardée, encre = la couleur du
    texte, voile = [côté, couleur] pour le lire, car = une étiquette claire derrière lui. sig = le signe, cad = le cadre, met = or ou argent, hors = la couleur autour du cadre.
    motif / cadre / teinte = le dessin au trait (les seuls possibles sur une plaque dorée). */
 const FAM={conseil:"Conseillées",signes:"Signes",fleurs:"Fleurs",nature:"Nature",cadres:"Cadres",tableaux:"Tableaux",matieres:"Matières",passions:"Passions",couleurs:"Couleurs",sobres:"Sobres",photo:"Photo"};
 const B1="#fff", MOD={"":{n:"Habituelle",f:"sobres",ecr:"habituelle"},croix:{n:"Croix",f:"sobres",ecr:"gravee",motif:"croix",cadre:1,teinte:"#7a5a24"},rameau:{n:"Rameau",f:"sobres",ecr:"classique",motif:"rameau",teinte:"#5c7a55"},cadre:{n:"Filet",f:"sobres",ecr:"classique",cadre:1},
  croixor:{d:1,n:"Croix fine",f:"signes",ecr:"romaine",im:"marbre",sig:"fine",encre:"#2b2723",b:{p:["#fdfdfc","#efeeeb"],im:"marbre",g:1}},rameaufin:{d:1,n:"Rameau d'olivier",f:"signes",ecr:"romaine",fond:["#f3f6ee","#dfe7d6"],sig:"brin",encre:"#2d3b2b",b:{p:["#f3f6ee","#dfe7d6"],a:"#5d7355",g:1}},croixnuit:{n:"Croix argentée",f:"signes",ecr:"elegante",fond:["#22356b","#0e1a3c"],tex:1,sig:"croixfleurie",met:"argent",encre:B1},croixaube:{d:1,n:"Croix et mer",f:"signes",ecr:"main",im:"mauve",sig:"croix",met:"argent",encre:B1,voile:["c","rgba(24,16,58,.4)"]},
  croixcadre:{d:1,n:"Croix, cadre doré",f:"signes",ecr:"romaine",fond:["#fdf8ea","#f0e4c8"],tex:1,sig:"croixfleurie",cad:"sculpte",hors:"#6d1f2b",encre:"#3a2411"},ange:{n:"Ange",f:"signes",ecr:"elegante",im:"ange",y:.25,z:[.04,.45],encre:B1,voile:["g","rgba(20,50,100,.42)"]},huguenote:{d:1,n:"Croix huguenote",f:"signes",ecr:"classique",fond:["#fbf7ee","#eadfc9"],sig:"huguenote",cad:"filet",encre:"#2d2415"},huguenotebleue:{n:"Huguenote, fond bleu",f:"signes",ecr:"romaine",fond:["#24406e","#13264a"],tex:1,sig:"huguenote",encre:B1},
  orthodoxe:{d:1,n:"Croix orthodoxe",f:"signes",ecr:"romaine",fond:["#6b1826","#3f0c16"],tex:1,sig:"orthodoxe",encre:"#fff6e2"},orthodoxeclaire:{d:1,n:"Orthodoxe, marbre",f:"signes",ecr:"classique",im:"marbre",sig:"orthodoxe",encre:"#2b2620"},david:{d:1,n:"Étoile à six branches",f:"signes",ecr:"romaine",fond:["#22427f","#122650"],tex:1,sig:"david",met:"argent",encre:B1},davidclaire:{d:1,n:"Étoile, marbre",f:"signes",ecr:"classique",im:"marbre",sig:"david",encre:"#1c2f57"},
  croissant:{d:1,n:"Croissant",f:"signes",ecr:"romaine",fond:["#0f5a47","#063328"],tex:1,sig:"croissant",encre:"#fff8e4"},croissantclair:{d:1,n:"Croissant, marbre",f:"signes",ecr:"classique",im:"marbre",sig:"croissant",encre:"#0d4335"},dharma:{d:1,n:"Roue du dharma",f:"signes",ecr:"romaine",fond:["#8c2f1b","#57160c"],tex:1,sig:"dharma",encre:"#fff3d6"},lotus:{d:1,n:"Lotus",f:"signes",ecr:"elegante",im:"nenuphar",z:[.05,.51],sig:"dharma",encre:"#26381f",voile:["g","rgba(240,244,232,.86)"],b:{p:["#f1f4ea","#d3dfca"],im:"nenuphar",cx:0,cy:.5,zo:1.1,bord:[.42,.68],z:[.05,.54],g:1}},
  colombe:{n:"Colombe",f:"signes",ecr:"elegante",im:"nuages",y:.2,sig:"colombe",met:"argent",encre:B1,voile:["c","rgba(20,60,130,.38)"]},vie:{d:1,n:"Arbre de vie",f:"signes",ecr:"romaine",fond:["#eef3e6","#cfdcc4"],sig:"arbre",cad:"filet",encre:"#26381f"},coeur:{n:"Cœur",f:"signes",ecr:"elegante",fond:["#fdf0ef","#efcdd0"],sig:"coeur",encre:"#5a1f30"},infini:{n:"Infini",f:"signes",ecr:"romaine",fond:["#4d7ea6","#2c557a"],tex:1,sig:"infini",met:"argent",encre:B1},
  vienuit:{n:"Arbre de vie, vert",f:"signes",ecr:"romaine",fond:["#4b7a5b","#2c5340"],tex:1,sig:"arbre",encre:"#fbf4df"},
  roses:{d:1,n:"Roses",f:"fleurs",ecr:"elegante",im:"roses",z:[.38,.73],encre:"#4a2030",b:{p:["#ffffff","#fdfbfa"],im:"roses",flip:1,cx:0,cy:.42,zo:1.12,bord:[.45,.72],z:[.07,.56],g:1,a:"#b98f41"}},magnolia:{n:"Magnolia",f:"fleurs",ecr:"main",im:"magnolia",z:[.04,.53],encre:B1,voile:["g","rgba(70,28,30,.5)"]},
  pivoine:{n:"Pivoine",f:"fleurs",ecr:"elegante",im:"pivoine",z:[.03,.39],encre:B1,voile:["g","rgba(6,32,14,.72)"]},lavande:{d:1,n:"Lavande",f:"fleurs",ecr:"elegante",im:"lavande",encre:"#33264f",voile:["c","rgba(248,244,255,.72)"],b:{p:["#f3f0f7","#ddd6ea"],im:"lavande",cx:1,cy:.4,zo:1.15,bord:[.3,.8],z:[.07,.56],g:1,a:"#7d6aa8"}},coquelicots:{d:1,n:"Coquelicots",f:"fleurs",ecr:"classique",im:"coquelicots",z:[.06,.52],encre:"#2d2415",car:1},
  cerisier:{d:1,n:"Cerisier",f:"fleurs",ecr:"elegante",im:"cerisier",z:[.06,.47],encre:"#4c1d33",car:1},tournesols:{d:1,n:"Tournesols",f:"fleurs",ecr:"elegante",im:"tournesols",z:[.06,.46],encre:"#3d2a08",car:1,b:{p:["#fffdf3","#fbf0c9"],im:"tournesols",cx:1,cy:.5,bord:[.44,.74],z:[.07,.54],g:1,a:"#b9861f"}},nenuphar:{d:1,n:"Nénuphar",f:"fleurs",ecr:"romaine",im:"nenuphar",z:[.04,.5],encre:"#26381f",voile:["g","rgba(240,244,232,.86)"],b:{p:["#f1f4ea","#d3dfca"],im:"nenuphar",cx:0,cy:.5,zo:1.1,bord:[.42,.68],z:[.07,.54],g:1,a:"#b0607c"}},
  couchant:{n:"Coucher de soleil",f:"nature",ecr:"main",im:"couchant",encre:B1,voile:["c","rgba(28,12,20,.6)"]},lac:{d:1,n:"Lac",f:"nature",ecr:"moderne",im:"lac",encre:B1,voile:["c","rgba(3,18,42,.6)"]},arbre:{d:1,n:"Le grand arbre",f:"nature",ecr:"romaine",im:"arbre",z:[.04,.47],encre:"#3a2212",voile:["g","rgba(250,222,180,.4)"],b:{p:["#f0d3a8","#dfb27c"],im:"arbre",cx:0,cy:.5,zo:1.22,bord:[.12,.66],z:[.07,.56],g:1,a:"#7a5530"}},
  mauve:{d:1,n:"Mer mauve",f:"nature",ecr:"romaine",im:"mauve",encre:B1,voile:["c","rgba(30,20,66,.36)"],b:{p:["#5a4c86","#3c3260"],im:"mauve",cy:.5,a:"rgba(255,255,255,.85)",ombre:"rgba(30,16,60,.55)",voile:["rgba(48,34,92,.4)",.5,.45,.5]}},sommet:{d:1,n:"Sommets",f:"nature",ecr:"romaine",im:"sommet",encre:B1,voile:["c","rgba(12,24,48,.6)"],b:{p:["#7d97b0","#54708c"],im:"sommet",cx:0,cy:.2,zo:1.3,bord:[.18,.72],z:[.06,.52],g:1,a:"rgba(255,255,255,.8)",ombre:"rgba(10,28,48,.45)"}},
  chemin:{d:1,n:"Le chemin",f:"nature",ecr:"romaine",im:"chemin",z:[.04,.42],encre:"#26321f",voile:["g","rgba(255,250,238,.62)"],b:{p:["#f6f3ea","#e6e2cf"],im:"chemin",cx:0,cy:.3,zo:1.15,bord:[.2,.66],z:[.07,.52],g:1,a:"#7f8a5a"}},nuages:{d:1,n:"Mer de nuages",f:"nature",ecr:"main",im:"nuages",y:.25,encre:B1,voile:["c","rgba(20,50,110,.42)"]},champ:{n:"Champ fleuri",f:"nature",ecr:"moderne",im:"champ",encre:B1,voile:["c","rgba(8,24,26,.64)"]},cygne:{d:1,n:"Cygne",f:"nature",ecr:"elegante",im:"cygne",z:[.04,.54],encre:B1,voile:["g","rgba(14,20,34,.45)"]},
  baroque:{n:"Moulure dorée",f:"cadres",ecr:"romaine",im:"marbre",cad:"sculpte",encre:"#2b2620"},rocaille:{n:"Rocaille",f:"cadres",ecr:"elegante",fond:["#7a1c2c","#4a0d18"],tex:1,cad:"rocaille",encre:"#fff3dc"},argente:{n:"Moulure argentée",f:"cadres",ecr:"gravee",fond:["#2a3f74","#14224a"],tex:1,cad:"argent",encre:B1},boiserie:{n:"Boiserie ivoire",f:"cadres",ecr:"classique",fond:["#fffdf6","#f3ead5"],hors:"#e6d9bc",cad:"ivoire",encre:"#3d2f1c"},
  emeraude:{n:"Émeraude",f:"cadres",ecr:"elegante",fond:["#0f5a47","#063328"],tex:1,cad:"rocaille",encre:"#fff8e4"},perle:{n:"Gris perle",f:"cadres",ecr:"elegante",fond:["#f7f7f9","#dfe1e8"],tex:1,cad:"argent",encre:"#2c3140"},moulurerose:{n:"Rose ancien",f:"cadres",ecr:"elegante",fond:["#fbeceb","#eec9cc"],tex:1,cad:"ivoire",encre:"#5a1f30"},
  corbeille:{n:"Corbeille de roses",f:"tableaux",ecr:"elegante",im:"corbeille",z:[.04,.46],encre:"#fff3dc"},vangogh:{d:1,n:"Van Gogh",f:"tableaux",ecr:"main",im:"vangogh",z:[.06,.56],encre:"#1f3140",car:1},voiliers:{d:1,n:"Voiliers",f:"tableaux",ecr:"romaine",im:"voiliers",y:.3,encre:"#3f2018",voile:["c","rgba(250,226,200,.5)"],b:{p:["#ecd0b0","#dba987"],im:"voiliers",cx:.3,cy:.45,zo:1.1,bord:[.15,.68],z:[.07,.54],g:1,a:"#8a5038"}},monet:{d:1,n:"Monet",f:"tableaux",ecr:"elegante",im:"monet",encre:"#173a2c",car:1},
  encre:{d:1,n:"Roses anciennes",f:"tableaux",ecr:"elegante",im:"encre",z:[.04,.5],encre:"#43251f",b:{p:["#cfbca9","#cbb7a3"],im:"encre",cx:0,cy:.4,zo:1.16,z:[.07,.54],g:1,a:"#8a5a4a"}},brume:{n:"Matin de brume",f:"tableaux",ecr:"classique",im:"brume",y:.35,cad:"rocaille",hors:"#3a3018",encre:"#2e2512",voile:["c","rgba(245,236,205,.4)"]},
  marbre:{d:1,n:"Marbre blanc",f:"matieres",ecr:"gravee",im:"marbre",encre:"#2b2b30"},bois:{n:"Bois",f:"matieres",ecr:"classique",im:"bois",encre:"#2d1c10",car:1},soie:{n:"Soie dorée",f:"matieres",ecr:"romaine",im:"soie",encre:"#3a230a",voile:["c","rgba(255,236,196,.42)"]},
  brocart:{n:"Brocart bleu",f:"matieres",ecr:"elegante",fond:["#27407c","#14234c"],tex:1,cad:"filet",encre:"#fbf1d8"},
  partition:{n:"Musique",f:"passions",ecr:"elegante",im:"partition",encre:"#2d2415",car:1},barque:{n:"Pêche, la barque",f:"passions",ecr:"classique",im:"barque",encre:B1,voile:["c","rgba(4,24,20,.66)"]},chevreuils:{n:"Forêt, chevreuils",f:"passions",ecr:"gravee",im:"chevreuils",z:[.48,.97],encre:B1,voile:["d","rgba(14,28,8,.78)"]},
  livres:{d:1,n:"Livres",f:"passions",ecr:"classique",im:"livres",z:[.04,.47],encre:"#3a2418"},champignon:{n:"Champignons",f:"passions",ecr:"classique",im:"champignon",z:[.04,.42],encre:B1},
  berger:{n:"Berger allemand",f:"passions",ecr:"classique",im:"berger",z:[.5,.97],encre:B1,voile:["d","rgba(92,76,58,.72)"]},chat:{n:"Chat",f:"passions",ecr:"main",im:"chat",z:[.04,.42],encre:B1},papillon:{n:"Papillon",f:"passions",ecr:"elegante",im:"papillon",z:[.04,.46],encre:B1},
  ciel:{d:1,n:"Ciel",f:"couleurs",ecr:"main",fond:["#cfe3f5","#f6fafe"],encre:"#17354f"},nuit:{d:1,n:"Bleu nuit et or",f:"couleurs",ecr:"romaine",fond:["#22386b","#152449"],tex:1,encre:"#f0dda8",cad:"filet",teinte:"#c9b37e",b:{p:["#22386b","#152449"],soie:.28,e:"or"}},sauge:{n:"Vert sauge",f:"couleurs",ecr:"moderne",fond:["#dfe9d8","#c9d9c0"],encre:"#233322",motif:"rameau",teinte:"#4f6e49"},ivoire:{d:1,n:"Ivoire et or",f:"couleurs",ecr:"romaine",fond:["#fdfaf2","#f1e8d6"],encre:"#3b2f22",cad:"filet",b:{p:["#fdfaf2","#f1e8d6"]}},
  lilas:{n:"Lilas",f:"couleurs",ecr:"habituelle",fond:["#eee9f8","#cdc1e6"],encre:"#2c2147"},ardoise:{d:1,n:"Gris bleu",f:"couleurs",ecr:"romaine",fond:["#7f8fa3","#56677d"],encre:B1,cad:"filet",met:"argent",b:{p:["#7f8fa3","#56677d"],a:"rgba(255,255,255,.85)"}},poudre:{d:1,n:"Rose poudré",f:"couleurs",ecr:"main",fond:["#fbeceb","#efcbcd"],encre:"#4a1f2a"},bordeaux:{d:1,n:"Bordeaux",f:"couleurs",ecr:"romaine",fond:["#75202f","#47101b"],encre:"#fff3e4",cad:"filet"},
  photo:{n:"Sa photo",f:"photo",ecr:"classique",img:"photo",pose:"ovale"},image:{n:"Votre image",f:"photo",ecr:"classique",img:"image",pose:"fond"}}, PAGE=12;
 const SIG={"":"Aucun",fine:"Croix fine",brin:"Rameau d'olivier",croix:"Croix",croixfleurie:"Croix fleurie",huguenote:"Croix huguenote",orthodoxe:"Croix orthodoxe",david:"Étoile à six branches",croissant:"Croissant et étoile",dharma:"Roue du dharma",colombe:"Colombe",arbre:"Arbre de vie",coeur:"Cœur",infini:"Infini",laurier:"Laurier",mineur:"Marteaux de mineur"};
 const CAD={"":"Aucun",filet:"Filet doré",sculpte:"Moulure dorée",rocaille:"Rocaille dorée",argent:"Moulure argentée",ivoire:"Boiserie ivoire"};
 /* les signes d'une religion (un modèle, ou le signe ajouté) : proposés d'abord si le lieu de la cérémonie le dit, jamais écrits au Journal */
 const REL={fine:1,croix:1,croixfleurie:1,huguenote:2,orthodoxe:3,david:4,croissant:5,dharma:6}, relM=m=>REL[MOD[m].sig]||(m==="croix"||m==="ange"?1:0);
 /* la même plaquette en 3 ambiances : telle quelle, et deux autres. Un papier change de couleur ; une photo se fond dans un papier clair, ou prend le ton d'une photo ancienne. */
 const PAP={ivoire:["Ivoire",["#fdfaf2","#f1e8d6"],"#3b2f22"],ciel:["Bleu doux",["#eef4fa","#cfdfee"],"#20384f"],rose:["Rose doux",["#fcf1f0","#f0d0d3"],"#54283a"],claire:["Claire",["#fffdf8","#f3ecdf"],"#33291e"],ancienne:["Ancienne",["#f8eed9","#e8d6b4"],"#4a3115"]};
 const UNI={marbre:1,bois:1,soie:1,partition:1}, IVO={croixcadre:1,huguenote:1,boiserie:1,ivoire:1}, CIE={ciel:1,perle:1};
 const ambs=m=>{ const M=MOD[m]; if(M.img||!(M.im||M.fond)) return []; return M.im&&!UNI[M.im]?["",M.b&&M.b.bord&&/^#[ef]/i.test(M.b.p[0])?"ciel":"claire","ancienne"]:["",IVO[m]?"rose":"ivoire",CIE[m]?"rose":"ciel"]; };
 function modele(v){ const m=v.mod||"", M=MOD[m], a=v.amb&&ambs(m).includes(v.amb)&&PAP[v.amb]; if(!a||!soigne(v)) return M; const [,p,e]=a, N={...M,encre:e,voile:0,car:0,ombre:0,met:M.im&&!UNI[M.im]?M.met:0};
  if(!M.im||UNI[M.im]) return {...N,im:0,tex:0,fond:p,b:M.b&&{...M.b,p,im:0,soie:0,e,a:"or",ombre:"",voile:0}};
  const B=M.b||{}, droite=M.z&&M.z[0]>.4; return {...N,fond:p,z:[.07,.54],b:{p,im:M.im,flip:droite?1:B.flip,cx:B.cx??(M.z?.5:.8),cy:B.cy??M.y??.5,zo:Math.max(1.12,B.zo||1),bord:B.bord&&B.bord[0]>.25?B.bord:[.34,.74],z:[.07,.54],g:1,e,a:"or",teinte:v.amb==="ancienne"?["#a47a45","color",.82]:0}}; }
 const coul=m=>{ const M=MOD[m]; return !!(M.im||M.img||M.fond||M.sig||M.cad); };
 const dore=k=>/d$/.test(k), ALUI={photo:1,image:1};                                   // plaque dorée : le blanc ne s'imprime pas, seulement les modèles au trait
 const T=v=>String(v??"").replace(/\s+/g," ").trim(), CH={nee:"nee",dn:"ne",dd:"mort"};
 let D=null, V=null, W=null, occupe=false, DES=null;                                    // le défunt, ce qu'on sait de lui, la fenêtre

 /* ---------- l'écriture : la même sur tous les postes (sinon l'aperçu et l'impression changeraient d'un ordinateur à l'autre) ---------- */
 const LAT="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122", EXT="U+0100-0130,U+0132-0151,U+0154-02BA,U+02BD-02C5,U+02C7-02CC,U+1E00-1E9F,U+1EF2-1EFF";
 let POL=null;
 function police(){ if(POL) return POL;
  const L2=[], f=(nom,fich,w,s)=>[["latin",LAT],["latin-ext",EXT]].forEach(([n,u])=>{ const x=new FontFace(nom,`url("lib/police/${fich.replace("*",n)}.woff2") format("woff2")`,{weight:w,style:s,unicodeRange:u}); document.fonts.add(x); L2.push(x.load()); });
  f("PlaquetteBask","baskerville-*-400-normal","400","normal"); f("PlaquetteBask","baskerville-*-400-italic","400","italic"); f("PlaquetteBask","baskerville-*-700-normal","700","normal");
  f("PlaquetteInter","inter-*","100 900","normal"); f("PlaquetteGrav","cinzel-*-600-normal","600","normal"); f("PlaquetteHab","patrick-hand-*-400-normal","400","normal"); f("PlaquetteMain","dancing-script-*-600-normal","600","normal");
  f("PlaquetteRom","cormorant-garamond-*-600-normal","600","normal"); f("PlaquetteRom","cormorant-garamond-*-500-italic","500","italic"); f("PlaquetteEleg","great-vibes-*-400-normal","400","normal");
  return POL=Promise.all(L2).catch(e=>{ POL=null; throw e; }); }
 /* les décors : chargés une fois, à la première ouverture ; une image qui arrive repeint la fenêtre */
 const fichier=src=>new Promise((ok,ko)=>{ const e=document.createElement("script"); e.src=src; e.onload=ok; e.onerror=()=>{ e.remove(); ko(new Error("dessins")); }; document.head.appendChild(e); });
 function dessins(){ return DES||(DES=window.PFDECOR&&window.PFBELLES?Promise.resolve():Promise.all([window.PFDECOR||fichier("lib/plaquette-decors.js"),window.PFBELLES||fichier("lib/plaquette-belles.js")]).then(()=>{ let t=0; PFDECOR.quand=()=>{ clearTimeout(t); t=setTimeout(repeindre,60); }; },e=>{ DES=null; throw e; })); }
 /* g = le nom, p = le prénom (s'il a la sienne), i = « née … », t = les dates ; le nombre ajuste la taille d'une écriture à l'autre */
 const SER=',"Times New Roman",serif', B="PlaquetteBask"+SER, RO="PlaquetteRom"+SER, POLICES={habituelle:{g:["400","PlaquetteHab,cursive",1],i:["400","PlaquetteHab,cursive",1],t:["400","PlaquetteHab,cursive",1],penche:.2,tailles:[10.4,7.8,7.6,3.9],vides:[5.2,4.2,3.6]},classique:{g:["700",B,1],i:["italic 400",B,1],t:["400",B,1]},moderne:{g:["700","PlaquetteInter,Arial,sans-serif",1],i:["400","PlaquetteInter,Arial,sans-serif",1],t:["400","PlaquetteInter,Arial,sans-serif",1]},
  gravee:{g:["600","PlaquetteGrav"+SER,1.06],i:["600","PlaquetteGrav"+SER,.9],t:["600","PlaquetteGrav"+SER,1]},romaine:{g:["600",RO,1.22],i:["italic 500",RO,1.24],t:["400",B,.95]},elegante:{p:["400","PlaquetteEleg,cursive",1.62],g:["600",RO,1.14],i:["italic 500",RO,1.24],t:["400",B,.95]},main:{p:["600","PlaquetteMain,cursive",1.45],g:["700",B,.92],i:["italic 400",B,1],t:["400",B,1]}};

 /* ---------- les années : « 12/05/1941 », « 1941-05-12 » ou « 1941 » → 1941 ---------- */
 const an=v=>{ const m=/^(?:(\d{4})(?:-\d{2}-\d{2}.*)?|\d{1,2}[\/.\-]\d{1,2}[\/.\-](\d{4}))$/.exec(T(v)), n=m?+(m[1]||m[2]):0; return n>1850&&n<=new Date().getFullYear()?String(n):""; };
 /* la date entière : « 12/05/1941 » ou « 1941-05-12… » → 12/05/1941, seulement si ce jour a existé */
 const jour=v=>{ v=T(v); let m=/^(\d{4})-(\d{2})-(\d{2})(T.*)?$/.exec(v), a; if(m){ const x=m[4]?new Date(v):new Date(+m[1],m[2]-1,+m[3]); a=[x.getDate(),x.getMonth()+1,x.getFullYear()]; } else { m=/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(v); if(!m) return ""; a=[+m[1],+m[2],+m[3]]; }
  const x=new Date(a[2],a[1]-1,a[0]); return x.getDate()===a[0]&&x.getMonth()===a[1]-1&&a[2]>1850&&x<=new Date()?String(a[0]).padStart(2,"0")+"/"+String(a[1]).padStart(2,"0")+"/"+a[2]:""; };
 const rang=v=>v.split("/").reverse().join("");
 const premier=(...l)=>{ for(const v of l){ const x=an(v); if(x) return l.map(jour).find(j=>j&&an(j)===x)||x; } return ""; };      // la date entière si une source la sait, sinon l'année

 /* ---------- ce que le dossier sait ---------- */
 function dossierDit(d){ const i=d.inf||{}, s=d.sais&&d.sais.d||{}, l=d.loc||{}, r=d.reg||{}, f=r.faits||{}, n=typeof NEUF==="object"&&NEUF[d.k]||{};
  return {prenom:beauP(d.prenom||""),nom:T(d.nom).toUpperCase(),nee:neeDe(d)||T(f.NeeNom).toUpperCase(),dn:premier(i.Naissance,s.naiss,l.naiss,f.Naissance,r.dn,n.dn),dd:premier(d.dd,i.Deces,s.deces,l.deces,f.Deces,r.dd)}; }
 /* ce que le dossier sait dans la forme choisie : l'année, ou la date entière */
 const su=(d,plein=V&&V.plein)=>{ const X=dossierDit(d), f=plein?jour:an; X.an={dn:an(X.dn),dd:an(X.dd)}; X.dn=f(X.dn); X.dd=f(X.dd); return X; };
 const ligne=d=>PLUS.jou?jouDe(d).filter(f=>f.Etape==="PLQ"&&f.Etat!=="Annulé").sort((a,b)=>Date.parse(b.Quand)-Date.parse(a.Quand))[0]||null:null;
 const mot=(f,k)=>{ const m=new RegExp("(?:^|;)"+k+"=([^;]*)").exec(f&&f.Motif||""); return m?m[1]:""; };

 /* ---------- le dessin : le même pour l'aperçu et pour l'impression ; c = contexte à l'échelle du millimètre ---------- */
 const mel=(x,y,k)=>x+(y-x)*k;
 function croix(c,x,y,h){ const w=h*.6, e=h*.085; c.fillRect(x-e/2,y,e,h); c.fillRect(x-w/2,y+h*.27,w,e); }
 function rameau(c,x,y,l){ c.save(); c.translate(x,y); c.scale(l/100,l/100); c.lineWidth=1.3; c.strokeStyle=c.fillStyle; c.lineCap="round";       // 100 de long, centré
  const P=t=>[mel(-48,48,t),9*Math.sin(t*Math.PI)-4]; c.beginPath(); for(let i=0;i<=30;i++){ const p=P(i/30); i?c.lineTo(...p):c.moveTo(...p); } c.stroke();
  const f=(t,s,g)=>{ const [a,b]=P(t), pente=Math.atan2(9*Math.PI*Math.cos(t*Math.PI),96); c.save(); c.translate(a,b); c.rotate(pente+s*.62); c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(g*.5,-g*.24,g,0); c.quadraticCurveTo(g*.5,g*.24,0,0); c.fill(); c.restore(); };
  for(let i=0;i<7;i++){ const t=.1+i*.125, g=mel(19,14,i/6); f(t,-1,g); f(t+.05,1,g); } f(.97,0,14); c.restore(); }
 function cadre(c,L,H,r){ const m=Math.min(3.2,H*.075), t=(d,e)=>{ c.lineWidth=e; c.beginPath(); c.roundRect(d,d,L-2*d,H-2*d,Math.max(0,r-d*.5)); c.stroke(); }; c.strokeStyle=c.fillStyle; t(m,.5); if(H>=40) t(m+1.3,.2); }
 /* remplit le cadre x, y, l, h sans déformer ; px, py = la partie qu'on garde (0 à 1) */
 function couvre(c,g,x,y,l,h,px,py){ const L=g.naturalWidth||g.width, H=g.naturalHeight||g.height, k=Math.max(l/L,h/H), a=l/k, b=h/k; c.drawImage(g,(L-a)*px,(H-b)*py,a,b,x,y,l,h); }
 /* l'image du modèle ; rend [début, hauteur] de la place qui reste au texte. Elle dépasse la plaque de 3 mm (FP), comme chez Peleman : pas de bord blanc si la plaque est posée un peu de travers. */
 function decor(c,v,M,L,H){ const g=v.photo, large=L/H>2.6, px=v.px??.5, py=v.py??.3;
  if(M.pose==="ovale"){ const e=cadreM(v,H)?mm(H)+1.2:0, h=(H-2*e)*(e?.9:.8), l=h*.76, x=e+(e?2.5:Math.min(9,L*.06)), y=(H-h)/2; c.save(); c.beginPath(); c.ellipse(x+l/2,y+h/2,l/2,h/2,0,0,7); c.save(); c.clip(); if(g) couvre(c,g,x,y,l,h,px,py); else { c.fillStyle="#e3e6ec"; c.fillRect(x,y,l,h); c.fillStyle="#aab3c2"; c.beginPath(); c.arc(x+l/2,y+h*.4,l*.2,0,7); c.fill(); c.beginPath(); c.ellipse(x+l/2,y+h*.95,l*.42,h*.32,0,0,7); c.fill(); } c.restore(); c.beginPath(); c.ellipse(x+l/2,y+h/2,l/2,h/2,0,0,7); c.lineWidth=.6; c.strokeStyle="#a88f5e"; c.stroke(); c.restore(); return x+l; }
  if(g){ couvre(c,g,-FP,-FP,L+2*FP,H+2*FP,px,py); c.fillStyle="rgba(255,255,255,.6)"; c.fillRect(-FP,-FP,L+2*FP,H+2*FP); }
  else { c.fillStyle="#e9ecf1"; c.fillRect(0,0,L,H); c.fillStyle="#d5dae3"; c.beginPath(); c.moveTo(0,H); c.lineTo(L*.28,H*.42); c.lineTo(L*.5,H*.8); c.lineTo(L*.7,H*.55); c.lineTo(L,H); c.fill(); c.beginPath(); c.arc(L*.86,H*.2,H*.09,0,7); c.fill(); } return 0; }
 /* le cadre sculpté : à 2 mm du bord (la plaque peut être posée un peu de travers) ; mm = son bord intérieur. Trop fine : un filet. */
 const cadreM=(v,H)=>v.cad&&v.cad!=="filet"&&H>=40, mm=H=>2+Math.max(5,Math.min(8.4,H*.112));
 /* le fond d'un modèle : couleur, tissu, image, voile */
 function fondDe(c,v,M,L,H){ const x=-FP, l=L+2*FP, h=H+2*FP, deg=(a,b,k)=>{ const g=c.createLinearGradient(...a,...b); k.forEach(([p,z])=>g.addColorStop(p,z)); return g; }, clair=/^#[0-6]/.test(M.encre||NOIR);
  const peint=()=>{ if(M.fond){ c.fillStyle=deg([0,-FP],[L*.25,H+FP],[[0,M.fond[0]],[1,M.fond[1]]]); c.fillRect(x,x,l,h); }
   const g=window.PFDECOR&&(M.im||M.tex)?PFDECOR.img(M.im||"damas",v.grand):null;
   if(M.tex&&g){ c.save(); c.globalCompositeOperation="soft-light"; c.globalAlpha=clair?.34:.5; couvre(c,g,x,x,l,h,.5,.3); c.restore(); }
   if(M.im){ if(g) couvre(c,g,x,x,l,h,.5,M.y??.5); else { c.fillStyle=clair?"#ecebe8":"#3c424c"; c.fillRect(x,x,l,h); } }
   if(M.voile){ const [d,k]=M.voile, z=k.replace(/[\d.]+\)$/,"0)"); c.fillStyle=d==="g"?deg([0,0],[L*.72,0],[[0,k],[.55,k],[1,z]]):d==="d"?deg([L*.28,0],[L,0],[[0,z],[.45,k],[1,k]]):k; if(d==="c"){ c.save(); c.translate(L/2,H/2); c.scale(L*.56,H*.8); const q=c.createRadialGradient(0,0,0,0,0,1); q.addColorStop(0,k); q.addColorStop(.5,k); q.addColorStop(1,z); c.fillStyle=q; c.fillRect(-2,-2,4,4); c.restore(); } else c.fillRect(x,x,l,h); } };
  if(M.hors&&cadreM(v,H)){ c.fillStyle=M.hors; c.fillRect(x,x,l,h); const e=mm(H)-1.5; c.save(); c.beginPath(); c.rect(e,e,L-2*e,H-2*e); c.clip(); peint(); c.restore(); } else peint(); }
 /* les dates et le nom de naissance, comme ils s'écrivent */
 const ecrits=v=>({nee:v.nee?(v.homme?"Né ":"Née ")+v.nee:"",dates:[v.dn,v.dd].map(x=>v.plein?jour(x):an(x)).filter(Boolean).join(" – ")});
 /* la composition soignée (lib/plaquette-belles.js) : toutes les plaques d'au moins 4 cm de haut, sauf les modèles au trait et les plaques dorées */
 const soigne=v=>{ const [L,H]=FMT[v.fmt]; return !!window.PFBELLES&&!!window.PFDECOR&&H>=40&&L/H<=3.3&&!dore(v.fmt)&&!!(coul(v.mod||"")||v.sig||v.cad); };
 function belle(c,v,M,L,H){ const B=PFBELLES, grd=cadreM(v,H), ech=c.getTransform().a||1, clair=!/^#[0-6]/.test(M.encre||NOIR), b={e:M.encre||"#2b2723",a:"or",g:!!M.z||M.pose==="ovale"||!!v.sig,ombre:clair&&(M.im||M.img)?"rgba(0,0,0,.5)":"",...M.b};
  if(M.b) B.fond(c,b,L,H,v.grand); else fondDe(c,v,M,L,H); const deb=M.img?decor(c,v,M,L,H):0, m=grd?mm(H)+4.4:v.cad?Math.min(11,H*.17):Math.min(9,H*.14), z=b.z||M.z||[0,1], x0=Math.max(m,deb?deb+Math.min(7,L*.045):L*z[0]), x1=Math.min(L-m,L*z[1]);
  if(M.car){ c.save(); c.beginPath(); c.rect(-FP,-FP,L+2*FP,H+2*FP); c.clip(); c.translate((x0+x1)/2,H/2); c.scale((x1-x0)*.86,H*1.05); const q=c.createRadialGradient(0,0,0,0,0,1); [[0,.94],[.45,.9],[.75,.5],[1,0]].forEach(([p,a])=>q.addColorStop(p,`rgba(255,252,246,${a})`)); c.fillStyle=q; c.fillRect(-9,-9,18,18); c.restore(); }
  if(grd) PFDECOR.cadre(c,v.cad,2,2,L-4,H-4,mm(H)-2); else if(v.cad) B.filet(c,L,H,b.a);
  let sig=null; if(v.sig){ let h=grd||x1-x0<L*.6?H*.42:H*.56; const l=(x1-x0)*.27; if(B.a(v.sig)){ sig=B.signe(v.sig,h,b.a); if(sig.w>l) sig=B.signe(v.sig,h*l/sig.w,b.a); }
   else { const s=PFDECOR.signe(v.sig,M.met||(v.cad==="argent"?"argent":"or"),h*ech); if(h*s.rapport>l) h=l/s.rapport; const f=h/(s.toile.height/(1+2*s.marge)); sig={w:h*s.rapport,h,pose:c=>c.drawImage(s.toile,-s.toile.width*f/2,-s.toile.height*f/2,s.toile.width*f,s.toile.height*f)}; } }
  B.texte(c,v,b,L,H,ecrits(v),{x0,x1,m,ecr:v.ecr,sig}); }
 function dessiner(c,v0,fond){ const M=modele(v0), v={...v0,sig:v0.sig??M.sig??"",cad:v0.cad??M.cad??""}, [L,H,coin]=FMT[v.fmt], P=POLICES[v.ecr], motif=v.sig?"":M.motif||"", trait=M.teinte||(v.cad?"#b8903f":NOIR), u=H/65, bas=L/H>4, cote=L/H>2.6||motif==="rameau", grd=cadreM(v,H), k0=!grd&&!!(M.cadre||v.cad); c.fillStyle=fond||"#fff"; c.fillRect(-FP,-FP,L+2*FP,H+2*FP);
  if(!v.prenom&&!v.nom&&!coul(v.mod||"")) return; if(soigne(v)) return belle(c,v,M,L,H); fondDe(c,v,M,L,H); const deb=M.img?decor(c,v,M,L,H):0, Hz=H, ech=c.getTransform().a||1; if(grd&&window.PFDECOR) PFDECOR.cadre(c,v.cad,2,2,L-4,H-4,mm(H)-2); c.fillStyle=M.encre||NOIR; c.textAlign="left"; c.textBaseline="alphabetic";
  /* la place du texte : la plaque sans ses marges, ou la zone du modèle ; le signe se met à sa gauche */
  const bord=grd?mm(H)+Math.min(5,L*.03):Math.min(9,L*.06)+(k0?H<40?1:2.5:0), z0=Math.max(bord,deb?deb+Math.min(5,L*.035):M.z?L*M.z[0]:0), z1=Math.min(L-(deb&&!grd?Math.min(5,L*.035):bord),M.z?L*M.z[1]:L), dessin=!!motif;
  let sg=null, sh=0, sw=0; if(v.sig&&window.PFDECOR){ sh=grd||z1-z0<L*.6?H*.44:H*.58; if(bas) sh=H*.68; sg=PFDECOR.signe({fine:"croix",brin:"laurier"}[v.sig]||v.sig,M.met||(v.cad==="argent"?"argent":"or"),sh*ech); const m=(z1-z0)*.27; if(sh*sg.rapport>m) sh=m/sg.rapport; sw=sh*sg.rapport; }
  const mw=sg?sw:!dessin||!cote?0:motif==="croix"?H*.36:H*.26, G=z0+(mw?mw+Math.min(6,H*.1):0), large=z1-G, R=[];
  const larg=m=>m.reduce((s,[t,p])=>{ c.font=p[0]+" 10px "+p[1]; return s+c.measureText(t).width/10*p[2]; },0);                 // pour une taille de 1
  const ajout=(m,taille,avant)=>{ m=m.filter(x=>x[0]); R.push({m,taille:Math.min(taille*u,large/larg(m)),avant:avant*u}); };
  if(!v.prenom&&!v.nom) return; const [t1,t2,t3,t4]=!bas&&P.tailles||[13.5,7,v.plein?7.6:9.5,3.6], [v1,v2,v3]=P.vides||[4.4,6.2,5]; const pp=P.p||P.g, un=[[v.prenom&&v.nom?v.prenom+" ":v.prenom,pp],[v.nom,P.g]].filter(x=>x[0]);
  let tn=t1; if(bas) ajout(un,24,0); else if(!P.p&&larg(un)*Math.min(t1,9.5)*u<=large) ajout(un,t1,0);                                               // sur une ligne tant que ça reste grand ; sinon prénom puis nom
  else { const max=n=>Math.min(Math.min(t1,11),large/larg([[n,P.g]])/u); let N=v.nom?[v.nom]:[];                                              // un nom long se coupe à l'espace ou au trait d'union, plutôt que de devenir minuscule
    if(v.nom&&max(v.nom)<7){ const b=[...v.nom.matchAll(/[ -]/g)].map(m=>[v.nom.slice(0,m.index+(m[0]==="-"?1:0)),v.nom.slice(m.index+1)]).sort((a,b)=>Math.min(...b.map(max))-Math.min(...a.map(max)))[0]; if(b&&Math.min(...b.map(max))>max(v.nom)*1.25) N=b; }
    tn=N.length?Math.min(...N.map(max)):t1; if(v.prenom) ajout([[v.prenom,pp]],Math.min(t1,11,tn*1.7),0); N.forEach((n,i)=>ajout([[n,P.g]],tn,i?2.2:P.p&&v.prenom?5:3.4)); }
  const {nee,dates:t}=ecrits(v);
  if(nee&&!bas) ajout([[nee,P.i]],Math.min(t2,tn*.85),v1);
  const tb=bas?15:t3, avec=x=>bas&&nee?[[nee+(x?"   ·   ":""),P.i],[x,P.t]]:[[x,P.t]];
  if(t||bas&&nee) ajout(avec(t),tb,bas?11:v2);
  if(v.phrase&&!bas) ajout([[v.phrase,["italic 400",B,1]]],5.6,v3);
  const maison=L>=150&&H>=50; if(maison) ajout([["Pompes Funèbres BURKHARD",P.t]],t4,v3);
  const ht=r=>r.taille*.76*Math.max(...r.m.map(x=>x[1]===P.p?.9*x[1][2]:x[1][2])), mh=dessin&&!cote?13*u:0, marge=grd?mm(H)+2.4:Math.max(H*.1,k0?Math.min(3.2,H*.075)+2.2:0,M.car?7:0), ma=mh?4.5*u:0;
  let tout=R.reduce((s,r,i)=>s+ht(r)+(i?r.avant:0),0)+mh+ma; const k=Math.min(1,(Hz-2*marge)/tout); tout*=k; let y=(Hz-tout)/2;     // trop haut : tout rétrécit ensemble
  const encre=c.fillStyle; if(M.car&&!grd){ const lt=Math.max(...R.map(r=>larg(r.m)*r.taille*k)), x=(mw?z0:G+(large-lt)/2)-7*Math.min(1,u), X=mw?z1+5:G+(large+lt)/2+7*Math.min(1,u), q=Math.max(1.6,Math.min(y-(bas?2:4.6),y)); const e=(d,r)=>{ c.beginPath(); c.roundRect(x+d,q+d,X-x-2*d,H-2*q-2*d,r); }; c.fillStyle="rgba(255,253,248,.86)"; e(0,2.6); c.fill(); if(!bas){ c.lineWidth=.3; c.strokeStyle="#a88f5e"; e(1.1,1.8); c.stroke(); } }
  else if(M.car){ c.fillStyle="rgba(255,253,248,.8)"; const e=mm(H)-.2; c.fillRect(e,e,L-2*e,H-2*e); }
  if(sg){ const f=sh/(sg.toile.height*(1/(1+2*sg.marge))), a=sg.toile.width*f, b=sg.toile.height*f; c.drawImage(sg.toile,z0+sw/2-a/2,H/2-b/2,a,b); }
  c.fillStyle=trait;
  if(mh){ croix(c,L/2,y,mh*k); y+=(mh+ma)*k; }
  if(mw&&!sg){ if(motif==="croix") croix(c,bord+mw/2,H*.2,H*.6); else { c.save(); c.translate(bord+mw/2,H/2); c.rotate(-Math.PI/2); rameau(c,0,0,H*.74); c.restore(); } }
  if(k0) cadre(c,L,H,coin); c.fillStyle=encre;
  if(M.im&&!M.car&&!/^#[0-6]/.test(M.encre)){ c.shadowColor="rgba(0,0,0,.55)"; c.shadowBlur=1.4*ech; }
  R.forEach((r,i)=>{ y+=((i?r.avant:0)+ht(r))*k; const z=r.taille*k; let x=G+(large-larg(r.m)*z)/2; r.m.forEach(([t,p])=>{ c.font=p[0]+" "+z*p[2]+"px "+p[1]; if(P.penche){ c.save(); c.transform(1,0,-P.penche,1,x+P.penche*z*.35,y); c.fillText(t,0,0); c.restore(); } else c.fillText(t,x,y); x+=c.measureText(t).width; }); }); c.shadowBlur=0; c.shadowColor="transparent"; }
 function image(v,ppp,d=0){ const [l,h]=FMT[v.fmt], L=l+2*d, H=h+2*d, k=ppp/25.4, e=document.createElement("canvas"); e.width=Math.round(L*k); e.height=Math.round(H*k); const c=e.getContext("2d"); c.scale(e.width/L,e.height/H); c.translate(d,d); dessiner(c,{...v,grand:true},"#fff"); return e; }

 /* ---------- la feuille : les places prises, en partant du bas (liste de hauteurs en mm) ---------- */
 const CLE="pfb_plq_feuille", CLA="pfb_plq_attente", large=k=>FMT[k][0]>180, haut=k=>FMT[k][1]+2*FP, pied=F=>F.reduce((s,h)=>s+h+PAS,MG);
 const tient=(F,l)=>!l.length||pied(F.concat(l.slice(0,-1)))+l[l.length-1]<=A4H-MG;
 /* la feuille resservie et « Avec la suivante » attendent l'essai sur du papier ordinaire (sens de la feuille, feuille raccourcie) : seule la page d'essai les montre.
    Éteint : une plaquette par feuille, en haut, comme avant. */
 const RESSERT=window.PFPLAQUE_ESSAI===true;
 let FEU=null, ATT=null;                                                                // ATT : les plaquettes qui attendent la suivante [{k,v}], le temps de l'onglet
 const lireF=()=>{ if(!RESSERT) return []; try{ const x=JSON.parse(localStorage.getItem(CLE)||"[]"); FEU=Array.isArray(x)&&x.every(h=>h>0&&h<A4H)&&pied(x)<=A4H?x:[]; }catch(e){ FEU=FEU||[]; } return FEU.slice(); };
 const garderF=F=>{ if(!RESSERT) return; FEU=F; try{ localStorage.setItem(CLE,JSON.stringify(F)); }catch(e){} };
 const att=()=>{ if(!RESSERT) return []; if(!ATT){ try{ ATT=JSON.parse(sessionStorage.getItem(CLA)||"[]").filter(x=>x&&x.k&&x.v&&FMT[x.v.fmt]&&MOD[x.v.mod]); }catch(e){ ATT=[]; } } return ATT; };
 const garderA=L=>{ if(!RESSERT) return; ATT=L; try{ sessionStorage.setItem(CLA,JSON.stringify(L.filter(x=>!x.v.photo))); }catch(e){} };      // une photo n'est jamais écrite sur l'ordinateur
 const autres=()=>att().filter(x=>x.k!==D.k);

 /* ---------- le PDF : A4, taille réelle ; L = les plaquettes, F = les places déjà prises ---------- */
 /* le contour où poser la plaque : 1 mm autour, coins ronds (p = points par mm) */
 function contour(x,y,l,h,r,n){ const d=1.15, k=.5523; x-=d; y-=d; l+=2*d; h+=2*d; r+=d; const q=r*(1-k), P=(...a)=>a.map(n).join(" ");
  return `${P(x+r,y)} m ${P(x+l-r,y)} l ${P(x+l-q,y,x+l,y+q,x+l,y+r)} c ${P(x+l,y+h-r)} l ${P(x+l,y+h-q,x+l-q,y+h,x+l-r,y+h)} c ${P(x+r,y+h)} l ${P(x+q,y+h,x,y+h-q,x,y+h-r)} c ${P(x,y+r)} l ${P(x,y+q,x+q,y,x+r,y)} c s`; }
 /* les décors de ces plaquettes, en grand : sans eux on n'imprime pas */
 async function pretes(L){ if(!L.some(v=>coul(v.mod)||v.sig||v.cad)) return; await dessins(); await PFDECOR.pret(L.flatMap(v=>{ const M=MOD[v.mod], k=v.cad??M.cad; return [M.im,M.tex&&"damas",k&&k!=="filet"&&"cadre-"+k].filter(Boolean); })); }
 async function pdf(L0,F=[]){ const L=[].concat(L0).map(v=>({fmt:DEF,ecr:"habituelle",mod:"",...v})); await police(); await pretes(L);
  const pay=large(L[0].fmt), LP=pay?297:210, HP=pay?210:A4H, p=72/25.4, n=x=>(x*p).toFixed(3), I=[], S=[], C=[]; let bas=pay||!RESSERT?HP-13-FMT[L[0].fmt][1]-FP:pied(F);      // plus de 18 cm : la feuille en paysage, une seule plaque en haut
  for(const v of L){ const [l,h]=FMT[v.fmt], e=image(v,600,FP), X=(LP-l)/2, Y=bas+FP; bas+=h+2*FP+PAS;
   I.push({l:e.width,h:e.height,J:new Uint8Array(await (await new Promise((ok,ko)=>e.toBlob(b=>b?ok(b):ko(new Error("image")),"image/jpeg",.98))).arrayBuffer())}); C.push(`q ${n(l+2*FP)} 0 0 ${n(h+2*FP)} ${n(X-FP)} ${n(Y-FP)} cm /I${I.length} Do Q`);
S.push(contour(X,Y,l,h,FMT[v.fmt][2],n)); }
  if(RESSERT&&!pay&&!F.length) S.push(`${n(8)} ${n(A4H-26)} m ${n(8)} ${n(A4H-12)} l S`,`${n(5.5)} ${n(A4H-15.5)} m ${n(8)} ${n(A4H-12)} l ${n(10.5)} ${n(A4H-15.5)} l S`);               // la flèche : le côté qui va au fond du bac
  const flux=C.join("\n")+"\n1 G 0.9 w\n"+S.join("\n")+"\n0.55 G 0.3 w\n"+S.join("\n"), N=4+I.length;
  const E=new TextEncoder(), P=[], off=[]; let t=0; const add=x=>{ const u=typeof x==="string"?E.encode(x):x; P.push(u); t+=u.length; }, obj=(i,...x)=>{ off[i]=t; add(i+" 0 obj\n"); x.forEach(add); add("\nendobj\n"); };
  add("%PDF-1.7\n"); obj(1,"<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>"); obj(2,"<</Type/Pages/Kids[3 0 R]/Count 1>>");
  obj(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${n(LP)} ${n(HP)}]/Resources<</XObject<<${I.map((_,i)=>`/I${i+1} ${5+i} 0 R`).join("")}>>>>/Contents 4 0 R>>`);
  obj(4,`<</Length ${flux.length}>>\nstream\n${flux}\nendstream`);
  I.forEach(({l,h,J},i)=>obj(5+i,`<</Type/XObject/Subtype/Image/Width ${l}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${J.length}>>\nstream\n`,J,"\nendstream"));
  const x=t; add(`xref\n0 ${N+1}\n0000000000 65535 f \n`+Array.from({length:N},(_,i)=>i+1).map(i=>String(off[i]).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<</Size ${N+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(P,{type:"application/pdf"}); }

 /* ---------- la fenêtre ---------- */
 const $$=s=>W.querySelector(s), PHR=["À jamais dans nos cœurs","Avec tout notre amour","Repose en paix"];
 function fenetre(){ if(W) return; const st=document.createElement("style");
  st.textContent=`#pPlq{border:0;border-radius:26px;padding:26px 30px 28px;width:min(820px,calc(100vw - 24px));max-height:calc(100dvh - 24px);box-sizing:border-box;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.18);color:#1d1d1f;background:#fff}
#pPlq::backdrop{background:rgba(245,245,247,.75);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
#pPlq h2{margin:0 90px 16px 0;font-size:28px;letter-spacing:-.3px}#pPlq .pqF{position:absolute;top:22px;right:24px;font:inherit;font-size:16px;font-weight:600;color:#0071e3;background:none;border:0;cursor:pointer;padding:8px}
#pPlq .pqA{background:#eef0f3;border-radius:20px;padding:26px;display:flex;justify-content:center}#pPlq canvas{display:block;width:100%;max-width:560px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.18),0 8px 22px rgba(0,0,0,.12)}
#pPlq .pqG{display:flex;flex-wrap:wrap;gap:14px;margin-top:20px}#pPlq .pqG>div{flex:1 1 30%;min-width:0}#pPlq .pqG:not(:has(>div:not([hidden]))){display:none}#pPlq .pqL{display:grid;grid-template-columns:1fr 1fr;gap:16px 28px;margin-top:20px}#pPlq .pqL>.pqW{grid-column:1/-1}#pPlq .pqO{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:17px;font-weight:700}#pPlq .pqO[hidden]{display:none}#pPlq .pqS{display:flex;flex:none;width:200px;background:#ececf0;border-radius:14px;padding:4px;box-sizing:border-box}#pPlq .pqS button{flex:1;font:inherit;font-size:16px;font-weight:600;border:0;border-radius:11px;background:none;color:#515154;cursor:pointer;min-height:42px}#pPlq .pqS button[aria-pressed=true]{background:#fff;color:#1d1d1f;box-shadow:0 1px 4px rgba(0,0,0,.16)}#pPlq .pqC{display:block;margin:12px auto 0;font:inherit;font-size:16px;font-weight:600;color:#0071e3;background:none;border:0;padding:8px 14px;cursor:pointer}#pPlq .pqS button{white-space:nowrap}#pPlq .pq-dates .pqS{width:226px}#pPlq .pq-dates button{font-size:15px;padding:0 4px}#pPlq .pqS.pqX{width:auto;flex:1;max-width:560px}#pPlq select{font:inherit;font-size:17px;font-weight:600;color:#1d1d1f;background:#fff;border:1.5px solid #d2d2d7;border-radius:14px;padding:8px 12px;min-height:50px;flex:1;min-width:0;max-width:560px}#pPlq .pqG label{display:block;font-size:15px;font-weight:700;margin:0 0 6px 2px}
#pPlq input{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:18px;font-weight:600;color:#1d1d1f;background:#fff;border:1.5px solid #d2d2d7;border-radius:14px;padding:10px 14px;min-height:50px}
#pPlq input:focus{outline:3px solid rgba(0,113,227,.25);border-color:#0071e3}#pPlq input::placeholder{color:#a1a1a6;font-weight:500}#pPlq .pqV input{border-color:#e08a00;background:#fffaf2}
#pPlq .pqN{display:block;margin:6px 2px 0;font-size:14px;line-height:1.35;color:#6e6e73}#pPlq .pqN:empty{display:none}#pPlq .pqN.or{color:#9a5b00}
#pPlq .pqGo{position:sticky;bottom:0;z-index:2;box-shadow:0 0 0 8px #fff,0 26px 0 8px #fff;display:block;width:100%;margin-top:22px;min-height:56px;font:inherit;font-size:19px;font-weight:700;color:#fff;background:#0071e3;border:0;border-radius:16px;cursor:pointer}#pPlq .pqGo:disabled{background:#c7c7cc;cursor:default}
#pPlq .pqM{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}#pPlq .pqM button{font:inherit;font-size:16px;font-weight:600;color:#1d1d1f;background:#f5f5f7;border:0;border-radius:18px;padding:12px 12px 11px;cursor:pointer;min-width:0;display:flex;flex-direction:column;justify-content:space-between;gap:10px;align-items:center}#pPlq .pqM button[aria-pressed=true]{box-shadow:0 0 0 3px #0071e3}#pPlq .pqM canvas{margin:auto 0;box-shadow:0 1px 2px rgba(0,0,0,.18),0 4px 12px rgba(0,0,0,.1)}
#pPlq .pqPlus{display:block;margin:18px auto 0;font:inherit;font-size:17px;font-weight:600;color:#0060c5;background:#eaf3fe;border:0;border-radius:14px;padding:13px 24px;cursor:pointer}#pPlq [hidden]{display:none!important}
#pPlq .pqR{font:inherit;font-size:16px;font-weight:600;color:#0071e3;background:none;border:0;cursor:pointer;padding:0 8px 10px 0;margin-top:-8px}#pPlq .pqP{display:block;margin:14px auto 0;font:inherit;font-size:16px;font-weight:600;color:#0060c5;background:#eaf3fe;border:0;border-radius:14px;padding:12px 20px;cursor:pointer}#pPlq .pqA canvas.gl{cursor:grab;touch-action:none}
#pPlq .pqU{display:flex;gap:22px;align-items:center;margin-top:22px;padding:18px;background:#f5f5f7;border-radius:18px}#pPlq .pqZ{position:relative;flex:none;width:141px;height:200px;background:#fff;border-radius:3px;box-shadow:0 1px 2px rgba(0,0,0,.2),0 4px 12px rgba(0,0,0,.08)}#pPlq .pqZ button{position:absolute;left:50%;transform:translateX(-50%);box-sizing:border-box;padding:0;margin:0;font:600 13px/1 inherit;font-family:inherit;border-radius:4px;border:1.5px dashed #b9b9c0;background:#fff;color:#6e6e73;cursor:pointer;overflow:hidden}
#pPlq .pqZ .pris{border:0;background:repeating-linear-gradient(135deg,#dcdce1 0 4px,#ececf0 4px 8px);cursor:default}#pPlq .pqZ .pris:not(:disabled){cursor:pointer}#pPlq .pqZ .ici{border:0;background:#0071e3;color:#fff}#pPlq .pqZ .avec{border:0;background:#7ab5f0;color:#fff;cursor:default}
#pPlq .pqZ .libre{cursor:default}#pPlq .pqT{min-width:0;flex:1}#pPlq .pqT b{font-size:18px}#pPlq .pqT p{margin:4px 0 0;font-size:16px;line-height:1.4;color:#3a3a3c}#pPlq .pqT p:empty{display:none}#pPlq .pqT .pqT2{color:#9a5b00}#pPlq .pqNv{margin-top:8px;font:inherit;font-size:16px;font-weight:600;color:#0060c5;background:none;border:0;padding:8px 0;cursor:pointer}
#pPlq .pqFa{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 20px}#pPlq .pqFa button{flex:none;font:inherit;font-size:16px;font-weight:600;color:#1d1d1f;background:#f0f0f3;border:0;border-radius:20px;padding:10px 14px;min-height:44px;cursor:pointer}#pPlq .pqFa button[aria-pressed=true]{background:#dcebfd;color:#0055b3}#pPlq .pq-ecr .pqS{flex-wrap:wrap}#pPlq .pq-ecr button{flex:1 1 24%}
#pPlq .pqI,#pPlq .pqC{position:relative;z-index:3}
#pPlq.gr{width:min(1560px,calc(100vw - 32px))}#pPlq .pqNm{margin:-10px 90px 18px 0;font-size:19px;font-weight:600;color:#515154}
#pPlq .pqFt{display:flex;align-items:center;gap:14px;margin:0 0 18px;padding:12px 12px 12px 18px;background:#e6f6ea;color:#1c7a37;border-radius:16px;font-size:18px;font-weight:700}#pPlq .pqFt button{margin-left:auto;font:inherit;font-size:16px;font-weight:600;color:#1c7a37;background:#fff;border:0;border-radius:12px;padding:10px 16px;cursor:pointer}
#pPlq .pqM{grid-template-columns:repeat(3,minmax(0,1fr));gap:24px 26px}#pPlq .pqM button{background:none;padding:0;border-radius:14px;gap:10px;font-size:17px;justify-content:flex-start}#pPlq .pqM canvas{max-width:none;margin:0;transition:transform .18s}#pPlq .pqM button:hover canvas{transform:scale(1.015)}#pPlq .pqM button[aria-pressed=true]{box-shadow:none;color:#0060c5}#pPlq .pqM button[aria-pressed=true] canvas{outline:4px solid #0071e3;outline-offset:3px}
#pPlq .pq1{display:grid;grid-template-columns:minmax(0,1fr) 430px;gap:4px 44px;align-items:start}#pPlq .pq1>.pqR{grid-column:1/-1;justify-self:start}#pPlq .pqCa{container-type:inline-size;margin:0 -6px}#pPlq .pqD{display:flex;gap:18px;padding:14px 8cqw 38px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}#pPlq .pqD::-webkit-scrollbar{display:none}
#pPlq .pqD button{flex:none;width:84cqw;scroll-snap-align:center;border:0;background:none;padding:0;cursor:pointer;display:flex;align-items:center;transform:scale(.94);opacity:.5;transition:transform .25s,opacity .25s}#pPlq .pqD button[aria-pressed=true]{transform:none;opacity:1}#pPlq .pqD canvas{max-width:none;box-shadow:0 1px 2px rgba(0,0,0,.2),0 8px 20px rgba(0,0,0,.15)}#pPlq .pqD button:focus-visible{outline:0}#pPlq .pqD button:focus-visible canvas{outline:3px solid #0071e3;outline-offset:4px}#pPlq .pqA{background:none;padding:14px 8% 26px}#pPlq .pqA canvas{max-width:none}
#pPlq .pqH{display:flex;align-items:center;justify-content:center;gap:20px;min-height:48px}#pPlq .pqH b{font-size:21px;min-width:210px;text-align:center}#pPlq .pqH button{width:48px;height:48px;border-radius:50%;border:0;background:#f0f0f3;color:#1d1d1f;font:600 24px/1 Arial,sans-serif;padding:0 0 3px;cursor:pointer}#pPlq .pqH button:disabled{opacity:.3;cursor:default}
#pPlq .pqAm{display:flex;justify-content:center;gap:20px;margin:22px 0 6px}#pPlq .pqAm button{flex:0 1 210px;min-width:0;font:inherit;font-size:16px;font-weight:600;color:#1d1d1f;background:none;border:0;padding:0;cursor:pointer;display:flex;flex-direction:column;gap:9px;align-items:center}#pPlq .pqAm canvas{max-width:none;box-shadow:0 1px 2px rgba(0,0,0,.18),0 4px 12px rgba(0,0,0,.1)}#pPlq .pqAm button[aria-pressed=true]{color:#0060c5}#pPlq .pqAm button[aria-pressed=true] canvas{outline:3px solid #0071e3;outline-offset:3px}
#pPlq .pqDr .pqG{flex-direction:column;margin:0 0 18px}#pPlq .pqDr .pqG:not(:has(>div:not([hidden]))){display:none}#pPlq .pqL{display:flex;flex-direction:column;gap:18px;margin:0}#pPlq .pqO{display:block;font-size:16px}#pPlq .pqO>span,#pPlq .pqO>label{display:block;margin:0 0 7px 2px}#pPlq .pqO .pqS,#pPlq .pqO select{width:100%;max-width:none}#pPlq .pq-dates .pqS{width:100%}#pPlq .pq-dates button{font-size:16px}#pPlq .pqO input{margin-top:8px}
#pPlq .pq-ecr .pqS{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:none;padding:0}#pPlq .pq-ecr button{min-width:0;min-height:50px;font-size:20px;font-weight:400;color:#1d1d1f;background:#f5f5f7;border-radius:14px;overflow:hidden;text-overflow:ellipsis;padding:4px 10px}#pPlq .pq-ecr button:first-child{order:9}#pPlq .pq-ecr button[aria-pressed=true]{background:#fff;box-shadow:0 0 0 3px #0071e3}
#pPlq .pqDr{display:flex;flex-direction:column}#pPlq.tt .pqDr .pqG{order:1;margin:20px 0 0}#pPlq .pq0{order:2}
@media(min-width:1101px){#pPlq .pqGa{position:sticky;top:0}#pPlq.tt .pqDr .pqG{display:grid;grid-template-columns:1fr 1fr;gap:14px 12px}#pPlq .pq0{position:sticky;bottom:-28px;z-index:3;background:#fff;padding:2px 0 10px}#pPlq .pq0 .pqGo{position:static;box-shadow:none;margin-top:14px}}
@media(max-width:1100px){#pPlq .pq0>*{order:2}#pPlq .pq1{grid-template-columns:minmax(0,1fr);gap:0}#pPlq .pqGa,#pPlq .pqDr,#pPlq .pq0{display:contents}#pPlq .pqDr .pqG{margin-top:18px}#pPlq .pqL{margin-top:18px}#pPlq .pqM{grid-template-columns:1fr 1fr}}
#pPlq .pq4{text-align:center;padding:16px 0 6px}#pPlq .pqOk{width:128px;height:128px;border-radius:50%;background:#30b455;margin:0 auto 20px;display:flex;align-items:center;justify-content:center;box-shadow:0 16px 36px rgba(48,180,85,.35);animation:pqOk .45s cubic-bezier(.2,1.5,.4,1) both}#pPlq .pqOk svg{width:70px;height:70px;fill:none;stroke:#fff;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:24;animation:pqTr .35s .3s ease-out both}@keyframes pqOk{from{transform:scale(.3);opacity:0}}@keyframes pqTr{from{stroke-dashoffset:24}to{stroke-dashoffset:0}}@media(prefers-reduced-motion:reduce){#pPlq .pqOk,#pPlq .pqOk svg{animation:none}#pPlq .pqD button{transition:none}}
#pPlq .pq4 h3{margin:0;font-size:36px;letter-spacing:-.5px;color:#1c7a37}#pPlq .pq4 p{margin:6px 0 22px;font-size:19px;color:#515154}#pPlq .pq4 canvas{max-width:400px;margin:0 auto;box-shadow:0 1px 2px rgba(0,0,0,.2),0 10px 26px rgba(0,0,0,.16)}#pPlq .pqGo.pqRe{position:static;box-shadow:none;max-width:460px;margin:28px auto 0}
#pPlq .pqRa{margin:20px 0 -8px;text-align:center;font-size:16px;line-height:1.45;color:#3a3a3c;text-wrap:balance}#pPlq .pqI{margin:10px 0 0;text-align:center;font-size:14px;color:#6e6e73}#pPlq .pqE,#pPlq .pqE1{margin:12px 0 0;text-align:center;color:#b3261e;font-weight:600;font-size:15px}#pPlq .pqE:empty,#pPlq .pqE1:empty{display:none}
@media(max-width:700px){#pPlq{padding:20px 16px 22px;border-radius:22px}#pPlq h2{font-size:24px}#pPlq .pqF{top:14px;right:12px}#pPlq .pqNm{margin:-10px 80px 14px 0;font-size:17px}#pPlq .pqFa{flex-wrap:nowrap;overflow-x:auto;margin:0 -16px 14px;padding:0 16px 4px;scrollbar-width:none}#pPlq .pqFa::-webkit-scrollbar{display:none}#pPlq .pqM{grid-template-columns:minmax(0,1fr);gap:20px}#pPlq .pqCa{margin:0 -16px}#pPlq .pqD{gap:12px;padding-top:8px;padding-bottom:18px}#pPlq .pqA{padding:8px 0 18px}#pPlq .pqH{min-height:0}#pPlq .pqH button{display:none}#pPlq .pqH b{font-size:19px}#pPlq .pqAm{gap:12px;margin-top:16px}#pPlq .pqAm button{font-size:14px}#pPlq .pq4{padding-top:44px}}`;
  document.head.appendChild(st);
  W=document.createElement("dialog"); W.id="pPlq"; W.className="no-pf"; W.setAttribute("aria-labelledby","pqT");
  const c=(k,l,a)=>`<div class="pq_${k}${k==="nee"?" pqNee":""}"><label for="pq_${k}">${l}</label><input id="pq_${k}" autocomplete="off" spellcheck="false"${a||""}><span class="pqN" id="pqn_${k}" role="status"></span></div>`;
  const choix=(k,l,o,x)=>`<div class="pqO pq-${k}${x?" pqW":""}"><span id="pql_${k}">${l}</span><div class="pqS${x?" pqX":""}" data-c="${k}" role="group" aria-labelledby="pql_${k}">${(k==="nee"?["1",""]:k==="dates"?["an","1"]:Object.keys(o)).map(v=>`<button type="button" data-v="${v}">${o[v]}</button>`).join("")}</div></div>`;
  W.innerHTML=`<button type="button" class="pqF">Fermer</button><h2 id="pqT">Plaquette</h2><p class="pqNm"></p>
<div class="pq3"><div class="pqFt"><span>✓ Plaquette faite</span><button type="button" class="pqAn">Annuler</button></div><div class="pqFa" role="group" aria-label="Familles"></div><div class="pqM"></div><button type="button" class="pqPlus">Autres propositions</button><p class="pqE1" role="alert"></p></div>
<div class="pq1"><button type="button" class="pqR">‹ Toutes les plaquettes</button><div class="pqGa"><div class="pqCa"><div class="pqD" role="group" aria-label="Les plaquettes"></div></div><div class="pqA"><canvas role="img"></canvas></div><div class="pqH"><button type="button" data-p="-1" aria-label="Plaquette précédente">‹</button><b aria-live="polite"></b><button type="button" data-p="1" aria-label="Plaquette suivante">›</button></div><button type="button" class="pqP"></button><input type="file" accept="image/*" class="pqFi" hidden aria-label="Choisir une image"><div class="pqAm" role="group" aria-label="Ambiances"></div></div>
<div class="pqDr"><div class="pqG">${c("prenom","Prénom")}${c("nom","NOM",' autocapitalize="characters"')}${c("nee","Nom de naissance",' autocapitalize="characters"')}${c("dn","Année de naissance",' inputmode="numeric" maxlength="10"')}${c("dd","Année de décès",' inputmode="numeric" maxlength="10"')}</div>
<div class="pqL">${choix("dates","Dates",{an:"Année seule",1:"Complètes"})}${choix("nee","Nom de naissance",{1:"Oui","":"Non"})}${choix("ecr","Écriture",ECR,1)}
<div class="pqO pq-phrase"><label for="pq_ph">Phrase</label><select id="pq_ph">${["Aucune",...PHR,"Une autre…"].map((t,i,L)=>`<option value="${i===0?"":i===L.length-1?"+":t}">${t}</option>`).join("")}</select><input id="pq_phrase" autocomplete="off" maxlength="60" aria-label="Votre phrase" placeholder="Votre phrase"></div>
<div class="pqO pqPl2"><label for="pq_fmt">Dimensions</label><select id="pq_fmt">${GRP.map(([g,l])=>`<optgroup label="${g}">${l.map(k=>`<option value="${k}">${cm(k)}${FMT[k][4]?" · "+FMT[k][4]:""}</option>`).join("")}</optgroup>`).join("")}</select></div>${[["sig","Signe",SIG],["cad","Cadre",CAD]].map(([k,n,o])=>`<div class="pqO pqPl2 pq-${k}"><label for="pq_${k}">${n}</label><select id="pq_${k}">${Object.keys(o).map(v=>`<option value="${v}">${o[v]}</option>`).join("")}</select></div>`).join("")}</div>
<div class="pqU"><div class="pqZ" role="group" aria-label="La feuille"></div><div class="pqT"><b></b><p class="pqT1"></p><p class="pqT2"></p><button type="button" class="pqNv">Feuille neuve</button></div></div>
<div class="pq0"><button type="button" class="pqC pqCo">Plus de réglages</button><p class="pqE" role="alert"></p><button type="button" class="pqGo">Imprimer</button><button type="button" class="pqC pqAv">Imprimer avec la suivante</button><p class="pqRa">Papier de transfert, réglage <b>Image miroir</b> : le texte sort à l'envers.</p><p class="pqI"></p></div></div></div>
<div class="pq4" role="status"><div class="pqOk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.6l4.6 4.6L19 7.6"/></svg></div><h3>Plaquette faite</h3><p></p><canvas aria-hidden="true"></canvas><button type="button" class="pqGo pqRe">Retour au dossier</button><button type="button" class="pqC pqAn2">Annuler</button></div>`;
  document.body.appendChild(W);
  $$(".pqF").onclick=()=>W.close(); W.addEventListener("click",e=>{ if(e.target===W) W.close(); });
  W.querySelectorAll("input").forEach(i=>i.addEventListener("input",()=>{ $$(".pqE").textContent=""; montrer(); }));
  W.querySelectorAll(".pqS").forEach(g=>{ g.onclick=e=>{ const b=e.target.closest("button"); if(!b) return; const v=b.dataset.v, c=g.dataset.c; if(c==="nee") V.nee=!!v; else if(c==="dates") forme(v==="1"); else V[c]=v; $$(".pqE").textContent=""; montrer(); }; });
  $$('[data-c=ecr]').querySelectorAll("button").forEach(b=>{ const p=POLICES[b.dataset.v]; b.style.setProperty("font-family",(p.p||p.g)[1],"important"); });
  $$(".pqM").onclick=e=>{ const b=e.target.closest("button"); if(b) prendre(b.dataset.m); }; $$(".pqPlus").onclick=()=>{ V.page++; grille(); W.scrollTop=0; $$(".pqM button").focus({preventScroll:true}); };
  $$(".pqR").onclick=()=>aller(3); W.addEventListener("cancel",e=>{ if(V&&V.vue===1){ e.preventDefault(); aller(3); } });      // Échap : d'abord revenir à toutes les plaquettes
  $$(".pqAm").onclick=e=>{ const b=e.target.closest("button"); if(b){ V.amb=b.dataset.a; montrer(true); } };
  $$("#pq_ph").onchange=e=>{ const v=e.target.value, i=$$("#pq_phrase"); V.libre=v==="+"; i.value=V.libre?"":v; montrer(true); if(V.libre) i.focus(); };
  { const d=$$(".pqD"); let t=0; d.addEventListener("scroll",()=>{ clearTimeout(t); t=setTimeout(()=>{ if(!V||V.vue!==1||!d.clientWidth) return; const m=d.scrollLeft+d.clientWidth/2, b=[...d.children].sort((a,b)=>Math.abs(a.offsetLeft+a.offsetWidth/2-m)-Math.abs(b.offsetLeft+b.offsetWidth/2-m))[0]; if(b&&b.dataset.m!==V.mod) devantVoir(b.dataset.m); },90); },{passive:true});
   d.onclick=e=>{ const b=e.target.closest("button"); if(b) devantVoir(b.dataset.m,true); }; $$(".pqH").onclick=e=>{ const b=e.target.closest("button"); if(b) pas(+b.dataset.p); };
   W.addEventListener("keydown",e=>{ if(V&&V.vue===1&&V.dev&&!ALUI[V.mod]&&!/^(INPUT|SELECT)$/.test(e.target.tagName)&&/^Arrow(Left|Right)$/.test(e.key)){ e.preventDefault(); pas(e.key==="ArrowRight"?1:-1); } }); window.addEventListener("resize",()=>{ if(W.open&&V&&V.vue===1) centrer(false); }); }
  $$(".pqRe").onclick=()=>W.close(); $$(".pqAn2").onclick=$$(".pqAn").onclick=annuler; $$(".pqP").onclick=()=>$$(".pqFi").click(); $$(".pqFi").onchange=e=>{ const f=e.target.files[0]; e.target.value=""; if(f) poser(f); };
  { const e=$$(".pqA canvas"); let g=null; e.onpointerdown=x=>{ if(!V.photo||!ALUI[V.mod]) return; g=[x.clientX,x.clientY,V.px,V.py]; e.setPointerCapture(x.pointerId); }; e.onpointermove=x=>{ if(!g) return; const b=n=>Math.max(0,Math.min(1,n)); V.px=b(g[2]-(x.clientX-g[0])/e.clientWidth*1.6); V.py=b(g[3]-(x.clientY-g[1])/e.clientHeight*1.6); montrer(); }; e.onpointerup=e.onpointercancel=()=>{ g=null; }; }
  $$("#pq_fmt").onchange=e=>{ V.fmt=e.target.value; montrer(); }; ["sig","cad"].forEach(k=>$$("#pq_"+k).onchange=e=>{ V[k]=e.target.value; $$(".pqE").textContent=""; montrer(); });
  $$(".pqFa").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; V.fam=b.dataset.f; V.page=0; grille(); W.scrollTop=0; };
  ["dn","dd"].forEach(c=>$$("#pq_"+c).addEventListener("input",e=>{ if(!V.plein||!/^insert/.test(e.inputType||"")) return; const i=e.target, d=i.value.replace(/\D/g,"").slice(0,8), v=d.length<2?d:d.length<4?d.slice(0,2)+"/"+d.slice(2):d.slice(0,2)+"/"+d.slice(2,4)+"/"+d.slice(4); if(v!==i.value){ i.value=v; montrer(); } }));
  $$(".pqCo").onclick=()=>{ V.tout=true; montrer(true); $$("#pq_fmt").focus(); };
  $$(".pqNv").onclick=()=>{ V.feu=[]; montrer(); };
  $$(".pqZ").onclick=e=>{ const b=e.target.closest("button"); if(!b||occupe) return; const i=+b.dataset.i, F=V.feu; if(b.classList.contains("pris")) V.feu=F.slice(0,-1); else V.feu=F.concat(Array(i).fill(haut(V.fmt))); $$(".pqE").textContent=""; montrer(); };
  $$(".pqAv").onclick=()=>{ const v=lu(); if(occupe||faute(v)) return; if(autres().length<att().length){ garderA(autres()); montrer(); } else { garderA([...autres(),{k:D.k,v}]); W.close(); } peindre(); };
  $$(".pqGo").onclick=imprimer; }

 /* la feuille à l'écran : bleu = ici, hachuré = déjà imprimé ; toucher une place libre = tout ce qui est dessous est pris ; toucher la dernière prise = la reprendre */
 const mots=l=>l.map(x=>[x.v.prenom,x.v.nom].filter(Boolean).join(" ")).join(", ");
 function lot(v){ const A=large(v.fmt)?[]:autres(), L=[...A,{k:D.k,v}]; return A.length&&!tient([],L.map(x=>haut(x.v.fmt)))?[{k:D.k,v}]:L; }
 function feuille(v){ const pay=large(v.fmt), L=lot(v), l=L.map(x=>haut(x.v.fmt)), plein=!pay&&!tient(V.feu,l), F=plein?[]:V.feu, Z=$$(".pqZ"), h=haut(v.fmt), R=[]; let y=MG; Z.hidden=pay; $$(".pqU").hidden=!RESSERT;
  const pose=(cl,k,i,t,n)=>{ R.push(`<button type="button" class="${cl}" data-i="${i}" style="bottom:${y/A4H*100}%;height:${k/A4H*100}%;width:${(FMT[v.fmt][0]+2*FP)/210*100}%"${cl==="avec"||cl==="libre"||cl==="pris"&&i!==F.length-1?" disabled":""} aria-label="${n}">${t}</button>`); y+=k+PAS; };
  F.forEach((k,i)=>pose("pris",k,i,"",i===F.length-1?"Déjà imprimée. Reprendre cette place":"Déjà imprimée")); L.slice(0,-1).forEach((x,i)=>pose("avec",l[i],0,"","Plaquette en attente")); pose("ici",h,0,h>40?"Ici":"","La plaquette s'imprime ici");
  for(let i=1;y+h<=A4H-MG&&L.length===1;i++) pose("",h,i,"","Imprimer à cette place"); for(;y+h<=A4H-MG;) pose("libre",h,0,"","Place libre"); Z.innerHTML=R.join("");
  const court=F.length&&A4H-pied(F)<140;                                              // un morceau déjà découpé, plus court qu'une demi-feuille
  $$(".pqT b").textContent=pay||!F.length?"Feuille neuve":"Feuille commencée"; $$(".pqT1").textContent=pay?"Cette taille prend une feuille entière, en paysage.":(L.length>1?"Avec "+mots(L.slice(0,-1))+". ":"")+(F.length?"Remettez-la dans le bac : flèche vers le fond, face imprimée en dessous.":plein&&V.feu.length?"Plus assez de place sur l'autre.":L.length>1?"Elles sortent en bas : découpez-les et gardez le reste.":"La plaquette sort en bas : découpez-la et gardez le reste.");
  $$(".pqT2").textContent=court?"Seulement si la feuille n'a pas été découpée : trop courte, elle peut se coincer.":""; $$(".pqNv").hidden=pay||!F.length; return F; }

 const frais=()=>{ D=DOS.find(x=>x.k===D.k)||D; return D; };                   // une relecture de l'agence refait les dossiers : toujours le dernier
 /* année seule ↔ date entière : ce qui est écrit suit, et la date entière revient si l'année n'a pas changé */
 function forme(p){ if(p===V.plein) return; const X=dossierDit(frais()); ["dn","dd"].forEach(c=>{ const i=$$("#pq_"+c), v=T(i.value); if(!p){ if(jour(v)) V.garde[c]=jour(v); i.value=an(v)||v; } else i.value=[V.garde[c],jour(X[c])].find(j=>j&&an(j)===an(v))||v; }); V.plein=p; }
 /* un modèle touché : sa présentation et son écriture ; « Sa photo » demande tout de suite le fichier */
 function choisi(m){ if(m!==V.mod){ V.mod=m; V.ecr=MOD[m].ecr; V.sig=MOD[m].sig||""; V.cad=MOD[m].cad||""; V.amb=""; } $$(".pqE").textContent=""; if(coul(m)&&dore(V.fmt)) V.fmt=DEF; }
 function prendre(m){ choisi(m); V.vu=true; V.dev=visibles().filter(x=>!ALUI[x]); aller(1); if(ALUI[m]&&!V.photo) $$(".pqFi").click(); }
 function aller(n){ V.vue=n; if(n===1&&!ALUI[V.mod]&&(!V.dev||!V.dev.includes(V.mod))) V.dev=[V.mod,...(V.dev||visibles().filter(x=>!ALUI[x]))]; montrer(); W.scrollTop=0; if(n===1) $$(".pqGo").focus({preventScroll:true}); if(n===3){ const b=$$(".pqM [aria-pressed=true]"); if(b){ b.scrollIntoView({block:"center"}); b.focus({preventScroll:true}); } } }
 function pas(n){ const L=V.dev, i=L.indexOf(V.mod)+n; if(i>=0&&i<L.length) devantVoir(L[i],true); }
 function centrer(doux){ const d=$$(".pqD"), b=[...d.children].find(x=>x.dataset.m===V.mod); if(b) d.scrollTo({left:b.offsetLeft+b.offsetWidth/2-d.clientWidth/2,behavior:doux&&!matchMedia("(prefers-reduced-motion:reduce)").matches?"smooth":"instant"}); }
 function devantVoir(m,glisse){ choisi(m); montrer(true); centrer(true); }
 const dansLui=(v,m)=>m===V.mod?v:{...v,mod:m,ecr:MOD[m].ecr,sig:undefined,cad:undefined,amb:""};
 /* les plaquettes en grand : celle du milieu et ses voisines tout de suite, les autres juste après */
 let suite=0; function defiler(garde){ const v=lu(), d=$$(".pqD"), k=V.dev.join(); if(d.dataset.k!==k){ d.dataset.k=k; d.innerHTML=V.dev.map(m=>`<button type="button" data-m="${m}" aria-label="${MOD[m].n}"><canvas></canvas></button>`).join(""); garde=false; }
  const l=Math.min(2200,Math.round((d.children[0].offsetWidth||580)*Math.min(3,window.devicePixelRatio||1))), i=V.dev.indexOf(V.mod), peint=j=>toile(d.children[j].firstChild,{...dansLui(v,V.dev[j]),grand:j===i},j===i?l:Math.min(l,900)), loin=[];
  V.dev.forEach((m,j)=>{ const b=d.children[j]; b.setAttribute("aria-pressed",String(j===i)); b.tabIndex=j===i?0:-1; b.firstChild.style.aspectRatio=FMT[v.fmt][0]+"/"+FMT[v.fmt][1]; Math.abs(j-i)<2?peint(j):loin.push(j); });
  clearTimeout(suite); const v0=V; suite=setTimeout(()=>{ if(V===v0&&V.vue===1&&d.dataset.k===k) loin.forEach(peint); },250); if(!garde) centrer(false); }
 function ambiances(v){ const L=soigne(v)?ambs(V.mod):[], e=$$(".pqAm"), k=V.mod+L; e.hidden=!L.length; if(e.dataset.k!==k){ e.dataset.k=k; e.innerHTML=L.map(a=>`<button type="button" data-a="${a}"><canvas></canvas><span>${a?PAP[a][0]:"D'origine"}</span></button>`).join(""); }
  [...e.children].forEach(b=>{ b.setAttribute("aria-pressed",String(b.dataset.a===V.amb)); toile(b.firstChild,{...v,amb:b.dataset.a},420); }); }
 /* la photo ou l'image choisie : ramenée à une taille utile, gardée le temps de la fenêtre seulement */
 async function poser(f){ const u=URL.createObjectURL(f), v=V; try{ const i=new Image(); i.src=u; await i.decode(); const k=Math.min(1,3600/Math.max(i.naturalWidth,i.naturalHeight)), e=document.createElement("canvas"); e.width=Math.round(i.naturalWidth*k); e.height=Math.round(i.naturalHeight*k); e.getContext("2d").drawImage(i,0,0,e.width,e.height); v.photo=e; v.px=.5; v.py=.3; if(V===v) $$(".pqE").textContent=""; }
  catch(e){ if(V===v) $$(".pqE").textContent="Cette image ne s'ouvre pas ici : choisissez une photo JPG ou PNG."; } finally{ URL.revokeObjectURL(u); } if(V===v&&W.open) montrer(); }
 function toile(e,v,l){ const F=FMT[v.fmt], [L,H]=F; e.width=l; e.height=Math.round(l*H/L); const c=e.getContext("2d"); c.setTransform(e.width/L,0,0,e.height/H,0,0); dessiner(c,v,dore(v.fmt)?"#dcc07a":"#fff"); e.style.aspectRatio=L+"/"+H; e.style.borderRadius=(F[2]||.6)/L*100+"% / "+(F[2]||.6)/H*100+"%"; }
 /* ce que le lieu de la cérémonie dit, et lui seul : 1 église, 2 temple protestant, 3 église orthodoxe, 4 synagogue, 5 mosquée, 6 temple bouddhiste ; 0 = rien (ou cérémonie civile) */
 function culte(d){ const i=d.inf||{}, l=norm(i.CeremonieLieu); if(i.Ceremonie==="Non"||!l) return 0; const a=x=>new RegExp("(^| )("+x+")( |$)").test(l); return a("ORTHODOXE")?3:a("SYNAGOGUE")?4:a("MOSQUEE")?5:a("BOUDDHISTE|BOUDDHIQUE|PAGODE")?6:a("TEMPLE|PROTESTANTE?|LUTHERIENNE?|REFORMEE?|EVANGELIQUE")?2:a("EGLISE|BASILIQUE|CATHEDRALE|ABBATIALE|COLLEGIALE")||a("CHAPELLE")&&!a("ARDENTE|FUNERAIRE")?1:0; }
 /* l'ordre change d'un défunt à l'autre, pas d'une ouverture à l'autre */
 function hasard(d){ let g=0; for(const x of String(d.k||d.id)) g=Math.imul(g^x.charCodeAt(0),16777619)+7|0; return ()=>((g=Math.imul(g^g>>>15,1|g)+0x6D2B79F5|0),((g^g>>>14)>>>0)/4294967296); }
 /* les conseillées, 12 à la fois : d'abord les plus belles pour ce défunt (et l'habituelle), puis « Autres propositions » : 12 autres, jamais les mêmes, toutes familles mêlées */
 function conseil(){ const h=hasard(D), q=culte(D), mele=L=>{ for(let i=L.length-1;i>0;i--){ const j=h()*(i+1)|0; [L[i],L[j]]=[L[j],L[i]]; } return L; }, P=V.femme?["fleurs","tableaux"]:V.homme?["nature","passions"]:["nature","fleurs"], bon=m=>{ const x=relM(m); return !x||x===q||q===2&&m==="croixor"; };
  const T=mele(Object.keys(MOD).filter(m=>m&&!ALUI[m]&&bon(m))), D1=T.filter(m=>MOD[m].d), S=D1.filter(m=>relM(m)), A=D1.filter(m=>!relM(m)&&P.includes(MOD[m].f)), B=D1.filter(m=>!relM(m)&&!P.includes(MOD[m].f)), R=[...(V.deja&&V.mod?[V.mod]:[]),...S.slice(0,3)].filter((m,i,L)=>L.indexOf(m)===i);
  for(let i=0;R.length<11&&(A.length||B.length);i++){ const m=(i%2?B:A).shift(); if(m&&!R.includes(m)) R.push(m); } R.push("");
  const F={}; T.filter(m=>!R.includes(m)).forEach(m=>(F[MOD[m].f]=F[MOD[m].f]||[]).push(m)); for(let k=mele(Object.keys(F));k.length;k=k.filter(f=>F[f].length)) k.forEach(f=>R.push(F[f].shift())); return R; }
 /* les propositions d'une famille ; sur une plaque dorée, seulement celles au trait */
 const liste=f=>{ if(dore(V.fmt)) return Object.keys(MOD).filter(m=>!coul(m)); if(f==="conseil") return V.cons||(V.cons=conseil()); const L=Object.keys(MOD).filter(m=>MOD[m].f===f), q=culte(D); return f==="signes"&&q?L.sort((a,b)=>(relM(b)===q)-(relM(a)===q)):L; };
 const visibles=()=>{ const L=liste(V.fam); if(V.fam!=="conseil"||dore(V.fmt)) return L; V.page%=Math.ceil(L.length/PAGE); return L.slice(V.page*PAGE,(V.page+1)*PAGE); };
 function grille(){ const G=$$(".pqM"), or=dore(V.fmt), fa=$$(".pqFa"), P=ligne(D); $$(".pqFt").hidden=!P||occupe; fa.hidden=or; fa.innerHTML=Object.keys(FAM).map(f=>`<button type="button" data-f="${f}" aria-pressed="${f===V.fam}">${FAM[f]}</button>`).join(""); { const b=fa.querySelector("[aria-pressed=true]"); if(b&&fa.scrollWidth>fa.clientWidth) fa.scrollLeft=b.offsetLeft-fa.offsetLeft-60; }
  G.innerHTML=visibles().map(m=>`<button type="button" data-m="${m}" aria-pressed="${!!(V.deja||V.vu)&&m===V.mod}"><canvas></canvas><span>${MOD[m].n}${V.deja&&m===V.mod?" · déjà choisie":""}</span></button>`).join(""); $$(".pqPlus").hidden=or||V.fam!=="conseil"; vignettes(); }
 function vignettes(){ const v=lu(); $$(".pqM").querySelectorAll("button").forEach(b=>{ toile(b.firstChild,dansLui(v,b.dataset.m),Math.min(1100,Math.round((b.offsetWidth||440)*Math.min(2,window.devicePixelRatio||1)))); }); }
 function repeindre(){ if(!W||!W.open||!V) return; if(V.vue===3) vignettes(); else if(V.vue===1) montrer(true); }
 const lu=()=>{ const v={fmt:V.fmt,ecr:V.ecr,mod:V.mod,amb:V.amb,sig:V.sig,cad:V.cad,photo:V.photo,px:V.px,py:V.py,phrase:T($$("#pq_phrase").value),plein:V.plein,prenom:T($$("#pq_prenom").value),nom:T($$("#pq_nom").value).toUpperCase(),nee:V.nee?T($$("#pq_nee").value).toUpperCase():"",dn:T($$("#pq_dn").value),dd:T($$("#pq_dd").value),homme:V.homme}; if(V.femme&&norm(v.nee)===norm(v.nom)){ v.neeMeme=v.nee; v.nee=""; } return v; };      // le même nom ne s'écrit pas deux fois
 /* ce qui empêche d'imprimer (un nom ou un décès absent, une année impossible) */
 function faute(v){ const f=V.plein?jour:an, mal=c=>V.plein?an(v[c])&&v[c].length===4?"Il manque le jour et le mois.":"Date à revoir.":"Année à revoir.";
  if(!v.nom) return ["nom","Le nom manque."]; if(v.dn&&!f(v.dn)) return ["dn",mal("dn")]; if(!v.dd) return ["dd","À compléter."]; if(!f(v.dd)) return ["dd",mal("dd")];
  if(v.dn&&rang(f(v.dn))>rang(f(v.dd))) return ["dn","La naissance est après le décès."]; return null; }
 function montrer(garde){ const n=V.vue; [1,3,4].forEach(i=>$$(".pq"+i).hidden=i!==n); W.classList.toggle("gr",n!==4); W.classList.toggle("tt",V.tout); $$("#pqT").hidden=$$(".pqNm").hidden=$$(".pqF").hidden=n===4; if(n===4) return; if(n===3) return grille();
  const v=lu(), X=su(frais()), f=faute(v), F=FMT[V.fmt], k=Math.min(3,window.devicePixelRatio||1), sien=!!ALUI[V.mod], vide=sien&&!V.photo; $$(".pqCa").hidden=sien; $$(".pqA").hidden=!sien; if(sien) toile($$(".pqA canvas"),{...v,grand:true},560*k*1.5); else defiler(garde===true); ambiances(v); const e=sien?$$(".pqA canvas"):$$(".pqD [aria-pressed=true]"); e.classList.toggle("gl",sien&&!vide);
  { const i=sien?-1:V.dev.indexOf(V.mod); $$(".pqH b").textContent=MOD[V.mod].n; $$(".pqH").querySelectorAll("button").forEach((b,n)=>{ b.hidden=sien; b.disabled=n?i>=V.dev.length-1:i<=0; }); }
  $$(".pqP").hidden=!sien; $$(".pqP").textContent=(vide?"Choisir ":"Changer ")+(V.mod==="photo"?"la photo":"l'image");
  { const p=v.prenom||v.nom||"Prénom"; W.querySelectorAll(".pq-ecr button").forEach(b=>{ b.textContent=p; b.setAttribute("aria-label",ECR[b.dataset.v]); b.title=ECR[b.dataset.v]; }); const L=!!v.phrase&&!PHR.includes(v.phrase)||!!V.libre; $$("#pq_ph").value=L?"+":v.phrase; $$("#pq_phrase").hidden=!L; }
  e.setAttribute("aria-label","Plaquette "+MOD[V.mod].n+" : "+[v.prenom,v.nom,v.nee&&(v.homme?"Né ":"Née ")+v.nee,v.dn,v.dd].filter(Boolean).join(", "));
  $$(".pq-nee").hidden=V.femme||!T($$("#pq_nee").value); $$("#pq_fmt").value=V.fmt; ["sig","cad"].forEach(k=>{ $$("#pq_"+k).value=V[k]; $$(".pq-"+k).hidden=!V.tout||dore(V.fmt); }); $$("#pq_fmt").parentElement.hidden=!V.tout; const etat={nee:V.nee?"1":"",dates:V.plein?"1":"an",ecr:V.ecr}; W.querySelectorAll(".pqS").forEach(g=>g.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===etat[g.dataset.c]))));
  [["dn","naissance","12/05/1940","1940"],["dd","décès","20/12/2026","2026"]].forEach(([c,m,j,a])=>{ $$(".pq_"+c+" label").textContent=(V.plein?"Date":"Année")+" de "+m; $$("#pq_"+c).placeholder=V.plein?j:a; });
  $$(".pqI").textContent=`${cm(V.fmt)} · ${F[3]} · imprimante « EPSON plaque » · taille réelle`+(sien?" · avec l'accord de la famille, l'image n'est pas gardée":"");
  W.querySelectorAll("#pq_fmt option").forEach(o=>{ o.disabled=dore(o.value)&&!!(coul(V.mod)||V.sig||V.cad); });
  ["prenom","nom","nee","dn","dd"].forEach(c=>{ $$(".pq_"+c).hidden=!(V.tout||(c==="nee"?V.femme:true)&&!X[c]); }); $$(".pqCo").hidden=V.tout;
  Object.keys(CH).concat("nom").forEach(c=>{ const n=$$("#pqn_"+c), i=$$("#pq_"+c), tape=document.activeElement===i&&v[c]&&f&&f[0]===c&&v[c].length<(V.plein?10:4); let t="", cl="";
   if(f&&f[0]===c&&!tape){ t=f[1]; cl="or"; }
   else if(c==="dn"&&!v.dn){ t=X.dn?"Pas écrite sur la plaquette.":V.plein?"Manque au dossier.":"Manque au dossier : l'année suffit."; cl="or"; }
   else if(c==="nee"&&V.femme&&!v.nee&&!v.neeMeme&&norm(X.nee)!==norm(v.nom)){ t=X.nee?"Pas écrit sur la plaquette.":"Manque au dossier."; cl="or"; }
   else if(c!=="nom"&&v[c]&&X[c]&&norm(v[c])!==norm(X[c])&&!tape){ t="Le dossier dit "+X[c]+". Il n'est pas modifié."; cl="or"; }
   n.className="pqN "+cl; n.textContent=t; i.parentElement.classList.toggle("pqV",!v[c]&&(c!=="nee"||V.femme&&!X.nee&&!v.neeMeme)&&!(c==="dn"&&X.dn)); });
  feuille(v); const la=autres().length<att().length; $$(".pqAv").hidden=!RESSERT||vide||!!f||occupe||large(V.fmt)||!la&&!tient([],[...att().map(x=>haut(x.v.fmt)),haut(V.fmt),haut(V.fmt)]); $$(".pqAv").textContent=la?"Ne plus attendre la suivante":"Imprimer avec la suivante";
  $$(".pqGo").disabled=occupe||vide; }

 function ouvrir(d){ fenetre(); D=d; const P=ligne(d), dans=(k,o,z)=>{ const m=mot(P,k); return m==="non"&&"" in o&&k!=="mod"?"":m&&m in o?m:z; }; V={homme:civDe(d)==="Monsieur",femme:civDe(d)==="Madame",plein:P?mot(P,"dates")==="1":true,fmt:dans("fmt",FMT,DEF),ecr:dans("ecr",ECR,"habituelle"),mod:dans("mod",MOD,dans("motif",MOD,"")),deja:!!P&&!mot(P,"choix")&&(!mot(P,"mod")||!!MOD[mot(P,"mod")]),vue:3,fam:"conseil",page:0,amb:dans("amb",PAP,""),garde:{},feu:lireF()}; V.sig=dans("sig",SIG,MOD[V.mod].sig||""); V.cad=dans("cad",CAD,MOD[V.mod].cad||""); if((coul(V.mod)||V.sig||V.cad)&&dore(V.fmt)) V.fmt=DEF; if(P&&!mot(P,"ecr")&&(mot(P,"mod")||!mot(P,"motif"))) V.ecr=MOD[V.mod].ecr; $$("#pq_phrase").value=mot(P,"phrase"); { const Y=dossierDit(d); if(!P&&(!jour(Y.dd)||Y.dn&&!jour(Y.dn))) V.plein=false; } const X=su(d);      // les dates complètes d'office (l'agence les met toujours) ; l'année seule si le dossier ne sait qu'elle
  if(norm(X.nee)===norm(X.nom)) X.nee="";
  $$("#pq_prenom").value=mot(P,"prenom")||X.prenom; $$("#pq_nom").value=mot(P,"nom")||X.nom;
  Object.keys(CH).forEach(c=>{ const m=mot(P,CH[c]); $$("#pq_"+c).value=m==="non"&&!(c==="nee"&&V.femme)?"":m!=="non"&&m||X[c]||mot(P,CH[c]+"Mq")||X.an[c]||""; });
  V.nee=V.femme||mot(P,"nee")!=="non"; if(!V.nee) $$("#pq_nee").value=X.nee; $$(".pqE").textContent=$$(".pqE1").textContent="";
  V.tout=["prenom","nom","dn","dd","nee"].some(c=>{ const x=$$("#pq_"+c).value; return X[c]&&norm(x)!==norm(X[c]); });   // une correction gardée se voit toujours
  if(!W.open){ if(W.showModal) W.showModal(); else W.setAttribute("open",""); } W.scrollTop=0;
  $$(".pqNm").textContent=nomDe(d); $$(".pqRe").textContent=CUR?"Retour au dossier":"Retour à la liste"; const v0=V; montrer(); police().then(()=>{ if(W.open&&V===v0) montrer(); },()=>{}); dessins().then(()=>{ if(W.open&&V===v0) montrer(); },()=>{ if(W.open&&V===v0) $$(V.vue===3?".pqE1":".pqE").textContent="Les décors ne se chargent pas : vérifiez la connexion."; });
  W.tabIndex=-1; W.focus({preventScroll:true}); }

 async function imprimer(){ if(occupe) return; const v=lu(), d=frais(); if(faute(v)){ V.tout=true; montrer(true); $$("#pq_"+faute(v)[0]).focus(); return; } occupe=true; montrer(); $$(".pqGo").textContent="Préparation…"; $$(".pqE").textContent="";
  const nom=[v.prenom,v.nom].filter(Boolean).join(" "), V0=V, L=lot(v), F=feuille(v), titre="Plaquette – "+(L.length>1?mots(L):nom), w=window.PFPRINT?PFPRINT.ouvrir(titre):null;      // tout de suite, dans le clic : sinon le navigateur bloque l'onglet
  try{ const b=await pdf(L.map(x=>x.v),F); if(!w||!PFPRINT.pdf(w,b,titre)) PFPRINT.telecharger(b,titre+".pdf"); if(!large(v.fmt)) garderF(V0.feu=!RESSERT?[]:F.concat(L.map(x=>haut(x.v.fmt)))); garderA(att().filter(x=>!L.some(y=>y.k===x.k))); }
  catch(e){ console.warn("plaquette",e); if(window.PFPRINT) PFPRINT.fermer(w); $$(".pqE").textContent="La plaquette n'a pas pu être préparée : vérifiez la connexion et réessayez."; occupe=false; $$(".pqGo").textContent="Imprimer"; montrer(); return; }
  let bien=false; try{ for(const x of L){ const e=x.k===d.k?d:DOS.find(y=>y.k===x.k); if(e&&!await noter(e,x.v)) throw new Error("pas relié"); } bien=true; }catch(e){ console.warn("plaquette : journal",e); $$(".pqE").textContent="La plaquette s'ouvre, mais ce n'est pas noté dans le dossier : vérifiez la connexion."; }finally{ occupe=false; $$(".pqGo").textContent="Imprimer"; if(V===V0&&W.open){ V.deja=true; V.cons=null; if(bien) faite(v,nom); else montrer(); } } }
 /* « quand elle est faite, boum, validé avec un gros truc vert » : noté au Journal d'abord, montré ensuite ; « Annuler » la remet à faire */
 function faite(v,nom){ aller(4); $$(".pq4 p").textContent=nom; const e=$$(".pq4 canvas"); toile(e,{...v,grand:true},1200); W.scrollTop=0; $$(".pqRe").focus({preventScroll:true}); }
 async function annuler(){ const d=frais(), P=ligne(d); if(occupe||!P) return; occupe=true; const de=V.vue===3?3:1; $$(".pqE1").textContent=""; const x={Etat:"Annulé",Libelle:"Plaquette faite (annulé)"}; [$$(".pqAn2"),$$(".pqAn")].forEach(b=>b.disabled=true);
  try{ await scJournal(x,P._id); Object.assign(P,x); occupe=false; V.deja=false; peindre(); aller(de); }catch(e){ console.warn("plaquette",e); occupe=false; aller(de); $$(de===3?".pqE1":".pqE").textContent="Pas annulé : vérifiez la connexion et réessayez."; } finally{ [$$(".pqAn2"),$$(".pqAn")].forEach(b=>b.disabled=false); } }

 /* ---------- la ligne au Journal : préparée, et ce qui a été changé ---------- */
 async function noter(d,v){ v={...v,nee:v.nee||v.neeMeme||""}; if(!DEMO&&CONN!=="ok") return false; const X=su(d,v.plein), s=x=>T(x).replace(/[;=]/g," "), P=ligne(d); if(norm(X.nee)===norm(X.nom)) X.nee="";
  const f={Libelle:"Plaquette faite",Etat:"Fait",Par:(()=>{ try{ return window.PFQUI&&PFQUI.get()||localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } })(),Quand:new Date().toISOString(),
   Motif:["dates="+(v.plein?1:"an"),v.fmt!==DEF&&"fmt="+v.fmt,...(relM(v.mod)||REL[v.sig]?["choix=1"]:[v.ecr!==MOD[v.mod].ecr&&"ecr="+v.ecr,v.mod&&"mod="+v.mod,v.amb&&"amb="+v.amb,v.sig!==(MOD[v.mod].sig||"")&&"sig="+(v.sig||"non"),v.cad!==(MOD[v.mod].cad||"")&&"cad="+(v.cad||"non")]),v.phrase&&"phrase="+s(v.phrase),v.prenom&&v.prenom!==X.prenom&&"prenom="+s(v.prenom),v.nom!==X.nom&&"nom="+s(v.nom),...Object.keys(CH).map(c=>v[c]===X[c]||c==="nee"&&!X.nee&&!v.nee?"":!v[c]?CH[c]+"=non":CH[c]+(X[c]?"":"Mq")+"="+s(v[c]))].filter(Boolean).join(";").slice(0,250)};
  if(P&&P._id){ await scJournal(f,P._id); Object.assign(P,f); }
  else { const g={Title:(TEST?"SUPPRIMER TEST ":"")+nomDe(d),DossierID:d.id||0,Etape:"PLQ",Origine:"Appli",...f}, id=await scJournal(g); g._id=id; if(PLUS.jou&&!PLUS.jou.some(x=>x._id===id)) PLUS.jou.unshift(g); }
  peindre(); return true; }

 /* la ligne « Plaquette » de la page du défunt, sous le chemin : à faire, ou faite en vert */
 function tuile(d){ const f=!!ligne(d), t=$("tPlq"), s=$("sPlq"); if(t) t.classList.toggle("ok",f); if(s) s.textContent=att().some(x=>x.k===d.k)?"Attend la suivante":f?"✓ Faite":"Choisir"; arrivee(); }
 /* …&faire=plaquette (l'étape du chemin, la case de l'accueil) : la fenêtre s'ouvre une seule fois, dès que ce défunt est lu */
 let VEUT=0; function arrivee(){ const veut=()=>new URLSearchParams(location.hash.slice(1)); if(veut().get("faire")!=="plaquette"||!CUR||VEUT) return; const k=CUR.k; let n=0;
  VEUT=setInterval(()=>{ if(CUR&&CUR.k===k&&!(DEMO||CONN==="non"||CONN==="ok"&&PLUS.jou&&PLUS.fini)&&++n<80) return; clearInterval(VEUT); VEUT=0; const H=veut(); if(!CUR||CUR.k!==k||H.get("faire")!=="plaquette") return; H.delete("faire"); history.replaceState(history.state,"",location.pathname+location.search+"#"+H.toString().replace(/\+/g,"%20")); ouvrir(CUR); },80); }
 /* #sujet=plaquette (« plaquette » tapé à l'accueil, « Quelqu'un d'autre ») : les défunts à venir, une ligne chacun ; toucher un nom ouvre ses plaquettes, ici même */
 function defunts(){ const el=$("dSujet"); if(!el) return; $("sjT").textContent="Plaquette"; if(!window.PFPARCOURS||!PFPARCOURS.aVenir) return; const L=PFPARCOURS.aVenir(el); if(!L) return;
  const O=PFETAPES.outils, E=O.esc, now=new Date(), prem=C=>[["meb","Mise en bière"],["cer","Cérémonie"],["cre","Crémation"],["inh","Inhumation"]].find(([i])=>C.jours[i]), fait=x=>!!ligne(x.d);
  const X=L.filter(x=>!x.C.par.plaquette||x.C.par.plaquette.st!=="na").sort((a,b)=>fait(a)-fait(b)||a.q-b.q||a.nom.localeCompare(b.nom));
  el.hidden=false; el.className="pqLs no-pf"; el.innerHTML=(X.length?X.map(x=>{ const p=prem(x.C), q=p&&x.C.jours[p[0]]; return `<button type="button" data-k="${E(x.cle)}"${fait(x)?' class="ok"':""}><span><b>${E(x.nom)}</b><small>${p?O.fr(p[1]+" "+O.quand(q,O.aH(q),now)):""}</small></span><em>${fait(x)?"✓ Faite":"Choisir"}</em></button>`; }).join(""):'<p>Aucun défunt à venir.</p>')+'<a href="#">Un autre défunt ›</a>';
  el.onclick=e=>{ const b=e.target.closest("button[data-k]"), x=b&&DOS.find(d=>d.k===b.dataset.k); if(x) ouvrir(x); }; }
 { const t=$("tPlq"); t.addEventListener("click",e=>{ e.preventDefault(); if(CUR) ouvrir(CUR); }); t.addEventListener("keydown",e=>{ if(e.key===" "){ e.preventDefault(); t.click(); } }); }
 window.addEventListener("hashchange",()=>{ if(W&&W.open) W.close(); });
 window.PFPLAQUE={tuile,ouvrir,liste:defunts,_pdf:pdf,_image:image,_pret:v=>pretes([v]),_mod:Object.entries(MOD).map(([k,m])=>[k,m.ecr])};
 if(CUR) tuile(CUR); else if(SUJET==="plaquette") defunts();
})();
