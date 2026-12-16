/* 16/12/2026 — Encaissements (besoin 7) et débours à refacturer (besoin 3). VERSION D'ESSAI.
   Page blanche (règle du 15/12) : rien ne vient d'AVA ; l'appli se remplit à partir de maintenant par ce que l'équipe saisit.
   Règles (REGISTRE-DECISIONS, Compta) :
   - deux types seulement : Acompte et Paiement (plus de Caution) ;
   - espèces : 1 000 € au plus par dossier (blocage voulu, art. D112-3 du Code monétaire et financier) ;
   - contrat signé à domicile : aucun paiement pendant 7 jours (blocage voulu, art. L221-10 du Code de la consommation) ;
   - acompte gardé jusqu'à J+28 : passé J+28 sans solde, le dossier passe dans « Ça traîne » (orange, jamais rouge) ;
   - rien de vert tant que le reste n'est pas à 0 € ET que tous les débours sont tranchés.
   Débours : une ligne naît toute seule quand un bon crématorium est envoyé (Journal, étape N2) ; sinon « ＋ Débours ».
   Données : en ?demo, exemples inventés gardés dans l'onglet (sessionStorage) : rien n'est lu ni écrit ailleurs.
   Sans ?demo : l'enregistrement partagé n'est pas branché (liste à créer ou à compléter avec l'accord de Nathan). */
