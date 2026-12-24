/* 22/12/2026 (l'agence, carte « Les stocks d'abord » : stock + commande SIMO, sans attendre AVA, un seul comptage au départ).
   LE STOCK DES CERCUEILS, CAPITONS ET EMBLÈMES : les calculs et la lecture / écriture. L'écran est stock.html ; l'Info de dossier affiche
   seulement le stock à côté du choix (PFSTOCK.monter).

   Ce qui SORT n'est jamais saisi ici : c'est le Cercueil / Capiton / Emblème déjà rempli dans l'Info de dossier (liste « InfoDossier »).
   Le stock est donc recalculé à chaque lecture. Un choix changé ou effacé corrige le stock tout seul, jamais de double compte.
   Ce qui RENTRE : la livraison confirmée dans stock.html.

   Rangé dans l'espace de l'agence : liste SharePoint « Cache appli », ligne Titre « stock », colonne Json. Aucune liste ni colonne créée :
     {v:1, le:"ISO du comptage", mail:"adresse de SIMO",
      b:{article:quantité de base},  voulu:{article:stock voulu},
      x:{n° de dossier:1}            dossiers déjà partis avant le comptage (ou soldés depuis plus de 60 jours) : ne comptent plus
      s:{n° de dossier:{n,a,d}}      sorties figées une fois la mise en bière passée (un dossier effacé plus tard ne remonte pas le stock)
      dc:{n° de dossier:"articles déclarés à SIMO"},
      c:[{id,le,par,env,sem,liv,l:[{k,n,a:[articles à livrer],x:[vendus, pas à remplacer]} ou {a:[article],q}],recu}]}
   23/12/2026 (l'agence : « un vrai truc de gestion de stock », « juste SIMO et FUNICO »), ajouts, tous facultatifs (v reste à 1) :
      mails:{fournisseur:[adresses]}, seuil:{article:n} commander quand il en reste n (sinon : dès qu'un article part),
      ret:[{a,f,le}] abîmés à rendre, non:[mails d'Outlook déjà examinés], c[].f fournisseur de la commande (SIMO si absent).
   Fournisseurs : SIMO et FUNICO (lib/articles.js, FICHE). Un article suivi depuis le 23/12 et jamais compté reste « à compter » : jamais commandé tout seul.
   Déclassés et exposition ne sont pas suivis ici. Une seule réserve pour les 2 agences.
   Aucune quantité, aucun nom, aucune adresse dans ce fichier (le code est public).
   ?demo : exemples inventés, rien lu ni écrit · ?test : ligne « SUPPRIMER TEST stock », seulement les dossiers SUPPRIMER TEST. */
