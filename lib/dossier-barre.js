/* 15/12/2026 : la porte d'entrée « Dossier » (dossier.html), vue depuis chaque page.
   1) Dans le bandeau du défunt (posé par defunt-bloc.js) : le « ‹ » porte le nom du lieu d'où l'on vient (« ‹ Planning »,
      PFNAV.lieu, règles de retour du 21/12 23 h 06) ; le nom du défunt ouvre alors sa page. Venu de sa page ou de l'accueil : « ‹ Sa page ».
   2) Page sans bandeau à elle (Planning, Suivis) : si un défunt est dans l'adresse, le même bandeau clair est posé.
      Un seul bandeau, toujours : la page pose le sien d'abord (defunt-bloc.js) ; s'il arrive après coup, celui d'ici s'efface.
   3) Le bouton « ＋ Nouveau dossier » de l'appli ouvre encore info-dossier/ tout court : on l'amène à la porte.
   4) Bons crématorium, chambre funéraire, LANTZ (formulaires.html) : le nom venu de l'adresse est posé dans
      « Déjà rentré ? » sans être validé, donc le bandeau restait caché. Arrivé avec ce nom = défunt choisi.
   5) Le retour « 🏠 Accueil » (index.html, la page d'accueil du site) sur chaque page : dans le bandeau du défunt quand
      il est affiché, sinon sur une petite ligne claire tout en haut. Une seule adresse à retenir pour l'équipe.
   6) L'identification unique (lib/qui.js) est chargée d'ici sur toutes les pages : le prénom se choisit une fois.
   Le nom voyage après le dièse : il ne quitte pas le navigateur. Aucun fond noir. */
