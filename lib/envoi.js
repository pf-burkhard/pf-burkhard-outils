/* 24/12/2026 (PF - MKT) : LA porte entre l'appli et le site. Tout ce que l'appli demande au site passe par ici, et nulle part ailleurs.
   Un seul envoi : le mail part, et l'avis paraît sur le site dans la foulée. Rien de plus à cliquer, rien de plus à taper.
   Une seule question à la famille, « Site internet et réseaux sociaux », Oui ou Non (choisie le 25/12/2026). Oui : l'avis sur le site, son espace hommage, où ses proches laissent un mot, et Facebook. Dessous, un menu fermé pour choisir à part.
     PFSITE.question(d, maj)        LA QUESTION, prête à poser dans la page. maj : ce que la page fait après un toucher (enregistrer, redessiner)
     PFSITE.repondu(d)              vrai si sa famille a répondu. Une photo arrivée après un oui : faux, on redemande. Moins de 18 ans et un oui : faux tant qu'on n'a pas noté qui l'a dit
     PFSITE.repondre(d, quoi, oui)  ce que fait un toucher. quoi : « tout », les deux boutons ; « site », « hommage » ou « reseaux », le menu
     PFSITE.libelle(d)              « Site : Oui · Espace hommage : Oui · Facebook : Oui », pour le journal du dossier. Avec qui et quand, c'est la preuve de la réponse : personne n'a rien à faire de plus. Pour un enfant, il dit aussi quels parents ont dit oui, et quel jour
     PFSITE.redessiner()            la question seule, à sa place : ce qui se tape ailleurs dans la page ne bouge pas
     PFSITE.partir(d, A, m, o)      LE SEUL APPEL, juste après le départ du mail. d : la saisie · A : avis(d), le texte final de l'affiche
                                    m = { dessin, affiche, photo }. dessin : une fonction qui rend l'affiche en texte (SVG), prête tout de suite. affiche, photo : un canvas, une image, un fichier, ou une fonction qui le rend. Une correction = le même appel
                                    L'envoi est gardé sur ce poste DÈS LE CLIC, avant l'image, qui prend plusieurs secondes sur un appareil lent. La page se quitte trop tôt : la suivante fait l'image, du même dessin, et finit l'envoi
                                    Il fait la fiche et les images, il envoie ; si le site ne répond pas, l'avis repart tout seul.
                                    Si d.site n'est pas « oui » : rien ne part, et l'avis déjà en ligne est retiré
                                    Rend { ico, texte, url } à montrer, ou null. Jamais d'erreur à attraper : le mail, lui, est déjà parti
     PFSITE.occupe()                vrai pendant cet appel, 20 secondes au plus : « Avis envoyé » reste à l'écran jusque-là, puis la page change toute seule comme avant (lib/navigation.js)
     PFSITE.reprendre(o)            ce qui n'était pas passé repart. L'accueil, la page du défunt et celle des avis l'appellent en s'ouvrant : rien à écrire
     PFSITE.file(o)                 ce qui attend sur ce poste, tel quel, sans rien envoyer
     PFSITE.neufs()                 les avis qu'on vient d'envoyer d'ici avec leur espace hommage : la page suivante ouvre d'elle-même la fenêtre du lien de la famille (hommages.js, 28/12/2026)
     PFSITE.retirer(d, o)           enlève l'avis et ferme son espace hommage. Le renvoyer remet tout, avec les mots
     PFSITE.veut(d)                 vrai si sa famille veut un espace hommage, et ne l'a pas fermé depuis
     PFSITE.propose(o)              vrai si le site ouvre des espaces hommage. UN SEUL RÉGLAGE, ET IL EST SUR LE SITE (ESPACE_HOMMAGE) : chacune de ses réponses le redit, l'appli suit toute seule.
                                    Éteint, ou pas encore su : l'avis paraît seul. Ni « Espace hommage » dans le menu, ni QR code, ni « Laissez un mot », et rien n'en est noté. En démonstration, tant qu'aucun site n'a répondu : vrai
     PFSITE.suivre(d, o)            LA RÉPONSE SUIT LE SITE. Sa famille ferme sa page sans nous le dire : à l'ouverture d'un avis déjà parti, on demande au site, sans rien montrer. Pas encore parti : on lui demande seulement s'il ouvre des espaces.
                                    Fermé : « Espace hommage » s'éteint, donc ni « Laissez un mot », ni QR code. Rend vrai si la page est à redessiner. Une question toutes les 5 minutes au plus : à appeler à chaque dessin
                                    Sans o : juste avant d'écrire le mail ou de faire la feuille. Attend la réponse, 4 secondes au plus, et repart avec ce qu'on sait
     PFSITE.bouton(d)               « Ouvrir son espace », « Fermer son espace », ou "" quand le site dit déjà la même chose que la réponse : pour un bouton qui renvoie l'avis sans mail
     PFSITE.adresse(d)              l'adresse de son espace hommage, celle du QR code et du mail : connue AVANT d'envoyer, même si le site est en panne. L'affiche en fait elle-même le QR code. "" si sa famille n'en demande pas : l'affiche part sans QR code
     PFSITE.page(d, exemple)        l'adresse de son avis quand il paraît seul, pour « L'avis en ligne » dans le mail. La même adresse ouvrira son espace, si sa famille le demande plus tard
     PFSITE.etat(d)                 { ico, texte, attente, url }, si une page veut le montrer
     PFSITE.ouvert()                faux tant que SITE et DROIT sont vides : l'appli reste exactement comme aujourd'hui
     PFSITE.appel(methode, chemin, corps, o)   une question au site, avec la connexion Microsoft de la personne
     (numero, fiche, images, photo, envoyer : ce dont partir() se sert)
   o = { jeton, garder, test, demo } : jeton([droit]) → le jeton Microsoft (jamais celui de Graph) ; garder(d) → enregistre la saisie partagée ;
     muet, facultatif : comme jeton, sans jamais ouvrir de fenêtre Microsoft ; test : l'avis reste hors des listes et s'efface au bout de 24 h ; demo : rien ne part, un exemple de réponse revient.
   d.site, d.reseaux : « oui » ou « non ». d.hommage : vrai ou faux. d.sitePh : la photo qu'il y avait quand sa famille a répondu. d._oui : ce qui était allumé avant un « Non ».
   d.parents, d.parentsLe : pour un enfant, qui a dit oui, et le jour où on l'a noté. Ils restent dans l'appli : le site ne les reçoit jamais. d.enfant : la question a déjà été posée en sachant son âge.
   d._site = { id, etat: "attente" | "en ligne" | "refus" | "retiré", version, quand, dit, url, ouvert, clos }. Jamais le lien privé de la famille : on le redemande au site quand il faut.
     ouvert, clos : le dernier mot du site sur l'espace hommage. clos = null, ou { par: "famille" | "agence" | "efface", le } : qui l'a fermé, et quand
   Aucun nom, aucune clé écrits ici (dépôt public). */
