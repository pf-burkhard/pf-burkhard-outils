/* 29/12/2026 : cadrer la photo de l'avis de décès (avant, l'appli coupait toujours la photo au milieu : un visage de côté était coupé).
   On touche la photo sur l'aperçu : on la bouge, on l'agrandit, « Garder ». L'affiche, le PDF, le mail et le Word suivent.
   La photo déposée n'est jamais modifiée : la nécrologie et l'avis mortuaire gardent l'original.
   d.phCad = « agrandissement,x,y » (x et y : le milieu du cadre, de 0 à 1 dans la photo) ; absent = au milieu, comme avant. Une autre photo repart au milieu.
   29/12/2026 (l'agence) : « Fond neutre » (lib/avis-fond.js), fait sur le poste. d.phPro = « non » : pas la photo d'un photographe professionnel.
     « toutes les photos, elles aient le même fond… pour que ce soit beau… ou bien on met modifier le fond, oui ou non ? » : un seul fond, et une question par photo.
     d.phFond = "1" oui, "0" non, absent = pas encore répondu : la question est à l'étape de l'avis, et revient une fois avant l'envoi si on l'a passée.
     La question ne se pose qu'en touchant « Fond neutre » (PF - Réglementation) : un photographe garde ses droits, l'accord de la famille ne remplace pas le sien (CPI L. 121-1 et L. 122-4).
   PFCADRE.prete()  : la photo cadrée est prête (à attendre avant de dessiner)     PFCADRE.url() : son adresse, ou la photo telle quelle
   PFCADRE.marque(x) : ce qui a été réglé sur la photo du brouillon x, pour voir un changement après l'envoi
   PFCADRE.poser(b) : pose la zone à toucher sur l'aperçu, b = place de la photo sur l'affiche (AFFICHE.cadre)     PFCADRE.nouvelle(avant,après) : la photo change
   PFCADRE.question() : la question du fond, à poser dans l'étape     PFCADRE.demander() → Promise<true si l'avis peut partir>
   Se sert de d, save, toast, photoURL, photoBlob, renderStep, refreshAvis et loadImg de necro/index.html. */
