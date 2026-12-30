/* 21/12/2026 (l'agence, carte « Oui, les deux ») : le dossier en béton.
   « Bien planifier la sortie, l'avant mise en bière, la mise en bière, la cérémonie s'il y en a une, le crématorium ou
   l'inhumation. » Précision du même jour : font partie des OBSÈQUES la sortie, le transfert, l'avant mise en bière,
   la mise en bière, la cérémonie, l'accompagnement au crématorium ou l'inhumation. L'urne et le reste = APRÈS-OBSÈQUES :
   ils ne comptent pas ici.

   UNE règle, partagée par la page du défunt (dossier.html : ligne « 🛡️ Obsèques n/N » + « À faire maintenant ») et par
   l'accueil (« À faire aujourd'hui », 2 jours avant) :
     🚑 Avant mise en bière : déduit du lieu où repose la personne (lib/avant-meb.js) ; s'il y a un transfert, jour, heure et porteurs au Planning
     ⚰️ Mise en bière       : jour, heure, porteurs
     🔒 Scellés             : seulement quand ils servent (lib/scelles.js, CGCT L. 2213-14) : demandés à la mairie ou notés prévus
     ⛪ Cérémonie           : oui ou non ; si oui, lieu, jour, heure, porteurs
     🔥 Crémation           : crématorium, jour, heure, accompagnant ; Saint-Avold : transfert de la veille
     📨 Bon du crématorium  : envoyé (Journal N2)
     🪦 Inhumation          : cimetière, jour, heure (ou à la suite de la cérémonie), porteurs
     🧱 Marbrier            : prévenu (bon au Journal N4, ou noté « prévenu »)
     🛂 Laissez-passer      : crémation à Sarrebruck ou départ hors de France (lib/laissez-passer.js) ; il presse dès le dernier jour ouvré de la préfecture
     👪 Famille             : au courant de la date (récap envoyé, rappel envoyé, ou noté « prévenue »)
   « ⏳ Pas encore connue » (Info de dossier, ligne de Notes « À confirmer : … ») compte comme une réponse pour Envoyer,
   mais reste un manque ici : il revient dans « À faire » tant que l'heure n'est pas posée.
   Rien n'est deviné : ce qu'on ne sait pas est un manque. Aucun nom de personne ici (dépôt public).

   PFOBS.controle(o) → {L:[{id,e,l,ok,txt,court,act:[…]}], ok, tot, manques:[court], fin, prochain}
     o = {type, k:{notes,cer,cerL,cerD,cerH,mebD,mebH,crema,crD,crH,cim,inD,inH}, plan:[{type,quand,fait,manque,lieu}],
          jou:[{Etape,Libelle,Etat,Quand}] (déjà ceux du défunt), recap:bool, scel:bool}
   PFOBS.monter({box,demo,test,jeton,lu}) : lignes de l'accueil, obsèques dans 2 jours ou moins avec un manque.
     lu(D) : ce qui vient d'être lu ({info,plan,jou,gens}), ou null si la lecture a échoué (vue.html s'en sert, rien n'est lu deux fois). */