(function(){
 if(window.PFBARRE) return; window.PFBARRE=1;
 var me=(document.currentScript&&document.currentScript.src)||"";
 var ROOT=/lib\/dossier-barre\.js/.test(me)?me.replace(/lib\/dossier-barre\.js.*$/,""):location.origin+"/pf-burkhard-outils/";
 var DOOR=ROOT+"dossier.html", HOME=ROOT;
 /* 6) on s'identifie une seule fois (lib/qui.js) : chargé ici pour toutes les pages qui ne l'ont pas déjà.
       Plus aucune rangée « Qui remplit ? » dans les pages ; sans prénom mémorisé, un petit choix se pose une fois. */
 try{ if(!window.PFQUI&&!document.getElementById("pfQuiJs")){ var qs=document.createElement("script"); qs.id="pfQuiJs"; qs.src=ROOT+"lib/qui.js"; document.head.appendChild(qs); } }catch(e){}
 if(/\/dossier\.html$/.test(location.pathname)) return;            // la porte elle-même n'a pas de bandeau
 try{ var rp=new URL(ROOT).pathname; if(location.pathname===rp||location.pathname===rp+"index.html") return; }catch(e){}   // l'accueil non plus

 /* 3) info-dossier/ ouvert tout court depuis l'appli (ni ?, ni #) → la porte.
       Jamais dans une fenêtre de connexion Microsoft, ni quand on vient d'une de nos pages. */
 try{
  var nu=/\/info-dossier\/(index\.html)?$/.test(location.pathname)&&!location.search&&!location.hash;
  var deChezNous=!!document.referrer&&document.referrer.indexOf(location.origin+"/")===0;
  if(nu&&!deChezNous&&window.top===window&&!/^msal/i.test(window.name||"")){ location.replace(DOOR); return; }
 }catch(e){}

 var st=document.createElement("style");
 st.textContent='#pfdBan .pfdDos{order:-1;display:inline-flex;align-items:center;gap:4px;margin:0;min-height:44px;padding:7px 14px;border-radius:10px;background:#fff;color:#0071e3;border:1px solid #cfe3fb;font-size:15px;font-weight:700;line-height:1.2;text-decoration:none;white-space:nowrap}'
  +'#pfdBan .pfdDos:hover{background:#f0f7ff}#pfdBan .pfdDos:focus-visible{outline:3px solid rgba(0,113,227,.35);outline-offset:2px}'
  +'#pfdBan.pfdSeul{position:sticky;top:0;z-index:60;display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:0 0 12px;padding:10px 16px;background:rgba(240,247,255,.96);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#1d1d1f;border:1px solid #cfe3fb;border-radius:16px;font-family:inherit}'
  +'#pfdBan.pfdSeul .pfdN{font-size:24px;font-weight:800;letter-spacing:-.2px}'
  +'.pfdHome{display:inline-flex;align-items:center;gap:6px;margin:0;min-height:44px;padding:7px 12px;border-radius:10px;background:#fff;color:#0071e3;border:1px solid #cfe3fb;font-size:15px;font-weight:700;line-height:1.2;text-decoration:none;white-space:nowrap}'
  +'.pfdHome b{font-weight:700}.pfdHome:hover{background:#f0f7ff}.pfdHome:focus-visible{outline:3px solid rgba(0,113,227,.35);outline-offset:2px}'
  +'#pfdBan .pfdHome{order:-2}#pfdBan .pfdN.pfdLien{cursor:pointer;color:#0071e3}#pfdBan .pfdN.pfdLien::after{content:" ›"}#pfdBan .pfdN.pfdLien:focus-visible{outline:3px solid rgba(0,113,227,.35);outline-offset:2px;border-radius:6px}'
  +'#pfdNav{display:flex;align-items:center;margin:0;padding:10px 28px 0;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,Arial,sans-serif}'
  +'#pfdNav.pfdDedans{padding:0 0 10px}'
  +'@media(max-width:640px){#pfdNav{padding:8px 14px 0}#pfdNav.pfdDedans{padding:0 0 8px}'
  /* 29/12/2026 (l'agence : « la place et le calme ») : au téléphone, UNE ligne fine : 🏠, ‹, le nom, « Changer ».
     Venu d'ailleurs, le « ‹ » garde le nom du lieu si le nom du défunt est court ; venu de sa page, « ‹ Jean DUPONT » suffit. */
  +'#pfdBan:not(#pf):not(#pf_){padding:6px 10px;gap:0 8px;flex-wrap:nowrap;min-height:56px;box-sizing:border-box}#pfdBan>span:not(.pfdN){display:none!important}'
  +'#pfdBan a.pfdHome:not(#pf):not(#pf_){flex:none;width:46px;min-height:44px!important;padding:0!important;justify-content:center}#pfdBan a.pfdHome:not(#pf):not(#pf_) b{display:none!important}#pfdBan a.pfdHome .pfIn{margin:0!important}'
  +'#pfdBan .pfdDos:not(#pf):not(#pf_){display:block;flex:none;max-width:112px;min-height:44px;padding:0 10px;font-size:15px;line-height:42px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
  +'#pfdBan:is(:has(.pfdIci),:has(.pfdMoyen)) .pfdDos:not(#pf):not(#pf_){width:44px;padding:0;text-align:center;font-size:0!important}#pfdBan:is(:has(.pfdIci),:has(.pfdMoyen)) .pfdDos::before{content:"‹";font-size:26px;font-weight:600}'
  +'#pfdBan .pfdN:not(#pf):not(#pf_){flex:1 1 0;min-width:0;order:0;font-size:18px;line-height:1.15;overflow-wrap:break-word}#pfdBan .pfdN.pfdLong:not(#pf):not(#pf_){font-size:15.5px}#pfdBan .pfdN.pfdLien::after{content:""}#pfdBan>button>span{display:none}'
  +'#pfdBan>button:not(#pf):not(#pf_){flex:none;margin:0;padding:0 6px!important;border:0!important;background:none!important;box-shadow:none!important;font-size:15px;font-weight:600}}'
  +'@media print{#pfdBan.pfdSeul,#pfdNav{display:none!important}}';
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

 /* 5) « 🏠 Accueil » : jamais dans une fenêtre de connexion Microsoft ni dans un cadre */
 var horsPage=false; try{ horsPage=window.top!==window||/^msal/i.test(window.name||""); }catch(e){ horsPage=true; }
 function accueil(){ var a=document.createElement("a"); a.className="pfdHome"; a.href=HOME; a.title="Revenir à l'accueil : tous les outils";
  a.innerHTML='<span aria-hidden="true">🏠</span><b>Accueil</b>'; return a; }
 var nav=null;
 function ligne(ban){
  if(horsPage||!document.body) return;
  if(!nav){ nav=document.createElement("div"); nav.id="pfdNav";
   if((parseFloat(getComputedStyle(document.body).paddingLeft)||0)>=8) nav.className="pfdDedans";   // page qui a déjà ses marges
   nav.appendChild(accueil()); document.body.insertBefore(nav,document.body.firstChild); }
  var montre=!(ban&&getComputedStyle(ban).display!=="none");      // bandeau affiché = l'accueil est dedans
  if((nav.style.display!=="none")!==montre) nav.style.display=montre?"":"none"; }

 var seul=null;
 function tick(){
  valider();
  /* un seul bandeau, toujours : si la page pose le sien après coup, le mien s'efface */
  if(seul&&document.querySelectorAll('[id="pfdBan"]').length>1){ seul.remove(); seul=null; }
  var ban=document.getElementById("pfdBan");
  if(!ban&&window.PFDEFtick){ try{ window.PFDEFtick(); }catch(e){} ban=document.getElementById("pfdBan"); }   // la page pose le sien d'abord, si elle en a un
  if(!ban){                                   // 2) page sans bandeau à elle : on le pose si un défunt est dans l'adresse
   var n=nomSeul(arg("defunt"));
   if(n&&document.body){
    ban=seul=document.createElement("div"); ban.id="pfdBan"; ban.className="pfdSeul";
    ban.innerHTML='<span>🕊️</span><span class="pfdN"></span>'; ban.querySelector(".pfdN").textContent=n;
    document.body.insertBefore(ban,document.body.firstChild); } }
  if(ban){
   var a=ban.querySelector("a.pfdDos");
   if(!a){ a=document.createElement("a"); a.className="pfdDos"; a.textContent="‹ Sa page"; a.title="Revenir à sa page : tous les outils pour ce défunt";
    ban.insertBefore(a,ban.firstChild); }
   if(!horsPage&&!ban.querySelector("a.pfdHome")) ban.insertBefore(accueil(),ban.firstChild);
   var nom=nomSeul((ban.querySelector(".pfdN")||{}).textContent), h=lien(nom);
   var R=window.PFNAV&&PFNAV.lieu.retour(), ailleurs=!!(R&&!(/^profil:/.test(R.k)&&cle(R.nom)===cle(nom)));
   if(a.classList.contains("pfdIci")===ailleurs) a.classList.toggle("pfdIci",!ailleurs);
   if(ailleurs){ var t="‹ "+R.nom; if(a.textContent!==t){ a.textContent=t; a.title="Revenir là où vous étiez"; } }
   if(R){ a.setAttribute("data-pfret","1"); } else a.removeAttribute("data-pfret");
   var but=R?R.url:h; if(a.getAttribute("href")!==but) a.setAttribute("href",but);
   var N=ban.querySelector(".pfdN"); if(N){ var l=N.textContent.trim().length; [["pfdMoyen",14],["pfdLong",24]].forEach(function(x){ if(N.classList.contains(x[0])!==l>x[1]) N.classList.toggle(x[0],l>x[1]); }); }   // au téléphone, plus le nom est long, plus le reste se fait petit
   if(N&&ailleurs&&nom&&!N.closest("a,button")&&!N.classList.contains("pfdLien")){ N.classList.add("pfdLien"); N.setAttribute("role","link"); N.tabIndex=0; N.title="Ouvrir sa page";
    var va=function(){ location.href=window.PFNAV?PFNAV.profil(nomSeul(N.textContent),0):lien(nomSeul(N.textContent)); };
    N.addEventListener("click",va); N.addEventListener("keydown",function(e){ if(e.key==="Enter") va(); }); }
   else if(N&&!ailleurs&&!N.dataset.ici){ N.dataset.ici="1";   // au téléphone, « ‹ Jean DUPONT » : toucher le nom fait comme le « ‹ »
    N.addEventListener("click",function(){ if(a.classList.contains("pfdIci")&&matchMedia("(max-width:640px)").matches) a.click(); }); } }
  ligne(ban); }
 tick(); setInterval(tick,500);
 if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",tick);
 /* le bandeau de la page arrive (ou la page change ce qu'elle pose en haut) : on se met d'accord tout de suite, sans attendre */
 try{ var voir=function(){ if(document.body) new MutationObserver(function(){ if(seul) tick(); }).observe(document.body,{childList:true}); };
  if(document.body) voir(); else document.addEventListener("DOMContentLoaded",voir); }catch(e){}
})();
