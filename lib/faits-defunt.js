/* 20/12/2026 (l'agence) : « toutes les étapes reprises, dans les deux sens ».
   Une seule liste des faits du défunt pour toutes les pages (bons, fiches) :
   - à l'ouverture : ce que le dossier sait déjà (Info de dossier) remplit les cases vides, marquées « ✓ déjà rempli » ;
   - à Imprimer / Envoyer / Enregistrer : ce qui est tapé ici repart dans le dossier.
     Seulement les cases remplies, jamais d'effacement ; si le dossier disait autre chose, la dernière saisie gagne
     et c'est noté au Journal du dossier. Sans fiche Info de dossier encore : les faits attendent dans
     « Dossiers des outils » et l'Info de dossier les reprend à son ouverture (cases vides seulement).
   Une page se branche ainsi :
     PFFAITS.page({nom:"Bon Keskastel", boutons:["bPrint","bMail"], defunt:()=>"Prénom NOM",
       cases:{ dInt:{lire:["InhumLe","CeremonieLe"], ecrire:"InhumLe", type:"date", lib:"date de l'ouverture"}, … }});
   Types : date (JJ/MM/AAAA dans le dossier), heure (14h30), texte, choix (boutons data-pk / data-pv). */
(function(){
 if(window.PFFAITS)return;
 var G="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";
 var FILE="1 - OBSÈQUES/Dossiers des outils – ne pas modifier.json";
 var UF="https://graph.microsoft.com/v1.0/me/drive/root:/"+FILE.split("/").map(encodeURIComponent).join("/")+":/content";
 var DEMO=/[?&]demo/.test(location.search)||(function(){try{return sessionStorage.getItem("pfb_demo")==="1"}catch(e){return false}})();
 var EX={"DUPONT JEAN":{Title:"Jean DUPONT",Civilite:"Monsieur",Obseques:"Inhumation",Cimetiere:"Behren-lès-Forbach",Ceremonie:"Oui",CeremonieLe:"j2",CeremonieA:"10h00",InhumLe:"j2",Emplacement:"Allée B, n° 12",Concession:"Nouvelle",UrneModele:""},
  "DEMO ROSE":{Title:"Rose DÉMO",Obseques:"Crémation",Crema:"Sarrebruck",CremaLe:"j-3",UrneModele:"Modèle cendrier",Cimetiere:"Behren-lès-Forbach"}};
 var $=function(i){return document.getElementById(i)};
 var pad=function(n){return String(n).padStart(2,"0")};
 function norm(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim().split(" ").filter(Boolean).sort().join(" ")}
 function jx(v){var m=String(v||"").match(/^j(-?\d+)$/);if(!m)return v;var d=new Date();d.setDate(d.getDate()+(+m[1]));return pad(d.getDate())+"/"+pad(d.getMonth()+1)+"/"+d.getFullYear()}
 /* formats : la page lit et écrit AAAA-MM-JJ / HH:MM ; le dossier garde JJ/MM/AAAA / 14h30 */
 function iso(v){v=String(v||"").trim();var m=v.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[1]+"-"+m[2]+"-"+m[3];m=v.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);return m?m[3]+"-"+pad(+m[2])+"-"+pad(+m[1]):""}
 function hm(v){v=String(v||"").toLowerCase().replace(/\s/g,"").replace("h",":");if(/^\d{3,4}$/.test(v))v=v.slice(0,-2)+":"+v.slice(-2);if(/^\d{1,2}$/.test(v))v+=":00";if(/:$/.test(v))v+="00";var m=v.match(/^(\d{1,2}):(\d{2})/);return m&&+m[1]<24&&+m[2]<60?pad(+m[1])+":"+m[2]:""}
 function versPage(t,v){return t==="date"?iso(v):t==="heure"?hm(v):String(v==null?"":v).trim()}
 function versDossier(t,v){if(t==="date"){var i=iso(v);return i?i.slice(8)+"/"+i.slice(5,7)+"/"+i.slice(0,4):""}if(t==="heure"){var h=hm(v);return h?(+h.slice(0,2))+"h"+h.slice(3):""}return String(v==null?"":v).trim()}
 function pareil(t,a,b){return versPage(t,a).toLowerCase()===versPage(t,b).toLowerCase()}
 function app(){return window.PFBG&&PFBG.app&&PFBG.app()}
 function compte(){var a=app();return a&&a.getAllAccounts()[0]}
 var JET=null;   // la page qui a sa propre connexion la donne (attendre)
 async function jeton(sc){if(JET)return JET(sc);var a=app(),c=compte();if(!a||!c)throw new Error("pas connecté");return (await a.acquireTokenSilent({scopes:sc,account:c})).accessToken}   // jamais de fenêtre Microsoft ici
 async function tout(u,t){var out=[];while(u){var r=await fetch(u,{headers:{Authorization:"Bearer "+t}});if(!r.ok)throw new Error("lecture "+r.status);var j=await r.json();out=out.concat(j.value||[]);u=j["@odata.nextLink"]}return out}
 var LISTE=null;
 async function infos(){if(DEMO)return Object.keys(EX).map(function(k,i){var f={};Object.keys(EX[k]).forEach(function(x){f[x]=jx(EX[k][x])});return {id:"demo"+i,fields:f}});
  if(!LISTE)LISTE=tout(G+"InfoDossier/items?$expand=fields&$top=999",await jeton(["Sites.Read.All"])).catch(function(e){LISTE=null;throw e});return LISTE}
 async function trouver(nom){var k=norm(nom);if(k.split(" ").length<2)return null;var L=await infos();var h=L.filter(function(i){return norm(i.fields&&i.fields.Title)===k}).sort(function(a,b){return (parseInt(b.id)||0)-(parseInt(a.id)||0)});return h[0]||null}
 /* ---------- la marque « ✓ déjà rempli » ---------- */
 var st=document.createElement("style");st.textContent=".pffa{display:inline-block;margin-left:10px;padding:2px 10px;border-radius:999px;font-size:13px;font-weight:600;line-height:1.5;vertical-align:1px;white-space:nowrap;color:#1d7a3a;background:#e7f6ec;letter-spacing:0;text-transform:none}"
  +"#pffaT{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9999;background:#fff;color:#1d2b4a;border:1px solid #d9dfe9;padding:12px 18px;border-radius:14px;font:600 15px -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.2);max-width:92vw}"
  +"@media print{.pffa,#pffaT{display:none!important}}";(document.head||document.documentElement).appendChild(st);
 function libelle(id){var l=document.querySelector('label[for="'+id+'"]');if(l)return l;var e=$(id);var b=e&&e.closest(".full,div");return b&&b.querySelector("label")}
 var DR=["prenom","nom","nomNaiss","nee","dob","dod","naiss","deces","dn","dd","cimetiere","cim","cerDate","cerHeure","cerD","cerH","cerL","cerLieu","cerCommune","inD","inH","mPrenom","mNom","uPrenom","uNom","fam"];   // déjà marquées par lib/deja-rempli.js
 function marquer(id,on){if(window.PFDR&&DR.indexOf(id)>=0)return;var l=libelle(id);if(!l)return;var m=l.querySelector(".pffa");if(!on){if(m)m.remove();return}if(!m){m=document.createElement("span");m.className="pffa";m.textContent="✓ déjà rempli";l.appendChild(m)}}
 function dire(t){var o=$("pffaT");if(o)o.remove();var d=document.createElement("div");d.id="pffaT";d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},6000)}
 /* ---------- la page ---------- */
 function page(cfg){
  var C=cfg.cases,repris={},vus={},dernier="";
  function val(id,c){var e=$(id);if(!e)return "";return versPage(c.type,e.value)}
  function poser(id,c,v){var e=$(id);if(!e)return false;v=versPage(c.type,v);if(!v)return false;
   if(c.type==="choix"){var b=document.querySelector(c.bouton?c.bouton.replace("{v}",v):'[data-pk="'+id+'"][data-pv="'+v+'"]');if(b){b.click();return true}}
   var pr=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,own=Object.getOwnPropertyDescriptor(e,"value");
   if(own&&own.set)e.value=v;else Object.getOwnPropertyDescriptor(pr,"value").set.call(e,v);
   e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));return true}
  function lireCol(f,c){var L=[].concat(c.lire||c.ecrire);for(var i=0;i<L.length;i++){var v=f[L[i]];if(v!=null&&String(v).trim()!=="")return {col:L[i],v:c.depuis?c.depuis(String(v)):String(v)}}return null}
  async function remplir(){var nom=cfg.defunt();if(!nom||norm(nom)===dernier)return;var it;try{it=await trouver(nom)}catch(e){console.warn("faits : dossier non lu",e);return}
   dernier=norm(nom);if(!it)return;var f=it.fields||{},n=0;
   Object.keys(C).forEach(function(id){var c=C[id],e=$(id);if(!e||val(id,c))return;if(c.type!=="choix"&&e.offsetParent===null&&!e.closest(".daHide,.esF"))return;var x=lireCol(f,c);if(!x||!versPage(c.type,x.v))return;if(poser(id,c,x.v)){repris[id]=versPage(c.type,x.v);marquer(id,true);n++}});
   if(n&&cfg.apres)try{cfg.apres()}catch(e){}}
  /* la marque disparaît dès qu'on change la case */
  Object.keys(C).forEach(function(id){var e=$(id);if(!e)return;var off=function(){setTimeout(function(){if(repris[id]!=null&&val(id,C[id])!==repris[id]){delete repris[id];marquer(id,false)}},0)};
   e.addEventListener("input",off);e.addEventListener("change",off);var sel=C[id].bouton?C[id].bouton.replace(/="\{v\}"/,""):'[data-pk="'+id+'"]';document.addEventListener("click",function(ev){if(ev.target.closest&&ev.target.closest(sel))off()},true)});
  var tm;function plus(){clearTimeout(tm);tm=setTimeout(remplir,700)}
  document.addEventListener("input",plus,true);document.addEventListener("change",plus,true);
  var k=0,iv=setInterval(function(){remplir();if(++k>40)clearInterval(iv)},1500);
  /* ---------- le retour vers le dossier ---------- */
  var enCours=false;
  async function renvoyer(){if(enCours)return;var nom=cfg.defunt();if(norm(nom).split(" ").length<2)return;enCours=true;
   try{var faits={},libs=[];Object.keys(C).forEach(function(id){var c=C[id],p=val(id,c);if(!p)return;var w=versDossier(c.type,c.vers?c.vers(p):p);if(w)faits[id]={c:c,p:p,v:w}});
    if(!Object.keys(faits).length)return;
    var it=null;try{LISTE=null;it=await trouver(nom)}catch(e){console.warn("faits : dossier non lu",e)}
    var ch={},avant=[];
    if(it){var f=it.fields||{};Object.keys(faits).forEach(function(id){var c=faits[id].c,v=faits[id].v,x=lireCol(f,c),col=x?x.col:(typeof c.ecrire==="function"?c.ecrire(f):[].concat(c.ecrire||c.lire)[0]);
      if(!col)return;var cur=f[col]==null?"":String(f[col]).trim();
      if(cur===v||(x&&pareil(c.type,x.v,faits[id].p)))return;   // le dossier dit déjà la même chose
      ch[col]=v;libs.push(c.lib||id);if(cur)avant.push((c.lib||id)+" : "+cur+" → "+v)})}
    var n=Object.keys(ch).length;
    if(it&&n){if(!DEMO){var t=await jeton(["Sites.ReadWrite.All"]);var r=await fetch(G+"InfoDossier/items/"+it.id+"/fields",{method:"PATCH",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(ch)});if(!r.ok)throw new Error("dossier "+r.status)}
     Object.assign(it.fields,ch);
     if(window.PFJOURNAL&&!DEMO)try{PFJOURNAL.noter({nom:nom,etape:"INFO",etat:"Info",libelle:"Dossier complété depuis : "+cfg.nom,motif:(avant.length?"Changé : "+avant.join(" · "):"Ajouté : "+libs.join(", "))},{app:app,unique:2})}catch(e){}
     dire("✓ Dossier complété"+(DEMO?" (exemple, rien enregistré)":"")+" : "+libs.join(", "))}
    if(!it)await enAttente(nom,faits,cfg.ident&&cfg.ident(),cfg.nom);
   }catch(e){console.warn("faits : retour au dossier raté",e)}
   finally{enCours=false}}
  (cfg.boutons||[]).forEach(function(b){var x=$(b);if(x)x.addEventListener("click",function(){if(x.disabled)return;setTimeout(renvoyer,1500)},true)});
  window.PFFAITS.renvoyer=renvoyer;window.PFFAITS.remplir=function(){dernier="";return remplir()};
 }
 /* pas encore de fiche Info de dossier : les faits attendent dans « Dossiers des outils » (l'Info de dossier les reprend) */
 async function enAttente(nom,faits,id0,outil){if(DEMO){dire("✓ Gardé pour le dossier (exemple, rien enregistré)");return}
  var o={};Object.keys(faits).forEach(function(id){var c=faits[id].c,col=typeof c.ecrire==="function"?c.ecrire({}):[].concat(c.ecrire||c.lire)[0];if(col)o[col]=faits[id].v});if(!Object.keys(o).length)return;
  var k=norm(nom);
  for(var essai=0;essai<3;essai++){var T=await jeton(["Files.ReadWrite"]),H={Authorization:"Bearer "+T};
   var m=await fetch(UF.replace(/:\/content$/,"")+"?$select=eTag",{headers:H});if(!m.ok&&m.status!==404)return;var e=m.ok?(await m.json()).eTag:null,l=[];
   if(e){var r=await fetch(UF,{headers:H,cache:"no-store"});if(!r.ok)return;l=await r.json();if(!Array.isArray(l))return}
   var x=l.find(function(d){return norm((d.prenom||"")+" "+(d.nom||""))===k||(d.alias||[]).some(function(z){return norm(z)===k})});
   if(!x){if(!id0||!id0.nom)return;x=Object.assign({outils:[outil]},id0,{maj:new Date().toISOString().slice(0,10)});l.unshift(x)}   // le défunt n'était pas encore rangé : il l'est, comme le fait la page à l'envoi
   x.faits=Object.assign({},x.faits||{},o);x.faitsLe=new Date().toISOString();
   var W={Authorization:"Bearer "+T,"Content-Type":"application/json"};if(e)W["If-Match"]=e;
   var w=await fetch(UF,{method:"PUT",headers:W,body:JSON.stringify(l)});if(w.ok){dire("✓ Gardé pour le dossier : il sera repris dans l'Info de dossier");return}
   if(w.status!==412&&w.status!==409)return;}}
 /* 28/12/2026 (lib/plaquette.js) : garder des faits pour un défunt sans Info de dossier, depuis une page qui n'a pas de cases à brancher.
    faits = {Colonne: valeur} (vide = retirer) ; o.jeton = la connexion de la page ; o.plus = {dn:{col,v}, …} au premier niveau, lus par la Nécro et les bons ;
    o.avant = {Colonne: ce que la page montrait} : écrit entre-temps par un autre poste = laissé, et rendu dans « deja ».
    Rend {deja} si c'est enregistré, sinon false. Aucun message : la page dit le sien. */
 async function attendre(nom,faits,id0,outil,o){JET=o.jeton;try{var k=norm(nom);
  for(var essai=0;essai<3;essai++){var T=await jeton(["Files.ReadWrite"]),H={Authorization:"Bearer "+T},m=await fetch(UF.replace(/:\/content$/,"")+"?$select=eTag",{headers:H}),e=null,l=[];
   if(m.ok){e=(await m.json()).eTag;var r=await fetch(UF,{headers:H,cache:"no-store"});if(!r.ok)return false;l=await r.json();if(!Array.isArray(l))return false}else if(m.status!==404)return false;
   var x=l.find(function(d){return norm((d.prenom||"")+" "+(d.nom||""))===k||(d.alias||[]).some(function(z){return norm(z)===k})});
   if(!x){x=Object.assign({outils:[outil]},id0,{maj:new Date().toISOString().slice(0,10)});l.unshift(x)}
   x.faits=Object.assign({},x.faits||{});var deja={};Object.keys(faits).forEach(function(c){var la=x.faits[c],av=(o.avant||{})[c]||"";if(la&&la!==av&&la!==faits[c]){if(faits[c])deja[c]=la;return}if(faits[c])x.faits[c]=faits[c];else delete x.faits[c]});x.faitsLe=new Date().toISOString();
   Object.keys(o.plus||{}).forEach(function(c){if(deja[o.plus[c].col])return;if(o.plus[c].v)x[c]=o.plus[c].v;else delete x[c]});
   var W={Authorization:"Bearer "+T,"Content-Type":"application/json"};if(e)W["If-Match"]=e;
   var w=await fetch(UF,{method:"PUT",headers:W,body:JSON.stringify(l)});if(w.ok)return {deja:deja};if(w.status!==412&&w.status!==409)return false}
  return false}finally{JET=null}}
 window.PFFAITS={attendre:attendre,page:page,_norm:norm,_iso:iso,_hm:hm};
})();
