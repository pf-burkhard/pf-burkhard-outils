/* 29/12/2026, 17 h 07 (l'agence, une fiche où la commune est mal écrite : « pour pas qu'il y ait de faute dans les communes, trouve un moyen ») :
   LA BONNE COMMUNE, PROPOSÉE DÈS LES PREMIÈRES LETTRES, MÊME MAL ÉCRITES. « gaubivin » → « Gaubiving », « frebach » → « Forbach », « sarguemine » → « Sarreguemines ».
     - une commune bien écrite, aux accents, majuscules et tirets près, se range toute seule en quittant la case (« morsbach » → « Morsbach ») ;
     - une faute : 3 propositions au plus sous la case, UN toucher. Rien n'est changé sans ce geste, Entrée comprise (un lieu à l'étranger reste comme il est écrit) ;
     - dans une case de lieu (« église de folklin »), seul le dernier mot est regardé, jamais une rue ni un nom de personne ;
     - l'Annuaire et les adresses passent devant : tant qu'ils proposent quelque chose, rien ici.
   Tout se calcule sur le poste : cimetières de l'Annuaire (lib/cimetieres.js), communes de France (necro/communes-fr.js, INSEE), quelques lieux-dits et la Sarre.
   Pas de Google : rien ne part, aucune famille n'est nommée à un service extérieur.
   PFCOMMUNE.chercher(texte, {large}) → [noms] · PFCOMMUNE.juste(texte) → le nom exact, ou "" · PFCOMMUNE.pret() → Promise */
