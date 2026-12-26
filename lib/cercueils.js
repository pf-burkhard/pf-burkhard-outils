/* 24/12/2026 (l'agence : « des statistiques sur les cercueils », « le nombre de Palma, le nombre de Talvik », carte « Oui, les 2 onglets ») :
   NOS CERCUEILS, les calculs et la lecture. L'écran est cercueils.html.

   Deux sources, additionnées mois par mois :
     · depuis le 15/12/2026 : le Cercueil et le Capiton de l'Info de dossier (lib/stock.js, PFSTOCK.charger), un choix par dossier ;
     · avant : le tableau de l'agence « Prix_et_ventes_cercueils » (OneDrive de contact@, à côté de Stock_base), feuille « Ventes » :
       Article | Mois (2026-07) | Crémation (oui / non) | Nombre | Type (Cercueil / Capiton). Aucun nom de famille dedans.
   Les prix : même tableau, feuille « Prix » : Article | Prix TTC du cercueil | Compris et facultatif ; une ligne « Plaque d'identité ».
   Prix et ventes ne sont JAMAIS dans ce code (public). Un modèle sans prix ou sans essence connue ne se montre pas à une famille.

   Règles tenues (l'agence, 12/12) : aucun euro dans les chiffres, aucun classement, aucun objectif par personne, les deux agences ensemble.
   Ce qui est affiché devant la famille suit l'arrêté du 11/01/1999, art. 3 (version du 1/10/2026) : prix total, prix de la part obligatoire
   (cercueil avec poignées et cuvette étanche, plaque), accessoires facultatifs compris, essence et finition. Le capiton n'est jamais dit obligatoire.
   ?demo : ventes ET prix inventés (window.PFVENTES : un essai privé peut fournir les siens, comme PFPHOTOS dans lib/stock.js). */
