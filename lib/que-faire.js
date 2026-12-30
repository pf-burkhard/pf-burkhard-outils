/* lib/que-faire.js — 29/12/2026 (l'agence : « il faut que l'application fasse tout, que je passe tout le temps par elle ») : la case de l'accueil comprend aussi
   CE QU'ON VEUT FAIRE, pas seulement un nom. « mairie », « avis exemple », « téléphone forbach », « envoyer papier alix » : la bonne page s'ouvre, déjà sur le bon défunt.
   Aucune IA, aucun service extérieur, rien ne sort du poste : une liste de mots de l'équipe, comparée à ce qui est tapé (sans accents, faute de frappe comprise).
   Rien n'est écrit ni envoyé ici : on ouvre une page, c'est tout. Un nom tapé seul marche exactement comme avant.
     PFQUOI.lire(tapé, défunts, ok) → {L:[actions, 3 au plus], reste:"le nom tapé à côté", D:[ses défunts], sur:true si un mot est écrit en entier} ou null
     PFQUOI.html(R, {suite, proches, esc}) → ce qui s'affiche sous la case (lib/porte-accueil.js)
     PFQUOI.nom(tapé) → le nom sans le verbe (« supprimer dupont » → « dupont »), ou null s'il n'y a rien à retirer
   Ajouter une action : une ligne dans A. m = ses mots ; u = l'adresse (n = le numéro du dossier, s = ?demo ou ?test) ; qui:1 = elle se fait pour un défunt ; seul = l'adresse sans défunt.
   30/12/2026 : x = ses mots courts, à écrire en entier (« bière », « heure » : BIER et HEUER sont des noms de famille) ; nom:1 = seulement pour un défunt connu. Vérifié par controle/que-faire.js. */
