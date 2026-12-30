/* 21/12/2026 (l'agence : « une famille n'a pas été bien prévenue pour la crémation, ce n'est pas la première fois ») :
   « 💌 Familles à prévenir » sur l'accueil. Ce fichier ne dessine rien : il lit le Planning et le Journal des dossiers, et dit
   pour chaque crémation des 8 prochains jours si le récap est parti, et pour celles de demain si le 🔔 rappel est parti.
   Rien ne part d'ici : chaque ligne ouvre l'Info de dossier du défunt (#…&recap=1 ou &rappel=1), où l'équipe relit et clique.
   Traces lues (écrites par info-dossier) : Libelle « Récap envoyé à la famille » et « Rappel envoyé à la famille » (Motif « jour=JJ/MM/AAAA;… »). */
(function(){
 "use strict";
 if(window.PFPREVENIR) return;
 var G="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";
 var R_LIB="Récap envoyé à la famille", R2_LIB="Rappel envoyé à la famille", JOURS=8;
 /* 23/12 : dite de vive voix. PREV = « ✓ Prévenue » de la page du défunt (même ligne au Journal), RAP = le rappel de la veille. Annulé = « … (annulé) », donc pas lu. */
 var PREV="Obsèques : famille prévenue de la date", RAP="Rappel de la veille : famille prévenue";
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var N=function(v){ var t=S(v).replace(/^SUPPRIMER TEST\s+/i,""); if(window.PFNOM&&window.PFNOM.cle) return window.PFNOM.cle(t);   // 21/12 lot béton : la clé commune
   return t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,""); };
 var z=function(n){ return String(n).padStart(2,"0"); };
 var jma=function(d){ return z(d.getDate())+"/"+z(d.getMonth()+1)+"/"+d.getFullYear(); };
 var debut=function(d){ var x=new Date(d); x.setHours(0,0,0,0); return x; };
 async function tout(u,t){ var L=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("HTTP "+r.status); var j=await r.json(); (j.value||[]).forEach(function(x){ L.push(x.fields||{}); }); u=j["@odata.nextLink"]; } return L; }
 /* plan = lignes du Planning, jou = lignes du Journal (fields) → [{nom, quand (Date), lieu, demain, recap (bool), rappel (bool)}] */
 function calculer(plan,jou,test,maintenant){ var a=debut(maintenant||new Date()), fin=new Date(a.getTime()+JOURS*864e5), dem=new Date(a.getTime()+864e5);
  var vu={}, out=[];
  plan.filter(function(f){ var n=S(f.Title); return f.TypeInter==="Crémation"&&f.Statut!=="Annulé"&&f.Statut!=="Fait"&&(test?/SUPPRIMER/i.test(n):!/SUPPRIMER/i.test(n)); })
   .forEach(function(f){ var q=new Date(f.Quand); if(isNaN(q)||q<(maintenant||new Date())||q>=fin) return;   /* 21/12 : une crémation déjà passée (ex. 14 h, il est 15 h 45) ne demande plus de récap */ var k=N(f.Title); if(!k||vu[k]) return; vu[k]=1;
    var J=jou.filter(function(x){ return N(x.Title)===k; });
    /* 21/12/2026 (audit, lot béton) : un récap envoyé AVANT un changement d'heure ne compte plus : la famille a l'ancienne heure.
       « Heure changée » = la trace laissée par lib/heure-partout.js (Planning, Info de dossier, missions). */
    var tps=function(re){ return J.filter(function(x){ return re.test(S(x.Libelle)); }).map(function(x){ return Date.parse(x.Quand)||0; }).sort(function(u,v){ return u-v; }).pop()||0; };
    var rcT=tps(/^Récap envoyé à la famille$/), hcT=J.filter(function(x){ return /^Heure changée/.test(S(x.Libelle))&&!(window.PFHEURE&&PFHEURE.reglee(x,J)); }).map(function(x){ return Date.parse(x.Quand)||0; }).sort(function(u,v){ return u-v; }).pop()||0;   /* 29/12 : « Fait » sur ce changement = la famille le sait */
    if(rcT) rcT=Math.max(rcT,tps(/^(Mail|Lettre) à la famille : heure changée$/));   /* 22/12 : la nouvelle heure a été confirmée par écrit (lib/confirmation.js) */
    var pvT=tps(/^Obsèques : famille prévenue de la date$/); rcT=Math.max(rcT,pvT);
    /* 23/12 : un « 🔔 Rappel » parti pour CE jour-là dit déjà la date et l'heure : le récap n'est plus réclamé */
    J.forEach(function(x){ if((x.Libelle===R2_LIB||x.Libelle===RAP)&&S(x.Motif).split(";").indexOf("jour="+jma(q))>=0) rcT=Math.max(rcT,Date.parse(x.Quand)||0); });
    var recap=rcT>0&&rcT>=hcT, renvoyer=rcT>0&&hcT>rcT;
    var rappel=(pvT>0&&pvT>=hcT&&pvT>=debut(q).getTime()-864e5)||J.some(function(x){ return (x.Libelle===R2_LIB||x.Libelle===RAP)&&new RegExp("(^|;)jour="+jma(q).replace(/\//g,"\\/")+"(;|$)").test(S(x.Motif)); });
    out.push({nom:S(window.PFNOM?PFNOM.beau(f.Title):f.Title).replace(/^SUPPRIMER TEST\s+/i,""),titre:S(f.Title),quand:q,lieu:S(f.Lieu),demain:debut(q).getTime()===dem.getTime(),recap:recap,renvoyer:renvoyer,rappel:rappel}); });
  return out.sort(function(x,y){ return x.quand-y.quand; }); }
 /* 23/12 (l'agence : « je vois pas d'avancement ») : ce que l'équipe a fait aujourd'hui, d'après le Journal → [{nom, quoi}]. Jamais qui. */
 function faits(jou,test,maintenant){ var a=debut(maintenant||new Date()), vu={}, out=[];
  jou.forEach(function(f){ var n=S(f.Title), l=S(f.Libelle), q=new Date(f.Quand); if(S(f.Etat)!=="Fait"||isNaN(q)||q<a||/annul/i.test(l)||/^(PRISE|CONSEIL)$/.test(S(f.Etape))||(test?!/SUPPRIMER/i.test(n):/SUPPRIMER/i.test(n))) return;
   l=l.replace(/^Obsèques : /,"").replace(/ (faite?) le .*$/," $1").replace(/ par [^·]*$/,""); l=l.charAt(0).toUpperCase()+l.slice(1); var k=N(n)+"|"+l; if(!l||vu[k]) return; vu[k]=1; out.push({nom:n.replace(/^SUPPRIMER TEST\s+/i,""),quoi:l}); });
  return out; }
 /* ce qu'il reste à faire : récap pas parti (8 jours), ou rappel pas parti (crémation de demain) */
 function aFaire(L){ return L.filter(function(x){ return !x.recap||(x.demain&&!x.rappel); }); }
 /* les lignes « Familles à prévenir » (accueil et vue d'ensemble) ; suite = « ?demo », « ?test=… » ou rien */
 var JC=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."], MC=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
 function esc(x){ return String(x==null?"":x).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
 function h(q){ return q.getHours()+" h"+(q.getMinutes()?" "+z(q.getMinutes()):""); }
 function lignes(L,suite){ return aFaire(L).map(function(x){ var rap=x.recap&&x.demain&&!x.rappel, q=x.quand;
      var quand=(x.demain?"demain":JC[q.getDay()]+" "+q.getDate()+" "+MC[q.getMonth()])+" à "+h(q)+(x.lieu?" · "+(window.PFNOM?PFNOM.lieu(x.lieu):x.lieu):"");
      var lien="info-dossier/"+suite+"#defunt="+encodeURIComponent(x.nom)+(rap?"&rappel=1":"&recap=1");
      return '<div data-court="'+(rap?"Rappel de demain":x.renvoyer?"Récap à renvoyer":"Récap famille")+'" data-cle="'+esc((rap?"rappel:":"recap:")+x.nom+"|"+q.toISOString())+'" data-lim="'+q.toISOString()+'"'+(x.renvoyer?' data-auj':'')/* 30/12 : la famille a l'ancienne heure, on n'attend pas la veille */+'><i>'+(rap?"🔔":"💌")+'</i><div><b>'+esc(x.nom)+' : '+(rap?"rappel de demain à envoyer":x.renvoyer?"l'heure a changé, récap à renvoyer":"récap pas encore envoyé")+'</b><span>Crémation '+esc(quand)+'</span></div>'
        +'<div class="ac"><a class="pr" href="'+esc(lien)+'">'+(rap?"🔔 Envoyer le rappel":x.renvoyer?"Renvoyer le récap":"💌 Envoyer le récap")+'</a>'
        +'<button type="button"'+(x.renvoyer&&!rap?'':' data-fin data-direct data-nom="Famille déjà prévenue"')+' data-prev="'+esc(x.nom)+'" data-jour="'+jma(q)+'"'+(rap?' data-rap':'')+'>'+(x.renvoyer&&!rap?"Fait":"Famille déjà prévenue")+'</button></div></div>'; }).join(""); }
 async function lire(o){ o=o||{}; var t=await o.jeton(["Sites.Read.All"]);
  var plan=await tout(G+"Planning/items?$expand=fields($select=Title,TypeInter,Quand,Lieu,Statut)&$top=999",t);
  var jou=await tout(G+encodeURIComponent("Journal dossiers")+"/items?$expand=fields($select=Title,Libelle,Motif,Quand,Etat,Etape)&$top=999",t);
  window.PFFAITS=faits(jou,!!o.test,o.maintenant); if(window.PFJEU) PFJEU.ranger(true);
  return calculer(plan,jou,!!o.test,o.maintenant); }
 window.PFPREVENIR={lire:lire,calculer:calculer,aFaire:aFaire,lignes:lignes,faits:faits,R_LIB:R_LIB,R2_LIB:R2_LIB,PREV:PREV,RAP:RAP,jma:jma};
})();
