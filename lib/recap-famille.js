/* 16/12/2026 (Nathan) : « pas 20 mails différents » : UN récap par famille (Info de dossier › 💌 Récap pour la famille),
   et savoir partout si la famille l'a, s'il faut le renvoyer (une date a changé depuis l'envoi) et ce qui manque encore.
   La trace reste la ligne « Récap envoyé à la famille » du Journal dossiers ; son champ Motif garde l'empreinte des dates envoyées.
   k = les champs de l'Info de dossier sous leurs clés courtes (mebD, mebH, cer, cerL, cerD, cerH, type, crema, crD, crH, cim, inD, inH).
   Crémation : on dit à la famille d'arriver 40 minutes avant (une vraie demi-heure pour se recueillir, Nathan 16/12). */
(function(){
 "use strict";
 if(window.PFRECAP) return;
 var LIB="Récap envoyé à la famille", AVANT=40;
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
  var c=[k.type, k.repos, k.mebD,H(k.mebH), k.pf==="Oui"?"pf~"+H(k.famA):"", k.cer==="Oui"?[k.cerL,k.cerD,H(k.cerH)].join("~"):"", k.type==="Crémation"?[k.crema,k.crD,H(k.crH)].join("~"):"", k.type==="Inhumation"?[k.cim,k.inD,H(k.inH)].join("~"):""];
  var t=c.map(N).join("|"), h=5381; for(var i=0;i<t.length;i++) h=((h*33)^t.charCodeAt(i))>>>0;   // courte (champ Motif de 255 caractères)
  return h.toString(36); }
 /* ce qu'il manque pour que le récap soit complet (dans l'ordre du dossier) */
 function manque(k){ k=k||{}; var L=[];
  if(!T(k.type)) L.push("crémation ou inhumation");
  if(k.cer==="Oui"){ if(!T(k.cerD)) L.push("jour de la cérémonie"); if(!T(k.cerH)) L.push("heure de la cérémonie"); }
  if(k.type==="Crémation"){ if(!T(k.crema)) L.push("crématorium"); if(!T(k.crD)) L.push("jour de la crémation"); if(minutes(k.crH)===null) L.push("heure de la crémation"); }
  if(k.type==="Inhumation"){ if(!T(k.cim)) L.push("cimetière"); if(!T(k.inD)) L.push("jour de l'inhumation"); }
  return L; }
 /* état du récap d'après les lignes du Journal : {t:"envoye"|"renvoyer"|"pas", rc} ; rc = la dernière ligne d'envoi */
 function etat(lignes,k,trouver){ var L=(lignes||[]).filter(function(f){ return f&&f.Libelle===LIB&&f.Quand&&trouver(f); })
   .sort(function(a,b){ return Date.parse(b.Quand)-Date.parse(a.Quand); }), rc=L[0];
  if(!rc) return {t:"pas",rc:null};
  var m=T(rc.Motif), s=/^sig:/.test(m)?m.slice(4):"";
  return {t:s&&k&&s!==sig(k)?"renvoyer":"envoye",rc:rc}; }
 var QN={"Denis":"Denis LEROY","M. Burkhard":"Jean BURKHARD","Nathan":"Nathan PETERMANN","Fabienne":"Fabienne RUBY"};
 /* la phrase courte, la même partout */
 function texte(e){ if(!e) return ""; if(e.t==="pas") return "Récap pas encore envoyé à la famille";
  var q=new Date(e.rc.Quand), z=function(n){ return String(n).padStart(2,"0"); }, p=T(e.rc.Par), quand=isNaN(q)?"":" le "+z(q.getDate())+"/"+z(q.getMonth()+1)+" à "+q.getHours()+" h "+z(q.getMinutes());
  return e.t==="renvoyer"?"À renvoyer : une date a changé depuis l'envoi"+quand:"Récap envoyé"+quand+(p?" par "+(QN[p]||p):""); }
 window.PFRECAP={LIB:LIB,AVANT:AVANT,arrivee:arrivee,sig:sig,manque:manque,etat:etat,texte:texte,minutes:minutes};
})();
