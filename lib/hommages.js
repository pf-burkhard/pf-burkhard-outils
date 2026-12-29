/* 24/12/2026 (PF - MKT) : l'espace hommage, vu de l'appli. Aucun nouvel écran, aucune saisie. Version 2, 26/12/2026 : les obsèques, étape par étape (plus bas).
     1. des lignes dans « À faire aujourd'hui », seulement quand quelqu'un doit agir :
        ⚠️ l'avis envoyé n'a pas pu paraître · 🕐 l'heure a changé, l'avis dit encore l'ancienne · 🚨 quelqu'un s'inquiète pour la personne qui a écrit un mot · ⚠️ des mots signalés, à lire dans la journée (une seule ligne par défunt).
          Encore sous les yeux de tous, ou pas lus le jour ouvré suivant : la même ligne passe devant tout, sans « Pas maintenant », et Forbach la voit aussi (PF - Réglementation, 28/12/2026)
        ✉️ répondre à la personne qui l'a signalé · 🔗 la famille n'est pas encore entrée dans sa page
        📖 la famille demande qu'on imprime son livre · ⏳ l'année en ligne se termine, et sa famille n'est pas revenue · 📣 son merci est prêt pour Facebook
        🧹 le ménage de la nuit ne passe plus : une panne, pour la personne qui s'occupe de l'appli
     2. une pastille sur la page du défunt, à côté de « 📎 Scans » : « 🪧 Son avis sur le site », ou « 🕊️ Son espace hommage » si sa famille en a demandé un. On touche, une fenêtre s'ouvre, une chose à la fois.
     3. une seule fenêtre s'ouvre d'elle-même : l'avis vient de partir avec son espace, et sa famille n'a pas encore son lien. « Son lien, puis son code » est là, sur la page qui suit l'envoi (28/12/2026)
   Le site fait tout le reste : le tri, cacher un mot dès qu'il est signalé, le retirer si sa famille ne répond pas en sept jours, ou si nous ne l'avons pas lu en trente. L'équipe lit une fois, parce que la loi le veut :
   ce qui est interdit, elle le retire sans attendre la famille ; ce qui déplaît seulement, elle le lui laisse (PF - Réglementation, 24/12/2026).
   Haineux ou menaçant : si le site le dit (h.copie), il en ferme une copie, un an, pour la justice. L'appli l'annonce, et ne la montre jamais : elle se lit ailleurs, et chaque lecture est notée. Éteint à l'ouverture : rien ici ne parle alors d'une copie, et le mot retiré s'efface en un mois, comme les autres.
   Sa famille efface tout, ou nous à sa demande : un mot signalé pour haine ou menace, ou parce que quelqu'un s'inquiète, et que nous n'avons pas lu, reste seul, à part, trente jours au plus. Sa ligne passe devant, dans les deux agences.
   L'appli ne garde rien : elle demande, elle montre, elle transmet un geste. Rien ne part tout seul vers une famille : toujours un clic.
   Les mots « pour la famille seulement » n'arrivent jamais ici, le site ne les donne pas. Le code de la famille ne se relit pas : l'équipe en crée un, il s'affiche une fois, et l'ancien s'arrête.
   Le nom et le contact laissés avec un message inquiétant : un bouton, en cas de danger sérieux, pour les secours. Le site note qui les a lus, quand, et pourquoi.
     PFHOM.monter({box, demo, test, jeton, qui})   → { charger } ; box : <div class="fb" id="fbHom"></div>. Rappelé sur la même box, il recharge
     PFHOM.dossier({nom, demo, test, jeton, qui})  → { charger } ; la pastille trouve sa place toute seule, sous les tuiles (#dG6). Ailleurs : box
                                                     nom : celui du défunt, dans n'importe quel ordre. Ou id : d._site.id, le numéro de l'avis
                                                     facultatifs, deces : "AAAA-MM-JJ", pour deux personnes du même nom · dossierId, apres : le Journal de la page
     (jeton et muet : comme dans envoi.js. Ce qui se lit tout seul passe par muet, un geste de l'équipe par jeton)
     PFHOM.infos(liste)                            → ce que la page vient de lire dans l'Info de dossier : les heures et les lieux des obsèques partent vers la famille, seulement s'ils ont changé.
                                                     Si un avis en ligne dit encore l'ancienne heure, la ligne 🕐 vient toute seule
     PFHOM.deroule(champs)                         → ses étapes, tirées de ces champs (simple calcul, testable)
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
 /* notre fenêtre est ouverte : en haut de l'écran, jamais sur son bouton (.pfhom~.pfhomT). Sinon, le petit mot de l'appli, à sa place habituelle */
 function dire(t){ if(window.PFCONFIRME&&!document.querySelector(".pfhom")) return PFCONFIRME.toast(t); var d=el("div.pfhomT",{role:"status"},t); document.querySelectorAll(".pfhomT").forEach(function(a){ a.remove(); }); document.body.append(d); setTimeout(function(){ d.remove(); },3500); }

 /* ---------- « À faire aujourd'hui » ----------
    LIMITE : en jours, le moment où la ligne passe devant (data-lim). Un message inquiétant : tout de suite. Un mot signalé : avant ce soir.
    garde : la loi demande de lire et de répondre, la ligne se remet à plus tard mais ne se retire pas.
   Un message inquiétant (data-alerte) : la première ligne, toujours seule, jamais rangée avec les autres choses de ce défunt, et sans « Pas maintenant » (lib/a-faire-jeu.js).
   Une heure fausse en ligne aussi, juste après (28/12/2026) : rangée sous le nom, l'accueil ne disait que « 5 choses », et des gens viennent pour rien.
   Puis un mot signalé, quand le site le dit pressé (alerte). rappel : 1 le jour ouvré suivant, 2 à trois jours, 3 à sept, « à voir avec la gérante ». L'appli n'a pas de profil pour elle : la ligne se montre à tous. */
 var BOUTON={danger:"Lire maintenant",horaire:"Corriger l'avis",signale:"Lire",repondre:"Répondre",lien:"Lui envoyer son lien",livre:"Imprimer le livre",fin:"Lui écrire",facebook:"Voir le texte"}, COURT={danger:"message inquiétant",horaire:"heure à corriger",signale:"mot signalé",repondre:"une réponse à donner",lien:"lien à envoyer",livre:"livre à imprimer",fin:"fin à annoncer",facebook:"merci à publier"};
 var LIMITE={repondre:2,lien:3,livre:4,fin:7,facebook:7}, HAUT={danger:1,horaire:1,signale:1}, GARDE={danger:1,signale:1,repondre:1}, URGENT=["danger","horaire","signale","repondre","lien","livre","fin","facebook"], FORBACH={danger:1,horaire:1,lien:1,livre:1,fin:1};
 var leBouton=function(l){ return l.alerte?BOUTON.danger:BOUTON[l.genre]; };
 function voit(l,qui){ return l.pour==="marketing"?!qui||est(qui,"appli")||est(qui,"marketing"):!est(qui,"fleurs")&&(!est(qui,"forbach")||!!FORBACH[l.genre]||!!l.alerte); }   // Facebook : la personne qui publie. Forbach : ce qui se dit aux familles, et ce que tout le monde doit voir : un message inquiétant, une heure fausse, un mot signalé qui presse
 function limite(l){ var d=new Date(Date.parse(l.depuis)+(LIMITE[l.genre]||0)*864e5); if(HAUT[l.genre]||isNaN(d)) d=new Date(); if(l.genre!=="danger"&&!l.alerte) d.setHours(l.genre==="signale"?19:12,0,0,0); return d.toISOString(); }
 /* r.nuit : le dernier ménage réussi du site. Deux jours sans : rien ne s'efface plus à la date annoncée aux familles, et personne ne le verrait. Une panne, pas un geste de l'équipe : seule la personne qui s'occupe de l'appli la voit */
 function panne(r,x){ var n=Date.parse(r.nuit); return n&&Date.now()-n>2*864e5&&!x.test&&est(x.qui,"appli")?[{k:"hom:nuit",genre:"nuit",id:"",ico:"🧹",titre:"Le ménage du site ne passe plus",sous:"Dernier passage le "+jour(r.nuit)+". Depuis, rien ne s'efface à la date promise. La raison est dans Cloudflare",nom:"",bouton:"Ouvrir Cloudflare",vers:"https://dash.cloudflare.com/",lim:limite({genre:"fin",depuis:r.nuit}),haut:false,garde:false}]:[]; }
 function calculer(r,x){ x=x||{};
  return (r.aFaire||[]).concat((r.espaces||[]).map(function(e){ return heure(e,x); })).filter(function(l){ return l&&!!l.essai===!!x.test&&voit(l,x.qui); }).sort(function(a,b){ return URGENT.indexOf(a.genre)-URGENT.indexOf(b.genre)||!!b.alerte-!!a.alerte; }).map(function(l){
   return {k:["hom",l.genre,l.id,l.signalement||l.terme||""].concat(l.rappel||[]).join(":"),genre:l.genre,id:l.id,ico:l.ico,titre:l.titre,sous:l.sous,nom:l.nom,bouton:leBouton(l),vers:l.genre==="horaire"?corriger(l.nom,"corriger"):"",lim:limite(l),haut:!!HAUT[l.genre],garde:!!GARDE[l.genre],alerte:!!l.alerte}; }).concat(panne(r,x)); }   // la panne en dernier : un message inquiétant reste la première ligne
 /* ce qui attend quelqu'un pour cette personne, le plus pressé d'abord. e : ce que le site dit de son avis */
 function attente(h,e,o){ return h.aFaire.concat(heure(e,o)||[]).filter(function(l){ return voit(l,o.qui); }).sort(function(a,b){ return URGENT.indexOf(a.genre)-URGENT.indexOf(b.genre); })[0]; }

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
  +".pfhom .rg{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 0;border-top:1px solid #eceef2}.pfhom .rg:first-child{border-top:0;padding-top:0}.pfhom .bt+.rg,.pfhom .bt+p.g{margin-top:14px}.pfhom .rg b,.pfhom .rg .g{display:block}.pfhom .rg button{flex:none;border:0;border-radius:12px;padding:10px 14px;min-height:44px;font:inherit;font-weight:650;font-size:16px;background:#f0f6ff;color:#0066cc;cursor:pointer}"
  +".pfhom label{display:block;margin:12px 0}.pfhom input{width:100%;box-sizing:border-box;border:1.5px solid #d2d2d7;border-radius:12px;padding:11px 12px;font:inherit;margin-top:8px}.pfhom .er{color:#a85200;font-weight:600;font-size:15px;margin-top:12px}.pfhom .er:empty{display:none}"
  +"@media(max-width:700px){.pfhom{align-items:flex-end;padding:0}.pfhom .w{max-width:none;border-radius:24px 24px 0 0;padding:14px 18px calc(18px + env(safe-area-inset-bottom))}}"
  +".pfhomT{position:fixed;left:50%;bottom:calc(28px + env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:90vw;box-sizing:border-box;background:#fff;color:#177a37;border:1.5px solid #177a37;border-radius:14px;padding:12px 18px;font:600 15px var(--pf-police,-apple-system,Arial,sans-serif);z-index:10000}.pfhom~.pfhomT{bottom:auto;top:calc(14px + env(safe-area-inset-top))}"
  /* la pastille : la même que « 📎 Scans » (lib/scans-defunt.js) */
  +".pfhomR{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0 4px}.pfhomR:empty{display:none}.pfhomP{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.08);padding:10px 18px;font:600 16px var(--pf-police,-apple-system,system-ui,sans-serif);color:#1d1d1f;cursor:pointer;min-height:44px;text-align:left}.pfhomP:hover:enabled{box-shadow:0 0 0 2px #0071e3}.pfhomP:disabled{cursor:default}"
  +".pfhomP .n{background:#fff4e5;color:#8a4b00;border-radius:999px;padding:2px 9px;font-size:13px;white-space:nowrap}.pfhomP .n.doux{background:#eef5ff;color:#0058b9}";
 function style(){ if(!document.getElementById("pfhomCss")) document.head.append(el("style",{id:"pfhomCss"},CSS)); }

 /* sa famille ferme sa page, ou l'avis quitte le site : elle a un mois pour garder son livre, jusqu'à h.efface. Fermée par nous : rien ne s'efface */
