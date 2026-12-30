/* 27/12/2026 (avis réglementation, semaine 4) : les mails que l'appli ne lit pas.
   Un mot entier dans l'objet (« personnel », « privé », « confidentiel »), ou un dossier Outlook qui porte ce nom (et ses sous-dossiers) :
   l'appli lit l'objet et s'arrête là. Le début du texte et l'expéditeur ne sont même pas demandés à Microsoft.
   Pour cela, chaque lecture se fait en deux temps : 1) les objets seuls ; 2) le reste, seulement pour les autres mails.
   Une famille peut écrire « confidentiel » : lib/mails-dossier.js le signale sans montrer l'objet (« 1 mail à ouvrir dans Outlook »).
     PFPRIVE.mot(objet) · PFPRIVE.confidentiel(objet) · PFPRIVE.antispam(adresse) → c'est la réponse toute faite d'un anti-spam (lib/mail-refuse.js)
     PFPRIVE.dossiers(get) → {numéro du dossier: 1}, relus une fois par page
     PFPRIVE.periode({get, base, champ, de, sel, plus, max}) → les mails depuis une date ; .tetes = tous les objets, .coupe = la lecture s'est arrêtée avant la fin
     PFPRIVE.suite({get, url, sel, max}) → une recherche ou une conversation (url sans $select)
     get(adresse) → la réponse de Microsoft ; une panne remonte, jamais « rien à montrer » à la place */
