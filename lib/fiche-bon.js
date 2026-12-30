/* 16/12/2026 (l'agence) : « on remplit tranquillement, comme pour la nécro ou l'avis de vitrine, et tout se reporte sur le bon ».
   Bons crématorium, chambres funéraires et LANTZ (formulaires.html) : une FICHE à grosses cases, libellé au-dessus,
   ce que le dossier connaît est déjà mis (« ✓ »), et chaque case se reporte toute seule dans le PDF
   (le même PDF qui part par mail ou s'imprime). Le bon reste visible à côté : on peut toujours y toucher.
   Rien n'est envoyé ici : la page garde ses boutons « Envoyer » et « Imprimer ». */
(function(){
 if(window.PFFICHE) return;
 var AG={nom:"Pompes Funèbres BURKHARD",rue:"15 rue d'Etzling",ville:"57460 Behren-lès-Forbach",adr:"15 rue d'Etzling, 57460 Behren-lès-Forbach",tel:"03 87 87 00 21",fait:"Behren-lès-Forbach"};
 /* Une ligne = une question de la fiche.
    f : nom de la case du PDF · l : ce qu'on demande · v : d'où vient la réponse (dossier) · t : date | heure | long
    m : ce que cette case apprend aux autres bons du même défunt (part "R" = rue, "V" = code postal et ville)
    yn : [case OUI, case NON] · ch : [[case, mot], …] une seule réponse · mu : [[case, mot], …] plusieurs réponses */
 var S={
  sta:[["Le défunt",[
     {f:"Défunt - Nom d'usage + naissance",l:"NOM (et nom de naissance)",v:"nomNee",m:"nomNee"},{f:"Défunt - Prénom",l:"Prénom",v:"prenom"},
     {f:"Défunt - Date de naissance",l:"Né(e) le",v:"naiss",m:"naiss",t:"date"},{f:"Défunt - Lieu de naissance",l:"Né(e) à",v:"nele",m:"nele"},
     {f:"Défunt - Date du décès",l:"Décédé(e) le",v:"deces",m:"deces",t:"date"},{f:"Défunt - Lieu du décès",l:"Décédé(e) à",v:"dcLieu",m:"dcLieu"},
     {f:"Défunt - Adresse",l:"Son adresse",v:"adrDef",m:"adrDef"}]],
   ["La crémation",[
     {f:"Arrivée du défunt - date",l:"Arrivée au crématorium : le",v:"arrLe",t:"date"},{f:"Arrivée du défunt - heure",l:"à",v:"arrA",t:"heure"},
     {f:"Recueillement - date",l:"Recueillement : le",v:"recLe",t:"date"},{f:"Recueillement - heure",l:"à",v:"recA",t:"heure"},
     {yn:["Présence famille OUI","Présence famille NON"],l:"La famille sera présente ?",v:"presence"},
     {f:"Estimation nombre de personnes",l:"Combien de personnes, à peu près ?"},
     {yn:["Cérémonie civile OUI","Cérémonie civile NON"],l:"Cérémonie civile ?"},
     {yn:["Cérémonie religieuse OUI","Cérémonie religieuse NON"],l:"Cérémonie religieuse ?"},
     {f:"Personne désignée hommage",l:"Personne qui rend hommage"}]],
   ["Le cercueil",[
     {ch:[["Cercueil Standard","Standard"],["Cercueil Hors cote","Hors cote"]],l:"Taille du cercueil"},
     {f:"Cercueil L x l x h",l:"Dimensions (hors cote seulement)"},{f:"Poids du défunt",l:"Poids du défunt"},{f:"Taille",l:"Taille du défunt"}]],
   ["La famille",[
     {f:"PAQPF - NOM et Prénom",l:"Personne qui organise : NOM et prénom",v:"famNP",m:"famNP"},{f:"PAQPF - Lien de parenté",l:"Lien de parenté",v:"lien",m:"lien"},
     {f:"PAQPF - Adresse",l:"Son adresse",v:"adrFam",m:"adrFam"},{f:"PAQPF - Mail et téléphone",l:"Son téléphone ou son mail",v:"famTel"}]],
   ["L'urne",[
     {f:"Remise de l'urne - date",l:"Remise de l'urne : le",t:"date"},{f:"Remise de l'urne - heure",l:"à",t:"heure"},
     {ch:[["Remise par Pouvoir","Avec un pouvoir"],["Remise par OPF","Aux pompes funèbres"],["Remise par Autre","Autre"]],l:"L'urne est remise à"},
     {f:"Remise Autre (procuration)",l:"Si « Autre » : à qui ?"},
     {ch:[["Destination Inhumation","Inhumation"],["Destination Dispersion","Dispersion"]],l:"Ensuite, les cendres vont en",v:"cendres"},
     {f:"Lieu de destination des cendres",l:"Où ?",v:"cendresOu"},
     {yn:["Dispersion par crématorium OUI","Dispersion par crématorium NON"],l:"Dispersion faite par le crématorium ?"},
     {yn:["Urne conservée OUI","Urne conservée NON"],l:"Urne gardée au crématorium ?"},
     {yn:["Urne à sceller OUI","Urne à sceller NON"],l:"Urne à sceller ?"}]],
   ["Rempli tout seul",[{f:"Entreprise mandatée",l:"Entreprise",v:"ag"},{f:"Date (signature)",l:"Date du bon",v:"jour",t:"date"}]]],
  sbr:[["Le défunt",[
     {f:"Défunt - Nom",l:"NOM",v:"nom"},{f:"Défunt - Prénom",l:"Prénom",v:"prenom"},{f:"Défunt - Nom de jeune fille",l:"Nom de naissance",v:"neeTjs",m:"nee",nee:1},
     {f:"Défunt - Date de naissance",l:"Né(e) le",v:"naiss",m:"naiss",t:"date"},{f:"Défunt - Lieu de naissance",l:"Né(e) à",v:"nele",m:"nele"},
     {f:"Défunt - Date du décès",l:"Décédé(e) le",v:"deces",m:"deces",t:"date"},
     {f:"Lieu de sépulture - Administration du cimetière",l:"Où vont les cendres (cimetière, mairie)",v:"cim"}]],
   ["La famille (mandataire)",[
     {f:"Mandataire - Nom",l:"NOM",v:"famNom",m:"famNP",part:"N"},{f:"Mandataire - Prénom",l:"Prénom",v:"famPrenom",m:"famNP",part:"P"},{f:"Mandataire - Degré de parenté",l:"Lien de parenté",v:"lien",m:"lien"},
     {f:"Mandataire - Date de naissance",l:"Né(e) le",t:"date"},{f:"Mandataire - Rue et numéro",l:"Rue et numéro",v:"adrFamR",m:"adrFam",part:"R"},{f:"Mandataire - Code postal et lieu",l:"Code postal et ville",v:"adrFamV",m:"adrFam",part:"V"}]],
   ["Ce qui est demandé au crématorium",[
     {mu:[["Récupération urne par PF","On vient chercher l'urne"],["Réservation cafétéria","Cafétéria"],["Réservation funérarium","Funérarium"],["Défunt + de 5 ans","Défunt de plus de 5 ans"],["Frais administratifs permis","Frais administratifs du permis"],["2nd examen médical","2e examen médical"],["Expédition urne Allemagne","Envoi de l'urne en Allemagne"],["Expédition urne étranger","Envoi de l'urne à l'étranger"],["Autres frais d'incinération","Autres frais"]],l:"Touchez ce qu'il faut"},
     {f:"Cafétéria - nombre de personnes",l:"Cafétéria : combien de personnes ?"},{f:"Autres frais - détail",l:"Autres frais : lesquels ?"}]],
   ["Les papiers joints",[
     {mu:[["Certificat médical cause du décès","Certificat médical"],["Partie confidentielle","Partie confidentielle"],["Partie non-confidentielle","Partie non confidentielle"],["Acte de décès","Acte de décès"],["Permis d'inhumer","Permis d'inhumer"]],l:"Touchez ce qui part avec le bon"}]],
   ["La facture",[{ch:[["Facturation pompes funèbres","Aux pompes funèbres"],["Facturation mandataire","À la famille"]],l:"La facture va",v:"factPF"},
     {f:"Date (signature mandataire)",l:"Date du bon",v:"jour",t:"date"}]]],
  sgm:[["Le défunt",[
     {f:"Défunt - Nom",l:"NOM",v:"nom"},{f:"Défunt - Prénom",l:"Prénom",v:"prenom"},{f:"Nom de jeune fille",l:"Nom de naissance",v:"nee",m:"nee"},
     {f:"Date de naissance",l:"Né(e) le",v:"naiss",m:"naiss",t:"date"},{f:"Décès - date",l:"Décédé(e) le",v:"deces",m:"deces",t:"date"},{f:"Décès - heure",l:"à",v:"dcA",m:"dcA",t:"heure"},
     {f:"Lieu de décès",l:"Lieu du décès",v:"dcLieu",m:"dcLieu"},{f:"Nom du médecin",l:"Médecin"}]],
   ["Les dates",[
     {f:"Admission - date",l:"Arrivée : le",t:"date"},{f:"Admission - heure",l:"à",t:"heure"},
     {f:"Mise en bière - date",l:"Mise en bière : le",v:"mebD",t:"date"},{f:"Mise en bière - heure",l:"à",v:"mebH",t:"heure"},
     {f:"Scellage - date",l:"Scellés : le",v:"mebD",t:"date"},{f:"Scellage - heure",l:"à",t:"heure"},
     {f:"Sortie - date",l:"Sortie : le",t:"date"},{f:"Sortie - heure",l:"à",t:"heure"},
     {f:"Inhumation - date",l:"Inhumation : le",v:"inD",t:"date"},{f:"Inhumation - heure",l:"à",v:"inH",t:"heure"},
     {f:"Crémation - date",l:"Crémation : le",v:"cremaLe",t:"date"},{f:"Crémation - heure",l:"à",v:"cremaA",t:"heure"},
     {f:"Destination des cendres",l:"Destination des cendres",v:"cendresLa"},
     {ch:[["Chambre funéraire du Parc","Du Parc"],["Chambre funéraire municipale","Municipale"]],l:"Quelle chambre funéraire ?"}]],
   ["La famille (page 2)",[
     {f:"P2 - Je soussigné(e)",l:"Je soussigné(e)",v:"famNP",m:"famNP"},{f:"P2 - Demeurant",l:"Demeurant",v:"adrFamR",m:"adrFam",part:"R"},{f:"P2 - Demeurant (suite)",l:"Demeurant (suite)",v:"adrFamV",m:"adrFam",part:"V"},
     {f:"P2 - En tant que",l:"En tant que (lien de parenté)",v:"lien",m:"lien"},{f:"P2 - Funérailles de M",l:"Funérailles de",v:"pn"},{f:"P2 - Âge",l:"Âge",v:"age"},
     {f:"P2 - Défunt demeurant",l:"Le défunt demeurait",v:"adrDefR",m:"adrDef",part:"R"},{f:"P2 - Défunt demeurant (suite)",l:"(suite)",v:"adrDefV",m:"adrDef",part:"V"},
     {f:"P2 - Décès le",l:"Décès le",v:"deces",m:"deces",t:"date"},{f:"P2 - Décès heure",l:"à",v:"dcA",m:"dcA",t:"heure"},
     {f:"P2 - Adresse du décès",l:"Adresse du décès"},{f:"P2 - Adresse du décès (suite)",l:"(suite)"},{f:"P2 - le",l:"Date",v:"jour",t:"date"}]],
   ["Rempli tout seul",[{f:"Bon de commande - soussigné",l:"Pour l'agence",v:"qui"},{f:"Bon de commande - le",l:"Date du bon",v:"jour",t:"date"},{f:"Habilitation n°",l:"N° d'habilitation"}]]],
  put:[["Le défunt",[
     {f:"Défunt - Nom",l:"NOM",v:"nom"},{f:"Défunt - Prénom",l:"Prénom",v:"prenom"},{f:"Nom de jeune fille",l:"Nom de naissance",v:"nee",m:"nee"},
     {f:"Date et lieu de naissance",l:"Né(e) le … à …",v:"naissOu"},{f:"Date et lieu de décès",l:"Décédé(e) le … à …",v:"decesOu"}]],
   ["Les dates",[
     {ch:[["Avant mise en bière","Avant la mise en bière"],["Après mise en bière","Après la mise en bière"]],l:"Le défunt arrive"},
     {f:"Arrivée - date",l:"Arrivée : le",t:"date"},{f:"Arrivée - heure",l:"à",t:"heure"},
     {f:"Mise en bière - date",l:"Mise en bière : le",v:"mebD",t:"date"},{f:"Mise en bière - heure",l:"à",v:"mebH",t:"heure"},
     {f:"Soins - date",l:"Soins : le",t:"date"},{f:"Soins - heure",l:"à",t:"heure"},
     {f:"Sortie - date",l:"Sortie : le",t:"date"},{f:"Sortie - heure",l:"à",t:"heure"},
     {ch:[["Inhumation","Inhumation"],["Crémation","Crémation"]],l:"Ensuite",v:"type"},{f:"Destination",l:"Destination",v:"dest"}]],
   ["Rempli tout seul",[{f:"Cachet commercial",l:"Entreprise",v:"ag"},{f:"Adresse",l:"Adresse",v:"agRue"},{f:"Adresse (suite)",l:"",v:"agVille"},{f:"Téléphone",l:"Téléphone",v:"agTel"},{f:"Fait à",l:"Fait à",v:"agFait"},{f:"Le",l:"Le",v:"jour",t:"date"}]]],
  hop:[["Le défunt",[
     {f:"Défunt - Nom et prénom",l:"Prénom et NOM",v:"pn"},{f:"Défunt - Domicile",l:"Son domicile",v:"adrDefR",m:"adrDef",part:"R"},{f:"Défunt - Domicile (suite)",l:"(suite)",v:"adrDefV",m:"adrDef",part:"V"},
     {f:"Décès - date",l:"Décédé(e) le",v:"deces",m:"deces",t:"date"},{f:"Décès - lieu",l:"à",v:"dcLieu",m:"dcLieu"}]],
   ["Les dates",[
     {f:"Dépôt - date",l:"Dépôt : le",t:"date"},{f:"Dépôt - heure",l:"à",t:"heure"},
     {f:"Soins - date",l:"Soins : le",t:"date"},{f:"Soins - heure",l:"à",t:"heure"},{f:"Par",l:"Soins faits par"},
     {f:"Levée du corps - date",l:"Levée du corps : le",v:"mebD",t:"date"},{f:"Levée du corps - heure",l:"à",v:"mebH",t:"heure"},
     {mu:[["Case réfrigérée","Case réfrigérée"],["Salle de préparation","Salle de préparation"],["Salle toilettes coraniques","Toilette coranique"]],l:"Ce qu'il faut"}]],
   ["Rempli tout seul",[{f:"Je soussigné(e)",l:"Je soussigné(e)",v:"qui"},{f:"Agissant en qualité de",l:"Agissant pour",v:"ag"},{f:"Domicilié à",l:"Adresse",v:"agAdr"}]]],
  str:[["Le défunt",[
     {ch:[["Homme","Homme"],["Femme","Femme"]],l:"Monsieur ou Madame ?",v:"sexe"},
     {f:"Défunt - Nom",l:"NOM",v:"nom"},{f:"Défunt - Prénom",l:"Prénom",v:"prenom"},{f:"Nom Jeune fille",l:"Nom de naissance",v:"nee",m:"nee"},
     {f:"Date de naissance",l:"Né(e) le",v:"naiss",m:"naiss",t:"date"},{f:"Lieu de naissance",l:"Né(e) à",v:"nele",m:"nele"},
     {f:"Date de Décès",l:"Décédé(e) le",v:"deces",m:"deces",t:"date"},{f:"Lieu de décès",l:"Décédé(e) à",v:"dcLieu",m:"dcLieu"},
     {f:"Domicile",l:"Son domicile",v:"adrDefR",m:"adrDef",part:"R"},{f:"Domicile (2)",l:"(suite)",v:"adrDefV",m:"adrDef",part:"V"}]],
   ["La famille",[{f:"Nom et lien de parenté (Déclarant)",l:"NOM et lien de parenté",v:"famNPL"},{f:"Téléphone (Déclarant)",l:"Téléphone",v:"famTel"},{f:"Adresse (Déclarant)",l:"Adresse",v:"adrFam",m:"adrFam"}]],
   ["L'arrivée",[{f:"Arrivée du défunt Date",l:"Arrivée du défunt : le",t:"date"},{f:"Sortie - date",l:"Sortie : le",t:"date"},{f:"Sortie - heure",l:"à",t:"heure"}]],
   ["Rempli tout seul",[{f:"Pompes Funèbres",l:"Pompes funèbres",v:"ag"},{f:"Nom du conseiller",l:"Conseiller",v:"qui"},{f:"Téléphone ou Mail",l:"Téléphone",v:"agTel"},{f:"Date de la commande",l:"Date du bon",v:"jour",t:"date"}]]],
  col:[["Le défunt",[
     {f:"Défunt - Nom",l:"NOM",v:"nom"},{f:"Défunt - Prénom",l:"Prénom",v:"prenom"},{f:"Nom de jeune fille",l:"Nom de naissance",v:"nee",m:"nee"},
     {f:"Né(e) le",l:"Né(e) le",v:"naiss",m:"naiss",t:"date"},{f:"Décédé(e) le",l:"Décédé(e) le",v:"deces",m:"deces",t:"date"}]],
   ["Le séjour",[{f:"Admission - date",l:"Arrivée : le",t:"date"},{f:"Admission - heure",l:"à",t:"heure"},{f:"Sortie - date",l:"Sortie : le",t:"date"},{f:"Sortie - heure",l:"à",t:"heure"}]],
   ["Rempli tout seul",[{f:"Je soussigné(e)",l:"Je soussigné(e)",v:"qui"},{f:"Cachet - n° d'habilitation",l:"N° d'habilitation"}]]],
  lan:[["Le défunt",[
     {f:"Défunt - Melle Mme Mr",l:"Le défunt (Mme / M. Prénom NOM)",v:"civPN"},{f:"Décès - date",l:"Décédé(e) le",v:"deces",m:"deces",t:"date"},{f:"Décès - lieu",l:"à",v:"dcLieu",m:"dcLieu"}]],
   ["Le cimetière",[
     {f:"Inhumation - date",l:"Inhumation : le",v:"inD",t:"date"},{f:"Inhumation - heure",l:"à",v:"inH",t:"heure"},{f:"Cimetière de",l:"Cimetière de",v:"cim"},
     {f:"Emplacement - Section",l:"Section"},{f:"Emplacement - Rangée",l:"Rangée"},{f:"Emplacement - N°",l:"Numéro"}]],
   ["Les travaux",[
     {f:"Ouverture monument",l:"Ouverture du monument"},{f:"Ouverture monument - côté",l:"De quel côté ?"},{f:"Fossoyage - Profondeur D/S",l:"Fossoyage : profondeur (D / S)"},
     {f:"Ouverture caveau",l:"Ouverture du caveau"},{f:"Fourniture et pose d'un caveau",l:"Fourniture et pose d'un caveau"},{f:"Caveau - côté",l:"Caveau : de quel côté ?"},
     {f:"Observations",l:"Remarques",t:"long"},{f:"Observations (suite)",l:"Remarques (suite)"}]],
   ["Rempli tout seul",[{f:"Donneur d'ordres",l:"Donneur d'ordres",v:"ag"},{f:"Adresse",l:"Adresse",v:"agRue"},{f:"Ville",l:"Ville",v:"agVille"},{f:"Tél",l:"Téléphone",v:"agTel"},{f:"Fait à",l:"Fait à",v:"agFait"},{f:"Le",l:"Le",v:"jour",t:"date"}]]]
 };
 /* 29/12/2026 (avis réglementation) : la RELIGION n'est jamais gardée dans la saisie d'un bon (aucun de nos bons ne demande la pile ni une maladie :
    s'ils le demandent un jour, l'ajouter ici). On garde seulement « ce bon a été commencé » (vus). Bon rouvert : ces questions reviennent en haut, vides,
    et le bon ne part ni ne s'imprime sans réponse ; « Enregistrer » marche toujours. Le bon envoyé, lui, porte la réponse.
    c : [[case du PDF, réponse], …] ; case vide = réponse qui ne coche rien (elle se dit, elle ne se devine pas) · f : case à écrire */
 var RE={sta:[{l:"Cérémonie religieuse ?",c:[["Cérémonie religieuse OUI","Oui"],["Cérémonie religieuse NON","Non"]]}],
  hop:[{l:"Toilette coranique ?",c:[["Salle toilettes coraniques","Oui"],["","Non"]]}],
  str:[{l:"Signes religieux ?",c:[["Avec signes religieux","Avec"],["Sans signes religieux","Sans"],["","Pas demandé"]]},{l:"Toilette rituelle ?",c:[["Toilette rituelle","Oui"],["","Non"]]},
   {l:"Autres informations sur le culte ?",f:/^Culte\s/,c:[["","Rien à noter"]]}]};
 function caseF(q){return q.f?Object.keys(ctx.fobj).filter(function(n){return q.f.test(n)&&existe(n)})[0]||"":""}
 function reposer(id){return (RE[id]||[]).filter(function(q){return caseF(q)||q.c.some(function(c){return c[0]&&existe(c[0])})})}
 function sens(id,n){return (RE[id]||[]).some(function(q){return q.f&&q.f.test(n)||q.c.some(function(c){return c[0]===n})})}
 function repondu(q){var f=caseF(q);return q.c.some(function(c){return c[0]&&coche(c[0])})||!!(f&&String(lireCase(f)).trim())||!!(ctx.rep&&ctx.rep[q.l])}
 /* ce qui manque avant d'imprimer ou d'envoyer : les questions d'un bon rouvert */
 function redire(){if(!ctx||!ctx.photo)return ctx&&S[ctx.f.id]?["un instant, le bon s'ouvre"]:[];return ctx.rouvert?reposer(ctx.f.id).filter(function(q){return !repondu(q)}).map(function(q){return q.l.replace(/ \?$/,"")}):[]}
 function allerRedire(){var e=[].slice.call(document.querySelectorAll(".fb .fbRe .fbQ")).filter(function(x){return !x.querySelector('[aria-pressed="true"]')&&!(x.querySelector("input")||{value:""}).value.trim()})[0];if(!e)return false;e.scrollIntoView({block:"center",behavior:"smooth"});var b=e.querySelector("button");if(b)b.focus({preventScroll:true});return true}
 /* ---------- ce que le dossier sait ---------- */
 var pad=function(n){return String(n).padStart(2,"0")};
 function fr(v){if(!v)return "";v=String(v).trim();if(/^\d{4}-\d{2}-\d{2}T/.test(v)){var x=new Date(v);if(!isNaN(x))return pad(x.getDate())+"/"+pad(x.getMonth()+1)+"/"+x.getFullYear()}var m=v.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[3]+"/"+m[2]+"/"+m[1];if(/^\d{4}$/.test(v))v=v.slice(0,2)+"/"+v.slice(2);if(/^\d{8}$/.test(v))v=v.slice(0,2)+"/"+v.slice(2,4)+"/"+v.slice(4);v=v.replace(/[.\-\s]/g,"/");var d=v.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);if(d)return pad(d[1])+"/"+pad(d[2])+"/"+(d[3]?(d[3].length===2?"20"+d[3]:d[3]):annee(+d[1],+d[2]));return v}
 /* date tapée sans année (« 28/12 ») : l'année qui la met le plus près d'aujourd'hui (passage d'année, audit 16/12) */
 function annee(j,m){var t=new Date(),y=t.getFullYear(),best=y,ec=1e15;[y-1,y,y+1].forEach(function(a){var e=Math.abs(new Date(a,m-1,j)-t);if(e<ec){ec=e;best=a}});return best}
 function hh(v){v=String(v||"").trim();var m=v.match(/^(\d{1,2})\s*[:hH]\s*(\d{2})?/);return m?(+m[1])+" h "+(m[2]||"00"):v}
 function norm(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim().split(" ").filter(Boolean).sort().join(" ")}
 function inclus(a,b){var B=norm(b).split(" ");return norm(a).split(" ").every(function(w){return B.indexOf(w)>=0})}
 function cap(s){return String(s||"").toLowerCase().replace(/(^|[\s\-'])(\p{L})/gu,function(m,a,b){return a+b.toUpperCase()})}
 function qui(){try{return localStorage.getItem("pfb_par")||""}catch(e){return ""}}
 /* « Sacha DÉMO (fils) » : ce qui est entre parenthèses est le lien de parenté, pas un prénom (29/12). Plusieurs parenthèses = plusieurs personnes : la case reste vide, on ne devine pas */
 function famille(s){var c=window.PFLIEN?PFLIEN.couper(s):{};if(c.lien){var q=famille1(c.nom);if(q.famNP)q.lien=c.lien;return q}/* une seule règle : lib/lien-defunt.js */s=String(s||"").replace(/^([^,()]+),\s*([a-zà-ÿ' -]{3,30})$/,"$1 ($2)");/* « Mme Marie DÉMO, épouse », comme l'exemple de l'Info de dossier (29/12) */var li=s.match(/\(([^()]*)\)/g)||[];if(li.length>1)return {};s=String(s||"").replace(/\s*\([^()]*\)/g," ").trim();var o=famille1(s),t=li.length===1?li[0].slice(1,-1).trim():"";if(o.famNP&&t&&!/\d/.test(t))o.lien=t;return o}
 function famille1(s){s=String(s||"").replace(/^(M\.|Mme|Mlle|Monsieur|Madame)\s+/i,"").trim();if(!s)return {};var w=s.split(/\s+/),N=w.filter(function(x){return x.length>1&&x===x.toUpperCase()&&/\p{L}/u.test(x)}),P=w.filter(function(x){return N.indexOf(x)<0});if(!N.length&&w.length>1){N=[w.pop()];P=w}return {famNom:N.join(" "),famPrenom:P.join(" "),famNP:[P.join(" "),N.join(" ")].filter(Boolean).join(" ")}}
 var DEMO=/[?&]demo/.test(location.search)||(function(){try{return sessionStorage.getItem("pfb_demo")==="1"}catch(e){return false}})();
 var EX={"DEMO ROSE":{Defunt:"Rose DÉMO",NomNaissance:"MARTIN",Civilite:"Madame",Naissance:"03/04/1938",DateDeces:"j-6",TypeObseques:"Crémation",Crema:"Sarrebruck",CremaLe:"j-3",CremaA:"16:30",MEBDate:"j-3",MEBHeure:"10:00",PresenceFamille:"Non",Famille:"M. Luc DÉMO",FamilleTel:"06 00 00 00 04",Cimetiere:"Behren-lès-Forbach"},
  "DUPONT JEAN":{Defunt:"Jean DUPONT",Civilite:"Monsieur",Naissance:"12/05/1940",DateDeces:"j-2",TypeObseques:"Inhumation",Cimetiere:"Behren-lès-Forbach",InhumLe:"j2",InhumA:"10:30",MEBDate:"j1",MEBHeure:"14:00",PresenceFamille:"Oui",Famille:"Mme Claire DUPONT",FamilleTel:"06 00 00 00 01"},
  "MARIE MARTIN":{Defunt:"Marie MARTIN",Civilite:"Madame",DateDeces:"j-1",TypeObseques:"Crémation",Crema:"Saint-Avold",CremaLe:"j3",CremaA:"14:30",Famille:"M. Paul MARTIN",FamilleTel:"06 00 00 00 02"}};
 function jx(v){var m=String(v||"").match(/^j(-?\d+)$/);if(!m)return v;var d=new Date();d.setDate(d.getDate()+(+m[1]));return pad(d.getDate())+"/"+pad(d.getMonth()+1)+"/"+d.getFullYear()}
 async function lire(nomComplet){
  var k=norm(nomComplet),F={},num=0;if(!k)return F;
  if(DEMO){var e=EX[k];if(e)Object.keys(e).forEach(function(x){F[x]=jx(e[x])});return F}
  try{var app=window.PFBG&&PFBG.app(),acc=window.PFBG&&PFBG.acc();if(!app||!acc)return F;
   var t=(await app.acquireTokenSilent({scopes:["Sites.Read.All"],account:acc})).accessToken;   // jamais de fenêtre Microsoft ici
   var G="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";
   var get=async function(u){var out=[];while(u){var r=await fetch(u,{headers:{Authorization:"Bearer "+t}});if(!r.ok)break;var j=await r.json();out=out.concat(j.value||[]);u=j["@odata.nextLink"]}return out};
   var R=await Promise.all([get(G+"Dossiers/items?$expand=fields&$top=999"),get(G+"InfoDossier/items?$expand=fields&$top=999")]);
   num=R[0].filter(function(i){return norm((i.fields||{}).Defunt)===k}).pop();num=num&&num.id;
   F._i=(R[1].filter(function(i){return norm((i.fields||{}).Title)===k}).pop()||{}).id;
   var d=R[0].map(function(i){return i.fields||{}}).filter(function(f){return norm(f.Defunt)===k}).pop()||{};
   var inf=R[1].map(function(i){return i.fields||{}}).filter(function(f){return norm(f.Title)===k}).pop()||{};
   [d,inf].forEach(function(o){Object.keys(o).forEach(function(x){if(o[x]!=null&&o[x]!==""&&!/^(@|_|id$|Title$|Created|Modified|Author|Editor|ContentType|Attachments|Edit|LinkTitle|ItemChild|FolderChild|AppAuthor|AppEditor|ComplianceAsset)/.test(x))F[x]=o[x]})});
  }catch(e){console.warn("fiche : dossier non lu",e)}
  var X=await Promise.all([avisDe(k,nomComplet),memoire(nomComplet,num)]);F._avis=X[0];F._bons=X[1];F._c=cleM(nomComplet,num);
  return F}
 /* 29/12/2026 (l'agence : « le nombre de fois où on doit retaper les informations ») : ce qui est tapé dans un bon ne se retape plus.
    Un petit fichier par défunt, avec ceux des autres fiches (lib/saisie-partagee.js, OneDrive de contact@, jamais « à reprendre ») :
      faits : ce qui sert à tous les bons (né à, décédé à, heure, adresses, lien de parenté…), repris dans les cases VIDES ;
      bons  : pour chaque bon, seulement les cases changées à la main. Si le dossier a changé depuis (une heure, une date), c'est le dossier qui gagne.
    Avant : « Enregistrer » disait « C'est fait », et le bon rouvert était vide. */
 var TIT="Bons",EXM={};
 function bonne(d){d=d||{};return {faits:Object.assign({},d.faits),bons:Object.assign({},d.bons),partis:Object.assign({},d.partis),vus:Object.assign({},d.vus),fin:d.fin||""}}
 /* le fichier porte le n° du dossier, jamais le nom (avis réglementation, 29/12) ; pas encore de dossier : un n° tiré du nom */
 function cleM(nom,num){if(num)return "Dossier "+num;var h=5381,k=norm(nom);for(var i=0;i<k.length;i++)h=(h*33^k.charCodeAt(i))>>>0;return "Dossier sans numéro "+h.toString(36)}
 async function memoire(nom,num){if(DEMO)return bonne(EXM[norm(nom)]);if(!window.PFSAISIE)return bonne();
  var L=function(c){return PFSAISIE.memoire.lire(c,TIT)};
  /* mémoire pas lue : on ne sait pas si le bon a déjà été commencé, donc les questions sont reposées */
  try{var d=await Promise.race([L(cleM(nom,num)).then(function(d){return d||!num?d:L(cleM(nom,0))}),new Promise(function(r){setTimeout(function(){r(0)},5000)})]),b=bonne(d);if(d===0)b.ko=1;return b}catch(e){return Object.assign(bonne(),{ko:1})}}
 function coupe(a){a=String(a||"").trim();var m=a.match(/^(.*?)[\s,]+((?:[A-Z]{1,2}-)?\d{5}\s+\S.*)$/);return m?[m[1],m[2]]:[a,""]}
 function age(a,b){var x=/^(\d\d)\/(\d\d)\/(\d{4})$/,m=x.exec(a||""),n=x.exec(b||"");if(!m||!n)return "";var y=n[3]-m[3]-((+n[2]<+m[2]||(n[2]===m[2]&&+n[1]<+m[1]))?1:0);return y>0&&y<130?y+" ans":""}
 /* ce que les autres bons savent complète ce que le dossier sait ; le dossier garde la main sur ce qu'il connaît */
 function completer(V,M){V=Object.assign({},V);M=M||{};
  ["naiss","deces"].forEach(function(x){if(!V[x]&&M[x])V[x]=fr(M[x])});
  ["nele","dcLieu"].forEach(function(x){if(M[x])V[x]=M[x]});
  V.dcA=M.dcA?hh(M.dcA):"";
  if(!V.nee&&M.nee){V.nee=V.neeTjs=M.nee;V.nomNee=V.nom+" née "+M.nee}
  var dos=V.famNP||"";
  if(!V.famNP&&M.famNP){var fa=famille(M.famNP);if(!fa.famNP)fa={famNP:M.famNP};for(var x in fa)V[x]=fa[x]}
  /* le lien tapé dans un bon vaut tant que le dossier dit la même personne et n'a pas changé d'avis (29/12) : jamais « fille » sous le nom d'un autre */
  V.lien=M.lien!=null&&(!V.lien||V.lien===(M.lienDe||""))&&(M.lienNom==null||norm(M.lienNom)===norm(dos))?M.lien:V.lien||"";
  [["adrDef",M.adrDef],["adrFam",M.adrFam]].forEach(function(a){var c=coupe(a[1]);V[a[0]]=a[1]||"";V[a[0]+"R"]=c[0];V[a[0]+"V"]=c[1]});
  V.age=age(V.naiss,V.deces);V.naissOu=[V.naiss,V.nele].filter(Boolean).join(" à ");V.decesOu=[V.deces,V.dcLieu].filter(Boolean).join(" à ");
  V.famNPL=[V.famNP,V.lien].filter(Boolean).join(", ");V.cendresLa=V.type==="Crémation"?V.cendresOu:"";
  return V}
 /* 28/12/2026 (l'agence : ce que l'avis de décès dit déjà ne se retape pas) : lieu du décès et de naissance, depuis « Nécro & avis » (ce poste, sinon l'enregistrement de l'agence) */
 async function avisDe(k,nom){var bon=function(d){return d&&norm((d.prenom||"")+" "+(d.nom||""))===k?d:null},d=null;
  try{d=bon(JSON.parse(localStorage.getItem("burkhard-necro-v4")||"null"))}catch(e){}
  if(!d&&window.PFSAISIE)try{var o=await Promise.race([PFSAISIE.lire("necro",nom,"Nécro & avis"),new Promise(function(r){setTimeout(function(){r(null)},4000)})]);d=bon(o&&o.d)}catch(e){}
  return d}
 function valeurs(F,PRE){
  var nom=String(PRE.nom||"").toUpperCase(),prenom=cap(PRE.prenom||""),nee=String(F.NomNaissance||F.NeeNom||"").toUpperCase(),civ=String(F.Civilite||"");
  var type=/crém/i.test(F.Obseques||F.TypeObseques||"")?"Crémation":/inhum/i.test(F.Obseques||F.TypeObseques||"")?"Inhumation":"";
  /* 28/12/2026 : la présence AU CRÉMATORIUM est le recueil de la famille (rangé dans Notes par l'Info de dossier). « PresenceFamille » parle de la mise en bière :
     elle cochait NON ici à tort. Sans réponse au recueil, la case reste vide. */
  var N=String(F.Notes||""),rec=(N.match(/^\s*Recueil de la famille\s*:\s*(Oui|Non)/im)||[])[1]||"",tr=N.match(/^\s*Transfert Saint-Avold\s*:\s*(\S+)(?:[ \t]+(.+))?/im)||[],av=F._avis||{},
   ici=/^oui/i.test(F.Ceremonie||"")&&/cr[ée]mato/i.test(F.CeremonieLieu||""),pres=ici||/^oui/i.test(rec)?0:/^non/i.test(rec)?1:null,avold=/avold/i.test(F.Crema||F.Crematorium||""),
   joli=function(s){s=String(s||"").trim();return s===s.toLowerCase()||s===s.toUpperCase()?cap(s):s},com=av.lieuOn?joli(av.lieuCommune):"",dc=!com?"":av.lieuType==="etab"&&String(av.etab||"").trim()?String(av.etab).trim()+", "+com:com;
  var now=new Date(),V={nom:nom,prenom:prenom,nee:nee,neeTjs:nee||(/^M(onsieur|r?\.?)?$/i.test(civ)?nom:""),civ:civ,   /* 22/12 : Sarrebruck, nom de naissance toujours écrit, même pour un homme */
   pn:[prenom,nom].filter(Boolean).join(" "),
   nomNee:nom+(nee&&nee!==nom?" née "+nee:""),civPN:[/^M(onsieur|\.)?$/i.test(civ)?"M.":/^(Madame|Mme)$/i.test(civ)?"Mme":"",prenom,nom].filter(Boolean).join(" "),
   naiss:fr(F.Naissance||F.DateNaissance||av.dob),deces:fr(F.DateDeces||F.Deces),cim:F.Cimetiere||"",famTel:F.FamilleTel||(window.PFTELFAM&&PFTELFAM.lire(prenom+" "+nom))||"",
   cremaLe:fr(F.CremaLe),cremaA:hh(F.CremaA),mebD:fr(F.MEBDate),mebH:hh(F.MEBHeure),inD:fr(F.InhumLe),inH:hh(F.InhumA),
   nele:joli(av.pob),dcLieu:dc,arrLe:fr(avold&&tr[1]||F.CremaLe),arrA:avold?hh(tr[2]):"",recLe:pres===1?"":fr(F.CremaLe),recA:/^oui/i.test(rec)&&!ici&&window.PFRECAP?hh(PFRECAP.arrivee(F.CremaA)):"",
   presence:pres,type:type,dest:type==="Crémation"?(F.Crema||F.Crematorium?"Crématorium de "+(F.Crema||F.Crematorium):""):(F.Cimetiere?"Cimetière de "+F.Cimetiere:""),
   sexe:/^M(onsieur|\.)?$/i.test(civ)?"Homme":/^(Madame|Mme)$/i.test(civ)?"Femme":"",factPF:"Facturation pompes funèbres",
   ag:AG.nom,agRue:AG.rue,agVille:AG.ville,agAdr:AG.adr,agTel:AG.tel,agFait:AG.fait,qui:qui(),jour:pad(now.getDate())+"/"+pad(now.getMonth()+1)+"/"+now.getFullYear()};
  /* 28/12/2026 : ce que la famille a déjà choisi pour l'urne (Info de dossier, « Après la crémation ») */
  var ur=window.PFURNEAP?PFURNEAP.lire(N):{};V.cendres=/^Dispersion/.test(ur.q||"")?"Dispersion":window.PFURNEAP&&PFURNEAP.lieuDe(ur.q)?"Inhumation":"";V.cendresOu=ur.ou||V.cim;
  var fa=famille(F.Famille||F.ContactFamille);Object.keys(fa).forEach(function(x){V[x]=fa[x]});
  return V}
 /* ---------- la fiche ---------- */
 var CSS=".fb{background:#fff;border-radius:18px;padding:6px 22px 22px;box-shadow:0 1px 2px rgba(0,0,0,.05)}"
  +".fb h2{font-size:22px;margin:18px 0 4px;color:#1d1d1f;letter-spacing:-.01em}.fb .fbHelp{color:#6e6e73;font-size:15px;margin:0 0 6px}"
  +".fb .fbSec{font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:#6e6e73;font-weight:600;margin:22px 0 4px}"
  +".fb .fbQ{margin:12px 0 0}.fb .fbQ>label,.fb .fbQ>.fbL{display:block;font-size:16px;font-weight:600;color:#1d1d1f;margin:0 0 6px}"
  +".fb input.fbI,.fb textarea.fbI{display:block;width:100%;box-sizing:border-box;font:400 18px/1.3 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#1d1d1f;background:#f5f5f7;border:2px solid transparent;border-radius:12px;padding:13px 14px;min-height:52px}"
  +".fb textarea.fbI{min-height:96px;resize:vertical}.fb input.fbI:focus,.fb textarea.fbI:focus{outline:0;border-color:#0071e3;background:#fff}"
  +".fb .fbB{display:flex;gap:10px;flex-wrap:wrap}.fb .fbB button{font:600 17px -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;min-height:52px;padding:10px 20px;border-radius:12px;border:2px solid #d2d2d7;background:#fff;color:#1d1d1f;cursor:pointer}"
  +".fb .fbB button[aria-pressed=true]{background:#0071e3;border-color:#0071e3;color:#fff}.fb .fbB button[aria-pressed=true]::before{content:'✓ '}"
  +".fb .fbRow{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:12px}.fb .fbRow .fbQ{margin-top:12px}"
  +".fb .pfr{display:inline-block;margin-left:10px;padding:2px 10px;border-radius:999px;font-size:13px;font-weight:600;vertical-align:1px}.fb .pfr.ok{color:#1d7a3a;padding:0;margin-left:6px;font-size:15px;font-weight:700}.fb .pfr.todo{color:#a55b00;background:#fff3e0}"
  +".fb details{margin-top:22px}.fb summary{cursor:pointer;font-size:16px;font-weight:600;color:#0071e3;min-height:44px;display:flex;align-items:center}"
  +".fb .fbNee{color:#a55b00;font-weight:600;font-size:15px;margin:6px 0 0}.fb .fbNee:empty{display:none}"
  +".fb .fbEff{border:0;background:none;color:#6e6e73;font:600 15px -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;min-height:44px;margin-top:14px;padding:0;cursor:pointer}"
  +".fb .fbRe{margin-top:14px;padding:14px 18px 18px;border-radius:14px;background:#fff7e6}.fb .fbRe>b{font-size:17px;color:#1d1d1f}.fb .fbRe>p{margin:2px 0 0;font-size:15px;color:#5c3b00}.fb .fbRe input.fbI{background:#fff}"
  +".fb .fbRap:empty{display:none}.fb .fbRap{margin-top:22px;padding:14px 18px;border-radius:14px;background:#fff7e6;font-size:16px;color:#5c3b00}.fb .fbRap ul{margin:6px 0 0;padding-left:20px;line-height:1.5}"
  +"@media(max-width:700px){.fb{padding:4px 16px 18px}.fb .fbRow{grid-template-columns:1fr;gap:0}}";
 function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
 /* une case reprise d'ailleurs se voit : une coche, la même sur toutes les pages (29/12) */
 function repris(m){m.className="pfr ok";m.textContent="✓";m.title="Repris du dossier, à relire";m.setAttribute("aria-label",m.title)}
 var ctx=null;
 function ids(n){return ((ctx.fobj[n])||[]).filter(function(o){return o.id})}
 function existe(n){return ids(n).length>0}
 function ecrire(n,val){ids(n).forEach(function(o){var isCb=/checkbox|radiobutton/.test(o.type||"");ctx.doc.annotationStorage.setValue(o.id,isCb?{value:!!val}:{value:String(val),formattedValue:String(val)});
   var el=document.querySelector('[data-element-id="'+o.id+'"] input,[data-element-id="'+o.id+'"] textarea,input[data-element-id="'+o.id+'"],textarea[data-element-id="'+o.id+'"],#pdfjs_internal_id_'+o.id);/* pdf.js met l'attribut sur la case elle-même (audit 16/12) */if(el){if(isCb)el.checked=!!val;else el.value=String(val)}})}
 function lireCase(n){var o=ids(n)[0];if(!o)return "";var v=ctx.doc.annotationStorage.getValue(o.id,{value:o.value}).value;return v==null?"":v}
 function coche(n){var v=lireCase(n);return v===true||(typeof v==="string"&&v!==""&&v!=="Off")}
 function monter(o){ctx=o;var spec=S[o.f.id],box=document.getElementById("fiche");if(!box)return;
  if(!document.getElementById("fbCss")){var st=document.createElement("style");st.id="fbCss";st.textContent=CSS;document.head.appendChild(st)}
  if(!spec){box.hidden=true;return}
  box.hidden=false;box.innerHTML='<div class="fb"><p class="fbHelp" style="margin-top:16px">⏳ Je reprends ce que le dossier connaît…</p></div>';
  var nomC=[o.PRE.prenom,o.PRE.nom].filter(Boolean).join(" ");
  lire(nomC).then(function(F){if(ctx!==o)return;var V0=valeurs(F,o.PRE),deja={};
   o.nom=nomC;o.telSu=!!F.FamilleTel;o.cm=F._c;o.info=F._i;o.V0=V0;o.mem=F._bons||bonne();o.avant=JSON.stringify(o.mem);var V=o.V=completer(V0,o.mem.faits),REND=rendre(o),id=o.f.id;
   o.rouvert=!!(o.mem.ko||o.mem.vus[id]||Object.keys(o.mem.bons[id]||{}).length);o.rep={};
   var vu={},h='<div class="fb"><h2>'+esc(o.f.short)+' · '+esc(o.f.type.split(" / ")[0])+'</h2>',RQ=o.rouvert?reposer(id):[];
   if(RQ.length)h+='<div class="fbRe"><b>À redire avant d\'envoyer</b><p>La religion n\'est pas gardée : répondez d\'après le papier.</p>'+RQ.map(function(it,i){var f=caseF(it),L=it.c.filter(function(c){return !c[0]||existe(c[0])});if(f)vu[f]=1;L.forEach(function(c){if(c[0])vu[c[0]]=1});
     return '<div class="fbQ" data-re="'+esc(it.l)+'"><span class="fbL" id="fbRe'+i+'">'+esc(it.l)+'</span>'+(f?'<input class="fbI" data-f="'+esc(f)+'" aria-labelledby="fbRe'+i+'" autocomplete="off" style="margin-bottom:10px">':'')+'<div class="fbB" role="group" aria-labelledby="fbRe'+i+'">'+L.map(function(c){return '<button type="button" data-ch="'+esc(c[0])+'" data-g="'+esc(L.map(function(x){return x[0]}).join("|"))+'" aria-pressed="false">'+esc(c[1])+'</button>'}).join("")+'</div></div>'}).join("")+'</div>';
   var q=0,ligne=function(it,i){var key="q"+(q++);
     if(it.yn){if(!existe(it.yn[0])||RQ.length&&sens(id,it.yn[0]))return "";it.yn.forEach(function(n){vu[n]=1});var cur=coche(it.yn[0])?0:coche(it.yn[1])?1:(!REND[it.yn[0]]&&it.v&&V[it.v]!=null?V[it.v]:null);if(cur!=null&&!coche(it.yn[0])&&!coche(it.yn[1])){ecrire(it.yn[cur],true);deja[key]=1}
      return '<div class="fbQ" data-q="'+key+'"><span class="fbL">'+esc(it.l)+mark(key,cur!=null)+'</span><div class="fbB">'+["Oui","Non"].map(function(w,j){return '<button type="button" data-yn="'+j+'" data-n="'+esc(it.yn.join("|"))+'" aria-pressed="'+(cur===j)+'">'+w+'</button>'}).join("")+'</div></div>'}
     if(it.ch||it.mu){var L=(it.ch||it.mu).filter(function(c){return existe(c[0])&&!(RQ.length&&sens(id,c[0]))});if(!L.length)return "";L.forEach(function(c){vu[c[0]]=1});
      var pre=!REND[L[0][0]]&&it.v&&V[it.v],some=L.some(function(c){return coche(c[0])});if(!some&&pre){var c=L.filter(function(c){return c[0]===pre||c[1]===pre})[0];if(c){ecrire(c[0],true);deja[key]=1;some=true}}
      return '<div class="fbQ" data-q="'+key+'"><span class="fbL">'+esc(it.l)+mark(key,some)+'</span><div class="fbB">'+L.map(function(c){return '<button type="button" data-'+(it.ch?"ch":"mu")+'="'+esc(c[0])+'" data-g="'+esc(L.map(function(x){return x[0]}).join("|"))+'" aria-pressed="'+coche(c[0])+'">'+esc(c[1])+'</button>'}).join("")+'</div></div>'}
     if(!existe(it.f))return "";vu[it.f]=1;var v=lireCase(it.f);var vv=it.v&&V[it.v]?String(V[it.v]):"",cur=String(v).trim();
     if(/\bPF BURKHARD\b/.test(cur)){v=cur.replace(/\bPF BURKHARD\b/g,AG.nom);ecrire(it.f,v);cur=v}            // jamais « PF » chez les partenaires
     if(REND[it.f]){if(cur)deja[key]=1}else if(vv&&(!cur||(cur!==vv&&inclus(cur,vv)))){v=vv;ecrire(it.f,v);deja[key]=1}else if(vv&&cur.toUpperCase()===vv.toUpperCase())deja[key]=1
     var lab=it.l||"";var tag=it.t==="long"?'<textarea class="fbI" data-f="'+esc(it.f)+'" id="fb_'+key+'">'+esc(v)+'</textarea>':'<input class="fbI" data-f="'+esc(it.f)+'" id="fb_'+key+'" value="'+esc(v)+'" autocomplete="off"'+(it.t==="date"?' inputmode="numeric" placeholder="ex. 18/12/2026"':it.t==="heure"?' data-h="1" inputmode="numeric" placeholder="ex. 14 h 30"':'')+'>';
     return '<div class="fbQ" data-q="'+key+'"><label for="fb_'+key+'">'+esc(lab||"(suite)")+mark(key,!!String(v).trim())+'</label>'+tag+(it.nee?'<p class="fbNee" id="fbNee" role="status"></p>':'')+'</div>'};
   function mark(key){return '<span class="pfr" data-m="'+key+'"></span>'}
   spec.forEach(function(sec){var corps="",items=sec[1];
    for(var i=0;i<items.length;i++){var it=items[i],nx=items[i+1];
     if(nx&&nx.t==="heure"&&it.t==="date"&&!it.yn&&!nx.yn){var a=ligne(it),b=ligne(nx);i++;corps+=(a||b)?'<div class="fbRow">'+a+b+'</div>':""}else corps+=ligne(it)}
    if(!corps)return;
    if(sec[0]==="Rempli tout seul")h+='<details><summary>Rempli tout seul pour l\'agence (à vérifier si besoin)</summary>'+corps+'</details>';
    else h+='<div class="fbSec">'+esc(sec[0])+'</div>'+corps});
   /* les autres cases du bon, dans l'ordre du document */
   var reste=Object.keys(ctx.fobj).filter(function(n){return !vu[n]&&!/^ENVOYER/.test(n)&&ids(n).some(function(x){return /^(text|checkbox)$/.test(x.type||"")})});
   reste.forEach(function(n){var c=String(lireCase(n));if(/\bPF BURKHARD\b/.test(c))ecrire(n,c.replace(/\bPF BURKHARD\b/g,AG.nom))});
   if(reste.length)h+='<details><summary>Autres cases du bon ('+reste.length+'), rarement utiles</summary>'+reste.map(function(n){var o=ids(n)[0],key="r"+(q++);
     if(/checkbox/.test(o.type||""))return '<div class="fbQ"><div class="fbB"><button type="button" data-mu="'+esc(n)+'" data-g="'+esc(n)+'" aria-pressed="'+coche(n)+'">'+esc(n)+'</button></div></div>';
     return '<div class="fbQ"><label for="fb_'+key+'">'+esc(n)+'</label><input class="fbI" data-f="'+esc(n)+'" id="fb_'+key+'" value="'+esc(lireCase(n))+'" autocomplete="off"></div>'}).join("")+'</details>';
   h+='<div class="fbRap" id="fbRap" role="status"></div>'+(vide(o.mem)?"":'<button type="button" class="fbEff" data-eff="1">Effacer ce qui est gardé</button>')+'</div>';
   box.innerHTML=h;
   box.querySelectorAll(".pfr").forEach(function(m){var k=m.dataset.m;if(deja[k]){repris(m)}else{m.className="pfr";m.textContent=""}});
   ctx.civ=V.civ;verifNee();
   o.photo={};o.auto={};noms().forEach(function(n){o.photo[n]=vals(n)});rappels();
   document.dispatchEvent(new Event("pfnav-maj"));if(o.onReady)o.onReady()})}
 /* ---------- la mémoire des bons ---------- */
 function noms(){return Object.keys(ctx.fobj).filter(function(n){return !/^ENVOYER/.test(n)&&existe(n)})}
 function vals(n){return /checkbox|radiobutton/.test(ids(n)[0].type||"")?coche(n):String(lireCase(n))}
 function toutes(o){var L=[];(S[o.f.id]||[]).forEach(function(s){s[1].forEach(function(it){L.push(it)})});return L}
 /* ce que le dossier disait pour cette case : s'il dit autre chose à la réouverture, la réponse gardée n'est pas remise */
 function socle(o,n){var it=toutes(o).filter(function(x){return x.f===n||(x.yn||[]).indexOf(n)>=0||(x.ch||x.mu||[]).some(function(c){return c[0]===n})})[0],v=it&&it.v?o.V0[it.v]:"";return v==null?"":String(v)}
 function commun(o,n){return toutes(o).some(function(x){return x.f===n&&/^(nele|dcLieu|dcA|lien|adrDef|adrFam|nee)$/.test(x.m||"")})}
 function rendre(o){var B=(o.mem.bons||{})[o.f.id]||{},R={};Object.keys(B).forEach(function(n){if(!existe(n)||commun(o,n)||sens(o.f.id,n)||B[n].b!==socle(o,n))return;ecrire(n,B[n].v);R[n]=1});return R}
 /* une case vient d'être tapée : les autres cases du même bon qui demandent la même chose se remplissent */
 function propager(){var o=ctx;if(!o||!o.photo)return;var M=o.mem.faits,parts={};
  toutes(o).forEach(function(it){if(!it.m||!it.f||!existe(it.f))return;var v=String(lireCase(it.f)).trim();
   if(it.part){(parts[it.m]=parts[it.m]||{})[it.part]=v;if(v!==o.photo[it.f]&&v!==o.auto[it.f])parts[it.m].x=1;return}
   if(v===o.photo[it.f]||v===o.auto[it.f])return;
   if(it.m==="nomNee"){v=((v.match(/\sn[ée]e?\s+(.+)$/i)||[])[1]||"").trim();if(!v)return}
   if(it.m==="nomNee"||it.m==="nee")M.nee=v.toUpperCase();else{M[it.m]=v;if(it.m==="lien"){M.lienDe=o.V0.lien||"";M.lienNom=o.V0.famNP||""}}});
  Object.keys(parts).forEach(function(k){var p=parts[k];if(p.x)M[k]=(k==="famNP"?[p.P,String(p.N||"").toUpperCase()]:[p.R,p.V]).filter(Boolean).join(k==="famNP"?" ":", ")});
  var V=o.V=completer(o.V0,M);
  toutes(o).forEach(function(it){if(!it.f||!it.v||!existe(it.f))return;var c=String(lireCase(it.f)).trim(),v=V[it.v]?String(V[it.v]):"",e=document.querySelector('.fb .fbI[data-f="'+it.f.replace(/"/g,'\\"')+'"]');
   if(e===document.activeElement||c===v||(c&&c!==o.auto[it.f])||(!c&&!v))return;if(!c&&o.photo[it.f])return;   // vidée à la main : elle reste vide
   ecrire(it.f,v);o.auto[it.f]=v;if(e){e.value=v;var m=e.parentNode.querySelector(".pfr");if(m){if(v)repris(m);else{m.className="pfr";m.textContent=""}}}})}
 var tmB=0,sale=null,finB=Promise.resolve();
 function bientotB(){if(!ctx||!ctx.photo||!ctx.nom)return;propager();sale=ctx;clearTimeout(tmB);tmB=setTimeout(function(){garderBon().catch(function(e){console.warn("bon non enregistré",e)})},2500)}
 function garderBon(){clearTimeout(tmB);var o=sale;if(!o)return finB;sale=null;var B={},id=o.f.id;
  if(o===ctx)noms().forEach(function(n){var v=vals(n),a=(o.mem.bons[id]||{})[n];if(commun(o,n)||sens(id,n)||(id!=="lan"&&/remarque|observation|commentaire/i.test(n)))return;   // jamais une remarque libre sur la famille
   if(v!==o.photo[n]&&v!==o.auto[n])B[n]={v:v,b:socle(o,n)};else if(a&&v===a.v)B[n]=a});
  else return finB;
  o.mem.bons[id]=B;var F=JSON.parse(JSON.stringify(o.mem.faits)),f=function(d){d=bonne(d);Object.assign(d.faits,F);d.bons[id]=B;d.vus[id]=1;d.fin=[o.V0.cremaLe,o.V0.inD].map(isoJ).sort().pop()||d.fin;return d};
  if(DEMO){EXM[norm(o.nom)]=f(EXM[norm(o.nom)]);return finB}if(!window.PFSAISIE||!PFSAISIE.memoire)return finB;
  o.ecrit=1;finB=finB.catch(function(){}).then(function(){return PFSAISIE.memoire.ranger(o.cm,TIT,o.nom,f)});finB.catch(function(){sale=sale||o});return finB}
 /* 29/12/2026 : le nom et la date de naissance tapés dans un bon complètent l'Info de dossier (Nécro et Commander les y lisent).
    Seulement ses cases VIDES, relues juste avant, et seulement quand on enregistre ou que le bon part : jamais un mot à moitié tapé. */
 async function versDossier(o){if(!o||!o.photo||!o.info||DEMO||(window.PFBG&&PFBG.test))return;var M=o.mem.faits,V=o.V0,W={},n=fr(M.naiss);
  if(M.nee&&!V.nee&&!/^M(onsieur|r?\.?)?$/i.test(V.civ)&&norm(M.nee)!==norm(V.nom)&&/\p{L}{2}/u.test(M.nee))W.NeeNom=M.nee;
  if(!V.naiss&&/^\d\d\/\d\d\/(19|20)\d\d$/.test(n))W.Naissance=n;
  /* le lien tapé dans un bon rejoint le nom déjà au dossier, s'il s'agit bien de la même personne et que rien n'y est dit (29/12) */
  var li=window.PFLIEN&&V.famNP&&!V.lien&&M.lien&&(!M.famNP||norm(M.famNP)===norm(V.famNP))&&norm(M.lienNom)===norm(V.famNP)?M.lien:"";if(!li&&!Object.keys(W).length)return;
  var t=(await PFBG.app().acquireTokenSilent({scopes:["Sites.ReadWrite.All"],account:PFBG.acc()})).accessToken,u="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/InfoDossier/items/"+o.info,h={Authorization:"Bearer "+t};
  var r=await fetch(u+"?$expand=fields",{headers:h,cache:"no-store"});if(!r.ok)throw new Error(r.status);var f=(await r.json()).fields||{};
  Object.keys(W).forEach(function(c){if(String(f[c]||"").trim())delete W[c]});if(li&&PFLIEN.possible(f.Famille)&&norm(famille(f.Famille).famNP)===norm(V.famNP))W.Famille=PFLIEN.joindre(f.Famille,li);if(!Object.keys(W).length)return;
  r=await fetch(u+"/fields",{method:"PATCH",headers:Object.assign({"Content-Type":"application/json"},h),body:JSON.stringify(W)});if(!r.ok)throw new Error(r.status)}
 function enregistrer(){var o=ctx;return garderBon().then(function(x){return versDossier(o).catch(function(e){console.warn("Info de dossier non complétée",e)}).then(function(){return x})})}
 /* « Annuler » : ce bon et ce qu'il avait appris reviennent comme à l'ouverture */
 function oublierBon(){clearTimeout(tmB);sale=null;var o=ctx;if(!o||!o.avant)return Promise.resolve();var A=JSON.parse(o.avant);if(DEMO){EXM[norm(o.nom)]=A;return Promise.resolve()}if(!o.ecrit)return Promise.resolve();
  return finB.catch(function(){}).then(function(){return PFSAISIE.memoire.ranger(o.cm,TIT,o.nom,function(d){d=bonne(d);d.faits=A.faits;if(A.bons[o.f.id])d.bons[o.f.id]=A.bons[o.f.id];else delete d.bons[o.f.id];if(!(A.vus||{})[o.f.id])delete d.vus[o.f.id];return d}).then(function(d){if(d&&vide(d))return PFSAISIE.memoire.effacer(o.cm,TIT)})})}
 /* ---------- ce qui est gardé ne reste pas (avis réglementation du 29/12, RGPD art. 5) ----------
    1 mois après les obsèques, si les bons sont partis ou imprimés ; un bon jamais parti est signalé, pas effacé.
    3 mois après la dernière saisie, dans tous les cas. Commencé par erreur : « Effacer ce qui est gardé », tout de suite.
    Seule la saisie s'efface (corbeille du OneDrive) ; le bon envoyé, lui, ne bouge pas. */
 function isoJ(v){var m=/^(\d\d)\/(\d\d)\/(\d{4})$/.exec(v||"");return m?m[3]+"-"+m[2]+"-"+m[1]:""}
 function vide(d){d=bonne(d);return !Object.keys(d.faits).length&&!Object.keys(d.vus).length&&Object.keys(d.bons).every(function(k){return !Object.keys(d.bons[k]).length})}
 function plusMois(t,n){var d=new Date(t);d.setMonth(d.getMonth()+n);return +d}
 /* "effacer" | "signaler" | "" */
 function sort(o,obs){var d=bonne(o&&o.d),t=+(o&&o.t)||0,now=Date.now(),f=Date.parse(obs||d.fin||"");if(t&&plusMois(t,3)<now)return "effacer";if(!f||plusMois(f,1)>now)return "";
  return Object.keys(d.bons).some(function(k){return (d.vus[k]||Object.keys(d.bons[k]).length)&&!d.partis[k]})?"signaler":"effacer"}
 /* saisies d'avant le 29/12 au soir : la réponse sur la religion est enlevée, le reste et la date de la dernière saisie ne bougent pas */
 function aNettoyer(d){d=bonne(d);return Object.keys(d.bons).some(function(k){return Object.keys(d.bons[k]).some(function(n){return sens(k,n)})})}
 function nettoyer(d){d=bonne(d);Object.keys(d.bons).forEach(function(k){Object.keys(d.bons[k]).forEach(function(n){if(sens(k,n)){delete d.bons[k][n];d.vus[k]=1}})});return d}
 async function menage(){if(DEMO||!window.PFSAISIE)return [];var L=await PFSAISIE.memoire.lister(TIT),S2=[];if(!L.length)return [];
  var app=PFBG.app(),t=(await app.acquireTokenSilent({scopes:["Sites.Read.All"],account:PFBG.acc()})).accessToken,D={},u="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/Dossiers/items?$expand=fields($select=DateObseques)&$top=999";
  while(u){var r=await fetch(u,{headers:{Authorization:"Bearer "+t}});if(!r.ok)throw new Error("Dossiers "+r.status);var j=await r.json();(j.value||[]).forEach(function(i){D["Dossier "+i.id]=(i.fields||{}).DateObseques||""});u=j["@odata.nextLink"]}
  for(var i=0;i<L.length;i++){var q=sort(L[i].o,D[L[i].c]);if(q==="effacer")await PFSAISIE.memoire.effacer(L[i].c,TIT);else{if(q)S2.push({c:L[i].c,nom:L[i].o.nom});if(aNettoyer(L[i].o.d))await PFSAISIE.memoire.ranger(L[i].c,TIT,L[i].o.nom,nettoyer,true)}}
  return S2}
 function effacerTout(){clearTimeout(tmB);sale=null;var o=ctx;if(!o||!o.nom)return Promise.resolve();delete EXM[norm(o.nom)];return finB.catch(function(){}).then(function(){return DEMO||!window.PFSAISIE?null:PFSAISIE.memoire.effacer(o.cm,TIT)})}
 /* le bon est parti (mail) ou imprimé : il existe ailleurs que dans la saisie */
 function parti(){var o=ctx;if(!o||!o.nom||!o.mem)return Promise.resolve();return enregistrer().catch(function(){}).then(function(){if(DEMO||!window.PFSAISIE)return;return PFSAISIE.memoire.ranger(o.cm,TIT,o.nom,function(d){d=bonne(d);if(vide(d))return null;d.partis[o.f.id]=Date.now();return d})}).catch(function(e){console.warn("bon parti, pas noté",e)})}
 function dansBon(e){return e.target.closest&&e.target.closest("#fiche,#viewer")}
 document.addEventListener("input",function(e){if(dansBon(e))setTimeout(bientotB,0)});document.addEventListener("change",function(e){if(dansBon(e))setTimeout(bientotB,0)});
 document.addEventListener("click",function(e){if(dansBon(e)&&e.target.closest("button,input"))setTimeout(bientotB,0)});
 /* 28/12/2026 (Saint-Avold) : ce qui cloche est dit juste au-dessus d'« Envoyer », sans jamais bloquer */
 function minu(v){var m=String(v||"").match(/^\s*(\d{1,2})\s*[:hH.]?\s*(\d{2})?/);return m&&+m[1]<24?+m[1]*60+ +(m[2]||0):null}
 function aVerifier(){var M=manqueMots();M=M.length?["Il manque ou à corriger : "+M.join(", ")+"."]:[];if(!ctx||ctx.f.id!=="sta")return M;var T=function(n){return String(lireCase(n)||"").trim()},L=M,
   r=minu(T("Recueillement - heure"));
  if(!T("Remise de l'urne - date")&&!coche("Urne conservée OUI"))L.push("La date de remise de l'urne est vide."+(r!=null&&r>=13*60+20?" À partir de 14 h, c'est le lendemain.":""));
  return L}
 /* 29/12/2026 : ce qui manque ou se contredit (lib/bon-complet.js) se demande avant d'envoyer ou d'imprimer, dans une seule fenêtre */
 function complet(){if(!ctx||!ctx.photo||!window.PFBONC)return Promise.resolve(true);var o=ctx,fi=document.getElementById("fiche"),av=function(a,n){return [].filter.call(fi.querySelectorAll("["+a+"]"),function(x){return x.getAttribute(a)===n})[0]};
  return PFBONC.demander({id:o.f.id,lire:lireCase,coche:coche,V:o.V0,defunt:o.nom,
   poser:function(n,v){var i=av("data-f",n);if(i){i.value=v;i.dispatchEvent(new Event("input",{bubbles:true}))}else ecrire(n,v)},
   cocher:function(n){var b=av("data-ch",n);if(!b)fi.querySelectorAll("[data-yn]").forEach(function(x){if(x.dataset.n.split("|")[+x.dataset.yn]===n)b=x});if(b)b.click();else ecrire(n,true)}})}
 function manqueMots(){return ctx&&ctx.photo&&window.PFBONC?PFBONC.mots(PFBONC.manque(ctx.f.id,lireCase,coche,ctx.V0)):[]}
 function rappels(){var b=document.getElementById("fbRap");if(!b)return;var L=aVerifier();b.innerHTML=L.length?"<b>À vérifier avant d'envoyer</b><ul>"+L.map(function(x){return "<li>"+esc(x)+"</li>"}).join("")+"</ul>":""}
 /* 22/12/2026 (l'agence, « le bon nom à Sarrebruck ») : le nom de naissance manque, ou ressemble à celui du conjoint → on prévient, on ne bloque pas */
 function verifNee(){var p=document.getElementById("fbNee");if(!p||!ctx||!window.PFSBR)return;var T=function(n){return String(lireCase(n)||"")},
   conj=/[ée]pou|\bmari\b|\bfemme\b|conjoint|ehe|gatt/i.test(T("Mandataire - Degré de parenté"))?T("Mandataire - Nom"):"";
  var a=PFSBR.alerteNee({nom:T("Défunt - Nom"),nee:T("Défunt - Nom de jeune fille"),civ:ctx.civ||""},conj);p.textContent=a?"⚠️ "+a:""}
 document.addEventListener("input",function(e){var t=e.target;if(!ctx||!t.classList||!t.classList.contains("fbI"))return;ecrire(t.dataset.f,t.value);verifNee();rappels();if(/PAQPF - Mail et téléphone|Téléphone \(Déclarant\)/.test(t.dataset.f)&&window.PFTELFAM&&!ctx.telSu&&(/\d/.test(t.value)||!t.value.trim())&&!/@/.test(t.value))PFTELFAM.garder([ctx.PRE.prenom,ctx.PRE.nom].filter(Boolean).join(" "),t.value);var m=t.parentNode.querySelector(".pfr");if(m){m.className="pfr";m.textContent=""}});
 document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".fb .fbB button");if(!b||!ctx)return;
  if(b.dataset.go){var t=document.getElementById(b.dataset.go);if(t&&!t.disabled)t.click();return}var q=b.closest(".fbQ"),m=q&&q.querySelector(".pfr");if(m){m.className="pfr";m.textContent=""}
  if(b.dataset.yn!=null){var N=b.dataset.n.split("|"),j=+b.dataset.yn,on=b.getAttribute("aria-pressed")!=="true";N.forEach(function(n,i){ecrire(n,on&&i===j)});q.querySelectorAll("button").forEach(function(x,i){x.setAttribute("aria-pressed",String(on&&i===j))});return}
  if(b.dataset.ch!=null){if(q&&q.dataset.re)ctx.rep[q.dataset.re]=b.dataset.ch===""&&b.getAttribute("aria-pressed")!=="true";var G=b.dataset.g.split("|"),on2=b.getAttribute("aria-pressed")!=="true";G.forEach(function(n){ecrire(n,on2&&n===b.dataset.ch)});q.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",String(on2&&x.dataset.ch===b.dataset.ch))});return}
  if(b.dataset.mu!=null){var on3=b.getAttribute("aria-pressed")!=="true";ecrire(b.dataset.mu,on3);b.setAttribute("aria-pressed",String(on3))}});
 document.addEventListener("click",function(e){if(ctx&&e.target.closest&&e.target.closest(".fb .fbB button"))setTimeout(rappels,0)});
 document.addEventListener("click",async function(e){var b=e.target.closest&&e.target.closest("[data-eff]");if(!b||!ctx)return;e.stopPropagation();
  if(window.PFNAV&&!(await PFNAV.jeter("Tout ce qui est gardé pour les bons de ce défunt est effacé. Les bons déjà envoyés ne bougent pas.")))return;
  try{await effacerTout();var tl=document.querySelector(".tile.on");if(tl)tl.click();else monter(ctx)}catch(x){console.warn("effacer",x);b.textContent="⚠️ Pas effacé, Microsoft ne répond pas : réessayez"}});
 /* coché ici sans être dans l'Info de dossier : elle le reprend sur ce poste */
 function urneCochee(){if(!ctx||ctx.f.id!=="sta"||!window.PFURNEAP)return;var disp=coche("Destination Dispersion"),n=[ctx.PRE.prenom,ctx.PRE.nom].filter(Boolean).join(" ");PFURNEAP.poste(n,disp?{q:"Dispersion",ou:String(lireCase("Lieu de destination des cendres")||"").trim(),le:""}:null)}
 ["click","change"].forEach(function(ev){document.addEventListener(ev,function(e){if(ctx&&e.target.closest&&e.target.closest(".fb .fbQ"))setTimeout(urneCochee,0)})});
 ["click","input","change"].forEach(function(ev){document.addEventListener(ev,function(e){if(ctx&&ctx.rouvert&&dansBon(e))setTimeout(function(){document.dispatchEvent(new Event("pfnav-maj"))},0)})});
 window.PFFICHE={complet:complet,redire:redire,allerRedire:allerRedire,garder:enregistrer,oublier:oublierBon,parti:parti,menage:menage,effacer:effacerTout,_sort:sort,aVerifier:aVerifier,crema:function(PRE){return lire([PRE.prenom,PRE.nom].filter(Boolean).join(" ")).then(function(F){return String(F.Crema||F.Crematorium||"")})},connu:function(id){return !!S[id]},monter:monter,_S:S,_valeurs:valeurs};
})();
