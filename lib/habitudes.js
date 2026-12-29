/* 29/12/2026 (l'agence : « elle retient, elle apprend ») : LES CHOIX HABITUELS DE L'AGENCE.
   On touche une case vide : les trois choix qui reviennent le plus sont là, avant d'avoir tapé une lettre. Dès qu'on tape, ils passent devant.

   D'OÙ ÇA VIENT : les 150 derniers dossiers (liste « InfoDossier »), relus à chaque ouverture. RIEN N'EST STOCKÉ, ni liste, ni colonne, ni réglage :
     choisir autre chose la fois d'après, c'est déjà lui apprendre. L'orthographe montrée est la dernière écrite.
   CE QUI EST DEMANDÉ À MICROSOFT : des modèles, des lieux de cérémonie, des cimetières et des heures (COL). Jamais un nom, une adresse, une date, ni qui a rempli.
   UNE PROPOSITION, JAMAIS UNE RÉPONSE : rien ne se remplit sans un toucher. Hors connexion ou en panne : aucune proposition, la case marche comme avant.
   LA RÈGLE : à partir de 2 fois, trois au plus ; un dossier récent compte plus qu'un ancien ; d'abord ce qui va avec la réponse d'avant
     (le capiton de CE cercueil, l'heure de CETTE église, le cimetière après CETTE église), puis l'habitude générale.
   Les cases portent les noms de l'Info de dossier.
   PFHAB.charger({G, jeton, demo}) → promesse · PFHAB.depuis(lignes) quand la page a déjà lu les dossiers · PFHAB.trois(case, saisie) → [{v, n}] · PFHAB.tous(case, saisie) → tout ce qui a déjà servi, l'habitude d'abord
   PFHAB.cle(case, texte) : deux écritures du même lieu ont la même clé (« Saint Rémi, Forbach » = « église Saint-Remi · Forbach »).
   Contrôle : node controle/habitudes.js */