(function(){
 "use strict";
 if(window.PFCADRE) return;
 var FORME=.7525, MAXI=4, fait={k:"",u:""}, gardes=new WeakMap();   /* FORME : largeur / hauteur du cadre de l'affiche (lib/avis/affiche.js) */
 var borne=function(v,a,b){ return Math.min(b,Math.max(a,v)); };
 function lire(){ var t=String(d.phCad||"").split(",").map(Number); return t.length===3&&t.every(isFinite)&&t[0]>=1?{z:Math.min(MAXI,t[0]),x:t[1],y:t[2]}:{z:1,x:.5,y:.5}; }
 /* le morceau de photo gardé, en pixels ; il ne sort jamais de la photo */
 function morceau(c,L,H){ var l=Math.min(L,H*FORME)/c.z, h=l/FORME, x=borne(c.x*L,l/2,L-l/2), y=borne(c.y*H,h/2,H-h/2); return {l:l,h:h,x:x-l/2,y:y-h/2,c:{z:c.z,x:x/L,y:y/H}}; }
 function cle(){ return d.photo==="1"&&photoURL&&(d.phCad||d.phFond==="1")?photoURL+"|"+(d.phCad||"")+"|"+(d.phFond==="1"?"neutre":""):""; }
 function marque(x){ return x.photo==="1"?(x.phCad||"")+(x.phFond==="1"?"|neutre":""):""; }
 /* le fond neutre est refait depuis l'original ; s'il ne se fait pas, la photo garde son fond et la page le dit : jamais un avis sans photo */
 var dit="";
 async function source(){ if(d.phFond!=="1") return photoURL; var a=photoURL; try{ return await PFFOND.faire(a); }catch(x){ console.warn("fond neutre",x); if(dit!==a){ dit=a; toast("⚠️ Le fond neutre n'a pas pu se faire : la photo garde son fond",9000); } return a; } }
 function url(){ return cle()&&fait.k===cle()?fait.u:photoURL; }
 async function prete(){ var k=cle(); if(!k||fait.k===k&&!(fait.rate&&PFFOND.pret(photoURL))) return url();
  var a=photoURL, s=await source(); if(k!==cle()) return prete();
  var i=await loadImg("ph:"+s,s); if(!i) return a;
  var m=morceau(lire(),i.naturalWidth,i.naturalHeight), t=document.createElement("canvas"); t.height=Math.round(Math.min(1500,m.h)); t.width=Math.round(t.height*FORME);
  t.getContext("2d").drawImage(i,m.x,m.y,m.l,m.h,0,0,t.width,t.height);
  var b=await new Promise(function(r){ t.toBlob(r,"image/jpeg",.94); }); if(!b||k!==cle()) return k===cle()?photoURL:prete();
  if(fait.u) URL.revokeObjectURL(fait.u); fait={k:k,u:URL.createObjectURL(b),rate:d.phFond==="1"&&s===a}; return fait.u; }
 function nouvelle(avant,apres){ var N=["phCad","phFond","phPro"], c=apres&&gardes.get(apres)||{}; if(avant){ var g={}; N.forEach(function(n){ g[n]=d[n]; }); gardes.set(avant,g); } N.forEach(function(n){ if(c[n]) d[n]=c[n]; else delete d[n]; }); if(d._doneAv) d._phNv=1; }

 var CSS=".avCad{position:absolute;margin:0;padding:0;border:0;border-radius:0;background:none;cursor:pointer;min-height:0;box-shadow:none}.avCad span{position:absolute;left:50%;bottom:6%;transform:translateX(-50%);padding:5px 12px;border-radius:99px;background:rgba(255,255,255,.94);color:#0071e3;font:600 14px/1.2 Inter,Arial,sans-serif;white-space:nowrap;box-shadow:0 1px 5px rgba(0,0,0,.28)}.avCad:hover{background:rgba(0,113,227,.12)}.avCad:focus-visible{outline:3px solid #0071e3;outline-offset:2px}"
  +"dialog.phC{border:0;padding:22px;border-radius:22px;background:#fff;color:#1d1d1f;width:min(380px,calc(100vw - 24px));max-height:calc(100dvh - 24px);box-sizing:border-box;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.3)}dialog.phC::backdrop{background:rgba(0,0,0,.45)}.phC h2{margin:0 0 4px;font-size:22px;font-weight:700}.phC p{margin:0 0 14px;font-size:15px;color:#6e6e73}"
  +".phF{position:relative;height:min(360px,40dvh);aspect-ratio:"+FORME+";margin:0 auto;overflow:hidden;border-radius:4px;background:#e8e8ed;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}.phF:active{cursor:grabbing}.phF:focus-visible{outline:3px solid #0071e3;outline-offset:3px}.phF img{position:absolute;max-width:none;pointer-events:none;-webkit-user-drag:none}"
  +".phZ{display:flex;align-items:center;gap:10px;margin:16px 0 0}.phZ button{flex:none;width:44px;height:44px;min-height:44px;margin:0;padding:0;border:0;border-radius:50%;background:#e8e8ed;color:#1d1d1f;font:600 24px/1 Inter,Arial,sans-serif;cursor:pointer;box-shadow:none}.phZ input{flex:1;min-width:0;height:44px;margin:0;padding:0;border:0;background:none;box-shadow:none;accent-color:#0071e3}"
  +".phN{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin:12px 0 0;padding:4px;border-radius:14px;background:#e8e8ed}.phN button{min-height:44px;margin:0;padding:0 6px;border:0;border-radius:11px;background:none;color:#424245;font:600 16px/1.2 Inter,Arial,sans-serif;cursor:pointer;box-shadow:none}.phN button[aria-pressed=true]{background:#fff;color:#1d1d1f;box-shadow:0 1px 3px rgba(0,0,0,.12)}.phQ{margin:12px 0 0;padding:14px;border-radius:14px;background:#f5f5f7}.phQ b{display:block;margin:0 0 10px;font-size:17px;line-height:1.35}.phQ div{display:flex;gap:8px}.phQ button{flex:1;min-height:48px;margin:0;padding:0 8px;border:1px solid #d2d2d7;border-radius:12px;background:#fff;color:#1d1d1f;font:600 16px/1.2 Inter,Arial,sans-serif;cursor:pointer;box-shadow:none}.phC p.phM{margin:12px 0 0;padding:12px 14px;border-radius:12px;background:#fff4d6;color:#1d1d1f;font-size:16px;line-height:1.4}.phC [hidden]{display:none!important}.phF[data-att]::after{content:'Un instant…';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.72);color:#1d1d1f;font:600 18px/1.2 Inter,Arial,sans-serif}.phB{position:sticky;bottom:-22px;display:flex;gap:10px;margin:12px -22px -22px;padding:4px 22px 22px;background:#fff}.phB button{flex:1;min-height:48px;margin:0;border:0;border-radius:14px;font:600 17px/1.2 Inter,Arial,sans-serif;cursor:pointer;box-shadow:none}.phB .ann{background:#e8e8ed;color:#1d1d1f}.phB .ok{background:#0071e3;color:#fff}.phB button:disabled{opacity:.4;cursor:default}.phC .mil{display:block;min-height:44px;margin:6px auto 0;padding:0 12px;border:0;background:none;color:#0071e3;font:500 16px/1.2 Inter,Arial,sans-serif;cursor:pointer;box-shadow:none}.phC .mil[data-non]{visibility:hidden}.phQ,.phM{scroll-margin-bottom:86px}"
  +".phO{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;align-items:center}.phO img{grid-row:1/3;width:54px;height:72px;object-fit:cover;border-radius:6px}.phO b{align-self:end;font-size:18px;line-height:1.3}.phO>span{align-self:start;font-size:16px;line-height:1.35;color:#6e6e73}.phO>div{grid-column:1/-1;display:flex;gap:10px;margin-top:10px}.phO button{flex:1;min-height:52px;margin:0;border:2px solid #0071e3;border-radius:14px;background:#fff;color:#0071e3;font:600 18px/1.2 Inter,Arial,sans-serif;cursor:pointer;box-shadow:none}";
 function style(){ if(document.getElementById("phCss")) return; var s=document.createElement("style"); s.id="phCss"; s.textContent=CSS; document.head.appendChild(s); }
 function poser(b){ style(); document.querySelectorAll(".avwrap").forEach(function(w){ var z=w.querySelector(".avCad"); if(!b||d.photo!=="1"||!photoURL){ if(z) z.remove(); return; }
   if(!z){ z=document.createElement("button"); z.type="button"; z.className="avCad no-pf"; z.innerHTML="<span>Modifier</span>"; z.setAttribute("aria-label","Modifier la photo : cadrage et fond"); z.onclick=ouvrir; w.appendChild(z); }
   ["left","top","width","height"].forEach(function(n){ z.style[n]=(b[n]*100).toFixed(3)+"%"; }); }); }

 /* ---------- « Modifier le fond de la photo ? » ---------- */
 var TITRE="Modifier le fond de la photo ?", POURQUOI="Le même fond clair pour tous les avis";
 function aRepondre(){ return d.photo==="1"&&!!photoURL&&!d.phFond&&!(d._doneAv&&!d._phNv); }   /* avis déjà parti : on ne redemande rien, sauf si la photo a changé depuis (_phNv) */
 function question(){ style(); return aRepondre()?'<div class="blk phO no-pf"><img src="'+photoURL+'" alt=""><b>'+TITRE+'</b><span>'+POURQUOI+'</span><div><button type="button" data-phq="oui">Oui</button><button type="button" data-phq="non">Non</button></div></div>':""; }
 function redire(){ if(document.getElementById("avFond")) renderStep(); refreshAvis(); }
 function non(){ d.phFond="0"; save(); redire(); toast("La photo garde son fond. Pour changer : « Modifier », sur la photo"); }
 document.addEventListener("click",function(ev){ var b=ev.target.closest?ev.target.closest("#avFond [data-phq]"):null; if(!b) return; if(b.dataset.phq==="oui") ouvrir(true); else non(); });
 function demander(){ if(!aRepondre()||document.querySelector("dialog.phC")) return Promise.resolve(!aRepondre()); style();
  return new Promise(function(fin){ var D=document.createElement("dialog"), bl=d; D.className="phC no-pf"; D.setAttribute("aria-labelledby","phT");
   D.innerHTML='<h2 id="phT">'+TITRE+'</h2><p>'+POURQUOI+'</p><div class="phB"><button type="button" class="ann" data-r="non">Non</button><button type="button" class="ok" data-r="oui">Oui</button></div>';
   document.body.appendChild(D); var clore=function(r){ D.close(); D.remove(); if(d!==bl) return fin(false); if(r==="oui") ouvrir(true); if(r==="non") non(); fin(r==="non"); };
   D.oncancel=function(e){ e.preventDefault(); clore(""); }; D.onkeydown=function(e){ e.stopPropagation(); }; D.onclick=function(e){ var b=e.target.closest("[data-r]"); if(b) clore(b.dataset.r); };
   D.showModal(); }); }

 async function ouvrir(demande){ demande=demande===true; if(document.querySelector("dialog.phC")) return; style(); var i=await loadImg("ph:"+photoURL,photoURL), dep=photoURL, bl=d; if(!i||document.querySelector("dialog.phC")) return;
  var L=i.naturalWidth, H=i.naturalHeight, c=morceau(lire(),L,H).c, D=document.createElement("dialog"), doigts=new Map(); D.className="phC no-pf"; D.setAttribute("aria-labelledby","phT");
  D.innerHTML='<h2 id="phT">La photo</h2><p>Glissez-la pour la placer.</p><div class="phF" tabindex="0" role="group" aria-label="Photo, à glisser. Flèches du clavier pour la bouger."><img alt=""></div>'
   +'<div class="phZ"><button type="button" data-z="-1" aria-label="Réduire">−</button><input type="range" min="1" max="'+MAXI+'" step="0.01" aria-label="Agrandir la photo"><button type="button" data-z="1" aria-label="Agrandir">+</button></div>'
   +'<div class="phN" role="group" aria-label="Fond de la photo"><button type="button" data-fond="">Fond d\'origine</button><button type="button" data-fond="1">Fond neutre</button></div>'
   +'<div class="phQ" hidden><b>Photo prise par un photographe professionnel ?</b><div><button type="button" data-pro="non">Non</button><button type="button" data-pro="oui">Oui ou je ne sais pas</button></div></div><p class="phM" role="status" hidden></p>'
   +'<button type="button" class="mil">Remettre au milieu</button><div class="phB"><button type="button" class="ann">Annuler</button><button type="button" class="ok">Garder</button></div>';
  document.body.appendChild(D); var F=D.querySelector(".phF"), im=F.querySelector("img"), R=D.querySelector("input"), Q=D.querySelector(".phQ"), M=D.querySelector(".phM"), fond=d.phFond==="1", pro=d.phPro||"", tour=0, choisi=demande;   /* choisi = on a répondu oui ou non pour le fond de cette photo */
  im.src=fond&&PFFOND.pret(dep)||dep;
  /* le fond : la question une fois par photo, puis le calcul (2 à 4 secondes) ; « Garder » attend la réponse, puis que le fond soit prêt */
  function dire(t){ M.textContent=t||""; M.hidden=!t; }
  function montrerFond(){ D.querySelectorAll("[data-fond]").forEach(function(b){ b.setAttribute("aria-pressed",String(!!b.dataset.fond===fond)); }); }
  async function poserFond(v){ var n=++tour, ok=D.querySelector(".ok"); fond=v; Q.hidden=true; dire(""); montrerFond(); F.removeAttribute("data-att"); ok.disabled=false; if(!v){ im.src=dep; return; }
   F.setAttribute("data-att",""); ok.disabled=true; var u=""; try{ u=await PFFOND.faire(dep); }catch(x){ console.warn("fond neutre",x); } if(n!==tour) return; F.removeAttribute("data-att"); ok.disabled=false;
   if(u) im.src=u; else { fond=false; im.src=dep; montrerFond(); dire("Le fond n'a pas pu être changé sur cette photo : elle garde le sien."); } }
  D.querySelectorAll("[data-fond]").forEach(function(b){ b.onclick=function(){ choisi=true; if(!b.dataset.fond) return poserFond(false); if(fond) return; if(pro==="non") return poserFond(true); dire(""); Q.hidden=false; D.querySelector(".ok").disabled=true; PFFOND.chauffer(); Q.querySelector("button").focus({preventScroll:true}); Q.scrollIntoView({block:"nearest"}); }; });
  Q.querySelectorAll("[data-pro]").forEach(function(b){ b.onclick=function(){ if(b.dataset.pro==="non"){ pro="non"; return poserFond(true); } pro=""; Q.hidden=true; D.querySelector(".ok").disabled=false; dire("Le fond reste tel quel : un photographe garde ses droits sur sa photo. Demandez à la famille si elle a le droit de la faire paraître."); M.scrollIntoView({block:"nearest"}); }; });
  function dessiner(){ var m=morceau(c,L,H), k=F.clientWidth/m.l; c=m.c; im.style.width=L*k+"px"; im.style.height=H*k+"px"; im.style.left=-m.x*k+"px"; im.style.top=-m.y*k+"px"; R.value=c.z; D.querySelector(".mil").toggleAttribute("data-non",auMilieu()); }
  function auMilieu(){ return c.z<1.005&&Math.abs(c.x-.5)<.002&&Math.abs(c.y-.5)<.002; }
  function bouger(dx,dy){ var k=F.clientWidth/morceau(c,L,H).l; c={z:c.z,x:c.x-dx/k/L,y:c.y-dy/k/H}; dessiner(); }
  function zoom(z){ c={z:borne(z,1,MAXI),x:c.x,y:c.y}; dessiner(); }
  var ecart=function(){ var P=Array.from(doigts.values()); return Math.hypot(P[0].x-P[1].x,P[0].y-P[1].y); };
  F.onpointerdown=function(e){ if(e.button) return; e.preventDefault(); F.focus({preventScroll:true}); try{ F.setPointerCapture(e.pointerId); }catch(x){} doigts.set(e.pointerId,{x:e.clientX,y:e.clientY}); };
  F.onpointermove=function(e){ var p=doigts.get(e.pointerId); if(!p) return; var av=doigts.size===2?ecart():0, n=doigts.size; doigts.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(av) zoom(c.z*ecart()/av); bouger((e.clientX-p.x)/n,(e.clientY-p.y)/n); };
  F.onpointerup=F.onpointercancel=F.onlostpointercapture=function(e){ doigts.delete(e.pointerId); };
  F.addEventListener("wheel",function(e){ e.preventDefault(); zoom(c.z*Math.exp(-e.deltaY/600)); },{passive:false});
  F.onkeydown=function(e){ var p={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key]; if(p){ e.preventDefault(); bouger(p[0],p[1]); } };
  R.oninput=function(){ zoom(+R.value); }; D.querySelectorAll("[data-z]").forEach(function(b){ b.onclick=function(){ zoom(c.z+.2*b.dataset.z); }; });
  D.querySelector(".mil").onclick=function(){ c={z:1,x:.5,y:.5}; dessiner(); F.focus({preventScroll:true}); };
  var fermer=function(){ tour++; window.removeEventListener("resize",dessiner); D.close(); D.remove(); var z=document.querySelector(".avCad"); if(z) z.focus({preventScroll:true}); };
  D.querySelector(".ann").onclick=fermer; D.oncancel=function(e){ e.preventDefault(); fermer(); }; D.onkeydown=function(e){ e.stopPropagation(); };
  D.querySelector(".ok").onclick=function(){ if(photoURL===dep&&d===bl){ if(auMilieu()) delete d.phCad; else d.phCad=[c.z.toFixed(2),c.x.toFixed(4),c.y.toFixed(4)].join(","); if(fond) d.phFond="1"; else if(choisi||d.phFond) d.phFond="0"; if(pro) d.phPro=pro; save(); redire(); } fermer(); };
  window.addEventListener("resize",dessiner); D.showModal(); montrerFond(); dessiner(); if(fond&&!PFFOND.pret(dep)) poserFond(true); F.focus({preventScroll:true}); if(demande&&!fond) D.querySelector('[data-fond="1"]').click(); }
 window.PFCADRE={prete:prete,marque:marque,url:url,poser:poser,nouvelle:nouvelle,morceau:morceau,question:question,demander:demander};
})();
