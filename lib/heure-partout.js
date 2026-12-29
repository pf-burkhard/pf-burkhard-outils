/* 21/12/2026 (l'agence, carte « 1 · Une heure partout ») : UNE heure par étape, la même partout.
   Avant : « Changer l'heure » au Planning n'écrivait que le Planning ; le récap et le rappel de la famille lisent l'Info de dossier,
   donc la famille pouvait recevoir l'ancienne heure, et réenregistrer l'Info remettait l'ancienne heure au Planning.
   Ici, trois choses :
   1) PFHEURE.apresPlanning(o) : une heure posée ou changée au Planning est recopiée dans l'Info de dossier du défunt
      (mise en bière, cérémonie, crémation, inhumation) ; un changement laisse une ligne « Heure changée : … » au Journal dossiers
      (Motif « type=…;avant=ISO;apres=ISO ») : le profil du défunt et « À faire aujourd'hui » de l'autre agence la montrent.
      Le récap de la famille passe tout seul en « À renvoyer » (sa signature est faite sur les dates de l'Info).
   2) PFHEURE.aRefaire(lignesJournal) : l'heure a changé APRÈS l'impression d'une fiche de mission → la fiche est à refaire.
   3) PFHEURE.cles / jj / hh / memeMinute : les petits outils communs (Info de dossier : « 22/12/2026 » et « 15h00 »).
   ?demo : rien n'est lu ni écrit. ?test : le Journal écrit « SUPPRIMER TEST … » (lib/journal.js). */
