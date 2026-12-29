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
  /* 16/12/2026 : « Jean DU CARRÉ », « Jean du CARRÉ », « jean du carré », « Marie-Thérèse DE LA FONTAINE née MULLER » :
     les particules (du, de la, van der, d'…) restent dans le NOM, « née X » va dans le nom de naissance (plus dans le prénom). */
  const PART=/^(du|de|des|la|le|les|van|von|der|den|di|da|del|della|dos|d'|d’)$/i;
  const split=s=>{ let t=String(s||"").replace(/\s+/g," ").trim().replace(/^(monsieur|madame|mademoiselle|mme\.?|mlle\.?|m\.)\s+/i,""), nee="";
    const m=/\s+n[ée]e?\s+(.+)$/i.exec(t); if(m){ nee=m[1].trim(); t=t.slice(0,m.index).trim(); }
    const w=t.split(" ").filter(Boolean), haut=x=>x.length>1&&x===x.toUpperCase()&&/[A-ZÀ-Ý]/.test(x);
    let i=w.findIndex(haut);                                       // le NOM commence au premier mot en majuscules…
    if(i<0) i=w.length>1?w.length-1:0;                             // …sinon au dernier mot
    while(i>1&&PART.test(w[i-1])) i--;                             // « du », « de la », « van der » juste avant font partie du NOM
    if(i===1&&w.length>2&&PART.test(w[0])) i=0;
    return {p:w.slice(0,i).join(" ").replace(/,$/,""),n:w.slice(i).join(" ").toUpperCase(),nee:nee}; };
  const key=x=>String(x.nom||"").toUpperCase()+"|"+String(x.prenom||"").toLowerCase();
  const SC=["Sites.Read.All"];
  let cache=null;   // 16/12/2026 : chaque dossier porte aussi « type » (Crémation / Inhumation) : « Écrire à la mairie » ne propose les scellés que s'ils servent
  async function get(app,acc,interactive){
    if(!app||!acc) return null; let t;
    try{ t=(await app.acquireTokenSilent({scopes:SC,account:acc})).accessToken; }
    catch(e){ if(!interactive) return null; t=(await app.acquireTokenPopup({scopes:SC,account:acc})).accessToken; }
    let u="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/Dossiers/items?$expand=fields($select=Defunt,DateDeces,DateObseques,Cimetiere,NomNaissance,TypeObseques)&$top=999", out=[];
    while(u){ const r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("Dossiers "+r.status); const j=await r.json();
      (j.value||[]).forEach(it=>{ const f=it.fields||{}; if(!f.Defunt||/SUPPRIMER/i.test(f.Defunt)) return; const s=split(f.Defunt);
        out.push({nom:s.n,prenom:s.p,nee:f.NomNaissance||s.nee||"",dd:ymd(f.DateDeces),obs:ymd(f.DateObseques),cim:f.Cimetiere||"",type:f.TypeObseques||"",outils:[],_a:1,_id:+it.id}); });
      u=j["@odata.nextLink"]; }
    out.sort((a,b)=>b._id-a._id); out.forEach(x=>delete x._id); cache=out; return out; }
  function mix(list,appli){ appli=appli||cache; if(!appli) return list; const have=new Set(list.map(key)); return list.concat(appli.filter(x=>!have.has(key(x)))); }
  /* lien « 🔑 Voir tous les dossiers de l'appli » (une seule fois : accepter la lecture des dossiers) */
  function link(box,app,acc,reload){ if(cache||!box||document.getElementById("dosAll")) return;
    box.insertAdjacentHTML("beforeend",' · <button type="button" id="dosAll" style="border:0;background:none;color:#0071e3;font-weight:800;cursor:pointer;text-decoration:underline;font-size:inherit">🔑 Voir tous les dossiers de l\'appli</button>');
    document.getElementById("dosAll").onclick=()=>get(app,acc,true).then(()=>reload()).catch(e=>alert("Accès non accordé : "+(window.PFLU?PFLU.dire(e):"réessayez"))); }
  window.PFDOS={get,mix,link,split,cache:()=>cache,isAppli:x=>!!(x&&x._a)};
})();
