/* 15/12/2026 : « ⚱️ Inhumation d'urne : 3 gestes préparés » (mairie, marbrier, porteur des urnes).
   Pourquoi : chaque inhumation d'urne demande de prévenir la mairie, le marbrier et le porteur (en général Freddy),
   et de garder les bons. Un oubli a déjà valu un « URGENT, aucune demande reçue » d'une mairie.

   Utilisation (page du dossier) :
     PFGESTES.monter(element, {nom:"Prénom NOM", dossierId, plan:[{id, fields}…] (lignes SharePoint « Planning »),
                               token:(scopes, interactif)=>jeton, demo:bool, test:"prenom@pf-burkhard.fr"|null});
   La carte n'apparaît que si une ligne Planning de ce défunt est une inhumation d'urne (ou columbarium, dispersion, scellement).

   Les gestes faits vont dans la liste SharePoint « Journal dossiers » (Etape Urne-mairie / Urne-marbrier / Urne-porteur),
   pour que le fil du dossier les montre. En démo : rien n'est lu ni écrit.
   1) Mairie : ouvre « Écrire à la mairie » avec la demande « Inhumation d'urne », le jour, l'heure et le cimetière déjà mis ;
      le geste se coche tout seul quand le mail est parti (mairie.html appelle PFGESTES.marquer).
   2) Marbrier : aperçu du mail (La Marbrerie de Keskastel par défaut), envoyé depuis contact@ ; objet normé
      « Marbrerie de Keskastel – AAAA-MM-JJ – Ouverture pour urne – NOM Prénom » pour que le flux « Suivi des envois » le garde.
   3) Porteur : la fiche de mission « Urne » (fiche-mission.html) + un SMS prêt avec le lien.
   Rien ne part sans un clic. Aucun fond sombre. */