(function(){ if(window.PFHAB) return;
 /* case → [colonne, réponse d'avant qui compte] */
 var CH={cerc:["Cercueil"],cap:["Capiton","cerc"],emb:["Embleme"],mebH:["MEBHeure"],cerL:["CeremonieLieu"],cerH:["CeremonieA","cerL"],crema:["Crema"],crH:["CremaA","crema"],cim:["Cimetiere","cerL"]},
     COL=Object.keys(CH).map(function(k){ return CH[k][0]; }), NB=150, L=[], P=null, VU=null;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 function mots(t){ return S(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/œ/g,"oe").replace(/[^a-z0-9]+/g," ").trim(); }
 var VIDE={eglise:1,cimetiere:1,communal:1,municipal:1,de:1,du:1,des:1,la:1,le:1,les:1,l:1,d:1,a:1,au:1,aux:1,et:1};
 function article(k,v){ var A=window.PFART, X={cerc:"CERC",cap:"CAP",emb:"EMB"}[k]; return A&&X&&A.trouve&&A.trouve(A[X],v)||S(v); }
 function heure(v){ var m=S(v).toLowerCase().replace(/\s/g,"").match(/^(\d{1,2})(?:h|:)?(\d{2})?$/); return m&&+m[1]<24&&+(m[2]||0)<60?+m[1]+"h"+(m[2]||"00"):""; }
 function cle(k,v){ if(/H$/.test(k)) return heure(v); if(k==="cerc"||k==="cap"||k==="emb") return mots(article(k,v));
  return (" "+mots(v)+" ").replace(/ les (saint )?[a-z]+(?= )/g,"").replace(/ st (?=[a-z])/g," saint ").replace(/ ste (?=[a-z])/g," sainte ").trim().split(" ").filter(function(x){ return x&&!VIDE[x]; }).sort().join(" "); }
 var RIEN=/^(non|aucune?|sans|-|—|\?)$/i;
 /* {clé: {q, v: dernière écriture, n: fois, w: poids}} ; pere = la réponse d'avant, déjà en clé, ou "" */
 function compter(k,pere){ var c=CH[k], M={}; L.forEach(function(f,i){ var v=S(f[c[0]]); if(!v||RIEN.test(v)) return; if(pere&&cle(c[1],f[CH[c[1]][0]])!==pere) return;
   var q=cle(k,v); if(!q) return; var x=M[q]||(M[q]={q:q,v:/H$/.test(k)?q:article(k,v),n:0,w:0}); x.n++; x.w+=Math.pow(.5,i/60); }); return Object.keys(M).map(function(q){ return M[q]; }).sort(function(a,b){ return b.w-a.w; }); }
 function tous(k,s){ var c=CH[k]; if(!c||!L.length) return []; var p=c[1]&&s&&S(s[c[1]])?cle(c[1],s[c[1]]):"", R=p?compter(k,p).filter(function(x){ return x.n>1; }):[];
  compter(k,"").forEach(function(x){ if(!R.some(function(y){ return y.q===x.q; })) R.push(x); }); return R; }
 function trois(k,s){ return tous(k,s).filter(function(x){ return x.n>1; }).slice(0,3); }
 /* en exemples : des dossiers inventés, sans personne dedans */
 function exemples(){ var E=[["Tallys","Jasmin champagne","CR 296 · Croix fine avec Christ","9h00","église Saint-Jean-Bosco · Behren-lès-Forbach","14h30","","","Behren-lès-Forbach"],
   ["Tallys","Jasmin champagne","CR 296 · Croix fine avec Christ","14h00","église Saint-Remi · Forbach","10h00","","","Forbach"],["Palma","Prairie","EM196 · Emblème Rose","8h30","","","Sarrebruck","10h00",""],
   ["Palma","Prairie","Aucun","9h00","Salle de cérémonie · Behren-lès-Forbach","10h00","Saint-Avold","14h00",""],["Télenka","Edelweiss","CRZ 105 · Croix avec Christ ZAMAK","9h00","église Saint-Remi · Forbach","10h00","","","Forbach"],
   ["Tallys","Jasmin champagne","CR 296 · Croix fine avec Christ","14h00","église Saint-Jean-Bosco · Behren-lès-Forbach","14h30","Saint-Avold","14h00",""],["Télenka","Edelweiss","CRZ 105 · Croix avec Christ ZAMAK","8h30","Salle de cérémonie · Behren-lès-Forbach","10h00","Sarrebruck","10h00",""]];
  return E.concat(E).map(function(x){ var f={}; COL.forEach(function(c,i){ f[c]=x[i]; }); return f; }); }
 /* la page a déjà lu les dossiers : rien de plus à demander ; seules les colonnes ci-dessus sont gardées */
 function depuis(T){ if(!T||T===VU) return; VU=T; P=Promise.resolve(true); L=T.slice().sort(function(a,b){ return b.id-a.id; }).slice(0,NB).map(function(x){ var f=x.fields||{}, r={}; COL.forEach(function(c){ if(f[c]) r[c]=f[c]; }); return r; }); }
 function charger(o){ if(P) return P; o=o||{};
  P=(async function(){ if(o.demo){ L=exemples(); return true; }
   try{ var t=await o.jeton(["Sites.Read.All"]), u=o.G+"InfoDossier/items?$expand=fields($select="+COL.join(",")+")&$top=999", T=[];
    while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("Microsoft "+r.status); var j=await r.json(); T=T.concat(j.value||[]); u=j["@odata.nextLink"]; }
    depuis(T); return true; }
   catch(e){ console.warn("habitudes",e); P=null; return false; } })(); return P; }
 window.PFHAB={charger:charger,depuis:depuis,trois:trois,tous:tous,cle:cle,mots:mots,COL:COL,poser:function(x){ L=x; P=Promise.resolve(true); }};
})();