var ensuite=function(h){ return h.efface?"Tout s'efface après le "+jour(h.efface):""; };
var aLire=function(h,danger){ return h.signalements.filter(function(s){ return s.aLire&&s.leMot&&(s.motif==="danger")===!!danger; }); }, attendus=function(h){ return h.signalements.filter(function(s){ return s.reponse&&!s.repondu; }); };
 var combien=function(h){ var n=h.mots.filter(function(m){ return m.etat==="paru"; }).length; return n?n+(h.suite?" mots et plus":n>1?" mots":" mot"):""; };
 var rang=function(titre,sous,b){ return el("div.rg",null,el("span",null,el("b",null,titre),el("span.g",null,sous)),b); }, bt=function(){ return el("div.bt",null,[].slice.call(arguments)); };
 var encore=function(h,ici){ var n=(h.enPlus||0)+(ici||0); return n>0&&el("p.g",null,n>1?"Et "+n+" autres signalements, à lire ensuite.":"Et un autre signalement, à lire ensuite."); };   // enPlus : le site en envoie quinze à la fois, les plus pressés d'abord. ici : ceux qui sont arrivés, et que cette fenêtre ne montre pas encore
 /* sauf : la raison qui a déjà son bouton */
 var COPIE="ne copie fermée reste un an, pour la justice.", GRAVE="Haineux ou menaçant : u"+COPIE, raisons=function(h,id,f,sauf){ return [el("p.g",null,"Pourquoi ? La personne qui l'a écrit lira cette raison."+(sauf||!h.copie?"":" "+GRAVE)),bt(Object.keys(h.raisons).filter(function(r){ return r!==sauf; }).map(function(r){ return bouton(maj(h.raisons[r]),function(){ f.retirer(id,r); }); }))]; };
 /* sa famille a tout effacé, sauf ce qu'il nous reste à lire. Combien de mots */
 var gardes=function(h){ var N={}; if(h.clos&&h.clos.par==="efface") aLire(h).concat(aLire(h,1)).forEach(function(s){ N[s.mot]=1; }); return Object.keys(N).length; }, sauf=function(n){ return "Tout est effacé, sauf "+(n>1?n+" mots":"un mot")+" à lire"; };
 /* où en est le mot dont on nous parle. P : ses signalements */
 var ouEnEst=function(P,h){ var s=P[0]; return gardes(h)?"Tout le reste est effacé. Il est gardé à part, le temps que nous le lisions.":s.visible?"Il est encore sur la page"+(P.some(function(y){ return y.suite==="garde"&&y.par==="famille"; })?", sa famille l'a gardé.":"."):s.suite!=="retire"?"Il est déjà caché.":s.par==="auteur"?"La personne qui l'a écrit l'a repris.":s.par==="famille"?"Sa famille l'a retiré de la page.":"Il n'est plus sur la page."; };
 var retrait=function(x,f,sous){ return rang("L'avis est sur le site",sous,x.sur==="avis"?bouton("Oui, le retirer",f.avis):bouton("Le retirer",function(){ f.deplie("sur","avis"); })); };
 var doigt=function(){ return !!(window.matchMedia&&matchMedia("(pointer:coarse)").matches); };

 /* Ce que montre la fenêtre : [titre, contenu]. h : l'espace · f : ce que font les boutons · x.choix, x.sur : ce qui est déplié
    x.parti : le mail est écrit, le texte est copié, le livre est ouvert ; le bouton bleu devient alors « C'est fait ✓ ». x.tel : le téléphone de la famille */
 var VUES={
  menu:function(h,x,f){ var a=f.attend(), va=function(q){ return function(){ f.va(q); }; }, faire=a&&bouton(a.ico+" "+leBouton(a),a.genre==="horaire"?f.heure:va(a.genre),"go"), ligne=function(texte,info,q){ return bouton([texte,el("span.n",null,info)],va(q)); };
   /* l'avis est seul : rien à lire, rien à donner. Sa famille en veut un : cela se dit dans son avis, nulle part ailleurs, et le menu y est déjà déroulé. Elle en avait un et n'en veut plus : les mots reçus restent à elle */
   if(h.seul) return ["🪧 Son avis sur le site",[el("div.o",null,el("p",null,h.enLigne?"✅ En ligne"+(PFSITE.propose(f.o)?", sans espace hommage":""):"🚫 L'avis n'est plus sur le site"),h.enLigne&&lien(h.adresse,"Voir l'avis ›"),h.mots.length>0&&h.efface?el("p.g",null,"Sa famille n'a plus d'espace. "+ensuite(h)+"."):h.clos&&h.clos.par==="efface"&&el("p.g",null,"Fermé le "+jour(h.clos.le)+(gardes(h)?". "+sauf(gardes(h)):", tout est effacé")+".")),
    a&&a.genre==="horaire"&&el("p.g",null,a.sous),a&&bt(faire),h.mots.length>0&&bt(ligne("💬 Les mots reçus avant",combien(h)||"aucun","mots"),bouton("📖 Le livre",va("livre")),bouton("🔧 Tout effacer",va("reglages"))),
    PFSITE.propose(f.o)&&rang("Sa famille veut un espace hommage ?","Dans son avis, allumez Espace hommage, puis touchez Ouvrir son espace.",bouton("Ouvrir l'avis",f.corriger)),h.enLigne&&retrait(x,f,"Le renvoyer le remettra.")]];
   return ["🕊️ Son espace hommage",[el("div.o",null,el("p",null,!h.enLigne?"🚫 L'avis n'est plus sur le site"+(h.efface?". "+ensuite(h):""):h.ferme==="agence"?"🔒 Fermé par nous. Seule sa famille lit les mots":h.ferme==="pause"?"🔒 Éteint sur tout le site. Seule sa famille lit les mots":h.ferme?"🔒 Fermé par sa famille. "+ensuite(h):"✅ En ligne"+(h.depot===false?"":". On peut y écrire jusqu'au "+jour(h.fin))),h.ouvert&&lien(h.adresse,"Voir la page ›")),
    a&&a.genre==="horaire"&&el("p.g",null,a.sous),bt(faire,h.bloque&&bouton("🔒 Trois codes faux : débloquer",va("code"),a?"":"go"),(h.enLigne||h.mots.length>0)&&[ligne("💬 Les mots",combien(h)||"aucun","mots"),ligne("🔗 Son lien et son code",h.visite?"déjà entrée":"pas encore entrée","lien"),bouton("📖 Le livre",va("livre"))],bouton("🔧 Réglages et retrait",va("reglages")))]]; },
  /* quelqu'un s'inquiète pour la personne qui a écrit : l'appel d'abord. Si le danger est sérieux, un bouton montre ce qu'elle a laissé pour la joindre : pour les secours, jamais pour la famille.
     Tout en bas : le mot menace quelqu'un d'autre. Sans ce bouton, sa famille pourrait le remettre. Déjà repris, « C'est fait » l'efface : le 17 d'abord, ou la copie */
  danger:function(h,x,f){ var s=aLire(h,1)[0], T="🚨 Message inquiétant"; if(!s) return [T,el("div.o",null,"C'est fait.")];
   var m=s.leMot, a=h.auteur&&h.auteur.signalement===s.id?h.auteur:null, tel=function(n,t,cls){ return doigt()&&lien("tel:"+n,t,cls,null,1); };
   var qui=function(titre,nom,c){ return el("p.g",null,titre+" : ",nom,nom&&c?" · ":"",c&&(MAIL.test(c)||!doigt()?c:el("a",{href:"tel:"+chiffres(c)},c)),!nom&&!c&&"aucun contact laissé"); };
   return [T,[el("div.o",null,el("p.q",null,"« "+(m.texte||m.prenom)+" »"),el("p",null,el("b",null,signe(m))),s.explication&&el("p.g",null,"Ce qu'on nous dit : « "+s.explication+" »"),qui("La personne qui s'inquiète",s.nom,s.contact),(s.visible||s.suite==="retire")&&el("p.g",null,ouEnEst([s],h)),
     a?[qui("La personne qui a écrit",a.nom,a.contact),el("p.g",null,"Pour les secours, jamais pour sa famille.")]:!s.joindre&&el("p.g",null,"Nous n'avons pas de contact pour la personne qui a écrit.")),
    el("p.s",null,el("b",null,"Danger immédiat : 15, 17 ou 112.")," Un doute : le 3114 vous dit quoi faire, jour et nuit."),
    bt(tel("15","📞 Appeler le 15","go"),!a&&s.joindre&&bouton(["Danger sérieux : voir qui l'a écrit",el("span.n",null,"noté")],function(){ f.joindre(s.id); }),tel("3114","📞 Appeler le 3114"),bouton("C'est fait ✓",function(){ f.laisser(s.mot,"Noté"); },doigt()||!a&&s.joindre?"":"go")),
    rang("Il menace quelqu'un ?",h.copie?"Appelez le 17. U"+COPIE:s.suite==="retire"?"Appelez le 17 d'abord. Ensuite, il s'efface.":"Appelez le 17.",(h.copie||s.suite!=="retire")&&bouton(s.suite==="retire"?"Garder la copie":"Le retirer",function(){ f.retirer(s.mot,"haine"); })),encore(h,h.signalements.filter(function(y){ return y.aLire&&y.leMot&&y.mot!==s.mot; }).length)]]; },
  /* interdit : l'équipe le retire. Il déplaît : sa famille décide. Encore visible : sa famille l'a gardé, ou trop de signalements d'un coup.
     Signalé pour haine ou menace : c'est l'équipe qui le dit, avec le nom du bouton, jamais la personne qui signale. Une copie fermée n'existe que si quelqu'un d'ici a lu.
     Repris par la personne qui l'a écrit, ou retiré par sa famille, avant que nous l'ayons lu : il ne reste qu'à le lire. Et, si le site garde des copies fermées, à dire s'il en faut une : aucun de ces deux boutons n'est mis en avant */
  signale:function(h,x,f){ var parMot={}; aLire(h).forEach(function(s){ (parMot[s.mot]=parMot[s.mot]||[]).push(s); }); var L=Object.keys(parMot);
   return ["⚠️ "+(L.length>1?"Mots signalés":"Mot signalé"),L.length?[L.some(function(id){ return parMot[id][0].suite!=="retire"; })&&el("p.g",null,"Insulte, menace, haine, vie privée : retirez-le. S'il déplaît seulement, sa famille décide."),L.map(function(id){ var P=parMot[id], m=P[0].leMot, la=P[0].visible, parti=P[0].suite==="retire", haine=P.some(function(s){ return s.motif==="haine"; }), sur=!haine&&h.raisons[P[0].motif]&&P[0].motif, choisir=function(){ f.deplie("choix",id); };
    var retirer=bouton(haine?"Le retirer pour une autre raison":"Le retirer",function(){ sur?f.retirer(id,sur):choisir(); },la&&!haine?"go":""), rester=bouton(la?"Il peut rester":"Le remettre sur la page",function(){ f.remettre(id); });
    var grave=haine&&bouton("Haineux ou menaçant : "+(parti?"garder la copie":"le retirer"),function(){ f.retirer(id,"haine"); },parti?"":"go"), decide=bouton("Laisser sa famille décider",function(){ f.laisser(id,"Noté : sa famille décide"); },haine?"":"go");
    return el("div.o",null,el("p.q",null,"« "+(m.texte||m.prenom)+" »"),el("p",null,el("b",null,signe(m))),P.map(function(s){ return el("p.g",null,(s.dit||"Signalé sans raison")+(s.explication?" · « "+s.explication+" »":"")); }),el("p.g",null,ouEnEst(P,h)),haine&&el("p.g",null,"Une menace contre quelqu'un ? Appelez le 17"+(h.copie?". "+GRAVE:parti?" d'abord. Une fois lu, il s'efface.":".")),
     x.choix===id?raisons(h,id,f,haine&&"haine"):parti?bt(h.copie&&grave,bouton(h.copie?"Rien de grave":"C'est lu ✓",function(){ f.laisser(id,"Noté"); },h.copie?"":"go")):la?bt(grave,retirer,rester):bt(grave,decide,retirer,rester)); }),encore(h)]:el("div.o",null,"Plus rien à relire.")]; },
  repondre:function(h,x,f){ var s=attendus(h)[0]; if(!s) return ["✉️ Répondre au signalement",el("div.o",null,"C'est fait.")];
   var mail=MAIL.test(s.contact), corps=encodeURIComponent(s.reponse), go=x.parti?"":"go";
   return ["✉️ Répondre au signalement",[el("p.g",null,[s.nom,s.contact].filter(Boolean).join(" · ")),el("div.o",null,el("p",null,s.reponse)),
    bt(mail?parLAppli()?bouton("✉️ Lui écrire",f.mail,go):lien("mailto:"+s.contact+"?subject="+encodeURIComponent("Votre signalement "+s.id)+"&body="+corps,"✉️ Lui écrire",go,f.parti,1):doigt()&&lien("sms:"+chiffres(s.contact)+"?&body="+corps,"💬 Lui écrire un SMS",go,f.parti,1),
     bouton("Copier la réponse",function(e){ f.copier(e,s.reponse); },mail||doigt()?"":go),bouton("C'est envoyé ✓",function(){ f.repondu(s.id); },x.parti?"go":""))]]; },
  lien:function(h,x,f){ var corps=encodeURIComponent(h.message), go=x.parti?"":"go";
   return ["🔗 Son lien, puis son code",[el("p.g",null,(x.neuf?"✅ L'avis est en ligne. Ce lien":(h.visite?"Sa famille y est entrée le "+jour(h.visite)+".":"Sa famille n'y est pas encore entrée.")+" Il")+" est privé : à envoyer "+(h.lecteur?"à "+h.lecteur:"à la personne qui organise")+", et à personne d'autre."),
    bt(parLAppli()?bouton("✉️ L'envoyer par mail",f.mail,go):lien("mailto:?subject="+encodeURIComponent(h.objet)+"&body="+corps,"✉️ L'envoyer par mail",go,f.parti,1),
     doigt()&&lien("sms:"+chiffres(x.tel)+"?&body="+encodeURIComponent(h.sms),"💬 L'envoyer par SMS","",f.parti,1),bouton("Copier le message",function(e){ f.copier(e,h.message); }),(x.parti||f.ligne("lien"))&&bouton("C'est envoyé ✓",function(){ f.fait("lien","Lien de son espace hommage envoyé à la famille"); },x.parti?"go":""),
     bouton("🔑 Son code",function(){ f.va("code"); }),x.neuf&&bouton("Pas maintenant",f.fermer)),
    !x.neuf&&rang("Perdu, ou vu par quelqu'un d'autre ?","L'ancien lien et son code s'arrêtent aussitôt.",x.sur==="lien"?bouton("Oui, le refaire",f.lien):bouton("Le refaire",function(){ f.deplie("sur","lien"); }))]]; },
  /* le code ouvre ce que le lien seul ne montre pas, les heures des obsèques comprises. Le lien par écrit, le code de vive voix : une seule règle, et un numéro mal tapé ne donne rien. Personne ne peut le relire : on en crée un autre, le précédent s'arrête */
  code:function(h,x,f){ var T="🔑 Son code, de vive voix";
   if(h.bloque) return [T,[el("div.o",null,"Trois codes faux : plus aucun nouvel appareil ne peut entrer. Rappelez sa famille au numéro du dossier, puis débloquez."),bt(bouton("Débloquer",f.debloquer,"go"),bouton("Quelqu'un d'autre a son lien : le refaire",f.lien))]];
   if(!h.code) return [T,h.donne?[el("div.o",null,el("p",null,"Sa famille a un code depuis le "+jour(h.donne)+"."),el("p.g",null,"Personne ne peut le relire, même nous. Perdu ? Créez-en un nouveau, l'ancien s'arrête."),el("p.g",null,"Les téléphones déjà entrés le restent. Pour en écarter un, refaites son lien.")),bt(bouton("En créer un nouveau",f.code,"go"))]:el("p.g",null,"Un instant…")];
   return [T,[el("div.o",null,el("p.k",null,h.code.slice(0,3)+"\u00a0"+h.code.slice(3)),el("p.g",null,"Dites-le de vive voix, au numéro du dossier. Jamais par SMS, jamais par mail."),el("p.g",null,"Il ne s'affiche qu'une fois.")),
    bt(bouton("C'est donné ✓",f.donne,"go"))]]; },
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
     el("div.pied",null,el("span",null,el("b",null,signe(m)),el("span.g",null," "+jour(m.date)+(retire?" · retiré"+(m.copie?", une copie fermée reste un an":""):m.etat==="signale"?" · caché, sa famille décide":""))),peut&&x.choix!==m.id&&(retire?bouton("Le remettre",function(){ f.remettre(m.id); },"","Le remettre : "+m.prenom):bouton("Le retirer",function(){ f.deplie("choix",m.id); },"","Le retirer : "+m.prenom))),
     x.choix===m.id&&raisons(h,m.id,f)); }):el("div.o",null,"Aucun mot pour le moment."),h.suite&&bt(bouton("Lire la suite",f.suite))]]; },
  reglages:function(h,x,f){ var champ=el("input",{autocomplete:"off"});
   return ["🔧 Réglages et retrait",[h.seul?"":h.enLigne?[retrait(x,f,"Le retirer ferme aussi cette page."),
     rang(h.ferme?"La page est fermée":"La page est ouverte",h.ferme==="agence"?"Par nous. Sa famille lit toujours les mots, mais ne peut pas la rouvrir seule.":h.ferme==="pause"?"L'espace hommage est éteint sur tout le site. Sa famille lit toujours les mots.":h.ferme?"Par sa famille. "+ensuite(h)+", sauf si elle vous demande de la rouvrir.":"Un désaccord entre proches ? Fermez-la le temps de l'accord.",h.ferme!=="pause"&&bouton(h.ferme?"La rouvrir":"La fermer",function(){ f.regler("ouvert",!!h.ferme); })),
     !h.ferme&&(h.depot===false?rang("On ne peut plus y écrire","Depuis le "+jour(h.fin)+".",bouton("Rouvrir un mois",f.prolonger)):rang("On peut y écrire","Jusqu'au "+jour(h.fin)+".",bouton("Un mois de plus",f.prolonger))),   // fermée, personne n'y écrit : aucune date à lire
     h.ferme!=="famille"&&rang("En ligne jusqu'au "+an(h.terme),"L'avis et les mots. Ensuite, tout s'efface en un mois.",h.encore&&bouton("Un an de plus",f.annee)),
     h.partage&&rang("Ses proches lisent les heures","Sa famille leur a envoyé un lien. Elle peut l'arrêter elle-même.",bouton("L'arrêter",f.partage)),
     h.lecture&&rang("Sa famille lit chaque mot avant qu'il paraisse",h.avant?"Oui.":"Non, il paraît tout de suite.",bouton(h.avant?"Arrêter":"Activer",function(){ f.regler("avant",!h.avant); }))]
     :rang("L'avis n'est plus sur le site","Le renvoyer remet tout, avec les mots."),
    rang("Tout effacer","Tous les mots, sans retour. Sur demande écrite de la famille.",x.sur!=="tout"&&bouton("Effacer",function(){ f.deplie("sur","tout"); })),
    x.sur==="tout"&&[el("label",null,"Pour confirmer, écrivez son nom : "+h.nom,champ),bt(bouton("Tout effacer",function(){ f.effacer(champ.value); }))]]]; }
 };
 var FAIT={lien:"Noté : lien envoyé",livre:"Noté : livre imprimé",fin:"Noté : message envoyé",facebook:"Noté : publié"};

 /* quoi : la vue · apres : appelé quand la fenêtre se ferme · h : l'espace, et e : ce que le site dit de son avis, si la pastille les a déjà lus · vu : elle s'ouvre d'elle-même après un envoi ; appelé quand la personne la ferme */
 function fenetre(o,id,quoi,apres,h,e,vu){
  style(); var x={neuf:!!vu}, ne=Date.now(), deMenu=quoi==="menu", avant=document.activeElement, fini=false, gestes=0, fam=null, titre=el("h3",{id:"pfhomTitre",tabindex:"-1"},"Un instant…"), de=el("div.de"), dedans=el("div"), er=el("div.er",{role:"alert"});
  var W=el("div.w",{role:"dialog","aria-modal":"true","aria-labelledby":"pfhomTitre"},el("button.x",{type:"button","aria-label":"Fermer",onclick:function(){ fermer(); }},"✕"),de,titre,dedans,er), w=el("div.pfhom",{onclick:function(e){ if(e.target===w&&!(vu&&Date.now()-ne<800)) fermer(); }},W);   // ouverte d'elle-même : un geste parti juste avant ne la ferme pas
  var dessus=function(){ return !!document.getElementById("pfmf"); };   // la fenêtre du mail est par-dessus : à elle de répondre au clavier
  function clavier(e){ if(dessus()) return; if(e.key==="Escape") return fermer(); if(e.key!=="Tab") return;
   var L=[].filter.call(w.querySelectorAll("a[href],button:not(:disabled),input"),function(n){ return n.offsetParent; }), a=document.activeElement; if(!w.contains(a)||a===(e.shiftKey?L[0]:L[L.length-1])){ e.preventDefault(); (e.shiftKey?L[L.length-1]:L[0]).focus(); } }
  function fermer(){ if(fini) return; fini=true; w.remove(); document.removeEventListener("keydown",clavier); if(vu) vu(); try{ if(avant&&avant.isConnected) avant.focus({preventScroll:true}); }catch(y){} if(apres) apres(); }
  function dessiner(){ var v=VUES[quoi](h,x,F); titre.textContent=v[0]; de.replaceChildren(deMenu&&quoi!=="menu"?bouton("‹ "+h.nom,function(){ F.va("menu"); }):h.nom); er.textContent=""; dedans.replaceChildren.apply(dedans,[v[1]].flat(9).filter(Boolean));
   if(!w.contains(document.activeElement)&&!dessus()) titre.focus({preventScroll:true}); }   // le bouton touché n'est plus là : on repart du titre, sinon le clavier et la voix du téléphone se perdent
  var garde=function(){ x={tel:x.tel}; }, oublie=function(){ if(h) delete h.code; }, suivante=function(){ if(deMenu) F.va("menu"); else fermer(); }, famille=function(){ return fam=fam||aQui(o,h.nom).then(function(l){ x.tel=l.numero; if((quoi==="lien"||quoi==="fin"||quoi==="code"&&h.code)&&!fini&&!x.parti) dessiner(); return l; }); };
  /* un geste : le site répond avec l'espace à jour, on redessine */
  async function geste(corps,dit,fin){ gestes++; dedans.querySelectorAll("button").forEach(function(b){ b.disabled=true; }); er.textContent="";
   try{ var r=(await site(o,"POST",chemin(id),corps)).hommage, reste=corps.geste==="effacer"&&r?gardes(r):0; if(reste) dit=sauf(reste); if(dit) dire((o.demo?"Exemple · ":"")+dit); if(!r) return fermer(); h=r; garde();   // plus rien : ni page, ni mot à lire, ni réponse à donner
    if(corps.geste==="effacer"){ if(!reste) return fermer(); quoi="danger"; } if(corps.quoi==="lien") return F.va("code"); if(fin) return suivante();   // le lien est parti : reste à donner le code
    if(quoi==="danger"&&!aLire(h,1).length) quoi="signale"; if(quoi==="signale"&&!aLire(h).length) quoi="repondre";   // la personne qui a signalé attend une réponse : on enchaîne, sans revenir plus tard
    if(quoi==="repondre"&&!attendus(h).length) return suivante(); if(quoi==="code"&&!h.code&&!h.bloque&&corps.geste!=="code") return F.va("code"); dessiner(); }
   catch(y){ dedans.querySelectorAll("button").forEach(function(b){ b.disabled=false; }); er.textContent=S(y.message)||"Pas noté. Réessayez."; } }
  /* le mail part de la fenêtre que l'équipe connaît (lib/confirmation.js) : elle relit, elle envoie. Il se note tout seul, au Journal et sur le site */
  async function parMail(){
   if(quoi==="repondre"){ var s=attendus(h)[0]; return ecrire(o,{},{nom:h.nom,ico:"✉️",titre:"Répondre au signalement",mail:s.contact,salut:s.nom||" ",objet:"Votre signalement "+s.id,texte:s.reponse},function(){ return geste({geste:"repondu",signalement:s.id}); }); }
   var l=await famille(), fin=quoi==="fin"; if(fini) return;
   ecrire(o,l,fin?{nom:h.nom,ico:"⏳",titre:"L'année en ligne se termine",mail:S(l.mail),objet:"Votre espace pour "+h.nom+", en ligne jusqu'au "+an(h.terme),texte:h.messageFin}:{nom:h.nom,ico:"🔗",titre:"Le lien de sa famille",mail:S(l.mail),objet:h.objet,texte:h.message},
    function(c){ noter(o,h.nom,(c.voie==="lettre"?"Lettre":"Mail")+" à la famille : "+(fin?"fin de l'année en ligne":"son espace hommage"),c.motif); return geste({geste:"fait",quoi:fin?"fin":"lien",oui:true},"",1); }); }
  var F={ o:o, fermer:fermer,
   va:function(q){ quoi=q; garde(); if(q!=="code") oublie(); dessiner(); W.scrollTop=0; if(q==="lien"||q==="code"||q==="fin") famille(); if(q==="code"&&!h.code&&!h.bloque&&!h.donne) F.code(); },
   code:function(){ geste({geste:"code"}); }, donne:function(){ noter(o,h.nom,"Code de son espace hommage donné à la famille"); dire((o.demo?"Exemple · ":"")+"Noté : code donné"); oublie(); suivante(); }, joindre:function(s){ geste({geste:"joindre",signalement:s}); }, annee:function(){ geste({geste:"annee"},"Un an de plus en ligne",quoi==="fin"); }, attend:function(){ return attente(h,e,o); }, ligne:function(g){ return h.aFaire.some(function(l){ return l.genre===g; }); },
   deplie:function(k,v){ x[k]=v; dessiner(); }, parti:function(){ setTimeout(function(){ if(!fini){ x.parti=true; dessiner(); } },400); }, mail:parMail,
   copier:async function(e,t){ try{ await navigator.clipboard.writeText(t); dire("Copié ✓"); x.parti=true; dessiner(); }catch(y){ er.textContent="La copie ne marche pas ici. Sélectionnez le texte à la main."; } },
   retirer:function(mot,raison){ geste({geste:"retirer",mot:mot,raison:raison},raison==="haine"&&h.copie?"Noté. Une copie fermée reste un an":"Le mot est retiré"); }, remettre:function(mot){ geste({geste:"remettre",mot:mot},"Le mot est sur la page"); }, laisser:function(mot,dit){ geste({geste:"laisser",mot:mot},dit); }, debloquer:function(){ geste({geste:"debloquer"},"Débloqué"); }, repondu:function(s){ geste({geste:"repondu",signalement:s},"Noté : réponse envoyée"); },
   fait:function(q,phrase){ noter(o,h.nom,phrase); geste({geste:"fait",quoi:q,oui:true},FAIT[q],1); },
   lien:async function(){ quoi="lien"; await geste({geste:"lien"},"Nouveau lien prêt. L'ancien ne marche plus"); }, prolonger:function(){ geste({geste:"prolonger"},"Un mois de plus"); }, regler:function(q,oui){ geste({geste:q,oui:oui},"C'est réglé"); }, partage:function(){ geste({geste:"partage"},"Le lien de ses proches est arrêté"); }, effacer:function(nom){ geste({geste:"effacer",tout:true,nom:nom},"Tout est effacé"); },
   avis:async function(e){ var b=e.currentTarget; b.disabled=true; gestes++; try{ await (o.demo?site(o,"DELETE","/api/avis/"+id):PFSITE.retirer({_site:{id:id},nom:h.nom},o)); noter(o,h.nom,"Avis de décès retiré du site"); var r=(await site(o,"GET",chemin(id))).hommage; dire((o.demo?"Exemple · ":"")+"L'avis n'est plus sur le site"); if(!r) return fermer(); h=r; F.va("menu"); }catch(y){ b.disabled=false; er.textContent=S(y.message)||"Pas noté. Réessayez."; } },
   corriger:function(){ (window.PFLOC||location).href=corriger(h.nom,"hommage"); }, heure:function(){ (window.PFLOC||location).href=corriger(h.nom,"corriger"); },
   suite:async function(e){ var b=e.currentTarget; b.disabled=true; try{ var p=(await site(o,"GET",chemin(id)+"?suite="+encodeURIComponent(h.suite))).hommage; h.mots=h.mots.concat(p.mots); h.suite=p.suite; dessiner(); }catch(y){ b.disabled=false; er.textContent=S(y.message); } }
  };
  document.addEventListener("keydown",clavier); document.body.append(w); (vu?titre:W.firstChild).focus({preventScroll:true}); if(h) dessiner();   // ouverte d'elle-même : sur son titre, une touche déjà partie ne fait rien
  (async function(){ try{ var n=gestes, r=(await site(o,"GET",chemin(id))).hommage; if(fini||n!==gestes) return; if(!r) throw new Error("Cet espace n'existe plus."); h=r; if(deMenu) return quoi==="menu"&&dessiner();
    /* depuis « À faire » : si l'appli connaît l'adresse, le mail s'ouvre tout prêt. Un clic de moins */
    var s=attendus(h), direct=!vu&&parLAppli()&&(quoi==="lien"||quoi==="fin"&&F.ligne("fin")?MAIL.test(S((await famille()).mail)):quoi==="repondre"&&s.length===1&&MAIL.test(s[0].contact)); if(fini) return; dessiner(); if(direct) parMail(); }
   catch(y){ if(!h) titre.textContent="Pas de réponse"; er.textContent=S(y.message); } })(); }

 /* la page de l'avis, sur ce défunt. Le nom voyage après le dièse, comme partout dans l'appli : il ne quitte pas le navigateur.
    quoi : « corriger », l'écran de l'heure et du lieu (lib/necro-corriger.js) ; « hommage », le menu déroulé sur l'espace hommage */
 function corriger(nom,quoi){ var q=new URLSearchParams(location.search); return "necro/"+(q.has("test")?"?test="+encodeURIComponent(q.get("test")):"")+"#defunt="+encodeURIComponent(nom)+(quoi?"&"+quoi+"=1":""); }

 /* ---------- l'avis vient de partir : son lien, tout de suite (28/12/2026) ----------
    Avant, il fallait y penser, puis cinq touchers ; oublié, rien ne le rappelait avant deux jours, souvent après les obsèques.
    L'avis est en ligne, son espace est ouvert, sa famille n'a ni lien ni code : la fenêtre s'ouvre d'elle-même, sur la page du défunt ou à l'accueil, là où l'appli nous ramène. Rien ne part tout seul : une personne envoie le lien, et dit le code de vive voix.
    Jamais par-dessus une autre fenêtre, ni devant quelqu'un qui écrit : ce sera à la page suivante. Fermée, elle ne revient pas ; la pastille dit alors « lien à envoyer ».
    Sur ordinateur, l'accueil pose de lui-même la main dans « Nom du défunt » : la case est vide et personne n'a encore rien touché, ce n'est pas quelqu'un qui écrit (TOUCHEE : cette page-ci. Le navigateur, lui, compte aussi la page d'avant). */
 var donne=function(h){ return !!(h.visite||h.donne||(h.fait||{}).lien); }, aDonner=function(h){ return !!h.ouvert&&!donne(h); };   // ouvert : en ligne, ni fermé ni refusé
 var TOUCHEE=false; if(typeof document!=="undefined"&&document.addEventListener) ["pointerdown","keydown"].forEach(function(t){ document.addEventListener(t,function(){ TOUCHEE=true; },true); });
 var libre=function(){ var a=document.activeElement; return !(a&&a.matches&&a.matches("input,textarea,select,[contenteditable]")&&(a.value||TOUCHEE))&&![].some.call(document.querySelectorAll("dialog[open],[role=dialog],[aria-modal=true]"),function(w){ return w.getClientRects().length; }); };
 var partis=function(o){ return (window.PFSITE&&PFSITE.neufs?PFSITE.neufs():[]).filter(function(m){ return !!m.demo===!!o.demo; }); }, estLui=function(o,m,id,nom){ return m.id===id||!!o.demo&&cle(m.nom)===cle(nom); };   // les exemples à part : jamais un faux lien à côté d'un vrai nom · par son numéro : jamais le lien d'un homonyme
 function offrir(o,id,h,e,apres){ var m=partis(o).find(function(m){ return estLui(o,m,id,h.nom); }), vu=function(){ PFSITE.neufs(null,m.id); }; if(!m) return; if(donne(h)) vu(); else if(aDonner(h)&&libre()) fenetre(o,id,"lien",apres,h,e,vu); }

 /* ---------- les lignes ---------- */
 function monter(o){
  var box=o.box; if(dort(o)||est(o.qui,"fleurs")) return {charger:function(){}};
  if(box.pfhom){ box.pfhom.charger(); return box.pfhom; }   // l'accueil se relit tout seul : le même appel suffit
  style(); var ici=[], dit=null;
  function ligne(l){ return el("div",{"data-k":l.k,"data-def":l.nom,"data-lim":l.lim,"data-haut":l.haut,"data-garde":l.garde,"data-alerte":l.genre==="danger"||l.genre==="horaire"||l.alerte},el("i",null,l.ico),el("div",null,el("b",null,l.titre),el("span",null,l.sous)),
   el("div.ac",null,el("a.pr",{href:l.vers||"#",role:l.vers?null:"button",onclick:l.vers?null:function(e){ e.preventDefault(); if(l.genre==="parti") charger(true); else fenetre(o,l.id,l.genre,charger); }},l.bouton))); }
  /* un avis envoyé d'ici qui n'a pas paru : refusé par le site, ou en panne depuis plus d'un quart d'heure. Avant, l'appli réessaie sans déranger personne */
  function restes(L){ return L.filter(function(e){ return e.refus||Date.now()-e.quand>9e5; }).map(function(e){ var c=e.refus&&!e.retrait; return {k:"hom:parti:"+e.id,genre:"parti",id:e.id,nom:e.nom,ico:"⚠️",haut:true,garde:true,lim:limite({genre:"signale"}),
   titre:(e.retrait?"L'avis est encore sur le site":"L'avis n'est pas sur le site")+" : "+e.nom,sous:e.dit||"Le site ne répond pas. L'appli réessaiera toute seule.",bouton:c?"Corriger l'avis":"Réessayer",vers:c?corriger(e.nom):""}; }); }
  async function charger(vite){
   ici=o.demo?[]:restes(await PFSITE.reprendre(Object.assign({},o,{vite:vite===true})));
   try{ dit=await site(o,"GET","/api/hommages"); suit(dit,o,dessiner); }catch(y){ console.warn("espace hommage",y); }   // le site est en panne : ce qu'on savait reste affiché, et les autres lignes de l'accueil aussi
   dessiner(); for(var m of dit?partis(o):[]){ var e=(dit.espaces||[]).find(function(e){ return e.ouvert&&!!e.essai===!!o.test&&estLui(o,m,e.id,e.nom); }); if(!e) continue;
    try{ var h=(await site(o,"GET",chemin(e.id))).hommage; if(h) offrir(o,e.id,h,e,charger); }catch(y){ console.warn("espace hommage",y); } } }
  function dessiner(){ box.replaceChildren.apply(box,ici.concat(dit?calculer(dit,o):[]).map(ligne)); }
  box.pfhom={charger:charger}; charger(); return box.pfhom; }

 /* ---------- la pastille sur la page du défunt ---------- */
 var P=null;   // une seule, celle de la personne affichée
 function dossier(o){
  var de=(S(o.id)||cle(o.nom))+"|"+S(o.qui), id=o.id, h=null, e=null, part=null; if(P&&P.de===de&&P.box===o.box){ P.poser(); return P; }   // la page se redessine souvent : une seule demande au site par personne
  if(P){ P.bouton.remove(); P=null; } if(dort(o)||de.charAt(0)==="|"||est(o.qui,"fleurs")) return {charger:function(){}}; style();
  var b=el("button.pfhomP",{type:"button","aria-haspopup":"dialog",onclick:function(){ if(h) fenetre(o,id,"menu",charger,h,e); else (window.PFLOC||location).href=corriger(o.nom); }}), moi=P={de:de,box:o.box,bouton:b,charger:charger,poser:poser};
  /* dans la rangée de « 📎 Scans » ; sinon, la même rangée juste sous les tuiles */
  function poser(){ if(!(h||part)||P!==moi) return b.remove(); var s=document.getElementById("pfsdBar"), tuiles=document.getElementById("dG6"), ou=o.box||s||document.querySelector(".pfhomR"); if(b.isConnected&&(!s||o.box||s.contains(b))) return;
   if(!ou&&tuiles){ ou=el("div.pfhomR.no-pf"); tuiles.after(ou); } if(ou) ou.append(b); }
  function redire(){ if(P===moi&&(h||part)){ dessiner(); poser(); } }
  function dessiner(){ var a=h?attente(h,e,o):part.refus, n=!h?(a?"à corriger":"en route"):a?COURT[a.genre]:!h.enLigne?"plus en ligne":h.seul?"":h.ferme?"fermé":aDonner(h)?COURT.lien:combien(h);
   b.disabled=!h&&!a; b.replaceChildren(h&&!h.seul?"🕊️ Son espace hommage":"🪧 Son avis sur le site"); if(n) b.append(" ",el("span.n"+(a?"":".doux"),null,n)); }
  async function charger(){ var r=null, mien=function(L){ return L.find(function(e){ return !e.retrait&&(e.id===id||cle(e.nom)===cle(o.nom)); })||null; };
   /* on arrive ici deux secondes après l'envoi : si l'avis n'est pas fini de partir, cette page prend la suite et le dit */
   if(!o.demo&&!h&&(part=mien(await PFSITE.file(o)))&&P===moi){ dessiner(); poser(); part=mien(await PFSITE.reprendre(o)); }
   try{ if(!id){ var tous=await site(o,"GET","/api/hommages"); e=trouver(tous,o); id=(e||{}).id; suit(tous,o,redire); } r=id?(await site(o,"GET",chemin(id))).hommage:null; }catch(y){ console.warn("espace hommage",y); r=h; }
   if(P!==moi) return;   // on est passé à quelqu'un d'autre pendant que le site répondait : jamais la pastille d'une personne sur la page d'une autre
   h=r; if(h||part) dessiner(); poser(); if(h) offrir(o,id,h,e,charger); if(!h&&part&&!part.refus) setTimeout(function(){ if(P===moi) charger(); },65e3); }   // pas d'avis sur le site : aucune pastille
  charger(); return moi; }

 /* ---------- les obsèques, étape par étape (26/12/2026) ----------
    Personne ne les tape une seconde fois. L'accueil relit déjà l'Info de dossier toutes les 3 minutes, et la page du défunt l'a sous la main : ils donnent ce qu'ils viennent de lire (PFHOM.infos), rien de plus n'est demandé à Microsoft.
    Un dossier a changé, depuis n'importe quelle page et n'importe quel poste : ses étapes partent vers l'espace de cette famille, sans un mot, sans fenêtre Microsoft. Rien n'a bougé : rien ne part.
    Le site garde le dossier le plus récent (Modified, l'heure de SharePoint) : un poste resté sur l'ancienne heure ne la remet pas.
    Les noms et l'ordre des étapes : ceux du récapitulatif (rLignes, dans info-dossier). Une étape dont on ne sait rien n'existe pas. */
 var CHAMBRES={Behren:"Chambre funéraire de Behren-lès-Forbach",Forbach:"Chambre funéraire de Forbach",Habsterdick:"Chambre funéraire d'Habsterdick"};
 var CREMATORIUMS={Sarrebruck:"Krematorium Saarbrücken, Am Hauptfriedhof 21, 66117 Saarbrücken (entrée par la Metzer Straße)","Saint-Avold":"Crématorium de Saint-Avold, rue des Généraux Altmayer, 57500 Saint-Avold"};   // CREMA_ADR, dans info-dossier
 var lHeure=function(t){ var m=/^(\d{1,2})[h:.]?(\d{2})?$/.exec(S(t).toLowerCase().replace(/\s/g,"")); return m&&+m[1]<24&&+(m[2]||0)<60?("0"+m[1]).slice(-2)+":"+(m[2]||"00"):""; };   // « 15h00 », « 9 h » ; « le matin » : pas d'heure, comme dans le récapitulatif
 /* « 22/12/2026 », « 22/12 », « 2026-12-22 » ; « mercredi 23 décembre » là où lib/date-mots.js est chargé. Le reste : pas comprise, jamais devinée.
    Sans année : la plus proche du jour où le dossier a été enregistré (vers). « 28/12 », relu le 2 janvier, reste en décembre dernier */
 var leJour=function(t,vers){ t=S(t); var x=/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{4}|\d\d))?$/.exec(t), n=new Date(Date.parse(vers)||Date.now()), a=n.getFullYear(), le=function(an){ return new Date(an,x[2]-1,+x[1]); };
  var q=x?x[3]?le(+x[3]+(x[3].length<3?2000:0)):[a-1,a,a+1].map(le).sort(function(b,c){ return Math.abs(b-n)-Math.abs(c-n); })[0]:/^\d{4}-\d\d-\d\d/.test(t)?new Date(t.length>10?t:t+"T12:00:00"):window.PFDATE&&PFDATE.jour(t);
  return q&&!isNaN(q)&&(!x||q.getDate()===+x[1]&&q.getMonth()===x[2]-1)?q.toLocaleDateString("sv-SE"):""; };
 var deLa=function(v){ return (/^[aeiouàâéèêîôœ]/i.test(v)?"d'":"de ")+v; };   // « Cimetière d'Etzling »
 /* « Lieu de mise en bière : … », rangé dans Notes par info-dossier (notesPack), une étiquette après l'autre. N'importe laquelle termine la précédente : « Après la crémation », arrivée plus tard, restait collée au lieu, et sa famille aurait pu la lire (29/12) */
 var NOTES=/\r?\n| · (?=[^·:\r\n]{2,60} : )/;
 function dansNotes(f,quoi){ var l=String(f.Notes||"").split(NOTES).map(S).find(function(x){ return x.indexOf(quoi+" : ")===0; }); return l?S(l.slice(quoi.length+3)):""; }
 /* 🔒 Un lieu pris dans les notes s'arrête à la première coupure : ce que l'équipe écrit à côté, pour elle, n'en est pas un */
 function lieuNote(f,quoi){ return S(dansNotes(f,quoi).split(/ · |[(;]| : | - /)[0]); }
 /* 🔒 Ni un numéro de chambre, ni un étage, ni un service : on lirait où quelqu'un était soigné, et de quoi. « Hôpital de Forbach, 2e étage, chambre 214 » part « Hôpital de Forbach » ; « Chambre 214 » part sans lieu. Une chambre funéraire ou mortuaire se dit : on y vient (29/12/2026) */
 /*= Ce bloc est le même, au signe près, sur le site (hommage/obseques.mjs) et dans l'appli (hommages.js) : un essai les compare.
 SOIN : jamais, où que ce soit. SANTE : un lieu de soins ; là, DEDANS s'en va aussi, et un numéro tout seul. LIENS : ce qui pend après une coupure, « au », « dans le », « 2e ». Tout se compare sans accent ni majuscule, un signe pour un signe */
 const SOIN = /\bchambres?(?![a-z])(?![\s-]*(?:funeraires?|mortuaires?|froides?|ardentes?)\b)|\bch\.? ?(?:n[°o]?\.? ?)?\d|\bchb\b|\b(?:zimmer|bett) ?(?:nr?[°o]?\.? ?)?\d|\blits?\b|\bsoins?\b|\bpalliati|\burgences?\b|\breanimation|\bchirurgi|\bmaternite\b|\bdialyse\b|\bhospitalisation\b|\balzheimer\b|\bcantou\b|\b(?:long|moyen) sejour\b|\b(?:usld|uhcd|ssr|smr|uvp)\b|\b(?:geriatr|psychiatr|pediatr|neonat|orthoped|hepat|gastro-?ent|neurochir)|[\w-]*(?:cardio|onco|neuro|pneumo|nephro|uro|gyneco|hemato|rhumato|dermato|traumato|infectio|geronto|cancero|radio)log|\w+therapi/;
 const SANTE = /\bhop(?:ita|\b)|\bhosp(?:ita|\b)|\bclini|\bc\. ?h\b|\b(?:ch|chu|chru|chr|chic|chs|ehpad|ephad|mapad|mdr|usld)\b|\bmaison de (?:retraite|sante|repos|convalescence)\b|\bresidence\b|\bklini|\bkrankenhaus\b|\b(?:pflege|alten|senioren)heim\b/;
 const DEDANS = new RegExp(SOIN.source + /|(?:\b(?:\d+ ?(?:ers?|eres?|e|emes?|nde?)?|premier|second|dernier|\w+ieme)\.? )?\betages?\b|\bet(?:\. ?|g\b)\d?|\bniv(?:eaux?\b|\.)|\brez[ -]de[ -]chaussee\b|\brdc\b|\bsous[ -]sols?\b|\bserv(?:ices?\b|\.)|\bunites?\b|\bpoles?\b|\bsecteurs?\b|\bailes?\b|\bpavillons?\b|\bbat(?:iments?\b|\.)|\bblocs?\b|\bdepartements?\b|\bmedecine\b|\b(?:rea|usi[cnp]?|usp|sau|orl|psy|chir|ortho|cardio|onco|neuro|pneumo|nephro|uro|gyneco|hemato|rhumato|dermato|traumato|gastro|geronto|radio|imagerie)\b|\bstock\b|\b(?:stations?|salles?|box|portes?|couloirs?|haus|gebaude|ebene|studios?|logements?|appartements?|appts?|apts?)\.? ?(?:n[°o]?\.? ?)?\d|[\w-]*ologi(?:e|que)s?\b|^(?:n[°o]?\.? ?|[a-z][ -]?)?\d{1,4}(?:-\d+)? ?(?:[a-z]|bis|ter|ers?|eres?|emes?|nde?)?$/.source);
 const LIENS = /(?:(?:^|[\s\-–—:.,'’"«]+)(?:au|aux|à|en|dans|du|de|des|le|la|les|l|d|et|sein|sa|son|ses|salle|centre|institut|cabinet|espace|n[°ºo]?|\d+ ?(?:ers?|[eè]res?|e|[eè]mes?|nde?)?))*[\s\-–—:.,'’"«]*$/i, VOIE = /(^|[,;(] ?)(\d+ ?(?:bis|ter|quater|[a-z])?) ?, ?(?=(?:rue|ruelle|avenue|av|boulevard|bd|place|pl|chemin|ch(?=\.? [a-zà-ÿ]{2})|route|rte|impasse|imp|all[eé]e|square|quai|cours|passage|sentier|faubourg)\b)/gi;
 function sansChambre(lieu) {
   const nu = s => s.replace(/[^ -~]/g, c => c.normalize("NFKD")[0]).toLowerCase(), l = lieu.normalize("NFC"), tout = nu(l); let coupe = false; if (!SOIN.test(tout) && !SANTE.test(tout)) return lieu;
   const L = l.replace(VOIE, "$1$2 ").split(/ *[,;·•|()\/] *| +[-–—:] +/).map(x => { const y = nu(x), i = y.search(DEDANS), ou = i < 0 && SANTE.test(y) ? y.search(/ (?:[a-z][ -]?)?\d{1,4} ?[a-z]?$/) : i; if (ou < 0) return x.trim(); coupe = true; return x.slice(0, ou).replace(LIENS, "").trim(); }).filter(Boolean);
   return coupe ? L.join(", ").replace(/^./, c => c.toUpperCase()) : lieu;
 }
 /*=*/
 /* 🔒 Jamais l'adresse de quelqu'un. Un lieu ouvert à tous part ; « Domicile », une rue, un nom : l'étape part sans lieu, sa famille le connaît. Une cérémonie : le site montre alors le lieu que dit l'avis */
 var ouvert=function(l){ l=sansChambre(l); return /^(?:le |la |les |l['’])?(?:chambre (?:fun[ée]raire|mortuaire|froide|ardente)|fun[ée]rarium|morgue|h[ôo]pital|chu\b|chr\b|clinique|[ée]glise|chapelle|temple|mosqu[ée]e|synagogue|cath[ée]drale|basilique|abbaye|abbatiale|oratoire|cr[ée]matorium|cimeti[èe]re|salle |centre |maison (?:de retraite|fun[ée]raire)|ehpad\b|chic\b)/i.test(l)?l:""; };
 /* 29/12/2026 : après une crémation, le lieu où se recueillir, comme la sépulture après une inhumation (avis de PF - Réglementation du 29/12).
    Seulement UNE FOIS L'OPÉRATION FAITE : la ligne de l'urne au Planning (columbarium, dispersion, tombe, scellement) est « Fait ». Un lieu prévu ne part jamais, et « Fait » décoché le retire.
    Part « Columbarium du cimetière de … », « Jardin du souvenir de … » ou « Cimetière de … » : une commune connue de l'appli (lib/cimetieres.js), rien d'autre. Ni jour, ni emplacement. Une dispersion : seulement si « jardin du souvenir » est écrit. Un carré, un lieu de culte, un terrain privé, un pays étranger, un doute : rien.
    ÉTEINT (PFHOM.CENDRES) jusqu'au oui de l'agence. */
 var PLAN=null, URNE=/^(Inhumation d'urne|Columbarium|Dispersion|Scellement sur monument)$/, SANS=/carr[ée]|confession|[ée]glise|chapelle|temple|mosqu|synagogue|pleine nature|for[êe]t|priv[ée]|domicile/i;
 function sesLignes(f,quoi){ var k=sonNom(f.Title), n=/SUPPRIMER/i.test(f.Title||""); return (PLAN||[]).filter(function(p){ var x=p.fields; return quoi.test(x.TypeInter)&&sonNom(x.Title)===k&&/SUPPRIMER/i.test(x.Title)===n&&!(+x.DossierID&&+f.DossierID&&+x.DossierID!==+f.DossierID); }); }
 function cendres(f){ if(!PFHOM.CENDRES||!window.PFCIM) return ""; var note=dansNotes(f,"Après la crémation"), L=sesLignes(f,URNE).filter(function(p){ return p.fields.Statut==="Fait"; }), D={};
  L.forEach(function(p){ var x=p.fields, tout=[x.Lieu,x.Emplacement,x.Remarques,note].join(" "), c=PFCIM.commune(S(x.Lieu).replace(/^(?:columbarium|jardin du souvenir)\s+(?:du\s+cimeti[èe]re\s+)?(?:de\s+|d['’]\s*)?/i,"")), ou=PFCIM.liste.indexOf(c)>=0&&!SANS.test(tout)?deLa(c):"";
   D[!ou||x.TypeInter==="Dispersion"&&!/jardin du souvenir/i.test(tout)?"":(x.TypeInter==="Columbarium"?"Columbarium du cimetière ":x.TypeInter==="Dispersion"?"Jardin du souvenir ":"Cimetière ")+ou]=1; });
  D=Object.keys(D); return D.length===1?D[0]:""; }   // deux lieux différents : un doute, donc rien
 /* 29/12/2026 : le départ pour le crématorium, quand la famille y vient (avis de PF - Réglementation du 29/12). lib/crema-trajet.js sait déjà le jour, l'heure et l'endroit : la même règle que le Planning et les fiches.
    Seulement si le dossier dit « famille présente : Oui » (vide n'est pas oui), et une heure notée, pas « à confirmer ». Le « Oui » s'en va : l'étape aussi. Le Planning et le dossier se contredisent : rien.
    La crémation est reportée, sans nouveau jour : l'étape part sans date, sa famille lit que c'est en attente et l'ancienne heure s'en va (le site ne la garde que si elle y était déjà).
    L'endroit : une de nos chambres funéraires, ou le lieu public de la cérémonie ; sinon il part vide, et le site écrit « Lieu convenu avec l'agence ». ÉTEINT (PFHOM.DEPART) jusqu'au oui de l'agence. */
 var PART=/^(Crémation|Transfert|Autre)$/;
 function chambreDe(l){ var ch=(/^chambre fun[ée]raire (?:de )?(behren|pax|forbach$|d'habsterdick)/i.exec(l)||[])[1]; return ch?CHAMBRES[/^b/i.test(ch)?"Behren":/^d/i.test(ch)?"Habsterdick":"Forbach"]:""; }
 function depart(f){ if(!PFHOM.DEPART||!(window.PFCREMA&&PFCREMA.trajet)||/cr[ée]mation|d[ée]part/i.test(dansNotes(f,"À confirmer"))) return null;
  var P=sesLignes(f,/./).map(function(p){ return p.fields; }), tout=P.filter(function(x){ return x.TypeInter==="Crémation"; }), C=tout.filter(function(x){ return x.Statut!=="Annulé"; }), t=PFCREMA.ligneT(P), j=leJour(f.CremaLe,f.Modified), l=C[0]||{Lieu:f.Crema,Quand:"",Remarques:""};
  if(!j){ var R=PFCREMA.trajet({ligne:{Lieu:f.Crema},info:f,plan:[]}); return !S(f.CremaLe)&&R.sar&&R.mode==="T"&&R.fam==="Oui"?{date:"",heure:"",lieu:R.cer?"":chambreDe(R.depuis)}:null; }
  if(C.length>1||tout.length&&!C.length||[t,l].some(function(x){ return x&&x.DateAConfirmer===true; })||l.Quand&&new Date(l.Quand).toLocaleDateString("sv-SE")!==j) return null;
  var T=PFCREMA.trajet({ligne:l,info:f,plan:P}), h=lHeure(T.h), d=T.autre?T.jour.toLocaleDateString("sv-SE"):j;
  if(T.mode!=="T"||T.fam!=="Oui"||!h||d>j) return null;
  return {date:d,heure:h,lieu:chambreDe(T.depuis)||!T.depuis&&T.cer&&!T.autre&&ouvert(S(f.CeremonieLieu))||""}; }
 /* l'urne : sa famille a-t-elle choisi ? Le site change sa phrase, il ne reçoit pas le choix. ÉTEINT (PFHOM.URNE) */
 function choisie(f){ return !!PFHOM.URNE&&/^(Dans une tombe|Columbarium|Scellée sur un monument|Dispersion)/.test(dansNotes(f,"Après la crémation")); }
 /* le dossier et ses lignes du Planning : le plus récent dit si quelque chose a bougé */
 function change(f){ var t=Date.parse(f.Modified)||0; if(S(f.Obseques)==="Crémation") (PFHOM.CENDRES?sesLignes(f,URNE):[]).concat(PFHOM.DEPART?sesLignes(f,PART):[]).forEach(function(p){ t=Math.max(t,Date.parse(p.lastModifiedDateTime||p.fields.Modified)||0); }); return t; }
 function deroule(f){
  var L=[], doute=false, T=function(k){ return S(f[k]); }, J=function(k){ var t=T(k), j=leJour(t,f.Modified); if(t&&!j) doute=true; return j; };
  var met=function(quoi,lieu,date,heure,adresse,suite){ if(lieu||date) L.push({quoi:quoi,lieu:lieu.replace(/ · /g,", "),adresse:adresse||"",date:date,heure:date?heure||"":"",suite:!!suite}); };
  var repos=T("Repos"), chez=CHAMBRES[repos]||repos, meb=J("MEBDate"), la=lieuNote(f,"Lieu de mise en bière")||chez, arrive=T("PresenceFamille")==="Oui"&&lHeure(T("FamilleArrive")), oui=T("Ceremonie")==="Oui", cer=oui?J("CeremonieLe"):"", type=T("Obseques");
  if(/^chambre funéraire/i.test(chez)) met("repos",ouvert(chez),"");   // on y vient. La morgue d'un hôpital, non : elle n'est pas une étape
  if(meb) met("biere",ouvert(la),meb,lHeure(T("MEBHeure"))); if(meb&&arrive) met("presentation",ouvert(lieuNote(f,"Lieu de présentation")||la),meb,arrive);
  if(oui) met("ceremonie",ouvert(T("CeremonieLieu")),cer,lHeure(T("CeremonieA")));
  if(type==="Crémation"){ var c=T("Crema"), cj=J("CremaLe"), ch=lHeure(T("CremaA")), ou=c&&"Crématorium "+deLa(c), m=ch?+ch.slice(0,2)*60+ +ch.slice(3)-(window.PFRECAP&&PFRECAP.AVANT||40):-1;
   if(cj&&m>=0&&!/^non/i.test(dansNotes(f,"Recueil de la famille"))) met("arrivee",ou,cj,lHeure(Math.floor(m/60)+"h"+("0"+m%60).slice(-2)),CREMATORIUMS[c]); met("cremation",ou,cj,ch,CREMATORIUMS[c]); if(L.length&&L[L.length-1].quoi==="cremation"&&choisie(f)) L[L.length-1].urne=true;
   var dp=depart(f); if(dp) L.push({quoi:"depart",presente:true,lieu:dp.lieu.replace(/ · /g,", "),adresse:"",date:dp.date,heure:dp.heure,suite:false}); if(L.length&&cendres(f)) met("sepulture",cendres(f),""); }
  if(type==="Inhumation"){ var v=T("Cimetiere"), ij=J("InhumLe"), ih=lHeure(T("InhumA")), cim=!v||/cimeti[èe]re/i.test(v)?v:"Cimetière "+deLa(v), e=T("Emplacement")||lieuNote(f,"Emplacement"); met("inhumation",cim,ij,ih,"",ij&&!ih&&ij===cer); if(cim&&e) met("sepulture",cim+" – emplacement "+e,""); }
  if(type==="Crémation"&&((PFHOM.CENDRES||PFHOM.DEPART)&&!PLAN||PFHOM.DEPART&&!(window.PFCREMA&&PFCREMA.trajet))) return null;   // le Planning n'est pas encore lu, ou la règle du trajet manque sur cette page : on ne sait ni si l'urne est posée, ni quand il part. On attend, plutôt que d'effacer
  return doute?null:L; }   // une date qu'on ne comprend pas ici : dans le doute, rien ne part, et sa famille garde ce qu'elle lisait

 /* INFOS : les dossiers qu'on vient de lire, par nom · SITE : la dernière réponse du site, et qui la montre. Les deux arrivent dans n'importe quel ordre */
 var INFOS=null, SITE=null, OCCUPE=false, sonNom=function(t){ return cle(S(t).replace(/^(?:⚠️\s*)?SUPPRIMER\s*-?\s*TEST\s*[–-]?\s*/i,"").replace(/\s+n[ée]e?\s.*$/i,"")); };
 /* le dossier de cette personne, et aucun doute : deux du même nom que rien ne distingue, et rien ne part */
 function leDossier(e,o){ var N={}, L=(INFOS&&!!e.essai===!!o.test&&INFOS[sonNom(e.nom)+(o.test?"|essai":"")]||[]).filter(function(f){ var j=leJour(f.Deces,f.Modified); return !(e.deces&&j&&j!==e.deces); });
  L.forEach(function(f){ N[+f.DossierID||0]=1; }); return Object.keys(N).length===1?L.sort(function(a,b){ return Date.parse(b.Modified)-Date.parse(a.Modified); })[0]:null; }
 function suit(r,o,redire){ SITE={r:r,o:o,redire:redire}; accorder(); }
 function infos(liste){ INFOS=Object.create(null);
  (liste||[]).forEach(function(x){ var f=x&&x.fields||x, n=f&&S(f.Title), k=n&&sonNom(n)+(/SUPPRIMER/i.test(n)?"|essai":""); if(k) (INFOS[k]=INFOS[k]||[]).push(f); }); if(SITE) SITE.redire(); accorder(); }
 function plan(liste){ PLAN=(liste||[]).filter(function(p){ return p&&p.fields; }); accorder(); }
 /* un seul envoi à la fois, et seulement un dossier plus récent que celui du site (e.du). e.seul : sa famille n'a pas d'espace, rien ne part. Le site oublie de lui-même des obsèques passées depuis une semaine */
 async function accorder(){
  var D=SITE; if(!D||!INFOS||OCCUPE||D.o.demo) return; OCCUPE=true;
  try{ for(var e of D.r.espaces||[]){ var f=e.seul||e.du===undefined?null:leDossier(e,D.o), du=f?change(f):0, L=du>(Date.parse(e.du)||0)&&deroule(f); if(!L||!L.length) continue;
     await PFSITE.appel("POST",chemin(e.id),{geste:"deroule",etapes:L,du:new Date(du).toISOString()},D.o.muet?Object.assign({},D.o,{jeton:D.o.muet}):D.o); e.du=new Date(du).toISOString(); e.change=""; } }
  catch(y){ console.warn("espace hommage",y); }   // le site est en panne : ce sera au prochain passage
  OCCUPE=false; }

 /* ---------- l'avis en ligne dit-il encore la bonne heure ? ----------
    Le dossier change, l'avis non : des gens viendraient pour rien. Tous les avis en ligne, avec ou sans espace. Le site redit ce que l'avis annonce, l'appli compare avec le dossier qu'elle vient de lire : rien de plus ne part.
    Les deux se lisent, parce que l'erreur est parfois dans le dossier. Au moindre doute, rien : une fausse alerte par jour, et plus personne ne les lit. L'avis est renvoyé, ou l'heure revient : la ligne s'en va toute seule.
    e.change (28/12/2026) : avec un espace, le site se souvient de ce que le dossier disait avant, et la page de l'avis dit déjà à tout le monde que l'heure change. Le dossier d'aujourd'hui n'y suffit pas toujours : une date effacée, un homonyme. La ligne vient quand même, l'équipe n'apprend jamais cela d'une famille. Le dossier en main est plus récent que celui du site : il part à l'instant (accorder), et le site répondra mieux au passage suivant. */
 var CHANGE={heure:"une autre heure",date:"un autre jour",report:"pas encore connue",autre:"n'a plus lieu"}, TERRE=/^(ent|pri)$/;
 /* « Église Exemple, dans l'intimité », écrit au dossier : l'avis, lui, invite encore tout le monde. L'équipe seule le lit (PF - Réglementation, 29/12/2026). Une inhumation ou un recueillement dans l'intimité, après une cérémonie pour tous : rien à corriger */
 var enPrive=function(l){ return /intimit/i.test(l)&&!/inhum|cr[ée]m|b[ée]n[ée]|bi[èe]re|recueil/i.test(l); };
 var enClair=function(j,h){ return [j&&new Date(j+"T12:00:00Z").toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",timeZone:"Europe/Paris"}).replace(/ 1 /," 1er "),h&&+h.slice(0,2)+" h"+(h.slice(3)==="00"?"":" "+h.slice(3))].filter(Boolean).join(" à "); };
 function heure(e,o){
  var a=e&&e.ceremonie, f=a&&leDossier(e,o||{}), T=function(k){ return f?S(f[k]):""; }, dit=""; if(!a||!f&&!e.change) return null;
  /* le rendez-vous de l'avis, dans le dossier : la cérémonie ; au cimetière, l'inhumation ; au crématorium, le jour de la crémation (l'heure de l'avis est celle où l'on se retrouve) */
  var laTerre=TERRE.test(a.type)&&T("InhumLe")&&leJour(T("InhumLe"),f.Modified)===a.date&&lHeure(T("InhumA"))===a.heure;   // l'avis invite au cimetière, à cette heure-là : la cérémonie d'avant peut en avoir une autre
  var K=T("Ceremonie")==="Oui"&&!laTerre?"Ceremonie":TERRE.test(a.type)?"Inhum":/cr[ée]mat/i.test(a.lieu)?"Crema":"", brut=K&&T(K+"Le"), j=brut&&leJour(brut,f.Modified), h=K&&K!=="Crema"?lHeure(T(K+"A")):"", autre=j&&j!==a.date;
  if(!K) dit=T("Ceremonie")==="Non"&&a.type==="rel"?"plus de cérémonie":""; else if(!brut) dit=f&&dansNotes(f,"À confirmer").indexOf({Ceremonie:"cérémonie",Inhum:"inhumation",Crema:"crémation"}[K])>=0?"pas encore connue":"";
  else if(K==="Ceremonie"&&!TERRE.test(a.type)&&enPrive(T("CeremonieLieu"))) dit="dans l'intimité";
  else if(autre||j&&h&&a.heure&&h!==a.heure) dit=enClair(autre?j:"",h);
  var vu=!dit&&e.change&&INFOS&&!(f&&Date.parse(f.Modified)>(Date.parse(e.du)||0)); if(vu) dit=e.change==="heure"&&f&&!h?CHANGE.report:CHANGE[e.change]||"";
  if(!dit||!vu&&a.date<auJour(0)&&!(j>=auJour(0))) return null;   // passée
  return {id:e.id,genre:"horaire",pour:"conseil",ico:"🕐",depuis:f?f.Modified:e.du,terme:dit,nom:e.nom,titre:"Heure à corriger : "+e.nom,sous:"En ligne"+(e.facebook?" et sur Facebook":"")+" : "+enClair(j===a.date?"":a.date,a.heure)+". Dans le dossier : "+dit,essai:!!e.essai}; }

 /* ---------- ?demo : des exemples inventés, et un faux site qui obéit ----------
    Les défunts d'exemple de l'appli, qui ont tous leur espace. Pour un autre : l'avis seul, à son nom, comme sur le site tant que sa famille n'a rien demandé. */
 var FAUX=null, ENVOYES={}, dans=function(n){ return new Date(Date.now()+n*864e5).toISOString(); }, auJour=function(n){ return new Date(dans(n)).toLocaleDateString("sv-SE",{timeZone:"Europe/Paris"}); };   // « 2027-01-24 », le jour d'ici
 function espace(id,nom,plus){
  var mot=function(n,prenom,qui,texte,y){ return Object.assign({id:n,date:dans(-2),prive:false,papier:false,seul:!texte,prenom:prenom,lien:qui,texte:texte,merci:"",etat:"paru",visibilite:"tous",motif:"",par:"",raison:""},y); };
  return Object.assign({id:id,nom:nom,ouvert:true,enLigne:true,ferme:"",essai:false,depot:true,fin:auJour(24),terme:auJour(359),encore:true,efface:null,donne:dans(-1),lecture:false,avant:false,prives:false,bloque:false,visite:dans(-1),papier:null,remercie:null,merci:"",lecteur:"",adresse:"#exemple",livre:"#exemple",
   partage:false,objet:"Les horaires des obsèques",sms:"Votre espace famille est ouvert. Nous vous disons le code de vive voix. https://exemple.test/famille/"+id,
   message:"Bonjour,\n\nVoici votre espace pour "+nom+" : les obsèques heure par heure, les mots de vos proches, votre livre.\nhttps://exemple.test/famille/"+id+"\n\nLes mots sont visibles par tous. Vous pouvez y répondre, remercier, en retirer un, ou fermer la page à tout moment. Ce lien est personnel, gardez ce message. Pour tout lire, il vous faut aussi un code : nous vous le donnons de vive voix.\n\nPrenez soin de vous.\n\nPompes Funèbres BURKHARD",
   messageFin:"Bonjour,\n\nL'avis de décès et les mots laissés pour "+nom+" restent en ligne jusqu'au "+an(auJour(359))+".\n\nSur votre page, vous pouvez garder votre livre, ou demander une année de plus :\nhttps://exemple.test/famille/"+id+"\n\nSans demande de votre part, les mots s'effacent un mois après. Votre code est perdu ? Dites-le-nous, vous en aurez un autre.\n\nPrenez soin de vous.\n\nPompes Funèbres BURKHARD",
   mots:[mot("m1","Marthe","une amie","Tu gardais toujours la dernière part de tarte pour celui qui arrivait en retard."),mot("m2","Odette","","",{prive:true,seul:false}),mot("m3","Karim","son facteur","Vingt ans de tournée, et toujours un mot gentil à la boîte aux lettres.")],suite:null,signalements:[],aFaire:[],
   raisons:{blesse:"il blesse ou insulte quelqu'un",prive:"il donne une information privée",haine:"il menace, ou appelle à la haine ou à la violence",nom:"il est signé du nom de quelqu'un d'autre",pub:"il fait de la publicité ou demande de l'argent",famille:"sa famille nous l'a demandé"}},plus); }
 function exemples(){
  var f=function(e,genre,ico,titre,sous,plus){ e.aFaire.push(Object.assign({id:e.id,genre:genre,pour:"conseil",ico:ico,depuis:dans(-1),nom:e.nom,titre:titre+" : "+e.nom,sous:sous,essai:false},plus)); return e; };
  var a=f(espace("exemple1","Paul MODÈLE",{signalements:[{id:"K7Q2MA",mot:"m4",date:dans(-1),motif:"blesse",dit:"Il blesse ou insulte quelqu'un",explication:"Ce n'est pas vrai.",nom:"Camille DÉMO",contact:"camille@exemple.test",leMot:{prenom:"Roger",lien:"un voisin",texte:"Il me devait encore cent euros, celui-là."},aLire:true,visible:false,suite:"",par:"",tranche:false,repondu:null,reponse:""}]}),
   "signale","⚠️","Mot signalé","Déjà caché. À lire aujourd'hui",{signalement:"K7Q2MA",mot:"m4"});
  a.mots.unshift({id:"m4",date:dans(-2),prive:false,papier:false,seul:false,prenom:"Roger",lien:"un voisin",texte:"Il me devait encore cent euros, celui-là.",merci:"",etat:"signale",visibilite:"tous",motif:"visiteur",par:"",raison:""});
  var b=f(espace("exemple2","Lucie EXEMPLE",{papier:dans(-1),remercie:dans(-1),merci:"REMERCIEMENTS\n\nLucie EXEMPLE\n\nVos mots nous ont fait du bien. Merci à tous.\n\nDe la part de :\nJeanne, Luc et leurs enfants"}),"livre","📖","Livre à imprimer","Sa famille l'a demandé le "+jour(dans(-1))); f(b,"facebook","📣","Remerciements à publier","Sa famille a écrit son merci. Le texte et l'image sont prêts",{pour:"marketing"});
  var c=f(espace("exemple4","Sacha DÉMO",{signalements:[{id:"T4WX9B",mot:"m5",date:dans(-.02),motif:"danger",dit:"Je m'inquiète pour quelqu'un",explication:"Il ne répond plus au téléphone.",nom:"Camille DÉMO",contact:"camille@exemple.test",leMot:{prenom:"Louis",lien:"un ami",texte:"Sans toi, je n'y arrive plus."},aLire:true,visible:false,suite:"",par:"",tranche:false,repondu:null,reponse:"",joindre:true}]}),
   "danger","🚨","Message inquiétant","À lire maintenant. Danger immédiat : 15, 17 ou 112",{signalement:"T4WX9B",mot:"m5",depuis:dans(-.02)});
  c.mots.unshift({id:"m5",date:dans(-.1),prive:false,papier:false,seul:false,prenom:"Louis",lien:"un ami",texte:"Sans toi, je n'y arrive plus.",merci:"",etat:"signale",visibilite:"tous",motif:"danger",par:"",raison:""});
  return [a,b,f(f(espace("exemple3","Simone SPÉCIMEN",{visite:null,donne:null,partage:true}),"horaire","🕐","Heure à corriger","En ligne et sur Facebook : 14 h 30. Dans le dossier : 15 h"),"lien","🔗","Des mots attendent sa famille","Elle n'est pas encore entrée dans sa page"),c]; }
 function faux(methode,ou,c,o){
  FAUX=FAUX||exemples(); partis(o||{}).forEach(function(m){ if(ENVOYES[m.id]) return; ENVOYES[m.id]=1; var k=FAUX.findIndex(function(e){ return cle(e.nom)===cle(m.nom); }), y={visite:null,donne:null,fait:{}};   // un avis « envoyé » dans les exemples : son espace est tout neuf, sa famille n'a encore ni lien ni code
   if(k>=0&&!FAUX[k].seul) Object.assign(FAUX[k],y); else FAUX.splice(k<0?FAUX.length:k,1,espace(k<0?"exemple"+(FAUX.length+1):FAUX[k].id,m.nom,Object.assign(y,{mots:[]}))); });
  var n=S((o||{}).nom); if(n&&!FAUX.some(function(e){ return cle(e.nom)===cle(n); })) FAUX.push({id:"exemple"+(FAUX.length+1),nom:n,seul:true,ouvert:false,enLigne:true,ferme:"",essai:false,adresse:"#exemple",mots:[],suite:null,signalements:[],aFaire:[]});
  if(ou==="/api/hommages") return {ok:true,espaces:FAUX.map(function(e){ return {id:e.id,nom:e.nom,adresse:e.adresse,ouvert:e.ouvert,seul:!!e.seul,essai:!!(o||{}).test,fin:e.fin,remercie:e.remercie}; }),aFaire:FAUX.map(function(e){ return e.aFaire; }).flat(),nuit:null};
  if(methode==="DELETE"){ FAUX.forEach(function(e){ if(ou==="/api/avis/"+e.id){ e.ouvert=e.enLigne=false; e.efface=auJour(30); e.aFaire=[]; } }); return {ok:true}; }
  var h=FAUX.find(function(e){ return ou.split("?")[0]===chemin(e.id); }), fini=function(g){ h.aFaire=h.aFaire.filter(function(l){ return l.genre!==g; }); }; if(!h||h.seul&&!h.enLigne) return {ok:true,hommage:null};
  if(methode==="POST"){ var m=h.mots.find(function(y){ return y.id===c.mot; });
   if(c.geste==="retirer"||c.geste==="remettre"){ if(m) Object.assign(m,c.geste==="retirer"?{etat:"retire",par:"agence",raison:c.raison}:{etat:"paru",par:""}); fini("signale");
    h.signalements.filter(function(s){ return s.mot===c.mot; }).forEach(function(s){ Object.assign(s,{aLire:false,tranche:true,par:"agence",suite:c.geste==="retirer"?"retire":"garde",reponse:"Bonjour,\n\nVous nous avez signalé un mot laissé pour "+h.nom+" (signalement "+s.id+").\n\n"+(c.geste==="retirer"?"Après lecture, il n'est plus sur la page. Merci de nous avoir prévenus.":"Nous l'avons relu, et il reste sur la page : il respecte les règles de cet espace.")+"\n\nPompes Funèbres BURKHARD"}); }); }
   if(c.geste==="laisser"){ fini("signale"); fini("danger"); h.signalements.forEach(function(s){ if(s.mot===c.mot) s.aLire=false; }); } if(c.geste==="debloquer") h.bloque=false;
   if(c.geste==="repondu") h.signalements.forEach(function(s){ if(s.id===c.signalement) s.repondu=dans(0); }); if(c.geste==="fait"){ fini(c.quoi); h.fait=Object.assign({},h.fait); h.fait[c.quoi]=dans(0); } if(c.geste==="avant") h.avant=c.oui; if(c.geste==="ouvert"){ h.ouvert=c.oui; h.ferme=c.oui?"":"agence"; }
   if(c.geste==="prolonger") h.fin=new Date(Date.parse(h.fin)+30*864e5).toISOString().slice(0,10); if(c.geste==="annee"){ h.terme=new Date(Date.parse(h.terme)+365*864e5).toISOString().slice(0,10); h.encore=false; fini("fin"); }
   if(c.geste==="partage") h.partage=false; if(c.geste==="lien") h.donne=null; if(c.geste==="code") h.donne=dans(0); if(c.geste==="effacer") Object.assign(h,{seul:true,ouvert:false,mots:[],signalements:[],aFaire:[],efface:null,clos:{par:"efface",le:dans(0)}}); }
  var une=null; if(c&&c.geste==="code"){ var n6=String(100000+Math.floor(Math.random()*899999)); une={code:n6}; }
  if(c&&c.geste==="joindre") une={auteur:{signalement:c.signalement,nom:"Louis MODÈLE",contact:"louis@exemple.test"}};   // comme le site : une seule fois, à la demande
  return {ok:true,hommage:Object.assign(JSON.parse(JSON.stringify(h)),une||{})}; }

 window.PFHOM={CENDRES:false,DEPART:false,URNE:false,calculer:calculer,trouver:trouver,monter:monter,dossier:dossier,infos:infos,plan:plan,deroule:deroule,exemples:exemples};
})();
