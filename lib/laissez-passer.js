/* 24/12/2026 (l'agence : « qu'on trouve un moyen de mettre le laissez-passer mortuaire en place aussi ») : LE LAISSEZ-PASSER, dans le chemin d'un défunt.
   Aucun écran en plus : UNE étape de lib/etapes.js, qui n'existe que pour les familles concernées. Une crémation à Sarrebruck, ou un corps
   (plus tard des cendres) qui part hors de France : le lieu écrit dans l'Info de dossier ou au Planning suffit, personne ne coche rien.
     demander  → « Préparer le mail » : la fenêtre « Envoyer des papiers » (lib/papiers-envoi.js), pour la préfecture, papiers déjà cochés
     attendre  → « C'est arrivé ? », et on relance
     reçu      → « Partir » s'ouvre (le cadenas existait déjà)
   29/12/2026 (l'agence : « facile ») : la demande déjà remplie, à signer, et la réponse de la préfecture à ranger : lib/laissez-papier.js.
   La faire dans AVA reste possible, une fois scannée elle est reconnue pareil.

   L'alerte : la préfecture ne travaille ni le week-end ni les jours fériés, 26 décembre et Vendredi saint compris (lib/feries.js).
   Le dernier jour pour demander est donc le dernier jour ouvré AVANT le départ : c'est lui qui presse, pas « 2 jours avant ».

   Ce que disent les textes, relus le 24/12/2026 :
     corps hors de France     autorisation du préfet du département où le cercueil est fermé     CGCT, R. 2213-22 (décret n° 2026-1079 du 24/11/2026)
     un corps entre en Sarre  un laissez-passer est exigé                                        BestattG Saarland, § 34 al. 5
     cendres hors de France   autorisation du préfet du lieu de crémation ou de résidence        CGCT, R. 2213-24 ; ce n'est PAS un laissez-passer
     (arrangement de Berlin du 10/02/1937, article 11 : il ne s'applique pas aux cendres). L'urne qui REVIENT de Sarrebruck : rien à demander.
   L'adresse de la préfecture n'est pas écrite ici (dépôt public) : on la tape une fois, le Journal la garde pour les familles suivantes.

   Ce fichier CALCULE seulement (il s'essaie dans Node, comme lib/etapes.js).
     PFPASSE.pays(texte)          → "Allemagne", "Portugal"… ou "" (France, ou pas reconnu)
     PFPASSE.destination({crem, inhu, crema, cre, cim, inh})  → {sar, ville, pays} ou null
     PFPASSE.dernier(départ)      → le dernier jour ouvré avant le départ ; .depart(destination, obsèques, transfert) → ce jour de départ
     PFPASSE.etape(o) · .cendres(o)   → l'étape, pour pose() de lib/etapes.js
     PFPASSE.pieces(cas, sar)     → les papiers ; PFPASSE.mail(x) → {objet, html} ; PFPASSE.adresse(lignes du Journal) */
