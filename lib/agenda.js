/* 16/12/2026 : le Planning aussi dans le CALENDRIER OUTLOOK de contact@ (besoin validé par l'agence le 16/12).
   Pourquoi : tant que l'équipe ne pense pas encore à ouvrir l'appli, chaque ligne de la liste SharePoint « Planning »
   apparaît dans le calendrier Outlook du compte connecté (contact@), SANS rappel Outlook depuis le 21/12/2026 (l'agence : plus aucun rappel hors de l'appli ; avant : rappel la veille, 24 h avant).

   Utilisation :
     PFAGENDA.synchroniser({id, fields?}, jeton, {demo, duree})   juste après une écriture RÉUSSIE dans Planning.
        La ligne est relue dans SharePoint avant d'agir (jamais d'après une copie incomplète) :
        pas d'EventId → l'événement est créé et son id rangé dans la colonne EventId ;
        EventId connu → l'événement est mis à jour (PATCH) ; s'il a disparu du calendrier (404) → il est recréé ;
        Statut « Annulé », date retirée ou ligne supprimée → l'événement (le NÔTRE, id connu) est supprimé et EventId vidé.
     PFAGENDA.rattraper([{id, fields}…], jeton, {demo, duree, complet})   au chargement du Planning :
        les lignes du jour ou futures sans EventId, ou changées depuis la dernière synchro (empreinte des champs utiles,
        gardée sur l'appareil), passent par la même synchro. Aucune écriture si rien n'a changé : pas de boucle.
   jeton = fonction (scopes, interactif) => jeton Microsoft (la fonction token() de la page), ou un jeton tout fait.
   duree = nombre d'heures, ou fonction (ligne) => heures (le Planning passe sa propre règle de durée).

   Règles :
   - Calendrier : uniquement /me/events (le calendrier principal du compte connecté). Jamais un autre calendrier.
   - Aucun invité : aucun mail ne part. showAs « free » : n'occupe pas les agendas. Catégorie « Planning PF ».
   - Droit « Calendars.ReadWrite » demandé EN SILENCE. S'il manque : rien n'est bloqué, une petite ligne
     « 📅 Ajouter au calendrier Outlook : autoriser une fois › » apparaît une seule fois ; le clic ouvre la demande Microsoft
     (fenêtre, puis page entière si la fenêtre est bloquée : même mécanisme que token() du Planning).
   - ?demo : rien du tout. ?test= : seulement les lignes « SUPPRIMER TEST », titre de l'événement préfixé « SUPPRIMER TEST ».
     Hors test : les lignes « SUPPRIMER » sont ignorées.
   - Jamais de suppression d'un événement dont l'id n'est pas connu (colonne EventId ou mémoire de cet appareil). */