(function(){ if(window.PFCERC) return;
 var S=window.PFSTOCK, A=window.PFART, DEPART=new Date(2026,11,15), MAX=12;
 var LIVRE="https://graph.microsoft.com/v1.0/me/drive/root:/"+encodeURI("3 - CERCUEILS/5 - STOCK/Prix_et_ventes_cercueils.xlsx")+":/workbook/worksheets/";
 var ML=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 function pad(n){ return String(n).padStart(2,"0"); }
 function cle(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1); }
 function sa(x){ return String(x==null?"":x).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,""); }
 /* g : 0 cercueil, 1 capiton. Un texte qu'on ne reconnaît pas compte dans « Autre modèle », jamais recopié à l'écran. */
 function modele(g,v){ var L=g?A.CAP:A.CERC, t=String(v||"").trim(); if(!t||/^(aucun|sans|non)\b/i.test(t)) return ""; return A.trouve(L,t)||S.article(g,t)||"Autre modèle"; }
 function detail(a){ return (A.DETAIL||{})[a]||""; }
 /* devant la famille : l'essence d'abord, et une teinte « chêne » sur un autre bois est dite comme une teinte. "" = matière pas connue. */
 function bois(a){ var d=detail(a).split(", "), b=d.shift(), f=d.join(", "); if(/^Imprimé /.test(b)) return "Panneau aggloméré, décor "+b.slice(8); if(!/^(Pin|Chêne|Peuplier|Sapin)$/.test(b)) return "";
   if(/chêne/i.test(f)&&b!=="Chêne") f="teinte "+f; return b+(/^(Pin|Chêne)$/.test(b)?" massif":"")+(f?", "+f:""); }
 function chene(a){ return /^Chêne/.test(detail(a)); }

 /* ---------- les choix : [{g, a, m:"2026-07", cr:1|0|null, n}] ---------- */
 function depuisAppli(infos,now){ var der={}, R=[]; infos.forEach(function(f){ var k=String(+f.DossierID||"i"+f.id); if(!der[k]||+f.id>+der[k].id) der[k]=f; });
   Object.keys(der).forEach(function(k){ var f=der[k], d=PFDATE.jour(f.MEBDate)||(f.PrisLe?new Date(f.PrisLe):null); if(!d||isNaN(d)) return;
     if(d>now) d=now; if(d<DEPART) return;   /* mise en bière à venir : le choix est déjà fait, il compte dans le mois en cours */
     var o=String(f.Obseques||""), cr=/cr[ée]m/i.test(o)?1:/inhum/i.test(o)?0:null;
     [f.Cercueil,f.Capiton].forEach(function(v,g){ var a=modele(g,v); if(a) R.push({g:g,a:a,m:cle(d),cr:cr,n:1}); }); });
   return R; }
 function depuisTableau(V){ var R=[]; (V||[]).forEach(function(r){ var t=String(r[0]||"").trim(), n=+r[3]||0, m=mois(r[1]); if(!t||!m||n<=0) return;
     var ca=A.trouve(A.CAP,t), ce=A.trouve(A.CERC,t); R.push({g:/^cap/i.test(r[4])||ca&&!ce?1:0,a:ce||ca||t,m:m,cr:/^o/i.test(r[2])?1:/^n/i.test(r[2])?0:null,n:n}); }); return R; }
 /* « 2026-07 », ou une date qu'Excel a changée en nombre */
 function mois(v){ var x=/^(\d{4})-(\d{1,2})/.exec(String(v||"")); if(x) return x[1]+"-"+pad(x[2]); var n=+v; if(n>40000&&n<80000){ var d=new Date(Date.UTC(1899,11,30)+n*864e5); return d.getUTCFullYear()+"-"+pad(d.getUTCMonth()+1); } return ""; }
 function prix(V){ var P={}; (V||[]).forEach(function(r){ var t=String(r[0]||"").trim(), e=typeof r[1]==="number"?r[1]:parseFloat(String(r[1]||"").replace(/[^\d,.]/g,"").replace(",",".")); if(!t||!(e>0)) return;
     if(sa(t).indexOf("plaque")===0){ P.plaque=e; return; } var a=A.trouve(A.CERC,t)||S.article(0,t); if(a) (P.art=P.art||{})[a]={p:e,e:String(r[2]||"").trim()}; }); P.art=P.art||{}; return P; }

 /* ---------- les comptes ---------- */
 /* les mois affichés : du premier mois connu à aujourd'hui, 12 au plus */
 function periode(L,now){ var fin=cle(now), deb=L.reduce(function(x,l){ return l.m<x?l.m:x; },fin), R=[], d=new Date(now.getFullYear(),now.getMonth(),1);
   while(R.length<MAX&&cle(d)>=deb){ R.unshift({k:cle(d),nom:ML[d.getMonth()],an:d.getFullYear()}); d=new Date(d.getFullYear(),d.getMonth()-1,1); } return R; }
 function somme(L){ return L.reduce(function(t,l){ return t+l.n; },0); }
 function compter(L,g,m,now){ var P=periode(L,now), dans={}; P.forEach(function(p){ dans[p.k]=1; });
   var T=L.filter(function(l){ return dans[l.m]; }), G=T.filter(function(l){ return l.g===g; }), X=G.filter(function(l){ return !m||l.m===m; }), N={}, vus={};
   X.forEach(function(l){ N[l.a]=(N[l.a]||0)+l.n; }); T.forEach(function(l){ vus[l.a]=1; });
   P.forEach(function(p){ p.n=somme(G.filter(function(l){ return l.m===p.k; })); });
   var part=function(f){ var Y=X.filter(f); return {t:somme(Y),c:somme(Y.filter(function(l){ return chene(l.a); }))}; };
   return {mois:P,total:somme(X),cercueils:somme(T.filter(function(l){ return l.g===0&&(!m||l.m===m); })),
     modeles:Object.keys(N).map(function(a){ return {a:a,n:N[a]}; }).sort(function(p,q){ return (p.a==="Autre modèle")-(q.a==="Autre modèle")||q.n-p.n||p.a.localeCompare(q.a,"fr"); }),
     chene:part(function(){ return true; }),avec:part(function(l){ return l.cr===1; }),sans:part(function(l){ return l.cr===0; }),
     jamais:S.GROUPES[g][1].filter(function(a){ return !vus[a]; })}; }
 /* un modèle de chaque tiers de prix, le plus souvent choisi du tiers : la famille voit d'abord un prix bas, un moyen, un haut */
 function trois(P,L,voulu){ var T=presentables(P), N={}, R=[]; L.forEach(function(l){ N[l.a]=(N[l.a]||0)+l.n; }); if(T.length<=3) return T;
   for(var i=0;i<3;i++){ var t=T.slice(Math.floor(i*T.length/3),Math.floor((i+1)*T.length/3)); R.push(voulu&&t.indexOf(voulu)>=0?voulu:t.slice().sort(function(a,b){ return (N[b]||0)-(N[a]||0)||P.art[a].p-P.art[b].p; })[0]); } return R; }
 function presentables(P){ return P&&P.plaque?Object.keys(P.art).filter(function(a){ return bois(a); }).sort(function(a,b){ return P.art[a].p-P.art[b].p||a.localeCompare(b,"fr"); }):[]; }
 function compris(P,a){ return P.art[a].e||(S.infoArt(a).kit?"capiton et cache-vis":"cache-vis"); }
 /* les familles dont la mise en bière n'est pas passée, la dernière notée en premier */
 function enCours(infos,now){ return S.sorties({x:{},s:{}},infos.map(function(f){ return Object.assign({},f,{Cercueil:f.Cercueil||"?"}); }),+now).filter(function(s){ return !s.parti; }).map(function(s){
   var f=infos.find(function(x){ return x.id===s.id; }); return {k:s.k,id:s.id,n:String(f.Title||"").trim(),t:s.t,cerc:String(f.Cercueil||"").trim()}; }).filter(function(s){ return s.n; }).sort(function(a,b){ return b.id-a.id; }); }

 /* ---------- lecture ---------- */
 async function feuille(t,nom){ var r=await fetch(LIVRE+encodeURIComponent(nom)+"/usedRange?$select=values",{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok){ var e=new Error("Microsoft "+r.status); e.status=r.status; throw e; } return (await r.json()).values||[]; }
 /* → {infos, store, tableau:{ventes, prix} ou null (pas lu)} */
 async function charger(jeton,now){ var r=await S.charger(jeton), x={infos:r.infos,store:r.store,ventes:null,prix:null};
   if(S.demo){ var z=window.PFVENTES, d=z?{ventes:depuisTableau(z.ventes),prix:prix(z.prix)}:demo(now); x.ventes=d.ventes; x.prix=d.prix; return x; }
   try{ var t=await jeton(["Files.ReadWrite"]), F=await Promise.allSettled([feuille(t,"Ventes"),feuille(t,"Prix")]);
     if(F[0].status==="fulfilled") x.ventes=depuisTableau(F[0].value); else console.warn("ventes",F[0].reason); if(F[1].status==="fulfilled") x.prix=prix(F[1].value); else console.warn("prix",F[1].reason); }catch(e){ console.warn("tableau des prix",e); }
   return x; }

 /* ---------- exemples inventés : tirés au sort de façon fixe, prix ronds qui ne sont pas les nôtres ---------- */
 function demo(now){ var s=11, r=function(){ return (s=(s*16807)%2147483647)/2147483647; }, V=[], PX={"Bois blanc":400,"Aggloméré 195":500,"Palma":700,"Tombeau Pin":800,"Talvik":900,"Tonin":1000,"Tolède":1100,"Talmy":1200,"Tallys":1300,"Traimel":1400,"Ti-argent":1500,"Trélazé 1":1600,"Tarantel":1700,"Parisien Pin Ombré":600,"Talmy Long":1250}, K=Object.keys(PX), poids=[1,1,6,4,5,4,2,3,3,2,1,0,1,0,0], tot=poids.reduce(function(a,b){ return a+b; });
   for(var i=5;i>=0;i--){ var d=new Date(now.getFullYear(),now.getMonth()-i,1), n=i?9+Math.floor(r()*9):3; for(var j=0;j<n;j++){ var z=r()*tot, q=0; while((z-=poids[q])>0) q++;
       var a=K[Math.min(q,K.length-1)], cr=r()<(chene(a)?.35:.75)?1:0; V.push({g:0,a:a,m:cle(d),cr:cr,n:1}); if(r()<.8) V.push({g:1,a:A.CAP[Math.floor(r()*r()*A.CAP.length)],m:cle(d),cr:cr,n:1}); } }
   var P={plaque:50,art:{}}; K.forEach(function(k){ P.art[k]={p:PX[k],e:""}; }); return {ventes:V,prix:P}; }

 window.PFCERC={charger:charger,depuisAppli:depuisAppli,depuisTableau:depuisTableau,prix:prix,compter:compter,trois:trois,presentables:presentables,compris:compris,enCours:enCours,detail:detail,bois:bois,DEPART:DEPART};
})();
