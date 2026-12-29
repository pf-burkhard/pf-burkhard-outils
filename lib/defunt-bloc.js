/* 15/12/2026 : le même bloc défunt sur toutes les pages.
   1) « 🔎 Déjà rentré ? Tapez son nom » : la barre de recherche (.dosbar) est placée dans la partie Défunt,
      juste au-dessus du nom (sinon en haut de la page), puis « — sinon, remplissez à la main — ».
   2) Bandeau clair en haut (jamais de noir) : le défunt en cours, en gros, sur toutes les étapes (on voit tout de suite si on a changé de défunt).
   Chaque page peut régler : window.PFDEF = { name(), sub(), place() → élément avant lequel poser le bloc (ou null = masqué), go() }. */
(function(){
 var C='.dosbar.pfdFind.pfdFind.pfdFind{display:block!important;position:static!important;background:#fff!important;border:1px solid #d2d2d7!important;border-radius:20px!important;padding:18px 20px!important;margin:0 0 6px!important;box-shadow:none!important}'
 +'.dosbar.pfdFind.pfdFind.pfdFind:before,.dosbar.pfdFind.pfdFind.pfdFind:after{content:none!important;display:none!important}'
 +'.dosbar.pfdFind.pfdFind.pfdFind>b{display:none!important}'
 +'.dosbar.pfdFind .pfdH{font-size:20px;font-weight:800;color:#1d1d1f;margin:0 0 2px;display:block}'
 +'.dosbar.pfdFind .pfdS{font-size:14px;color:#424245;margin:0 0 10px;display:block}'
 +'.dosbar.pfdFind.pfdFind input{display:block!important;width:100%!important;max-width:none!important;box-sizing:border-box!important;font-size:17px!important;padding:12px 14px!important;border:1px solid #d2d2d7!important;border-radius:12px!important;background:#fff!important;min-height:48px}'
 +'.dosbar.pfdFind .dosIn{display:block!important;width:100%;background:none!important;padding:0!important;box-shadow:none!important}'+'body>.dosbar.pfdFind.pfdFind.pfdFind{margin:14px 40px 10px!important}'
 +'.dosbar.pfdFind small,.dosbar.pfdFind #dosN{display:block;margin-top:6px;font-size:13px}'
 +'.dosbar.pfdFind>p{margin:6px 0 0!important}'
 +'.pfdOr{text-align:center;color:#86868b;font-size:13px;margin:4px 0 12px;list-style:none}'
 +'.pfdHide,.dosbar.pfdFind.pfdFind.pfdFind.pfdHide{display:none!important}.g>.dosbar.pfdFind,.g>.pfdOr{grid-column:1/-1}'
 +'#pfdBan{position:sticky;top:0;z-index:60;background:rgba(240,247,255,.96);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#1d1d1f;border-bottom:1px solid #cfe3fb;padding:12px 28px;display:none;align-items:center;gap:14px;flex-wrap:wrap;font-family:inherit}'
 +'#pfdBan .pfdN{font-size:24px;font-weight:800;letter-spacing:-.2px}'
 +'#pfdBan .pfdT{font-size:14px;color:#6e6e73;font-weight:600}'
 +'#pfdBan button{margin-left:auto;background:#fff;color:#0071e3;border:1px solid #cfe3fb;border-radius:10px;padding:7px 14px;font-weight:700;cursor:pointer;font-size:14px;min-height:0;width:auto}'
 +'@media print{#pfdBan,.dosbar.pfdFind,.pfdOr{display:none!important}}';
 var st=document.createElement("style");st.textContent=C;document.head.appendChild(st);
 var $=function(i){return document.getElementById(i)};
 function vis(e){return e&&e.offsetParent!==null}
 function firstVis(ids){for(var i=0;i<ids.length;i++){var e=$(ids[i]);if(vis(e))return e}return null}
 /* réglages par défaut : pages bons (prenom/nom, mPrenom/mNom, uPrenom/uNom) */
 function dName(){var n=firstVis(["nom","mNom","uNom"]),p=firstVis(["prenom","mPrenom","uPrenom"]);
  var any=function(a){for(var i=0;i<a.length;i++){var e=$(a[i]);if(e&&e.value.trim())return e.value.trim()}return ""};
  var N=(n&&n.value.trim())||any(["nom","mNom","uNom"]),P=(p&&p.value.trim())||any(["prenom","mPrenom","uPrenom"]);
  if(!N&&!P){var q=$("dosQ");return q&&q.dataset.pfdOk?q.value.replace(/ · .*$/,""):""}
  var s=$("sexe");return [s&&s.value&&/^(Monsieur|Madame)$/.test(s.value)?s.value:"",P,N.toUpperCase()].filter(Boolean).join(" ")}
 function dPlace(){var n=firstVis(["prenom","nom","mPrenom","mNom","uPrenom","uNom"]);if(!n)return null;
  var r=n.closest(".g > div")||n.parentNode,p=r.previousElementSibling;
  while(p&&(p.classList.contains("pfdOr")||p.classList.contains("dosbar")))p=p.previousElementSibling;
  if(p&&/Monsieur ou Madame/.test(p.textContent))r=p;return r}
 /* 15/12 nuit : rappel « né(e) le … · décédé(e) le … » dans le bandeau (pages bons : cases dn / dd) */
 function dSub(){var fr=function(v){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||"");return m?m[3]+"/"+m[2]+"/"+m[1]:(v||"")};
  var s=$("sexe"),F=s&&/^(Madame|F)$/i.test(s.value),n=$("dn"),d=$("dd"),a=[];
  if(n&&n.value)a.push((F?"née":"né")+" le "+fr(n.value));if(d&&d.value)a.push((F?"décédée":"décédé")+" le "+fr(d.value));return a.join(" · ")}
 function cfg(k){return window.PFDEF&&window.PFDEF[k]}
 /* 16/12 soir : la case NOM qui propose les défunts (Nécro : PFDEF.nomField ; bons : #nom, #mNom ou #uNom visible) */
 window.PFDEFnom=function(){if(window.PFDEF)return window.PFDEF.nomField?window.PFDEF.nomField():null;return firstVis(["nom","mNom","uNom"])};
 /* 15/12 nuit : le défunt arrive déjà nommé (porte « Dossier » : #defunt= / #id=, ou bouton « Ensuite » de la Nécro : #necro).
    Alors « 🔎 Déjà rentré ? » est inutile : on le replie dès que le nom est posé, et il ne revient qu'avec « Changer de défunt ».
    Rien ne bouge sous les doigts : une fois replié, il reste replié pendant la frappe. */
 function venu(){try{var h=new URLSearchParams(location.hash.slice(1)),q=new URLSearchParams(location.search);
  return !!(h.get("defunt")||h.get("id")||q.get("defunt")||q.get("id")||h.has("necro")||/^#necro\b/.test(location.hash))}catch(e){return false}}
 var VENU=venu(),rouvert=false,replie=false;
 window.addEventListener("hashchange",function(){if(venu()){VENU=true;rouvert=false}});
 var ban=null,or=null,bar=null,top=null;
 function setup(){bar=bar||document.querySelector(".dosbar");if(!bar)return false;
  if(!bar.classList.contains("pfdFind")){bar.classList.add("pfdFind");
   var h=document.createElement("div");h.innerHTML='<span class="pfdH">🔎 Déjà rentré ? Tapez son nom</span><span class="pfdS">S\'il est déjà dans l\'appli, tout se remplit tout seul.</span>';
   bar.insertBefore(h,bar.firstChild);
   var q=$("dosQ");if(q){q.placeholder="Tapez 3 lettres du nom…";q.addEventListener("change",function(){q.dataset.pfdOk="1";setTimeout(tick,50)})}
   [].forEach.call(bar.querySelectorAll("small"),function(s){if(/^Choisi dans la liste/.test(s.textContent))s.remove()});
   var cap=bar.previousElementSibling;if(cap&&/^d[ée]funt$/i.test(cap.textContent.trim()))cap.classList.add("pfdHide");
   var hint=bar.nextElementSibling;if(hint&&/Choisi dans la liste/.test(hint.textContent))hint.classList.add("pfdHide");
   or=document.createElement("p");or.className="pfdOr";or.textContent="— sinon, remplissez à la main —";
   top={p:bar.parentNode,n:bar.nextSibling}}
  if(!ban){ban=document.createElement("div");ban.id="pfdBan";ban.innerHTML='<span>🕊️</span><span class="pfdN"></span><span class="pfdT"></span><button type="button" aria-label="Changer de défunt">Changer<span> de défunt</span></button>';
   document.body.insertBefore(ban,document.body.firstChild);
   ban.querySelector("button").onclick=function(){rouvert=true;replie=false;var g=cfg("go");if(g)g();setTimeout(function(){var q=$("dosQ");if(q){q.value="";delete q.dataset.pfdOk;q.scrollIntoView({block:"center",behavior:"smooth"});q.focus()}},150)}}
  return true}

 /* petits emojis devant les titres des cartes (comme la Nécro) — pages bons seulement */
 var EMO=[[/^Monsieur ou Madame/,"🕊️"],[/^Pr[ée]nom/,"✍️"],[/^NOM/,"✍️"],[/^Nom de naissance/,"✍️"],[/^Qui remplit/,"👤"],[/^Date de naissance/,"🎂"],[/^Date de d[ée]c[èe]s/,"🕯️"],
  [/^Dates sur la plaque/,"📅"],[/^Date/,"📅"],[/^Heure/,"🕐"],[/^Cimeti[èe]re/,"🪦"],[/^S[ée]pulture/,"🪦"],[/^Situation/,"📍"],[/^Emplacement/,"📍"],[/^O[ùu] se fait/,"📍"],
  [/^Destination/,"🧭"],[/^Photo/,"📷"],[/^Esquisse/,"✏️"],[/^Texte [àa] graver|^[ÀA] graver/,"✏️"],[/^Couleur/,"🎨"],[/^Police/,"🔤"],[/^Observation|^Remarque|^Informations/,"💬"],
  [/^Cr[ée]matorium|^Cr[ée]mation/,"🔥"],[/^Urne/,"⚱️"],[/^Nouvelle concession/,"📜"],[/^Monument/,"🪨"],[/^D[ée]j[àa] pay[ée]e/,"💶"],[/^Pr[ée]vu en plus/,"➕"],
  [/^Gravures d[ée]j[àa]/,"🗂️"],[/^Pi[èe]ces jointes/,"📎"],[/^Les [ée]tapes/,"🧭"],[/^Sous/,"⬇️"]];
 function emo(){if(window.PFDEF)return;[].forEach.call(document.querySelectorAll("label,legend,.lsL h3"),function(l){if(l.dataset.pfe)return;l.dataset.pfe="1";
  var t=(l.firstChild&&l.firstChild.nodeType===3?l.firstChild.nodeValue:"").trim();if(!t||/^\P{L}/u.test(t))return;
  for(var i=0;i<EMO.length;i++)if(EMO[i][0].test(t)){l.firstChild.nodeValue=EMO[i][1]+" "+l.firstChild.nodeValue.replace(/^\s+/,"");break}})}
 /* 28/12/2026 : réécrire le même nom relançait la page 60 fois par seconde (elle se surveille elle-même) : on n'écrit que ce qui change */
 function ecrit(q,v){var e=ban.querySelector(q);if(e.textContent!==String(v))e.textContent=v}
 function tick(){emo();if(!setup())return;
  var P=cfg("place")?cfg("place")():dPlace(), act=document.activeElement===$("dosQ");
  var n=(cfg("name")?cfg("name")():dName())||"";
  if(VENU&&!rouvert&&n.trim())replie=true;
  else if(replie&&!n.trim()&&!(document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))){replie=false;rouvert=true}  /* « Nouveau défunt » : la recherche revient */
  var nomMode=cfg("nomField")||(!window.PFDEF&&window.PFDEFnom());
  if(nomMode)[].forEach.call(document.querySelectorAll(".lsCap,.nlCap,.lsHint,.nlHint"),function(x){if(/^D[ée]funt$|Choisi dans la liste/.test(x.textContent.trim()))x.classList.add("pfdHide")});
  if(replie||nomMode){bar.classList.add("pfdHide");or.classList.add("pfdHide")}   /* 16/12 soir : la page propose les défunts sous la case NOM : plus de case « Déjà rentré ? » */
  else if(P===null&&cfg("place")){bar.classList.add("pfdHide");or.classList.add("pfdHide")}
  else{bar.classList.remove("pfdHide");or.classList.remove("pfdHide");
   if(P){if(!act&&(bar.nextSibling!==or||or.nextSibling!==P)){P.parentNode.insertBefore(bar,P);P.parentNode.insertBefore(or,P)}}
}
  if(n.trim()){ban.style.display="flex";ecrit(".pfdN",n);ecrit(".pfdT",cfg("sub")?cfg("sub")()||"":dSub())}
  else ban.style.display="none"}
 setInterval(tick,400);var rq=0;new MutationObserver(function(){if(rq)return;rq=requestAnimationFrame(function(){rq=0;tick()})}).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener("input",function(){setTimeout(tick,0)});
 window.PFDEFtick=tick;
})();
/* 16/12/2026 (retour de l'agence) : la recherche « Tapez le nom du défunt » des bons (Gravure, Médaillon, Urne, Keskastel,
   Nécro, crémas) ne passe plus par la liste toute faite du navigateur (<datalist>), qui ne retrouvait un défunt que tapé
   dans l'ordre « NOM Prénom », avec les accents exacts, et jamais par son nom de naissance.
   La liste (#dosL) reste la source ; ce petit menu cherche avec lib/nom-cherche.js (sans accents, n'importe quel ordre,
   nom de naissance compris) et, au toucher, pose la valeur et prévient la page (« change »), comme avant. */
(function(){try{var s=document.currentScript&&document.currentScript.src;if(!window.PFNOM&&s&&!document.getElementById("pfdNomJs")){var e=document.createElement("script");e.id="pfdNomJs";e.src=s.replace(/defunt-bloc\.js(\?.*)?$/,"nom-cherche.js");document.head.appendChild(e)}}catch(x){}})();
(function(){
 var st=document.createElement("style");
 st.textContent='.pfdMenu{position:absolute;left:0;right:0;top:100%;z-index:80;background:#fff;border:1px solid #d2d2d7;border-radius:14px;margin-top:6px;box-shadow:0 10px 30px rgba(0,0,0,.10);overflow:hidden;max-height:min(420px,60vh);overflow-y:auto;text-align:left}'
  +'.pfdMenu button{display:block!important;width:100%!important;text-align:left!important;background:#fff!important;border:0!important;border-top:1px solid #f0f0f2!important;border-radius:0!important;padding:12px 16px!important;min-height:48px!important;font:600 17px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif!important;color:#1d1d1f!important;cursor:pointer;box-shadow:none!important}'
  +'.pfdMenu button:first-child{border-top:0!important}.pfdMenu button:hover,.pfdMenu button.on{background:#f5f8ff!important}'
  +'.pfdMenu button small{display:block!important;font-weight:500!important;font-size:14px!important;color:#6e6e73!important;margin-top:1px!important}'
  +'.pfdMenu.pfdIn{position:static!important;box-shadow:none!important;margin:8px 0 4px!important;max-height:none!important}'
  +'.pfdMenu p{margin:0;padding:12px 16px;color:#6e6e73;font-size:15px}'
  +'@media print{.pfdMenu{display:none!important}}';
 document.head.appendChild(st);
 var $=function(i){return document.getElementById(i)};
 var esc=function(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
 var q=null,dl=null,menu=null,L=[],idx=-1;
 function ok(t,txt){ if(window.PFNOM) return PFNOM.ok(t,txt);
  var n=function(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim()};
  var w=n(txt).split(" ");return n(t).split(" ").filter(Boolean).every(function(m){return w.some(function(x){return x.indexOf(m)===0})}); }
 function fermer(){ if(menu){menu.remove();menu=null;} L=[];idx=-1; }
 var src=null;
 function choisir(v){ fermer(); q.value=v; q.dispatchEvent(new Event("input",{bubbles:true})); q.dispatchEvent(new Event("change",{bubbles:true})); }
 function montrer(ev){ fermer(); src=(ev&&ev.currentTarget&&ev.currentTarget.nodeType===1)?ev.currentTarget:q; var NOM=src!==q; if(!q) return; var t=src.value.trim(); if(t.replace(/\s/g,"").length<2||!dl) return;
  var O=[].slice.call(dl.options);
  if(O.some(function(o){return o.value===t})) return;
  if(NOM&&!O.length) return;                 /* déjà choisi : rien à proposer */
  L=O.filter(function(o){return ok(t,o.value+" "+(o.getAttribute("data-k")||""))}).slice(0,8);
  var hote=src.parentNode; if(getComputedStyle(hote).position==="static") hote.style.setProperty("position","relative","important");
  menu=document.createElement("div"); menu.className="pfdMenu no-pf"; menu.setAttribute("role","listbox");
  menu.innerHTML=L.length?L.map(function(o,i){ var v=o.value.split(" · "), k=o.getAttribute("data-k");
     return '<button type="button" role="option" data-i="'+i+'">'+esc(v[0])+(k?' <span style="font-weight:500;color:#6e6e73">née '+esc(k)+'</span>':'')+(v.length>1?'<small>'+esc(v.slice(1).join(" · "))+'</small>':'')+'</button>'; }).join("")
    :(O.length&&!NOM?'<p>Aucun défunt à ce nom dans les dossiers. Remplissez à la main ci-dessous.</p>':'');
  if(NOM){ if(!L.length){menu=null;return} menu.classList.add("pfdIn"); }   /* l'agence 16/12 19 h 23 : juste les noms, sans phrase ; la liste pousse les cases au lieu de passer par-dessus */
  if(!menu.innerHTML){menu=null;return}
  hote.appendChild(menu);
  menu.addEventListener("mousedown",function(e){e.preventDefault()});    /* garder la case active pendant le toucher */
  menu.addEventListener("click",function(e){if(e.target.closest("button[data-x]")){fermer();return}var b=e.target.closest("button[data-i]");if(b)choisir(L[+b.dataset.i].value)}); }
 function brancher(){ var x=$("dosQ"); if(!x||x===q) return; var l=x.getAttribute("list"); if(!l) return;
  q=x; dl=$(l); q.removeAttribute("list"); q.setAttribute("autocomplete","off");
  q.addEventListener("input",montrer); q.addEventListener("focus",montrer);
  q.addEventListener("blur",function(){setTimeout(fermer,150)});
  q.addEventListener("keydown",function(e){ if(!menu||!L.length) return;
   if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); idx=(idx+(e.key==="ArrowDown"?1:-1)+L.length)%L.length;
    [].forEach.call(menu.querySelectorAll("button"),function(b,i){b.classList.toggle("on",i===idx)}); }
   else if(e.key==="Enter"&&(idx>=0||L.length===1)){ e.preventDefault(); choisir(L[idx>=0?idx:0].value); }
   else if(e.key==="Escape") fermer(); }); }
 /* 16/12 soir (l'agence) : on tape le NOM d'abord, et les défunts déjà rentrés sont proposés juste sous la case NOM.
    La page donne sa case par window.PFDEF.nomField() ; la recherche « Déjà rentré ? » est alors cachée. */
 function brancherNom(){ var f=window.PFDEFnom&&window.PFDEFnom(); if(!f||f.dataset.pfdNom) return; f.dataset.pfdNom="1"; f.setAttribute("autocomplete","off");
  f.addEventListener("input",montrer); f.addEventListener("blur",function(){setTimeout(fermer,150)});
  f.addEventListener("keydown",function(e){ if(!menu||!L.length||src!==f) return;
   if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); idx=(idx+(e.key==="ArrowDown"?1:-1)+L.length)%L.length;
    [].forEach.call(menu.querySelectorAll("button[data-i]"),function(b,i){b.classList.toggle("on",i===idx)}); }
   else if(e.key==="Enter"&&idx>=0){ e.preventDefault(); choisir(L[idx].value); }
   else if(e.key==="Escape") fermer(); }); }
 new MutationObserver(function(){brancherNom()}).observe(document.documentElement,{childList:true,subtree:true});
 var n=0,iv=setInterval(function(){brancher();brancherNom();if(++n>120)clearInterval(iv)},250);
 document.addEventListener("DOMContentLoaded",brancher);
})();
/* 15/12/2026 : le retour « ‹ Dossier » du bandeau (porte d'entrée dossier.html) vit dans dossier-barre.js, chargé ici pour toutes les pages. */
(function(){try{var s=document.currentScript&&document.currentScript.src;if(!s||document.getElementById("pfdBarreJs"))return;var e=document.createElement("script");e.id="pfdBarreJs";e.src=s.replace(/defunt-bloc\.js(\?.*)?$/,"dossier-barre.js");document.head.appendChild(e)}catch(x){}})();
/* 15/12/2026 nuit : repère « ✓ déjà rempli » / « ✎ à compléter » sur les libellés (deja-rempli.js), pour toutes ces pages. */
(function(){try{var s=document.currentScript&&document.currentScript.src;if(!s||document.getElementById("pfdDrJs"))return;var e=document.createElement("script");e.id="pfdDrJs";e.src=s.replace(/defunt-bloc\.js(\?.*)?$/,"deja-rempli.js");document.head.appendChild(e)}catch(x){}})();
/* 16/12/2026 : la photo du défunt à côté de son nom (bandeau, recherches), pour toutes ces pages (photo-defunt.js). */
(function(){try{var s=document.currentScript&&document.currentScript.src;if(!s||document.getElementById("pfdPhJs")||window.PFPHOTO)return;if(!window.PFDOSSIER){var d=document.createElement("script");d.async=false;d.src=s.replace(/defunt-bloc\.js(\?.*)?$/,"dossier-defunt.js");document.head.appendChild(d)}var e=document.createElement("script");e.async=false;e.id="pfdPhJs";e.src=s.replace(/defunt-bloc\.js(\?.*)?$/,"photo-defunt.js");document.head.appendChild(e)}catch(x){}})();
