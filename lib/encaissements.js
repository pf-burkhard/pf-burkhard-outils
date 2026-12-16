/* 16/12/2026 — Encaissements (besoin 7) et débours à refacturer (besoin 3). VERSION D'ESSAI.
   2e passe : suit la maquette validée le 14/12 (10-encaissements.html) et le registre des décisions :
   - deux types seulement : ACOMPTE et PAIEMENT, jamais de mélange ; l'appli ne calcule aucun solde (AVA reste la caisse) ;
   - un acompte est gardé au coffre jusqu'à J+28 après la facture (ou après sa réception si la facture n'est pas notée) ;
     arrivé à J+28 : Rendu ✍️ / Déposé 🏦 / Détruit. Déposé = il devient un PAIEMENT, plafonné au montant de l'acompte ;
   - un acompte n'entre jamais dans une remise : seuls les paiements par chèque ou espèces y entrent ;
   - « 🏦 Remise de la semaine » = un bordereau GÉNÉRAL le lundi par agence (tableau par chèque) → Déposée → Comptable.
     En essai : aperçu à l'écran seulement, aucun PDF ni mail ;
   - espèces : 1 000 € au plus par dossier (blocage voulu, art. D112-3 du Code monétaire et financier) ;
   - contrat signé à domicile : aucun paiement pendant 7 jours (blocage voulu, art. L221-10 du Code de la consommation) ;
   - un dossier est « ✓ tout est tranché » (vert) seulement quand aucun acompte n'attend et que chaque débours est tranché.
   Débours : une ligne naît toute seule quand un bon crématorium est envoyé (Journal, étape N2) ; sinon « ＋ Débours ».
   Données : en ?demo, exemples inventés gardés dans l'onglet (sessionStorage) : rien n'est lu ni écrit ailleurs.
   Sans ?demo : l'enregistrement partagé n'est pas branché (liste à créer avec l'accord de Nathan). */
