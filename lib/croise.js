/* 29/12/2026 (l'agence : « pour pas qu'il y ait de loupés, pour que les choses elles soient validées », carte « Demain est prêt ? ») : LA règle qui dit si
   le dossier, le Planning, le bon envoyé au crématorium et la fiche imprimée disent la même chose. UNE règle, pour l'accueil et pour le Planning.
   Principes :
     - vide n'est pas faux : on ne compare que deux réponses comprises (ce qui MANQUE est déjà dit par lib/obseques-controle.js et lib/rien-oublie.js) ;
     - le même endroit ou la même personne écrits autrement ne sont pas une différence ;
     - deux lignes du même genre au Planning : c'est un doublon (lib/doublons-planning.js), pas une contradiction ;
     - le recueillement est 40 min avant la crémation (lib/recap-famille.js) : l'heure de la crémation elle-même est acceptée aussi sur le bon ;
     - le bon ne garde que les cases changées à la main (lib/fiche-bon.js) : le reste vient du dossier, donc ne peut pas le contredire ;
     - transfert ou déjà sur place : lib/crema-trajet.js, jamais recalculé ici ;
     - AVA (30/12/2026, éteint tant que sa lecture n'est pas ouverte) : info._ava = la même personne dans sa copie (lib/ava-copie.js). Demandé seulement si le dossier et le Planning sont d'accord ;
       info._neuf : elle est dans AVA et rien n'est encore ici.
   Ne voit pas : le tableau papier, un bon refait à la main hors de l'appli, la même faute recopiée partout.
   PFCROISE.ecarts({info, plan, bon, bonParti, J, moi, maintenant, jusqu}) → [{id, type, champ, q, sous, quand, v:[{de, src, t, val, maj, par}], geste}]
     info = ligne « InfoDossier » · plan = ses lignes du Planning · bon = {bons, partis} (lib/fiche-bon.js) ou null · J = ses lignes du Journal (Preuve comprise)
     jusqu = dernier moment regardé (une mission passée n'est jamais regardée) · champ : "quand" | "lieu" | "gens" | "recueil" | "naissance" | "cendres" | "genre" | "ordre" | "bon"
       v : deux réponses ; de = "dossier" | "plan" | "bon" | "fiche" ; src et t = à montrer ; val = à écrire ; maj et par = quand et par qui, si le Journal le sait ; geste : quand il n'y a rien à choisir ("bon" = renvoyer le bon, "dossier" = ouvrir l'Info de dossier)
   PFCROISE.memeLieu(a, b) · .minutes(h) · .jour(v) · .MARQUE (la case d'un bon jugée fausse)
   Calcul seulement : rien n'est lu, rien n'est écrit, rien ne part. Contrôle : node controle/croise.js. */