(function(){
 "use strict";
 if(window.PFPRIVE) return;
 /* 28/12/2026 (l'agence) : le verrou des NOUVELLES lectures (mails rangés par défunt, mails partis aux mairies, photo reçue par mail, avis d'un anti-spam).
    Il faut les deux : 1) DEPART, le jour où les familles sont informées et où l'écran « J'ai compris » commence, ex. "2027-01-05". Vide = tout est fermé, l'écran compris ;
    2) chaque personne de l'équipe a touché « J'ai compris » (lib/information-mails.js). La lecture part de la dernière réponse : aucun mail d'avant n'est « à répondre ».
    Fermé : rien n'est demandé à Microsoft, rien ne s'affiche. Les exemples (?demo) restent visibles. Les lectures d'avant (rappels, « Non remis », Sarrebruck) ne changent pas. */
 var DEPART="", KO="pfb_mails_ouvert";
 var depart=function(){ return DEPART?Date.parse(DEPART+"T00:00:00+01:00"):Infinity; };
 var depuis=function(){ if(!(Date.now()>=depart())) return Infinity; var t=0; try{ t=+localStorage.getItem(KO)||0; }catch(e){} return t?Math.max(t,depart()):Infinity; }, ouvert=function(){ return Date.now()>=depuis(); };
 var GR="https://graph.microsoft.com/v1.0/", TETE="id,subject,parentFolderId,isRead,isDraft,webLink";
 var MOT=/(^|[^\p{L}\p{N}])(personnel(le)?|priv[ée]e?|confidentiel(le)?)(?![\p{L}\p{N}])/iu, CONF=/(^|[^\p{L}\p{N}])confidentiel(le)?(?![\p{L}\p{N}])/iu;
 var net=function(s){ return String(s==null?"":s).normalize("NFC"); };
 var mot=function(s){ return MOT.test(net(s)); }, confidentiel=function(s){ s=net(s); return CONF.test(s)&&!mot(s.replace(/confidentiel(le)?/gi," ")); };
 /* 30/12/2026 : les 3 formes de Mailinblack, l'anti-spam de plusieurs mairies ; [1] = le domaine de la mairie ou de son agglomération */
 var SPAM=/^[^@\s]+@(?:invitations\.mailinblack\.com|(?:servantispam|mib)\.([a-z0-9-]+(?:\.[a-z0-9-]+)+))$/i, antispam=function(a){ return SPAM.exec(String(a==null?"":a).trim()); };
 var DOS=null;
 function dossiers(get){ if(DOS) return DOS; DOS=(async function(){ var R={};
   async function voir(u,dedans,n){ var L=[], i=0; while(u&&i++<10){ var j=await get(u); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; }
     await parLots(L,function(f){ var p=dedans||mot(f.displayName); if(p) R[f.id]=1; return f.childFolderCount&&n<6?voir(GR+"me/mailFolders/"+encodeURIComponent(f.id)+"/childFolders?$select=id,displayName,childFolderCount&$top=100",p,n+1):null; }); }
   await voir(GR+"me/mailFolders?$select=id,displayName,childFolderCount&$top=100",false,0); return R; })(); DOS.catch(function(){ DOS=null; }); return DOS; }
 async function parLots(L,f){ var R=[]; for(var i=0;i<L.length;i+=4) R=R.concat(await Promise.all(L.slice(i,i+4).map(f))); return R; }   /* Microsoft accepte 4 lectures à la fois */
 async function pages(get,u,max){ var L=[], n=0; while(u&&n++<max){ var j=await get(u); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; } L.coupe=!!u; return L; }
 var ecarte=function(P){ return function(m){ return mot(m.subject)||!!P[m.parentFolderId]; }; };
 var un=function(o,id){ return o.get(GR+"me/messages/"+encodeURIComponent(id)+"?$select="+o.sel); };
 /* le reste d'un mail effacé ou déplacé entre les deux lectures : il n'est simplement plus là */
 var unOuRien=function(o,id){ return un(o,id).catch(function(e){ if(e&&(e.status===404||/ 404$/.test(e.message))) return null; throw e; }); };
 async function periode(o){ var P=await dossiers(o.get), c=o.champ, iso=function(t){ return new Date(t).toISOString(); }, sec=function(m){ return Math.floor(Date.parse(m[c])/1e3)*1e3; };
  var url=function(f,sel,top){ return GR+(o.base||"me/messages")+"?$filter="+encodeURIComponent(f)+"&$orderby="+encodeURIComponent(c+" desc")+"&$select="+sel+"&$top="+top; }, de=iso(o.de), max=o.max||10;
  var T=await pages(o.get,url(c+" ge "+de,TETE+","+c,250),max), non=ecarte(P), R=[]; R.tetes=T; R.coupe=T.coupe; if(!T.length) return R;
  /* on lit entre les mails écartés, jamais leur seconde ; un autre mail arrivé à la même seconde est lu tout seul */
  var bas=T.coupe?sec(T[T.length-1]):+new Date(o.de), S={}, seuls=[]; T.forEach(function(m){ if(non(m)) S[sec(m)]=1; }); T.forEach(function(m){ if(!non(m)&&S[sec(m)]) seuls.push(m.id); });
  var B=Object.keys(S).map(Number).sort(function(a,b){ return b-a; }), haut=sec(T[0])+1e3, F=[];
  B.concat([null]).forEach(function(b){ var g=b==null?bas:b+1e3; if(T.some(function(m){ var t=Date.parse(m[c]); return t>=g&&t<haut; })) F.push([g,haut]); haut=b; });
  (await parLots(F,function(f){ return pages(o.get,url(c+" ge "+iso(f[0])+" and "+c+" lt "+iso(f[1]),o.sel,250),max+2); })).forEach(function(L){ L.forEach(function(m){ R.push(m); }); });
  (await parLots(seuls,function(id){ return unOuRien(o,id); })).forEach(function(m){ if(m) R.push(m); });
  var bons=R.filter(function(m){ return !non(m); }); bons.tetes=T; bons.coupe=T.coupe; return bons; }
 async function suite(o){ var P=await dossiers(o.get), non=ecarte(P), T=await pages(o.get,o.url+"&$select="+TETE,o.max||2);
  if(!T.some(non)) return T.length?(await pages(o.get,o.url+"&$select="+o.sel,o.max||2)).filter(function(m){ return !non(m); }):[];
  return (await parLots(T.filter(function(m){ return !non(m); }),function(m){ return unOuRien(o,m.id); })).filter(Boolean); }
 window.PFPRIVE={depart:depart,ouvert:ouvert,depuis:depuis,mot:mot,confidentiel:confidentiel,antispam:antispam,dossiers:dossiers,periode:periode,suite:suite};
})();
