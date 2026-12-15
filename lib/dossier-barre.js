/* 15/12/2026 : la porte d'entrée « Dossier » (dossier.html), vue depuis chaque page.
   1) Dans le bandeau du défunt (posé par defunt-bloc.js) : le retour « ‹ Dossier ». On revient au dossier de CE défunt,
      d'où l'on ouvre n'importe quel autre outil sans retaper le nom.
   2) Page sans bandeau (Planning) : si un défunt est dans l'adresse, le même bandeau clair est posé.
   3) Le bouton « ＋ Nouveau dossier » de l'appli ouvre encore info-dossier/ tout court : on l'amène à la porte.
   4) Bons crématorium, chambre funéraire, LANTZ (formulaires.html) : le nom venu de l'adresse est posé dans
      « Déjà rentré ? » sans être validé, donc le bandeau restait caché. Arrivé avec ce nom = défunt choisi.
   Le nom voyage après le dièse : il ne quitte pas le navigateur. Aucun fond noir. */
(function(){
 if(window.PFBARRE) return; window.PFBARRE=1;
 var me=(document.currentScript&&document.currentScript.src)||"";
 var ROOT=/lib\/dossier-barre\.js/.test(me)?me.replace(/lib\/dossier-barre\.js.*$/,""):location.origin+"/pf-burkhard-outils/";
 var DOOR=ROOT+"dossier.html";
 if(/\/dossier\.html$/.test(location.pathname)) return;            // la porte elle-même n'a pas de bandeau

 /* 3) info-dossier/ ouvert tout court depuis l'appli (ni ?, ni #) → la porte.
       Jamais dans une fenêtre de connexion Microsoft, ni quand on vient d'une de nos pages. */
 try{
  var nu=/\/info-dossier\/(index\.html)?$/.test(location.pathname)&&!location.search&&!location.hash;
  var deChezNous=!!document.referrer&&document.referrer.indexOf(location.origin+"/")===0;
  if(nu&&!deChezNous&&window.top===window&&!/^msal/i.test(window.name||"")){ location.replace(DOOR); return; }
 }catch(e){}

 var st=document.createElement("style");
 st.textContent='#pfdBan .pfdDos{order:-1;display:inline-flex;align-items:center;gap:4px;margin:0;padding:7px 14px;border-radius:10px;background:#fff;color:#0071e3;border:1px solid #cfe3fb;font-size:15px;font-weight:700;line-height:1.2;text-decoration:none;white-space:nowrap}'
  +'#pfdBan .pfdDos:hover{background:#f0f7ff}#pfdBan .pfdDos:focus-visible{outline:3px solid rgba(0,113,227,.35);outline-offset:2px}'
  +'#pfdBan.pfdSeul{position:sticky;top:0;z-index:60;display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:0 0 12px;padding:10px 16px;background:rgba(240,247,255,.96);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#1d1d1f;border:1px solid #cfe3fb;border-radius:16px;font-family:inherit}'
  +'#pfdBan.pfdSeul .pfdN{font-size:24px;font-weight:800;letter-spacing:-.2px}'
  +'@media(max-width:640px){#pfdBan .pfdDos{font-size:14px;padding:6px 10px}#pfdBan.pfdSeul{padding:8px 12px;gap:10px}#pfdBan.pfdSeul .pfdN{font-size:19px}}'
  +'@media print{#pfdBan.pfdSeul{display:none!important}}';
 document.head.appendChild(st);

 /* « Monsieur Jean DUPONT née MARTIN » → « Jean DUPONT » : le nom tel que la porte le connaît */
 function nomSeul(t){
  return String(t||"").replace(/\s+/g," ").trim()
   .replace(/^(monsieur|madame|mademoiselle|mme\.?|mlle\.?|m\.)\s+/i,"")
   .replace(/\s+née?\s+\S.*$/,"").trim(); }
 function arg(k){ try{ return (new URLSearchParams(location.hash.slice(1)).get(k)||new URLSearchParams(location.search).get(k)||"").trim(); }catch(e){ return ""; } }
 function lien(nom){ return DOOR+(nom?"#defunt="+encodeURIComponent(nom):""); }

 /* même défunt, quels que soient l'ordre des mots, la casse et les accents */
 function cle(t){ return String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().split(" ").sort().join(" "); }
 /* 4) le nom de l'adresse est déjà dans la barre « Déjà rentré ? » : on le compte comme choisi (une seule fois,
       dans les 10 premières secondes ; « Changer de défunt » reprend ensuite la main) */
 var essais=0;
 function valider(){
  if(essais>20) return; essais++;
  var n=nomSeul(arg("defunt")); if(!n){ essais=99; return; }
  var q=document.getElementById("dosQ"); if(!q) return;
  if(q.dataset.pfdOk){ essais=99; return; }
  var v=cle(nomSeul(q.value));
  if(v&&v===cle(n)){ q.dataset.pfdOk="1"; essais=99; try{ if(window.PFDEFtick) window.PFDEFtick(); }catch(e){} } }

 var seul=null;
 function tick(){
  valider();
  var ban=document.getElementById("pfdBan");
  if(!ban){                                   // 2) page sans bandeau : on le pose si un défunt est dans l'adresse
   var n=nomSeul(arg("defunt")); if(!n||!document.body) return;
   ban=seul=document.createElement("div"); ban.id="pfdBan"; ban.className="pfdSeul";
   ban.innerHTML='<span>🕊️</span><span class="pfdN"></span>'; ban.querySelector(".pfdN").textContent=n;
   document.body.insertBefore(ban,document.body.firstChild); }
  var a=ban.querySelector("a.pfdDos");
  if(!a){ a=document.createElement("a"); a.className="pfdDos"; a.textContent="‹ Dossier"; a.title="Revenir au dossier : tous les outils pour ce défunt";
   ban.insertBefore(a,ban.firstChild); }
  var nom=nomSeul((ban.querySelector(".pfdN")||{}).textContent), h=lien(nom);
  if(a.getAttribute("href")!==h) a.setAttribute("href",h); }
 tick(); setInterval(tick,500);
 if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",tick);
})();
