/* Accueil : UNE porte = le nom du défunt (décision du 15/12/2026, 23 h 50).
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
  var norm=function(s){ return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
  var sansNee=function(s){ return String(s||"").replace(/\s+/g," ").trim().replace(/^(monsieur|madame|mademoiselle|mme\.?|mlle\.?|m\.)\s+/i,"").replace(/\s+n[ée]e\s+\S.*$/i,"").trim(); };
  var cle=function(s){ return norm(sansNee(s)).split(" ").filter(Boolean).sort().join(" "); };
  var cap=function(s){ return String(s||"").toLowerCase().replace(/(^|[\s\-'’])(\p{L})/gu,function(m,a,b){ return a+b.toUpperCase(); }); };
  /* « jean dupont » → Jean DUPONT ; « Jean Pierre DUPONT » → Jean Pierre DUPONT (même règle que dossier.html) */
  function beau(s){ var w=sansNee(s).split(" ").filter(Boolean), N=[], P=[];
    w.forEach(function(x){ (x.length>1&&x===x.toUpperCase()&&/\p{Lu}/u.test(x)?N:P).push(x); });
    if(!N.length&&w.length>1){ N=[w[w.length-1]]; P=w.slice(0,-1); } else if(!N.length){ N=w; P=[]; }
    var p=P.join(" "); if(p===p.toLowerCase()||p===p.toUpperCase()) p=cap(p);
    return (p?p+" ":"")+N.join(" ").toUpperCase(); }
  var lien=function(nom){ return "dossier.html"+SUITE+"#defunt="+encodeURIComponent(nom); };
  var lienNouveau=function(nom){ return lien(nom)+"&nouveau=1"; };   // la page du défunt l'inscrit dans « Dossiers » (lib/inscrire-dossier.js)
  var jfr=function(v){ if(!v) return ""; var d=new Date(v); return isNaN(d)?"":("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2); };

  var DOS=[], ETAT=DEMO?"ok":"attente";   // DOS = [{nom, dd, obs, t}]
  function ajoute(nom,dd,obs,t,loc){ nom=beau(nom); if(!nom) return; var k=cle(nom);
    for(var i=0;i<DOS.length;i++) if(DOS[i].k===k){ var x=DOS[i]; x.dd=x.dd||dd; x.obs=x.obs||obs; x.t=Math.max(x.t,t||0); x.loc=x.loc||loc; return; }
    DOS.push({k:k,nom:nom,dd:dd||"",obs:obs||"",t:t||0,loc:loc||""}); }
  function locaux(){ var lire=function(k){ try{ return JSON.parse(localStorage.getItem(k)||"null"); }catch(e){ return null; } };
    var n=lire("burkhard-necro-v4"); if(n&&(n.nom||n.prenom)) ajoute((n.prenom||"")+" "+String(n.nom||"").toUpperCase(),n.dod,n.cerDate,Date.now()-1,"brouillon");
    var i=lire("burkhard-info-dossier-v1"); if(i&&i.nom) ajoute(i.nom,i.deces,"",Date.now()-2,"brouillon");
    ["gravure","medaillon","urne","keskastel"].forEach(function(p){ var b=lire("burkhard-brouillon-"+p); if(b&&b.o&&Date.now()-(+b.t||0)<7*864e5&&(b.o.nom||b.o.prenom)) ajoute((b.o.prenom||"")+" "+String(b.o.nom||"").toUpperCase(),"","",+b.t||0,"brouillon"); });
    /* créé sur ce poste, pas encore inscrit dans « Dossiers » (poste pas connecté) : il reste visible ici */
    if(window.PFINSCRIT) PFINSCRIT.attente({test:TEST}).forEach(function(x){ ajoute(x.nom,"","",+x.t||0,"brouillon"); }); }

  /* ---------- résultats sous le champ ----------
     On tape comme on veut (ordre, majuscules, accents) : la recherche ignore tout ça.
     Les défunts trouvés = grandes lignes à toucher ; dessous, toujours, le gros bouton « ＋ Nouveau défunt : Prénom NOM ».
     Si des noms proches existent : « Est-ce lui ? » au-dessus, sans bloquer. */
  var INV=false;
  function propre(){ var w=sansNee(inp.value).split(" ").filter(Boolean); if(INV&&w.length>1) w=w.slice(1).concat(w[0]); return beau(w.join(" ")); }
  function chercher(){ var q=norm(inp.value), mots=q.split(" ").filter(Boolean);
    if(q.replace(/ /g,"").length<2){ res.innerHTML=""; res.hidden=true; return; }
    var T=DOS.filter(function(d){ var w=norm(d.nom).split(" "); return mots.every(function(m){ return w.some(function(x){ return x.indexOf(m)===0; }); }); }).slice(0,6);
    var nom=propre(), deja=T.some(function(d){ return d.k===cle(nom); }), h="";
    var complet=mots.length>=2&&mots.every(function(m){ return m.length>=2; });
    if(T.length) h+='<div class="pqT">'+(complet&&!deja?"Est-ce lui ?":T.length>1?"Touchez le bon défunt :":"Touchez-le pour ouvrir son dossier :")+'</div><div class="pqL">'+
      T.map(function(d){ return '<a class="pr" href="'+esc(lien(d.nom))+'"><b>'+esc(d.nom)+'</b><span>'+esc(sous(d))+'</span><em>Ouvrir ›</em></a>'; }).join("")+'</div>';
    if(!deja&&complet) h+='<a class="pqNew" href="'+esc(lienNouveau(nom))+'"><b>＋ Nouveau défunt : '+esc(nom)+'</b><span>'+(T.length?"Ce n\'est aucun de ceux-là : on crée son dossier.":"On crée son dossier, les dates viendront plus tard.")+'</span></a>'+
      (mots.length>=2?'<button type="button" class="pqInv">Prénom et nom inversés ? Toucher ici</button>':'');
    if(!deja&&!complet&&!T.length) h+='<div class="pqT">Pour un nouveau défunt : son prénom puis son nom, ex. Jean Dupont.</div>';
    res.innerHTML=h; res.hidden=!h;
    var b=res.querySelector(".pqInv"); if(b) b.onclick=function(){ INV=!INV; chercher(); inp.focus(); }; }
  function sous(d){ var a=[]; if(d.dd) a.push("décès "+jfr(d.dd)); if(d.obs) a.push("obsèques "+jfr(d.obs)); if(d.loc==="brouillon") a.push("en cours sur ce poste"); return a.join(" · ")||(d.loc==="recent"?"dossier en cours":"dossier existant"); }
  inp.addEventListener("input",function(){ INV=false; chercher(); });
  /* Entrée : ouvre le défunt s'il n'y en a qu'un ; sinon rien de surprenant */
  inp.addEventListener("keydown",function(e){ if(e.key!=="Enter") return; e.preventDefault(); var L=res.querySelectorAll(".pqL a.pr"); if(L.length===1) location.href=L[0].getAttribute("href"); });
  inp.form&&inp.form.addEventListener("submit",function(e){ e.preventDefault(); });
  try{ if(matchMedia("(pointer:fine)").matches&&innerWidth>700) inp.focus({preventScroll:true}); }catch(e){}

  /* ---------- dossiers en cours ---------- */
  function enCours(){ var now=Date.now(), L=DOS.filter(function(d){ var o=d.obs?new Date(d.obs).getTime():0, m=d.dd?new Date(d.dd).getTime():0;
      return d.loc==="brouillon"||(d.loc==="recent"&&d.t>now-15*864e5)||(o&&o>now-15*864e5)||(!o&&m&&m>now-30*864e5); })
      .sort(function(a,b){ return (b.t||0)-(a.t||0); }).slice(0,6);
    if(ETAT!=="ok"&&!L.length){ enc.innerHTML='<p class="vide">Les dossiers en cours s\'affichent ici dès que cet ordinateur est connecté à contact@. <a href="dossier.html'+SUITE+'">Se connecter et voir les dossiers ›</a></p>'; return; }
    if(!L.length){ enc.innerHTML='<p class="vide">Aucun dossier en cours. <a href="dossier.html'+SUITE+'">Tous les dossiers ›</a></p>'; return; }
    enc.innerHTML=L.map(function(d){ return '<a class="pr" href="'+esc(lien(d.nom))+'"><b>'+esc(d.nom)+'</b><span>'+esc(sous(d))+'</span><em>›</em></a>'; }).join("")+'<a class="tous" href="dossier.html'+SUITE+'">Tous les dossiers ›</a>'; }

  /* ---------- données ---------- */
  function demo(){ var j=function(n){ var d=new Date(); d.setDate(d.getDate()+n); if(n&&!d.getDay()) d.setDate(d.getDate()+(n<0?-1:1)); return d.toISOString(); };   /* même calcul que dossier.html : jamais un dimanche */
    ajoute("Paul DURAND",j(0),"",Date.now()-1e3); ajoute("Marie MARTIN",j(-1),j(3),Date.now()-2e3); ajoute("Jean DUPONT",j(-2),j(2),Date.now()-3e3); ajoute("Rose DÉMO",j(-6),j(-3),Date.now()-4e3);
    /* le même jeu d'exemples que la page du défunt, Suivis et À faire (lib/appels.js) : on les retrouve en tapant leur nom */
    ajoute("Jeanne EXEMPLE",j(-1),"",Date.now()-5e3); ajoute("Lucie EXEMPLE",j(-5),j(-1),Date.now()-6e3);
    [["Louis EXEMPLE",-49,-45],["Anne EXEMPLE",-54,-50],["Henri EXEMPLE",-64,-60],["Odile EXEMPLE",-44,-40],["Marc EXEMPLE",-94,-90],["Émile EXEMPLE",-84,-80]]
      .forEach(function(x,i){ ajoute(x[0],j(x[1]),j(x[2]),Date.now()-864e5*(30+i)); }); }
  function fini(){ enCours(); chercher(); }
  if(DEMO){ demo(); fini(); return; }
  locaux(); fini();
  var dejaCo=false; try{ for(var i=0;i<localStorage.length;i++){ if(/login\.windows\.net|login\.microsoftonline/.test(localStorage.key(i))){ dejaCo=true; break; } } }catch(e){}
  if(!dejaCo){ ETAT="non"; fini(); return; }
  function go(){ (async function(){ try{
      var app=new msal.PublicClientApplication({auth:{clientId:"4a3e408f-1ab1-4027-9433-86e355b7007c",authority:"https://login.microsoftonline.com/4116a500-a5b1-4f83-8074-fb2462f505b4",redirectUri:location.origin+"/pf-burkhard-outils/necro/"},cache:{cacheLocation:"localStorage"}});
      if(app.initialize) await app.initialize(); var a=app.getAllAccounts()[0]; if(!a){ ETAT="non"; fini(); return; }
      var t=(await app.acquireTokenSilent({scopes:["Sites.Read.All"],account:a})).accessToken;
      var u="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/Dossiers/items?$expand=fields($select=Title,Defunt,DateDeces,DateObseques,Statut,MajLe)&$top=999", TOUS=[];
      /* une ligne « Dossiers » au Statut « En cours » compte comme récente (date : MajLe, sinon la dernière modification) :
         un dossier tout juste créé, sans date de décès ni d'obsèques, s'affiche donc dans « Dossiers en cours » sur tous les postes */
      var prendre=function(it){ var f=it.fields||{}; if(!f.Defunt||(!TEST&&/SUPPRIMER/i.test(f.Defunt))) return;
        var m=new Date(f.MajLe||it.lastModifiedDateTime||it.createdDateTime||0).getTime(), lm=new Date(it.lastModifiedDateTime||0).getTime();
        ajoute(TEST?f.Defunt.replace(/^SUPPRIMER TEST\s+/i,""):f.Defunt,f.DateDeces,f.DateObseques,Math.max(m||0,lm||0),f.Statut==="En cours"?"recent":""); };
      while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error(r.status); var j=await r.json();
        (j.value||[]).forEach(function(it){ TOUS.push(it); prendre(it); });
        u=j["@odata.nextLink"]; }
      ETAT="ok"; fini();
      /* créé sur ce poste quand il n'était pas connecté : inscrit maintenant (sans doublon, sans fenêtre Microsoft) */
      if(window.PFINSCRIT&&PFINSCRIT.attente({test:TEST}).length) PFINSCRIT.apresQui(function(){
        PFINSCRIT.inscrire({token:function(sc){ return app.acquireTokenSilent({scopes:sc,account:a}).then(function(x){ return x.accessToken; }); },dos:TOUS,test:TEST})
          .then(function(R){ R.dos.forEach(prendre); fini(); }).catch(function(e){ console.warn("inscription",e); }); });
      /* Info de dossier (liste) et registre commun des outils (Nécro, bons…) : un défunt saisi d'abord par la Nécro apparaît aussi */
      try{ var ui="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/InfoDossier/items?$expand=fields($select=Title)&$top=999";
        while(ui){ var ri=await fetch(ui,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!ri.ok) break; var ji=await ri.json();
          (ji.value||[]).forEach(function(it){ var f=it.fields||{}; if(!TEST&&/SUPPRIMER/i.test(f.Title||"")) return; ajoute(f.Title,"","",new Date(it.lastModifiedDateTime||0).getTime(),"recent"); }); ui=ji["@odata.nextLink"]; } }catch(e){}
      try{ var tf=(await app.acquireTokenSilent({scopes:["Files.ReadWrite"],account:a})).accessToken;
        var rr=await fetch("https://graph.microsoft.com/v1.0/me/drive/root:/"+["1 - OBSÈQUES","Dossiers des outils – ne pas modifier.json"].map(encodeURIComponent).join("/")+":/content",{headers:{Authorization:"Bearer "+tf},cache:"no-store"});
        if(rr.ok){ var L=await rr.json(); if(Array.isArray(L)) L.forEach(function(x){ if(!x||!x.nom) return; var n=(x.prenom||"")+" "+String(x.nom).toUpperCase(); if(!TEST&&/SUPPRIMER/i.test(n)) return;
          ajoute(n,x.dd||x.deces||x.dod||"",x.obs||x.cerDate||"",x.maj?new Date(x.maj).getTime():0,x.maj?"recent":""); }); } }catch(e){} }catch(e){ ETAT="non"; } fini(); })(); }
  if(window.msal) go(); else { var s=document.createElement("script"); s.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js"; s.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; s.crossOrigin="anonymous"; s.onload=go; s.onerror=function(){ ETAT="non"; fini(); }; document.head.appendChild(s); }
})();
