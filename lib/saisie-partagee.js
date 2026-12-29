/* 16/12/2026 (l'agence : « que ce qu'on rentre pour le défunt soit enregistré, même si on n'envoie rien »).
   UNE façon d'enregistrer pour toutes les fiches (Nécro & avis, bons, fiches mission ; l'Info de dossier le faisait déjà) :
   - ce qui est tapé et pas encore envoyé part tout seul, 3 secondes après la dernière frappe, dans le OneDrive de contact@
     (« 1 - OBSÈQUES › Saisies en cours – ne pas modifier », un petit fichier par défunt et par fiche, remplacé à chaque fois) ;
   - une pastille en bas à droite dit « ✓ Enregistré à 16 h 42 » ; le bouton « Enregistrer » le fait tout de suite ;
   - sur l'autre agence, la fiche rouverte pour ce défunt reprend ce qui a été tapé (la page appelle PFSAISIE.lire) ;
   - la page du défunt (dossier.html) liste « Commencé, pas encore envoyé » (PFSAISIE.liste) ;
   - une fois la fiche envoyée, le fichier est marqué « envoyé » et la ligne disparaît.
   Rien ne sort de l'agence (OneDrive de contact@). Jamais de fenêtre Microsoft : jeton pris en silence seulement ;
   pas connecté = gardé sur ce poste comme avant, et la pastille le dit.
   ?demo (ou promenade d'exemples) : rien n'est écrit, aucun appel réseau. ?test=… : fichiers « ⚠️ SUPPRIMER - TEST – … ».

   Page : PFSAISIE.suivre({page:"necro", titre:"Nécro & avis", lien:"necro/index.html",
                           prendre: () => ({nom:"Prénom NOM", d:{…}, envoye:false}) })   (nom vide = rien à enregistrer)
          PFSAISIE.envoye()            après un envoi réussi
          suivre({…, reprendre: d => …})  remplit la page avec d, quand l'autre agence avait déjà commencé (facultatif)
          PFSAISIE.maintenant(true)    → true = enregistré pour les deux agences ; false = gardé sur ce poste seulement
          PFSAISIE.local()             → "" ou pourquoi ce n'est que sur ce poste (« OneDrive ne répond pas »)
          PFSAISIE.lire(page, nom)     → {t, par, poste, envoye, d} ou null
          PFSAISIE.liste(nom)          → [{page, titre, lien, t, par, poste}] (pas encore envoyés, pour la page du défunt)
          PFSAISIE.memoire             → lire, ranger, effacer, lister une mémoire à côté des fiches (jamais dans « À reprendre »)
          PFSAISIE.tous()              → [{nom, titre, lien, t, par, poste}] (toute l'équipe, pour « À reprendre » de l'accueil)
   Info de dossier garde son propre enregistrement (fichier « NOM.json ») : elle appelle PFSAISIE.marque(t) et PFSAISIE.surForce(fn). */
