/* 22/12/2026 (l'agence, maquette « Le bon nom à Sarrebruck », carte « Oui, les 3 » à 8 h 52) : à Sarrebruck les noms sont pris à l'oreille
   au téléphone, donc souvent faux, et l'acte de crémation aussi. Ici le nom part toujours PAR ÉCRIT, repris de l'Info de dossier.
   Une seule ligne par défunt dans « À faire aujourd'hui », dans cet ordre :
     1) ⚠️ « Nom faux à Sarrebruck » : une confirmation reçue sur contact@ n'a pas le même nom → correction par mail, 1 clic ;
     2) 📨 « Demander Sarrebruck » : le mail de demande de rendez-vous, déjà écrit (à envoyer aussi quand l'heure a été prise au téléphone) ;
     3) 🖨️ « Bon à faire signer » : formulaires.html, déjà rempli, jusqu'à ce qu'il soit imprimé ou envoyé.
   Nom juste = aucune ligne. RIEN ne part sans clic. Prévenir, jamais bloquer.
   Rangé au « Journal dossiers » (Etape SBR), aucune liste ni colonne créée :
     demandé  Motif « dem=1 » (« dem=tel » : déjà fait autrement) · bon fait autrement  Motif « bon=1 »
     mail de Sarrebruck réglé  Motif « cor=<empreinte> » (corrigé) ou « juste=<empreinte> » (le nom est bon)
   Seule écriture ailleurs : le nom de naissance ou la date de naissance manquants, tapés dans la fenêtre, vont dans l'Info de dossier (cases vides seulement). */
