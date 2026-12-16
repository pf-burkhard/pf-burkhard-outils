/* 16/12/2026 18 h 59 (Nathan, oui sur carte) : la photo du défunt est GARDÉE avec lui et s'affiche partout à côté de son nom.
   - Rangée dans le OneDrive de l'agence (contact@) : « 11 - APPLI BURKHARD/Défunts/NOM Prénom/Photo.jpg » (dossier du défunt, rien ne sort de l'agence).
   - Affichée : en-tête de la page du défunt (#dN), bandeau du défunt (#pfdBan), recherches (accueil, Tous les dossiers,
     Info de dossier, Nécro et bons). Sans photo : un rond avec ses initiales.
   - La Nécro la range dès qu'on la dépose (et que le nom est connu), et la reprend sur un autre poste.
   Rien n'est écrit en version d'essai (?demo) ; en ?test, la photo est marquée « ⚠️ SUPPRIMER - TEST – ».
   API : window.PFPHOTO = { cle(nom), initiales(nom), ranger(nom, blob), blob(nom), a(nom), decorer() } */
(function(){
 if(window.PFPHOTO) return;
 var DOSSIER="11 - APPLI BURKHARD/Défunts";   /* 16/12 soir : la photo vit dans le dossier du défunt (Défunts › NOM Prénom › Photo.jpg) */
 var Q=new URLSearchParams(location.search);
 function demo(){ try{ return Q.has("demo")||sessionStorage.getItem("pfb_demo")==="1"; }catch(e){ return Q.has("demo"); } }
 function test(){ return Q.has("test"); }
 var CIV=/^(m\.|mme|mlle|monsieur|madame|mr)$/i;
 function mots(n){ return String(n||"").replace(/[·|(].*$/,"").replace(/[’']/g," ").split(/\s+/).filter(function(w){ return w&&!CIV.test(w)&&/\p{L}/u.test(w); }); }
 function plat(w){ return w.normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9-]/g,""); }
 /* clé sans ordre : « Gaetano MEDICO » = « MEDICO Gaetano » = « GAETANO MEDICO » */
 function cle(n){ return mots(n).map(plat).filter(Boolean).sort().join(" "); }
 function initiales(n){ var w=mots(n); if(!w.length) return "?";
   var P=w.find(function(x){ return /\p{Ll}/u.test(x); }), N=w.find(function(x){ return x===x.toUpperCase()&&/\p{Lu}/u.test(x); });
   var a=P&&N?[P,N]:w.slice(0,2); return a.map(function(x){ return x.charAt(0).toUpperCase(); }).join(""); }
 function nomDos(n){ return window.PFDOSSIER?PFDOSSIER.nomDossier(n):mots(n).join(" "); }
 function nomFichier(n){ return nomDos(n)+"/"+(test()?"⚠️ SUPPRIMER - TEST – ":"")+"Photo.jpg"; }
 function chemin(f){ return (DOSSIER+"/"+f).split("/").map(encodeURIComponent).join("/"); }

 /* ---------- jeton Microsoft (silencieux, même compte que les autres pages) ---------- */
 var appP=null;
 function dejaCo(){ try{ for(var i=0;i<localStorage.length;i++) if(/login\.windows\.net|login\.microsoftonline/.test(localStorage.key(i))) return true; }catch(e){} return false; }
 function msalPret(){ if(window.msal) return Promise.resolve();
   return new Promise(function(ok,ko){ var s=document.querySelector('script[src*="msal-browser"]');
     if(!s){ s=document.createElement("script"); s.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js"; s.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; s.crossOrigin="anonymous"; document.head.appendChild(s); }
     var n=0, iv=setInterval(function(){ n++; if(window.msal){ clearInterval(iv); ok(); } else if(n>80){ clearInterval(iv); ko(new Error("msal")); } },100); }); }
 function app(){ if(appP) return appP;
   appP=msalPret().then(async function(){
     var redir=/^(nathanpetermann|pf-burkhard)\.github\.io$/.test(location.hostname)?location.origin+"/pf-burkhard-outils/necro/":location.origin+location.pathname;
     var a=new msal.PublicClientApplication({auth:{clientId:"4a3e408f-1ab1-4027-9433-86e355b7007c",authority:"https://login.microsoftonline.com/4116a500-a5b1-4f83-8074-fb2462f505b4",redirectUri:redir},cache:{cacheLocation:"localStorage"}});
     if(a.initialize) await a.initialize(); return a; });
   appP.catch(function(){ appP=null; }); return appP; }
 async function jeton(){ if(demo()) throw new Error("demo"); if(!dejaCo()) throw new Error("pas connecté");
   var a=await app(), c=a.getAllAccounts(); if(!c.length) throw new Error("pas connecté");
   var acc=c.find(function(x){ return /^contact@/i.test(x.username||""); })||c[0];
   return (await a.acquireTokenSilent({scopes:["Files.ReadWrite"],account:acc})).accessToken; }
 var G="https://graph.microsoft.com/v1.0/me/drive/root:/";

 /* ---------- les photos rangées : liste du dossier (une fois par minute), petites vignettes gardées sur le poste ---------- */
 var LISTE=null, LISTE_T=0, listeP=null, OBJ={};
 function vigCle(k){ return "pfph:"+k; }
 function vigLue(k){ try{ var v=localStorage.getItem(vigCle(k)); if(!v) return null; var o=JSON.parse(v); return o&&typeof o.u==="string"?o:null; }catch(e){ return null; } }
 function vigEcrite(k,u,m){ try{ localStorage.setItem(vigCle(k),JSON.stringify({u:u,m:m||"",t:Date.now()}));
     var ks=[]; for(var i=0;i<localStorage.length;i++){ var x=localStorage.key(i); if(/^pfph:/.test(x)) ks.push(x); }
     if(ks.length>120){ ks.map(function(x){ try{ return [x,JSON.parse(localStorage.getItem(x)).t||0]; }catch(e){ return [x,0]; } }).sort(function(a,b){ return a[1]-b[1]; }).slice(0,ks.length-120).forEach(function(x){ localStorage.removeItem(x[0]); }); }
   }catch(e){} }
 function liste(){ if(LISTE&&Date.now()-LISTE_T<60000) return Promise.resolve(LISTE); if(listeP) return listeP;
   listeP=(async function(){ try{ var t=await jeton(), out={}, u=G+chemin("").replace(/%2F$|\/$/,"")+":/children?$select=name,id,folder,lastModifiedDateTime&$top=999";
       while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(r.status===404) break; if(!r.ok) throw new Error("OneDrive "+r.status);
         var j=await r.json(); (j.value||[]).forEach(function(f){ if(f.folder) out[cle(f.name)]={id:f.id,m:f.lastModifiedDateTime||""}; }); u=j["@odata.nextLink"]; }
       LISTE=out; LISTE_T=Date.now(); return out; }
     catch(e){ return LISTE||null; } finally{ listeP=null; } })();
   return listeP; }
 function vignette(blob,cote){ return new Promise(function(ok){ var u=URL.createObjectURL(blob), im=new Image();
   im.onload=function(){ var s=Math.min(im.naturalWidth,im.naturalHeight), c=document.createElement("canvas"); c.width=c.height=cote;
     c.getContext("2d").drawImage(im,(im.naturalWidth-s)/2,Math.max(0,(im.naturalHeight-s)/2-s*0.08),s,s,0,0,cote,cote); URL.revokeObjectURL(u); try{ ok(c.toDataURL("image/jpeg",0.82)); }catch(e){ ok(null); } };
   im.onerror=function(){ URL.revokeObjectURL(u); ok(null); }; im.src=u; }); }
 function reduite(blob,max){ return new Promise(function(ok){ var u=URL.createObjectURL(blob), im=new Image();
   im.onload=function(){ var r=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement("canvas"); c.width=Math.round(im.naturalWidth*r); c.height=Math.round(im.naturalHeight*r);
     var x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u); c.toBlob(function(b){ ok(b||blob); },"image/jpeg",0.86); };
   im.onerror=function(){ URL.revokeObjectURL(u); ok(blob); }; im.src=u; }); }
 async function telecharger(k,id){ var t=await jeton(); var r=await fetch("https://graph.microsoft.com/v1.0/me/drive/items/"+encodeURIComponent(id)+":/Photo.jpg:/content",{headers:{Authorization:"Bearer "+t}});
   if(!r.ok) return null; return r.blob(); }
 /* adresse d'une petite image (vignette 160 px) pour ce nom, ou null */
 async function a(nom){ var k=cle(nom); if(!k) return null; var v=vigLue(k);
   var L=await liste(); if(!L) return v&&v.u||null; var f=L[k]; if(!f){ if(v) try{ localStorage.removeItem(vigCle(k)); }catch(e){} return null; }
   if(v&&v.m===f.m) return v.u||null;
   var b=await telecharger(k,f.id).catch(function(){ return null; }); if(!b){ vigEcrite(k,"",f.m); return null; }   /* dossier sans photo : noté, on ne redemande qu'au prochain changement du dossier */
   var u=await vignette(b,160); if(u){ vigEcrite(k,u,f.m); } return u; }
 /* la photo entière (pour la Nécro sur un autre poste), ou null */
 async function blob(nom){ var k=cle(nom); if(!k) return null; var L=await liste(); var f=L&&L[k]; if(!f) return null; return telecharger(k,f.id).catch(function(){ return null; }); }
 /* range la photo du défunt (remplace l'ancienne) */
 async function ranger(nom,b){ var k=cle(nom); if(!k||!b||demo()) return false; var t=await jeton(), petite=await reduite(b,1000);
   var r=await fetch(G+chemin(nomFichier(nom))+":/content?@microsoft.graph.conflictBehavior=replace",{method:"PUT",headers:{Authorization:"Bearer "+t,"Content-Type":"image/jpeg"},body:petite});
   if(!r.ok) throw new Error("OneDrive "+r.status);
   var j=await r.json().catch(function(){ return {}; });
   if(!test()){ var u=await vignette(petite,160); if(u) vigEcrite(k,u,j.lastModifiedDateTime||""); if(LISTE) delete LISTE[k]; LISTE_T=0; }
   decorer(true); return true; }

 /* ---------- le rond : photo ou initiales ---------- */
 var st=document.createElement("style");
 st.textContent='.pfPh{display:inline-flex!important;align-items:center;justify-content:center;flex:0 0 auto!important;width:40px!important;height:40px!important;min-width:0!important;padding:0!important;border-radius:50%;background:#eef0f4 center/cover no-repeat;color:#6e6e73;font:700 15px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;letter-spacing:.3px;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.14);vertical-align:middle;margin-right:12px;overflow:hidden}'
  +'.pfPh.ok{color:transparent}.pfPh.g{width:72px!important;height:72px!important;font-size:24px;margin-right:16px}.pfPh.p{width:34px!important;height:34px!important;font-size:13px;margin-right:10px}'
  +'.pqL a.pr.pfPhRow{justify-content:flex-start!important}.pqL a.pr.pfPhRow>b{flex:1;text-align:left}'
  +'.pfPhRow{display:flex!important;align-items:center}.pfPhRow>.pfPhT{flex:1;min-width:0}'
  +'#dT.pfPhH{display:flex;align-items:center}'
  +'@media print{.pfPh{display:none!important}}';
 (document.head||document.documentElement).appendChild(st);
 function rond(nom,taille){ var s=document.createElement("span"); s.className="pfPh"+(taille?" "+taille:""); s.setAttribute("aria-hidden","true"); s.textContent=initiales(nom); s.dataset.k=cle(nom);
   a(nom).then(function(u){ if(u&&s.dataset.k===cle(nom)){ s.style.backgroundImage='url("'+u+'")'; s.classList.add("ok"); } }).catch(function(){}); return s; }
 function texte(el){ var t=""; for(var n=el.firstChild;n;n=n.nextSibling){ if(n.nodeType===3) t+=n.nodeValue; else if(n.nodeType===1&&/^(B|STRONG)$/.test(n.tagName)) t+=n.textContent; if(t.trim()&&n.nodeType===1&&/^(SMALL|SPAN|EM|BR)$/.test(n.tagName)) break; } return t.replace(/^[^\p{L}]+/u,"").trim(); }
 /* chaque endroit où un nom de défunt s'affiche : où lire le nom, où poser le rond */
 var CIBLES=[
  {s:"#dN", nom:function(e){ return e.textContent; }, taille:"g", poser:function(e,r){ var h=e.closest("h1")||e.parentNode; h.classList.add("pfPhH"); h.insertBefore(r,h.firstChild); }},
  {s:"#pfdBan .pfdN", nom:function(e){ return e.textContent; }, taille:"p", poser:function(e,r){ var p=e.previousElementSibling; if(p&&/🕊/.test(p.textContent)) p.style.display="none"; e.parentNode.insertBefore(r,e); }},
  {s:".pqL a.pr", nom:function(e){ var b=e.querySelector("b"); return b?b.textContent:""; }},
  {s:"#liste a.row", nom:function(e){ var b=e.querySelector(".rn b"); return b?b.textContent:""; }},
  {s:".pfdMenu button[data-i]", nom:function(e){ return texte(e); }, taille:"p"},
  {s:".acl div[data-n]", nom:function(e){ if(e.dataset.n==="-1") return ""; return texte(e); }, taille:"p", seul:function(){ return !!document.querySelector('.acl .aclT'); }}
 ];
 function decorer(force){ CIBLES.forEach(function(c){ if(c.seul&&!c.seul()) return; document.querySelectorAll(c.s).forEach(function(e){ var n=(c.nom(e)||"").trim(), k=cle(n);
     var old=e.__pfph; if(!k){ if(old){ old.remove(); e.__pfph=null; } return; }
     if(old&&old.dataset.k===k&&old.isConnected&&!force) return; if(old) old.remove();
     var r=rond(n,c.taille); e.__pfph=r; if(c.poser) c.poser(e,r); else { e.classList.add("pfPhRow"); e.insertBefore(r,e.firstChild); } }); }); }
 var rq=0; new MutationObserver(function(){ if(rq) return; rq=requestAnimationFrame(function(){ rq=0; decorer(false); }); }).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
 document.addEventListener("DOMContentLoaded",function(){ decorer(false); });
 window.PFPHOTO={cle:cle,initiales:initiales,ranger:ranger,blob:blob,a:a,decorer:decorer,rond:rond};
})();
