/* 25/12/2026 (EN ESSAI) — « ÇA M'A GÊNÉ » : l'équipe dit ce qui coince dans l'appli, au moment où ça coince.
   Un petit bouton, tout en bas de chaque page, toujours au même endroit. On touche une réponse ou on écrit une phrase, on envoie, c'est tout.
   Les phrases se lisent à un seul endroit : la vue d'ensemble (vue.html#genes), rangées par page. « Réglé » efface la phrase.

   CE QUI EST GARDÉ : le nom de la page, la phrase, le jour. JAMAIS la personne, le poste, l'heure, ni l'adresse de la page (elle porte un nom de défunt).
   CE N'EST PAS ANONYME, et l'appli ne le dit pas : elle dit « Votre nom n'est pas noté, mais on peut parfois deviner qui écrit », et « En savoir plus » dit tout
     (25/12/2026, avis réglementation : information écrite de l'équipe avant la mise en service). À quelques-uns, une phrase se reconnaît ; Microsoft garde
     l'heure et le compte de chaque écriture (celui de l'agence, commun à l'équipe) ; et ce compte ouvre la liste. Ne jamais promettre plus.
   RIEN SUR UNE FAMILLE : avant l'envoi, ce qui ressemble à un nom, un téléphone, une adresse mail ou une date est remplacé par « … », et la personne
     relit avant de renvoyer. Un nom tapé tout en minuscules peut passer, sauf celui du défunt ouvert.
   RANGÉ : liste « Cache appli » (elle existe déjà), ligne « genes », colonne Json = {"v":1,"L":[{"i":numéro au hasard,"j":"AAAA-MM-JJ","p":page,"t":phrase}]}.
     Relue juste avant d'écrire (If-Match). GARDE jours au plus, puis effacée à l'écriture suivante ; la vue ne la montre plus dès ce jour-là.
   ?demo : gardé le temps de la visite, rien n'est écrit.
   PFGENE.ouvrir() · .lire(jeton) → les phrases, la dernière d'abord · .regler(numéro,jeton) → de quoi annuler · .nettoyer(texte) → {t, n}
   .porte(E) et .page(E) → le HTML de la vue, E = {e:"attente"|"ok"|"ko", L, occ} */
