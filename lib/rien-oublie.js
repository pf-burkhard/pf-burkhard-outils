/* 22/12/2026 (l'agence, carte « Oui, les 4 lignes ») : « Rien ne s'oublie », 5 lignes de plus dans « À faire aujourd'hui ».
     👷 Porteurs pas déclarés      : le jour même, jamais la veille (29/12, l'agence : « ne mets pas porteurs pour demain à déclarer… jour par jour »).
                                     Oubliés, ils restent jusqu'au jour ouvré suivant (« Porteurs d'hier »), même si la mission est passée ou notée faite.
                                     Avant : la veille aussi, et la ligne partait dès l'heure de la mission passée.
                                     Part quand la déclaration PRESTIM est au Journal (Etape PORT) ; revient si un porteur s'ajoute ensuite.
                                     Seulement les porteurs de la liste PRESTIM (« Cache appli », ligne « prestim ») : les autres ne se déclarent pas.
                                     Mise en bière, cérémonie, convoi ou inhumation sans AUCUN porteur au Planning et rien de déclaré ce jour-là : « pas choisis »,
                                     elle, dès le jour ouvré d'avant : il faut le temps de trouver quelqu'un
                                     (22/12, vu sur les vrais dossiers : la ligne restait muette tant que personne n'était noté).
     💶 Crémation à refacturer     : 3 jours après les obsèques, si un bon de crématorium est parti et que le débours n'est pas tranché
                                     (lib/encaissements.js : même écriture que dans le dossier).
     📞 Prendre des nouvelles      : 7 jours après les obsèques, repoussé au premier jour ouvré. Aucun service n'est proposé.
     🪦 Gravure à préciser         : l'urne est posée au Planning et aucune gravure n'est commandée. Une information, sans prix ni offre.
                                     La même phrase est dans le mail du rendez-vous de l'urne (lib/confirmation.js), on peut l'enlever.
     📅 Pas au Planning            : une date à venir écrite dans l'Info de dossier (enregistrée, ou commencée et jamais enregistrée), et aucune
                                     mission de ce type au Planning ; ou une date pas comprise. Le bouton ouvre l'Info de dossier à la bonne étape :
                                     « Enregistrer » pose la mission et la ligne part toute seule (22/12, l'agence : une crémation du 30 invisible).
     🕊️ Nouvelles à 2 et 6 mois    : lib/services.js (23/12, bilan PF - Réglementation) : ses lignes sont affichées ici, ses fenêtres sont chez lui.
     💬 Demande de la famille      : pareil, notée depuis « ⋯ » sur la page du défunt.
   Page blanche : obsèques à partir du 20/12/2026, urnes posées au Planning à partir du 22/12/2026.
   Rien ne part tout seul. Aucun nom écrit ici (dépôt public). ?demo : exemples inventés, rien n'est lu ni écrit. ?test : « SUPPRIMER TEST ».
   PFOUBLI.calculer({plan, jou, inf, saisies, enc, gravures, prestim, maintenant, test, debut, debutUrne}) → lignes (simple calcul, testable)
   PFOUBLI.phraseMail(type, nom, jou) → la phrase pour le mail, ou "" si une gravure est commandée ou déjà dite
   PFOUBLI.monter({box, demo, test, jeton, qui}) */