(function(){
 "use strict";
 if(typeof window==="undefined"||window.PFPASSE) return;
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 var cle=function(t){ return S(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/ß/g,"ss").replace(/œ/g,"oe").replace(/[^a-z0-9]+/g," ").trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };

 /* ===================== part-il hors de France ? ===================== */
 var VILLES={"Allemagne":"sarrebruck|saarbrucken|saarbruecken|saarlouis|sarrelouis|volklingen|voelklingen|grossrosseln|kleinblittersdorf|uberherrn|ueberherrn|merzig|homburg|zweibrucken|pirmasens|dillingen|puttlingen|riegelsberg|heusweiler|kaiserslautern|berlin|francfort|munich|cologne|stuttgart",
  "Luxembourg":"esch sur alzette|dudelange|differdange","Italie":"palerme|naples|milan|rome","Portugal":"porto(?! vecchio)|lisbonne|braga","Algérie":"alger|oran","Maroc":"casablanca|rabat|marrakech|agadir","Tunisie":"tunis","Turquie":"istanbul|ankara|izmir","Pologne":"varsovie|cracovie|katowice"};
 var PAYS="Allemagne,Luxembourg,Belgique,Suisse,Italie,Espagne,Portugal,Pologne,Pays-Bas,Autriche,Royaume-Uni,Angleterre,Écosse,Irlande,Danemark,Suède,Norvège,Finlande,Islande,Grèce,Croatie,Serbie,Slovénie,Slovaquie,Bosnie,Monténégro,Macédoine,Kosovo,Albanie,Bulgarie,Roumanie,Hongrie,République tchèque,Tchéquie,Ukraine,Russie,Biélorussie,Moldavie,Lituanie,Lettonie,Estonie,Malte,Chypre,Andorre,Monaco,Turquie,Géorgie,Arménie,Azerbaïdjan,Kazakhstan,Algérie,Maroc,Tunisie,Libye,Égypte,Mauritanie,Sénégal,Mali,Guinée,Côte d'Ivoire,Burkina,Niger,Nigeria,Togo,Bénin,Ghana,Cameroun,Gabon,Congo,Tchad,Centrafrique,Angola,Rwanda,Burundi,Madagascar,Comores,Cap-Vert,Éthiopie,Kenya,Afrique du Sud,Liban,Syrie,Israël,Palestine,Jordanie,Irak,Iran,Afghanistan,Pakistan,Inde,Sri Lanka,Bangladesh,Chine,Japon,Corée,Vietnam,Cambodge,Laos,Thaïlande,Philippines,Indonésie,Canada,Québec,États-Unis,Mexique,Haïti,Cuba,République dominicaine,Brésil,Argentine,Chili,Pérou,Colombie,Venezuela,Australie,Nouvelle-Zélande".split(",").map(function(p){ return [p,cle(p)]; });
 function pays(t){ var s=cle(t); if(!s) return "";
  /* « rue de Luxembourg », « place d'Italie » : une rue de chez nous */
  s=(" "+s+" ").replace(/ (rue|avenue|place|boulevard|impasse|allee|chemin|route) (de la |de l |des |du |de |d )?[a-z0-9]+(?= )/g," ");
  /* une commune des environs : lib/cimetieres.js la connaît */
  if(window.PFCIM&&PFCIM.liste.some(function(c){ return cle(c)===cle(S(t).replace(/^cimeti[èe]re\s+(communal\s+)?(de\s+|d[’']\s*)?/i,"")); })) return "";
  var P=PAYS.filter(function(p){ return s.indexOf(" "+p[1]+" ")>=0; })[0]; if(P) return P[0];
  return Object.keys(VILLES).filter(function(p){ return new RegExp(" ("+VILLES[p]+") ").test(s); })[0]||""; }
 function destination(o){ var t=o.crem?S(o.cre)+" "+S(o.crema):o.inhu?S(o.inh)+" "+S(o.cim):"", p=pays(o.crem?o.crema:o.cim)||pays(o.crem?o.cre:o.inh), sar=!!o.crem&&/sarrebruck|saarbr/i.test(t);
  if(sar) return {sar:true,ville:"Sarrebruck",pays:"Allemagne"}; if(!p) return null;
  var v=S(o.crem?o.crema||o.cre:o.cim||o.inh).split(" · ")[0].replace(/^(cimeti[èe]re|cr[ée]matorium)\s+(communal\s+)?(de\s+|d[’']\s*|du\s+)?/i,"").split(/\s*[(,]/)[0];
  return {sar:false,ville:cle(v)===cle(p)?"":v,pays:p}; }
 /* « Porto (Portugal) » */
 function nomme(d){ return d.ville?d.ville+" ("+d.pays+")":d.pays; }

 /* ===================== quand la préfecture travaille ===================== */
 /* le jour où il faut avoir le papier : le transfert au Planning ; sinon, là-bas, au plus tard la veille de l'inhumation (Sarrebruck : le jour même) */
 function depart(d,quand,tra){ return !quand&&!tra?null:d.sar||d.crem?new Date(quand||tra):tra&&(!quand||tra<=quand)?new Date(tra):plus(quand,-1); }
 var jour0=function(q){ var d=new Date(q); d.setHours(0,0,0,0); return d; }, plus=function(q,n){ var d=jour0(q); d.setDate(d.getDate()+n); return d; };
 var ouvre=function(q){ var j=q.getDay(); return j!==0&&j!==6&&!(window.PFFERIE&&PFFERIE.nom(q)); };
 function dernier(depart){ var d=plus(depart,-1); while(!ouvre(d)) d=plus(d,-1); return d; }
 function fermee(now,O){ return !ouvre(jour0(now))?"La préfecture est fermée jusqu'à "+O.jour(rouvre(now),now):!ouvre(plus(now,1))?"La préfecture ferme ce soir, jusqu'à "+O.jour(rouvre(now),now):""; }
 function rouvre(q){ var d=plus(q,1); while(!ouvre(d)) d=plus(d,1); return d; }

 /* ===================== les papiers : n = à l'écran, t = le nom du scan dans le dossier du défunt, mai = ce que la mairie rend, meb = après la mise en bière =====================
    main : jamais joint tout seul. Le certificat de décès s'ajoute à la main, une fois regardé (avis réglementaire du 29/12/2026 : le CGCT, R. 2213-1-4, ne cite pas la préfecture).
    Sarrebruck : ce que l'agence a joint et que la sous-préfecture a accepté ; l'étranger : la même chose, plus les deux papiers demandés pour un long trajet. */
 var DEMANDE="Demande de laissez-passer", CENDRES="Demande pour les cendres";
 function pieces(cas,sar){ var L=cas==="cendres"?[{n:"La demande",t:CENDRES,ava:1},{n:"Acte de décès",t:"Acte de décès",mai:"acte de décès"},{n:"Certificat de crémation",t:"Certificat de crémation"}]
   :[{n:"La demande",t:DEMANDE,ava:1},{n:"Certificat de décès",t:"Certificat de décès",main:1},{n:"Acte de décès",t:"Acte de décès",mai:"acte de décès"},{n:"Fermeture du cercueil",t:"Autorisation de la mairie",mai:"fermeture du cercueil"},{n:"Déclaration de transport",t:"Déclaration de transport",ava:1}];
  if(cas!=="cendres"&&!sar) L.push({n:"Non-contagion",t:"Certificat de non-contagion"},{n:"Procès-verbal de mise en bière",t:"Procès-verbal de mise en bière",meb:1}); return L; }

 /* ===================== l'étape =====================
    o = {d (destination), now, quand, avecH (la crémation, ou l'inhumation là-bas), tra (le transfert au Planning : le vrai départ), meb:{quand, st}, recu:[ce que la mairie a rendu], oral:[…], T:{recu, oral, dem} (les traces du Journal), dit(trace) → « Hier », O (PFETAPES.outils)} */
 var ENCORE={l:"Pas encore",a:"plus"};
 function etape(o){ var O=o.O, d=o.d, now=o.now, T=o.T||{}, q=o.quand||o.tra, dp=depart(d,o.quand,o.tra), lim=dp?dernier(dp):null, reste=lim?O.nJours(lim,now):null, mb=o.meb||{}, nm=mb.quand&&mb.st!=="ok"?O.nJours(mb.quand,now):null;
  var lieu=nomme(d), dit=q?d.sar?"Crémation à Sarrebruck "+O.quand(q,o.avecH,now):o.tra&&!d.crem?"Départ "+O.quand(new Date(o.tra),O.aH(new Date(o.tra)),now)+", "+lieu:lieu+", "+O.quand(q,o.avecH,now):d.sar?"Crémation à Sarrebruck":lieu, x={loi:"passe",urg:0};
  var P=pieces("corps",d.sar).map(function(p){ return {n:p.n,ava:!!p.ava,ok:p.mai?o.recu.indexOf(p.mai)>=0:p.meb?mb.st==="ok":false}; });
  if(T.recu) return {st:"fait",mot:o.dit(T.recu)};
  /* 29/12 : la réponse est dans contact@ (o.mel) : une personne la regarde et la range */
  if(o.mel&&o.mel.pj.length&&(T.dem||T.oral)) return Object.assign(x,{cle:"et:laissez:recu",t:"La préfecture a répondu",s:dit,st:"dispo",urg:reste!==null&&reste<=0?1:0,mot:"Reçu "+O.quand(new Date(o.mel.quand),true,now),b:{l:"Voir le laissez-passer",a:"lp"},alt:[ENCORE,{l:"Il est déjà rangé",a:"obs",q:"lpRecu"},{l:"Renvoyer le mail",a:"pref"}]});
  if(T.oral) return {st:"fait",mot:"Le papier arrive",papier:1,alt:[{l:"Le papier est arrivé",a:"obs",q:"lpRecu"}],loi:"passe"};
  /* demain, la préfecture est fermée : on le dit, c'est ce qu'on oublie */
  var ferme=fermee(now,O);
  if(T.dem){ var t=new Date(T.dem.Quand), vieux=(now-t)/864e5, frais=now-t<3*36e5, presse=reste!==null&&reste<=0&&!frais;
   if(o.mel) return Object.assign(x,{cle:"et:laissez:recu",t:"La préfecture a répondu, sans le papier",s:"« "+o.mel.dit+" »",st:"relance",urg:presse?1:0,mot:"Reçu "+O.quand(new Date(o.mel.quand),true,now),b:{l:"Renvoyer le mail",a:"pref"},alt:[ENCORE,{l:"Elle a dit oui, le papier arrive",a:"obs",q:"lpOral"},{l:"Le papier est arrivé",a:"obs",q:"lpRecu"}]});
   return Object.assign(x,{cle:"et:laissez:recu",t:"Le laissez-passer est arrivé ?",s:dit+(presse&&ferme?". "+ferme:""),st:presse||vieux>=2?"relance":"attente",urg:presse?1:0,mot:"Demandé "+O.quand(t,false,now),attend:"On attend la préfecture",
    b:{l:"Oui, il est là",a:"obs",q:"lpRecu"},alt:[{l:"Pas encore",a:"suite",t:"Que faire ?",L:[{l:"Renvoyer le mail",d:"Il est écrit, à relire avant l'envoi",a:"pref"},{l:"Elle a dit oui au téléphone",d:"C'est noté, le papier reste à recevoir",a:"obs",q:"lpOral"},{l:"Attendre encore",d:"On vous le redemande plus tard",a:"plus"}]}]}); }
  var alerte=reste!==null&&reste<=0||d.sar&&nm!==null&&nm<=1, mairie=o.recu.concat(o.oral).indexOf("fermeture du cercueil")>=0;
  /* rien à faire tant que les papiers n'existent pas, sauf si le temps presse */
  var attendre=alerte?"":!q?"Quand le jour est connu":!mairie?"Quand la mairie a répondu":!d.sar&&mb.st!=="ok"&&mb.quand&&lim>=jour0(mb.quand)?"Après la mise en bière":"";
  return Object.assign(x,{t:"Demander le laissez-passer",s:dit+(alerte&&ferme?". "+ferme:""),urg:alerte?1:0,st:attendre?"jour":"dispo",mot:attendre,pieces:P,b:{l:"Préparer le mail",a:"pref"},alt:[ENCORE,{l:"C'est déjà demandé",a:"obs",q:"lpDem"}]}); }

 /* les cendres qui partent hors de France : une autre demande, d'autres papiers, et rien si l'urne reste ici */
 function cendres(o){ var O=o.O, T=o.T||{}, now=o.now, x={loi:"cendres"}, s=o.pays+(o.quand?", "+O.quand(o.quand,false,now):""), lim=o.quand?dernier(o.quand):null, presse=!!lim&&O.nJours(lim,now)<=0;
  if(T.recu) return {st:"fait",mot:o.dit(T.recu)};
  if(T.dem) return Object.assign(x,{cle:"et:cendres:recu",t:"L'autorisation pour les cendres est arrivée ?",s:s,urg:presse?1:0,st:presse||(now-new Date(T.dem.Quand))/864e5>=2?"relance":"attente",mot:"Demandée "+O.quand(new Date(T.dem.Quand),false,now),attend:"On attend la préfecture",b:{l:"Oui, elle est là",a:"obs",q:"ceRecu"},alt:[ENCORE,{l:"Renvoyer le mail",a:"pref",cas:"cendres"}]});
  return Object.assign(x,{t:"Demander l'autorisation pour les cendres",s:s,urg:presse?1:0,pieces:pieces("cendres").map(function(p){ return {n:p.n,ava:!!p.ava,ok:!!p.mai&&(o.recu||[]).indexOf(p.mai)>=0}; }),b:{l:"Préparer le mail",a:"pref",cas:"cendres"},alt:[ENCORE,{l:"C'est déjà demandé",a:"obs",q:"ceDem"}]}); }

 /* ===================== le mail à la préfecture (relu et envoyé par une personne) =====================
    x = {qui, civ, decesTxt, cas, dest, meb:{txt, lieu}, depart (« mercredi 6 janvier 2027 à 10 h 30 »), tra (le transfert), liste (html des papiers)} */
 function mail(x){ var d=x.dest||{}, c=x.cas==="cendres", ne=x.civ==="Madame"?"décédée":x.civ==="Monsieur"?"décédé":"", L=[];
  if(!c&&x.meb&&x.meb.txt) L.push("Mise en bière : <b>"+esc(x.meb.txt)+"</b>"+(x.meb.lieu?", "+esc(/^chambre fun/i.test(x.meb.lieu)?"à la "+x.meb.lieu.charAt(0).toLowerCase()+x.meb.lieu.slice(1):"à "+x.meb.lieu):""));
  if(!c&&x.tra) L.push("Départ : <b>"+esc(x.tra)+"</b>");
  if(x.depart||d.pays) L.push((c?"Départ de l'urne":d.crem?"Crémation":"Inhumation")+" : "+(x.depart?"<b>"+esc(x.depart)+"</b>, ":"")+(d.sar?"au crématorium de Sarrebruck (Allemagne)":esc(nomme(d))));
  return {objet:(c?"Transport de cendres hors de France":"Demande de laissez-passer mortuaire")+" – "+S(x.qui),
   html:"<p>Bonjour,</p><p>Nous souhaitons demander "+(c?"l'autorisation de transporter hors de France les cendres de":"un laissez-passer mortuaire pour")+" <b>"+esc(x.qui)+"</b>"+(ne&&x.decesTxt?", "+ne+" le "+esc(x.decesTxt):"")+".</p>"
    +(L.length?"<p>"+L.join("<br>")+"</p>":"")+"<p>Ci-joint :</p>"+x.liste+"<p>S'il vous manque une pièce, dites-le-nous. Serait-il possible de recevoir "+(c?"l'autorisation":"le laissez-passer")+" avant le départ ?</p>"}; }
 /* la dernière adresse qui a servi, pour n'importe quelle famille */
 function adresse(J){ var L=(J||[]).filter(function(f){ return /(^|;)pour=prefecture(;|$)/.test(S(f.Motif))&&!/(^|;)cas=delai(;|$)/.test(S(f.Motif)); }).sort(function(a,b){ return String(b.Quand).localeCompare(String(a.Quand)); }), m=L[0]&&/(?:^|;)a=([^;]+)/.exec(S(L[0].Motif)); return m?S(m[1]):""; }

 window.PFPASSE={pays:pays,destination:destination,nomme:nomme,dernier:dernier,depart:depart,ouvre:ouvre,fermee:fermee,pieces:pieces,etape:etape,cendres:cendres,mail:mail,adresse:adresse,DEMANDE:DEMANDE,CENDRES:CENDRES};
})();
