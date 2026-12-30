/* 22/12/2026 (l'agence : « il y a tellement de notifs qu'on fait tous OK, on valide, mais dans la finalité, on ne le fait pas » ; maquette
   « Faire, pas valider », carte « Oui, toute la liste ») : plus aucun bouton « OK » dans « À faire aujourd'hui ».
   - Une ligne a UN bouton bleu : il fait l'action. Elle part quand l'appli voit que c'est fait (mail parti, fiche sortie, réponse envoyée).
   - « ⋯ » : « Plus tard » (on dit quand, elle revient toute seule) ou « Fait autrement » (on dit comment).
   - Au 2e report : « Qu'est-ce qui bloque ? », et l'appli aide (écrire, demander l'info à l'autre agence, proposer la ligne aux autres).
   - Un appel : on dit comment il s'est passé (répondu, message laissé, pas de réponse).
   « Plus tard » ne vaut que pour la personne qui le choisit ; un appel sans réponse vaut pour tout le monde (personne ne rappelle deux fois).
   Une ligne ne peut pas être remise après son échéance (data-lim). Aucun compte par personne n'est montré, à personne.
   Rangé dans la liste « Cache appli », ligne « rappels », clé « tard » (lib/rappels.js : relu avant d'écrire, jamais deux écritures qui s'écrasent) :
     {clé de la ligne : {moi:{profil:retour}, n:{profil:nombre de reports}, tous:retour, aide:{par,le}, le,
      d:1er report, pq:ce qui bloque (jamais qui), ra:appels sans réponse, pris:{par,le} (« Je m'en occupe », lib/coince.js)}}
   Une ligne peut porter : data-cle (clé stable), data-lim (échéance, ISO), data-info (à savoir, rien à faire), un bouton data-fin (caché :
   il ferme la ligne quand on choisit « Fait autrement » ; data-fin="muet" = il n'écrit rien lui-même au Journal), data-comment (choix en plus),
   data-nom (à la place de « Fait autrement »), data-choix (à la place de tous les choix), data-garde (sans « Pas utile, retirer »), sur data-fin : data-direct (il s'annule lui-même).
   ?demo : gardé le temps de la visite, rien n'est écrit. */