(function(){
 "use strict";
 if(window.PFCOMMUNE) return;
 var ICI=(document.currentScript&&document.currentScript.src)||"", PUR='input[data-k="cim"],input[data-i="cim"],#rC,#cim,#pfgC,#usC,#mq,input[list="poCim"],input[list="rCim2"],input[data-commune]', LIEU='input[data-k="cerL"],input[data-k="egl"],input[data-i="egl"],input[data-k="reposTxt"],input[data-k="repos"],input[data-i="repos"],input[data-k="mebL"],input[data-k="meb"],input[data-i="meb"],input[data-k="famL"],input[data-k="avmDe"],input[data-k="avmA"],input[data-k="tr"],input[data-i="tr"],input[data-k="lev"],input[data-i="lev"],input[data-k="dep"],input[data-i="dep"],input[data-k="urL"],#poO';
 /* ce que l'INSEE n'a pas : lieux-dits où l'on enterre, et la Sarre voisine */
 var PLUS=["Gaubiving","Cadenbronn","Habsterdick","Marienau","Bellevue","Sarrebruck","Sarrelouis","Völklingen","Grossrosseln","Kleinblittersdorf","Sankt Ingbert","Neunkirchen","Homburg","Überherrn","Püttlingen","Dudweiler","Friedrichsthal","Sulzbach","Merzig","Dillingen","Wadgassen"];
 /* les noms courts que l'agence écrit, justes tels quels ; ils ne sont jamais rallongés */
 var COURTS={behren:1,stiring:1,habsterdick:1,freyming:1,merlebach:1,hombourg:1,puttelange:1,"petite rosselle":1,"l hopital":1};
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 function cle(t){ return S(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/œ/g,"oe").replace(/æ/g,"ae").replace(/[^a-z0-9]+/g," ").trim().replace(/\bst\b/g,"saint").replace(/\bste\b/g,"sainte"); }
 /* comme ça s'entend : « schoeneck » = « cheneck », « theding » = « teding », « oting » = « oeting » */
 function son(k){ return k.replace(/ (les|lez|en|aux|sur|la|le) /g," ").replace(/ /g,"").replace(/sch|sh/g,"ch").replace(/ph/g,"f").replace(/ck|qu|q|c(?![hei])/g,"k").replace(/c(?=[ei])/g,"s").replace(/oe|eu/g,"e").replace(/eau|au/g,"o").replace(/ai|ei|ey|ay/g,"e").replace(/y/g,"i").replace(/w/g,"v").replace(/th/g,"t").replace(/([^c])h/g,"$1").replace(/^h/,"").replace(/(.)\1+/g,"$1").replace(/([a-z]{3,})(?:es|e|s|x|t|d)$/,"$1"); }
 /* le nombre de lettres à changer, déplacées comprises ; m = au-delà, on abandonne */
 function ecart(a,b,m){ var n=a.length, p=b.length; if(Math.abs(n-p)>m) return m+1; var P=null, Q=[], i, j; for(j=0;j<=p;j++) Q[j]=j;
  for(i=1;i<=n;i++){ var R=[i], bas=i; for(j=1;j<=p;j++){ var c=a[i-1]===b[j-1]?0:1, v=Math.min(Q[j]+1,R[j-1]+1,Q[j-1]+c); if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) v=Math.min(v,P[j-2]+1); R[j]=v; if(v<bas) bas=v; } if(bas>m) return m+1; P=Q; Q=R; } return Q[p]; }

 var PRES=null, LOIN=null, EXACT={}, attente=null;
 function ranger(L,rang){ return L.map(function(n,i){ var k=cle(n); var p=/^(?!saint |sainte |petite? |grande? |vieux |bad |sankt |l |la |le |les )(\S{5,}) /.exec(k); return {n:n,k:k,s:son(k),p:p?p[1]:"",ps:p?son(p[1]):"",r:rang+i/1e5}; }); }
 function bases(){ var C=window.PFCIM?window.PFCIM.liste:[], F=window.COMMUNES_FR||[], vu={}, P=C.concat(F.slice(0,725),PLUS).filter(function(n){ var k=cle(n); return !vu[k]&&(vu[k]=1); });
  if(PRES&&PRES.t===F.length+C.length) return; PRES=ranger(P,0); PRES.t=F.length+C.length; LOIN=F.length>725?F.slice(725):[]; EXACT={}; LOIN.slice().reverse().concat(P.slice().reverse()).forEach(function(n){ EXACT[cle(n)]=n; }); LOIN.pret=null; }
 function pret(){ if(window.COMMUNES_FR){ bases(); return Promise.resolve(); } return attente=attente||new Promise(function(ok){ var s=document.createElement("script"); s.src=new URL("../necro/communes-fr.js",ICI||location.href).href; s.onload=s.onerror=function(){ bases(); ok(); }; document.head.appendChild(s); }); }
 function juste(t){ bases(); var k=cle(t); return k&&!COURTS[k]?EXACT[k]||"":""; }
 function connu(t){ var k=cle(t); return !!COURTS[k]||!!EXACT[k]; }
 function noter(L,k,s){ var m=k.length<5?1:k.length<9?2:3, O=[]; L.forEach(function(x){ var d;
   if(x.k.indexOf(k)===0) d=x.k===k?0:.4; else { d=x.k[0]===k[0]||x.s[0]===s[0]?Math.min(ecart(k,x.k,m),s.length>3?ecart(s,x.s,m)+.3:9):(ecart(k,x.k,1)<2?1.6:9);
     /* « fremingue » : le premier mot de Freyming-Merlebach suffit */
     if(x.p&&k.length>4) d=Math.min(d,ecart(k,x.p,m-1)+.35,s.length>3?ecart(s,x.ps,m-1)+.45:9);
     /* encore en train de taper : on compare au début du nom */
     if(k.length>3&&x.k.length>k.length){ var e=Math.min(ecart(k,x.k.slice(0,k.length),1),ecart(k,x.k.slice(0,k.length+1),1)); if(e<=1) d=Math.min(d,e+.5); } }
   if(d<=m+.3) O.push({n:x.n,d:d+x.r*.5+(Math.abs(x.k.length-k.length)>4&&d>.4?.2:0)}); }); return O.sort(function(a,b){ return a.d-b.d; }); }
 function chercher(t,o){ bases(); o=o||{}; var k=cle(t); if(k.length<3) return []; var s=son(k), R=noter(PRES,k,s);
  /* rien de proche dans le secteur : le reste de la France, pour une case « commune » seulement */
  if(o.large&&(!R.length||R[0].d>1.6)){ if(!LOIN.pret) LOIN.pret=ranger(LOIN,.5); R=R.concat(noter(LOIN.pret.filter(function(x){ return x.k[0]===k[0]; }),k,s).filter(function(x){ return x.d<2; })).sort(function(a,b){ return a.d-b.d; }); }
  var b=R.length?R[0].d:0; return R.filter(function(x,i){ return !i||x.d<=b+(b<.5?.4:.7); }).slice(0,3).map(function(x){ return x.n; }); }

 /* le morceau à regarder : toute la case, ou la commune à la fin d'un lieu */
 var RUE=/(^|[\s,(])(\d{1,4}\s*(bis|ter)?\s*,?\s+)?(rue|avenue|av\.?|boulevard|bd|place|impasse|chemin|all[ée]e|route|cit[ée]|r[ée]sidence|lotissement|quai|square)\s/i, QUI=/\b(m|mr|mme|mlle|monsieur|madame|famille|chez|domicile)\b/i;
 function morceau(i){ var v=i.value, m; if(i.matches(PUR)){ m=/^(\s*cimeti[èe]re\s+(?:communal\s+)?(?:de\s+|d['’]\s*)?)?(.*)$/i.exec(v); return {a:m[1]||"",f:m[2],pur:true}; }
  if(RUE.test(v)||QUI.test(v)) return null; m=/^(.*[,·]\s*)([^,·]+)$/.exec(v); if(m) return {a:m[1],f:m[2]};
  if(/(^|\s)(saint|sainte|st|ste|notre)[\s-]/i.test(v)&&/[ée]glise|chapelle|basilique/i.test(v)) return null;   /* « église Saint-Rémi » : un saint, pas une commune */
  m=/^(.*\s(?:de|à|a|d['’])\s*)([^\s].*)$/i.exec(v); if(m) return {a:m[1],f:m[2]}; return /\s/.test(S(v))&&!/^(saint|sainte|st|ste|petite|grande?|sankt)\s/i.test(S(v))?null:{a:"",f:v}; }

 var CSS=".pfco{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 2px;flex:1 0 100%;grid-column:1/-1}.pfco[hidden]{display:none}.pfco button{font:600 17px/1.2 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;min-height:44px;margin:0;padding:0 16px;border:0;border-radius:999px;background:#e3effd;color:#0058b0;cursor:pointer;width:auto}.pfco button:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}@media print{.pfco{display:none}}";
 var boite=null, champ=null, minuteur=0, muet=false;
 function fermer(){ clearTimeout(minuteur); if(boite) boite.remove(); boite=null; champ=null; }
 /* une autre liste est déjà ouverte sous la case (Annuaire, adresses, liste de la fiche) */
 function autre(i){ var p=i.parentNode; if(i.id==="mq"&&document.querySelector("#mSug [data-i]")) return true; return [].some.call(document.querySelectorAll(".acl,.fSug,.pfadr,[role=listbox]"),function(b){ return b!==boite&&!b.hidden&&b.offsetHeight&&(p.contains(b)||b.getAttribute("role")==="listbox")&&b.textContent.trim(); }); }
 function ecrire(i,v){ if(i.value===v) return; muet=true; try{ i.value=v; i.dispatchEvent(new Event("input",{bubbles:true})); i.dispatchEvent(new Event("change",{bubbles:true})); }finally{ muet=false; } }
 function montrer(i,fin){ var m=morceau(i), f=m&&S(m.f); fermer(); if(!m||f.length<3||connu(f)) return; var L=chercher(f,{large:m.pur}).filter(function(n){ return cle(n)!==cle(f); }); if(!L.length||(!fin&&autre(i))) return;
  if(!document.getElementById("pfcoCss")){ var s=document.createElement("style"); s.id="pfcoCss"; s.textContent=CSS; document.head.appendChild(s); }
  champ=i; boite=document.createElement("div"); boite.className="pfco no-pf"; boite.setAttribute("role","group"); boite.setAttribute("aria-label","Vouliez-vous dire");
  L.forEach(function(n){ var b=document.createElement("button"); b.type="button"; b.className="no-pf"; b.textContent=n; b.addEventListener("mousedown",function(e){ e.preventDefault(); }); b.addEventListener("click",function(e){ e.preventDefault(); e.stopPropagation(); prendre(n); }); boite.appendChild(b); }); boite._a=m.a; i.after(boite); }
 function prendre(n){ var i=champ, a=boite._a; fermer(); ecrire(i,a+n); }
 document.addEventListener("focusin",function(e){ if(e.target.matches&&e.target.matches(PUR+","+LIEU)) pret(); });
 document.addEventListener("input",function(e){ var i=e.target; if(muet||!i.matches||!i.matches(PUR+","+LIEU)) return; fermer(); minuteur=setTimeout(function(){ if(document.activeElement===i) pret().then(function(){ if(document.activeElement===i) montrer(i,false); }); },250); });
 document.addEventListener("keydown",function(e){ if(!boite||e.target!==champ) return; if(e.key==="Escape") fermer(); },true);
 /* on quitte la case : bien écrite aux accents près, elle se range ; une faute, la proposition reste dessous */
 document.addEventListener("focusout",function(e){ var i=e.target; if(!i.matches||!i.matches(PUR+","+LIEU)||!S(i.value)) return; setTimeout(function(){ if(!i.isConnected||document.activeElement===i) return; pret().then(function(){ if(!i.isConnected||document.activeElement===i) return; var m=morceau(i), v=m&&juste(m.f); if(v){ fermer(); ecrire(i,m.a+v); } else montrer(i,true); }); },220); });
 window.PFCOMMUNE={chercher:chercher,juste:juste,pret:pret};
})();
