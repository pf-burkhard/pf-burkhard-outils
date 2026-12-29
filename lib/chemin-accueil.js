/* 24/12/2026 (l'agence : « la page d'accueil, qu'elle soit pas chargée ; qu'ils rentrent sur le dossier et qu'ensuite ils aient tout
   ce qu'ils ont à faire en étant guidés ») : L'ACCUEIL ET LE CHEMIN DISENT LA MÊME CHOSE.
   1. Un défunt qui a plusieurs choses à faire : « Faire › » ouvre sa page, où elles viennent une à la fois (lib/etapes.js).
      Toucher la ligne elle-même les montre toujours toutes, chacune avec son bouton : rien n'est retiré.
      Seulement si la plus pressée est dans son chemin, pour cette agence ; sinon (nom faux au crématorium, mail pas arrivé,
      « 🧰 Nouveau dossier » à prendre…) « Faire › » les déplie comme avant.
   2. Une réponse donnée dans le chemin (« Pas encore », « Pas concerné », « C'est déjà fait ») vaut aussi ici : la ligne s'en va,
      et revient au jour dit. Une ligne à plusieurs choses ne part que si chacune a sa réponse.
   3. À chacun ses choses : « 🛡️ Obsèques » s'en va de l'accueil de Forbach quand rien de ce qui manque n'est pour Forbach
      (les scellés, les porteurs, le bon du crématorium et la photo sont à Behren). Behren les voit toutes.
   Rien n'est lu en plus : le Journal et les Infos de dossier déjà lus par l'accueil, et la liste des dossiers du poste (lib/liste-gardee.js).
   Pas encore lu, ou pas lisible : aucune ligne ne disparaît.
     PFACCUEIL.lire(lignes du Journal) · .infos(lignes « InfoDossier »)      appelés par index.html
     PFACCUEIL.tait(ligne, boîte, nom) · .chemin(nom, lignes, leur rang)      appelés par lib/a-faire-jeu.js */
