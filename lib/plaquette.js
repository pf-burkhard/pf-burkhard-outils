/* 28/12/2026 (l'agence : « quand on tape le dossier, qu'on n'ait pas besoin de refaire la plaquette, retourner chercher les informations ») :
   LA PLAQUETTE au nom du défunt (15 × 6,5 cm d'office, imprimée à l'agence puis pressée), depuis la page d'un défunt (dossier.html).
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
   - 29/12/2026, l'agence (photos : des plaquettes 15 × 6,5 imprimées avec le gabarit 15 × 8,5, « ça donne des plaquettes dégueulasses » ; « réutiliser
     la page pour faire de l'économie, une fois la partie haute, une fois la partie basse ») : 15 × 6,5 d'office, et LA FEUILLE : 4 places de 15 × 6,5
     (3 de 15 × 8,5) sur une A4. On remplit DU BAS VERS LE HAUT : la partie imprimée se découpe en bas, le haut de la feuille reste intact, entre
     toujours le premier dans l'imprimante, et les places qui restent ne bougent pas. Le miroir de l'imprimante n'y change rien : tout est centré.
     L'ordinateur retient les places prises (localStorage, des hauteurs, aucun nom). « Avec la suivante » : plusieurs plaquettes en un seul passage.
   - 29/12/2026, l'agence : « quand c'est une femme, il y a toujours le nom de naissance, il ne faut pas le demander » : le choix Oui / Non ne reste que pour
     un homme ou une civilité inconnue. S'il manque au dossier, sa case se montre ; le même nom n'est pas écrit deux fois ; un ancien « nee=non » ne compte plus.
     « Quand on met les dates complètes, il ne faut pas mettre le mois, il faut mettre 12/09/1949 » : toujours en chiffres.
   - 29/12/2026, première vraie impression : « que ça fasse peut-être 1 mm de plus pour qu'on puisse la poser » : un contour gris à 1 mm de la plaque remplace
     les traits de coupe ; la plaque se pose dedans, face contre la feuille. La feuille était sortie à l'endroit : le miroir reste un réglage de l'imprimante
     (« Image miroir », notice Peleman), jamais dans le PDF (sinon deux miroirs) ; la fenêtre le rappelle.
   - 29/12/2026, l'agence : « que ça propose tout le temps différents motifs, différentes écritures, peut-être des fonds de couleur, de façon facile et
     diversifiée » : 24 propositions, 8 à la fois (« Autres propositions »), dont 7 à fond de couleur (« fond » dans MOD). Jamais sur une plaque dorée.
   Se charge après le script de dossier.html et se sert de ses fonctions (jouDe, neeDe, scJournal, peindre…).
   PFPLAQUE.tuile(d)   l'état sous la tuile (appelé par voir())   ·   PFPLAQUE.ouvrir(d) */
