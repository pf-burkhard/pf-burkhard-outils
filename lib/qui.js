/* 15/12/2026 (soir, demande de l'agence) : on s'identifie UNE seule fois, puis plus nulle part.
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
 /* Promenade avec des exemples inventés (l'agence 15/12 22 h 32, au téléphone) : une fois l'accueil ouvert avec ?demo,
    toutes les pages de cet onglet restent en ?demo (rien n'est lu ni envoyé), jusqu'à « Quitter les exemples » (?findemo).
    Jamais dans une fenêtre de connexion Microsoft, ni en mode test. */
 try{ var sp=new URLSearchParams(location.search);
  if(sp.has("findemo")) sessionStorage.removeItem("pfb_demo");
  else if(sp.has("demo")) sessionStorage.setItem("pfb_demo","1");
  else if(sessionStorage.getItem("pfb_demo")==="1"&&!sp.has("test")&&window.top===window&&!/^msal/i.test(window.name||"")&&!/(^|[#&])state=/.test(location.hash)){
   sp.set("demo","1"); location.replace(location.pathname+"?"+sp.toString()+location.hash); return; }
 }catch(e){}
 /* 23/12/2026 : aucun nom ici. L'équipe est lue chez Microsoft (lib/equipe.js, chargé avant). La valeur mémorisée reste la clé ; NOM = « Prénom NOM » à afficher. */
 var EQ=window.PFEQUIPE; if(!EQ){ console.warn("lib/equipe.js manque sur cette page"); return; }
 var NOM=function(k){ return EQ.nom(k); };
 /* équipe pas encore lue sur cet appareil : le prénom déjà mémorisé reste bon (jamais celui d'un exemple) */
 var ok=function(k){ return !!k&&(EQ.connait(k)||(!EQ.pret()&&!EQ.exemple(k))); };
 var mem="";                                   // navigateur qui refuse de mémoriser : le choix tient au moins le temps de la page
 /* 16/12/2026 10 h 26 (l'agence : « À chaque fois qu'on ouvre, il faut obliger de mettre qui êtes-vous ») : les PC de l'agence
    sont partagés. Le choix vaut pour l'ouverture en cours (sessionStorage « pfb_qui_vu », gardé par les onglets ouverts depuis
    l'appli) ; à chaque nouvelle ouverture, « Qui êtes-vous ? » revient, obligatoire, la dernière personne déjà cochée (1 geste).
    Remplace la règle du 15/12 « une seule fois par appareil ». Les cadres cachés de l'accueil (même onglet) ne redemandent rien. */
 var cadre=false; try{ cadre=window.top!==window; }catch(e){ cadre=true; }
 function dernier(){ try{ var p=localStorage.getItem("pfb_par"); if(ok(p)) return p; }catch(e){} return mem; }
 /* 16/12 16 h (l'agence : « je vais sur la fiche mission, je retourne sur l'accueil, je redonne mon nom ») : un onglet ouvert
    DEPUIS l'appli (fiche, Info de dossier, récap…) n'hérite pas du sessionStorage (liens « noopener »). Il fait pourtant partie
    de la même ouverture : page arrivée d'une page de l'appli (même site) + nom choisi il y a moins de 12 h → pas de nouvelle
    question. Ouvert depuis un favori ou tapé à la main (pas de page d'origine) → « Qui êtes-vous ? » comme avant. */
 function depuisAppli(){ try{ var r=document.referrer||""; if(r.indexOf(location.origin+"/")!==0) return false;
   var t=+localStorage.getItem("pfb_qui_t")||0; return t>0&&Date.now()-t<12*3600e3&&ok(localStorage.getItem("pfb_par")); }catch(e){ return false; } }
 function vu(){ if(cadre||mem) return true; try{ if(sessionStorage.getItem("pfb_qui_vu")==="1") return true;
   if(depuisAppli()){ sessionStorage.setItem("pfb_qui_vu","1"); return true; } return false; }catch(e){ return false; } }
 function lire(){ return vu()?dernier():""; }
 function noter(n){ mem=n; try{ localStorage.setItem("pfb_par",n); localStorage.setItem("pfb_qui_t",String(Date.now())); sessionStorage.setItem("pfb_qui_vu","1"); }catch(e){} }
 function adresse(){ try{ var u=new URLSearchParams(location.search).get("qui"); if(u&&EQ.connait(u)) noter(u); }catch(e){} }
 adresse();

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
  +'#pfqBox button.pfqE,#pfqBox button.pfqS{box-sizing:border-box;display:block;width:100%;min-height:52px;margin:14px 0 0;padding:12px 16px;font:inherit;font-size:18px;font-weight:700;border:0;border-radius:14px;cursor:pointer;box-shadow:none;background:#0071e3;color:#fff}'
  +'#pfqBox button.pfqE:disabled{opacity:.6}#pfqBox button.pfqS{margin-top:6px;background:none;color:#0071e3;font-weight:600}'
  +'#pfqBox button.pfqX{position:absolute;top:12px;right:12px;box-sizing:border-box;width:38px;height:38px;min-height:0;margin:0;padding:0;font:inherit;font-size:17px;font-weight:700;line-height:1;color:#6e6e73;background:#f5f5f7;border:0;border-radius:50%;cursor:pointer;box-shadow:none}'
  +'#pfqBox button.pfqX:hover{background:#e8f1fd;color:#0071e3}'
  +'.pfqChip{display:inline-flex;align-items:center;gap:5px;color:#6e6e73;font-size:14px;font-weight:500;line-height:1.2;white-space:nowrap}'
  +'.pfqChip b{color:#1d1d1f;font-weight:700}'
  +'.pfqChip button{font:inherit;font-weight:700;color:#0071e3;background:none;border:0;margin:-8px 0;padding:14px 4px;min-height:0;width:auto;cursor:pointer;box-shadow:none}'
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
   el.querySelector("b").textContent=NOM(w); el.querySelector("button").onclick=function(){ ouvrir(true); }; }); }

 /* ---------- le petit choix, par-dessus la page ---------- */
 var veil=null, libre=false;
 function ouvrir(peutFermer){ if(veil||!document.body) return; libre=!!peutFermer; var cur=dernier();
  veil=document.createElement("div"); veil.id="pfqVeil"; veil.setAttribute("role","dialog"); veil.setAttribute("aria-modal","true"); veil.setAttribute("aria-labelledby","pfqT");
  dessiner(cur);
  veil.addEventListener("click",function(e){ var b=e.target.closest("[data-n]"); if(b){ choisir(b.getAttribute("data-n")); return; }
   var a=e.target.closest("[data-eq]"); if(a){ action(a.getAttribute("data-eq")); return; }
   if(libre&&(e.target===veil||e.target.closest(".pfqX"))) fermer(); });
  document.body.appendChild(veil);
  try{ veil.firstChild.focus({preventScroll:true}); }catch(e){} }
 /* les noms, ou, tant qu'ils ne sont pas lus : pourquoi, et deux sorties (se connecter ou réessayer, continuer sans nom). Rien n'est bloqué. */
 function dessiner(cur){ var L=EQ.cles(), e=EQ.etat(), sans=!L.length; if(sans&&cur) L=[cur];
  var mot=!sans?"Touchez votre nom.":e==="non"?"Reliez cet appareil à contact@ une fois : les noms de l'équipe s'affichent ici.":e==="ko"?"Les noms de l'équipe n'ont pas pu être lus. Vérifiez Internet, puis réessayez.":"Un instant, les noms de l'équipe arrivent…";
  if(sans&&e==="non") EQ.preparer();
  veil.innerHTML='<div id="pfqBox" tabindex="-1">'+(libre?'<button type="button" class="pfqX" aria-label="Fermer">✕</button>':'')
   +'<h2 id="pfqT">Qui êtes-vous ?</h2><p role="status">'+mot+'</p>'
   +(L.length?'<div class="pfqL">'+L.map(function(n){ var N=html(NOM(n)); return '<button type="button" class="pfqN'+(n===cur?" on":"")+'" data-n="'+html(n)+'"><span class="pfqA" aria-hidden="true">'+html(NOM(n).split(" ").map(function(x){ return x.charAt(0); }).join("").slice(0,3))+'</span>'+N+(n===cur?'<span class="pfqC" style="color:#0071e3">✓</span>':'<span class="pfqC">›</span>')+'</button>'; }).join("")+'</div>':'')
   +(sans&&e!=="attente"?'<button type="button" class="pfqE" data-eq="'+(e==="non"?"relier":"relire")+'">'+(e==="non"?"Se connecter":"Réessayer")+'</button>':'')
   +(sans?'<button type="button" class="pfqS" data-eq="sans">Continuer sans nom</button>':'')+'</div>'; }
 function html(t){ return String(t).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
 function action(a){ if(a==="sans"){ try{ sessionStorage.setItem("pfb_qui_sans","1"); }catch(e){} SANS=true; fermer(); return; }
  var b=veil&&veil.querySelector(".pfqE"); if(b){ b.disabled=true; b.textContent="Un instant…"; }
  if(a==="relire"){ EQ.charger().then(function(){ if(veil) dessiner(dernier()); }); return; }
  EQ.connecter().catch(function(e){ console.warn("connexion",e); if(veil) dessiner(dernier()); }); }
 var SANS=false; try{ SANS=sessionStorage.getItem("pfb_qui_sans")==="1"; }catch(e){}
 function fermer(){ if(veil){ veil.remove(); veil=null; } }
 document.addEventListener("keydown",function(e){ if(veil&&libre&&e.key==="Escape") fermer(); });

 /* une page qui a lu le prénom à son chargement (Planning, Suivis, Info de dossier : constante QUI) repart avec le bon */
 function relancer(n){ var vieux=false; try{ vieux=typeof QUI==="string"&&QUI!==n; }catch(e){} if(vieux) location.reload(); }
 /* 28/12/2026 : un profil qui a son code sur cet appareil le demande avant d'entrer (lib/code.js, chargé seulement dans ce cas) */
 var DOS=(document.currentScript&&document.currentScript.src||"").replace(/qui\.js.*$/,"");
 function aCode(n){ try{ return !!n&&(JSON.parse(localStorage.getItem("pfb_code")||"null")||{}).k===n&&!new URLSearchParams(location.search).has("demo"); }catch(e){ return false; } }
 function choisir(n){ if(!ok(n)) return; if(!aCode(n)){ entrer(n); return; }
  new Promise(function(o,k){ if(window.PFCODE){ o(); return; } var s=document.createElement("script"); s.src=DOS+"code.js"; s.onload=o; s.onerror=k; document.head.appendChild(s); })
   .then(function(){ return PFCODE.a(n)?PFCODE.demander(n):(PFCODE.oublier(),"microsoft"); }).then(function(v){ if(v===true) entrer(n); else if(v==="microsoft"){ PFCODE.oublier(); entrer(n); location.href=DOS.replace(/lib\/$/,"")+"stats/"; } })   /* sans code, l'espace réservé redemande Microsoft */
   .catch(function(e){ console.warn("code",e); }); }
 function entrer(n){ noter(n); fermer();
  try{ var U=new URL(location.href); if(U.searchParams.has("qui")){ U.searchParams.delete("qui"); history.replaceState(history.state,"",U.pathname+U.search+U.hash); } }catch(e){}
  rangees(); puces(); signatures();
  try{ document.dispatchEvent(new CustomEvent("pfqui",{detail:{qui:n}})); }catch(e){}
  relancer(n); }

 /* jamais dans une fenêtre de connexion Microsoft, ni au retour d'une connexion (l'adresse porte alors code= et state=) */
 var hors=false; try{ hors=/^msal/i.test(window.name||"")||(/(^|[#&])(code|error)=/.test(location.hash)&&/(^|[#&])state=/.test(location.hash)); }catch(e){}
 /* 21/12/2026 (mission « Un seul circuit », l'agence) : écran du responsable de Forbach (PC grand écran) = gros textes, gros boutons.
    Son profil grossit tout de 15 % sur ordinateur, seulement sur les pages où l'on saisit (accueil, Info de dossier, page du défunt,
    Planning) ; jamais à l'impression ni sur les fiches A4. Les autres profils ne changent pas. */
 var GRAND=1.15, PAGES_GRAND=/\/(pf-burkhard-outils\/?|index\.html|info-dossier\/(index\.html)?|dossier\.html|planning\/(index\.html)?)$/;
 function grand(){ var z=EQ.est(lire(),"forbach")?GRAND:0, h=document.documentElement, ok=!cadre&&z&&PAGES_GRAND.test(location.pathname);
  if(ok){ h.style.setProperty("--pfq-z",String(z)); if(!h.classList.contains("pfqGrand")) h.classList.add("pfqGrand"); }
  else if(h.classList.contains("pfqGrand")) h.classList.remove("pfqGrand"); }
 st.textContent+='@media screen and (min-width:1000px){html.pfqGrand body{zoom:var(--pfq-z,1)}}';
 function tour(){ rangees(); puces(); signatures(); grand(); if(!veil&&!hors&&!lire()&&!SANS) ouvrir(false); }
 /* l'équipe vient d'être lue (ou pas) : le choix ouvert se redessine ; un ?qui= de l'adresse compte maintenant */
 document.addEventListener("pfequipe",function(e){ if(EQ.pret()){ SANS=false; adresse(); if(veil&&lire()&&!libre) fermer(); [].forEach.call(document.querySelectorAll("[data-qui-chip]"),function(x){ x.removeAttribute("data-qui-vu"); }); }
  if(veil) dessiner(dernier()); tour(); });
 if(document.body) tour();
 if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",tour);
 setInterval(tour,500);
 /* une carte posée après coup (médaillon) : on la retire et on renumérote tout de suite, sans attendre la demi-seconde */
 try{ var rq=0; new MutationObserver(function(){ if(rq) return; rq=requestAnimationFrame(function(){ rq=0; rangees(); }); }).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
 document.addEventListener("click",function(){ setTimeout(rangees,0); },true);      // « ＋ Nouveau bon » vide le champ caché : on le remet aussitôt
 window.addEventListener("storage",function(e){ if(e.key!=="pfb_par") return; var w=lire(); rangees(); puces();
  if(w&&veil&&!libre){ fermer(); relancer(w); } });                               // prénom choisi dans un autre onglet
 /* 22/12/2026 (l'agence, carte « Oui, avec son nom ») : les mails partent signés du nom de la personne identifiée.
    « Prénom NOM » puis « Pompes Funèbres BURKHARD ». Depuis le 28/12/2026 : toute personne identifiée. Personne d'identifié : le texte ne change pas, « L'équipe des Pompes Funèbres BURKHARD ». Même modèle que leurs signatures Outlook.
    signe(x) prend la signature d'une page (HTML ou texte simple) et la rend au bon nom. */
 function signe(x){ var w=lire(); if(!EQ.signe(w)) return x;
  return String(x).replace(/<b>L(?:&#39;|')équipe des Pompes Funèbres BURKHARD<\/b>/g,"<b>"+NOM(w)+"</b><br>Pompes Funèbres BURKHARD")
   .replace(/^L'équipe des Pompes Funèbres BURKHARD$/gm,NOM(w)+"\nPompes Funèbres BURKHARD"); }
 /* 28/12/2026 : la signature se voit avant l'envoi. Toute balise data-signe montre la vraie signature du mail, avec le logo et « Changer » (PC partagé) ;
    data-signe="court" : une seule ligne, sur les bons ; data-signe="lu" : sans bouton (le brouillon est déjà écrit). */
 var MODELE='<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt"><br>Bien cordialement,<br><br><b>L&#39;équipe des Pompes Funèbres BURKHARD</b><br><br></div><table style="border-collapse:collapse;font-family:Arial,sans-serif"><tbody><tr><td style="padding:0 14px 0 0;vertical-align:middle"><img src="cid:logo-pfb" width="170" alt="Pompes Funèbres BURKHARD" style="display:block;border:0"></td><td style="border-left:2px solid #7C693E;padding:0 0 0 14px;vertical-align:middle"><div style="font-size:13px;font-weight:bold;color:#7C693E;line-height:18px">Permanence 24h/24 · 7j/7</div><div style="font-size:20px;font-weight:bold;color:#000;line-height:26px"><a href="tel:+33387870021" style="color:#000;text-decoration:none">03 87 87 00 21</a></div><div style="font-size:13px;color:#555;line-height:18px">Forbach – Behren</div></td></tr></tbody></table>';
 function signature(){ return signe(MODELE).replace("cid:logo-pfb",DOS.replace(/lib\/$/,"")+"logo-signature.png"); }
 function signatures(){ if(!MODELE) return; var w=lire(), n=EQ.signe(w)?NOM(w):""; [].forEach.call(document.querySelectorAll("[data-signe]"),function(el){ var s=el.getAttribute("data-signe"), v="v"+n;
   if(el.getAttribute("data-signe-vu")===v) return; el.setAttribute("data-signe-vu",v); el.classList.add("pfqSg");
   var b=s==="lu"?"":'<button type="button" class="no-pf">'+(n?"Changer":"Qui envoie ?")+"</button>";
   el.innerHTML=s==="court"?"<p>Mail signé "+(n?"<b>"+html(n)+"</b>":"L'équipe")+b+"</p>":'<div class="pfqSv">'+signature()+"</div>"+b;
   b=el.querySelector("button"); if(b) b.onclick=function(e){ e.preventDefault(); ouvrir(true); }; }); }
 st.textContent+=".pfqSg{color:#1d1d1f;text-align:left}.pfqSg p{margin:0;font-size:15px;color:#6e6e73}.pfqSg p b{color:#1d1d1f}.pfqSv{pointer-events:none;overflow:hidden;color:#000}.pfqSv table{width:auto;margin:0}.pfqSv td{border:0;background:none}"
  +".pfqSg button{font:inherit;font-size:15px;font-weight:600;color:#0060c0;background:none;border:0;box-shadow:none;width:auto;min-height:44px;margin:0;padding:0 8px;cursor:pointer}.pfqSg p button{display:inline-block!important;width:auto!important}.pfqSg>button{padding-left:0}@media print{.pfqSg{display:none!important}}";
 window.PFQUI={signature:signature,signe:signe,get:lire,set:choisir,ask:function(){ ouvrir(true); },nom:NOM};   // nom(clé) : « Prénom NOM » à afficher
})();
