/* 29/12/2026 (l'agence) : depuis un téléphone, l'affiche ET le texte partent ensemble (WhatsApp, Messages, Facebook…), sur l'aperçu « Réseaux » de l'avis.
   Le téléphone ouvre sa propre fenêtre de partage : la personne choisit à qui, relit et envoie. Rien ne part tout seul.
   iPhone : si on lui donne une image et un texte, il ne garde que le texte (défaut d'Apple, bugs.webkit.org 251500). On lui donne donc l'image, et le texte est déjà copié : il reste à le coller sous l'image.
   Un ordinateur ne montre rien : le mail a déjà ses boutons.
   PFPARTAGE = { html(), preparer() } ; appelé par lib/avis-versions.js. Se sert de d et toast de necro/index.html, et de PFAVIS, PFAVISFAM, PFCADRE. */
(function(){
 "use strict";
 if(window.PFPARTAGE) return;
 var pret=null, tour=0, iphone=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform||"")&&navigator.maxTouchPoints>1;
 function possible(){ try{ return matchMedia("(pointer:coarse)").matches&&!!navigator.canShare&&navigator.canShare({files:[new File(["x"],"avis.jpg",{type:"image/jpeg"})]}); }catch(e){ return false; } }
 function html(){ return possible()?'<div style="margin:0 0 14px"><button type="button" class="no-pf" data-partage disabled style="display:block;width:100%;min-height:54px;margin:0;border:2px solid #0071e3;border-radius:14px;background:#fff;color:#0071e3;font:600 18px/1.2 Inter,Arial,sans-serif;cursor:pointer;box-shadow:none">Envoyer l\'affiche et le texte</button>'+(iphone?'<p style="margin:8px 0 0;font-size:16px;line-height:1.4;color:#424245;text-align:center">Le texte se copie tout seul : collez-le sous l\'affiche.</p>':"")+'</div>':""; }
 function bouton(){ return document.querySelector("[data-partage]"); }
 /* l'image doit être prête AVANT le toucher : le téléphone refuse le partage si on le fait attendre */
 async function preparer(){ var b=bouton(), n=++tour; if(!b) return; b.disabled=true; b.style.opacity=".55"; pret=null;
  try{ var P=await PFAVIS.pourPartage(); if(n!==tour) return; pret=P; b=bouton(); if(b){ b.disabled=false; b.style.opacity=""; } }catch(x){ console.warn("partage de l'avis",x); } }
 document.addEventListener("click",async function(ev){ var b=ev.target.closest?ev.target.closest("[data-partage]"):null; if(!b||!pret) return; if(!await PFCADRE.demander()) return; var P=pret;
  if(!PFAVISFAM.valable()&&d.photo==="1"&&d.phFond==="1"){ if(await PFAVISFAM.accord()) preparer(); return; }   /* fond neutre : l'accord d'abord, puis un nouveau toucher */
  var copie=iphone&&navigator.clipboard?navigator.clipboard.writeText(P.texte).then(function(){ return true; },function(){ return false; }):Promise.resolve(true);
  try{ await navigator.share(iphone?{files:[P.image]}:{files:[P.image],text:P.texte}); if(!await copie) toast("Le texte n'a pas été copié : copiez-le juste au-dessus de l'avis",8000); }
  catch(x){ if(x&&x.name==="AbortError") return; console.warn("partage",x); toast("⚠️ Le partage ne s'est pas ouvert : réessayez",8000); } });
 window.PFPARTAGE={html:html,preparer:preparer};
})();