(function(){
 "use strict";
 if(window.PFHEURE) return;
 var LIB="Heure changée";
 /* type du Planning → [colonne date, colonne heure, clé date, clé heure] de l'Info de dossier */
 var CH={"Mise en bière":["MEBDate","MEBHeure","mebD","mebH"],"Cérémonie":["CeremonieLe","CeremonieA","cerD","cerH"],
   "Crémation":["CremaLe","CremaA","crD","crH"],"Inhumation":["InhumLe","InhumA","inD","inH"]};
 /* 24/12/2026 : le lieu changé au Planning suit aussi (une seule saisie) */
 var LIEU={"Mise en bière":"Repos","Cérémonie":"CeremonieLieu","Inhumation":"Cimetiere"};
 var JC=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."];
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 var pad=function(n){ return String(n).padStart(2,"0"); };
 /* le défunt, quel que soit l'ordre des mots, les accents ou le préfixe d'essai */
 function cle(n){ var t=S(n).replace(/^\s*(⚠️\s*)?SUPPRIMER\s*-?\s*TEST\s*[–-]?\s*/i,""); if(window.PFNOM&&window.PFNOM.cle) return window.PFNOM.cle(t);   // 21/12 lot béton : la clé commune (« née X », civilité)
   return t.normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/œ/gi,"oe")
   .toUpperCase().replace(/[^A-Z0-9]+/g," ").trim().split(" ").filter(Boolean).sort().join(" "); }
 function dt(v){ var x=v instanceof Date?v:new Date(v); return isNaN(x)?null:x; }
 function jj(v){ var x=dt(v); return x?pad(x.getDate())+"/"+pad(x.getMonth()+1)+"/"+x.getFullYear():""; }
 function hh(v){ var x=dt(v); return x?x.getHours()+"h"+pad(x.getMinutes()):""; }
 function memeMinute(a,b){ var x=dt(a), y=dt(b); return !!x&&!!y&&Math.floor(x.getTime()/6e4)===Math.floor(y.getTime()/6e4); }
 /* « 14h30 », « 14:30 », « 14 h » → minutes ; "" → null */
 function minutes(h){ var s=S(h).toLowerCase().replace(/\s/g,"").replace("h",":").replace(".",":"); if(!s) return null;
  if(/^\d{3,4}$/.test(s)) s=s.slice(0,-2)+":"+s.slice(-2); if(/^\d{1,2}$/.test(s)) s+=":00"; if(/:$/.test(s)) s+="00";
  var m=s.match(/^(\d{1,2}):(\d{2})$/); return m?+m[1]*60+ +m[2]:null; }
 function hTxt(v){ var x=dt(v); return x?x.getHours()+" h"+(x.getMinutes()?" "+pad(x.getMinutes()):""):""; }
 function jTxt(v){ var x=dt(v); return x?JC[x.getDay()]+" "+pad(x.getDate())+"/"+pad(x.getMonth()+1):""; }
 /* « crémation : mar. 22/12 14 h → 15 h » (le jour deux fois s'il a changé) */
 function txt(c){ var t=S(c.type).toLowerCase(); if(!c.avant) return t+" : "+jTxt(c.apres)+" "+hTxt(c.apres);
  return t+" : "+(jj(c.avant)===jj(c.apres)?jTxt(c.apres)+" "+hTxt(c.avant)+" → "+hTxt(c.apres):jTxt(c.avant)+" "+hTxt(c.avant)+" → "+jTxt(c.apres)+" "+hTxt(c.apres)); }
 function motif(c){ return "type="+c.type+";avant="+(c.avant?dt(c.avant).toISOString():"")+";apres="+dt(c.apres).toISOString(); }
 /* une ligne du Journal → {type, avant, apres, par, quand, nom} ; null si ce n'est pas un changement d'heure */
 function lire(f){ if(!f||S(f.Libelle).indexOf(LIB)!==0||/annul/i.test(S(f.Etat))) return null; var o={}; S(f.Motif).split(";").forEach(function(p){ var i=p.indexOf("="); if(i>0) o[p.slice(0,i)]=p.slice(i+1); });
  if(!o.type||!dt(o.apres)) return null; return {type:o.type,avant:o.avant&&dt(o.avant)?o.avant:"",apres:o.apres,par:S(f.Par),quand:f.Quand,nom:S(f.Title),id:f.id}; }
 /* 29/12/2026 (l'agence : « quand il y a quelque chose qui est modifié, qu'on puisse mettre un bouton Fait ») : « Fait » ferme CE changement, pour toute l'équipe.
    Une ligne au Journal (Etape HEURE, Motif « type=…;mod=<Quand du changement> ») : qui et quand restent dans le dossier. Un changement suivant a une autre heure
    d'écriture : il revient. « Annuler » passe la ligne en « Annulé » : le changement est de nouveau à régler. */
 var REGLE="Changement d'heure réglé";
 var sec=function(q){ return Math.floor(Date.parse(q)/1000); };
 function reglee(f,J){ var c=lire(f); if(!c) return null; return (J||[]).filter(function(x){ if(x.Etape!=="HEURE"||/annul/i.test(S(x.Etat))) return false; var m=S(x.Motif), t=/(?:^|;)type=([^;]*)/.exec(m), q=/(?:^|;)mod=([^;]*)/.exec(m); return !!t&&!!q&&t[1]===c.type&&sec(q[1])===sec(f.Quand); })[0]||null; }
 function regler(f){ var c=lire(f); return {nom:S(f.Title),dossierId:+f.DossierID||0,etape:"HEURE",etat:"Fait",libelle:REGLE,motif:"type="+c.type+";mod="+f.Quand}; }
 /* qui a encore l'ancienne heure, d'après le Journal du défunt : à dire AVANT de fermer. Un appel que personne n'a noté reste inconnu. */
 function aPrevenir(f,J){ var c=lire(f), q=Date.parse(f.Quand), R=[]; if(!c) return R;
  var der=function(ok){ return (J||[]).filter(function(x){ return !/annul/i.test(S(x.Etat)+S(x.Libelle))&&ok(x); }).map(function(x){ return Date.parse(x.Quand)||0; }).sort(function(a,b){ return a-b; }).pop()||0; }, vieux=function(ok){ var d=der(ok); return d>0&&d<q; };
  var jl=function(v){ var x=dt(v); return x?x.getFullYear()+"-"+pad(x.getMonth()+1)+"-"+pad(x.getDate()):"-"; };
  if(c.type==="Crémation"&&!/(^|;)page=demain-bon(;|$)/.test(S(f.Motif))&&vieux(function(x){ return x.Etape==="N2"; })) R.push("crématorium");
  if(c.type==="Inhumation"&&vieux(function(x){ return x.Etape==="N4"||/marbrier pr[ée]venu/i.test(S(x.Libelle)); })) R.push("marbrier");
  if(c.type==="Mise en bière"&&vieux(function(x){ return /^Obs[èe]ques : scell[ée]s pr[ée]vus/i.test(S(x.Libelle)); })) R.push("scellés");
  if(c.type==="Inhumation"&&vieux(function(x){ return /^E1[012]$/.test(S(x.Etape))||x.Etape==="MAI"&&/(^|;)\s*(dem|fait)=/.test(S(x.Motif)); })) R.push("mairie");
  if(vieux(function(x){ var m=/(?:^|;)jour=(\d{4}-\d\d-\d\d)/.exec(S(x.Motif)); return x.Etape==="PORT"&&!!m&&(m[1]===jl(c.avant)||m[1]===jl(c.apres)); })) R.push("porteurs");
  return R; }
 /* lignes du Journal d'UN défunt → le changement d'heure fait après la dernière fiche de mission imprimée, pour une mission à venir ; sinon null */
 function aRefaire(J,maintenant){ var now=maintenant||new Date(), fm=null, ch=null, j=new Date(now); j.setHours(0,0,0,0);
  (J||[]).forEach(function(f){ var q=Date.parse(f.Quand); if(isNaN(q)) return;
   if(f.Etape==="FM"){ if(!fm||q>fm) fm=q; return; }
   var c=lire(f), a=c&&dt(c.apres); if(a&&(a.getHours()||a.getMinutes()?a>now:a>=j)&&!reglee(f,J)&&(!ch||q>Date.parse(ch.quand))) ch=c; });
  if(!fm||!ch||Date.parse(ch.quand)<=fm) return null;
  return ch; }   /* 29/12/2026 : à venir = l'heure n'est pas passée, plus « le jour d'aujourd'hui » : une mise en bière de 9 h ne demandait qu'à minuit de se taire */

 async function toutLire(u,t){ var L=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("lecture "+r.status); var j=await r.json(); (j.value||[]).forEach(function(x){ L.push(x); }); u=j["@odata.nextLink"]; } return L; }
 function demo(){ try{ return /[?&]demo/.test(location.search)||sessionStorage.getItem("pfb_demo")==="1"; }catch(e){ return /[?&]demo/.test(location.search); } }

 /* Une heure posée ou changée au Planning → l'Info de dossier du défunt + le Journal.
    o = {nom, type, avant (ISO ou "" pour une nouvelle mission), apres (ISO), jeton: async (portées) => jeton, G (…/lists/),
         seulementSiVide (nouvelle mission : on ne remplit l'Info que si la case est vide), lieu ("" = pas changé), page}
    Ne lance jamais d'erreur : le Planning est déjà enregistré. → {info:bool, journal:bool, erreur?, f: la ligne du Journal (24/12 : « Annuler » la défait aussi)} */
 async function apresPlanning(o){ var R={info:false,journal:false}; var c=CH[o.type]; if(!c||!dt(o.apres)) return R;
  var change=!!o.avant&&!memeMinute(o.avant,o.apres);
  var lieu=LIEU[o.type]&&S(o.lieu);
  if(!change&&!o.seulementSiVide&&!lieu) return R;
  if(demo()) return R;
  var dosId=0;
  try{ var t=await o.jeton(["Sites.ReadWrite.All"]);
   var sel=["Title","DossierID",c[0],c[1]].concat(lieu?[LIEU[o.type]]:[]).concat(o.type==="Inhumation"?["CeremonieLe","CeremonieA"]:[]).join(",");
   var L=(await toutLire(o.G+"InfoDossier/items?$expand=fields($select="+sel+")&$top=999",t)).filter(function(v){ return cle(v.fields&&v.fields.Title)===cle(o.nom); }).sort(function(a,b){ return b.id-a.id; });
   var it=L[0];
   if(it){ var f=it.fields||{}, nd=jj(o.apres), nh=hh(o.apres), ad=S(f[c[0]]), ah=S(f[c[1]]); dosId=+f.DossierID||0;
    var pareil=ad===nd&&minutes(ah)===minutes(nh);
    /* inhumation « à la suite » de la cérémonie (heure vide dans l'Info, cérémonie + 1 h au Planning) : rien à changer */
    if(!pareil&&o.type==="Inhumation"&&!ah&&ad===nd&&S(f.CeremonieLe)===nd&&minutes(f.CeremonieA)!==null&&minutes(f.CeremonieA)+60===minutes(nh)) pareil=true;
    var vide=!ad;
    var ch={}; if(!pareil&&(change||o.seulementSiVide&&vide)){ ch[c[0]]=nd; ch[c[1]]=nh; }
    if(lieu&&S(f[LIEU[o.type]])!==lieu) ch[LIEU[o.type]]=lieu;
    if(Object.keys(ch).length){
     var r=await fetch(o.G+"InfoDossier/items/"+it.id+"/fields",{method:"PATCH",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(ch)});
     if(!r.ok) throw new Error("Info de dossier "+r.status); R.info=true;
     /* 26/12 : un lieu changé laisse aussi une trace, pour prévenir ceux qui ont l'ancien (lib/correction.js) */
     if(lieu&&ch[LIEU[o.type]]&&window.PFCORR) await PFCORR.tracer({nom:o.nom,dossierId:dosId},[{champ:PFCORR.COL[LIEU[o.type]],avant:f[LIEU[o.type]],apres:lieu}],{jeton:o.jeton}); } }
  }catch(e){ console.warn("heure partout : Info de dossier",e); R.erreur=String(e&&e.message||e); }
  if(change&&window.PFJOURNAL){ var x={type:o.type,avant:o.avant,apres:o.apres};
   try{ var rj=await PFJOURNAL.noter({nom:o.nom,dossierId:dosId,etape:"N0",etat:"Info",libelle:LIB+" : "+txt(x),motif:motif(x)+(o.page?";page="+o.page:"")},{jeton:o.jeton}); R.journal=!!(rj&&rj.ok); R.attente=!!(rj&&rj.attente); R.f=rj&&rj.f||null; }   // 21/12 lot béton : gardée sur le poste ≠ écrite
   catch(e){ console.warn("heure partout : Journal",e); } }
  return R; }

 window.PFHEURE={LIB:LIB,CH:CH,LIEU:LIEU,cle:cle,jj:jj,hh:hh,minutes:minutes,memeMinute:memeMinute,txt:txt,motif:motif,lire:lire,reglee:reglee,regler:regler,aPrevenir:aPrevenir,aRefaire:aRefaire,apresPlanning:apresPlanning};
})();
