/* 24/12/2026 (PF - MKT) : l'espace hommage, vu de l'appli. Aucun nouvel écran, aucune saisie :
     1. des lignes dans « À faire aujourd'hui », seulement quand quelqu'un doit agir :
        ⚠️ l'avis envoyé n'a pas pu paraître · 🚨 quelqu'un s'inquiète pour la personne qui a écrit un mot · ⚠️ des mots signalés, à lire dans la journée (une seule ligne par défunt)
        ✉️ répondre à la personne qui l'a signalé · 🔗 la famille n'a pas encore ouvert sa page
        📖 la famille demande qu'on imprime son livre · ⏳ l'année en ligne se termine, et sa famille n'est pas revenue · 📣 son merci est prêt pour Facebook
     2. une pastille sur la page du défunt, à côté de « 📎 Scans » : « 🪧 Son avis sur le site », ou « 🕊️ Son espace hommage » si sa famille en a demandé un. On touche, une fenêtre s'ouvre, une chose à la fois.
   Le site fait tout le reste : le tri, cacher un mot dès qu'il est signalé, l'effacer si la famille ne répond pas en 7 jours. L'équipe lit une fois, parce que la loi le veut :
   ce qui est interdit, elle le retire sans attendre la famille ; ce qui déplaît seulement, elle le lui laisse (PF - Réglementation, 24/12/2026).
   L'appli ne garde rien : elle demande, elle montre, elle transmet un geste. Rien ne part tout seul vers une famille : toujours un clic.
   Les mots « pour la famille seulement » n'arrivent jamais ici, le site ne les donne pas. Le code de la famille ne se relit pas : l'équipe en crée un, il s'affiche une fois, et l'ancien s'arrête.
   Le nom et le contact laissés avec un message inquiétant : un bouton, en cas de danger sérieux, pour les secours. Le site note qui les a lus, quand, et pourquoi.
     PFHOM.monter({box, demo, test, jeton, qui})   → { charger } ; box : <div class="fb" id="fbHom"></div>. Rappelé sur la même box, il recharge
     PFHOM.dossier({nom, demo, test, jeton, qui})  → { charger } ; la pastille trouve sa place toute seule, sous les tuiles (#dG6). Ailleurs : box
                                                     nom : celui du défunt, dans n'importe quel ordre. Ou id : d._site.id, le numéro de l'avis
                                                     facultatifs, deces : "AAAA-MM-JJ", pour deux personnes du même nom · dossierId, apres : le Journal de la page
     (jeton et muet : comme dans envoi.js. Ce qui se lit tout seul passe par muet, un geste de l'équipe par jeton)
     PFHOM.calculer(liste, {qui, test})            → les lignes (simple calcul, testable) ; liste = la réponse de GET /api/hommages
   Dans l'appli, il se sert de ce qu'elle a déjà : le mail part de SA fenêtre (PFCONFIRME), à l'adresse qu'elle connaît (PFMAILSFAM), et il est
   noté au Journal (PFJOURNAL). Sans elle (essayer.html), le mail s'ouvre dans la messagerie.
   🔒 Des inconnus écrivent ces mots, et cette page porte la connexion Microsoft de l'équipe : tout passe par el(), qui n'écrit que du texte.
      Jamais de innerHTML dans ce fichier.
   Il faut envoi.js avant. ?demo : exemples inventés, rien n'est lu ni envoyé. Aucun nom écrit ici (dépôt public). */
