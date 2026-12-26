/* 23/12/2026 (l'agence : une famille qui attend une gravure ou un médaillon reçoit des nouvelles avant de devoir nous appeler ;
   carte « Petit plus du jour, go essai ») : QUI attend des nouvelles, et quel message. RIEN ne part sans un clic.
     commandé          → n° 1 / n° 2 : proposé juste après l'envoi du bon (commander.html) ou le passage « Chez DT » (suivi/)
     1 mois sans rien  → n° 3 : on relance le fournisseur, puis le mail à la famille s'ouvre dans la foulée
     2 mois et plus    → on relance, on APPELLE, puis le n° 4 confirme l'appel par écrit
   « 1 mois » se compte depuis la dernière nouvelle notée au Journal (sinon depuis la commande). Un dossier commandé avant le DÉBUT et jamais
   prévenu : le téléphone d'abord, même avant 2 mois.
   Où ça se voit : « Le petit plus du jour » (lib/petit-plus.js), en tête, une seule chose par jour et par agence ; et après une relance faite
   depuis Suivis ou À faire. Jamais une ligne de plus dans « À faire aujourd'hui », aucun total, aucun retard affiché.
   Jamais : un devis pas validé ou une remarque « en attente » (c'est nous qui attendons la famille), une famille qui ne veut plus de nouvelles
   (Journal, Motif « nouvelles=non » : elle est quand même prévenue quand c'est fini), une ligne sans date de commande.
   Traces au Journal (Etape MAIL) : « Mail à la famille : nouvelles de la gravure »… (libellés de lib/confirmation.js).
   PFNOUV.etat({nom, t:"g"|"m", depuis, jou, maintenant}) → null | {type, tel, relance}
   PFNOUV.lignes({gravures, medaillons, jou, test, maintenant}) → les familles à qui donner des nouvelles (simple calcul, testable)
   PFNOUV.ecrire(x, o) · PFNOUV.commande(nom, t, o, fin) · PFNOUV.apresRelance(l, res, o) ; o = {demo, test, jeton(portées), qui, fin()} */
