/* 21/12/2026 (l'agence : « Supprime tous les récaps… Plus aucun mail de rappel. Tout passe par l'application, et il faut que ce
   soit coché, fait. Les rappels qu'on avait mis pour Microsoft To Do… de chacun »).
   Plus aucun mail ni rappel Outlook / To Do : tout arrive dans le centre de notifications de l'accueil (carte « À faire
   aujourd'hui » sur ordinateur, sous la case du défunt sur téléphone), et chaque ligne se coche.

   Ce fichier ajoute 4 sortes de lignes (même forme que les autres notifications) :
     📌 Rappels de l'équipe   : notés dans l'appli (« ＋ Noter un rappel »), pour une ou plusieurs personnes, un jour donné ou
                                chaque semaine (remplace To Do et les rappels du calendrier). « ✓ Fait » le coche pour TOUS les postes.
                                Rangés dans l'espace de l'agence : liste SharePoint « Cache appli », ligne Titre « rappels »,
                                colonne Json = {"r":[{id,txt,pour:["Alix"],le:"AAAA-MM-JJ",sem:[1,4],def,par,cree,fait:{"AAAA-MM-JJ":{par,le}}}]}.
                                Aucune colonne ni liste créée.
     💶 Acompte               : au coffre et arrivé à J+28 (« à trancher »), ou en banque et pas encore « à noter dans AVA »
                                (22/12/2026 ; liste « Encaissements », lib/encaissements.js) → page Acomptes.
                                Remplace l'alerte par mail et le rendez-vous Outlook J+28.
     📰 BAT à valider         : mail du journal classé « BAT À VALIDER » dans contact@ (le flux de tri le classe déjà).
                                Remplace l'alerte de 15 h 30. « ✓ Fait » retire le classement (comme dans Outlook).
     📬 Sans réponse          : mail classé « SANS RÉPONSE » dans contact@ depuis le 15/12/2026 18 h 24 (page blanche),
                                les 3 plus anciens. Remplace le Point du jour. La ligne part quand on a répondu (le flux retire
                                le classement) ; « ✓ Fait » le retire à la main.
   Qui voit quoi : le profil choisi sur le poste (lib/qui.js, « Qui êtes-vous ? »). Un rappel « pour Alix » ne s'affiche que
   pour cette personne ; un rappel sans personne s'affiche pour tout le monde. Aucun nom écrit en dur : la liste vient de lib/qui.js.
   ?demo : exemples inventés, rien n'est lu ni écrit. ?test : seulement les rappels « SUPPRIMER TEST … », jamais de mail touché.
   Rien n'est lu si le poste n'est pas déjà connecté à contact@ (aucune fenêtre Microsoft sans clic).

   PFRAPPELS.dus(store, profil, jourIso) → rappels à montrer (simple calcul, testable)
   PFRAPPELS.monter({box, plus, demo, test, jeton}) */