(function(){
 "use strict";
 if(window.PFHOM) return;
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var jour=function(d){ return new Date(S(d).length===10?d+"T12:00:00Z":d).toLocaleDateString("fr-FR",{day:"numeric",month:"long",timeZone:"Europe/Paris"}).replace(/^1 /,"1er ").replace(" ","\u00a0"); };   // « 7 février » ne se coupe pas en fin de ligne
 var an=function(d){ return jour(d)+" "+S(d).slice(0,4); };   // « 5 janvier 2028 »
 var est=function(qui,role){ return !!(window.PFEQUIPE&&PFEQUIPE.est(qui,role)); };
 var maj=function(t){ return t.charAt(0).toUpperCase()+t.slice(1); }, signe=function(m){ return m.prenom+(m.lien?", "+m.lien:""); };
 /* el("p.gris",{onclick:f},"du texte",[d'autres],un noeud) */
 function el(quoi,props){ var t=quoi.split("."), e=document.createElement(t[0]), p=props||{}; if(t[1]) e.className=t.slice(1).join(" ");
  Object.keys(p).forEach(function(k){ if(p[k]===null||p[k]===undefined||p[k]===false) return; if(typeof p[k]==="function") e[k]=p[k]; else e.setAttribute(k,p[k]===true?"":p[k]); });
  [].slice.call(arguments,2).flat(9).forEach(function(x){ if(x!==null&&x!==undefined&&x!==false&&x!=="") e.append(typeof x==="string"?x.replace(/ ([?!:;»])/g,"\u00a0$1").replace(/« /g,"«\u00a0"):x); }); return e; }
 var bouton=function(texte,quoi,cls,dit){ return el("button"+(cls?"."+cls:""),{type:"button","aria-label":dit,onclick:quoi},texte); }; // dit : ce que lit une voix, quand le bouton seul ne suffit pas
 /* ici : dans la même page (un mail, un SMS). « #… » : un exemple, il ne mène nulle part */
 function lien(url,texte,cls,quoi,ici){ if(!/^(https:\/\/|http:\/\/127\.|mailto:|sms:|tel:|#)/.test(url)) return null; var ex=url.charAt(0)==="#";
  return el("a"+(cls?"."+cls:""),{href:url,target:ici||ex?null:"_blank",rel:ici||ex?null:"noopener",onclick:function(e){ if(ex){ e.preventDefault(); dire("Exemple · la page s'ouvre ici"); } if(quoi) quoi(e); }},texte); }
 function dire(t){ if(window.PFCONFIRME) return PFCONFIRME.toast(t); var d=el("div.pfhomT",{role:"status"},t); document.querySelectorAll(".pfhomT").forEach(function(a){ a.remove(); }); document.body.append(d); setTimeout(function(){ d.remove(); },3500); }

 /* ---------- « À faire aujourd'hui » ----------
    LIMITE : en jours, le moment où la ligne passe devant (data-lim). Un message inquiétant : tout de suite. Un mot signalé : avant ce soir.
    garde : la loi demande de lire et de répondre, la ligne se remet à plus tard mais ne se retire pas.
   Un message inquiétant (data-alerte) : la première ligne, toujours seule, jamais rangée avec les autres choses de ce défunt, et sans « Pas maintenant » (lib/a-faire-jeu.js). */
 var BOUTON={danger:"Lire maintenant",signale:"Lire",repondre:"Répondre",lien:"Lui envoyer son lien",livre:"Imprimer le livre",fin:"Lui écrire",facebook:"Voir le texte"}, COURT={danger:"message inquiétant",signale:"mot signalé",repondre:"une réponse à donner",lien:"lien à envoyer",livre:"livre à imprimer",fin:"fin à annoncer",facebook:"merci à publier"};
 var LIMITE={repondre:2,lien:3,livre:4,fin:7,facebook:7}, HAUT={danger:1,signale:1}, FORBACH={danger:1,lien:1,livre:1,fin:1};
 function voit(l,qui){ return l.pour==="marketing"?!qui||est(qui,"appli")||est(qui,"marketing"):!est(qui,"fleurs")&&(!est(qui,"forbach")||!!FORBACH[l.genre]); }   // Facebook : la personne qui publie. Forbach : ce qui se dit aux familles, et un message inquiétant, que tout le monde doit voir
 function limite(l){ var d=new Date(Date.parse(l.depuis)+(LIMITE[l.genre]||0)*864e5); if(HAUT[l.genre]||isNaN(d)) d=new Date(); if(l.genre!=="danger") d.setHours(l.genre==="signale"?19:12,0,0,0); return d.toISOString(); }
 function calculer(r,x){ x=x||{};
  return (r.aFaire||[]).filter(function(l){ return !!l.essai===!!x.test&&voit(l,x.qui); }).map(function(l){
   return {k:["hom",l.genre,l.id,l.signalement||l.terme||""].join(":"),genre:l.genre,id:l.id,ico:l.ico,titre:l.titre,sous:l.sous,nom:l.nom,bouton:BOUTON[l.genre],lim:limite(l),haut:!!HAUT[l.genre],garde:!!HAUT[l.genre]||l.genre==="repondre"}; }); }

 /* ---------- parler au site ---------- */
 var chemin=function(id){ return "/api/avis/"+encodeURIComponent(id)+"/hommage"; };
 function site(o,methode,ou,corps){ return o.demo?Promise.resolve(faux(methode,ou,corps,o)):PFSITE.appel(methode,ou,corps,methode==="GET"&&o.muet?Object.assign({},o,{jeton:o.muet}):o); }
 var dort=function(o){ return !o.demo&&!(window.PFSITE&&PFSITE.ouvert()); };   // tant que le site n'est pas ouvert, l'appli reste comme aujourd'hui

 /* la page du défunt connaît un nom, pas le numéro de l'avis : même règle que cle() dans dossier.html */
 var cle=function(n){ return S(n).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/^(monsieur|madame|mademoiselle) /,"").replace(/[^a-z0-9]+/g," ").trim().split(" ").sort().join(" "); };
 function trouver(r,o){ return (r.espaces||[]).find(function(e){ return cle(e.nom)===cle(o.nom)&&!!e.essai===!!o.test&&!(o.deces&&e.deces&&o.deces!==e.deces); })||null; }   // le plus récent d'abord

 /* ---------- ce que l'appli sait déjà faire : écrire à une famille, le noter au Journal ---------- */
 var parLAppli=function(){ return !!(window.PFCONFIRME&&PFCONFIRME.ouvrir); }, MAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/, chiffres=function(t){ return S(t).replace(/[^\d+]/g,""); };
 async function aQui(o,nom){ try{ return window.PFMAILSFAM&&PFMAILSFAM.contexte?await PFMAILSFAM.contexte(nom,{type:"renvoi"},o):{}; }catch(x){ console.warn("espace hommage",x); return {}; } }   // l'adresse et le nom que l'appli connaît ; illisible : l'adresse se tape
 /* un texte du site en paragraphes, pour la fenêtre des mails. Le nom de la maison y est déjà, dans la signature */
 function enMail(t){ var d=el("div"); S(t).replace(/\s*Pompes Funèbres BURKHARD$/,"").split(/\n{2,}/).forEach(function(p){ var e=el("p"); p.split("\n").forEach(function(l,i){ if(i) e.append(el("br")); e.append(/^https:\/\/\S+$/.test(l)?el("a",{href:l},l.slice(8)):l); }); d.append(e); });
  return [].map.call(d.children,function(x){ return x.outerHTML; }).join(""); }
 function ecrire(o,l,x,fini){ PFCONFIRME.ouvrir(Object.assign({},l,{type:"renvoi",defunt:x.nom,nomDossier:x.nom,titreF:x.titre,ico:x.ico,mail:x.mail,salut:x.salut||l.salut,objet:x.objet,html:enMail(x.texte)}),{demo:o.demo,test:o.test,jeton:o.jeton,qui:o.qui,noter:fini}); }
 function noter(o,nom,phrase,motif){ if(window.PFJOURNAL) PFJOURNAL.noter({nom:nom,dossierId:o.dossierId||0,etape:motif?"MAIL":"INFO",libelle:phrase,etat:"Fait",motif:motif||""},{jeton:o.jeton}).then(function(){ if(o.apres) o.apres(); },function(x){ console.warn("journal",x); }); }

 /* ---------- la fenêtre, une seule pour tout ---------- */
 var CSS=".pfhom{position:fixed;inset:0;background:rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;z-index:9998;padding:16px}body:has(.pfhom) #pfRetour{display:none!important}"
  +".pfhom .w{background:#fff;border-radius:24px;max-width:540px;width:100%;box-sizing:border-box;max-height:92vh;overflow:auto;overscroll-behavior:contain;padding:22px 24px;box-shadow:0 20px 60px rgba(0,0,0,.18);font:17px/1.4 var(--pf-police,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif);color:#1f2f4d;text-align:left}"
  +".pfhom .x{float:right;border:0;background:#f5f5f7;color:#5b6b85;border-radius:50%;width:44px;height:44px;padding:0;font:inherit;font-size:18px;cursor:pointer}.pfhom .de{display:flex;align-items:center;min-height:44px;margin:0 52px 0 0;color:#5b6b85;font-size:15px;overflow-wrap:anywhere}"
  +".pfhom .de button{border:0;background:none;color:#0066cc;font:inherit;font-weight:650;min-height:44px;padding:0 10px 0 0;margin:0;cursor:pointer;text-align:left}.pfhom h3{margin:0 0 14px;font-size:22px;line-height:1.25;color:#1f2f4d;outline:0}"
  +".pfhom p{margin:0;white-space:pre-line}.pfhom .o{background:#f5f5f7;border-radius:16px;padding:12px 16px;margin:0 0 12px;overflow-wrap:anywhere}.pfhom .o p+p{margin-top:6px}.pfhom .o>a{color:#0066cc;font-weight:700;text-decoration:none;display:inline-flex;align-items:center;min-height:44px;margin-bottom:-10px}.pfhom .q{font-size:18px}.pfhom .k{font-size:34px;font-weight:700;letter-spacing:.06em}.pfhom .g{color:#5b6b85;font-size:15.5px}.pfhom p.g,.pfhom p.s{margin:0 0 12px}.pfhom .o p.g{margin:6px 0 0}"
  +".pfhom .bt{display:grid;gap:8px}.pfhom .bt>*{display:flex;align-items:center;gap:8px;border:0;border-radius:14px;padding:13px 16px;min-height:48px;box-sizing:border-box;width:100%;margin:0;font:inherit;font-weight:650;cursor:pointer;background:#f0f6ff;color:#0066cc;text-align:left;text-decoration:none}.pfhom .bt>.go{background:#0071e3;color:#fff}.pfhom .bt .n{margin-left:auto;font-weight:500;font-size:15px;color:#5b6b85;white-space:nowrap}.pfhom .o .bt{margin-top:10px}.pfhom .o .bt>*{background:#fff}.pfhom .o .bt>.go{background:#0071e3;color:#fff}.pfhom button:disabled{opacity:.5}"
  +".pfhom .pied{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}.pfhom .pied button{flex:none;border:0;background:none;color:#0066cc;font:inherit;font-weight:650;min-height:44px;padding:0 0 0 12px;cursor:pointer}"
  +".pfhom .rg{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 0;border-top:1px solid #eceef2}.pfhom .rg:first-child{border-top:0;padding-top:0}.pfhom .bt+.rg{margin-top:14px}.pfhom .rg b,.pfhom .rg .g{display:block}.pfhom .rg button{flex:none;border:0;border-radius:12px;padding:10px 14px;min-height:44px;font:inherit;font-weight:650;font-size:16px;background:#f0f6ff;color:#0066cc;cursor:pointer}"
  +".pfhom label{display:block;margin:12px 0}.pfhom input{width:100%;box-sizing:border-box;border:1.5px solid #d2d2d7;border-radius:12px;padding:11px 12px;font:inherit;margin-top:8px}.pfhom .er{color:#a85200;font-weight:600;font-size:15px;margin-top:12px}.pfhom .er:empty{display:none}"
  +"@media(max-width:700px){.pfhom{align-items:flex-end;padding:0}.pfhom .w{max-width:none;border-radius:24px 24px 0 0;padding:14px 18px calc(18px + env(safe-area-inset-bottom))}}"
  +".pfhomT{position:fixed;left:50%;bottom:calc(28px + env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:90vw;box-sizing:border-box;background:#fff;color:#177a37;border:1.5px solid #177a37;border-radius:14px;padding:12px 18px;font:600 15px -apple-system,Arial,sans-serif;z-index:10000}"
  /* la pastille : la même que « 📎 Scans » (lib/scans-defunt.js) */
  +".pfhomR{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0 4px}.pfhomR:empty{display:none}.pfhomP{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.08);padding:10px 18px;font:600 16px var(--pf-police,-apple-system,system-ui,sans-serif);color:#1d1d1f;cursor:pointer;min-height:44px;text-align:left}.pfhomP:hover:enabled{box-shadow:0 0 0 2px #0071e3}.pfhomP:disabled{cursor:default}"
  +".pfhomP .n{background:#fff4e5;color:#8a4b00;border-radius:999px;padding:2px 9px;font-size:13px;white-space:nowrap}.pfhomP .n.doux{background:#eef5ff;color:#0058b9}";
 function style(){ if(!document.getElementById("pfhomCss")) document.head.append(el("style",{id:"pfhomCss"},CSS)); }

 /* sa famille ferme sa page, ou l'avis quitte le site : elle a un mois pour garder son livre, jusqu'à h.efface. Fermée par nous : rien ne s'efface */
var ensuite=function(h){ return h.efface?"Tout s'efface après le "+jour(h.efface):""; };
var aLire=function(h,danger){ return h.signalements.filter(function(s){ return s.aLire&&s.leMot&&(s.motif==="danger")===!!danger; }); }, attendus=function(h){ return h.signalements.filter(function(s){ return s.reponse&&!s.repondu; }); };
 var combien=function(h){ var n=h.mots.filter(function(m){ return m.etat==="paru"; }).length; return n?n+(h.suite?" mots et plus":n>1?" mots":" mot"):""; };
 var rang=function(titre,sous,b){ return el("div.rg",null,el("span",null,el("b",null,titre),el("span.g",null,sous)),b); }, bt=function(){ return el("div.bt",null,[].slice.call(arguments)); };
 var raisons=function(h,id,f){ return [el("p.g",null,"Pourquoi ? La personne qui l'a écrit lira cette raison."),bt(Object.keys(h.raisons).map(function(r){ return bouton(maj(h.raisons[r]),function(){ f.retirer(id,r); }); }))]; };
 var retrait=function(x,f,sous){ return rang("L'avis est sur le site",sous,x.sur==="avis"?bouton("Oui, le retirer",f.avis):bouton("Le retirer",function(){ f.deplie("sur","avis"); })); };
 var doigt=function(){ return !!(window.matchMedia&&matchMedia("(pointer:coarse)").matches); };

 /* Ce que montre la fenêtre : [titre, contenu]. h : l'espace · f : ce que font les boutons · x.choix, x.sur : ce qui est déplié
    x.parti : le mail est écrit, le texte est copié, le livre est ouvert ; le bouton bleu devient alors « C'est fait ✓ ». x.tel : le téléphone de la famille
    x.sms : son lien est parti par SMS, son code ne prend pas le même chemin */
 var VUES={
  menu:function(h,x,f){ var a=f.attend(), va=function(q){ return function(){ f.va(q); }; }, ligne=function(texte,info,q){ return bouton([texte,el("span.n",null,info)],va(q)); };
   /* l'avis est seul : rien à lire, rien à donner. Sa famille en veut un : cela se dit dans son avis, nulle part ailleurs, et le menu y est déjà déroulé. Elle en avait un et n'en veut plus : les mots reçus restent à elle */
   if(h.seul) return ["🪧 Son avis sur le site",[el("div.o",null,el("p",null,h.enLigne?"✅ En ligne"+(PFSITE.propose(f.o)?", sans espace hommage":""):"🚫 L'avis n'est plus sur le site"),h.enLigne&&lien(h.adresse,"Voir l'avis ›"),h.mots.length>0&&h.efface?el("p.g",null,"Sa famille n'a plus d'espace. "+ensuite(h)+"."):h.clos&&h.clos.par==="efface"&&el("p.g",null,"Fermé le "+jour(h.clos.le)+", tout est effacé.")),
    a&&bt(bouton(a.ico+" "+BOUTON[a.genre],va(a.genre),"go")),h.mots.length>0&&bt(ligne("💬 Les mots reçus avant",combien(h)||"aucun","mots"),bouton("📖 Le livre",va("livre")),bouton("🔧 Tout effacer",va("reglages"))),
    PFSITE.propose(f.o)&&rang("Sa famille veut un espace hommage ?","Dans son avis, allumez Espace hommage, puis touchez Ouvrir son espace.",bouton("Ouvrir l'avis",f.corriger)),h.enLigne&&retrait(x,f,"Le renvoyer le remettra.")]];
   return ["🕊️ Son espace hommage",[el("div.o",null,el("p",null,!h.enLigne?"🚫 L'avis n'est plus sur le site"+(h.efface?". "+ensuite(h):""):h.ferme==="agence"?"🔒 Fermé par nous. Seule sa famille lit les mots":h.ferme==="pause"?"🔒 Éteint sur tout le site. Seule sa famille lit les mots":h.ferme?"🔒 Fermé par sa famille. "+ensuite(h):"✅ En ligne"+(h.depot===false?"":". On peut y écrire jusqu'au "+jour(h.fin))),h.ouvert&&lien(h.adresse,"Voir la page ›")),
    bt(a&&bouton(a.ico+" "+BOUTON[a.genre],va(a.genre),"go"),h.bloque&&bouton("🔒 Trois codes faux : débloquer",va("code"),a?"":"go"),(h.enLigne||h.mots.length>0)&&[ligne("💬 Les mots",combien(h)||"aucun","mots"),ligne("🔗 Son lien et son code",h.visite?"déjà ouvert":"pas encore ouvert","lien"),bouton("📖 Le livre",va("livre"))],bouton("🔧 Réglages et retrait",va("reglages")))]]; },
  /* quelqu'un s'inquiète pour la personne qui a écrit : l'appel d'abord. Si le danger est sérieux, un bouton montre ce qu'elle a laissé pour la joindre : pour les secours, jamais pour la famille */
  danger:function(h,x,f){ var s=aLire(h,1)[0], T="🚨 Message inquiétant"; if(!s) return [T,el("div.o",null,"C'est fait.")];
   var m=s.leMot, a=h.auteur&&h.auteur.signalement===s.id?h.auteur:null, tel=function(n,t,cls){ return doigt()&&lien("tel:"+n,t,cls,null,1); };
   var qui=function(titre,nom,c){ return el("p.g",null,titre+" : ",nom,nom&&c?" · ":"",c&&(MAIL.test(c)||!doigt()?c:el("a",{href:"tel:"+chiffres(c)},c)),!nom&&!c&&"aucun contact laissé"); };
   return [T,[el("div.o",null,el("p.q",null,"« "+(m.texte||m.prenom)+" »"),el("p",null,el("b",null,signe(m))),s.explication&&el("p.g",null,"Ce qu'on nous dit : « "+s.explication+" »"),qui("La personne qui s'inquiète",s.nom,s.contact),s.visible&&el("p.g",null,"Il est encore sur la page."),
     a?[qui("La personne qui a écrit",a.nom,a.contact),el("p.g",null,"Pour les secours, jamais pour sa famille.")]:!s.joindre&&el("p.g",null,"La personne qui a écrit n'a pas laissé de contact.")),
    el("p.s",null,el("b",null,"Danger immédiat : 15, 17 ou 112.")," Un doute : le 3114 vous dit quoi faire, jour et nuit."),
    bt(tel("15","📞 Appeler le 15","go"),!a&&s.joindre&&bouton(["Danger sérieux : voir qui l'a écrit",el("span.n",null,"noté")],function(){ f.joindre(s.id); }),tel("3114","📞 Appeler le 3114"),bouton("C'est fait ✓",function(){ f.laisser(s.mot,"Noté"); },doigt()||!a&&s.joindre?"":"go"))]]; },
  /* interdit : l'équipe le retire. Il déplaît : sa famille décide. Encore visible : sa famille l'a gardé, ou trop de signalements d'un coup */
  signale:function(h,x,f){ var parMot={}; aLire(h).forEach(function(s){ (parMot[s.mot]=parMot[s.mot]||[]).push(s); }); var L=Object.keys(parMot);
   return ["⚠️ "+(L.length>1?"Mots signalés":"Mot signalé"),L.length?[el("p.g",null,"Insulte, menace, haine, vie privée : retirez-le. S'il déplaît seulement, sa famille décide."),L.map(function(id){ var P=parMot[id], m=P[0].leMot, la=P[0].visible, sur=h.raisons[P[0].motif]&&P[0].motif;
    var retirer=bouton("Le retirer",function(){ sur?f.retirer(id,sur):f.deplie("choix",id); },la?"go":""), rester=bouton(la?"Il peut rester":"Le remettre sur la page",function(){ f.remettre(id); });
    return el("div.o",null,el("p.q",null,"« "+(m.texte||m.prenom)+" »"),el("p",null,el("b",null,signe(m))),P.map(function(s){ return el("p.g",null,(s.dit||"Signalé sans raison")+(s.explication?" · « "+s.explication+" »":"")); }),el("p.g",null,la?"Il est encore sur la page.":"Il est déjà caché."),
     x.choix===id?raisons(h,id,f):la?bt(retirer,rester):bt(bouton("Laisser sa famille décider",function(){ f.laisser(id,"Noté : sa famille décide"); },"go"),retirer,rester)); })]:el("div.o",null,"Plus rien à relire.")]; },
  repondre:function(h,x,f){ var s=attendus(h)[0]; if(!s) return ["✉️ Répondre au signalement",el("div.o",null,"C'est fait.")];
   var mail=MAIL.test(s.contact), corps=encodeURIComponent(s.reponse), go=x.parti?"":"go";
   return ["✉️ Répondre au signalement",[el("p.g",null,[s.nom,s.contact].filter(Boolean).join(" · ")),el("div.o",null,el("p",null,s.reponse)),
    bt(mail?parLAppli()?bouton("✉️ Lui écrire",f.mail,go):lien("mailto:"+s.contact+"?subject="+encodeURIComponent("Votre signalement "+s.id)+"&body="+corps,"✉️ Lui écrire",go,f.parti,1):doigt()&&lien("sms:"+chiffres(s.contact)+"?&body="+corps,"💬 Lui écrire un SMS",go,f.parti,1),
     bouton("Copier la réponse",function(e){ f.copier(e,s.reponse); },mail||doigt()?"":go),bouton("C'est envoyé ✓",function(){ f.repondu(s.id); },x.parti?"go":""))]]; },
  lien:function(h,x,f){ var corps=encodeURIComponent(h.message), go=x.parti?"":"go";
   return ["🔗 Son lien, puis son code",[el("p.g",null,(h.visite?"Déjà ouvert le "+jour(h.visite)+".":"Pas encore ouvert.")+" Il est privé : à envoyer "+(h.lecteur?"à "+h.lecteur:"à la personne qui organise")+", et à personne d'autre."),
    bt(parLAppli()?bouton("✉️ L'envoyer par mail",f.mail,go):lien("mailto:?subject="+encodeURIComponent("Votre espace pour "+h.nom)+"&body="+corps,"✉️ L'envoyer par mail",go,f.parti,1),
     doigt()&&lien("sms:"+chiffres(x.tel)+"?&body="+corps,"💬 L'envoyer par SMS","",function(){ x.sms=true; f.parti(); },1),bouton("Copier le message",function(e){ f.copier(e,h.message); }),(x.parti||f.ligne("lien"))&&bouton("C'est envoyé ✓",function(){ f.fait("lien","Lien de son espace hommage envoyé à la famille"); },x.parti?"go":""),
     bouton("🔑 Son code",function(){ f.va("code"); })),
    rang("Perdu, ou vu par quelqu'un d'autre ?","L'ancien lien et son code s'arrêtent aussitôt.",x.sur==="lien"?bouton("Oui, le refaire",f.lien):bouton("Le refaire",function(){ f.deplie("sur","lien"); }))]]; },
  /* le code ouvre ce que le lien seul ne montre pas : il ne voyage jamais avec lui, ni par mail. Personne ne peut le relire : on en crée un autre, le précédent s'arrête */
  code:function(h,x,f){ var T="🔑 Son code, à part du lien", go=x.parti?"":"go", sms=doigt()&&!x.sms;
   if(h.bloque) return [T,[el("div.o",null,"Trois codes faux : plus aucun nouvel appareil ne peut entrer. Rappelez sa famille au numéro du dossier, puis débloquez."),bt(bouton("Débloquer",f.debloquer,"go"),bouton("Quelqu'un d'autre a son lien : le refaire",f.lien))]];
   if(!h.code) return [T,h.donne?[el("div.o",null,el("p",null,"Sa famille a un code depuis le "+jour(h.donne)+"."),el("p.g",null,"Personne ne peut le relire, même nous. Perdu ? Créez-en un nouveau, l'ancien s'arrête.")),bt(bouton("En créer un nouveau",f.code,"go"))]:el("p.g",null,"Un instant…")];
   return [T,[el("div.o",null,el("p.k",null,h.code.slice(0,3)+"\u00a0"+h.code.slice(3)),el("p.g",null,(x.sms?"Le lien est parti par SMS : dites-lui le code de vive voix.":"Dites-le de vive voix, ou envoyez-le par SMS. Jamais par mail.")+" Toujours au numéro du dossier."),el("p.g",null,"Il ne s'affiche qu'une fois.")),
    bt(sms&&lien("sms:"+chiffres(x.tel)+"?&body="+encodeURIComponent(h.messageCode),"💬 L'envoyer par SMS",go,f.parti,1),!x.sms&&bouton("Copier le SMS",function(e){ f.copier(e,h.messageCode); }),bouton("C'est donné ✓",f.donne,sms&&go?"":"go"))]]; },
  livre:function(h,x,f){ return ["📖 Le livre",[el("div.o",null,el("p",null,"Il est déjà mis en pages, avec tous les mots parus."),el("p.g",null,"Papier A4 normal, recto verso, bord court. Plier en deux, agrafer."),h.papier&&el("p.g",null,"Sa famille l'a demandé le "+jour(h.papier)+(h.prives?", avec les mots écrits pour elle seule":"")+".")),
    bt(lien(h.livre,"🖨 L'ouvrir et l'imprimer",x.parti?"":"go",f.parti),(x.parti||f.ligne("livre"))&&bouton("Imprimé ✓",function(){ f.fait("livre","Livre hommage imprimé"); },x.parti?"go":""))]]; },
  /* une fois par an, et seulement si sa famille n'est pas revenue sur sa page, où c'est déjà écrit */
  fin:function(h,x,f){ var go=x.parti?"":"go"; if(!f.ligne("fin")) return ["⏳ L'année en ligne",el("div.o",null,"En ligne jusqu'au "+an(h.terme)+".")];
   return ["⏳ L'année en ligne se termine",[el("div.o",null,el("p",null,"En ligne jusqu'au "+an(h.terme)+"."),el("p.g",null,"Le message est prêt : garder son livre, ou demander un an de plus. Sans réponse, tout s'efface un mois après.")),
    bt(parLAppli()?bouton("✉️ L'envoyer par mail",f.mail,go):lien("mailto:?subject="+encodeURIComponent("Votre espace pour "+h.nom)+"&body="+encodeURIComponent(h.messageFin),"✉️ L'envoyer par mail",go,f.parti,1),
     doigt()&&lien("sms:"+chiffres(x.tel)+"?&body="+encodeURIComponent(h.messageFin),"💬 L'envoyer par SMS","",f.parti,1),bouton("Copier le message",function(e){ f.copier(e,h.messageFin); }),bouton("C'est envoyé ✓",function(){ f.fait("fin","Fin de l'année en ligne annoncée à la famille"); },x.parti?"go":"")),
    h.encore&&rang("Sa famille veut continuer ?","L'avis et les mots restent un an de plus.",bouton("Un an de plus",f.annee))]]; },
  facebook:function(h,x,f){ return ["📣 Remerciements à publier",[el("div.o",null,el("p",null,h.merci)),
    bt(bouton("Copier le texte",function(e){ f.copier(e,h.merci); },x.parti?"":"go"),lien(h.adresse+"/merci","📷 L'image à joindre"),bouton("C'est publié ✓",function(){ f.fait("facebook","Remerciements publiés sur Facebook"); },x.parti?"go":""))]]; },
  mots:function(h,x,f){ return ["💬 Les mots",[h.mots.length?h.mots.map(function(m){ var retire=m.etat==="retire", peut=!m.prive&&(!retire||m.par==="agence");
    return el("div.o",null,el("p.q",null,m.prive?m.papier?"Une carte, pour le livre":"✉️ Un mot pour sa famille seulement":m.texte?"« "+m.texte+" »":retire?"Un mot retiré par sa famille":"Son prénom, simplement"),
     el("div.pied",null,el("span",null,el("b",null,signe(m)),el("span.g",null," "+jour(m.date)+(retire?" · retiré":m.etat==="signale"?" · caché, sa famille décide":""))),peut&&x.choix!==m.id&&(retire?bouton("Le remettre",function(){ f.remettre(m.id); },"","Le remettre : "+m.prenom):bouton("Le retirer",function(){ f.deplie("choix",m.id); },"","Le retirer : "+m.prenom))),
     x.choix===m.id&&raisons(h,m.id,f)); }):el("div.o",null,"Aucun mot pour le moment."),h.suite&&bt(bouton("Lire la suite",f.suite))]]; },
  reglages:function(h,x,f){ var champ=el("input",{autocomplete:"off"});
   return ["🔧 Réglages et retrait",[h.seul?"":h.enLigne?[retrait(x,f,"Le retirer ferme aussi cette page."),
     rang(h.ferme?"La page est fermée":"La page est ouverte",h.ferme==="agence"?"Par nous. Sa famille lit toujours les mots, mais ne peut pas la rouvrir seule.":h.ferme==="pause"?"L'espace hommage est éteint sur tout le site. Sa famille lit toujours les mots.":h.ferme?"Par sa famille. "+ensuite(h)+", sauf si elle vous demande de la rouvrir.":"Un désaccord entre proches ? Fermez-la le temps de l'accord.",h.ferme!=="pause"&&bouton(h.ferme?"La rouvrir":"La fermer",function(){ f.regler("ouvert",!!h.ferme); })),
     !h.ferme&&(h.depot===false?rang("On ne peut plus y écrire","Depuis le "+jour(h.fin)+".",bouton("Rouvrir un mois",f.prolonger)):rang("On peut y écrire","Jusqu'au "+jour(h.fin)+".",bouton("Un mois de plus",f.prolonger))),   // fermée, personne n'y écrit : aucune date à lire
     h.ferme!=="famille"&&rang("En ligne jusqu'au "+an(h.terme),"L'avis et les mots. Ensuite, tout s'efface en un mois.",h.encore&&bouton("Un an de plus",f.annee)),
     h.lecture&&rang("Sa famille lit chaque mot avant qu'il paraisse",h.avant?"Oui.":"Non, il paraît tout de suite.",bouton(h.avant?"Arrêter":"Activer",function(){ f.regler("avant",!h.avant); }))]
     :rang("L'avis n'est plus sur le site","Le renvoyer remet tout, avec les mots."),
    rang("Tout effacer","Tous les mots, sans retour. Sur demande écrite de la famille.",x.sur!=="tout"&&bouton("Effacer",function(){ f.deplie("sur","tout"); })),
    x.sur==="tout"&&[el("label",null,"Pour confirmer, écrivez son nom : "+h.nom,champ),bt(bouton("Tout effacer",function(){ f.effacer(champ.value); }))]]]; }
 };
 var FAIT={lien:"Noté : lien envoyé",livre:"Noté : livre imprimé",fin:"Noté : message envoyé",facebook:"Noté : publié"};

 /* quoi : la vue · apres : appelé quand la fenêtre se ferme · h : l'espace, si la pastille l'a déjà lu */
 function fenetre(o,id,quoi,apres,h){
  style(); var x={}, deMenu=quoi==="menu", avant=document.activeElement, fini=false, gestes=0, fam=null, titre=el("h3",{id:"pfhomTitre",tabindex:"-1"},"Un instant…"), de=el("div.de"), dedans=el("div"), er=el("div.er",{role:"alert"});
  var W=el("div.w",{role:"dialog","aria-modal":"true","aria-labelledby":"pfhomTitre"},el("button.x",{type:"button","aria-label":"Fermer",onclick:function(){ fermer(); }},"✕"),de,titre,dedans,er), w=el("div.pfhom",{onclick:function(e){ if(e.target===w) fermer(); }},W);
  var dessus=function(){ return !!document.getElementById("pfmf"); };   // la fenêtre du mail est par-dessus : à elle de répondre au clavier
  function clavier(e){ if(dessus()) return; if(e.key==="Escape") return fermer(); if(e.key!=="Tab") return;
   var L=[].filter.call(w.querySelectorAll("a[href],button:not(:disabled),input"),function(n){ return n.offsetParent; }), a=document.activeElement; if(!w.contains(a)||a===(e.shiftKey?L[0]:L[L.length-1])){ e.preventDefault(); (e.shiftKey?L[L.length-1]:L[0]).focus(); } }
  function fermer(){ if(fini) return; fini=true; w.remove(); document.removeEventListener("keydown",clavier); try{ if(avant&&avant.isConnected) avant.focus({preventScroll:true}); }catch(y){} if(apres) apres(); }
  function dessiner(){ var v=VUES[quoi](h,x,F); titre.textContent=v[0]; de.replaceChildren(deMenu&&quoi!=="menu"?bouton("‹ "+h.nom,function(){ F.va("menu"); }):h.nom); er.textContent=""; dedans.replaceChildren.apply(dedans,[v[1]].flat(9).filter(Boolean));
   if(!w.contains(document.activeElement)&&!dessus()) titre.focus({preventScroll:true}); }   // le bouton touché n'est plus là : on repart du titre, sinon le clavier et la voix du téléphone se perdent
  var garde=function(){ x={tel:x.tel,sms:x.sms}; }, oublie=function(){ if(h){ delete h.code; delete h.messageCode; } }, suivante=function(){ if(deMenu) F.va("menu"); else fermer(); }, famille=function(){ return fam=fam||aQui(o,h.nom).then(function(l){ x.tel=l.numero; if((quoi==="lien"||quoi==="fin"||quoi==="code"&&h.code)&&!fini&&!x.parti) dessiner(); return l; }); };
  /* un geste : le site répond avec l'espace à jour, on redessine */
  async function geste(corps,dit,fin){ gestes++; dedans.querySelectorAll("button").forEach(function(b){ b.disabled=true; }); er.textContent="";
   try{ var r=(await site(o,"POST",chemin(id),corps)).hommage; if(r) h=r; garde(); if(dit) dire((o.demo?"Exemple · ":"")+dit); if(corps.geste==="effacer") return fermer(); if(corps.quoi==="lien") return F.va("code"); if(fin) return suivante();   // le lien est parti : reste à donner le code
    if(quoi==="danger"&&!aLire(h,1).length) quoi="signale"; if(quoi==="signale"&&!aLire(h).length) quoi="repondre";   // la personne qui a signalé attend une réponse : on enchaîne, sans revenir plus tard
    if(quoi==="repondre"&&!attendus(h).length) return suivante(); if(quoi==="code"&&!h.code&&!h.bloque&&corps.geste!=="code") return F.va("code"); dessiner(); }
   catch(y){ dedans.querySelectorAll("button").forEach(function(b){ b.disabled=false; }); er.textContent=S(y.message)||"Pas noté. Réessayez."; } }
  /* le mail part de la fenêtre que l'équipe connaît (lib/confirmation.js) : elle relit, elle envoie. Il se note tout seul, au Journal et sur le site */
  async function parMail(){
   if(quoi==="repondre"){ var s=attendus(h)[0]; return ecrire(o,{},{nom:h.nom,ico:"✉️",titre:"Répondre au signalement",mail:s.contact,salut:s.nom||" ",objet:"Votre signalement "+s.id,texte:s.reponse},function(){ return geste({geste:"repondu",signalement:s.id}); }); }
   var l=await famille(), fin=quoi==="fin"; if(fini) return;
   ecrire(o,l,fin?{nom:h.nom,ico:"⏳",titre:"L'année en ligne se termine",mail:S(l.mail),objet:"Votre espace pour "+h.nom+", en ligne jusqu'au "+an(h.terme),texte:h.messageFin}:{nom:h.nom,ico:"🔗",titre:"Le lien de sa famille",mail:S(l.mail),objet:"Votre espace pour "+h.nom,texte:h.message},
    function(c){ noter(o,h.nom,(c.voie==="lettre"?"Lettre":"Mail")+" à la famille : "+(fin?"fin de l'année en ligne":"son espace hommage"),c.motif); return geste({geste:"fait",quoi:fin?"fin":"lien",oui:true},"",1); }); }
  var F={ o:o,
   va:function(q){ quoi=q; garde(); if(q!=="code") oublie(); dessiner(); W.scrollTop=0; if(q==="lien"||q==="code"||q==="fin") famille(); if(q==="code"&&!h.code&&!h.bloque&&!h.donne) F.code(); },
   code:function(){ geste({geste:"code"}); }, donne:function(){ noter(o,h.nom,"Code de son espace hommage donné à la famille"); dire((o.demo?"Exemple · ":"")+"Noté : code donné"); oublie(); suivante(); }, joindre:function(s){ geste({geste:"joindre",signalement:s}); }, annee:function(){ geste({geste:"annee"},"Un an de plus en ligne",quoi==="fin"); }, attend:function(){ return h.aFaire.find(function(l){ return voit(l,o.qui); }); }, ligne:function(g){ return h.aFaire.some(function(l){ return l.genre===g; }); },
   deplie:function(k,v){ x[k]=v; dessiner(); }, parti:function(){ setTimeout(function(){ if(!fini){ x.parti=true; dessiner(); } },400); }, mail:parMail,
   copier:async function(e,t){ try{ await navigator.clipboard.writeText(t); dire("Copié ✓"); x.parti=true; dessiner(); }catch(y){ er.textContent="La copie ne marche pas ici. Sélectionnez le texte à la main."; } },
   retirer:function(mot,raison){ geste({geste:"retirer",mot:mot,raison:raison},"Le mot est retiré"); }, remettre:function(mot){ geste({geste:"remettre",mot:mot},"Le mot est sur la page"); }, laisser:function(mot,dit){ geste({geste:"laisser",mot:mot},dit); }, debloquer:function(){ geste({geste:"debloquer"},"Débloqué"); }, repondu:function(s){ geste({geste:"repondu",signalement:s},"Noté : réponse envoyée"); },
   fait:function(q,phrase){ noter(o,h.nom,phrase); geste({geste:"fait",quoi:q,oui:true},FAIT[q],1); },
   lien:async function(){ quoi="lien"; await geste({geste:"lien"},"Nouveau lien prêt. L'ancien ne marche plus"); }, prolonger:function(){ geste({geste:"prolonger"},"Un mois de plus"); }, regler:function(q,oui){ geste({geste:q,oui:oui},"C'est réglé"); }, effacer:function(nom){ geste({geste:"effacer",tout:true,nom:nom},"Tout est effacé"); },
   avis:async function(e){ var b=e.currentTarget; b.disabled=true; gestes++; try{ await (o.demo?site(o,"DELETE","/api/avis/"+id):PFSITE.retirer({_site:{id:id},nom:h.nom},o)); noter(o,h.nom,"Avis de décès retiré du site"); var r=(await site(o,"GET",chemin(id))).hommage; dire((o.demo?"Exemple · ":"")+"L'avis n'est plus sur le site"); if(!r) return fermer(); h=r; F.va("menu"); }catch(y){ b.disabled=false; er.textContent=S(y.message)||"Pas noté. Réessayez."; } },
   corriger:function(){ (window.PFLOC||location).href=corriger(h.nom)+"&hommage=1"; },
   suite:async function(e){ var b=e.currentTarget; b.disabled=true; try{ var p=(await site(o,"GET",chemin(id)+"?suite="+encodeURIComponent(h.suite))).hommage; h.mots=h.mots.concat(p.mots); h.suite=p.suite; dessiner(); }catch(y){ b.disabled=false; er.textContent=S(y.message); } }
  };
  document.addEventListener("keydown",clavier); document.body.append(w); W.firstChild.focus({preventScroll:true}); if(h) dessiner();
  (async function(){ try{ var n=gestes, r=(await site(o,"GET",chemin(id))).hommage; if(fini||n!==gestes) return; if(!r) throw new Error("Cet espace n'existe plus."); h=r; if(deMenu) return quoi==="menu"&&dessiner();
    /* depuis « À faire » : si l'appli connaît l'adresse, le mail s'ouvre tout prêt. Un clic de moins */
    var s=attendus(h), direct=parLAppli()&&(quoi==="lien"||quoi==="fin"&&F.ligne("fin")?MAIL.test(S((await famille()).mail)):quoi==="repondre"&&s.length===1&&MAIL.test(s[0].contact)); if(fini) return; dessiner(); if(direct) parMail(); }
   catch(y){ if(!h) titre.textContent="Pas de réponse"; er.textContent=S(y.message); } })(); }

 /* la page de l'avis, sur ce défunt. Le nom voyage après le dièse, comme partout dans l'appli : il ne quitte pas le navigateur */
 function corriger(nom){ var q=new URLSearchParams(location.search); return "necro/"+(q.has("test")?"?test="+encodeURIComponent(q.get("test")):"")+"#defunt="+encodeURIComponent(nom); }

 /* ---------- les lignes ---------- */
 function monter(o){
  var box=o.box; if(dort(o)||est(o.qui,"fleurs")) return {charger:function(){}};
  if(box.pfhom){ box.pfhom.charger(); return box.pfhom; }   // l'accueil se relit tout seul : le même appel suffit
  style(); var duSite=[];
  function ligne(l){ return el("div",{"data-k":l.k,"data-def":l.nom,"data-lim":l.lim,"data-haut":l.haut,"data-garde":l.garde,"data-alerte":l.genre==="danger"},el("i",null,l.ico),el("div",null,el("b",null,l.titre),el("span",null,l.sous)),
   el("div.ac",null,el("a.pr",{href:l.vers||"#",role:l.vers?null:"button",onclick:l.vers?null:function(e){ e.preventDefault(); if(l.genre==="parti") charger(true); else fenetre(o,l.id,l.genre,charger); }},l.bouton))); }
  /* un avis envoyé d'ici qui n'a pas paru : refusé par le site, ou en panne depuis plus d'un quart d'heure. Avant, l'appli réessaie sans déranger personne */
  function restes(L){ return L.filter(function(e){ return e.refus||Date.now()-e.quand>9e5; }).map(function(e){ var c=e.refus&&!e.retrait; return {k:"hom:parti:"+e.id,genre:"parti",id:e.id,nom:e.nom,ico:"⚠️",haut:true,garde:true,lim:limite({genre:"signale"}),
   titre:(e.retrait?"L'avis est encore sur le site":"L'avis n'est pas sur le site")+" : "+e.nom,sous:e.dit||"Le site ne répond pas. L'appli réessaiera toute seule.",bouton:c?"Corriger l'avis":"Réessayer",vers:c?corriger(e.nom):""}; }); }
  async function charger(vite){
   var ici=o.demo?[]:restes(await PFSITE.reprendre(Object.assign({},o,{vite:vite===true})));
   try{ duSite=calculer(await site(o,"GET","/api/hommages"),o); }catch(y){ console.warn("espace hommage",y); }   // le site est en panne : ce qu'on savait reste affiché, et les autres lignes de l'accueil aussi
   box.replaceChildren.apply(box,ici.concat(duSite).map(ligne)); }
  box.pfhom={charger:charger}; charger(); return box.pfhom; }

 /* ---------- la pastille sur la page du défunt ---------- */
 var P=null;   // une seule, celle de la personne affichée
 function dossier(o){
  var de=(S(o.id)||cle(o.nom))+"|"+S(o.qui), id=o.id, h=null, part=null; if(P&&P.de===de&&P.box===o.box){ P.poser(); return P; }   // la page se redessine souvent : une seule demande au site par personne
  if(P){ P.bouton.remove(); P=null; } if(dort(o)||de.charAt(0)==="|"||est(o.qui,"fleurs")) return {charger:function(){}}; style();
  var b=el("button.pfhomP",{type:"button","aria-haspopup":"dialog",onclick:function(){ if(h) fenetre(o,id,"menu",charger,h); else (window.PFLOC||location).href=corriger(o.nom); }}), moi=P={de:de,box:o.box,bouton:b,charger:charger,poser:poser};
  /* dans la rangée de « 📎 Scans » ; sinon, la même rangée juste sous les tuiles */
  function poser(){ if(!(h||part)||P!==moi) return b.remove(); var s=document.getElementById("pfsdBar"), tuiles=document.getElementById("dG6"), ou=o.box||s||document.querySelector(".pfhomR"); if(b.isConnected&&(!s||o.box||s.contains(b))) return;
   if(!ou&&tuiles){ ou=el("div.pfhomR.no-pf"); tuiles.after(ou); } if(ou) ou.append(b); }
  function dessiner(){ var a=h?h.aFaire.find(function(l){ return voit(l,o.qui); }):part.refus, n=!h?(a?"à corriger":"en route"):a?COURT[a.genre]:!h.enLigne?"plus en ligne":h.seul?"":h.ferme?"fermé":combien(h);
   b.disabled=!h&&!a; b.replaceChildren(h&&!h.seul?"🕊️ Son espace hommage":"🪧 Son avis sur le site"); if(n) b.append(" ",el("span.n"+(a?"":".doux"),null,n)); }
  async function charger(){ var r=null, mien=function(L){ return L.find(function(e){ return !e.retrait&&(e.id===id||cle(e.nom)===cle(o.nom)); })||null; };
   /* on arrive ici deux secondes après l'envoi : si l'avis n'est pas fini de partir, cette page prend la suite et le dit */
   if(!o.demo&&!h&&(part=mien(await PFSITE.file(o)))&&P===moi){ dessiner(); poser(); part=mien(await PFSITE.reprendre(o)); }
   try{ id=id||(trouver(await site(o,"GET","/api/hommages"),o)||{}).id; r=id?(await site(o,"GET",chemin(id))).hommage:null; }catch(y){ console.warn("espace hommage",y); r=h; }
   if(P!==moi) return;   // on est passé à quelqu'un d'autre pendant que le site répondait : jamais la pastille d'une personne sur la page d'une autre
   h=r; if(h||part) dessiner(); poser(); if(!h&&part&&!part.refus) setTimeout(function(){ if(P===moi) charger(); },65e3); }   // pas d'avis sur le site : aucune pastille
  charger(); return moi; }

 /* ---------- ?demo : des exemples inventés, et un faux site qui obéit ----------
    Les défunts d'exemple de l'appli, qui ont tous leur espace. Pour un autre : l'avis seul, à son nom, comme sur le site tant que sa famille n'a rien demandé. */
 var FAUX=null, dans=function(n){ return new Date(Date.now()+n*864e5).toISOString(); }, auJour=function(n){ return new Date(dans(n)).toLocaleDateString("sv-SE",{timeZone:"Europe/Paris"}); };   // « 2027-01-24 », le jour d'ici
 function espace(id,nom,plus){
  var mot=function(n,prenom,qui,texte,y){ return Object.assign({id:n,date:dans(-2),prive:false,papier:false,seul:!texte,prenom:prenom,lien:qui,texte:texte,merci:"",etat:"paru",visibilite:"tous",motif:"",par:"",raison:""},y); };
  return Object.assign({id:id,nom:nom,ouvert:true,enLigne:true,ferme:"",essai:false,depot:true,fin:auJour(24),terme:auJour(359),encore:true,efface:null,donne:dans(-1),lecture:false,avant:false,prives:false,bloque:false,visite:dans(-1),papier:null,remercie:null,merci:"",lecteur:"",adresse:"#exemple",livre:"#exemple",
   message:"Bonjour,\n\nVoici votre espace pour "+nom+" : la cérémonie, les mots de vos proches, votre livre.\nhttps://exemple.test/famille/"+id+"\n\nLes mots sont visibles par tous. Vous pouvez y répondre, remercier, en retirer un, ou fermer la page à tout moment. Ce lien est personnel, gardez ce message. Pour tout lire, il vous faut aussi un code : nous vous le donnons à part.\n\nPrenez soin de vous.\n\nPompes Funèbres BURKHARD",
   messageFin:"Bonjour,\n\nL'avis de décès et les mots laissés pour "+nom+" restent en ligne jusqu'au "+an(auJour(359))+".\n\nSur votre page, vous pouvez garder votre livre, ou demander une année de plus :\nhttps://exemple.test/famille/"+id+"\n\nSans demande de votre part, les mots s'effacent un mois après. Votre code est perdu ? Dites-le-nous, vous en aurez un autre.\n\nPrenez soin de vous.\n\nPompes Funèbres BURKHARD",
   mots:[mot("m1","Marthe","une amie","Tu gardais toujours la dernière part de tarte pour celui qui arrivait en retard."),mot("m2","Odette","","",{prive:true,seul:false}),mot("m3","Karim","son facteur","Vingt ans de tournée, et toujours un mot gentil à la boîte aux lettres.")],suite:null,signalements:[],aFaire:[],
   raisons:{blesse:"il blesse ou insulte quelqu'un",prive:"il donne une information privée",haine:"il appelle à la haine ou à la violence",nom:"il est signé du nom de quelqu'un d'autre",pub:"il fait de la publicité ou demande de l'argent",famille:"sa famille nous l'a demandé"}},plus); }
 function exemples(){
  var f=function(e,genre,ico,titre,sous,plus){ e.aFaire.push(Object.assign({id:e.id,genre:genre,pour:"conseil",ico:ico,depuis:dans(-1),nom:e.nom,titre:titre+" : "+e.nom,sous:sous,essai:false},plus)); return e; };
  var a=f(espace("exemple1","Paul MODÈLE",{signalements:[{id:"K7Q2MA",mot:"m4",date:dans(-1),motif:"blesse",dit:"Il blesse ou insulte quelqu'un",explication:"Ce n'est pas vrai.",nom:"Camille DÉMO",contact:"camille@exemple.test",leMot:{prenom:"Roger",lien:"un voisin",texte:"Il me devait encore cent euros, celui-là."},aLire:true,visible:false,suite:"",par:"",tranche:false,repondu:null,reponse:""}]}),
   "signale","⚠️","Mot signalé","Déjà caché. À lire aujourd'hui",{signalement:"K7Q2MA",mot:"m4"});
  a.mots.unshift({id:"m4",date:dans(-2),prive:false,papier:false,seul:false,prenom:"Roger",lien:"un voisin",texte:"Il me devait encore cent euros, celui-là.",merci:"",etat:"signale",visibilite:"tous",motif:"visiteur",par:"",raison:""});
  var b=f(espace("exemple2","Lucie EXEMPLE",{papier:dans(-1),remercie:dans(-1),merci:"REMERCIEMENTS\n\nLucie EXEMPLE\n\nVos mots nous ont fait du bien. Merci à tous.\n\nDe la part de :\nJeanne, Luc et leurs enfants"}),"livre","📖","Livre à imprimer","Sa famille l'a demandé le "+jour(dans(-1))); f(b,"facebook","📣","Remerciements à publier","Sa famille a écrit son merci. Le texte et l'image sont prêts",{pour:"marketing"});
  var c=f(espace("exemple4","Sacha DÉMO",{signalements:[{id:"T4WX9B",mot:"m5",date:dans(-.02),motif:"danger",dit:"Je m'inquiète pour quelqu'un",explication:"Il ne répond plus au téléphone.",nom:"Camille DÉMO",contact:"camille@exemple.test",leMot:{prenom:"Louis",lien:"un ami",texte:"Sans toi, je n'y arrive plus."},aLire:true,visible:false,suite:"",par:"",tranche:false,repondu:null,reponse:"",joindre:true}]}),
   "danger","🚨","Message inquiétant","À lire maintenant. Danger immédiat : 15, 17 ou 112",{signalement:"T4WX9B",mot:"m5",depuis:dans(-.02)});
  c.mots.unshift({id:"m5",date:dans(-.1),prive:false,papier:false,seul:false,prenom:"Louis",lien:"un ami",texte:"Sans toi, je n'y arrive plus.",merci:"",etat:"signale",visibilite:"tous",motif:"danger",par:"",raison:""});
  return [a,b,f(espace("exemple3","Simone SPÉCIMEN",{visite:null,donne:null}),"lien","🔗","Des mots attendent sa famille","Elle n'a pas encore ouvert sa page"),c]; }
 function faux(methode,ou,c,o){
  FAUX=FAUX||exemples(); var URG=["danger","signale","repondre","lien","livre","fin","facebook"], n=S((o||{}).nom); if(n&&!FAUX.some(function(e){ return cle(e.nom)===cle(n); })) FAUX.push({id:"exemple"+(FAUX.length+1),nom:n,seul:true,ouvert:false,enLigne:true,ferme:"",essai:false,adresse:"#exemple",mots:[],suite:null,signalements:[],aFaire:[]});
  if(ou==="/api/hommages") return {ok:true,espaces:FAUX.map(function(e){ return {id:e.id,nom:e.nom,adresse:e.adresse,ouvert:e.ouvert,seul:!!e.seul,essai:!!(o||{}).test,fin:e.fin,remercie:e.remercie}; }),aFaire:FAUX.map(function(e){ return e.aFaire; }).flat().sort(function(a,b){ return URG.indexOf(a.genre)-URG.indexOf(b.genre); }),nuit:null};
  if(methode==="DELETE"){ FAUX.forEach(function(e){ if(ou==="/api/avis/"+e.id){ e.ouvert=e.enLigne=false; e.efface=auJour(30); e.aFaire=[]; } }); return {ok:true}; }
  var h=FAUX.find(function(e){ return ou.split("?")[0]===chemin(e.id); }), fini=function(g){ h.aFaire=h.aFaire.filter(function(l){ return l.genre!==g; }); }; if(!h||h.seul&&!h.enLigne) return {ok:true,hommage:null};
  if(methode==="POST"){ var m=h.mots.find(function(y){ return y.id===c.mot; });
   if(c.geste==="retirer"||c.geste==="remettre"){ if(m) Object.assign(m,c.geste==="retirer"?{etat:"retire",par:"agence",raison:c.raison}:{etat:"paru",par:""}); fini("signale");
    h.signalements.filter(function(s){ return s.mot===c.mot; }).forEach(function(s){ Object.assign(s,{aLire:false,tranche:true,par:"agence",suite:c.geste==="retirer"?"retire":"garde",reponse:"Bonjour,\n\nVous nous avez signalé un mot laissé pour "+h.nom+" (signalement "+s.id+").\n\n"+(c.geste==="retirer"?"Après lecture, il n'est plus sur la page. Merci de nous avoir prévenus.":"Nous l'avons relu, et il reste sur la page : il respecte les règles de cet espace.")+"\n\nPompes Funèbres BURKHARD"}); }); }
   if(c.geste==="laisser"){ fini("signale"); fini("danger"); h.signalements.forEach(function(s){ if(s.mot===c.mot) s.aLire=false; }); } if(c.geste==="debloquer") h.bloque=false;
   if(c.geste==="repondu") h.signalements.forEach(function(s){ if(s.id===c.signalement) s.repondu=dans(0); }); if(c.geste==="fait") fini(c.quoi); if(c.geste==="avant") h.avant=c.oui; if(c.geste==="ouvert"){ h.ouvert=c.oui; h.ferme=c.oui?"":"agence"; }
   if(c.geste==="prolonger") h.fin=new Date(Date.parse(h.fin)+30*864e5).toISOString().slice(0,10); if(c.geste==="annee"){ h.terme=new Date(Date.parse(h.terme)+365*864e5).toISOString().slice(0,10); h.encore=false; fini("fin"); }
   if(c.geste==="lien") h.donne=null; if(c.geste==="code") h.donne=dans(0); if(c.geste==="effacer") Object.assign(h,{seul:true,ouvert:false,mots:[],signalements:[],aFaire:[],efface:null,clos:{par:"efface",le:dans(0)}}); }
  var une=null; if(c&&c.geste==="code"){ var n6=String(100000+Math.floor(Math.random()*899999)); une={code:n6,messageCode:"Pompes Funèbres BURKHARD. Votre code : "+n6+". Il ouvre la page de notre autre message. Nous ne vous le demanderons jamais."}; }
  if(c&&c.geste==="joindre") une={auteur:{signalement:c.signalement,nom:"Louis MODÈLE",contact:"louis@exemple.test"}};   // comme le site : une seule fois, à la demande
  return {ok:true,hommage:Object.assign(JSON.parse(JSON.stringify(h)),une||{})}; }

 window.PFHOM={calculer:calculer,trouver:trouver,monter:monter,dossier:dossier,exemples:exemples};
})();
