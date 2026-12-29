/* 22/12/2026 (l'agence, carte « Les deux, l'un après l'autre ») : ⚱️ l'urne s'inscrit toute seule au tableau des urnes.
   Le lendemain d'une crémation du Planning, à la première ouverture de l'accueil (n'importe quel poste connecté), une ligne est ajoutée :
     Défunt · « Crémation faite » · Urne reçue le = jour de la crémation (comme commander.html : c'est de là que part l'année)
     · « 🔥 Crématorium » · quel crématorium. Le reste se choisit avec la famille.
   PAS inscrite si : elle est déjà au tableau, déjà clôturée ou archivée depuis la crémation, ou déjà prévue au Planning (inhumation d'urne…).
   Même personne = même NOM et même premier prénom, dans n'importe quel ordre, avec ou sans « née ».
   Jamais deux fois, même si Behren et Forbach ouvrent l'accueil ensemble : on réserve d'abord au Journal (motif « urne=inscrite;crem=AAAA-MM-JJ »),
   on relit, la première réservation gagne, l'autre s'annule. Une fois écrite, la réservation porte « ok=1 » : une ligne que l'équipe
   efface ensuite ne revient pas. Une réservation restée sans suite (poste fermé au mauvais moment) est reprise après 10 minutes.
   Excel fermé à l'écriture : la réservation est annulée, on réessaie à la prochaine ouverture.
   Seulement les crémations depuis le 01/12/2026. ?demo : rien n'est lu ni écrit. ?test : seulement les défunts « SUPPRIMER … ».
   PFURNEAUTO.calculer({plan, jou, tableau, archives, maintenant, test}) → [{nom, creme (Date), crema}] (simple calcul, testable)
   PFURNEAUTO.inscrire({jeton, demo, test, qui}) → nombre d'urnes inscrites */
