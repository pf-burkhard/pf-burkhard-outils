/* 29/12/2026 (l'agence : « rendre l'application plus intelligente ») : LE DERNIER MOMENT POUR DEMANDER À LA MAIRIE.
   L'Annuaire connaît les horaires des mairies, le dossier connaît le jour de la mise en bière : personne n'a plus à rapprocher les deux de tête.
   QUELLE MAIRIE (avis réglementation du 29/12) : fermeture du cercueil et crémation = la commune où le cercueil sera fermé (celle du décès sans transport avant
   mise en bière, sinon celle où la personne a été amenée : CGCT R. 2213-17, R. 2213-34) ; inhumation = la commune du cimetière (R. 2213-31).
   Lieu de fermeture pas noté = « Où sera fermé le cercueil ? », jamais deviné. Demandé à une autre mairie que la bonne = c'est dit.
   Pas de calcul du tout : procureur, décès à l'étranger, propriété privée. Cercueil fermé hors de France : rien.
   Crémation à Sarrebruck : la fermeture se calcule jusqu'à la mise en bière, jamais jusqu'à la crémation ; le reste est à vérifier par le conseiller (R. 2213-22).
   LA LIMITE = une heure avant la fermeture. Samedi, pont et Vendredi saint (férié selon la commune) ne comptent pas tant que l'agence ne les a pas vérifiés : « à confirmer ».
   NOS MAIRIES passent avant les horaires de l'Annuaire : 3 cases de sa fiche dans l'Annuaire, « État civil », « Permanence décès », « Contrôlé le » (rangées dans « Bon à savoir »).
   Contrôlé il y a plus de 6 mois = de nouveau à confirmer. Horaires absents ou Annuaire en panne = « Horaires inconnus, appelez la mairie », jamais « ouvert ». Rien ne bloque.
     PFOUVRE.semaine("Lun-Jeu 8h-12h, 13h30-17h30 · Ven 8h-12h") → {J:[7 jours de créneaux en minutes], note} | {nuit} | null
     PFOUVRE.fiche(bonASavoir) → {ec, perm, le, reste} · PFOUVRE.ranger({ec, perm, le, reste}) → le texte de « Bon à savoir »
     PFOUVRE.dernier(horaires, maintenant, avant, sûr) → null | {fin, lim, n, rouvre, doute}   (fin = null : plus aucune ouverture sûre d'ici là)
     PFOUVRE.partage(f, demandes, {deces, cim}) → [{ou, dem}] un mail par mairie, dans l'ordre : l'acte (commune du décès), la fermeture, l'inhumation
       sans « deces », l'acte n'est dans aucun mail : cette commune n'est jamais remplacée par une autre · PFOUVRE.etranger(lieu) → un décès hors de France, Sarre comprise
     PFOUVRE.lieu(f) → {ou, commune} | {quoi:"lieu"} | {quoi:"main"} | {quoi:"hors"}   où le cercueil sera fermé
     PFOUVRE.voir(f, demandes, trouver, maintenant, chez) → tout ce qu'il y a à dire, le plus pressé d'abord : [{k:"autre"|"lieu"|"porte"|"inconnu"|"note"|"main", …}]
     PFOUVRE.dossier(…) → la porte qui ferme seulement, ou null · PFOUVRE.phrase(x, maintenant) → {ferme, court, titre, suite, note}
     PFOUVRE.change(f, ou) → la commune où le cercueil sera fermé, si ce n'est pas celle déjà sollicitée
     PFOUVRE.annuaire(jeton) → trouver(commune) ; lu une fois par jour, des mairies seulement (rien sur une famille) */
