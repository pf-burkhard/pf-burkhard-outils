/* Accueil : UNE porte = le nom du défunt (décision du 15/12/2026, 23 h 50).
   16/12/2026 (retour de l'agence, 10 h) : la case est plus douce (« Retrouver ou ouvrir un dossier ») ; la recherche suit
   lib/nom-cherche.js (sans accents, n'importe quel ordre, nom de naissance) ; et les dossiers sont en DEUX blocs :
   « Obsèques en cours » = la destination finale (inhumation ou crémation) n'est pas encore passée — lue dans « Planning »
   (TypeInter Crémation / Inhumation, Quand, Statut), sinon dans « Dossiers » (DateObseques, TypeObseques), sinon dans
   l'Info de dossier ; date inconnue = reste ici, « date à confirmer » (jamais de faux classement) ;
   « Après obsèques » = le reste encore en cours (urne, gravure, médaillon, Marbrerie de Keskastel…), replié.
   On tape le nom : les dossiers déjà connus s'affichent dessous, et la dernière ligne propose toujours
   « ＋ Créer le dossier de Prénom NOM ». Même geste pour retrouver ou créer.
   Dessous : « Dossiers en cours » (les plus récents). Tout s'ouvre dans dossier.html#defunt=… (contrat de la porte).
   Lecture : liste SharePoint « Dossiers » si ce poste est DÉJÀ connecté à contact@ (rien n'est demandé ici),
   plus les brouillons de ce poste. Seule écriture (16/12/2026) : un dossier créé sur ce poste et pas encore inscrit
   (lib/inscrire-dossier.js) est inscrit dans « Dossiers » en silence, sans doublon. ?demo = exemples inventés, rien n'est écrit. */
