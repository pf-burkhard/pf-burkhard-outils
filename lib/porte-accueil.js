/* Accueil : UNE porte = le nom du défunt (décision du 15/12/2026, 23 h 50).
   On tape le nom : les dossiers déjà connus s'affichent dessous, et la dernière ligne propose toujours
   « ＋ Créer le dossier de Prénom NOM ». Même geste pour retrouver ou créer.
   Dessous : « Dossiers en cours » (les plus récents). Tout s'ouvre dans dossier.html#defunt=… (contrat de la porte).
   Lecture seule : liste SharePoint « Dossiers » si ce poste est DÉJÀ connecté à contact@ (rien n'est demandé ici),
   plus les brouillons de ce poste. Rien n'est créé ni écrit par cette page. ?demo = exemples inventés. */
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
  var jfr=function(v){ if(!v) return ""; var d=new Date(v); return isNaN(d)?"":("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2); };

  var DOS=[], ETAT=DEMO?"ok":"attente";   // DOS = [{nom, dd, obs, t}]
  function ajoute(nom,dd,obs,t,loc){ nom=beau(nom); if(!nom) return; var k=cle(nom);
    for(var i=0;i<DOS.length;i++) if(DOS[i].k===k){ var x=DOS[i]; x.dd=x.dd||dd; x.obs=x.obs||obs; x.t=Math.max(x.t,t||0); x.loc=x.loc||loc; return; }
    DOS.push({k:k,nom:nom,dd:dd||"",obs:obs||"",t:t||0,loc:loc||""}); }
  function locaux(){ var lire=function(k){ try{ return JSON.parse(localStorage.getItem(k)||"null"); }catch(e){ return null; } };
    var n=lire("burkhard-necro-v4"); if(n&&(n.nom||n.prenom)) ajoute((n.prenom||"")+" "+String(n.nom||"").toUpperCase(),n.dod,n.cerDate,Date.now()-1,"brouillon");
    var i=lire("burkhard-info-dossier-v1"); if(i&&i.nom) ajoute(i.nom,i.deces,"",Date.now()-2,"brouillon");
    ["gravure","medaillon","urne","keskastel"].forEach(function(p){ var b=lire("burkhard-brouillon-"+p); if(b&&b.o&&Date.now()-(+b.t||0)<7*864e5&&(b.o.nom||b.o.prenom)) ajoute((b.o.prenom||"")+" "+String(b.o.nom||"").toUpperCase(),"","",+b.t||0,"brouillon"); }); }

  /* ---------- résultats sous le champ ---------- */
  function chercher(){ var q=norm(inp.value), mots=q.split(" ").filter(Boolean);
    if(q.replace(/ /g,"").length<2){ res.innerHTML=""; res.hidden=true; return; }
    var T=DOS.filter(function(d){ var w=norm(d.nom).split(" "); return mots.every(function(m){ return w.some(function(x){ return x.indexOf(m)===0; }); }); }).slice(0,6);
    var nom=beau(inp.value), deja=T.some(function(d){ return d.k===cle(nom); }), h="";
    T.forEach(function(d){ h+='<a class="pr" href="'+esc(lien(d.nom))+'"><b>'+esc(d.nom)+'</b><span>'+esc(sous(d))+'</span><em>Ouvrir ›</em></a>'; });
    var complet=mots.length>=2&&mots.every(function(m){ return m.length>=2; });
    if(!deja&&!complet) h+='<div class="pr aide">Pour créer un dossier : le prénom puis le NOM, ex. Jean DUPONT.</div>';
    if(!deja&&complet) h+='<a class="pr new" href="'+esc(lien(nom))+'"><b>＋ Créer le dossier de '+esc(nom)+'</b><span>'+(T.length?"Ce n'est aucun de ceux-là : nouveau dossier.":ETAT==="ok"?"Aucun dossier à ce nom : on le crée.":"Si le dossier existe déjà, il s'ouvrira tel quel.")+'</span><em>›</em></a>';
    res.innerHTML=h; res.hidden=!h; }
  function sous(d){ var a=[]; if(d.dd) a.push("décès "+jfr(d.dd)); if(d.obs) a.push("obsèques "+jfr(d.obs)); if(d.loc==="brouillon") a.push("en cours sur ce poste"); return a.join(" · ")||"dossier existant"; }
  inp.addEventListener("input",chercher);
  inp.addEventListener("keydown",function(e){ if(e.key!=="Enter") return; e.preventDefault(); var a=res.querySelector("a.pr"); if(a) location.href=a.getAttribute("href"); });
  inp.form&&inp.form.addEventListener("submit",function(e){ e.preventDefault(); });

  /* ---------- dossiers en cours ---------- */
  function enCours(){ var now=Date.now(), L=DOS.filter(function(d){ var o=d.obs?new Date(d.obs).getTime():0, m=d.dd?new Date(d.dd).getTime():0;
      return d.loc==="brouillon"||(o&&o>now-15*864e5)||(!o&&m&&m>now-30*864e5); })
      .sort(function(a,b){ return (b.t||0)-(a.t||0); }).slice(0,6);
    if(ETAT!=="ok"&&!L.length){ enc.innerHTML='<p class="vide">Les dossiers en cours s\'affichent ici dès que cet ordinateur est connecté à contact@. <a href="dossier.html'+SUITE+'">Se connecter et voir les dossiers ›</a></p>'; return; }
    if(!L.length){ enc.innerHTML='<p class="vide">Aucun dossier en cours. <a href="dossier.html'+SUITE+'">Tous les dossiers ›</a></p>'; return; }
    enc.innerHTML=L.map(function(d){ return '<a class="pr" href="'+esc(lien(d.nom))+'"><b>'+esc(d.nom)+'</b><span>'+esc(sous(d))+'</span><em>›</em></a>'; }).join("")+'<a class="tous" href="dossier.html'+SUITE+'">Tous les dossiers ›</a>'; }

  /* ---------- données ---------- */
  function demo(){ var j=function(n){ var d=new Date(); d.setDate(d.getDate()+n); return d.toISOString(); };
    ajoute("Paul DURAND",j(0),"",Date.now()-1e3); ajoute("Marie MARTIN",j(-1),j(3),Date.now()-2e3); ajoute("Jean DUPONT",j(-2),j(2),Date.now()-3e3); ajoute("Rose DÉMO",j(-6),j(-3),Date.now()-4e3); }
  function fini(){ enCours(); chercher(); }
  if(DEMO){ demo(); fini(); return; }
  locaux(); fini();
  var dejaCo=false; try{ for(var i=0;i<localStorage.length;i++){ if(/login\.windows\.net|login\.microsoftonline/.test(localStorage.key(i))){ dejaCo=true; break; } } }catch(e){}
  if(!dejaCo){ ETAT="non"; fini(); return; }
  function go(){ (async function(){ try{
      var app=new msal.PublicClientApplication({auth:{clientId:"4a3e408f-1ab1-4027-9433-86e355b7007c",authority:"https://login.microsoftonline.com/4116a500-a5b1-4f83-8074-fb2462f505b4",redirectUri:location.origin+"/pf-burkhard-outils/necro/"},cache:{cacheLocation:"localStorage"}});
      if(app.initialize) await app.initialize(); var a=app.getAllAccounts()[0]; if(!a){ ETAT="non"; fini(); return; }
      var t=(await app.acquireTokenSilent({scopes:["Sites.Read.All"],account:a})).accessToken;
      var u="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/Dossiers/items?$expand=fields($select=Defunt,DateDeces,DateObseques)&$top=999";
      while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error(r.status); var j=await r.json();
        (j.value||[]).forEach(function(it){ var f=it.fields||{}; if(!TEST&&/SUPPRIMER/i.test(f.Defunt||"")) return; ajoute(f.Defunt,f.DateDeces,f.DateObseques,new Date(it.lastModifiedDateTime||it.createdDateTime||0).getTime()); });
        u=j["@odata.nextLink"]; }
      ETAT="ok"; }catch(e){ ETAT="non"; } fini(); })(); }
  if(window.msal) go(); else { var s=document.createElement("script"); s.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js"; s.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; s.crossOrigin="anonymous"; s.onload=go; s.onerror=function(){ ETAT="non"; fini(); }; document.head.appendChild(s); }
})();