(function(){
 "use strict";
 if(window.PFGENE) return;
 var GARDE=90, MAX=200, TITRE="genes", KD="pfb_demo_genes", CA="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/"+encodeURIComponent("Cache appli")+"/items";
 var VITE=["Je ne trouve pas","C'est trop long","Ça n'a pas marché"];
 /* « En savoir plus » : les mots exacts comptent, ne pas les raccourcir sans redemander l'avis réglementation */
 var SAVOIR=["Un problème avec une personne ? Parlez-en directement à la gérante.",
  "Ce bouton sert à améliorer l'outil. Il est facultatif, et ne pas l'utiliser n'a aucune conséquence.",
  "Nous gardons la page, votre phrase et le jour, 90 jours au plus. Votre nom n'est pas noté, mais nous sommes peu nombreux : on peut parfois deviner qui a écrit, et Microsoft garde l'heure et le compte utilisé.",
  "Les deux personnes qui ont accès à la vue d'ensemble lisent les phrases. Toute l'équipe peut ouvrir la liste. Elle ne sert jamais à juger le travail de quelqu'un.",
  "Responsable : Pompes Funèbres BURKHARD (intérêt légitime : améliorer l'outil). Pour voir, corriger, effacer une phrase ou vous y opposer : contact@pf-burkhard.fr. Réclamation possible : cnil.fr."];
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var bas=function(v){ return S(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(); };
 var DEMO=false; try{ DEMO=new URLSearchParams(location.search).has("demo")||sessionStorage.getItem("pfb_demo")==="1"; }catch(e){}
 var jour=function(n){ var d=new Date(); d.setDate(d.getDate()+(n||0)); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };

 /* ---------- la page, par son nom et rien d'autre ---------- */
 var PAGES={"index.html":"Accueil","afaire":"À faire","annuaire":"Annuaire","cercueils.html":"Nos cercueils","commander.html":"Commander","contrats.html":"Contrats obsèques","dossier.html":"Page d'un défunt","encaissements":"Encaissements","fiche-mission.html":"Fiches mission","formulaires.html":"Bons","info-dossier":"Info de dossier","keskastel.html":"Marbrerie de Keskastel","mails.html":"Mails","mairie.html":"Écrire à la mairie","missions":"Fiches mission","necro":"Nécro & avis","planning":"Planning","porteurs.html":"Porteurs","scans.html":"Scans à ranger","stats":"Statistiques","stock.html":"Stock","suivi":"Suivis"};
 function page(){ var p=location.pathname.replace(/index\.html$/,"").replace(/\/$/,"").split("/").pop(), n=Object.prototype.hasOwnProperty.call(PAGES,p)?PAGES[p]:PAGES["index.html"];
  if(n==="Suivis"){ try{ var s=PFLIEU.nom(); if(/^(Urnes|Gravures|Médaillons|Keskastel|Marbrerie|Scellés)$/.test(s)) n="Suivis, "+s; }catch(e){} } return n; }

 /* ---------- rien sur une famille ---------- */
 var LETTRE="A-Za-zÀ-ÖØ-öø-ÿŒœ", MOT="[A-ZÀ-ÖØ-ÞŒ]["+LETTRE+"'’-]+";
 /* mots écrits en majuscules ou avec une majuscule sans être le nom d'une famille */
 var CONNUS={}; ("ava sms pdf ok url wifi gps pc usb qr word excel outlook microsoft teams internet iphone android mac google facebook libra memoria republicain lorrain burkhard pompes funebres prestim simo funico js dt keskastel marbrerie forbach behren sarrebruck saint sainte avold metz sarreguemines freyming merlebach moselle allemagne france behren-les-forbach saint-avold "
  +"accueil planning suivis suivi necro avis info dossier dossiers scans stock annuaire porteurs commander encaissements statistiques bons mails mairie fiches mission crematorium cimetiere eglise urgent urne urnes gravure gravures medaillon medaillons "
  +"lundi mardi mercredi jeudi vendredi samedi dimanche janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre "
  +"pas plus rien jamais toujours trop tout tous toute toutes deux trois fois non oui bug impossible encore merci bonjour nul tres mal lent long complique chaque page bouton texte petit gros "
  +"je j'ai tu il elle on nous vous ils elles le la les l'appli un une des du de ce cet cette ces ca c'est ne n'est se sur sous dans pour par avec sans quand comment pourquoi qui que quoi et ou mais si a au aux y en est sont faut enregistrer envoyer annuler imprimer nouveau nouvelle").split(" ").forEach(function(m){ CONNUS[m]=1; });
 var connu=function(m){ return !!CONNUS[bas(m).replace(/’/g,"'")]; };
 function defunts(){ var L=[]; try{ L.push(new URLSearchParams(location.hash.slice(1)).get("defunt")); }catch(e){} try{ L.push(PFSAISIE.nomActuel()); }catch(e){} return L.map(S).filter(Boolean); }
 function nettoyer(t){ var n=0, x=function(){ n++; return "…"; }; t=S(t).slice(0,MAX);
  t=t.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g,x).replace(/\+?\d(?:[ .\-/]?\d){8,}/g,x).replace(/\b\d{1,2}[/.\-]\d{1,2}[/.\-]\d{2,4}\b/g,x);
  /* le défunt ouvert : chaque mot de son nom, écrit n'importe comment */
  var D={}; defunts().forEach(function(d){ bas(d).split(/[\s-]+/).forEach(function(m){ if(m.length>2&&!/^(nee?|des|les|van|von|der)$/.test(m)) D[m]=1; }); });
  t=t.replace(new RegExp("["+LETTRE+"]+","g"),function(m){ return D[bas(m)]?x():m; });
  /* M. / Mme / famille … + un mot à majuscule */
  t=t.replace(new RegExp("(^|[^"+LETTRE+"])(M\\.|Mr\\.?|Mme|Mlle|[Mm]onsieur|[Mm]adame|[Mm]ademoiselle|[Ff]amille|[Dd]éfunte?)((?: (?:de|du|des|la|le|van|von|der))*(?: "+MOT+")+)","g"),function(tout,a,c,noms){ return noms.trim().split(" ").every(function(m){ return connu(m); })?tout:a+c+" "+x(); });
  var majuscules=t.replace(new RegExp("[^"+LETTRE+"]","g"),""), crie=majuscules.length>6&&majuscules===majuscules.toUpperCase();   /* tout est tapé en majuscules : elles ne veulent plus rien dire */
  if(!crie){
   t=t.replace(new RegExp("(^|[^"+LETTRE+"])("+MOT+"(?: "+MOT+")+)(?!["+LETTRE+"])","g"),function(tout,a,suite){ var R=[], V=[], vide=function(){ if(V.length>1) R.push(x()); else R=R.concat(V); V=[]; };   /* deux mots inconnus à majuscule qui se suivent */
    suite.split(" ").forEach(function(m){ if(connu(m)){ vide(); R.push(m); } else V.push(m); }); vide(); return a+R.join(" "); });
   t=t.replace(new RegExp("(^|[^"+LETTRE+"'’-])([A-ZÀ-ÖØ-ÞŒ][A-ZÀ-ÖØ-ÞŒ'’-]{2,})(?!["+LETTRE+"])","g"),function(tout,a,m){ return connu(m)?tout:a+x(); }); }
  return {t:t.replace(/…(?:[ -]?…)+/g,"…"),n:n}; }

 /* ---------- la ligne partagée ---------- */
 var frais=function(L){ var lim=jour(-GARDE); return (Array.isArray(L)?L:[]).filter(function(x){ return x&&S(x.t)&&S(x.j)>=lim; }); };
 var cleJson=function(f){ return Object.keys(f||{}).filter(function(x){ return /^json$/i.test(x); })[0]||"Json"; };
 async function gx(m,u,t,corps,h){ var c=new AbortController(), fin=setTimeout(function(){ c.abort(); },15000);
  try{ var r=await fetch(u,{method:m,cache:"no-store",signal:c.signal,headers:Object.assign({Authorization:"Bearer "+t},corps?{"Content-Type":"application/json"}:{},h||{}),body:corps?JSON.stringify(corps):undefined});
   if(!r.ok){ var e=new Error("Cache appli "+r.status); e.status=r.status; throw e; } var x=await r.text(); return x?JSON.parse(x):{}; } finally{ clearTimeout(fin); } }
 async function ligne(t){ var u=CA+"?$expand=fields&$top=200", it=null; while(u&&!it){ var j=await gx("GET",u,t); it=(j.value||[]).filter(function(x){ return bas((x.fields||{}).Title)===TITRE; })[0]||null; u=j["@odata.nextLink"]; }
  if(!it) return {it:null,o:{v:1,L:[]}}; var o=null; try{ o=JSON.parse(it.fields[cleJson(it.fields)]||"{}"); }catch(e){} if(!o||typeof o!=="object"||o.L&&!Array.isArray(o.L)) throw new Error("ligne illisible, rien n'a été modifié"); o.L=o.L||[]; return {it:it,o:o}; }
 function exemples(){ var L; try{ L=JSON.parse(sessionStorage.getItem(KD)||"null"); }catch(e){} return Array.isArray(L)?L:[{i:"a",j:jour(-1),p:"Planning",t:"Je ne trouve pas comment changer l'heure"},{i:"b",j:jour(-2),p:"Planning",t:"C'est écrit trop petit"},{i:"c",j:jour(-3),p:"Nécro & avis",t:"C'est trop long"}]; }
 async function changer(fn,jeton){ if(DEMO){ var D=exemples(); D=fn(D)||D; try{ sessionStorage.setItem(KD,JSON.stringify(D)); }catch(e){} return; }
  var t=await jeton(["Sites.ReadWrite.All"]);
  for(var k=0;k<3;k++){ var x=await ligne(t), L=frais(x.o.L); x.o.L=fn(L)||L; var json=JSON.stringify(x.o);
   try{ if(x.it){ var ch={}; ch[cleJson(x.it.fields)]=json; await gx("PATCH",CA+"/"+x.it.id+"/fields",t,ch,x.it["@odata.etag"]?{"If-Match":x.it["@odata.etag"]}:null); } else await gx("POST",CA,t,{fields:{Title:TITRE,Json:json}}); return; }
   catch(e){ if(e.status!==412&&e.status!==409) throw e; } }
  throw new Error("quelqu'un écrivait en même temps"); }
 var sansLui=function(i){ return function(L){ return L.filter(function(x){ return x.i!==i; }); }; };
 async function lire(jeton){ return frais(DEMO?exemples():(await ligne(await jeton(["Sites.Read.All"]))).o.L).reverse(); }
 async function regler(i,jeton){ var g=null, k=0; await changer(function(L){ L.forEach(function(x,n){ if(x.i===i){ g=x; k=n; } }); return sansLui(i)(L); },jeton);
  return function(){ return changer(function(L){ if(g&&!L.some(function(x){ return x.i===i; })) L.splice(k,0,g); },jeton); }; }
 var jetonPage=function(sc){ if(!window.PFEQUIPE||!PFEQUIPE.jeton) return Promise.reject(new Error("page à recharger")); return PFEQUIPE.jeton(sc); };

 /* ---------- la petite fenêtre ---------- */
 var CSS="#pfgeB{display:flex;justify-content:center;padding:26px 16px 22px;clear:both;grid-column:1/-1}"
  +"#pfgeB button{font:600 16px/1.2 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#43506a;background:#fff;border:1px solid #d5d9e3;min-height:44px;padding:0 20px;cursor:pointer;border-radius:22px}#pfgeB button:hover{background:#f0f3f8}#pfgeB.serre{padding:4px 16px}"
  +"#pfge{position:fixed;inset:0;z-index:2147482500;background:rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;padding:16px}"
  +"#pfge form{position:relative;box-sizing:border-box;width:100%;max-width:480px;max-height:92vh;overflow:auto;margin:0;padding:24px;background:#fff;color:#1d2b4a;border-radius:24px;box-shadow:0 20px 60px rgba(0,0,0,.18);font:17px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;text-align:left}"
  +"#pfge h2{margin:0 48px 16px 0;padding:0;font-size:23px;line-height:1.2;font-weight:700;color:#1d2b4a}#pfge button{font:inherit;cursor:pointer;border:0;margin:0}"
  +"#pfge .x{position:absolute;top:16px;right:16px;width:44px;height:44px;padding:0;border-radius:50%;background:#f5f5f7;color:#5b6477;font-size:18px}"
  +"#pfge .v{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}#pfge .v button{min-height:46px;padding:0 16px;border-radius:14px;background:#e8f1fd;color:#0062c4;font-weight:600}#pfge .v button[aria-pressed=true]{background:#fff;box-shadow:inset 0 0 0 2px #0071e3}"
  +"#pfge textarea{display:block;box-sizing:border-box;width:100%;min-height:96px;margin:0;padding:12px 14px;border:1.5px solid #c9ced9;border-radius:14px;background:#fff;color:inherit;font:inherit;font-size:18px;resize:none}"
  +"#pfge p{margin:12px 0 16px;font-size:15.5px;color:#5b6477}#pfge p.er{margin:12px 0 0;color:#8a4b00;font-weight:600}#pfge p.er:empty{display:none}"
  +"#pfge .go{display:block;width:100%;min-height:54px;border-radius:15px;background:#0071e3;color:#fff;font-size:19px;font-weight:700}#pfge .go:disabled{opacity:.6;cursor:progress}"
  +"#pfge .sv{display:block;min-height:44px;margin:8px auto -10px;padding:0 14px;background:none;color:#0062c4;font-size:16px}#pfge #pfgeS{padding-top:10px}#pfge #pfgeS p{margin:0 0 10px}#pfge #pfgeS p:first-child{color:#1d2b4a;font-weight:600}"
  +"#pfgeT{position:fixed;left:50%;bottom:calc(28px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147482600;display:flex;align-items:center;gap:6px;width:max-content;max-width:94vw;box-sizing:border-box;padding:6px 8px 6px 18px;border-radius:16px;background:#fff;color:#1d2b4a;box-shadow:0 8px 30px rgba(29,43,74,.25);font:600 17px -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif}#pfgeT button{font:inherit;color:#0062c4;background:none;border:0;min-height:44px;padding:0 12px;cursor:pointer}"
  +"body:has(#pfNav) #pfgeT{bottom:calc(120px + env(safe-area-inset-bottom))}body:has(#pfge) #pfRetour{display:none!important}"
  +"#pfgeB button:focus-visible,#pfge :focus-visible,#pfgeT button:focus-visible{outline:3px solid rgba(0,113,227,.45);outline-offset:2px}"
  +"@media(max-width:700px){body:has(#pfRetour):not(:has(#pfNav)) #pfgeB{padding-bottom:88px}#pfge{align-items:flex-end;padding:0}#pfge form{max-width:none;border-radius:24px 24px 0 0;padding:22px 18px calc(20px + env(safe-area-inset-bottom))}}@media print{#pfgeB,#pfge,#pfgeT{display:none!important}}";
 function style(){ if(document.getElementById("pfgeCss")) return; var s=document.createElement("style"); s.id="pfgeCss"; s.textContent=CSS; document.head.appendChild(s); }
 function message(t,defaire){ var v=document.getElementById("pfgeT"); if(v) v.remove(); var d=document.createElement("div"); d.id="pfgeT"; d.className="no-pf"; d.setAttribute("role","status"); d.innerHTML="<span>"+esc(t)+"</span>"+(defaire?'<button type="button">Annuler</button>':'');
  document.body.appendChild(d); var fin=setTimeout(function(){ d.remove(); },defaire?8000:3500), b=d.querySelector("button");
  if(b) b.onclick=async function(){ clearTimeout(fin); b.disabled=true; try{ await defaire(); message("✓ Annulé"); }catch(e){ console.warn("gêne",e); message("⚠️ Pas annulé",defaire); } }; }
 function ouvrir(){ if(document.getElementById("pfge")) return; style(); var m=document.getElementById("pfgeT"); if(m) m.remove(); var ou=page(), avant=document.activeElement, occ=false, w=document.createElement("div"); w.id="pfge"; w.className="no-pf";
  w.innerHTML='<form role="dialog" aria-modal="true" aria-labelledby="pfgeH" novalidate><button type="button" class="x" aria-label="Fermer">✕</button><h2 id="pfgeH">Qu\'est-ce qui vous a gêné ?</h2><div class="v">'+VITE.map(function(t){ return '<button type="button" aria-pressed="false">'+esc(t)+'</button>'; }).join("")+'</div>'
   +'<textarea maxlength="'+MAX+'" aria-labelledby="pfgeH" aria-describedby="pfgeP" autocomplete="off"></textarea><p class="er" role="alert"></p><p id="pfgeP">Votre nom n\'est pas noté, mais on peut parfois deviner qui écrit. Parlez de l\'outil, sans nom de collègue ni de famille.</p><button type="submit" class="go">Envoyer</button>'
   +'<button type="button" class="sv" aria-expanded="false" aria-controls="pfgeS">En savoir plus</button><div id="pfgeS" hidden>'+SAVOIR.map(function(t){ return '<p>'+esc(t)+'</p>'; }).join("")+'</div></form>';
  document.body.appendChild(w); var T=w.querySelector("textarea"), er=w.querySelector(".er"), go=w.querySelector(".go"), V=[].slice.call(w.querySelectorAll(".v button"));
  var voir=function(){ V.forEach(function(b){ b.setAttribute("aria-pressed",String(S(T.value)===b.textContent)); }); };
  var fermer=function(){ if(occ) return; w.remove(); document.removeEventListener("keydown",touche,true); try{ if(avant&&avant.isConnected) avant.focus({preventScroll:true}); }catch(e){} };
  var touche=function(e){ if(e.key==="Escape"){ e.stopPropagation(); fermer(); return; } if(e.key!=="Tab") return; var F=[].slice.call(w.querySelectorAll("button:not(:disabled),textarea")), i=F.indexOf(document.activeElement); if(e.shiftKey?i<=0:i===F.length-1){ e.preventDefault(); F[e.shiftKey?F.length-1:0].focus(); } };
  document.addEventListener("keydown",touche,true); w.querySelector(".x").focus({preventScroll:true});   /* pas la case : au téléphone, le clavier cacherait les réponses toutes prêtes */
  T.addEventListener("input",function(e){ e.stopPropagation(); er.textContent=""; voir(); });   /* la page dessous ne compte pas ces lettres comme sa saisie */
  w.addEventListener("click",function(e){ if(e.target===w&&!S(T.value)||e.target.closest(".x")) return fermer(); var s=e.target.closest(".sv"); if(s){ var d=w.querySelector("#pfgeS"); d.hidden=!d.hidden; s.setAttribute("aria-expanded",String(!d.hidden)); if(!d.hidden) d.scrollIntoView({block:"nearest"}); return; } var b=e.target.closest(".v button"); if(!b||occ) return;
   var a=S(T.value); T.value=!a||VITE.indexOf(a)>=0?(a===b.textContent?"":b.textContent):(a+". "+b.textContent).slice(0,MAX); er.textContent=""; voir(); });
  w.firstChild.addEventListener("submit",async function(e){ e.preventDefault(); e.stopPropagation(); if(occ) return; var r=nettoyer(T.value);
   if(!r.t.replace(/[….,;:!?\s]/g,"")){ T.value=""; er.textContent=r.n?"Dites-le sans nom ni numéro.":"Touchez une réponse ou écrivez une phrase."; voir(); T.focus(); return; }
   if(r.n){ T.value=r.t; er.textContent="Un nom, un numéro ou une date a été remplacé par « … ». Relisez, puis envoyez."; return; }
   occ=true; go.disabled=T.disabled=true; go.textContent="Envoi…"; er.textContent=""; var i=Math.random().toString(36).slice(2,10);
   try{ await changer(function(L){ if(!L.some(function(x){ return x.i===i; })) L.push({i:i,j:jour(),p:ou,t:r.t}); },jetonPage); occ=false; fermer(); message("✓ Merci, c'est envoyé",function(){ return changer(sansLui(i),jetonPage); }); }
   catch(x){ console.warn("gêne",x); occ=false; go.disabled=T.disabled=false; go.textContent="Réessayer"; er.textContent="Pas envoyé. Votre phrase est toujours là."; } }); }

 /* ---------- la vue d'ensemble : une ligne s'il y a quelque chose, puis les phrases par page ---------- */
 var PANNE='<div class="pb"><span>⚠️ Les phrases de l\'équipe n\'ont pas pu être lues</span><button type="button" class="k d" data-k="gre" data-a="grelire">Réessayer</button></div>';
 function porte(E){ if(E.e==="ko") return '<section class="c">'+PANNE+'</section>'; if(E.e!=="ok"||!E.L.length) return ""; var x=E.L[0];
  return '<a class="c lb pdec" data-k="gen" data-a="agence" href="#genes"><span class="ic" aria-hidden="true">🙋</span><span class="tx"><span class="nm">Ce qui gêne l\'équipe</span><span class="qu">'+esc(x.p)+' : « '+esc(x.t)+' »</span></span><span class="ch" aria-hidden="true">›</span></a>'; }
 function pageVue(E){ if(E.e==="ko") return '<section class="c rep">'+PANNE+'</section>'; if(E.e!=="ok") return '<section class="c rep"><p class="rien" style="color:var(--gris)">Lecture…</p></section>'; if(!E.L.length) return '<section class="c rep"><p class="rien">✓ Rien à régler</p></section>';
  var G={}, O=[]; E.L.forEach(function(x){ if(!G[x.p]){ G[x.p]=[]; O.push(x.p); } G[x.p].push(x); }); O.sort(function(a,b){ return G[b].length-G[a].length; });   /* la page qui gêne le plus d'abord */
  return O.map(function(p){ return '<h2 class="gt">'+esc(p)+'</h2><section class="c liste"><ul>'+G[p].map(function(x){ return '<li class="l"><div class="lb"><span class="tx"><span class="nm">'+esc(x.t)+'</span></span><button type="button" class="k d" data-k="gf'+esc(x.i)+'" data-a="gregle" data-v="'+esc(x.i)+'"'+(E.occ?" disabled":"")+' aria-label="Réglé : '+esc(x.t)+'">Réglé</button></div></li>'; }).join("")+'</ul></section>'; }).join(""); }

 window.PFGENE={ouvrir:ouvrir,lire:lire,regler:regler,nettoyer:nettoyer,porte:porte,page:pageVue,nom:page};

 /* ---------- le bouton : pas dans un cadre, une fenêtre Microsoft, ni sur la vue d'ensemble (c'est là qu'on lit) ---------- */
 try{ if(window.top!==window||/^msal/i.test(window.name||"")||/\/vue\.html$/.test(location.pathname)) return; }catch(e){ return; }
 function poser(){ if(document.getElementById("pfgeB")||!document.body) return; style(); var d=document.createElement("div"); d.id="pfgeB"; d.className="no-pf"+(page()==="Planning"?" serre":""); d.innerHTML='<button type="button">Ça m\'a gêné</button>'; d.firstChild.onclick=ouvrir; document.body.appendChild(d); }
 if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",poser); else poser();
})();
