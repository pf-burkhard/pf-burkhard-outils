/* Nos articles (16/12/2026, l'agence : « dans le cercueil et tout, il faut que tout soit référencé »).
   Une seule liste pour toutes les pages : Info de dossier, fiches de mission. Références des articles AVA (export du 26/11/2026). */
window.PFART={
  CERC:["Aggloméré 195","AMBRE","Ardoise déclassé","Aurore 195 déclassé","Bois blanc","Cène","Clairière 195","ECO","Ivoire déclassé","Palma","Parisien Pin Ombré","Tallys","Tallys 195","Tallys déclassé","Talmy","Talmy Long","Talvik","Tarantel","Télenka","Télenka 195","Téravel","Terranzo","Ti-argent","Ti-argent 195","Ti-or","Ti-perle","Tolède","Tombeau Pin","Tombeau Pin 195","Tonin","Tonon","Toscan","Traimel","Trélazé 1"],
  CAP:["Abelia écru","Ancolie bleu et blanc","Campanule","Cassiopé","Edelweiss","Jasmin champagne","Kadénia écru","Molène blanc","Prairie"],
  // 16/12 11 h 28 (l'agence) : seulement les articles qu'on a vraiment, plus l'emblème EM (rose)
  EMB:["ABS 200 · Croix ABS avec Christ","ABS100 · Croix ABS sans Christ","CRZ 270 NN · Croix avec Christ Nuit Noire ZAMAK","CRZ 105 · Croix avec Christ ZAMAK","CRB 500 · Croix Bois Eco","CR 296 · Croix fine avec Christ","CRZ 170 NN · Croix sans Christ Nuit Noire ZAMAK","EM196 · Emblème Rose","Aucun"],
  // 23/12/2026 : ce qu'on dit d'un modèle en 3 mots (catalogue SIMO de l'agence), affiché dans le Stock
  DETAIL:{"Palma":"Pin, miel","Parisien Pin Ombré":"Pin, foncé","Tallys":"Chêne, clair patiné","Tallys 195":"Chêne, clair patiné","Talmy":"Chêne, clair ombré","Talmy Long":"Chêne, clair ombré","Talvik":"Pin","Tarantel":"Chêne, miel","Télenka":"Chêne, blanchi","Télenka 195":"Chêne, blanchi","Téravel":"Chêne, naturel ombré","Ti-argent":"Chêne, argent","Ti-argent 195":"Chêne, argent","Ti-or":"Chêne, or","Ti-perle":"Chêne, nacré","Tolède":"Chêne, rustique","Tombeau Pin":"Pin, chêne moyen","Tombeau Pin 195":"Pin, chêne moyen","Tonin":"Pin, naturel patiné","Traimel":"Chêne, naturel","Trélazé 1":"Chêne, noir mat",
    "ABS 200":"Croix avec Christ","ABS100":"Croix sans Christ","CRZ 270 NN":"Croix avec Christ, noire","CRZ 105":"Croix avec Christ","CRB 500":"Croix en bois","CR 296":"Croix fine avec Christ","CRZ 170 NN":"Croix sans Christ, noire","EM196":"Rose"},
  // 21/12 (l'agence) : « quand tu reprends les emblèmes, reprends les références CR 296, CRZ 105 ».
  // Noms écrits autrement (AVA, saisie) → notre article. Clé sans accents, en minuscules.
  ALIAS:{"zarmach christ":"CRZ 105 · Croix avec Christ ZAMAK"}
};
/* La référence seule (« CR 296 ») d'un article « CR 296 · Croix fine avec Christ » ; un texte sans référence reste tel quel. */
window.PFART.ref=function(s){ s=String(s??"").trim(); var m=s.match(/^([A-Z0-9][A-Z0-9 .\-]{1,15}?)\s·\s/); return m?m[1].trim():s; };
/* Retrouve notre article (liste) depuis un texte : même nom, nom sans référence, ou nom connu dans ALIAS. */
window.PFART.trouve=function(liste,v){ var sa=function(x){ return String(x??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim(); }, Q=sa(v); if(!Q) return null;
  return liste.find(function(y){ return sa(y)===Q||sa(String(y).replace(/^.*·\s*/,""))===Q||sa(window.PFART.ref(y)).replace(/ /g,"")===Q.replace(/ /g,""); })
    ||(window.PFART.ALIAS[Q]&&liste.indexOf(window.PFART.ALIAS[Q])>=0?window.PFART.ALIAS[Q]:null); };
