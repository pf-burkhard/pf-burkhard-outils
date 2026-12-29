/* 29/12/2026 (l'agence : « on peut faire encore beaucoup mieux, la présentation ») : la composition soignée des plaquettes.
   Un papier calme, une image d'un seul côté qui se fond dedans, le nom en grand et bien espacé, un filet, le reste en petit.
   Chargé avec lib/plaquette-decors.js ; lib/plaquette.js s'en sert pour les modèles qui ont « b ». Jamais de fond noir.
   b : { p:[clair,foncé] le papier · im, cx, cy, zo : la photo, le point gardé et le zoom · flip : retournée · bord:[a,b] : elle se fond du papier (a) à pleine (b), en part de la largeur
         teinte:[couleur,mode,force] · z:[x0,x1] la place du texte · g : texte à gauche · e : encre · a : l'accent (ou "or") · ombre : derrière un texte clair }
   PFBELLES.fond(c,b,L,H,grand) · .filet(c,L,H,couleur) · .texte(c,v,b,L,H,{nee,dates},o) · .signe(nom,hauteur,couleur)   c à l'échelle du millimètre */
window.PFBELLES=(()=>{ "use strict";
  const FP=3, SER=',"Times New Roman",serif', ROM='PlaquetteRom'+SER, BAS='PlaquetteBask'+SER, ELE='PlaquetteEleg,cursive';
  const or=(c,x,y,l,h)=>{ const g=c.createLinearGradient(x,y,x+l,y+h); [[0,"#8f6a28"],[.22,"#c9a254"],[.4,"#e9cf8d"],[.55,"#b98f41"],[.75,"#dcbd74"],[1,"#8f6a28"]].forEach(([p,k])=>g.addColorStop(p,k)); return g; };
  /* l'espacement des lettres fait à la main : Safari ne le connaît pas sur un dessin */
  const large=(c,t,e)=>c.measureText(t).width+e*Math.max(0,[...t].length-1);
  const ecrit=(c,t,x,y,e)=>{ if(!e) return c.fillText(t,x,y); const L=[...t]; L.forEach((k,i)=>{ c.fillText(k,x,y); if(i<L.length-1) x+=c.measureText(k+L[i+1]).width-c.measureText(L[i+1]).width+e; }); };
  /* le grain du papier, très léger */
  let G=null; const grain=()=>{ if(G) return G; const e=document.createElement("canvas"); e.width=e.height=256; const c=e.getContext("2d"), d=c.createImageData(256,256); let s=7; for(let i=0;i<d.data.length;i+=4){ s=(s*16807)%2147483647; const v=118+(s%20); d.data[i]=d.data[i+1]=d.data[i+2]=v; d.data[i+3]=255; } c.putImageData(d,0,0); return G=e; };
  function fond(c,b,L,H,grand){ const x=-FP, l=L+2*FP, h=H+2*FP, g=c.createLinearGradient(0,-FP,L*.35,H+FP); g.addColorStop(0,b.p[0]); g.addColorStop(1,b.p[1]); c.fillStyle=g; c.fillRect(x,x,l,h);
    if(!b.im&&!b.soie){ c.save(); c.globalCompositeOperation="soft-light"; c.globalAlpha=.35; const n=grain(); for(let i=x;i<L+FP;i+=22) for(let j=x;j<H+FP;j+=22) c.drawImage(n,i,j,22,22); c.restore(); }
    if(b.soie){ const s=PFDECOR.img("damas",grand); if(s){ c.save(); c.globalCompositeOperation="soft-light"; c.globalAlpha=b.soie; const k=l/s.naturalWidth; c.drawImage(s,x,x,l,s.naturalHeight*k); c.restore(); } }
    if(!b.im) return; const i=PFDECOR.img(b.im,grand); if(!i) return;
    /* la photo à part, puis son masque : elle se fond dans le papier au lieu de s'arrêter net */
    const m=c.getTransform().a, W=Math.max(1,Math.round(l*m)), T=Math.max(1,Math.round(h*m)), e=document.createElement("canvas"); e.width=W; e.height=T; const q=e.getContext("2d"); q.scale(W/l,T/h);
    const iw=i.naturalWidth, ih=i.naturalHeight, k=Math.max(l/iw,h/ih)*(b.zo||1), a=iw*k, z=ih*k, dx=b.dx!=null?b.dx*l:(l-a)*(b.cx??.5), dy=(h-z)*(b.cy??.5); q.save(); if(b.flip){ q.translate(l,0); q.scale(-1,1); } q.drawImage(i,dx,dy,a,z); q.restore();
    if(b.teinte){ q.globalCompositeOperation=b.teinte[1]; q.globalAlpha=b.teinte[2]; q.fillStyle=b.teinte[0]; q.fillRect(0,0,l,h); q.globalAlpha=1; }
    if(b.bord){ q.globalCompositeOperation="destination-in"; const f=q.createLinearGradient(b.bord[0]*l,0,b.bord[1]*l,0); for(let n=0;n<=10;n++){ const t=n/10; f.addColorStop(t,`rgba(0,0,0,${t*t*(3-2*t)})`); } q.fillStyle=f; q.fillRect(0,0,l,h); }
    c.save(); if(b.mode) c.globalCompositeOperation=b.mode; c.drawImage(e,x,x,l,h); c.restore();
    if(b.voile){ const [k1,X,Y,R]=b.voile, f=c.createRadialGradient(0,0,0,0,0,1); f.addColorStop(0,k1); f.addColorStop(.55,k1.replace(/[\d.]+\)$/,n=>parseFloat(n)*.6+")")); f.addColorStop(1,k1.replace(/[\d.]+\)$/,"0)")); c.save(); c.beginPath(); c.rect(x,x,l,h); c.clip(); c.translate(X*L,Y*H); c.scale(R*L,R*L*.52); c.fillStyle=f; c.fillRect(-9,-9,18,18); c.restore(); } }
  /* le cadre fin : deux filets, coins rentrés */
  function filet(c,L,H,k){ const r=Math.min(5,H*.075); const t=(d,e,q)=>{ c.lineWidth=e; c.beginPath(); c.moveTo(d+q,d); c.lineTo(L-d-q,d); c.arc(L-d,d,q,Math.PI,Math.PI/2,true); c.lineTo(L-d,H-d-q); c.arc(L-d,H-d,q,-Math.PI/2,Math.PI,true); c.lineTo(d+q,H-d); c.arc(d,H-d,q,0,-Math.PI/2,true); c.lineTo(d,d+q); c.arc(d,d,q,Math.PI/2,0,true); c.closePath(); c.stroke(); }; c.strokeStyle=k; const m=Math.min(4,H*.065); t(m,.42,r); t(m+1.25,.16,r); }
  /* un signe en trait fin */
  const SG={ fine:[.62,(c,h)=>{ const w=h*.62, e=h*.034; c.fillRect(-e/2,-h/2,e,h); c.fillRect(-w/2,-h/2+h*.3,w,e); [[0,-h/2],[0,h/2],[-w/2,-h/2+h*.3+e/2],[w/2,-h/2+h*.3+e/2]].forEach(([x,y])=>{ c.save(); c.translate(x,y); c.rotate(Math.PI/4); const s=h*.042; c.fillRect(-s/2,-s/2,s,s); c.restore(); }); }],
    brin:[.5,(c,h)=>{ c.lineWidth=h*.012; c.lineCap="round"; c.beginPath(); c.moveTo(-h*.05,h/2); c.quadraticCurveTo(h*.09,0,-h*.02,-h/2); c.stroke(); const P=t=>{ const a=1-t; return [a*a*-h*.05+2*a*t*h*.09+t*t*-h*.02,a*a*h/2-t*t*h/2]; }, F=(x,y,r,l)=>{ c.save(); c.translate(x,y); c.rotate(r); c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(l*.42,-l*.27,l,0); c.quadraticCurveTo(l*.42,l*.14,0,0); c.fill(); c.restore(); }; for(let i=0;i<8;i++){ const t=.16+i*.1, [x,y]=P(t), l=h*(.235-i*.013); F(x,y,-.55-i*.05,l); const [X,Y]=P(t+.05); c.save(); c.scale(-1,1); F(-X,Y,-.6-i*.05,l); c.restore(); } const [x,y]=P(.99); F(x,y,-1.65,h*.14); }] };
  const losange=(c,x,y,r)=>{ c.beginPath(); c.moveTo(x,y-r); c.lineTo(x+r*1.5,y); c.lineTo(x,y+r); c.lineTo(x-r*1.5,y); c.closePath(); c.fill(); };
  /* les écritures : p = le prénom, g = le nom, i = « née … », t = les dates ; [style, police, taille, espacement] ; penche = tout incliné */
  const CIN='PlaquetteGrav'+SER, INT='PlaquetteInter,Arial,sans-serif', MAI='PlaquetteMain,cursive', HAB='PlaquetteHab,cursive';
  const PO={romaine:{p:["italic 500",ROM,1,.01],g:["600",ROM,1,.085],i:["italic 500",ROM,1,.02],t:["400",BAS,1,.09]},elegante:{p:["400",ELE,1.4,0],script:1,g:["600",ROM,1,.085],i:["italic 500",ROM,1,.02],t:["400",BAS,1,.09]},
    classique:{p:["italic 400",BAS,.84,.01],g:["700",BAS,.8,.06],i:["italic 400",BAS,.82,.01],t:["400",BAS,1,.08]},gravee:{p:["600",CIN,.68,.07],g:["600",CIN,.84,.06],i:["600",CIN,.66,.04],t:["600",CIN,.94,.06]},moderne:{p:["400",INT,.74,.01],g:["600",INT,.72,.08],i:["400",INT,.7,.01],t:["400",INT,.86,.06]},
    main:{p:["600",MAI,1.2,0],script:1,g:["700",BAS,.8,.05],i:["italic 400",BAS,.82,.01],t:["400",BAS,1,.08]},habituelle:{p:["400",HAB,.92,.01],g:["400",HAB,.86,.03],i:["400",HAB,.84,.01],t:["400",HAB,1.05,.03],penche:.18}};
  /* le texte, son filet et son signe. b : e, a, g, ombre, z (plus haut). o = {x0, x1 la place · m la marge en haut et en bas · ecr l'écriture · sig = {w,h,pose(c)} un signe déjà choisi} */
  function texte(c,v,b,L,H,t,o){ const u=H/65, dore=b.a==="or", ec=c.getTransform().a||1, P=PO[o.ecr]||PO.romaine, acc=()=>dore?or(c,0,0,L,H*.6):b.a, enc=()=>b.e==="or"?or(c,L*.1,0,L*.8,H*.5):b.e; c.textBaseline="alphabetic"; c.textAlign="left";
    let {x0,x1,m,sig:s}=o; const sw=s?s.w:0, marge=s?sw+Math.min(15*u,(x1-x0)*.1):0; x0+=marge;
    const W=x1-x0, R=[], pose=(txt,f,z,o={})=>{ if(!txt) return; const e=f[3]||0; c.font=f[0]+" 10px "+f[1]; const w=large(c,txt,e*10)/10; R.push({txt,f,z:Math.min(z*f[2]*u,W/w),w,e,av:(o.av||0)*u,cap:o.cap||(/Rom|Eleg/.test(f[1])?.66:.74)}); };
    const mes=(n,f)=>{ c.font=f[0]+" 10px "+f[1]; return large(c,n,(f[3]||0)*10)/10; }, zN=15.5;
    /* la taille du nom, comptée comme en romaine ; un nom long se coupe à l'espace ou au trait d'union */
    let N=v.nom?[v.nom]:[], T=n=>Math.min(zN*u,W/mes(n,P.g)/P.g[2]); if(v.nom&&T(v.nom)<9.5*u){ const q=[...v.nom.matchAll(/[ -]/g)].map(m=>[v.nom.slice(0,m.index+(m[0]==="-"?1:0)),v.nom.slice(m.index+1)]).sort((a,b)=>Math.min(...b.map(T))-Math.min(...a.map(T)))[0]; if(q&&Math.min(...q.map(T))>T(v.nom)*1.2) N=q; }
    const tn=N.length?Math.min(...N.map(T))/u:zN;
    pose(v.prenom,P.p,Math.min(12.4,tn*.96),P.script?{cap:.62}:{});
    N.forEach((n,i)=>pose(n,P.g,tn,{av:i?3.4:P.script?5.4:5.2}));
    R.push({trait:1,z:0,av:4.4*u}); pose(t.nee,P.i,Math.min(7.6,tn*.72),{av:4.6}); pose(t.dates,P.t,v.plein?5.6:6.6,{av:t.nee?4.8:5,cap:.7}); pose(v.phrase,["italic 400",BAS,1,0],4.8,{av:4.2});
    const maison=L>=150&&H>=50, pied=maison?6.2*u:0, ht=r=>r.trait?0:r.z*r.cap; let tout=R.reduce((s,r,i)=>s+ht(r)+(i?r.av:0),0); const dispo=H-2*m*.92-pied, k=Math.min(1,dispo/tout); tout*=k; let y=(H-pied-tout)/2;
    /* avec un signe : le signe, un filet debout et le nom font un seul bloc, au milieu */
    if(s){ const w=Math.max(...R.map(r=>r.trait?0:r.w*r.z*k)), d=b.g?Math.max(0,(x1-x0-w)/2):0, q=x0-marge+d; x0+=d; c.save(); c.translate(q+sw/2,H/2); s.pose(c); c.restore(); const g=c.createLinearGradient(0,H*.2,0,H*.8), z=/^(#f|#e|or$|rgba\(255)/i.test(b.e)?"255,255,255":dore?"185,143,65":"130,140,125"; g.addColorStop(0,`rgba(${z},0)`); g.addColorStop(.5,`rgba(${z},.8)`); g.addColorStop(1,`rgba(${z},0)`); c.fillStyle=g; c.fillRect(q+sw+(marge-sw)*.52,H*.22,.25,H*.56); }
    const milieu=(x0+x1)/2, ombre=b.ombre, X=w=>b.g?x0:milieu-w/2;
    const pp=(x,y,f)=>{ if(!P.penche) return f(x,y); c.save(); c.transform(1,0,-P.penche,1,x,y); f(0,0); c.restore(); };
    R.forEach((r,i)=>{ y+=((i?r.av:0)+ht(r))*k; if(r.trait){ const w=Math.min(34*u,W*.6), q=X(w), C=q+w/2; c.fillStyle=acc(); if(b.g) c.fillRect(q,y-.12,22*u,.26); else { c.fillRect(q,y-.1,w/2-2.6*u,.2); c.fillRect(C+2.6*u,y-.1,w/2-2.6*u,.2); losange(c,C,y,.62*u); } return; }
      const z=r.z*k; c.save(); c.font=r.f[0]+" "+z+"px "+r.f[1]; c.fillStyle=enc(); if(ombre){ c.shadowColor=ombre; c.shadowBlur=2.2*ec; } pp(X(r.w*z),y,(x,y)=>ecrit(c,r.txt,x,y,r.e*z)); c.restore(); });
    if(maison){ const tx="Pompes Funèbres BURKHARD"; c.save(); c.font="400 "+3*u+"px "+BAS; c.font="400 "+3*u*Math.min(1,W/large(c,tx,.2*u))+"px "+BAS; c.globalAlpha=.85; c.fillStyle=b.e==="or"?acc():b.e; if(ombre){ c.shadowColor=ombre; c.shadowBlur=2*ec; } ecrit(c,tx,X(large(c,tx,.2*u)),H-m*.86-.6*u,.2*u); c.restore(); } }
  /* un signe fin, prêt pour texte() */
  const signe=(n,h,k)=>{ const s=SG[n]; return s&&{w:h*s[0],h,pose:c=>{ c.fillStyle=c.strokeStyle=k==="or"?or(c,-h*s[0]/2,-h/2,h*s[0],h):k; s[1](c,h); }}; };
  return {fond,filet:(c,L,H,k)=>filet(c,L,H,k==="or"?or(c,0,0,L,H*.6):k),texte,signe,a:n=>!!SG[n]}; })();