(function(){
 if(window.PFAGENDA) return;
 var GR="https://graph.microsoft.com/v1.0/", SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:";
 var LISTE=GR+"sites/"+SITE+"/lists/Planning/items/";
 var SC_CAL=["Calendars.ReadWrite"], SC_SP=["Sites.ReadWrite.All"], CAT="Planning PF", CLE="pfb_agenda_v1";
 var APPLI=(/\.github\.io$/.test(location.hostname)?location.origin:"https://pf-burkhard.github.io")+"/pf-burkhard-outils/planning/";
 var URN=["Inhumation d'urne","Columbarium","Dispersion","Scellement sur monument"];
 var Q=new URLSearchParams(location.search), TEST=Q.has("test"), MODE=TEST?"test":"vrai";
 var p2=function(n){ return String(n).padStart(2,"0"); };
 var esc=function(t){ return String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); };
 var enDemo=function(o){ return !!(o&&o.demo)||Q.has("demo"); };
 var garde=function(t){ return TEST?/SUPPRIMER/i.test(t):!/SUPPRIMER/i.test(t); };
 /* le calendrier est celui de l'agence : si la page est connectée avec un autre compte, on ne touche à rien (ni calendrier, ni colonne EventId) */
 var BOITE="contact@pf-burkhard.fr";
 function autreCompte(){ try{ var a=typeof acc==="function"?acc():null; return !!(a&&a.username)&&String(a.username).toLowerCase()!==BOITE; }catch(e){ return false; } }

 /* ---------- mémoire de cet appareil : {idLigne: {e: id de l'événement, h: empreinte, t: mode, pend: EventId pas encore écrit}} ---------- */
 function lire(){ try{ return JSON.parse(localStorage.getItem(CLE)||"{}")||{}; }catch(e){ return {}; } }
 function ranger(id,v){ var m=lire(); if(v) m[id]=v; else delete m[id]; try{ localStorage.setItem(CLE,JSON.stringify(m)); }catch(e){} }

 /* ---------- l'heure de Paris (le calendrier reçoit l'heure murale + timeZone "Europe/Paris") ---------- */
 var FMT=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Paris",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
 function paris(d){ var o={}; FMT.formatToParts(d).forEach(function(p){ o[p.type]=p.value; }); return {y:+o.year,m:+o.month,d:+o.day,h:+o.hour%24,mi:+o.minute}; }
 var murale=function(p){ return p.y+"-"+p2(p.m)+"-"+p2(p.d)+"T"+p2(p.h)+":"+p2(p.mi)+":00"; };
 var jourSuivant=function(p){ var x=new Date(Date.UTC(p.y,p.m-1,p.d+1)); return {y:x.getUTCFullYear(),m:x.getUTCMonth()+1,d:x.getUTCDate(),h:0,mi:0}; };

 /* ---------- la règle de l'événement ---------- */
 function typeDe(f){ var t=f.TypeInter||"Autre"; return t==="Autre"&&/^Transfert/i.test(f.Remarques||"")?"Transfert":t; }
 /* emoji : celui du Planning (planning/index.html, ICO) ; la crémation garde 🔥 même à Sarrebruck (aperçu validé par l'agence) */
 function emoji(t){ return ({"Mise en bière":"⚰️","Sortie de corps":"⚰️","Cérémonie":"⛪","Inhumation":"🪦","Convoi":"🚗","Transfert":"🚐","Crémation":"🔥"})[t]||(URN.indexOf(t)>=0?"⚱️":"📌"); }
 /* durées du Planning (l'agence, 15/12) quand la page ne donne pas la sienne : cérémonie 3 h, mise en bière 2 h, urne et Sarrebruck 1 h 30, le reste 1 h */
 function dureeDe(f,t){ if(t==="Cérémonie") return 3; if(t==="Mise en bière"||t==="Sortie de corps") return 2;
   if(URN.indexOf(t)>=0||t==="Transfert") return 1.5; if(t==="Crémation") return /sarre|saar/i.test(f.Lieu||"")?1.5:1; return 1; }
 /* lieu court pour le titre : « Église Saint-Rémi, Forbach » → « Forbach » ; « Crématorium de Saint-Avold » → « Saint-Avold » */
 function lieuCourt(l){ var s=String(l||"").split(",").pop().trim();
   s=s.replace(/^(cr[ée]matorium|cimeti[èe]re(\s+communal)?|chambre\s+fun[ée]raire|fun[ée]rarium|salle\s+de\s+c[ée]r[ée]monie)\s+(de\s+la\s+|de\s+l'|de\s+|d'|du\s+|des\s+)?/i,"");
   return s.length>28?s.slice(0,27)+"…":s; }
 function quandDe(f){ var q=f.Quand?new Date(f.Quand):null; return q&&!isNaN(q)?q:null; }
 function evenement(f,o,id){
   var t=typeDe(f), q=quandDe(f), p=paris(q), nom=String(f.Title||"").trim(), nomVu=nom.replace(/^SUPPRIMER\s+TEST\s+/i,"").trim()||nom;
   var jour=!!f.DateAConfirmer||(p.h===0&&p.mi===0), lc=lieuCourt(f.Lieu);
   var d=o&&o.duree!=null?(typeof o.duree==="function"?o.duree({id:id,fields:f}):o.duree):null; d=+d>0?+d:dureeDe(f,t);
   var sujet=(TEST?"SUPPRIMER TEST ":"")+emoji(t)+" "+t+" · "+nomVu+(lc?" · "+lc:"")+(jour?" (heure à confirmer)":"");
   var gens=[String(f.PorteursNoms||"").trim()&&"Porteurs : "+String(f.PorteursNoms).trim(),String(f.Accompagnant||"").trim()&&"Accompagnant : "+String(f.Accompagnant).trim()].filter(Boolean).join(" · ");
   var lien=APPLI+(TEST?"?test="+encodeURIComponent(Q.get("test")||"1"):"")+"#defunt="+encodeURIComponent(nomVu);
   var corps='<div style="font-family:Segoe UI,Arial,sans-serif;font-size:14px">'+(gens?"<p>"+esc(gens)+"</p>":"")
     +(String(f.Remarques||"").trim()?"<p>"+esc(String(f.Remarques).trim()).replace(/\n/g,"<br>")+"</p>":"")
     +'<p><a href="'+esc(lien)+'">Ouvrir dans l\'application ›</a></p></div>';
   var deb=jour?{y:p.y,m:p.m,d:p.d,h:0,mi:0}:p, fin=jour?jourSuivant(p):paris(new Date(q.getTime()+d*3600e3));
   return {subject:sujet,start:{dateTime:murale(deb),timeZone:"Europe/Paris"},end:{dateTime:murale(fin),timeZone:"Europe/Paris"},isAllDay:jour,
     location:{displayName:String(f.Lieu||"").trim()},body:{contentType:"HTML",content:corps},
     isReminderOn:false,showAs:"free",categories:[CAT]}; }
 function empreinte(ev){ var s=JSON.stringify(ev), h=5381; for(var i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0; return (h>>>0).toString(36)+"."+s.length; }

 /* ---------- Microsoft Graph ---------- */
 function jet(j,sc,inter){ return typeof j==="function"?Promise.resolve(j(sc,!!inter)):Promise.resolve(j); }
 function appel(m,u,t,body){ var h={Authorization:"Bearer "+t}; if(body) h["Content-Type"]="application/json";
   return fetch(u,{method:m,headers:h,body:body?JSON.stringify(body):undefined}); }
 async function ecrireEventId(id,v,jeton,f){ var t=await jet(jeton,SC_SP,false), r=await appel("PATCH",LISTE+encodeURIComponent(id)+"/fields",t,{EventId:v});
   if(!r.ok) throw new Error("EventId "+r.status); if(f) f.EventId=v; }
 function PasDroit(){ var e=new Error("calendrier non autorisé"); e.pasDroit=true; return e; }
 async function jetonCal(jeton){ try{ var t=await jet(jeton,SC_CAL,false); if(!t) throw 0; return t; }catch(e){ throw PasDroit(); } }

 /* ce qu'il y a à faire pour une ligne, sans appeler Microsoft : "rien" | "supprimer" | "ecrire" */
 function jourPasse(f){ var q=quandDe(f); if(!q) return false; var a=paris(q), n=paris(new Date()); return a.y*10000+a.m*100+a.d<n.y*10000+n.m*100+n.d; }
 function aFaire(id,f,o){ var c=lire()[id], ev=String(f.EventId||"").trim()||(c&&c.e)||"";
   if(f.Statut==="Annulé"||!quandDe(f)) return ev?"supprimer":"rien";
   if(!ev&&jourPasse(f)) return "rien";
   var h=empreinte(evenement(f,o,id));
   return ev&&c&&c.e===ev&&c.h===h&&!c.pend&&String(f.EventId||"").trim()===ev?"rien":"ecrire"; }

 /* le cœur : une ligne (champs frais) → le calendrier */
 async function traiter(id,f,jeton,o){
   var c=lire()[id], ev=String(f.EventId||"").trim()||(c&&c.e)||"", quoi=aFaire(id,f,o);
   if(quoi==="rien"){ if(!ev) ranger(id,null); return "rien"; }
   var t=await jetonCal(jeton);
   if(quoi==="supprimer"){   // seulement l'événement dont l'id est connu (le nôtre)
     var r=await appel("DELETE",GR+"me/events/"+encodeURIComponent(ev),t);
     if(r.status===401||r.status===403) throw PasDroit();
     if(!r.ok&&r.status!==404) throw new Error("suppression "+r.status);
     if(String(f.EventId||"").trim()) await ecrireEventId(id,"",jeton,f);
     ranger(id,null); return "supprime"; }
   var corps=evenement(f,o,id), h=empreinte(corps);
   if(ev){ var rp=await appel("PATCH",GR+"me/events/"+encodeURIComponent(ev),t,corps);
     if(rp.status===401||rp.status===403) throw PasDroit();
     if(rp.ok){ ranger(id,{e:ev,h:h,t:MODE,pend:String(f.EventId||"").trim()!==ev});
       if(String(f.EventId||"").trim()!==ev){ await ecrireEventId(id,ev,jeton,f); ranger(id,{e:ev,h:h,t:MODE}); }
       return "maj"; }
     if(rp.status!==404) throw new Error("mise à jour "+rp.status);
     ev=""; }   // l'événement a disparu du calendrier : on le recrée
   /* transactionId : si la même création part deux fois (deux onglets, réseau qui hoquette), Outlook n'en garde qu'une */
   var rc=await appel("POST",GR+"me/events",t,Object.assign({transactionId:"pfb-planning-"+id+"-"+Math.floor(Date.now()/6e5)},corps));
   if(rc.status===401||rc.status===403) throw PasDroit();
   if(!rc.ok) throw new Error("création "+rc.status);
   var j=await rc.json(); ranger(id,{e:j.id,h:h,t:MODE,pend:true});   // gardé AVANT d'écrire EventId : jamais de doublon si l'écriture échoue
   await ecrireEventId(id,j.id,jeton,f); ranger(id,{e:j.id,h:h,t:MODE});
   return "cree"; }

 /* une ligne à la fois (deux écritures rapprochées sur la même ligne ne créent jamais deux événements) */
 var FILE={};
 function enFile(id,fn){ var p=(FILE[id]||Promise.resolve()).then(fn,fn); FILE[id]=p.catch(function(){}); return p; }

 /* ---------- la petite ligne « autoriser une fois » ---------- */
 var ATT={}, LIGNE=null, FERMEE=false;
 function attendre(id,jeton,o){ ATT[id]={jeton:jeton,o:o}; montrer(jeton); }
 function montrer(jeton){ if(FERMEE||LIGNE||!document.body) return;
   if(!document.getElementById("pfAgCss")){ var s=document.createElement("style"); s.id="pfAgCss";
     s.textContent=".pfAg{display:flex;align-items:center;gap:6px;background:#fff;border:1px solid #d2d2d7;border-radius:14px;padding:2px 4px 2px 12px;box-shadow:0 1px 2px rgba(0,0,0,.04),0 4px 16px rgba(0,0,0,.06);font:600 14px/1.3 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#1d1d1f;max-width:calc(100vw - 24px);box-sizing:border-box}"
      +".pfAg.flot{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:60}.pfAg.dans{margin:8px 0}"
      +".pfAg button{font:inherit;border:0;background:none;cursor:pointer;min-height:44px;border-radius:10px}.pfAg .go{color:#0071e3;padding:0 6px;text-align:left}.pfAg .go:hover{background:#eef5ff}"
      +".pfAg .x{color:#86868b;min-width:44px;font-size:15px}.pfAg .x:hover{background:#f5f5f7}.pfAg .ok{color:#166534}@media print{.pfAg{display:none!important}}";
     document.head.appendChild(s); }
   var box=document.getElementById("pfAgenda"); LIGNE=document.createElement("div"); LIGNE.className="pfAg "+(box?"dans":"flot"); LIGNE.setAttribute("role","status");
   LIGNE.innerHTML='<button type="button" class="go">📅 Ajouter au calendrier Outlook : autoriser une fois ›</button><button type="button" class="x" title="Plus tard" aria-label="Plus tard">✕</button>';
   (box||document.body).appendChild(LIGNE);
   LIGNE.querySelector(".x").onclick=function(){ FERMEE=true; LIGNE.remove(); };
   LIGNE.querySelector(".go").onclick=async function(){ var b=this; b.disabled=true; b.textContent="📅 Autorisation Microsoft…";
     try{ await jet(jeton,SC_CAL,true); }
     catch(e){ b.disabled=false; b.textContent="📅 Pas autorisé. Réessayer ›"; return; }
     var L=ATT; ATT={}; var ko=0;
     for(var id in L){ var r=await synchroniser({id:id},L[id].jeton,L[id].o); if(r==="sans-droit"||r==="erreur") ko++; }
     if(ko&&Object.keys(ATT).length){ b.disabled=false; b.textContent="📅 Pas autorisé. Réessayer ›"; return; }
     LIGNE.innerHTML='<span class="ok" style="padding:12px 8px">'+(ko?"📅 Calendrier Outlook relié (une ligne n'a pas pris, elle sera reprise)":"✓ 📅 Le Planning est aussi dans le calendrier Outlook")+'</span>';
     setTimeout(function(){ if(LIGNE){ LIGNE.remove(); } FERMEE=true; },5000); }; }

 /* ---------- 21/12/2026 (l'agence, carte « OK, avec les 3 choix ⭐ », mission « Un seul circuit ») : COPIE ARRÊTÉE ----------
    Le Planning est le seul endroit des rendez-vous : plus rien n'est copié dans le calendrier Outlook de contact@.
    Une seule fois par appareil connecté à contact@ : les sonneries encore actives des copies « Planning PF » à venir
    sont coupées (isReminderOn:false), en silence. Rien n'est supprimé. Remettre COPIE=true = retour arrière complet. */
 var COPIE=false, CLE_SON="pfb_agenda_sonneries_v1";
 async function couperSonneries(jeton){ try{ if(TEST||localStorage.getItem(CLE_SON)) return; }catch(e){ return; }
   if(autreCompte()) return;
   try{ var t=await jet(jeton,SC_CAL,false); if(!t) return;
     var u=GR+"me/events?$filter="+encodeURIComponent("categories/any(c:c eq '"+CAT+"') and start/dateTime ge '"+new Date().toISOString().slice(0,19)+"'")+"&$select=id,isReminderOn&$top=200", n=0;
     while(u){ var r=await appel("GET",u,t); if(!r.ok) return; var j=await r.json();
       for(var i=0;i<(j.value||[]).length;i++){ var e=j.value[i]; if(e.isReminderOn){ var p=await appel("PATCH",GR+"me/events/"+encodeURIComponent(e.id),t,{isReminderOn:false}); if(p.ok) n++; } }
       u=j["@odata.nextLink"]; }
     localStorage.setItem(CLE_SON,JSON.stringify({t:Date.now(),n:n})); }catch(e){ try{ console.warn("sonneries agenda",e); }catch(x){} } }

 /* ---------- les deux portes ---------- */
 function synchroniser(ligne,jeton,o){ o=o||{}; var id=ligne&&(ligne.id||(ligne.fields&&ligne.fields.id));
   if(!COPIE) return Promise.resolve("arret");
   if(enDemo(o)||!id) return Promise.resolve(enDemo(o)?"demo":"ignore");
   if(autreCompte()) return Promise.resolve("ignore");
   id=String(id);
   return enFile(id,async function(){
     try{ var f;
       if(o.frais&&ligne.fields) f=ligne.fields;
       else{ /* relue dans SharePoint : la vérité, avec EventId (une réponse d'écriture peut omettre les colonnes vides) */
         var t=await jet(jeton,SC_SP,false), r=await appel("GET",LISTE+encodeURIComponent(id)+"?$expand=fields",t);
         if(r.status===404){ var c=lire()[id]; if(!c||!c.e) return "rien";   // ligne supprimée : son événement (connu ici) part aussi
           var tc=await jetonCal(jeton), rd=await appel("DELETE",GR+"me/events/"+encodeURIComponent(c.e),tc);
           if(rd.status===401||rd.status===403) throw PasDroit(); if(!rd.ok&&rd.status!==404) throw new Error("suppression "+rd.status);
           ranger(id,null); return "supprime"; }
         if(!r.ok) throw new Error("lecture "+r.status);
         f=((await r.json()).fields)||{};
         if(ligne.fields) Object.assign(ligne.fields,f); }   // la page garde la même copie à jour (EventId compris)
       if(!String(f.Title||"").trim()||!garde(String(f.Title))) return "ignore";
       var res=await traiter(id,f,jeton,o); delete ATT[id]; return res; }
     catch(e){ if(e&&e.pasDroit){ attendre(id,jeton,o); return "sans-droit"; } try{ console.warn("calendrier Outlook",id,e); }catch(x){} return "erreur"; } }); }

 var EN_COURS=false;
 async function rattraper(lignes,jeton,o){ o=o||{}; if(enDemo(o)||EN_COURS) return {demo:enDemo(o)}; if(autreCompte()) return {ignore:1};
   if(!COPIE){ couperSonneries(jeton); return {arret:1}; }
   EN_COURS=true;
   var bilan={cree:0,maj:0,supprime:0,rien:0,erreur:0,"sans-droit":0,ignore:0};
   try{ var auj=new Date(); auj.setHours(0,0,0,0); var vus={}, aTraiter=[];
     (lignes||[]).forEach(function(it){ var f=it&&(it.fields||it); if(!f) return; var id=String(it.id||f.id||""); if(!id) return; vus[id]=1;
       if(!String(f.Title||"").trim()||!garde(String(f.Title))) return;
       var q=quandDe(f); if(q&&q<auj) return;   // seulement aujourd'hui et la suite
       if(!q&&!String(f.EventId||"").trim()) return;
       if(aFaire(id,f,o)!=="rien") aTraiter.push({id:id,fields:f}); });
     /* lignes retirées de la liste : seulement si la page a lu toute la liste, et seulement nos événements (mémoire de cet appareil, même mode) */
     if(o.complet&&lignes&&lignes.length){ var m=lire(); Object.keys(m).forEach(function(id){ if(!vus[id]&&m[id]&&m[id].t===MODE&&m[id].e) aTraiter.push({id:id,absente:true}); }); }
     for(var i=0;i<aTraiter.length;i++){ var x=aTraiter[i];
       var r=x.absente?await synchroniser({id:x.id},jeton,o):await synchroniser({id:x.id,fields:x.fields},jeton,Object.assign({},o,{frais:true}));
       bilan[r]=(bilan[r]||0)+1;
       if(r==="sans-droit"){ for(var k=i+1;k<aTraiter.length;k++) if(!aTraiter[k].absente) attendre(aTraiter[k].id,jeton,o); bilan["sans-droit"]+=aTraiter.length-i-1; break; } } }
   finally{ EN_COURS=false; }
   return bilan; }

 window.PFAGENDA={copie:COPIE,synchroniser:synchroniser,rattraper:rattraper,evenement:function(f,o){ return evenement(f,o||{},f&&f.id); },SC:SC_CAL};
})();