(function(){ if(window.PFSTOCK) return;
 var L="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";
 var CA=L+encodeURIComponent("Cache appli")+"/items", INFO=L+"InfoDossier/items";
 var CHAMPS="id,DossierID,Title,Cercueil,Capiton,Embleme,MEBDate,MEBHeure,PrisLe,Obseques";
 var Q=new URLSearchParams(location.search), TEST=Q.has("test"), DEMO=Q.has("demo");
 try{ if(sessionStorage.getItem("pfb_demo")==="1") DEMO=true; }catch(e){}
 var TITRE=TEST?"SUPPRIMER TEST stock":"stock", J=86400000, GARDE=60, KDEMO="pfb_stock_demo";
 /* fournisseur à confirmer : montrés « à part », jamais commandés tout seuls */
 var HORS=/d[ée]class[ée]/i, HORS_LISTE=["Bois blanc","Clairière 195"];
 var A=window.PFART, REF=function(x){ return A.ref(x); };
 var GROUPES=[["Cercueils",A.CERC.filter(function(x){ return !HORS.test(x)&&HORS_LISTE.indexOf(x)<0; })],["Capitons",A.CAP.slice()],["Emblèmes",A.EMB.filter(function(x){ return x!=="Aucun"; }).map(REF)]];
 var FOURN=["SIMO","FUNICO"], FI=A.FICHE||{}, NEUFS=["Aggloméré 195","ECO","Cène","AMBRE"];
 function infoArt(a){ return FI[a]||{}; }
 function chez(a){ return infoArt(a).f||"SIMO"; }
 /* une commande notée avant qu'un article change de fournisseur : on ne compare que ce qui est chez SIMO, sinon elle repartirait */
 function deSimo(d){ return d===undefined?d:d.split(" + ").filter(function(a){ return a&&(groupe(a)<0||chez(a)==="SIMO"); }).join(" + "); }
 function suivi(st,a){ return NEUFS.indexOf(a)<0||a in st.b; }
 var ALIAS={"agglo195":"Aggloméré 195","agglomere":"Aggloméré 195","pinombre":"Parisien Pin Ombré","trelaze":"Trélazé 1"};
 function sa(x){ return String(x==null?"":x).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,""); }
 function copie(x){ return JSON.parse(JSON.stringify(x)); }
 /* un texte saisi → notre article suivi (g : 0 cercueil, 1 capiton, 2 emblème), sinon "" */
 function article(g,v){ var q=sa(v), T=GROUPES[g][1]; if(!q) return "";
   if(g===2){ var e=A.trouve(A.EMB,v); return e&&e!=="Aucun"?REF(e):T.find(function(x){ return sa(x)===q; })||""; }
   return T.find(function(x){ return sa(x)===q; })||(ALIAS[q]&&T.indexOf(ALIAS[q])>=0?ALIAS[q]:"")
     ||(g===1&&T.find(function(x){ return sa(x.split(" ")[0])===sa(String(v).trim().split(/\s+/)[0]); }))||""; }
 function groupe(a){ return GROUPES.findIndex(function(g){ return g[1].indexOf(a)>=0; }); }
 function libelle(a){ return A.EMB.find(function(x){ return REF(x)===a; })||a; }

 /* ---------- dates ---------- */
 function pad(n){ return String(n).padStart(2,"0"); }
 function iso(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
 function quand(jour,heure){ var j=PFDATE.jour(jour); if(!j) return 0;   /* « 23/12/2026 » ou « mercredi 23 décembre » (lib/date-mots.js) */
   var h=/(\d{1,2})\s*[:h]\s*(\d{2})?/i.exec(String(heure||"")); return new Date(j.getFullYear(),j.getMonth(),j.getDate(),h?+h[1]:23,h?+(h[2]||0):59).getTime(); }
 function semaine(d){ var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+3-(d.getDay()+6)%7), y=new Date(x.getFullYear(),0,4);
   return 1+Math.round(((x-y)/J-3+(y.getDay()+6)%7)/7); }
 /* le camion passe le mardi : le prochain mardi à 3 jours ou plus (commande du jeudi ou du vendredi → mardi suivant) */
 function livraison(d){ var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+3); while(x.getDay()!==2) x.setDate(x.getDate()+1); return x; }

 /* ---------- les sorties : une par dossier ---------- */
 function sorties(st,infos,now){ now=now||Date.now(); var der={}, noms={}, R=[];
   infos.forEach(function(f){ var k=String(+f.DossierID||"i"+f.id); if(!der[k]||+f.id>+der[k].id) der[k]=f; });
   Object.keys(der).forEach(function(k){ var f=der[k]; if(st.x[k]) return;
     var a=[article(0,f.Cercueil),article(1,f.Capiton),article(2,f.Embleme)], t=quand(f.MEBDate,f.MEBHeure), pris=Date.parse(f.PrisLe||"")||0;
     noms[sa(f.Title)]=1;
     var part=String(f.Cercueil||"").trim()&&!a[0]?String(f.Cercueil).trim():"";
     if(!a.some(Boolean)&&!part) return;
     R.push({k:k,id:f.id,n:f.Title,a:a.filter(Boolean),g:a,txt:[f.Cercueil,f.Capiton,f.Embleme].map(function(x){ return String(x||"").trim(); }),part:part,t:t,parti:t?t<now:!!pris&&now-pris>15*J}); });
   Object.keys(st.s).forEach(function(k){ if(der[k]||st.x[k]||noms[sa(st.s[k].n)]) return; var z=st.s[k]; R.push({k:k,n:z.n,a:z.a,part:"",t:Date.parse(z.d)||0,parti:true}); });
   return R.sort(function(p,q){ return (p.t||9e15)-(q.t||9e15); }); }
 /* {article:{la: dans la réserve, res: réservés, libre, route: en commande, voulu, seuil, suivi, f}} */
 function etat(st,infos,now){ var E={}, S=sorties(st,infos,now), se=st.seuil||{};
   GROUPES.forEach(function(g){ g[1].forEach(function(a){ var v=+st.voulu[a]||0; E[a]={la:+st.b[a]||0,res:0,route:0,voulu:v,seuil:a in se?+se[a]:v-1,suivi:suivi(st,a),f:chez(a)}; }); });
   S.forEach(function(s){ s.a.forEach(function(a){ if(E[a]){ if(!s.parti) E[a].res++; else if(E[a].suivi) E[a].la--; } }); });
   st.c.forEach(function(c){ if(!c.recu) c.l.forEach(function(l){ l.a.forEach(function(a){ if(E[a]) E[a].route+=l.q||1; }); }); });
   Object.keys(E).forEach(function(a){ var e=E[a]; e.libre=e.la-e.res; });
   return {art:E,sorties:S}; }
 /* La commande d'un fournisseur, remplie toute seule : les mises en bière faites, avec leur nom (SIMO), puis ce qui manque pour le stock.
    o (les touches de l'écran) : ok:{dossier:1} une mise en bière à venir ajoutée maintenant · off:{"dossier|article":true/false} ne pas / quand même remplacer ·
    adj:{article:±n} · deja:1 la commande est partie autrement : le stock part de zéro, on ne garde que ce qui était sur le bon.
    Une mise en bière à venir part d'elle-même si l'article n'est ni dans la réserve ni en commande. */
 function proposer(st,infos,f,o,now){ o=o||{}; f=f||"SIMO"; var X=etat(st,infos,now), E=X.art, dispo={}, reste={}, noms=[], part=[], attente=[], ok=o.ok||{}, off=o.off||{}, adj=o.adj||{}, SI=f==="SIMO";
   var mien=function(a){ return E[a]&&E[a].f===f&&E[a].suivi; };
   Object.keys(E).forEach(function(a){ if(mien(a)) dispo[a]=E[a].la+E[a].route; });
   var L=X.sorties.filter(function(s){ var m=s.a.filter(mien), sig=m.join(" + "), dit=SI&&deSimo(st.dc[s.k])===sig;
     s.m=m; s.sig=sig; if(SI&&s.part&&!st.dc[s.k]) part.push({n:s.n,t:s.part});
     if(!s.parti) s.a.forEach(function(x){ if(E[x]&&E[x].f===f&&!E[x].suivi) part.push({n:s.n,t:x+" (à compter dans Stock)"}); });
     if(s.parti) return m.length&&!dit;
     var manque=m.filter(function(a){ return dispo[a]<=0; }); m.forEach(function(a){ dispo[a]--; });
     s.vite=manque.length>0; s.pris=!SI||dit||s.vite||!!ok[s.k]||!!st.dc[s.k];
     if(m.length&&!s.pris) attente.push({k:s.k,n:s.n,t:s.t,a:m});
     return m.length&&!dit&&s.pris; });
   Object.keys(E).forEach(function(a){ if(!mien(a)) return; var vu=E[a].la+E[a].route-X.sorties.filter(function(s){ return !s.parti&&s.pris&&s.a.indexOf(a)>=0; }).length; reste[a]=vu<=E[a].seuil?Math.max(0,E[a].voulu-vu):0; });
   if(SI) L.forEach(function(s){ noms.push({k:s.k,id:s.id,n:s.n,sig:s.sig,corr:!!st.dc[s.k],avenir:!s.parti,vite:!!s.vite,g:s.g||null,txt:s.txt||null,
     a:s.m.map(function(a){ var b=reste[a]>0, k=s.k+"|"+a; if(b) reste[a]--; return {a:a,r:k in off?!off[k]:b||!!o.deja}; })}); });
   var niv=[]; GROUPES.forEach(function(g){ g[1].forEach(function(a){ if(!mien(a)) return; var q=Math.max(0,(o.deja?0:reste[a])+(+adj[a]||0)); if(q||a in adj||o.deja&&reste[a]) niv.push({a:a,q:q}); }); });
   return {f:f,noms:noms,niveau:niv,part:part,attente:attente,n:noms.reduce(function(t,x){ return t+x.a.filter(function(y){ return y.r; }).length; },0)+niv.reduce(function(t,x){ return t+x.q; },0)}; }
 /* avant chaque écriture : les mises en bière passées sont figées ; après 60 jours elles entrent dans la base (le nom s'efface) */
 function figer(st,infos,now){ now=now||Date.now();
   sorties(st,infos,now).forEach(function(s){ if(s.parti&&s.a.length) st.s[s.k]={n:s.n,a:s.a,d:iso(new Date(s.t||now))}; });
   Object.keys(st.s).forEach(function(k){ var z=st.s[k]; if(now-Date.parse(z.d)<GARDE*J) return;
     z.a.forEach(function(a){ if(suivi(st,a)) st.b[a]=(+st.b[a]||0)-1; }); st.x[k]=1; delete st.s[k]; delete st.dc[k]; });
   st.c=st.c.filter(function(c){ return !c.recu||now-Date.parse(c.recu)<GARDE*J; }); return st; }

 /* ---------- les gestes (modifient le store relu juste avant) ---------- */
 function neuf(compte,voulu,infos,now){ now=now||Date.now(); var st={v:1,le:new Date(now).toISOString(),mail:"",b:copie(compte),voulu:copie(voulu),x:{},s:{},dc:{},c:[]};
   infos.forEach(function(f){ var t=quand(f.MEBDate,f.MEBHeure), p=Date.parse(f.PrisLe||"")||0; if(t?t<now:p&&now-p>15*J) st.x[String(+f.DossierID||"i"+f.id)]=1; }); return st; }
 function commander(st,P,qui,now){ var d=new Date(now||Date.now()), f=P.f||"SIMO", liv=f==="SIMO"?livraison(d):null, l=[];
   P.noms.forEach(function(n){ l.push({k:n.k,n:n.n,corr:n.corr?1:0,a:n.a.filter(function(x){ return x.r; }).map(function(x){ return x.a; }),x:n.a.filter(function(x){ return !x.r; }).map(function(x){ return x.a; })});
     st.dc[n.k]=n.a.map(function(x){ return x.a; }).join(" + "); });
   P.niveau.forEach(function(n){ if(n.q>0) l.push({a:[n.a],q:n.q}); });
   var c={id:"c"+d.getTime(),f:f,le:d.toISOString(),par:qui||"",env:0,sem:liv?semaine(liv):0,liv:liv?iso(liv):"",l:l}; st.c.push(c); return c; }
 /* compter ou corriger un article ; le premier comptage d'un article nouveau : ce qui est déjà parti ne compte plus deux fois */
 function regler(st,infos,a,d,now){ var X=etat(st,infos,now), e=X.art[a];
   if("la" in d){ if(e.suivi) st.b[a]=(+st.b[a]||0)+d.la-e.la;
     else { st.b[a]=d.la+X.sorties.filter(function(s){ return s.parti&&s.a.indexOf(a)>=0; }).length;
       X.sorties.forEach(function(s){ if(s.a.indexOf(a)<0||!(s.k in st.dc)) return; st.dc[s.k]=s.a.filter(function(x){ return chez(x)==="SIMO"&&suivi(st,x); }).join(" + "); }); } }
   if("voulu" in d) st.voulu[a]=d.voulu;
   if("seuil" in d){ st.seuil=st.seuil||{}; if(d.seuil===(+st.voulu[a]||0)-1) delete st.seuil[a]; else st.seuil[a]=d.seuil; } }
 function abimer(st,a,now){ st.b[a]=(+st.b[a]||0)-1; rendre(st,a,now); }
 function rendre(st,a,now){ (st.ret=st.ret||[]).push({a:a,f:chez(a),le:iso(new Date(now||Date.now()))}); }
 function rendu(st,i){ if(st.ret) st.ret.splice(i,1); }
 function annuler(st,id){ var c=st.c.find(function(x){ return x.id===id; }); if(!c) return; c.l.forEach(function(l){ if(l.k) delete st.dc[l.k]; }); st.c=st.c.filter(function(x){ return x!==c; }); }
 /* manque : {"commande|ligne|article": combien} ; le reste entre en stock, ce qui manque reste attendu. abime : même forme, en plus à rendre (le fournisseur le remplace). */
 function recevoir(st,ids,manque,now,abime){ abime=abime||{}; var n=0, reste=0; st.c.forEach(function(c){ if(c.recu||ids.indexOf(c.id)<0) return; var R=[];
     c.l.forEach(function(l,i){ var garde=[], q=l.q||1, qm=0; l.a.forEach(function(a,j){ var z=c.id+"|"+i+"|"+j, m=Math.min(q,+manque[z]||0); for(var y=Math.min(m,+abime[z]||0);y>0;y--) rendre(st,a,now); st.b[a]=(+st.b[a]||0)+q-m; n+=q-m; reste+=m; if(m){ garde.push(a); qm=m; } });
       if(garde.length){ var y={a:garde}; if(l.k){ y.k=l.k; y.n=l.n; } if(l.q) y.q=qm; R.push(y); } });
     if(R.length){ c.l=R; c.reste=1; } else { c.l=[]; c.recu=new Date(now||Date.now()).toISOString(); } }); return {n:n,reste:reste}; }
 function abandonner(st,id){ var c=st.c.find(function(x){ return x.id===id; }); if(c){ c.l=[]; c.recu=new Date().toISOString(); } }

 /* ---------- lecture / écriture (eTag : deux postes ne s'écrasent jamais) ---------- */
 function cleJson(f){ return Object.keys(f||{}).find(function(x){ return /^json$/i.test(x); })||"Json"; }
 async function gx(m,u,t,body,h){ var H=Object.assign({Authorization:"Bearer "+t},h||{}); if(body) H["Content-Type"]="application/json";
   var r=await fetch(u,{method:m,headers:H,cache:"no-store",body:body?JSON.stringify(body):undefined});
   if(!r.ok){ var e=new Error("Microsoft "+r.status); e.status=r.status; throw e; }
   if(r.status===202||r.status===204) return {}; var x=await r.text(); return x?JSON.parse(x):{}; }
 async function tout(u,t){ var R=[]; while(u){ var j=await gx("GET",u,t); R=R.concat(j.value||[]); u=j["@odata.nextLink"]; } return R; }
 async function lireStore(t){ var it=(await tout(CA+"?$expand=fields&$top=200",t)).find(function(x){ return String((x.fields||{}).Title||"").trim()===TITRE; })||null, st=null;
   if(it){ try{ st=JSON.parse(it.fields[cleJson(it.fields)]||"null"); }catch(e){ st=null; }
     if(!st||st.v!==1||!st.b||!st.c) throw new Error("Stock illisible : rien n'a été modifié, signalez-le à la personne qui s'occupe de l'appli."); }
   return {item:it,store:st}; }
 async function lireInfos(t){ return (await tout(INFO+"?$expand=fields($select="+CHAMPS+")&$top=999",t)).map(function(x){ return Object.assign({},x.fields,{id:+x.id}); })
   .filter(function(f){ return TEST===/SUPPRIMER/i.test(f.Title||""); }); }
 /* → {store (null = jamais compté), infos} */
 async function charger(jeton){ if(DEMO){ var d=lireDemo(); return {store:d.store,infos:d.infos}; }
   var t=await jeton(["Sites.Read.All"]), r=await Promise.all([lireStore(t),lireInfos(t)]); return {store:r[0].store,infos:r[1]}; }
 /* change(store,infos) → store à écrire (ou rien : le même) ; relu juste avant ; un conflit = on relit et on refait */
 async function modifier(jeton,change){ if(DEMO){ var d=lireDemo(), n=change(d.store,d.infos)||d.store; figer(n,d.infos); d.store=n; try{ sessionStorage.setItem(KDEMO,JSON.stringify(d)); }catch(e){} return {store:n,infos:d.infos}; }
   var t=await jeton(["Sites.ReadWrite.All"]);
   for(var i=0;i<3;i++){ var x=await lireStore(t), F=await lireInfos(t), st=change(x.store,F)||x.store; figer(st,F); var json=JSON.stringify(st);
     try{ if(x.item){ var ch={}; ch[cleJson(x.item.fields)]=json; await gx("PATCH",CA+"/"+x.item.id+"/fields",t,ch,{"If-Match":x.item["@odata.etag"]||x.item.eTag}); }
       else await gx("POST",CA,t,{fields:{Title:TITRE,Json:json}});
       return {store:st,infos:F}; }
     catch(e){ if(e.status!==412&&e.status!==409) throw e; } }
   throw new Error("Quelqu'un écrivait en même temps : réessayez."); }

 /* La fiche des porteurs dit autre chose que le dossier : on corrige l'Info de dossier (g : 0 cercueil, 1 capiton, 2 emblème), le stock suit tout seul.
    avant = ce qui était affiché : si quelqu'un l'a changé entre-temps, rien n'est écrit. */
 var CH=["Cercueil","Capiton","Embleme"];
 function valeur(g,a){ return g===2&&a!=="Aucun"?libelle(a):a; }
 async function corriger(jeton,id,g,avant,v){ var c=CH[g], dit=function(x){ return String(x||"").trim(); };
   if(DEMO){ var d=lireDemo(), f=d.infos.find(function(x){ return +x.id===+id; }); if(f) f[c]=v; try{ sessionStorage.setItem(KDEMO,JSON.stringify(d)); }catch(e){} return; }
   var t=await jeton(["Sites.ReadWrite.All"]), u=INFO+"/"+id, x=await gx("GET",u+"?$expand=fields($select="+c+")",t);
   if(dit(x.fields&&x.fields[c])!==dit(avant)) throw new Error("Ce dossier vient d'être changé par quelqu'un. Rouvrez la page.");
   var b={}; b[c]=v; await gx("PATCH",u+"/fields",t,b); }

 /* Une commande partie d'Outlook, sans passer par l'appli : un mail envoyé au fournisseur avec une pièce jointe, depuis la dernière commande (8 jours au plus).
    L'appli pose la question, elle ne décide jamais. → {id, le} ou null ; muet si les mails ne se lisent pas. */
 var COMMUNS=/^(orange|wanadoo|free|sfr|laposte|gmail|hotmail|outlook|live|yahoo|icloud)\./i, OBJET="Commande Pompes Funèbres BURKHARD";
 function adresses(st,f){ return ((st.mails||{})[f]||(f==="SIMO"&&st.mail?[st.mail]:[])).slice(); }
 /* notre numéro client chez le fournisseur : saisi une fois à l'écran, rangé avec le stock, jamais dans ce code (public) */
 function client(st,f){ return String((st.clients||{})[f]||""); }
 function reconnaitre(st,f,M,now){ var A2=adresses(st,f).map(function(x){ return x.toLowerCase(); }), D=A2.map(function(x){ return x.split("@")[1]||""; }).filter(function(x){ return x&&!COMMUNS.test(x); }); if(!A2.length) return null;
   var dep=(now||Date.now())-8*J; st.c.forEach(function(c){ if((c.f||"SIMO")===f) dep=Math.max(dep,Date.parse(c.le)||0); });
   return M.filter(function(m){ return m.hasAttachments&&Date.parse(m.sentDateTime)>dep&&(st.non||[]).indexOf(m.id)<0&&String(m.subject||"").indexOf(OBJET)<0&&(m.toRecipients||[]).concat(m.ccRecipients||[]).some(function(r){ var a=String((r.emailAddress||{}).address||"").toLowerCase(); return A2.indexOf(a)>=0||D.indexOf(a.split("@")[1])>=0; }); })
     .map(function(m){ return {id:m.id,le:m.sentDateTime}; })[0]||null; }
 async function partis(jeton,st,now){ now=now||Date.now(); var R={}, M; try{ if(DEMO) M=lireDemo().mails||[]; else { if(!FOURN.some(function(f){ return adresses(st,f).length; })) return R; var t=await jeton(["Mail.ReadWrite"]);
     M=await tout("https://graph.microsoft.com/v1.0/me/mailFolders/sentitems/messages?$select=id,subject,sentDateTime,hasAttachments,toRecipients,ccRecipients&$filter=sentDateTime ge "+new Date(now-8*J).toISOString()+"&$orderby=sentDateTime desc&$top=100",t); }
     FOURN.forEach(function(f){ var m=reconnaitre(st,f,M,now); if(m) R[f]=m; }); }catch(e){ console.warn("mails partis",e); } return R; }

 /* le stock de base : tableau « Stock_base » de l'agence (OneDrive de contact@), relu à chaque ouverture du Stock (23/12 22 h 53 : « l'idée, ce serait de s'y tenir »).
    SIMO à gauche, FUNICO à droite ; ce qui est sous « Expo » n'est pas du stock. */
 function lireTableau(v){ var g=-1, expo={}, R={}; v.forEach(function(r){ var s=["cercueils","capitons","emblemes"].indexOf(sa(r[0])); if(s>=0){ g=s; expo={}; return; }
     r.forEach(function(c,i){ var a=String(c==null?"":c).trim(), q=r[i+1]; if(sa(a)==="expo"){ expo[i]=1; return; }
       if(g<0||!a||expo[i]||q===""||q==null||isNaN(+q)) return; var x=article(g,a); if(x) R[x]=+q; }); }); return R; }
 /* ce que le fichier dit autrement que l'appli → [{a, de, vers}] ; un article absent du fichier n'est pas dans le stock de base */
 function ecartsBase(st,B){ var R=[]; if(!B||!Object.keys(B).length) return R;
   GROUPES.forEach(function(g){ g[1].forEach(function(a){ var de=+st.voulu[a]||0, vers=+B[a]||0; if(de!==vers) R.push({a:a,de:de,vers:vers}); }); }); return R; }
 function suivreBase(st,B){ ecartsBase(st,B).forEach(function(x){ st.voulu[x.a]=x.vers; if(st.seuil&&st.seuil[x.a]>x.vers-1) delete st.seuil[x.a]; }); }
 /* où on en est du stock de base : ce qui manque (rien en route) et ce qui est en trop */
 function tenue(st,infos,now){ var E=etat(st,infos,now).art, M={}, T={}; Object.keys(E).forEach(function(a){ var e=E[a], n=e.libre+e.route-e.voulu; if(!e.suivi) return; if(n<0&&e.voulu) M[a]=-n; else if(n>0) T[a]=n; }); return {manque:M,trop:T}; }
 async function voulus(jeton){ if(DEMO) return lireDemo().base||copie(DVOULU); var t=await jeton(["Files.ReadWrite"]);
   var u="https://graph.microsoft.com/v1.0/me/drive/root:/"+encodeURI("3 - CERCUEILS/5 - STOCK/Stock_base.xlsx")+":/workbook/worksheets";
   var f=((await gx("GET",u,t)).value||[])[0]; if(!f) return {};
   return lireTableau((await gx("GET",u+"/"+encodeURIComponent(f.id)+"/usedRange?$select=values",t)).values||[]); }

 /* ---------- photos (23/12/2026) : le catalogue déjà rangé dans l'OneDrive de contact@, lu à chaque ouverture ----------
    Rien n'est copié ici (le code est public). Un PDF ou une image ajouté dans ces dossiers, au nom de l'article, apparaît tout seul.
    → {article:{u:adresse, entier:1 (image seule), cel:[x,y] (sa case sur la planche des emblèmes, en points de 1055 × 1492 ; un 3e nombre = une case moins haute)}} ; muet si rien ne répond. */
 var DOS="https://graph.microsoft.com/v1.0/me/drive/root:/", PLANCHE={"CRZ 170 NN":[64,103],"CRZ 270 NN":[547,103],"CRZ 105":[64,461],"CRB 500":[547,461],"CR 296":[64,810],"EM196":[547,810],"ABS100":[76,1149,213],"ABS 200":[559,1149,213]};
 function image(a,F){ var q=sa(a), m1=sa(String(a).split(" ")[0]), M=F.map(function(f){ var n=f.name.replace(/\.[^.]+$/,"").replace(/^cercueil[_ ]/i,""), k=sa(n), t=sa(n.split(" ")[0]);
     return {f:f,p:k===q?4:k.length>3&&q.indexOf(k)===0?3:q.length>3&&k.indexOf(q)===0?2:t.length>3&&t===m1?1:0}; }).filter(function(x){ return x.p; }).sort(function(x,y){ return y.p-x.p; }); return M[0]&&M[0].f; }
 function rangerPhotos(D){ var R={}; [0,1].forEach(function(g){ var F=D[g].filter(function(f){ return f.file&&!/^00/.test(f.name); });
     GROUPES[g][1].forEach(function(a){ var f=image(a,F); if(!f) return; var im=/\.(png|jpe?g|webp)$/i.test(f.name), v=((f.thumbnails||[])[0]||{}).large; var u=im?f["@microsoft.graph.downloadUrl"]:v&&v.url; if(u) R[a]=im?{u:u,entier:1}:{u:u}; }); });
   var pl=D[2].filter(function(f){ return /^catalogue.*\.png$/i.test(f.name); })[0]; if(pl&&pl["@microsoft.graph.downloadUrl"]) GROUPES[2][1].forEach(function(a){ if(PLANCHE[a]) R[a]={u:pl["@microsoft.graph.downloadUrl"],cel:PLANCHE[a]}; });
   return R; }
 async function photos(jeton){ if(DEMO) return window.PFPHOTOS||{};
   try{ var t=await jeton(["Files.ReadWrite"]); return rangerPhotos(await Promise.all(["1 - CATALOGUE","3 - CAPITONS","4 - EMBLÈMES"].map(function(d){
     return tout(DOS+encodeURI("3 - CERCUEILS/"+d)+":/children?$expand=thumbnails&$top=200",t).catch(function(e){ console.warn("photos",d,e); return []; }); }))); }
   catch(e){ console.warn("photos",e); return {}; } }

 /* ---------- exemples inventés ---------- */
 var DVOULU={"Palma":3,"Tallys":2,"Talvik":3,"Tolède":2,"Tonin":2,"Traimel":2,"Aggloméré 195":3,"ECO":1,"Jasmin champagne":4,"Prairie":4,"Cassiopé":3,"Molène blanc":3,"CR 296":5,"CRZ 105":3};
 function demoInfo(i,x,n){ var y=new Date(n+x[4]*J); return {id:i,DossierID:9000+i,Title:x[0],Cercueil:x[1],Capiton:x[2],Embleme:x[3],MEBDate:pad(y.getDate())+"/"+pad(y.getMonth()+1)+"/"+y.getFullYear(),MEBHeure:"14:00",Obseques:"Crémation",PrisLe:new Date(n).toISOString()}; }
 function lireDemo(){ try{ var d=JSON.parse(sessionStorage.getItem(KDEMO)||"null"); if(d) return d; }catch(e){}
   var n=Date.now(), F=[["Paul MODÈLE","Palma","Jasmin champagne","",-2],["Jeanne EXEMPLE","Tonin","Prairie","CRZ 105 · Croix avec Christ ZAMAK",-1],["Louis DÉMO","Tolède","Jasmin champagne","CR 296 · Croix fine avec Christ",1]].map(function(x,i){ return demoInfo(i+1,x,n); });
   var b=copie(DVOULU); b["Talvik"]=2; b["Tonin"]=2; b["Molène blanc"]=4; var st={v:1,le:new Date(n-9*J).toISOString(),mail:"",mails:{SIMO:["commandes@simo.exemple","livraisons@simo.exemple"],FUNICO:["commandes@funico.exemple"]},clients:{SIMO:"000000",FUNICO:"000000"},b:b,voulu:copie(DVOULU),x:{},s:{},dc:{},c:[]};
   if(Q.has("depart")) st=null;
   return {store:st,infos:F}; }
 /* les 2 gestes à essayer dans la démo : une mise en bière de plus, un bon parti d'Outlook */
 function demoGeste(q){ var d=lireDemo(), n=Date.now(); if(q==="zero") d=null; else if(q==="meb") d.infos.push(demoInfo(9,["Marie ESSAI","Aggloméré 195","Jasmin champagne","CR 296 · Croix fine avec Christ",-0.5],n));
   else if(q==="base"){ d.base=copie(DVOULU); d.base.Palma=4; d.base.Traimel=1; }
   else d.mails=[{id:"m1",subject:"commande",sentDateTime:new Date(n-36e5).toISOString(),hasAttachments:true,toRecipients:[{emailAddress:{address:"commandes@simo.exemple"}}]}];
   try{ if(d) sessionStorage.setItem(KDEMO,JSON.stringify(d)); else sessionStorage.removeItem(KDEMO); }catch(e){} }

 /* ---------- Info de dossier : le stock à côté du choix (lecture seule, silencieux si le poste n'est pas connecté ou rien n'est compté) ---------- */
 var VU=null, CHARGE=0;
 function mot(g,v,k){ if(!VU||!VU.store) return ""; var a=article(g,v); if(!a||!suivi(VU.store,a)) return "";
   var e=etat(VU.store,VU.infos.filter(function(f){ return String(+f.DossierID)!==String(k||""); })).art[a]; if(VU.store.s[k]) e.libre+=VU.store.s[k].a.indexOf(a)>=0?1:0;
   if(e.libre>0) return e.libre+" en stock";
   return (e.voulu?"Plus en stock":"Pas en stock")+(e.route>0?" · en commande":" · part sur la prochaine commande"); }
 async function pret(jeton){ if(Date.now()-CHARGE<120000) return VU; CHARGE=Date.now(); try{ VU=await charger(jeton); }catch(e){ console.warn("stock",e); } return VU; }

 window.PFSTOCK={GROUPES:GROUPES,article:article,groupe:groupe,libelle:libelle,etat:etat,sorties:sorties,proposer:proposer,figer:figer,neuf:neuf,commander:commander,annuler:annuler,regler:regler,abimer:abimer,rendu:rendu,corriger:corriger,valeur:valeur,partis:partis,reconnaitre:reconnaitre,adresses:adresses,client:client,demoGeste:demoGeste,infoArt:infoArt,chez:chez,FOURN:FOURN,OBJET:OBJET,recevoir:recevoir,abandonner:abandonner,
   charger:charger,modifier:modifier,voulus:voulus,ecartsBase:ecartsBase,suivreBase:suivreBase,tenue:tenue,photos:photos,rangerPhotos:rangerPhotos,lireTableau:lireTableau,mot:mot,pret:pret,semaine:semaine,livraison:livraison,iso:iso,demo:DEMO,test:TEST};
})();