(function(){
 "use strict";
 if(window.PFOUVRE) return;
 var JR=["lun","mar","mer","jeu","ven","sam","dim"], JN=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], H=36e5;
 var S=function(v){ return String(v==null?"":v).trim(); };
 var mn=function(h){ var p=/^(\d+)h(\d*)$/i.exec(h); return +p[1]*60+(+p[2]||0); };
 function semaine(t){ t=S(t); if(!t) return null; if(/^24h\/24/.test(t)) return {nuit:/^24h\/24, 7j\/7$/.test(t)};
  var c=/^(.*?)(?: — (.*)| \((.*)\))?$/.exec(t), J=[[],[],[],[],[],[],[]], B=c[1].replace(/^Tous les jours/i,"Lun-Dim").split(" · ");
  for(var i=0;i<B.length;i++){ var m=/^([a-z]{3})(?:-([a-z]{3}))? (?:ferm[ée]|(\d+h\d*-\d+h\d*(?:, \d+h\d*-\d+h\d*)*))$/i.exec(B[i].trim()); if(!m) return null;
   var d=JR.indexOf(m[1].toLowerCase()), f=m[2]?JR.indexOf(m[2].toLowerCase()):d; if(d<0||f<d) return null;
   if(m[3]) for(var j=d;j<=f;j++) J[j]=J[j].concat(m[3].split(", ").map(function(x){ return x.split("-").map(mn); })); }
  return {J:J,note:c[2]||c[3]||""}; }
 var nomF=function(d){ return window.PFFERIE?PFFERIE.nom(d):""; }, ferie=function(d){ return !!nomF(d); };
 var jour0=function(d,n){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()+(n||0)); };
 var a=function(j,m){ return new Date(j.getFullYear(),j.getMonth(),j.getDate(),Math.floor(m/60),m%60); };
 /* ---------- ce que l'agence a vérifié, dans « Bon à savoir » ---------- */
 var LG=[["ec","État civil"],["perm","Permanence décès"],["le","Contrôlé le"]], RL=/^(État civil|Permanence décès|Contrôlé le) : *(.*)$/i;
 function fiche(b){ var o={ec:"",perm:"",le:"",reste:""}, R=[]; S(b).split(/\r?\n/).forEach(function(l){ var m=RL.exec(l.trim()); if(!m){ R.push(l); return; } LG.forEach(function(x){ if(x[1].toLowerCase()===m[1].toLowerCase()) o[x[0]]=S(m[2]); }); }); o.reste=S(R.join("\n")); return o; }
 function ranger(o){ return LG.filter(function(x){ return S(o[x[0]])&&(x[0]!=="le"||S(o.ec)||S(o.perm)); }).map(function(x){ return x[1]+" : "+S(o[x[0]]); }).concat(S(o.reste)||[]).join("\n"); }
 var frais=function(le,now){ var m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(S(le)), d=m&&new Date(+m[3],m[2]-1,+m[1]); return !!d&&d<=now&&now-d<183*864e5; };
 /* un jour où l'on n'est pas sûr qu'elle ouvre : samedi pas vérifié, pont, Vendredi saint (férié seulement dans certaines communes) */
 function doute(j,sur){ var w=j.getDay(); if(nomF(j)==="Vendredi saint") return "Vendredi saint"; if(w===6&&!sur) return "Samedi"; return (w===5&&ferie(jour0(j,-1)))||(w===1&&ferie(jour0(j,1)))?JN[w].charAt(0).toUpperCase()+JN[w].slice(1)+", jour de pont":""; }
 function dernier(h,now,avant,sur){ var s=semaine(h); if(!s||!s.J||s.note||!avant||avant<=now||!s.J.some(function(x){ return x.length; })) return null;
  var r={fin:null,lim:null,n:0,rouvre:null,doute:""};
  for(var i=0;i<45;i++){ var j=jour0(now,i), C=s.J[(j.getDay()+6)%7], q=doute(j,sur); if(ferie(j)&&!q) continue;
   if(q){ if(!r.doute&&C.some(function(c){ return a(j,c[0])<avant&&a(j,c[1])>now; })) r.doute=q; continue; }
   for(var k=0;k<C.length;k++){ var d=a(j,C[k][0]), f=a(j,C[k][1]); if(f<=now) continue;
    if(d>=avant){ r.rouvre=r.rouvre||d; continue; } r.n++; r.fin=f<avant?f:new Date(avant); r.lim=new Date(Math.max(d,r.fin-H)); if(f>avant) r.rouvre=r.rouvre||new Date(avant); }
   if(r.rouvre) break; }
  return r; }
 /* on ne parle que d'une porte qui ferme vraiment : au plus deux ouvertures d'ici là, ou plus rien pendant les 20 heures d'avant */
 var utile=function(r,avant){ return !!r&&(!r.fin||r.n<=2||avant-r.fin>20*H); };
 function moment(jour,heure){ var O=window.PFOBS, j=O&&O.pJ(jour); if(!j) return null; var m=O.pM(heure), q=a(j,m==null?8*60:m); q.sansHeure=m==null; return q; }
 var cle=function(c){ return window.PFSCEL?PFSCEL.cleCommune(c):S(c).toUpperCase(); };
 /* « Chambre funéraire de Saint-Avold », « Behren » → la commune ; un hôpital ou une adresse sans commune claire → "" */
 function commune(l){ var c=window.PFAVANT&&PFAVANT.chambre(l); if(c) return PFSCEL.communeRepos(c); var m=/^(?:chambre (?:funéraire|mortuaire)|salon funéraire|funérarium|morgue) (?:de |d['’]|du )(.+)$/i.exec(S(l)); return m?S(m[1]):""; }
 var FERM="fermeture du cercueil", LM=/(?:^|\n| · )\s*Lieu de mise en bi[eè]re\s*:\s*([^\n·]+)/i;
 var SAR=/sarrebr|saarbr/i;
 function lieu(f){ var n=String(f.Notes||""); if(/D[ée]part du d[ée]lai\s*:\s*(procureur|[ée]tranger)/i.test(n)) return {quoi:"main"};
  var v=window.PFAVANT?PFAVANT.lire({notes:n,repos:f.Repos}):{etat:"repos"}, l=(LM.exec(n)||[])[1], ou=S(l)||(v.etat==="oui"?v.a:v.etat==="non"?S(f.Repos):""); if(SAR.test(ou)) return {quoi:"hors"}; if(/domicile|propri[ée]t[ée]/i.test(ou)) return {quoi:"main"};
  if(S(l)&&v.etat==="oui"&&v.a&&!PFAVANT.meme(v.a,l)) return {quoi:"lieu"};   /* deux lieux différents notés : on demande */
  return ou?{ou:ou,commune:commune(ou)}:{quoi:"lieu"}; }
 /* qui reçoit quoi : l'acte à la mairie du décès (Code civil, art. 78 ; avis réglementation du 29/12 : pas connue = pas demandé, jamais une autre commune à sa place), l'inhumation à celle du cimetière, le reste là où le cercueil est fermé. Lieu de fermeture pas sûr = le reste en un seul mail, à la mairie choisie à la main. */
 var ALL=/sarre(?!bourg|guemines|insming|[- ]union|[- ]?werden)|saar|allemagne|deutschland|luxembourg|belgique|suisse|italie|espagne|portugal|v[öo]e?lklingen|gro(ss|ß)rosseln|kleinblittersdorf|sankt ingbert|st\.? ingbert|neunkirchen(?!-l)|\bhomburg\b|[üu]e?berherrn|p[üu]e?ttlingen|dudweiler|friedrichsthal|\bsulzbach\b|merzig|dillingen|wadgassen|[ée]tranger/i;
 function etranger(l){ return ALL.test(S(l))&&!/\((57|67|68)\)|^[^(]*[- ](sur|les|l[eè]s)[- ]sarre\b/i.test(S(l)); }
 function partage(f,dem,o){ o=o||{}; var L=f?lieu(f):{}, ici=L.commune, G=[]; dem=(dem||[]).filter(function(k){ return o.deces||!/^acte /.test(k); });
  if(!ici){ var AC=dem.filter(function(k){ return /^acte /.test(k); }), RS=dem.filter(function(k){ return !/^acte /.test(k); }); return (AC.length?[{ou:o.deces,dem:AC}]:[]).concat(RS.length?[{ou:"",dem:RS}]:[]); }
  [[/^acte /,o.deces],[/^(?!acte |inhumation|emplacement)/,ici],[/^(inhumation|emplacement)/,o.cim||ici]].forEach(function(r){ var D=dem.filter(function(k){ return r[0].test(k); }); if(!D.length) return;
   var g=G.filter(function(x){ return cle(x.ou)===cle(r[1]); })[0]; if(g) g.dem=dem.filter(function(k){ return g.dem.indexOf(k)>=0||D.indexOf(k)>=0; }); else G.push({ou:r[1],dem:D}); });
  return G; }
 function change(f,ou){ var L=lieu(f); return S(ou)&&L.commune&&cle(L.commune)!==cle(ou)?L.commune:""; }
 /* f = les cases de l'Info de dossier ; chez = la mairie choisie à la main */
 function voir(f,demandes,trouver,now,chez){ if(!f) return []; now=now||new Date(); var X=[], L=lieu(f);
  [[FERM,"la mise en bière","MEBDate","MEBHeure"],["crémation","la crémation","CremaLe","CremaA"],["inhumation","l'inhumation","InhumLe","InhumA"]].forEach(function(b){
   if((demandes||[]).indexOf(b[0])<0) return; var cim=b[0]==="inhumation", q=moment(f[b[2]],f[b[3]]); if(!q||q<=now) return; var base={quoi:b[1],avant:q};
   var dit=function(o){ X.push(Object.assign(o,base)); };
   if(L.quoi==="hors"&&!cim) return;   /* cercueil fermé hors de France */
   if(b[0]==="crémation"&&SAR.test(f.Crema)) return;   /* dit plus bas : « à vérifier par le conseiller » */
   if(L.quoi==="main") return dit({k:"main"});
   if(!cim&&L.quoi) return dit({k:"lieu"});
   var bonne=cim?S(f.Cimetiere).replace(/^cimeti[èe]re( communal)?( de | d['’]| du )?/i,""):L.commune;
   if(chez&&bonne&&cle(chez)!==cle(bonne)){ if(!cim) dit({k:"autre",mairie:bonne,chez:chez}); return; }   /* l'inhumation va à la mairie du cimetière : mairie.html la propose déjà */
   var qui=chez||bonne; if(!qui) return; var m=trouver&&trouver(qui); if(!m) return dit({k:"inconnu",mairie:qui,tel:""});
   var F=fiche(m.b), ok=frais(F.le,now), sur=ok&&!!F.ec, h=sur?F.ec:m.h, s=semaine(h), c={mairie:m.c,tel:m.tel||"",perm:ok?F.perm:"",sur:sur};
   if(!s||!s.J||!s.J.some(function(x){ return x.length; })) return dit(Object.assign(c,{k:"inconnu",h:S(h)})); if(s.note) return dit(Object.assign(c,{k:"note",h:S(h)}));
   var r=dernier(h,now,q,sur); if(utile(r,q)) dit(Object.assign(c,{k:"porte"},r)); });
  if(SAR.test(f.Crema)&&L.quoi!=="hors"&&[FERM,"crémation"].some(function(k){ return (demandes||[]).indexOf(k)>=0; })){ var qs=moment(f.CremaLe,f.CremaA); if(!qs||qs>now) X.push({k:"sar",quoi:"la crémation",avant:qs||now}); }
  var P=["autre","lieu","porte","inconnu","note","main","sar"];
  return X.sort(function(x,y){ return P.indexOf(x.k)-P.indexOf(y.k)||(x.lim||0)-(y.lim||0)||x.avant-y.avant; }); }
 function dossier(f,demandes,trouver,now,chez){ if(!trouver) return null; return voir(f,demandes,trouver,now,chez).filter(function(x){ return x.k==="porte"; })[0]||null; }
 /* « aujourd'hui à 17 h », « demain à 12 h », « jeudi à 12 h », « lundi 11/01 à 8 h » */
 function dire(d,now,sansHeure){ var n=Math.round((jour0(d)-jour0(now))/864e5), h=d.getHours()+"\u00a0h"+(d.getMinutes()?"\u00a0"+String(d.getMinutes()).padStart(2,"0"):"");
  var j=n===0?"aujourd'hui":n===1?"demain":JN[d.getDay()]+(n>6?" "+String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0"):""); return j+(sansHeure?"":" à "+h); }
 /* « aujourd'hui avant 16 h », « avant demain 17 h », « avant jeudi 12 h » */
 function avantQue(d,now){ var t=dire(d,now); return /^aujourd/.test(t)?t.replace(" à "," avant "):"avant "+t.replace(" à "," "); }
 var de=function(c){ return !c?"":/^le /i.test(c)?" du "+c.slice(3):/^les /i.test(c)?" des "+c.slice(4):(/^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(c)?" d'":" de ")+c; };
 function phrase(x,now){ if(!x) return null; now=now||new Date(); var av=x.quoi.replace(/^(la |l')/,"")+" "+dire(x.avant,now,x.avant.sansHeure), maj=av.charAt(0).toUpperCase()+av.slice(1);
  var src=x.sur?"Horaires vérifiés par l'agence.":"Horaires de l'Annuaire, à confirmer.", dt=x.doute?x.doute+" : ouverture à confirmer. ":"";
  if(x.k==="lieu") return {titre:"Où sera fermé le cercueil ?",suite:"La bonne mairie en dépend. Notez le lieu dans l'Info de dossier.",note:""};
  if(x.k==="main") return {titre:"Vérifiez la mairie et ses horaires",suite:"Ce dossier est particulier : l'application ne calcule pas à votre place.",note:""};
  if(x.k==="sar") return {titre:"Sarrebruck, à vérifier par le conseiller",suite:"Sortie du corps hors de France, autorisation de crémation, papiers du crématorium.",note:"L'autorisation de la mairie ne remplace pas la sortie du corps."};
  if(x.k==="autre") return {titre:"Le cercueil sera fermé à "+x.mairie,suite:"Fermeture et crémation se demandent à cette mairie, pas à celle"+de(x.chez)+" : faites-lui un mail à part.",note:""};
  if(x.k==="inconnu") return {titre:"Horaires inconnus, appelez la mairie",suite:maj+"."+(x.tel?" "+x.tel:""),note:x.h||""};
  if(x.k==="note") return {titre:"Vérifiez les horaires de la mairie"+de(x.mairie),suite:x.h,note:maj+". "+src};
  if(!x.fin) return {ferme:true,court:"mairie fermée d'ici là",titre:"La mairie"+de(x.mairie)+" n'ouvre plus avant les obsèques",suite:"Appelez-la tout de suite et demandez sa permanence décès"+(x.perm?" ("+x.perm+")":"")+". Sans autorisation reçue, ne pas fermer le cercueil et ne pas confirmer l'heure.",note:maj+". "+dt+src};
  var tard=now>=x.lim&&x.fin>now&&x.fin-now<=H, t=tard?"À demander tout de suite":"À demander "+avantQue(x.lim,now);
  return {ferme:false,court:tard?"tout de suite":avantQue(x.lim,now),titre:t,suite:(tard?"La mairie ferme "+dire(x.fin,now).replace(/^aujourd'hui /,"")+". ":"")+maj+" : la mairie"+de(x.mairie)+" n'ouvre plus entre-temps.",note:dt+src}; }
 /* ---------- l'Annuaire : les mairies seulement ---------- */
 var K="pfb_mairies_h2", U="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/Annuaire/items?$expand=fields($select=TypeLieu,Commune,Telephone,Horaires,BonASavoir)&$top=999";
 function chercheur(L){ var M={}; L.forEach(function(m){ var k=cle(m.c); if(k) M[k]=M[k]?{double:1}:m; }); return function(c){ var m=S(c)&&M[cle(c)]; return m&&!m.double?m:null; }; }
 async function annuaire(jeton){ var j=new Date().toDateString(), g=null; try{ g=JSON.parse(localStorage.getItem(K)||"null"); }catch(e){} if(g&&g.j===j&&Array.isArray(g.L)) return chercheur(g.L);
  var u=U, t=await jeton(["Sites.Read.All"]), L=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("Annuaire "+r.status); var x=await r.json();
   (x.value||[]).forEach(function(i){ var f=i.fields||{}; if(/^Mairie/.test(f.TypeLieu||"")&&f.Commune) L.push({c:S(f.Commune),h:S(f.Horaires),tel:S(f.Telephone),b:ranger(Object.assign(fiche(f.BonASavoir),{reste:""}))}); }); u=x["@odata.nextLink"]; }
  if(L.length) try{ localStorage.setItem(K,JSON.stringify({j:j,L:L})); }catch(e){} return chercheur(L); }
 /* ?demo : une mairie inventée, ouverte une seule fois d'ici aux obsèques */
 function exemple(now){ now=now||new Date(); var j=jour0(now,now.getHours()<16?0:1); while(ferie(j)||doute(j)) j=jour0(j,1); var n=JR[(j.getDay()+6)%7]; return n.charAt(0).toUpperCase()+n.slice(1)+" 8h-17h"; }
 window.PFOUVRE={partage:partage,etranger:etranger,semaine:semaine,fiche:fiche,ranger:ranger,lieu:lieu,voir:voir,change:change,dernier:dernier,utile:utile,dossier:dossier,phrase:phrase,dire:dire,annuaire:annuaire,chercheur:chercheur,exemple:exemple};
})();
