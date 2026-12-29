/* 28/12/2026 (l'agence : « quand on tape le dossier, qu'on n'ait pas besoin de refaire la plaquette, retourner chercher les informations ») :
   LA PLAQUETTE au nom du défunt (15 × 8,5 cm d'office, imprimée à l'agence puis pressée), depuis la page d'un défunt (dossier.html).
   - Un toucher sur « Plaquette » : l'aperçu est déjà rempli par le dossier. On relit, on corrige, on imprime.
   - Le même jour, l'agence : « on met juste la date de décès et la date de naissance, juste l'année » : prénom NOM, puis « 1941 – 2026 ».
     Jamais le jour ni le mois. « Tu mets le nom de naissance, oui ou non ; les infos sont toutes reprises » : à l'écran, l'aperçu,
     ce choix (seulement si le dossier connaît le nom) et « Imprimer ». Une case ne se montre que si l'information manque ;
     « Corriger » les montre toutes. Une année absente se tape ici ; le dossier n'est jamais modifié d'ici
     (une année seule n'est pas une date de naissance) : ce qui est tapé reste sur la ligne du Journal, pour la prochaine fois.
   - Le même jour, l'agence (13 h 05) : « que tu puisses mettre année complète ou année seule ; les dimensions, les écritures, que ce soit
     diversifié » : Dates (année seule d'office), 4 écritures, 4 motifs et les plaques Peleman du tarif 2026 (FMT). Sans rien toucher :
     année seule. La mise en page suit la plaque : en hauteur, ou motif à gauche si elle est basse.
   - 29/12/2026, l'agence (photo de l'éditeur Peleman : « que ça puisse prédéfiniment se rentrer ») : d'office, la présentation qu'elle fait
     à la main : plaque 15 × 8,5 cm en haut d'une A4, écriture penchée, « Prénom NOM », « Née NOM », les années, puis « Pompes Funèbres
     BURKHARD » en petit (sur toutes les plaques d'au moins 15 × 5 cm). L'écriture est la plus proche trouvée, pas la même.
   - La feuille : un PDF A4 en taille réelle, traits de coupe aux 4 coins. PAS de miroir dans le PDF : il se règle dans l'imprimante.
   - Journal dossiers : UNE ligne par défunt, Etape PLQ. Motif « prenom=…;nom=…;nee=…;ne=1941;mort=2026 », seulement ce qui diffère
     du dossier (« non » = laissé vide). « …Mq » = le dossier ne le savait pas : dès qu'il le sait, c'est lui qui compte. Et « dates=1;fmt=…;ecr=…;motif=… » s'ils ont été changés.
   - 29/12/2026, l'agence (« on fait tout le temps les mêmes plaquettes, qu'on ait à chaque fois de multiples propositions » ; « en 3 clics » ;
     « c'est surtout pour les plaquettes de cercueil » ; « qu'on ne passe plus du tout par le site Peleman ») : Plaquette, un modèle, Imprimer.
     Les modèles (MOD) se montrent tous déjà remplis ; le choix « Motif » est devenu un modèle. « Sa photo » et « Votre image » : le fichier
     reste sur l'ordinateur, il n'est ni envoyé ni gardé. Aucun modèle n'est proposé d'après le dossier (religion, origine) : la famille choisit.
     Au Journal : « mod=… » remplace « motif=… » (encore lu), et « phrase=… ».
   Se charge après le script de dossier.html et se sert de ses fonctions (jouDe, neeDe, scJournal, peindre…).
   PFPLAQUE.tuile(d)   l'état sous la tuile (appelé par voir())   ·   PFPLAQUE.ouvrir(d) */