(function(){
 "use strict";
 if(window.PFPLAQUE) return;
 const NOIR="#111";
 /* les plaques Peleman : largeur, hauteur, coin arrondi (mm), référence du tarif 2026, précision */
 const FMT={"15x6.5":[150,65,4,"SP4.0090"],"15x5":[150,50,4,"SP4.0004"],"15x8.5":[150,85,4,"SP4.0007"],"15x8.5d":[150,85,4,"SP4.0009","dorée"],"18x9":[180,90,4,"SP4.0077"],"21x6.5":[210,65,4,"SP4.0011"],"19x3.5":[190,35,3,"SP4.0091"],
  "14.2x2.2":[142,22,0,"SP4.0029","inter"],"14.2x2.2d":[142,22,0,"SP4.0030","inter dorée"],"14.2x3":[142,30,0,"SP4.0112","double inter"],"12x4":[120,40,0,"SP4.0016"],"10x3":[100,30,0,"SP4.0094"],"8.5x3":[85,30,3,"SP4.0088"],"8x5":[80,50,0,"SP4.0033","souple, pour urne"]};
 const GRP=[["Plaques",["15x6.5","15x8.5","15x8.5d","15x5","18x9","21x6.5","19x3.5"]],["Inters",["14.2x2.2","14.2x2.2d","14.2x3"]],["Petites",["12x4","10x3","8.5x3","8x5"]]];
 const DEF="15x6.5", FP=3, MG=5, PAS=1, A4H=297;                                       // d'office ; débord autour de la plaque, marge en haut et en bas de la feuille, espace entre deux places (mm)
 const cm=k=>{ const f=FMT[k], n=x=>String(x/10).replace(".",","); return n(f[0])+" × "+n(f[1])+" cm"; };
 const ECR={habituelle:"Habituelle",classique:"Classique",moderne:"Moderne",gravee:"Gravée",main:"Manuscrite"};
 /* les modèles : n = nom, ecr = écriture d'office, motif/cadre/teinte = le dessin au trait, img = le dessin en couleur (lib/plaquette-dessins.js)
    ou « photo » / « image » (un fichier choisi), pose = gauche, fond, nuit (écrit en blanc), bas, ovale. fond = deux couleurs en dégradé, encre = la couleur du texte. Huit par page, dans cet ordre. */
 const MOD={"":{n:"Habituelle",ecr:"habituelle"},ciel:{n:"Ciel",ecr:"main",fond:["#cfe3f5","#f6fafe"],encre:"#17354f"},coquelicots:{n:"Coquelicots",ecr:"classique",img:"coquelicots",pose:"gauche"},nuit:{n:"Bleu nuit",ecr:"gravee",fond:["#1d2f57","#0f1c3a"],encre:"#fff",cadre:1,teinte:"#c9b37e"},
  sauge:{n:"Vert sauge",ecr:"moderne",fond:["#dfe9d8","#c9d9c0"],encre:"#233322",motif:"rameau",teinte:"#4f6e49"},mer:{n:"Mer",ecr:"main",img:"mer",pose:"fond",encre:"#12303f"},ivoire:{n:"Ivoire",ecr:"classique",fond:["#fbf5e6","#f1e5c9"],encre:"#2d2415",cadre:1,teinte:"#8a6a2f"},photo:{n:"Sa photo",ecr:"classique",img:"photo",pose:"ovale"},
  croix:{n:"Croix",ecr:"gravee",motif:"croix",cadre:1,teinte:"#7a5a24"},rameau:{n:"Rameau",ecr:"classique",motif:"rameau",teinte:"#5c7a55"},etoiles:{n:"Étoiles",ecr:"moderne",img:"etoiles",pose:"nuit"},lavande:{n:"Lavande",ecr:"habituelle",fond:["#eee9f8","#cdc1e6"],encre:"#2c2147"},
  oiseaux:{n:"Oiseaux",ecr:"main",img:"oiseaux",pose:"bas",y:.66},montagne:{n:"Montagne",ecr:"moderne",img:"montagne",pose:"gauche"},ardoise:{n:"Ardoise",ecr:"classique",fond:["#4a525e","#2b313a"],encre:"#fff",motif:"rameau",teinte:"#d5dbe3"},champs:{n:"Champs de blé",ecr:"main",img:"champs",pose:"bas",y:.8},
  cadre:{n:"Cadre",ecr:"classique",cadre:1},rose:{n:"Rose poudré",ecr:"main",fond:["#fbeceb","#efcbcd"],encre:"#4a1f2a"},foret:{n:"Forêt",ecr:"gravee",img:"foret",pose:"gauche"},jardin:{n:"Jardin",ecr:"classique",img:"jardin",pose:"gauche"},
  musique:{n:"Musique",ecr:"main",img:"musique",pose:"fond"},peche:{n:"Pêche",ecr:"habituelle",img:"peche",pose:"fond"},mine:{n:"Mine",ecr:"gravee",img:"mine",pose:"gauche",x:.3},image:{n:"Votre image",ecr:"classique",img:"image",pose:"fond"}}, PAGE=8;
 const coul=m=>!!(MOD[m].img||MOD[m].fond);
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
 const rang=v=>v.split("/").reverse().join("");
 const premier=(...l)=>{ for(const v of l){ const x=an(v); if(x) return l.map(jour).find(j=>j&&an(j)===x)||x; } return ""; };      // la date entière si une source la sait, sinon l'année

 /* ---------- ce que le dossier sait ---------- */
 function dossierDit(d){ const i=d.inf||{}, s=d.sais&&d.sais.d||{}, l=d.loc||{}, r=d.reg||{}, f=r.faits||{}, n=typeof NEUF==="object"&&NEUF[d.k]||{};
  return {prenom:beauP(d.prenom||""),nom:T(d.nom).toUpperCase(),nee:neeDe(d)||T(f.NeeNom).toUpperCase(),dn:premier(i.Naissance,s.naiss,l.naiss,f.Naissance,r.dn,n.dn),dd:premier(d.dd,i.Deces,s.deces,l.deces,f.Deces,r.dd)}; }
 /* ce que le dossier sait dans la forme choisie : l'année, ou la date entière */
 const su=(d,plein=V&&V.plein)=>{ const X=dossierDit(d), f=plein?jour:an; X.an={dn:an(X.dn),dd:an(X.dd)}; X.dn=f(X.dn); X.dd=f(X.dd); return X; };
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
 function decor(c,v,M,L,H,pts){ const g=ALUI[M.img]?v.photo:window.PFDESSIN&&PFDESSIN(M.img,pts), large=L/H>2.6, pose=M.pose==="bas"&&large?"fond":M.pose, px=ALUI[M.img]?v.px??.5:M.x??.5, py=ALUI[M.img]?v.py??.3:M.y??.55;
  if(pose==="gauche"){ const l=large?Math.min(H*1.25,L*.24):L*.38; if(g) couvre(c,g,-FP,-FP,l+FP,H+2*FP,px,py); return [l,H]; }
  if(pose==="ovale"){ const h=H*.8, l=h*.76, x=Math.min(9,L*.06), y=H*.1; c.save(); c.beginPath(); c.ellipse(x+l/2,y+h/2,l/2,h/2,0,0,7); c.save(); c.clip(); if(g) couvre(c,g,x,y,l,h,px,py); else { c.fillStyle="#e3e6ec"; c.fillRect(x,y,l,h); c.fillStyle="#aab3c2"; c.beginPath(); c.arc(x+l/2,y+h*.4,l*.2,0,7); c.fill(); c.beginPath(); c.ellipse(x+l/2,y+h*.95,l*.42,h*.32,0,0,7); c.fill(); } c.restore(); c.beginPath(); c.ellipse(x+l/2,y+h/2,l/2,h/2,0,0,7); c.lineWidth=.6; c.strokeStyle="#a88f5e"; c.stroke(); c.restore(); return [x+l,H]; }
  if(pose==="bas"){ const h=H*.5, y=H-h; if(g){ couvre(c,g,-FP,y,L+2*FP,h+FP,px,py); const d=c.createLinearGradient(0,y,0,y+h*.42); d.addColorStop(0,"#fff"); d.addColorStop(1,"rgba(255,255,255,0)"); c.fillStyle=d; c.fillRect(-FP,y-.2,L+2*FP,h*.42+.2); } return [0,H*.56]; }
  if(g){ couvre(c,g,-FP,-FP,L+2*FP,H+2*FP,px,pose==="nuit"?1:py); c.fillStyle=pose==="nuit"?"rgba(12,24,60,.28)":"rgba(255,255,255,.6)"; c.fillRect(-FP,-FP,L+2*FP,H+2*FP); } else if(pose==="nuit"){ c.fillStyle="#1c3468"; c.fillRect(0,0,L,H); }
  else if(M.img==="image"){ c.fillStyle="#e9ecf1"; c.fillRect(0,0,L,H); c.fillStyle="#d5dae3"; c.beginPath(); c.moveTo(0,H); c.lineTo(L*.28,H*.42); c.lineTo(L*.5,H*.8); c.lineTo(L*.7,H*.55); c.lineTo(L,H); c.fill(); c.beginPath(); c.arc(L*.86,H*.2,H*.09,0,7); c.fill(); } return [0,H]; }
 function dessiner(c,v,fond,pts){ const [L,H,coin]=FMT[v.fmt], P=POLICES[v.ecr], M=MOD[v.mod||""], motif=M.motif||"", trait=M.teinte||NOIR, u=H/65, bas=L/H>4, cote=L/H>2.6||motif==="rameau", k0=!!M.cadre; c.fillStyle=fond||"#fff"; c.fillRect(-FP,-FP,L+2*FP,H+2*FP);
  if(M.fond){ const d=c.createLinearGradient(0,-FP,L*.25,H+FP); d.addColorStop(0,M.fond[0]); d.addColorStop(1,M.fond[1]); c.fillStyle=d; c.fillRect(-FP,-FP,L+2*FP,H+2*FP); }
  const [deb,Hz]=M.img?decor(c,v,M,L,H,pts||1400):[0,H], pied=M.pose==="bas"&&Hz<H; c.fillStyle=M.pose==="nuit"?"#fff":M.encre||NOIR; c.textAlign="left"; c.textBaseline="alphabetic";
  const bord=Math.min(9,L*.06)+(k0?H<40?1:2.5:0), dessin=!!motif, mw=!dessin||!cote?0:motif==="croix"?H*.36:H*.26, G=deb?deb+Math.min(5,L*.035):bord+(mw?mw+Math.min(6,H*.12):0), large=L-(deb?Math.min(5,L*.035):bord)-G, R=[];
  const larg=m=>m.reduce((s,[t,p])=>{ c.font=p[0]+" 10px "+p[1]; return s+c.measureText(t).width/10*p[2]; },0);                 // pour une taille de 1
  const ajout=(m,taille,avant)=>{ m=m.filter(x=>x[0]); R.push({m,taille:Math.min(taille*u,large/larg(m)),avant:avant*u}); };
  if(!v.prenom&&!v.nom) return; const [t1,t2,t3,t4]=!bas&&P.tailles||[13.5,7,v.plein?7.6:9.5,3.6], [v1,v2,v3]=P.vides||[4.4,6.2,5]; const pp=P.p||P.g, un=[[v.prenom&&v.nom?v.prenom+" ":v.prenom,pp],[v.nom,P.g]].filter(x=>x[0]);
  if(bas) ajout(un,24,0); else if(!P.p&&larg(un)*Math.min(t1,9.5)*u<=large) ajout(un,t1,0);                                               // sur une ligne tant que ça reste grand ; sinon prénom puis nom
  else { if(v.prenom) ajout([[v.prenom,pp]],Math.min(t1,11),0); if(v.nom) ajout([[v.nom,P.g]],Math.min(t1,11),P.p&&v.prenom?5:3.4); }
  const nee=v.nee?(v.homme?"Né ":"Née ")+v.nee:"", t=[v.dn,v.dd].map(x=>v.plein?jour(x):an(x)).filter(Boolean).join(" – ");
  if(nee&&!bas) ajout([[nee,P.i]],t2,v1);
  const tb=bas?15:t3, avec=x=>bas&&nee?[[nee+(x?"   ·   ":""),P.i],[x,P.t]]:[[x,P.t]];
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

 /* ---------- la feuille : les places prises, en partant du bas (liste de hauteurs en mm) ---------- */
 const CLE="pfb_plq_feuille", CLA="pfb_plq_attente", large=k=>FMT[k][0]>180, haut=k=>FMT[k][1]+2*FP, pied=F=>F.reduce((s,h)=>s+h+PAS,MG);
 const tient=(F,l)=>!l.length||pied(F.concat(l.slice(0,-1)))+l[l.length-1]<=A4H-MG;
 /* la feuille resservie et « Avec la suivante » attendent l'essai sur du papier ordinaire (sens de la feuille, feuille raccourcie) : seule la page d'essai les montre.
    Éteint : une plaquette par feuille, en haut, comme avant. */
 const RESSERT=window.PFPLAQUE_ESSAI===true;
 let FEU=null, ATT=null;                                                                // ATT : les plaquettes qui attendent la suivante [{k,v}], le temps de l'onglet
 const lireF=()=>{ if(!RESSERT) return []; try{ const x=JSON.parse(localStorage.getItem(CLE)||"[]"); FEU=Array.isArray(x)&&x.every(h=>h>0&&h<A4H)&&pied(x)<=A4H?x:[]; }catch(e){ FEU=FEU||[]; } return FEU.slice(); };
 const garderF=F=>{ if(!RESSERT) return; FEU=F; try{ localStorage.setItem(CLE,JSON.stringify(F)); }catch(e){} };
 const att=()=>{ if(!RESSERT) return []; if(!ATT){ try{ ATT=JSON.parse(sessionStorage.getItem(CLA)||"[]").filter(x=>x&&x.k&&x.v&&FMT[x.v.fmt]&&MOD[x.v.mod]); }catch(e){ ATT=[]; } } return ATT; };
 const garderA=L=>{ if(!RESSERT) return; ATT=L; try{ sessionStorage.setItem(CLA,JSON.stringify(L.filter(x=>!x.v.photo))); }catch(e){} };      // une photo n'est jamais écrite sur l'ordinateur
 const autres=()=>att().filter(x=>x.k!==D.k);

 /* ---------- le PDF : A4, taille réelle ; L = les plaquettes, F = les places déjà prises ---------- */
 /* le contour où poser la plaque : 1 mm autour, coins ronds (p = points par mm) */
 function contour(x,y,l,h,r,n){ const d=1.15, k=.5523; x-=d; y-=d; l+=2*d; h+=2*d; r+=d; const q=r*(1-k), P=(...a)=>a.map(n).join(" ");
  return `${P(x+r,y)} m ${P(x+l-r,y)} l ${P(x+l-q,y,x+l,y+q,x+l,y+r)} c ${P(x+l,y+h-r)} l ${P(x+l,y+h-q,x+l-q,y+h,x+l-r,y+h)} c ${P(x+r,y+h)} l ${P(x+q,y+h,x,y+h-q,x,y+h-r)} c ${P(x,y+r)} l ${P(x,y+q,x+q,y,x+r,y)} c s`; }
 async function pdf(L0,F=[]){ const L=[].concat(L0).map(v=>({fmt:DEF,ecr:"habituelle",mod:"",...v})); await police(); if(L.some(v=>MOD[v.mod].img&&!ALUI[MOD[v.mod].img])) await dessins();
  const pay=large(L[0].fmt), LP=pay?297:210, HP=pay?210:A4H, p=72/25.4, n=x=>(x*p).toFixed(3), I=[], S=[], C=[]; let bas=pay||!RESSERT?HP-13-FMT[L[0].fmt][1]-FP:pied(F);      // plus de 18 cm : la feuille en paysage, une seule plaque en haut
  for(const v of L){ const [l,h]=FMT[v.fmt], e=image(v,600,FP), X=(LP-l)/2, Y=bas+FP; bas+=h+2*FP+PAS;
   I.push({l:e.width,h:e.height,J:new Uint8Array(await (await new Promise((ok,ko)=>e.toBlob(b=>b?ok(b):ko(new Error("image")),"image/jpeg",.98))).arrayBuffer())}); C.push(`q ${n(l+2*FP)} 0 0 ${n(h+2*FP)} ${n(X-FP)} ${n(Y-FP)} cm /I${I.length} Do Q`);
S.push(contour(X,Y,l,h,FMT[v.fmt][2],n)); }
  if(RESSERT&&!pay&&!F.length) S.push(`${n(8)} ${n(A4H-26)} m ${n(8)} ${n(A4H-12)} l S`,`${n(5.5)} ${n(A4H-15.5)} m ${n(8)} ${n(A4H-12)} l ${n(10.5)} ${n(A4H-15.5)} l S`);               // la flèche : le côté qui va au fond du bac
  const flux=C.join("\n")+"\n1 G 0.9 w\n"+S.join("\n")+"\n0.55 G 0.3 w\n"+S.join("\n"), N=4+I.length;
  const E=new TextEncoder(), P=[], off=[]; let t=0; const add=x=>{ const u=typeof x==="string"?E.encode(x):x; P.push(u); t+=u.length; }, obj=(i,...x)=>{ off[i]=t; add(i+" 0 obj\n"); x.forEach(add); add("\nendobj\n"); };
  add("%PDF-1.7\n"); obj(1,"<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>"); obj(2,"<</Type/Pages/Kids[3 0 R]/Count 1>>");
  obj(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${n(LP)} ${n(HP)}]/Resources<</XObject<<${I.map((_,i)=>`/I${i+1} ${5+i} 0 R`).join("")}>>>>/Contents 4 0 R>>`);
  obj(4,`<</Length ${flux.length}>>\nstream\n${flux}\nendstream`);
  I.forEach(({l,h,J},i)=>obj(5+i,`<</Type/XObject/Subtype/Image/Width ${l}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${J.length}>>\nstream\n`,J,"\nendstream"));
  const x=t; add(`xref\n0 ${N+1}\n0000000000 65535 f \n`+Array.from({length:N},(_,i)=>i+1).map(i=>String(off[i]).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<</Size ${N+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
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
#pPlq .pqU{display:flex;gap:22px;align-items:center;margin-top:22px;padding:18px;background:#f5f5f7;border-radius:18px}#pPlq .pqZ{position:relative;flex:none;width:141px;height:200px;background:#fff;border-radius:3px;box-shadow:0 1px 2px rgba(0,0,0,.2),0 4px 12px rgba(0,0,0,.08)}#pPlq .pqZ button{position:absolute;left:50%;transform:translateX(-50%);box-sizing:border-box;padding:0;margin:0;font:600 13px/1 inherit;font-family:inherit;border-radius:4px;border:1.5px dashed #b9b9c0;background:#fff;color:#6e6e73;cursor:pointer;overflow:hidden}
#pPlq .pqZ .pris{border:0;background:repeating-linear-gradient(135deg,#dcdce1 0 4px,#ececf0 4px 8px);cursor:default}#pPlq .pqZ .pris:not(:disabled){cursor:pointer}#pPlq .pqZ .ici{border:0;background:#0071e3;color:#fff}#pPlq .pqZ .avec{border:0;background:#7ab5f0;color:#fff;cursor:default}
#pPlq .pqZ .libre{cursor:default}#pPlq .pqT{min-width:0;flex:1}#pPlq .pqT b{font-size:18px}#pPlq .pqT p{margin:4px 0 0;font-size:16px;line-height:1.4;color:#3a3a3c}#pPlq .pqT p:empty{display:none}#pPlq .pqT .pqT2{color:#9a5b00}#pPlq .pqNv{margin-top:8px;font:inherit;font-size:16px;font-weight:600;color:#0060c5;background:none;border:0;padding:8px 0;cursor:pointer}
#pPlq.gr{width:min(1180px,calc(100vw - 24px))}
#pPlq .pqRa{margin:20px 0 -8px;text-align:center;font-size:16px;line-height:1.45;color:#3a3a3c;text-wrap:balance}#pPlq .pqI{margin:10px 0 0;text-align:center;font-size:14px;color:#6e6e73}#pPlq .pqE,#pPlq .pqE1{margin:12px 0 0;text-align:center;color:#b3261e;font-weight:600;font-size:15px}#pPlq .pqE:empty,#pPlq .pqE1:empty{display:none}
@media(max-width:700px){#pPlq{padding:20px 16px 22px;border-radius:22px}#pPlq .pqM{grid-template-columns:1fr 1fr;gap:10px}#pPlq .pqM button{padding:8px 8px 9px;font-size:15px;border-radius:15px}#pPlq h2{font-size:24px}#pPlq .pqF{top:14px;right:12px}#pPlq .pqA{padding:14px;border-radius:16px}#pPlq .pqG{gap:12px 10px}#pPlq .pqG>div{flex-basis:40%}#pPlq .pqL{grid-template-columns:1fr;gap:14px}#pPlq .pqO.pqW{display:block}#pPlq .pqO.pqW[hidden]{display:none}#pPlq .pqW .pqS,#pPlq .pqW select{margin-top:6px;width:100%}#pPlq .pqX button{font-size:15px;padding:0 2px}#pPlq .pq-ecr .pqS{flex-wrap:wrap}#pPlq .pq-ecr button{flex:1 1 30%}#pPlq .pqO:not(.pqW) .pqS{width:210px}#pPlq .pq-nee>span{font-size:16px}#pPlq .pqG>.pqNee{flex-basis:100%}}`;
  document.head.appendChild(st);
  W=document.createElement("dialog"); W.id="pPlq"; W.className="no-pf"; W.setAttribute("aria-labelledby","pqT");
  const c=(k,l,a)=>`<div class="pq_${k}${k==="nee"?" pqNee":""}"><label for="pq_${k}">${l}</label><input id="pq_${k}" autocomplete="off" spellcheck="false"${a||""}><span class="pqN" id="pqn_${k}" role="status"></span></div>`;
  const choix=(k,l,o,x)=>`<div class="pqO pq-${k}${x?" pqW":""}"><span id="pql_${k}">${l}</span><div class="pqS${x?" pqX":""}" data-c="${k}" role="group" aria-labelledby="pql_${k}">${(k==="nee"?["1",""]:k==="dates"?["an","1"]:Object.keys(o)).map(v=>`<button type="button" data-v="${v}">${o[v]}</button>`).join("")}</div></div>`;
  W.innerHTML=`<button type="button" class="pqF">Fermer</button><h2 id="pqT">Plaquette</h2><div class="pq1"><div class="pqM"></div><button type="button" class="pqPlus">Autres propositions</button><p class="pqE1" role="alert"></p></div><div class="pq2"><button type="button" class="pqR">‹ Les propositions</button><div class="pqA"><canvas role="img"></canvas></div><button type="button" class="pqP"></button><input type="file" accept="image/*" class="pqFi" hidden aria-label="Choisir une image">
<div class="pqL">${choix("dates","Dates",{an:"Année seule",1:"Complètes"})}${choix("nee","Nom de naissance",{1:"Oui","":"Non"})}${choix("ecr","Écriture",ECR,1)}
<div class="pqO pqW"><label for="pq_fmt">Dimensions</label><select id="pq_fmt">${GRP.map(([g,l])=>`<optgroup label="${g}">${l.map(k=>`<option value="${k}">${cm(k)}${FMT[k][4]?" · "+FMT[k][4]:""}</option>`).join("")}</optgroup>`).join("")}</select></div></div>
<div class="pqG">${c("prenom","Prénom")}${c("nom","NOM",' autocapitalize="characters"')}${c("nee","Nom de naissance",' autocapitalize="characters"')}${c("dn","Année de naissance",' inputmode="numeric" maxlength="10"')}${c("dd","Année de décès",' inputmode="numeric" maxlength="10"')}${c("phrase","Phrase",' maxlength="60" placeholder="Facultatif"')}</div>
<div class="pqU"><div class="pqZ" role="group" aria-label="La feuille"></div><div class="pqT"><b></b><p class="pqT1"></p><p class="pqT2"></p><button type="button" class="pqNv">Feuille neuve</button></div></div>
<p class="pqE" role="alert"></p><p class="pqRa">Papier de transfert, réglage <b>Image miroir</b>. Sur la feuille, le texte est <b>à l'envers</b>, comme dans un miroir. La plaque se pose face contre lui, dans le contour gris.</p><button type="button" class="pqGo">Imprimer</button><button type="button" class="pqC pqAv">Imprimer avec la suivante</button><p class="pqI"></p><button type="button" class="pqC pqCo">Corriger</button></div>`;
  document.body.appendChild(W);
  $$(".pqF").onclick=()=>W.close(); W.addEventListener("click",e=>{ if(e.target===W) W.close(); });
  W.querySelectorAll("input").forEach(i=>i.addEventListener("input",()=>{ $$(".pqE").textContent=""; montrer(); }));
  W.querySelectorAll(".pqS").forEach(g=>{ g.onclick=e=>{ const b=e.target.closest("button"); if(!b) return; const v=b.dataset.v, c=g.dataset.c; if(c==="nee") V.nee=!!v; else if(c==="dates") forme(v==="1"); else V[c]=v; $$(".pqE").textContent=""; montrer(); }; });
  $$('[data-c=ecr]').querySelectorAll("button").forEach(b=>{ const p=POLICES[b.dataset.v]; b.style.setProperty("font-family",(p.p||p.g)[1],"important"); });
  $$(".pqM").onclick=e=>{ const b=e.target.closest("button"); if(b) prendre(b.dataset.m); }; $$(".pqPlus").onclick=()=>{ V.page++; grille(); W.scrollTop=0; $$(".pqM button").focus({preventScroll:true}); };
  $$(".pqR").onclick=()=>{ V.vue=1; V.page=null; montrer(); W.scrollTop=0; }; $$(".pqP").onclick=()=>$$(".pqFi").click(); $$(".pqFi").onchange=e=>{ const f=e.target.files[0]; e.target.value=""; if(f) poser(f); };
  { const e=$$(".pqA canvas"); let g=null; e.onpointerdown=x=>{ if(!V.photo||!ALUI[V.mod]) return; g=[x.clientX,x.clientY,V.px,V.py]; e.setPointerCapture(x.pointerId); }; e.onpointermove=x=>{ if(!g) return; const b=n=>Math.max(0,Math.min(1,n)); V.px=b(g[2]-(x.clientX-g[0])/e.clientWidth*1.6); V.py=b(g[3]-(x.clientY-g[1])/e.clientHeight*1.6); montrer(); }; e.onpointerup=e.onpointercancel=()=>{ g=null; }; }
  $$("#pq_fmt").onchange=e=>{ V.fmt=e.target.value; montrer(); };
  ["dn","dd"].forEach(c=>$$("#pq_"+c).addEventListener("input",e=>{ if(!V.plein||!/^insert/.test(e.inputType||"")) return; const i=e.target, d=i.value.replace(/\D/g,"").slice(0,8), v=d.length<2?d:d.length<4?d.slice(0,2)+"/"+d.slice(2):d.slice(0,2)+"/"+d.slice(2,4)+"/"+d.slice(4); if(v!==i.value){ i.value=v; montrer(); } }));
  $$(".pqCo").onclick=()=>{ V.tout=true; montrer(); $$("#pq_prenom").focus(); };
  $$(".pqNv").onclick=()=>{ V.feu=[]; montrer(); };
  $$(".pqZ").onclick=e=>{ const b=e.target.closest("button"); if(!b||occupe) return; const i=+b.dataset.i, F=V.feu; if(b.classList.contains("pris")) V.feu=F.slice(0,-1); else V.feu=F.concat(Array(i).fill(haut(V.fmt))); $$(".pqE").textContent=""; montrer(); };
  $$(".pqAv").onclick=()=>{ const v=lu(); if(occupe||faute(v)) return; if(autres().length<att().length){ garderA(autres()); montrer(); } else { garderA([...autres(),{k:D.k,v}]); W.close(); } peindre(); };
  $$(".pqGo").onclick=imprimer; }

 /* la feuille à l'écran : bleu = ici, hachuré = déjà imprimé ; toucher une place libre = tout ce qui est dessous est pris ; toucher la dernière prise = la reprendre */
 const mots=l=>l.map(x=>[x.v.prenom,x.v.nom].filter(Boolean).join(" ")).join(", ");
 function lot(v){ const A=large(v.fmt)?[]:autres(), L=[...A,{k:D.k,v}]; return A.length&&!tient([],L.map(x=>haut(x.v.fmt)))?[{k:D.k,v}]:L; }
 function feuille(v){ const pay=large(v.fmt), L=lot(v), l=L.map(x=>haut(x.v.fmt)), plein=!pay&&!tient(V.feu,l), F=plein?[]:V.feu, Z=$$(".pqZ"), h=haut(v.fmt), R=[]; let y=MG; Z.hidden=pay; $$(".pqU").hidden=!RESSERT;
  const pose=(cl,k,i,t,n)=>{ R.push(`<button type="button" class="${cl}" data-i="${i}" style="bottom:${y/A4H*100}%;height:${k/A4H*100}%;width:${(FMT[v.fmt][0]+2*FP)/210*100}%"${cl==="avec"||cl==="libre"||cl==="pris"&&i!==F.length-1?" disabled":""} aria-label="${n}">${t}</button>`); y+=k+PAS; };
  F.forEach((k,i)=>pose("pris",k,i,"",i===F.length-1?"Déjà imprimée. Reprendre cette place":"Déjà imprimée")); L.slice(0,-1).forEach((x,i)=>pose("avec",l[i],0,"","Plaquette en attente")); pose("ici",h,0,h>40?"Ici":"","La plaquette s'imprime ici");
  for(let i=1;y+h<=A4H-MG&&L.length===1;i++) pose("",h,i,"","Imprimer à cette place"); for(;y+h<=A4H-MG;) pose("libre",h,0,"","Place libre"); Z.innerHTML=R.join("");
  const court=F.length&&A4H-pied(F)<140;                                              // un morceau déjà découpé, plus court qu'une demi-feuille
  $$(".pqT b").textContent=pay||!F.length?"Feuille neuve":"Feuille commencée"; $$(".pqT1").textContent=pay?"Cette taille prend une feuille entière, en paysage.":(L.length>1?"Avec "+mots(L.slice(0,-1))+". ":"")+(F.length?"Remettez-la dans le bac : flèche vers le fond, face imprimée en dessous.":plein&&V.feu.length?"Plus assez de place sur l'autre.":L.length>1?"Elles sortent en bas : découpez-les et gardez le reste.":"La plaquette sort en bas : découpez-la et gardez le reste.");
  $$(".pqT2").textContent=court?"Seulement si la feuille n'a pas été découpée : trop courte, elle peut se coincer.":""; $$(".pqNv").hidden=pay||!F.length; return F; }

 const frais=()=>{ D=DOS.find(x=>x.k===D.k)||D; return D; };                   // une relecture de l'agence refait les dossiers : toujours le dernier
 /* année seule ↔ date entière : ce qui est écrit suit, et la date entière revient si l'année n'a pas changé */
 function forme(p){ if(p===V.plein) return; const X=dossierDit(frais()); ["dn","dd"].forEach(c=>{ const i=$$("#pq_"+c), v=T(i.value); if(!p){ if(jour(v)) V.garde[c]=jour(v); i.value=an(v)||v; } else i.value=[V.garde[c],jour(X[c])].find(j=>j&&an(j)===an(v))||v; }); V.plein=p; }
 /* un modèle touché : sa présentation et son écriture ; « Sa photo » demande tout de suite le fichier */
 function prendre(m){ if(m!==V.mod){ V.mod=m; V.ecr=MOD[m].ecr; } V.vue=2; $$(".pqE").textContent=""; if(coul(m)&&dore(V.fmt)) V.fmt=DEF; montrer(); W.scrollTop=0; if(ALUI[m]&&!V.photo) $$(".pqFi").click(); else (faute(lu())?$$("#pq_"+faute(lu())[0]):$$(".pqGo")).focus({preventScroll:true}); }
 /* la photo ou l'image choisie : ramenée à une taille utile, gardée le temps de la fenêtre seulement */
 async function poser(f){ const u=URL.createObjectURL(f), v=V; try{ const i=new Image(); i.src=u; await i.decode(); const k=Math.min(1,3600/Math.max(i.naturalWidth,i.naturalHeight)), e=document.createElement("canvas"); e.width=Math.round(i.naturalWidth*k); e.height=Math.round(i.naturalHeight*k); e.getContext("2d").drawImage(i,0,0,e.width,e.height); v.photo=e; v.px=.5; v.py=.3; if(V===v) $$(".pqE").textContent=""; }
  catch(e){ if(V===v) $$(".pqE").textContent="Cette image ne s'ouvre pas ici : choisissez une photo JPG ou PNG."; } finally{ URL.revokeObjectURL(u); } if(V===v&&W.open) montrer(); }
 function toile(e,v,l,pts){ const F=FMT[v.fmt], [L,H]=F; e.width=l; e.height=Math.round(l*H/L); const c=e.getContext("2d"); c.setTransform(e.width/L,0,0,e.height/H,0,0); dessiner(c,v,dore(v.fmt)?"#dcc07a":"#fff",pts); e.style.aspectRatio=L+"/"+H; e.style.borderRadius=(F[2]||.6)/L*100+"% / "+(F[2]||.6)/H*100+"%"; }
 /* tous les modèles, remplis ; sur une plaque dorée, seulement ceux au trait */
 function grille(){ const v=lu(), G=$$(".pqM"), L=Object.keys(MOD).filter(m=>!(coul(m)&&dore(V.fmt))), n=Math.ceil(L.length/PAGE); if(V.page==null) V.page=Math.max(0,Math.floor(L.indexOf(V.mod)/PAGE)); V.page%=n; const vus=L.slice(V.page*PAGE,(V.page+1)*PAGE);
  G.innerHTML=vus.map(m=>`<button type="button" data-m="${m}" aria-pressed="${!!V.deja&&m===V.mod}"><canvas></canvas><span>${MOD[m].n}</span></button>`).join(""); $$(".pqPlus").hidden=n<2;
  G.querySelectorAll("button").forEach(b=>toile(b.firstChild,{...v,mod:b.dataset.m,ecr:b.dataset.m===V.mod?v.ecr:MOD[b.dataset.m].ecr},520,700)); }
 const lu=()=>{ const v={fmt:V.fmt,ecr:V.ecr,mod:V.mod,photo:V.photo,px:V.px,py:V.py,phrase:T($$("#pq_phrase").value),plein:V.plein,prenom:T($$("#pq_prenom").value),nom:T($$("#pq_nom").value).toUpperCase(),nee:V.nee?T($$("#pq_nee").value).toUpperCase():"",dn:T($$("#pq_dn").value),dd:T($$("#pq_dd").value),homme:V.homme}; if(V.femme&&norm(v.nee)===norm(v.nom)){ v.neeMeme=v.nee; v.nee=""; } return v; };      // le même nom ne s'écrit pas deux fois
 /* ce qui empêche d'imprimer (un nom ou un décès absent, une année impossible) */
 function faute(v){ const f=V.plein?jour:an, mal=c=>V.plein?an(v[c])&&v[c].length===4?"Il manque le jour et le mois.":"Date à revoir.":"Année à revoir.";
  if(!v.nom) return ["nom","Le nom manque."]; if(v.dn&&!f(v.dn)) return ["dn",mal("dn")]; if(!v.dd) return ["dd","À compléter."]; if(!f(v.dd)) return ["dd",mal("dd")];
  if(v.dn&&rang(f(v.dn))>rang(f(v.dd))) return ["dn","La naissance est après le décès."]; return null; }
 function montrer(){ const un=V.vue===1; $$(".pq1").hidden=!un; $$(".pq2").hidden=un; W.classList.toggle("gr",un); if(un) return grille();
  const v=lu(), X=su(frais()), f=faute(v), F=FMT[V.fmt], e=$$(".pqA canvas"), k=Math.min(3,window.devicePixelRatio||1), sien=!!ALUI[V.mod], vide=sien&&!V.photo; toile(e,v,560*k*1.5); e.style.maxWidth=Math.min(560,280+F[0]*2)+"px"; e.classList.toggle("gl",sien&&!vide);
  $$(".pqP").hidden=!sien; $$(".pqP").textContent=(vide?"Choisir ":"Changer ")+(V.mod==="photo"?"la photo":"l'image");
  e.setAttribute("aria-label","Plaquette : "+[v.prenom,v.nom,v.nee&&(v.homme?"Né ":"Née ")+v.nee,v.dn,v.dd].filter(Boolean).join(", "));
  $$(".pq-nee").hidden=V.femme||!T($$("#pq_nee").value); $$("#pq_fmt").value=V.fmt; const etat={nee:V.nee?"1":"",dates:V.plein?"1":"an",ecr:V.ecr}; W.querySelectorAll(".pqS").forEach(g=>g.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===etat[g.dataset.c]))));
  [["dn","naissance","12/05/1940","1940"],["dd","décès","20/12/2026","2026"]].forEach(([c,m,j,a])=>{ $$(".pq_"+c+" label").textContent=(V.plein?"Date":"Année")+" de "+m; $$("#pq_"+c).placeholder=V.plein?j:a; });
  $$(".pqI").textContent=`${cm(V.fmt)} · ${F[3]} · imprimante « EPSON plaque » · taille réelle`+(sien?" · avec l'accord de la famille, l'image n'est pas gardée":"");
  W.querySelectorAll("#pq_fmt option").forEach(o=>{ o.disabled=!!coul(V.mod)&&dore(o.value); }); $$(".pq_phrase").hidden=!V.tout&&!v.phrase;
  ["prenom","nom","nee","dn","dd"].forEach(c=>{ $$(".pq_"+c).hidden=!(V.tout||(c==="nee"?V.femme:true)&&!X[c]); }); $$(".pqCo").hidden=V.tout;
  Object.keys(CH).concat("nom").forEach(c=>{ const n=$$("#pqn_"+c), i=$$("#pq_"+c), tape=document.activeElement===i&&v[c]&&f&&f[0]===c&&v[c].length<(V.plein?10:4); let t="", cl="";
   if(f&&f[0]===c&&!tape){ t=f[1]; cl="or"; }
   else if(c==="dn"&&!v.dn){ t=X.dn?"Pas écrite sur la plaquette.":V.plein?"Manque au dossier.":"Manque au dossier : l'année suffit."; cl="or"; }
   else if(c==="nee"&&V.femme&&!v.nee&&!v.neeMeme&&norm(X.nee)!==norm(v.nom)){ t=X.nee?"Pas écrit sur la plaquette.":"Manque au dossier."; cl="or"; }
   else if(c!=="nom"&&v[c]&&X[c]&&norm(v[c])!==norm(X[c])&&!tape){ t="Le dossier dit "+X[c]+". Il n'est pas modifié."; cl="or"; }
   n.className="pqN "+cl; n.textContent=t; i.parentElement.classList.toggle("pqV",!v[c]&&(c!=="nee"||V.femme&&!X.nee&&!v.neeMeme)&&!(c==="dn"&&X.dn)); });
  feuille(v); const la=autres().length<att().length; $$(".pqAv").hidden=!RESSERT||vide||!!f||occupe||large(V.fmt)||!la&&!tient([],[...att().map(x=>haut(x.v.fmt)),haut(V.fmt),haut(V.fmt)]); $$(".pqAv").textContent=la?"Ne plus attendre la suivante":"Imprimer avec la suivante";
  $$(".pqGo").disabled=occupe||!!f||vide; }

 function ouvrir(d){ fenetre(); D=d; const P=ligne(d), dans=(k,o,z)=>{ const m=mot(P,k); return m in o?m:z; }; V={homme:civDe(d)==="Monsieur",femme:civDe(d)==="Madame",plein:mot(P,"dates")==="1",fmt:dans("fmt",FMT,DEF),ecr:dans("ecr",ECR,"habituelle"),mod:dans("mod",MOD,dans("motif",MOD,"")),deja:!!P,vue:P?2:1,garde:{},feu:lireF()}; if(coul(V.mod)&&dore(V.fmt)) V.fmt=DEF; if(P&&!mot(P,"ecr")&&(mot(P,"mod")||!mot(P,"motif"))) V.ecr=MOD[V.mod].ecr; $$("#pq_phrase").value=mot(P,"phrase"); const X=su(d);
  if(norm(X.nee)===norm(X.nom)) X.nee="";
  $$("#pq_prenom").value=mot(P,"prenom")||X.prenom; $$("#pq_nom").value=mot(P,"nom")||X.nom;
  Object.keys(CH).forEach(c=>{ const m=mot(P,CH[c]); $$("#pq_"+c).value=m==="non"&&!(c==="nee"&&V.femme)?"":m!=="non"&&m||X[c]||mot(P,CH[c]+"Mq")||X.an[c]||""; });
  V.nee=V.femme||mot(P,"nee")!=="non"; if(!V.nee) $$("#pq_nee").value=X.nee; $$(".pqE").textContent=$$(".pqE1").textContent="";
  V.tout=["prenom","nom","dn","dd","nee"].some(c=>{ const x=$$("#pq_"+c).value; return X[c]&&norm(x)!==norm(X[c]); });   // une correction gardée se voit toujours
  if(!W.open){ if(W.showModal) W.showModal(); else W.setAttribute("open",""); } W.scrollTop=0;
  const v0=V; montrer(); police().then(()=>{ if(W.open&&V===v0) montrer(); },()=>{}); dessins().then(()=>{ if(W.open&&V===v0) montrer(); },()=>{ if(W.open&&V===v0) $$(V.vue===1?".pqE1":".pqE").textContent="Les dessins en couleur ne se chargent pas : vérifiez la connexion."; });
  if(V.vue===1) $$(".pqM button").focus({preventScroll:true}); else if(!X.dn&&!$$("#pq_dn").value&&mot(P,"ne")!=="non"&&matchMedia("(hover:hover)").matches) $$("#pq_dn").focus({preventScroll:true}); else $$(".pqGo").focus({preventScroll:true}); }

 async function imprimer(){ if(occupe) return; const v=lu(), d=frais(); if(faute(v)) return montrer(); occupe=true; montrer(); $$(".pqGo").textContent="Préparation…"; $$(".pqE").textContent="";
  const nom=[v.prenom,v.nom].filter(Boolean).join(" "), V0=V, L=lot(v), F=feuille(v), titre="Plaquette – "+(L.length>1?mots(L):nom), w=window.PFPRINT?PFPRINT.ouvrir(titre):null;      // tout de suite, dans le clic : sinon le navigateur bloque l'onglet
  try{ const b=await pdf(L.map(x=>x.v),F); if(!w||!PFPRINT.pdf(w,b,titre)) PFPRINT.telecharger(b,titre+".pdf"); if(!large(v.fmt)) garderF(V0.feu=!RESSERT?[]:F.concat(L.map(x=>haut(x.v.fmt)))); garderA(att().filter(x=>!L.some(y=>y.k===x.k))); }
  catch(e){ console.warn("plaquette",e); if(window.PFPRINT) PFPRINT.fermer(w); $$(".pqE").textContent="La plaquette n'a pas pu être préparée : vérifiez la connexion et réessayez."; occupe=false; $$(".pqGo").textContent="Imprimer"; montrer(); return; }
  try{ for(const x of L){ const e=x.k===d.k?d:DOS.find(y=>y.k===x.k); if(e) await noter(e,x.v); } }catch(e){ console.warn("plaquette : journal",e); $$(".pqE").textContent="La plaquette s'ouvre, mais ce n'est pas noté dans le dossier : vérifiez la connexion."; }finally{ occupe=false; $$(".pqGo").textContent="Imprimer"; V.deja=true; if(D.k===d.k) montrer(); } }

 /* ---------- la ligne au Journal : préparée, et ce qui a été changé ---------- */
 async function noter(d,v){ v={...v,nee:v.nee||v.neeMeme||""}; if(!DEMO&&CONN!=="ok") return; const X=su(d,v.plein), s=x=>T(x).replace(/[;=]/g," "), P=ligne(d); if(norm(X.nee)===norm(X.nom)) X.nee="";
  const f={Libelle:"Plaquette préparée",Etat:"Fait",Par:(()=>{ try{ return window.PFQUI&&PFQUI.get()||localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } })(),Quand:new Date().toISOString(),
   Motif:[v.plein&&"dates=1",v.fmt!==DEF&&"fmt="+v.fmt,v.ecr!==MOD[v.mod].ecr&&"ecr="+v.ecr,v.mod&&"mod="+v.mod,v.phrase&&"phrase="+s(v.phrase),v.prenom&&v.prenom!==X.prenom&&"prenom="+s(v.prenom),v.nom!==X.nom&&"nom="+s(v.nom),...Object.keys(CH).map(c=>v[c]===X[c]||c==="nee"&&!X.nee&&!v.nee?"":!v[c]?CH[c]+"=non":CH[c]+(X[c]?"":"Mq")+"="+s(v[c]))].filter(Boolean).join(";").slice(0,250)};
  if(P&&P._id){ await scJournal(f,P._id); Object.assign(P,f); }
  else { const g={Title:(TEST?"SUPPRIMER TEST ":"")+nomDe(d),DossierID:d.id||0,Etape:"PLQ",Origine:"Appli",...f}, id=await scJournal(g); g._id=id; if(PLUS.jou&&!PLUS.jou.some(x=>x._id===id)) PLUS.jou.unshift(g); }
  peindre(); }

 function tuile(d){ const s=$("sPlq"); if(s) s.textContent=att().some(x=>x.k===d.k)?"Attend la suivante":ligne(d)?"✓ Préparée":""; }
 { const t=$("tPlq"); t.addEventListener("click",e=>{ e.preventDefault(); if(CUR) ouvrir(CUR); }); t.addEventListener("keydown",e=>{ if(e.key===" "){ e.preventDefault(); t.click(); } }); }
 window.addEventListener("hashchange",()=>{ if(W&&W.open) W.close(); });
 window.PFPLAQUE={tuile,ouvrir,_pdf:pdf,_image:image,_mod:Object.entries(MOD).map(([k,m])=>[k,m.ecr])};
 if(CUR) tuile(CUR);
})();