(function(){ if(window.PFRAPPELS) return;
 var SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:", G="https://graph.microsoft.com/v1.0/", L=G+"sites/"+SITE+"/lists/";
 var CA=L+encodeURIComponent("Cache appli")+"/items", TITRE="rappels";
 var COUPE="2026-12-15T17:24:00Z";                                   /* page blanche du 15/12/2026 18 h 24 (Paris) */
 /* 21/12/2026 15 h 32 (l'agence : « on repart à zéro… tout ce qui a plus de 24 heures ») : nouvelle page blanche pour « À faire aujourd'hui ».
    Rien n'est supprimé : ce qui date d'avant le 20/12 15 h 30 ne s'affiche plus (rappels en retard d'avant aujourd'hui, acomptes,
    BAT, mails sans réponse). Les rappels du jour et à venir, les obsèques, les familles à prévenir ne bougent pas. */
 var ZERO="2026-12-20T14:30:00Z", ZERO_JOUR="2026-12-21";   /* 20/12/2026 15 h 30 (Paris) = 24 h avant le message de l'agence */
 var LU=false, DERNIER=null;   /* le dernier store lu (pour « déjà fait » de la remise à zéro) */
 var CAT_SR="SANS RÉPONSE", CAT_BAT="BAT À VALIDER";
 var PERS=function(){ return PFEQUIPE.cles().map(function(k){ return [k,PFEQUIPE.nom(k)]; }); };   /* mêmes clés que lib/qui.js */
 var NOM=function(k){ return PFEQUIPE.nom(k); };
 var JC=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."], JL=["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];
 function esc(x){ return String(x==null?"":x).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
 function pad(n){ return String(n).padStart(2,"0"); }
 function iso(d){ d=d||new Date(); return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
 function deIso(s){ var p=String(s||"").split("-"); return new Date(+p[0],(+p[1]||1)-1,+p[2]||1,12); }
 function jj(s){ var d=deIso(s); return JC[d.getDay()]+" "+d.getDate()+"/"+pad(d.getMonth()+1); }
 function profil(){ try{ return window.PFQUI&&PFQUI.get&&PFQUI.get()||""; }catch(e){ return ""; } }
 function estTest(t){ return /^SUPPRIMER\s+TEST/i.test(String(t||"")); }

 /* ---------- le calcul : quels rappels montrer aujourd'hui, à qui ---------- */
 /* l'occurrence d'un rappel : le jour « le » (une fois), ou le dernier jour de la semaine coché (chaque semaine, à partir de « le ») */
 function occurrence(r,auj){ if(!r||!r.le||r.le>auj) return "";
   if(!r.sem||!r.sem.length) return r.le;
   var d=deIso(auj); for(var i=0;i<7;i++){ var k=iso(d); if(k<r.le) return ""; if(r.sem.indexOf(d.getDay())>=0) return k; d.setDate(d.getDate()-1); }
   return ""; }
 function pourMoi(r,p){ return !r.pour||!r.pour.length||!p||r.pour.indexOf(p)>=0; }
 function dus(store,p,auj,test){ auj=auj||iso(); var R=(store&&store.r)||[];
   return R.filter(function(r){ if(r.off) return false; if(test?!estTest(r.txt):estTest(r.txt)) return false;
       var o=occurrence(r,auj); return o&&!(r.fait&&r.fait[o])&&pourMoi(r,p); })
     .map(function(r){ return {r:r,occ:occurrence(r,auj)}; }).filter(function(x){ return x.occ>=ZERO_JOUR; })
     .sort(function(a,b){ return a.occ<b.occ?-1:a.occ>b.occ?1:0; }); }

 /* ---------- lecture / écriture de la ligne « rappels » de Cache appli (eTag : jamais 2 écritures qui s'écrasent) ---------- */
 function cleJson(f){ return Object.keys(f||{}).find(function(x){ return /^json$/i.test(x); })||"Json"; }
 async function gx(m,u,t,body,h){ var H=Object.assign({Authorization:"Bearer "+t},h||{}); if(body) H["Content-Type"]="application/json";
   var r=await fetch(u,{method:m,headers:H,cache:"no-store",body:body?JSON.stringify(body):undefined});
   if(!r.ok){ var e=new Error(r.status+" "+(await r.text()).slice(0,140)); e.status=r.status; throw e; }
   if(r.status===204) return {}; var x=await r.text(); return x?JSON.parse(x):{}; }
 async function lireStore(t){ var u=CA+"?$expand=fields&$top=200", it=null;
   while(u&&!it){ var j=await gx("GET",u,t); it=(j.value||[]).find(function(x){ return String((x.fields||{}).Title||"").trim().toLowerCase()===TITRE; })||null; u=it?null:j["@odata.nextLink"]; }
   var s={r:[]}; if(it){ var o; try{ o=JSON.parse(it.fields[cleJson(it.fields)]||"{}"); }catch(e){ o=null; }
     /* 21/12 (audit, lot béton) : illisible = on n'écrit rien (avant : la liste vide remplaçait tous les rappels de l'équipe) */
     if(!o||typeof o!=="object") throw new Error("Rappels illisibles : rien n'a été modifié, signalez-le à la personne qui s'occupe de l'appli.");
     if(Array.isArray(o.r)) s=o; }
   return {item:it,store:s}; }
 /* change(store) modifie le store ; relu juste avant, écrit avec If-Match ; un conflit = on relit et on refait une fois */
 async function modifier(jeton,change){ var t=await jeton(["Sites.ReadWrite.All"]);
   for(var essai=0;essai<3;essai++){ var x=await lireStore(t); change(x.store); var json=JSON.stringify(x.store);
     try{ if(x.item){ var ch={}; ch[cleJson(x.item.fields)]=json;
         await gx("PATCH",CA+"/"+x.item.id+"/fields",t,ch,x.item["@odata.etag"]?{"If-Match":x.item["@odata.etag"]}:null); }
       else { await gx("POST",CA,t,{fields:{Title:TITRE,Json:json}}); }
       return x.store; }
     catch(e){ if(e.status!==412&&e.status!==409) throw e; } }
   throw new Error("Quelqu'un écrivait en même temps : réessayez."); }

 /* ---------- mails classés (BAT, sans réponse) : lus dans la boîte du poste, seulement si c'est contact@ ---------- */
 async function mails(t,cat,depuis,n){ var f="categories/any(c:c eq '"+cat.replace(/'/g,"''")+"')"+(depuis?" and receivedDateTime ge "+depuis:"");
   var L=await PFPRIVE.suite({get:function(u){ return gx("GET",u,t); },url:G+"me/messages?$filter="+encodeURIComponent(f)+"&$top="+(n||50),sel:"id,conversationId,subject,from,receivedDateTime,webLink,categories,parentFolderId",max:1});   /* 27/12 : « personnel », « privé » : seul l'objet est lu */
   return L.sort(function(a,b){ return Date.parse(a.receivedDateTime)-Date.parse(b.receivedDateTime); }); }
 /* 22/12 : on a répondu depuis (dernier mot à nous dans la conversation) → la ligne n'a plus lieu d'être ; illisible = elle reste */
 async function repondu(t,m){ if(!m.conversationId) return false; try{ var L=await PFPRIVE.suite({get:function(u){ return gx("GET",u,t); },url:G+"me/messages?$filter="+encodeURIComponent("conversationId eq '"+m.conversationId.replace(/'/g,"''")+"'")+"&$top=50",sel:"from,receivedDateTime,isDraft,subject,parentFolderId",max:1});
   return L.some(function(x){ return !x.isDraft&&x.from&&x.from.emailAddress&&String(x.from.emailAddress.address).toLowerCase()==="contact@pf-burkhard.fr"&&Date.parse(x.receivedDateTime)>Date.parse(m.receivedDateTime); }); }catch(e){ return false; } }
 async function sansReponse(t,L){ var R=await Promise.all(L.map(function(m){ return repondu(t,m); })); return L.filter(function(m,i){ return !R[i]; }); }
 async function declasser(t,m,cat){ await gx("PATCH",G+"me/messages/"+encodeURIComponent(m.id),t,{categories:(m.categories||[]).filter(function(c){ return c!==cat; })}); }

 /* ---------- exemples inventés (?demo) ---------- */
 function exemples(){ var a=iso(), h=new Date(); h.setDate(h.getDate()-1); var hier=iso(h);
   return {r:[{id:"x1",txt:"Vérifier le stock de cercueils",pour:["Alix"],le:"2026-12-01",sem:[1],par:"Sacha",cree:hier},
     {id:"x2",txt:"Rappeler la famille EXEMPLE pour la pose de l'urne",pour:[],le:a,par:"Sacha",cree:hier,def:"Paul MODÈLE"},
     {id:"x3",txt:"Passer à la mairie de Forbach",pour:["M. Modèle"],le:hier,par:"Alix",cree:hier}]}; }

 var CSS=".rapP{position:fixed;inset:0;background:rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}"
  +".rapP>form{background:#fff;border-radius:24px;max-width:560px;width:100%;max-height:92vh;overflow:auto;padding:26px 28px;box-shadow:0 20px 60px rgba(0,0,0,.25);font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,sans-serif;color:#1d1d1f}"
  +".rapP h3{margin:0 0 16px;font-size:24px}.rapP label.rapL{display:block;margin:16px 0 6px;color:#6e6e73;font-size:15px;font-weight:600}"
  +".rapP input[type=text],.rapP input[type=date]{box-sizing:border-box;width:100%;font:inherit;font-size:18px;padding:12px 14px;border:1px solid #d2d2d7;border-radius:12px;background:#fff}"
  +".rapP .pk{display:flex;flex-wrap:wrap;gap:8px}.rapP .pk button{font:inherit;font-size:16px;font-weight:600;border:1px solid #d2d2d7;background:#fff;color:#1d1d1f;border-radius:999px;padding:9px 15px;cursor:pointer}"
  +".rapP .pk button.on{background:#0071e3;border-color:#0071e3;color:#fff}"
  +".rapP .bas{display:flex;gap:10px;justify-content:flex-end;align-items:center;margin-top:22px}"
  +".rapP .bas button{font:inherit;font-weight:700;font-size:16px;border:0;border-radius:12px;padding:12px 18px;cursor:pointer}"
  +".rapP .ok{background:#0071e3;color:#fff}.rapP .ok:disabled{opacity:.5}.rapP .x{background:none;color:#0071e3}"
  +".rapZero{background:#fbfbfd!important}.rapZero b{color:#6e6e73!important}.rapZero span{color:#86868b}"+".rapP .msg{margin-top:12px;font-weight:600;min-height:1em}.rapP .aide{color:#86868b;font-size:14px;margin-top:6px}";
 function css(){ if(document.getElementById("rapCss")) return; var s=document.createElement("style"); s.id="rapCss"; s.textContent=CSS; document.head.appendChild(s); }

 function monter(o){ var box=o.box; if(!box) return; css();
   var STORE={r:[]}, ENC=[], BQ=[], BAT=[], SR=[], SRn=0, demo=!!o.demo, test=!!o.test, MASQ={acomptes:0,bat:0,mails:0};
   TARDJ=demo?async function(){ return ""; }:o.jeton;
   TARDW=async function(ch){ var f=function(s){ s.tard=s.tard||{}; ch(s.tard); }; if(demo){ f(STORE); garderDemo(); } else STORE=await modifier(o.jeton,f); DERNIER=STORE; };
   if(demo) LU=true;
   if(demo){ try{ STORE=JSON.parse(sessionStorage.getItem("pfb_rappels_demo")||"null")||exemples(); }catch(e){ STORE=exemples(); } }
   function garderDemo(){ if(demo) try{ sessionStorage.setItem("pfb_rappels_demo",JSON.stringify(STORE)); }catch(e){} }
   function suite(){ return demo?"?demo=1":test?"?test="+encodeURIComponent(o.test):""; }
   /* 22/12 : « ✓ Fait » n'est plus un bouton. Un rappel écrit à la main 📌 garde « Je l'ai fait » (l'appli ne peut pas le voir) ; un mail part quand on a répondu */
   function ligne(k,ic,titre,sous,lien,libLien,fait,detail,cle){ var note=k.indexOf("r:")===0; return '<div data-k="'+esc(k)+'"'+(cle?' data-cle="'+esc(cle)+'"':'')+(detail?' title="'+esc(detail)+'" data-detail="'+esc(detail)+'"':'')+'><i>'+ic+'</i><div><b>'+esc(titre)+'</b>'+(sous?'<span>'+esc(sous)+'</span>':'')+'</div><div class="ac">'
     +(lien?'<a'+(note?'':' class="pr"')+' href="'+esc(lien)+'"'+(/^https:/.test(lien)?' target="_blank" rel="noopener"':'')+'>'+esc(libLien||"Ouvrir")+'</a>':"")
     +(fait?'<button data-fait="'+esc(k)+'"'+(note?' class="trP">Je l\'ai fait':' data-fin data-comment="Rien à répondre">Fait')+'</button>':"")+'</div></div>'; }
   function dessiner(){ var p=profil(), auj=iso(), h=[]; DERNIER=STORE;
     dus(STORE,p,auj,test).forEach(function(x){ var r=x.r, pour=(r.pour||[]).map(function(k){ return NOM(k); }).join(", "),
         quand=r.sem&&r.sem.length?"chaque "+r.sem.map(function(j){ return JL[j].toLowerCase(); }).join(" et "):x.occ<auj?"depuis "+jj(x.occ):"aujourd'hui";
       /* 21/12 (l'agence, chasse aux mots) : à l'écran « pour X · quand » ; « pour tout le monde » retiré, « noté par » au survol / toucher */
       h.push(ligne("r:"+r.id+":"+x.occ,"📌",String(r.txt).replace(/^SUPPRIMER\s+TEST\s+/i,""),[pour&&"pour "+pour,quand].filter(Boolean).join(" · "),
         r.def?"dossier.html"+suite()+"#defunt="+encodeURIComponent(r.def):"","Ouvrir son dossier",true,r.par?"Noté par "+NOM(r.par):"")); });
     /* 22/12 : le bouton ouvre CET acompte ; la ligne part quand il est tranché, ou noté dans AVA */
     ENC.forEach(function(x,i){ h.push(ligne("e:"+i,"💶",(x.noter?(x.quoi||"Acompte")+" à noter dans AVA : ":"Acompte à trancher : ")+x.nom,x.montant+" · "+(x.noter?x.mode:"J+28 le "+x.le+" · facture réglée ?"),
       "encaissements/"+suite()+"#defunt="+encodeURIComponent(x.nom),x.noter?"Voir":"Trancher",false,"","e:"+x.nom+(x.noter?"ava"+x.id:x.le))); });
     /* 24/12 : la banque, une ligne par geste (lib/encaissements.js, banqueAFaire) */
     BQ.forEach(function(x,i){ h.push(ligne("q:"+i,"🏦",x.titre,x.sous,"encaissements/"+suite()+x.hash,x.bouton,false,"","q:"+x.cle)); });
     /* 21/12 (l'agence, chasse aux mots) : « 📰 BAT EXEMPLE à valider » ; l'objet entier et la date au survol / toucher */
     BAT.forEach(function(m,i){ var o=String(m.subject||"").replace(/^((TR|RE|Fw|Fwd)\s*:\s*)+/i,""), c=o.replace(/^(envoi\s+(du|de\s+la|de)\s+)?(b[aà]t|bon\s+[aà]\s+tirer)\b\s*(n°\s*)?[\d\s]*[:\-–]?\s*/i,"").trim();
       h.push(ligne("b:"+i,"📰","BAT "+(c&&c.length<=40?c+" ":"")+"à valider","",m.webLink,"Ouvrir le mail",true,(o||"(sans objet)")+" · reçu "+jj(iso(new Date(m.receivedDateTime))),"b:"+m.id)); });
     SR.forEach(function(m,i){ var de=(m.from&&m.from.emailAddress&&(m.from.emailAddress.name||m.from.emailAddress.address))||"";
       h.push(ligne("s:"+i,"📬",de||"Mail sans réponse",String(m.subject||"(sans objet)")+" · "+jj(iso(new Date(m.receivedDateTime))),m.webLink,"Répondre",true,"","s:"+m.id)); });   /* 21/12 : sans « Sans réponse : » ni « reçu » (📬 + Répondre le disent) */
     if(SRn>SR.length) h.push('<a href="https://outlook.office.com/mail/" target="_blank" rel="noopener"><i>📬</i><div><b>'+(SRn-SR.length)+' autre'+(SRn-SR.length>1?"s":"")+' mail'+(SRn-SR.length>1?"s":"")+' sans réponse</b><span>dans la boîte contact@</span></div><em>›</em></a>');
     box.innerHTML=h.join(""); }
   /* 21/12/2026 15 h 57 (l'agence : « j'ai envie qu'on parte d'une base blanche », sans bouton à presser) : BASE BLANCHE TOUTE SEULE.
      La première ouverture de l'accueil (n'importe quel poste) note l'heure ; pendant 20 minutes, chaque ligne de « À faire » déjà là
      (familles à prévenir, suivis, mails…) est notée « déjà vue » POUR TOUTE L'AGENCE (Cache appli, ligne « rappels », clé zero).
      Rien n'est effacé ; ce qui arrive ensuite apparaît. On garde toujours : obsèques en cours, nouveaux dossiers, rappels de l'équipe 📌. */
   var AUTO_MIN=20, autoT=null, autoI=null; ZATT=!test;   // la carte « 🔔 Du nouveau » attend la base blanche pour compter
   function fenetre(){ var z=STORE&&STORE.zero; return !z||!z.le||Date.now()-Date.parse(z.le)<AUTO_MIN*6e4; }
   function autoZero(){ if(test) return; if(demo){ ZATT=false; return; }   /* 22/12 : en exemples, on montre la liste comme en vrai (la base blanche du 21/12 est passée) */ setTimeout(function(){ ZATT=false; },400); if(!fenetre()){ clearInterval(autoI); return; }
     var K=(window.PFJEU&&PFJEU.aZeroter())||[], z=STORE.zero||{k:{},le:new Date().toISOString(),par:"Base blanche"}; z.k=z.k||{};
     var neuf=K.filter(function(k){ return !z.k[k]; }); if(STORE.zero&&!neuf.length) return;
     neuf.forEach(function(k){ z.k[k]=1; }); STORE.zero=z; DERNIER=STORE; if(window.PFJEU) PFJEU.ranger();
     if(demo){ garderDemo(); return; }
     clearTimeout(autoT); autoT=setTimeout(async function(){ try{ STORE=await modifier(o.jeton,function(s){ var y=s.zero||{k:{},le:z.le,par:z.par}; y.k=y.k||{}; Object.keys(z.k).forEach(function(k){ y.k[k]=1; }); s.zero=y; }); DERNIER=STORE; if(window.PFJEU) PFJEU.ranger(); }catch(e){ console.warn("base blanche",e); } },1500); }
   function autoLancer(){ if(test) return; setTimeout(autoZero,3000); clearInterval(autoI); autoI=setInterval(autoZero,10000); }

   async function cocher(k,btn){ btn.disabled=true; var p=profil(), defaire=null;
     try{ if(k.indexOf("r:")===0){ var parts=k.split(":"), id=parts[1], occ=parts[2], marque={par:p||"Accueil",le:new Date().toISOString()};
         if(demo){ STORE.r.forEach(function(r){ if(r.id===id){ r.fait=r.fait||{}; r.fait[occ]=marque; } }); garderDemo(); }
         var oter=function(s){ s.r.forEach(function(r){ if(r.id===id&&r.fait) delete r.fait[occ]; }); };
         defaire=async function(){ if(demo){ oter(STORE); garderDemo(); } else STORE=await modifier(o.jeton,oter); dessiner(); };
         if(!demo) STORE=await modifier(o.jeton,function(s){ s.r.forEach(function(r){ if(r.id===id){ r.fait=r.fait||{}; r.fait[occ]=marque;
           /* un rappel « une fois » coché il y a plus de 60 jours : on le range (la liste reste courte) */ } });
           var lim=iso(new Date(Date.now()-60*864e5)); s.r=s.r.filter(function(r){ return (r.sem&&r.sem.length)||!r.fait||!r.fait[r.le]||r.fait[r.le].le.slice(0,10)>=lim; }); }); }
       else if(k.indexOf("b:")===0||k.indexOf("s:")===0){ var L2=k[0]==="b"?BAT:SR, m=L2[+k.split(":")[1]];
         if(!demo&&!test&&m) await declasser(await o.jeton(["Mail.ReadWrite"]),m,k[0]==="b"?CAT_BAT:CAT_SR);
         L2.splice(+k.split(":")[1],1); if(k[0]==="s") SRn--;
         defaire=async function(){ if(!demo&&!test&&m) await gx("PATCH",G+"me/messages/"+encodeURIComponent(m.id),await o.jeton(["Mail.ReadWrite"]),{categories:m.categories||[]}); L2.unshift(m); if(k[0]==="s") SRn++; dessiner(); }; }
       dessiner(); if(defaire&&window.PFPLUS) PFPLUS.annulable("✓ C'est noté",defaire); }
     catch(e){ console.warn("rappel fait",e); btn.disabled=false; btn.textContent="⚠️ Réessayer"; } }
   box.addEventListener("click",function(e){ var b=e.target.closest("[data-fait]"); if(!b) return; e.preventDefault(); cocher(b.dataset.fait,b); });

   /* ---------- « ＋ Noter un rappel » ---------- */
   function noter(){ var p=profil(), pour=[], sem=[];
     var f=document.createElement("div"); f.className="rapP";
     f.innerHTML='<form role="dialog" aria-modal="true"><h3>📌 Noter un rappel</h3>'
       +'<label class="rapL" for="rapTxt">Quoi ?</label><input type="text" id="rapTxt" maxlength="160" placeholder="Ex. : rappeler la famille pour la pose de l\'urne" autocomplete="off">'
       +'<label class="rapL">Pour qui ?</label><div class="pk" id="rapPour">'+PERS().map(function(x){ return '<button type="button" data-p="'+esc(x[0])+'">'+esc(x[1])+'</button>'; }).join("")+'</div>'
       +'<div class="aide">Personne de coché : tout le monde le voit.</div>'
       +'<label class="rapL" for="rapDate">À partir de quand ?</label><input type="date" id="rapDate" value="'+iso()+'">'
       +'<label class="rapL">Chaque semaine ?</label><div class="pk" id="rapSem">'+[1,2,3,4,5,6].map(function(j){ return '<button type="button" data-j="'+j+'">'+JL[j]+'</button>'; }).join("")+'</div>'
       +'<div class="aide">Rien de coché : une seule fois.</div>'
       +'<div class="msg" id="rapMsg"></div><div class="bas"><button type="button" class="x" data-x>Annuler</button><button type="submit" class="ok">Noter</button></div></form>';
     document.body.appendChild(f); var form=f.querySelector("form"), txt=f.querySelector("#rapTxt"); setTimeout(function(){ txt.focus(); },30);
     var fermer=function(){ f.remove(); };
     f.addEventListener("click",function(e){ if(e.target===f||e.target.closest("[data-x]")){ fermer(); return; }
       var b=e.target.closest("button[data-p],button[data-j]"); if(!b) return;
       if(b.dataset.p){ var i=pour.indexOf(b.dataset.p); if(i<0) pour.push(b.dataset.p); else pour.splice(i,1); b.classList.toggle("on",i<0); }
       else { var j=+b.dataset.j, k=sem.indexOf(j); if(k<0) sem.push(j); else sem.splice(k,1); b.classList.toggle("on",k<0); } });
     form.addEventListener("submit",async function(e){ e.preventDefault(); var t=txt.value.replace(/\s+/g," ").trim(), M=f.querySelector("#rapMsg");
       if(!t){ M.textContent="Écrivez le rappel."; txt.focus(); return; }
       var le=String(f.querySelector("#rapDate").value||"").trim(), m2=le.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if(m2) le=m2[3]+"-"+pad(+m2[2])+"-"+pad(+m2[1]);
       if(!/^\d{4}-\d{2}-\d{2}$/.test(le)) le=iso();
       var r={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),txt:(test&&!estTest(t)?"SUPPRIMER TEST ":"")+t,pour:pour.slice(),le:le,par:p||"",cree:new Date().toISOString()};
       if(sem.length) r.sem=sem.slice().sort();
       var ok=form.querySelector(".ok"); ok.disabled=true; M.textContent="⏳ Enregistrement…";
       try{ if(demo){ STORE.r.push(r); garderDemo(); } else STORE=await modifier(o.jeton,function(s){ s.r.push(r); });
         M.textContent="✅ Noté"+(demo?" (exemple : rien n'est enregistré)":"")+"."; dessiner(); setTimeout(fermer,900); }
       catch(err){ console.warn("rappel",err); ok.disabled=false; M.textContent="⚠️ Pas enregistré : "+(window.PFLU?PFLU.dire(err):String(err.message||err).slice(0,100)); } }); }
   if(o.plus){ o.plus.hidden=false; o.plus.addEventListener("click",function(e){ e.preventDefault(); noter(); }); }
   document.addEventListener("pfqui",dessiner);

   async function charger(){
     if(demo){ ENC=[{nom:"Louis EXEMPLE",montant:"750 €",le:"20/12"},{nom:"Anne EXEMPLE",montant:"500 €",noter:true,mode:"carte",id:"d"}]; BQ=[{cle:"d",titre:"3 870 € à déposer à la banque",sous:"Behren · le plus ancien attend depuis 9 jours",hash:"#remise",bouton:"Préparer"}]; BAT=[{id:"d2",subject:"Envoi du BàT 123456 EXEMPLE",receivedDateTime:new Date().toISOString(),webLink:"#"}];
       SR=[{id:"d1",from:{emailAddress:{name:"Marie DURAND"}},subject:"Question pour la gravure",receivedDateTime:new Date(Date.now()-20*36e5).toISOString(),webLink:"#"}];
       MASQ.mails=SR.filter(function(m){ return Date.parse(m.receivedDateTime)<Date.parse(ZERO); }).length;
       SR=SR.filter(function(m){ return Date.parse(m.receivedDateTime)>=Date.parse(ZERO); }); SRn=SR.length; dessiner(); autoLancer(); return; }   /* même règle qu'en vrai : plus de 24 h = n'apparaît plus */
     var t, rate=false; try{ t=await o.jeton(["Sites.Read.All"]); }catch(e){ ZATT=false; if(window.PFLU) PFLU.ko(box.id); return; }
     try{ STORE=(await lireStore(t)).store; LU=true; }catch(e){ console.warn("rappels",e); rate=true; }
     if(window.PFENC&&!test) try{ var LE=await PFENC.charger({token:function(sc){ return o.jeton(sc); }}); ENC=[]; BQ=PFENC.banqueAFaire(LE); MASQ.acomptes=0;
       LE.forEach(function(x){ PFENC.etat(x).arrives.forEach(function(a){ var ech=PFENC.echeance(a); if(ech&&Date.parse(ech)<Date.parse(ZERO)){ MASQ.acomptes++; return; } ENC.push({nom:x.nom,montant:PFENC.eur(a.montant),le:PFENC.dTxt(PFENC.echeance(a))}); });
         PFENC.etat(x).noter.forEach(function(a){ if(a.marque&&!a.numRemise) ENC.push({nom:x.nom,montant:PFENC.eur(a.montant),noter:true,quoi:PFENC.quoi(a),mode:PFENC.motMode(a.mode),id:a.id}); }); }); }catch(e){ console.warn("acomptes",e); }
     if(!test) try{ var tm=await o.jeton(["Mail.ReadWrite"]), me=await gx("GET",G+"me?$select=mail,userPrincipalName",tm);
       if(String(me.mail||me.userPrincipalName||"").toLowerCase()==="contact@pf-burkhard.fr"){
         var B0=await mails(tm,CAT_BAT,new Date(Date.now()-14*864e5).toISOString(),20), S0=await mails(tm,CAT_SR,COUPE,100), vieux=function(m){ return Date.parse(m.receivedDateTime)<Date.parse(ZERO); };
         BAT=B0.filter(function(m){ return !vieux(m); }); MASQ.bat=B0.length-BAT.length; BAT=await sansReponse(tm,BAT);
         var S2=S0.filter(function(m){ return !vieux(m); }); MASQ.mails=S0.length-S2.length; var S3=await sansReponse(tm,S2.slice(0,8)); SRn=S2.length-(Math.min(8,S2.length)-S3.length); SR=S3.slice(0,3); } }catch(e){ console.warn("mails classés",e); }
     dessiner(); autoLancer(); if(window.PFLU) PFLU[rate?"ko":"ok"](box.id); }
   charger(); return {charger:charger}; }

 var ZATT=false, TARDW=null, TARDJ=null;   /* 22/12 : « Plus tard » (lib/plus-tard.js) est rangé avec les rappels, clé « tard » */
 /* une page sans la liste des rappels (À faire) : juste de quoi lire et écrire « Plus tard » */
 async function tardSeul(o){ var K="pfb_rappels_demo", d=function(){ try{ return JSON.parse(sessionStorage.getItem(K)||"null")||exemples(); }catch(e){ return exemples(); } }; TARDJ=o.jeton;
   TARDW=async function(ch){ var f=function(s){ s.tard=s.tard||{}; ch(s.tard); }; if(o.demo){ var s=d(); f(s); try{ sessionStorage.setItem(K,JSON.stringify(s)); }catch(e){} DERNIER=s; } else DERNIER=await modifier(o.jeton,f); };
   DERNIER=o.demo?d():(await lireStore(await o.jeton(["Sites.Read.All"]))).store; }
 window.PFRAPPELS={pret:function(){ return LU; },tard:function(){ return (DERNIER&&DERNIER.tard)||{}; },tardNoter:function(ch){ if(!TARDW) return Promise.reject(new Error("rechargez la page")); return TARDW(ch); },jeton:function(sc){ return TARDJ(sc); },tardSeul:tardSeul,ZERO:ZERO,attente:function(){ return ZATT; },dejaFait:function(k){ return !!(DERNIER&&DERNIER.zero&&DERNIER.zero.k&&DERNIER.zero.k[k]); },dus:dus,occurrence:occurrence,monter:monter,modifier:modifier,lireStore:lireStore,PERS:PERS};
})();
