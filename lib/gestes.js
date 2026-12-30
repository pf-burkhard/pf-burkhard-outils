/* 15/12/2026 : « ⚱️ Inhumation d'urne : 3 gestes préparés » (mairie, marbrier, porteur des urnes).
   Pourquoi : chaque inhumation d'urne demande de prévenir la mairie, le marbrier et le porteur (le même en général),
   et de garder les bons. Un oubli a déjà valu un « URGENT, aucune demande reçue » d'une mairie.

   Utilisation (page du dossier) :
     PFGESTES.monter(element, {nom:"Prénom NOM", dossierId, plan:[{id, fields}…] (lignes SharePoint « Planning »),
                               token:(scopes, interactif)=>jeton, demo:bool, test:"prenom@pf-burkhard.fr"|null});
   La carte n'apparaît que si une ligne Planning de ce défunt est une inhumation d'urne (ou columbarium, dispersion, scellement).

   Les gestes faits vont dans la liste SharePoint « Journal dossiers » (Etape Urne-mairie / Urne-marbrier / Urne-porteur),
   pour que le fil du dossier les montre. En démo : rien n'est lu ni écrit.
   1) Mairie : ouvre « Écrire à la mairie » avec la demande « Inhumation d'urne », le jour, l'heure et le cimetière déjà mis ;
      le geste se coche tout seul quand le mail est parti (mairie.html appelle PFGESTES.marquer).
   2) Marbrier (monument ou scellement seulement) : ouvre le bon habituel déjà rempli, Keskastel (« Inhumation de l'urne ») ou LANTZ ;
      la page du bon appelle PFGESTES.apresBon() après l'envoi pour cocher le geste.
   3) Porteur : la fiche de mission « Urne » (fiche-mission.html) + un SMS prêt avec le lien.
   Rien ne part sans un clic. Aucun fond sombre. */
