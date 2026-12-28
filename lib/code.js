/* 28/12/2026 (la direction : « un code à 4 chiffres pour rentrer sur mon profil ») — LE CODE, un raccourci sur SON appareil.
   Il se choisit après une vraie connexion Microsoft (lib/verrou.js), jamais avant, et ne vaut que sur cet appareil. Rien n'en part :
   localStorage « pfb_code » = {k:clé de la personne, s:sel, h:empreinte, n:erreurs, t:date} ; le code lui-même n'est écrit nulle part.
   5 erreurs, ou 30 jours : effacé, Microsoft est redemandé. À réserver à un appareil à soi : sur un poste partagé, une empreinte de
   4 chiffres se retrouve par qui sait s'y prendre. Ce que l'appli lit avec le compte de l'agence reste, lui, lisible avec ce compte.
   PFCODE.a(k) : un code valable ici ? · PFCODE.ok(k) : déjà tapé (cette ouverture, 30 minutes au plus)
   PFCODE.demander(k) → true | "microsoft" (oublié, ou trop d'erreurs) | false (annulé) · PFCODE.creer(k) → true | false · PFCODE.fermer() · PFCODE.oublier() */
(function(){
 "use strict";
 if(window.PFCODE) return;
 var K="pfb_code", OK="pfb_code_ok", MAX=5, DUREE=30*864e5, CALME=30*60e3;
 function lire(){ try{ var o=JSON.parse(localStorage.getItem(K)||"null"); return o&&o.k&&o.s&&o.h?o:null; }catch(e){ return null; } }
 function ecrire(o){ localStorage.setItem(K,JSON.stringify(o)); }
 function a(k){ var o=lire(); return !!o&&!!k&&o.k===k&&(o.n||0)<MAX&&Date.now()-o.t<DUREE; }
 function ok(k){ try{ var o=JSON.parse(sessionStorage.getItem(OK)||"null"); return a(k)&&!!o&&o.k===k&&Date.now()-o.t<CALME; }catch(e){ return false; } }
 function noter(k){ try{ sessionStorage.setItem(OK,JSON.stringify({k:k,t:Date.now()})); }catch(e){} }
 function fermer(){ try{ sessionStorage.removeItem(OK); }catch(e){} }
 function oublier(){ fermer(); try{ localStorage.removeItem(K); }catch(e){} }
 var hex=function(b){ return [].map.call(new Uint8Array(b),function(x){ return ("0"+x.toString(16)).slice(-2); }).join(""); };
 async function empreinte(code,sel){ var te=new TextEncoder(), c=await crypto.subtle.importKey("raw",te.encode(code),"PBKDF2",false,["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:te.encode(sel),iterations:600000},c,256)); }

 function css(){ if(document.getElementById("pfcoS")) return; var s=document.createElement("style"); s.id="pfcoS";
  s.textContent="#pfco{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;background:#f5f5f7;color:#1d1d1f;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;text-align:center}#pfco>div{width:100%;max-width:300px;margin:auto}"
   +"#pfco h2{margin:0 0 6px;padding:0;font-size:25px;line-height:1.2;color:#1d1d1f;background:none;border:0}#pfco p{margin:0;min-height:44px;font-size:16px;line-height:1.35;color:#6e6e73}#pfco p.er{color:#b25000;font-weight:600}"
   +"#pfco .pts{display:flex;justify-content:center;gap:20px;margin:14px 0 26px}#pfco .pts i{width:15px;height:15px;border-radius:50%;border:1.5px solid #86868b;box-sizing:border-box}#pfco .pts i.on{background:#0071e3;border-color:#0071e3}"
   +"#pfco .tc{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;justify-items:center}#pfco button{box-sizing:border-box;margin:0;border:0;font:inherit;cursor:pointer;box-shadow:none}#pfco .tc button{width:76px;height:76px;padding:0;border-radius:50%;background:#fff;color:#1d1d1f;font-size:30px;font-weight:500;touch-action:manipulation}#pfco .tc button:active{background:#dbe9fb}#pfco .tc button.ef{background:none;font-size:24px;color:#0071e3}"
   +"#pfco .ba{display:flex;justify-content:space-between;margin-top:16px}#pfco .ba button{min-height:46px;padding:0 10px;background:none;color:#0062c4;font-size:16.5px;font-weight:600}#pfco button:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}@media print{#pfco{display:none}}"; document.head.appendChild(s); }
 /* le pavé : complet(code) rend {t, p, er} pour recommencer, ou {fin:valeur} */
 function pave(t,p,oubli,complet){ css(); return new Promise(function(rend){ var d=document.createElement("div"), C="", occ=false, avant=document.activeElement; d.id="pfco"; d.className="no-pf"; d.setAttribute("role","dialog"); d.setAttribute("aria-modal","true"); d.setAttribute("aria-label",t);
  d.innerHTML='<div><h2></h2><p role="status"></p><div class="pts" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="tc">'+[1,2,3,4,5,6,7,8,9].map(function(n){ return '<button type="button" data-c="'+n+'">'+n+'</button>'; }).join("")+'<span></span><button type="button" data-c="0">0</button><button type="button" class="ef" data-c="x" aria-label="Effacer">⌫</button></div><div class="ba"><button type="button" data-c="non">Annuler</button>'+(oubli?'<button type="button" data-c="ms">Code oublié ?</button>':'')+'</div></div>';
  var h=d.querySelector("h2"), m=d.querySelector("p"), dit=function(o){ h.textContent=o.t; m.textContent=o.p||""; m.className=o.er?"er":""; }; dit({t:t,p:p});
  var points=function(){ [].forEach.call(d.querySelectorAll(".pts i"),function(x,i){ x.className=i<C.length?"on":""; }); };
  var fin=function(v){ removeEventListener("keydown",touche,true); d.remove(); if(avant&&avant.focus) try{ avant.focus({preventScroll:true}); }catch(e){} rend(v); };
  async function taper(c){ if(occ) return; if(c==="non"){ fin(false); return; } if(c==="ms"){ fin("microsoft"); return; }
   if(c==="x") C=C.slice(0,-1); else if(C.length<4) C+=c; points(); if(C.length<4) return;
   occ=true; var r; try{ r=await complet(C); }catch(e){ console.warn("code",e); r={t:h.textContent,p:"Ce navigateur refuse. Réessayez.",er:1}; } C=""; occ=false; if("fin" in r){ fin(r.fin); return; } points(); dit(r); }
  function touche(e){ if(/^\d$/.test(e.key)) taper(e.key); else if(e.key==="Backspace") taper("x"); else if(e.key==="Escape") taper("non"); else if(e.key==="Tab"){ var B=d.querySelectorAll("button"), i=[].indexOf.call(B,document.activeElement); B[(i+(e.shiftKey?B.length-1:1))%B.length].focus(); e.preventDefault(); } else return; e.stopPropagation(); if(e.key!=="Tab") e.preventDefault(); }
  d.addEventListener("click",function(e){ e.stopPropagation(); var b=e.target.closest("[data-c]"); if(b) taper(b.dataset.c); });
  addEventListener("keydown",touche,true); document.body.appendChild(d); d.querySelector("button").focus({preventScroll:true}); }); }

 function demander(k){ if(!a(k)) return Promise.resolve("microsoft"); if(ok(k)) return Promise.resolve(true);
  return pave("Votre code","",true,async function(c){ var o=lire(); if(!a(k)) return {fin:"microsoft"};
   o.n=(o.n||0)+1; ecrire(o);                                            /* compté avant de vérifier : recharger la page n'efface pas l'erreur */
   if(await empreinte(c,o.s)===o.h){ o.n=0; ecrire(o); noter(k); return {fin:true}; }
   var r=MAX-o.n; if(r<=0){ oublier(); return {fin:"microsoft"}; } return {t:"Votre code",p:"Ce n'est pas ce code. "+(r>1?"Encore "+r+" essais.":"Dernier essai."),er:1}; }); }
 function creer(k){ var un=""; return pave("Choisissez votre code","4 chiffres, sur cet appareil seulement.",false,async function(c){
   if(!un){ if(/^(\d)\1{3}$/.test(c)||"0123456789 9876543210".indexOf(c)>=0) return {t:"Choisissez votre code",p:"Trop facile à deviner. Un autre ?",er:1}; un=c; return {t:"Encore une fois",p:"Le même code, pour vérifier."}; }
   if(c!==un){ un=""; return {t:"Choisissez votre code",p:"Les deux codes sont différents. On recommence.",er:1}; }
   var s=hex(crypto.getRandomValues(new Uint8Array(16))); ecrire({k:k,s:s,h:await empreinte(c,s),n:0,t:Date.now()}); noter(k); return {fin:true}; }); }
 window.PFCODE={a:a,ok:ok,demander:demander,creer:creer,fermer:fermer,oublier:oublier};
})();
