/* 24/12/2026 (l'agence) : l'avis de décès en DEUX VERSIONS, un seul dessin (lib/avis/, préparé avec le site, à ne pas retoucher ici).
     📱 réseaux sociaux : l'affiche au format de Facebook, un texte à copier et un lien à toucher ; jamais de QR code
     🖨️ papier          : l'affiche A4, avec le QR code ; pour la chambre funéraire, la morgue ou le crématorium, sans logo ni téléphones
                          (aucun document commercial n'y est visible : CGCT, art. R2223-72)
   Le Word n'est plus joint : une ligne se corrige dans la page (« Cas rare »). Il ne sert plus que de secours si l'affiche ne se dessine pas.
   Le lien, le QR code et la question « site internet » dorment tant que le site n'est pas ouvert : window.PFSITE = {ouvert(), adresse(d)}.
   Un QR code imprimé ne se change plus : aucun sur du papier avant l'ouverture. En exemple il se voit, barré « EXEMPLE ».
   Se sert de d, avis, cap, up, clean, esc, save, photoURL, ovLines, avisURL, AV_EDIT et LAY de necro/index.html. */
(function(){
 "use strict";
 if(window.PFAVIS) return;
 var BASE=(document.currentScript&&document.currentScript.src||location.href).replace(/[^/]*$/,""), vue="papier";
 var exemple=function(){ return !!(window.PFJOURNAL&&PFJOURNAL.demo()); };
 var ouvert=function(){ return !!(window.PFSITE&&PFSITE.ouvert()); };
 var siteOuvert=function(){ return ouvert()||exemple(); };
 /* la page du défunt sur le site, seulement si la famille accepte le site */
 function adresse(){ if(d.site!=="oui") return ""; if(ouvert()) return PFSITE.adresse(d)||"";
  return exemple()?"https://notre-site.exemple/"+(clean([d.prenom,d.nom].join(" ")).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z]+/g,"-").replace(/^-|-$/g,"")||"avis"):""; }

 /* ---------- le dessin ---------- */
 var P=null;
 /* lib/avis/ se charge après la page (la police et les images y sont) : on l'attend, sans bloquer la saisie */
 function pret(){ if(P) return P;
  P=new Promise(function(ok,ko){ var fini=false, voir=function(){ if(fini) return; if(typeof AFFICHE!=="undefined"){ fini=true; AFFICHE.prete().then(ok,ko); } else if(document.readyState==="complete"){ fini=true; ko(new Error("dessin de l'avis absent")); } };
   document.addEventListener("DOMContentLoaded",voir); window.addEventListener("load",function(){ setTimeout(voir,0); }); voir(); });
  P.catch(function(){ P=null; }); return P; }
 /* connues sans rien demander ; une liste corrigée à la main (« Cas rare ») ne change plus */
 function localites(x){ x=x||d; return x.locMain?localitesDe(x):localitesAuto(x,cap); }
 /* nom très long : le NOM passe à la ligne, plutôt qu'une ligne minuscule, sauf s'il y a déjà deux lignes dessous (elles toucheraient la photo). Une ligne corrigée à la main reste telle quelle */
 function lignesAvis(){ var A=avis(d), n=" "+up(d.nom); return A.nom.length>38&&(A.sous||[]).filter(Boolean).length<2&&!("nom" in (d.avisOv||{}))&&A.nom.endsWith(n)?Object.assign({},A,{nom:A.nom.slice(0,-n.length)+"\n"+n.slice(1)}):A; }
 function donnees(v){ return {A:lignesAvis(),d:Object.assign({},d,{localites:localites()}),photo:d.photo==="1"?photoURL:"",hommageUrl:v==="reseaux"?"":adresse(),plexi:v==="chambre"}; }
 var BARRE='<g transform="translate(297.65 773.4) rotate(-20)"><rect x="-36" y="-10" width="72" height="20" rx="4" fill="#fff" stroke="#b0001a" stroke-width="1.4"/><text y="4.6" font-size="13" font-weight="700" text-anchor="middle" fill="#b0001a">EXEMPLE</text></g>';
 function svg(p){ var s=AFFICHE.affiche(p); return p.hommageUrl&&!ouvert()?s.replace(/<\/svg>$/,BARRE+"</svg>"):s; }
 /* v : « reseaux », « papier » ou « chambre » (sans logo) */
 async function toile(v){ await pret(); var p=donnees(v), c=await AFFICHE.toile(svg(p)); LAY=AFFICHE.lignes(p); return c; }
 async function pdf(v){ await pret(); return AFFICHE.pdf(svg(donnees(v))); }

 /* ---------- où la feuille se pose sans logo ---------- */
 function sansLogo(){ var r=d.repose, x=String(r==="autre"?d.reposeTxt||"":"");
  if(r==="morgue"||/morgue|mortuaire/i.test(x)) return "la morgue";
  if(/^(behren|pax|hab|cf)$/.test(r)||/fun[ée]raire/i.test(x)) return "la chambre funéraire";
  return /cr[ée]ma/i.test(d.cerLieu||"")&&!/^(none|intim)$/.test(d.ceremType)?"le crématorium":""; }
 function boutons(id){ var l=sansLogo();
  return '<button class="olbig" type="button" id="'+id+'" style="margin-top:10px;background:#fff;color:#0071e3!important;border:2px solid #0071e3;box-shadow:none">🖨 Imprimer l\'avis</button>'
   +(l?'<button class="btn big" type="button" data-avch="1" style="margin-top:10px">🖨 Pour '+l+', sans logo</button>':""); }

 /* ---------- la question à la famille ---------- */
 var titre=function(){ return siteOuvert()?"Site internet et réseaux sociaux":"Parution sur les réseaux sociaux"; };
 /* une photo arrivée après la réponse : la famille n'a pas répondu pour la photo, on redemande */
 var repondu=function(){ return /^(oui|non)$/.test(d.site||"")&&/^(oui|non)$/.test(d.reseaux||"")&&!(d.photo==="1"&&d.sitePh!=="1"); };
 var moitie=null, qui=function(){ return [d.nom,d.prenom].join(" "); };
 function question(){ var r=repondu(), s=r?d.site+d.reseaux:"", un=/^(ouinon|nonoui)$/.test(s);
  var B=function(v,t){ return '<div class="pick'+(s===v?" on":"")+'" role="button" tabindex="0" aria-pressed="'+(s===v)+'" data-site="'+v+'"><span class="e"></span>'+t+'</div>'; };
  return '<div><p class="rsxPh" style="margin:0 0 12px;font-size:17px;line-height:1.45">« Êtes-vous d\'accord pour que l\'avis'+(d.photo==="1"?", avec la photo,":"")+' paraisse sur notre site internet, où ses proches pourront laisser un mot et où on peut le trouver avec Google, et sur notre page Facebook ? »</p>'
   +'<div class="rsx"><div class="picks">'+B("ouioui","Oui")+B("nonnon","Non")+'</div>'
   +(un||moitie===qui()?'<div class="picks" style="margin-top:12px">'+B("ouinon","Site seulement")+B("nonoui","Facebook seulement")+'</div>':'<button class="link" type="button" data-siteun="1" style="min-height:44px">La famille n\'en veut qu\'un des deux ›</button>')+'</div>'
   +(r?"":'<p class="rsxLock">🔒 Choisissez Oui ou Non pour envoyer l\'avis.</p>')+'</div>'; }
 function choisir(v){ d.site=v.slice(0,3); d.reseaux=v.slice(3); d.sitePh=d.photo; save(); renderStep(); }
 document.addEventListener("click",function(ev){ var c=ev.target.closest?ev.target.closest("[data-site],[data-siteun],[data-avvue],#avLoc"):null; if(!c) return;
  if(c.dataset.site) choisir(c.dataset.site);
  else if(c.dataset.siteun){ moitie=qui(); renderStep(); }
  else if(c.dataset.avvue){ vue=c.dataset.avvue; renderSide(); }
  else { AV_EDIT=true; renderStep(); var i=document.querySelector("[data-loc]"); if(i) i.focus(); } });
 document.addEventListener("keydown",function(ev){ var c=(ev.key==="Enter"||ev.key===" ")&&ev.target.closest?ev.target.closest("[data-site]"):null; if(c){ ev.preventDefault(); choisir(c.dataset.site); } });
 document.addEventListener("input",function(ev){ var i=ev.target; if(!i.matches||!i.matches("[data-loc]")) return; d.locMain=1; d.localites=localitesDe({localites:i.value}); save(); refreshAvis(); });
 var libelle=function(){ var o=function(v){ return v==="oui"?"Oui":"Non"; }; return siteOuvert()?"Site : "+o(d.site)+" · Facebook : "+o(d.reseaux):"Réseaux : "+o(d.reseaux); };

 /* ---------- l'aperçu : les 2 versions ---------- */
 var CSS=".avV{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin:0 0 12px;padding:4px;border-radius:14px;background:#e8e8ed}.avV button{min-height:44px;margin:0;padding:0 6px;border:0;border-radius:11px;background:none;color:#424245;font:inherit;font-size:16px;font-weight:600;cursor:pointer}.avV button[aria-pressed=true]{background:#fff;color:#1d1d1f;box-shadow:0 1px 3px rgba(0,0,0,.12)}"
  +".avT{margin:0 0 12px;padding:14px 16px;border-radius:12px;background:#fff;border:1px solid #d2d2d7;font-size:16px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}.avT u{color:#0b57a4}.avT:empty,.avT[hidden]{display:none}";
 function panneau(){ if(!document.getElementById("avCss")){ var s=document.createElement("style"); s.id="avCss"; s.textContent=CSS; document.head.appendChild(s); }
  var fb=d.reseaux==="oui"&&(!siteOuvert()||repondu()), v=vueIci(), B=function(k,t){ return '<button type="button" class="no-pf" data-avvue="'+k+'" aria-pressed="'+(v===k)+'">'+t+'</button>'; };
  return '<div class="meta"><span>🪧 Avis de décès</span><span>'+(d.photo==="1"?"📷 Avec photo":"Sans photo")+'</span></div>'
   +(fb?'<div class="avV">'+B("papier","🖨️ Papier")+B("reseaux","📱 Réseaux")+'</div>':"")+(v==="reseaux"?'<div class="avT" data-avtexte></div>':"")
   +'<div class="avT" data-avpanne hidden>⚠️ L\'aperçu ne s\'affiche pas. Rechargez la page.</div>'
   +'<div class="avwrap"><img data-avisimg alt="Aperçu de l\'avis de décès" src="'+avisURL+'"><div id="avov">'+ovLines()+'</div></div>'
   +(AV_EDIT?'<p class="kbd" style="margin:6px 0 0">✏️ Cliquez sur une ligne de l\'avis pour la modifier · Entrée = aller à la ligne · cliquez à côté pour valider</p>':""); }
 function vueIci(){ return vue==="reseaux"&&d.reseaux==="oui"&&(!siteOuvert()||repondu())?"reseaux":"papier"; }
 async function texteApercu(){ var e=document.querySelector("[data-avtexte]"); if(!e) return; try{ var T=(await textes()).textesAvis(fiche(),liens()); e.innerHTML=esc(T.facebook).replace(/https:\/\/(\S+)/g,"<u>$1</u>"); }catch(x){ console.warn("texte réseaux",x); } }

 /* ---------- les textes et le mail ---------- */
 var T=null;
 function textes(){ if(!T){ T=import(BASE+"avis/textes-avis.mjs"); T.catch(function(){ T=null; }); } return T; }
 var liens=function(){ return {hommage:adresse(),avis:""}; };
 /* ce que dit l'affiche, corrections à la main comprises : le texte ne dit jamais autre chose que l'image */
 function fiche(){ var A=avis(d), O=d.avisOv||{}, m=String(A.nom||"").replace(/\s+/g," ").trim().match(/^(Madame|Monsieur)\s+(.*)$/), nee=(A.sous||[]).map(function(s){ return (String(s||"").match(/^Née? (.+)$/)||[])[1]; }).filter(Boolean)[0]||"", F={civilite:d.sexe==="F"?"Madame":"Monsieur",prenom:cap(d.prenom),nom:up(d.nom)};
  if("nom" in O) F={civilite:m?m[1]:F.civilite,prenom:"",nom:m?m[2]:String(A.nom||"")};
  return Object.assign(F,{nomNaissance:nee,localites:localites(),quand:String((A.cer||[])[1]||"").replace(/\n/g," "),ou:String((A.cer||[])[2]||"").replace(/\n/g," "),accord:{site:d.site==="oui",facebook:d.reseaux==="oui"}},d.ceremType==="intim"?{quand:A.cer.filter(Boolean).join(" "),ou:""}:{}); }
 var b64=function(b){ return new Promise(function(ok,ko){ var r=new FileReader(); r.onload=function(){ ok(String(r.result).split(",")[1]); }; r.onerror=ko; r.readAsDataURL(b); }); };
 /* ce qui part à l'agence : l'affiche visible dans le mail, les textes prêts, et les 2 versions jointes (réseaux seulement si la famille a dit oui) */
 async function mail(correction){ await pret(); var F=fiche(), L=liens(), nom=String(avis(d).file).replace(/[\\/:*?"<>|#%]/g," ").replace(/\s+/g," ").trim(), R=donnees("reseaux"), K=donnees("papier"), J=[], I={}, html="";
  var petite=await b64(await AFFICHE.jpg(svg(R),720));
  if(d.reseaux==="oui") J.push({Name:nom+" – Réseaux sociaux.jpg",ContentType:"image/jpeg",ContentBytes:await b64(await AFFICHE.facebook(svg(R)))});
  J.push({Name:nom+" – À imprimer.pdf",ContentType:"application/pdf",ContentBytes:await b64(await AFFICHE.pdf(svg(K)))});
  I[J[J.length-1].Name]="data:image/jpeg;base64,"+await b64(await AFFICHE.jpg(svg(K),1240));
  try{ html=(await textes()).suiteDuMail(F,L,{affiche:true,correction:!!correction}); }catch(x){ console.warn("textes de l'avis",x); html='<div><img src="cid:affiche" width="300" alt="Avis de décès" style="display:block;width:300px;height:auto"></div>'; }
  J.push({Name:"affiche.jpg",ContentType:"image/jpeg",ContentId:"affiche",ContentBytes:petite});
  return {html:html,pieces:J,images:I}; }

 window.PFAVIS={siteOuvert:siteOuvert,adresse:adresse,toile:toile,pdf:pdf,vue:vueIci,boutons:boutons,titre:titre,question:question,repondu:repondu,libelle:libelle,panneau:panneau,texteApercu:texteApercu,localites:localites,mail:mail};
})();
