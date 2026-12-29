/* 29/12/2026 (l'agence : « une fois qu'elles sont sorties, trouver un moyen que ça puisse être validé… il y a trop de trucs en attente ») :
   une fiche de mission imprimée est sortie, l'appli ne la redemande plus. Trois chemins, une seule trace (Journal, Etape FM) :
     - imprimée depuis Fiches mission : notée par missions/index.html, comme avant ;
     - imprimée avec « les fiches du jour » ou la feuille Sarrebruck du Planning : notée par fiche-mission.html ; l'inhumation ou la
       crémation écrite sur la feuille de la cérémonie compte avec elle (avant : l'accueil la réclamait encore) ;
     - sortie autrement : « Déjà sortie » à l'accueil, une par une ou plusieurs d'un coup. Pour toute l'équipe, et ça s'annule.
   PFSORTIES.fiche(type, lieu) → le nom de la fiche (colonne Motif)
   PFSORTIES.deja(mission, lignesFM) → vrai si sa fiche est sortie ; mission = {nom, type, quand, lieu, por:[…]}
   PFSORTIES.noter([mission…], {jeton, libelle, ecrit:(mission, ligne)}) → les lignes écrites · PFSORTIES.retirer(lignes, {jeton})
   PFSORTIES.ouvrir({L:[mission + {url, txt}], valider: async ([mission…]) => {…}})  la petite fenêtre « Lesquelles sont sorties ? »
   Aucun nom de personne ici (dépôt public). */