(function(){
 "use strict";
 if(window.PFNOUV) return;
 var DEBUT=new Date(2026,11,23), MOIS1=30*864e5, MOIS2=60*864e5, JOU="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/"+encodeURIComponent("Journal dossiers")+"/items";
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 var cle=function(n){ return PFMAILSFAM.cle(n); }, annule=function(f){ return /annul/i.test(S(f.Etat)); };
 var date=function(v){ if(v instanceof Date) return v; if(typeof v==="number"&&v>4e4) return new Date(1899,11,30+Math.floor(v)); var m=/^(\d\d?)\/(\d\d?)\/(\d{4})/.exec(S(v)); return m?new Date(+m[3],m[2]-1,+m[1]):null; };
 var SUJ={g:["gravure commandée","nouvelles de la gravure"],m:["médaillon commandé","nouvelles du médaillon"]}, REL={g:"JS Gravure · gravure",m:"DT Céramic · médaillon"};

 function etat(a){ var now=+(a.maintenant||new Date()), k=cle(a.nom), J=(a.jou||[]).filter(function(f){ return cle(f.Title)===k&&!annule(f); }), dep=date(a.depuis);
  if(!dep||J.some(function(f){ return PFMAILSFAM.motif(f.Motif,"nouvelles")==="non"; })) return null;
  /* une nouvelle d'une commande plus ancienne ne compte pas */
  var der=J.filter(function(f){ return SUJ[a.t].indexOf(PFCONFIRME.sujet(f.Libelle))>=0; }).map(function(f){ return Date.parse(f.Quand); }).filter(function(q){ return q>=+dep; }).sort(function(x,y){ return y-x; })[0]||0, base=new Date(der||+dep).setHours(0,0,0,0);
  if(now-base<MOIS1) return null;
  var tel=now-dep>=MOIS2||(!der&&+dep<+DEBUT);
  return {type:a.t+(tel?"long":"att"),tel:tel,relance:J.some(function(f){ var m=S(f.Motif); return f.Etape==="REL"&&(m===REL[a.t]||m.indexOf(REL[a.t]+" · ")===0)&&Date.parse(f.Quand)>=base; })}; }

 function lignes(a){ var out=[];
  [["g",a.gravures,/chez js/i,"commandée le"],["m",a.medaillons,/chez dt/i,"envoyé"]].forEach(function(q){ var R=q[1]; if(!R||!R.values) return; var h=R.values[0].map(function(x){ return S(x).toLowerCase(); }), c=function(p){ return h.findIndex(function(x){ return x.indexOf(p)===0; }); };
   R.values.slice(1).forEach(function(v,i){ var g=function(p){ var n=c(p); return n<0?"":v[n]; }, brut=S(g("défunt")), obs=S(g("observation"));
    if(!brut||/SUPPRIMER/i.test(brut)!==!!a.test||S(g("clôturé le"))||/termin/i.test(S(g("statut")))||!q[2].test(S(g("étape")))||PFGESTE.devis(obs)||/en attente/i.test(obs)) return;
    var nom=PFAPPELS.prenomNom(brut), d=date(g(q[3])), e=etat({nom:nom,t:q[0],depuis:d,jou:a.jou,maintenant:a.maintenant}); if(!e) return;
    out.push(Object.assign(e,{t:q[0],i:i,brut:brut,nom:nom,etape:S(g("étape")),depuis:d,cim:S(g("cimetière")),charge:S(g("chargé")),obs:obs})); }); });
  return out; }

 /* le Journal : les nouvelles déjà données, les relances, « plus de nouvelles » */
 async function journal(o){ if(o.demo) return exemples().concat(window.PFJOURNAL?PFJOURNAL.demoLignes():[],relDemo());
  var t=await o.jeton(["Sites.Read.All"]), R=await Promise.all(["MAIL","REL"].map(function(e){ return etape(t,e); })); return R[0].concat(R[1]); }
 async function etape(t,e){ var L=[], u=JOU+"?$expand=fields($select=Title,Etape,Libelle,Motif,Etat,Quand)&$filter="+encodeURIComponent("fields/Etape eq '"+e+"'")+"&$top=999";
  while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t,Prefer:"HonorNonIndexedQueriesWarningMayFailRandomly"},cache:"no-store"}); if(!r.ok) throw new Error("Journal "+r.status); r=await r.json(); (r.value||[]).forEach(function(x){ L.push(x.fields||{}); }); u=r["@odata.nextLink"]; }
  return L; }
 function relDemo(){ try{ return JSON.parse(sessionStorage.getItem("pfb_demo_rel")||"[]"); }catch(e){ return []; } }
 /* ?demo : noms inventés */
 function exemples(){ return [{Title:"Léon MODÈLE",Etape:"MAIL",Libelle:"Mail à la famille : gravure commandée",Motif:"mail=mme.modele@exemple.fr",Quand:new Date(Date.now()-33*864e5).toISOString()},{Title:"Henri EXEMPLE",Etape:"MAIL",Libelle:"Mail à la famille : gravure commandée",Motif:"mail=famille.exemple@exemple.fr",Quand:new Date(Date.now()-39*864e5).toISOString()}]; }

 function exemple(R){ var h=R.gravures.values[0], d=new Date(Date.now()-33*864e5), v={"défunt":"Léon MODÈLE","chargé":"Alix","étape":"●●○○  Chez JS Gravure","commandée le":PFCONFIRME.jma(d),"cimetière":"Morsbach","statut":"🟠 En attente"};
  R.gravures.values.push(h.map(function(x){ return v[S(x).toLowerCase()]||""; })); return R; }

 /* ---------- les gestes ---------- */
 var LIBNON="La famille ne veut plus de nouvelles";
 /* x = {nom, brut?, t, type, tel (à appeler), relance, cim} ; appele = on vient de l'avoir au téléphone */
 async function ecrire(x,o,appele){ var l=await PFMAILSFAM.contexte(x.brut||x.nom,{type:x.type,cimetiere:x.cim||""},o); l.relance=!!x.relance; l.tel=!!appele; l.ico=x.t==="g"?"🪦":"🖼️";
  PFCONFIRME.ouvrir(l,{demo:o.demo,test:o.test,jeton:o.jeton,qui:o.qui,noter:async function(c){
   await PFJOURNAL.noter({nom:l.nomDossier||l.defunt,etape:"MAIL",libelle:c.voie==="stop"?LIBNON:PFCONFIRME.libelle(x.type,c.voie),etat:"Fait",par:o.qui||"",motif:c.motif},{jeton:o.jeton}); if(o.fin) await o.fin(); }}); }
 /* 2 mois et plus : l'appel d'abord (même fenêtre que partout) ; sans réponse, la ligne revient toute seule */
 async function appeler(x,o){ var l=await PFMAILSFAM.contexte(x.brut||x.nom,{type:x.type,cimetiere:x.cim||""},o);
  PFPLUS.appel({k:"nouv|"+x.t+"|"+cle(x.nom),titre:(x.t==="g"?"Sa gravure":"Son médaillon")+" prend du temps : "+x.nom,qui:l.famille,tel:l.numero,repondu:function(){ ecrire(x,o,true); },autres:[{t:"Écrire sans appeler",ouvre:function(){ ecrire(x,o); }}],
   rate:async function(txt){ await PFJOURNAL.noter({nom:l.nomDossier||l.defunt,etape:"APPEL",etat:"Info",par:o.qui||"",libelle:"Appel à la famille : "+txt},{jeton:o.jeton}); if(o.rate) await o.rate(); }}); }
 var donner=function(x,o){ return x.tel?appeler(x,o):ecrire(x,o); };
 var cachee=function(x){ return !!(window.PFPLUS&&PFPLUS.cache("nouv|"+x.t+"|"+cle(x.nom))); };

 /* n° 1 et n° 2 : c'est commandé */
 async function commande(nom,t,o,fin){ var J=[]; try{ J=await journal(o); }catch(e){ console.warn("nouvelles",e); }
  if(J.some(function(f){ return cle(f.Title)===cle(nom)&&!annule(f)&&PFMAILSFAM.motif(f.Motif,"nouvelles")==="non"; })){ PFCONFIRME.toast("Cette famille ne veut plus de nouvelles"); if(fin) fin("non"); return; }
  return ecrire({nom:nom,t:t,type:t+"com",relance:false},Object.assign({},o,{fin:fin})); }
 /* une relance vient d'être notée (Suivis, À faire) : le même geste sert à la famille. l = la ligne de lib/relance.js */
 async function apresRelance(l,res,o){ if((l.t!=="g"&&l.t!=="m")||!res||!(res.rel||res.test)||!window.PFPLUS) return;
  var e; try{ e=etat({nom:l.nom,t:l.t,depuis:l.depuis,jou:await journal(o)}); }catch(x){ console.warn("nouvelles",x); return; }
  if(!e) return; e=Object.assign(e,{nom:l.nom,t:l.t,cim:l.cimetiere||"",relance:true}); if(cachee(e)||document.getElementById("pfpt")||document.getElementById("pfmf")) return;
  PFPLUS.question({sur:l.nom,titre:"On donne des nouvelles à la famille ?",choix:[{t:e.tel?"Appeler la famille":"Écrire à la famille",go:1,ouvre:function(){ donner(e,o); }},{t:"Pas maintenant",ouvre:function(){}}]}); }

 window.PFNOUV={exemple:exemple,etat:etat,lignes:lignes,journal:journal,donner:donner,ecrire:ecrire,commande:commande,apresRelance:apresRelance,cachee:cachee,DEBUT:DEBUT};
})();
