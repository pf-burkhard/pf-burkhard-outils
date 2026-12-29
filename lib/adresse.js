/* 28/12/2026 (la direction : « qu'on puisse taper les adresses de chez les gens et les retrouver ») — RETROUVER UNE ADRESSE.
   Dans les cases de lieu, quand on tape une rue (« 12 rue… »), 3 adresses au plus sont proposées ; un geste remplit la case.
   Source : le service public français des adresses (Base Adresse Nationale, Géoplateforme de l'IGN), gratuit et sans clé. Rien de Google.
   Doc : https://cartes.gouv.fr/aide/fr/guides-utilisateur/utiliser-les-services-de-la-geoplateforme/geocodage
   Règles :
   - l'Annuaire d'abord : rien n'est demandé tant qu'un de ses lieux est proposé ;
   - seule la rue part, coupée du reste du texte (« chez Mme X, 12 rue Y » → « 12 rue Y ») : jamais un nom, ni le nom ou le genre du lieu ;
   - à partir de 6 lettres et après une pause de 0,4 s ; rien n'est gardé ni noté par l'appli ;
   - service absent, lent ou coupé : aucune proposition, on tape à la main comme avant. En ?demo : exemples inventés, rien ne part. */
(function(){
 if(window.PFADRESSE) return;
 var URL_="https://data.geopf.fr/geocodage/search", CASES='input[data-adr],input[data-k="avmA"],input[data-k="avmDe"],input[data-k="reposTxt"],input[data-k="mebL"],input[data-k="famL"],input[data-k="cerL"],input[data-k="urL"],input[data-k="repos"],input[data-k="meb"],input[data-k="lev"],input[data-k="dep"],input[data-i="repos"],input[data-i="meb"],input[data-i="lev"],input[data-i="dep"],#qL';
 var VOIE="rue|avenue|av|boulevard|bd|place|impasse|chemin|all[ée]e|route|cit[ée]|r[ée]sidence|lotissement|quai|square|passage|sentier|ruelle|faubourg|cours|clos";
 var RUE=new RegExp("(?:^|[\\s,·(])((?:\\d{1,4}\\s*(?:bis|ter|quater|[a-d])?\\s*,?\\s+)?(?:"+VOIE+")\\.?\\s+\\S.*)$","i");
 /* ce qui suit la rue et ne doit pas partir : une personne, un numéro de téléphone, un étage */
 var SUITE=/\s*(?:[,(·–-]\s*(?:m|mr|mme|mlle|monsieur|madame)\b|[,(·–-]?\s*(?:chez|famille|fam\.|t[ée]l|code|digicode|interphone|[ée]tage|appt|appartement|sonner)(?![a-zà-ÿ])|[,(·–-]?\s*(?:\+33|0)\s*[1-9](?:[\s.]*\d\d){2,}).*$/i;
 var demo=false; try{ demo=new URLSearchParams(location.search).has("demo"); }catch(e){}
 var EX=["12 Rue des Exemples 57000 Metz","12 Rue du Modèle 57600 Forbach","12 Rue de la Démo 57460 Behren-lès-Forbach"];
 /* la rue seule, et ce qui était écrit devant (gardé tel quel) */
 function couper(t){ t=String(t||""); var m=RUE.exec(t); if(!m) return null; var x=SUITE.exec(m[1]), b=x?m[1].slice(0,x.index):m[1], r=b.replace(/\s+/g," ").trim();
  return r.length<6?null:{avant:t.slice(0,t.length-m[1].length),rue:r.slice(0,120),apres:x?m[1].slice(x.index):""}; }
 async function chercher(rue,arret){
  if(demo) return EX.slice();
  /* lat et lon : le secteur de l'agence passe devant, sans rien exclure */
  var u=URL_+"?"+new URLSearchParams({q:rue,index:"address",autocomplete:"1",limit:"20",lat:"49.17",lon:"6.93"});
  var r=await fetch(u,{signal:arret,credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store"}); if(!r.ok) throw new Error("adresses "+r.status);
  /* la Moselle d'abord, puis les départements voisins, puis le reste */
  var pres=function(f){ var c=String(f&&f.properties&&f.properties.postcode||"").slice(0,2); return c==="57"?0:/^(54|55|67|88)$/.test(c)?1:2; };
  var L=((await r.json()).features||[]).map(function(f,i){ return [pres(f),i,f]; }).sort(function(a,b){ return a[0]-b[0]||a[1]-b[1]; }).map(function(x){ return x[2]; }).map(function(f){ return String(f&&f.properties&&f.properties.label||"").trim(); }).filter(Boolean);
  return L.filter(function(x,i){ return L.indexOf(x)===i; }).slice(0,3); }

 var boite=null, champ=null, sel=-1, L=[], avant="", apres="", attente=0, cours=null, muet=false;
 function css(){ if(document.getElementById("pfadCss")) return; var s=document.createElement("style"); s.id="pfadCss";
  s.textContent="#pfad{position:absolute;z-index:9000;box-sizing:border-box;background:#fff;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.18);overflow:hidden;font-size:16px;color:#1d1d1f}#pfad div{display:flex;align-items:center;min-height:48px;padding:8px 14px;border-top:1px solid #f0f0f2;cursor:pointer;line-height:1.3}#pfad div:first-child{border-top:0}#pfad p{margin:0;padding:8px 14px;font-size:14px;color:#6e6e73;border-top:1px solid #f0f0f2}#pfad p:first-child{border-top:0}#pfad div.on,#pfad div:hover{background:#e8f1fd}@media print{#pfad{display:none!important}}";
  document.head.appendChild(s); }
 function fermer(){ clearTimeout(attente); if(cours){ cours.abort(); cours=null; } if(boite){ boite.remove(); boite=null; } L=[]; sel=-1; }
 /* un lieu de l'Annuaire est déjà proposé sous la case */
 function annuaire(i){ var z=i.parentNode; return !!z&&[].some.call(z.querySelectorAll(".acl,.fSug"),function(b){ return !b.hidden&&b.offsetHeight>0; }); }
 function montrer(i){ css(); if(boite) boite.remove(); boite=document.createElement("div"); boite.id="pfad"; boite.setAttribute("role","listbox"); boite.setAttribute("aria-label","Adresses proposées");
  L.forEach(function(t,k){ var x=document.createElement("div"); x.setAttribute("role","option"); x.textContent=t; x.addEventListener("pointerdown",function(e){ e.preventDefault(); }); x.addEventListener("mousedown",function(e){ e.preventDefault(); }); x.addEventListener("click",function(){ prendre(k); }); boite.appendChild(x); });
  /* PF - Réglementation, 28/12 : le dire sous la case, dès qu'une rue est tapée */
  var mot=document.createElement("p"); mot.textContent="L'adresse seulement, sans nom."; boite.appendChild(mot);
  document.body.appendChild(boite); placer();
  var nav=document.getElementById("pfNav"), bas=innerHeight-(nav?nav.offsetHeight:0)-12, z=boite.getBoundingClientRect().bottom; if(z>bas) scrollBy({top:z-bas,behavior:"smooth"}); }   /* la liste ne reste pas cachée sous la barre du bas */
 function placer(){ if(!boite||!champ) return; if(!champ.isConnected){ fermer(); return; } var r=champ.getBoundingClientRect(); var p=document.body.getBoundingClientRect(), fixe=getComputedStyle(document.body).position!=="static";
  boite.style.left=(r.left+(fixe?-p.left:scrollX))+"px"; boite.style.top=(r.bottom+4+(fixe?-p.top:scrollY))+"px"; boite.style.width=r.width+"px"; }
 function choix(k){ sel=k; [].forEach.call(boite.querySelectorAll("div"),function(x,n){ x.classList.toggle("on",n===k); }); }
 function prendre(k){ var i=champ, v=avant+L[k]+apres; fermer(); if(!i) return; i.value=v; muet=true; try{ i.dispatchEvent(new Event("input",{bubbles:true})); i.dispatchEvent(new Event("change",{bubbles:true})); }finally{ muet=false; } }
 document.addEventListener("input",function(e){ var i=e.target; if(muet||!i||!i.matches||!i.matches(CASES)) return; fermer(); champ=i; var c=couper(i.value); if(!c) return; if(!annuaire(i)) montrer(i);
  attente=setTimeout(async function(){ if(annuaire(i)) fermer(); if(annuaire(i)||document.activeElement!==i) return; if(!boite) montrer(i);   /* PF - Réglementation, 29/12 : jamais un envoi sans le texte affiché avant */
   var a=cours=new AbortController(), t=setTimeout(function(){ a.abort(); },4000);
   try{ var R=await chercher(c.rue,a.signal); if(cours!==a||document.activeElement!==i) return; L=R; avant=c.avant; apres=c.apres; if(L.length&&!(L.length===1&&avant+L[0]+apres===i.value)) montrer(i); }
   catch(x){ if(cours===a) console.warn("adresses",x&&x.name); } finally{ clearTimeout(t); } },400); });
 document.addEventListener("keydown",function(e){ if(!boite||!L.length||e.target!==champ) return;
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); choix((sel+(e.key==="ArrowDown"?1:sel<0?0:-1)+L.length)%L.length); }
  else if(e.key==="Enter"&&sel>=0){ e.preventDefault(); e.stopPropagation(); prendre(sel); } else if(e.key==="Escape") fermer(); },true);
 document.addEventListener("focusout",function(e){ if(e.target===champ) setTimeout(function(){ if(document.activeElement!==champ) fermer(); },200); });
 addEventListener("resize",placer);
 window.PFADRESSE={couper:couper,chercher:chercher};
})();