(function(){
 if(window.PFGESTES) return;
 var GR="https://graph.microsoft.com/v1.0/", SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:";
 var URN=["Inhumation d'urne","Columbarium","Dispersion","Scellement sur monument"];
 var MARB={nom:"La Marbrerie de Keskastel",court:"Marbrerie de Keskastel",mail:"contact@lamarbreriedekeskastel.fr",salut:"Salut Matthieu, salut Julien,"};
 var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 var me=(document.currentScript&&document.currentScript.src)||"", ROOT=/lib\/gestes\.js/.test(me)?me.replace(/lib\/gestes\.js.*$/,""):location.origin+"/pf-burkhard-outils/";
 var esc=function(t){ return String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); };
 var norm=function(t){ return String(t||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim(); };
 var p2=function(n){ return String(n).padStart(2,"0"); };
 var ymd=function(d){ return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate()); };
 var hm=function(d){ return p2(d.getHours())+":"+p2(d.getMinutes()); };
 var hTxt=function(d){ return d.getHours()+" h"+(d.getMinutes()?" "+p2(d.getMinutes()):""); };
 var jourTxt=function(d){ return JOURS[d.getDay()]+" "+(d.getDate()===1?"1er":d.getDate())+" "+MOIS[d.getMonth()]; };
 var cimDe=function(c){ c=String(c||"").trim(); if(/^cimeti[èe]re/i.test(c)) return c.charAt(0).toLowerCase()+c.slice(1); return "cimetière "+(/^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(c)?"d'":"de ")+c; };
 var qui=function(){ try{ return (window.PFQUI&&window.PFQUI.get())||localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } };
 var CSS='.pfg{background:#fff;border-radius:20px;padding:18px 20px;margin:14px 0;box-shadow:0 1px 2px rgba(0,0,0,.04),0 4px 16px rgba(0,0,0,.04);color:#1d1d1f}'
  +'.pfg h2{margin:0 0 2px;font-size:21px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.pfg .tg{background:#fff6e0;color:#8a5a00;border-radius:980px;padding:2px 10px;font-size:12.5px;font-weight:700}.pfg .tg.ok{background:#e4f8ea;color:#1d8a3a}'
  +'.pfg>p{margin:0 0 12px;color:#6e6e73;font-size:14.5px}.pfg .r{display:flex;align-items:center;gap:14px;border:1px solid #e5e5ea;border-radius:16px;padding:12px 14px;margin-bottom:10px}'
  +'.pfg .r>i{font-style:normal;font-size:28px}.pfg .r b{display:block;font-size:17px}.pfg .r small{display:block;color:#6e6e73;font-size:13.5px}.pfg .bt{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end}'
  +'.pfg .go{border:0;background:#0071e3;color:#fff;border-radius:12px;padding:9px 14px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;text-decoration:none;white-space:nowrap}.pfg .go:hover{background:#0a7cf0}'
  +'.pfg .ck{border:1px solid #d2d2d7;background:#fff;color:#1d1d1f;border-radius:12px;padding:9px 12px;font:inherit;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap}.pfg .ck:hover{border-color:#1d8a3a;color:#1d8a3a}'
  +'.pfg .r.ok{background:#f4fbf6;border-color:#bfe8cb}.pfg .r.ok .ck{background:#1d8a3a;border-color:#1d8a3a;color:#fff}.pfg .note{color:#86868b;font-size:13px;margin:8px 0 0}'
  +'.pfgAp{position:fixed;inset:0;z-index:999;background:rgba(245,245,247,.82);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:grid;place-items:center;padding:16px}'
  +'.pfgAp .bx{background:#fff;border-radius:18px;max-width:720px;width:100%;max-height:94vh;overflow:auto;padding:20px 22px;box-shadow:0 20px 60px rgba(0,0,0,.18);font:16px/1.4 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#1d1d1f}'
  +'.pfgAp h3{margin:0 0 10px;font-size:20px}.pfgAp .t{background:#fff8e1;border:1px solid #f5d98a;color:#7a5200;border-radius:10px;padding:7px 11px;font-weight:700;margin-bottom:10px;font-size:15px}'
  +'.pfgAp label{display:block;font-size:13px;font-weight:600;color:#6e6e73;margin:8px 0 4px}.pfgAp input,.pfgAp textarea{font:inherit;width:100%;border:1px solid #d2d2d7;border-radius:12px;padding:10px 12px}.pfgAp textarea{min-height:200px}'
  +'.pfgAp .ac{display:grid;grid-template-columns:1fr 2fr;gap:10px;margin-top:14px}.pfgAp .ac button{font:inherit;font-weight:700;border-radius:12px;padding:12px;cursor:pointer;border:1px solid #d2d2d7;background:#fff}.pfgAp .ac .ok{background:#0071e3;border-color:#0071e3;color:#fff}'
  +'@media(max-width:700px){.pfg .r{flex-wrap:wrap}.pfg .bt{margin-left:0;width:100%;justify-content:flex-start}}@media print{.pfg .bt{display:none}}';

 /* ---------- les gestes faits : liste SharePoint « Journal dossiers » (une ligne par geste, comme « Appelé ✓ ») ----------
    Etape "Urne-mairie" | "Urne-marbrier" | "Urne-porteur", Preuve "Planning #<id de la ligne>", Etat "Fait" (décoché : "Annulé").
    Une ligne écrite d'un coup : Forbach et Behren peuvent cocher en même temps sans se marcher dessus. */
 var JR=GR+"sites/"+SITE+"/lists/"+encodeURIComponent("Journal dossiers")+"/items";
 var ETAPE={mairie:"Urne-mairie",marbrier:"Urne-marbrier",porteur:"Urne-porteur"}, LIB={mairie:"Urne : demande à la mairie",marbrier:"Urne : mail au marbrier",porteur:"Urne : mission du porteur"};
 async function lire(o){ if(o.demo) return o._demo||(o._demo=[{d:norm(o.nom),l:"4",g:"mairie",par:"Denis",quand:new Date(Date.now()-36e5).toISOString()}]);
   var t=await o.token(["Sites.Read.All"],false), out=[], u=JR+"?$expand=fields($select=Title,Etape,Etat,Par,Quand,Preuve)&$top=999";
   while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("journal "+r.status); var j=await r.json(); out=out.concat(j.value||[]); u=j["@odata.nextLink"]||null; }
   var k=norm(o.nom), G={}; Object.keys(ETAPE).forEach(function(g){ G[ETAPE[g]]=g; });
   return out.map(function(it){ var f=it.fields||{}, m=/#(\S+)/.exec(f.Preuve||""); return {id:it.id,d:norm(f.Title),g:G[f.Etape],l:m?m[1]:"",etat:f.Etat,par:f.Par||"",quand:f.Quand||it.createdDateTime}; })
     .filter(function(x){ return x.d===k&&x.g&&x.l; })
     .sort(function(a,b){ return String(a.quand).localeCompare(String(b.quand)); })
     .reduce(function(acc,x){ acc=acc.filter(function(y){ return !(y.l===x.l&&y.g===x.g); }); if(x.etat==="Fait") acc.push(x); return acc; },[]); }
 async function marquer(o,ligne,g,oui,preuve){
   if(o.demo){ var L=await lire(o); if(oui) L.push({d:norm(o.nom),l:String(ligne),g:g,par:qui()||"vous",quand:new Date().toISOString()}); else o._demo=L.filter(function(x){ return !(x.l===String(ligne)&&x.g===g); }); return; }
   var t=await o.token(["Sites.ReadWrite.All"],true);
   var f={Title:o.nom,DossierID:+o.dossierId||0,Etape:ETAPE[g],Libelle:(oui?"":"Décoché : ")+LIB[g]+(o.test?" (essai)":""),Etat:oui?"Fait":"Annulé",Par:qui()||"",Quand:new Date().toISOString(),Preuve:"Planning #"+ligne+(preuve?" · "+preuve:""),Origine:"Appli"};
   var r=await fetch(JR,{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({fields:f})});
   if(!r.ok) throw new Error("journal "+r.status); var j=await r.json(); (o._ecrits=o._ecrits||[]).push(j.id); return j.id; }

 /* ---------- les lignes urne du défunt ---------- */
 function lignes(o){ var k=norm(o.nom);
   return (o.plan||[]).map(function(it){ var f=it.fields||it, q=f.Quand?new Date(f.Quand):null;
       return {id:String(it.id!=null?it.id:f.id),title:f.Title||"",type:f.TypeInter||"",quand:q&&!isNaN(q)?q:null,lieu:f.Lieu||"",empl:f.Emplacement||"",agence:f.Agence||"",por:String(f.PorteursNoms||"").split(/[;,]/).map(function(x){ return x.trim(); }).filter(Boolean),contact:f.ContactFamille||"",rem:f.Remarques||""}; })
     .filter(function(l){ return norm(l.title)===k&&URN.indexOf(l.type)>=0; })
     .sort(function(a,b){ return (a.quand||0)-(b.quand||0); }); }
 async function telPorteurs(o){ if(o.demo) return [{n:"Freddy",t:"06 00 00 00 00"}];
   try{ var t=await o.token(["Sites.Read.All"],false), r=await fetch(GR+"sites/"+SITE+"/lists/"+encodeURIComponent("Cache appli")+"/items?$expand=fields&$top=200",{headers:{Authorization:"Bearer "+t}});
     if(!r.ok) return []; var j=await r.json(), c=(j.value||[]).find(function(it){ return norm((it.fields||{}).Title)==="contacts"; }); if(!c) return [];
     var kk=Object.keys(c.fields).find(function(x){ return /^json$/i.test(x); });
     return JSON.parse(c.fields[kk]||"[]").filter(function(x){ return x&&x.g==="Porteurs"&&x.n; }).map(function(x){ return {n:String(x.n).trim(),t:String(x.t||"").trim()}; }); }catch(e){ return []; } }

 /* ---------- dessin ---------- */
 async function monter(el,o){ if(!el||!o||!o.nom) return;
   if(!document.getElementById("pfgCss")){ var s=document.createElement("style"); s.id="pfgCss"; s.textContent=CSS; document.head.appendChild(s); }
   var L=lignes(o); if(!L.length){ el.innerHTML=""; el.hidden=true; return; }
   var faits=[]; try{ faits=await lire(o); }catch(e){ console.warn(e); }
   var tels=await telPorteurs(o); o._tels=tels;
   el.hidden=false;
   el.innerHTML=L.map(function(l){ return carte(o,l,faits); }).join("");
   el.onclick=function(ev){ clic(ev,el,o); }; }
 function fait(faits,o,l,g){ var k=norm(o.nom); return faits.find(function(x){ return x.d===k&&String(x.l)===String(l.id)&&x.g===g; }); }
 function dit(x){ if(!x) return ""; var d=new Date(x.quand); return "✓ Fait"+(x.par?" par "+esc(x.par):"")+", "+JOURS[d.getDay()].slice(0,3)+". "+p2(d.getDate())+"/"+p2(d.getMonth()+1)+" à "+hTxt(d); }
 function carte(o,l,faits){ var q=l.quand, quand=q?jourTxt(q)+" à "+hTxt(q):"date à poser au Planning", ou=l.lieu?cimDe(l.lieu):"cimetière à préciser";
   var fm=fait(faits,o,l,"mairie"), fb=fait(faits,o,l,"marbrier"), fp=fait(faits,o,l,"porteur"), n=[fm,fb,fp].filter(Boolean).length;
   var por=l.por.length?l.por.join(", "):"Freddy";
   var hashM="defunt="+encodeURIComponent(o.nom)+"&demande=ur&geste="+encodeURIComponent(l.id)+(q?"&jour="+ymd(q)+"&heure="+hm(q):"")+(l.lieu?"&cim="+encodeURIComponent(l.lieu):"");
   var urlM=ROOT+"mairie.html"+(o.demo?"?demo":o.test?"?test="+encodeURIComponent(o.test):"")+"#"+hashM;
   var row=function(g,ic,titre,aide,x,boutons){ return '<div class="r'+(x?" ok":"")+'" data-l="'+esc(l.id)+'" data-g="'+g+'"><i>'+ic+'</i><div><b>'+titre+'</b><small>'+(x?dit(x):aide)+'</small></div><div class="bt">'+boutons+'<button type="button" class="ck" data-a="ck">'+(x?"✓ Fait":"✓ Fait ?")+'</button></div></div>'; };
   return '<section class="pfg"><h2>⚱️ '+esc(l.type)+' · '+esc(quand)+', '+esc(ou)+' <span class="tg'+(n===3?" ok":"")+'">'+(n===3?"✓ Tout est fait":n+" sur 3 fait")+'</span></h2>'
    +'<p>Les 3 choses à faire sont prêtes. Un clic ouvre le mail préparé, « ✓ Fait » garde qui et quand.</p>'
    +row("mairie","🏛️","Mairie : demande d'inhumation d'urne","Le mail s'ouvre avec la demande, le jour, l'heure et le cimetière déjà mis. Il se coche tout seul quand il est parti.",fm,'<a class="go" href="'+esc(urlM)+'">🏛️ Écrire à la mairie</a>')
    +row("marbrier","🪦","Marbrier : ouvrir la case / le caveau","Mail prêt pour "+MARB.nom+" (jour, heure, cimetière"+(l.empl?", "+esc(l.empl):"")+").",fb,'<button type="button" class="go" data-a="marb">✉️ Préparer le mail</button>')
    +row("porteur","👷",esc(por)+" : la mission","Fiche de mission « Urne » à imprimer + SMS avec le lien.",fp,'<button type="button" class="go" data-a="fiche">🖨️ Fiche</button><button type="button" class="go" data-a="sms">💬 SMS</button>')
    +'<p class="note">Rien ne part tout seul. Les mails partent de contact@ et le flux « Suivi des envois » les garde (bons de commande).'+(o.test?" 🧪 Essai : les mails partent seulement à "+esc(o.test)+".":"")+(o.demo?" Exemples inventés : rien n'est envoyé ni enregistré.":"")+'</p></section>'; }
 function ligneDe(o,id){ return lignes(o).find(function(l){ return String(l.id)===String(id); }); }
 function ficheUrl(l){ var q=l.quand; return ROOT+"fiche-mission.html#"+encodeURIComponent(JSON.stringify({m:"urne",n:l.title,rdv:(l.agence||"Behren")+" · ",j:q?JOURS[q.getDay()].slice(0,3)+". "+p2(q.getDate())+"/"+p2(q.getMonth()+1):"",cim:l.lieu||"",h:q?hTxt(q):"",empl:l.empl||"",tel:l.contact||"",por:l.por.join("; "),note:l.rem||""})); }
 async function clic(ev,el,o){ var b=ev.target.closest("[data-a]"); if(!b) return; var r=b.closest(".r"), l=ligneDe(o,r.dataset.l), g=r.dataset.g; if(!l) return;
   var a=b.dataset.a;
   if(a==="ck"){ var oui=!r.classList.contains("ok"); b.disabled=true; try{ await marquer(o,l.id,g,oui); await monter(el,o); }catch(x){ b.disabled=false; alert("Pas pu enregistrer ("+String(x&&x.message||x).slice(0,60)+")."); } return; }
   if(a==="fiche"){ window.open(ficheUrl(l),"_blank"); return; }
   if(a==="sms"){ var tels=(o._tels||[]).filter(function(p){ return p.t&&(l.por.length?l.por.some(function(n){ return norm(n)===norm(p.n); }):/freddy/i.test(p.n)); });
     var q=l.quand, txt="Bonjour"+(l.por.length===1?" "+l.por[0]:tels.length===1?" "+tels[0].n:"")+", inhumation d'urne "+(q?jourTxt(q)+" à "+hTxt(q):"")+(l.lieu?", "+cimDe(l.lieu):"")+". L'urne est à prendre à "+(l.agence||"Behren")+". La fiche : "+ficheUrl(l)+" Merci !";
     if(!tels.length){ try{ await navigator.clipboard.writeText(txt); alert("Pas de numéro trouvé pour le porteur : le texte du SMS est copié, collez-le dans votre téléphone."); }catch(x){ prompt("Texte du SMS à copier :",txt); } return; }
     location.href="sms:"+tels[0].t.replace(/[^\d+]/g,"")+"?&body="+encodeURIComponent(txt); return; }
   if(a==="marb") return marbrier(el,o,l); }
 function marbrier(el,o,l){ var q=l.quand, d=String(o.nom).trim().split(/\s+/), nomInv=d.length>1?d.slice(-1)[0].toUpperCase()+" "+d.slice(0,-1).join(" "):o.nom;
   var sujet=MARB.court+" – "+(q?ymd(q):ymd(new Date()))+" – Ouverture pour urne – "+nomInv;
   var corps=MARB.salut+"\n\nOn a une inhumation d'urne pour "+o.nom+(q?", le "+jourTxt(q)+" à "+hTxt(q):"")+(l.lieu?", au "+cimDe(l.lieu):"")+"."+(l.empl?"\nEmplacement : "+l.empl+".":"")+"\nPouvez-vous ouvrir la case (ou le caveau) avant, et nous dire si c'est bon ?\n\nMerci beaucoup pour votre réactivité, comme toujours !";
   var ov=document.createElement("div"); ov.className="pfgAp";
   ov.innerHTML='<div class="bx" role="dialog" aria-label="Mail au marbrier"><h3>🪦 Mail au marbrier</h3>'+(o.test?'<div class="t">🧪 Essai : le mail part seulement à '+esc(o.test)+'.</div>':o.demo?'<div class="t">Exemple inventé : rien ne partira.</div>':'')
    +'<label>À</label><input id="pfgTo" value="'+esc(o.test||MARB.mail)+'"'+(o.test?" readonly":"")+'><label>Objet</label><input id="pfgS" value="'+esc((o.test?"TEST – ":"")+sujet)+'"><label>Message</label><textarea id="pfgB">'+esc(corps)+'</textarea>'
    +'<div class="ac"><button type="button" data-x="non">Annuler</button><button type="button" class="ok" data-x="oui">📨 Envoyer depuis contact@</button></div></div>';
   document.body.appendChild(ov);
   ov.addEventListener("click",async function(e){ var b=e.target.closest("[data-x]"); if(!b) return; if(b.dataset.x==="non"){ ov.remove(); return; }
     b.disabled=true; b.textContent="Envoi…";
     try{ if(!o.demo){ var to=o.test||document.getElementById("pfgTo").value.trim(); if(!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(to)) throw new Error("adresse");
         var html='<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt">'+esc(document.getElementById("pfgB").value).replace(/\n/g,"<br>")+'</div><div style="font-family:Calibri,Arial,sans-serif;font-size:11pt"><br>Bien cordialement,<br><br><b>L&#39;équipe des Pompes Funèbres BURKHARD</b></div>';
         var t=await o.token(["Mail.Send"],true), r=await fetch(GR+"me/sendMail",{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({message:{subject:document.getElementById("pfgS").value,body:{contentType:"HTML",content:html},toRecipients:[{emailAddress:{address:to}}]},saveToSentItems:true})});
         if(!r.ok) throw new Error("envoi "+r.status); }
       await marquer(o,l.id,"marbrier",true,"mail : "+document.getElementById("pfgS").value); ov.remove(); await monter(el,o); }
     catch(x){ b.disabled=false; b.textContent="📨 Envoyer depuis contact@"; alert("Le mail n'est pas parti ("+String(x&&x.message||x).slice(0,60)+")."); } }); }
 window.PFGESTES={monter:monter,carte:function(el,c){ return monter(el,{nom:c.nom,dossierId:c.dossierId,plan:c.plan||c.planning,token:c.token,demo:c.demo,test:c.test}); },marquer:function(o,ligne,g,preuve){ return marquer(o,ligne,g,true,preuve); },URN:URN};
})();