(function(){
 if(window.PFENC) return;
 var CLE="pfb_enc_demo", ESP_MAX=1000, J28=28, DOMI=7, JOUR=864e5;
 var esc=function(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); };
 var eur=function(n){ return (Math.round((+n||0)*100)/100).toLocaleString("fr-FR",{minimumFractionDigits:0,maximumFractionDigits:2})+" €"; };
 var jIso=function(n){ var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-n); return d.toISOString().slice(0,10); };
 var jours=function(iso){ var d=new Date(iso+"T12:00:00"), t=new Date(); t.setHours(12,0,0,0); return Math.round((t-d)/JOUR); };
 var dTxt=function(iso){ var d=new Date(iso+"T12:00:00"); return isNaN(d)?"":("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2); };
 var cle=function(s){ return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z]+/g," ").trim().split(" ").sort().join(" "); };

 /* ---------- exemples inventés : le même jeu que dossier.html / lib/appels.js ---------- */
 function exemples(){ var n=0, D=function(lib,montant,four,etat,auto){ return {id:"d"+(++n),lib:lib,montant:montant,four:four,etat:etat||"",auto:!!auto}; },
   E=function(type,montant,mode,il){ return {id:"e"+(++n),type:type,montant:montant,mode:mode,date:jIso(il)}; };
  return [
   {nom:"Jeanne EXEMPLE",devis:2900,domicile:jIso(2),enc:[],deb:[D("Avis dans le journal",180,"Le journal","")]},
   {nom:"Lucie EXEMPLE",devis:3200,enc:[E("Acompte",960,"Chèque",5)],deb:[D("Crémation",620,"Crématorium de Sarrebruck","",true),D("Fleurs",90,"Fleuriste","")]},
   {nom:"Louis EXEMPLE",devis:4300,enc:[E("Acompte",1290,"Virement",40)],deb:[D("Avis dans le journal",210,"Le journal","fait"),D("Porteurs extérieurs",160,"PRESTIM","")]},
   {nom:"Anne EXEMPLE",devis:4100,enc:[E("Acompte",1230,"Chèque",52),E("Paiement",2895,"Virement",30)],deb:[D("Taxe de la mairie",25,"Mairie de Morsbach","fait"),D("Fleurs",60,"Fleuriste","non")]},
   {nom:"Henri EXEMPLE",devis:2000,enc:[E("Acompte",600,"Espèces",10)],deb:[D("Crémation",580,"Crématorium de Sarrebruck","",true)]},
   {nom:"Marc EXEMPLE",devis:5000,enc:[E("Acompte",1500,"Espèces",95),E("Paiement",2000,"Virement",60)],deb:[D("Avis dans le journal",190,"Le journal","non")]}];
 }
 var CACHE=null;
 function lire(o){ if(!(o&&o.demo)) return [];
  if(!CACHE){ try{ CACHE=JSON.parse(sessionStorage.getItem(CLE)||"null"); }catch(e){ CACHE=null; } if(!Array.isArray(CACHE)) CACHE=exemples(); }
  return CACHE; }
 function garder(){ try{ sessionStorage.setItem(CLE,JSON.stringify(CACHE)); }catch(e){} }
 function trouver(L,nom){ var k=cle(nom); return L.filter(function(x){ return cle(x.nom)===k; })[0]||null; }

 /* ---------- les comptes d'un dossier ---------- */
 function etat(x){ var enc=x.enc.reduce(function(s,e){ return s+(+e.montant||0); },0),
   refa=x.deb.filter(function(d){ return d.etat==="fait"; }).reduce(function(s,d){ return s+(+d.montant||0); },0),
   du=(+x.devis||0)+refa, reste=Math.max(0,Math.round((du-enc)*100)/100),
   ouverts=x.deb.filter(function(d){ return !d.etat; }),
   ac=x.enc.filter(function(e){ return e.type==="Acompte"; }).sort(function(a,b){ return a.date<b.date?-1:1; })[0],
   traine=!!ac&&reste>0&&jours(ac.date)>J28,
   esp=x.enc.filter(function(e){ return e.mode==="Espèces"; }).reduce(function(s,e){ return s+(+e.montant||0); },0),
   domi=x.domicile?Math.max(0,DOMI-jours(x.domicile)):0;
  return {du:du,enc:enc,reste:reste,ouverts:ouverts,traine:traine,acJ:ac?jours(ac.date):null,esp:esp,domi:domi,solde:!!x.devis&&reste===0&&!ouverts.length}; }

 /* ---------- les 2 blocages voulus : un texte orange, et rien n'est enregistré ---------- */
 function blocage(x,mode,montant){ var s=etat(x);
  if(s.domi>0) return "Contrat signé à domicile le "+dTxt(x.domicile)+" : aucun paiement ne peut être reçu avant 7 jours. Encore "+s.domi+" jour"+(s.domi>1?"s":"")+" (Code de la consommation, art. L221-10).";
  if(mode==="Espèces"&&s.esp+(+montant||0)>ESP_MAX) return "Espèces : 1 000 € au plus pour ce dossier. Déjà reçu en espèces : "+eur(s.esp)+". Il reste "+eur(Math.max(0,ESP_MAX-s.esp))+" possible en espèces ; le reste par chèque, virement ou carte (Code monétaire et financier, art. D112-3).";
  return ""; }
 function ajouterEnc(x,e){ var b=blocage(x,e.mode,e.montant); if(b) return {ok:false,msg:b};
  if(!(+e.montant>0)) return {ok:false,msg:"Indiquez le montant."};
  x.enc.push({id:"e"+Date.now(),type:e.type,montant:+e.montant,mode:e.mode,date:e.date||jIso(0)}); garder(); return {ok:true}; }
 function trancher(x,id,v){ x.deb.forEach(function(d){ if(d.id===id) d.etat=v; }); garder(); }
 function ajouterDeb(x,d){ if(!String(d.lib||"").trim()||!(+d.montant>0)) return {ok:false,msg:"Indiquez quoi et combien."};
  x.deb.push({id:"d"+Date.now(),lib:String(d.lib).trim(),montant:+d.montant,four:String(d.four||"").trim(),etat:""}); garder(); return {ok:true}; }
 /* une ligne naît toute seule quand un bon crématorium est envoyé (Journal, étape N2) — une seule par défunt */
 function depuisJournal(L,jou){ (jou||[]).forEach(function(f){ if(f.Etape!=="N2"||!f.Title) return; var x=trouver(L,f.Title);
  if(!x){ x={nom:f.Title,devis:0,enc:[],deb:[]}; L.push(x); }
  if(!x.deb.some(function(d){ return d.auto; })) x.deb.push({id:"d"+Date.now()+Math.random().toString(36).slice(2,6),lib:"Crémation",montant:0,four:"Crématorium",etat:"",auto:true}); }); }

 /* ---------- le bloc « À refacturer » (page Encaissements et page du défunt) ---------- */
 function htmlDebours(x){ if(!x.deb.length) return "";
  return x.deb.map(function(d){ var t=d.etat==="fait"?'<span class="encSt ok">✓ Refacturé</span>':d.etat==="non"?'<span class="encSt inf">Pas à refacturer</span>'
    :'<span class="encG"><button type="button" class="encB p" data-refa="'+esc(d.id)+'">Refacturé ✓</button><button type="button" class="encB" data-non="'+esc(d.id)+'">Pas à refacturer</button></span>';
   return '<div class="encD"><span class="encL"><b>'+esc(d.lib)+(d.montant?" · "+eur(d.montant):"")+'</b><small>'+esc(d.four||"")+(d.auto?" · noté tout seul avec le bon":"")+'</small></span>'+t+'</div>'; }).join(""); }
 function lier(el,x,apres){ el.querySelectorAll("[data-refa]").forEach(function(b){ b.onclick=function(){ trancher(x,b.getAttribute("data-refa"),"fait"); apres(); }; });
  el.querySelectorAll("[data-non]").forEach(function(b){ b.onclick=function(){ trancher(x,b.getAttribute("data-non"),"non"); apres(); }; }); }

 /* bloc court pour dossier.html : le reste et les débours, avec un lien vers la page Encaissements */
 var CSS=".encBloc{margin-top:22px;padding:4px 22px 6px}.encBloc .sh{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 14px;padding:16px 0 12px}.encBloc h2{margin:0;font-size:20px}"
  +".encD{display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px;padding:11px 0;border-top:1px solid #f0f0f2}.encL{flex:1 1 220px;min-width:0}.encL b{display:block;font-size:17px;font-weight:600}.encL small{display:block;font-size:14px;color:#6e6e73}"
  +".encG{display:flex;gap:8px;flex-wrap:wrap}.encB{min-height:44px;font:inherit;font-size:15px;font-weight:700;color:#0071e3;background:#fff;border:1.5px solid #cfe3fb;border-radius:12px;padding:9px 14px;cursor:pointer}.encB.p{background:#0071e3;color:#fff;border-color:#0071e3}"
  +".encSt{display:inline-flex;align-items:center;font-size:13px;font-weight:700;border-radius:980px;padding:4px 10px;white-space:nowrap}.encSt.ok{color:#187a33;background:#e9f7ed}.encSt.inf{color:#515154;background:#f0f0f2}.encSt.or{color:#8a4b00;background:#fff4e5}.encSt.run{color:#0058b0;background:#eaf3ff}"
  +".encR{font-size:17px;font-weight:600;padding:0 0 12px}.encR small{display:block;font-size:14px;font-weight:400;color:#6e6e73}.encA{display:block;padding:13px 0 12px;border-top:1px solid #f0f0f2;font-size:15px;font-weight:700;color:#0071e3;text-decoration:none;min-height:44px}";
 function style(){ if(document.getElementById("encCss")) return; var s=document.createElement("style"); s.id="encCss"; s.textContent=CSS; document.head.appendChild(s); }
 function pastille(s,x){ if(!x.devis) return '<span class="encSt inf">Montant du devis à noter</span>';
  if(s.solde) return '<span class="encSt ok">✓ Soldé</span>';
  if(s.traine) return '<span class="encSt or">Ça traîne : acompte d\'il y a '+s.acJ+' jours</span>';
  return '<span class="encSt run">Reste '+eur(s.reste)+'</span>'; }
 function bloc(el,nom,o){ o=o||{}; if(!el) return; var L=lire(o), x=trouver(L,nom);
  if(!o.demo){ el.hidden=true; return; }      // page blanche : rien d'enregistré tant que la liste n'est pas branchée
  style(); var lien=(o.base||"")+"encaissements/?demo#defunt="+encodeURIComponent(nom);
  if(!x){ el.innerHTML='<section class="card encBloc"><div class="sh"><h2>Encaissements</h2></div><div class="encR">Rien de noté pour ce défunt.<small>Acomptes, paiements et débours à refacturer se notent dans Encaissements.</small></div><a class="encA" href="'+esc(lien)+'">＋ Encaissement ou débours ›</a></section>'; el.hidden=false; return; }
  var s=etat(x);
  el.innerHTML='<section class="card encBloc" aria-label="Encaissements"><div class="sh"><h2>Encaissements</h2>'+pastille(s,x)+'</div>'
   +'<div class="encR">'+(x.devis?"Encaissé "+eur(s.enc)+" sur "+eur(s.du):"Devis pas encore noté")+(s.ouverts.length?'<small>'+s.ouverts.length+' débours à trancher : refacturé ou pas ?</small>':"")+'</div>'
   +(x.deb.length?'<div><b style="display:block;font-size:15px;color:#6e6e73;padding:4px 0 2px">À refacturer</b>'+htmlDebours(x)+'</div>':"")
   +'<a class="encA" href="'+esc(lien)+'">Ouvrir les encaissements de ce défunt ›</a></section>';
  el.hidden=false; lier(el,x,function(){ bloc(el,nom,o); }); }

 window.PFENC={lire:lire,trouver:trouver,etat:etat,blocage:blocage,ajouterEnc:ajouterEnc,ajouterDeb:ajouterDeb,trancher:trancher,depuisJournal:depuisJournal,
  htmlDebours:htmlDebours,lier:lier,pastille:pastille,bloc:bloc,style:style,eur:eur,esc:esc,dTxt:dTxt,jIso:jIso,garder:garder,ESP_MAX:ESP_MAX};
})();