(function(){
"use strict";
if(window.PFQUOI) return;
/* n = le numéro du dossier (jamais le nom : l'adresse reste dans l'historique, avis de PF - Réglementation du 29/12) ; lib/reprise.js retrouve le nom */
var h=function(n,x){ var a=[]; if(n) a.push("dos="+encodeURIComponent(n)); if(x) a.push(x); return a.length?"#"+a.join("&"):""; };
var q=function(s,x){ return s?s+"&"+x:"?"+x; };
var A=[
 {e:"🏛️",t:"Écrire à la mairie",m:"mairie autorisation fermeture inhumer etat civil declaration",qui:1,u:function(n,s){ return "mairie.html"+s+h(n); },seul:1},
 {e:"📎",t:"Envoyer un papier",m:"papier papiers document documents acte certificat assurance confrere scan scanner",qui:1,u:function(n,s){ return "dossier.html"+s+h(n,"faire=papiers"); }},
 {e:"📰",t:"Nécro et avis",m:"necro necrologie avis facebook faire part",x:"photo photos",qui:1,u:function(n,s){ return "necro/"+s+h(n); },seul:1},
 {e:"🗞️",t:"Avis payant du journal",m:"journal libra memoria republicain lorrain mortuaire payant",qui:1,u:function(n,s){ return "necro/"+s+(n?h(n,"mode=mort"):"#mort"); },seul:1},
 {e:"🖨️",t:"Fiche de mission",m:"fiche fiches mission missions ceremonie transfert inhumation enterrement",x:"biere meb convoi corps",qui:1,u:function(n,s){ return "missions/"+s+h(n,n?"choix=1":""); },seul:1},
 {e:"🔥",t:"Bon du crématorium",m:"crematorium cremation crema sarrebruck avold",qui:1,u:function(n,s){ return "formulaires.html"+q(s,"g=crema")+h(n); },seul:1},
 {e:"⚱️",t:"Commander une urne",m:"urne urnes",qui:1,u:function(n,s){ return "commander.html"+q(s,"c=u")+h(n); },seul:1},
 {e:"✒️",t:"Commander une gravure",m:"gravure graver graveur lettres",qui:1,u:function(n,s){ return "commander.html"+q(s,"c=g")+h(n); },seul:1},
 {e:"🖼️",t:"Commander un médaillon",m:"medaillon medaillons",qui:1,u:function(n,s){ return "commander.html"+q(s,"c=m")+h(n); },seul:1},
 {e:"🪨",t:"Marbrerie de Keskastel",m:"keskastel marbrerie marbrier caveau tombe monument fosse ouverture",qui:1,u:function(n,s){ return "keskastel.html"+s+h(n); },seul:1},
 {e:"🏷️",t:"Plaquette du cercueil",m:"plaquette plaquettes plaque plaques peleman",qui:1,u:function(n,s){ return "dossier.html"+s+(n?h(n,"faire=plaquette"):"#sujet=plaquette"); },seul:1},
 {e:"💶",t:"Encaissements",m:"encaissement encaissements acompte cheque cheques caution especes paiement",qui:1,u:function(n,s){ return "encaissements/"+s+h(n); },seul:1},
 {e:"🦺",t:"Déclarer les porteurs",m:"porteur porteurs prestim interim heures pointage",u:function(n,s){ return "porteurs.html"+s; }},
 {e:"💌",t:"Récap pour la famille",m:"recapitulatif",x:"recap recaps",qui:1,u:function(n,s){ return "info-dossier/"+s+h(n,"recap=1"); }},
 {e:"🔏",t:"Rendez-vous des scellés",m:"scelles scelle",qui:1,u:function(n,s){ return "dossier.html"+s+(n?h(n,"voir=scelles"):"#sujet=scelles"); },seul:1},
 {e:"🏛️",t:"Demande à la préfecture",m:"prefecture prefet derogation laissez",qui:1,u:function(n,s){ return "dossier.html"+s+h(n,"voir=laissez"); }},
 {e:"🏛️",t:"Bon de la chambre funéraire",m:"funeraire funerarium admission",qui:1,u:function(n,s){ return "formulaires.html"+q(s,"g=cf")+h(n); },seul:1},
 {e:"📅",t:"Planning",opt:1,m:"planning agenda calendrier semaine ceremonie transfert inhumation enterrement obseques",x:"heure biere meb convoi corps",u:function(n,s){ return "planning/"+s+h(n); }},
 {e:"📋",t:"Suivis",m:"suivi suivis",u:function(n,s){ return "suivi/"+s; }},
 {e:"📞",t:"Numéro de la famille",m:"appeler appel telephone numero",x:"tel famille",nom:1,qui:1,u:function(n,s){ return "dossier.html"+s+h(n); }},
 {e:"👉",t:"À faire aujourd'hui",m:"appeler appel appels rappel rappels relance relances",u:function(n,s){ return "afaire/"+s; }},
 {e:"📎",t:"Scans à ranger",m:"scan scans ranger numeriser",u:function(n,s){ return "scans.html"+s; }},
 {e:"📦",t:"Stock des cercueils",m:"stock cercueil cercueils",u:function(n,s){ return "stock.html"+s; }},
 {e:"🌿",t:"Prévoir ses obsèques",m:"contrat contrats prevoir prevoyance volontes",u:function(n,s){ return "contrats.html"+s; }},
 {e:"📒",t:"Annuaire",m:"annuaire telephone tel numero adresse horaire horaires mairie eglise cimetiere hopital funeraire funerarium",lieu:1,u:function(n,s,r){ return "annuaire/"+s+(r?"#rech":""); }},
 {e:"🧾",t:"Ouvrir AVA",m:"ava devis facture factures",ext:1,u:function(){ return "https://ava-online.fr/"; }}
];
/* les petits mots, et les verbes qui ne disent pas quoi : ni une action, ni un nom */
var VERBES="FAIRE|FAIS|ENVOYER|ENVOIE|ECRIRE|ECRIS|MAIL|MAILS|DEMANDER|COMMANDER|OUVRIR|OUVRE|VOIR|PREPARER|IMPRIMER|CHANGER|MODIFIER|CORRIGER|SUPPRIMER|EFFACER|ANNULER|CHERCHER|RETROUVER|DOSSIER|FAMILLE";
var VIDES=new RegExp("^(LE|LA|LES|L|UN|UNE|DES|DU|DE|D|A|AU|AUX|EN|ET|POUR|SUR|CHEZ|MON|MA|SA|SON|JE|VEUX|VOUDRAIS|MISE|SORTIE|CHAMBRE|PASSER|DEMANDE|COMMANDE|BON|BONS|DECES|"+VERBES.replace("|FAMILLE","")+")$"); VERBES=new RegExp("^("+VERBES+")$");
/* un prénom ou un début de nom courant n'est jamais pris pour une faute de frappe : « Marie » n'est pas « mairie » */
var NOMS=/^(MARIE|MARI|MAIRE|MARTIN|TRAN|URBAIN|FICHER|FISCHER|PORTER|STOCKER|ANNE|CLAIRE)$/;
var nrm=function(s){ return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
A.forEach(function(a){ a.k=nrm(a.m).split(" "); a.x=nrm(a.x).split(" "); });
/* une lettre en trop, en moins, changée, ou deux lettres inversées */
function proche(a,b){ if(a===b) return true; var x=a.length, y=b.length, i=0; if(Math.abs(x-y)>1) return false; while(i<x&&a[i]===b[i]) i++;
  if(x===y) return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2); return x>y?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1); }
/* 3 = le mot en entier, 2 = son début (4 lettres), 1 = une faute de frappe (5 lettres et plus) */
function note(m,a){ var r=a.x.indexOf(m)<0?0:3; a.k.forEach(function(k){ if(m===k) r=3; else if(r<2&&m.length>=4&&!NOMS.test(m)&&k.indexOf(m)===0) r=2; else if(!r&&m.length>=5&&!NOMS.test(m)&&m[0]===k[0]&&proche(m,k)) r=1; }); return r; }
function lire(texte,DEF,ok){ var W=nrm(texte).split(" ").filter(Boolean), brut=String(texte||"").trim().split(/\s+/), P=[]; if(!W.length) return null;
  /* un mot qui est aussi le début du nom d'un défunt connu reste un nom, sauf si le mot est écrit en entier */
  var connu=function(m){ return DEF.some(function(d){ return ok(m,d); }); };
  var J=W.map(function(m){ if(VIDES.test(m)) return {v:1}; var b=0; A.forEach(function(a){ b=Math.max(b,note(m,a)); }); return {n:b&&(b===3||!connu(m))?b:0}; });
  if(!J.some(function(j){ return j.n; })) return null;
  var rN=W.filter(function(m,j){ return !J[j].n&&!J[j].v; }).join(" "), D=rN?DEF.filter(function(d){ return ok(rN,d); }).slice(0,3):[];
  A.forEach(function(a,i){ if(a.nom&&!D.length) return; var p=0, c=0; W.forEach(function(m,j){ if(!J[j].n) return; var n=note(m,a); if(n){ p+=n; c++; } }); if(c) P.push({a:a,p:p,i:i}); });
  if(!P.length) return null; P.sort(function(x,y){ return y.p-x.p||x.i-y.i; }); var top=P[0].p; P=P.filter(function(x){ return x.p===top; }).slice(0,3);
  var rB=brut.filter(function(b){ return nrm(b).split(" ").some(function(m){ var j=W.indexOf(m); return j>=0&&!J[j].n&&!J[j].v; }); }).join(" ");
  var L=P.map(function(x){ return x.a; });
  /* « mairie forbach » : aucun défunt de ce nom, c'est sûrement un lieu */
  var N=L.filter(function(a){ return a.lieu; })[0]; if(rN&&!D.length&&N) L=[N].concat(L.filter(function(a){ return a!==N; })); else if(L.length>1) L=L.filter(function(a){ return !a.lieu; });
  if(rN&&!D.length&&N) rB=(brut.filter(function(b){ return /^(MAIRIE|EGLISE|CIMETIERE|HOPITAL|CHAMBRE|FUNERAIRE|FUNERARIUM)$/.test(nrm(b)); }).join(" ").toLowerCase()+" "+rB).trim();   /* « mairie forbach » se cherche en entier dans l'Annuaire */
  return {L:L,D:D,lieu:!!(rN&&!D.length&&N),reste:rB,sur:J.some(function(j){ return j.n===3; }),texte:texte}; }
/* 30/12/2026 : « supprimer dupont », « dossier dupont », « famille dupont » ne proposaient que de créer un défunt « Supprimer DUPONT » */
function nom(texte){ var W=String(texte||"").trim().split(/\s+/), R=W.filter(function(b){ return !VERBES.test(nrm(b)); }); if(R.length===W.length) return null; while(R.length&&VIDES.test(nrm(R[0]))) R.shift(); return R.join(" "); }
function html(R,o){ var E=o.esc, s=o.suite||"", gar=function(d){ return ' data-dos="'+E(o.num(d))+'" data-nom="'+E(d.nom)+'"'; }, num=o.num, li=function(a,d,r){ var n=d?d.nom:""; return '<a class="qfB"'+(d?gar(d):r?' data-rech="'+E(r)+'"':"")+(a.ext?' target="_blank" rel="noopener"':'')+' href="'+E(a.u(d?num(d):"",s,r))+'"><b><i class="qfI" aria-hidden="true">'+a.e+'</i>'+E(a.t)+(n?'<small>'+E(n)+'</small>':r?'<small>'+E(r)+'</small>':'')+'</b><em>›</em></a>'; };
  var pour=function(a,D){ return '<p class="qfT"><i class="qfI" aria-hidden="true">'+a.e+'</i>'+E(a.t)+' : pour qui ?</p>'+D.map(function(d){ return '<a class="pr"'+gar(d)+' href="'+E(a.u(num(d),s))+'"><b>'+E(d.nom)+'</b><em>›</em></a>'; }).join("")+(a.seul?'<a class="qfB qfS" href="'+E(a.u("",s))+'"><b>Quelqu\'un d\'autre</b><em>›</em></a>':'<p class="qfA">Quelqu\'un d\'autre : ajoutez son nom dans la case.</p>'); };
  /* un nom tapé et pas trouvé : on ne propose jamais quelqu'un d'autre à sa place ; dossiers pas lus = on le dit */
  var absent=function(a){ return '<p class="qfT"><i class="qfI" aria-hidden="true">'+a.e+'</i>'+E(a.t)+'</p><p class="qfA">'+(o.lu?"« "+E(R.reste)+" » n\'est pas dans les dossiers.":"Les dossiers ne sont pas encore lus.")+'</p>'+(a.seul?'<a class="qfB qfS" href="'+E(a.u("",s))+'"><b>Ouvrir la page quand même</b><em>›</em></a>':''); };
  /* deux défunts du même nom : on montre les dates de décès, on ne choisit jamais à la place de la personne ; sa page s'ouvre, elle seule sait les distinguer */
  var meme=R.D.filter(function(d){ return o.homonymes(d).length>1; })[0];
  if(meme) return '<div class="pqL qf"><p class="qfT">'+E(meme.nom)+' : lequel ?</p>'+o.homonymes(meme).map(function(x){ return '<a class="qfB"'+gar({nom:meme.nom,id:x.id})+' href="dossier.html'+E(s)+'#dos='+E(x.id)+'&amp;id='+E(x.id)+'"><b>'+E(meme.nom)+'<small style="margin-left:0">'+(x.dd?"Décès le "+E(x.dd):"Date de décès pas notée")+'</small></b><em>›</em></a>'; }).join("")+'</div>';
  var h=""; if(R.D.length) R.L.forEach(function(a){ if(a.qui||a.opt) R.D.slice(0,R.L.length>1?1:3).forEach(function(d){ h+=li(a,d); }); else h+=li(a); });
  else if(R.L.length===1&&R.L[0].qui) h=R.reste?absent(R.L[0]):pour(R.L[0],o.proches||[]);
  else R.L.forEach(function(a){ h+=a.qui&&!R.lieu?'<button type="button" class="qfB" data-qf="'+E(a.k[0].toLowerCase())+'"><b><i class="qfI" aria-hidden="true">'+a.e+'</i>'+E(a.t)+'</b><em>›</em></button>':li(a,null,a.lieu?R.reste:""); });
  return '<div class="pqL qf">'+h+'</div>'; }
var st=document.createElement("style"); st.textContent='.qf .qfI{font-style:normal;font-size:22px;display:inline-block;width:34px;flex:none}.qf .qfB small{display:block;font-size:16px;font-weight:500;color:#6e6e73;margin:2px 0 0 34px}'
 +'.qf .qfT{margin:0;padding:14px 18px 10px;font-size:17px;font-weight:600;color:#6e6e73}.qf .qfT+a.pr{border-top:1px solid #eef0f3}.qf .qfS b{color:#0071e3;font-weight:600}.qf .qfA{margin:0;padding:12px 18px 14px;border-top:1px solid #eef0f3;font-size:15.5px;color:#6e6e73}'
 +'.qf .qfB{display:flex;align-items:center;gap:12px;width:100%;padding:16px 18px;background:none;border:0;border-top:1px solid #eef0f3;font:inherit;color:#1d1d1f;text-align:left;cursor:pointer}.qf .qfB{box-sizing:border-box;text-decoration:none}.qf .qfB:first-child{border-top:0}.qf .qfB b{font-size:20px}.qf .qfB em{font-style:normal;color:#0071e3;font-weight:600;margin-left:auto}.qf .qfB:hover{background:#f5f8ff}';
document.head.appendChild(st);
/* au moment d'ouvrir (clic, clic du milieu, menu, clavier) : l'onglet retient le nom de ce numéro ; la case se vide, rien d'autre n'est gardé */
function ouvre(a){ if(!a) return; if(a.dataset.dos&&window.PFDOSNUM) PFDOSNUM.garder(a.dataset.dos,a.dataset.nom); if(a.dataset.rech) try{ sessionStorage.setItem("pfb_rech",a.dataset.rech); }catch(e){} }
window.PFQUOI={ouvre:ouvre,lire:lire,nom:nom,html:html,actions:A};
})();
