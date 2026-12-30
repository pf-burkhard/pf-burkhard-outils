/* 22/12/2026 (l'agence : « que tout se confirme par écrit ») : 📭 un mail « Non remis » (adresse fausse) revient dans « À faire aujourd'hui ».
   Avant, l'avis était rangé dans « 8 - NOTIFS » par la règle Outlook et personne ne le voyait. On lit TOUS les dossiers de contact@
   (« Non remis… »), on retrouve la famille par son adresse au Journal, et la ligne reste jusqu'à ce que le mail reparte.
     Corriger → la bonne adresse, « Renvoyer » : le même mail, avec ses pièces jointes ; la nouvelle adresse est gardée au Journal.
     Plus de ligne : le même objet est reparti après l'avis (appli ou Outlook), ou « refus=… » est noté au Journal.
     23/12 (l'agence : « il n'y a rien pour les supprimer ») : « ✓ Réglé » sur chaque ligne = « refus=<avis>;refusee=<adresse> » au Journal (l'état et la date ; plus le prénom depuis le 30/12, avis réglementation) :
     elle part pour toute l'équipe, seulement pour cet avis-là ; un nouveau mail refusé fait une nouvelle ligne. « Annuler » = « refus=<avis>;annule=1 »,
     la dernière des deux compte. L'adresse refusée n'est plus proposée pour les mails suivants (PFMAILSFAM.adresse).
   Limite : une adresse qui existe mais qui est celle de quelqu'un d'autre ne revient jamais → on la fait épeler.
   Lecture : Mail.ReadWrite, comme lib/rappels.js ; pas encore accordé sur ce poste = rien ne s'affiche, rien ne se demande.
   Rien n'est supprimé ni déplacé dans la boîte. ?demo : une ligne inventée. ?test : seulement les défunts « SUPPRIMER TEST … ».

   30/12/2026 : UN ANTI-SPAM RETIENT NOTRE MAIL (plusieurs mairies ont Mailinblack). Quelques secondes après l'envoi, il répond « Re: <notre objet> » et demande un clic ;
   sans ce clic la mairie ne reçoit rien, et personne ne le voyait. Une ligne à l'accueil : « La mairie semble demander un clic pour recevoir ce mail ».
     Ouvrir l'avis → il s'ouvre dans Outlook, jamais le lien qu'il contient. C'est une personne qui clique, jamais l'appli.
     Un faux avis est un piège courant (avis réglementation du 30/12), donc rien, sauf si : l'expéditeur a exactement une des formes de PFPRIVE.antispam, et notre mail au même
     objet est parti moins de 2 heures avant. Le bouton, seulement si Microsoft a reconnu l'expéditeur et si l'avis vient du domaine du destinataire (ou de Mailinblack).
     Au nom d'une agglomération, il faut tout cela à la fois : son domaine est dans AGGLOS, l'avis nomme l'adresse à qui notre mail est parti moins de 2 minutes avant, et un seul
     mail est possible. S'il en manque une : « Avis à vérifier », on appelle, il n'y a rien à ouvrir.
     « Pas arrivé chez … » : un envoi à 3 adresses peut n'être retenu qu'à une. Ni vœux, ni envoi à plus de 5 adresses.
     Obsèques dans les 2 jours ouverts : la ligne passe devant tout le reste. Plus de ligne : sa réponse est arrivée, « ✓ C'est fait » (s'annule), ou les obsèques sont passées. Rien n'annonce qu'un mail est débloqué : on ne le suppose jamais.
     Au Journal : l'état et la date (« refus=<avis>;clic=1 »), sans prénom ni texte de l'avis.
     Lu seulement quand toute l'équipe a touché « J'ai compris » (PFPRIVE.ouvert), et à partir de ce jour-là. Un exemple : ?demo&mails. */