(function(){
 "use strict";
 if(window.PFSORTIES) return;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(v){ return S(v).replace(/[&<>"']/g,function(c){ return "&#"+c.charCodeAt(0)+";"; }); };
 var VIDE={SUPPRIMER:1,TEST:1};
 var cle=function(n){ if(window.PFHEURE&&PFHEURE.cle) return PFHEURE.cle(n); return S(n).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().split(/[^A-Z0-9]+/).filter(function(x){ return x&&!VIDE[x]; }).sort().join(" "); };
 var URNES=["Inhumation d'urne","Columbarium","Dispersion","Scellement sur monument"];
 function fiche(t,lieu){ return t==="Crémation"?(/sarre|saar/i.test(lieu||"")?"Accompagnement crémation":"Transfert crématorium"):URNES.indexOf(t)>=0?"Inhumation d'urne":t==="Transfert"&&/sarre|saar/i.test(lieu||"")?"Transfert crématorium":t==="Sortie de corps"||t==="Transfert"?"Avant mise en bière":t; }
 /* les fiches d'avant, sans leur trace : leur nom suffit */
 var DIT={"Mise en bière":/mise en bi|\bmeb\b/i,"Cérémonie":/c[ée]r[ée]monie/i,"Crémation":/cr[ée]ma/i,"Inhumation":/inhumation(?! d.urne)/i,"Sortie de corps":/avant mise|sortie|lev[ée]e/i,"Transfert":/avant mise|transfert cr/i,"Avant mise en bière":/avant mise/i};
 URNES.forEach(function(u){ DIT[u]=/urne/i; });
 function trace(f){ try{ var o=JSON.parse(S(f.Preuve)); return Array.isArray(o.fiche)?o.fiche:null; }catch(e){ return null; } }
 function deja(m,FM){ var q=new Date(m.quand||NaN), k=cle(m.nom), re=DIT[m.type]; if(!k) return false;
  return (FM||[]).some(function(f){ if(f.Etape!=="FM"||/annul/i.test(S(f.Etat))||cle(f.Title)!==k) return false;
   if(!isNaN(q)&&f.Quand&&Date.parse(f.Quand)<+q-15*864e5) return false;   /* une fiche d'il y a plus de 15 jours parle d'autre chose */
   var T=trace(f); if(T&&T.length) return T.some(function(t){ return t[0]===m.type&&(!t[1]||isNaN(q)||new Date(t[1]).toDateString()===q.toDateString()); });
   return !!re&&re.test(m.type==="Mise en bière"?S(f.Motif+" "+f.Libelle).replace(/avant mise en bi[èe]re/ig,""):S(f.Motif)); }); }
 /* plusieurs à la fois ; une panne au milieu : ce qui est écrit reste écrit (o.ecrit le dit), on ne réécrit que le reste */
 async function noter(L,o){ var F=[], i=0, rate=null; async function suite(){ while(i<L.length&&!rate){ var m=L[i++]; try{
   var r=await PFJOURNAL.noter({nom:m.nom,etape:"FM",etat:"Fait",libelle:o.libelle||"Fiche de mission sortie",motif:fiche(m.type,m.lieu),origine:"Accueil",
     preuve:window.PFMISSION?PFMISSION.trace([{type:m.type,quand:m.quand,lieu:m.lieu,por:m.por||[],suite:m.suite||null}]):""},{jeton:o.jeton,direct:true});
   if(!r||!r.f) throw new Error("réessayez"); F.push(r.f); if(o.ecrit) o.ecrit(m,r.f); }catch(e){ rate=rate||e; } } }
  await Promise.all([suite(),suite(),suite(),suite()]); if(rate) throw rate; return F; }
 async function retirer(F,o){ for(var i=0;i<F.length;i++) await PFJOURNAL.changer(F[i]._id,{Etat:"Annulé"},{jeton:o.jeton}); }

 var CSS="#pfso{position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;padding:16px;font:17px/1.35 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;color:#1d1d1f}#pfso *{box-sizing:border-box}"
  +"#pfso .so-w{background:#fff;border-radius:24px;width:100%;max-width:560px;max-height:90vh;overflow:auto;padding:22px 22px 0;box-shadow:0 20px 60px rgba(0,0,0,.18)}#pfso .so-t{display:flex;align-items:center;gap:10px;margin:0 0 10px}#pfso h2{flex:1;margin:0;font-size:24px;letter-spacing:-.02em}"
  +"#pfso button{font:inherit;border:0;cursor:pointer;margin:0;width:auto}#pfso .so-x{width:44px;height:44px;border-radius:50%;background:#f5f5f7;color:#6e6e73}#pfso .so-to{min-height:44px;background:none;color:#0062c4;font-weight:600;padding:0 6px}"
  +"#pfso .so-l{display:flex;align-items:center;gap:10px;border-top:1px solid #ececf0}#pfso .so-c{flex:1;min-width:0;display:flex;align-items:center;gap:14px;min-height:66px;padding:8px 0;background:none;text-align:left;color:inherit}#pfso .so-c i{flex:none;width:28px;height:28px;border-radius:50%;border:2px solid #c7c7cc;font-style:normal;display:grid;place-items:center;color:transparent;font-size:16px;font-weight:700}"
  +"#pfso .so-c[aria-pressed=true] i{background:#1a7f37;border-color:#1a7f37;color:#fff}#pfso .so-c b{display:block;font-size:18px}#pfso .so-c span span{display:block;color:#5f5f66;font-size:15px}#pfso .so-l a{flex:none;color:#0062c4;font-weight:600;text-decoration:none;min-height:44px;display:flex;align-items:center;padding:0 4px}"
  +"#pfso .so-b{position:sticky;bottom:0;background:#fff;padding:14px 0 20px}#pfso .so-ok{width:100%;min-height:58px;border-radius:16px;background:#0071e3;color:#fff;font-weight:700;font-size:19px}#pfso .so-ok:disabled{background:#e5e5ea;color:#6e6e73;cursor:default}#pfso .so-er{color:#b3261e;font-weight:600;margin:0 0 10px}#pfso .so-er:empty{display:none}#pfso button:focus-visible,#pfso a:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}@media print{#pfso{display:none!important}}";
 function ouvrir(o){ if(document.getElementById("pfso")||!o.L.length) return; if(!document.getElementById("pfsoCss")){ var s=document.createElement("style"); s.id="pfsoCss"; s.textContent=CSS; document.head.appendChild(s); }
  var w=document.createElement("div"), ON=o.L.map(function(){ return false; }), occ=false, avant=document.activeElement; w.id="pfso"; w.className="no-pf";
  w.innerHTML='<div class="so-w" role="dialog" aria-modal="true" aria-label="Lesquelles sont sorties ?"><div class="so-t"><h2>Lesquelles sont sorties ?</h2><button type="button" class="so-to no-pf" data-t></button><button type="button" class="so-x no-pf" data-x aria-label="Fermer">✕</button></div>'
   +o.L.map(function(m,i){ return '<div class="so-l"><button type="button" class="so-c no-pf" data-i="'+i+'"><i>✓</i><span><b>'+esc(m.nom)+'</b><span>'+esc(m.txt)+'</span></span></button><a href="'+esc(m.url)+'">Imprimer</a></div>'; }).join("")+'<div class="so-b"><p class="so-er" role="alert"></p><button type="button" class="so-ok no-pf" data-ok></button></div></div>';
  function voir(){ var n=ON.filter(Boolean).length; w.querySelectorAll(".so-c").forEach(function(b,i){ b.setAttribute("aria-pressed",ON[i]); }); w.querySelector(".so-to").textContent=n===ON.length?"Aucune":"Toutes";
   var k=w.querySelector(".so-ok"); k.disabled=!n||occ; k.textContent=occ?"Un instant…":!n?"Touchez les fiches sorties":n===1?"✓ Elle est sortie":"✓ Ces "+n+" fiches sont sorties"; }
  function fermer(){ w.remove(); document.removeEventListener("keydown",clav,true); try{ avant&&avant.focus&&avant.focus({preventScroll:true}); }catch(e){} }
  function clav(e){ if(e.key==="Escape"&&!occ){ e.stopPropagation(); fermer(); } }
  w.addEventListener("click",async function(e){ if(occ) return; if(e.target===w||e.target.closest("[data-x]")) return fermer(); var c=e.target.closest("[data-i]");
   if(c){ ON[+c.dataset.i]=!ON[+c.dataset.i]; return voir(); } if(e.target.closest("[data-t]")){ var tout=ON.every(Boolean); ON=ON.map(function(){ return !tout; }); return voir(); }
   if(!e.target.closest("[data-ok]")||!ON.some(Boolean)) return; occ=true; w.querySelector(".so-er").textContent=""; voir();
   try{ await o.valider(o.L.filter(function(m,i){ return ON[i]; })); fermer(); }catch(x){ console.warn("fiches sorties",x); occ=false; w.querySelector(".so-er").textContent="Pas noté : "+(window.PFLU?PFLU.dire(x):"réessayez"); voir(); } });
  document.addEventListener("keydown",clav,true); document.body.appendChild(w); voir(); w.querySelector(".so-to").focus({preventScroll:true}); }

 window.PFSORTIES={fiche:fiche,deja:deja,noter:noter,retirer:retirer,ouvrir:ouvrir};
})();