(function(){
 "use strict";
 if(window.PFOUBLI) return;
 var G="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";
 var GRAV="https://graph.microsoft.com/v1.0/me/drive/items/01JXB5GZ63GBHOM3ZYNJGI26FKQ2CFPJ6H/workbook/tables/DossiersGravures/range?$select=values";   // même classeur que lib/appels.js
 var DEBUT=new Date(2026,11,20), DEBUT_URNE=new Date(2026,11,22), DEBUT_PORT=new Date(2026,11,29), JOUR=864e5;
 var URNE={"Inhumation d'urne":["L'inhumation de l'urne","Inhumation de l'urne"],"Columbarium":["Le dépôt de l'urne au columbarium","Columbarium"],"Scellement sur monument":["Le scellement de l'urne","Scellement de l'urne"]};
 var OBS=["Cérémonie","Convoi","Crémation","Inhumation"], PORTES=["Mise en bière","Cérémonie","Convoi","Inhumation","Crémation"];   // PORTES : celles où il faut quelqu'un (29/12 : le crématorium aussi, 1 personne)
 var LIB={appel:"Famille appelée : prise de nouvelles",demain:"Prise de nouvelles : pas de réponse, on rappelle",message:"Prise de nouvelles : message laissé",non:"Prise de nouvelles : pas pour cette famille",
  dite:"Gravure pas comprise : la famille est au courant",prevue:"Gravure déjà prévue"};
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var z=function(n){ return String(n).padStart(2,"0"); };
 var norm=function(s){ return S(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
 var VIDE={FACTURE:1,SUPPRIMER:1,TEST:1};
 var cle=function(s){ return norm(s).split(" ").filter(function(x){ return x&&!VIDE[x]; }).sort().join(" "); };
 var motif=function(m,k){ var r=S(m).split(";").map(function(x){ return x.split("="); }).find(function(x){ return S(x[0])===k; }); return r?S(r.slice(1).join("=")):""; };
 var jour0=function(d){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()); }, plus=function(d,n){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n); };
 var ecart=function(a,b){ return Math.round((jour0(b)-jour0(a))/JOUR); };   // en jours, juste même au changement d'heure
 var iso=function(d){ return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()); }, jj=function(d){ return z(d.getDate())+"/"+z(d.getMonth()+1); };
 var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
 var hTxt=function(d){ return d.getHours()+" h"+(d.getMinutes()?" "+z(d.getMinutes()):""); };
 var nomPropre=function(s){ var t=S(s).replace(/^(⚠️\s*)?SUPPRIMER\s*-?\s*TEST\s*[–-]?\s*/i,""); return window.PFJOURNAL?PFJOURNAL.prenomNom(t):t; };
 var nomSeul=function(n){ var w=S(n).split(/\s+/), M=w.filter(function(x){ return x.length>1&&x===x.toUpperCase(); }); return M.length?M.join(" "):w[w.length-1]; };

 /* les jours fériés, droit local d'Alsace-Moselle compris (Vendredi saint et 26 décembre : Code du travail, art. L3134-13) */
 function ferie(d){ if("01-01 05-01 05-08 07-14 08-15 11-01 11-11 12-25 12-26".split(" ").indexOf(z(d.getMonth()+1)+"-"+z(d.getDate()))>=0) return true;
  var y=d.getFullYear(), a=y%19, b=Math.floor(y/100), c=y%100, e=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30, f=(32+2*(b%4)+2*Math.floor(c/4)-e-c%4)%7, g=Math.floor((a+11*e+22*f)/451), n=e+f-7*g+114;
  var paques=new Date(y,Math.floor(n/31)-1,n%31+1); return [-2,1,39,50].indexOf(ecart(paques,d))>=0; }
 var ouvre=function(d){ return d.getDay()>0&&d.getDay()<6&&!ferie(d); };
 function ouvreDes(d){ while(!ouvre(d)) d=plus(d,1); return d; }

 /* 23/12 : les personnes d'une mission, l'accompagnant de Sarrebruck et la ⭐ personne par défaut compris (lib/defauts.js) : eux aussi se déclarent */
 var gensDe=function(f){ return window.PFDEF?PFDEF.qui(f):S(f.PorteursNoms).split(/[;,]/).map(S).filter(Boolean); };
 /* le rendez-vous des porteurs : cérémonie 1 h avant (l'agence 21/12), Sarrebruck 40 min avant la flamme (accueil de la famille) */
 var rdv=function(x){ return window.PFCREMA&&PFCREMA.rdv(x.f)||new Date(+x.q-(x.f.TypeInter==="Cérémonie"?36e5:window.PFDEF&&PFDEF.estSarre(x.f)?24e5:0)); };
 /* un nom du Planning → le porteur de PRESTIM (même règle que porteurs.html) */
 function prestim(L,n){ var k=norm(n); return L.find(function(x){ return [x[0],x[2]||x[0]+" "+x[1],x[0]+" "+x[1],x[1]].some(function(v){ return norm(v)===k; }); })||null; }
 function gravureReglee(nom,J){ var k=cle(nom); return J.some(function(f){ return cle(f.Title)===k&&!/annul/i.test(S(f.Etat))&&(/^Bon gravure envoyé/i.test(S(f.Libelle))||f.Libelle===LIB.dite||f.Libelle===LIB.prevue||motif(f.Motif,"gravure")==="dite"||f.Etape==="CHOIX"&&motif(f.Motif,"gra")==="non"); }); }   /* 24/12 : la famille n'en veut pas (lib/etapes.js, « Les choix de la famille ») */
 function phraseMail(type,nom,J){ return URNE[type]&&!gravureReglee(nom,(J||[]).map(function(x){ return x.fields||x; }))?URNE[type][0]+" ne comprend pas la gravure. Nous préférons vous le dire avant, pour que ce soit clair.":""; }

 /* 📅 les dates de l'Info de dossier : [mission, date, heure, étape de l'Info à ouvrir, condition] */
 var DATES=[["Mise en bière","MEBDate","MEBHeure","meb"],["Cérémonie","CeremonieLe","CeremonieA","cer",function(f){ return f.Ceremonie==="Oui"; }],
  ["Crémation","CremaLe","CremaA","ensuite",function(f){ return /^cr[ée]m/i.test(S(f.Obseques)); }],["Inhumation","InhumLe","InhumA","ensuite",function(f){ return /^inhum/i.test(S(f.Obseques)); }]];
 /* une saisie commencée (lettres de l'Info de dossier) → les mêmes colonnes que la fiche enregistrée */
 function deSaisie(p){ var d=p.d||{}; return {Title:S(d.nom),MEBDate:d.mebD,MEBHeure:d.mebH,Ceremonie:d.cer,CeremonieLe:d.cerD,CeremonieA:d.cerH,Obseques:d.type,CremaLe:d.crD,CremaA:d.crH,InhumLe:d.inD,InhumA:d.inH,_t:+p.t||0,_saisie:1}; }
 function dates(a,now,auj,garde){ var F={}, k2=function(n){ return window.PFNOM&&PFNOM.cle?PFNOM.cle(S(n).replace(/^(⚠️\s*)?SUPPRIMER\s*-?\s*TEST\s*[–-]?\s*/i,"")):cle(n); }, out=[];
  if(!window.PFDATE) return out;
  (a.inf||[]).map(function(f){ return Object.assign({_t:Date.parse(f.Modified)||0},f); }).concat((a.saisies||[]).filter(function(p){ return p&&p.d&&!p.envoye&&!p.jete; }).map(deSaisie))
   .forEach(function(f){ if(!garde(f.Title)) return; var k=k2(f.Title); if(!F[k]||f._t>F[k]._t) F[k]=f; });   // la plus récente des deux fait foi
  Object.keys(F).forEach(function(k){ var f=F[k], L=[], P=(a.plan||[]).filter(function(p){ return k2(p.Title)===k; });
   DATES.forEach(function(D){ var v=S(f[D[1]]), q=v&&(!D[4]||D[4](f))?PFDATE.jour(v,now):null; if(q===null) return;
    if(q===false){ if(ecart(new Date(f._t),auj)>30||P.some(function(p){ return p.TypeInter===D[0]&&p.Statut!=="Annulé"; })) return; L.push({q:auj,e:D[3],t:D[0]+", date pas comprise « "+v+" »"}); return; }
    if(q<auj||P.some(function(p){ return p.TypeInter===D[0]&&(p.Statut!=="Annulé"||+jour0(new Date(p.Quand))===+q); })) return;   // annulée ce jour-là : c'est un choix
    L.push({q:q,e:D[3],t:D[0]+" "+JOURS[q.getDay()]+" "+jj(q)+(S(f[D[2]])?" à "+S(f[D[2]]).replace(/\s*h\s*(\d\d)?$/i,function(m,x){ return " h"+(x&&x!=="00"?" "+x:""); }):"")}); });
   if(!L.length) return; L.sort(function(x,y){ return x.q-y.q; }); var n=nomPropre(f.Title);
   out.push({k:"date:"+k+":"+L.map(function(x){ return x.t; }).join("|"),type:"date",ico:"📅",nom:S(f.Title),def1:n,etape:L[0].e,lim:L[0].q.toISOString(),haut:ecart(auj,L[0].q)<=1,titre:"Pas au Planning : "+n,
    sous:L.map(function(x){ return x.t; }).join(" · ")+(f._saisie?" · Info de dossier pas enregistrée":"")}); });
  return out; }

 /* ---------- le calcul ---------- */
 function calculer(a){
  var now=a.maintenant||new Date(), auj=jour0(now), test=!!a.test, debut=a.debut||DEBUT, out=[];
  var garde=function(n){ return S(n)&&/SUPPRIMER/i.test(n)===test; };
  var P=(a.plan||[]).filter(function(f){ return f.Statut!=="Annulé"&&garde(f.Title); }).map(function(f){ return {f:f,k:cle(f.Title),q:new Date(f.Quand||NaN)}; }).filter(function(x){ return !isNaN(x.q); });
  var J=a.jou||[], jouDe=function(k){ return J.filter(function(f){ return cle(f.Title)===k&&!/annul/i.test(S(f.Etat)); }); };

  /* 👷 les jours à regarder : du jour ouvré d'avant (déclaration oubliée) au prochain jour ouvré compris (personne de choisi) */
  var fin=ouvreDes(plus(auj,1)), dep=plus(auj,-1); while(!ouvre(dep)) dep=plus(dep,-1); if(dep<DEBUT_PORT) dep=DEBUT_PORT; if(dep>auj) dep=auj;
  for(var d=dep;d<=fin;d=plus(d,1)) (function(d){
   var T=P.filter(function(x){ return +jour0(x.q)===+d; }), M=T.filter(function(x){ return x.f.Statut!=="Fait"; }), qui=[], def=[], sans=[], h=null;
   /* 23/12 : l'heure de toutes les missions est passée : plus personne à choisir (la mission, elle, demande « Qui l'a fait ? ») */
   if(d<auj||+d===+auj&&M.every(function(x){ return (x.q.getHours()||x.q.getMinutes())&&+x.q<+now; })) M=[];
   if(d<=auj&&(d>=auj||a.prestim)) T.forEach(function(x){ var ici=false; gensDe(x.f).forEach(function(n){ var p=a.prestim?prestim(a.prestim,n):[n,""]; if(!p) return; ici=true;
      var t=p[2]||S(p[0]+" "+p[1]); if(qui.indexOf(t)<0) qui.push(t); });
     if(!ici) return; if(!def.some(function(y){ return y.k===x.k; })) def.push({k:x.k,nom:S(x.f.Title)});
     var r=rdv(x); if(!h||r<h) h=r; });
   M.forEach(function(x){ if(PORTES.indexOf(x.f.TypeInter)<0||sans.some(function(y){ return y.k===x.k; })||M.some(function(y){ return y.k===x.k&&gensDe(y.f).length&&PORTES.indexOf(y.f.TypeInter)>=0; })) return;
     sans.push({k:x.k,nom:S(x.f.Title)}); var r=rdv(x); if(!h||r<h) h=r; });
   /* 24/12/2026 : déjà déclaré, puis changé (quelqu'un en moins, une autre heure) : le même calcul que le Planning (lib/mission-suivi.js) */
   var pm=window.PFMISSION&&a.prestim?PFMISSION.prestim({jour:iso(d),plan:P.map(function(x){ return x.f; }),J:J.filter(function(f){ return garde(f.Title); }),liste:a.prestim}):null, ch=d<=auj&&pm&&pm.etat==="change"&&(pm.moins.length||pm.heure)?pm:null;
   if(!qui.length&&!sans.length&&!ch) return;
   var fait=J.filter(function(f){ return f.Etape==="PORT"&&!/annul/i.test(S(f.Etat))&&garde(f.Title)&&(motif(f.Motif,"jour")?motif(f.Motif,"jour")===iso(d):S(f.Libelle).slice(-5)===jj(d)&&Math.abs(ecart(new Date(f.Quand),d))<60); })
     .sort(function(x,y){ return Date.parse(y.Quand)-Date.parse(x.Quand); })[0], neufs=[];
   if(fait){ var dit=motif(fait.Motif,"porteurs"); if(!dit&&!ch) return; dit=dit.split(",").map(norm); neufs=qui.filter(function(n){ return dit.indexOf(norm(n))<0; }); if(!neufs.length&&!ch) return; sans=[]; }
   var n=ecart(auj,d), quand=n===0?"d'aujourd'hui":n===1?"de demain":n===-1?"d'hier":"de "+JOURS[d.getDay()];
   var pour=sans.map(function(y){ return nomPropre(y.nom); }).join(", ");
   out.push({k:"port:"+iso(d)+":"+qui.map(norm).join(",")+(ch?":ch:"+[ch.plus,ch.moins,ch.heure&&ch.heure.apres].join("/"):"")+(sans.length?":sans:"+sans.map(function(y){ return y.k; }).join(","):""),type:"port",lim:(d>auj||!h?d:h).toISOString(),ico:"👷",jour:iso(d),def:def.concat(sans),qui:qui,titre:ch?"Porteurs "+quand+" : changement à dire à PRESTIM":neufs.length?"Porteurs "+quand+" : à déclarer en plus":"Porteurs "+quand+(qui.length?" pas déclarés":" pas choisis"),
    sous:ch?[ch.plus.length?ch.plus.join(", ")+" en plus":"",ch.moins.length?"sans "+ch.moins.join(", "):"",ch.heure?"à partir de "+ch.heure.apres.replace(":"," h ").replace(/^0/,"").replace(/ 00$/,"")+" au lieu de "+ch.heure.avant.replace(":"," h ").replace(/^0/,"").replace(/ 00$/,""):""].filter(Boolean).join(" · "):"À partir de "+hTxt(h)+" · "+(neufs.length?neufs:qui).join(", ")+(pour?(qui.length?" · personne de noté pour ":"")+pour:"")+(a.prestim?"":" · liste PRESTIM illisible, à vérifier")}); })(d);

  /* 📅 au dossier, pas au Planning */
  dates(a,now,auj,garde).forEach(function(l){ out.push(l); });

  /* les obsèques de chacun : la dernière étape datée (cérémonie, crémation, inhumation) */
  var O={}; P.forEach(function(x){ if(OBS.indexOf(x.f.TypeInter)<0) return; var o=O[x.k]=O[x.k]||{q:x.q,nom:S(x.f.Title),L:[]}; o.L.push(x); if(x.q>o.q) o.q=x.q; });
  /* 💶 */
  (a.enc||[]).forEach(function(x){ var o=O[cle(x.nom)]; if(!o||o.q<debut||ecart(o.q,auj)<3) return;
   var db=x.deb.find(function(y){ return !y.etat&&(y.auto||/^cr[ée]mation/i.test(y.lib)); }); if(!db) return;
   var cr=o.L.find(function(y){ return y.f.TypeInter==="Crémation"; }), l=S(cr&&cr.f.Lieu);
   out.push({k:"enc:"+cle(x.nom),type:"enc",ico:"💶",x:x,deb:db.id,nom:o.nom,def1:nomPropre(o.nom),titre:"Crémation à refacturer : "+nomPropre(o.nom),
    sous:"Sur la facture de la famille ? · "+(l?l+", ":"")+"obsèques le "+jj(o.q)}); });
  /* 📞 */
  Object.keys(O).forEach(function(k){ var o=O[k]; if(o.q<debut||auj<ouvreDes(plus(o.q,7))||ecart(o.q,auj)>30) return;
   var L=jouDe(k); if(window.PFSERVICES&&PFSERVICES.refus(L)) return; if(L.some(function(f){ return f.Libelle===LIB.appel||f.Libelle===LIB.non||((f.Libelle===LIB.demain||f.Libelle===LIB.message)&&motif(f.Motif,"revient")>iso(auj)); })) return;
   var I=(a.inf||[]).filter(function(f){ return cle(f.Title)===k; }), f=I.length===1?I[0]:{}, n=nomPropre(o.nom), ou=[];   /* deux fiches au même nom : on n'affiche aucun numéro */
   if(o.L.some(function(x){ return x.f.TypeInter==="Crémation"; })){ var u=P.filter(function(x){ return x.k===k&&(URNE[x.f.TypeInter]||x.f.TypeInter==="Dispersion"); }).sort(function(x,y){ return y.q-x.q; })[0];
    ou.push("⚱️ "+(u?(URNE[u.f.TypeInter]?URNE[u.f.TypeInter][1]:"Dispersion")+(u.q<auj?" faite le ":" le ")+JOURS[u.q.getDay()]+" "+jj(u.q):"Urne : rien de posé au Planning")); }
   var g=L.find(function(x){ return /^Bon gravure envoyé/i.test(S(x.Libelle)); }); if(g) ou.push("🪦 Gravure commandée le "+jj(new Date(g.Quand)));
   var tf=!S(f.FamilleTel)&&I.length<2&&window.PFTELFAM&&PFTELFAM.trouver(o.nom,a.dos)||{};   /* 30/12/2026 : noté sur une fiche de mission, il est dans « Dossiers » (lib/famille-tel.js) */
   out.push({k:"nouv:"+k,type:"nouv",ico:"📞",nom:o.nom,def1:n,titre:"Prendre des nouvelles : famille "+nomSeul(n),sous:"Obsèques il y a "+ecart(o.q,auj)+" jours · "+n,ou:ou,famille:S(f.Famille)||tf.qui||"",tel:S(f.FamilleTel)||tf.n||""}); });
  /* 🪦 */
  var vu={}, gr=(a.gravures||[]).map(cle);
  P.slice().sort(function(x,y){ return x.q-y.q; }).forEach(function(x){ var u=URNE[x.f.TypeInter]; if(!u||x.f.Statut==="Fait"||jour0(x.q)<auj||vu[x.k]||(x.f._cree&&new Date(x.f._cree)<(a.debutUrne||DEBUT_URNE))) return; vu[x.k]=1;
   if(gravureReglee(x.f.Title,J)||gr.indexOf(x.k)>=0) return; var n=nomPropre(x.f.Title);
   out.push({k:"grav:"+x.k,type:"grav",ico:"🪦",nom:S(x.f.Title),def1:n,titre:"Gravure à préciser : "+n,sous:u[1]+" le "+JOURS[x.q.getDay()]+" "+jj(x.q)+(a.gravures?" · aucune gravure prévue":""),dire:u[0]+" ne comprend pas la gravure. Je préfère vous le dire avant, pour que ce soit clair."}); });
  /* 🕊️ 💬 */
  return out; }

 /* ---------- lecture (rien n'est affiché si le Planning ou le Journal ne répond pas : jamais une fausse alerte) ---------- */
 async function tout(u,t){ var L=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error("Microsoft "+r.status); var j=await r.json();
   (j.value||[]).forEach(function(x){ L.push(Object.assign({_cree:x.createdDateTime,_id:x.id},x.fields)); }); u=j["@odata.nextLink"]; } return L; }
 async function lirePrestim(t){ var C=await tout(G+encodeURIComponent("Cache appli")+"/items?$expand=fields&$top=200",t); if(window.PFDEF) PFDEF.lire(C.map(function(x){ return {id:x.id,fields:x}; }));
  var f=C.find(function(x){ return norm(x.Title)==="PRESTIM"; }), k=f&&Object.keys(f).find(function(x){ return /^json$/i.test(x); }), L=JSON.parse(f[k]);
  L=L.filter(function(x){ return Array.isArray(x)&&S(x[0])&&S(x[1]); }); if(!L.length) throw new Error("liste PRESTIM vide"); return L; }
 async function lireGravures(t){ var r=await fetch(GRAV,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("Excel "+r.status); var v=(await r.json()).values||[], i=(v[0]||[]).findIndex(function(x){ return /^défunt/i.test(S(x)); });
  if(i<0) throw new Error("colonne Défunt introuvable"); return v.slice(1).map(function(x){ return S(x[i]); }).filter(Boolean); }
 /* les Infos de dossier commencées et pas enregistrées (OneDrive de contact@, 14 jours) ; un fichier déjà lu et inchangé n'est pas relu */
 var LUS={};
 async function lireSaisies(t,test){ var A={headers:{Authorization:"Bearer "+t},cache:"no-store"}, r=await fetch("https://graph.microsoft.com/v1.0/me/drive/root:/"+["1 - OBSÈQUES","Saisies en cours – ne pas modifier"].map(encodeURIComponent).join("/")+":/children?$top=200&$select=id,name,file,lastModifiedDateTime&$orderby=lastModifiedDateTime desc",A);
  if(!r.ok) throw new Error("OneDrive "+r.status); var lim=Date.now()-14*JOUR;
  var F=((await r.json()).value||[]).filter(function(f){ return f.file&&/\.json$/i.test(f.name)&&/^⚠️/.test(f.name)===test&&Date.parse(f.lastModifiedDateTime)>lim; }).slice(0,40);
  return (await Promise.all(F.map(async function(f){ var c=LUS[f.id]; if(c&&c.m===f.lastModifiedDateTime) return c.p;
   try{ var x=await fetch("https://graph.microsoft.com/v1.0/me/drive/items/"+f.id+"/content",A); if(!x.ok) return null; var p=await x.json(); LUS[f.id]={m:f.lastModifiedDateTime,p:p}; return p; }catch(e){ return null; } })))
   .filter(function(p){ return p&&p.d&&S(p.d.nom)&&"mebD" in p.d&&"crD" in p.d; }); }   // seulement les Infos de dossier, pas les bons
 async function lire(o){ var t=await o.jeton(["Sites.Read.All"]);
  var R=await Promise.allSettled([tout(G+"Planning/items?$expand=fields&$top=999",t),
   tout(G+encodeURIComponent("Journal dossiers")+"/items?$expand=fields($select=Title,DossierID,Etape,Libelle,Etat,Motif,Preuve,Quand)&$top=999",t),
   tout(G+"InfoDossier/items?$expand=fields($select=Title,Famille,FamilleTel,Deces,Modified,MEBDate,MEBHeure,Ceremonie,CeremonieLe,CeremonieA,Obseques,CremaLe,CremaA,InhumLe,InhumA)&$top=999",t),
   PFENC.charger({token:o.jeton,test:!!o.test}),lirePrestim(t),o.jeton(["Files.ReadWrite"]).then(lireGravures),o.jeton(["Files.ReadWrite"]).then(function(x){ return lireSaisies(x,!!o.test); }),
   window.PFTELFAM?PFTELFAM.dossiers(o):tout(G+"Dossiers/items?$expand=fields($select=Defunt,DateDeces)&$top=999",t)]);   /* 30/12/2026 : la même lecture que le numéro de la famille */
  if(R[0].status!=="fulfilled"||R[1].status!=="fulfilled") throw new Error("Planning ou Journal illisible");
  var v=function(i){ if(R[i].status!=="fulfilled") console.warn("rien ne s'oublie",R[i].reason); return R[i].status==="fulfilled"?R[i].value:null; };
  return calculer({plan:v(0),jou:v(1),inf:v(2),enc:v(3),prestim:v(4),gravures:v(5),saisies:v(6),dos:v(7),test:!!o.test}); }

 /* ---------- exemples (?demo) : noms inventés ---------- */
 function exemples(){ var j=function(n,h,m){ var d=plus(new Date(),n); d.setHours(h,m||0); return d.toISOString(); }, v=ouvre(new Date())?-7:-12;
  return calculer({debut:new Date(2020,0,1),prestim:[["Jean","DUPONT"],["Paul","DURAND"],["Luc","MARTIN"]],gravures:[],jou:window.PFJOURNAL?PFJOURNAL.demoLignes():[],
   plan:[{Title:"Hélène MODÈLE",TypeInter:"Cérémonie",Quand:j(0,15),PorteursNoms:"Jean, Paul, Camille, Luc"},{Title:"Émile MODÈLE",TypeInter:"Crémation",Quand:j(-4,14),Lieu:"Sarrebruck"},
    {Title:"Henri MOREAU",TypeInter:"Crémation",Quand:j(v,14),Lieu:"Saint-Avold"},{Title:"Lucie SPÉCIMEN",TypeInter:"Columbarium",Quand:j(10,10),Lieu:"Forbach"}],
   inf:[{Title:"Henri MOREAU",Famille:"Mme Marie MOREAU, sa fille",FamilleTel:"06 00 00 00 00"}],
   saisies:[{t:Date.now(),d:{nom:"Rose SPÉCIMEN",type:"Crémation",crema:"Sarrebruck",crD:jj(plus(new Date(),8))+"/"+plus(new Date(),8).getFullYear(),crH:"12h00"}}],enc:[{nom:"Émile MODÈLE",deb:[{id:"x",lib:"Crémation",four:"",etat:"",auto:true}]}]}); }

 /* ---------- l'affichage ---------- */
 var CSS="#pfou{position:fixed;inset:0;background:rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}"
  +"#pfou .w{background:#fff;border-radius:24px;max-width:600px;width:100%;box-sizing:border-box;max-height:92vh;overflow:auto;padding:24px 26px;box-shadow:0 20px 60px rgba(0,0,0,.18);font-family:-apple-system,Helvetica,Arial,sans-serif;color:#1d1d1f;font-size:17px;line-height:1.45}"
  +"#pfou h3{margin:0 40px 14px 0;font-size:22px}#pfou .d{background:#f0f6ff;border-radius:16px;padding:14px 16px;margin:0 0 12px;font-size:18px}#pfou .o{background:#f5f5f7;border-radius:16px;padding:14px 16px;margin:0 0 12px}#pfou .o p{margin:6px 0 0}"
  +"#pfou a{color:#0071e3;font-weight:700;text-decoration:none;white-space:nowrap}#pfou label{display:block;font-size:14px;color:#6e6e73;font-weight:600;margin:12px 0 4px}#pfou input{width:100%;box-sizing:border-box;border:1px solid #d2d2d7;border-radius:12px;padding:11px 12px;font:inherit;font-size:16px}"
  +"#pfou .bt{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}#pfou .bt button{border:0;border-radius:12px;padding:12px 18px;font:inherit;font-weight:700;font-size:16px;cursor:pointer;background:#f5f5f7;color:#0071e3}#pfou .bt .go{background:#0071e3;color:#fff}#pfou .bt button:disabled{opacity:.5}"
  +"@media(max-width:700px){#pfou{padding:10px}#pfou .w{padding:16px 16px 0;font-size:16px}#pfou h3{font-size:19px;margin-bottom:10px;line-height:1.3}#pfou .d{font-size:16px}#pfou .d,#pfou .o{padding:10px 12px;margin-bottom:8px}#pfou .bt{position:sticky;bottom:0;background:#fff;margin-top:6px;padding:10px 0 14px;gap:8px}#pfou .bt button{flex:1 1 auto;padding:10px 12px;font-size:15px}}"
  +"#pfou .x{float:right;padding:0!important;min-width:0!important;min-height:0!important;border:0;background:#f5f5f7;color:#6e6e73;border-radius:50%;width:36px;height:36px;font-size:18px;cursor:pointer}#pfou .er{color:#c4161c;font-size:15px;margin-top:10px}#pfou .er:empty{display:none}";
 function monter(o){
  var box=o.box, L=[], regle={}, KD="pfb_demo_oubli", suite=o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):"";
  if(PFEQUIPE.est(o.qui,"fleurs")) return {charger:function(){}};   // les fleurs n'ont rien à faire de ces lignes
  if(o.demo) try{ regle=JSON.parse(sessionStorage.getItem(KD)||"{}"); }catch(e){}
  if(!document.getElementById("pfouCss")){ var st=document.createElement("style"); st.id="pfouCss"; st.textContent=CSS; document.head.appendChild(st); }
  var voit=function(l){ return !PFEQUIPE.est(o.qui,"forbach")||l.type==="nouv"||l.type==="grav"||l.type==="serv"||l.type==="dem"; };   // le responsable de Forbach : seulement ce qui se dit aux familles
  /* les gestes de chaque ligne : [libellé, mot de confirmation, ce qui s'écrit] ; le 1er est le bouton bleu */
  var ACT={
   port:[null,["Fait","Noté : déjà déclaré",async function(l){ var N=[]; for(var i=0;i<l.def.length;i++) N.push(await noter({nom:l.def[i].nom,etape:"PORT",libelle:"Porteurs déjà déclarés autrement pour le "+l.jour.slice(8)+"/"+l.jour.slice(5,7),motif:"jour="+l.jour+";porteurs="+l.qui.join(",")}));
     /* 29/12/2026 : de quoi annuler, si tout est bien arrivé dans le Journal */
     return o.demo||N.every(function(r){ return r&&r.ok&&r.f&&r.f._id; })?async function(){ if(!o.demo) for(var j=0;j<N.length;j++) await PFJOURNAL.changer(N[j].f._id,{Etat:"Annulé",Libelle:N[j].f.Libelle+" (annulé)"},{jeton:o.jeton}); }:null; }]],
   enc:[["Oui, elle y est","Noté dans le dossier",function(l){ return trancher(l,"fait"); }],["Non, je l'ajoute","La question revient dans une heure",null,1],["Pas à refacturer","Noté : pas à refacturer",function(l){ return trancher(l,"non"); }]],
   nouv:[["On m'a répondu","Appel noté dans le dossier",function(l,r){ return noter({nom:l.nom,etape:"APPEL",libelle:LIB.appel,motif:r&&"remarque="+r}); }],
    ["Message laissé","La ligne reviendra dans 2 jours",function(l,r){ return noter({nom:l.nom,etat:"Info",libelle:LIB.message,motif:"revient="+iso(ouvreDes(plus(ouvreDes(plus(new Date(),1)),1)))+(r?";remarque="+r:"")}); }],
    ["Pas de réponse","La ligne reviendra demain",function(l,r){ return noter({nom:l.nom,etat:"Info",libelle:LIB.demain,motif:"revient="+iso(ouvreDes(plus(new Date(),1)))+(r?";remarque="+r:"")}); }],
    ["Pas pour cette famille","Noté : on n'appelle pas cette famille",function(l,r){ return noter({nom:l.nom,etat:"Info",libelle:LIB.non,motif:r&&"remarque="+r}); }]],
   grav:[["C'est dit ✓","Noté : la famille est au courant",function(l){ return noter({nom:l.nom,etat:"Info",libelle:LIB.dite}); }],["Gravure déjà prévue","Noté : gravure déjà prévue",function(l){ return noter({nom:l.nom,etat:"Info",libelle:LIB.prevue}); }]]};
  async function noter(x){ if(o.demo) return; return PFJOURNAL.noter(x,{jeton:o.jeton}); }   // pas de réseau : la ligne attend sur ce poste (lib/journal.js)
  async function trancher(l,v){ if(o.demo) return; var r=await PFENC.trancher(l.x,l.deb,v); if(!r.ok) throw new Error(r.msg); }
  async function faire(l,a,rem){ if(a[3]){ await PFPLUS.pourTous(box.id+"|"+l.k,new Date(Date.now()+36e5)); PFCONFIRME.toast((o.demo?"Exemple · ":"")+a[1]); return; }   /* « Non, je l'ajoute » : la question revient dans une heure */
   var garder=function(){ if(o.demo) try{ sessionStorage.setItem(KD,JSON.stringify(regle)); }catch(e){} dessiner(); }, d=await a[2](l,S(rem).replace(/[;=]/g,",")); regle[l.k]=1; garder();
   if(l.type==="port"&&d&&window.PFPLUS) PFPLUS.annulable("✓ "+(o.demo?"Exemple · ":"")+a[1],async function(){ await d(); delete regle[l.k]; garder(); }); else PFCONFIRME.toast((o.demo?"Exemple · ":"")+a[1]); }
  function dessiner(){ box.innerHTML=L.filter(function(l){ return !regle[l.k]&&voit(l); }).map(function(l){ var A=ACT[l.type], bt=function(i,c){ return '<button type="button"'+(c?' class="'+c+'"':"")+' data-fin'+(l.type==="port"?" data-direct":"")+' data-ou="'+i+'">'+esc(A[i][0])+'</button>'; };
    return '<div data-k="'+esc(l.k)+'"'+(l.lim?(l.type==="port"||l.haut?" data-haut":"")+' data-lim="'+esc(l.lim)+'"':"")+(l.def1?' data-def="'+esc(l.def1)+'"':"")+(l.type==="date"?' data-court="Pas au Planning" data-quoi="mettre au Planning"':"")+(l.type==="grav"?" data-suite":"")+'><i>'+l.ico+'</i><div><b>'+esc(l.titre)+'</b><span>'+esc(l.sous)+'</span></div><div class="ac">'
     +(l.type==="date"?'<a class="pr" href="info-dossier/'+suite+'#defunt='+encodeURIComponent(l.nom)+'&etape='+l.etape+'">Vérifier et enregistrer</a><button type="button" data-fin="muet" data-nom="Pas besoin" data-choix="Déjà au Planning, sous un autre nom|Obsèques annulées ou reportées|Ce n\'est pas à nous de le faire">Pas besoin</button>':l.type==="port"?'<a class="pr" href="porteurs.html'+suite+'#jour='+l.jour+'">Déclarer à PRESTIM</a>'+bt(1):'<a class="pr" href="#" role="button" data-voir>'+(l.type==="nouv"?"Appeler":l.type==="serv"?(l.accord?"Appeler":"Préparer la lettre"):l.type==="dem"?"Répondre":l.type==="enc"?"Vérifier la facture":"Quoi lui dire")+'</a>')+'</div></div>'; }).join(""); }
  function fenetre(l){ var w=document.createElement("div"), nv=l.type==="nouv", tel=S(l.tel).replace(/[^\d+]/g,""); w.id="pfou";
   w.innerHTML='<div class="w" role="dialog" aria-modal="true" aria-label="'+esc(l.titre)+'"><button type="button" class="x" aria-label="Fermer">✕</button><h3>'+l.ico+' '+esc(l.titre)+'</h3>'
    +(l.type==="enc"?'<div class="d">La crémation est-elle sur la facture, dans AVA ?</div><div class="o">Ouvrez la facture dans AVA, puis répondez ici.</div>':'<div class="d">«&nbsp;'+(nv?"Bonjour, je voulais prendre de vos nouvelles. Est-ce que tout va bien ? Avez-vous besoin d'aide pour quelque chose ?":esc(l.dire))+'&nbsp;»</div>'
    +(nv?'<div class="o"><b>Où on en est, pour lui répondre</b>'+l.ou.map(function(x){ return "<p>"+esc(x)+"</p>"; }).join("")+'<p>👪 '+esc(l.famille||"Contact de la famille pas noté dans le dossier")+(tel?' · <a href="tel:'+esc(tel)+'">'+esc(l.tel)+'</a>':"")+'</p></div>'
      +'<label for="pfouR">Une remarque (facultatif)</label><input id="pfouR" maxlength="160" autocomplete="off" placeholder="ex. rappeler après les fêtes">'
     :'<div class="o">La même phrase est dans le mail du rendez-vous de l\'urne. On peut l\'enlever.</div>'))
    +'<div class="er" role="alert"></div><div class="bt">'+ACT[l.type].map(function(a,i){ return '<button type="button"'+(i?"":' class="go"')+' data-ou="'+i+'">'+esc(a[0])+'</button>'; }).join("")+'</div></div>';
   document.body.appendChild(w); var fermer=function(){ w.remove(); document.removeEventListener("keydown",esk); }, esk=function(e){ if(e.key==="Escape") fermer(); }; document.addEventListener("keydown",esk);
   w.addEventListener("click",async function(e){ if(e.target===w||e.target.closest(".x")) return fermer(); var b=e.target.closest("[data-ou]"); if(!b) return; var B=w.querySelectorAll(".bt button"), R=w.querySelector("#pfouR");
    B.forEach(function(x){ x.disabled=true; }); try{ await faire(l,ACT[l.type][+b.dataset.ou],R&&R.value); fermer(); }catch(x){ B.forEach(function(y){ y.disabled=false; }); w.querySelector(".er").textContent="Pas noté : "+(window.PFLU?PFLU.dire(x):x.message); } }); }
  box.addEventListener("click",async function(e){ var v=e.target.closest("[data-voir]"), b=e.target.closest("[data-ou]"), c=e.target.closest("[data-k]"), l=c&&L.find(function(x){ return x.k===c.dataset.k; }); if(!l) return;
   if(v){ e.preventDefault(); return l.type==="serv"||l.type==="dem"?PFSERVICES.ouvrir(l,{demo:o.demo,jeton:o.jeton,suite:suite,apres:charger}):fenetre(l); } if(!b) return; b.disabled=true; try{ await faire(l,ACT[l.type][+b.dataset.ou]); }catch(x){ b.disabled=false; PFCONFIRME.toast("⚠️ Pas noté : "+(window.PFLU?PFLU.dire(x):x.message)); } });
  async function charger(){ if(document.getElementById("pfou")) return; try{ L=o.demo?exemples():await lire(o); dessiner(); (window.PFVERIF=window.PFVERIF||{}).oubli=Date.now(); if(window.PFLU) PFLU.ok(box.id); }catch(e){ console.warn("rien ne s'oublie",e); if(window.PFLU) PFLU.ko(box.id); } }
  charger(); return {charger:charger}; }

 window.PFOUBLI={calculer:calculer,phraseMail:phraseMail,monter:monter,exemples:exemples,ferie:ferie,LIB:LIB};
})();