(function(){
  "use strict";
  var $=function(id){ return document.getElementById(id); };
  var inp=$("pq"), res=$("pqR"), enc=$("pqC"); if(!inp||!res||!enc) return;
  var Q=new URLSearchParams(location.search), DEMO=Q.has("demo"), TEST=Q.has("test");
  try{ if(!DEMO&&!Q.has("findemo")&&sessionStorage.getItem("pfb_demo")==="1") DEMO=true; }catch(e){}
  var SUITE=DEMO?"?demo":TEST?"?test="+encodeURIComponent(Q.get("test")||"1"):"";
  var esc=function(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
  var norm=function(s){ return window.PFNOM?PFNOM.norm(s):String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
  var trouve=function(q,d){ var t=d.nom+" "+(d.nee||""); if(window.PFNOM) return PFNOM.ok(q,t);
    var w=norm(t).split(" "); return norm(q).split(" ").filter(Boolean).every(function(m){ return w.some(function(x){ return x.indexOf(m)===0; }); }); };
  /* 28/12 : « NÉE X NOM Prénom » ou « Prénom NÉE X NOM » (le nom de naissance avant le nom) est la même personne que « Prénom NOM » : sinon elle était affichée deux fois (la règle commune, lib/nom-cherche.js) */
  var sansNee=function(s){ return window.PFNOM?PFNOM.sansNee(s):String(s||"").trim(); };
  var cle=function(s){ return norm(sansNee(s)).split(" ").filter(Boolean).sort().join(" "); };
  var cap=function(s){ return String(s||"").toLowerCase().replace(/(^|[\s\-'’])(\p{L})/gu,function(m,a,b){ return a+b.toUpperCase(); }); };
  /* « jean dupont » → Jean DUPONT ; « Jean Pierre DUPONT » → Jean Pierre DUPONT (même règle que dossier.html) */
  function beau(s){ var w=sansNee(s).split(" ").filter(Boolean), N=[], P=[];
    w.forEach(function(x){ (x.length>1&&x===x.toUpperCase()&&/\p{Lu}/u.test(x)?N:P).push(x); });
    if(!N.length&&w.length>1){ N=[w[w.length-1]]; P=w.slice(0,-1); } else if(!N.length){ N=w; P=[]; }
    while(P.length>1&&/^(du|de|des|la|le|van|von|der|den|di|da|del|della|dos|d'|d’)$/i.test(P[P.length-1])) N.unshift(P.pop());   /* « jean du carré » → Jean DU CARRÉ */
    var p=P.join(" "); if(p===p.toLowerCase()||p===p.toUpperCase()) p=cap(p);
    return (p?p+" ":"")+N.join(" ").toUpperCase(); }
  var lien=function(nom){ return "dossier.html"+SUITE+"#defunt="+encodeURIComponent(nom); };
  var lienNouveau=function(nom){ return lien(nom)+"&nouveau=1"; };   // la page du défunt l'inscrit dans « Dossiers » (lib/inscrire-dossier.js)
  var jfr=function(v){ if(!v) return ""; var d=new Date(v); return isNaN(d)?"":("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2); };

  var DOS=[], ETAT=DEMO?"ok":"attente", PL={};   // DOS = [{nom, nee, dd, obs, t, type, statut, suivis}] ; PL = lignes « Planning » par défunt
  /* x = {nee, type, statut, suivis:[…]} (facultatif) */
  function ajoute(nom,dd,obs,t,loc,x){ nom=beau(nom); if(!nom) return; var k=cle(nom); x=x||{};
    for(var i=0;i<DOS.length;i++) if(DOS[i].k===k){ var y=DOS[i]; y.dd=y.dd||dd; y.obs=y.obs||obs; y.obsL=y.obsL||x.obsL||""; y.t=Math.max(y.t,t||0); y.loc=y.loc||loc;
      y.nee=y.nee||x.nee||""; y.type=y.type||x.type||""; y.statut=y.statut||x.statut||""; (x.suivis||[]).forEach(function(s){ if(y.suivis.indexOf(s)<0) y.suivis.push(s); }); return; }
    DOS.push({k:k,nom:nom,dd:dd||"",obs:obs||"",obsL:x.obsL||"",t:t||0,loc:loc||"",nee:x.nee||"",type:x.type||"",statut:x.statut||"",suivis:(x.suivis||[]).slice()}); }
  /* 21/12/2026 (l'agence : « les dossiers faux ») : un brouillon de ce poste au nom incomplet (« no », « NOM » seul) n'est plus proposé comme un défunt */
  function complet(s){ var w=sansNee(String(s||"")).split(" ").filter(Boolean); return w.length>=2&&w.every(function(x){ return norm(x).replace(/ /g,"").length>=2; }); }
  /* 21/12/2026 : PAS de « var ajoute » ici. Une variable locale du même nom masquait la vraie fonction (hoisting) :
     dès qu'un brouillon au nom complet existait sur le poste, l'accueil plantait et les listes restaient vides. */
  var ajouteLocal=function(nom){ if(complet(nom)) ajoute.apply(null,arguments); };
  function locaux(){ var lire=function(k){ try{ return JSON.parse(localStorage.getItem(k)||"null"); }catch(e){ return null; } };
    var ajoute=ajouteLocal;
    var n=lire("burkhard-necro-v4"); if(n&&(n.nom||n.prenom)) ajoute((n.prenom||"")+" "+String(n.nom||"").toUpperCase(),n.dod,"",Date.now()-1,"brouillon",{obsL:n.cerDate?String(n.cerDate).slice(0,10)+"T"+(/^\d{1,2}:\d{2}$/.test(n.cerHeure||"")?("0"+n.cerHeure).slice(-5):"00:00")+":00":""});   /* 28/12 : le jour seul était lu « 1 h » du matin, et passait devant l'heure du dossier */
    var i=lire("burkhard-info-dossier-v1"); if(i&&i.nom) ajoute(i.nom,i.deces,"",Date.now()-2,"brouillon");
    ["gravure","medaillon","urne","keskastel"].forEach(function(p){ var b=lire("burkhard-brouillon-"+p); if(b&&b.o&&Date.now()-(+b.t||0)<7*864e5&&(b.o.nom||b.o.prenom)) ajoute((b.o.prenom||"")+" "+String(b.o.nom||"").toUpperCase(),"","",+b.t||0,"brouillon"); });
    /* créé sur ce poste, pas encore inscrit dans « Dossiers » (poste pas connecté) : il reste visible ici */
    if(window.PFINSCRIT) PFINSCRIT.attente({test:TEST}).forEach(function(x){ ajoute(x.nom,"","",+x.t||0,"brouillon"); }); }

  /* ---------- résultats sous le champ ----------
     On tape comme on veut (ordre, majuscules, accents) : la recherche ignore tout ça.
     Les défunts trouvés = grandes lignes à toucher ; dessous, toujours, le gros bouton « ＋ Nouveau défunt : Prénom NOM ».
     Si des noms proches existent : « Est-ce lui ? » au-dessus, sans bloquer. */
  /* 22/12 : dès la 1re lettre. Tant que l'agence n'a pas fini de répondre, on cherche aussi dans la dernière liste lue (lib/liste-gardee.js) */
  var LU=false, AVANCE=!DEMO&&!TEST&&window.PFLISTE?PFLISTE.lire().map(function(x){ var f=x.fields, n=beau(f.Defunt); return {k:cle(n),id:x.id,nom:n,nee:f.NomNaissance||"",dd:f.DateDeces||"",obs:f.DateObseques||""}; }).filter(function(d){ return d.nom; }):[];
  function source(){ if(LU||ETAT==="non"||!AVANCE.length) return DOS; var a={}; DOS.forEach(function(d){ a[d.k]=1; }); return DOS.concat(AVANCE.filter(function(d){ return !a[d.k]; })); }
  var INV=false;
  /* 29/12 : le numéro du dossier, pour ouvrir une page sans écrire le nom dans l'adresse. IDS : les dossiers de l'agence par nom (deux numéros = deux défunts du même nom). Pas encore de dossier = un numéro d'onglet, tiré au hasard */
  var IDS={}, PROV={};
  function idNote(k,id,dd){ if(!k||!id) return; var L=IDS[k]=IDS[k]||[]; if(!L.some(function(x){ return x.id===String(id); })) L.push({id:String(id),dd:dd?new Date(dd).toLocaleDateString("fr-FR"):""}); }
  function num(d){ if(d.id) return String(d.id); var L=IDS[d.k]; return L&&L.length?L[0].id:PROV[d.k]=PROV[d.k]||"t"+Math.random().toString(36).slice(2,9); }
  AVANCE.forEach(function(d){ idNote(d.k,d.id,d.dd); });
  ["click","auxclick","contextmenu"].forEach(function(t){ res.addEventListener(t,function(e){ var a=e.target.closest("a"); if(!a||!window.PFQUOI) return; PFQUOI.ouvre(a); if(t==="click") setTimeout(vider,700); }); });   /* pas tout de suite : un double clic toucherait la ligne d'en dessous */
  function vider(){ inp.value=""; chercher(); }
  addEventListener("pageshow",function(e){ if(e.persisted) vider(); });
  function propre(){ var w=sansNee(inp.value).split(" ").filter(Boolean); if(INV&&w.length>1) w=w.slice(1).concat(w[0]); return beau(w.join(" ")); }
  function chercher(){ var q=norm(inp.value), mots=q.split(" ").filter(Boolean);
    /* 16/12/2026 (l'agence : « comment je le crée s'il n'existe pas ? ») : le bouton « ＋ Nouveau défunt » se voit toujours, même avant de taper */
    /* 16/12 19 h 03 (l'agence) : « Nouveau défunt » ouvre directement l'Info de dossier : on crée le défunt en la remplissant */
    var gen=function(pre){ return '<a class="pqNew" href="'+esc("info-dossier/"+SUITE+"#nouveau=1"+(pre?"&defunt="+encodeURIComponent(pre):""))+'"><b>＋ Nouveau défunt</b></a>'; };   /* 16/12 18 h 36 (l'agence) : aucune annotation inutile, juste le nom */
    if(!q.replace(/ /g,"").length){ res.innerHTML=gen(""); res.hidden=false; return; }   /* 29/12/2026 (l'agence, sur l'accueil : « la plaquette, pas besoin de la mettre ici ») : pas de bouton plaquette ici, « plaquette » tapé la trouve */
    var T=source().filter(function(d){ return trouve(inp.value,d); }).slice(0,8);
    /* 29/12 (l'agence : « que je passe tout le temps par l'application ») : un mot de ce qu'on veut faire (« mairie », « avis exemple »), lib/que-faire.js ; un nom seul : rien ne change */
    var F=window.PFQUOI?PFQUOI.lire(inp.value,source(),trouve):null;
    if(F){ var LF=T.length?'<div class="pqL">'+T.slice(0,3).map(function(d){ return '<a class="pr" href="'+esc(lien(d.nom))+'"><b>'+esc(d.nom)+'</b><em>›</em></a>'; }).join("")+'</div>':"";
      res.innerHTML=LF+PFQUOI.html(F,{suite:SUITE,esc:esc,num:num,homonymes:function(d){ return IDS[d.k]||[]; },lu:ETAT==="ok",proches:classer().O.slice(0,3).map(function(x){ return x.d; })})+(T.length||F.D.length||F.lieu||(F.sur&&!F.reste)?"":gen(F.sur?F.reste:inp.value.trim())); res.hidden=false;
      res.querySelectorAll("[data-qf]").forEach(function(b){ b.onclick=function(){ inp.value=b.getAttribute("data-qf")+(F.reste?" "+F.reste:""); chercher(); inp.focus(); }; }); return; }
    var nom=propre(), deja=T.some(function(d){ return d.k===cle(nom); }), h="";
    var complet=mots.length>=2&&mots.every(function(m){ return m.length>=2; });
    if(T.length) h+='<div class="pqL">'+
      T.map(function(d){ return '<a class="pr" href="'+esc(lien(d.nom))+'"><b>'+esc(d.nom)+'</b><em>›</em></a>'; }).join("")+'</div>';
    if(!deja&&complet) h+='<a class="pqNew" href="'+esc("info-dossier/"+SUITE+"#nouveau=1&defunt="+encodeURIComponent(nom))+'"><b>＋ Nouveau défunt : '+esc(nom)+'</b></a>'+
      (mots.length>=2?'<button type="button" class="pqInv">⇄ Prénom et nom inversés</button>':'');
    if(!deja&&!complet) h+=gen(inp.value.trim());
    res.innerHTML=h; res.hidden=!h;
    var b=res.querySelector(".pqInv"); if(b) b.onclick=function(){ INV=!INV; chercher(); inp.focus(); }; }
  function sous(d){ var a=[]; if(d.nee) a.push("née "+d.nee); if(d.dd) a.push("décès "+jfr(d.dd)); if(d.obs) a.push("obsèques "+jfr(d.obs)); if(d.loc==="brouillon") a.push("en cours sur ce poste"); return a.join(" · ")||(d.loc==="recent"?"dossier en cours":"dossier existant"); }
  inp.addEventListener("input",function(){ INV=false; chercher(); });
  /* Entrée : ouvre le défunt s'il n'y en a qu'un ; sinon rien de surprenant */
  inp.addEventListener("keydown",function(e){ if(e.key!=="Enter") return; e.preventDefault(); var L=res.querySelectorAll(".pqL a.pr,.pqL a.qfB"); if(L.length===1) L[0].click(); });
  inp.form&&inp.form.addEventListener("submit",function(e){ e.preventDefault(); });
  try{ if(matchMedia("(pointer:fine)").matches&&innerWidth>700) inp.focus({preventScroll:true}); }catch(e){}

  /* ---------- les deux blocs : « Obsèques en cours » et « Après obsèques » ---------- */
  var apr=$("pqA"), aprN=$("pqAn");
  var FIN=/^(cr[ée]mation|inhumation)$/i;   // la destination finale du défunt (pas l'inhumation d'urne)
  var SEM=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."];
  var aMinuit=function(d){ return d.getHours()===0&&d.getMinutes()===0; };
  /* la destination finale connue : Planning (la plus tardive, hors « Annulé »), sinon Dossiers, sinon Info de dossier */
  function destination(d){ var P=(PL[d.k]||[]).filter(function(l){ return l.q&&FIN.test(l.type)&&l.statut!=="Annulé"; }).sort(function(a,b){ return b.q-a.q; });
    if(P.length) return {q:P[0].q,type:P[0].type};
    if(d.obs||d.obsL){ var o=new Date(d.obs||d.obsL); if(!isNaN(o)) return {q:o,type:d.type||""}; }
    return null; }
  /* passée ? une date sans heure n'est passée que le lendemain (jamais de faux « après obsèques ») */
  function passee(q){ var now=new Date(); if(aMinuit(q)){ var j=new Date(now); j.setHours(0,0,0,0); return q<j; } return q<now; }
  function jour(q){ var a=new Date(); a.setHours(0,0,0,0); var x=new Date(q); x.setHours(0,0,0,0); var n=Math.round((x-a)/864e5);
    /* 28/12/2026 (l'agence : « pas besoin d'avoir toutes ces annotations, c'est dur à lire ») : le nom, le jour, l'heure ; le reste est sur sa page */
    return (n===0?"aujourd'hui":n===1?"demain":n===-1?"hier":SEM[q.getDay()]+" "+jfr(q))+(aMinuit(q)?"":" · "+q.getHours()+" h"+(q.getMinutes()?" "+("0"+q.getMinutes()).slice(-2):"")); }
  /* 29/12/2026 : pour une famille, « les obsèques », c'est l'heure de la cérémonie ; la liste donnait celle du cimetière ou du crématorium (11 h au lieu de 10 h).
     La cérémonie tant qu'elle n'est pas passée, la destination ensuite. Le classement « en cours » / « après » ne change pas. */
  function aVoir(d,f){ var c=(PL[d.k]||[]).filter(function(l){ return l.q&&/^(c[ée]r[ée]monie|convoi)$/i.test(l.type)&&l.statut!=="Annulé"&&!passee(l.q)&&(!f||l.q<=f.q); }).sort(function(a,b){ return a.q-b.q; })[0]; return c?c.q:f?f.q:null; }
  function classer(){ var now=Date.now(), O=[], A=[];
    DOS.forEach(function(d){ var f=destination(d), recent=d.loc==="brouillon"||d.loc==="recent"||(d.t&&d.t>now-30*864e5)||(d.dd&&new Date(d.dd).getTime()>now-30*864e5);
      if(f&&passee(f.q)){
        /* un suivi encore ouvert (urne, gravure, médaillon, Marbrerie de Keskastel) : toujours ; sinon un dossier « En cours » de moins de 2 mois */
        var vieux=f.q.getTime()<now-60*864e5;
        if(d.suivis.length||(!vieux&&(d.statut==="En cours"||(d.loc==="recent"&&!d.statut)))) A.push({d:d,f:f}); }
      else if(f||recent) O.push({d:d,f:f,q:aVoir(d,f)}); });
    O.sort(function(a,b){ return (a.q||9e15)-(b.q||9e15)||(b.d.t||0)-(a.d.t||0); });
    A.sort(function(a,b){ return b.f.q-a.f.q; });
    return {O:O,A:A}; }
  function ligne(x,apres){ var d=x.d, q=apres?x.f.q:x.q;
    return '<a class="pr" href="'+esc(lien(d.nom))+'"><b>'+esc(d.nom)+'</b><span>'+(q?esc(apres?SEM[q.getDay()]+" "+jfr(q):jour(q)):'<i class="ac">date à confirmer</i>')+'</span><em>›</em></a>'; }
  function enCours(){ var C=classer(), O=C.O.slice(0,10), A=C.A;
    if(ETAT==="non"&&!O.length){ enc.innerHTML='<p class="vide">Les dossiers s\'affichent ici dès que '+ICI+' est relié à contact@. <a href="#" id="pqCoL">Le relier maintenant ›</a></p>';
      var cl=$("pqCoL"); if(cl) cl.onclick=function(ev){ ev.preventDefault(); connecter(); }; bouton(); }
    else if(ETAT==="panne"&&!O.length){ enc.innerHTML='<p class="vide">Les dossiers n\'ont pas pu être lus. <a href="">Réessayer ›</a></p>'; }   /* 23/12 : une panne n'est pas « pas relié » */
    else if(ETAT!=="ok"&&!O.length){ enc.innerHTML='<p class="vide">Lecture des dossiers…</p>'; }
    else if(!O.length) enc.innerHTML='<p class="vide">Aucunes obsèques en cours. <a href="dossier.html'+SUITE+'">Tous les dossiers ›</a></p>';
    else { enc.innerHTML=(ETAT==="non"?'<p class="vide">⚠️ '+TL.lieu+' n\'est pas relié à contact@ : seuls ses brouillons s\'affichent ici. <a href="#" id="pqCoL">Le relier ›</a></p>':"")   /* 21/12 (audit, lot béton) : un brouillon ne cache plus l'avertissement */
      +O.map(function(x){ return ligne(x,false); }).join("")+(C.O.length>O.length?'<a class="tous" href="dossier.html'+SUITE+'">Tous les dossiers ('+C.O.length+' en cours) ›</a>':"");   /* 29/12 : les tuiles « Tous les dossiers » et « Suivis » sont au-dessus : un seul chemin */
      var cl2=$("pqCoL"); if(cl2) cl2.onclick=function(ev){ ev.preventDefault(); connecter(); }; }
    var nb=$("pqCn"), nc=C.O.length; if(nb) nb.textContent=nc?"("+nc+")":"";
    if(apr){ var box=apr.closest(".apres");
      if(box) box.hidden=ETAT!=="ok"&&!A.length;
      if(aprN) aprN.textContent=A.length?"("+A.length+")":"";   /* 21/12 (l'agence) : « Après obsèques (8) » */
      apr.innerHTML=A.length?A.slice(0,12).map(function(x){ return ligne(x,true); }).join("")
        :'<p class="vide">Rien en cours après les obsèques.</p>'; } }

  /* ---------- données ---------- */
  function demo(){ var j=function(n,h,m){ var d=new Date(); d.setDate(d.getDate()+n); if(n&&!d.getDay()) d.setDate(d.getDate()+(n<0?-1:1)); d.setHours(h||0,m||0,0,0); return d.toISOString(); };   /* même calcul que dossier.html : jamais un dimanche */
    ajoute("Paul DURAND",j(0),"",Date.now()-1e3,"recent",{statut:"En cours"});
    ajoute("Marie MARTIN",j(-1),j(3,14,30),Date.now()-2e3,"",{type:"Crémation",statut:"En cours"});
    ajoute("Jean DUPONT",j(-2),j(2,9,30),Date.now()-3e3,"",{type:"Inhumation",statut:"En cours"});
    ajoute("Rose DÉMO",j(-6),j(-3,14,30),Date.now()-4e3,"",{type:"Crémation",statut:"En cours",suivis:["urne"]});
    /* le même jeu d'exemples que la page du défunt, Suivis et À faire (lib/appels.js) : on les retrouve en tapant leur nom */
    ajoute("Jeanne EXEMPLE",j(-1),"",Date.now()-5e3,"",{type:"Crémation",statut:"En cours"}); ajoute("Lucie EXEMPLE",j(-5),j(-1,15),Date.now()-6e3,"",{type:"Crémation",statut:"En cours",suivis:["urne","keskastel"]});
    [["Louis EXEMPLE",-49,-45,"Inhumation",["gravure","medaillon","keskastel"]],["Anne EXEMPLE",-54,-50,"Inhumation",["gravure","keskastel"]],["Henri EXEMPLE",-64,-60,"Crémation",["urne","gravure","medaillon"]],
     ["Odile EXEMPLE",-44,-40,"Crémation",["urne","medaillon"]],["Marc EXEMPLE",-94,-90,"Crémation",["urne","medaillon","keskastel"]],["Émile EXEMPLE",-84,-80,"Inhumation",["keskastel"]]]
      .forEach(function(x,i){ ajoute(x[0],j(x[1]),j(x[2],10),Date.now()-864e5*(30+i),"",{type:x[3],statut:"En cours",suivis:x[4]}); }); }
  function fini(){ enCours(); chercher(); }
  /* 21/12/2026 (l'agence, pack rapide) : poste pas relié à contact@ = un gros bouton calme au lieu d'un écran vide.
     La connexion Microsoft est préparée dès l'affichage du bouton, pour que la fenêtre s'ouvre dans le clic (sinon le navigateur la bloque) ;
     fenêtre bloquée quand même = aller-retour Microsoft en page entière, retour ici tout seul. La session reste ensuite sur ce poste (localStorage). */
  var CO=null, TL=window.PFTEL||{oui:false,lieu:"Cet ordinateur",reprendre:function(){ return false; }}, BTN=TL.oui?"Se connecter":"Afficher le travail du jour", ICI=TL.lieu.replace(/^C/,"c");
  function preparer(){ if(CO||DEMO) return; CO="…";
    var fin=function(){ try{ var redir=/\.github\.io$/.test(location.hostname)?location.origin+"/pf-burkhard-outils/necro/":location.origin+location.pathname;
        var a=new msal.PublicClientApplication({auth:{clientId:"4a3e408f-1ab1-4027-9433-86e355b7007c",authority:"https://login.microsoftonline.com/4116a500-a5b1-4f83-8074-fb2462f505b4",redirectUri:redir},cache:{cacheLocation:"localStorage"}});
        Promise.resolve(a.initialize&&a.initialize()).then(function(){ return a.handleRedirectPromise(); }).catch(function(){}).then(function(){ CO=a; }); }catch(e){ CO=null; } };
    if(window.msal) fin(); else { var s=document.createElement("script"); s.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js"; s.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; s.crossOrigin="anonymous"; s.onload=fin; s.onerror=function(){ CO=null; }; document.head.appendChild(s); } }
  /* le bouton se pose en haut de « À faire aujourd'hui » : c'est là qu'on regarde, et « Rien de nouveau » y serait faux */
  function bouton(){ preparer(); var w=$("afw"); if(!w||$("pqCo")) return; var x=document.createElement("div"); x.className="pqCo"; x.id="pqCo";
    x.innerHTML='<b>'+TL.lieu+' n\'est pas encore relié à contact@</b><span>'+(TL.oui?'Un seul bouton':'Un clic, une seule fois')+' : les dossiers, le travail du jour et les rappels s\'affichent ici.</span><button type="button" id="pqCoB">'+BTN+'</button>';
    var ap=$("ap"); if(ap&&ap.parentNode===w) w.insertBefore(x,ap.nextSibling); else w.insertBefore(x,w.firstChild); w.classList.add("pqNonCo");
    $("pqCoB").onclick=connecter; }
  function connecter(){ var b=$("pqCoB"), rq={scopes:["Sites.Read.All"],loginHint:"contact@pf-burkhard.fr"};
    if(!CO||CO==="…"){ if(b) b.textContent="Un instant…"; preparer(); setTimeout(function(){ if(CO&&CO!=="…") connecter(); else if(b) b.textContent=BTN; },1200); return; }
    if(b){ b.disabled=true; b.textContent="Connexion Microsoft…"; }
    CO.acquireTokenPopup(rq).then(function(){ location.reload(); }).catch(function(e){
      if(/popup_window_error|empty_window_error|monitor_window_timeout/.test(String(e&&e.errorCode||""))){ CO.acquireTokenRedirect(Object.assign({redirectStartPage:location.href},rq)); return; }
      if(b){ b.disabled=false; b.textContent=BTN; } }); }
  if(DEMO){ demo(); fini(); return; }
  locaux(); fini();
  var dejaCo=false; try{ for(var i=0;i<localStorage.length;i++){ if(/login\.windows\.net|login\.microsoftonline/.test(localStorage.key(i))){ dejaCo=true; break; } } }catch(e){}
  if(!dejaCo){ ETAT="non"; fini(); return; }
  /* colonne de suivi de « Dossiers » (Urne, Gravure, Medaillon, Keskastel) : « ⏳ En cours », « 🟠 En attente », « 🔴 … » = encore en cours */
  function enSuivi(v){ v=String(v==null?"":v); return /cours|attente|⏳|alerte|retard|🔴|🟠|à faire/i.test(v)&&!/✅|termin/i.test(v); }
  /* « 18/12/2026 » + « 11h » / « 14 h 30 » (Info de dossier) → date */
  function dateFr(j,h){ var m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(j||"").trim()); if(!m) return "";
    var hh=/(\d{1,2})\s*h\s*(\d{2})?/i.exec(String(h||"")), d=new Date(+m[3],+m[2]-1,+m[1],hh?+hh[1]:0,hh&&hh[2]?+hh[2]:0); return isNaN(d)?"":d.toISOString(); }
  function go(){ (async function(){ var app=null, a=null; try{
      app=new msal.PublicClientApplication({auth:{clientId:"4a3e408f-1ab1-4027-9433-86e355b7007c",authority:"https://login.microsoftonline.com/4116a500-a5b1-4f83-8074-fb2462f505b4",redirectUri:location.origin+"/pf-burkhard-outils/necro/"},cache:{cacheLocation:"localStorage"}});
      if(app.initialize) await app.initialize(); a=app.getAllAccounts()[0]; if(!a){ ETAT="non"; fini(); return; }
      var t=(await app.acquireTokenSilent({scopes:["Sites.Read.All"],account:a})).accessToken;
      var u="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/Dossiers/items?$expand=fields($select=Title,Defunt,DateDeces,DateObseques,Cimetiere,TypeObseques,Statut,MajLe,NomNaissance,Agence,Urne,Gravure,Medaillon,Keskastel)&$top=999", TOUS=[];
      /* une ligne « Dossiers » au Statut « En cours » compte comme récente (date : MajLe, sinon la dernière modification) :
         un dossier tout juste créé, sans date de décès ni d'obsèques, s'affiche donc dans « Dossiers en cours » sur tous les postes */
      var prendre=function(it){ var f=it.fields||{}; if(!f.Defunt||(!TEST&&/SUPPRIMER/i.test(f.Defunt))) return;
        var m=new Date(f.MajLe||it.lastModifiedDateTime||it.createdDateTime||0).getTime(), lm=new Date(it.lastModifiedDateTime||0).getTime();
        var su=[]; [["Urne","urne"],["Gravure","gravure"],["Medaillon","medaillon"],["Keskastel","keskastel"]].forEach(function(c){ if(enSuivi(f[c[0]])) su.push(c[1]); });
        if(!TEST) idNote(cle(beau(f.Defunt)),it.id,f.DateDeces);
        ajoute(TEST?f.Defunt.replace(/^SUPPRIMER TEST\s+/i,""):f.Defunt,f.DateDeces,f.DateObseques,Math.max(m||0,lm||0),f.Statut==="En cours"?"recent":"",
          {nee:f.NomNaissance||"",type:f.TypeObseques||"",statut:f.Statut||"",suivis:su}); };
      while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error(r.status); var j=await r.json();
        (j.value||[]).forEach(function(it){ TOUS.push(it); prendre(it); });
        u=j["@odata.nextLink"]; }
      if(window.PFLISTE) PFLISTE.garder(TOUS);
      /* « Planning » : la crémation ou l'inhumation prévue (ou faite) fait foi pour le classement ; illisible = on garde « Dossiers » */
      try{ var up="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/Planning/items?$expand=fields($select=Title,TypeInter,Quand,Statut)&$top=999";
        while(up){ var rp=await fetch(up,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!rp.ok) break; var jp=await rp.json();
          (jp.value||[]).forEach(function(it){ var f=it.fields||{}, n=String(f.Title||""); if(!n||(!TEST&&/SUPPRIMER/i.test(n))) return;   /* même règle que « Dossiers » ci-dessus */
            var q=f.Quand?new Date(f.Quand):null; n=TEST?n.replace(/^SUPPRIMER TEST\s+/i,""):n; var k=cle(beau(n)); if(!k) return;
            (PL[k]=PL[k]||[]).push({type:f.TypeInter||"",q:q&&!isNaN(q)?q:null,statut:f.Statut||""});
            if(FIN.test(f.TypeInter||"")&&f.Statut!=="Annulé"&&q&&!isNaN(q)&&q.getTime()>Date.now()-45*864e5) ajoute(n,"","",0,"",{type:f.TypeInter}); });
          up=jp["@odata.nextLink"]; } }catch(e){ console.warn("planning",e); }
      ETAT="ok"; fini();
      /* créé sur ce poste quand il n'était pas connecté : inscrit maintenant (sans doublon, sans fenêtre Microsoft) */
      if(window.PFINSCRIT&&PFINSCRIT.attente({test:TEST}).length) PFINSCRIT.apresQui(function(){
        PFINSCRIT.inscrire({token:function(sc){ return app.acquireTokenSilent({scopes:sc,account:a}).then(function(x){ return x.accessToken; }); },dos:TOUS,test:TEST})
          .then(function(R){ R.dos.forEach(prendre); fini(); }).catch(function(e){ console.warn("inscription",e); }); });
      /* Info de dossier (liste) et registre commun des outils (Nécro, bons…) : un défunt saisi d'abord par la Nécro apparaît aussi */
      try{ var ui="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/InfoDossier/items?$expand=fields($select=Title,NeeNom,Obseques,CremaLe,CremaA,InhumLe,InhumA)&$top=999";
        while(ui){ var ri=await fetch(ui,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!ri.ok) break; var ji=await ri.json();
          (ji.value||[]).forEach(function(it){ var f=it.fields||{}; if(!TEST&&/SUPPRIMER/i.test(f.Title||"")) return; var cr=/cr[ée]m/i.test(f.Obseques||""), dt=cr?dateFr(f.CremaLe,f.CremaA):dateFr(f.InhumLe,f.InhumA);
            ajoute(f.Title,"",dt,new Date(it.lastModifiedDateTime||0).getTime(),"recent",{nee:f.NeeNom||"",type:dt?(cr?"Crémation":"Inhumation"):""}); }); ui=ji["@odata.nextLink"]; } }catch(e){}
      try{ var tf=(await app.acquireTokenSilent({scopes:["Files.ReadWrite"],account:a})).accessToken;
        var rr=await fetch("https://graph.microsoft.com/v1.0/me/drive/root:/"+["1 - OBSÈQUES","Dossiers des outils – ne pas modifier.json"].map(encodeURIComponent).join("/")+":/content",{headers:{Authorization:"Bearer "+tf},cache:"no-store"});
        if(rr.ok){ var L=await rr.json(); if(Array.isArray(L)) L.forEach(function(x){ if(!x||!x.nom) return; var n=(x.prenom||"")+" "+String(x.nom).toUpperCase(); if(!TEST&&/SUPPRIMER/i.test(n)) return;
          ajoute(n,x.dd||x.deces||x.dod||"",x.obs||x.cerDate||"",x.maj?new Date(x.maj).getTime():0,x.maj?"recent":""); }); } }catch(e){} }catch(e){ console.warn("dossiers",e); ETAT=/monitor_window_timeout|interaction|login|consent|no_tokens|token_expired|invalid_grant/i.test(String(e&&(e.errorCode||e.name)||""))?"non":"panne";
      if(ETAT==="non"&&app&&TL.reprendre(app,{scopes:["Sites.Read.All"],account:a||undefined,loginHint:"contact@pf-burkhard.fr"})) return; } LU=true; fini(); })(); }
  if(window.msal) go(); else { var s=document.createElement("script"); s.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js"; s.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; s.crossOrigin="anonymous"; s.onload=go; s.onerror=function(){ ETAT="panne"; fini(); }; document.head.appendChild(s); }
})();
