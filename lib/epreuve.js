/* 22/12/2026 (l'agence, maquette validée 7 h 19) : l'épreuve du médaillon, de DT Céramique jusqu'à l'accord de la famille.
   1) DT écrit à contact@ « L'épreuve demandée est disponible » : le flux « Appli - Épreuve DT disponible » (15/12, on n'en crée pas d'autre)
      pose « mde|<n° de commande> » dans la liste « Suivi des actions » ;
   2) « À faire aujourd'hui » (lib/mails-familles.js) : « 🖼️ Épreuve du médaillon : Prénom NOM » → « Envoyer à la famille ».
      Le mail de DT ne dit pas le nom du défunt : un seul médaillon en attente = on le propose ; plusieurs = l'équipe touche le bon nom ;
   3) la page du défunt montre « 🖼️ Médaillon » : ✅ reçue · ✅ envoyée · ⏳ la famille valide [✓ Validée] [À refaire].
   Rangé au « Journal dossiers » (Etape EPR), aucune colonne ni liste créée :
     Motif « recue=<n° ou 1> » · « validee=1 » · « refaire=1 » ; l'envoi = la trace du mail (« Mail à la famille : ébauche du médaillon »).
   Rien ne part sans clic, rien n'est coché tout seul. */
(function(){
 "use strict";
 if(window.PFEPREUVE) return;
 var ENVOI="Mail à la famille : ébauche du médaillon", DEBUT=Date.UTC(2026,11,20), SITE_DT="https://dtceramic.fr/commande.asp";
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var cleM=function(m,k){ var r=S(m).split(";").map(function(x){ return x.split("="); }).find(function(x){ return S(x[0])===k; }); return r?S(r.slice(1).join("=")):""; };
 function quand(iso){ var d=new Date(iso); if(isNaN(d)) return ""; var j=d.toDateString()===new Date().toDateString()?"aujourd'hui":"le "+d.getDate()+"/"+String(d.getMonth()+1).padStart(2,"0");
   return j+" à "+d.getHours()+" h"+(d.getMinutes()?" "+String(d.getMinutes()).padStart(2,"0"):""); }
 /* les lignes du Journal d'UN défunt → {commande, recue, envoyee, validee, refaire, pose} (chacune {quand, par} ou null) */
 function lire(L){ var R={commande:null,recue:null,envoyee:null,validee:null,refaire:null,pose:null};
   (L||[]).filter(Boolean).slice().sort(function(a,b){ return String(a.Quand).localeCompare(String(b.Quand)); }).forEach(function(f){
     var q={quand:f.Quand,par:S(f.Par)}, lib=S(f.Libelle), an=/annul/i.test(S(f.Etat));
     if(f.Etape==="EPR"&&lib!==ENVOI){ if(cleM(f.Motif,"recue")){ R.recue=an?null:q; }
       else if(cleM(f.Motif,"validee")) R.validee=an?null:q;
       else if(cleM(f.Motif,"refaire")){ R.refaire=q; R.recue=R.envoyee=R.validee=null; } }
     else if(an) return;
     else if(lib===ENVOI){ R.envoyee=q; if(!R.recue) R.recue={quand:"",par:""}; }
     else if(/^m[ée]daillon ajout/i.test(lib)) R.commande=q;
     else if(/m[ée]daillon.*pos[ée]/i.test(lib)) R.pose=q; });
   return R; }
 async function noter(x,o){ var r=await PFJOURNAL.noter(Object.assign({etape:"EPR",etat:"Fait"},x),{jeton:o.jeton}); if(r&&r.attente){ var e=new Error("attente"); e.attente=true; throw e; } return r; }
 function css(){ if(document.getElementById("pfepS")) return; var s=document.createElement("style"); s.id="pfepS";
  s.textContent=".pfep{padding:18px 22px;margin:14px 0}.pfep h2{margin:0 0 6px}.pfepL{display:flex;align-items:center;gap:14px;min-height:60px;border-top:1px solid #f0f0f2;padding:8px 0}.pfepL i{font-style:normal;font-size:22px;width:28px;text-align:center;flex:none}.pfepL b{flex:1;min-width:0;font-weight:650;font-size:17px}.pfepL small{display:block;font-weight:500;color:#5b6b85;font-size:15px;margin-top:2px}.pfepB{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}"
   +".pfep button,.pfep .pfepB a{font:inherit;font-weight:650;font-size:16px;min-height:46px;border-radius:12px;padding:0 16px;cursor:pointer;border:1.5px solid #d2d2d7;background:#fff;color:#0071e3;text-decoration:none;display:inline-flex;align-items:center}.pfep button.p{background:#0071e3;border-color:#0071e3;color:#fff}.pfep button:disabled{opacity:.5}.pfepM{color:#b25000;font-weight:600;font-size:15px;margin:6px 0 0}.pfepM:empty{display:none}"
   +"@media (max-width:640px){.pfepL{flex-wrap:wrap}.pfepL b{flex:1 1 70%}.pfepB{flex:1 1 100%}.pfepB button,.pfepB a{flex:1;justify-content:center}}";
  document.head.appendChild(s); }
 /* la carte de la page du défunt ; o = {nom, dossierId, jou, nomDe, jeton, suivi (lien), envoyer: () => ouvre le mail, apres} */
 function carte(el,o){ if(!el) return; var R=lire(o.jou), N=o.nomDe||S, rec=function(x){ return x&&Date.parse(x.quand)>=DEBUT; };
   if(R.pose||!(rec(R.commande)||rec(R.envoyee)||(R.recue&&(rec(R.recue)||R.envoyee))||rec(R.refaire))){ el.hidden=true; el.innerHTML=""; return; }
   css(); el.hidden=false; el.className="card pfep";
   var li=function(i,t,x,b){ return '<div class="pfepL"><i>'+i+'</i><b>'+t+(x?'<small>'+esc(typeof x==="string"?x:[quand(x.quand),N(x.par)].filter(Boolean).join(" · "))+'</small>':'')+'</b>'+(b?'<div class="pfepB">'+b+'</div>':'')+'</div>'; };
   var H='<h2>🖼️ Médaillon</h2>';
   if(!R.recue) H+=li("⏳",R.refaire?"Nouvelle épreuve attendue":"Épreuve attendue","DT Céramique",'<button type="button" data-ep="recue">✓ Reçue</button>');
   else { H+=li("✅","Épreuve reçue",R.recue.quand?R.recue:"DT Céramique");
     if(!R.envoyee) H+=li("✉️","La famille la regarde","",'<button type="button" class="p" data-ep="envoyer">Envoyer à la famille</button>');
     else { H+=li("✅","Envoyée à la famille",R.envoyee);
       H+=R.validee?li("✅","La famille a validé",R.validee,'<a href="'+SITE_DT+'" target="_blank" rel="noopener">Valider chez DT ↗</a>'+(o.suivi?'<a href="'+esc(o.suivi)+'">Suivi ›</a>':'')):li("⏳","La famille valide","",'<button type="button" data-ep="refaire">À refaire</button><button type="button" class="p" data-ep="validee">✓ Validée</button>'); } }
   el.innerHTML=H+'<p class="pfepM" role="status"></p>';
   var LIB={recue:"Épreuve du médaillon reçue de DT Céramique",validee:"Médaillon : la famille a validé l'épreuve",refaire:"Médaillon : épreuve à refaire, demandé par la famille"};
   el.onclick=async function(e){ var b=e.target.closest("[data-ep]"); if(!b||b.disabled) return; var k=b.dataset.ep; if(k==="envoyer"){ o.envoyer&&o.envoyer(); return; } b.disabled=true;
     try{ await noter({nom:o.nom,dossierId:o.dossierId,libelle:LIB[k],motif:k+"=1"},o); if(o.apres) await o.apres(); }
     catch(x){ b.disabled=false; el.querySelector(".pfepM").textContent=x&&x.attente?"⚠️ Pas encore enregistré : cet ordinateur n'est pas relié à contact@. Ce sera fait dès qu'il sera relié.":"⚠️ Pas enregistré : réessayez."; } }; }
 window.PFEPREUVE={ENVOI:ENVOI,lire:lire,noter:noter,carte:carte,quand:quand,motif:cleM};
})();