(function(){
 "use strict";
 if(window.PFSITE) return;
 var SITE="", DROIT="";   // « https://le-site » et « api://<identifiant>/Avis.Publier » : à remplir le jour de l'ouverture, une seule fois, ici
 var PANNE="Le site ne répond pas. L'appli réessaiera toute seule.", MIN=6e4, IMAGES=["affiche","petite","photo"];
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); }, dans=function(ms){ return new Promise(function(ok){ setTimeout(function(){ ok(false); },ms); }); }, rate=function(x){ console.warn("site",x&&x.message||x); }, panne=function(t){ return Object.assign(new Error(t),{panne:true}); };

 async function appel(methode,chemin,corps,o){
  var t="", h, r, j; try{ t=await o.jeton([PFSITE.DROIT]); }catch(x){ rate(x); } if(!t) throw panne("Connexion Microsoft à refaire. L'appli réessaiera toute seule.");
  h={Authorization:"Bearer "+t}; if(corps&&!(corps instanceof FormData)){ h["Content-Type"]="application/json"; corps=JSON.stringify(corps); }
  var stop=new AbortController(), fin=setTimeout(function(){ stop.abort(); },4e4);
  try{ r=await fetch(PFSITE.SITE.replace(/\/+$/,"")+chemin,{method:methode,headers:h,body:corps||undefined,signal:stop.signal,cache:"no-store"}); j=await r.json(); }catch(x){ throw panne(PANNE); }finally{ clearTimeout(fin); }
  if(!r.ok) throw Object.assign(new Error(S(j&&j.erreur)||PANNE),{code:r.status,panne:r.status>=500||r.status===429||r.status===401});   // 401 : la connexion a expiré, ça se reprend
  if(j&&typeof j.espace==="boolean"&&j.espace!==PFSITE.ESPACE){ PFSITE.ESPACE=j.espace; try{ localStorage.setItem(MEMOIRE,j.espace?"oui":"non"); }catch(x){} }
  return j; }

 /* ---------- le site ouvre-t-il des espaces hommage ? ----------
    Son dernier mot (PFSITE.ESPACE) reste sur ce poste : la page se dessine juste du premier coup. null : il n'a encore rien dit. */
 var MEMOIRE="pfsite-espace"; function retenu(){ var v=null; try{ v=localStorage.getItem(MEMOIRE); }catch(x){} return v==="oui"?true:v==="non"?false:null; }
 function propose(o){ var c=o||COMMENT; return typeof PFSITE.ESPACE==="boolean"?PFSITE.ESPACE:!!(c&&c.demo); }

 function numero(d){ d._site=d._site||{}; if(!d._site.id) d._site.id=crypto.randomUUID(); return d._site.id; }
 /* Le même calcul que le site (hommage/adresse.mjs) : 8 signes tirés du début du numéro. Aucun nom dans l'adresse. */
 function code(id){ var h=String(id).replace(/-/g,"").toLowerCase(), n=parseInt(h.slice(0,10),16), c=""; if(!/^[0-9a-f]{32}$/.test(h)) return null;
  for(var i=0;i<8;i++){ c="0123456789abcdefghjkmnpqrstvwxyz"[n%32]+c; n=Math.floor(n/32); } return c; }
 var courte=function(d){ return PFSITE.SITE.replace(/\/+$/,"")+"/h/"+code(numero(d)); };

 /* ---------- la question : « Site internet et réseaux sociaux », Oui ou Non ----------
    Choisie le 25/12/2026 : « juste site internet et réseaux sociaux, oui, non », et dessous « un menu où on peut choisir si on veut ou pas ». « Le moins d'écriture, le plus de facilité. »
    Oui : tout. Non : rien. Le menu allume ou éteint une seule chose ; fermé, il dit ce qui manque.
    « Oui » touché de nouveau ne rallume jamais ce qui a été éteint à part, ni la page que sa famille a fermée : pour cela, son interrupteur, et lui seul. Un « Non » touché par erreur, puis « Oui » : tout revient comme avant, même le lendemain.
    Une photo arrive après : on redemande, avec les deux boutons. L'interrupteur d'à côté ne répond pas à cette question-là.
    L'espace vit sur le site : l'allumer allume le site, éteindre le site l'éteint. Fermé par nous, le temps d'un accord entre proches : son interrupteur attend, il se rouvre depuis sa page.
    Le site n'en ouvre pas (propose) : sa ligne n'est pas là, et aucun geste ne touche à d.hommage. On ne note jamais une réponse à une question qui n'a pas été posée. */
 var LA=null, MENU=null, POUR=typeof location!=="undefined"&&/[#&]hommage=1(&|$)/.test(location.hash);   // la question à l'écran { d, maj } · l'avis dont le menu est ouvert · on vient de sa page pour ouvrir son espace : le menu est déjà déroulé
 var clos=function(d){ return d._site&&d._site.clos||null; }, tenu=function(d){ return !!clos(d)&&clos(d).par==="agence"; }, leJour=function(t){ return new Date(t).toLocaleDateString("fr-FR",{day:"numeric",month:"long",timeZone:"Europe/Paris"}).replace(/^1 /,"1er ").replace(" ","\u00a0"); };
 function veut(d){ return propose()&&d.site==="oui"&&!tenu(d)&&d.hommage===true; }
 function repondu(d){ return tranche(d)&&parents(d)!==""; }
 function tranche(d){ var dit=/^(oui|non)$/; return dit.test(d.site||"")&&dit.test(d.reseaux||"")&&!((d.site==="oui"||d.reseaux==="oui")&&d.photo==="1"&&d.sitePh!=="1"); }
 function repondre(d,quoi,oui){
  var avant=d.site==="oui"||d.reseaux==="oui", attend=avant&&!tranche(d), V=function(v){ return v?"oui":"non"; }, p=propose(), tous=function(e){ d.site=V(e.site); if(p) d.hommage=e.hommage; d.reseaux=V(e.reseaux); };
  if(quoi==="hommage"){ d.hommage=oui; if(oui) d.site="oui"; } else if(quoi!=="tout") d[quoi]=V(oui);
  else if(!oui){ if(avant) d._oui=Object.assign({site:d.site==="oui",reseaux:d.reseaux==="oui"},p?{hommage:d.hommage===true}:{}); tous({site:false,hommage:false,reseaux:false}); }
  else if(!avant){ tous(Object.assign({site:true,hommage:!clos(d),reseaux:true},d._oui)); if(p&&mineur(d)&&!(d._oui&&d._oui.hommage)) delete d.hommage; }   // un enfant : son espace ne s'ouvre jamais avec le reste. Ni oui ni non tant que ses parents n'ont pas répondu à cette question-là
  d.site=V(d.site==="oui"); d.reseaux=V(d.reseaux==="oui"); if(quoi==="tout"||!attend) d.sitePh=d.photo; }
 function libelle(d){ var o=function(v){ return v?"Oui":"Non"; }; return "Site : "+o(d.site==="oui")+(propose()?" · Espace hommage : "+o(veut(d)):"")+" · Facebook : "+o(d.reseaux==="oui")+(parents(d)?" · Accord de ses parents : "+parents(d)+(d.parentsLe?", le "+leJour(d.parentsLe):""):""); }
 /* fermé depuis le 27 décembre : « Oui » reste allumé pour l'avis, et une phrase dit pourquoi « Espace hommage » est éteint */
 function ferme(d){ var c=clos(d); return !c||veut(d)?"":tenu(d)?"Fermé par nous, le temps d'un accord entre proches. Il se rouvre depuis sa page.":"Fermé"+(c.le?" le "+leJour(c.le):"")+(c.par==="efface"?", tout est effacé":"")+". À rallumer seulement si sa famille le redemande."; }
 function manque(d){ var s=d.site==="oui", r=d.reseaux==="oui", p=propose(), c=p&&clos(d), L=[]; if(!tranche(d)||!s&&!r) return "";
  if(!s) return "Réseaux sociaux seulement"; if(!veut(d)&&!c&&!r) return "Site internet seulement";
  if(p&&!veut(d)) L.push(c?"espace hommage fermé"+(c.le?" le "+leJour(c.le):""):"sans espace hommage"); if(!r) L.push("sans réseaux sociaux");
  return L.join(", ").replace(/^./,function(x){ return x.toUpperCase(); }); }
 /* la page habille toutes ses étiquettes et tous ses champs : ici, chacun garde le sien (!important) */
 var CSS=".pfq .rsx .pick.pick{flex:1 1 0!important;font-family:inherit;line-height:1.3}.pfq .pick:focus-visible,.pfqM summary:focus-visible,.pfq .pfqL input:focus-visible{outline:3px solid #0071e3!important;outline-offset:3px}.pfqP{margin:0 0 12px;font-size:17px;line-height:1.45}.pfqN.pfqN{margin:14px 0 6px}"
  +".pfqM{margin:8px 0 0}.pfqM summary{display:flex;flex-wrap:wrap;align-items:center;gap:0 10px;min-height:48px;padding:6px 0;box-sizing:border-box;list-style:none;cursor:pointer;color:#0060c0;font-size:17px;font-weight:600;line-height:1.35}.pfqM summary::-webkit-details-marker{display:none}"
  +".pfqM summary i{width:8px;height:8px;margin-top:-5px;border:solid;border-width:0 2px 2px 0;transform:rotate(45deg)}.pfqM[open] summary i{margin-top:4px;transform:rotate(-135deg)}.pfqM summary small{flex-basis:100%;color:#1d1d1f;font-size:16px;font-weight:400}.pfqM[open] summary small{display:none}"
  +".pfq label.pfqL.pfqL{display:flex!important;align-items:center;justify-content:space-between;gap:16px;width:100%!important;max-width:none!important;min-height:60px;margin:0!important;padding:8px 0!important;box-sizing:border-box;border-top:1px solid #e5e5ea;color:#1d1d1f!important;font-size:17px!important;font-weight:600!important;line-height:1.35;cursor:pointer}.pfqL.pfqL small{display:block;color:#5c5c61!important;font-size:15px!important;font-weight:400!important}"
  +".pfq .pfqL.pfqL input{-webkit-appearance:none!important;appearance:none!important;position:relative;flex:none;width:52px!important;height:32px!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:16px!important;background:#8e8e93!important;box-shadow:none!important;cursor:pointer}.pfq .pfqL input:before{content:\"\";position:absolute;top:2px;left:2px;width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .18s}"
  +".pfq .pfqL.pfqL input:checked{background:#0071e3!important}.pfq .pfqL input:checked:before{transform:translateX(20px)}.pfq .pfqL input:disabled{opacity:.45;cursor:default}"
  +"@media(prefers-reduced-motion:reduce){.pfq .pfqL input:before{transition:none}}@media(forced-colors:active){.pfq .pfqL input{outline:1px solid}.pfq .pfqL input:before{background:CanvasText}.pfq .pfqL.pfqL input:checked{background:Highlight!important}}";
 /* « Ouvrir l'avis », touché depuis sa page : la question vient au milieu de l'écran. La page se redessine plusieurs fois en s'ouvrant : on y revient, jusqu'au premier geste de la personne */
 var VISE=POUR, MIRE=0; function viser(){ clearTimeout(MIRE); MIRE=setTimeout(function(){ var b=VISE&&document.querySelector('.pfq [data-parution="hommage"]'); if(b){ b.scrollIntoView({block:"center"}); b.focus({preventScroll:true}); } },150); }
 /* un enfant : on demande à ses deux parents, la photo comprise (phrases de PF - Réglementation, 28/12/2026). Son âge est déjà au dossier : ses deux dates, sinon celui que l'équipe a tapé. Pour un adulte, ou si on ne sait pas : pas un mot de plus.
    Après un oui, une seule case : qui l'a dit. L'avis attend qu'elle soit remplie, et le jour se note tout seul. parents(d) : null, il n'y a rien à noter ; "", c'est à noter ; sinon, ce qui est noté. La case porte data-k, comme toutes celles de la page « Nécro & avis » : c'est la page qui enregistre ce qu'on y tape.
    Ses dates tapées après la réponse : on ne savait pas encore que c'était un enfant. Son espace, allumé avec le reste, s'éteint, sauf s'il est déjà ouvert sur le site */
 function parents(d){ return mineur(d)&&(d.site==="oui"||d.reseaux==="oui")?S(d.parents):null; }
 function decouvre(d){ if(!mineur(d)||d.enfant) return; d.enfant=true; if(d.hommage===true&&!(d._site&&d._site.ouvert)) delete d.hommage; }
 var texte=function(t){ return S(t).replace(/[&<>"]/g,function(c){ return "&#"+c.charCodeAt(0)+";"; }); };
 function mineur(d){ var n=S(d.dob), m=S(d.dod), J=/^\d{4}-\d\d-\d\d$/, a=S(d.ageMan); return J.test(n)&&J.test(m)?m<(+n.slice(0,4)+18)+n.slice(4):/^\d+$/.test(a)&&+a<18; }
 function question(d,maj){ LA={d:d,maj:maj}; decouvre(d); if(VISE) viser(); if(!document.getElementById("pfqCss")){ var css=document.createElement("style"); css.id="pfqCss"; css.textContent=CSS; document.head.appendChild(css); }
  var r=tranche(d), oui=d.site==="oui"||d.reseaux==="oui", s=manque(d), B=function(v,t){ var la=r&&oui===v; return '<button type="button" class="pick no-pf'+(la?" on":"")+'" aria-pressed="'+la+'" data-parution="'+(v?"oui":"non")+'">'+t+'</button>'; },
   I=function(k,t,v,plus,attend){ return '<label class="pfqL"><span>'+t+'<small>'+plus+'</small></span><input type="checkbox" role="switch" data-parution="'+k+'"'+(v?" checked":"")+(attend?" disabled":"")+'></label>'; };
  return '<div class="pfq">'+(mineur(d)?'<p class="pfqP">Moins de 18 ans : demandez l\'accord de ses deux parents, photo comprise. Un seul parent, ou un désaccord : rien ne paraît, appelez la gérante. Aucun prénom de frère ou de sœur.</p>':"")+(oui&&!r?'<p class="pfqP">📷 Une photo est arrivée depuis. Toujours d\'accord ?</p>':"")+'<div class="rsx"><div class="picks" role="group" aria-label="Site internet et réseaux sociaux">'+B(true,"Oui")+B(false,"Non")+'</div></div>'+(parents(d)===null?"":'<label class="pfqN" for="pfqN">Qui a dit oui ? Obligatoire pour envoyer l\'avis</label><input id="pfqN" data-k="parents" type="text" maxlength="80" autocomplete="off" placeholder="Ses deux parents, leurs noms" value="'+texte(d.parents)+'">')
   +'<details class="pfqM no-pf"'+(MENU===d||POUR?" open":"")+'><summary>Choisir en détail<i></i>'+(s?'<small>'+s+'</small>':"")+'</summary>'
   +I("site","Site internet",d.site==="oui","Visible dans Google")+(propose()?I("hommage","Espace hommage",veut(d),ferme(d)||"Les mots des proches"+(mineur(d)&&!veut(d)?". Seulement si ses deux parents le veulent":""),tenu(d)):"")+I("reseaux","Réseaux sociaux",d.reseaux==="oui","Facebook")+'</details></div>'; }
 /* la main reste où elle était : au clavier, ou avec un lecteur d'écran, on ne repart pas du haut de la page */
 function garder(faire){ var a=document.activeElement, q=a&&a.closest&&a.closest(".pfq")&&(a.dataset.parution?'.pfq [data-parution="'+a.dataset.parution+'"]':a.id==="pfqN"?"#pfqN":".pfqM summary"); faire(); var n=q&&document.querySelector(q); if(n&&n!==document.activeElement) n.focus({preventScroll:true}); }
 function redessiner(){ var q=LA&&document.querySelector(".pfq"); if(q) garder(function(){ q.outerHTML=question(LA.d,LA.maj); }); }
 if(typeof document!=="undefined"&&document.addEventListener){
  var touche=function(ev){ var b=LA&&ev.target.closest&&ev.target.closest(".pfq [data-parution]"), q=b&&b.dataset.parution; if(!b||(b.type==="checkbox")!==(ev.type==="change")) return;
   ev.stopPropagation(); garder(function(){ if(b.type==="checkbox") repondre(LA.d,q,b.checked); else repondre(LA.d,"tout",q==="oui"); LA.maj(); }); };
  document.addEventListener("click",touche,true); document.addEventListener("change",touche,true);   // avant la page : elle a son propre geste sur ces boutons
  document.addEventListener("input",function(ev){ var i=ev.target; if(!LA||i.id!=="pfqN") return; LA.d.parents=i.value; LA.d.parentsLe=new Date().toISOString(); },true);   // rien ne se redessine pendant qu'on écrit
  document.addEventListener("keydown",function(ev){ if(ev.key==="Enter"&&ev.target.matches&&ev.target.matches(".pfqM summary")) ev.stopPropagation(); },true);   // dans la page, Entrée passe à l'écran suivant ; sur le menu, elle l'ouvre
  if(VISE) ["pointerdown","keydown","wheel"].forEach(function(e){ document.addEventListener(e,function(){ VISE=false; },{capture:true,passive:true}); });
  document.addEventListener("toggle",function(ev){ if(!LA||!ev.target.matches||!ev.target.matches(".pfqM")) return; MENU=ev.target.open?LA.d:null; if(!MENU) POUR=false; },true); }
 function bouton(d){ var s=d._site, v=veut(d); return !propose()||!s||s.etat!=="en ligne"||typeof s.ouvert!=="boolean"||s.ouvert===v?"":v?"Ouvrir son espace":"Fermer son espace"; }
 function adresse(d){ return veut(d)?courte(d):""; }
 function page(d,exemple){ return d.site!=="oui"||veut(d)?"":ouvert()?courte(d):exemple?"https://notre-site.exemple/avis":""; }

 /* ---------- la fiche ----------
    Tout vient de ce que l'équipe a déjà tapé (d) et du texte final de l'affiche (A). Une ligne corrigée à la main sur l'affiche passe devant la saisie :
    le site, l'agenda des proches et l'itinéraire ne disent jamais autre chose que l'image. Les localités sont celles qu'elle montre (lib/avis-versions.js). */
 var simple=function(t){ return S(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(); }, MOIS="janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre".split(" ");
 /* « VENDREDI 8 janvier 2027 à 14 h 30 » → { date: "2027-01-08", heure: "14:30" } */
 function lue(t){ var m=/(\d{1,2})(?:er)? ([a-z]+) (\d{4})(?:\D+(\d{1,2}) ?h(?:eures?)?(?: ?(\d\d))?)?/.exec(simple(t)), n=m?MOIS.indexOf(m[2])+1:0, z=function(v){ return ("0"+v).slice(-2); }; return n?{date:m[3]+"-"+z(n)+"-"+z(m[1]),heure:m[4]?z(m[4])+":"+(m[5]||"00"):""}:{}; }
 function fiche(d,A,x){
  x=x||{}; var L=A.autoLines||{}, civ=d.sexe==="F"?"Madame":"Monsieur", nom=S(d.nom).toUpperCase(), auto=S(L.nom), prenom=auto.indexOf(civ+" ")===0&&auto.slice(-nom.length-1)===" "+nom?auto.slice(civ.length+1,-nom.length-1):S(d.prenom);   // avec les majuscules que l'appli a mises
  var N=S(A.nom)!==auto&&/^(\S+) (.+?) ([^a-zß-ÿ]+)$/.exec(S(A.nom)); if(N&&simple(N[1])===simple(S(d.prenom).split(" ")[0])) N=["",civ,N[1]+" "+N[2],N[3]]; if(N){ civ=N[1]; prenom=N[2]; nom=N[3]; }   // « Lou Marie DÉMO », sans « Madame » devant : son prénom n'est pas « Marie »
  var t=S(d.ceremType), cer=/^(rel|civ|hom|ent|pri)$/.test(t), C=(A.cer||[]).map(S), sous=(A.sous||[]).map(S), ne=sous.find(function(l){ return /^Née? /i.test(l); });
  var quand=lue(C[1]), change=S(L.cer3)!==S(C[2]), lieu=change?C[2]:S(d.cerLieu)||S(d.cerCommune);   // illisible ou sans lieu : pas de rendez-vous, plutôt qu'un faux dans l'agenda des proches
  var loc=window.PFAVIS&&PFAVIS.localites?PFAVIS.localites(d):d.localites, communes=(Array.isArray(loc)?loc:S(loc).split(",")).map(S).filter(function(l,i,T){ return l&&T.indexOf(l)===i; }).slice(0,5).map(function(l){ return l.slice(0,60); });
  return {v:1,origine:"appli",essai:x.test?true:undefined,civilite:civ.slice(0,80),prenom:prenom.slice(0,80),nom:nom.slice(0,80),nomNaissance:ne?ne.replace(/^Née? /i,"").slice(0,80):"",
   dateDeces:lue(A.deces).date||S(d.dod),dateNaissance:S(d.dob),intimite:t==="intim",localites:communes,
   ceremonie:cer&&quand.heure&&lieu?{type:t,date:quand.date,heure:quand.heure,lieu:lieu,commune:S(d.cerCommune),adresse:!change&&x.adresse||null}:null,
   quand:cer?S(C[1]).replace(/^[A-ZÀ-Ý]{4,}(?= )/,function(m){ return m[0]+m.slice(1).toLowerCase(); }).slice(0,160):"",ou:cer?S(C[2]).slice(0,200):"",
   lignes:["Avis de décès",communes.join(" · "),A.nom].concat(sous,A.deces,C,A.suite,String(A.repose||"").split("\n")).map(S).filter(Boolean).slice(0,30).map(function(l){ return l.slice(0,300); }),
   largeur:x.largeur||1240,hauteur:x.hauteur||1754,accord:{site:d.site==="oui",google:d.site==="oui",facebook:d.reseaux==="oui"},   // le menu de la question le dit : « Visible dans Google »
   hommage:veut(d)?Object.assign({ouvert:true,lecteur:S(x.lecteur)||(S(d.famNom)?S(d.famCiv)+" "+S(d.famNom).toUpperCase():"")},clos(d)?{apres:clos(d).le}:{}):d.hommage===false&&!clos(d)?{ouvert:false}:{}}; }
 /* {} : pas de réponse, ou le site a éteint « Espace hommage ». Seul un oui ouvre, seul un non ferme. apres : sa famille l'avait fermé et le redemande ; sans cette date, le site ne rouvre rien */

 /* ---------- les images ----------
    Un canvas, une image ou un fichier, refait en JPG : « cote » points au plus grand côté, « poids » octets au plus. Rien de caché dedans (ni lieu, ni heure de prise).
    Ou le dessin de l'affiche, en texte : l'outil de l'appli (lib/avis/) en fait la même image, sur la page des avis comme sur la suivante. Là-bas, il ne se charge que ce jour-là. */
 var DOSSIER=(typeof document!=="undefined"&&document.currentScript&&document.currentScript.src||"").replace(/[^/]*$/,""), PRIS={};
 async function outil(){ for(var f of ["matiere","affiche"]) if(typeof AFFICHE==="undefined"&&!PRIS[f]){
   await new Promise(function(ok,non){ var s=document.createElement("script"); s.src=DOSSIER+"avis/"+f+".js"; s.onload=ok; s.onerror=function(){ non(panne(PANNE)); }; document.head.appendChild(s); }); PRIS[f]=true; }
  return AFFICHE; }
 async function charge(src){ if(typeof src==="function") src=await src(); if(typeof src==="string") return (await outil()).toile(src); if(!(src instanceof Blob)) return src||null;
  var i=new Image(), u=URL.createObjectURL(src); i.src=u; try{ await i.decode(); }finally{ URL.revokeObjectURL(u); } return i; }
 async function jpg(i,cote,poids){ var L=i.naturalWidth||i.width, H=i.naturalHeight||i.height;
  for(var c=cote,q=.9;;c*=.88,q-=.06){ var k=Math.min(1,c/Math.max(L,H)), t=document.createElement("canvas"); t.width=Math.round(L*k); t.height=Math.round(H*k);
   var x=t.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,t.width,t.height); x.imageSmoothingQuality="high"; x.drawImage(i,0,0,t.width,t.height);
   var b=await new Promise(function(ok){ t.toBlob(ok,"image/jpeg",q); }); if(!b) throw new Error("image illisible"); if(b.size<=poids||q<.5) return {b:b,largeur:t.width,hauteur:t.height}; } }
 async function photo(src){ var i=await charge(src); return i?(await jpg(i,900,6e5)).b:null; }
 async function images(src){ var i=await charge(src); if(!i) throw new Error("pas d'affiche"); var a=await jpg(i,1754,15e5); return {affiche:a.b,petite:(await jpg(i,877,4e5)).b,largeur:a.largeur,hauteur:a.hauteur}; }

 /* ---------- ce qui attend ----------
    Gardé sur ce poste le temps que le site réponde : la fiche et les images, telles que l'équipe les a envoyées. Effacé dès que c'est passé.
    En deux temps : dès le clic, la fiche, le dessin de l'affiche et la photo d'origine (dessin, brute) ; puis les images, à leur place. */
 function attente(faire){ if(RETOUR) return RETOUR.then(function(){ return attente(faire); });
  var l={}; ECRIT.add(l); return new Promise(function(ok,non){ l.fin=setTimeout(function(){ non(new Error("mémoire du poste")); },5e3);   // un navigateur qui ne répond pas ne bloque jamais l'envoi
  var r=indexedDB.open("pf-site",1); r.onupgradeneeded=function(){ r.result.createObjectStore("envois",{keyPath:"id"}); }; r.onerror=function(){ non(r.error); };
  r.onsuccess=function(){ try{ var b=r.result; if(RETOUR){ b.close(); return ok(attente(faire)); } var t=l.t=b.transaction("envois","readwrite"), q=faire(t.objectStore("envois"),t); t.oncomplete=function(){ b.close(); var x=null; try{ x=q.error; }catch(y){ x=y; } if(x) non(x); else ok(q.result); }; t.onabort=function(){ b.close(); if(l.lache) ok(attente(faire)); else non(t.error); }; }catch(x){ non(x); } }; }).finally(function(){ clearTimeout(l.fin); ECRIT.delete(l); }); }
 /* La page se quitte au milieu d'une écriture : l'iPhone la met de côté telle quelle, et cette écriture bloque la page suivante. On la lâche en partant ; on la refait si l'on revient ici */
 var ECRIT=new Set(), RETOUR=null; if(window.addEventListener) window.addEventListener("pagehide",function(){
  RETOUR=RETOUR||new Promise(function(ok){ window.addEventListener("pageshow",function(){ RETOUR=null; ok(); },{once:true}); });
  ECRIT.forEach(function(l){ clearTimeout(l.fin); try{ l.lache=true; l.t.abort(); }catch(x){ l.lache=false; } }); });
 /* « Terminé » ne suffit pas : en navigation privée, Safari refuse de garder un fichier, et termine quand même. D'où q.error, relu.
    Fini : on l'oublie. Pas fini : on note où il en est. Une correction a pu prendre sa place entre-temps : elle reste */
 function suite(e,x){ if(x) Object.assign(e,{refus:!x.panne,dit:x.message});
  return attente(function(s){ var q=s.get(e.id); q.onsuccess=function(){ if(!q.result||q.result.quand!==e.quand) return; if(x) s.put(e); else s.delete(e.id); }; return q; }).catch(rate); }
 /* la version qu'on est sûr d'avoir en ligne. null : la dernière fois, on n'a pas su si c'était arrivé */
 var connue=function(d){ return d._site.etat==="attente"?null:d._site.version||0; };
 async function mettre(d,o,e,m){ Object.assign(e,{id:numero(d),essai:!!o.test,version:connue(d),quand:Date.now(),dernier:Date.now(),essais:1}); vientDePartir(e); for(var k of IMAGES) if(m[k]) e[k]=await m[k].arrayBuffer();
  var ecrire=function(){ return attente(function(s,t){ var q=s.put(e); if(t.commit) t.commit(); return q; }).then(function(){ return true; },rate); };   // commit : écrit tout de suite, même si la page est occupée ou se quitte
  instant({id:e.id,nom:e.nom,essai:e.essai,quand:e.quand,retrait:e.retrait}); e.garde=await ecrire(); if(!e.garde&&e.brute){ var b=await e.brute.arrayBuffer().catch(rate); if(b){ e.brute=b; e.garde=await ecrire(); } }   // un navigateur qui ne sait pas garder un fichier tel quel
  if(e.garde) instant(); return e; }
 /* Garder prend un dixième de seconde, un peu plus sur un appareil lent. La page se ferme juste à ce moment-là : ce mot, écrit à l'instant même du clic, est tout ce qui reste. La page suivante le trouve (tout), et le dit */
 var CLIC="pfsite-clic"; function instant(m){ try{ if(m) localStorage.setItem(CLIC,JSON.stringify(m)); else localStorage.removeItem(CLIC); }catch(x){} }
 /* L'avis vient de partir d'ici, avec son espace hommage : hommages.js, sur la page qui suit, propose tout de suite d'envoyer son lien à la famille. Retenu dans cet onglet seulement, une demi-heure au plus, plusieurs s'il le faut.
      neufs() : ceux dont la fenêtre n'a pas encore été vue, le dernier parti d'abord · neufs(m) : en voici un, { id, nom, demo } · neufs(null, id) : c'est vu */
 var NEUFS="pfsite-neufs"; function neufs(m,vu){ var L=[]; try{ L=(JSON.parse(sessionStorage.getItem(NEUFS))||[]).filter(function(x){ return Date.now()-x.quand<30*MIN&&x.id!==(m?m.id:vu); }); if(m) L.unshift({id:m.id,nom:m.nom,demo:m.demo,quand:Date.now()}); if(m||vu) sessionStorage.setItem(NEUFS,JSON.stringify(L)); }catch(x){} return L; }
 function vientDePartir(e){ if(((e.fiche||{}).hommage||{}).ouvert) neufs(e); else neufs(null,e.id); }   // retiré, ou sans espace : il n'y a plus de lien à donner
 function memeAvis(e,r){ if(r.id!==e.id&&neufs().some(function(x){ return x.id===e.id; })){ neufs(null,e.id); neufs({id:r.id,nom:e.nom}); } }   // le site l'avait déjà, envoyé d'un autre poste : il garde sa première adresse
 async function tout(){ var L=await attente(function(s){ return s.getAll(); }).catch(function(){ return []; }), m=null; try{ m=JSON.parse(localStorage.getItem(CLIC)); }catch(x){} if(!m||!m.id||ICI[m.id]) return L;
  instant(); if(L.some(function(e){ return e.id===m.id&&e.quand>=m.quand; })) return L; Object.assign(m,{dernier:m.quand,essais:1},m.retrait?{}:{refus:true,dit:"La page s'est fermée trop tôt. Renvoyez l'avis."});
  await attente(function(s){ var q=s.get(m.id); q.onsuccess=function(){ if(!q.result||q.result.quand<m.quand) s.put(m); }; return q; }).catch(rate);   // un autre onglet est peut-être en train de le garder : jamais à sa place
  return attente(function(s){ return s.getAll(); }).catch(function(){ return L; }); }
 /* la même, plus complète. Faux si elle n'est plus à nous : une correction a pris sa place, ou une autre page l'a déjà finie. Le poste n'a rien pu garder : on continue */
 async function remplacer(e){ try{ var v=await attente(function(s){ var q=s.get(e.id); q.onsuccess=function(){ if(q.result?q.result.quand===e.quand:!e.garde) s.put(e); }; return q; }); return v?v.quand===e.quand:!e.garde; }catch(x){ rate(x); return true; } }
 async function completer(e,I){ Object.assign(e.fiche,{largeur:I.largeur,hauteur:I.hauteur}); for(var k of IMAGES) if(I[k]) e[k]=await I[k].arrayBuffer(); delete e.dessin; delete e.brute; return remplacer(e); }
 /* les images : ici, ou sur la page suivante si celle-ci s'est quittée avant. m : de quoi les faire quand l'appli n'a pas donné le dessin.
    Une photo qui ne se lit pas : le plus souvent, la page se quittait à cet instant. On recommence deux fois, sans rien noter ; quittée, la suivante reprend au début. Toujours là et toujours raté : on le dit */
 async function finir(e,m){ if(e.affiche||e.retrait) return true;
  for(var n=1;;n++) try{ return await completer(e,await lesImages(e,m,n>2)); }catch(x){ if(x.panne) throw x; rate(x); if(n>2) throw new Error("L'image de l'avis n'a pas pu être faite. Renvoyez l'avis."); await dans(1500); } }
 async function lesImages(e,m,fin){ var I, b=e.brute&&new Blob([e.brute],{type:"image/jpeg"}), u=b&&URL.createObjectURL(b);   // l'adresse « blob: » de la photo meurt avec la page : la même photo en reçoit une neuve
  try{ I=await images(e.dessin?e.dessin.replace(/blob:[^"]+/g,function(x){ return u||x; }):m&&m.affiche); }finally{ if(u) URL.revokeObjectURL(u); }
  I.photo=await photo(b||m&&m.photo).catch(function(x){ if(!fin) throw x; rate(x); }); return I; }   // l'affiche est faite, et pas la photo seule : à la fin, l'avis part sans elle
 var ICI={}; async function tenir(d,faire){ var id=numero(d); ICI[id]=(ICI[id]||0)+1; try{ return await faire(id); }finally{ ICI[id]--; } }   // ce que cette page est en train d'envoyer : reprendre() n'y touche pas
 var T=0; function plusTard(o){ clearTimeout(T); T=setTimeout(function(){ reprendre(Object.assign({},o,{vite:false})); },MIN+1e3); }   // tant que la page reste ouverte

 function poser(id,m,o){ var F=new FormData(); F.set("fiche",new Blob([JSON.stringify(m.fiche)],{type:"application/json"}));
  IMAGES.forEach(function(k){ if(m[k]) F.set(k,m[k] instanceof Blob?m[k]:new Blob([m[k]],{type:"image/jpeg"}),k+".jpg"); }); return appel("PUT","/api/avis/"+id,F,o); }
 async function noter(d,o,x){ Object.assign(d._site,x); if(o.garder) await o.garder(d); }

 /* ---------- la réponse suit le site ----------
    Le site a le dernier mot. h = { ouvert, clos }. Fermé depuis : « Espace hommage » s'éteint. Rallumé ensuite, il le reste tant que sa famille n'a pas fermé une autre fois ; éteint mais pas encore envoyé aussi.
    Rend vrai si quelque chose a changé. */
 function accorde(d,h){ var s=d._site, su=s.clos||null, c=h.clos||null, avant=JSON.stringify([d.hommage,su,s.ouvert]);
  if(h.ouvert){ if(su||typeof d.hommage!=="boolean") d.hommage=true; } else if(c&&!(su&&su.le===c.le)) d.hommage=false;
  s.ouvert=!!h.ouvert; s.clos=c; return JSON.stringify([d.hommage,c,s.ouvert])!==avant; }
 /* la page avait été quittée pendant l'envoi, et la suivante l'a fini : l'avis (d) le sait de nouveau, « Ouvrir son espace » aussi. Arrivé : une version de plus, posée depuis notre envoi, à deux minutes près (deux horloges). Sinon, c'est encore l'ancien */
 async function arrive(s,id,c){ var x=await appel("GET","/api/avis/"+id,null,Object.assign({},c,{jeton:c.muet||c.jeton})); if(ICI[id]||s.etat!=="attente"||!/^(publie|essai)$/.test(x.etat)||!(x.version>(s.version||0))||!(Date.parse(x.maj)>Date.parse(s.quand)-2*MIN)) return false; Object.assign(s,{id:x.id,etat:"en ligne",version:x.version,dit:""}); return true; }
 var DIT={}, COMMENT=null;   // par avis : quand on a demandé, si le site a répondu (su), la réponse en route (p). La dernière réponse reçue annule les questions parties avant elle
 function sait(id){ DIT[id]={quand:Date.now(),su:true}; }
 function suivre(d,o){ var avant=propose(); COMMENT=o||COMMENT; var c=COMMENT, s=d._site, la=!!(d.site==="oui"&&s&&s.id&&s.etat&&s.etat!=="retiré"), id=la?s.id:"", q=DIT[id], non=Promise.resolve(propose()!==avant);   // la : son avis est parti. Sinon, une seule chose à savoir : le site ouvre-t-il des espaces ?
  if(!c||c.demo||!ouvert()) return non;
  if(q&&(q.p||Date.now()-q.quand<(!q.su?.5:o?5:1)*MIN)) return o||!q.p?non:Promise.race([q.p,dans(4e3)]);
  q=DIT[id]={quand:Date.now()};
  q.p=appel("GET",la?"/api/avis/"+id+"/hommage?etat":"/api/hommages?etat",null,Object.assign({},c,{jeton:c.muet||c.jeton})).then(async function(r){ q.su=true; if(DIT[id]!==q||!la) return propose()!==avant; var neuf=accorde(d,r.hommage); if(s.etat==="attente"&&!ICI[id]&&await arrive(s,id,c).catch(rate)) neuf=true; if(!neuf) return propose()!==avant; if(c.garder) await c.garder(d); return true; }).catch(function(x){ rate(x); q.su=!x.panne; return false; }).finally(function(){ q.p=null; });
  return o?q.p:Promise.race([q.p,dans(4e3)]); }

 /* m = { fiche, affiche, petite, photo }, déjà prêts */
 function envoyer(d,m,o){ return tenir(d,async function(id){
  var e=await mettre(d,o,{nom:m.fiche.prenom+" "+m.fiche.nom,fiche:m.fiche},m); await noter(d,o,{etat:"attente",quand:new Date().toISOString(),dit:""}); return livrer(d,id,e,o); }); }
 async function livrer(d,id,e,o,m){
  try{ if(!await finir(e,m)) return; var r=await poser(id,e,o), h=r.hommage; memeAvis(e,r); await suite(e); instant(); sait(id); sait(r.id); if(h&&!h.erreur) accorde(d,h);   // ouvert depuis un autre poste, ou fermé par sa famille entre-temps : la question dit vrai la prochaine fois
   await noter(d,o,{id:r.id,etat:"en ligne",version:r.version,url:r.url,dit:!h?"":h.erreur||((e.fiche.hommage||{}).ouvert&&h.clos?"Sur le site. Son espace hommage reste fermé"+(h.clos.le?" depuis le "+leJour(h.clos.le):""):"")}); return r; }   // le numéro rendu est gardé : le même défunt envoyé d'un autre poste garde sa première adresse
  catch(x){ await suite(e,x.panne?panne(""):x); await noter(d,o,{etat:x.panne?"attente":"refus",dit:x.message}); if(x.panne) plusTard(o); throw x; } }   // une première panne ne se note pas : la page se quittait peut-être, et la suivante reprend tout de suite

 var nomDe=function(d){ return S(S(d.prenom)+" "+S(d.nom)); };
 function retirer(d,o){ return tenir(d,async function(){
  var e=await mettre(d,o,{nom:nomDe(d),retrait:true},{});   // prend la place d'un envoi qui attendait
  try{ await appel("DELETE","/api/avis/"+e.id,null,o); await suite(e); instant(); await noter(d,o,{etat:"retiré",quand:new Date().toISOString(),dit:""}); }
  catch(x){ await suite(e,x); if(x.panne) plusTard(o); throw x; } }); }

 var OCC=0;   // jusqu'à quand la page se retient de changer toute seule
 async function partir(d,A,m,o){
  if(o.demo){ vientDePartir({id:numero(d),nom:nomDe(d),demo:true,fiche:{hommage:{ouvert:veut(d)}}}); return d.site==="non"?null:{ico:"✅",texte:"Exemple · l'avis est sur le site"+(veut(d)?", son espace hommage est ouvert":"")}; }
  if(!ouvert()) return null;
  if(d.site!=="oui"){ if(!d._site||!d._site.etat||d._site.etat==="retiré") return null;   // rien n'a jamais paru
   return retirer(d,o).then(function(){ return etat(d); },function(x){ return {ico:"⚠️",texte:"Pas encore retiré du site. "+x.message,attente:true}; }); }
  OCC=Date.now()+2e4; await tenir(d,async function(id){
   /* gardé AVANT l'image et avant de partir : la page se quitte quelques secondes après « Avis envoyé », parfois avant. Rien ne se perd, et l'avis (d) sait qu'il n'est pas encore arrivé */
   var F=fiche(d,A,o), e={nom:F.prenom+" "+F.nom,fiche:F}, p; if(m.dessin) try{ e.dessin=await m.dessin(); if(m.photo instanceof Blob) e.brute=m.photo; }catch(x){ rate(x); }
   p=mettre(d,o,e,{}); await noter(d,o,{etat:"attente",quand:new Date().toISOString(),dit:""}); await p;
   await livrer(d,id,e,o,m); }).catch(rate).finally(function(){ OCC=0; }); return etat(d); }   // l'image ratée : la ligne reste dans « À faire », personne ne croit l'avis en ligne
 function occupe(){ return Date.now()<OCC; }

 var resume=function(e){ return {id:e.id,nom:e.nom,quand:e.quand,refus:!!e.refus,retrait:!!e.retrait,dit:e.dit||""}; };
 async function file(o){ return ouvert()&&!o.demo?(await tout()).filter(function(e){ return !!e.essai===!!o.test; }).map(resume):[]; }
 /* rend ce qui attend encore, comme file(). vite : sans attendre, quand quelqu'un touche « Réessayer » */
 var R=Promise.resolve(); function reprendre(o){ return R=R.then(function(){ return repasse(o); }).catch(function(x){ rate(x); return []; }); }   // un seul passage à la fois
 async function repasse(o){
  if(!ouvert()||o.demo) return []; var reste=[], coupe=false, q=o.vite?o:Object.assign({},o,{jeton:o.muet||o.jeton}), L=await tout();
  for(var e of L){ e.garde=true;
   if(!!e.essai!==!!o.test) continue;
   if(Date.now()-e.quand>30*864e5){ await suite(e); continue; }
   if(ICI[e.id]||coupe||!o.vite&&e.dit&&Date.now()-e.dernier<Math.min(60,e.essais)*MIN){ reste.push(e); continue; }   // une minute, puis deux, puis trois. Sans « dit », rien n'a encore échoué ici : la page a été quittée au milieu, on finit tout de suite, et ce passage-là ne compte pas
   try{ var la=await appel("GET","/api/avis/"+e.id,null,q), apres=Date.parse(la.maj)-e.quand;
    /* corrigé ou retiré depuis, d'un autre poste : le dernier geste est le bon. À deux minutes près (deux horloges), l'état et la version tranchent */
    if(!(apres>2*MIN||apres>0&&!e.retrait&&(la.etat==="retire"||e.version!==null&&la.version>e.version))){
     if(e.refus&&!(o.vite&&e.fiche)) throw new Error(e.dit);   // refusé : une personne doit le corriger, insister ne sert à rien
     if(!await finir(e)) continue; if(e.retrait) await appel("DELETE","/api/avis/"+e.id,null,q); else memeAvis(e,await poser(e.id,e,q)); }
    await suite(e); delete DIT[e.id]; }   // son avis, s'il est ouvert, le redemande au site
   catch(x){ Object.assign(e,{essais:e.essais+(e.dit?1:0),dernier:Date.now()}); await suite(e,e.refus&&x.panne?{message:e.dit}:x); reste.push(e); coupe=!!x.panne; } }   // en panne : inutile d'insister avec les suivants
  if(reste.some(function(e){ return !e.refus; })) plusTard(o);
  return reste.map(resume); }

 function etat(d){ var s=d._site; if(!s||!s.etat) return null;
  return s.etat==="retiré"?{ico:"🚫",texte:"Retiré du site"}:s.etat==="en ligne"?{ico:"✅",texte:s.dit||"Sur le site",url:s.url}:s.etat==="attente"?{ico:"⏳",texte:s.dit?"Pas encore sur le site. Ça repart tout seul":"En route vers le site",attente:true}:{ico:"⚠️",texte:s.dit||"Le site l'a refusé",attente:true}; }

 function ouvert(){ return !!(PFSITE.SITE&&PFSITE.DROIT); }
 window.PFSITE={SITE:SITE,DROIT:DROIT,ESPACE:retenu(),ouvert:ouvert,propose:propose,partir:partir,occupe:occupe,reprendre:reprendre,file:file,neufs:neufs,retirer:retirer,question:question,repondu:repondu,repondre:repondre,libelle:libelle,redessiner:redessiner,veut:veut,bouton:bouton,suivre:suivre,adresse:adresse,page:page,etat:etat,appel:appel,numero:numero,fiche:fiche,images:images,photo:photo,envoyer:envoyer};
})();