(function(){
 "use strict";
 if(window.PFPLUS) return;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var JL=["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"], TOUJOURS="9999-01-01T00:00:00.000Z";
 var moi=function(){ try{ return (window.PFQUI&&PFQUI.get&&PFQUI.get())||localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } };
 var ferie=function(d){ return !!(window.PFOUBLI&&PFOUBLI.ferie(d)); };
 function matin(n,de){ var d=new Date(de||Date.now()); for(var i=0;i<n;i++){ do{ d.setDate(d.getDate()+1); }while(!d.getDay()||ferie(d)); } d.setHours(8,0,0,0); return d; }   /* n jours ouverts plus tard, 8 h (le samedi compte) */
 /* les moments proposés : 3 au plus, jamais après l'échéance de la ligne */
 function moments(lim,now){ now=now||new Date(); if(lim&&lim<=now) lim=null;   /* 29/12/2026 : l'heure est déjà passée (porteurs d'hier) : elle ne borne plus rien */
  var h=now.getHours(), L=[], a=function(t,d,dit){ if(!lim||d<lim) L.push({t:t,q:d,dit:dit}); };
  var apm=new Date(now); apm.setHours(14,0,0,0);
  if(h<12) a("Cet après-midi",apm,"Elle revient à 14 h"); else if(h<17) a("Dans 1 heure",new Date(+now+36e5),"Elle revient dans 1 heure");
  var d1=matin(1,now), d2=matin(2,now), n1=Math.round((new Date(d1).setHours(12)-new Date(now).setHours(12,0,0,0))/864e5);
  a(n1===1?"Demain matin":JL[d1.getDay()]+" matin",d1,"Elle revient "+(n1===1?"demain":JL[d1.getDay()].toLowerCase())+" à 8 h"); a(JL[d2.getDay()],d2,"Elle revient "+JL[d2.getDay()].toLowerCase()+" à 8 h");
  if(!L.length) L.push({t:"Dans 1 heure",q:new Date(+now+36e5),dit:"Elle revient dans 1 heure"});
  return L; }

 /* ---------- la mémoire partagée ---------- */
 function tard(){ return (window.PFRAPPELS&&PFRAPPELS.tard&&PFRAPPELS.tard())||{}; }
 function cle(x,b){ var t=x.dataset.pfgT!=null?x.dataset.pfgT:S((x.querySelector("b")||{}).textContent); return (b?b.id:"")+"|"+(x.dataset.cle||x.getAttribute("data-k")||x.getAttribute("data-id")||t); }
 function etat(e,p,now){ now=now||Date.now(); if(!e) return ""; if(e.tous&&Date.parse(e.tous)>now) return "cache";
  var q=e.moi&&e.moi[p||"?"]; if(q&&Date.parse(q)>now) return "cache"; if(e.aide&&e.aide.par!==(p||"?")&&Date.parse(e.aide.le)>now-3*864e5) return "aide"; return ""; }
 var cache=function(k){ return etat(tard()[k],moi())==="cache"; }, retiree=function(k){ var e=tard()[k]; return !!(e&&e.tous&&Date.parse(e.tous)>Date.now()); }, aide=function(k){ return etat(tard()[k],moi())==="aide"; };
 async function noter(k,change){ if(!window.PFRAPPELS||!PFRAPPELS.tardNoter) throw new Error("rechargez la page"); var avant=null;
  await PFRAPPELS.tardNoter(function(T){ var lim=Date.now()-45*864e5; Object.keys(T).forEach(function(x){ if(!(Date.parse(T[x].le)>lim)) delete T[x]; });
   var e=T[k]; avant=e?JSON.parse(JSON.stringify(e)):null; e=T[k]=e||{}; e.le=new Date().toISOString(); change(e); });
  if(window.PFJEU) PFJEU.ranger(true);
  return async function(){ await PFRAPPELS.tardNoter(function(T){ if(avant) T[k]=avant; else delete T[k]; }); if(window.PFJEU) PFJEU.ranger(true); }; }   /* rend de quoi annuler */
 var remettre=function(k,q,pq){ return noter(k,function(e){ var p=moi()||"?"; e.moi=e.moi||{}; e.n=e.n||{}; e.moi[p]=q.toISOString(); e.n[p]=(e.n[p]||0)+1; e.d=e.d||new Date().toISOString(); if(pq) e.pq=pq; delete e.aide; }); };
 var pourTous=function(k,q){ return noter(k,function(e){ e.tous=q===TOUJOURS?q:q.toISOString(); delete e.aide; }); };
 /* 23/12/2026 (l'agence : « des fois, il y a des trucs que c'est pas pertinent », « des retours en arrière plus facilement si on se trompe ») :
    « Retirer de la liste » vaut pour toute l'équipe ; « Annuler » tout de suite, ou « Remettre » plus tard (lignes mises de côté, en bas de la liste). */
 var retirer=function(k){ return {t:"Pas utile, retirer",retire:1,dit:"✓ Retirée de la liste",fn:function(){ return pourTous(k,TOUJOURS); }}; };
 var revenir=function(k){ return noter(k,function(e){ delete e.tous; if(e.moi) delete e.moi[moi()||"?"]; }); };
 var toast=function(m){ if(window.PFCONFIRME) PFCONFIRME.toast(m); };
 /* « ✓ … · Annuler », 10 secondes ; « defaire » qui rend false a ouvert sa propre fenêtre : rien n'est encore annulé (l'urne, dans Suivis) */
 function annulable(m,defaire){ var v=document.getElementById("pfptT"); if(v) v.remove(); var d=document.createElement("div"); d.id="pfptT"; if(document.getElementById("pfpt")) d.className="h"; d.setAttribute("role","status"); d.innerHTML='<style>#pfgToast{display:none!important}</style><span>'+esc(m)+'</span><button type="button">Annuler</button>';
  document.body.appendChild(d); var fin=setTimeout(function(){ d.remove(); },10000), b=d.querySelector("button");
  b.addEventListener("click",async function(){ clearTimeout(fin); b.disabled=true; try{ var r=await defaire(); d.remove(); if(r!==false) toast("✓ Annulé"); }catch(e){ d.remove(); toast("⚠️ Pas annulé : "+(window.PFLU?PFLU.dire(e):e&&e.message||e)); } }); }

 /* ---------- la petite fenêtre : une question, des réponses ---------- */
 var CSS="#pfpt{position:fixed;inset:0;background:rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;z-index:9998;padding:16px}"
  +"#pfpt .w{background:#fff;border-radius:24px;max-width:460px;width:100%;box-sizing:border-box;max-height:92vh;overflow:auto;padding:22px 24px;box-shadow:0 20px 60px rgba(0,0,0,.18);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#1f2f4d;font-size:17px;line-height:1.4}"
  +"#pfpt small{display:block;color:#5b6b85;font-size:15px;margin-right:44px;overflow-wrap:anywhere}#pfpt h3{margin:2px 44px 14px 0;font-size:22px;line-height:1.25;color:#1f2f4d}#pfpt .o{background:#f5f5f7;border-radius:16px;padding:12px 16px;margin:0 0 12px}#pfpt .o a{color:#0071e3;font-weight:700;text-decoration:none;white-space:nowrap}"
  +"#pfpt .bt{display:grid;gap:8px}#pfpt .bt button{border:0;border-radius:14px;padding:13px 16px;min-height:48px;font:inherit;font-weight:650;cursor:pointer;background:#f0f6ff;color:#0071e3;text-align:left}#pfpt .bt button.go{background:#0071e3;color:#fff}#pfpt .bt button:disabled{opacity:.5}"
  +"body:has(#pfpt,#pfptT,>[role=status]:not([id]):not([class])) #pfRetour{display:none!important}#pfpt .x{float:right;border:0;background:#f5f5f7;color:#6e6e73;border-radius:50%;width:36px;height:36px;min-width:36px!important;min-height:36px!important;padding:0!important;font-size:18px;cursor:pointer}#pfpt textarea{width:100%;box-sizing:border-box;font:inherit;border:1.5px solid #d2d2d7;border-radius:12px;padding:10px 12px;min-height:84px;margin:0 0 10px;color:inherit}#pfpt .er{color:#c4161c;font-size:15px;margin-top:10px}#pfpt .er:empty{display:none}"
  +"@media(max-width:700px){#pfpt{align-items:flex-end;padding:0}#pfpt .w{max-width:none;border-radius:24px 24px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom))}#pfptT.h{top:calc(12px + env(safe-area-inset-top));bottom:auto}}"
  +".fb [data-fin],.fb [data-ecrire]{display:none!important}.fb .ac button.pfptB{font-size:20px!important;line-height:1;min-width:40px;padding:8px 6px!important;color:#5b6b85!important;background:none!important;letter-spacing:.02em}.fb .ac button.pfptB:hover{background:#f2f2f7!important;border-radius:10px}"
  +"#pfptT{position:fixed;left:50%;bottom:calc(28px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;align-items:center;gap:6px;width:max-content;max-width:94vw;box-sizing:border-box;background:#fff;color:#1f2f4d;border-radius:16px;padding:6px 8px 6px 18px;font:600 16px -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;z-index:10001;box-shadow:0 8px 30px rgba(29,43,74,.25)}#pfptT button{flex:none;font:inherit;color:#0071e3;background:none;border:0;min-height:44px;padding:0 12px;cursor:pointer}"
  +".fb .ac button.pfptR{display:none}.fb>.pfpt-c .ac>:not(.pfptR){display:none!important}.fb>.pfpt-c .ac button.pfptR{display:inline-flex}"
  +".fb>div.pfg-loin{display:none!important}.fb>div.pfpt-a{background:#f0faf3!important}.fb .pfptA{display:block;font-size:14px;color:#187a33;font-weight:600}.fb>div.pfg-ens{border:0!important;background:none!important;box-shadow:none!important}.pfg-ens{display:flex;justify-content:center;padding:6px 0}.pfg-ens button{font:inherit;font-size:16px!important;font-weight:600;color:#0071e3!important;background:none!important;border:0;cursor:pointer;padding:10px 14px!important;min-height:44px}";
 if(!document.getElementById("pfptCss")){ var st=document.createElement("style"); st.id="pfptCss"; st.textContent=CSS; document.head.appendChild(st); }
 /* q = {sur, titre, html, champ (texte de départ), choix:[{t, go, fn(texte), dit, reste}]} ; fn réussie = la fenêtre se ferme, « dit » s'affiche */
 function question(q){ var v=document.getElementById("pfpt"), avant=document.activeElement; if(v) v.remove(); var w=document.createElement("div"); w.id="pfpt";
  w.innerHTML='<div class="w" role="dialog" aria-modal="true" aria-label="'+esc(q.titre)+'"><button type="button" class="x" aria-label="Fermer">✕</button>'+(q.sur?'<small>'+esc(q.sur)+'</small>':"")+'<h3>'+esc(q.titre)+'</h3>'+(q.html||"")
   +(q.champ!=null?'<textarea maxlength="200" aria-label="Votre mot"></textarea>':"")+'<div class="bt">'+q.choix.map(function(c,i){ return '<button type="button"'+(c.go?' class="go"':"")+' data-c="'+i+'">'+esc(c.t)+'</button>'; }).join("")+'</div><div class="er" role="alert"></div></div>';
  document.body.appendChild(w); var T=w.querySelector("textarea"); if(T){ T.value=q.champ; T.focus(); T.setSelectionRange(T.value.length,T.value.length); } else w.querySelector(".x").focus({preventScroll:true});
  var esk=function(e){ if(e.key==="Escape") fermer(); }, fermer=function(){ w.remove(); document.removeEventListener("keydown",esk); try{ if(avant&&avant.isConnected) avant.focus({preventScroll:true}); }catch(e){} }; document.addEventListener("keydown",esk);
  w.addEventListener("click",async function(e){ if(e.target===w||e.target.closest(".x")) return fermer(); var b=e.target.closest("[data-c]"); if(!b) return; var c=q.choix[+b.dataset.c], B=w.querySelectorAll(".bt button"), er=w.querySelector(".er");
   if(T&&!S(T.value)){ er.textContent="Écrivez votre mot."; T.focus(); return; }
   if(c.ouvre){ fermer(); return c.ouvre(); }
   B.forEach(function(x){ x.disabled=true; }); try{ var r=await c.fn(T?S(T.value):""); fermer(); if(c.dit){ if(typeof r==="function") annulable(c.dit,r); else toast(c.dit); } }catch(x){ B.forEach(function(y){ y.disabled=false; }); er.textContent="Pas enregistré : "+(window.PFLU?PFLU.dire(x):x&&x.message||x); } }); }

 /* ---------- « ⋯ » ----------
    29/12/2026 (l'agence : « on est surchargé là, il faut trouver un moyen de faire ça plus intuitivement ») : la grande carte de l'accueil (lib/a-faire-jeu.js) a ses deux
    boutons, sans passer par « ⋯ » : voie « tard » = remise au premier moment proposé, en un toucher, avec « Annuler » (la 2e fois : « Qu'est-ce qui bloque ? », comme avant) ;
    voie « fait » = tout droit si la ligne sait s'annuler (data-direct), sinon « Comment ? ». */
 function menu(x,b,nom,voie){ var k=cle(x,b), t=S(x.dataset.pfgT||(x.querySelector("b")||{}).textContent), fin=x.querySelector("[data-fin]"), q=x.dataset.lim?new Date(x.dataset.lim):null, lim=q&&!isNaN(q)?q:null;
  var e=tard()[k], n=(e&&e.n&&e.n[moi()||"?"])||0;
  var plus=function(){ return n?bloque():quand(); }, sauf=function(C){ return x.dataset.garde==null?C:C.filter(function(c){ return !c.retire; }); };   /* data-garde : la ligne parle de plusieurs familles, elle ne se retire pas */
  function quand(){ question({sur:t,titre:"On vous la remontre quand ?",choix:sauf(moments(lim).map(function(m){ return {t:m.t,dit:m.dit,fn:function(){ return remettre(k,m.q); }}; }).concat([retirer(k)]))}); }
  function bloque(){ var C=[], ec=x.querySelector("[data-ecrire]"), m=moments(lim), dem=m.filter(function(y){ return / matin$/.test(y.t); })[0]||m[0];
   if(ec) C.push({t:"La personne ne répond pas : lui écrire",ouvre:function(){ noter(k,function(e){ e.pq="la famille ne répond pas"; }).catch(function(){}); ec.click(); }});
   if(nom&&window.PFMOTS) C.push({t:"Il me manque une information",ouvre:function(){ question({sur:nom,titre:"Demander à l'autre agence",champ:"Il me manque : ",choix:[{t:"Envoyer le mot",go:1,dit:"✓ Mot envoyé. "+dem.dit,fn:async function(txt){ if(/:\s*$/.test(txt)) throw new Error("dites ce qu'il manque"); await PFMOTS.envoyer(nom,0,txt,{jeton:PFRAPPELS.jeton}); await remettre(k,dem.q,"il manque une information"); }}]}); }});
   C.push({t:"Je n'ai pas le temps",dit:"✓ Proposée aux autres : le premier disponible la prend",fn:function(){ return noter(k,function(e){ var p=moi()||"?"; e.moi=e.moi||{}; e.moi[p]=dem.q.toISOString(); e.d=e.d||new Date().toISOString(); e.pq="pas eu le temps"; e.aide={par:p,le:new Date().toISOString()}; }); }});
   C.push({t:"Rien ne bloque, plus tard",ouvre:quand},retirer(k));
   question({sur:t,titre:"Qu'est-ce qui bloque ?",choix:sauf(C)}); }
  function autrement(){ var L=fin.dataset.choix?fin.dataset.choix.split("|"):(fin.dataset.comment?fin.dataset.comment.split("|"):[]).concat(["Par téléphone","Sur place","Quelqu'un d'autre l'a fait"]);
   question({sur:t,titre:fin.dataset.choix?"Pourquoi ?":"Comment ?",choix:L.map(function(c){ return {t:c,fn:async function(){ fin.dataset.dit=c.toLowerCase();
     if(fin.dataset.fin==="muet"){ await pourTous(k,TOUJOURS); if(nom&&window.PFJOURNAL) await PFJOURNAL.noter({nom:nom,etat:"Info",libelle:(fin.dataset.nom||"Fait autrement")+" : "+(x.dataset.quoi||t),motif:"comment="+c.toLowerCase()},{jeton:PFRAPPELS.jeton}); }
     fin.click(); }}; })}); }
  if(voie==="fait"){ if(fin&&fin.dataset.direct!=null){ fin.click(); return Promise.resolve(); } autrement(); return Promise.resolve(); }
  if(voie==="tard"){ if(n){ bloque(); return Promise.resolve(); } var m1=moments(lim)[0]; return remettre(k,m1.q).then(function(d){ annulable(m1.dit,d); }); }
  if(!fin) return plus();
  question({sur:t,titre:"Pas maintenant ?",choix:[{t:"Plus tard",ouvre:plus},{t:fin.dataset.nom||"Fait autrement",ouvre:autrement},retirer(k)]}); }
 function decorer(x,b,nom){ var ac=x.querySelector(".ac"); if(!ac||x.dataset.info!=null||x.dataset.seul!=null) return; if(!ac.querySelector(".pfptB")){ var o=document.createElement("button"); o.type="button"; o.className="pfptB"; o.textContent="⋯"; o.setAttribute("aria-label","Pas maintenant"); o.title="Pas maintenant"; ac.appendChild(o); o.addEventListener("click",function(e){ e.preventDefault(); e.stopPropagation(); menu(x,b,x.dataset.pfptN||""); }); }
  x.dataset.pfptN=b&&b.id==="fbRap"?"":nom||"";   /* mails et rappels : le nom lu est celui de l'expéditeur, pas d'un défunt */
   var a=aide(cle(x,b)), s=x.querySelector(".pfptA"); x.classList.toggle("pfpt-a",a); if(a&&!s){ s=document.createElement("small"); s.className="pfptA"; s.textContent="🤝 À prendre : le premier disponible"; x.querySelector("div:not(.ac)").appendChild(s); } else if(!a&&s) s.remove(); }

 /* ---------- un appel : comment ça s'est passé ? ---------- */
 /* o = {k, titre, qui, nom (du défunt : son numéro se note s'il manque, lib/famille-tel.js), tel, html, repondu(), autres:[{t, ouvre|fn, dit}], rate(texte, retour) : trace au Journal} */
 function appel(o){ var tel=S(o.tel).replace(/[^\d+]/g,""), d2=matin(2), d1=matin(1), rate=function(txt,q){ return async function(){ if(o.rate) await o.rate(txt,q); var d=await noter(o.k,function(e){ e.tous=q.toISOString(); e.ra=(e.ra||0)+1; delete e.aide; }); return async function(){ await d(); if(o.rate) await o.rate("« "+txt+" » noté par erreur",q); }; }; };
  question({sur:o.titre,titre:"Comment s'est passé l'appel ?",html:'<div class="o">👪 '+esc(o.qui||"Famille")+" · "+(window.PFTELFAM?PFTELFAM.montrer(o.nom,o.tel):tel?'<a href="tel:'+esc(tel)+'">'+esc(o.tel)+'</a>':"numéro à chercher dans AVA")+'</div>'+(o.html||""),
   choix:[{t:"On m'a répondu",go:1,ouvre:o.repondu},{t:"Message laissé",dit:"✓ Noté. La ligne revient "+JL[d2.getDay()].toLowerCase(),fn:rate("message laissé",d2)},{t:"Pas de réponse",dit:"✓ Noté. La ligne revient "+JL[d1.getDay()].toLowerCase()+" matin",fn:rate("pas de réponse",d1)}].concat(o.autres||[])}); }

 window.PFPLUS={moments:moments,matin:matin,etat:etat,cle:cle,cache:cache,aide:aide,noter:noter,pourTous:pourTous,remettre:remettre,revenir:revenir,annulable:annulable,question:question,decorer:decorer,appel:appel,retiree:retiree,reprend:function(k){ var e=tard()[k]; return e&&e.moi&&Date.parse(e.moi[moi()||"?"])||0; },vite:menu,TOUJOURS:TOUJOURS};
})();
