/* 15/12/2026 : « 🖨️ Imprimer » sur tous les bons, en plus de l'envoi par mail.
   Le bon s'ouvre dans un nouvel onglet, au format exact de ce qui part par mail, et l'impression se lance toute seule.
   PFPRINT.ouvrir(titre)          → ouvre l'onglet tout de suite (à appeler dans le clic, avant tout « await », sinon le navigateur le bloque)
   PFPRINT.pdf(w, octets, titre, rappel)  → rappel (facultatif, plaquette du cercueil) : le réglage à ne pas oublier, en gras à côté du titre. Y affiche le PDF sous un gros bouton « 🖨️ Imprimer » et lance l'impression (bons PDF : crématoriums, chambres funéraires, LANTZ)
   PFPRINT.word(w, blob, o)       → bons Word (gravure, Keskastel) : Microsoft le convertit en PDF, identique au Word, puis impression.
                                    o = { titre, test, jeton: () => jeton Files.ReadWrite du compte contact@ }
   PFPRINT.telecharger(blob, nom) → secours : le fichier est téléchargé
   Le Word à convertir est posé dans le OneDrive de contact@ (11 - APPLI BURKHARD › Sauvegardes), un seul fichier par poste,
   remplacé à chaque impression : rien ne s'accumule et rien n'est supprimé. */
window.PFPRINT=(function(){
 var WORD="application/vnd.openxmlformats-officedocument.wordprocessingml.document",POLICE="-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif";
 function bloc(d,css,txt){var e=d.createElement("div");e.style.cssText=css;e.textContent=txt;return e}
 function ouvrir(titre){var w=null;try{w=window.open("","_blank")}catch(x){}
  if(w){try{var d=w.document;d.title=titre||"Impression";d.body.style.cssText="margin:0;font-family:"+POLICE+";background:#f5f5f7;color:#1d1d1f";
    var b=bloc(d,"padding:60px 40px;font-size:22px;font-weight:600","⏳ Préparation de l'impression…");
    b.appendChild(bloc(d,"font-size:15px;font-weight:400;color:#6e6e73;margin-top:8px","Le bon s'affiche ici dans quelques secondes."));d.body.appendChild(b)}catch(x){}}
  return w}
 function fermer(w){try{if(w&&!w.closed)w.close()}catch(x){}}
 /* Ce script vit DANS l'onglet d'impression : le bouton « Imprimer » y marche même si la page du bon a été fermée entre-temps. */
 var SCRIPT="(function(){var f=document.getElementById('pfF'),b=document.getElementById('pfB'),fait=false;"+
  "function lance(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){try{window.print()}catch(_){}}}"+
  "b.onclick=lance;"+
  "document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&(e.key==='p'||e.key==='P')){e.preventDefault();lance()}});"+
  "function auto(){if(fait)return;fait=true;setTimeout(lance,700)}"+
  "f.addEventListener('load',auto);setTimeout(auto,2500)})();";
 function pdf(w,data,titre,rappel){var blob=data instanceof Blob?data:new Blob([data],{type:"application/pdf"});if(blob.type!=="application/pdf")blob=new Blob([blob],{type:"application/pdf"});
  if(!w||w.closed){try{w=window.open(URL.createObjectURL(blob),"_blank")}catch(x){w=null}return !!w}
  try{var d=w.document,b=d.body,u=(w.URL||URL).createObjectURL(blob);d.title=titre||"Impression";while(b.firstChild)b.removeChild(b.firstChild);
   d.documentElement.style.height="100%";d.documentElement.style.overflow="hidden";b.style.cssText="margin:0;height:100%;overflow:hidden;display:flex;flex-direction:column;background:#f5f5f7;font-family:"+POLICE;
   var bar=bloc(d,"display:flex;align-items:center;gap:16px;flex:none;padding:12px 20px;background:#fff;border-bottom:1px solid #d2d2d7","");
   var bt=d.createElement("button");bt.id="pfB";bt.type="button";bt.textContent="🖨️ Imprimer";
   bt.style.cssText="font:600 18px "+POLICE+";background:#0071e3;color:#fff;border:0;border-radius:12px;padding:12px 26px;cursor:pointer";bar.appendChild(bt);
   bar.appendChild(bloc(d,"font-size:15px;font-weight:600;color:#1d1d1f",titre||""));
   if(rappel)bar.appendChild(bloc(d,"font-size:16px;font-weight:700;color:#8a5000;background:#fff4e0;border-radius:10px;padding:8px 14px",rappel));
   bar.appendChild(bloc(d,"font-size:13px;color:#6e6e73;margin-left:auto","L'impression se lance toute seule. Sinon, cliquez « Imprimer »."));b.appendChild(bar);
   /* le bon au centre, sur fond clair : la barre sombre du lecteur PDF du navigateur est masquée (toolbar=0), notre bouton « Imprimer » la remplace */
   var z=bloc(d,"flex:1;min-height:0;box-sizing:border-box;display:flex;justify-content:center;padding:16px","");
   var f=d.createElement("iframe");f.id="pfF";f.title="Bon à imprimer";f.style.cssText="border:1px solid #d2d2d7;border-radius:10px;background:#fff;height:100%;aspect-ratio:210/297;max-width:100%;display:block";
   f.src=u+"#toolbar=0&navpanes=0&view=Fit";z.appendChild(f);b.appendChild(z);
   var s=d.createElement("script");s.textContent=SCRIPT;b.appendChild(s)}
  catch(x){try{w.location.href=URL.createObjectURL(blob)}catch(y){return false}}
  return true}
 function poste(){try{var k=localStorage.getItem("pfb_poste");if(!/^[a-z0-9]{4}$/.test(k||"")){k=(Math.random().toString(36)+"0000").slice(2,6);localStorage.setItem("pfb_poste",k)}return k}catch(x){return "0000"}}
 async function word(w,blob,o){o=o||{};var t=await o.jeton();
  var chemin="11 - APPLI BURKHARD/Sauvegardes/"+(o.test?"⚠️ SUPPRIMER - TEST – ":"")+"Impression en cours (poste "+poste()+") – ne pas toucher.docx";
  var r=await fetch("https://graph.microsoft.com/v1.0/me/drive/root:/"+chemin.split("/").map(encodeURIComponent).join("/")+":/content?@microsoft.graph.conflictBehavior=replace",{method:"PUT",headers:{Authorization:"Bearer "+t,"Content-Type":WORD},body:blob});
  if(!r.ok)throw new Error("OneDrive "+r.status);var it=await r.json();
  var p=await fetch("https://graph.microsoft.com/v1.0/me/drive/items/"+it.id+"/content?format=pdf",{headers:{Authorization:"Bearer "+t}});
  if(!p.ok)throw new Error("PDF "+p.status);
  if(!pdf(w,await p.arrayBuffer(),o.titre))throw new Error("fenêtre bloquée");
  return true}
 function telecharger(blob,nom){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=nom;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},2000)}
 return {ouvrir:ouvrir,fermer:fermer,pdf:pdf,word:word,telecharger:telecharger};
})();
