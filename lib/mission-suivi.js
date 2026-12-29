/* 24/12/2026 (l'agence : « que les fiches de mission soient faites une fois, que les porteurs soient attribués une fois, et qu'on puisse
   les modifier aussi, parce que des fois il y a des modifications ») : UNE mission = sa ligne du Planning (jour, heure, lieu, porteurs).
   La fiche imprimée et la déclaration à PRESTIM en sont tirées. Ici, le seul calcul qui dit ce qui a changé depuis :
     PFMISSION.trace(lignes)          → ce que disait le Planning quand la fiche est sortie (Journal, Etape FM, colonne Preuve)
     PFMISSION.fiche(ligne, J, nom)   → null (jamais sortie) | {quand, par, change, avant} ; change = null | {plus, moins, heure, lieu}
     PFMISSION.passee(quand)          → vrai si l'heure de la mission est passée : plus rien à refaire pour elle
     PFMISSION.prestim(o)             → {etat: "rien" | "afaire" | "ok" | "change", decl, plus, moins, heure, noms, base} pour un JOUR
     PFMISSION.jourPrestim(o)         → la même chose, pour de vrai (Planning)
     PFMISSION.phrase(change)         → « Alex → Luc · 14 h → 15 h »
   ligne = {type, quand, lieu, por:[…], suite:{type, quand, lieu}} ; J = lignes du Journal (d'un défunt pour fiche, toutes pour prestim).
   Les anciennes lignes du Journal n'ont pas de Preuve : pour elles, seule une heure changée se voit (lib/heure-partout.js), et les noms chez PRESTIM.
   Calcul seulement : rien n'est lu, rien n'est écrit, rien ne part. Aucun nom ici (dépôt public).
   PFMISSION.demo : en exemples (?demo), le même Planning suit d'une page à l'autre le temps de la visite (sessionStorage). */