(function(){
 "use strict";
 if(window.PFCROISE) return;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var N=function(v){ return S(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/œ/gi,"oe").toLowerCase(); };
 var z=function(n){ return String(n).padStart(2,"0"); };
 var dt=function(v){ var x=v instanceof Date?v:new Date(v||NaN); return isNaN(x)?null:x; };
 var JL=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."];
 /* « 14h30 », « 14:30 », « 14 h », « 14.30 », « 14 » → minutes ; pas compris → null */
 function minutes(v){ var m=/^(\d{1,2})\s*(?:(?:[:h.]|heures?)\s*(\d{2})?)?$/.exec(N(v)); return m&&+m[1]<24&&+(m[2]||0)<60?+m[1]*60+ +(m[2]||0):null; }
 function hTxt(t){ return Math.floor(t/60)+"\u00a0h"+(t%60?"\u00a0"+z(t%60):""); }
 /* « 30/12/2026 », « 30.12.2026 », « 2026-12-30 » → minuit ce jour-là ; sans année ou pas compris → null */
 function jour(v){ v=S(v); var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(v), d=null; if(m) d=v.length>10?dt(v):new Date(+m[1],+m[2]-1,+m[3]); else { m=/^(\d{1,2})[\/.\-\s](\d{1,2})[\/.\-\s](\d{4})$/.exec(v); if(m){ d=new Date(+m[3],+m[2]-1,+m[1]); if(d.getMonth()!==+m[2]-1) d=null; } }
  return d?new Date(d.getFullYear(),d.getMonth(),d.getDate()):null; }
 var memeJ=function(a,b){ return a.toDateString()===b.toDateString(); };
 var jTxt=function(d){ return JL[d.getDay()]+"\u00a0"+d.getDate()+"/"+z(d.getMonth()+1); }, dTxt=function(d){ return z(d.getDate())+"/"+z(d.getMonth()+1)+"/"+d.getFullYear(); };

 /* ---------- les lieux ---------- */
 var GENRE=[["hop",/\b(hopital|chr|chu|ch|clinique|morgue|chambre mortuaire|centre hospitalier|marie[ -]madeleine|unisante)\b/],["cf",/\b(chambre funeraire|funerarium|pax)\b/],["mais",/\b(ehpad|maison de retraite|residence)\b/],["dom",/\bdomicile\b/],["egl",/\b(eglise|chapelle|temple|basilique|cathedrale|mosquee|synagogue)\b/],["cre",/\bcrematorium\b/],["cim",/\bcimetiere\b/]];
 function lu(v){ var t=N(v).replace(/behren[\s-]+les[\s-]+forbach/g,"behren").replace(/saarbrucken/g,"sarrebruck").replace(/\bst(e?)\b\.?/g,"saint$1"), g="";
  /* la chambre funéraire d'Habsterdick est à Stiring-Wendel : le même endroit, dit des deux façons */
  t=t.replace(/stiring([\s-]+wendel)?/g,/chambre funeraire|funerarium|habsterdick/.test(t)?"habsterdick":"stiring");
  GENRE.some(function(x){ if(x[1].test(t)){ g=x[0]; return true; } return false; });
  var M=t.replace(/chambre (funeraire|mortuaire)|funerarium|crematorium|krematorium|cimetiere|communale?|municipale?|eglise|hopital|centre hospitalier|salle de ceremonie|\bpax\b/g," ").replace(/[^a-z0-9]+/g," ").split(" ").filter(function(m){ return m&&!/^(de|du|des|d|la|le|les|l|a|au|en|sur|et|rue|\d+|\d{5})$/.test(m); });
  return {g:g,m:M}; }
 /* une lettre d'écart dans un mot assez long : une faute de frappe, pas un autre lieu */
 function presque(a,b){ if(a===b) return true; if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1) return false; var i=0, j=0, e=0;
  while(i<a.length&&j<b.length){ if(a[i]===b[j]){ i++; j++; continue; } if(++e>1) return false; if(a.length>b.length) i++; else if(b.length>a.length) j++; else { i++; j++; } } return e+(a.length-i)+(b.length-j)<=1; }
 function memeLieu(a,b){ a=lu(a); b=lu(b); if(!a.m.length&&!a.g||!b.m.length&&!b.g) return true; if(a.g&&b.g&&a.g!==b.g) return false; var dans=function(X,Y){ return X.every(function(x){ return Y.some(function(y){ return presque(x,y); }); }); }; return dans(a.m,b.m)||dans(b.m,a.m); }

 var note=function(info,k){ var m=String(info.Notes||"").replace(/\r/g,"").match(new RegExp("(?:^|\\n| · )\\s*"+k+" : ([^\\n]+?)(?= · [A-ZÀ-Ý][^:·\\n]{3,40} : |\\n|$)")); return m?S(m[1]):""; };
 var chambre=function(v){ return /^(behren(-lès-forbach)?|forbach|habsterdick)$/i.test(S(v))?"Chambre funéraire de "+S(v):S(v); };
 /* le lieu que dit le dossier : [les réponses acceptées, celle qu'on montre, la case à corriger] */
 function lieuDe(info,type){ if(type==="Mise en bière"){ var l=note(info,"Lieu de mise en bière"); if(l) return {ok:[chambre(l)],t:l,col:"Notes"}; if(!S(info.Repos)||/^(hôpital|autre)$/i.test(S(info.Repos))) return null;
    /* 29/12/2026 : à l'hôpital, à domicile… et rien de noté : le dossier dit où elle repose, pas où se fait la mise en bière (lib/avant-meb.js) : pas une contradiction */
    if(window.PFAVANT&&!PFAVANT.chambre(info.Repos)&&!note(info,"Avant mise en bière")) return null;
    var av=note(info,"Avant mise en bière").split("→").map(S)[1]; return {ok:[chambre(info.Repos),av&&av!=="?"?chambre(av):""].filter(Boolean),t:S(info.Repos),col:"Repos"}; }
  var c={"Cérémonie":"CeremonieLieu","Crémation":"Crema","Inhumation":"Cimetiere"}[type]; return c&&S(info[c])?{ok:[S(info[c])],t:S(info[c]),col:c}:null; }

 var COL={"Mise en bière":["MEBDate","MEBHeure"],"Cérémonie":["CeremonieLe","CeremonieA"],"Crémation":["CremaLe","CremaA"],"Inhumation":["InhumLe","InhumA"]};
 var LE={"Mise en bière":"la mise en bière","Cérémonie":"la cérémonie","Crémation":"la crémation","Inhumation":"l'inhumation"};
 var crem=function(info){ return /^cr[ée]m/i.test(S(info.Obseques)); }, inhu=function(info){ return /^inhum/i.test(S(info.Obseques)); };
 var avecH=function(d){ return !!(d.getHours()||d.getMinutes()); }, minDe=function(d){ return d.getHours()*60+d.getMinutes(); };
 var vif=function(f){ return !/annul/i.test(S(f.Etat)); };
 var BON={ha:"Arrivée du défunt - heure",ja:"Arrivée du défunt - date",hr:"Recueillement - heure",jr:"Recueillement - date",ne:"Défunt - Date de naissance",ci:"Destination Inhumation",cd:"Destination Dispersion"};
 /* « le dossier a raison » : la case du bon est marquée, son socle ne correspond plus, donc elle n'est ni remise à la réouverture ni comparée de nouveau ;
    et une ligne au Journal (« Bon à renvoyer… », Etat Info) reste jusqu'à ce que le bon reparte ou que quelqu'un dise « C'est fait » */
 var MARQUE="≠", ARENVOYER="Bon à renvoyer au crématorium";

 function ecarts(o){ var info=o.info||{}, now=o.maintenant||new Date(), jusqu=o.jusqu||new Date(+now+365*864e5), R=[], P=(o.plan||[]).filter(function(p){ return p.Statut!=="Annulé"; }), J=(o.J||[]).filter(vif);
  var dit=function(id,type,champ,q,v,x){ R.push(Object.assign({id:id,type:type,champ:champ,q:q,v:v},x||{})); };
  var ici=function(q){ return q&&(avecH(q)?q>now:new Date(q).setHours(23,59)>+now)&&q<=jusqu; };
  /* qui a posé cette heure, et quand (Journal « Heure changée ») : la page montre la plus récente en premier si elle veut ; pas noté → rien */
  var maj=function(type,v){ if(!v.val||!window.PFHEURE) return v; J.map(PFHEURE.lire).forEach(function(c){ if(c&&c.type===type&&PFHEURE.memeMinute(c.apres,v.val)&&(!v.maj||c.quand>v.maj)){ v.maj=c.quand; v.par=c.par; } }); return v; };
  var L={}, dates={};
  Object.keys(COL).forEach(function(type){ var T=P.filter(function(p){ return p.TypeInter===type&&dt(p.Quand); }); if(T.length!==1||T[0].Statut==="Fait") return; var p=T[0], q=dt(p.Quand), c=COL[type], j=jour(info[c[0]]), m=minutes(info[c[1]]);
   if(type==="Crémation"&&S(info.Obseques)&&!crem(info)||type==="Inhumation"&&S(info.Obseques)&&!inhu(info)||type==="Cérémonie"&&/^non$/i.test(S(info.Ceremonie))) j=null;   // d'anciennes cases, plus montrées dans le dossier
   var dq=j?new Date(j):null; if(dq&&m!=null) dq.setHours(Math.floor(m/60),m%60); if(!ici(q)&&!ici(dq)) return; L[type]=p; dates[type]=q; var x={quand:q,p:p};
   if(j&&!memeJ(j,q)) dit(type+":quand",type,"quand","Quel jour est le bon ?",[{de:"dossier",src:"Dossier",t:jTxt(j)+(m!=null?", "+hTxt(m):""),val:dq,sansH:m==null},{de:"plan",src:"Planning",t:jTxt(q)+(avecH(q)?", "+hTxt(minDe(q)):""),val:q,sansH:!avecH(q)}],x);
   else if(j&&m!=null&&avecH(q)&&m!==minDe(q)) dit(type+":quand",type,"quand","Quelle heure est la bonne ?",[{de:"dossier",src:"Dossier",t:hTxt(m),val:dq},{de:"plan",src:"Planning",t:hTxt(minDe(q)),val:q}],x);
   var l=lieuDe(info,type); if(type==="Crémation"&&!crem(info)||type==="Inhumation"&&!inhu(info)) l=null;
   if(l&&S(p.Lieu)&&!l.ok.some(function(v){ return memeLieu(v,p.Lieu); })) dit(type+":lieu",type,"lieu","Où est "+LE[type]+" ?",[{de:"dossier",src:"Dossier",t:l.t,val:l.t},{de:"plan",src:"Planning",t:S(p.Lieu),val:S(p.Lieu)}],Object.assign({col:l.col},x)); });

  /* crémation au dossier, inhumation au Planning (ou l'inverse) */
  var autre=crem(info)?"Inhumation":inhu(info)?"Crémation":"", A=autre&&P.filter(function(p){ return p.TypeInter===autre&&p.Statut!=="Fait"&&ici(dt(p.Quand)); })[0];
  if(A&&!P.some(function(p){ return p.TypeInter===(crem(info)?"Crémation":"Inhumation"); })) dit("genre","","genre","Crémation ou inhumation ?",[],{quand:dt(A.Quand),p:A,geste:"dossier",etape:"ensuite",sous:"Dossier : "+(crem(info)?"crémation":"inhumation")+" · Planning : "+autre.toLowerCase()});

  /* un ordre impossible, même quand tout le monde dit pareil */
  var mb=dates["Mise en bière"]; if(mb&&avecH(mb)&&!R.some(function(r){ return r.champ==="quand"; })){ var ap=["Cérémonie","Crémation","Inhumation"].filter(function(t){ return dates[t]&&avecH(dates[t])&&dates[t]<=mb; }).sort(function(a,b){ return dates[a]-dates[b]; })[0];
   if(ap) dit("ordre",ap,"ordre","La mise en bière est après "+LE[ap]+" ?",[],{quand:dates[ap],p:L[ap],geste:"dossier",etape:"meb",sous:"Mise en bière "+(memeJ(mb,dates[ap])?"":jTxt(mb)+" ")+"à "+hTxt(minDe(mb))+" · "+ap+" "+(memeJ(mb,dates[ap])?"":jTxt(dates[ap])+" ")+"à "+hTxt(minDe(dates[ap]))}); }

  /* ---------- le bon envoyé au crématorium ---------- */
  var cr=L["Crémation"], cq=dates["Crémation"], N2=J.filter(function(f){ return f.Etape==="N2"; }).map(function(f){ return Date.parse(f.Quand)||0; }).sort(function(a,b){ return b-a; })[0]||0;
  if(cr&&cq&&crem(info)&&!R.some(function(r){ return r.type==="Crémation"&&r.champ==="quand"; })){ var x={quand:cq,p:cr}, M=o.bon&&o.bon.partis||{}, id=/avold/i.test(S(info.Crema||cr.Lieu))?"sta":/sarre?br/i.test(N(info.Crema||cr.Lieu))?"sbr":"", parti=Math.max(+M[id]||0,N2), B=parti&&o.bon&&o.bon.bons&&o.bon.bons[id]||{};
   /* une seule voix : « Correction à envoyer » (lib/correction.js) dit déjà que le crématorium a l'ancienne heure ou l'ancienne naissance ; une fois la correction envoyée, le vieux bon ne compte plus */
   var deja={}; if(window.PFCORR&&parti) try{ PFCORR.calculer({nom:S(info.Title),jou:o.J||[],now:+now}).R.forEach(function(r){ if(r.s==="crema") r.e.forEach(function(e){ deja[e.c]=1; }); }); }catch(e){}
   J.forEach(function(f){ var m=/(?:^|;)dest=crema.*;champs=([^;]*)/.exec(S(f.Motif)); if(f.Etape==="COR"&&m&&Date.parse(f.Quand)>parti) m[1].split(",").forEach(function(c){ deja[c]=1; }); });
   if(deja.cre||deja.naiss){ B=Object.assign({},B); (deja.cre?["hr","ha","jr","ja"]:[]).concat(deja.naiss?["ne"]:[]).forEach(function(k){ delete B[BON[k]]; }); }
   var vu=function(k){ var c=B[BON[k]]; if(!c||c.b===MARQUE) return ""; return c.v===true?true:S(c.v===false?"":c.v); };
   var hr=minutes(vu("hr")), ha=minutes(vu("ha")), jr=jour(vu("jr")), ne=jour(vu("ne")), mC=avecH(cq)?minDe(cq):null, rec=mC==null?null:Math.max(0,mC-40), tr=/^(\S+)(?:\s+(.+))?$/.exec(note(info,"Transfert Saint-Avold"))||[], jaB=jour(vu("ja")||tr[1]||info.CremaLe), haF=ha!=null?ha:minutes(tr[2]);
   if(jr&&!memeJ(jr,cq)) dit("bon:jour","Crémation","recueil","Quel jour est la crémation ?",[{de:"dossier",src:"Dossier",t:jTxt(cq),val:cq,cases:["jr"]},{de:"bon",src:"Bon envoyé",t:jTxt(jr),val:new Date(jr.getFullYear(),jr.getMonth(),jr.getDate(),cq.getHours(),cq.getMinutes())}],x);
   else if(hr!=null&&mC!=null&&hr!==rec&&hr!==mC){ var bq=new Date(cq); bq.setHours(0,hr+40,0,0); dit("bon:heure","Crémation","recueil","À quelle heure est le recueillement ?",[{de:"dossier",src:"Dossier",t:hTxt(rec),val:cq,cases:["hr"]},{de:"bon",src:"Bon envoyé",t:hTxt(hr),val:bq}],x); }
   else if(id==="sta"&&parti&&(ha!=null||hr!=null)&&haF!=null&&rec!=null&&jaB&&memeJ(jaB,cq)&&haF>(hr!=null?hr:mC)) dit("bon:arrivee","Crémation","bon","Le défunt arrive après le recueillement",[],Object.assign({geste:"bon",cases:["ha","hr"],sous:"Sur le bon envoyé : arrivée "+hTxt(haF)+", recueillement "+hTxt(hr!=null?hr:rec)},x));
   var nd=jour(info.Naissance); if(ne&&nd&&!memeJ(ne,nd)) dit("bon:naissance","Crémation","naissance","Quelle est sa date de naissance ?",[{de:"dossier",src:"Dossier",t:dTxt(nd),val:S(info.Naissance),cases:["ne"]},{de:"bon",src:"Bon envoyé",t:dTxt(ne),val:dTxt(ne)}],x);
   var ap2=/^(Dispersion|Dans une tombe|Columbarium|Scellée)/.exec(note(info,"Après la crémation")), cd=vu("cd")===true, ci=vu("ci")===true; if(ap2&&cd!==ci&&cd!==(ap2[1]==="Dispersion")) dit("bon:cendres","Crémation","cendres","Où vont les cendres ?",[{de:"dossier",src:"Dossier",t:ap2[1],cases:["cd","ci"]},{de:"bon",src:"Bon envoyé",t:cd?"Dispersion":"Inhumation"}],x);
   /* le dossier a raison, ou l'heure a changé après l'envoi : le crématorium a encore l'ancien bon. Changé par un collègue : l'accueil le dit déjà (« À prévenir : crématorium ») */
   var H=window.PFHEURE?J.map(function(f){ return {f:f,c:PFHEURE.lire(f)}; }).filter(function(y){ return y.c&&y.c.type==="Crémation"&&y.c.avant&&parti&&!/(^|;)page=demain-bon(;|$)/.test(S(y.f.Motif))&&Date.parse(y.f.Quand)>parti&&!PFHEURE.reglee(y.f,o.J)&&N(y.c.par)===N(o.moi)&&!!S(o.moi); }).sort(function(a,b){ return Date.parse(b.f.Quand)-Date.parse(a.f.Quand); }):[], anc=H.length&&!deja.cre?dt(H[H.length-1].c.avant):null;
   var renvoi=parti&&J.filter(function(f){ return S(f.Libelle).indexOf(ARENVOYER)===0&&f.Etat==="Info"&&Date.parse(f.Quand)>parti&&!(deja.cre&&/recueillement/.test(f.Libelle))&&!(deja.naiss&&/naissance/.test(f.Libelle)); }).pop();
   if((renvoi||anc&&+anc!==+cq)&&!R.some(function(r){ return /^bon:/.test(r.id); })) dit("bon:renvoi","Crémation","bon","Renvoyer le bon au crématorium",[],Object.assign({geste:"bon",f:H.length?H[0].f:null,ligne:renvoi||null,sous:renvoi&&/ : /.test(renvoi.Libelle)?"À corriger dessus : "+S(renvoi.Libelle).split(" : ").slice(1).join(" : "):anc?"Il a encore "+(memeJ(anc,cq)?"":jTxt(anc)+", ")+hTxt(minDe(anc)):"Il a encore l'ancien bon"},x)); }

  /* ---------- la fiche imprimée : corrigée au stylo, elle ne se réimprime pas, on reporte seulement (l'agence, 29/12) ----------
     l'heure changée après l'impression est déjà dite par lib/heure-partout.js */
  if(window.PFMISSION) Object.keys(L).forEach(function(type){ var p=L[type], por=o.gens?o.gens(p):S(p.PorteursNoms).split(/[;,]/).map(S).filter(Boolean), F=PFMISSION.fiche({type:type,quand:p.Quand,lieu:S(p.Lieu),por:por},J,type), c=F&&F.avant&&F.change; if(!c) return; var x={quand:dates[type],p:p,avant:F.avant,por:por};
   if(por.length&&F.avant.por.length&&(c.plus.length||c.moins.length)&&!(type==="Inhumation"&&R.some(function(r){ return r.id==="Cérémonie:gens"; }))) dit(type+":gens",type,"gens","Qui y va ?",[{de:"fiche",src:"Fiche imprimée",t:F.avant.por.join(", "),val:F.avant.por},{de:"plan",src:"Planning",t:por.join(", "),val:por}],x);
   if(c.lieu&&S(c.lieu.avant)&&S(p.Lieu)&&!memeLieu(c.lieu.avant,p.Lieu)&&!R.some(function(r){ return r.id===type+":lieu"; })) dit(type+":fiche-lieu",type,"lieu","Où est "+LE[type]+" ?",[{de:"fiche",src:"Fiche imprimée",t:S(c.lieu.avant),val:S(c.lieu.avant)},{de:"plan",src:"Planning",t:S(p.Lieu),val:S(p.Lieu)}],Object.assign({col:(lieuDe(info,type)||{}).col||""},x)); });
  /* ---------- AVA : un autre jour, une autre heure ; ou saisi là-bas et pas encore ici ---------- */
  var X=info._ava; if(X) [["meb","Mise en bière","meb"],["cer","Cérémonie","cer"],["cre","Crémation","cr"],["inh","Inhumation","in"]].forEach(function(t){ var a=X[t[0]], j=a&&jour(a[0]), type=t[1]; if(!j) return; var m=minutes(a[1]), aq=new Date(j); if(m!=null) aq.setHours(Math.floor(m/60),m%60);
   if(info._neuf){ if(ici(aq)&&!R.length) dit("ava:neuf",type,"ava","Dans AVA, pas encore ici",[],{quand:aq,geste:"dossier",etape:"defunt",mot:"Reprendre"}); return; }
   var T=P.filter(function(p){ return p.TypeInter===type&&dt(p.Quand); }), p=T[0], q=p&&dt(p.Quand); if(T.length!==1||p.Statut==="Fait"||!ici(q)&&!ici(aq)||R.some(function(r){ return r.type===type&&/^(quand|recueil)$/.test(r.champ); })) return;
   var h=m!=null&&(!avecH(q)||m!==minDe(q))?Math.floor(m/60)+"h"+z(m%60):"", K=[]; if(!memeJ(j,q)) K.push([t[2]+"D",dTxt(j)]); if(h&&(K.length||avecH(q))) K.push([t[2]+"H",h]); if(!K.length||K.every(function(k){ return PFAVACO.deja(X,k[0],k[1]); })) return;
   var dj=!memeJ(j,q), txt=function(d,s){ return dj?jTxt(d)+(s?"":", "+hTxt(minDe(d))):hTxt(minDe(d)); };
   dit(type+":ava",type,"quand",dj?"Quel jour est le bon ?":"Quelle heure est la bonne ?",[{de:"dossier",src:"Dossier",t:txt(q,!avecH(q)),val:q,sansH:!avecH(q)},{de:"ava",src:"AVA",t:txt(aq,m==null),val:aq,sansH:m==null}],{quand:ici(aq)&&(!ici(q)||aq<q)?aq:q,p:p,ava:{x:X,k:K}}); });
  R.forEach(function(r){ if(r.champ==="quand"||r.champ==="recueil") r.v.forEach(function(v){ maj(r.type,v); }); });
  return R; }

 window.PFCROISE={ecarts:ecarts,memeLieu:memeLieu,minutes:minutes,jour:jour,hTxt:hTxt,note:note,BON:BON,MARQUE:MARQUE,ARENVOYER:ARENVOYER,COL:COL};
})();
