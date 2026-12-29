/* 24/12/2026 (l'agence) : l'avis de décès en DEUX VERSIONS, un seul dessin (lib/avis/, préparé avec le site, à ne pas retoucher ici).
     📱 réseaux sociaux : l'affiche au format de Facebook, dans le mail, et un seul texte, à copier ou à envoyer ; jamais de QR code
     🖨️ papier          : l'affiche A4, avec le QR code, en PDF : la seule pièce jointe (29/12/2026)
   Le logo et les deux agences sont sur les deux.
   Le Word n'est plus joint : une ligne se corrige dans la page (« Cas rare »). Il ne sert plus que de secours si l'affiche ne se dessine pas.
   Le lien, le QR code et la question « site internet » dorment tant que le site n'est pas ouvert : window.PFSITE = {ouvert(), adresse(d)}.
   Un QR code imprimé ne se change plus : aucun sur du papier avant l'ouverture. Avec « ?demo&site » il se voit, barré « EXEMPLE ».
   Se sert de d, avis, cap, up, clean, esc, save, photoURL, ovLines, avisURL, AV_EDIT et LAY de necro/index.html. */
(function(){
 "use strict";
 if(window.PFAVIS) return;
 var BASE=(document.currentScript&&document.currentScript.src||location.href).replace(/[^/]*$/,""), vue="papier";
 var exemple=function(){ return !!(window.PFJOURNAL&&PFJOURNAL.demo()); };
 var ouvert=function(){ return !!(window.PFSITE&&PFSITE.ouvert()); };
 /* en exemple, le site à venir (question, lien, QR code barré) se montre seulement avec « ?demo&site » : « ?demo » reste ce que l'équipe a vraiment */
 var montre=function(){ return exemple()&&/[?&]site(&|=|$)/.test(location.search); };
 var siteOuvert=function(){ return ouvert()||montre(); };
 /* la page du défunt sur le site, seulement si la famille accepte le site */
 function adresse(){ if(d.site!=="oui") return ""; if(ouvert()) return PFSITE.adresse(d)||"";
  return montre()?"https://notre-site.exemple/"+(clean([d.prenom,d.nom].join(" ")).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z]+/g,"-").replace(/^-|-$/g,"")||"avis"):""; }

 /* ---------- le dessin ---------- */
 var P=null;
 /* lib/avis/ se charge après la page (la police et les images y sont) : on l'attend, sans bloquer la saisie */
 function pret(){ if(P) return P;
  P=new Promise(function(ok,ko){ var fini=false, voir=function(){ if(fini) return; if(typeof AFFICHE!=="undefined"){ fini=true; AFFICHE.prete().then(ok,ko); } else if(document.readyState==="complete"){ fini=true; ko(new Error("dessin de l'avis absent")); } };
   document.addEventListener("DOMContentLoaded",voir); window.addEventListener("load",function(){ setTimeout(voir,0); }); voir(); });
  P.catch(function(){ P=null; }); return P; }
 /* ---------- les communes en haut de l'avis ---------- */
 /* 29/12/2026 (l'agence) : celle de la nécrologie est déjà mise, la famille peut en ajouter ; 3 au plus. Demandées ici, au moment de l'avis : la nécrologie n'a qu'un lieu de parution.
    L'avis part souvent AVANT la nécrologie : en attendant, le domicile, sinon la commune de la cérémonie ; jamais celle d'un crématorium, ni celle d'obsèques dans l'intimité.
      d.avCom  = les communes ajoutées (texte, séparées par des virgules ; absent = jamais touché), reprises par l'avis mortuaire du journal
      d.avSans = la commune proposée que la personne a retirée        d.avPrem = celle d'un avis déjà parti : la nécrologie faite ensuite ne la change plus */
 var COMMAX=3, ajout=null;   /* ajout = le défunt pour qui la case « Ajouter une commune » est ouverte */
 var liste=function(v){ return localitesDe({localites:v}); }, crema=function(x){ return /cr[ée]mato/i.test(x.cerLieu||""); };
 function premiere(x){ return x.avPrem||localitesAuto(x,cap)[0]||(/^(none|intim)?$/.test(x.ceremType||"")||crema(x)?"":cap(x.cerCommune||"")); }
 function localites(x){ x=x||d; if(x.locMain) return localitesDe(x).map(cap).slice(0,COMMAX);   /* un avis commencé avant le 29/12/2026 */
  var p=premiere(x); return liste((p&&p!==x.avSans?[p]:[]).concat(liste(x.avCom).map(cap))).slice(0,COMMAX); }
 /* l'avis d'abord, la nécro ensuite : elle propose la commune déjà mise sur l'avis */
 function commune(){ if(d._doneAv&&!d.avPrem&&!d.locMain) d.avPrem=premiere(d); return (d.locMain||d._doneAv||d.avSans||liste(d.avCom).length)&&localites()[0]||""; }
 function garder(L){ var p=premiere(d); delete d.locMain; delete d.localites; delete d.avSans; if(p&&L.indexOf(p)<0) d.avSans=p; d.avCom=L.filter(function(v){ return v!==p; }).join(", "); ajout=null; save(); refaire(); }
 function ajouter(v){ v=liste(v).map(cap); if(!v.length) return; garder(liste(localites().concat(v)).slice(0,COMMAX)); v.forEach(function(x){ if(!villeOk(x)) toast("📍 « "+x+" » : commune inconnue, vérifiez l'orthographe",7000); }); }
 function champCommunes(){ if(d.avCom==null&&!d.locMain&&!d._doneAv&&clean(d.mCom)) d.avCom=d.mCom;   /* déjà données pour l'avis mortuaire */
  var L=localites(), plus=L.length<COMMAX, champ=plus&&(ajout===d||!L.length), S=liste([premiere(d),cap(d.domicile||""),crema(d)?"":cap(d.cerCommune||""),cap(d.cimetiere||"")]).filter(function(v){ return L.indexOf(v)<0&&villeOk(v); }).slice(0,3);
  return '<label style="margin-top:0">Communes en haut de l\'avis</label><div class="avCs">'+L.map(function(v){ return '<span>'+esc(v)+'<button type="button" class="no-pf" data-comx="'+esc(v)+'" aria-label="Retirer '+esc(v)+'">✕</button></span>'; }).join("")
   +(plus&&!champ?'<button type="button" class="link" data-complus>＋ Ajouter une commune</button>':"")+'</div>'
   +(champ?'<div class="ac"><input data-comin data-ac="1" type="text" autocomplete="off" lang="fr" aria-label="Commune à ajouter" placeholder="Commune (tapez 3 lettres)"></div>'+(S.length?'<div class="sugg">'+S.map(function(v){ return '<button type="button" data-comsug="'+esc(v)+'">＋ '+esc(v)+'</button>'; }).join("")+'</div>':""):""); }
 function refaire(taper){ var b=document.getElementById("avCom"); if(!b){ renderStep(); return; } b.innerHTML=champCommunes(); b.querySelectorAll("input[data-ac]").forEach(acBind); if(taper){ var i=b.querySelector("[data-comin]"); if(i) i.focus(); } renderSide(); var n=document.getElementById("avBesoin"); if(n) n.innerHTML=besoinHTML(); }
 /* la case : Entrée ou virgule ajoute ; en la quittant, ce qui est tapé est gardé (« spich » devient Spicheren s'il n'y a qu'une commune possible) */
 function brancher(i){ var prend=function(){ var q=norm(i.value); if(!q) return false; var V=villesN(), m=V.filter(function(v){ return v.n===q; })[0]||(q.length>2&&function(L){ return L.length===1&&L[0]; }(V.filter(function(v){ return v.n.indexOf(q)===0; }))); var t=m?m.l:i.value; i.value=""; ajouter(t); return true; };
  i.addEventListener("keydown",function(ev){ if(ev.key!=="Enter"&&ev.key!==",") return; if(ev.defaultPrevented||!i.isConnected) return; ev.preventDefault(); ev.stopPropagation(); prend(); });
  i.addEventListener("blur",function(){ setTimeout(function(){ if(i.isConnected&&document.activeElement!==i) prend(); },160); }); }
 /* nom long : le NOM passe à la ligne, plutôt qu'une ligne minuscule. Une ligne corrigée à la main reste telle quelle */
 function lignesAvis(){ var A=avis(d), n=" "+up(d.nom); return A.nom.length>32&&!("nom" in (d.avisOv||{}))&&A.nom.endsWith(n)?Object.assign({},A,{nom:A.nom.slice(0,-n.length)+"\n"+n.slice(1)}):A; }
 function donnees(v){ return {A:lignesAvis(),d:Object.assign({},d,{localites:localites()}),photo:d.photo==="1"?PFCADRE.url():"",hommageUrl:v==="reseaux"?"":adresse()}; }
 var BARRE='<g transform="translate(297.65 773.4) rotate(-20)"><rect x="-36" y="-10" width="72" height="20" rx="4" fill="#fff" stroke="#b0001a" stroke-width="1.4"/><text y="4.6" font-size="13" font-weight="700" text-anchor="middle" fill="#b0001a">EXEMPLE</text></g>';
 function svg(p){ var s=AFFICHE.affiche(p); return p.hommageUrl&&!ouvert()?s.replace(/<\/svg>$/,BARRE+"</svg>"):s; }
 /* v : « reseaux » ou « papier » */
 async function toile(v,vite){ await pret(); if(vite&&PFCADRE.enCours()) PFCADRE.prete().then(refreshAvis); else await PFCADRE.prete();   /* vite = l'aperçu : il n'attend pas le fond de la photo */
  var p=donnees(v), c=await AFFICHE.toile(svg(p)); LAY=AFFICHE.lignes(p); placePhoto=AFFICHE.cadre(p); return c; }
 var placePhoto=null;
 async function pdf(v){ await pret(); await PFCADRE.prete(); return AFFICHE.pdf(svg(donnees(v))); }

 /* 28/12/2026 (l'agence) : jamais d'avis sans la signature BURKHARD, même en chambre funéraire, à la morgue ou au crématorium */
 function boutons(id){ return '<button class="olbig" type="button" id="'+id+'" style="margin-top:10px;background:#fff;color:#0071e3!important;border:2px solid #0071e3;box-shadow:none">🖨 Imprimer l\'avis</button>'; }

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
 document.addEventListener("click",function(ev){ var c=ev.target.closest?ev.target.closest("[data-site],[data-siteun],[data-avvue],[data-comx],[data-complus],[data-comsug]"):null; if(!c) return;
  if(c.dataset.site) choisir(c.dataset.site);
  else if(c.dataset.siteun){ moitie=qui(); renderStep(); }
  else if(c.dataset.avvue){ vue=c.dataset.avvue; renderSide(); }
  else if(c.dataset.comx) garder(localites().filter(function(v){ return v!==c.dataset.comx; }));
  else if(c.dataset.comsug) ajouter(c.dataset.comsug);
  else { ajout=d; refaire(true); } });
 document.addEventListener("keydown",function(ev){ var c=(ev.key==="Enter"||ev.key===" ")&&ev.target.closest?ev.target.closest("[data-site]"):null; if(c){ ev.preventDefault(); choisir(c.dataset.site); } });
 var libelle=function(){ var o=function(v){ return v==="oui"?"Oui":"Non"; }; return siteOuvert()?"Site : "+o(d.site)+" · Facebook : "+o(d.reseaux):"Réseaux : "+o(d.reseaux); };

 /* ---------- l'aperçu : les 2 versions ---------- */
 var CSS=".avV{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin:0 0 12px;padding:4px;border-radius:14px;background:#e8e8ed}.avV button{min-height:44px;margin:0;padding:0 6px;border:0;border-radius:11px;background:none;color:#424245;font:inherit;font-size:16px;font-weight:600;cursor:pointer}.avV button[aria-pressed=true]{background:#fff;color:#1d1d1f;box-shadow:0 1px 3px rgba(0,0,0,.12)}"
  +".avT{margin:0 0 12px;padding:14px 16px;border-radius:12px;background:#fff;border:1px solid #d2d2d7;font-size:16px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}.avT u{color:#0b57a4}.avT:empty,.avT[hidden]{display:none}";
 function panneau(){ if(!document.getElementById("avCss")){ var s=document.createElement("style"); s.id="avCss"; s.textContent=CSS; document.head.appendChild(s); }
  var fb=d.reseaux==="oui"&&(!siteOuvert()||repondu()), v=vueIci(), B=function(k,t){ return '<button type="button" class="no-pf" data-avvue="'+k+'" aria-pressed="'+(v===k)+'">'+t+'</button>'; };
  return (fb?'<div class="avV">'+B("papier","🖨️ Papier")+B("reseaux","📱 Réseaux")+'</div>':"")+(v==="reseaux"?PFPARTAGE.html()+'<div class="avT" data-avtexte></div>':"")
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
 /* ce qui part à l'agence (29/12/2026, sur le premier vrai mail reçu : « on n'a pas besoin de le mettre autant de fois ») :
    l'affiche une seule fois, dans le mail, assez grande pour être enregistrée puis publiée si la famille a dit oui ; le texte prêt ; le PDF seul en pièce jointe */
 async function mail(correction){ await pret(); await PFCADRE.prete(); var F=fiche(), L=liens(), nom=String(avis(d).file).replace(/[\\/:*?"<>|#%]/g," ").replace(/\s+/g," ").trim(), R=donnees("reseaux"), K=donnees("papier"), J=[], I={}, html="";
  var visible=await b64(await (d.reseaux==="oui"?AFFICHE.facebook(svg(R)):AFFICHE.jpg(svg(R),720)));
  J.push({Name:nom+" – À imprimer.pdf",ContentType:"application/pdf",ContentBytes:await b64(await AFFICHE.pdf(svg(K)))});
  I[J[J.length-1].Name]="data:image/jpeg;base64,"+await b64(await AFFICHE.jpg(svg(K),1240));
  try{ html=(await textes()).suiteDuMail(F,L,{affiche:true,correction:!!correction,copier:new URL("../copier/",BASE).href}); }catch(x){ console.warn("textes de l'avis",x); html='<div><img src="cid:affiche" width="300" alt="Avis de décès" style="display:block;width:300px;height:auto"></div>'; }
  J.push({Name:nom+".jpg",ContentType:"image/jpeg",ContentId:"affiche",ContentBytes:visible});
  return {html:html,pieces:J,images:I}; }

 /* l'affiche au format de Facebook et son texte, pour le partage du téléphone (lib/avis-partage.js) */
 async function pourPartage(){ await pret(); await PFCADRE.prete(); var t=(await textes()).textesAvis(fiche(),liens()).facebook, b=await AFFICHE.facebook(svg(donnees("reseaux")));
  return {texte:t,image:new File([b],String(avis(d).file).replace(/[\\/:*?"<>|#%]/g," ").replace(/\s+/g," ").trim()+".jpg",{type:"image/jpeg"})}; }
 /* l'avis à relire par la famille (lib/avis-famille.js) : la feuille telle qu'elle sera imprimée, dans le mail et en pièce jointe */
 async function relecture(){ await pret(); await PFCADRE.prete(); var K=donnees("papier"), nom=String(avis(d).file).replace(/[\\/:*?"<>|#%]/g," ").replace(/\s+/g," ").trim(), p=nom+" – à relire.pdf", I={};
  I[p]="data:image/jpeg;base64,"+await b64(await AFFICHE.jpg(svg(K),1240));
  return {html:'<img src="cid:affiche" width="420" alt="Avis de décès" style="display:block;width:420px;max-width:100%;height:auto;border:1px solid #D9D3C7">',images:I,
   pieces:[{Name:p,ContentType:"application/pdf",ContentBytes:await b64(await AFFICHE.pdf(svg(K)))},{Name:nom+".jpg",ContentType:"image/jpeg",ContentId:"affiche",ContentBytes:await b64(await AFFICHE.jpg(svg(K),840))}]}; }

 window.PFAVIS={relecture:relecture,pourPartage:pourPartage,siteOuvert:siteOuvert,adresse:adresse,toile:toile,pdf:pdf,vue:vueIci,boutons:boutons,titre:titre,question:question,repondu:repondu,libelle:libelle,panneau:panneau,texteApercu:texteApercu,localites:localites,commune:commune,champCommunes:champCommunes,ajouter:ajouter,brancher:brancher,mail:mail,poserCadre:function(){ PFCADRE.poser(placePhoto); }};
})();
