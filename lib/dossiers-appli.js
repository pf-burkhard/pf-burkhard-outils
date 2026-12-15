/* 15/12/2026 (porte d'entrée dossier.html) : le défunt arrive APRÈS le dièse (…/gravure.html#defunt=Prénom NOM).
   Ce qui suit le dièse reste dans le navigateur : le nom n'est plus envoyé à l'hébergeur de la page.
   Les pages lisent encore « ?defunt= » : on leur présente la valeur le temps du chargement, sans rien envoyer
   (seule l'adresse du site part dans le Referer), puis on remet l'adresse comme avant. */
(function(){
  try{
    if(!/^#(.*&)?defunt=/.test(location.hash)) return;
    var H=new URLSearchParams(location.hash.slice(1)), S=new URLSearchParams(location.search), avant=location.search, n=0;
    if(S.get("defunt")) return;
    ["defunt","deces","obs","heure","cim","commune","id"].forEach(function(k){ var v=H.get(k); if(v&&!S.has(k)){ S.set(k,v); n++; } });
    if(!n) return;
    var m=document.createElement("meta"); m.name="referrer"; m.content="origin"; document.head.appendChild(m);
    history.replaceState(history.state,"",location.pathname+"?"+S.toString()+location.hash);
    var remettre=function(){ setTimeout(function(){ try{ history.replaceState(history.state,"",location.pathname+avant+location.hash); }catch(e){} },0); };
    if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",remettre); else remettre();
  }catch(e){}
})();
/* 15/12/2026 : la recherche « Tapez le nom du défunt » de chaque page connaît aussi
   tous les dossiers de l'Appli Suivi BURKHARD (liste SharePoint « Dossiers », lecture seule). */
(function(){
  const ymd=v=>{ if(!v) return ""; const x=new Date(v); return isNaN(x)?"":x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0"); };
  const split=s=>{ const w=String(s||"").trim().split(/\s+/).filter(Boolean), N=[], P=[]; w.forEach(x=>(x.length>1&&x===x.toUpperCase()&&/[A-ZÀ-Ý]/.test(x)?N:P).push(x)); if(!N.length&&w.length>1) return {p:w.slice(0,-1).join(" "),n:w[w.length-1]}; return {p:P.join(" ").replace(/,$/,""),n:N.join(" ")}; };
  const key=x=>String(x.nom||"").toUpperCase()+"|"+String(x.prenom||"").toLowerCase();
  const SC=["Sites.Read.All"];
  let cache=null;
  async function get(app,acc,interactive){
    if(!app||!acc) return null; let t;
    try{ t=(await app.acquireTokenSilent({scopes:SC,account:acc})).accessToken; }
    catch(e){ if(!interactive) return null; t=(await app.acquireTokenPopup({scopes:SC,account:acc})).accessToken; }
    let u="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/Dossiers/items?$expand=fields($select=Defunt,DateDeces,DateObseques,Cimetiere,NomNaissance)&$top=999", out=[];
    while(u){ const r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("Dossiers "+r.status); const j=await r.json();
      (j.value||[]).forEach(it=>{ const f=it.fields||{}; if(!f.Defunt||/SUPPRIMER/i.test(f.Defunt)) return; const s=split(f.Defunt);
        out.push({nom:s.n,prenom:s.p,nee:f.NomNaissance||"",dd:ymd(f.DateDeces),obs:ymd(f.DateObseques),cim:f.Cimetiere||"",outils:[],_a:1,_id:+it.id}); });
      u=j["@odata.nextLink"]; }
    out.sort((a,b)=>b._id-a._id); out.forEach(x=>delete x._id); cache=out; return out; }
  function mix(list,appli){ appli=appli||cache; if(!appli) return list; const have=new Set(list.map(key)); return list.concat(appli.filter(x=>!have.has(key(x)))); }
  /* lien « 🔑 Voir tous les dossiers de l'appli » (une seule fois : accepter la lecture des dossiers) */
  function link(box,app,acc,reload){ if(cache||!box||document.getElementById("dosAll")) return;
    box.insertAdjacentHTML("beforeend",' · <button type="button" id="dosAll" style="border:0;background:none;color:#0071e3;font-weight:800;cursor:pointer;text-decoration:underline;font-size:inherit">🔑 Voir tous les dossiers de l\'appli</button>');
    document.getElementById("dosAll").onclick=()=>get(app,acc,true).then(()=>reload()).catch(e=>alert("Accès non accordé : "+String(e&&e.errorCode||e).slice(0,80))); }
  window.PFDOS={get,mix,link,cache:()=>cache,isAppli:x=>!!(x&&x._a)};
})();
