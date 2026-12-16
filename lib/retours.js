/* 16/12/2026 (Nathan : « on n'a pas de retour de ce qui a été fait par les équipes » ; scellés : on ne sait pas
   quand ils ont été demandés ni posés). Les porteurs travaillent sur PAPIER : une « fiche retour » par mission,
   cochée sur place, rapportée dans la bannette du bureau ; au bureau, on la reporte en 1 écran (même ordre que le papier)
   → une ligne au « Journal dossiers » (Etape « RETOUR »), visible sur la page du défunt.
   Ce fichier sert à 3 pages : retour/ (reporter, imprimer), fiche-mission.html (la fiche retour sort avec la fiche),
   afaire/ (carte « Retour de mission à reporter »).
   - Une mission = les lignes du Planning d'un même défunt, le même jour (mise en bière + cérémonie = 1 fiche retour).
   - Les questions dépendent de la mission (mise en bière, cérémonie, crémation, inhumation, urne, transfert).
   - Scellés (CGCT L. 2213-14 et R. 2213-45, en vigueur au 16/12/2026) : OBLIGATOIRES dès qu'il y a crémation (fonctionnaire
     de police, ou agent de police municipale / garde champêtre) ; transport hors de la commune de décès ou de dépôt :
     l'opérateur ferme devant un membre de la famille, à défaut le fonctionnaire. Inhumation sur place : pas de scellés.
   - Aucun nom de famille ni de défunt dans ce fichier : exemples inventés seulement (règle RGPD du dépôt public).
   - Rien d'imposé : chaque question peut rester vide ; « pas posés » pour une crémation est signalé, jamais bloqué. */