(function(){
 "use strict";
 if(window.PFOBS) return;
 var T=function(v){ return String(v==null?"":v).trim(); };
 function pJ(s){ s=T(s); if(!s) return null;
   var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s); if(m){ if(s.length>10){ var x=new Date(s); return isNaN(x)?null:new Date(x.getFullYear(),x.getMonth(),x.getDate()); } return new Date(+m[1],+m[2]-1,+m[3]); }
   var p=s.replace(/[.\-\s]/g,"/").split("/").filter(Boolean); if(p.length<2||p.length>3) return null;
   var dd=+p[0], mm=+p[1], yy=p.length===3?+p[2]:0; if(!dd||!mm||mm>12||dd>31||isNaN(yy)) return null;
   var now=new Date(); if(!yy){ yy=now.getFullYear()-1; while(new Date(yy,mm-1,dd)<new Date(now.getFullYear(),now.getMonth(),now.getDate()-60)) yy++; } else if(yy<100) yy+=2000;
   return new Date(yy,mm-1,dd); }
 function pM(s){ s=T(s).toLowerCase().replace(/\s/g,"").replace("h",":").replace(".",":"); if(!s) return null; if(/^\d{1,2}$/.test(s)) s+=":00"; if(/:$/.test(s)) s+="00";
   var m=/^(\d{1,2}):(\d{2})$/.exec(s); if(!m||+m[1]>23||+m[2]>59) return null; return +m[1]*60+ +m[2]; }
 var aH=function(q){ return !!(q&&(q.getHours()||q.getMinutes())); };
 var JC=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."], pad=function(n){ return (n<10?"0":"")+n; };
 function hT(q){ return q.getHours()+" h"+(q.getMinutes()?" "+pad(q.getMinutes()):""); }
 function jT(q,avecH){ return JC[q.getDay()]+" "+pad(q.getDate())+"/"+pad(q.getMonth()+1)+(avecH?" à "+hT(q):""); }
 var ligneNotes=function(notes,re){ var m=re.exec(T(notes)); return m?T(m[1]):""; };
 /* le jour et l'heure d'une étape : d'abord la ligne du Planning (pas annulée), sinon l'Info de dossier */
 function quandDe(o,types,dK,hK){ var P=(o.plan||[]).filter(function(p){ return types.indexOf(p.type)>=0; }).sort(function(a,b){ return (a.quand||0)-(b.quand||0); });
   var pf=P.filter(function(p){ return p.fait; })[0], pq=P.filter(function(p){ return p.quand&&!p.fait; })[0]||P.filter(function(p){ return p.quand; })[0];
   var k=o.k||{}, q=null, avecH=false;
   if(pq&&pq.quand){ q=new Date(pq.quand); avecH=aH(q); }
   else if(dK&&k[dK]){ var j=pJ(k[dK]), m=pM(k[hK]); if(j){ q=new Date(j); if(m!=null){ q.setHours(Math.floor(m/60),m%60,0,0); avecH=true; } } }
   return {q:q,avecH:avecH,fait:!!pf,P:pf||pq||P[0]||null}; }
 /* qui et quand : seulement dans le détail (ligne ouverte), jamais au premier regard (règle de l'agence 21/12 12 h 21) */
 var qui=function(f){ var q=f&&f.Quand?new Date(f.Quand):null; return f?[T(f.Par),q&&!isNaN(q)?pad(q.getDate())+"/"+pad(q.getMonth()+1):""].filter(Boolean).join(", "):""; };
 var actif=function(f){ return !/annul/i.test(T(f.Etat)); };
 var jou=function(o,test){ return (o.jou||[]).filter(function(f){ return actif(f)&&test(f); }); };
 /* « À confirmer : mise en bière, crémation » (Info de dossier, ⏳ Pas encore connue) */
 function aConf(o,mot){ var l=ligneNotes((o.k||{}).notes,/^\s*À confirmer\s*:\s*(.+?)\s*$/im); return !!l&&new RegExp(mot,"i").test(l); }

 var lieuMeb=function(P){ return T(((P||[]).filter(function(p){ return p.type==="Mise en bière"&&T(p.lieu); })[0]||{}).lieu); };
 function controle(o){ o=o||{}; var k=o.k||{}, L=[], ty=T(o.type), now=new Date();
   var it=function(x){ x.act=x.act||[]; L.push(x); return x; };
   var manque=function(id,e,l,parts,act,court,conf){ return it({id:id,e:e,l:l,ok:false,txt:(conf?"⏳ ":"Il manque : ")+(conf?parts.join(", ")+" à confirmer":parts.join(", ")),court:court,act:act}); };
   var bon=function(id,e,l,txt){ return it({id:id,e:e,l:l,ok:true,txt:txt}); };
   /* une étape datée : ce qui manque (jour, heure, porteurs) */
   function etape(id,e,l,Q,mot,porteurs,infoEt,extra){ var parts=[], act=[];
     if(Q.fait) return bon(id,e,l,"✓ faite"+(Q.P&&Q.P.quand?" "+jT(new Date(Q.P.quand),false):""));
     (extra||[]).forEach(function(x){ parts.push(x); });
     if(!Q.q) parts.push("jour et heure"); else if(!Q.avecH&&!(id==="inh"&&Q.suite)) parts.push("heure");
     var conf=parts.length&&parts.every(function(x){ return x==="jour et heure"||x==="heure"; })&&aConf(o,mot);
     if(parts.length) act.push({k:"info",et:infoEt});
     if(porteurs&&Q.P&&Q.P.manque){ parts.push(Q.P.manque==="accompagnant"?"accompagnant":"porteurs"); act.push({k:"planning"}); conf=false; }
     if(!parts.length) return bon(id,e,l,(Q.q?jT(Q.q,Q.avecH):"")+(Q.suite?" à la suite de la cérémonie":""));
     var mq=manque(id,e,l,parts,act,l.toLowerCase()+" ("+parts.join(", ")+(conf?" à confirmer":"")+")",conf); mq.q=Q.avecH?Q.q:null; return mq; }

   /* 29/12/2026 : ce qu'on a remis à plus tard en enregistrant (« Je ne sais pas encore », lib/indispensable.js) ; crémation ou inhumation a déjà sa ligne plus bas */
   if(window.PFINDIS) PFINDIS.reste({notes:k.notes,deces:k.deces,repos:k.repos,tel:k.famTel,type:"-"}).forEach(function(x){ manque("ind-"+x.id,"📝",x.l,[x.l.toLowerCase()],[{k:"info",et:x.et}],x.l.toLowerCase()); });

   /* 🚑 avant mise en bière */
   /* 29/12/2026 : le transfert se déduit de l'endroit où repose la personne (lib/avant-meb.js) ; pas de transfert = pas de ligne du tout */
   var AV=PFAVANT.lire({notes:k.notes,repos:k.repos,plan:lieuMeb(o.plan)}), So=quandDe(o,["Sortie de corps"]);
   if(So.fait) bon("sor","🚑","Avant mise en bière","✓ fait");
   else if(!So.P&&AV.etat==="non"){ /* rien à dire */ }
   else if(!So.P&&AV.etat!=="oui"){ if(AV.etat!=="repos"||!L.some(function(x){ return x.id==="ind-repos"; })){ var mt=AV.etat==="repos"?"lieu de repos":AV.etat==="meb"?"lieu de la mise en bière":"transfert avant mise en bière"; manque("sor",AV.etat==="repos"?"🛏️":"🚑",mt.charAt(0).toUpperCase()+mt.slice(1),[mt],[{k:"info",et:AV.etat==="quand"?"meb":"repos"}],mt).t=AV.t; } }
   else { var ps=[], as=[], Mb=quandDe(o,["Mise en bière"],"mebD","mebH"), tard=!!(So.q&&So.avecH&&Mb.q&&Mb.avecH&&!Mb.fait&&So.q>=Mb.q);   /* 29/12 : la mise en bière est passée avant le transfert */
     if(tard){ ps.push("heure au Planning"); as.push({k:"planning"}); } else if(!So.q){ ps.push("jour et heure au Planning"); as.push({k:"planning"}); } else if(!So.avecH){ ps.push("heure au Planning"); as.push({k:"planning"}); }
     if(So.P&&So.P.manque){ ps.push("porteurs"); if(!as.length) as.push({k:"planning"}); }
     if(ps.length){ var ms=manque("sor","🚑","Avant mise en bière",ps,as,"transfert avant mise en bière"); if(tard){ ms.tard=1; ms.t="Transfert prévu après la mise en bière : changer l'heure"; } } else bon("sor","🚑","Avant mise en bière",jT(So.q,true)); }

   /* ⚰️ mise en bière */
   var Me=quandDe(o,["Mise en bière"],"mebD","mebH"); etape("meb","⚰️","Mise en bière",Me,"mise en bi",true,"meb");

   /* 🔒 scellés (seulement quand ils servent) */
   /* 21/12/2026 (l'agence, carte « Oui, les 3 ») : après la mise en bière, on vérifie que les scellés sont bien POSÉS (avant la cérémonie) */
   var scP=o.scel&&ty?jou(o,function(f){ return /scell/i.test(T(f.Libelle))&&/pos[ée]s/i.test(T(f.Libelle)); })[0]:null;
   if(scP) bon("scel","🔒","Scellés","✓ posés").qui=qui(scP);
   else if(o.scel&&ty&&Me.fait&&!quandDe(o,["Crémation","Inhumation"]).fait) manque("scel","🔒","Scellés",["posés ?"],[{k:"ok",q:"scelP",txt:"✓ Posés"}],"scellés posés ?").txt="❓ Posés ?";
   else if(o.scel&&ty&&!Me.fait){ var sc=jou(o,function(f){ return /scell/i.test(T(f.Libelle)); })[0];
     if(sc) bon("scel","🔒","Scellés",/prévu|posé/i.test(T(sc.Libelle))?"✓ prévus":"✓ demandés à la mairie").qui=qui(sc);
     else manque("scel","🔒","Scellés",["pas encore demandés"],[{k:"mairie"},{k:"ok",q:"scel",txt:"✓ Prévus"}],"scellés"); }

   /* ⛪ cérémonie */
   var Ce=quandDe(o,["Cérémonie","Convoi"],"cerD","cerH");
   if(!T(k.cer)&&!Ce.P) manque("cer","⛪","Cérémonie",["oui ou non"],[{k:"info",et:"cer"}],"cérémonie oui ou non");
   else if(/^non$/i.test(T(k.cer))&&!Ce.P) bon("cer","⛪","Cérémonie","pas de cérémonie");
   else etape("cer","⛪","Cérémonie",Ce,"c[ée]r[ée]monie",true,"cer",T(k.cerL)||(Ce.P&&Ce.P.lieu)?[]:["lieu"]);

   /* 🔥 crémation ou 🪦 inhumation */
   var fin=false, So2=So.P&&!(AV.main&&AV.etat==="non")?So:{}; So2.n="transfert avant mise en bière"; Me.n="mise en bière"; Ce.n="cérémonie"; var prochain=[So2,Me,Ce];
   var hors=null; if(window.PFPASSE&&ty){ var lc=(o.plan||[]).filter(function(p){ return p.type===(/cr[ée]m/i.test(ty)?"Crémation":"Inhumation")&&p.lieu; })[0]; hors=PFPASSE.destination({crem:/cr[ée]m/i.test(ty),inhu:/inhum/i.test(ty),crema:k.crema,cim:k.cim,cre:lc&&lc.lieu,inh:lc&&lc.lieu}); }
   if(!ty) manque("typ","🕯️","Crémation ou inhumation",["pas encore choisi"],[{k:"info",et:"ensuite"}],"crémation ou inhumation");
   else if(/cr[ée]m/i.test(ty)){ var Cr=quandDe(o,["Crémation"],"crD","crH"); fin=Cr.fait; Cr.n="crémation"; prochain.push(Cr);
     var ex=[]; if(!T(k.crema)&&!(Cr.P&&Cr.P.lieu)) ex.push("crématorium");
     if(/saint/i.test(T(k.crema))&&!Cr.fait){ var Tr=quandDe(o,["Transfert"]); if(!Tr.P&&!ligneNotes(k.notes,/^\s*Transfert Saint-Avold\s*:\s*(.+?)\s*$/im)) ex.push("transfert de la veille"); }
     etape("cre","🔥","Crémation",Cr,"cr[ée]mation",true,"ensuite",ex);
     if(!Cr.fait){ var bj=jou(o,function(f){ return f.Etape==="N2"; })[0]; if(bj) bon("bon","📨","Bon du crématorium","✓ envoyé").qui=qui(bj);
       else manque("bon","📨","Bon du crématorium",["pas encore envoyé"],[{k:"bon",q:"crema"}],"bon du crématorium"); } }
   else { var In=quandDe(o,["Inhumation"],"inD","inH"); fin=In.fait; In.n="inhumation"; prochain.push(In);
     /* « à la suite de la cérémonie » : l'Info de dossier ne demande pas d'heure, le jour est celui de la cérémonie */
     if(!In.fait&&In.q&&!In.avecH&&Ce.q&&In.q.toDateString()===Ce.q.toDateString()) In.suite=true;
     etape("inh","🪦","Inhumation",In,"inhumation",true,"ensuite",T(k.cim)||(In.P&&In.P.lieu)?[]:["cimetière"]);
     if(!In.fait&&!hors){ var mar=ligneNotes(k.notes,/^\s*Marbrier\s*:\s*(.+?)\s*$/im), mj=jou(o,function(f){ return f.Etape==="N4"||/marbri/i.test(T(f.Libelle))&&/prévenu/i.test(T(f.Libelle)); })[0];
       if(mj) bon("mar","🧱","Marbrier",mj.Etape==="N4"?"✓ bon envoyé":"✓ prévenu").qui=qui(mj);
       else manque("mar","🧱","Marbrier"+(mar&&!/autre/i.test(mar)?" ("+mar+")":""),["pas encore prévenu"],[{k:"bon",q:/lantz/i.test(mar)?"lan":"kes"},{k:"ok",q:"mar",txt:"✓ Prévenu"}],"marbrier"); } }

   /* 🛂 24/12/2026 : le laissez-passer, seulement si le corps part hors de France */
   var presse=null; if(ty&&!fin&&hors){ var lj=function(re){ return jou(o,function(f){ return re.test(T(f.Libelle)); })[0]; }, lr=lj(/laissez-passer (re[çc]u|accord)/i), ld=lj(/laissez-passer demand/i)||jou(o,function(f){ return f.Etape==="E13"; })[0],
      oq=prochain[prochain.length-1].q, Tl=/inhum/i.test(ty)?quandDe(o,["Transfert"]).q:null, dq=PFPASSE.depart(hors,oq,Tl), tard=dq&&new Date().setHours(0,0,0,0)>=+PFPASSE.dernier(dq);
     if(lr) bon("lap","🛂","Laissez-passer","✓ reçu").qui=qui(lr); else if(ld&&!tard) bon("lap","🛂","Laissez-passer","✓ demandé").qui=qui(ld);
     else { manque("lap","🛂","Laissez-passer",[ld?"pas encore reçu":"pas encore demandé"],[{k:"ok",q:ld?"lpRecu":"lpDem"}],"laissez-passer"); if(tard){ presse={depart:dq,dem:!!ld}; L.unshift(L.pop()); /* la préfecture ferme avant le départ : dit en premier */ } } }

   /* 👪 la famille au courant de la date */
   if(!fin){ var fj=jou(o,function(f){ return /r[ée]cap envoy|rappel envoy|famille pr[ée]venue|(mail|lettre) à la famille : heure chang/i.test(T(f.Libelle)); })[0]||(o.recap&&typeof o.recap==="object"?o.recap:null);
     /* 21/12/2026 (audit, lot béton) : prévenue AVANT un changement d'heure = plus au courant (trace « Heure changée », lib/heure-partout.js) */
     var tq=function(f){ return f&&Date.parse(f.Quand)||0; }, auC=Math.max(tq(fj),tq(o.recap&&typeof o.recap==="object"?o.recap:null),
       jou(o,function(f){ return /r[ée]cap envoy|rappel envoy|famille pr[ée]venue|(mail|lettre) à la famille : heure chang/i.test(T(f.Libelle)); }).reduce(function(m,f){ return Math.max(m,tq(f)); },0)),
       hC=jou(o,function(f){ return /^Heure chang[ée]e/i.test(T(f.Libelle))&&!(window.PFHEURE&&PFHEURE.reglee(f,o.jou)); }).reduce(function(m,f){ return Math.max(m,tq(f)); },0);
     if((o.recap||fj)&&auC&&hC>auC) manque("fam","👪","Famille",["l'heure a changé depuis le récap"],[{k:"recap"},{k:"ok",q:"fam",txt:"✓ Prévenue"}],"récap à renvoyer");
     else if(o.recap||fj) bon("fam","👪","Famille","✓ au courant de la date").qui=qui(fj);
     else manque("fam","👪","Famille",["date pas encore dite"],[{k:"recap"},{k:"ok",q:"fam",txt:"✓ Prévenue"}],"famille à prévenir"); }

   var pq=prochain.filter(function(Q){ return Q.q&&!Q.fait; }).sort(function(a,b){ return a.q-b.q; })[0]||null, p=pq?pq.q:null;

   /* 📷 photo et 📰 avis (21/12/2026, l'agence : « est-ce qu'elle est bien mise ? », « l'avis est-il bien fait ? ») :
      seulement la veille et le jour même, pour ne pas charger ; un ✓ suffit (ligne « Obsèques : … » au Journal) */
   var auj0=new Date(); auj0.setHours(0,0,0,0);
   if(!fin&&p&&Math.round((new Date(p).setHours(0,0,0,0)-auj0)/864e5)<=1){
     var ph=jou(o,function(f){ return /^Obs[èe]ques : (photo pos[ée]e|pas de photo)/i.test(T(f.Libelle)); })[0];
     if(ph) bon("pho","📷","Photo sur le cercueil",/pas de photo/i.test(T(ph.Libelle))?"pas de photo":"✓ posée").qui=qui(ph);
     else manque("pho","📷","Photo sur le cercueil",["bien mise ?"],[{k:"ok",q:"photo",txt:"✓ Posée"},{k:"ok",q:"sansPhoto",txt:"Pas de photo"}],"photo sur le cercueil ?").txt="❓ Bien mise ?";
     var av=jou(o,function(f){ return /^Obs[èe]ques : avis/i.test(T(f.Libelle)); })[0];
     if(av) bon("avi","📰","Avis de décès","✓ en vitrine").qui=qui(av);
     else manque("avi","📰","Avis de décès",["en vitrine ?"],(o.avis?[]:[{k:"necro"}]).concat([{k:"ok",q:"avis",txt:"✓ En vitrine"}]),"avis en vitrine ?").txt="❓ En vitrine ?"; }
   var okN=L.filter(function(x){ return x.ok; }).length;
   return {L:L,ok:okN,tot:L.length,manques:L.filter(function(x){ return !x.ok; }).map(function(x){ return x.court; }),fin:fin,presse:presse,meb:Me.fait||!!(Me.avecH&&Me.q&&+Me.q<Date.now()),prochain:p,prochainN:pq?pq.n:""}; }

 /* ---------- l'accueil : « À faire aujourd'hui », 2 jours avant ---------- */
 var SITE="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";
 var INFO_COL={deces:"Deces",famTel:"FamilleTel",cer:"Ceremonie",cerL:"CeremonieLieu",cerD:"CeremonieLe",cerH:"CeremonieA",type:"Obseques",crema:"Crema",crD:"CremaLe",crH:"CremaA",cim:"Cimetiere",inD:"InhumLe",inH:"InhumA",mebD:"MEBDate",mebH:"MEBHeure",repos:"Repos",pf:"PresenceFamille",notes:"Notes"};
 var mots=function(s){ return T(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/^SUPPRIMER TEST\s+/,"").replace(/[^A-Z0-9]+/g," ").trim().split(" ").filter(Boolean); };
 /* 28/12/2026 : « DURAND NÉE EXEMPLE Marie » au Planning est la « Marie DURAND » du dossier (lib/nom-cherche.js) : ses porteurs y sont déjà, on ne les réclame plus */
 var DEJA=new Map(), norm=function(s){ s=T(s); var d=DEJA.get(s); if(d===undefined){ var n=s.replace(/^SUPPRIMER TEST\s+/i,""); d=mots(window.PFNOM?PFNOM.sansNee(n):n).sort().join(" "); if(window.PFNOM) DEJA.set(s,d); } return d; };   // 29/12/2026 : un nom déjà calculé est gardé (l'accueil passait la moitié de son temps ici)
 var esc=function(x){ return T(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 async function tout(u,t){ var L=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error(r.status); var j=await r.json(); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; } return L; }
 /* le même défunt inventé que la page du défunt en ?demo (dossier.html) : Jean DUPONT, inhumation après-demain */
 function exemples(){ var j=function(n,h,m){ var x=new Date(); x.setDate(x.getDate()+n); if(n&&!x.getDay()) x.setDate(x.getDate()+(n<0?-1:1)); if(h!=null) x.setHours(h,m||0,0,0); return x; }, jm=function(x){ return pad(x.getDate())+"/"+pad(x.getMonth()+1)+"/"+x.getFullYear(); };
   return {info:[{Title:"Jean DUPONT",Notes:"Avant mise en bière : Hôpital de Forbach → Chambre funéraire de Behren",Repos:"Behren",MEBDate:jm(j(1)),MEBHeure:"14:00",PresenceFamille:"Oui",Ceremonie:"Oui",CeremonieLieu:"église Saint-Rémi · Forbach",CeremonieLe:jm(j(2)),CeremonieA:"9:30",Obseques:"Inhumation",Cimetiere:"Behren-lès-Forbach",InhumLe:jm(j(2)),InhumA:""}],
     plan:[{Title:"Jean DUPONT",TypeInter:"Sortie de corps",Quand:j(-1,8,30).toISOString(),Statut:"Fait",PorteursNoms:"Alex, Sam"},{Title:"Jean DUPONT",TypeInter:"Mise en bière",Quand:j(1,14).toISOString(),Statut:"Prévu",PorteursNoms:"Alex, Sam"},
       {Title:"Jean DUPONT",TypeInter:"Cérémonie",Quand:j(2,9,30).toISOString(),Lieu:"église Saint-Rémi · Forbach",Statut:"Prévu"},{Title:"Jean DUPONT",TypeInter:"Inhumation",Quand:j(2,10,30).toISOString(),Lieu:"Behren-lès-Forbach",Statut:"Prévu"},
       {Title:"Paul MODÈLE",TypeInter:"Mise en bière",Quand:(function(){ var x=new Date(); x.setHours(x.getHours()-3,0,0,0); return x; })().toISOString(),Lieu:"Behren",Statut:"Prévu",PorteursNoms:"Alex, Sam"},
       /* hier : cérémonie puis inhumation (une seule question), et une urne avec la personne par défaut (aucune question) */
       {Title:"Anne EXEMPLE",TypeInter:"Cérémonie",Quand:j(-1,14,30).toISOString(),Lieu:"Forbach",Statut:"Prévu",PorteursNoms:"Alex, Sam, Camille, Hugo"},{Title:"Anne EXEMPLE",TypeInter:"Inhumation",Quand:j(-1,15,30).toISOString(),Lieu:"Forbach",Statut:"Prévu"},
       {Title:"Lucie SPÉCIMEN",TypeInter:"Inhumation d'urne",Quand:j(-1,10).toISOString(),Lieu:"Stiring",Statut:"Prévu",PorteursNoms:"Luc"}],
     gens:["Alex","Sam","Camille","Luc","Hugo","Marc"],
     jou:[{Title:"Jean DUPONT",Etape:"N0",Libelle:"Récap envoyé à la famille",Etat:"Fait"}]}; }
 /* 23/12/2026 : où en sont les obsèques d'UN défunt, le même calcul pour l'accueil et pour la vue d'ensemble (vue.html).
    f = sa fiche « Info de dossier », P = ses lignes du Planning (sans les annulées), jou = ses lignes du Journal → {plan, C} (C = controle) */
 /* 28/12/2026 : « C'est déjà fait » ou « Pas concerné », répondu dans le chemin (Journal, Etape CONSEIL, lib/etapes.js), vaut aussi pour l'accueil : la dernière réponse compte.
    L'avis en vitrine se redemande si le jour change : sa réponse porte le jour. */
 function repondu(C,L){ var R={}, p=C.prochain&&new Date(C.prochain), j=p?p.getFullYear()+"-"+pad(p.getMonth()+1)+"-"+pad(p.getDate()):"", CS={bon:["et:bon","crema"],mar:["et:marbrier"],avi:["et:vitrine:"+j]};
   (L||[]).filter(function(f){ return T(f.Etape)==="CONSEIL"; }).slice().sort(function(a,b){ return (Date.parse(a.Quand)||0)-(Date.parse(b.Quand)||0); }).forEach(function(f){
     var m=T(f.Motif), c=/(?:^|;)\s*cs=([^;]+)/.exec(m), r=/(?:^|;)\s*rep=([^;]+)/.exec(m); if(c) R[c[1].trim()]=r?r[1].trim():""; });
   C.L.forEach(function(x){ if(!x.ok&&(CS[x.id]||[]).some(function(k){ return R[k]==="fait"||R[k]==="non"; })) x.ok=true; });
   C.ok=C.L.filter(function(x){ return x.ok; }).length; C.manques=C.L.filter(function(x){ return !x.ok; }).map(function(x){ return x.court; }); return C; }
 function etat(f,P,jou){ var k={}; for(var x in INFO_COL) k[x]=T(f[INFO_COL[x]]);
   var plan=P.map(function(p){ var q=p.Quand?new Date(p.Quand):null, sar=p.TypeInter==="Crémation"&&/sarre|saar/i.test(T(p.Lieu));
     return {type:p.TypeInter,quand:q&&!isNaN(q)?q:null,fait:p.Statut==="Fait"||!!(window.PFDEF&&PFDEF.office(p)),lieu:T(p.Lieu),manque:window.PFDEF&&PFDEF.qui(p).length?"":sar?(T(p.Accompagnant)?"":"accompagnant"):/Mise en bi|C[ée]r[ée]monie|Inhumation|Sortie|Transfert/.test(p.TypeInter||"")&&!T(p.PorteursNoms)?"porteurs":""}; });
   var ty=/cr[ée]m/i.test(k.type)?"Crémation":/inhum/i.test(k.type)?"Inhumation":"", sc=window.PFSCEL?PFSCEL.utile({type:ty,repos:k.repos,notes:k.notes||"",plan:(plan.filter(function(p){ return p.type==="Mise en bière"&&p.lieu; })[0]||{}).lieu,cim:k.cim,pf:k.pf}).utile:ty==="Crémation";
   return {plan:plan,C:repondu(controle({type:ty,k:k,plan:plan,jou:jou,scel:sc,recap:false}),jou)}; }
 /* 29/12/2026 : ce qui peut encore se compléter, pour l'accueil et la vue d'ensemble : une étape passée d'heure, non (« qui l'a fait ? » prend la suite) ;
    le transfert d'avant non plus, une fois la mise en bière passée */
 function reste(C){ C.L=C.L.filter(function(x){ return x.ok||!(x.q&&+x.q<Date.now()||x.id==="sor"&&C.meb); }); C.manques=C.L.filter(function(x){ return !x.ok; }).map(function(x){ return x.court; }); return C; }
 /* ce que la liste du poste sait déjà d'un défunt (date de décès, téléphone notés ailleurs) */
 function duPoste(c){ var x=window.PFLISTE?PFLISTE.lire().filter(function(y){ return norm((y.fields||{}).Defunt)===c; })[0]:null; return x?x.fields:{}; }
 function monter(o){ var box=o.box, DD=null, ATT={}, RD=null, CRO={}; if(!box) return null;
   async function charger(){ var D;
     try{ if(o.demo){ D=DD||(o.plus?o.plus(exemples()):exemples());   /* plus = les exemples ajoutés par la vue d'ensemble */ if(window.PFDEF) PFDEF.lire([{fields:{Title:"reglages",Json:'{"defaut":{"sarre":["Marc"],"urne":["Luc"]}}'}}]); }
       else { var t=await o.jeton(["Sites.Read.All"]);
         var R=await Promise.all([tout(SITE+"InfoDossier/items?$expand=fields&$top=999",t),
           tout(SITE+"Planning/items?$expand=fields($select=Title,TypeInter,Quand,Lieu,Agence,Statut,PorteursNoms,Accompagnant)&$top=999",t),
           tout(SITE+encodeURIComponent("Journal dossiers")+"/items?$expand=fields($select=Title,DossierID,Etape,Libelle,Motif,Etat,Quand,Par,Preuve)&$top=999",t).catch(function(){ return null; }),
           tout(SITE+encodeURIComponent("Cache appli")+"/items?$expand=fields&$top=200",t).catch(function(){ return []; })]);
         if(window.PFDEF) PFDEF.lire(R[3]);   /* ⭐ la personne par défaut (Sarrebruck, urnes) */
         if(!R[2]){ if(o.lu) o.lu(null); return; }                  /* Journal illisible : on ne dit rien plutôt que du faux */
         var f=function(L){ return L.map(function(x){ return Object.assign({_id:x.id},x.fields,window.PFNOM&&x.fields?{Title:PFNOM.beau(x.fields.Title)}:{}); }).filter(function(x){ return o.test?/SUPPRIMER/i.test(T(x.Title)):!/SUPPRIMER/i.test(T(x.Title)); }); };
         D={info:f(R[0]),plan:f(R[1]),jou:f(R[2]),gens:contacts(R[3])}; }
       DD=D; dessiner(D); (window.PFVERIF=window.PFVERIF||{}).obs=Date.now(); if(o.lu) o.lu(D); }catch(e){ console.warn("obsèques",e); if(o.lu) o.lu(null); } }
   function delai(h,c,nom,f,plan,D,fin){ var X=window.PFREGLES; if(!X||fin) return; var ty=T(f.Obseques), L=plan.filter(function(p){ return /^(Crémation|Inhumation)$/.test(p.type)&&p.quand; }).sort(function(a,b){ return b.quand-a.quand; });
     if(L.some(function(p){ return p.fait; })) return; var a=X.alerte({cadre:X.cadre({deces:f.Deces,depart:X.depart(f.Notes),type:ty,crema:f.Crema}),obs:L[0]?L[0].quand:X.lire(/cr[ée]m/i.test(ty)?f.CremaLe:f.InhumLe)}); if(!a||!a.jour) return;
     var s=X.suivi(D.jou.filter(function(j){ return norm(j.Title)===c; }),a); if(s.ok||s.dem&&Date.now()-Date.parse(s.dem)<2*864e5) return;
     var j=a.jour, t=a.quoi==="date"?"date à fixer":a.quoi==="tard"?"trop tard":"trop tôt";
     h.push('<div data-k="delai:'+esc(c)+'" data-haut="1" data-lim="'+j.toISOString()+'"><i>🛡️</i><div><b>Obsèques '+(/^[AEIOUYÀÂÉÈÊËÎÏÔÖÛÜ]/i.test(nom)?"d'":"de ")+esc(nom)+' : '+t+'</b><span>'+esc(a.quoi==="tot"?a.t.replace(/^.*? : p/,"P"):"Au plus tard "+X.dit(a.lim)+(a.quoi==="date"?" · "+X.reste(a.reste).toLowerCase():""))+'</span></div><div class="ac"><a class="pr" href="dossier.html'+(o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):"")+'#defunt='+encodeURIComponent(nom)+'">'+(a.quoi==="date"?"Choisir":"Changer")+'</a></div></div>'); }
   /* 29/12/2026 : 🕐 l'inhumation est restée à l'heure d'avant (la cérémonie a été déplacée avant que l'inhumation ne la suive, lib/heure-partout.js) : elle tombe avant la
      cérémonie, ou une heure après l'ANCIENNE. Les deux heures, un toucher ; rien ne bouge tout seul. Un autre jour choisi exprès n'est pas signalé, « Garder » ne se redemande pas. */
   function croiser(h,D){ var G={}; CRO={}; if(!window.PFHEURE||!PFHEURE.croisee) return;
     D.plan.forEach(function(p){ var c=/^(Cérémonie|Inhumation)$/.test(p.TypeInter)&&p.Quand&&!/^(Annulé|Fait)$/.test(p.Statut)&&norm(p.Title); if(c) (G[c]=G[c]||{"Cérémonie":[],"Inhumation":[]})[p.TypeInter].push(p); });
     Object.keys(G).forEach(function(c){ var C=G[c]["Cérémonie"], I=G[c]["Inhumation"], x=C.length===1&&I.length===1&&PFHEURE.croisee({cer:C[0].Quand,inh:I[0].Quand,J:D.jou.filter(function(j){ return norm(j.Title)===c; })}); if(!x) return;   /* deux cérémonies : on ne devine pas laquelle */
       var nom=T(I[0].Title).replace(/^SUPPRIMER TEST\s+/i,""), a=new Date(C[0].Quand), b=new Date(I[0].Quand), v=x.vers, d=a.toDateString(), un=b.toDateString()===d; CRO[c]={C:C[0],I:I[0],f:D.info.filter(function(f){ return norm(f.Title)===c; }).pop()||null,vers:v,D:D};
       h.unshift('<div data-k="inh:'+esc(c)+'" data-def="'+esc(nom)+'" data-haut="1" data-court="Inhumation à vérifier" data-moment="Obsèques '+esc(jT(a))+'"><i>🕐</i><div><b>Inhumation à vérifier : '+esc(nom)+'</b><span class="dit">'+esc("Cérémonie "+(un?"à "+hT(a):jT(a,true))+", inhumation "+(un?"à "+hT(b):jT(b,true)))+'</span></div><div class="ac"><button type="button" class="trP" data-inh="vers" data-c="'+esc(c)+'">'+esc((un?"":jT(v,false)+" à ")+hT(v)+", à la suite").replace(/^./,function(z){ return z.toUpperCase(); })+'</button><button type="button" data-inh="garder" data-c="'+esc(c)+'">Garder '+esc(un?hT(b):jT(b,true))+'</button></div></div>'); }); }
   function dessiner(D){ PFOBS.proches={}; var vus={}, h=[], auj=new Date(); auj.setHours(0,0,0,0);
     D.info.slice().reverse().forEach(function(f){ var c=norm(f.Title); if(!c||vus[c]) return; vus[c]=1;
       var E=etat(f,D.plan.filter(function(p){ return norm(p.Title)===c&&p.Statut!=="Annulé"; }),D.jou.filter(function(j){ return norm(j.Title)===c; })), plan=E.plan, C=E.C;
       /* 24/12/2026 : ⚖️ le délai légal (lib/regles.js), seulement à partir du 10e jour sans date, ou si la date est hors délai */
       delai(h,c,T(f.Title).replace(/^SUPPRIMER TEST\s+/i,""),f,C.fin?[]:plan,D,C.fin);
       /* 29/12/2026 : une réponse remise à plus tard revient dès le lendemain, même sans date d'obsèques (avant, un dossier sans date ne revenait jamais ici) */
       var loin=!C.fin&&!C.meb&&(!C.prochain||Math.round((new Date(C.prochain).setHours(0,0,0,0)-auj)/864e5)>2)&&!C.presse; if(loin&&window.PFINDIS&&new Date(f.PrisLe)<auj){ var su=duPoste(c), RI=PFINDIS.reste({notes:f.Notes,deces:f.Deces||su.DateDeces,repos:f.Repos,type:f.Obseques,tel:f.FamilleTel||su.FamilleTel});
         if(RI.length){ var nI=T(f.Title).replace(/^SUPPRIMER TEST\s+/i,""); h.push('<div data-k="obs:'+esc(c)+'" data-court="'+esc("Il manque : "+RI.map(function(x){ return x.l.toLowerCase(); }).slice(0,2).join(", ")+(RI.length>2?" +"+(RI.length-2):""))+'" data-manque="'+esc(RI.map(function(x){ return "ind-"+x.id+".i"; }).join(","))+'"><i>📝</i><div><b>Dossier de '+esc(nI)+'</b><span>Il manque : '+esc(RI.map(function(x){ return x.l.toLowerCase(); }).join(", "))+'</span></div><div class="ac"><a class="pr" href="dossier.html'+(o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):"")+'#defunt='+encodeURIComponent(nI)+'">Compléter</a></div></div>'); } }
       if(C.fin||!C.prochain) return; var n=Math.round((new Date(C.prochain).setHours(0,0,0,0)-auj)/864e5); if(n<0||n>2&&!C.presse) return;
       /* 23/12 : tout est passé d'heure (cérémonie, inhumation…) : on ne « complète » plus rien ; « qui l'a fait ? » prend la suite */
       var H=plan.filter(function(p){ return p.quand&&(p.quand.getHours()||p.quand.getMinutes())&&/^(Cérémonie|Convoi|Crémation|Inhumation)$/.test(p.type); }); if(H.length&&H.every(function(p){ return p.fait||+p.quand<Date.now(); })) return;
       var nom=T(f.Title).replace(/^SUPPRIMER TEST\s+/i,"");
       /* 24/12/2026 : le départ est loin, mais la préfecture ferme avant (week-end, jours fériés) : c'est aujourd'hui qu'on demande */
       if(n>2){ h.push('<div data-k="obs:'+esc(c)+'" data-lim="'+new Date(C.presse.depart).toISOString()+'" data-manque="lap"><i>🛡️</i><div><b>Laissez-passer de '+esc(nom)+'</b><span>'+(C.presse.dem?"pas encore reçu":"à demander aujourd'hui")+" · départ "+jT(new Date(C.presse.depart),false)+'</span></div><div class="ac"><a class="pr" href="dossier.html'+(o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):"")+'#defunt='+encodeURIComponent(nom)+'&obs=1">Compléter</a></div></div>'); return; }
        reste(C);
        PFOBS.proches[c]={nom:nom,n:n,q:+C.prochain,manques:C.manques};   /* 22/12 : les obsèques sous 2 jours, prêtes ou non (lib/coince.js) */
        if(!C.manques.length) return;
       h.push('<div data-k="obs:'+esc(c)+'" data-lim="'+new Date(C.prochain).toISOString()+'" data-court="'+esc(titre(C.L))+'" data-manque="'+esc(codes(C.L))+'"><i>🛡️</i><div><b>'+esc(nom)+' : '+esc(titre(C.L).replace(/^\S/,function(c){ return c.toLowerCase(); }))+'</b><span>'+esc(C.prochainN)+" "+(n===0?"aujourd'hui":n===1?"demain":"après-demain")+'</span></div><div class="ac"><a class="pr" href="'+esc(vers(C.L,o,f,nom))+'">Compléter</a></div></div>'); });
     /* un défunt sans Info de dossier : la liste du poste suffit (lib/liste-gardee.js) */
     if(!o.demo&&!o.test&&window.PFLISTE) PFLISTE.lire().forEach(function(x){ var f=x.fields, c=norm(f.Defunt); if(!c||vus[c]) return; vus[c]=1; var q=f.DateObseques&&new Date(f.DateObseques);
       delai(h,c,T(f.Defunt),{Deces:f.DateDeces,Obseques:f.TypeObseques},D.plan.filter(function(p){ return norm(p.Title)===c&&p.Statut!=="Annulé"; }).map(function(p){ return {type:p.TypeInter,quand:p.Quand?new Date(p.Quand):null,fait:p.Statut==="Fait"}; }).concat(q&&!isNaN(q)?[{type:"Crémation",quand:q}]:[]),D,false); });
     /* 21/12/2026 16 h 01-16 h 03 (l'agence : « savoir qui l'a fait… s'il le fait pas aujourd'hui, ça continue ») : une mission dont l'heure est
        passée (1 h de marge) sans « C'est fait » revient ici, UNE ligne par défunt, jusqu'à ce qu'on dise qui l'a faite (Planning, 2 clics).
        Seulement à partir du 21/12 (base blanche) ; une mission sans heure n'est jamais réclamée. Jamais de mail, jamais de relance par personne. */
     var DEPUIS=new Date(2026,11,21), lim=Date.now()-36e5, V={}, ico={"Mise en bière":"⚰️","Sortie de corps":"⚰️","Cérémonie":"⛪","Inhumation":"🪦","Convoi":"🚗","Transfert":"🚐","Avant mise en bière":"🚐","Crémation":"🔥","Inhumation d'urne":"⚱️","Columbarium":"⚱️","Dispersion":"⚱️"};
     /* 23/12 (l'agence) : une personne prédéfinie (⭐ Sarrebruck, urnes) = validé d'office, on n'y revient pas (lib/defauts.js) ;
        cérémonie + inhumation = une seule question, une fois les deux passées (lib/qui-a-fait.js) */
     D.plan.forEach(function(p){ if(p.Statut==="Fait"||p.Statut==="Annulé"||!p.Quand||(window.PFDEF&&PFDEF.office(p))) return; var q=new Date(p.Quand); if(isNaN(q)||q<DEPUIS||q.getTime()>lim||!(q.getHours()||q.getMinutes())) return;
       var c=norm(p.Title); if(!c) return; (V[c]=V[c]||{nom:T(p.Title).replace(/^SUPPRIMER TEST\s+/i,""),L:[]}).L.push({ty:p.TypeInter,q:q,p:p}); });
     ATT={}; RD=null;
     /* 29/12, 18 h 44 (« on les récupère… tac tac, on valide ») : dès 2 fiches en attente, UNE ligne ouvre la pile (lib/fiches-rendues.js) ; une seule : le toucher direct d'avant */
     var PI=window.PFRENDUES?PFRENDUES.liste(D.plan):[]; if(PI.length>1){ V={}; RD=D;
       h.unshift('<div data-seul data-k="val:pile"><i>⏳</i><div><b>'+PI.length+' fiches rendues à valider</b></div><div class="ac"><button type="button" class="trP" data-rendues>Valider</button></div></div>'); }
     Object.keys(V).forEach(function(c){ var v=V[c]; if(window.PFAFAIT){ var G=PFAFAIT.grouper(v.L.map(function(x){ return x.p; }),D.plan).filter(function(g){ return g.every(function(p){ return +new Date(p.Quand)<=lim; }); }); if(!G.length) return; ATT[c]={nom:v.nom,G:G,D:D}; v.L=[]; G.forEach(function(g){ g.forEach(function(p){ v.L.push({ty:p.TypeInter,q:new Date(p.Quand)}); }); }); } v.L.sort(function(a,b){ return a.q-b.q; });
       var hh=function(x){ return x.getHours()+" h"+(x.getMinutes()?" "+pad(x.getMinutes()):""); }, auj=new Date().toDateString();
       var det=v.L.map(function(x){ return (ico[x.ty]||"📌")+" "+(x.q.toDateString()===auj?"":pad(x.q.getDate())+"/"+pad(x.q.getMonth()+1)+" ")+hh(x.q); }).join(" · ");
       var tit=v.L.map(function(x){ return x.ty+", "+(x.q.toDateString()===auj?"":pad(x.q.getDate())+"/"+pad(x.q.getMonth()+1)+" à ")+hh(x.q); }).join(" · ");   /* 29/12 : l'étape et « Fait », le même écran « Qui l'a fait ? » s'ouvre */
       /* 29/12, 17 h 27 (« un peu trop long à chaque fois ») : l'équipe est notée, UN toucher sur les prénoms suffit (Annuler juste après) ; « Changer » ouvre l'écran */
       var EQ=ATT[c]&&PFAFAIT.equipe?PFAFAIT.equipe(ATT[c].G):[];
       h.unshift('<div data-court="'+esc(tit)+'" data-k="val:'+esc(c)+'" data-etapes="'+esc(v.L.map(function(x){ return (CHEM[x.ty]||"")+":"+x.q.getFullYear()+"-"+pad(x.q.getMonth()+1)+"-"+pad(x.q.getDate()); }).join(","))+'"><i>⏳</i><div><b>'+esc(v.nom)+(EQ.length?' : '+esc(tit.charAt(0).toLowerCase()+tit.slice(1)):' : qui l\'a fait ?')+'</b><span>'+esc(det)+'</span></div><div class="ac">'+(EQ.length?'<button type="button" class="trP" data-afd="'+esc(c)+'">✓ '+esc(EQ.join(", "))+'</button>':'')+'<a'+(EQ.length?'':' class="pr"')+' data-afait="'+esc(c)+'" href="planning/'+(o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):"")+'#defunt='+encodeURIComponent(v.nom)+'&qui=1">'+(EQ.length?"Changer":"Fait")+'</a></div></div>'); });
     croiser(h,D);
     box.innerHTML=h.join(""); }
   /* 23/12 (l'agence : « ouvrir un autre menu un peu plus simple ») : l'écran s'ouvre par-dessus la liste, on y revient tout seul */
   var opt=function(v){ return {nom:v.nom,groupes:v.G,gens:v.D.gens,plan:v.D.plan,demo:o.demo,jeton:o.jeton,change:function(){ dessiner(v.D); }}; };
   box.addEventListener("click",function(e){ var r=e.target.closest("[data-rendues]"), D=RD; if(!r||!D) return; e.preventDefault(); PFRENDUES.ouvrir({plan:D.plan,gens:D.gens,demo:o.demo,jeton:o.jeton,fin:function(){ dessiner(D); }}); });
   box.addEventListener("click",function(e){ var b=e.target.closest("[data-afd]"), w=b&&ATT[b.dataset.afd]; if(!w||b.disabled) return; e.preventDefault(); b.disabled=true;
     PFAFAIT.direct(opt(w)).catch(function(x){ console.warn("c'est fait",x); b.disabled=false; }); });
   box.addEventListener("click",function(e){ var a=e.target.closest("[data-afait]"), v=a&&ATT[a.dataset.afait]; if(!v||!window.PFAFAIT||e.metaKey||e.ctrlKey) return; e.preventDefault();
     PFAFAIT.ouvrir(opt(v)); });
   /* l'inhumation suit, ou reste : écrit au Planning, dans l'Info de dossier et au Journal (PFHEURE.poserInh / garderInh) ; « Annuler » remet tout */
   box.addEventListener("click",async function(e){ var b=e.target.closest("[data-inh]"), w=b&&CRO[b.dataset.c]; if(!w||w.va) return; e.preventDefault(); w.va=1; var B=b.parentNode.querySelectorAll("[data-inh]"), L=[], ici=function(){ L.splice(0).forEach(function(l){ if(l[0]) Object.assign(l[0],l[1]); }); dessiner(w.D); };
     B.forEach(function(x){ x.disabled=true; });
     try{ var r=await PFHEURE[b.dataset.inh==="vers"?"poserInh":"garderInh"]({nom:T(w.I.Title),dosId:+(w.f&&w.f.DossierID)||0,ligne:{id:w.I._id,fields:w.I},info:w.f?{id:w.f._id,fields:w.f}:null,cer:w.C.Quand,inh:w.I.Quand,vers:w.vers,jeton:o.jeton,G:SITE,page:"Accueil",
         poser:function(id,ch){ L.push([w.I,ch]); return false; },poserInfo:function(ch){ L.push([w.f,ch]); return false; }});
       if(r&&r.f) w.D.jou.push(r.f); ici(); if(r&&window.PFPLUS) PFPLUS.annulable(r.dit.replace(/^inhumation( aussi)?/,"✅ Inhumation"),async function(){ await r.defaire(); w.D.jou=w.D.jou.filter(function(j){ return j!==r.f; }); ici(); }); }
     catch(x){ console.warn("inhumation",x); w.va=0; B.forEach(function(y){ y.disabled=false; }); if(window.PFCONFIRME) PFCONFIRME.toast("⚠️ Pas enregistré : "+(window.PFLU?PFLU.dire(x):x&&x.message||"réessayez")); } });
   charger(); return {charger:function(){ return document.getElementById("pfqf")||document.getElementById("pffr")?null:charger(); }}; }
 /* les prénoms de l'agence : « Cache appli », ligne « contacts » */
 function contacts(L){ try{ var f=(L.find(function(x){ return T((x.fields||{}).Title).toLowerCase()==="contacts"; })||{}).fields||{}, k=Object.keys(f).find(function(x){ return /^json$/i.test(x); });
   return JSON.parse(f[k]||"[]").filter(function(x){ return x&&x.g==="Porteurs"&&x.n; }).map(function(x){ return T(x.n); }); }catch(e){ return []; } }

 /* 24/12/2026 : les mêmes choses en codes, pour lib/chemin-accueil.js : « meb.p » = des porteurs, « cer.i » = un jour, une heure ou un lieu, « scel » = les scellés */
 var CHEM={"Sortie de corps":"sor","Avant mise en bière":"sor","Mise en bière":"meb","Transfert":"tra","Cérémonie":"cer","Convoi":"cer","Crémation":"cre","Inhumation":"inh"};
 function codes(L){ return L.filter(function(x){ return !x.ok; }).map(function(x){ return x.id+((x.act||[]).some(function(a){ return a.k==="info"; })||x.id==="sor"&&/heure/.test(x.txt)?".i":"")+(/porteurs|accompagnant/.test(x.txt)?".p":""); }).join(","); }

 /* 21/12/2026 (l'agence, chasse aux mots) : « cérémonie (porteurs), inhumation (porteurs) » = « porteurs à mettre » ; le reste à la suite */
 function resume(M){ var P=(M||[]).filter(function(m){ return /porteurs|accompagnant/.test(m); }), O=(M||[]).filter(function(m){ return !/porteurs|accompagnant/.test(m); });
  if(!O.length) return P.length?"porteurs à mettre":""; var L=(P.length?["porteurs"]:[]).concat(O);
  return "il manque : "+L.slice(0,2).join(", ")+(L.length>2?" +"+(L.length-2):""); }
 /* 29/12/2026 (l'agence, « Il manque : porteurs, transfert avant mise en bière +3 » : « c'est assez confus ») : sur l'accueil, LA première vraie chose à faire, en clair.
    Le reste vient ensuite, une chose à la fois, sur la page du défunt. */
 var DE={sor:"du transfert",meb:"de la mise en bière",cer:"de la cérémonie",cre:"de la crémation",inh:"de l'inhumation"};
 var DIRE={"ind-deces":"Quel jour est le décès ?","ind-repos":"Où repose la personne ?","ind-tel":"Noter le téléphone de la famille",typ:"Crémation ou inhumation ?",bon:"Envoyer le bon du crématorium",mar:"Prévenir le marbrier",pho:"La photo est sur le cercueil ?",avi:"L'avis est en vitrine ?",lap:"Laissez-passer à demander"};
 function dire(x){ var t=T(x.txt), d=DE[x.id]; if(x.t) return x.t;
  if(x.id==="scel") return /osés/.test(t)?"Les scellés sont posés ?":"Demander les scellés"; if(x.id==="lap"&&/reçu/.test(t)) return "Le laissez-passer est arrivé ?"; if(x.id==="fam") return /changé/.test(t)?"Renvoyer le récap à la famille":"Prévenir la famille";
  if(!d) return DIRE[x.id]||"Il manque : "+x.court;
  if(/oui ou non/.test(t)) return "Il y a une cérémonie ?"; if(x.id==="cer"&&/\blieu\b/.test(t)) return "Où est la cérémonie ?"; if(/crématorium/.test(t)) return "Quel crématorium ?"; if(/cimetière/.test(t)) return "Quel cimetière ?";
  if(/transfert de la veille/.test(t)) return "Quel jour part-il au crématorium ?"; var lui=x.id==="sor"?"du transfert avant mise en bière":d;
  if(/jour et heure/.test(t)) return "Fixer le jour et l'heure "+lui; if(/heure/.test(t)) return "Fixer l'heure "+lui; return /accompagnant/.test(t)?"Choisir l'accompagnant "+d:"Choisir les porteurs "+lui; }
 function titre(L){ var x=(L||[]).filter(function(y){ return !y.ok; })[0]; return x?dire(x):""; }
 /* « Compléter » ouvre cette chose-là : une question sur le dossier, ses cases (Modifier) ; le reste, son étape sur la page du défunt (#voir=…, lib/etapes.js) */
 var VOIR={scel:"scelles",bon:"bon",mar:"marbrier",lap:"laissez",fam:"recap",pho:"photo",avi:"vitrine"};
 function vers(L,o,f,nom){ var x=(L||[]).filter(function(y){ return !y.ok; })[0]||{}, q=o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):"", a=(x.act||[])[0]||{}, n="#defunt="+encodeURIComponent(nom), id=+f.DossierID||0;
  if(x.t&&!x.tard&&id) return "info-dossier/"+q+n+"&id="+id+"&etape="+a.et+"&page=1";
  var v=VOIR[x.id]||((x.act||[]).some(function(y){ return y.k==="info"; })||x.id==="sor"&&/heure/.test(x.txt)?"infos":/porteurs|accompagnant/.test(x.txt)?"porteurs":""); if(x.id==="scel"&&/pos/.test(x.court)) v="poses";
  return "dossier.html"+q+n+"&obs=1"+(v?"&voir="+v:""); }
 window.PFOBS={proches:{},norm:norm,mots:mots,controle:controle,etat:etat,reste:reste,monter:monter,titre:titre,pJ:pJ,pM:pM,resume:resume};
})();