(function(){
 "use strict";
 if(window.PFURNEAUTO) return;
 var G="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/", JOU=G+encodeURIComponent("Journal dossiers")+"/items";
 var WB="https://graph.microsoft.com/v1.0/me/drive/items/01JXB5GZ63GBHOM3ZYNJGI26FKQ2CFPJ6H/workbook/tables/";
 var DEBUT=new Date(2026,11,1), REPRISE=10*6e4, URN=/^(Inhumation d'urne|Columbarium|Scellement sur monument|Dispersion)$/, J0=Date.UTC(1899,11,30), encours=null;
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var z=function(n){ return String(n).padStart(2,"0"); }, iso=function(d){ return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()); };
 var serie=function(d){ return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-J0)/864e5); };
 var motif=function(m,k){ var r=S(m).split(";").map(function(x){ return x.split("="); }).find(function(x){ return S(x[0])===k; }); return r?S(r.slice(1).join("=")):""; };
 var col=function(h,p){ return h.map(function(x){ return S(x).toLowerCase(); }).findIndex(function(x){ return x.indexOf(p)===0; }); };
 /* la même crémation, même si la date a bougé ; à plus de 90 jours, c'est une autre personne au même nom */
 var proche=function(c,j){ var d=new Date(c+"T00:00"); return isNaN(d)||Math.abs(d-j)<90*864e5; };
 var estTest=function(n){ return /SUPPRIMER/i.test(n); };
 function memes(a,b){ var x=PFAPPELS.couper(a), y=PFAPPELS.couper(b); return x.n.length>0&&x.n.slice().sort().join(" ")===y.n.slice().sort().join(" ")&&(x.p[0]||"")===(y.p[0]||""); }

 /* ---------- le calcul ---------- */
 function calculer(a){ var now=a.maintenant||new Date(), auj=new Date(now.getFullYear(),now.getMonth(),now.getDate()), out=[];
  var P=(a.plan||[]).filter(function(f){ return f.Statut!=="Annulé"&&S(f.Title)&&estTest(S(f.Title))===!!a.test; });
  var v=a.tableau||[], h=v[0]||[], iD=col(h,"défunt"), iK=col(h,"clôturé le"), w=a.archives||[], hw=w[0]||[], aT=col(hw,"type"), aD=col(hw,"défunt"), aK=col(hw,"clôturé le");
  if(iD<0||iK<0||aT<0||aD<0||aK<0) throw new Error("colonnes du tableau des urnes introuvables");
  /* une ligne close avant la crémation est celle d'une autre personne au même nom ; sans date lisible, elle compte */
  var bloque=function(clos,j){ return !S(clos)||typeof clos!=="number"||clos>=serie(j); };
  P.filter(function(f){ return f.TypeInter==="Crémation"; }).map(function(f){ return {f:f,q:new Date(f.Quand)}; }).filter(function(x){ return !isNaN(x.q)&&x.q>=DEBUT; }).sort(function(x,y){ return y.q-x.q; }).forEach(function(x){
   var n=S(x.f.Title), j=new Date(x.q.getFullYear(),x.q.getMonth(),x.q.getDate()), lieu=S(x.f.Lieu), meme=function(t){ return memes(t,n); };
   if(out.some(function(o){ return meme(o.nom); })) return;                                            // deux lignes pour la même crémation : la plus récente compte
   if(j>=auj){ out.push({nom:n,attend:true}); return; }                                                // reportée ou pas encore passée : on attend
   if(P.some(function(f){ return URN.test(S(f.TypeInter))&&meme(f.Title); })) return;
   if(v.slice(1).some(function(r){ return S(r[iD])&&estTest(S(r[iD]))===!!a.test&&meme(r[iD])&&bloque(r[iK],j); })) return;
   if(w.slice(1).some(function(r){ return /urne/i.test(S(r[aT]))&&meme(r[aD])&&bloque(r[aK],j); })) return;
   if((a.jou||[]).some(function(f){ return f.Etat!=="Annulé"&&motif(f.Motif,"urne")==="inscrite"&&meme(f.Title)&&proche(motif(f.Motif,"crem"),j)&&(motif(f.Motif,"ok")||now-Date.parse(f.Quand)<REPRISE); })) return;
   out.push({nom:n,creme:j,crema:/sarrebr/i.test(lieu)?"Sarrebruck":/avold/i.test(lieu)?"Saint-Avold":lieu?"Autre":""}); });
  return out.filter(function(o){ return !o.attend; }); }

 /* ---------- lire et écrire ---------- */
 async function gx(m,u,t,b){ var r=await fetch(u,{method:m,headers:Object.assign({Authorization:"Bearer "+t},b?{"Content-Type":"application/json"}:{}),cache:"no-store",body:b?JSON.stringify(b):undefined});
  if(!r.ok) throw new Error("Microsoft "+r.status); var x=await r.text(); return x?JSON.parse(x):{}; }
 async function tout(u,t){ var L=[]; while(u){ var j=await gx("GET",u,t); (j.value||[]).forEach(function(x){ L.push(Object.assign({},x.fields,{id:+x.id})); }); u=j["@odata.nextLink"]; } return L; }
 var journal=function(t){ return tout(JOU+"?$expand=fields($select=Title,Etat,Motif,Quand)&$top=999",t); };
 var plage=async function(tb,t){ return (await gx("GET",WB+tb+"/range?$select=values",t)).values; };
 async function une(l,o,t,f){   // t = jeton des listes, f = jeton d'Excel
  var crem="urne=inscrite;crem="+iso(l.creme);
  /* 1) réserver, puis relire : la première réservation gagne */
  var moi=await gx("POST",JOU,t,{fields:{Title:l.nom,DossierID:0,Etape:"URNE",Libelle:"Urne inscrite au suivi : au crématorium"+(l.crema&&l.crema!=="Autre"?" de "+l.crema:""),Etat:"Info",Par:o.qui||"",Quand:new Date().toISOString(),Origine:"Appli",Motif:crem}});
  var changer=function(x){ return gx("PATCH",JOU+"/"+moi.id+"/fields",t,x); };
  try{ await new Promise(function(r){ setTimeout(r,o.pause===undefined?1500:o.pause); });
   var J=await journal(t), autre=J.some(function(x){ return x.id<+moi.id&&x.Etat!=="Annulé"&&motif(x.Motif,"urne")==="inscrite"&&memes(x.Title,l.nom)&&(motif(x.Motif,"ok")||Date.now()-Date.parse(x.Quand)<REPRISE); });
   /* 2) relire le tableau juste avant d'écrire */
   var v=await plage("DossiersUrnes",f), h=v[0], iD=col(h,"défunt"), la=v.slice(1).some(function(r){ return S(r[iD])&&memes(r[iD],l.nom)&&!S(r[col(h,"clôturé le")]); });
   if(autre||la){ await changer({Etat:"Annulé"}); return 0; }
   var vals={"défunt":l.nom,"étape":"●○○○  Crémation faite","urne reçue":serie(l.creme),"où est l'urne":"🔥 Crématorium","crématorium":l.crema}, ligne=h.map(function(){ return null; });
   if(l.dest&&col(h,"destination")>=0) vals["destination"]=l.dest;   // 28/12 : déjà dit par la famille (Info de dossier, « Après la crémation »)
   Object.keys(vals).forEach(function(p){ var k=col(h,p); if(k<0) throw new Error("colonne « "+p+" » introuvable"); ligne[k]=vals[p]; });
   await gx("POST",WB+"DossiersUrnes/rows/add",f,{values:[ligne]});   // null = la formule de la colonne se recopie
  }catch(e){ try{ await changer({Etat:"Annulé"}); }catch(x){} throw e; }
  await changer({Motif:crem+";ok=1"}); return 1; }
 async function passer(o){ var t=await o.jeton(["Sites.ReadWrite.All"]), f=await o.jeton(["Files.ReadWrite"]);
  var R=await Promise.all([tout(G+"Planning/items?$expand=fields($select=Title,TypeInter,Quand,Lieu,Statut)&$top=999",t),journal(t),plage("DossiersUrnes",f),plage("DossiersArchives",f)]);
  var L=calculer({plan:R[0],jou:R[1],tableau:R[2],archives:R[3],test:!!o.test}), n=0;
  /* la destination déjà connue : si l'Info de dossier ne se lit pas, l'urne s'inscrit quand même, sans elle */
  if(L.length&&window.PFURNEAP) try{ var I=await tout(G+"InfoDossier/items?$expand=fields($select=Title,Notes)&$top=999",t); L.forEach(function(l){ var m=I.filter(function(f){ return memes(S(f.Title),l.nom); }).sort(function(x,y){ return y.id-x.id; })[0]; if(m) l.dest=PFURNEAP.destination(PFURNEAP.lire(m.Notes).q); }); }catch(e){ console.warn("urne : destination",e); }
  for(var i=0;i<L.length;i++) n+=await une(L[i],o,t,f);
  return n; }
 /* une seule passe à la fois, entre les onglets du poste aussi ; une panne ne montre rien : on réessaie à la prochaine ouverture */
 function inscrire(o){ if(o.demo) return Promise.resolve(0); if(encours) return encours; o=Object.assign({},o);
  var go=function(){ return passer(o).catch(function(e){ console.warn("urne inscrite",e); return 0; }); };
  encours=(navigator.locks&&navigator.locks.request?navigator.locks.request("pfb-urne-inscrite",go):go()).finally(function(){ encours=null; }); return encours; }
 window.PFURNEAUTO={calculer:calculer,inscrire:inscrire};
})();