(function(){
 "use strict";
 if(window.PFACCUEIL) return;
 var Q=new URLSearchParams(location.search), DEMO=Q.has("demo"), TEST=Q.has("test"), REP={}, PAR={}, AG=null, avant="{}";
 var S=function(v){ return String(v==null?"":v).trim(); }, z=function(n){ return String(n).padStart(2,"0"); };
 var cle=function(n){ return S(n).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/^SUPPRIMER TEST\s+/,"").replace(/[^A-Z0-9]+/g," ").trim().split(" ").filter(Boolean).sort().join(" "); };
 var jour=function(v){ var d=new Date(v||""); return isNaN(d)?"":d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()); };
 var motif=function(m){ var o={}; S(m).split(";").forEach(function(x){ var i=x.indexOf("="); if(i>0) o[S(x.slice(0,i))]=S(x.slice(i+1)); }); return o; };
 var ici=function(n){ return TEST===/^SUPPRIMER TEST/i.test(S(n)); };   /* un essai ne se mélange jamais aux vrais dossiers */

 /* ---------- qui regarde, et quelle agence a reçu la famille (comme lib/chemin-dossier.js) ---------- */
 var agenceDe=function(p){ return p&&PFEQUIPE.est(p,"forbach")?"Forbach":"Behren"; };
 function moi(){ var p=""; try{ p=localStorage.getItem("pfb_par")||""; if(!p) return localStorage.getItem("pfb_agence")==="Forbach"?"Forbach":"Behren"; }catch(e){} return agenceDe(p); }
 function agence(n){ if(!AG){ AG={}; if(DEMO) AG={"DUPONT JEAN":"Forbach","MARIE MARTIN":"Forbach"};
   else (window.PFLISTE?PFLISTE.lire():[]).forEach(function(x){ var f=x.fields||{}, k=cle(f.Defunt); AG[k]=/^(Behren|Forbach)$/.test(f.Agence||"")?f.Agence:AG[k]||""; }); }
  var k=cle(n); return AG[k]||agenceDe(PAR[k]); }
 /* 28/12/2026 : un défunt absent de la liste du poste (poste neuf, dossier du jour) : on ne sait pas encore à qui il est, donc rien ne disparaît */
 function sue(n){ agence(n); var k=cle(n); return DEMO||TEST||k in AG||!!PAR[k]; }
 document.addEventListener("pfliste",function(){ AG=null; if(window.PFJEU) PFJEU.ranger(true); });   /* la liste arrive souvent après le Journal : on relit les agences */

 /* ---------- les réponses du chemin (Journal, Etape CONSEIL, « cs=…;rep=tard|non|fait|annule ») : la dernière compte ---------- */
 function lire(F){ var R={}; (F||[]).forEach(function(f){ if(f.Etape!=="CONSEIL"||!ici(f.Title)) return; var m=motif(f.Motif); if(!m.cs) return;
   var k=cle(f.Title), q=Date.parse(f.Quand)||0, o=R[k]||(R[k]={}); if(!o[m.cs]||q>=o[m.cs].q) o[m.cs]={rep:m.rep,jusqu:m.jusqu,q:q}; });
  REP=R; AG=null; var s=JSON.stringify(R); if(s!==avant){ avant=s; if(window.PFJEU) PFJEU.ranger(true); } }
 function infos(L){ var P={}; (L||[]).forEach(function(it){ var f=it.fields||{}; if(ici(f.Title)&&f.EnvoyePar) P[cle(f.Title)]=f.EnvoyePar; }); PAR=P; AG=null; }
 /* une réponse datée (« fiche du 26 ») ne vaut que pour ce jour-là : l'heure a bougé de jour, on redemande */
 /* 29/12/2026 : un délai légal reste à l'écran même après « Pas encore » (sansTard) */
 function repondu(n,re,j,sansTard){ var o=REP[cle(n)], now=new Date(); return !!o&&Object.keys(o).some(function(c){ if(!re.test(c)) return false; var d=(/\d{4}-\d\d-\d\d/.exec(c)||[""])[0], m=o[c];
   if(d&&j&&d!==j) return false; return m.rep==="tard"?!sansTard&&new Date(m.jusqu||0)>now:m.rep==="non"||m.rep==="fait"; }); }

 /* ---------- ce qu'une ligne de l'accueil demande dans le chemin : [[qui, clé de la réponse, jour]…]
    « F » = l'agence de la famille, « B » = Behren. null = cette ligne n'est pas dans le chemin. ---------- */
 var OBS={fam:["F",/^et:recap(:|$)/],mar:["F",/^et:marbrier$/],avi:["F",/^et:vitrine:/,1],bon:["B",/^(et:bon|crema)$/],lap:["B",/^et:laissez(:|$)/],scel:["B",/^et:(scelles|poses)(:|$)/],pho:["B",/^et:photo:/,1]};
 function veut(x,b){ var k=x.getAttribute("data-k")||"", c=x.dataset.cle||"", j=jour(x.dataset.lim), i=S((x.querySelector("i")||{}).textContent), a=x.querySelector(".ac a"), h=a&&a.getAttribute("href")||"";
  switch(b.id){
   case "fp": return i==="🔔"?[["F",/^et:rappel:/,j]]:[["F",/^et:recap(:|$)/]];
   case "fb": if(i==="📅") return /[#&]type=Mise(%20|\+)en/.test(h)?[["B",/^(et:fiche|fm):/,j]]:null;
    if(i!=="🕐"&&i!=="✏️") return null; var v=x.dataset.veut||""; return [].concat(/fiche/.test(v)?[["B",/^refaire:/]]:[],/recap/.test(v)?[["F",/^et:recap:/]]:[]);
   case "fbMai": return /^env:/.test(c)?[["B",/^et:accord$/]]:/^rel:/.test(c)?[["B",/^et:accord:recu$/]]:null;
   case "fbFam": return /^urne:/.test(k)?[["F",/^et:urne$/]]:!/^(app|eb):/.test(k)?null:i==="🪦"?[["F",/^et:gravure$/]]:i==="🖼️"?[["F",/^et:medaillon(:dt)?$/]]:i==="🪨"?[["F",/^et:tombe$/]]:null;
   case "fbObs":
    /* « qui l'a fait ? » : le chemin le demande jusqu'à 2 jours après */
    if(/^val:/.test(k)){ var L=S(x.dataset.etapes).split(",").filter(Boolean).map(function(e){ return e.split(":"); }), lim=new Date(); lim.setDate(lim.getDate()-2);
     return L.length&&L.every(function(e){ return e[0]&&e[1]>=jour(lim); })?L.map(function(e){ return ["B",new RegExp("^conf:"+e[0]+":"),e[1]]; }):null; }
    if(/^delai:/.test(k)) return [["F",/^delai:/,j]];   /* le délai légal (lib/regles.js) */
    if(/^obs:/.test(k)){ var M=[]; S(x.dataset.manque).split(",").filter(Boolean).forEach(function(e){ var p=e.split("."), o=OBS[p[0]];
      if(p.indexOf("i")>0) M.push(["F",/^et:infos:/]); if(p.indexOf("p")>0) M.push(["B",/^et:porteurs:/]); if(p.length<2) M.push(o?[o[0],o[1],o[2]?j:""]:["F",/^$/]); });
     return M.length?M:null; } }
  return null; }

 function mienne(n){ var m=moi(), f=agence(n); return function(d){ return (d[0]==="B"?"Behren":f)===m; }; }
 function tait(x,b,n){ if(!n||x.tagName!=="DIV") return false; var v=veut(x,b); if(!v||!v.length) return false;
  if(/^(obs|delai):/.test(x.getAttribute("data-k")||"")&&moi()==="Forbach"&&sue(n)&&!v.some(mienne(n))) return true;
  var loi=/^delai:/.test(x.getAttribute("data-k")||""); return v.every(function(d){ return repondu(n,d[1],d[2],loi); }); }

 /* l'adresse de son chemin, ou rien : « Faire › » garde alors son geste d'avant */
 function chemin(n,L,rang){ var m=mienne(n), X=L.map(function(x){ var v=veut(x,x._b); return {i:S((x.querySelector("i")||{}).textContent),r:rang(x,x._b),v:v,m:!!v&&v.some(m)}; });
  if(X.some(function(x){ return x.i==="🧰"; })) return "";
  var t=X.filter(function(x){ return !x.v||x.m; }).sort(function(a,b){ return a.r-b.r; })[0];   /* ce que fait l'autre agence ne compte pas */
  return t&&t.m?"dossier.html"+(DEMO?"?demo=1":TEST?"?test="+encodeURIComponent(Q.get("test")||"1"):"")+"#defunt="+encodeURIComponent(n):""; }

 /* ---------- ?demo : Paul MODÈLE et Simone SPÉCIMEN ont les mêmes obsèques à l'accueil que sur leur page (dossier.html) ---------- */
 function exemples(D){ var d=function(n,h,m){ var x=new Date(); x.setDate(x.getDate()+n); if(n&&!x.getDay()) x.setDate(x.getDate()+(n<0?-1:1)); x.setHours(h,m||0,0,0); return x; }, f=function(x){ return z(x.getDate())+"/"+z(x.getMonth()+1)+"/"+x.getFullYear(); }, n="Paul MODÈLE", l="salle de cérémonie · Behren-lès-Forbach";
  D.plan.forEach(function(p){ if(p.Title===n) p.Title="Simone SPÉCIMEN"; if(p.Title==="Anne EXEMPLE") p.Title="Odile SPÉCIMEN"; });
  D.info.push({Title:n,Notes:"Avant mise en bière : Non",Repos:"Behren",MEBDate:f(d(1,15)),MEBHeure:"15:00",PresenceFamille:"Oui",Ceremonie:"Oui",CeremonieLieu:l,CeremonieLe:f(d(2,9)),CeremonieA:"9:00",Obseques:"Crémation",Crema:"Sarrebruck",CremaLe:f(d(2,10,30)),CremaA:"10:30"});
  D.plan.push({Title:n,TypeInter:"Mise en bière",Quand:d(1,15).toISOString(),Lieu:"Behren",PorteursNoms:"Alex, Sam",Statut:"Prévu"},{Title:n,TypeInter:"Cérémonie",Quand:d(2,9).toISOString(),Lieu:l,PorteursNoms:"Alex, Sam",Statut:"Prévu"},{Title:n,TypeInter:"Crémation",Quand:d(2,10,30).toISOString(),Lieu:"Sarrebruck",Statut:"Prévu"});
  D.info.push({Title:"Agnès EXEMPLE",Deces:f(d(-12,9)),Obseques:"Inhumation",Cimetiere:"Behren-lès-Forbach"});   /* 24/12 : 12 jours sans date (lib/regles.js) */
  D.jou.push({Title:n,Etape:"N0",Libelle:"Récap envoyé à la famille",Etat:"Fait"},{Title:n,Etape:"N2",Libelle:"Bon envoyé au crématorium de Sarrebruck",Etat:"Fait"});
  if(window.PFJOURNAL) D.jou=D.jou.concat(PFJOURNAL.demoLignes()); return D; }
 if(DEMO&&window.PFJOURNAL) lire(PFJOURNAL.demoLignes());

 window.PFACCUEIL={lire:lire,infos:infos,tait:tait,chemin:chemin,agence:agence,moi:moi,exemples:exemples};
})();
