/* 15/12/2026 (soir, demande de Nathan) : on s'identifie UNE seule fois, puis plus nulle part.
   - Le prénom se choisit une fois (à l'accueil, ou sur la première page ouverte sur cet appareil) et reste mémorisé
     sur l'appareil (localStorage « pfb_par »). Un lien de l'appli qui porte ?qui=… vaut choix.
   - La rangée « Qui remplit ? » n'apparaît plus jamais dans une page : elle est cachée d'office, que le prénom soit
     connu ou non, et son champ caché (« par », « mPar ») suit le prénom tout seul. Les bons gardent donc « Rempli par ».
   - Pas de prénom mémorisé : un petit choix se pose par-dessus la page, une fois. Jamais dans une fenêtre de
     connexion Microsoft.
   - L'accueil montre « Prénom NOM · changer » (toute balise qui porte data-qui-chip).
   Chargé par les bons (balise script) et, sur toutes les autres pages, par lib/dossier-barre.js. Aucun fond sombre.
   Pour une autre page : window.PFQUI.get() rend le prénom ; l'évènement « pfqui » (document) signale un changement. */
(function(){
 if(window.PFQUI) return;
 /* Promenade avec des exemples inventés (Nathan 15/12 22 h 32, au téléphone) : une fois l'accueil ouvert avec ?demo,
    toutes les pages de cet onglet restent en ?demo (rien n'est lu ni envoyé), jusqu'à « Quitter les exemples » (?findemo).
    Jamais dans une fenêtre de connexion Microsoft, ni en mode test. */
 try{ var sp=new URLSearchParams(location.search);
  if(sp.has("findemo")) sessionStorage.removeItem("pfb_demo");
  else if(sp.has("demo")) sessionStorage.setItem("pfb_demo","1");
  else if(sessionStorage.getItem("pfb_demo")==="1"&&!sp.has("test")&&window.top===window&&!/^msal/i.test(window.name||"")&&!/(^|[#&])state=/.test(location.hash)){
   sp.set("demo","1"); location.replace(location.pathname+"?"+sp.toString()+location.hash); return; }
 }catch(e){}
 var OK=["Denis","M. Burkhard","Nathan","Fabienne"], NOM={"Denis":"Denis LEROY","M. Burkhard":"Jean BURKHARD","Nathan":"Nathan PETERMANN","Fabienne":"Fabienne RUBY"};   // affichage seulement (Nathan 15/12 22 h 32 : noms complets, sans emoji) ; la valeur mémorisée reste la clé
 var mem="";                                   // navigateur qui refuse de mémoriser : le choix tient au moins le temps de la page
 /* 16/12/2026 10 h 26 (Nathan : « À chaque fois qu'on ouvre, il faut obliger de mettre qui êtes-vous ») : les PC de l'agence
    sont partagés. Le choix vaut pour l'ouverture en cours (sessionStorage « pfb_qui_vu », gardé par les onglets ouverts depuis
    l'appli) ; à chaque nouvelle ouverture, « Qui êtes-vous ? » revient, obligatoire, la dernière personne déjà cochée (1 geste).
    Remplace la règle du 15/12 « une seule fois par appareil ». Les cadres cachés de l'accueil (même onglet) ne redemandent rien. */
 var cadre=false; try{ cadre=window.top!==window; }catch(e){ cadre=true; }
 function dernier(){ try{ var p=localStorage.getItem("pfb_par"); if(OK.indexOf(p)>=0) return p; }catch(e){} return mem; }
 /* 16/12 16 h (Nathan : « je vais sur la fiche mission, je retourne sur l'accueil, je redonne mon nom ») : un onglet ouvert
    DEPUIS l'appli (fiche, Info de dossier, récap…) n'hérite pas du sessionStorage (liens « noopener »). Il fait pourtant partie
    de la même ouverture : page arrivée d'une page de l'appli (même site) + nom choisi il y a moins de 12 h → pas de nouvelle
    question. Ouvert depuis un favori ou tapé à la main (pas de page d'origine) → « Qui êtes-vous ? » comme avant. */
 function depuisAppli(){ try{ var r=document.referrer||""; if(r.indexOf(location.origin+"/")!==0) return false;
   var t=+localStorage.getItem("pfb_qui_t")||0; return t>0&&Date.now()-t<12*3600e3&&OK.indexOf(localStorage.getItem("pfb_par"))>=0; }catch(e){ return false; } }
 function vu(){ if(cadre||mem) return true; try{ if(sessionStorage.getItem("pfb_qui_vu")==="1") return true;
   if(depuisAppli()){ sessionStorage.setItem("pfb_qui_vu","1"); return true; } return false; }catch(e){ return false; } }
 function lire(){ return vu()?dernier():""; }
 function noter(n){ mem=n; try{ localStorage.setItem("pfb_par",n); localStorage.setItem("pfb_qui_t",String(Date.now())); sessionStorage.setItem("pfb_qui_vu","1"); }catch(e){} }
 try{ var u=new URLSearchParams(location.search).get("qui"); if(u&&OK.indexOf(u)>=0) noter(u); }catch(e){}

 var st=document.createElement("style");
 st.textContent='div:has(>#parPicks),div:has(>#mParPicks),.nl2Card:has(.nl2Q){display:none!important}'
  +'#pfqVeil{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;overscroll-behavior:contain;background:rgba(245,245,247,.9);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,Arial,sans-serif;line-height:1.35;-webkit-text-size-adjust:100%}'
  +'#pfqBox{position:relative;box-sizing:border-box;width:100%;max-width:470px;margin:auto;background:#fff;border-radius:26px;padding:28px 24px 24px;box-shadow:0 1px 2px rgba(0,0,0,.05),0 18px 50px rgba(0,0,0,.12);text-align:center;color:#1d1d1f;outline:none}'
  +'#pfqBox:focus,#pfqBox:focus-visible{outline:none}'
  
  +'#pfqBox h2{margin:10px 0 6px;padding:0;font-size:27px;font-weight:700;letter-spacing:-.3px;line-height:1.15;color:#1d1d1f;background:none;border:0;text-transform:none}'
  +'#pfqBox p{margin:0 0 18px;padding:0;color:#6e6e73;font-size:16px;font-weight:400;line-height:1.35}'
  +'#pfqBox .pfqL{display:block;background:#f5f5f7;border-radius:16px;overflow:hidden;text-align:left}'
  +'#pfqBox button.pfqN{box-sizing:border-box;display:flex;align-items:center;gap:14px;width:100%;margin:0;font:inherit;font-size:19px;font-weight:600;line-height:1.2;color:#1d1d1f;background:#f5f5f7;border:0;border-top:1px solid #e5e5ea;border-radius:0;min-height:62px;padding:10px 16px;cursor:pointer;white-space:nowrap;text-align:left;box-shadow:none;text-transform:none;letter-spacing:0}'
  +'#pfqBox button.pfqN:first-child{border-top:0}'
  +'#pfqBox .pfqA{flex:none;width:40px;height:40px;border-radius:50%;background:#dbe9fb;color:#0071e3;font-size:15px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;letter-spacing:.5px}'
  +'#pfqBox .pfqC{margin-left:auto;color:#c7c7cc;font-size:22px;font-weight:400}'
  +'#pfqBox button.pfqN:hover{background:#e8f1fd;color:#0071e3}'
  +'#pfqBox button.pfqN.on{background:#f0f7ff;color:#0071e3}'
  +'#pfqBox button.pfqN:focus-visible,#pfqBox button.pfqX:focus-visible,.pfqChip button:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}'
  +'#pfqBox button.pfqX{position:absolute;top:12px;right:12px;box-sizing:border-box;width:38px;height:38px;min-height:0;margin:0;padding:0;font:inherit;font-size:17px;font-weight:700;line-height:1;color:#6e6e73;background:#f5f5f7;border:0;border-radius:50%;cursor:pointer;box-shadow:none}'
  +'#pfqBox button.pfqX:hover{background:#e8f1fd;color:#0071e3}'
  +'.pfqChip{display:inline-flex;align-items:center;gap:5px;color:#6e6e73;font-size:14px;font-weight:500;line-height:1.2;white-space:nowrap}'
  +'.pfqChip b{color:#1d1d1f;font-weight:700}'
  +'.pfqChip button{font:inherit;font-weight:700;color:#0071e3;background:none;border:0;margin:0;padding:6px 2px;min-height:0;width:auto;cursor:pointer;box-shadow:none}'
  +'.pfqChip button:hover{text-decoration:underline}'
  +'@media(max-width:400px){#pfqBox{padding:24px 16px 18px}#pfqBox h2{font-size:24px}#pfqBox button.pfqN{font-size:17px;min-height:58px;padding:8px 12px}}'
  
  +'@media print{#pfqVeil{display:none!important}}';
 (document.head||document.documentElement).appendChild(st);

 /* ---------- la rangée « Qui remplit ? » : jamais affichée, son champ caché suit le prénom ---------- */
 var G=[["par","parPicks","data-par"],["mPar","mParPicks","data-mp"]];
 function renum(){ var i=0; [].forEach.call(document.querySelectorAll(".nl2N"),function(x){ var c=x.closest(".nl2Card,fieldset");
   if(c&&c.offsetParent!==null){ i++; if(x.textContent!==String(i)) x.textContent=i; } }); }
 function rangees(){ var w=lire(), bouge=false;
  G.forEach(function(g){ var h=document.getElementById(g[0]), pk=document.getElementById(g[1]); if(!pk) return;
   var row=pk.closest(".g > div")||pk.parentNode;
   if(row&&!row.classList.contains("nl2Hide")){ row.classList.add("nl2Hide"); row.style.setProperty("display","none","important"); bouge=true; }
   var cd=row&&row.closest(".nl2Card");
   if(cd&&!cd.querySelector(".dosbar")&&cd.style.display!=="none"&&!cd.querySelector(".g > div:not(.nl2Hide):not(.daHide)")){ cd.style.setProperty("display","none","important"); bouge=true; }
   if(w&&h&&h.value!==w){ var b=pk.querySelector("["+g[2]+'="'+w+'"]'); if(b) b.click(); if(h.value!==w) h.value=w; } });
  if(bouge) renum(); }

 /* ---------- « 👤 Prénom · changer » (accueil) ---------- */
 function puces(){ var w=lire(); [].forEach.call(document.querySelectorAll("[data-qui-chip]"),function(el){
   if((el.getAttribute("data-qui-vu")||"")===w) return; el.setAttribute("data-qui-vu",w);
   if(!w){ el.textContent=""; return; }
   el.innerHTML='<span class="pfqChip"><b></b>·<button type="button" title="Changer de personne">changer</button></span>';
   el.querySelector("b").textContent=NOM[w]||w; el.querySelector("button").onclick=function(){ ouvrir(true); }; }); }

 /* ---------- le petit choix, par-dessus la page ---------- */
 var veil=null, libre=false;
 function ouvrir(peutFermer){ if(veil||!document.body) return; libre=!!peutFermer; var cur=dernier();
  veil=document.createElement("div"); veil.id="pfqVeil"; veil.setAttribute("role","dialog"); veil.setAttribute("aria-modal","true"); veil.setAttribute("aria-labelledby","pfqT");
  veil.innerHTML='<div id="pfqBox" tabindex="-1">'+(libre?'<button type="button" class="pfqX" aria-label="Fermer">✕</button>':'')
   +'<h2 id="pfqT">Qui êtes-vous ?</h2>'
   +'<p>'+"Touchez votre nom."+'</p>'
   +'<div class="pfqL">'+OK.map(function(n){ return '<button type="button" class="pfqN'+(n===cur?" on":"")+'" data-n="'+n+'"><span class="pfqA" aria-hidden="true">'+NOM[n].split(" ").map(function(x){ return x.charAt(0); }).join("")+'</span>'+NOM[n]+(n===cur?'<span class="pfqC" style="color:#0071e3">✓</span>':'<span class="pfqC">›</span>')+'</button>'; }).join("")+'</div></div>';
  veil.addEventListener("click",function(e){ var b=e.target.closest("[data-n]"); if(b){ choisir(b.getAttribute("data-n")); return; }
   if(libre&&(e.target===veil||e.target.closest(".pfqX"))) fermer(); });
  document.body.appendChild(veil);
  try{ veil.firstChild.focus({preventScroll:true}); }catch(e){} }
 function fermer(){ if(veil){ veil.remove(); veil=null; } }
 document.addEventListener("keydown",function(e){ if(veil&&libre&&e.key==="Escape") fermer(); });

 /* une page qui a lu le prénom à son chargement (Planning, Suivis, Info de dossier : constante QUI) repart avec le bon */
 function relancer(n){ var vieux=false; try{ vieux=typeof QUI==="string"&&QUI!==n; }catch(e){} if(vieux) location.reload(); }
 function choisir(n){ if(OK.indexOf(n)<0) return; noter(n); fermer();
  try{ var U=new URL(location.href); if(U.searchParams.has("qui")){ U.searchParams.delete("qui"); history.replaceState(history.state,"",U.pathname+U.search+U.hash); } }catch(e){}
  rangees(); puces();
  try{ document.dispatchEvent(new CustomEvent("pfqui",{detail:{qui:n}})); }catch(e){}
  relancer(n); }

 /* jamais dans une fenêtre de connexion Microsoft, ni au retour d'une connexion (l'adresse porte alors code= et state=) */
 var hors=false; try{ hors=/^msal/i.test(window.name||"")||(/(^|[#&])(code|error)=/.test(location.hash)&&/(^|[#&])state=/.test(location.hash)); }catch(e){}
 function tour(){ rangees(); puces(); if(!veil&&!hors&&!lire()) ouvrir(false); }
 if(document.body) tour();
 if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",tour);
 setInterval(tour,500);
 /* une carte posée après coup (médaillon) : on la retire et on renumérote tout de suite, sans attendre la demi-seconde */
 try{ var rq=0; new MutationObserver(function(){ if(rq) return; rq=requestAnimationFrame(function(){ rq=0; rangees(); }); }).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
 document.addEventListener("click",function(){ setTimeout(rangees,0); },true);      // « ＋ Nouveau bon » vide le champ caché : on le remet aussitôt
 window.addEventListener("storage",function(e){ if(e.key!=="pfb_par") return; var w=lire(); rangees(); puces();
  if(w&&veil&&!libre){ fermer(); relancer(w); } });                               // prénom choisi dans un autre onglet
 window.PFQUI={get:lire,set:choisir,ask:function(){ ouvrir(true); },nom:function(k){ return NOM[k]||String(k||""); }};   // nom(clé) : « Prénom NOM » à afficher
})();