(function(){
 if(window.PFENC) return;
 var CLE="pfb_enc_demo2", ESP_MAX=1000, J28=28, DOMI=7, JOUR=864e5, NBSP=" ";
 var esc=function(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); };
 /* « 1 980 € » : espace insécable entre les milliers et avant € */
 var eur=function(n){ var v=Math.round((+n||0)*100)/100, e=Math.floor(Math.abs(v)), c=Math.round((Math.abs(v)-e)*100);
  var t=String(e).replace(/\B(?=(\d{3})+(?!\d))/g,NBSP); return (v<0?"-":"")+t+(c?","+("0"+c).slice(-2):"")+NBSP+"€"; };
 var jIso=function(n){ var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-n); return d.toISOString().slice(0,10); };
 var jours=function(iso){ var d=new Date(iso+"T12:00:00"), t=new Date(); t.setHours(12,0,0,0); return Math.round((t-d)/JOUR); };
 var plus=function(iso,n){ var d=new Date(iso+"T12:00:00"); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); };
 var dTxt=function(iso){ var d=new Date(iso+"T12:00:00"); return isNaN(d)?"":("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2); };
 var lundi=function(){ var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d.toISOString().slice(0,10); };
 var cle=function(s){ return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z]+/g," ").trim().split(" ").sort().join(" "); };

 /* ---------- exemples inventés : le même jeu que dossier.html / lib/appels.js ---------- */
 function exemples(){ var n=0, D=function(lib,montant,four,etat,auto){ return {id:"d"+(++n),lib:lib,montant:montant,four:four,etat:etat||"",auto:!!auto}; },
   A=function(montant,mode,il,fac,num,banque){ return {id:"e"+(++n),type:"Acompte",montant:montant,mode:mode,date:jIso(il),facture:fac==null?"":jIso(fac),num:num||"",banque:banque||"",etat:"garde"}; },
   P=function(montant,mode,il,num,banque,rem){ return {id:"e"+(++n),type:"Paiement",montant:montant,mode:mode,date:jIso(il),num:num||"",banque:banque||"",rem:rem||""}; };
  return [
   {nom:"Jeanne EXEMPLE",agence:"Behren",domicile:jIso(2),enc:[],deb:[D("Avis dans le journal",180,"Le journal","")]},
   {nom:"Lucie EXEMPLE",agence:"Behren",enc:[A(1200,"Chèque",16,15,"2223334","Société Générale")],deb:[D("Crémation",620,"Crématorium de Sarrebruck","",true),D("Fleurs",90,"Fleuriste","")]},
   {nom:"Louis EXEMPLE",agence:"Forbach",enc:[A(750,"Chèque",34,30,"1112223","Crédit Agricole"),P(980,"Chèque",2,"1234567","Crédit Mutuel")],deb:[D("Avis dans le journal",210,"Le journal","fait")]},
   {nom:"Anne EXEMPLE",agence:"Behren",enc:[P(1000,"Chèque",1,"7654321","CIC"),P(250,"Espèces",3)],deb:[D("Taxe de la mairie",25,"Mairie de Morsbach","fait"),D("Fleurs",60,"Fleuriste","non")]},
   {nom:"Henri EXEMPLE",agence:"Forbach",enc:[A(600,"Espèces",31,29)],deb:[D("Crémation",580,"Crématorium de Sarrebruck","",true)]},
   {nom:"Marc EXEMPLE",agence:"Behren",enc:[A(1500,"Chèque",60,58,"3334445","Banque Populaire"),P(1980,"Virement",20)],deb:[D("Avis dans le journal",190,"Le journal","non")]}];
 }
 var CACHE=null;
 function lire(o){ if(!(o&&o.demo)) return [];
  if(!CACHE){ try{ CACHE=JSON.parse(sessionStorage.getItem(CLE)||"null"); }catch(e){ CACHE=null; }
   if(!Array.isArray(CACHE)){ CACHE=exemples(); CACHE[5].enc[0].etat="rendu"; } }
  return CACHE; }
 function garder(){ try{ sessionStorage.setItem(CLE,JSON.stringify(CACHE)); }catch(e){} }
 function trouver(L,nom){ var k=cle(nom); return L.filter(function(x){ return cle(x.nom)===k; })[0]||null; }

 /* ---------- un acompte : gardé, ou arrivé à J+28 ---------- */
 function echeance(a){ return plus(a.facture||a.date,J28); }
 function arrive(a){ return a.type==="Acompte"&&a.etat==="garde"&&jours(echeance(a))>=0; }
 /* ---------- l'état d'un dossier : aucun calcul de solde ---------- */
 function etat(x){ var ac=x.enc.filter(function(e){ return e.type==="Acompte"&&e.etat==="garde"; }),
   ouverts=x.deb.filter(function(d){ return !d.etat; }),
   esp=x.enc.filter(function(e){ return e.mode==="Espèces"&&!(e.type==="Paiement"&&e.de); }).reduce(function(s,e){ return s+(+e.montant||0); },0),
   domi=x.domicile?Math.max(0,DOMI-jours(x.domicile)):0;
  return {gardes:ac.filter(function(a){ return !arrive(a); }),arrives:ac.filter(arrive),ouverts:ouverts,esp:esp,domi:domi,
   tranche:!ac.length&&!ouverts.length}; }

 /* ---------- les 2 blocages voulus : un texte orange, et rien n'est enregistré ---------- */
 function blocage(x,mode,montant){ var s=etat(x);
  if(s.domi>0) return "Contrat signé à domicile le "+dTxt(x.domicile)+" : aucun paiement ne peut être reçu avant 7 jours. Encore "+s.domi+" jour"+(s.domi>1?"s":"")+" (Code de la consommation, art. L221-10).";
  if(mode==="Espèces"&&s.esp+(+montant||0)>ESP_MAX) return "Espèces : 1"+NBSP+"000"+NBSP+"€ au plus pour ce dossier. Déjà reçu en espèces : "+eur(s.esp)+". Encore "+eur(Math.max(0,ESP_MAX-s.esp))+" possible en espèces ; au-delà, par chèque, virement ou carte (Code monétaire et financier, art. D112-3).";
  return ""; }
 function ajouterEnc(x,e){ var b=blocage(x,e.mode,e.montant); if(b) return {ok:false,msg:b};
  if(!(+e.montant>0)) return {ok:false,msg:"Indiquez le montant."};
  var l={id:"e"+Date.now(),type:e.type==="Acompte"?"Acompte":"Paiement",montant:+e.montant,mode:e.mode,date:e.date||jIso(0),num:String(e.num||"").trim(),banque:String(e.banque||"").trim()};
  if(l.type==="Acompte"){ l.etat="garde"; l.facture=e.facture||""; } else l.rem="";
  x.enc.push(l); garder(); return {ok:true}; }
 /* J+28 : Rendu / Déposé / Détruit. Déposé = un PAIEMENT, plafonné au montant de l'acompte, qui entre dans la remise. */
 function finAcompte(x,id,v,montant){ var a=x.enc.filter(function(e){ return e.id===id; })[0]; if(!a) return {ok:false,msg:"Acompte introuvable."};
  if(v==="depose"){ var m=Math.min(+montant||a.montant,a.montant); if(!(m>0)) return {ok:false,msg:"Indiquez le montant à déposer."};
   x.enc.push({id:"e"+Date.now(),type:"Paiement",montant:m,mode:a.mode,date:jIso(0),num:a.num,banque:a.banque,rem:"",de:a.id}); }
  a.etat=v; a.fin=jIso(0); garder(); return {ok:true}; }
 function trancher(x,id,v){ x.deb.forEach(function(d){ if(d.id===id) d.etat=v; }); garder(); }
 function ajouterDeb(x,d){ if(!String(d.lib||"").trim()||!(+d.montant>0)) return {ok:false,msg:"Indiquez quoi et combien."};
  x.deb.push({id:"d"+Date.now(),lib:String(d.lib).trim(),montant:+d.montant,four:String(d.four||"").trim(),etat:""}); garder(); return {ok:true}; }
 /* une ligne naît toute seule quand un bon crématorium est envoyé (Journal, étape N2) — une seule par défunt */
 function depuisJournal(L,jou){ (jou||[]).forEach(function(f){ if(f.Etape!=="N2"||!f.Title) return; var x=trouver(L,f.Title);
  if(!x){ x={nom:f.Title,agence:"Behren",enc:[],deb:[]}; L.push(x); }
  if(!x.deb.some(function(d){ return d.auto; })) x.deb.push({id:"d"+Date.now()+Math.random().toString(36).slice(2,6),lib:"Crémation",montant:0,four:"Crématorium",etat:"",auto:true}); }); }

 /* ---------- 🏦 remise de la semaine : par agence, paiements par chèque ou espèces seulement (jamais un acompte) ---------- */
 function remise(L,agence){ var l=[]; L.forEach(function(x){ if((x.agence||"Behren")!==agence) return;
   x.enc.forEach(function(e){ if(e.type==="Paiement"&&(e.mode==="Chèque"||e.mode==="Espèces")&&e.rem!=="Comptable") l.push({x:x,e:e}); }); });
  var t=l.reduce(function(s,r){ return s+r.e.montant; },0), st=l.length&&l.every(function(r){ return r.e.rem==="Déposée"; })?"Déposée":"";
  return {lignes:l,total:t,statut:st,lundi:lundi()}; }
 function marquerRemise(L,agence,v){ remise(L,agence).lignes.forEach(function(r){ r.e.rem=v; }); garder(); }

 /* ---------- le bloc « À refacturer » (page Encaissements et page du défunt) ---------- */
 function htmlDebours(x){ if(!x.deb.length) return "";
  return x.deb.map(function(d){ var t=d.etat==="fait"?'<span class="encSt ok">✓ Refacturé</span>':d.etat==="non"?'<span class="encSt inf">Pas à refacturer</span>'
    :'<span class="encG"><button type="button" class="encB p" data-refa="'+esc(d.id)+'">Refacturé ✓</button><button type="button" class="encB" data-non="'+esc(d.id)+'">Pas à refacturer</button></span>';
   return '<div class="encD"><span class="encL"><b>'+esc(d.lib)+(d.montant?" · "+eur(d.montant):"")+'</b><small>'+esc(d.four||"")+(d.auto?" · noté tout seul avec le bon":"")+'</small></span>'+t+'</div>'; }).join(""); }
 function lier(el,x,apres){ el.querySelectorAll("[data-refa]").forEach(function(b){ b.onclick=function(){ trancher(x,b.getAttribute("data-refa"),"fait"); apres(); }; });
  el.querySelectorAll("[data-non]").forEach(function(b){ b.onclick=function(){ trancher(x,b.getAttribute("data-non"),"non"); apres(); }; }); }

 var CSS=".encBloc{margin-top:22px;padding:4px 22px 6px}.encBloc .sh{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 14px;padding:16px 0 12px}.encBloc h2{margin:0;font-size:20px}"
  +".encD{display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px;padding:11px 0;border-top:1px solid #f0f0f2}.encL{flex:1 1 220px;min-width:0}.encL b{display:block;font-size:17px;font-weight:600}.encL small{display:block;font-size:14px;color:#6e6e73}"
  +".encG{display:flex;gap:8px;flex-wrap:wrap}.encB{min-height:44px;font:inherit;font-size:15px;font-weight:700;color:#0071e3;background:#fff;border:1.5px solid #cfe3fb;border-radius:12px;padding:9px 14px;cursor:pointer}.encB.p{background:#0071e3;color:#fff;border-color:#0071e3}"
  +".encSt{display:inline-flex;align-items:center;font-size:13px;font-weight:700;border-radius:980px;padding:4px 10px;white-space:nowrap}.encSt.ok{color:#187a33;background:#e9f7ed}.encSt.inf{color:#515154;background:#f0f0f2}.encSt.or{color:#8a4b00;background:#fff4e5}.encSt.run{color:#0058b0;background:#eaf3ff}"
  +".encR{font-size:17px;font-weight:600;padding:0 0 12px}.encR small{display:block;font-size:14px;font-weight:400;color:#6e6e73}.encA{display:block;padding:13px 0 12px;border-top:1px solid #f0f0f2;font-size:15px;font-weight:700;color:#0071e3;text-decoration:none;min-height:44px}";
 function style(){ if(document.getElementById("encCss")) return; var s=document.createElement("style"); s.id="encCss"; s.textContent=CSS; document.head.appendChild(s); }
 function pastille(s){ if(s.arrives.length) return '<span class="encSt or">🔔 Acompte arrivé à J+28</span>';
  if(s.tranche) return '<span class="encSt ok">✓ tout est tranché</span>';
  if(s.gardes.length) return '<span class="encSt run">⏳ Acompte gardé</span>';
  return '<span class="encSt run">'+s.ouverts.length+' débours à trancher</span>'; }
 function resume(x,s){ var p=x.enc.filter(function(e){ return e.type==="Paiement"; }).length, a=s.gardes.length+s.arrives.length;
  return (p?p+" paiement"+(p>1?"s":"")+" noté"+(p>1?"s":""):"Aucun paiement noté")+(a?" · "+a+" acompte"+(a>1?"s":"")+" au coffre":"")+(s.ouverts.length?" · "+s.ouverts.length+" débours à trancher":""); }
 /* bloc court pour dossier.html : l'état du dossier et les débours, avec un lien vers la page Encaissements */
 function bloc(el,nom,o){ o=o||{}; if(!el) return; var L=lire(o), x=trouver(L,nom);
  if(!o.demo){ el.hidden=true; return; }      // page blanche : rien d'enregistré tant que la liste n'est pas branchée
  style(); var lien=(o.base||"")+"encaissements/?demo#defunt="+encodeURIComponent(nom);
  if(!x){ el.innerHTML='<section class="card encBloc"><div class="sh"><h2>Encaissements</h2></div><div class="encR">Rien de noté pour ce défunt.<small>Acomptes, paiements et débours à refacturer se notent dans Encaissements.</small></div><a class="encA" href="'+esc(lien)+'">＋ Chèque, espèces ou débours ›</a></section>'; el.hidden=false; return; }
  var s=etat(x);
  el.innerHTML='<section class="card encBloc" aria-label="Encaissements"><div class="sh"><h2>Encaissements</h2>'+pastille(s)+'</div>'
   +'<div class="encR">'+esc(resume(x,s))+'</div>'
   +(x.deb.length?'<div><b style="display:block;font-size:15px;color:#6e6e73;padding:4px 0 2px">À refacturer</b>'+htmlDebours(x)+'</div>':"")
   +'<a class="encA" href="'+esc(lien)+'">Ouvrir les encaissements de ce défunt ›</a></section>';
  el.hidden=false; lier(el,x,function(){ bloc(el,nom,o); }); }

 window.PFENC={lire:lire,trouver:trouver,etat:etat,blocage:blocage,ajouterEnc:ajouterEnc,finAcompte:finAcompte,ajouterDeb:ajouterDeb,trancher:trancher,depuisJournal:depuisJournal,
  remise:remise,marquerRemise:marquerRemise,echeance:echeance,arrive:arrive,htmlDebours:htmlDebours,lier:lier,pastille:pastille,resume:resume,bloc:bloc,style:style,eur:eur,esc:esc,dTxt:dTxt,jIso:jIso,garder:garder,ESP_MAX:ESP_MAX};
})();