(function(){
 "use strict";
 if(window.PFRETOUR) return;
 var SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:", G="https://graph.microsoft.com/v1.0/sites/"+SITE+"/lists/";
 var L_JOU=encodeURIComponent("Journal dossiers");
 var DEBUT="2026-12-16";            // jour de mise en route : rien n'est réclamé avant (pas de cartes pour les vieilles missions)
 var esc=function(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var S=function(v){ return String(v==null?"":v).trim(); };
 var norm=function(s){ return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
 var sansTest=function(s){ return String(s||"").replace(/^\s*(⚠️\s*)?SUPPRIMER\s*-?\s*TEST\s*[–-]?\s*/i,"").trim(); };
 var cle=function(s){ return norm(sansTest(s)).split(" ").filter(Boolean).sort().join(" "); };
 var pad=function(n){ return ("0"+n).slice(-2); };
 var ymd=function(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); };
 var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 var jourTxt=function(s){ var d=new Date(s+"T12:00:00"); return JOURS[d.getDay()]+" "+d.getDate()+" "+MOIS[d.getMonth()]; };
 var hTxt=function(d){ return d.getHours()+" h"+(d.getMinutes()?" "+pad(d.getMinutes()):""); };
 /* « DURAND Paul » ou « Paul DURAND » → « Paul DURAND » (le NOM en capitales passe à la fin) */
 function prenomNom(n){ n=S(n).replace(/\s+/g," "); var m=n.split(" "), maj=function(w){ return w.length>1&&w===w.toUpperCase()&&/[A-ZÀ-Ý]/.test(w); };
   if(m.length>1&&maj(m[0])&&!maj(m[m.length-1])){ var i=0; while(i<m.length&&maj(m[i])) i++; return m.slice(i).concat(m.slice(0,i)).join(" "); } return n; }

 /* ---------- les sortes de mission (type de la ligne du Planning → section de la fiche) ---------- */
 var SEC={"Mise en bière":"meb","Cérémonie":"cer","Convoi":"cer","Crémation":"cre","Inhumation":"inh","Inhumation d'urne":"urn","Columbarium":"urn","Dispersion":"urn","Scellement sur monument":"urn","Transfert":"tra","Sortie de corps":"tra"};
 var ORDRE=["tra","meb","cer","cre","inh","urn"];
 var TITRE={tra:"Transfert",meb:"Mise en bière",cer:"Cérémonie",cre:"Crémation",inh:"Inhumation",urn:"Urne"};
 var estSarre=function(l){ return l.type==="Crémation"&&/sarre|saar/i.test(l.lieu||""); };

 /* ---------- les questions : UNE description pour le papier et pour l'écran (même ordre) ----------
    id, sec (section), lab (libellé au-dessus), ch (choix), alerte (choix qui doit faire réagir le bureau), heure, par, txt */
 function questions(m){
   var cr=!!m.cremation, Q=[];
   /* 16/12 9 h 50 (Nathan : « des fiches simples et faciles à compléter, visuellement cool ») : questions courtes, un repère, 2 à 4 grosses cases */
   /* 16/12 9 h 50 (Nathan) : « c'est surtout un retour pour les mises en bière », rien de lourd à lire → mise en bière seulement */
   Q.push({id:"famMeb",sec:"meb",ico:"👪",lab:"Famille présente ?",ch:["Oui","Non"]});
   Q.push({id:"habits",sec:"meb",ico:"👔",lab:"Habits mis ?",ch:["Oui","Pas fournis"]});
   Q.push({id:"bijoux",sec:"meb",ico:"💍",lab:"Bijoux",ch:["Aucun","Sur le défunt","Rendus famille","Au bureau"]});
   Q.push({id:"scel",sec:"meb",ico:"🔒",lab:"Scellés posés ?",heure:true,
     ch:cr?["Oui","NON"]:["Oui","Pas besoin","NON"],alerte:["NON"],
     par:cr?["Police","Mairie"]:["Police","Mairie","Famille"],
     aide:cr?"Crémation : scellés OBLIGATOIRES, devant la police ou la mairie. Pas posés = appelle le bureau tout de suite."
            :"Crémation : toujours la police. Transport hors commune : devant la famille, sinon la police."});
   Q.push({id:"ok",sec:"",ico:"👍",lab:"Tout bien passé ?",ch:["Oui","Non"],alerte:["Non"]});
   Q.push({id:"rappel",sec:"",ico:"📞",lab:"Famille à rappeler ?",ch:["Non","Oui"],alerte:["Oui"]});
   Q.push({id:"note",sec:"",ico:"✏️",lab:"Un souci ? Écris-le ici",txt:true});
   return Q; }

 /* ---------- une mission à partir des lignes du Planning (même défunt, même jour) ---------- */
 function mission(nom,jour,lignes,o){ o=o||{};
   var secs=[], types=[], por=[], lieux=[], premier=null, sarre=false;
   lignes.forEach(function(l){ var s=SEC[l.type]; if(s&&secs.indexOf(s)<0) secs.push(s); if(types.indexOf(l.type)<0) types.push(l.type);
     (l.por||[]).concat(l.acc?[l.acc]:[]).forEach(function(p){ if(p&&por.indexOf(p)<0) por.push(p); });
     if(l.lieu&&lieux.indexOf(l.lieu)<0) lieux.push(l.lieu); if(l.start&&(!premier||l.start<premier)) premier=l.start; if(estSarre(l)) sarre=true; });
   secs.sort(function(a,b){ return ORDRE.indexOf(a)-ORDRE.indexOf(b); });
   var cr=secs.indexOf("cre")>=0||!!o.cremation;
   return {k:cle(nom)+"|"+jour,nom:prenomNom(sansTest(nom)),brut:nom,jour:jour,secs:secs,types:types,por:por,lieux:lieux,heure:premier?hTxt(premier):"",
     cremation:cr,sarre:sarre,ids:lignes.map(function(l){ return l.id; }),
     titre:secs.map(function(s){ return s==="cre"&&sarre?"Crémation (Sarrebruck)":TITRE[s]; }).join(" + ")||types.join(" + ")}; }
 /* lignes = [{id,title,type,start(Date),lieu,por[],acc,statut}] (forme de planning/) → missions triées par jour */
 function grouper(lignes,o){ o=o||{}; var par={}, cre=o.cremation||{};
   lignes.forEach(function(l){ if(!l.start||!SEC[l.type]||/annul/i.test(l.statut||"")) return; var j=ymd(l.start), k=cle(l.title)+"|"+j;
     (par[k]=par[k]||{nom:l.title,jour:j,L:[]}).L.push(l); });
   lignes.forEach(function(l){ if(l.type==="Crémation"&&!/annul/i.test(l.statut||"")) cre[cle(l.title)]=true; });
   return Object.keys(par).map(function(k){ var g=par[k]; return mission(g.nom,g.jour,g.L,{cremation:cre[cle(g.nom)]}); })
     .filter(function(m){ return m.secs.indexOf("meb")>=0; })
     .map(function(m){ m.titre="Mise en bière"; return m; })
     .sort(function(a,b){ return a.jour<b.jour?-1:a.jour>b.jour?1:a.nom.localeCompare(b.nom); }); }

 /* ---------- résumé écrit au Journal ---------- */
 function resume(m,R){ var Q=questions(m), out=[], alerte=false, T=TITRE;
   Q.forEach(function(q){ var v=R[q.id]; if(q.id==="note"){ if(S(v)) out.push("Remarque : "+S(v)); return; }
     if(q.id==="scel"&&v){ out.push("Scellés : "+(v==="Oui"?"posés"+(R.scelH?" à "+R.scelH:"")+(R.scelPar?" par "+R.scelPar.toLowerCase():"")+(R.scelNom?" ("+S(R.scelNom)+")":""):v==="NON"?"PAS posés":v.toLowerCase())); }
     else if(v) out.push((q.sec?T[q.sec]+" · ":"")+q.lab.replace(/ \?$/,"")+" : "+v);
     if(v&&q.alerte&&q.alerte.indexOf(v)>=0) alerte=true; });
   if(m.cremation&&m.secs.indexOf("meb")>=0&&R.scel!=="Oui") alerte=true;    // crémation sans scellés notés : on le dit
   var sc=R.scel==="Oui"?"scellés posés"+(R.scelH?" à "+R.scelH:"")+(R.scelPar?" ("+R.scelPar.toLowerCase()+")":""):R.scel==="NON"?"scellés PAS posés":"";
   var lib=(alerte?"⚠️ ":"")+"Retour de mission : "+m.titre+(sc?" · "+sc:"")+(R.rappel==="Oui"?" · famille à rappeler":"");
   return {libelle:lib.slice(0,250),motif:(m.jour+" · "+out.join(" · ")).slice(0,3000),alerte:alerte}; }

 /* ---------- la fiche papier (A4 portrait, noir et blanc, grosses cases) ----------
    m = mission (ou null = fiche vierge, toutes les questions) ; o.cases : cases cliquables à l'écran (classe cb de fiche-mission) */
 var CSS='.rmP{width:595.3pt;height:841.9pt;background:#fff;color:#000;margin:16px auto;padding:20pt 24pt 14pt;box-shadow:0 2px 8px rgba(0,0,0,.15);overflow:hidden;font-family:Arial,Helvetica,sans-serif;box-sizing:border-box;display:flex;flex-direction:column}'
  +'.rmP *{box-sizing:border-box}.rmE{filter:grayscale(1);font-family:"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif}'
  +'.rmT{display:flex;justify-content:space-between;align-items:center;border:2.5pt solid #000;border-radius:14pt;padding:8pt 14pt}'
  +'.rmT h1{margin:0;font-size:24pt;line-height:1.05}.rmT .n{font-size:20pt;font-weight:700;margin-top:3pt}.rmT .d{font-size:12.5pt;margin-top:2pt}'
  +'.rmT .r{text-align:right;font-size:10.5pt;line-height:1.35}.rmT .r b{display:block;font-size:13pt}'
  +'.rmS{margin:12pt 2pt 7pt;font-size:12pt;font-weight:700;letter-spacing:1pt;text-transform:uppercase;display:flex;align-items:center;gap:6pt}.rmS:after{content:"";flex:1;border-top:1.2pt solid #000}'
  +'.rmG{display:grid;grid-template-columns:1fr 1fr;gap:9pt}'
  +'.rmK2{border:1.5pt solid #000;border-radius:12pt;padding:10pt 12pt 11pt;break-inside:avoid}.rmK2.full{grid-column:1/3}'
  +'.rmK2 .q{display:flex;align-items:center;gap:8pt;font-size:16pt;font-weight:700;margin-bottom:5pt}.rmK2 .q .rmE{font-size:22pt;line-height:1}'
  +'.rmC{display:flex;flex-wrap:wrap;gap:6pt 16pt;font-size:15pt;font-weight:700}.rmC i{font-style:normal;white-space:nowrap;display:inline-flex;align-items:center}'
  +'.rmB{display:inline-block;width:23pt;height:23pt;border:2pt solid #000;border-radius:5pt;margin-right:5pt;text-align:center;line-height:16pt;font-size:15pt;cursor:pointer;flex:none}'
  +'.rmL{display:inline-block;border-bottom:1.2pt solid #000;width:34pt;height:16pt;margin:0 3pt}.rmL.w{width:auto;flex:1;min-width:120pt}'
  +'.rmA{font-size:11pt;margin-top:4pt}.rmN{flex:1 1 0;display:flex;flex-direction:column;border:1.5pt solid #000;border-radius:12pt;padding:8pt 12pt;margin-top:9pt;min-height:70pt;overflow:hidden}'
  +'.rmN .ln{border-bottom:1pt dotted #000;flex:1;min-height:16pt;max-height:28pt}'
  +'.rmF{display:flex;align-items:flex-end;gap:16pt;margin-top:7pt;font-size:13pt;font-weight:700}.rmF div{flex:1;display:flex;align-items:flex-end;white-space:nowrap}'
  +'.rmX{margin-top:5pt;font-size:8.5pt;color:#000;text-align:right}'
  +'@media print{.rmP{margin:0;box-shadow:none;break-after:page}}';
 function style(){ if(document.getElementById("rmCss")) return; var s=document.createElement("style"); s.id="rmCss"; s.textContent=CSS; document.head.appendChild(s); }
 function vierge(){ return {nom:"",jour:"",secs:["meb"],titre:"Mise en bière",por:[],lieux:[],heure:"",cremation:false,vierge:true}; }
 var ICO={tra:"🚐",meb:"⚰️",cer:"⛪",cre:"🔥",inh:"🪦",urn:"⚱️"};
 function papier(m,o){ o=o||{}; style(); m=m||vierge();
   var B='<span class="rmB'+(o.cases?' rmK':'')+'"'+(o.cases?' title="Cliquer pour cocher"':'')+'></span>';
   if(o.cases&&!papier.k){ papier.k=1; document.addEventListener("click",function(e){ var c=e.target.closest&&e.target.closest(".rmK"); if(c) c.textContent=c.textContent?"":"✕"; }); }
   var E=function(x){ return '<span class="rmE">'+x+'</span>'; };
   var Q=questions(m), note=Q[Q.length-1], corps=Q.slice(0,-1);
   var cx=function(q){ var full=q.heure||q.ch.length>3||q.ch.join("").length>34;
     return '<div class="rmK2'+(full?' full':'')+'"><div class="q">'+E(q.ico)+esc(q.lab)+'</div><div class="rmC">'+q.ch.map(function(c){ return '<i>'+B+esc(c)+'</i>'; }).join("")
       +(q.heure?'<i style="margin-left:8pt">à<span class="rmL"></span>h<span class="rmL" style="width:24pt"></span></i>':'')+'</div>'
       +(q.heure?'<div class="rmC" style="margin-top:5pt"><i>par :</i>'+q.par.map(function(c){ return '<i>'+B+esc(c)+'</i>'; }).join("")+'<i style="flex:1;font-weight:400">nom :<span class="rmL w"></span></i></div>'+(q.aide?'<div class="rmA">'+esc(q.aide)+'</div>':''):'')+'</div>'; };
   var secs=[], cur=null;
   corps.forEach(function(q){ var k=q.sec||"fin"; if(!cur||cur.s!==k){ cur={s:k,q:[]}; secs.push(cur); } cur.q.push(q); });
   var mis="Mise en bière"+(m.lieux&&m.lieux[0]?" · "+esc(m.lieux[0]):"");
   return '<div class="rmP'+(m.vierge?' rmV':'')+'">'
     +'<div class="rmT"><div style="flex:1;min-width:0"><h1>Retour de mise en bière</h1><div class="n">'+(m.nom?esc(m.nom):'<span class="rmL w" style="width:250pt;display:inline-block"></span>')+'</div>'
       +'<div class="d">'+mis+'</div>'
       +'<div class="d">'+(m.jour||m.jourTxt?esc(m.jour?jourTxt(m.jour):m.jourTxt)+(m.heure?" · "+esc(m.heure):""):"Le : ____ / ____")+(m.por.length?" · "+esc(m.por.join(", ")):"")+'</div></div>'
       +'<div class="r"><b>Coche ✕</b>Rends la fiche<br>au bureau<br>le jour même</div></div>'
     +secs.map(function(s){ return (s.s==="fin"?'<div class="rmS">Pour finir</div>':'<div style="height:12pt"></div>')+'<div class="rmG">'+s.q.map(cx).join("")+'</div>'; }).join("")
     +'<div class="rmN"><div class="q" style="display:flex;gap:7pt;align-items:center;font-size:13.5pt;font-weight:700">'+E(note.ico)+esc(note.lab)+'</div><div class="ln"></div><div class="ln"></div><div class="ln"></div></div>'
     +'<div class="rmF"><div>Rempli par :<span class="rmL w"></span></div><div style="flex:.55">Fini à :<span class="rmL w"></span></div></div>'
     +'<div class="rmX">Pompes Funèbres BURKHARD · bureau : reporté le ____ / ____</div></div>'; }

 /* ---------- feuille du tableau (A4 paysage) : les missions de la semaine, une case « retour rendu » ---------- */
 function feuille(M,titre){ style();
   var rows=M.slice(0,18), B='<span class="rmB"></span>';
   while(rows.length<12) rows.push(null);
   return '<div class="rmP" style="width:841.9pt;height:595.3pt;page:land;padding:22pt 28pt">'
    +'<div class="rmH"><h1 style="font-size:22pt">RETOURS DE MISE EN BIÈRE · '+esc(titre||"")+'</h1><small>Une ligne = une mise en bière.<br>Cocher quand la fiche est rendue au bureau.</small></div>'
    +'<table style="width:100%;border-collapse:collapse;margin-top:8pt;font-size:12pt;table-layout:fixed"><colgroup><col style="width:15%"><col style="width:22%"><col style="width:23%"><col style="width:20%"><col style="width:10%"><col style="width:10%"></colgroup>'
    +'<tr>'+["Jour","Défunt","Mission","Équipe","Fiche rendue","Reportée"].map(function(t){ return '<th style="border:1pt solid #000;padding:3pt;font-size:9.5pt;text-transform:uppercase;text-align:left">'+t+'</th>'; }).join("")+'</tr>'
    +rows.map(function(m){ var td=function(x){ return '<td style="border:1pt solid #000;padding:3pt 5pt;height:28pt;white-space:nowrap;overflow:hidden">'+x+'</td>'; };
       return '<tr>'+(m?td(esc(jourTxt(m.jour).replace(/ [a-zé]+$/,"")))+td('<b>'+esc(m.nom)+'</b>')+td(esc(m.titre))+td(esc(m.por.join(", "))):td("")+td("")+td("")+td(""))
         +td('<div style="text-align:center">'+B+'</div>')+td('<div style="text-align:center">'+B+'</div>')+'</tr>'; }).join("")
    +'</table></div>'; }

 /* ---------- lecture : Planning + Journal (retours notés, demandes de scellés) + Info de dossier (crémation ?) ----------
    o = {jeton(scopes) → jeton, test, demo, de, a (YYYY-MM-DD)} → {missions:[…], err:[…]} ; chaque mission porte
    m.retour (ligne du Journal ou null) et m.demScel (date de la demande de scellés à la mairie, si un mail est parti) */
 async function tout(u,t,h){ var out=[]; while(u){ var hd={Authorization:"Bearer "+t}; if(h) for(var k in h) hd[k]=h[k];
   var r=await fetch(u,{headers:hd,cache:"no-store"}); if(!r.ok) throw new Error(r.status+" "+(await r.text()).slice(0,120)); var j=await r.json(); out.push.apply(out,j.value||[]); u=j["@odata.nextLink"]; } return out; }
 var noms=function(s){ return String(s==null?"":s).split(/[;,]/).map(function(x){ return x.trim(); }).filter(Boolean); };
 function ligneP(it){ var f=it.fields||{}, q=f.Quand?new Date(f.Quand):null, ty=f.TypeInter==="Autre"&&/^Transfert/i.test(f.Remarques||"")?"Transfert":(f.TypeInter||"Autre");
   return {id:+it.id,title:S(f.Title),type:ty,start:q&&!isNaN(q)?q:null,lieu:f.Lieu||"",por:noms(f.PorteursNoms),acc:S(f.Accompagnant),statut:f.Statut||"Prévu",conf:!!f.DateAConfirmer}; }
 function lier(M,jou){ var R={}, D={};
   jou.forEach(function(f){ f=f.fields||f; var k=cle(f.Title);
     if(f.Etape==="RETOUR"){ var j=S(f.Motif).slice(0,10); R[k+"|"+j]=f; }
     else if(/scell/i.test(f.Libelle||"")&&/demande/i.test(f.Libelle||"")&&f.Quand){ if(!D[k]||f.Quand>D[k]) D[k]=f.Quand; } });
   M.forEach(function(m){ m.retour=R[m.k]||null; m.demScel=D[cle(m.nom)]||null; }); return M; }
 async function lire(o){ o=o||{}; var err=[];
   if(o.demo) return {missions:lier(grouper(exemples()),exJournal()),err:err};
   var t=await o.jeton(["Sites.Read.All"]);
   var garde=function(n){ return o.test?/SUPPRIMER/i.test(n):!/SUPPRIMER/i.test(n); };
   var r=await Promise.all([
     tout(G+"Planning/items?$expand=fields&$top=999",t),
     tout(G+L_JOU+"/items?$expand=fields($select=Title,Etape,Libelle,Motif,Etat,Par,Quand)&$top=999",t).catch(function(){ err.push("journal"); return []; }),
     tout(G+"InfoDossier/items?$expand=fields($select=Title,Obseques)&$top=999",t).catch(function(){ return []; })]);
   var cre={}; r[2].forEach(function(it){ var f=it.fields||{}; if(/cr[ée]m/i.test(f.Obseques||"")) cre[cle(f.Title)]=true; });
   var L=r[0].map(ligneP).filter(function(l){ return l.title&&garde(l.title); });
   var M=grouper(L,{cremation:cre}).filter(function(m){ return (!o.de||m.jour>=o.de)&&(!o.a||m.jour<=o.a); });
   return {missions:lier(M,r[1].filter(function(it){ var f=it.fields||{}; return garde(S(f.Title)); })),err:err}; }

 /* ---------- écriture : une ligne au Journal ---------- */
 async function ecrire(m,R,o){ o=o||{}; var x=resume(m,R);
   var f={Title:(o.test&&!/SUPPRIMER/i.test(m.brut||m.nom)?"SUPPRIMER TEST ":"")+(m.nom),DossierID:0,Etape:"RETOUR",Libelle:x.libelle,Motif:x.motif,Etat:"Fait",
     Par:S(o.qui)+(R.par?" (fiche : "+S(R.par)+")":""),Quand:new Date().toISOString(),Origine:"Appli"};
   if(o.demo){ m.retour=f; return {ok:true,demo:true,f:f}; }
   var t=await o.jeton(["Sites.ReadWrite.All"]);
   var r=await fetch(G+L_JOU+"/items",{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({fields:f})});
   if(!r.ok) throw new Error(r.status+" "+(await r.text()).slice(0,160));
   m.retour=f; return {ok:true,f:f}; }

 /* missions passées (jour < aujourd'hui, depuis la mise en route) sans retour noté : pour « À faire » */
 function manquants(M,demo){ var auj=ymd(new Date()); return (M||[]).filter(function(m){ return !m.retour&&m.jour<auj&&(demo||m.jour>=DEBUT); }); }

 /* ---------- exemples inventés (jamais un vrai nom) ---------- */
 function j(n,h,mi){ var d=new Date(); d.setDate(d.getDate()+n); d.setHours(h,mi||0,0,0); return d; }
 function exemples(){ var i=900;
   var mk=function(nom,type,d,lieu,por,acc){ return {id:i++,title:nom,type:type,start:d,lieu:lieu,por:por||[],acc:acc||"",statut:"Prévu"}; };
   return [mk("Rose DÉMO","Mise en bière",j(-2,9),"Chambre funéraire de Behren",["Luc","Camille"]),mk("Rose DÉMO","Cérémonie",j(-2,10,30),"Église de Behren",["Luc","Camille","Sam","Noé"]),
     mk("Rose DÉMO","Crémation",j(-2,14),"Crématorium de Sarrebruck",[],"Paul"),
     mk("Jean EXEMPLE","Mise en bière",j(-1,8,30),"Hôpital de Forbach",["Luc","Sam"]),mk("Jean EXEMPLE","Inhumation",j(-1,14,30),"Cimetière de Behren",["Luc","Sam","Noé","Camille"]),
     mk("Marc ESSAI","Inhumation d'urne",j(-1,11),"Cimetière de Stiring",["Noé"]),
     mk("Lucie SPÉCIMEN","Transfert",j(0,7,30),"Domicile · Forbach",["Camille","Sam"]),
     mk("Anne MODÈLE","Mise en bière",j(1,9),"Chambre funéraire de Behren",["Luc","Noé"]),mk("Anne MODÈLE","Cérémonie",j(1,10),"Salle de cérémonie · Forbach",["Luc","Noé","Sam","Camille"]),mk("Anne MODÈLE","Crémation",j(1,14),"Crématorium de Saint-Avold",["Luc","Noé"])]; }
 function exJournal(){ var d=j(-3,16); return [{Title:"Rose DÉMO",Etape:"E12",Libelle:"Demande à la mairie : scellés avant crémation",Quand:d.toISOString()},
   {Title:"Marc ESSAI",Etape:"RETOUR",Libelle:"Retour de mission : urne · famille présente",Motif:ymd(j(-1,11))+" · Urne : Déposée · Famille présente : Oui",Etat:"Fait",Par:"Denis",Quand:j(-1,17).toISOString()}]; }

 window.PFRETOUR={questions:questions,grouper:grouper,mission:mission,resume:resume,papier:papier,feuille:feuille,vierge:vierge,lire:lire,ecrire:ecrire,manquants:manquants,
   jourTxt:jourTxt,ymd:ymd,cle:cle,prenomNom:prenomNom,TITRE:TITRE,DEBUT:DEBUT,exemples:exemples};
})();
