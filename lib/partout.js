/* 20/12/2026 — ce qui doit marcher pareil sur TOUTES les pages (retours de l'agence des 17 et 18/12), chargé par lib/style.js :
   1) Dates : JJ/MM/AAAA, les barres se posent toutes seules à la frappe (03071958 → 03/07/1958).
   2) Raccourcis « Aujourd'hui · Demain · Après-demain » sous les dates à venir (rendez-vous, dépôts, parutions…), jamais sous
      la naissance ni le décès ; « Hier · Aujourd'hui » sous ce qui est déjà fait (urne reçue le…).
   3) Fin claire : dès qu'un bon est parti (« ✅ Mail parti… ») : « ✅ C'est fait » 2 s, puis le dossier du défunt (ou l'accueil) — règle du 20/12.
   4) « ‹ Planning », « ‹ Jean DUPONT »… à côté de l'accueil : le lieu d'où l'on vient (PFNAV.lieu, règles de retour du 21/12 23 h 06).
   Rien n'est envoyé ni enregistré ici : on aide seulement la saisie. */
(function(){ if(window.PFPARTOUT) return; window.PFPARTOUT=1;
 var pad=function(n){ return String(n).padStart(2,"0"); };
 var fr=function(d){ return pad(d.getDate())+"/"+pad(d.getMonth()+1)+"/"+d.getFullYear(); };
 var iso=function(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); };
 var plus=function(n){ var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return d; };
 function texteLabel(i){ var c=i.closest(".dwrap")||i, l=c.previousElementSibling, t="";
   if(l&&/^(LABEL|B|SPAN|DIV|P)$/.test(l.tagName)&&l.textContent.length<80) t=l.textContent;
   if(!t&&i.id){ var f=document.querySelector('label[for="'+i.id+'"]'); if(f) t=f.textContent; }
   if(!t&&c.parentElement){ var g=c.parentElement.querySelector("label"); if(g) t=g.textContent; }
   var q=i.closest(".qz,.q,#qz"); if(!t&&q){ var h=q.querySelector("h2,h3,.qt,b"); if(h) t=h.textContent; }
   return (t+" "+(i.dataset.k||"")+" "+(i.dataset.dk||"")+" "+(i.dataset.hd||"")+" "+(i.id||"")+" "+(i.name||"")).trim(); }
 var JAMAIS=/naiss|\bn[ée]e?\b|n[ée]\(e\)|d[ée]c[èe]s|d[ée]c[ée]d|\bdn\b|\bdd\b|nvD[dn]|prD[dn]|deces|birth/i;
 var PASSE=/re[çc]ue?|faite?|pos[ée]e?|remise?|arriv[ée]|envoy[ée]|pay[ée]|encaiss|factur/i;
 function estDate(i){ return i&&i.tagName==="INPUT"&&!i.disabled&&!i.readOnly&&(i.type==="date"||i.dataset.date||i.dataset.dk||/jj\/mm/i.test(i.placeholder||"")); }
 /* 0) 20/12 (l'agence, « partout ») : plus aucun sélecteur de date ou d'heure : les cases natives deviennent des cases texte
    (JJ/MM/AAAA, heure « 1430 » → 14 h 30). La page continue de lire et d'écrire AAAA-MM-JJ et HH:MM comme avant. */
 var VD=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value");
 var brut=function(i){ return VD.get.call(i); };
 /* 29/12/2026 : année pas tapée = la plus proche (fin décembre « 2/1 » = l'an prochain ; début janvier « 30/12 » = l'an dernier), comme partout ailleurs */
 function annee(m,j){ var a=new Date(), y=a.getFullYear()-1; while(new Date(y,m-1,j)<new Date(a.getFullYear(),a.getMonth(),a.getDate()-60)) y++; return y; }
 function zero(v){ return String(v||"").replace(/^(\d)[\/.\-\s]/,"0$1/").replace(/^(\d\d)[\/.\-\s](\d)[\/.\-\s]/,"$1/0$2/"); }
 function lireDate(t){ var m=String(t||"").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m?m[3]+"-"+pad(+m[2])+"-"+pad(+m[1]):null; }
 function lireHeure(t){ var m=String(t||"").trim().match(/^(\d{1,2})\s*(?:h|:|\.)\s*(\d{2})?$/i)||String(t||"").trim().match(/^(\d{1,2})(\d{2})$/); return m&&+m[1]<24&&+(m[2]||0)<60?pad(+m[1])+":"+pad(+(m[2]||0)):null; }
 function enFr(v){ var m=String(v||"").match(/^(\d{4})-(\d{2})-(\d{2})$/); return m?m[3]+"/"+m[2]+"/"+m[1]:v; }
 function natif(i){ if(i._pfNat||(i.type!=="date"&&i.type!=="time")) return; var k=i.type, v=brut(i); i._pfNat=k;
   try{ i.type="text"; }catch(e){ return; }
   i.inputMode="numeric"; i.autocomplete="off"; if(!i.placeholder) i.placeholder=k==="date"?"JJ/MM/AAAA":"14 h 30"; if(k==="date") i.dataset.date="1";
   Object.defineProperty(i,"value",{configurable:true,
     get:function(){ var t=brut(this); return (k==="date"?lireDate(t):lireHeure(t))||""; },   // comme une case native : vide tant que ce n'est pas complet
     set:function(x){ VD.set.call(this,k==="date"?enFr(x):(lireHeure(x)?lireHeure(x).replace(/^0(\d)/,"$1").replace(":"," h "):x)); }});
   i.value=v;
   var net=function(){ var t=brut(i); if(k==="date"){ if(/^\d{4}-\d{2}-\d{2}$/.test(t)) VD.set.call(i,enFr(t)); }
     else if(/^\d{2}:\d{2}$/.test(t)) VD.set.call(i,t.replace(/^0(\d)/,"$1").replace(":"," h ")); };
   i.addEventListener("input",net); i.addEventListener("change",net);
   /* 28/12/2026 (l'agence : « quand on met 10 puis Entrée, ça met automatiquement 10 heures ») : un nombre seul est une heure, au clavier comme en quittant la case */
   i.addEventListener("keydown",function(e){ if(e.key==="Enter"&&k==="time") fini(); });
   i.addEventListener("blur",fini); function fini(){ var t=brut(i).trim(), ch=t;
     if(k==="date"){ var m=t.replace(/[.\-\s]/g,"/").match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/); if(m){ var y=m[3]?(m[3].length===2?"20"+m[3]:m[3]):String(annee(+m[2],+m[1])); ch=pad(+m[1])+"/"+pad(+m[2])+"/"+y; } }
     else { var h=lireHeure(/^\d{1,2}$/.test(t)?t+":":t.replace(/[:h.]\s*$/i,":").replace(/([:h.]\s*)(\d)$/i,function(x,a,b){ return a+"0"+b; })); if(h) ch=h.replace(/^0(\d)/,"$1").replace(":"," h "); }
     if(ch!==t){ VD.set.call(i,ch); i.dispatchEvent(new Event("input",{bubbles:true})); i.dispatchEvent(new Event("change",{bubbles:true})); } if(k==="time") signale(i,!!ch&&!lireHeure(ch)); }
 }
 /* une heure impossible (« 25 ») reste telle quelle, entourée ; rien n'est bloqué */
 function signale(i,mal){ if(window.PFMASK&&PFMASK.signale) PFMASK.signale(i,mal); }
 document.querySelectorAll('input[type=date],input[type=time]').forEach(natif);
 /* 1) les barres à la frappe, pour les cases de date en texte qui ne les posaient pas encore */
 document.addEventListener("input",function(e){ var i=e.target; if(!estDate(i)||i.type==="date"||i._pfm||i.dataset.dk||e.pfPartout) return;
   if(!/^insert/.test(e.inputType||"")) return; var raw=brut(i), d=zero(raw).replace(/\D/g,"");
   if(!/^[\d\/.\-\s]*$/.test(raw)||d.length<3) return; d=d.slice(0,8);
   var v=d.length<=2?d:d.length<=4?d.slice(0,2)+"/"+d.slice(2):d.slice(0,2)+"/"+d.slice(2,4)+"/"+d.slice(4);
   if(v!==raw){ VD.set.call(i,v); var ev=new Event("input",{bubbles:true}); ev.pfPartout=1; i.dispatchEvent(ev); } });
 /* 2) les raccourcis */
 function poser(i,d){ if(i.type==="date") i.value=iso(d); else i.value=fr(d);
   ["input","change"].forEach(function(t){ var ev=new Event(t,{bubbles:true}); ev.pfPartout=1; i.dispatchEvent(ev); });
   try{ i.dispatchEvent(new Event("blur")); i.dispatchEvent(new FocusEvent("focusout",{bubbles:true})); }catch(x){}
   var hd=i.dataset.dk&&document.querySelector('[data-hd="'+i.dataset.dk+'"]'); if(hd){ hd.value=iso(d); hd.dispatchEvent(new Event("change",{bubbles:true})); } }
 function raccourcis(i){ if(i._pfRac||i.offsetParent===null||i.classList.contains("hd")||i.dataset.hd) return; i._pfRac=1;
   var lab=texteLabel(i); if(JAMAIS.test(lab)) return;
   var hote=i.closest(".dwrap")||i, voisin=hote.nextElementSibling;
   if(voisin&&voisin.classList.contains("dq")) return;   /* 24/12 : Info de dossier propose seulement les jours possibles (lib/regles.js) */
   for(var v=voisin,k=0;v&&k<3;v=v.nextElementSibling,k++) if(!v.querySelector("input,select,textarea")&&v.querySelector("button")&&/(Demain|Aujourd)/.test(v.textContent||"")) return;   // la page a déjà ses raccourcis, même un peu plus bas (24/12 : ils étaient en double dans la Nécro)
   var L=PASSE.test(lab)&&!/repos|public/i.test(lab+" "+(i.dataset.dk||""))?[["Hier",-1],["Aujourd'hui",0]]:[["Aujourd'hui",0],["Demain",1],["Après-demain",2]];
   var b=document.createElement("div"); b.className="pfRac no-pf";
   b.innerHTML=L.map(function(x){ return '<button type="button" data-n="'+x[1]+'">'+x[0]+'</button>'; }).join("");
   b.addEventListener("mousedown",function(e){ e.preventDefault(); });
   b.addEventListener("click",function(e){ var t=e.target.closest("button"); if(!t) return; e.preventDefault(); poser(i,plus(+t.dataset.n)); });
   hote.parentNode.insertBefore(b,hote.nextSibling); }
 var att=0; function plan(){ if(att) return; att=requestAnimationFrame(function(){ att=0; balayer(); }); }
 function balayer(){ document.querySelectorAll("input").forEach(function(i){ natif(i); if(estDate(i)) raccourcis(i); }); }
 var st=document.createElement("style");
 st.textContent=".pfRac{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 4px}.pfRac button{border:1px solid #d2d2d7;background:#fff;color:#0071e3;border-radius:999px;padding:5px 12px;font:600 14px/1.2 -apple-system,system-ui,sans-serif;cursor:pointer}.pfRac button:hover{background:#eef5ff;border-color:#0071e3}@media print{.pfRac,#pfFin,#pfRet{display:none!important}}"
  +"#pfFin{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483000;display:flex;gap:10px;align-items:center;background:#fff;border:1px solid #d2d2d7;border-radius:18px;box-shadow:0 10px 36px rgba(0,0,0,.16);padding:10px;max-width:94vw}"
  +"#pfFin a{display:block;background:#0071e3;color:#fff;text-decoration:none;border-radius:14px;padding:14px 22px;font:700 19px/1.2 -apple-system,system-ui,sans-serif}#pfFin button{border:0;background:none;color:#6e6e73;font:600 15px -apple-system,system-ui,sans-serif;cursor:pointer;padding:8px}"
  +"#pfRet{margin-left:8px;text-decoration:none;color:#0071e3;font-weight:600;border:0;background:none;font:600 16px -apple-system,system-ui,sans-serif;cursor:pointer;min-height:44px;padding:6px 10px}";
 /* 3) fin claire après un envoi */
 var racine=(function(){ var s=document.querySelector('script[src*="lib/style.js"]'); return s?s.src.replace(/lib\/style\.js.*$/,""):"./"; })();
 function defunt(){ try{ var h=new URLSearchParams(location.hash.slice(1)); return (h.get("defunt")||"").trim(); }catch(e){ return ""; } }
 var FINI=/^\s*(✅ (Mail parti|Le mail est parti|Envoyé|Parti chez|Bon envoyé|Enregistré)|🧪 (TEST|Essai) : (le )?mail)/;
 var DEJA=/(dossier\.html|info-dossier\/|planning\/|missions\/|fiche-mission\.html|index\.html)$|\/$/;
 function fin(){ if(document.getElementById("pfFin")||DEJA.test(location.pathname)) return; var n=defunt(), q=location.search.indexOf("demo")>=0?"?demo=1":"";
   var a=n?racine+"dossier.html"+q+"#defunt="+encodeURIComponent(n):racine+q;
   /* 20/12 22 h 51 (règle de navigation unique, registre §11) : « ✅ C'est fait » 2 secondes, puis le profil du défunt (sans défunt : l'accueil) */
   if(window.PFNAV){ var nn=n||(window.PFSAISIE&&PFSAISIE.nomActuel&&PFSAISIE.nomActuel())||""; document.body.appendChild(Object.assign(document.createElement("i"),{id:"pfFin",hidden:true}));
     PFNAV.fait(nn?PFNAV.profil(nn,PFNAV.defunt().id):PFNAV.accueil(),nn?"Retour à la page "+PFNAV.de(nn):"Retour à l'accueil"); return; }
   var b=document.createElement("div"); b.id="pfFin"; b.className="no-pf"; b.setAttribute("role","status");
   b.innerHTML='<a href="'+a+'">✓ C\'est fait · '+(n?'‹ Retour au dossier de '+n.replace(/[<>&"]/g,""):'‹ Retour à l\'accueil')+'</a><button type="button">Rester ici</button>';
   b.querySelector("button").onclick=function(){ b.remove(); }; document.body.appendChild(b); }
 function ecouter(){ new MutationObserver(function(M){ for(var k=0;k<M.length;k++){ var t=M[k].target, L=[t.nodeType===3?t.parentNode:t].concat([].slice.call(M[k].addedNodes||[]).map(function(n){ return n.nodeType===3?n.parentNode:n; }));
     for(var j=0;j<L.length;j++){ var x=L[j];
       if(x&&x.id!=="pfFin"&&FINI.test(x.textContent||"")&&(x.textContent||"").length<400&&!/⚠️|rien n.est parti/i.test(x.textContent||"")){ fin(); return; } } } plan(); })
   .observe(document.body,{childList:true,subtree:true,characterData:true}); }
 /* 4) « ‹ Retour » à côté de l'accueil */
 function retour(){ if(document.getElementById("pfRet")) return; if(window.parent!==window) return;   /* 20/12 : dans une page (fiche dans Fiches mission), le retour est celui de la page autour : pas de 2e « ‹ Retour » */ if(!window.PFNAV) return; var R=PFNAV.lieu.retour();   /* 21/12 23 h 06 : le nom du lieu, plus « ‹ Retour » ; venu de l'accueil : rien, 🏠 est juste à côté */
   /* 20/12 (règle de navigation, point 1) : ouverte sans page d'avant (lien d'un SMS, favori) mais pour un défunt → « ‹ Retour » = son profil */
   var nomD=""; try{ nomD=(new URLSearchParams(location.hash.slice(1)).get("defunt")||"").trim(); }catch(e){}
   if(!R&&(!nomD||/dossier\.html$/.test(location.pathname))) return;
   var h=document.querySelector("a.pfdHome, a.home, a.pfHome, nav.haut a, .bar a[href='../'], .bar a[href='./']"); if(!h) return;
   var deja=h.parentNode&&[].some.call(h.parentNode.children,function(c){ return /^\s*‹/.test(c.textContent||""); }); if(deja) return;
   var b=document.createElement("button"); b.type="button"; b.id="pfRet"; b.className="no-pf"; b.textContent="‹ "+(R?R.nom:"Sa page"); b.title="Revenir là où vous étiez";
   if(R) b.onclick=function(){ PFNAV.lieu.aller(); };
   else { b.title="Revenir à la page "+PFNAV.de(nomD); b.onclick=function(){ var q=/[?&]demo/.test(location.search)?"?demo=1":""; var u=racine+"dossier.html"+q+"#defunt="+encodeURIComponent(nomD); location.href=window.PFDOSNUM?PFDOSNUM.adresse(u):u; }; }
   h.parentNode.insertBefore(b,h.nextSibling); }
 function nav(){ if(window.PFNAV||document.querySelector('script[src*="lib/navigation.js"]')) return; var s=document.createElement("script"); s.src=racine+"lib/navigation.js"; s.onload=retour; document.head.appendChild(s); }
 /* 29/12/2026 : la frappe des heures et la touche Entrée (lib/saisie-rapide.js) sur toutes les pages, même celles qui ne l'avaient pas */
 function frappe(){ if(window.PFMASK||document.querySelector('script[src*="lib/saisie-rapide.js"]')) return; var s=document.createElement("script"); s.src=racine+"lib/saisie-rapide.js"; document.head.appendChild(s); }
 function go(){ document.head.appendChild(st); nav(); frappe(); balayer(); ecouter(); retour(); setTimeout(retour,700); }   /* 2e essai : la barre du haut (lib/dossier-barre.js) arrive parfois après */
 if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",go); else go();
})();
/* 21/12/2026 (grand audit 🟠 6) : hors connexion, 8 pages montraient seulement « Se connecter » : on pouvait croire qu'il n'y avait rien à faire.
   Partout, à côté du bouton « Se connecter » : une phrase qui dit pourquoi c'est vide et quoi faire. Rien n'est envoyé. */
(function(){ if(window.PFHORSCO) return; window.PFHORSCO=1;
 try{ if(new URLSearchParams(location.search).has("demo")) return; }catch(e){}
 var n=0;
 function voir(){ n++; var B=[].slice.call(document.querySelectorAll("button,a")).filter(function(b){ return /^\s*\W{0,3}\s*Se connecter\b/i.test(b.textContent||"")&&!b.closest("#pfqBox,.pfco,.pfcoF")&&b.offsetParent!==null&&b.getBoundingClientRect().height>0; });
  var deja=document.getElementById("pfHorsCo");
  if(!B.length){ if(deja) deja.remove(); return; }
  if(deja) return;
  var p=document.createElement("p"); p.id="pfHorsCo"; p.setAttribute("role","status");
  p.style.cssText="margin:10px 0;padding:12px 16px;border:1.5px solid #c9822b;border-radius:12px;background:#fff;color:#1d2b4a;font:500 16px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;max-width:640px";
  /* 29/12/2026 : un poste déjà relié (compte gardé ici) n'est pas « pas encore relié » : c'est une panne, ou une connexion à refaire */
  var relie=false; try{ relie=Object.keys(localStorage).some(function(k){ return k.indexOf("login.windows.net")>=0; }); }catch(e){}
  p.textContent=relie?"🔌 La liaison avec contact@ est coupée : la liste reste vide pour l'instant. Ce n'est pas qu'il n'y a rien à faire. Réessayez dans 1 minute, ou touchez « Se connecter »."
   :"🔌 Ce poste n'est pas encore relié à contact@ : la liste reste vide tant qu'on n'est pas connecté. Ce n'est pas qu'il n'y a rien à faire. Touchez « Se connecter ».";
  B[0].parentNode.insertBefore(p,B[0]); }
 var t=setInterval(function(){ try{ voir(); }catch(e){} if(n>40) clearInterval(t); },1500);
})();
