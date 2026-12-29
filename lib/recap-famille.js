/* 16/12/2026 (l'agence) : « pas 20 mails différents » : UN récap par famille (Info de dossier › 💌 Récap pour la famille),
   et savoir partout si la famille l'a, s'il faut le renvoyer (une date a changé depuis l'envoi) et ce qui manque encore.
   La trace reste la ligne « Récap envoyé à la famille » du Journal dossiers ; son champ Motif garde l'empreinte des dates envoyées.
   k = les champs de l'Info de dossier sous leurs clés courtes (mebD, mebH, cer, cerL, cerD, cerH, type, crema, crD, crH, cim, inD, inH).
   Crémation : on dit à la famille d'arriver 40 minutes avant (une vraie demi-heure pour se recueillir, l'agence 16/12). */
(function(){
 "use strict";
 if(window.PFRECAP) return;
 var LIB="Récap envoyé à la famille", RAP="Rappel envoyé à la famille", AVANT=40;
 var T=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 var N=function(v){ return T(v).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,""); };
 function minutes(h){ var s=T(h).toLowerCase().replace(/\s/g,"").replace("h",":").replace(".",":"); if(!s) return null;
  if(/^\d{3,4}$/.test(s)) s=s.slice(0,-2)+":"+s.slice(-2); if(/^\d{1,2}$/.test(s)) s+=":00"; if(/:$/.test(s)) s+="00";
  var m=s.match(/^(\d{1,2}):(\d{2})$/); if(!m||+m[1]>23||+m[2]>59) return null; return +m[1]*60+ +m[2]; }
 function hTxt(x){ var h=Math.floor(x/60), m=x%60; return h+" h"+(m?" "+String(m).padStart(2,"0"):""); }
 /* l'heure d'arrivée de la famille au crématorium, « 13 h 20 » ; "" si l'heure de crémation manque */
 function arrivee(crH){ var x=minutes(crH); return x===null?"":hTxt(Math.max(0,x-AVANT)); }
 /* l'empreinte de ce que dit le récap : si elle change, le récap envoyé n'est plus juste */
 function sig(k){ k=k||{}; var H=function(h){ var x=minutes(h); return x===null?T(h):String(x); };
  /* tout ce que le récap écrit : repos et arrivée de la famille à la mise en bière compris (contrôle du 16/12 14 h 29) */
  var c=[k.type, k.repos, k.mebD,H(k.mebH), k.pf==="Oui"?"pf~"+H(k.famA):"", k.cer==="Oui"?[k.cerL,k.cerD,H(k.cerH)].join("~"):"", k.type==="Crémation"?[k.crema,k.crD,H(k.crH)].join("~")+(k.rec==="Non"?"~sansrecueil":""):"", k.type==="Inhumation"?[k.cim,k.inD,H(k.inH)].join("~"):""];   // 21/12 : « sans recueil » ajouté seulement s'il est dit (les récaps déjà envoyés gardent leur empreinte)
  var t=c.map(N).join("|"), h=5381; for(var i=0;i<t.length;i++) h=((h*33)^t.charCodeAt(i))>>>0;   // courte (champ Motif de 255 caractères)
  return h.toString(36); }
 /* ce qu'il manque pour que le récap soit complet (dans l'ordre du dossier) */
 function manque(k){ k=k||{}; var L=[];
  if(!T(k.type)) L.push("crémation ou inhumation");
  if(k.cer==="Oui"){ if(!T(k.cerD)) L.push("jour de la cérémonie"); if(!T(k.cerH)) L.push("heure de la cérémonie"); }
  if(k.type==="Crémation"){ if(!T(k.crema)) L.push("crématorium"); if(!T(k.crD)) L.push("jour de la crémation"); if(minutes(k.crH)===null) L.push("heure de la crémation"); if(k.rec!=="Oui"&&k.rec!=="Non") L.push("recueil de la famille oui ou non"); }
  if(k.type==="Inhumation"){ if(!T(k.cim)) L.push("cimetière"); if(!T(k.inD)) L.push("jour de l'inhumation"); }
  return L; }
 /* état du récap d'après les lignes du Journal : {t:"envoye"|"renvoyer"|"pas", rc} ; rc = la dernière ligne d'envoi */
 /* 29/12/2026 (l'agence : « que tu envoies le récap crématorium ou le récap complet, il faut que ce soit directement ajouté, que c'est fait ») :
    le récap crématorium (Motif « jour=JJ/MM/AAAA;h=minutes ») compte aussi, s'il dit le jour et l'heure d'aujourd'hui → {…, rap:1}.
    Un récap complet envoyé avant puis dépassé reste à renvoyer, sauf si seule la crémation a changé depuis et que le récap crématorium est parti après. */
 function rapBon(f,k){ var m=T(f.Motif), j=/(?:^|;)jour=([^;]*)/.exec(m), h=/(?:^|;)h=(\d+)/.exec(m); return !!j&&N(j[1])===N(k.crD)&&(!h||+h[1]===minutes(k.crH)); }
 function etat(lignes,k,trouver){ var e=etatComplet(lignes,k,trouver), rp=k&&k.type==="Crémation"?(lignes||[]).filter(function(f){ return f&&f.Libelle===RAP&&f.Quand&&/(^|;)jour=/.test(T(f.Motif))&&trouver(f); }).sort(function(a,b){ return Date.parse(b.Quand)-Date.parse(a.Quand); })[0]:null;
  if(!rp||e.t==="envoye") return e; var bon=rapBon(rp,k);
  if(!e.rc) return {t:bon?"envoye":"renvoyer",rc:rp,rap:1};
  var ch=(lignes||[]).filter(function(f){ return f&&/^Heure changée/.test(T(f.Libelle))&&!/annul/i.test(T(f.Etat))&&Date.parse(f.Quand)>Date.parse(e.rc.Quand)&&trouver(f); });
  return bon&&Date.parse(rp.Quand)>Date.parse(e.rc.Quand)&&ch.length&&ch.every(function(f){ return /(^|;)type=Crémation(;|$)/.test(T(f.Motif))&&Date.parse(f.Quand)<Date.parse(rp.Quand); })?{t:"envoye",rc:rp,rap:1}:e; }
 function etatComplet(lignes,k,trouver){ var L=(lignes||[]).filter(function(f){ return f&&f.Libelle===LIB&&f.Quand&&trouver(f); })
   .sort(function(a,b){ return Date.parse(b.Quand)-Date.parse(a.Quand); }), rc=L[0];
  if(!rc) return {t:"pas",rc:null};
  var m=T(rc.Motif), s=/^sig:/.test(m)?m.slice(4).split(";")[0]:"";
  /* 22/12 : la nouvelle heure confirmée par écrit après l'appel (lib/confirmation.js, Motif « sig=… ») : la famille est à jour */
  if(s&&k&&s!==sig(k)&&lignes.some(function(f){ return f&&/^(Mail|Lettre) à la famille : heure changée$/.test(T(f.Libelle))&&T(f.Motif).split(";").indexOf("sig="+sig(k))>=0&&Date.parse(f.Quand)>Date.parse(rc.Quand)&&trouver(f); })) s="";   // 21/12 : Motif « sig:…;mail=… »
  return {t:s&&k&&s!==sig(k)?"renvoyer":"envoye",rc:rc}; }
 /* la phrase courte, la même partout */
 function texte(e){ if(!e) return ""; if(e.t==="pas") return "Récap pas encore envoyé à la famille";
  var q=new Date(e.rc.Quand), z=function(n){ return String(n).padStart(2,"0"); }, p=T(e.rc.Par), quand=isNaN(q)?"":" le "+z(q.getDate())+"/"+z(q.getMonth()+1)+" à "+q.getHours()+" h "+z(q.getMinutes());
  return e.t==="renvoyer"?"À renvoyer : une date a changé depuis l'envoi"+quand:(e.rap?"Récap crématorium envoyé":"Récap envoyé")+quand+(p?" par "+PFEQUIPE.nom(p):""); }
 /* 21/12/2026 (l'agence) : à chaque crémation, Sarrebruck ET Saint-Avold, on note seulement s'il y a un recueil de la famille (Oui / Non).
    Jamais d'heure à taper : le recueil = 40 min avant la mise en flamme. Au Planning, la réponse est rangée dans Remarques :
    « 👪 Recueil famille » ou « 👪 Sans recueil » ; une ancienne ligne sans rien = avec recueil (comme avant). */
 var R_OUI="👪 Recueil famille", R_NON="👪 Sans recueil", R_RE=/\s*(?:·\s*)?👪\s*(?:Recueil famille|Sans recueil)\s*(?:·\s*)?/g;
 function recDe(rem){ var s=T(rem); return /👪\s*Sans recueil/i.test(s)?"Non":/👪\s*Recueil famille/i.test(s)?"Oui":""; }
 function recSans(rem){ return T(T(rem).replace(R_RE," · ")).replace(/^·\s*|\s*·$/g,"").replace(/\s*·\s*·\s*/g," · ").trim(); }
 function recRem(rem,v){ var b=recSans(rem), m=v==="Non"?R_NON:v==="Oui"?R_OUI:""; return [m,b].filter(Boolean).join(" · "); }
 /* l'heure du recueil d'un dossier (clés courtes de l'Info de dossier : type, crH, rec) : « 13 h 20 », ou "" (pas une crémation, « Non », pas d'heure) */
 function recueil(k){ k=k||{}; return k.type==="Crémation"&&k.rec!=="Non"?arrivee(k.crH):""; }
 window.PFRECAP={recueil:recueil,LIB:LIB,AVANT:AVANT,arrivee:arrivee,sig:sig,manque:manque,etat:etat,texte:texte,minutes:minutes,recDe:recDe,recSans:recSans,recRem:recRem,R_OUI:R_OUI,R_NON:R_NON};
})();