(function(){
 "use strict";
 if(window.PFSAISIE) return;
 var DIR="1 - OBSÈQUES/Saisies en cours – ne pas modifier";
 var Q=(function(){ try{ return new URLSearchParams(location.search); }catch(e){ return new URLSearchParams(""); } })();
 function demo(){ try{ return Q.has("demo")||sessionStorage.getItem("pfb_demo")==="1"; }catch(e){ return Q.has("demo"); } }
 var TEST=Q.has("test"), PRE=TEST?"⚠️ SUPPRIMER - TEST – ":"";
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var norm=function(s){ return S(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
 var sansTest=function(s){ return String(s||"").replace(/^\s*(⚠️\s*)?SUPPRIMER\s*-?\s*TEST\s*[–-]?\s*/i,""); };
 var cle=function(s){ return norm(sansTest(s)).split(" ").filter(Boolean).sort().join(" "); };
 var fichierNom=function(nom){ return String(nom||"").normalize("NFC").replace(/[\\/:*?"<>|#%{}~&]/g," ").replace(/\s+/g," ").trim().toUpperCase(); };
 /* Info de dossier (déjà en place depuis le 15/12) : « NOM.json » ; les autres fiches : « NOM – Titre.json » */
 var nomFichier=function(nom,titre){ return PRE+fichierNom(nom)+(titre?" – "+titre:"")+".json"; };
 var url=function(nf,suite){ return "https://graph.microsoft.com/v1.0/me/drive/root:/"+DIR.split("/").concat([nf]).map(encodeURIComponent).join("/")+":/"+(suite||"content"); };
 function qui(){ try{ return window.PFQUI&&PFQUI.get()||localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } }
 function poste(){ try{ var a=localStorage.getItem("pfb_agence"); return a==="Behren"||a==="Forbach"?a:""; }catch(e){ return ""; } }

 /* ---------- jeton (silencieux seulement) ---------- */
 var appP=null;
 function msalPret(){ if(window.msal) return Promise.resolve();
   return new Promise(function(ok,ko){ var s=document.querySelector('script[src*="msal-browser"]');
     if(!s){ s=document.createElement("script"); s.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js"; s.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; s.crossOrigin="anonymous"; document.head.appendChild(s); }
     var n=0, iv=setInterval(function(){ n++; if(window.msal){ clearInterval(iv); ok(); } else if(n>80){ clearInterval(iv); ko(new Error("msal")); } },100); }); }
 function app(){ if(appP) return appP;
   appP=msalPret().then(async function(){
     var redir=/\.github\.io$/.test(location.hostname)?location.origin+"/pf-burkhard-outils/necro/":location.origin+location.pathname;
     var a=new msal.PublicClientApplication({auth:{clientId:"4a3e408f-1ab1-4027-9433-86e355b7007c",authority:"https://login.microsoftonline.com/4116a500-a5b1-4f83-8074-fb2462f505b4",redirectUri:redir},cache:{cacheLocation:"localStorage"}});
     if(a.initialize) await a.initialize(); return a; });
   appP.catch(function(){ appP=null; }); return appP; }
 function dejaCo(){ try{ for(var i=0;i<localStorage.length;i++) if(/login\.windows\.net|login\.microsoftonline/.test(localStorage.key(i))) return true; }catch(e){} return false; }
 async function jeton(){ if(demo()) throw new Error("demo"); if(!dejaCo()) throw new Error("pas connecté");
   var a=await app(), c=a.getAllAccounts(); if(!c.length) throw new Error("pas connecté");
   var acc=c.find(function(x){ return /^contact@/i.test(x.username||""); })||c[0];
   return (await a.acquireTokenSilent({scopes:["Files.ReadWrite"],account:acc})).accessToken; }

 /* ---------- lire / écrire ---------- */
 async function ecrireFichier(nf,o){ var t=await jeton();
   var r=await fetch(url(nf)+"?@microsoft.graph.conflictBehavior=replace",{method:"PUT",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(o)});
   if(!r.ok) throw new Error("OneDrive "+r.status); }
 async function lireFichier(nf){ var t=await jeton(); var r=await fetch(url(nf),{headers:{Authorization:"Bearer "+t},cache:"no-store"});
   if(r.status===404) return null; if(!r.ok) throw new Error("OneDrive "+r.status); return r.json(); }
 var PAGES={};   // page → {titre, lien}
 async function lire(page,nom,titre){ if(demo()||!S(nom)) return null; var P=PAGES[page]||{};
   try{ var o=await lireFichier(nomFichier(nom,titre||P.titre||page)); if(!o||!o.d||cle(o.nom||"")!==cle(nom)) return null;
     LU[cle(nom)]=o; if(!o.envoye) dernier=signe(o.nom,0,o.d); return o; }catch(e){ console.warn("saisie partagée",e); return null; } }
 /* toutes les fiches commencées pour ce défunt et pas encore envoyées (Info de dossier comprise) */
 async function liste(nom){ if(demo()||!S(nom)) return []; var k=cle(nom), out=[];
   var t=await jeton();
   var u="https://graph.microsoft.com/v1.0/me/drive/root:/"+DIR.split("/").map(encodeURIComponent).join("/")+":/children?$top=999&$select=name,id,lastModifiedDateTime,file", F=[];
   while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(r.status===404) return []; if(!r.ok) throw new Error("OneDrive "+r.status);
     var j=await r.json(); F=F.concat(j.value||[]); u=j["@odata.nextLink"]; }
   F=F.filter(function(f){ if(!f.file||!/\.json$/i.test(f.name)) return false; var n=f.name.replace(/\.json$/i,"");
     if(TEST){ if(n.indexOf(PRE)!==0) return false; n=n.slice(PRE.length); } else if(/^⚠️/.test(n)) return false;
     return cle(n.split(" – ")[0])===k; });
   var L=await Promise.all(F.map(function(f){ return fetch("https://graph.microsoft.com/v1.0/me/drive/items/"+f.id+"/content",{headers:{Authorization:"Bearer "+t},cache:"no-store"})
     .then(function(x){ return x.ok?x.json():null; }).catch(function(){ return null; }).then(function(o){ return o?{f:f,o:o}:null; }); }));
   L.forEach(function(x){ if(!x||!x.o||x.o.envoye) return; var o=x.o, titre=o.titre||(/ – /.test(x.f.name)?x.f.name.replace(/\.json$/i,"").split(" – ").pop():"Info de dossier");
     var db=o.debut||{}; out.push({id:x.f.id,page:o.page||(titre==="Info de dossier"?"info-dossier":""),titre:titre,lien:o.lien||(titre==="Info de dossier"?"info-dossier/":""),t:+o.t||Date.parse(x.f.lastModifiedDateTime)||0,note:o.note||"",par:db.par||o.par||"",poste:db.poste||o.poste||""}); });
   return out.sort(function(a,b){ return b.t-a.t; }); }

 /* 20/12/2026 (règle de navigation, point 6 « À reprendre ») : les fiches commencées par TOUTE l'équipe et pas encore envoyées
    (ni jetées), tous défunts confondus, les plus récentes d'abord : pour l'accueil. 14 derniers jours, 60 fichiers lus au plus.
    En exemple (?demo) : un exemple inventé, pour voir la ligne. */
 async function tous(){ if(demo()) return [{nom:"Jean EXEMPLE",titre:"Commande",lien:"commander.html",page:"commander",t:Date.now()-40*6e4,par:"Alix",poste:"Behren"}];
   var t=await jeton();
   var r=await fetch("https://graph.microsoft.com/v1.0/me/drive/root:/"+DIR.split("/").map(encodeURIComponent).join("/")+":/children?$top=200&$orderby=lastModifiedDateTime desc&$select=name,id,lastModifiedDateTime,file",{headers:{Authorization:"Bearer "+t},cache:"no-store"});
   if(r.status===404) return []; if(!r.ok) throw new Error("OneDrive "+r.status);
   var lim=Date.now()-14*864e5, F=((await r.json()).value||[]).filter(function(f){ return f.file&&/\.json$/i.test(f.name)&&(TEST?f.name.indexOf(PRE)===0:!/^⚠️/.test(f.name))&&Date.parse(f.lastModifiedDateTime)>lim; }).slice(0,60);
   var L=await Promise.all(F.map(function(f){ return fetch("https://graph.microsoft.com/v1.0/me/drive/items/"+f.id+"/content",{headers:{Authorization:"Bearer "+t},cache:"no-store"})
     .then(function(x){ return x.ok?x.json():null; }).catch(function(){ return null; }).then(function(o){ return o?{f:f,o:o}:null; }); }));
   var out=[], vu={};
   L.forEach(function(x){ if(!x||!x.o||x.o.envoye||x.o.jete) return; var o=x.o, info=!o.titre, nom=S(info?(o.d&&o.d.nom)||o.nom:o.nom);
     if(!nom||!o.d||!Object.keys(o.d).length) return;
     var titre=o.titre||"Info de dossier", k=cle(nom)+"|"+titre; if(vu[k]) return; vu[k]=1; var db=o.debut||{};
     out.push({nom:nom,titre:titre,page:o.page||(info?"info-dossier":""),lien:o.lien||(info?"info-dossier/":""),t:+o.t||Date.parse(x.f.lastModifiedDateTime)||0,par:db.par||o.par||"",poste:db.poste||o.poste||""}); });
   return out.sort(function(a,b){ return b.t-a.t; }); }
 /* 16/12/2026 18 h 08 (l'agence : « il faut qu'on puisse supprimer ») : une fiche commencée qu'on ne veut plus.
    Le fichier n'est pas effacé : il est renommé « ⚠️ SUPPRIMÉ - … » (jamais relu, récupérable dans le OneDrive). */
 async function abandonner(id){ if(demo()) return true; if(!id) throw new Error("fichier inconnu"); var t=await jeton();
   var g=await fetch("https://graph.microsoft.com/v1.0/me/drive/items/"+id+"?$select=name",{headers:{Authorization:"Bearer "+t}}); if(!g.ok) throw new Error("OneDrive "+g.status);
   var n=(await g.json()).name||"fiche.json";
   var r=await fetch("https://graph.microsoft.com/v1.0/me/drive/items/"+id+"?@microsoft.graph.conflictBehavior=rename",{method:"PATCH",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({name:"⚠️ SUPPRIMÉ - "+n})});
   if(!r.ok) throw new Error("OneDrive "+r.status); return true; }
 /* ---------- pastille « ✓ Enregistré » + bouton « Enregistrer » ---------- */
 var pil=null, etiq=null, bout=null;
 function hhmm(t){ var d=new Date(t); return d.getHours()+" h "+("0"+d.getMinutes()).slice(-2); }
 function pastille(){ if(pil) return; if(!document.body){ document.addEventListener("DOMContentLoaded",pastille); return; }
   var st=document.createElement("style"); st.textContent="#pfSv{position:fixed;right:18px;bottom:18px;z-index:9990;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e5e5ea;border-radius:16px;padding:8px 8px 8px 14px;box-shadow:0 6px 24px rgba(0,0,0,.12);font:600 15px -apple-system,system-ui,'Segoe UI',sans-serif;color:#1d1d1f}"+
     "#pfSv .e{color:#6e6e73;font-weight:600}#pfSv .e.ok{color:#1a7f37}#pfSv .e.lo{color:#c25e00}#pfSv button{min-height:38px;padding:6px 14px;border:1.5px solid #0071e3;background:#fff;color:#0071e3;border-radius:12px;font:700 15px -apple-system,system-ui,'Segoe UI',sans-serif;cursor:pointer}"+
     "#pfSv button:active{transform:scale(.97)}#pfSv[hidden]{display:none}@media print{#pfSv{display:none!important}}@media (max-width:700px){#pfSv{right:10px;bottom:10px;font-size:14px}}";
   document.head.appendChild(st);
   pil=document.createElement("div"); pil.id="pfSv"; pil.hidden=true; pil.setAttribute("role","status");
   pil.innerHTML='<span class="e"></span><button type="button" title="Enregistrer maintenant, sans rien envoyer">Enregistrer</button>';
   etiq=pil.firstChild; bout=pil.lastChild; bout.onclick=function(){ maintenant(true); };
   document.body.appendChild(pil); }
 function dire(txt,cls){ pastille(); if(!pil) return; etiq.textContent=txt; etiq.className="e"+(cls?" "+cls:""); pil.hidden=false; }
 function marque(t){ dire("✓ Enregistré à "+hhmm(t||Date.now()),"ok"); }

 /* ---------- suivre une fiche ---------- */
 var CUR=null, tm=0, dernier="", force=null, enCours=null, LU={};
 /* 29/12/2026 (contrôle de toute l'appli) : UN BROUILLON COMMENCÉ N'EST JAMAIS REMPLACÉ PAR UNE FICHE PLUS VIDE.
    Le fichier est relu avant la première écriture, puis sa version est vérifiée à chaque fois. Pas lu = rien n'est écrit : la fiche reste sur ce poste, et c'est dit.
    Il contient des réponses qui ne sont pas ici → elles restent. Case par case : pas touchée ici, ou jamais remplie ici = la leur ; remplie des deux côtés = celle d'ici, qui est à l'écran. */
 var VU={}, RESTE={}, D0=null, LOCAL="";
 function rien(v){ return v==null||v===false||(typeof v==="string"&&!v.trim())||(typeof v==="object"&&Object.keys(v).every(function(k){ return rien(v[k]); })); }
 function fondre(vu,ici,lu){ var d={}, n=0, x=0, E=function(a,b){ return JSON.stringify(a)===JSON.stringify(b)||rien(a)&&rien(b); }, O=function(v){ return !!v&&typeof v==="object"&&!Array.isArray(v); }; vu=vu||{};
   Object.keys(Object.assign({},lu,ici)).forEach(function(k){ var a=ici[k], b=lu[k], v=vu[k], leur=false;
     if(!/^(_t|_tS|savedAt|par|date)$/.test(k)&&!E(a,b)&&!rien(b)&&!E(b,v)){ if(O(a)&&O(b)){ var F=fondre(O(v)?v:{},a,b); d[k]=F.d; n+=F.n; x+=F.x; return; } leur=rien(a)||E(a,v); if(leur) n++; else x++; }
     if(leur||a!==undefined) d[k]=leur?b:a; });
   return {d:d,n:n,x:x}; }   /* n : reprises de l'autre agence ; x : différentes des deux côtés, celle d'ici reste */
 /* la version du fichier et ce qu'il contient, une fois par fiche (dès la première frappe : prêt quand on enregistre) */
 function connaitre(nf){ if(!VU[nf]){ VU[nf]=(async function(){ var H={Authorization:"Bearer "+await jeton()}, m=await fetch(url(nf).replace(/:\/content$/,"")+"?$select=id,eTag",{headers:H,cache:"no-store"});
     if(m.status===404) return {e:null,o:null}; if(!m.ok) throw new Error("OneDrive "+m.status); return {e:(await m.json()).eTag||null,o:await lireFichier(nf)}; })(); VU[nf].catch(function(){ delete VU[nf]; }); } return VU[nf]; }
 async function ranger(nf,nom,o){ var k=cle(nom);
   for(var n=0;n<4;n++){ var v=await connaitre(nf), z=v.o, L=LU[k]; v.o=null;
     if(!o.envoye&&z&&z.d&&!z.envoye&&!z.jete&&cle(z.nom||"")===k&&!(L&&+L.t===+z.t)){ RESTE[nf]={d:z.d,vu:L?L.d:D0,o:z}; LU[k]=z; o.debut=debutDe(nom); }
     var R=RESTE[nf], F=R&&!o.envoye?fondre(R.vu,o.d,R.d):null; if(F&&F.n){ o.d=F.d; if(CUR.reprendre){ delete RESTE[nf]; try{ CUR.reprendre(F.d); if(window.PFNAV&&PFNAV.garde) PFNAV.garde("✓ Brouillon repris : commencé"+commence(R.o)+(F.x?". Réponses différentes : les vôtres restent":"")); }catch(e){ console.warn("reprise",e); RESTE[nf]=R; } } } else if(R) delete RESTE[nf];
     var r=await fetch(url(nf)+(v.e?"":"?@microsoft.graph.conflictBehavior=fail"),{method:"PUT",headers:Object.assign({Authorization:"Bearer "+await jeton(),"Content-Type":"application/json"},v.e?{"If-Match":v.e}:{}),body:JSON.stringify(o)});
     if(r.ok){ var j=await r.json().catch(function(){ return {}; }); if(j.eTag) VU[nf]=Promise.resolve({e:j.eTag,o:null}); else delete VU[nf]; return; }
     delete VU[nf]; if(r.status!==412&&r.status!==409) throw new Error("OneDrive "+r.status); }   // quelqu'un a écrit entre-temps : on relit et on refait
   throw new Error("OneDrive occupé"); }
 function commence(o){ var x=o.debut||o; return (x.par?" par "+x.par:"")+(x.poste?" à "+x.poste:""); }
 /* ce qui change à chaque lecture sans que rien n'ait été tapé (heure de la saisie, de l'enregistrement) ne compte pas */
 function signe(nom,env,d){ return JSON.stringify([cle(nom),env?1:0,d],function(k,v){ return k==="_tS"||k==="savedAt"||k==="_t"?undefined:v; }); }
 function debutDe(nom){ var x=LU[cle(nom)]; return x&&(x.debut||{par:x.par||"",poste:x.poste||"",t:+x.t||0}); }
 async function ecrire(clic){ if(!CUR) return true; var x; try{ x=CUR.prendre()||{}; }catch(e){ return false; }
   var nom=S(x.nom); if(!nom){ if(clic) dire("Tapez d'abord le nom du défunt","lo"); return false; }
   if(demo()){ if(clic) dire("Exemple : rien n'est enregistré",""); return true; }
   var o={v:1,t:Date.now(),par:qui(),poste:poste(),page:CUR.page,titre:CUR.titre,lien:CUR.lien,nom:nom,envoye:x.envoye?1:0,d:x.d||{}}; if(x.note&&!x.envoye) o.note=x.note;
   o.debut=debutDe(nom)||{par:o.par,poste:o.poste,t:o.t};   // « commencé par … » reste la 1re personne, même après une reprise
   var nf=nomFichier(nom,CUR.titre), sig=signe(nom,o.envoye,o.d); if(!clic&&sig===dernier) return !LOCAL;
   if(enCours) await enCours.catch(function(){});
   enCours=ranger(nf,nom,o);
   try{ await enCours; dernier=sig; LU[cle(nom)]=o; LOCAL=""; if(RESTE[nf]) dire("✓ Enregistré. Déjà commencée"+commence(RESTE[nf].o)+" : rouvrez la fiche pour tout voir","ok"); else marque(o.t);
     /* un défunt qu'on commence ici devient un dossier sur les 2 agences (sans doublon : lib/inscrire-dossier.js) */
     /* 20/12 (l'agence) : arrivé depuis le profil d'un défunt, un nom corrigé ne crée JAMAIS un 2e dossier : le défunt est renommé partout
        (lib/renommer.js), au clic sur Enregistrer ou à l'envoi ; en attendant, rien n'est créé au nouveau nom. */
     var chg=ORIG&&cle(ORIG)!==cle(nom)&&cle(ORIG).split(" ").some(function(w){ return w.length>1&&cle(nom).split(" ").indexOf(w)>=0; });   // un autre défunt (aucun mot commun) reste un nouveau dossier
     if(chg&&(clic||o.envoye)&&window.PFRENOM&&!TEST) renommerDepuis(nom,CUR.inscrire&&CUR.inscrire(x));
     else if(!chg) try{ var ch=!o.envoye&&CUR.inscrire&&CUR.inscrire(x); if(window.PFINSCRIT&&ch){ PFINSCRIT.noter(nom,{test:TEST,champs:ch}); inscrireUneFois(nom); } }catch(e){}
   }catch(e){ console.warn("saisie partagée",e); LOCAL=/connect/.test(e.message)?"Pas connecté à contact@":"OneDrive ne répond pas"; dire(/connect/.test(e.message)?"Gardé sur ce poste (pas connecté à contact@)":"Gardé sur ce poste (OneDrive injoignable)","lo"); }
   finally{ enCours=null; } return !LOCAL; }
 var ORIG=(function(){ try{ var h=new URLSearchParams(location.hash.slice(1)); return S(h.get("defunt")||new URLSearchParams(location.search).get("defunt")||""); }catch(e){ return ""; } })();
 var ORIGID=(function(){ try{ return +(new URLSearchParams(location.hash.slice(1)).get("id"))||0; }catch(e){ return 0; } })();
 async function renommerDepuis(nom,ch){ var ancien=ORIG; ORIG=nom;
   try{ var a=await app(), c=a.getAllAccounts(); if(!c.length){ ORIG=ancien; return; } var acc=c.find(function(x){ return /^contact@/i.test(x.username||""); })||c[0];
     var tk=function(sc){ return a.acquireTokenSilent({scopes:sc,account:acc}).then(function(r){ return r.accessToken; }); };
     await PFRENOM.renommer({ancien:ancien,nouveau:nom,id:ORIGID,champs:ch||{},par:qui()},tk); dire("✏️ Nom corrigé partout : « "+ancien+" » → « "+nom+" »","");
   }catch(e){ ORIG=ancien; console.warn("renommer",e); } }
 /* une fois par défunt et par ouverture de page : la ligne « Dossiers » est créée tout de suite (sans doublon : la liste est relue avant) */
 var FAITS={};
 async function inscrireUneFois(nom){ var k=cle(nom); if(FAITS[k]) return; FAITS[k]=1;
   try{ var a=await app(), c=a.getAllAccounts(); if(!c.length) return; var acc=c.find(function(x){ return /^contact@/i.test(x.username||""); })||c[0];
     var tk=function(sc){ return a.acquireTokenSilent({scopes:sc,account:acc}).then(function(r){ return r.accessToken; }); };
     var t=await tk(["Sites.Read.All"]), u="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/Dossiers/items?$expand=fields($select=Title,Defunt)&$top=999", dos=[];
     while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) return; var j=await r.json(); dos=dos.concat(j.value||[]); u=j["@odata.nextLink"]; }
     PFINSCRIT.apresQui(function(){ PFINSCRIT.inscrire({token:tk,dos:dos,test:TEST}).catch(function(e){ console.warn("inscription",e); }); });
   }catch(e){ FAITS[k]=0; console.warn("inscription",e); } }
 function bientot(){ clearTimeout(tm); tm=setTimeout(function(){ ecrire(false); },3000); if(demo()||!dejaCo()) return; try{ var n=S((CUR.prendre()||{}).nom); if(n) connaitre(nomFichier(n,CUR.titre)).catch(function(){}); }catch(e){} }
 /* ce que la page montrait avant le premier geste : ses réponses toutes faites ne comptent pas comme tapées */
 function avantGeste(){ if(D0||!CUR) return; try{ D0=JSON.parse(JSON.stringify((CUR.prendre()||{}).d||{})); }catch(e){ D0={}; } }
 function maintenant(clic){ clearTimeout(tm); if(force) return force(clic); return ecrire(!!clic); }
 function suivre(o){ CUR=o; PAGES[o.page]={titre:o.titre,lien:o.lien}; pastille();
   if(demo()) dire("Exemple : rien n'est enregistré","");
   else if(!dejaCo()) dire("Gardé sur ce poste (pas connecté à contact@)","lo");
   else dire("","");
   ["pointerdown","keydown"].forEach(function(ev){ window.addEventListener(ev,avantGeste,true); });
   ["input","change"].forEach(function(ev){ document.addEventListener(ev,function(e){ if(pil&&pil.contains(e.target)) return; bientot(); },true); });
   document.addEventListener("click",function(e){ if(pil&&pil.contains(e.target)) return; if(e.target.closest&&e.target.closest("button,[role=button],input[type=checkbox],input[type=radio],label")) bientot(); },true);
   window.addEventListener("pagehide",function(){ if(tm){ clearTimeout(tm); ecrire(false); } }); }
 /* après un envoi réussi : le fichier dit « envoyé », la ligne quitte la page du défunt */
 function envoye(){ if(!CUR||demo()) return; clearTimeout(tm); var x; try{ x=CUR.prendre()||{}; }catch(e){ return; } var nom=S(x.nom); if(!nom) return;
   var o={v:1,t:Date.now(),par:qui(),poste:poste(),page:CUR.page,titre:CUR.titre,lien:CUR.lien,nom:nom,envoye:1,d:x.d||{}}; o.debut=debutDe(nom)||{par:o.par,poste:o.poste,t:o.t};
   ecrireFichier(nomFichier(nom,CUR.titre),o).then(function(){ dernier=signe(nom,1,o.d); dire("✓ Envoyé","ok"); }).catch(function(e){ console.warn("saisie partagée (envoyée)",e); }); }
 /* 20/12 (règle de navigation, Annuler) : le brouillon est jeté : il quitte « À reprendre » sur les 2 agences (le fichier dit « jeté ») */
 function jeter(){ if(!CUR||demo()) return Promise.resolve(); clearTimeout(tm); var x; try{ x=CUR.prendre()||{}; }catch(e){ return Promise.resolve(); } var nom=S(x.nom); if(!nom) return Promise.resolve();
   var o={v:1,t:Date.now(),par:qui(),poste:poste(),page:CUR.page,titre:CUR.titre,lien:CUR.lien,nom:nom,envoye:1,jete:1,d:{}}; dernier=signe(nom,1,{});
   return ecrireFichier(nomFichier(nom,CUR.titre),o).catch(function(e){ console.warn("saisie partagée (jetée)",e); }); }
 function nomActuel(){ try{ return CUR?S((CUR.prendre()||{}).nom):""; }catch(e){ return ""; } }
 /* une page déjà rangée avec son propre enregistrement (Info de dossier) : la pastille et le bouton seulement */
 function surForce(fn){ force=fn; pastille(); if(demo()) dire("Exemple : rien n'est enregistré",""); else if(!dejaCo()) dire("Gardé sur ce poste (pas connecté à contact@)","lo"); else dire("",""); }
 function quand(t){ var d=new Date(t), a=new Date(); a.setHours(0,0,0,0); var j=new Date(d); j.setHours(0,0,0,0); var n=Math.round((a-j)/864e5);
   return (n===0?"aujourd'hui":n===1?"hier":"le "+("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2))+" à "+hhmm(t); }
 /* 29/12/2026 : une mémoire à côté des fiches (les bons, lib/fiche-bon.js), marquée « envoyé » pour ne jamais apparaître dans « À reprendre ».
    Son nom ne dit pas qui : « Dossier 12 – Bons.json ». Lecture ratée = rien n'est écrit (on n'efface pas ce qu'on n'a pas pu lire). */
 var memoire={
  lire:async function(c,titre){ if(demo()||!c) return null; var o=await lireFichier(PRE+c+" – "+titre+".json"); return o&&o.d||null; },
  ranger:async function(c,titre,nom,fn,memeDate){   /* memeDate : un ménage n'est pas une saisie, la date de la dernière saisie reste */
   if(demo()||!c) return null; var nf=PRE+c+" – "+titre+".json", o=await lireFichier(nf), d=fn(o&&o.d||{}); if(!d) return null;
   await ecrireFichier(nf,{v:1,t:memeDate&&o&&o.t||Date.now(),par:qui(),poste:poste(),page:"",titre:titre,lien:"",nom:S(nom),envoye:1,d:d}); return d; },
  effacer:async function(c,titre){ if(demo()||!c) return; var r=await fetch(url(PRE+c+" – "+titre+".json").replace(/:\/content$/,""),{method:"DELETE",headers:{Authorization:"Bearer "+await jeton()}});
   if(!r.ok&&r.status!==404) throw new Error("OneDrive "+r.status); },
  lister:async function(titre){ if(demo()) return []; var t=await jeton(), fin=" – "+titre+".json", F=[], u="https://graph.microsoft.com/v1.0/me/drive/root:/"+DIR.split("/").map(encodeURIComponent).join("/")+":/children?$top=999&$select=name,id,file";
   while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(r.status===404) return []; if(!r.ok) throw new Error("OneDrive "+r.status); var j=await r.json(); F=F.concat(j.value||[]); u=j["@odata.nextLink"]; }
   var out=[]; F=F.filter(function(f){ return f.file&&f.name.slice(-fin.length)===fin&&f.name.indexOf(PRE+"Dossier ")===0; });
   for(var i=0;i<F.length;i++){ var c=F[i].name.slice(PRE.length,-fin.length), o=await lireFichier(F[i].name); if(o&&o.d) out.push({c:c,o:o}); }
   return out; }};
 window.PFSAISIE={memoire:memoire,jeter:jeter,nomActuel:nomActuel,abandonner:abandonner,suivre:suivre,envoye:envoye,lire:lire,liste:liste,tous:tous,marque:marque,dire:dire,surForce:surForce,local:function(){ return LOCAL; },maintenant:maintenant,quand:quand,cle:cle,_nomFichier:nomFichier};
})();