(function(){
 "use strict";
 if(window.PFREFUS) return;
 var M="https://graph.microsoft.com/v1.0/me/", BOITE="contact@pf-burkhard.fr", DEBUT=Date.parse("2026-12-20T00:00:00+01:00"), JOURS=14;
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 async function gx(m,u,t,b,h,n){ var r=await fetch(u,{method:m,headers:Object.assign({Authorization:"Bearer "+t},b?{"Content-Type":"application/json"}:{},h||{}),body:b?JSON.stringify(b):undefined});
  /* 30/12 : Microsoft est occupé (4 lectures à la fois par boîte) : une lecture attend un peu et recommence, 2 fois au plus ; un envoi, jamais */
  if(m==="GET"&&(n||0)<2&&/^(429|503|504)$/.test(r.status)){ var s=+(r.headers&&r.headers.get("Retry-After"))||1+2*(n||0); await new Promise(function(ok){ setTimeout(ok,Math.min(s,8)*1e3); }); return gx(m,u,t,b,h,(n||0)+1); }
  if(!r.ok) throw new Error(r.status+" "+(await r.text()).slice(0,160)); if(r.status===202||r.status===204) return {}; var x=await r.text(); return x?JSON.parse(x):{}; }
 async function tous(u,t){ var L=[],n=0; while(u&&n++<10){ var j=await gx("GET",u,t); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; } return L; }
 var objet=function(s){ return S(s).replace(/^(non remis|undeliverable|undelivered)\s*:?\s*/i,"").replace(/\s+/g," "); };
 /* la première adresse de l'avis = celle qui a refusé (accents compris : c'est parfois la cause) ; jamais la nôtre */
 var toutes=function(t){ return (S(t).match(/[^\s<>()\[\]:;,"«»]+@[^\s<>()\[\]:;,"«»]+/g)||[]).map(function(x){ return x.replace(/\.+$/,"").toLowerCase(); }).filter(function(x){ return !/@pf-burkhard\.fr$/.test(x); }); };
 function adresse(t){ return toutes(t)[0]||""; }
 var destis=function(m){ return (m.toRecipients||[]).concat(m.ccRecipients||[]).map(function(r){ return S(r.emailAddress&&r.emailAddress.address).toLowerCase(); }); };
 /* « ✓ Réglé » est noté pour cet avis, et pas annulé depuis */
 function reglee(J,id){ var mo=window.PFMAILSFAM.motif, R=J.filter(function(f){ return mo(f.Motif,"refus")===id; }).sort(function(u,v){ return Date.parse(u.Quand)-Date.parse(v.Quand); }).pop(); return !!R&&!mo(R.Motif,"annule"); }
 /* av = avis « Non remis », env = mails envoyés, J = Journal (fields) → les refus qui restent à régler (simple calcul, testable) */
 function calculer(a){ var av=a.avis||[], env=a.envoyes||[], J=a.jou||[], mo=window.PFMAILSFAM.motif, cle=window.PFMAILSFAM.cle, vu={}, out=[];
  av.map(function(m){ return {m:m,t:Date.parse(m.receivedDateTime),ob:objet(m.subject),a:adresse(m.bodyPreview)||adresse((m.body||{}).content)||destis(m).filter(function(x){ return !/@pf-burkhard\.fr$/.test(x); })[0]||""}; })
   .filter(function(x){ return x.a&&x.t>=DEBUT; }).sort(function(x,y){ return y.t-x.t; }).forEach(function(x){
    var k=(x.a+"|"+x.ob).toLowerCase(); if(vu[k]) return; vu[k]=1;
    var id=x.t.toString(36);
    if(reglee(J,id)) return;
    /* reparti depuis : même objet, envoyé après l'avis, et pas refusé à son tour (un nouvel avis fait sa propre ligne, plus récente) */
    if(env.some(function(e){ return objet(e.subject)===x.ob&&Date.parse(e.sentDateTime)>x.t; })) return;
    var f=J.filter(function(f){ return mo(f.Motif,"mail").toLowerCase()===x.a; }).sort(function(u,v){ return Date.parse(v.Quand)-Date.parse(u.Quand); })[0];
    /* une autre adresse a servi pour cette famille depuis l'avis : c'est réglé */
    if(f&&J.some(function(g){ return cle(g.Title)===cle(f.Title)&&mo(g.Motif,"mail")&&mo(g.Motif,"mail").toLowerCase()!==x.a&&Date.parse(g.Quand)>x.t; })) return;
    var o=env.filter(function(e){ return objet(e.subject)===x.ob&&destis(e).indexOf(x.a)>=0&&Date.parse(e.sentDateTime)<=x.t+6e4; }).sort(function(u,v){ return Date.parse(v.sentDateTime)-Date.parse(u.sentDateTime); })[0];
    out.push({k:"ref:"+id,type:"refus",ico:"📭",titre:"Mail pas arrivé",id:id,adresse:x.a,objet:x.ob,lien:x.m.webLink||"",envoi:o?o.id:"",nom:f?S(f.Title):"",sous:x.ob}); });
  return out; }

 /* ---------- 30/12/2026 : un anti-spam retient notre mail ---------- */
 var VOEUX=/\bv(?:oe|œ)ux\b|bonne ann[ée]e|joyeu(?:x|ses?) (?:f[êe]tes|no[ëe]l)/i, MAIRIE=/mairie|commune(?!s)|etat[^a-z]?civil|(^|[^a-z])ville([^a-z]|$)/i;
 var APRES=/\burnes?\b|cendres|columbarium|travaux|monument|gravure|plaque|facture|devis|concession/i;   /* ces mails-là servent encore après les obsèques */
 /* domaines d'agglomération vérifiés à la main, un par un, en appelant la mairie (ex. "agglo-exempleville.example"). Vide : un avis à ce nom est toujours « à vérifier » */
 var AGGLOS=[];
 var sujet=function(s){ return S(s).replace(/^(re\s*:\s*)+/i,"").replace(/\s+/g," ").toLowerCase(); }, dom=function(a){ return S(a).split("@")[1]||""; };
 var dehors=function(m){ return destis(m).filter(function(x,i,L){ return x&&!/@pf-burkhard\.fr$/.test(x)&&L.indexOf(x)===i; }); };
 /* à quel défunt est ce mail : la trace du mail parti d'Outlook (lib/mairie-suivi.js), sinon le seul nom connu dont tous les mots sont dans l'objet ; jamais deviné */
 function pourQui(e,J,noms){ var mo=window.PFMAILSFAM.motif, iso=new Date(e.sentDateTime).toISOString(), M={}, L=[], f=J.filter(function(f){ return mo(f.Motif,"le").indexOf(iso+"/")===0; })[0];
  if(f) return {nom:S(f.Title),ou:mo(f.Motif,"ou")};
  PFNOM.norm(e.subject).split(" ").forEach(function(w){ M[w]=1; });
  (noms||[]).forEach(function(n){ var w=PFNOM.cle(S(n).replace(/^SUPPRIMER TEST\s+/i,"")).split(" "); if(w.length>1&&w.every(function(x){ return M[x]; })&&!L.some(function(y){ return y.w.join()===w.join(); })) L.push({n:S(n),w:w}); });
  L.sort(function(x,y){ return y.w.length-x.w.length; });   /* « Jean-Marie » contient « Jean » : le nom le plus complet ; deux personnes : aucune */
  return {nom:L.length&&L.slice(1).every(function(y){ return y.w.length<L[0].w.length&&y.w.every(function(x){ return L[0].w.indexOf(x)>=0; }); })?L[0].n:"",ou:""}; }
 /* avis = réponses d'anti-spam, envoyes = nos mails, jou = Journal, noms = les défunts connus, agglos = AGGLOS (contrôles) → les mails retenus qui restent à régler (simple calcul, testable) */
 function retenus(a){ var env=a.envoyes||[], J=a.jou||[], vu={}, out=[];
  (a.avis||[]).map(function(m){ var de=S(m.from&&m.from.emailAddress&&m.from.emailAddress.address).toLowerCase(); return {m:m,de:de,s:PFPRIVE.antispam(de),t:Date.parse(m.receivedDateTime),ob:sujet(m.subject)}; })
   .filter(function(x){ return x.s&&x.t&&x.ob&&!VOEUX.test(x.ob); }).sort(function(x,y){ return y.t-x.t; }).forEach(function(x){
    var N=toutes((x.m.body||{}).content).concat(toutes(x.m.bodyPreview)), nommes=function(e){ return dehors(e).filter(function(y){ return N.indexOf(y)>=0; }); }, apres=function(e){ return x.t-Date.parse(e.sentDateTime); };
    var C=env.filter(function(e){ return sujet(e.subject)===x.ob&&apres(e)>-12e4&&apres(e)<72e5; }).sort(function(u,v){ return apres(u)-apres(v); }), e=C.filter(function(y){ return nommes(y).length; })[0]||C[0]; if(!e) return;
    var D=dehors(e), n=nommes(e), ad=n.length===1?n[0]:D.length===1?D[0]:""; if(!D.length||D.length>5) return;
    var k=(ad||D.join())+"|"+x.ob, id=x.t.toString(36), cli=x.s[1]||"", sien=dom(ad||D[0]), q; if(vu[k]) return; vu[k]=1; if(reglee(J,id)) return;
    q=pourQui(e,J,a.noms);
    out.push({k:"ref:"+id,type:"refus",retenu:1,ico:"📭",id:id,t:x.t,parti:Date.parse(e.sentDateTime),adresse:ad,dest:D,objet:S(e.subject).replace(/\s+/g," "),lien:S(x.m.webLink),avis:x.m.id,de:dom(x.de),conv:e.conversationId||"",nom:q.nom,ou:q.ou,mairie:!!q.ou||MAIRIE.test(ad||D.join(" ")),
     bon:!cli||cli===sien||("."+cli).slice(-sien.length-1)==="."+sien||("."+sien).slice(-cli.length-1)==="."+cli||((a.agglos||AGGLOS).indexOf(cli)>=0&&n.length===1&&C.length===1&&apres(e)>=0&&apres(e)<12e4)}); });   /* une agglomération : sa liste, l'adresse nommée, juste avant, un seul mail possible */
  return out; }
 /* Microsoft a-t-il reconnu l'expéditeur ? On ne lit que son verdict à lui, le premier ; un autre plus bas peut avoir été écrit par n'importe qui */
 function reconnu(H,de){ var h=(H||[]).filter(function(x){ return /^authentication-results$/i.test(S(x.name)); })[0], v=S(h&&h.value).toLowerCase(), f=(/header\.from=([^\s;]+)/.exec(v)||[])[1];
  return !!f&&f===de&&(/\bdmarc=(best ?guess ?)?pass\b/.test(v)||/\bcompauth=pass\b/.test(v)); }
 /* sa réponse, arrivée après l'avis dans la même conversation : notre mail est bien arrivé */
 function repondu(L,l){ return L.some(function(m){ var a=S(m.from&&m.from.emailAddress&&m.from.emailAddress.address).toLowerCase(); if(m.isDraft||!a||/@pf-burkhard\.fr$/.test(a)||PFPRIVE.antispam(a)||!(Date.parse(m.receivedDateTime)>l.t)) return false;
   return l.dest.length===1||a===l.adresse||(!!l.adresse&&dom(a)===dom(l.adresse)&&l.dest.filter(function(y){ return dom(y)===dom(a); }).length===1); }); }
 async function lireAvis(t){ var de=new Date(Math.max(PFPRIVE.depuis(),Date.now()-JOURS*864e5)).toISOString(), Q=["invitations.mailinblack.com","@servantispam.","@mib."], H={Prefer:'outlook.body-content-type="text"'};
  var lis=function(u){ return PFPRIVE.suite({get:function(v){ return gx("GET",v,t,null,H); },url:u+"&$top=50",sel:"id,subject,receivedDateTime,from,bodyPreview,body,webLink,parentFolderId"}); }, L;
  try{ L=await lis(M+"messages?$filter="+encodeURIComponent("receivedDateTime ge "+de+" and ("+Q.map(function(q){ return "contains(from/emailAddress/address,'"+q+"')"; }).join(" or ")+")")); }
  catch(e){ L=await lis(M+"messages?$search="+encodeURIComponent('"'+Q.map(function(q){ return "from:"+q.replace(/^@|\.$/g,""); }).join(" OR ")+'"')); }   /* même recherche, écrite autrement (comme lib/sarrebruck.js) */
  return L.filter(function(m){ return Date.parse(m.receivedDateTime)>=Date.parse(de); }); }
 var SURS={};
 async function suivre(L,o,t){ var R=[], T=null, l, i; if(L.length&&window.PFOUVRE) try{ T=await PFOUVRE.annuaire(o.jeton); }catch(e){ console.warn("annuaire",e); }
  for(i=0;i<L.length;i++){ l=L[i];
   if(l.conv) try{ if(repondu(await PFPRIVE.suite({get:function(u){ return gx("GET",u,t); },url:M+"messages?$filter="+encodeURIComponent("conversationId eq '"+l.conv.replace(/'/g,"''")+"'")+"&$top=50",sel:"id,subject,receivedDateTime,from,isDraft,parentFolderId"}),l)) continue; }catch(e){ console.warn("réponse",e); }   /* pas lue : la ligne reste */
   if(SURS[l.avis]===undefined) try{ SURS[l.avis]=reconnu((await gx("GET",M+"messages/"+encodeURIComponent(l.avis)+"?$select=internetMessageHeaders",t)).internetMessageHeaders,l.de); }catch(e){ console.warn("avis",e); }
   l.sur=l.bon&&SURS[l.avis]===true&&/^https:\/\/outlook\./i.test(l.lien); l.tel=T?tel(l,T):""; R.push(l); }
  return R; }
 /* de quelle commune est cette mairie : celle qui est notée, celle de l'objet (« Mairie de X – … »), sinon celle de l'adresse ; puis son téléphone dans l'Annuaire */
 function communes(l){ var d=dom(l.adresse).replace(/\.[a-z]+$/,""), m=/^(?:test – )?mairie (?:de |d['’]|du |des )?(.+?) – /i.exec(l.objet), net=function(x){ return S(x).replace(/mairie|commune|etat-?civil|contact|accueil|(^|[^a-z])(ville|de|d)(?=[^a-z]|$)/g," ").replace(/[^a-z]+/g," ").trim(); };
  return l.mairie?[l.ou,m&&m[1],net(d),net(l.adresse.split("@")[0])].map(S).filter(Boolean):[]; }
 function tel(l,trouver){ var r; communes(l).some(function(c){ return (r=trouver(c)); }); return r?S(r.tel):""; }
 /* Q = les étapes de ce défunt au Planning. Les obsèques sont passées : le mail ne sert plus. Dans les 2 jours ouverts : la ligne passe devant. */
 function passee(l,Q){ var now=Date.now(), E=Q.filter(function(f){ return /^(Mise en bière|Cérémonie|Convoi|Crémation|Inhumation)$/.test(f.TypeInter)&&Date.parse(f.Quand); }), V=E.filter(function(f){ return f.Statut!=="Fait"&&Date.parse(f.Quand)>now; }).map(function(f){ return Date.parse(f.Quand); });
  if(!V.length) return !!E.length&&!APRES.test(l.objet)&&E.some(function(f){ return Date.parse(f.Quand)>l.t; });
  var s=window.PFPLUS?PFPLUS.matin(2):new Date(now+2*864e5), q=Math.min.apply(null,V); s.setHours(24,0,0,0); if(q<+s) l.lim=new Date(q).toISOString(); return false; }
 var quand=function(t){ var d=new Date(t), j=function(x){ return new Date(x).setHours(0,0,0,0); }, n=Math.round((j(Date.now())-j(d))/864e5); return (n<1?"aujourd'hui":n<2?"hier":"le "+d.getDate()+"/"+String(d.getMonth()+1).padStart(2,"0"))+" à "+d.getHours()+" h"+(d.getMinutes()?" "+String(d.getMinutes()).padStart(2,"0"):""); };
 /* la ligne de l'accueil (lib/mails-familles.js la pose dans sa boîte) */
 function ligne(l,o){ var la=l.mairie?"la mairie":"le destinataire", ob=(/^(?:TEST – )?Mairie .+? – \d{4}-\d\d-\d\d – (.+?) – /.exec(l.objet)||[])[1]||l.objet, nu=S(l.tel).replace(/[^\d+]/g,"");
  var T=l.tel?'<a href="tel:'+esc(nu)+'">'+esc(l.tel)+'</a>':"";
  if(document.head&&!document.getElementById("pfrCss")){ var st=document.createElement("style"); st.id="pfrCss"; document.head.appendChild(st);   /* la précaution, sur toute la largeur sous les boutons ; une ligne fermée ou mise de côté ne la montre pas */
   st.textContent=".fb>div>.pfrN{flex:1 1 100%;grid-column:1/-1;order:9;margin:0;font-size:15px;line-height:1.4;color:#5f5f66}.fb>div>.pfrN a{color:#0062c4;font-weight:600;white-space:nowrap;text-decoration:none}.haut .fb>div[data-retenu]:not(.pfg-ux):is(.pfg-on,.pfl-o){flex-wrap:wrap}.fb>.pfg-ux>.pfrN{flex:none;margin-top:-6px;font-size:16px}.fb>.pfl:not(.pfl-o)>.pfrN,.fb>.pfpt-c>.pfrN{display:none}@media(min-width:1180px){.fb>div:not(.pfg-ux)>.pfrN{padding-left:48px}}"; }
  return '<div data-k="'+esc(l.k)+'" data-retenu'+(l.lim?' data-haut data-lim="'+esc(l.lim)+'"':'')+'><i>'+l.ico+'</i><div><b>'+(l.sur?la.charAt(0).toUpperCase()+la.slice(1)+" semble demander un clic pour recevoir ce mail":"Avis à vérifier : ce mail n'est peut-être pas arrivé")+(l.sansNom?'':' : '+esc(l.defunt))+'</b>'
   +'<span>'+esc(ob.length>90?ob.slice(0,88)+"…":ob)+", envoyé "+quand(l.parti)+'</span><span>'+(l.sur?"Pas arrivé chez ":"Chez ")+esc(l.adresse||"un des destinataires")+'</span></div><div class="ac">'
   +(l.sur?'<a class="pr" href="'+esc(l.lien||"#")+'" target="_blank" rel="noopener noreferrer" data-avis="'+esc(l.k)+'">Ouvrir l\'avis</a>':nu?'<a class="pr" href="tel:'+esc(nu)+'">Appeler '+la+'</a>':'<a class="pr" href="'+esc(((window.PFCONFIRME||{}).BASE||"")+"annuaire/"+(o&&o.demo?"?demo=1":""))+'#rech" data-annu="'+esc(communes(l)[0]||"")+'">Trouver le numéro</a>')
   +'<button data-refok="'+esc(l.k)+'">✓ Réglé</button></div>'
   +'<p class="pfrN">'+(l.sur?"Cette page ne doit demander ni mot de passe ni paiement. Un doute ? Appelez "+la:"N'ouvrez pas l'avis. Appelez "+la+" pour savoir si ce mail est arrivé")+(T?" : "+T:".")+'</p></div>'; }
 async function lire(o,J,fiche,noms){ var A; if(window.PFJOURNAL&&PFJOURNAL.attente) J=J.concat(PFJOURNAL.attente().map(function(y){ return y.f||{}; }));   /* « Réglé » noté sans réseau : la trace attend sur ce poste, elle compte déjà ici */
  if(o.demo) A=[{k:"ref:demo",type:"refus",ico:"📭",titre:"Mail pas arrivé",id:"demo",adresse:"famille.modele@exmple.fr",objet:"Crémation de Madame Claire MODÈLE : jeudi à 15 h",sous:"Crémation : jeudi à 15 h",nom:"Claire MODÈLE",envoi:"demo"}]
   .concat(/[?&]mails\b/.test(location.search)?[exemple()]:[]).filter(function(l){ return !JOUE[l.id]; });
  else { var t=await o.jeton(["Mail.ReadWrite"]), me=await gx("GET",M.slice(0,-1)+"?$select=mail,userPrincipalName",t); if([me.mail,me.userPrincipalName].map(function(x){ return S(x).toLowerCase(); }).indexOf(BOITE)<0) return [];
   var de=new Date(Math.max(DEBUT,Date.now()-JOURS*864e5)).toISOString();
   var av=await PFPRIVE.suite({get:function(u){ return gx("GET",u,t); },url:M+"messages?$filter="+encodeURIComponent("receivedDateTime ge "+de+" and startswith(subject,'Non remis')")+"&$top=50",sel:"id,subject,receivedDateTime,bodyPreview,body,toRecipients,webLink,parentFolderId",max:20});   /* 27/12 : « personnel », « privé » : seul l'objet est lu */
   var as=[], rate=null; if(PFPRIVE.ouvert()) try{ as=await lireAvis(t); }catch(e){ rate=e; }   /* pas lu : les « Non remis » viennent quand même, et la page dit qu'elle n'a pas tout lu */
   if(!av.length&&!as.length){ if(rate) throw rate; (window.PFVERIF=window.PFVERIF||{}).refus=Date.now(); return []; }
   var env=await PFPRIVE.periode({get:function(u){ return gx("GET",u,t); },base:"me/mailFolders/sentitems/messages",champ:"sentDateTime",de:Date.parse(de)-2*864e5,max:20,sel:"id,subject,sentDateTime,toRecipients,ccRecipients,parentFolderId"+(as.length?",conversationId":"")});
   A=calculer({avis:av,envoyes:env,jou:J}); if(as.length) A=(await suivre(retenus({avis:as,envoyes:env,jou:J,noms:noms}),o,t)).concat(A); if(!rate) (window.PFVERIF=window.PFVERIF||{}).refus=Date.now(); }
  var R=A.map(function(l){ if(l.nom) fiche(l,l.nom); else { l.defunt=l.adresse; l.sansNom=true; } l.mail=""; return l; })
   .filter(function(l){ return o.test?/SUPPRIMER/i.test(l.nomDossier||""):!/SUPPRIMER/i.test(l.nomDossier||""); }); R.rate=rate; return R; }
 var JOUE={};   /* ?demo : ce qui a été réglé pendant la visite */
 function exemple(){ var t=new Date(), q=new Date(Date.now()+864e5); t.setHours(8,30,0,0); if(t>Date.now()) t.setDate(t.getDate()-1); t=+t; q.setHours(9,30,0,0);
  return {k:"ref:"+t.toString(36),type:"refus",retenu:1,sur:1,ico:"📭",id:t.toString(36),t:t+4e3,parti:t,adresse:"etat-civil@exempleville.example",dest:[],objet:"Mairie de Exempleville – 2027-01-01 – Demande d'inhumation – DUPONT Jean",lien:"",nom:"Jean DUPONT",mairie:true,tel:"03 00 00 00 00",lim:q.toISOString()}; }
 /* le corps du mail d'origine, sans la signature (elle est remise par la fenêtre ou par la lettre) */
 function sansSignature(h){ var d=new DOMParser().parseFromString(S(h),"text/html"); [].forEach.call(d.querySelectorAll("script,style,meta,link,title"),function(x){ x.remove(); });
  var w=d.createTreeWalker(d.body,4), n; while((n=w.nextNode())) if(/bien cordialement/i.test(n.nodeValue)){ var r=d.createRange(); r.setStartBefore(n); r.setEndAfter(d.body.lastChild); r.deleteContents(); break; }
  [].forEach.call(d.querySelectorAll("*"),function(x){ [].slice.call(x.attributes).forEach(function(a){ if(/^on/i.test(a.name)||/^\s*javascript:/i.test(a.value)) x.removeAttribute(a.name); }); });
  return d.body.innerHTML; }
 /* qui = une personne renvoie le mail : son prénom, comme pour tout envoi. « ✓ Réglé » et « Annuler » : l'état et la date, jamais le prénom (écran « J'ai compris ») */
 function noter(l,o,lib,mo,qui){ return PFJOURNAL.noter({nom:l.nomDossier||l.adresse,etape:"MAIL",libelle:lib,etat:"Fait",par:qui?(window.PFQUI&&PFQUI.get())||o.qui||"":false,motif:mo},o).then(function(r){ if(o.demo) JOUE[l.id]=!/annule=1/.test(mo); return r; }); }
 /* un mail retenu : l'adresse est bonne, elle n'est jamais notée comme refusée */
 function regle(l,o){ return l.retenu?noter(l,o,"Mail retenu par "+(l.mairie?"la mairie":"l'anti-spam")+", réglé","refus="+l.id+";clic=1"):noter(l,o,"Mail pas arrivé, réglé","refus="+l.id+";refusee="+l.adresse); }
 function annuler(l,o){ return noter(l,o,l.retenu?"Mail retenu par "+(l.mairie?"la mairie":"l'anti-spam")+", alerte remise":"Mail pas arrivé, alerte remise","refus="+l.id+";annule=1"); }
 /* « ✓ Alerte retirée · Annuler », 10 secondes ; ensuite la trace reste au Journal */
 function barre(l,o,remise){ var v=document.getElementById("pfRefBarre"); if(v) v.remove(); var d=document.createElement("div"); d.id="pfRefBarre"; d.setAttribute("role","status");
  d.style.cssText="position:fixed;left:50%;bottom:calc(28px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;align-items:center;gap:6px;background:#fff;color:#1f2f4d;border-radius:16px;padding:6px 8px 6px 18px;font:600 16px -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;z-index:10001;box-shadow:0 8px 30px rgba(29,43,74,.25);white-space:nowrap";
  d.innerHTML='<style>#pfgToast{display:none!important}</style><span>✓ Alerte retirée</span><button type="button" style="font:inherit;color:#0071e3;background:none;border:0;min-height:44px;padding:0 12px;cursor:pointer">Annuler</button>';
  document.body.appendChild(d); var fin=setTimeout(function(){ d.remove(); },10000);
  d.querySelector("button").addEventListener("click",function(){ var b=this; clearTimeout(fin); b.disabled=true; annuler(l,o).then(function(){ d.remove(); remise(); }).catch(function(e){ b.disabled=false; window.PFCONFIRME.toast("⚠️ Pas annulé : "+(e.message||e)); }); }); }
 async function ouvrir(l,o,fini){ var C=window.PFCONFIRME, html="", pj=[];
  try{ if(o.demo) html="<p>Bonjour "+esc(l.salut)+",</p><p>La crémation de <b>"+esc(l.qui)+"</b> aura lieu <b>jeudi à 15 h</b>, au <b>crématorium de Sarrebruck</b>.</p><p>Prenez soin de vous.</p>";
   else if(l.envoi){ var t=await o.jeton(["Mail.ReadWrite"]), m=await gx("GET",M+"messages/"+l.envoi+"?$select=body",t); html=sansSignature(m.body&&m.body.content);
    pj=(await gx("GET",M+"messages/"+l.envoi+"/attachments",t)).value.filter(function(a){ return a["@odata.type"]==="#microsoft.graph.fileAttachment"&&a.contentId!=="logo-pfb"; })
     .map(function(a){ return {"@odata.type":a["@odata.type"],name:a.name,contentType:a.contentType,contentBytes:a.contentBytes,isInline:!!a.isInline,...(a.contentId?{contentId:a.contentId}:{})}; }); } }
  catch(e){ console.warn("mail refusé",e); }
  if(!html){ C.toast("⚠️ Le mail d'origine n'est pas retrouvé : il s'ouvre dans Outlook."); if(l.lien) window.open(l.lien,"_blank"); return; }
  C.ouvrir(Object.assign({},l,{type:"renvoi",html:html,pj:pj,mail:"",refuse:l.adresse,titreF:"📭 Mail pas arrivé",ico:""}),{demo:o.demo,test:o.test,jeton:o.jeton,qui:o.qui,
   noter:async function(c){ await noter(l,o,c.voie==="mail"?"Mail renvoyé à la famille":"Lettre à la famille : "+l.objet,c.motif+";refus="+l.id,true); fini(); }}); }
 window.PFREFUS={lire:lire,calculer:calculer,retenus:retenus,reconnu:reconnu,repondu:repondu,passee:passee,tel:tel,ligne:ligne,ouvrir:ouvrir,regle:regle,annuler:annuler,barre:barre,adresse:adresse,objet:objet,sansSignature:sansSignature};
})();