(function(){
 if(window.PFGESTES) return;
 var GR="https://graph.microsoft.com/v1.0/", SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:";
 var URN=["Inhumation d'urne","Columbarium","Dispersion","Scellement sur monument"];
 /* Les gestes dépendent du type (l'agence 15/12) : le marbrier n'ouvre que les monuments. */
 var TYPES=[{t:"Inhumation d'urne",e:"🪦",nom:"Monument",sous:"Dans une tombe ou un caveau",g:["mairie","marbrier","porteur"],dem:"in"},
   {t:"Columbarium",e:"🏛️",nom:"Columbarium",sous:"Dans une case",g:["mairie","porteur"],dem:"ur"},
   {t:"Dispersion",e:"🌿",nom:"Dispersion",sous:"Jardin du souvenir ou pleine nature",g:["mairie","porteur"],dem:"di"},
   {t:"Scellement sur monument",e:"🔩",nom:"Scellement",sous:"Urne scellée sur le monument",g:["mairie","marbrier","porteur"],dem:"au"}];
 var typeDe=function(t){ return TYPES.find(function(x){ return x.t===t; })||TYPES[0]; };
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
 var PAPIERS=function(){ return PFEQUIPE.noms(); };   // qui s'occupe des papiers (16/12, l'agence) : les mêmes que « Qui êtes-vous ? »
 var cimDe=function(c){ c=String(c||"").trim(); if(window.PFCIM&&c) c=PFCIM.nom(c); if(/^cimeti[èe]re/i.test(c)) return c.charAt(0).toLowerCase()+c.slice(1); return "cimetière "+(/^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(c)?"d'":"de ")+c; };
 var qui=function(){ try{ return (window.PFQUI&&window.PFQUI.get())||localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } };
 var CSS='.pfg{background:#fff;border-radius:20px;padding:18px 20px;margin:14px 0;box-shadow:0 1px 2px rgba(0,0,0,.04),0 4px 16px rgba(0,0,0,.04);color:#1d1d1f}'
  +'.pfg h2{margin:0 0 2px;font-size:21px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.pfg .tg{background:#fff6e0;color:#8a5a00;border-radius:980px;padding:2px 10px;font-size:12.5px;font-weight:700}.pfg .tg.ok{background:#e4f8ea;color:#1d8a3a}'
  +'.pfg>p{margin:0 0 12px;color:#6e6e73;font-size:14.5px}.pfg .r{display:flex;align-items:center;gap:14px;border:1px solid #e5e5ea;border-radius:16px;padding:12px 14px;margin-bottom:10px}'
  +'.pfg .r>i{font-style:normal;font-size:28px}.pfg .r b{display:block;font-size:17px}.pfg .r small{display:block;color:#6e6e73;font-size:13.5px}.pfg .bt{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:nowrap;justify-content:flex-end}.pfg .r>div:nth-child(2){flex:1;min-width:0}'
  +'.pfg .go{border:0;background:#0071e3;color:#fff;border-radius:12px;padding:9px 14px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;text-decoration:none;white-space:nowrap}.pfg .go:hover{background:#0a7cf0}'
  +'.pfg .ck{border:1px solid #d2d2d7;background:#fff;color:#1d1d1f;border-radius:12px;padding:9px 12px;font:inherit;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap}.pfg .ck:hover{border-color:#1d8a3a;color:#1d8a3a}'
  +'.pfg .r.ok{background:#f4fbf6;border-color:#bfe8cb}.pfg .r.ok .ck{background:#1d8a3a;border-color:#1d8a3a;color:#fff}.pfg .note{color:#86868b;font-size:13px;margin:8px 0 0}'
  +'.pfgAp{position:fixed;inset:0;z-index:999;background:rgba(245,245,247,.82);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:grid;place-items:center;padding:16px}'
  +'.pfgAp .bx{background:#fff;border-radius:18px;max-width:720px;width:100%;max-height:94vh;overflow:auto;padding:20px 22px;box-shadow:0 20px 60px rgba(0,0,0,.18);font:16px/1.4 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#1d1d1f}'
  +'.pfgAp h3{margin:0 0 10px;font-size:20px}.pfgAp .t{background:#fff8e1;border:1px solid #f5d98a;color:#7a5200;border-radius:10px;padding:7px 11px;font-weight:700;margin-bottom:10px;font-size:15px}'
  +'.pfgAp label{display:block;font-size:13px;font-weight:600;color:#6e6e73;margin:8px 0 4px}.pfgAp input,.pfgAp textarea{font:inherit;width:100%;border:1px solid #d2d2d7;border-radius:12px;padding:10px 12px}.pfgAp textarea{min-height:200px}'
  +'.pfgAp .ac{display:grid;grid-template-columns:1fr 2fr;gap:10px;margin-top:14px}.pfgAp .ac button{font:inherit;font-weight:700;border-radius:12px;padding:12px;cursor:pointer;border:1px solid #d2d2d7;background:#fff}.pfgAp .ac .ok{background:#0071e3;border-color:#0071e3;color:#fff}'
  +'.pfg .sel{font:inherit;font-size:15px;border:1px solid #d2d2d7;border-radius:12px;padding:8px 10px;background:#fff;color:#1d1d1f}.pfg .lien,.pfgAp .lien{border:0;background:none;color:#0071e3;font:inherit;font-weight:600;cursor:pointer;padding:0}'
  +'.pfgPl{display:flex;align-items:center;gap:14px;width:100%;margin:14px 0;text-align:left;background:#fff;border:1px dashed #b7d4f5;border-radius:20px;padding:16px 20px;cursor:pointer;font:inherit;color:#1d1d1f}.pfgPl:hover{border-color:#0071e3;background:#f5faff}.pfgPl i{font-style:normal;font-size:30px}.pfgPl b{display:block;font-size:18px}.pfgPl small{display:block;color:#6e6e73;font-size:14px}.pfgPl em{margin-left:auto;font-style:normal;font-size:26px;color:#0071e3;font-weight:700}'
  +'.pfgAp .ty{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.pfgAp .ty button{font:inherit;text-align:left;border:1px solid #e5e5ea;background:#fff;border-radius:14px;padding:10px;cursor:pointer;color:#1d1d1f}.pfgAp .ty button.on{border-color:#0071e3;box-shadow:0 0 0 2px #0071e3;background:#f5faff}.pfgAp .ty i{font-style:normal;font-size:24px;display:block}.pfgAp .ty b{display:block;font-size:15px}.pfgAp .ty small{display:block;color:#6e6e73;font-size:12px}'
  +'.pfgAp .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}.pfgAp select{font:inherit;width:100%;border:1px solid #d2d2d7;border-radius:12px;padding:10px 12px;background:#fff}'
  +'.pfgAp .pj{display:inline-block;margin-top:12px;color:#0071e3;font-weight:700;font-size:15px;cursor:pointer;border:1px dashed #b7d4f5;border-radius:12px;padding:9px 14px}.pfgAp .pjL span{display:inline-flex;gap:6px;align-items:center;background:#f5f5f7;border-radius:980px;padding:4px 10px;margin:6px 6px 0 0;font-size:14px}.pfgAp .pjL button{border:0;background:none;cursor:pointer;color:#6e6e73}'
  +'.pfgAp .ac3{display:grid;grid-template-columns:1fr 1.3fr 1.6fr;gap:10px;margin-top:14px}.pfgAp .ac3 button{font:inherit;font-weight:700;border-radius:12px;padding:12px;cursor:pointer;border:1px solid #d2d2d7;background:#fff}.pfgAp .ac3 .ok{background:#0071e3;border-color:#0071e3;color:#fff}'
  +'@media(max-width:700px){.pfgAp .ty{grid-template-columns:1fr 1fr}.pfgAp .g3,.pfgAp .ac3{grid-template-columns:1fr}}'
  +'@media(max-width:700px){.pfg{padding:16px}.pfg h2{font-size:19px}.pfg .r{display:grid;grid-template-columns:34px 1fr;gap:8px 10px;padding:12px}.pfg .r>i{font-size:24px}.pfg .bt{grid-column:1/-1;margin-left:0;display:flex;flex-wrap:wrap;gap:8px}.pfg .bt>*{flex:1 1 130px;white-space:normal;display:flex;align-items:center;justify-content:center;text-align:center;box-sizing:border-box;min-height:46px}.pfg .bt .ck{flex-basis:100%}}@media print{.pfg .bt{display:none}}';

 /* ---------- les gestes faits : liste SharePoint « Journal dossiers » (une ligne par geste, comme « Appelé ✓ ») ----------
    Etape "Urne-mairie" | "Urne-marbrier" | "Urne-porteur", Preuve "Planning #<id de la ligne>", Etat "Fait" (décoché : "Annulé").
    Une ligne écrite d'un coup : Forbach et Behren peuvent cocher en même temps sans se marcher dessus. */
 var JR=GR+"sites/"+SITE+"/lists/"+encodeURIComponent("Journal dossiers")+"/items";
 var ETAPE={mairie:"Urne-mairie",marbrier:"Urne-marbrier",porteur:"Urne-porteur"}, LIB={mairie:"Urne : demande à la mairie",marbrier:"Urne : mail au marbrier",porteur:"Urne : mission du porteur"};
 async function lire(o){ if(o.demo) return o._demo||(o._demo=[{d:norm(o.nom),l:"4",g:"mairie",par:"Alix",quand:new Date(Date.now()-36e5).toISOString()}]);
   var t=await o.token(["Sites.Read.All"],false), out=[], u=JR+"?$expand=fields($select=Title,Etape,Etat,Par,Quand,Preuve)&$top=999";
   while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("journal "+r.status); var j=await r.json(); out=out.concat(j.value||[]); u=j["@odata.nextLink"]||null; }
   var k=norm(o.nom), G={}; Object.keys(ETAPE).forEach(function(g){ G[ETAPE[g]]=g; });
   return out.map(function(it){ var f=it.fields||{}, m=/#(\S+)/.exec(f.Preuve||""); var pv=/prévenu : (.+)$/.exec(f.Preuve||""); return {id:it.id,d:norm(f.Title),g:G[f.Etape],l:m?m[1]:"",etat:f.Etat,par:f.Par||"",quand:f.Quand||it.createdDateTime,preuve:pv?pv[1].trim():""}; })
     .filter(function(x){ return x.d===k&&x.g&&x.l; })
     .sort(function(a,b){ return String(a.quand).localeCompare(String(b.quand)); })
     .reduce(function(acc,x){ acc=acc.filter(function(y){ return !(y.l===x.l&&y.g===x.g); }); if(x.etat==="Fait") acc.push(x); return acc; },[]); }
 async function marquer(o,ligne,g,oui,preuve){
   if(o.demo){ var L=await lire(o); if(oui) L.push({d:norm(o.nom),l:String(ligne),g:g,par:qui()||"vous",quand:new Date().toISOString(),preuve:String(preuve||"").replace(/^prévenu : /,"")}); else o._demo=L.filter(function(x){ return !(x.l===String(ligne)&&x.g===g); }); return; }
   var t=await o.token(["Sites.ReadWrite.All"],true);
   var f={Title:o.nom,DossierID:+o.dossierId||0,Etape:ETAPE[g],Libelle:(oui?"":"Décoché : ")+LIB[g]+(o.test?" (essai)":""),Etat:oui?"Fait":"Annulé",Par:qui()||"",Quand:new Date().toISOString(),Preuve:"Planning #"+ligne+(preuve?" · "+preuve:""),Origine:"Appli"};
   var r=await fetch(JR,{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({fields:f})});
   if(!r.ok) throw new Error("journal "+r.status); var j=await r.json(); (o._ecrits=o._ecrits||[]).push(j.id); return j.id; }

 /* ---------- les lignes urne du défunt ---------- */
 function lignes(o){ var k=norm(o.nom);
   return (o.plan||[]).map(function(it){ var f=it.fields||it, q=f.Quand?new Date(f.Quand):null;
       return {id:String(it.id!=null?it.id:f.id),title:f.Title||"",type:f.TypeInter||"",quand:q&&!isNaN(q)?q:null,lieu:f.Lieu||"",empl:f.Emplacement||"",agence:f.Agence||"",por:String(f.PorteursNoms||"").split(/[;,]/).map(function(x){ return x.trim(); }).filter(Boolean),contact:f.ContactFamille||"",rem:f.Remarques||"",statut:f.Statut||""}; })
     .filter(function(l){ return norm(l.title)===k&&URN.indexOf(l.type)>=0&&l.statut!=="Annulé"; })
     .sort(function(a,b){ return ((a.quand||0)-(b.quand||0))||((+a.id||0)-(+b.id||0)); })
     .filter(function(l,i,A){ return !A.slice(0,i).some(function(x){ return x.type===l.type&&x.quand&&l.quand&&ymd(x.quand)===ymd(l.quand); }); }); }
 async function porteurs(o){ if(o.demo) return ["Luc","Alex","Sam"];   /* prénoms inventés en exemple */
   try{ var t=await o.token(["Sites.Read.All"],false), r=await fetch(GR+"sites/"+SITE+"/lists/"+encodeURIComponent("Cache appli")+"/items?$expand=fields&$top=200",{headers:{Authorization:"Bearer "+t}});
     if(!r.ok) return []; var j=await r.json(), c=(j.value||[]).find(function(it){ return norm((it.fields||{}).Title)==="contacts"; }); if(!c) return [];
     var kk=Object.keys(c.fields).find(function(x){ return /^json$/i.test(x); });
     var L=JSON.parse(c.fields[kk]||"[]").filter(function(x){ return x&&x.g==="Porteurs"&&x.n; }).map(function(x){ return String(x.n).trim(); });
     return L.sort(function(a,b){ return (PFEQUIPE.premier(b)?1:0)-(PFEQUIPE.premier(a)?1:0)||a.localeCompare(b,"fr"); }); }catch(e){ return []; } }
 /* Cimetières proposés : les communes de l'Annuaire, écrites proprement (« Cimetière de Behren-lès-Forbach ») */
 async function communes(o){ if(o._com) return o._com; if(o.demo) return (o._com=["Exempleville","Modèle-sur-Sarre","Essai-lès-Forbach"]);
   try{ var t=await o.token(["Sites.Read.All"],false), u=GR+"sites/"+SITE+"/lists/Annuaire/items?$expand=fields($select=Commune)&$top=999", S={};
     while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) break; var j=await r.json(); (j.value||[]).forEach(function(it){ var c=String((it.fields||{}).Commune||"").trim(); if(c) S[c]=1; }); u=j["@odata.nextLink"]||null; }
     return (o._com=Object.keys(S).sort(function(a,b){ return a.localeCompare(b,"fr"); })); }catch(e){ return (o._com=[]); } }

 /* ---------- dessin ---------- */
 async function monter(el,o){ if(!el||!o||!o.nom) return;
   if(!document.getElementById("pfgCss")){ var s=document.createElement("style"); s.id="pfgCss"; s.textContent=CSS; document.head.appendChild(s); }
   var L=lignes(o), faits=[];
   if(L.length){ try{ faits=await lire(o); }catch(e){ console.warn(e); } o._por=await porteurs(o); }
   el.hidden=false;
   el.innerHTML=L.length?L.map(function(l){ return carte(o,l,faits); }).join("")
     :'<button type="button" class="pfgPl" data-a="plan"><i>⚱️</i><span><b>Planifier l\'urne</b><small>Monument, columbarium ou dispersion : le jour, l\'heure, le cimetière. Les mails se préparent ensuite tout seuls.</small></span><em>＋</em></button>';
   el.onclick=function(ev){ clic(ev,el,o); }; }
 function fait(faits,o,l,g){ var k=norm(o.nom); return faits.find(function(x){ return x.d===k&&String(x.l)===String(l.id)&&x.g===g; }); }
 function dit(x){ if(!x) return ""; var d=new Date(x.quand); return "✓ Fait"+(x.par?" par "+esc(x.par):"")+", "+JOURS[d.getDay()].slice(0,3)+". "+p2(d.getDate())+"/"+p2(d.getMonth()+1)+" à "+hTxt(d); }
 function bonUrl(o,l,m){ var q=l.quand, h="defunt="+encodeURIComponent(o.nom)+"&geste="+encodeURIComponent(l.id), qs=o.demo?"?demo":o.test?"?test="+encodeURIComponent(o.test):"";
   if(m==="l") return ROOT+"formulaires.html"+(qs?qs+"&":"?")+"f=lan#"+h;
   var pre={c:["Inhumation de l'urne"],s:{cim:l.lieu||"",dInt:q?ymd(q):"",time:q?hm(q):"",emp:l.empl||""}};
   var b=btoa(unescape(encodeURIComponent(JSON.stringify(pre)))).replace(/\+/g,"-").replace(/\//g,"_");
   return ROOT+"keskastel.html"+qs+"#"+h+"&pre="+b; }
 /* Appelé par keskastel.html et formulaires.html après un envoi réussi : coche le geste « marbrier » si la page a été ouverte depuis la carte urne */
 async function apresBon(preuve){ try{ var H=new URLSearchParams(location.hash.slice(1)), g=H.get("geste"), n=H.get("defunt"); if(!g||!n||!window.PFBG||/[?&]demo/.test(location.search)) return;
     await marquer({nom:n,test:PFBG.test||null,token:async function(sc){ var r=await PFBG.tok(sc,PFBG.acc()); return r&&r.accessToken||r; }},g,"marbrier",true,preuve||"bon envoyé"); }catch(e){ console.warn("geste marbrier",e); } }
 function versMairie(o,l,T){ var q=l.quand; return "defunt="+encodeURIComponent(o.nom)+"&demande="+T.dem+"&geste="+encodeURIComponent(l.id)+(q?"&jour="+ymd(q)+"&heure="+hm(q):"")+(l.lieu?"&cim="+encodeURIComponent(l.lieu)+(T.dem==="di"?"&lieu="+encodeURIComponent(cimDe(l.lieu)):""):""); }
 /* 23/12/2026 : les mêmes liens, pour le panneau de l'urne (lib/urne-suite.js) ; keskastel "" quand il n'y a pas de monument à ouvrir */
 function liens(o,it){ var l=lignes({nom:o.nom,plan:[it]})[0]; if(!l) return {fiche:"",mairie:"",keskastel:""}; var T=typeDe(l.type), qs=o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):"", por=l.por.join("; ")||(window.PFDEF?PFDEF.de("urne").join("; "):"");
   return {fiche:ficheUrl(l,por).replace(location.search,qs),mairie:ROOT+"mairie.html"+qs+"#"+versMairie(o,l,T),keskastel:T.g.indexOf("marbrier")>=0?bonUrl(o,l,"k"):""}; }
 function carte(o,l,faits){ var T=typeDe(l.type), q=l.quand, quand=q?jourTxt(q)+" à "+hTxt(q):"date à poser", ou=l.lieu?cimDe(l.lieu):"cimetière à préciser";
   var F={}; T.g.forEach(function(g){ F[g]=fait(faits,o,l,g); }); var n=T.g.filter(function(g){ return F[g]; }).length, N=T.g.length;
   var hashM=versMairie(o,l,T);
   var urlM=ROOT+"mairie.html"+(o.demo?"?demo":o.test?"?test="+encodeURIComponent(o.test):"")+"#"+hashM;   /* scellement : autorisation du maire aussi (CGCT, R. 2213-39), 23/12 */
   var por=l.por[0]||(F.porteur&&F.porteur.preuve)||"", opts=(o._por||[]).slice(); if(por&&opts.indexOf(por)<0) opts.unshift(por);
   var row=function(g,ic,titre,aide,boutons){ var x=F[g]; return '<div class="r'+(x?" ok":"")+'" data-l="'+esc(l.id)+'" data-g="'+g+'"><i>'+ic+'</i><div><b>'+titre+'</b>'+(x?'<small>'+dit(x)+'</small>':'')+'</div><div class="bt">'+boutons+'<button type="button" class="ck" data-a="ck">'+(x?"✓ Fait":"✓ Fait ?")+'</button></div></div>'; };
   var R={
    mairie:row("mairie","🏛️","Mairie : "+(T.dem==="di"?"autorisation de dispersion":T.t==="Columbarium"?"numéro de la case":T.t==="Scellement sur monument"?"autorisation de scellement":"autorisation d'inhumation"),"Le mail s'ouvre avec le jour, l'heure et le cimetière déjà mis. 📎 Vous joignez les pièces. Il se coche tout seul quand il est parti.",'<a class="go" href="'+esc(urlM)+'">🏛️ Écrire à la mairie</a>'),
    marbrier:row("marbrier","🪦","Marbrier : "+(T.t==="Scellement sur monument"?"sceller l'urne sur le monument":"ouvrir le monument"),"Le bon habituel s'ouvre déjà rempli (défunt, cimetière, jour"+(l.empl?", emplacement":"")+"). Il se coche tout seul quand il est parti.",'<a class="go" href="'+esc(bonUrl(o,l,"k"))+'">🪨 Keskastel</a><a class="go" href="'+esc(bonUrl(o,l,"l"))+'">🪨 LANTZ</a>'),
    porteur:row("porteur","👤","Porteur : prévenir","Choisissez qui y va, imprimez sa fiche, puis appelez-le.",'<select class="sel" data-a="qui" aria-label="Porteur"><option value="">Qui y va ?</option>'+opts.map(function(p){ return '<option'+(p===por?" selected":"")+'>'+esc(p)+'</option>'; }).join("")+'</select><button type="button" class="go" data-a="fiche">🖨️ Fiche</button>')};
   return '<section class="pfg"><h2>'+T.e+' '+esc(T.nom==="Monument"?"Inhumation d'urne":T.nom)+' · '+esc(quand)+(T.t==="Dispersion"&&!l.lieu?"":", "+esc(ou))+' <span class="tg'+(n===N?" ok":"")+'">'+(n===N?"✓ Tout est fait":n+" sur "+N+" fait")+'</span></h2>'
    +'<p>'+(l.empl?esc(l.empl)+" · ":"")+'<button type="button" class="lien" data-a="plan" data-id="'+esc(l.id)+'">Modifier</button></p>'
    +T.g.map(function(g){ return R[g]; }).join("")
    +(o.test||o.demo?'<p class="note">'+(o.test?"🧪 Essai : les mails partent seulement à "+esc(o.test)+".":"")+(o.demo?" Exemples inventés : rien n'est envoyé ni enregistré.":"")+'</p>':'')+'</section>'; }
 function ligneDe(o,id){ return lignes(o).find(function(l){ return String(l.id)===String(id); }); }
 function ficheUrl(l,qui){ var q=l.quand;   // 16/12/2026 16 h (l'agence : « une seule porte ») : la page Fiches mission, fiche urne ouverte, porteur déjà mis
   return ROOT+"missions/"+location.search+"#defunt="+encodeURIComponent(String(l.title||"").replace(/^SUPPRIMER TEST\s+/i,""))+"&fiche=urne"+(qui?"&por="+encodeURIComponent(qui):"")
     +"&x="+encodeURIComponent(JSON.stringify({j:q?JOURS[q.getDay()].slice(0,3)+". "+p2(q.getDate())+"/"+p2(q.getMonth()+1):"",h:q?hTxt(q):"",cim:l.lieu||"",empl:l.empl||"",tel:l.contact||""})); }
 async function clic(ev,el,o){ var b=ev.target.closest("[data-a]"); if(!b) return; var a=b.dataset.a;
   if(a==="plan") return planifier(el,o,b.dataset.id?ligneDe(o,b.dataset.id):null);
   if(a==="qui") return;
   var r=b.closest(".r"); if(!r) return; var l=ligneDe(o,r.dataset.l), g=r.dataset.g; if(!l) return;
   var qui=(r.querySelector("select")||{}).value||"";
   if(a==="ck"){ var oui=!r.classList.contains("ok"); if(oui&&g==="porteur"&&!qui){ alert("Choisissez d'abord le porteur."); return; } b.disabled=true;
     try{ await marquer(o,l.id,g,oui,g==="porteur"?"prévenu : "+qui:""); await monter(el,o); }catch(x){ b.disabled=false; alert("Pas enregistré : "+(window.PFLU?PFLU.dire(x):"réessayez")+"."); } return; }
   if(a==="fiche"){ location.href=ficheUrl(l,qui); return; }   /* 21/12 : même onglet (on ne quitte jamais l'appli) */
   }

 /* ---------- planifier ou modifier l'urne : écrit la ligne au Planning ---------- */
 /* 29/12/2026 : le Planning est relu juste avant d'écrire, comme sur la page du défunt. Déjà planifiée ailleurs = pas de deuxième ligne. Changé ailleurs, pas ici = gardé.
    Changé des deux côtés, ou annulée = rien n'est écrit, c'est dit, une personne recommence. Pas lu = rien n'est écrit. */
 function refus(t,neuf){ return {dit:t,neuf:neuf}; }
 async function relu(id,t){ var u=GR+"sites/"+SITE+"/lists/Planning/items"+(id?"/"+id:"")+"?$expand=fields"+(id?"":"&$top=999"), L=[];
   try{ while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(id&&r.status===404) return null; if(!r.ok) throw new Error("planning "+r.status); var j=await r.json(); if(id) return j; L=L.concat(j.value||[]); u=j["@odata.nextLink"]||null; } return L; }
   catch(x){ console.warn("planning",x); throw refus("Pas enregistré : le Planning n'a pas pu être lu. Vérifiez la connexion, puis réessayez."); } }
 function enMots(f){ var q=f.Quand?new Date(f.Quand):null; return [typeDe(f.TypeInter).nom,q&&!isNaN(q)?jourTxt(q)+(hm(q)==="00:00"?"":" à "+hTxt(q)):"",f.Lieu||""].filter(Boolean).join(", "); }
 function pareil(c,a,b){ return c==="Quand"?String(a||"").slice(0,16)===String(b||"").slice(0,16):c==="DateAConfirmer"?!!a===!!b:norm(a)===norm(b); }
 async function frais(o,l,f,t,papCh,pap){ var it=l&&o.plan.find(function(x){ return String(x.id)===String(l.id); }), vu=it&&it.fields||{}, n=await relu(l&&l.id,t), F=n&&n.fields||{}, deux=[];
   if(!l){ var deja=lignes({nom:o.nom,plan:n}); if(!deja.length) return; n.forEach(function(x){ if(!o.plan.some(function(y){ return String(y.id)===String(x.id); })) o.plan.push(x); });
     throw refus("L'urne vient d'être planifiée ailleurs : "+enMots((n.find(function(x){ return String(x.id)===deja[0].id; })||{}).fields||{})+". Rien n'a été ajouté.",true); }
   if(!n||F.Statut==="Annulé"){ if(it) it.fields=Object.assign({},vu,{Statut:"Annulé"}); throw refus("Cette mission vient d'être annulée au Planning. Rien n'est enregistré.",true); }
   if(papCh) f.Remarques=[String(F.Remarques||"").replace(/\s*·?\s*Papiers : [^·]+/,"").trim(),"Papiers : "+pap].filter(Boolean).join(" · "); else delete f.Remarques;
   if(pareil("Quand",f.Quand,vu.Quand)) delete f.DateAConfirmer;   /* pas touché ici : « à confirmer » reste comme au Planning */
   Object.keys(f).forEach(function(c){ if(/^(Remarques|SaisiPar|Source|DateAConfirmer)$/.test(c)||pareil(c,F[c],vu[c])||pareil(c,F[c],f[c])) return; if(pareil(c,f[c],vu[c])){ delete f[c]; if(c==="Quand") delete f.DateAConfirmer; } else deux.push(c); });
   it.fields=Object.assign({},vu,F); if(deux.length) throw refus("Le Planning vient de changer : "+enMots(F)+". Vérifiez, puis enregistrez de nouveau si besoin."); }
 async function planifier(el,o,l){ var com=await communes(o), T=l?typeDe(l.type):null, q=l&&l.quand, pap0=((/Papiers : ([^·]+)/.exec(l&&l.rem||"")||[])[1]||"").trim();
   var ov=document.createElement("div"); ov.className="pfgAp";
   ov.innerHTML='<div class="bx" role="dialog" aria-label="Planifier l\'urne"><h3>⚱️ '+(l?"Modifier":"Planifier")+' l\'urne de '+esc(o.nom)+'</h3>'+(o.demo?'<div class="t">Exemple inventé : rien ne sera enregistré.</div>':'')
    +'<label>Où va l\'urne ?</label><div class="ty">'+TYPES.map(function(x){ return '<button type="button" data-t="'+esc(x.t)+'" class="'+(T&&T.t===x.t?"on":"")+'"><i>'+x.e+'</i><b>'+esc(x.nom)+'</b><small>'+esc(x.sous)+'</small></button>'; }).join("")+'</div>'
    +'<div class="g3"><div><label for="pfgJ">Jour</label><input type="date" id="pfgJ" value="'+(q?ymd(q):"")+'"></div><div><label for="pfgH">Heure</label><input type="time" id="pfgH" value="'+(q&&hm(q)!=="00:00"?hm(q):"")+'"></div>'
    +'<div><label for="pfgA">Papiers</label><select id="pfgA" aria-label="Qui s\'occupe des papiers ?"><option value="">Qui ?</option>'+PAPIERS().map(function(n){ return '<option'+(pap0===n?" selected":"")+'>'+esc(n)+'</option>'; }).join("")+'</select></div></div>'
    +'<label for="pfgC">Cimetière de</label><input id="pfgC" list="pfgCL" autocomplete="off" placeholder="Tapez les premières lettres : Beh…" value="'+esc(l?l.lieu:"")+'"><datalist id="pfgCL">'+com.concat(window.PFCIM?PFCIM.liste.filter(function(c){ return com.indexOf(c)<0; }):[]).map(function(c){ return '<option value="'+esc(c)+'">'+esc(cimDe(c))+'</option>'; }).join("")+'</datalist>'
    +'<label for="pfgE">Emplacement ou case (facultatif)</label><input id="pfgE" placeholder="ex. Case 12, allée B" value="'+esc(l?l.empl:"")+'">'
    +'<div class="ac"><button type="button" data-x="non">Annuler</button><button type="button" class="ok" data-x="oui">Enregistrer au Planning</button></div></div>';
   document.body.appendChild(ov); var choix=T?T.t:"";
   ov.addEventListener("click",async function(e){ var tb=e.target.closest("[data-t]"); if(tb){ choix=tb.dataset.t; ov.querySelectorAll("[data-t]").forEach(function(x){ x.classList.toggle("on",x===tb); }); return; }
     var b=e.target.closest("[data-x]"); if(!b) return; if(b.dataset.x==="non"){ ov.remove(); return; }
     var j=ov.querySelector("#pfgJ").value, h=ov.querySelector("#pfgH").value||"00:00", c=ov.querySelector("#pfgC").value.trim().replace(/^cimeti[èe]re\s+(communal\s+)?(de\s+|d'\s*)?/i,"");
     var pap=ov.querySelector("#pfgA").value;
     var m=[]; if(!choix) m.push("où va l'urne"); if(!j) m.push("le jour"); if(choix!=="Dispersion"&&!c) m.push("le cimetière"); if(!pap) m.push("qui s'occupe des papiers"); if(m.length){ alert("Il manque : "+m.join(", ")+"."); return; }
     var cc=com.find(function(x){ return norm(x)===norm(c); }); if(cc) c=cc; else if(c&&window.PFCIM) c=PFCIM.commune(c);
     var rem=[String(l&&l.rem||"").replace(/\s*·?\s*Papiers : [^·]+/,"").trim(),"Papiers : "+pap].filter(Boolean).join(" · ");
     var f={Title:o.nom,TypeInter:choix,Quand:new Date(j+"T"+h).toISOString(),DateAConfirmer:!ov.querySelector("#pfgH").value,Lieu:c,Emplacement:ov.querySelector("#pfgE").value.trim(),Remarques:rem,Statut:l&&l.statut==="Fait"?"Fait":"Prévu",SaisiPar:qui()||"Page du dossier",Source:"Planning"};
     b.disabled=true; b.textContent="Enregistrement…";
     try{ if(o.demo){ if(l){ var it=o.plan.find(function(x){ return String(x.id)===String(l.id); }); Object.assign(it.fields||it,f); } else o.plan.push({id:"d"+Date.now(),fields:f}); }
       else{ var t=await o.token(["Sites.ReadWrite.All"],true); await frais(o,l,f,t,pap!==pap0,pap); var u=GR+"sites/"+SITE+"/lists/Planning/items"+(l?"/"+l.id+"/fields":"");
         var r=await fetch(u,{method:l?"PATCH":"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(l?f:{fields:f})}); if(!r.ok) throw new Error("planning "+r.status);
         var jr=await r.json(); if(l){ var it2=o.plan.find(function(x){ return String(x.id)===String(l.id); }); if(it2) it2.fields=Object.assign(it2.fields||{},f); } else o.plan.push({id:jr.id,fields:Object.assign({id:jr.id},f)});
         /* 📅 aussi dans le calendrier Outlook de contact@ (lib/agenda.js) : jamais bloquant, la ligne est relue avant */
         if(window.PFAGENDA){ var idA=l?l.id:jr.id, itA=o.plan.find(function(x){ return String(x.id)===String(idA); }); PFAGENDA.synchroniser({id:idA,fields:itA&&itA.fields},o.token,{demo:o.demo}); } }
       ov.remove(); await monter(el,o); if(o.onPlan) o.onPlan(); }
     catch(x){ b.disabled=false; b.textContent="Enregistrer au Planning"; console.warn("urne",x); if(x&&x.neuf){ ov.remove(); await monter(el,o); if(o.onPlan) o.onPlan(true); } alert(x&&x.dit||"Pas enregistré au Planning : "+(window.PFLU?PFLU.dire(x):"réessayez")+"."); } }); }

 window.PFGESTES={liens:liens,monter:monter,apresBon:apresBon,carte:function(el,c){ return monter(el,{nom:c.nom,dossierId:c.dossierId,plan:c.plan||c.planning,token:c.token,demo:c.demo,test:c.test,onPlan:c.onPlan}); },marquer:function(o,ligne,g,preuve){ return marquer(o,ligne,g,true,preuve); },URN:URN};
})();