(function(){
 "use strict";
 if(window.PFMISSION) return;
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 var norm=function(s){ return S(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase(); };
 var z=function(n){ return String(n).padStart(2,"0"); };
 var dt=function(v){ var x=v instanceof Date?v:new Date(v||NaN); return isNaN(x)?null:x; };
 var iso=function(d){ return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()); };
 var hTxt=function(d){ return d.getHours()+" h"+(d.getMinutes()?" "+z(d.getMinutes()):""); };
 var avecH=function(d){ return !!(d.getHours()||d.getMinutes()); };
 var JC=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."];
 var noms=function(v){ return (Array.isArray(v)?v:S(v).split(/[;,]/)).map(S).filter(Boolean); };
 var motif=function(m,k){ var r=S(m).split(";").map(function(x){ return x.split("="); }).find(function(x){ return S(x[0])===k; }); return r?S(r.slice(1).join("=")):""; };
 var recent=function(a,b){ return (Date.parse(b.Quand)||0)-(Date.parse(a.Quand)||0); };
 var sans=function(A,B){ var k=B.map(norm); return A.filter(function(n){ return k.indexOf(norm(n))<0; }); };
 var vif=function(f){ return !/annul/i.test(S(f.Etat)); };

 /* ---------- la fiche ---------- */
 function trace(L){ var T=[]; L.forEach(function(l){ var q=dt(l.quand); T.push([S(l.type),q?q.toISOString():"",S(l.lieu),noms(l.por).join(", ")]); if(l.suite){ var s=dt(l.suite.quand); T.push([S(l.suite.type),s?s.toISOString():"",S(l.suite.lieu),noms(l.por).join(", ")]); } });
  return JSON.stringify({fiche:T}); }
 function lireTrace(f){ try{ var o=JSON.parse(S(f.Preuve)); return Array.isArray(o.fiche)?o.fiche.map(function(t){ return {type:t[0],quand:t[1],lieu:t[2],por:noms(t[3])}; }):null; }catch(e){ return null; } }
 var pareil=function(a,b){ var x=dt(a), y=dt(b); return (!x&&!y)||(!!x&&!!y&&Math.floor(x/6e4)===Math.floor(y/6e4)); };
 /* 29/12/2026 (l'agence : « pourquoi refaire la fiche des porteurs imprimée ? ») : le même endroit ou la même personne écrits autrement ne changent rien pour les porteurs
    (« Behren » et « Chambre funéraire de Behren-lès-Forbach », « Alex » et « Alex EXEMPLE ») ; un hôpital, une église ou une autre commune restent un changement */
 var lieuCle=function(v){ return norm(v).replace(/œ/g,"oe").replace(/behren[\s-]+les[\s-]+forbach/g,"behren").replace(/chambre funeraire|crematorium|cimetiere|communal/g," ").replace(/[^a-z0-9]+/g," ").split(" ").filter(function(m){ return m&&!/^(de|du|des|d|la|le|les|l|a|au)$/.test(m); }).sort().join(" "); };
 var memeLieu=function(a,b){ return norm(a)===norm(b)||!!lieuCle(a)&&lieuCle(a)===lieuCle(b); };
 var memeNom=function(a,b){ a=norm(a); b=norm(b); return a===b||a.indexOf(b+" ")===0||b.indexOf(a+" ")===0; };
 var sansP=function(A,B){ return A.filter(function(n){ return !B.some(function(m){ return memeNom(n,m); }); }); };
 /* une mission dont l'heure est passée (sans heure : le jour) : sa fiche ne se refait plus */
 function passee(q,now){ q=dt(q); now=now||new Date(); if(!q) return false; return avecH(q)?q<=now:iso(q)<iso(now); }
 function ecart(av,l,qui){ var c={plus:qui?sansP(l.por||[],av.por):[],moins:qui?sansP(av.por,l.por||[]):[],heure:null,lieu:null};
  if(!pareil(av.quand,l.quand)) c.heure={avant:av.quand,apres:l.quand}; if(!memeLieu(av.lieu,l.lieu)) c.lieu={avant:av.lieu,apres:S(l.lieu)};
  return c.plus.length||c.moins.length||c.heure||c.lieu?c:null; }
 function fiche(l,J,nom){ var q=dt(l.quand), lim=q?+q-15*864e5:0, k=norm(nom);
  var L=(J||[]).filter(function(f){ return vif(f)&&(f.Etape==="FM"||/fiche de mission/i.test(S(f.Libelle)))&&(!f.Quand||Date.parse(f.Quand)>=lim); }).sort(recent);
  /* avec sa trace, la fiche dit de quelles missions elle parle (une demi-feuille réimprimée seule ne dit rien de l'autre moitié) ; sans, son nom suffit */
  var a=null, t=null; for(var i=0;i<L.length&&!a;i++){ var T=lireTrace(L[i]);
   if(!T){ if(norm(L[i].Motif)===k||(k==="mise en biere"&&/^fiche de mise en biere/.test(norm(L[i].Libelle)))) a=L[i]; }
   else { t=T.find(function(x){ return x.type===l.type; }); if(t){ a=L[i]; t.suite=l.suite&&T.find(function(x){ return x.type===l.suite.type; }); } } }
  /* 29/12/2026 : l'heure de l'inhumation ne s'écrit plus sur la feuille de la cérémonie (« au cimetière de X par … ») : seule, elle ne fait rien refaire */
  var duCim=function(c){ if(c&&c.heure){ var x=dt(c.heure.avant), y=dt(c.heure.apres); if(x&&y&&iso(x)===iso(y)) c.heure=null; } return c&&(c.plus.length||c.moins.length||c.heure||c.lieu)?c:null; };
  if(!a) return null; var R={quand:a.Quand,par:S(a.Par),change:null,avant:null};
  if(t){ R.avant=t; R.change=ecart(t,l,true); if(l.type==="Inhumation"&&lireTrace(a).some(function(x){ return x.type==="Cérémonie"; })) R.change=duCim(R.change);
   if(t.suite&&l.suite){ var s=ecart(t.suite,l.suite,false); if(l.suite.type==="Inhumation") s=duCim(s); if(s){ R.change=R.change||{plus:[],moins:[],heure:null,lieu:null}; s.type=l.suite.type; R.change.suite=s; } } }
  else if(window.PFHEURE){ var H=(J||[]).map(PFHEURE.lire).filter(function(c){ return c&&c.type===l.type&&Date.parse(c.quand)>Date.parse(a.Quand); }).sort(function(x,y){ return Date.parse(x.quand)-Date.parse(y.quand); });
   if(H.length&&H[0].avant&&!pareil(H[0].avant,l.quand)) R.change={plus:[],moins:[],heure:{avant:H[0].avant,apres:l.quand},lieu:null}; }
  return R; }

 /* 29/12/2026 18 h 44 (l'agence : « le but, c'est pas qu'on réimprime ; ça a été modifié à la main, on va pas imprimer inutilement ») : le jour, l'heure ou le lieu
    a changé depuis l'impression → l'appli dit seulement quoi écrire au stylo. Celui qui a fait le changement n'a rien à confirmer ; les porteurs, qui changent
    le jour même et se cochent à la fin, ne demandent rien ; mission faite ou passée : rien.
    stylo(change) → « 11 h 30 », « vendredi 8 janvier, 10 h », « Hôpital … » ou "" ·
    auStylo(P, J, cle, moi) : P = [{id, l:ligne, nom, k:clé du défunt}], J = tout le Journal, cle = la clé d'un nom → [{id, k, type, dit}] */
 function stylo(c){ if(!c) return ""; var h=c.heure, x=h&&dt(h.avant), y=h&&dt(h.apres), t=!y?"":x&&iso(x)===iso(y)?(avecH(y)?hTxt(y):""):y.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})+(avecH(y)&&(!x||hTxt(x)!==hTxt(y))?", "+hTxt(y):""); return [t,c.lieu&&S(c.lieu.apres)].filter(Boolean).join(", "); }
 function auteur(L,type){ var f=(L||[]).filter(function(f){ return vif(f)&&/^(Heure|Lieu) changée?/.test(S(f.Libelle))&&motif(f.Motif,"type")===type; }).sort(recent)[0]; return f?norm(f.Par):""; }
 function auStylo(P,J,cle,moi){ var D={}, R=[]; (J||[]).forEach(function(f){ if(f.Etape==="FM"||/^(Heure|Lieu) changée?/.test(S(f.Libelle))){ var k=cle(f.Title); (D[k]=D[k]||[]).push(f); } });
  P.forEach(function(p){ if(!D[p.k]||passee(p.l.quand)) return; var f=fiche(p.l,D[p.k],p.nom), c=f&&f.change, d; d=stylo(c); if(!d||moi&&auteur(D[p.k],p.l.type)===norm(moi)) return; R.push({id:p.id,k:p.k,type:p.l.type,dit:d}); });
  return R.filter(function(x){ return !/^(Inhumation|Crémation)$/.test(x.type)||!R.some(function(y){ return y.k===x.k&&y.type==="Cérémonie"; }); }); }   // la feuille de la cérémonie porte aussi la suite

 /* ---------- la déclaration à PRESTIM : par jour ---------- */
 /* le rendez-vous des porteurs : cérémonie 1 h avant, Sarrebruck 40 min avant la flamme (l'agence, 21/12), ou l'heure de départ d'un transfert quand elle est notée (29/12) */
 var rdv=function(f){ var q=dt(f.Quand), dep=window.PFCREMA&&PFCREMA.rdv(f); return dep|| new Date(+q-(f.TypeInter==="Cérémonie"?36e5:window.PFDEF&&PFDEF.estSarre(f)?24e5:0)); };
 function porteur(liste,n){ var k=norm(n), x=(liste||[]).find(function(x){ return [x[0],x[2]||x[0]+" "+x[1],x[0]+" "+x[1],x[1]].some(function(v){ return norm(v)===k; }); }); return x?S(x[2]||x[0]+" "+x[1]):""; }
 function taches(J,jour){ var M={}; (J||[]).filter(function(f){ return norm(f.Title).replace(/^supprimer test /,"")==="autre tache"&&motif(f.Motif,"jour")===jour; }).sort(function(a,b){ return -recent(a,b); }).forEach(function(f){ M[motif(f.Motif,"tache")]=noms(motif(f.Motif,"porteurs")); });
  return Object.keys(M).reduce(function(a,k){ return a.concat(M[k]); },[]); }
 function declaration(J,jour){ return (J||[]).filter(function(f){ return f.Etape==="PORT"&&vif(f)&&motif(f.Motif,"jour")===jour; }).sort(recent)[0]||null; }
 /* o = {jour:"AAAA-MM-JJ", plan: lignes du Planning (champs SharePoint), J, liste: [[Prénom, NOM, complet?]…] | null si illisible} */
 function prestim(){ return {etat:"rien",decl:null,plus:[],moins:[],heure:null,noms:[],base:""}; }   /* accueil et fiches : les changements à dire à PRESTIM, en essai, pas encore en service */
 /* 29/12/2026 : le Planning, lui, s'en sert (« Envoyer à PRESTIM » sur la mission). o.ajout(nom) → vrai si un nom écrit à la main se déclare aussi */
 function jourPrestim(o){
  var P=(o.plan||[]).filter(function(f){ var q=dt(f.Quand); return q&&f.Statut!=="Annulé"&&iso(q)===o.jour; }), N=[], brut=[], base="";
  var qui=function(f){ return window.PFDEF?PFDEF.qui(f):noms(f.PorteursNoms); }, met=function(n){ brut.push(n); var v=o.liste?porteur(o.liste,n)||(o.ajout&&o.ajout(n)?n:""):n; if(v&&N.map(norm).indexOf(norm(v))<0) N.push(v); return !!v; };
  P.forEach(function(f){ var ici=qui(f).map(met).some(Boolean), q=dt(f.Quand); if(ici&&avecH(q)){ var r=rdv(f), h=z(r.getHours())+":"+z(r.getMinutes()); if(!base||h<base) base=h; } });
  var T=taches(o.J,o.jour), d=declaration(o.J,o.jour), R={etat:N.length?"afaire":"rien",decl:null,plus:[],moins:[],heure:null,noms:N,base:base};
  if(!d) return R;
  var dit=noms(motif(d.Motif,"porteurs")).map(function(n){ return porteur(o.liste,n)||n; }), b=motif(d.Preuve,"base"); R.decl={quand:d.Quand,par:S(d.Par),noms:dit,base:b,heures:motif(d.Preuve,"heures")}; R.etat="ok";
  if(!dit.length&&!S(d.Preuve)) return R;   // déclaré à la main, sans les noms : on ne sait pas comparer
  R.plus=sans(N,dit); T.forEach(met); R.moins=sans(dit,N.concat(brut)); if(b&&base&&b!==base) R.heure={avant:b,apres:base};
  if(R.plus.length||R.moins.length||R.heure) R.etat="change"; return R; }

 /* ---------- les mots ---------- */
 function hj(a,b){ var x=dt(a), y=dt(b), j=!!x&&!!y&&iso(x)===iso(y), t=function(d){ return !d?"à fixer":(j?"":JC[d.getDay()]+" "+d.getDate()+" ")+(avecH(d)?hTxt(d):j?"heure à fixer":"").trim(); }; return S(t(x))+" → "+S(t(y)); }
 function gens(c){ return c.plus.length&&c.moins.length?c.moins.join(", ")+" → "+c.plus.join(", "):c.plus.length?c.plus.join(", ")+" en plus":c.moins.length?"sans "+c.moins.join(", "):""; }
 function phrase(c){ if(!c) return ""; var s=c.suite; return [gens(c),c.heure?hj(c.heure.avant,c.heure.apres):"",c.lieu?(c.lieu.avant||"lieu vide")+" → "+(c.lieu.apres||"lieu vide"):"",s?S(s.type).toLowerCase()+" "+[s.heure?hj(s.heure.avant,s.heure.apres):"",s.lieu?s.lieu.avant+" → "+s.lieu.apres:""].filter(Boolean).join(", "):""].filter(Boolean).join(" · "); }

 /* ---------- les exemples ---------- */
 /* PRESTIM ne connaît pas Camille : elle est de l'équipe, comme dans la vraie liste */
 var KD="pfb_demo_plan";
 var demo={porteurs:[["Alex","EXEMPLE"],["Sam","MODÈLE"],["Luc","DÉMO"],["Alix","ESSAI"],["Sacha","SPÉCIMEN"]],
  lire:function(){ try{ var o=JSON.parse(sessionStorage.getItem(KD)||"null"); return o&&Array.isArray(o.plan)&&o.plan.length?o:null; }catch(e){ return null; } },
  ecrire:function(plan,info){ try{ var o=demo.lire()||{}; sessionStorage.setItem(KD,JSON.stringify({plan:plan||o.plan,info:info||o.info||{}})); }catch(e){} }};
 window.PFMISSION={trace:trace,fiche:fiche,memeLieu:memeLieu,stylo:stylo,auStylo:auStylo,passee:passee,prestim:prestim,jourPrestim:jourPrestim,declare:declaration,phrase:phrase,gens:gens,sans:sans,motif:motif,iso:iso,demo:demo};
})();