(function(){
 "use strict";
 if(window.PFSBR) return;
 var GR="https://graph.microsoft.com/v1.0/", G=GR+"sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";
 var A="krematorium-saarbruecken@feuerbestattung-saar.de", DOMAINE="feuerbestattung-saar.de";
 var DEBUT=Date.UTC(2026,11,22);   /* jamais réclamé pour ce qui a été rentré avant */
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var z=function(n){ return String(n).padStart(2,"0"); };
 var sansTest=function(n){ return S(n).replace(/^SUPPRIMER TEST\s+/i,""); };
 var cle=function(n){ return PFNOM.cle(sansTest(n)); };
 function decoupe(t){ var P=[],N=[]; sansTest(t).replace(/\s+née?\s.*$/i,"").split(" ").forEach(function(w){ (w.length>1&&w===w.toUpperCase()&&/\p{L}/u.test(w)?N:P).push(w); }); return {prenom:P.join(" "),nom:N.join(" ")}; }
 function motif(m){ var o={}; String(m||"").split(";").forEach(function(x){ var i=x.indexOf("="); if(i>0) o[x.slice(0,i).trim()]=x.slice(i+1).trim(); }); return o; }
 function minuit(d){ var x=new Date(d||Date.now()); x.setHours(0,0,0,0); return x; }

 /* ---------- comparer les noms ---------- */
 var mots=function(t){ return PFNOM.norm(t).split(" ").filter(function(w){ return w.length>1; }); };
 /* « Müller » s'écrit aussi « Mueller » en allemand : ce n'est pas une faute */
 var plat=function(w){ return w.replace(/UE/g,"U").replace(/OE/g,"O").replace(/AE/g,"A"); };
 function ecart(a,b){ var p=[],i,j; for(j=0;j<=b.length;j++) p[j]=j; for(i=1;i<=a.length;i++){ var q=[i]; for(j=1;j<=b.length;j++) q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=q; } return p[b.length]; }
 function proche(a,b){ return 1-ecart(a,b)/Math.max(a.length,b.length,1); }
 var a=function(L,w){ return L.some(function(x){ return plat(x)===plat(w); }); };
 /* x = {nom, prenom, nee} ; ecrit = ce que le crématorium a écrit → {ok, net (rien d'étranger), nom (juste), la (prénom écrit), reste (mots étrangers), score, bas} */
 function comparer(x,ecrit){ var W=mots(ecrit), N=mots(x.nom), E=mots(x.nee), P=mots(x.prenom), tous=N.concat(E,P);
   var dedans=function(L){ return L.length>0&&L.every(function(w){ return a(W,w); }); };
   var nomOK=dedans(N)||dedans(E), reste=W.filter(function(w){ return !a(tous,w); });
   var prenomOK=P.some(function(w){ return a(W,w); })||(!reste.length&&!W.some(function(w){ return a(P,w); }));   /* « Frau MODÈLE », sans prénom : rien de faux */
   var abime=reste.some(function(w){ return w.length>3&&tous.some(function(y){ return !a(W,y)&&ecart(w,y)<=2; }); });
   var mieux=function(L){ var m=0; L.forEach(function(y){ W.forEach(function(w){ m=Math.max(m,proche(plat(w),plat(y))); }); }); return m; };
   var sn=Math.max(mieux(N),mieux(E)), sp=mieux(P); return {ok:nomOK&&prenomOK&&!abime,net:!reste.length,nom:nomOK,la:P.some(function(w){ return a(W,w); }),reste:reste.length,score:(sn+sp)/2,bas:Math.min(sn,sp)}; }

 /* ---------- lire une confirmation du crématorium ----------
   Chacun là-bas l'écrit à sa façon (« Modele Jeanne 22.12 12:00hrs », nom dans l'objet et date dans le mail, phrase entière, français ou allemand).
   On part donc de NOS défunts : le jour de sa crémation est dans le mail → on cherche, à côté, les deux mots qui ressemblent le plus à son nom et à son prénom. */
 var RE_D=/(?:^|[^\d.])(\d{1,2})\.\s?(\d{1,2})(?=\D|$)/g;
 var VIDE=/^(guten|tag|bonjour|salut|hallo|zusammen|sehr|geehrten?|damen|herren|liebe|rdv|rendez|vous|termine?|terminbestätigung|bestätigung|bestätige[n]?|hiermit|anbei|herrn?|frau|familie|famille|angehörigen?|proches|sterbefall|dossier|urne|confirmation|einäscherung|kremation|cr[ée]mation|crematorium|crématorium|krematorium|créma|der|die|das|des|den|dem|le|la|les|du|de|für|fuer|pour|von|vom|avec|mit|ist|est|am|um|und|et|ich|je|uhr|hrs?|re|aw|wg|fwd?|tr|datum|name|nom|monsieur|madame|mme|mr|montag|dienstag|mittwoch|donnerstag|freitag|samstag|lundi|mardi|mercredi|jeudi|vendredi|samedi)$/i;
 function empreinte(t){ var h=5381; t=String(t); for(var i=0;i<t.length;i++) h=((h*33)^t.charCodeAt(i))>>>0; return h.toString(36); }
 /* le texte écrit par eux : ni le mail cité dessous, ni la signature */
 function corpsSeul(c){ var L=String(c||"").replace(/\r/g,"").split("\n"), fin=L.findIndex(function(l){ return /^\s*(von|from|de|gesendet|sent|envoyé)\s*:/i.test(l)||/^\s*(>|_{5,}|-{5,}|-+\s*(original|ursprüngliche))/i.test(l)||/\b(schrieb|a écrit|wrote)\b.*:\s*$/i.test(l)||/^\s*(mit freundlich|freundliche|viele grüße|mfg\b|cordialement|bien cordialement)/i.test(l); });
   return (fin>=0?L.slice(0,fin):L).map(S).filter(Boolean); }
 function dates(t){ var R=[], m; RE_D.lastIndex=0; while((m=RE_D.exec(t))){ if(+m[1]>0&&+m[1]<32&&+m[2]>0&&+m[2]<13) R.push(+m[1]+"."+ +m[2]); } return R; }
 /* ce qui, dans ces lignes, ressemble le plus à x → {ok, ecrit, score} ou null */
 function chercher(x,L){ var best=null, seul=false, P=mots(x.prenom), N=mots(x.nom).concat(mots(x.nee)), juste=false, long="";
   L.forEach(function(l){ var W=l.replace(/[^\p{L}'’\-]+/gu," ").trim().split(" ").filter(function(w){ return w.length>1&&(!VIDE.test(w)||a(N,PFNOM.norm(w))); });
     for(var i=0;i<W.length;i++){ if(comparer({nom:x.nom,nee:x.nee,prenom:""},W[i]).ok) seul=W[i];
       for(var n=2;n<=5&&i+n<=W.length;n++){ var t=W.slice(i,i+n).join(" "), c=comparer(x,t);
         if(c.ok&&c.net&&c.la){ if(t.length>long.length) long=t; juste=true; } else { var sc=c.nom&&!c.la&&c.reste===1?Math.max(c.score,.63)+.01:c.score>=.62&&c.bas>=.45?c.score:0;   /* nom juste suivi d'un autre prénom (« Luci » pour Lucie), ou les deux à peu près */
         if(sc&&(!best||sc>best.score)) best={ok:false,ecrit:t,score:sc}; } } } });
   return juste?{ok:true,ecrit:long,score:2}:best||(seul?{ok:true,ecrit:seul,score:1}:null); }
 /* mails du plus ancien au plus récent ; D = défunts attendus → {clé: {ok, ecrit, id}} : le dernier mail qui parle de lui fait foi */
 function confronter(M,D){ var R={};
   M.forEach(function(m){ var L=corpsSeul(m.corps), J=dates(S(m.objet)).concat(dates(L.join("\n"))), un=J.every(function(q){ return q===J[0]; }), T=[];
     D.forEach(function(x){ if(!x.quand) return; var q=x.quand.getDate()+"."+(x.quand.getMonth()+1), r; if(J.indexOf(q)<0) return;
       if(un) r=chercher(x,L)||chercher(x,[S(m.objet)]);
       else L.forEach(function(l,i){ if(r||dates(l).indexOf(q)<0) return; r=chercher(x,[l])||(i&&!dates(L[i-1]).length?chercher(x,[L[i-1]]):null); });
       if(r) T.push({x:x,r:r}); });
     /* deux défunts le même jour : ce qui est écrit pour l'un n'accuse pas l'autre */
     T.forEach(function(y){ if(!y.r.ok&&T.some(function(o){ return o!==y&&o.r.score>y.r.score&&PFNOM.norm(o.r.ecrit)===PFNOM.norm(y.r.ecrit); })) return;
       R[y.x.k]={ok:y.r.ok,ecrit:y.r.ecrit,id:empreinte(m.id+"|"+PFNOM.norm(y.r.ecrit)),recu:m.recu}; }); });
   return R; }

 /* ---------- les textes : en français (l'agence, 22/12 9 h 05 : « comme ça je peux le relire »), phrases courtes, noms dans un tableau ---------- */
 var JF=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
 var homme=function(x){ return /^(M\.?|Mr\.?|Monsieur)$/i.test(x.civ); }, femme=function(x){ return /^(Mme|Mlle|Madame|Mademoiselle)$/i.test(x.civ); };
 /* un homme garde son nom : le nom de naissance est écrit même quand le dossier ne le redit pas */
 function neeDe(x){ return S(x.nee).toUpperCase()||(homme(x)?x.nom:""); }
 function rdvDe(x){ var q=x.quand; return q?JF[q.getDay()]+" "+jour(q)+(x.h?" à "+q.getHours()+" h"+(q.getMinutes()?" "+z(q.getMinutes()):""):", heure à nous proposer"):""; }
 function jour(t){ var d=t instanceof Date?t:PFOBS.pJ(t); return d?z(d.getDate())+"/"+z(d.getMonth()+1)+"/"+d.getFullYear():S(t); }
 function table(L){ return '<table style="border-collapse:collapse;margin:0 0 14px">'+L.filter(function(r){ return r[1]; }).map(function(r){ return '<tr><td style="padding:3px 18px 3px 0;vertical-align:top;color:#444">'+esc(r[0])+'</td><td style="padding:3px 0"><b>'+(r[2]?"<s>"+esc(r[1])+"</s>":esc(r[1]))+"</b></td></tr>"; }).join("")+"</table>"; }
 function demande(x){ var F=femme(x);
   return {objet:"Demande de rendez-vous, crémation : "+x.nom+" "+x.prenom,
     html:"<p>Bonjour,</p><p>Nous demandons un rendez-vous pour la crémation :</p>"
      +table([["Nom",x.nom],["Prénom",x.prenom],["Nom de naissance",neeDe(x)],["Civilité",homme(x)?"Monsieur":F?"Madame":""],[F?"Née le":"Né le",jour(x.naiss)],[F?"Décédée le":"Décédé le",jour(x.deces)],["Rendez-vous souhaité",rdvDe(x)],["Famille présente",/^oui/i.test(x.pf)?"Oui":/^non/i.test(x.pf)?"Non":""]])
      +"<p><b>Merci de recopier ces noms exactement sur la confirmation et sur l'acte.</b></p><p>Si le rendez-vous a déjà été pris au téléphone, ce mail confirme les noms par écrit.</p><p>Merci beaucoup !</p>"}; }
 function correction(x,ecrit){ return {objet:"Correction du nom : "+x.nom+" "+x.prenom,
   html:"<p>Bonjour,</p><p>Dans votre confirmation, le nom n'est pas juste. Merci de le corriger, <b>aussi sur l'acte</b> :</p>"
    +table([["Vous avez écrit",ecrit,1],["Le bon nom",x.nom],["Le bon prénom",x.prenom],["Nom de naissance",neeDe(x)],["Rendez-vous",rdvDe(x)]])+"<p>Merci beaucoup !</p>"}; }

 /* ce qui mérite un coup d'œil sur le nom de naissance ; conj = nom du conjoint s'il est connu */
 function alerteNee(x,conj){ var n=mots(x.nee).join(" "), u=mots(x.nom).join(" "), c=mots(conj).join(" ");
   if(n&&c&&n===c) return "Le nom de naissance est le même que celui du conjoint. Est-ce bien le sien ?";
   if(n&&homme(x)&&n!==u) return "Un homme garde son nom. "+S(x.nee).toUpperCase()+" n'est-il pas le nom de son épouse ?";
   if(!n&&!homme(x)) return "Nom de naissance à demander à la famille : l'acte en a besoin.";
   return ""; }

 /* ---------- ce que l'appli sait ---------- */
 async function tout(u,t,h){ var L=[]; while(u){ var r=await fetch(u,{headers:Object.assign({Authorization:"Bearer "+t},h||{}),cache:"no-store"}); if(!r.ok) throw new Error(r.status); var j=await r.json(); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; } return L; }
 var ICI=/sarre?br|saarbr/i;
 function defunts(info,plan,ici){ var R={}; ici=ici||ICI;
   info.forEach(function(it){ var f=it.fields, k=cle(f.Title); if(!k) return; if(!/cr[ée]m/i.test(f.Obseques||"")||!ici.test(f.Crema||"")){ delete R[k]; return; }
     var n=decoupe(f.Title), q=PFOBS.pJ(f.CremaLe), m=/^\s*(\d{1,2})\s*[:hH.]\s*(\d{2})?/.exec(f.CremaA||""); if(q){ q=new Date(q); if(m) q.setHours(+m[1],+(m[2]||0),0,0); }
     R[k]={k:k,titre:sansTest(f.Title),nom:n.nom,prenom:n.prenom,nee:S(f.NeeNom),civ:S(f.Civilite),naiss:S(f.Naissance),deces:S(f.Deces),pf:(S((String(f.Notes||"").match(/Recueil de la famille\s*:\s*(Oui|Non)/i)||[])[1]))/* 28/12 : la famille au crématorium = le recueil ; PresenceFamille parle de la mise en bière */,quand:q,h:!!(q&&m),id:+f.DossierID||0,infoId:it.id,crema:S(f.Crema),cree:Date.parse(it.createdDateTime)||0}; });
   plan.forEach(function(f){ if(f.TypeInter!=="Crémation"||/annul/i.test(f.Statut||"")||!ici.test(f.Lieu||"")||!f.Quand) return; var k=cle(f.Title), q=new Date(f.Quand), x=R[k]; if(!k||isNaN(q)) return;
     if(!x){ var n=decoupe(f.Title); if(!n.nom||!n.prenom) return; x=R[k]={k:k,titre:sansTest(f.Title),nom:n.nom,prenom:n.prenom,nee:"",civ:"",naiss:"",deces:"",pf:"",id:0,crema:S(f.Lieu),cree:0}; }
     x.quand=q; x.h=!!(q.getHours()||q.getMinutes()); });   /* le Planning a le dernier mot sur l'heure */
   return Object.keys(R).map(function(k){ return R[k]; }).filter(function(x){ return x.nom&&x.prenom; }); }
 /* D défunts, J journal, C confirmations → les lignes */
 function lignes(D,J,C){ var auj=minuit(), out=[], par={}; J.forEach(function(f){ var k=cle(f.Title); (par[k]=par[k]||[]).push(f); });
   D.forEach(function(x){ var L=par[x.k]||[], M=L.filter(function(f){ return f.Etape==="SBR"&&f.Etat!=="Annulé"; }).map(function(f){ return motif(f.Motif); }), c=C[x.k];
     /* 26/12 : le bon nom leur a été écrit après cette confirmation (lib/correction.js) : c'est réglé */
     if(c&&!c.ok&&c.recu&&L.some(function(f){ var m=motif(f.Motif); return f.Etape==="COR"&&f.Etat!=="Annulé"&&/^crema\|Sarrebruck/.test(m.dest||"")&&/(^|,)(nom|nee)(,|$)/.test(m.champs||"")&&Date.parse(f.Quand)>Date.parse(c.recu); })) c=null;
     if(c&&!c.ok&&!M.some(function(m){ return m.cor===c.id||m.juste===c.id; })){ out.push({t:"faux",x:x,c:c}); return; }
     if(!x.quand||x.quand<auj||x.cree<DEBUT) return;
     var bon=L.some(function(f){ return f.Etape==="N2"||/^Bon crématorium Sarrebruck imprimé/i.test(S(f.Libelle)); })||M.some(function(m){ return m.bon; });
     if(!c&&!bon&&!M.some(function(m){ return m.dem; })) out.push({t:"dem",x:x}); else if(!bon) out.push({t:"bon",x:x}); });
   return out.sort(function(p,q){ return (p.t==="faux"?0:1)-(q.t==="faux"?0:1)||(p.x.quand||0)-(q.x.quand||0); }); }
 /* o.brut reçoit les mails lus, pour lib/mails-suivis.js (rien n'est relu) */
 async function lireConfirmations(o,D){ var auj=minuit(), V=D.filter(function(x){ return x.quand&&x.quand>=auj-7*864e5; }); o.brut=[]; if(!V.length) return {};
   var t=await o.jeton(["Mail.ReadWrite"]), de=new Date(auj-21*864e5).toISOString(), qui=[DOMAINE]; if(/@/.test(o.test||"")) qui.push(o.test);
   var H={Prefer:'outlook.body-content-type="text"'}, L, lire=function(u){ return PFPRIVE.suite({get:async function(a){ return {value:await tout(a,t,H)}; },url:u+"&$top=50",sel:"id,subject,receivedDateTime,body,isDraft,parentFolderId"}); };   /* 27/12 : « personnel », « privé » : seul l'objet est lu */
   try{ L=await lire(GR+"me/messages?$filter="+encodeURIComponent("receivedDateTime ge "+de+" and ("+qui.map(function(q){ return "contains(from/emailAddress/address,'"+q.replace(/'/g,"''")+"')"; }).join(" or ")+")")); }
   catch(e){ L=(await lire(GR+"me/messages?$search="+encodeURIComponent('"'+qui.map(function(q){ return "from:"+q; }).join(" OR ")+'"'))).filter(function(m){ return m.receivedDateTime>=de; }); }   /* même recherche, écrite autrement */
   o.brut=L.filter(function(m){ return !m.isDraft; }).sort(function(p,q){ return String(p.receivedDateTime).localeCompare(String(q.receivedDateTime)); }).map(function(m){ return {id:m.id,objet:m.subject,corps:m.body&&m.body.content,recu:m.receivedDateTime}; }); return confronter(o.brut,V); }

 /* ---------- la fenêtre ---------- */
 function css(){ if(document.getElementById("pfsbS")) return; var s=document.createElement("style"); s.id="pfsbS"; s.textContent=
  "#pfsb{position:fixed;inset:0;background:rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;border:0;margin:0;width:auto;height:auto;max-width:none;max-height:none}#pfsb::backdrop{background:none}"
  +"#pfsb .w{background:#f5f5f7;border-radius:24px;max-width:640px;width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.18);font:16px/1.45 Inter,-apple-system,Helvetica,Arial,sans-serif;color:#1f2f4d;text-align:left}"
  +"#pfsb .hd{display:flex;align-items:center;gap:10px;padding:18px 24px 12px}#pfsb h3{margin:0;font-size:22px;line-height:1.2;flex:1;color:#1f2f4d}#pfsb h3 small{display:block;font-size:14px;font-weight:500;color:#5f6677;margin-top:3px}#pfsb .x{border:0;background:#e8e9ee;color:#5f6677;width:44px;height:44px;border-radius:50%;font:inherit;font-size:17px;cursor:pointer;flex:none}"
  +"#pfsb .co{overflow:auto;padding:0 24px 8px;flex:1}#pfsb .ca{background:#fff;border-radius:18px;padding:16px 18px;margin:0 0 12px;overflow-wrap:anywhere}#pfsb .ca p{margin:0 0 10px}#pfsb .ca p:last-child{margin:0}#pfsb .ob{font-weight:700;font-size:17px;margin:0 0 12px}#pfsb .a{border-bottom:1px solid #eceef2;padding-bottom:10px;margin-bottom:12px;color:#5f6677}#pfsb s{color:#a3231a}"
  +"#pfsb label{display:block!important;width:auto!important;font-size:14px;color:#5f6677;font-weight:600;margin:0 0 12px}#pfsb label:last-of-type{margin:0}#pfsb input{display:block;width:100%!important;max-width:none!important;margin:5px 0 0;box-sizing:border-box;border:1.5px solid #d2d2d7;border-radius:12px;padding:10px 12px;min-height:46px;font:inherit;font-size:16px;color:#1f2f4d;background:#fff}"
  +"#pfsb .no{color:#a85200;font-weight:600;font-size:15px;margin:0 0 12px}#pfsb .no:empty,#pfsb .er:empty{display:none}#pfsb .er{color:#a85200;font-weight:600;font-size:15px;padding:0 24px}#pfsb .bt{display:flex;gap:10px;justify-content:flex-end;padding:14px 24px 18px;flex-wrap:wrap}#pfsb .b{width:auto;margin:0;flex:none;border:1.5px solid #dfe2e8;background:#fff;color:#0062c4;border-radius:12px;min-height:46px;padding:0 18px;font:inherit;font-weight:650;cursor:pointer;white-space:nowrap;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}#pfsb .b.go{background:#0071e3;border-color:#0071e3;color:#fff}#pfsb .b:disabled{background:#e4e5ea;border-color:#e4e5ea;color:#6b7080;cursor:default}#pfsb .fi{text-align:center;padding:26px 10px;font-size:20px;font-weight:700;color:#177a37}"
  +"@media(max-width:700px){#pfsb{padding:0;align-items:flex-end}#pfsb .w{border-radius:24px 24px 0 0;max-height:94vh}#pfsb .hd{padding:16px 16px 10px}#pfsb .co{padding:0 16px 6px}#pfsb .er{padding:0 16px}#pfsb .bt{padding:10px 16px calc(14px + env(safe-area-inset-bottom))}#pfsb .bt .b{flex:1 1 auto;padding:0 12px}}";
  document.head.appendChild(s); }
 function fermer(){ var w=document.getElementById("pfsb"); if(w) w.remove(); }
 /* l = une ligne « dem » ou « faux » ; o = {demo, test, jeton, qs, apres} */
 function ouvrir(l,o){ css(); fermer(); var x=l.x, w=document.createElement("dialog"); w.id="pfsb"; w.setAttribute("aria-label",l.t==="faux"?"Corriger le nom à Sarrebruck":"Demander le rendez-vous à Sarrebruck"); document.body.appendChild(w); if(w.showModal) w.showModal(); else w.setAttribute("open","");
  w.addEventListener("cancel",function(){ setTimeout(fermer,0); });
  var manque=l.t==="dem"&&x.infoId?[!neeDe(x)&&["nee","Nom de naissance",""],!x.naiss&&["naiss","Date de naissance","12/03/1938"]].filter(Boolean):[], mail=function(){ return l.t==="faux"?correction(x,l.c.ecrit):demande(x); };
  w.innerHTML='<div class="w"><div class="hd"><h3>'+esc(x.titre)+"<small>"+(l.t==="faux"?"⚠️ Nom faux à Sarrebruck":"📨 Demande à Sarrebruck")+'</small></h3><button type="button" class="x" aria-label="Fermer">✕</button></div><div class="co">'
   +(manque.length?'<div class="ca">'+manque.map(function(m){ return "<label>"+m[1]+'<input data-c="'+m[0]+'" autocomplete="off" placeholder="'+m[2]+'"'+(m[0]==="naiss"?' inputmode="numeric"':"")+"></label>"; }).join("")+"</div>":"")
   +'<p class="no" role="status"></p><div class="ca" id="pfsbM"></div></div><div class="er" role="alert"></div><div class="bt">'+(l.t==="faux"?'<button type="button" class="b" data-a="juste">Le nom est bon</button>':"")+'<button type="button" class="b go" data-a="go">'+(l.t==="faux"?"Envoyer la correction":"Envoyer")+"</button></div></div>";
  var $=function(q){ return w.querySelector(q); };
  function dessiner(){ var m=mail(); $("#pfsbM").innerHTML='<div class="a">À <b>'+esc(/@/.test(o.test||"")?o.test:A)+'</b></div><div class="ob">'+esc(m.objet)+"</div>"+m.html; $(".no").textContent=alerteNee(x)?"⚠️ "+alerteNee(x):""; }
  dessiner();
  w.addEventListener("input",function(e){ var c=e.target.dataset.c; if(!c) return; x[c]=c==="nee"?S(e.target.value).toUpperCase():S(e.target.value); dessiner(); });
  w.addEventListener("click",async function(e){ if(e.target.closest(".x")){ fermer(); return; } var b=e.target.closest("[data-a]"); if(!b||b.disabled) return; var q=b.dataset.a, er=$(".er"); er.textContent="";
    if(q==="juste"){ b.disabled=true; try{ await noter(x,"Sarrebruck : le nom est bon","juste="+l.c.id,o); fermer(); PFCONFIRME.toast("✓ C'est noté"); o.apres(); }catch(y){ b.disabled=false; er.textContent=dit(y); } return; }
    if(q!=="go") return;
    if(x.naiss&&!PFOBS.pJ(x.naiss)){ er.textContent="Date de naissance à revoir : par exemple 12/03/1938."; return; }
    b.disabled=true; b.textContent="Envoi…";
    var lib=l.t==="faux"?"Sarrebruck : correction du nom envoyée":"Sarrebruck : rendez-vous demandé par écrit";
    try{ if(!o.demo){ await o.jeton(["Mail.Send"]);   /* le droit d'abord : une fenêtre Microsoft demandée après une attente serait bloquée */
        var r=await PFJOURNAL.recent(o.test?"SUPPRIMER TEST "+x.titre:x.titre,l.t==="faux"?/^Sarrebruck : correction/:/^Sarrebruck : rendez-vous demandé/,60,{jeton:o.jeton}); if(r){ er.textContent="Déjà envoyé"+(r.Par?" par "+r.Par:"")+" il y a moins d'une heure."; b.textContent="Déjà envoyé"; return; } }
      if(o.test&&!/@/.test(o.test)) throw new Error("essai sans adresse");
      var m=mail(); await PFCONFIRME.envoyer({a:o.test||A,objet:m.objet,html:m.html},o); }
    catch(y){ b.disabled=false; b.textContent=l.t==="faux"?"Envoyer la correction":"Envoyer"; er.textContent=(window.PFLU&&PFLU.mail?PFLU.mail(y):"Le mail n'est pas parti : réessayez."); return; }
    var souci=""; try{ await noter(x,lib,l.t==="faux"?"cor="+l.c.id:"dem=1",o); }catch(y){ souci="Mail parti. "+dit(y); }
    if(manque.length) try{ await completer(x,manque,o); }catch(y){ console.warn("info de dossier",y); souci=souci||"Mail parti, mais l'Info de dossier n'a pas été complétée."; }
    o.apres();
    if(l.t==="faux"){ fermer(); PFCONFIRME.toast(souci?"⚠️ "+souci:(o.demo?"Exemple, rien n'est parti · ":"")+"✓ Correction envoyée"); return; }
    $(".co").innerHTML='<div class="ca fi">✓ '+(o.demo?"Exemple : rien n'est parti":"Demande envoyée")+"</div>"; er.textContent=souci?"⚠️ "+souci:"";
    $(".bt").innerHTML='<button type="button" class="b" data-a="plus">Plus tard</button><a class="b go" href="'+esc(lienBon(x,o))+'">🖨️ Imprimer le bon</a>'; $('[data-a="plus"]').onclick=fermer; }); }
 var dit=function(e){ return e&&e.attente?"Pas encore noté : cet ordinateur n'est pas relié à contact@. Ce sera fait dès qu'il le sera.":"Pas noté : réessayez."; };
 async function noter(x,lib,mo,o){ var r=await PFJOURNAL.noter({nom:x.titre,dossierId:x.id,etape:"SBR",etat:"Fait",libelle:lib,motif:mo},{jeton:o.jeton}); if(r&&r.attente){ var e=new Error("attente"); e.attente=true; throw e; } }
 /* les cases vides de l'Info de dossier, et elles seules (relues juste avant) */
 async function completer(x,manque,o){ if(o.demo) return; var t=await o.jeton(["Sites.ReadWrite.All"]), u=G+"InfoDossier/items/"+x.infoId, r=await fetch(u+"?$expand=fields",{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error(r.status);
   var f=(await r.json()).fields||{}, F={}; manque.forEach(function(m){ var c=m[0]==="nee"?"NeeNom":"Naissance", v=m[0]==="nee"?x.nee:jour(x.naiss); if(v&&!S(f[c])) F[c]=v; }); if(!Object.keys(F).length) return;
   r=await fetch(u+"/fields",{method:"PATCH",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(F)}); if(!r.ok) throw new Error(r.status); }
 function lienBon(x,o){ return "formulaires.html"+(o.qs?o.qs+"&":"?")+"g=crema#defunt="+encodeURIComponent(x.titre); }

 /* ---------- l'accueil ---------- */
 function exemples(){ var j=function(n,h,m){ var d=minuit(); d.setDate(d.getDate()+n); if(h) d.setHours(h,m||0); return d; }, jj=function(d){ return z(d.getDate())+"/"+z(d.getMonth()+1)+"/"+d.getFullYear(); }, q=j(6,14), k=j(2,12);
   var f=function(id,o){ return {id:id,createdDateTime:new Date().toISOString(),fields:Object.assign({Obseques:"Crémation",Crema:"Sarrebruck",PresenceFamille:"Oui",Deces:jj(j(-1))},o)}; };
   return {info:[f(1,{Title:"Jeanne MODÈLE",Civilite:"Madame",NeeNom:"EXEMPLE",Naissance:"12/03/1938",CremaLe:jj(q),CremaA:"14:00"}),f(2,{Title:"Lucie EXEMPLE",Civilite:"Madame",NeeNom:"ESSAI",Naissance:"04/06/1945",CremaLe:jj(k),CremaA:"12:00"})],plan:[],
     mails:[{id:"demo",objet:"Rdv",corps:"Guten Tag,\nConfirmation des Rdv\nExempel Luci "+z(k.getDate())+"."+z(k.getMonth()+1)+" 12:00 hrs\n",recu:new Date().toISOString()}]}; }
 /* o = {box, demo, test, jeton} */
 function monter(o){ var box=o.box, V=[], D=[], J=[], C={}; if(!box||!window.PFJOURNAL||!window.PFNOM||!window.PFOBS||!window.PFCONFIRME) return null;
   o.qs=o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):""; o.apres=function(){ charger(); };
   var RE_BON=/^(dem|bon)$/;
   function dessiner(){ V=lignes(D,J,C).slice(0,6); box.innerHTML=V.map(function(l,i){ var n=esc(l.x.titre), T={faux:["⚠️","Nom faux à Sarrebruck : "+n,"Ils ont écrit « "+esc(l.c&&l.c.ecrit)+" »"],dem:["📨","Demander Sarrebruck : "+n,"Mail prêt"],bon:["🖨️","Bon à faire signer : "+n,"Déjà rempli"]}[l.t];
     return '<div'+(l.t==="faux"?"":' data-court="'+(l.t==="dem"?"Demande au crématorium":"Bon à faire signer")+'"')+' data-id="sbr-'+l.t+"-"+esc(l.x.k)+'" data-cle="'+l.t+":"+esc(l.x.k)+(l.c&&l.t==="faux"?":"+esc(l.c.id):"")+'"'+(l.t==="faux"?" data-haut":l.t==="dem"?" data-auj":"")/* 30/12 : un rendez-vous se demande tout de suite */+(l.x.quand&&+l.x.quand>Date.now()?' data-lim="'+l.x.quand.toISOString()+'"':"")+'><i>'+T[0]+"</i><div><b>"+T[1]+"</b><span>"+T[2]+'</span></div><div class="ac">'+(l.t==="bon"?'<a class="pr" href="'+esc(lienBon(l.x,o))+'">Imprimer</a>':'<a class="pr" href="#" role="button" data-sbo="'+i+'">'+(l.t==="faux"?"Corriger":"Relire et envoyer")+"</a>")+(RE_BON.test(l.t)?'<button data-fin data-sbd="'+i+'">Déjà fait</button>':"")+"</div></div>"; }).join("")+(window.PFSUIVIS?PFSUIVIS.html():""); }
   var occupe=false;
   async function charger(){ if(occupe) return; occupe=true; try{
      if(o.demo){ var E=exemples(); D=defunts(E.info,E.plan); J=PFJOURNAL.demoLignes(); C=confronter(E.mails,D); dessiner(); occupe=false; if(o.suivis&&window.PFSUIVIS) await PFSUIVIS.suite(o,PFSUIVIS.exemples(J),dessiner); return; }
      var t=await o.jeton(["Sites.Read.All"]), R=await Promise.all([tout(G+"InfoDossier/items?$expand=fields&$top=999",t),tout(G+"Planning/items?$expand=fields($select=Title,TypeInter,Quand,Lieu,Statut)&$top=999",t),tout(G+encodeURIComponent("Journal dossiers")+"/items?$expand=fields($select=Title,DossierID,Etape,Libelle,Etat,Motif,Quand)&$top=999",t)]);
      var garde=function(f){ return f&&(o.test?/SUPPRIMER/i.test(S(f.Title)):!/SUPPRIMER/i.test(S(f.Title))); }, F=function(L){ return L.map(function(i){ return i.fields; }).filter(garde); };
      D=defunts(R[0].filter(function(i){ return garde(i.fields); }),F(R[1])); J=F(R[2]);
      try{ C=await lireConfirmations(o,D); }catch(e){ o.brut=null; console.warn("confirmations Sarrebruck",e); }
      dessiner(); if(window.PFLU) PFLU.ok(box.id); if(window.PFSUIVIS) PFSUIVIS.suite(o,{info:R[0].filter(function(i){ return garde(i.fields); }),plan:F(R[1]),jou:J.slice(),sbr:o.brut},dessiner); }catch(e){ console.warn("sarrebruck",e); if(window.PFLU) PFLU.ko(box.id); } occupe=false; }
   box.addEventListener("click",async function(e){ var b=e.target.closest("[data-sbo]"); if(b){ e.preventDefault(); ouvrir(V[+b.dataset.sbo],o); return; }
     b=e.target.closest("[data-sbd]"); if(!b) return; var l=V[+b.dataset.sbd]; b.disabled=true;
     try{ await noter(l.x,(l.t==="dem"?"Sarrebruck : déjà demandé autrement":"Sarrebruck : bon déjà fait")+(b.dataset.dit?" ("+b.dataset.dit+")":""),l.t==="dem"?"dem=tel":"bon=1",o); PFCONFIRME.toast("✓ C'est noté"); charger(); }
     catch(y){ b.disabled=false; b.closest("[data-id]").querySelector("span").textContent="⚠️ "+dit(y); } });
   charger(); return {charger:charger}; }
 window.PFSBR={monter:monter,adresse:A,comparer:comparer,confronter:confronter,chercher:chercher,corpsSeul:corpsSeul,dates:dates,defunts:defunts,lignes:lignes,demande:demande,correction:correction,alerteNee:alerteNee};
})();