(function(){
 "use strict";
 if(window.PFPLAQUE) return;
 const NOIR="#111";
 /* les plaques Peleman : largeur, hauteur, coin arrondi (mm), référence du tarif 2026, précision */
 const FMT={"15x6.5":[150,65,4,"SP4.0090"],"15x5":[150,50,4,"SP4.0004"],"15x8.5":[150,85,4,"SP4.0007"],"15x8.5d":[150,85,4,"SP4.0009","dorée"],"18x9":[180,90,4,"SP4.0077"],"21x6.5":[210,65,4,"SP4.0011"],"19x3.5":[190,35,3,"SP4.0091"],
  "14.2x2.2":[142,22,0,"SP4.0029","inter"],"14.2x2.2d":[142,22,0,"SP4.0030","inter dorée"],"14.2x3":[142,30,0,"SP4.0112","double inter"],"12x4":[120,40,0,"SP4.0016"],"10x3":[100,30,0,"SP4.0094"],"8.5x3":[85,30,3,"SP4.0088"],"8x5":[80,50,0,"SP4.0033","souple, pour urne"]};
 const GRP=[["Plaques",["15x8.5","15x8.5d","15x6.5","15x5","18x9","21x6.5","19x3.5"]],["Inters",["14.2x2.2","14.2x2.2d","14.2x3"]],["Petites",["12x4","10x3","8.5x3","8x5"]]];
 const cm=k=>{ const f=FMT[k], n=x=>String(x/10).replace(".",","); return n(f[0])+" × "+n(f[1])+" cm"; };
 const ECR={habituelle:"Habituelle",classique:"Classique",moderne:"Moderne",gravee:"Gravée",main:"Manuscrite"};
 /* les modèles : n = nom, ecr = écriture d'office, motif/cadre/teinte = le dessin au trait, img = le dessin en couleur (lib/plaquette-dessins.js)
    ou « photo » / « image » (un fichier choisi), pose = gauche, fond, nuit (écrit en blanc), bas, ovale. Les 8 premiers se voient tout de suite. */
 const MOD={"":{n:"Habituelle",ecr:"habituelle"},croix:{n:"Croix",ecr:"gravee",motif:"croix",cadre:1,teinte:"#7a5a24"},rameau:{n:"Rameau",ecr:"classique",motif:"rameau",teinte:"#5c7a55"},coquelicots:{n:"Coquelicots",ecr:"classique",img:"coquelicots",pose:"gauche"},
  mer:{n:"Mer",ecr:"main",img:"mer",pose:"fond",encre:"#12303f"},etoiles:{n:"Étoiles",ecr:"moderne",img:"etoiles",pose:"nuit"},oiseaux:{n:"Oiseaux",ecr:"main",img:"oiseaux",pose:"bas",y:.66},photo:{n:"Sa photo",ecr:"classique",img:"photo",pose:"ovale"},
  cadre:{n:"Cadre",ecr:"classique",cadre:1},montagne:{n:"Montagne",ecr:"moderne",img:"montagne",pose:"gauche"},foret:{n:"Forêt",ecr:"gravee",img:"foret",pose:"gauche"},champs:{n:"Champs de blé",ecr:"main",img:"champs",pose:"bas",y:.8},
  jardin:{n:"Jardin",ecr:"classique",img:"jardin",pose:"gauche"},musique:{n:"Musique",ecr:"main",img:"musique",pose:"fond"},peche:{n:"Pêche",ecr:"habituelle",img:"peche",pose:"fond"},mine:{n:"Mine",ecr:"gravee",img:"mine",pose:"gauche",x:.3},image:{n:"Votre image",ecr:"classique",img:"image",pose:"fond"}};
 const dore=k=>/d$/.test(k), ALUI={photo:1,image:1};                                   // plaque dorée : le blanc ne s'imprime pas, seulement les modèles au trait
 const T=v=>String(v??"").replace(/\s+/g," ").trim(), CH={nee:"nee",dn:"ne",dd:"mort"};
 let D=null, V=null, W=null, occupe=false, DES=null;                                    // le défunt, ce qu'on sait de lui, la fenêtre

 /* ---------- l'écriture : la même sur tous les postes (sinon l'aperçu et l'impression changeraient d'un ordinateur à l'autre) ---------- */
 const LAT="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122", EXT="U+0100-0130,U+0132-0151,U+0154-02BA,U+02BD-02C5,U+02C7-02CC,U+1E00-1E9F,U+1EF2-1EFF";
 let POL=null;
 function police(){ if(POL) return POL;
  const L2=[], f=(nom,fich,w,s)=>[["latin",LAT],["latin-ext",EXT]].forEach(([n,u])=>{ const x=new FontFace(nom,`url("lib/police/${fich.replace("*",n)}.woff2") format("woff2")`,{weight:w,style:s,unicodeRange:u}); document.fonts.add(x); L2.push(x.load()); });
  f("PlaquetteBask","baskerville-*-400-normal","400","normal"); f("PlaquetteBask","baskerville-*-400-italic","400","italic"); f("PlaquetteBask","baskerville-*-700-normal","700","normal");
  f("PlaquetteInter","inter-*","100 900","normal"); f("PlaquetteGrav","cinzel-*-600-normal","600","normal"); f("PlaquetteHab","patrick-hand-*-400-normal","400","normal"); f("PlaquetteMain","dancing-script-*-600-normal","600","normal");
  return POL=Promise.all(L2).catch(e=>{ POL=null; throw e; }); }
 /* les dessins en couleur : chargés une fois, à la première ouverture */
 function dessins(){ return DES||(DES=window.PFDESSIN?Promise.resolve():new Promise((ok,ko)=>{ const e=document.createElement("script"); e.src="lib/plaquette-dessins.js"; e.onload=ok; e.onerror=()=>{ e.remove(); DES=null; ko(new Error("dessins")); }; document.head.appendChild(e); })); }
 /* g = le nom, p = le prénom (s'il a la sienne), i = « née … », t = les dates ; le nombre ajuste la taille d'une écriture à l'autre */
 const SER=',"Times New Roman",serif', B="PlaquetteBask"+SER, POLICES={habituelle:{g:["400","PlaquetteHab,cursive",1],i:["400","PlaquetteHab,cursive",1],t:["400","PlaquetteHab,cursive",1],penche:.2,tailles:[10.4,7.8,7.6,3.9],vides:[5.2,4.2,3.6]},classique:{g:["700",B,1],i:["italic 400",B,1],t:["400",B,1]},moderne:{g:["700","PlaquetteInter,Arial,sans-serif",1],i:["400","PlaquetteInter,Arial,sans-serif",1],t:["400","PlaquetteInter,Arial,sans-serif",1]},
  gravee:{g:["600","PlaquetteGrav"+SER,1.06],i:["600","PlaquetteGrav"+SER,.9],t:["600","PlaquetteGrav"+SER,1]},main:{p:["600","PlaquetteMain,cursive",1.45],g:["700",B,.92],i:["italic 400",B,1],t:["400",B,1]}};

 /* ---------- les années : « 12/05/1941 », « 1941-05-12 » ou « 1941 » → 1941 ---------- */
 const an=v=>{ const m=/^(?:(\d{4})(?:-\d{2}-\d{2}.*)?|\d{1,2}[\/.\-]\d{1,2}[\/.\-](\d{4}))$/.exec(T(v)), n=m?+(m[1]||m[2]):0; return n>1850&&n<=new Date().getFullYear()?String(n):""; };
 /* la date entière : « 12/05/1941 » ou « 1941-05-12… » → 12/05/1941, seulement si ce jour a existé */
 const jour=v=>{ v=T(v); let m=/^(\d{4})-(\d{2})-(\d{2})(T.*)?$/.exec(v), a; if(m){ const x=m[4]?new Date(v):new Date(+m[1],m[2]-1,+m[3]); a=[x.getDate(),x.getMonth()+1,x.getFullYear()]; } else { m=/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(v); if(!m) return ""; a=[+m[1],+m[2],+m[3]]; }
  const x=new Date(a[2],a[1]-1,a[0]); return x.getDate()===a[0]&&x.getMonth()===a[1]-1&&a[2]>1850&&x<=new Date()?String(a[0]).padStart(2,"0")+"/"+String(a[1]).padStart(2,"0")+"/"+a[2]:""; };
 const rang=v=>v.split("/").reverse().join(""), MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 const enMots=v=>{ const [j,m,a]=v.split("/"); return (+j===1?"1er":+j)+" "+MOIS[m-1]+" "+a; };
 const premier=(...l)=>{ for(const v of l){ const x=an(v); if(x) return l.map(jour).find(j=>j&&an(j)===x)||x; } return ""; };      // la date entière si une source la sait, sinon l'année

 /* ---------- ce que le dossier sait ---------- */
 function dossierDit(d){ const i=d.inf||{}, s=d.sais&&d.sais.d||{}, l=d.loc||{}, r=d.reg||{}, f=r.faits||{}, n=typeof NEUF==="object"&&NEUF[d.k]||{};
  return {prenom:beauP(d.prenom||""),nom:T(d.nom).toUpperCase(),nee:neeDe(d)||T(f.NeeNom).toUpperCase(),dn:premier(i.Naissance,s.naiss,l.naiss,f.Naissance,r.dn,n.dn),dd:premier(d.dd,i.Deces,s.deces,l.deces,f.Deces,r.dd)}; }
 /* ce que le dossier sait dans la forme choisie : l'année, ou la date entière */
 const su=d=>{ const X=dossierDit(d), f=V&&V.plein?jour:an; X.an={dn:an(X.dn),dd:an(X.dd)}; X.dn=f(X.dn); X.dd=f(X.dd); return X; };
 const ligne=d=>PLUS.jou?jouDe(d).filter(f=>f.Etape==="PLQ"&&f.Etat!=="Annulé").sort((a,b)=>Date.parse(b.Quand)-Date.parse(a.Quand))[0]||null:null;
 const mot=(f,k)=>{ const m=new RegExp("(?:^|;)"+k+"=([^;]*)").exec(f&&f.Motif||""); return m?m[1]:""; };

 /* ---------- le dessin : le même pour l'aperçu et pour l'impression ; c = contexte à l'échelle du millimètre ---------- */
 const mel=(x,y,k)=>x+(y-x)*k;
 function croix(c,x,y,h){ const w=h*.6, e=h*.085; c.fillRect(x-e/2,y,e,h); c.fillRect(x-w/2,y+h*.27,w,e); }
 function rameau(c,x,y,l){ c.save(); c.translate(x,y); c.scale(l/100,l/100); c.lineWidth=1.3; c.strokeStyle=c.fillStyle; c.lineCap="round";       // 100 de long, centré
  const P=t=>[mel(-48,48,t),9*Math.sin(t*Math.PI)-4]; c.beginPath(); for(let i=0;i<=30;i++){ const p=P(i/30); i?c.lineTo(...p):c.moveTo(...p); } c.stroke();
  const f=(t,s,g)=>{ const [a,b]=P(t), pente=Math.atan2(9*Math.PI*Math.cos(t*Math.PI),96); c.save(); c.translate(a,b); c.rotate(pente+s*.62); c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(g*.5,-g*.24,g,0); c.quadraticCurveTo(g*.5,g*.24,0,0); c.fill(); c.restore(); };
  for(let i=0;i<7;i++){ const t=.1+i*.125, g=mel(19,14,i/6); f(t,-1,g); f(t+.05,1,g); } f(.97,0,14); c.restore(); }
 function cadre(c,L,H,r){ const m=Math.min(3.2,H*.075), t=(d,e)=>{ c.lineWidth=e; c.beginPath(); c.roundRect(d,d,L-2*d,H-2*d,Math.max(0,r-d*.5)); c.stroke(); }; c.strokeStyle=c.fillStyle; t(m,.5); if(H>=40) t(m+1.3,.2); }
 /* remplit le cadre x, y, l, h sans déformer ; px, py = la partie qu'on garde (0 à 1) */
 function couvre(c,g,x,y,l,h,px,py){ const L=g.naturalWidth||g.width, H=g.naturalHeight||g.height, k=Math.max(l/L,h/H), a=l/k, b=h/k; c.drawImage(g,(L-a)*px,(H-b)*py,a,b,x,y,l,h); }
 /* l'image du modèle ; rend [début, hauteur] de la place qui reste au texte. Elle dépasse la plaque de 3 mm (FP), comme chez Peleman : pas de bord blanc si la plaque est posée un peu de travers. */
 const FP=3;
 function decor(c,v,M,L,H,pts){ const g=ALUI[M.img]?v.photo:window.PFDESSIN&&PFDESSIN(M.img,pts), large=L/H>2.6, pose=M.pose==="bas"&&large?"fond":M.pose, px=ALUI[M.img]?v.px??.5:M.x??.5, py=ALUI[M.img]?v.py??.3:M.y??.55;
  if(pose==="gauche"){ const l=large?Math.min(H*1.25,L*.24):L*.38; if(g) couvre(c,g,-FP,-FP,l+FP,H+2*FP,px,py); return [l,H]; }
  if(pose==="ovale"){ const h=H*.8, l=h*.76, x=Math.min(9,L*.06), y=H*.1; c.save(); c.beginPath(); c.ellipse(x+l/2,y+h/2,l/2,h/2,0,0,7); c.save(); c.clip(); if(g) couvre(c,g,x,y,l,h,px,py); else { c.fillStyle="#e3e6ec"; c.fillRect(x,y,l,h); c.fillStyle="#aab3c2"; c.beginPath(); c.arc(x+l/2,y+h*.4,l*.2,0,7); c.fill(); c.beginPath(); c.ellipse(x+l/2,y+h*.95,l*.42,h*.32,0,0,7); c.fill(); } c.restore(); c.beginPath(); c.ellipse(x+l/2,y+h/2,l/2,h/2,0,0,7); c.lineWidth=.6; c.strokeStyle="#a88f5e"; c.stroke(); c.restore(); return [x+l,H]; }
  if(pose==="bas"){ const h=H*.5, y=H-h; if(g){ couvre(c,g,-FP,y,L+2*FP,h+FP,px,py); const d=c.createLinearGradient(0,y,0,y+h*.42); d.addColorStop(0,"#fff"); d.addColorStop(1,"rgba(255,255,255,0)"); c.fillStyle=d; c.fillRect(-FP,y-.2,L+2*FP,h*.42+.2); } return [0,H*.56]; }
  if(g){ couvre(c,g,-FP,-FP,L+2*FP,H+2*FP,px,pose==="nuit"?1:py); c.fillStyle=pose==="nuit"?"rgba(12,24,60,.28)":"rgba(255,255,255,.6)"; c.fillRect(-FP,-FP,L+2*FP,H+2*FP); } else if(pose==="nuit"){ c.fillStyle="#1c3468"; c.fillRect(0,0,L,H); }
  else if(M.img==="image"){ c.fillStyle="#e9ecf1"; c.fillRect(0,0,L,H); c.fillStyle="#d5dae3"; c.beginPath(); c.moveTo(0,H); c.lineTo(L*.28,H*.42); c.lineTo(L*.5,H*.8); c.lineTo(L*.7,H*.55); c.lineTo(L,H); c.fill(); c.beginPath(); c.arc(L*.86,H*.2,H*.09,0,7); c.fill(); } return [0,H]; }
 function dessiner(c,v,fond,pts){ const [L,H,coin]=FMT[v.fmt], P=POLICES[v.ecr], M=MOD[v.mod||""], motif=M.motif||"", trait=M.teinte||NOIR, u=H/65, bas=L/H>4, cote=L/H>2.6||motif==="rameau", k0=!!M.cadre; c.fillStyle=fond||"#fff"; c.fillRect(-FP,-FP,L+2*FP,H+2*FP);
  const [deb,Hz]=M.img?decor(c,v,M,L,H,pts||1400):[0,H], pied=M.pose==="bas"&&Hz<H; c.fillStyle=M.pose==="nuit"?"#fff":M.encre||NOIR; c.textAlign="left"; c.textBaseline="alphabetic";
  const bord=Math.min(9,L*.06)+(k0?H<40?1:2.5:0), dessin=!!motif, mw=!dessin||!cote?0:motif==="croix"?H*.36:H*.26, G=deb?deb+Math.min(5,L*.035):bord+(mw?mw+Math.min(6,H*.12):0), large=L-(deb?Math.min(5,L*.035):bord)-G, R=[];
  const larg=m=>m.reduce((s,[t,p])=>{ c.font=p[0]+" 10px "+p[1]; return s+c.measureText(t).width/10*p[2]; },0);                 // pour une taille de 1
  const ajout=(m,taille,avant)=>{ m=m.filter(x=>x[0]); R.push({m,taille:Math.min(taille*u,large/larg(m)),avant:avant*u}); };
  if(!v.prenom&&!v.nom) return; const [t1,t2,t3,t4]=!bas&&P.tailles||[13.5,7,v.plein?7.6:9.5,3.6], [v1,v2,v3]=P.vides||[4.4,6.2,5]; const pp=P.p||P.g, un=[[v.prenom&&v.nom?v.prenom+" ":v.prenom,pp],[v.nom,P.g]].filter(x=>x[0]);
  if(bas) ajout(un,24,0); else if(!P.p&&larg(un)*Math.min(t1,9.5)*u<=large) ajout(un,t1,0);                                               // sur une ligne tant que ça reste grand ; sinon prénom puis nom
  else { if(v.prenom) ajout([[v.prenom,pp]],Math.min(t1,11),0); if(v.nom) ajout([[v.nom,P.g]],Math.min(t1,11),P.p&&v.prenom?5:3.4); }
  const nee=v.nee?(v.homme?"Né ":"Née ")+v.nee:"", dates=f=>[v.dn,v.dd].map(x=>v.plein?jour(x)&&f(jour(x)):an(x)).filter(Boolean).join(" – ");
  if(nee&&!bas) ajout([[nee,P.i]],t2,v1);
  let t=dates(enMots); const tb=bas?15:t3, avec=x=>bas&&nee?[[nee+(x?"   ·   ":""),P.i],[x,P.t]]:[[x,P.t]];
  if(v.plein&&t&&large/larg(avec(t).filter(x=>x[0]))<tb*u*.72) t=dates(x=>x);                                                  // trop long en toutes lettres : 12/05/1941
  if(t||bas&&nee) ajout(avec(t),tb,bas?11:v2);
  if(v.phrase&&!bas) ajout([[v.phrase,["italic 400",B,1]]],5.6,v3);
  const maison=L>=150&&H>=50; if(maison&&!pied) ajout([["Pompes Funèbres BURKHARD",P.t]],t4,v3);
  if(maison&&pied){ const z=t4*u*.8, f=["400",B,1], l=larg([["Pompes Funèbres BURKHARD",f]])*z; c.save(); c.fillStyle="rgba(255,255,255,.82)"; c.beginPath(); c.roundRect((L-l)/2-2.5,H-z*1.95,l+5,z*1.5,z*.5); c.fill(); c.restore(); c.font="400 "+z+"px "+B; c.fillText("Pompes Funèbres BURKHARD",(L-l)/2,H-z*.9); }
  const ht=r=>r.taille*.76*Math.max(...r.m.map(x=>x[1]===P.p?.9*x[1][2]:x[1][2])), mh=dessin&&!cote?13*u:0, ma=mh?4.5*u:0;
  let tout=R.reduce((s,r,i)=>s+ht(r)+(i?r.avant:0),0)+mh+ma; const k=Math.min(1,(Hz-2*Math.max(Hz*(pied?.06:.1),k0?Math.min(3.2,H*.075)+2.2:0))/tout); tout*=k; let y=(Hz-tout)/2;     // trop haut : tout rétrécit ensemble
  const encre=c.fillStyle; c.fillStyle=trait;
  if(mh){ croix(c,L/2,y,mh*k); y+=(mh+ma)*k; }
  if(mw){ if(motif==="croix") croix(c,bord+mw/2,H*.2,H*.6); else { c.save(); c.translate(bord+mw/2,H/2); c.rotate(-Math.PI/2); rameau(c,0,0,H*.74); c.restore(); } }
  if(k0) cadre(c,L,H,coin); c.fillStyle=encre;
  R.forEach((r,i)=>{ y+=((i?r.avant:0)+ht(r))*k; const z=r.taille*k; let x=G+(large-larg(r.m)*z)/2; r.m.forEach(([t,p])=>{ c.font=p[0]+" "+z*p[2]+"px "+p[1]; if(P.penche){ c.save(); c.transform(1,0,-P.penche,1,x+P.penche*z*.35,y); c.fillText(t,0,0); c.restore(); } else c.fillText(t,x,y); x+=c.measureText(t).width; }); }); }
 function image(v,ppp,d=0){ const [l,h]=FMT[v.fmt], L=l+2*d, H=h+2*d, k=ppp/25.4, e=document.createElement("canvas"); e.width=Math.round(L*k); e.height=Math.round(H*k); const c=e.getContext("2d"); c.scale(e.width/L,e.height/H); c.translate(d,d); dessiner(c,v,"#fff",2400); return e; }

 /* ---------- le PDF : A4, taille réelle, la plaquette en haut au milieu ---------- */
 async function pdf(v){ v={fmt:"15x8.5",ecr:"habituelle",mod:"",...v}; await police(); const M=MOD[v.mod]; if(M.img&&!ALUI[M.img]) await dessins(); const [L,H]=FMT[v.fmt], LP=L>180?297:210, HP=L>180?210:297;          // plus de 18 cm : la feuille en paysage
  const e=image(v,600,FP), J=new Uint8Array(await (await new Promise((ok,ko)=>e.toBlob(b=>b?ok(b):ko(new Error("image")),"image/jpeg",.98))).arrayBuffer());
  const p=72/25.4, n=x=>(x*p).toFixed(3), X=(LP-L)/2, Y=HP-13-H, S=[]; [[X,1],[X+L,-1]].forEach(([x,a])=>[[Y,1],[Y+H,-1]].forEach(([y,b])=>{
   S.push(`${n(x-a*4)} ${n(y)} m ${n(x-a*9)} ${n(y)} l S`,`${n(x)} ${n(y-b*4)} m ${n(x)} ${n(y-b*9)} l S`); }));
  const flux=`q ${n(L+2*FP)} 0 0 ${n(H+2*FP)} ${n(X-FP)} ${n(Y-FP)} cm /I Do Q\n0.55 G 0.3 w\n${S.join("\n")}`;
  const E=new TextEncoder(), P=[], off=[]; let t=0; const add=x=>{ const u=typeof x==="string"?E.encode(x):x; P.push(u); t+=u.length; }, obj=(i,...x)=>{ off[i]=t; add(i+" 0 obj\n"); x.forEach(add); add("\nendobj\n"); };
  add("%PDF-1.7\n"); obj(1,"<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>"); obj(2,"<</Type/Pages/Kids[3 0 R]/Count 1>>");
  obj(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${n(LP)} ${n(HP)}]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>`);
  obj(4,`<</Length ${flux.length}>>\nstream\n${flux}\nendstream`);
  obj(5,`<</Type/XObject/Subtype/Image/Width ${e.width}/Height ${e.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${J.length}>>\nstream\n`,J,"\nendstream");
  const x=t; add("xref\n0 6\n0000000000 65535 f \n"+[1,2,3,4,5].map(i=>String(off[i]).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(P,{type:"application/pdf"}); }

 /* ---------- la fenêtre ---------- */
 const $$=s=>W.querySelector(s);
 function fenetre(){ if(W) return; const st=document.createElement("style");
  st.textContent=`#pPlq{border:0;border-radius:26px;padding:26px 30px 28px;width:min(820px,calc(100vw - 24px));max-height:calc(100dvh - 24px);box-sizing:border-box;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.18);color:#1d1d1f;background:#fff}
#pPlq::backdrop{background:rgba(245,245,247,.75);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
#pPlq h2{margin:0 90px 16px 0;font-size:28px;letter-spacing:-.3px}#pPlq .pqF{position:absolute;top:22px;right:24px;font:inherit;font-size:16px;font-weight:600;color:#0071e3;background:none;border:0;cursor:pointer;padding:8px}
#pPlq .pqA{background:#eef0f3;border-radius:20px;padding:26px;display:flex;justify-content:center}#pPlq canvas{display:block;width:100%;max-width:560px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.18),0 8px 22px rgba(0,0,0,.12)}
#pPlq .pqG{display:flex;flex-wrap:wrap;gap:14px;margin-top:20px}#pPlq .pqG>div{flex:1 1 30%;min-width:0}#pPlq .pqG:not(:has(>div:not([hidden]))){display:none}#pPlq .pqL{display:grid;grid-template-columns:1fr 1fr;gap:16px 28px;margin-top:20px}#pPlq .pqL>.pqW{grid-column:1/-1}#pPlq .pqO{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:17px;font-weight:700}#pPlq .pqO[hidden]{display:none}#pPlq .pqS{display:flex;flex:none;width:200px;background:#ececf0;border-radius:14px;padding:4px;box-sizing:border-box}#pPlq .pqS button{flex:1;font:inherit;font-size:16px;font-weight:600;border:0;border-radius:11px;background:none;color:#515154;cursor:pointer;min-height:42px}#pPlq .pqS button[aria-pressed=true]{background:#fff;color:#1d1d1f;box-shadow:0 1px 4px rgba(0,0,0,.16)}#pPlq .pqC{display:block;margin:12px auto 0;font:inherit;font-size:16px;font-weight:600;color:#0071e3;background:none;border:0;padding:8px 14px;cursor:pointer}#pPlq .pqS button{white-space:nowrap}#pPlq .pq-dates .pqS{width:226px}#pPlq .pq-dates button{font-size:15px;padding:0 4px}#pPlq .pqS.pqX{width:auto;flex:1;max-width:560px}#pPlq select{font:inherit;font-size:17px;font-weight:600;color:#1d1d1f;background:#fff;border:1.5px solid #d2d2d7;border-radius:14px;padding:8px 12px;min-height:50px;flex:1;min-width:0;max-width:560px}#pPlq .pqG label{display:block;font-size:15px;font-weight:700;margin:0 0 6px 2px}
#pPlq input{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:18px;font-weight:600;color:#1d1d1f;background:#fff;border:1.5px solid #d2d2d7;border-radius:14px;padding:10px 14px;min-height:50px}
#pPlq input:focus{outline:3px solid rgba(0,113,227,.25);border-color:#0071e3}#pPlq input::placeholder{color:#a1a1a6;font-weight:500}#pPlq .pqV input{border-color:#e08a00;background:#fffaf2}
#pPlq .pqN{display:block;margin:6px 2px 0;font-size:14px;line-height:1.35;color:#6e6e73}#pPlq .pqN:empty{display:none}#pPlq .pqN.or{color:#9a5b00}
#pPlq .pqGo{position:sticky;bottom:0;z-index:2;box-shadow:0 0 0 8px #fff;display:block;width:100%;margin-top:22px;min-height:56px;font:inherit;font-size:19px;font-weight:700;color:#fff;background:#0071e3;border:0;border-radius:16px;cursor:pointer}#pPlq .pqGo:disabled{background:#c7c7cc;cursor:default}
#pPlq .pqM{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}#pPlq .pqM button{font:inherit;font-size:16px;font-weight:600;color:#1d1d1f;background:#f5f5f7;border:0;border-radius:18px;padding:12px 12px 11px;cursor:pointer;min-width:0;display:flex;flex-direction:column;justify-content:space-between;gap:10px;align-items:center}#pPlq .pqM button[aria-pressed=true]{box-shadow:0 0 0 3px #0071e3}#pPlq .pqM canvas{margin:auto 0;box-shadow:0 1px 2px rgba(0,0,0,.18),0 4px 12px rgba(0,0,0,.1)}
#pPlq .pqPlus{display:block;margin:18px auto 0;font:inherit;font-size:17px;font-weight:600;color:#0060c5;background:#eaf3fe;border:0;border-radius:14px;padding:13px 24px;cursor:pointer}#pPlq [hidden]{display:none!important}
#pPlq .pqR{font:inherit;font-size:16px;font-weight:600;color:#0071e3;background:none;border:0;cursor:pointer;padding:0 8px 10px 0;margin-top:-8px}#pPlq .pqP{display:block;margin:14px auto 0;font:inherit;font-size:16px;font-weight:600;color:#0060c5;background:#eaf3fe;border:0;border-radius:14px;padding:12px 20px;cursor:pointer}#pPlq .pqA canvas.gl{cursor:grab;touch-action:none}
#pPlq.gr{width:min(1180px,calc(100vw - 24px))}
#pPlq .pqI{margin:10px 0 0;text-align:center;font-size:14px;color:#6e6e73}#pPlq .pqE,#pPlq .pqE1{margin:12px 0 0;text-align:center;color:#b3261e;font-weight:600;font-size:15px}#pPlq .pqE:empty,#pPlq .pqE1:empty{display:none}
@media(max-width:700px){#pPlq{padding:20px 16px 22px;border-radius:22px}#pPlq .pqM{grid-template-columns:1fr 1fr;gap:10px}#pPlq .pqM button{padding:8px 8px 9px;font-size:15px;border-radius:15px}#pPlq h2{font-size:24px}#pPlq .pqF{top:14px;right:12px}#pPlq .pqA{padding:14px;border-radius:16px}#pPlq .pqG{gap:12px 10px}#pPlq .pqG>div{flex-basis:40%}#pPlq .pqL{grid-template-columns:1fr;gap:14px}#pPlq .pqO.pqW{display:block}#pPlq .pqO.pqW[hidden]{display:none}#pPlq .pqW .pqS,#pPlq .pqW select{margin-top:6px;width:100%}#pPlq .pqX button{font-size:15px;padding:0 2px}#pPlq .pq-ecr .pqS{flex-wrap:wrap}#pPlq .pq-ecr button{flex:1 1 30%}#pPlq .pqO:not(.pqW) .pqS{width:210px}#pPlq .pq-nee>span{font-size:16px}#pPlq .pqG>.pqNee{flex-basis:100%}}`;
  document.head.appendChild(st);
  W=document.createElement("dialog"); W.id="pPlq"; W.className="no-pf"; W.setAttribute("aria-labelledby","pqT");
  const c=(k,l,a)=>`<div class="pq_${k}${k==="nee"?" pqNee":""}"><label for="pq_${k}">${l}</label><input id="pq_${k}" autocomplete="off" spellcheck="false"${a||""}><span class="pqN" id="pqn_${k}" role="status"></span></div>`;
  const choix=(k,l,o,x)=>`<div class="pqO pq-${k}${x?" pqW":""}"><span id="pql_${k}">${l}</span><div class="pqS${x?" pqX":""}" data-c="${k}" role="group" aria-labelledby="pql_${k}">${(k==="nee"?["1",""]:k==="dates"?["an","1"]:Object.keys(o)).map(v=>`<button type="button" data-v="${v}">${o[v]}</button>`).join("")}</div></div>`;
  W.innerHTML=`<button type="button" class="pqF">Fermer</button><h2 id="pqT">Plaquette</h2><div class="pq1"><div class="pqM"></div><button type="button" class="pqPlus">Voir d'autres modèles</button><p class="pqE1" role="alert"></p></div><div class="pq2"><button type="button" class="pqR">‹ Tous les modèles</button><div class="pqA"><canvas role="img"></canvas></div><button type="button" class="pqP"></button><input type="file" accept="image/*" class="pqFi" hidden aria-label="Choisir une image">
<div class="pqL">${choix("dates","Dates",{an:"Année seule",1:"Complètes"})}${choix("nee","Nom de naissance",{1:"Oui","":"Non"})}${choix("ecr","Écriture",ECR,1)}
<div class="pqO pqW"><label for="pq_fmt">Dimensions</label><select id="pq_fmt">${GRP.map(([g,l])=>`<optgroup label="${g}">${l.map(k=>`<option value="${k}">${cm(k)}${FMT[k][4]?" · "+FMT[k][4]:""}</option>`).join("")}</optgroup>`).join("")}</select></div></div>
<div class="pqG">${c("prenom","Prénom")}${c("nom","NOM",' autocapitalize="characters"')}${c("nee","Nom de naissance",' autocapitalize="characters"')}${c("dn","Année de naissance",' inputmode="numeric" maxlength="10"')}${c("dd","Année de décès",' inputmode="numeric" maxlength="10"')}${c("phrase","Phrase",' maxlength="60" placeholder="Facultatif"')}</div>
<p class="pqE" role="alert"></p><button type="button" class="pqGo">Imprimer</button><p class="pqI"></p><button type="button" class="pqC">Corriger</button></div>`;
  document.body.appendChild(W);
  $$(".pqF").onclick=()=>W.close(); W.addEventListener("click",e=>{ if(e.target===W) W.close(); });
  W.querySelectorAll("input").forEach(i=>i.addEventListener("input",()=>{ $$(".pqE").textContent=""; montrer(); }));
  W.querySelectorAll(".pqS").forEach(g=>{ g.onclick=e=>{ const b=e.target.closest("button"); if(!b) return; const v=b.dataset.v, c=g.dataset.c; if(c==="nee") V.nee=!!v; else if(c==="dates") forme(v==="1"); else V[c]=v; $$(".pqE").textContent=""; montrer(); }; });
  $$('[data-c=ecr]').querySelectorAll("button").forEach(b=>{ const p=POLICES[b.dataset.v]; b.style.setProperty("font-family",(p.p||p.g)[1],"important"); });
  $$(".pqM").onclick=e=>{ const b=e.target.closest("button"); if(b) prendre(b.dataset.m); }; $$(".pqPlus").onclick=()=>{ V.plus=true; grille(); $$(".pqM").children[8].focus({preventScroll:true}); };
  $$(".pqR").onclick=()=>{ V.vue=1; montrer(); W.scrollTop=0; }; $$(".pqP").onclick=()=>$$(".pqFi").click(); $$(".pqFi").onchange=e=>{ const f=e.target.files[0]; e.target.value=""; if(f) poser(f); };
  { const e=$$(".pqA canvas"); let g=null; e.onpointerdown=x=>{ if(!V.photo||!ALUI[V.mod]) return; g=[x.clientX,x.clientY,V.px,V.py]; e.setPointerCapture(x.pointerId); }; e.onpointermove=x=>{ if(!g) return; const b=n=>Math.max(0,Math.min(1,n)); V.px=b(g[2]-(x.clientX-g[0])/e.clientWidth*1.6); V.py=b(g[3]-(x.clientY-g[1])/e.clientHeight*1.6); montrer(); }; e.onpointerup=e.onpointercancel=()=>{ g=null; }; }
  $$("#pq_fmt").onchange=e=>{ V.fmt=e.target.value; montrer(); };
  ["dn","dd"].forEach(c=>$$("#pq_"+c).addEventListener("input",e=>{ if(!V.plein||!/^insert/.test(e.inputType||"")) return; const i=e.target, d=i.value.replace(/\D/g,"").slice(0,8), v=d.length<2?d:d.length<4?d.slice(0,2)+"/"+d.slice(2):d.slice(0,2)+"/"+d.slice(2,4)+"/"+d.slice(4); if(v!==i.value){ i.value=v; montrer(); } }));
  $$(".pqC").onclick=()=>{ V.tout=true; montrer(); $$("#pq_prenom").focus(); };
  $$(".pqGo").onclick=imprimer; }

 const frais=()=>{ D=DOS.find(x=>x.k===D.k)||D; return D; };                   // une relecture de l'agence refait les dossiers : toujours le dernier
 /* année seule ↔ date entière : ce qui est écrit suit, et la date entière revient si l'année n'a pas changé */
 function forme(p){ if(p===V.plein) return; const X=dossierDit(frais()); ["dn","dd"].forEach(c=>{ const i=$$("#pq_"+c), v=T(i.value); if(!p){ if(jour(v)) V.garde[c]=jour(v); i.value=an(v)||v; } else i.value=[V.garde[c],jour(X[c])].find(j=>j&&an(j)===an(v))||v; }); V.plein=p; }
 /* un modèle touché : sa présentation et son écriture ; « Sa photo » demande tout de suite le fichier */
 function prendre(m){ if(m!==V.mod){ V.mod=m; V.ecr=MOD[m].ecr; } V.vue=2; $$(".pqE").textContent=""; if(MOD[m].img&&dore(V.fmt)) V.fmt="15x8.5"; montrer(); W.scrollTop=0; if(ALUI[m]&&!V.photo) $$(".pqFi").click(); else (faute(lu())?$$("#pq_"+faute(lu())[0]):$$(".pqGo")).focus({preventScroll:true}); }
 /* la photo ou l'image choisie : ramenée à une taille utile, gardée le temps de la fenêtre seulement */
 async function poser(f){ const u=URL.createObjectURL(f), v=V; try{ const i=new Image(); i.src=u; await i.decode(); const k=Math.min(1,3600/Math.max(i.naturalWidth,i.naturalHeight)), e=document.createElement("canvas"); e.width=Math.round(i.naturalWidth*k); e.height=Math.round(i.naturalHeight*k); e.getContext("2d").drawImage(i,0,0,e.width,e.height); v.photo=e; v.px=.5; v.py=.3; if(V===v) $$(".pqE").textContent=""; }
  catch(e){ if(V===v) $$(".pqE").textContent="Cette image ne s'ouvre pas ici : choisissez une photo JPG ou PNG."; } finally{ URL.revokeObjectURL(u); } if(V===v&&W.open) montrer(); }
 function toile(e,v,l,pts){ const F=FMT[v.fmt], [L,H]=F; e.width=l; e.height=Math.round(l*H/L); const c=e.getContext("2d"); c.setTransform(e.width/L,0,0,e.height/H,0,0); dessiner(c,v,dore(v.fmt)?"#dcc07a":"#fff",pts); e.style.aspectRatio=L+"/"+H; e.style.borderRadius=(F[2]||.6)/L*100+"% / "+(F[2]||.6)/H*100+"%"; }
 /* tous les modèles, remplis ; sur une plaque dorée, seulement ceux au trait */
 function grille(){ const v=lu(), G=$$(".pqM"), L=Object.keys(MOD).filter(m=>!(MOD[m].img&&dore(V.fmt))), i=L.indexOf(V.mod); if(i>7) V.plus=true; const vus=V.plus?L:L.slice(0,8);
  G.innerHTML=vus.map(m=>`<button type="button" data-m="${m}" aria-pressed="${!!V.deja&&m===V.mod}"><canvas></canvas><span>${MOD[m].n}</span></button>`).join(""); $$(".pqPlus").hidden=V.plus||L.length<=8;
  G.querySelectorAll("button").forEach(b=>toile(b.firstChild,{...v,mod:b.dataset.m,ecr:b.dataset.m===V.mod?v.ecr:MOD[b.dataset.m].ecr},520,700)); }
 const lu=()=>({fmt:V.fmt,ecr:V.ecr,mod:V.mod,photo:V.photo,px:V.px,py:V.py,phrase:T($$("#pq_phrase").value),plein:V.plein,prenom:T($$("#pq_prenom").value),nom:T($$("#pq_nom").value).toUpperCase(),nee:V.nee?T($$("#pq_nee").value).toUpperCase():"",dn:T($$("#pq_dn").value),dd:T($$("#pq_dd").value),homme:V.homme});
 /* ce qui empêche d'imprimer (un nom ou un décès absent, une année impossible) */
 function faute(v){ const f=V.plein?jour:an, mal=c=>V.plein?an(v[c])&&v[c].length===4?"Il manque le jour et le mois.":"Date à revoir.":"Année à revoir.";
  if(!v.nom) return ["nom","Le nom manque."]; if(v.dn&&!f(v.dn)) return ["dn",mal("dn")]; if(!v.dd) return ["dd","À compléter."]; if(!f(v.dd)) return ["dd",mal("dd")];
  if(v.dn&&rang(f(v.dn))>rang(f(v.dd))) return ["dn","La naissance est après le décès."]; return null; }
 function montrer(){ const un=V.vue===1; $$(".pq1").hidden=!un; $$(".pq2").hidden=un; W.classList.toggle("gr",un); if(un) return grille();
  const v=lu(), X=su(frais()), f=faute(v), F=FMT[V.fmt], e=$$(".pqA canvas"), k=Math.min(3,window.devicePixelRatio||1), sien=!!ALUI[V.mod], vide=sien&&!V.photo; toile(e,v,560*k*1.5); e.style.maxWidth=Math.min(560,280+F[0]*2)+"px"; e.classList.toggle("gl",sien&&!vide);
  $$(".pqP").hidden=!sien; $$(".pqP").textContent=(vide?"Choisir ":"Changer ")+(V.mod==="photo"?"la photo":"l'image");
  e.setAttribute("aria-label","Plaquette : "+[v.prenom,v.nom,v.nee&&(v.homme?"Né ":"Née ")+v.nee,v.dn,v.dd].filter(Boolean).join(", "));
  $$(".pq-nee").hidden=!T($$("#pq_nee").value); $$("#pq_fmt").value=V.fmt; const etat={nee:V.nee?"1":"",dates:V.plein?"1":"an",ecr:V.ecr}; W.querySelectorAll(".pqS").forEach(g=>g.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===etat[g.dataset.c]))));
  [["dn","naissance","12/05/1940","1940"],["dd","décès","20/12/2026","2026"]].forEach(([c,m,j,a])=>{ $$(".pq_"+c+" label").textContent=(V.plein?"Date":"Année")+" de "+m; $$("#pq_"+c).placeholder=V.plein?j:a; });
  $$(".pqI").textContent=`${cm(V.fmt)} · ${F[3]} · imprimante « EPSON plaque » · taille réelle · miroir réglé dans l'imprimante`+(sien?" · avec l'accord de la famille, l'image n'est pas gardée":"");
  W.querySelectorAll("#pq_fmt option").forEach(o=>{ o.disabled=!!MOD[V.mod].img&&dore(o.value); }); $$(".pq_phrase").hidden=!V.tout&&!v.phrase;
  ["prenom","nom","nee","dn","dd"].forEach(c=>{ $$(".pq_"+c).hidden=!(V.tout||c!=="nee"&&!X[c]); }); $$(".pqC").hidden=V.tout;
  Object.keys(CH).concat("nom").forEach(c=>{ const n=$$("#pqn_"+c), i=$$("#pq_"+c), tape=document.activeElement===i&&v[c]&&f&&f[0]===c&&v[c].length<(V.plein?10:4); let t="", cl="";
   if(f&&f[0]===c&&!tape){ t=f[1]; cl="or"; }
   else if(c==="dn"&&!v.dn){ t=X.dn?"Pas écrite sur la plaquette.":V.plein?"Manque au dossier.":"Manque au dossier : l'année suffit."; cl="or"; }
   else if(c!=="nom"&&v[c]&&X[c]&&norm(v[c])!==norm(X[c])&&!tape){ t="Le dossier dit "+X[c]+". Il n'est pas modifié."; cl="or"; }
   n.className="pqN "+cl; n.textContent=t; i.parentElement.classList.toggle("pqV",!v[c]&&c!=="nee"&&!(c==="dn"&&X.dn)); });
  $$(".pqGo").disabled=occupe||!!f||vide; }

 function ouvrir(d){ fenetre(); D=d; const P=ligne(d), dans=(k,o,z)=>{ const m=mot(P,k); return m in o?m:z; }; V={homme:civDe(d)==="Monsieur",plein:mot(P,"dates")==="1",fmt:dans("fmt",FMT,"15x8.5"),ecr:dans("ecr",ECR,"habituelle"),mod:dans("mod",MOD,dans("motif",MOD,"")),deja:!!P,vue:P?2:1,garde:{}}; if(MOD[V.mod].img&&dore(V.fmt)) V.fmt="15x8.5"; if(P&&!mot(P,"ecr")&&(mot(P,"mod")||!mot(P,"motif"))) V.ecr=MOD[V.mod].ecr; $$("#pq_phrase").value=mot(P,"phrase"); const X=su(d);
  if(norm(X.nee)===norm(X.nom)) X.nee="";
  $$("#pq_prenom").value=mot(P,"prenom")||X.prenom; $$("#pq_nom").value=mot(P,"nom")||X.nom;
  Object.keys(CH).forEach(c=>{ const m=mot(P,CH[c]); $$("#pq_"+c).value=m==="non"?"":m||X[c]||mot(P,CH[c]+"Mq")||X.an[c]||""; });
  V.nee=mot(P,"nee")!=="non"; if(!V.nee) $$("#pq_nee").value=X.nee; $$(".pqE").textContent=$$(".pqE1").textContent="";
  V.tout=["prenom","nom","dn","dd","nee"].some(c=>{ const x=$$("#pq_"+c).value; return X[c]&&norm(x)!==norm(X[c]); });   // une correction gardée se voit toujours
  if(!W.open){ if(W.showModal) W.showModal(); else W.setAttribute("open",""); } W.scrollTop=0;
  const v0=V; montrer(); police().then(()=>{ if(W.open&&V===v0) montrer(); },()=>{}); dessins().then(()=>{ if(W.open&&V===v0) montrer(); },()=>{ if(W.open&&V===v0) $$(V.vue===1?".pqE1":".pqE").textContent="Les dessins en couleur ne se chargent pas : vérifiez la connexion."; });
  if(V.vue===1) $$(".pqM button").focus({preventScroll:true}); else if(!X.dn&&!$$("#pq_dn").value&&mot(P,"ne")!=="non"&&matchMedia("(hover:hover)").matches) $$("#pq_dn").focus({preventScroll:true}); else $$(".pqGo").focus({preventScroll:true}); }

 async function imprimer(){ if(occupe) return; const v=lu(), d=frais(); if(faute(v)) return montrer(); occupe=true; montrer(); $$(".pqGo").textContent="Préparation…"; $$(".pqE").textContent="";
  const nom=[v.prenom,v.nom].filter(Boolean).join(" "), titre="Plaquette – "+nom, w=window.PFPRINT?PFPRINT.ouvrir(titre):null;      // tout de suite, dans le clic : sinon le navigateur bloque l'onglet
  try{ const b=await pdf(v); if(!w||!PFPRINT.pdf(w,b,titre)) PFPRINT.telecharger(b,titre+".pdf"); }
  catch(e){ console.warn("plaquette",e); if(window.PFPRINT) PFPRINT.fermer(w); $$(".pqE").textContent="La plaquette n'a pas pu être préparée : vérifiez la connexion et réessayez."; occupe=false; $$(".pqGo").textContent="Imprimer"; montrer(); return; }
  try{ await noter(d,v); }catch(e){ console.warn("plaquette : journal",e); $$(".pqE").textContent="La plaquette s'ouvre, mais ce n'est pas noté dans le dossier : vérifiez la connexion."; }finally{ occupe=false; $$(".pqGo").textContent="Imprimer"; V.deja=true; if(D.k===d.k) montrer(); } }

 /* ---------- la ligne au Journal : préparée, et ce qui a été changé ---------- */
 async function noter(d,v){ if(!DEMO&&CONN!=="ok") return; const X=su(d), s=x=>T(x).replace(/[;=]/g," "), P=ligne(d); if(norm(X.nee)===norm(X.nom)) X.nee="";
  const f={Libelle:"Plaquette préparée",Etat:"Fait",Par:(()=>{ try{ return window.PFQUI&&PFQUI.get()||localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } })(),Quand:new Date().toISOString(),
   Motif:[v.plein&&"dates=1",v.fmt!=="15x8.5"&&"fmt="+v.fmt,v.ecr!==MOD[v.mod].ecr&&"ecr="+v.ecr,v.mod&&"mod="+v.mod,v.phrase&&"phrase="+s(v.phrase),v.prenom&&v.prenom!==X.prenom&&"prenom="+s(v.prenom),v.nom!==X.nom&&"nom="+s(v.nom),...Object.keys(CH).map(c=>v[c]===X[c]||c==="nee"&&!X.nee&&!v.nee?"":!v[c]?CH[c]+"=non":CH[c]+(X[c]?"":"Mq")+"="+s(v[c]))].filter(Boolean).join(";").slice(0,250)};
  if(P&&P._id){ await scJournal(f,P._id); Object.assign(P,f); }
  else { const g={Title:(TEST?"SUPPRIMER TEST ":"")+nomDe(d),DossierID:d.id||0,Etape:"PLQ",Origine:"Appli",...f}, id=await scJournal(g); g._id=id; if(PLUS.jou&&!PLUS.jou.some(x=>x._id===id)) PLUS.jou.unshift(g); }
  peindre(); }

 function tuile(d){ const s=$("sPlq"); if(s) s.textContent=ligne(d)?"✓ Préparée":""; }
 { const t=$("tPlq"); t.addEventListener("click",e=>{ e.preventDefault(); if(CUR) ouvrir(CUR); }); t.addEventListener("keydown",e=>{ if(e.key===" "){ e.preventDefault(); t.click(); } }); }
 window.addEventListener("hashchange",()=>{ if(W&&W.open) W.close(); });
 window.PFPLAQUE={tuile,ouvrir,_pdf:pdf,_image:image,_mod:Object.entries(MOD).map(([k,m])=>[k,m.ecr])};
 if(CUR) tuile(CUR);
})();
