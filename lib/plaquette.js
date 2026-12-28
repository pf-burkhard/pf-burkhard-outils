/* 28/12/2026 (l'agence : « quand on tape le dossier, qu'on n'ait pas besoin de refaire la plaquette, retourner chercher les informations ») :
   LA PLAQUETTE au nom du défunt (15 × 6,5 cm, imprimée à l'agence puis pressée), depuis la page d'un défunt (dossier.html).
   - Un toucher sur « Plaquette » : l'aperçu est déjà rempli par le dossier. On relit, on corrige, on imprime.
   - Le même jour, l'agence : « on met juste la date de décès et la date de naissance, juste l'année » : prénom NOM, puis « 1941 – 2026 ».
     Jamais le jour ni le mois. « Tu mets le nom de naissance, oui ou non ; les infos sont toutes reprises » : à l'écran, l'aperçu,
     ce choix (seulement si le dossier connaît le nom) et « Imprimer ». Une case ne se montre que si l'information manque ;
     « Corriger » les montre toutes. Une année absente se tape ici ; le dossier n'est jamais modifié d'ici
     (une année seule n'est pas une date de naissance) : ce qui est tapé reste sur la ligne du Journal, pour la prochaine fois.
   - La feuille : un PDF A4 en taille réelle, traits de coupe aux 4 coins. PAS de miroir dans le PDF : il se règle dans l'imprimante.
   - Journal dossiers : UNE ligne par défunt, Etape PLQ. Motif « prenom=…;nom=…;nee=…;ne=1941;mort=2026 », seulement ce qui diffère
     du dossier (« non » = laissé vide). « …Mq » = le dossier ne le savait pas : dès qu'il le sait, c'est lui qui compte.
   Se charge après le script de dossier.html et se sert de ses fonctions (jouDe, neeDe, scJournal, peindre…).
   PFPLAQUE.tuile(d)   l'état sous la tuile (appelé par voir())   ·   PFPLAQUE.ouvrir(d) */
(function(){
 "use strict";
 if(window.PFPLAQUE) return;
 const L=150, H=65, MARGE=9, NOIR="#111";                                     // la plaquette, en millimètres
 const T=v=>String(v??"").replace(/\s+/g," ").trim(), CH={nee:"nee",dn:"ne",dd:"mort"};
 let D=null, V=null, W=null, occupe=false;                                    // le défunt, ce qu'on sait de lui, la fenêtre

 /* ---------- l'écriture : la même sur tous les postes (sinon l'aperçu et l'impression changeraient d'un ordinateur à l'autre) ---------- */
 const LAT="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122", EXT="U+0100-0130,U+0132-0151,U+0154-02BA,U+02BD-02C5,U+02C7-02CC,U+1E00-1E9F,U+1EF2-1EFF";
 let POL=null;
 function police(){ if(POL) return POL;
  const L2=[]; [["400","normal"],["400","italic"],["700","normal"]].forEach(([w,s])=>[["latin",LAT],["latin-ext",EXT]].forEach(([n,u])=>{
   const f=new FontFace("PlaquetteBask",`url("lib/police/baskerville-${n}-${w}-${s}.woff2") format("woff2")`,{weight:w,style:s,unicodeRange:u}); document.fonts.add(f); L2.push(f.load()); }));
  return POL=Promise.all(L2).catch(e=>{ POL=null; throw e; }); }
 const FAM='PlaquetteBask,"Times New Roman",serif';

 /* ---------- les années : « 12/05/1941 », « 1941-05-12 » ou « 1941 » → 1941 ---------- */
 const an=v=>{ const m=/^(?:(\d{4})(?:-\d{2}-\d{2}.*)?|\d{1,2}[\/.\-]\d{1,2}[\/.\-](\d{4}))$/.exec(T(v)), n=m?+(m[1]||m[2]):0; return n>1850&&n<=new Date().getFullYear()?String(n):""; };
 const premier=(...l)=>{ for(const v of l){ const x=an(v); if(x) return x; } return ""; };

 /* ---------- ce que le dossier sait ---------- */
 function dossierDit(d){ const i=d.inf||{}, s=d.sais&&d.sais.d||{}, l=d.loc||{}, r=d.reg||{}, f=r.faits||{}, n=typeof NEUF==="object"&&NEUF[d.k]||{};
  return {prenom:beauP(d.prenom||""),nom:T(d.nom).toUpperCase(),nee:neeDe(d)||T(f.NeeNom).toUpperCase(),dn:premier(i.Naissance,s.naiss,l.naiss,f.Naissance,r.dn,n.dn),dd:premier(d.dd,i.Deces,s.deces,l.deces,f.Deces,r.dd)}; }
 const ligne=d=>PLUS.jou?jouDe(d).filter(f=>f.Etape==="PLQ"&&f.Etat!=="Annulé").sort((a,b)=>Date.parse(b.Quand)-Date.parse(a.Quand))[0]||null:null;
 const mot=(f,k)=>{ const m=new RegExp("(?:^|;)"+k+"=([^;]*)").exec(f&&f.Motif||""); return m?m[1]:""; };

 /* ---------- le dessin : le même pour l'aperçu et pour l'impression ; c = contexte à l'échelle du millimètre ---------- */
 function dessiner(c,v){ c.fillStyle="#fff"; c.fillRect(0,0,L,H); c.fillStyle=NOIR; c.textAlign="center"; c.textBaseline="alphabetic";
  const large=L-2*MARGE, R=[], police=(s,t)=>(s||"400")+" "+t+"px "+FAM;
  const ajout=(t,taille,s,avant)=>{ c.font=police(s,10); const w=c.measureText(t).width/10; R.push({t,s,taille:Math.min(taille,large/w),avant}); };
  const nom=[v.prenom,v.nom].filter(Boolean).join(" "); c.font=police("700",10);
  if(!nom) return; if(c.measureText(nom).width/10*9.5<=large) ajout(nom,13.5,"700",0);          // sur une ligne tant que ça reste grand ; sinon prénom puis nom
  else { if(v.prenom) ajout(v.prenom,11,"700",0); if(v.nom) ajout(v.nom,11,"700",3.4); }
  if(v.nee) ajout((v.homme?"né ":"née ")+v.nee,7,"italic 400",4.4);
  const t=[an(v.dn),an(v.dd)].filter(Boolean).join(" – ");
  if(t) ajout(t,9.5,"400",6.2);
  const h=r=>r.taille*.76, tout=R.reduce((s,r,i)=>s+h(r)+(i?r.avant:0),0); let y=(H-tout)/2;
  R.forEach((r,i)=>{ y+=(i?r.avant:0)+h(r); c.font=police(r.s,r.taille); c.fillText(r.t,L/2,y); }); }
 function image(v,ppp){ const k=ppp/25.4, e=document.createElement("canvas"); e.width=Math.round(L*k); e.height=Math.round(H*k); const c=e.getContext("2d"); c.scale(e.width/L,e.height/H); dessiner(c,v); return e; }

 /* ---------- le PDF : A4, taille réelle, la plaquette en haut au milieu ---------- */
 async function pdf(v){ await police(); const e=image(v,600), J=new Uint8Array(await (await new Promise((ok,ko)=>e.toBlob(b=>b?ok(b):ko(new Error("image")),"image/jpeg",.98))).arrayBuffer());
  const p=72/25.4, n=x=>(x*p).toFixed(3), X=(210-L)/2, Y=297-30-H, S=[]; [[X,1],[X+L,-1]].forEach(([x,a])=>[[Y,1],[Y+H,-1]].forEach(([y,b])=>{
   S.push(`${n(x-a*2)} ${n(y)} m ${n(x-a*7)} ${n(y)} l S`,`${n(x)} ${n(y-b*2)} m ${n(x)} ${n(y-b*7)} l S`); }));
  const flux=`q ${n(L)} 0 0 ${n(H)} ${n(X)} ${n(Y)} cm /I Do Q\n0.55 G 0.3 w\n${S.join("\n")}`;
  const E=new TextEncoder(), P=[], off=[]; let t=0; const add=x=>{ const u=typeof x==="string"?E.encode(x):x; P.push(u); t+=u.length; }, obj=(i,...x)=>{ off[i]=t; add(i+" 0 obj\n"); x.forEach(add); add("\nendobj\n"); };
  add("%PDF-1.7\n"); obj(1,"<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>"); obj(2,"<</Type/Pages/Kids[3 0 R]/Count 1>>");
  obj(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${n(210)} ${n(297)}]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>`);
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
#pPlq .pqA{background:#eef0f3;border-radius:20px;padding:26px;display:flex;justify-content:center}#pPlq canvas{display:block;width:100%;max-width:560px;aspect-ratio:150/65;border-radius:8px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.18),0 8px 22px rgba(0,0,0,.12)}
#pPlq .pqG{display:flex;flex-wrap:wrap;gap:14px;margin-top:20px}#pPlq .pqG>div{flex:1 1 30%;min-width:0}#pPlq .pqG:not(:has(>div:not([hidden]))){display:none}#pPlq .pqO{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:20px;font-size:17px;font-weight:700}#pPlq .pqS{display:flex;flex:none;width:200px;background:#ececf0;border-radius:14px;padding:4px;box-sizing:border-box}#pPlq .pqS button{flex:1;font:inherit;font-size:16px;font-weight:600;border:0;border-radius:11px;background:none;color:#515154;cursor:pointer;min-height:42px}#pPlq .pqS button[aria-pressed=true]{background:#fff;color:#1d1d1f;box-shadow:0 1px 4px rgba(0,0,0,.16)}#pPlq .pqC{display:block;margin:12px auto 0;font:inherit;font-size:16px;font-weight:600;color:#0071e3;background:none;border:0;padding:8px 14px;cursor:pointer}#pPlq label{display:block;font-size:15px;font-weight:700;margin:0 0 6px 2px}
#pPlq input{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:18px;font-weight:600;color:#1d1d1f;background:#fff;border:1.5px solid #d2d2d7;border-radius:14px;padding:10px 14px;min-height:50px}
#pPlq input:focus{outline:3px solid rgba(0,113,227,.25);border-color:#0071e3}#pPlq input::placeholder{color:#a1a1a6;font-weight:500}#pPlq .pqV input{border-color:#e08a00;background:#fffaf2}
#pPlq .pqN{display:block;margin:6px 2px 0;font-size:14px;line-height:1.35;color:#6e6e73}#pPlq .pqN:empty{display:none}#pPlq .pqN.or{color:#9a5b00}
#pPlq .pqGo{display:block;width:100%;margin-top:22px;min-height:56px;font:inherit;font-size:19px;font-weight:700;color:#fff;background:#0071e3;border:0;border-radius:16px;cursor:pointer}#pPlq .pqGo:disabled{background:#c7c7cc;cursor:default}
#pPlq .pqI{margin:10px 0 0;text-align:center;font-size:14px;color:#6e6e73}#pPlq .pqE{margin:12px 0 0;text-align:center;color:#b3261e;font-weight:600;font-size:15px}#pPlq .pqE:empty{display:none}
@media(max-width:700px){#pPlq{padding:20px 16px 22px;border-radius:22px}#pPlq h2{font-size:24px}#pPlq .pqF{top:14px;right:12px}#pPlq .pqA{padding:14px;border-radius:16px}#pPlq .pqG{gap:12px 10px}#pPlq .pqG>div{flex-basis:40%}#pPlq .pqS{width:150px}#pPlq .pqG>.pqNee{flex-basis:100%}}`;
  document.head.appendChild(st);
  W=document.createElement("dialog"); W.id="pPlq"; W.className="no-pf"; W.setAttribute("aria-labelledby","pqT");
  const c=(k,l,a)=>`<div class="pq_${k}${k==="nee"?" pqNee":""}"><label for="pq_${k}">${l}</label><input id="pq_${k}" autocomplete="off" spellcheck="false"${a||""}><span class="pqN" id="pqn_${k}" role="status"></span></div>`;
  W.innerHTML=`<button type="button" class="pqF">Fermer</button><h2 id="pqT">Plaquette</h2><div class="pqA"><canvas role="img"></canvas></div>
<div class="pqO"><span id="pqOl">Nom de naissance</span><div class="pqS" role="group" aria-labelledby="pqOl"><button type="button" data-oui="1">Oui</button><button type="button" data-oui="">Non</button></div></div>
<div class="pqG">${c("prenom","Prénom")}${c("nom","NOM",' autocapitalize="characters"')}${c("nee","Nom de naissance",' autocapitalize="characters"')}${c("dn","Année de naissance",' inputmode="numeric" maxlength="4" placeholder="1940"')}${c("dd","Année de décès",' inputmode="numeric" maxlength="4" placeholder="2026"')}</div>
<p class="pqE" role="alert"></p><button type="button" class="pqGo">Imprimer</button><p class="pqI">15 × 6,5 cm · imprimante « EPSON plaque » · taille réelle · miroir réglé dans l'imprimante</p><button type="button" class="pqC">Corriger</button>`;
  document.body.appendChild(W);
  $$(".pqF").onclick=()=>W.close(); W.addEventListener("click",e=>{ if(e.target===W) W.close(); });
  W.querySelectorAll("input").forEach(i=>i.addEventListener("input",()=>{ $$(".pqE").textContent=""; montrer(); }));
  $$(".pqS").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; V.nee=!!b.dataset.oui; montrer(); };
  $$(".pqC").onclick=()=>{ V.tout=true; montrer(); $$("#pq_prenom").focus(); };
  $$(".pqGo").onclick=imprimer; }

 const frais=()=>{ D=DOS.find(x=>x.k===D.k)||D; return D; };                   // une relecture de l'agence refait les dossiers : toujours le dernier
 const lu=()=>({prenom:T($$("#pq_prenom").value),nom:T($$("#pq_nom").value).toUpperCase(),nee:V.nee?T($$("#pq_nee").value).toUpperCase():"",dn:T($$("#pq_dn").value),dd:T($$("#pq_dd").value),homme:V.homme});
 /* ce qui empêche d'imprimer (un nom ou un décès absent, une année impossible) */
 function faute(v){ if(!v.nom) return ["nom","Le nom manque."]; if(v.dn&&!an(v.dn)) return ["dn","Année à revoir."]; if(!v.dd) return ["dd","À compléter."]; if(!an(v.dd)) return ["dd","Année à revoir."];
  if(v.dn&&+v.dn>+v.dd) return ["dn","La naissance est après le décès."]; return null; }
 function montrer(){ const v=lu(), X=dossierDit(frais()), f=faute(v), e=$$("canvas"), k=Math.min(3,window.devicePixelRatio||1);
  e.width=560*k*1.5; e.height=Math.round(e.width*H/L); const c=e.getContext("2d"); c.setTransform(e.width/L,0,0,e.height/H,0,0); dessiner(c,v);
  e.setAttribute("aria-label","Plaquette : "+[v.prenom,v.nom,v.nee&&(v.homme?"né ":"née ")+v.nee,v.dn,v.dd].filter(Boolean).join(", "));
  $$(".pqO").hidden=!T($$("#pq_nee").value); W.querySelectorAll(".pqS button").forEach(b=>b.setAttribute("aria-pressed",String(!!b.dataset.oui===V.nee)));
  ["prenom","nom","nee","dn","dd"].forEach(c=>{ $$(".pq_"+c).hidden=!(V.tout||c!=="nee"&&!X[c]); }); $$(".pqC").hidden=V.tout;
  Object.keys(CH).concat("nom").forEach(c=>{ const n=$$("#pqn_"+c), i=$$("#pq_"+c), tape=document.activeElement===i&&v[c]&&f&&f[0]===c&&v[c].length<4; let t="", cl="";
   if(f&&f[0]===c&&!tape){ t=f[1]; cl="or"; }
   else if(c==="dn"&&!v.dn){ t=X.dn?"Pas écrite sur la plaquette.":"Manque au dossier : l'année suffit."; cl="or"; }
   else if(c!=="nom"&&v[c]&&X[c]&&norm(v[c])!==norm(X[c])&&!tape){ t="Le dossier dit "+X[c]+". Il n'est pas modifié."; cl="or"; }
   n.className="pqN "+cl; n.textContent=t; i.parentElement.classList.toggle("pqV",!v[c]&&c!=="nee"&&!(c==="dn"&&X.dn)); });
  $$(".pqGo").disabled=occupe||!!f; }

 function ouvrir(d){ fenetre(); D=d; const X=dossierDit(d), P=ligne(d); V={homme:civDe(d)==="Monsieur"};
  if(norm(X.nee)===norm(X.nom)) X.nee="";
  $$("#pq_prenom").value=mot(P,"prenom")||X.prenom; $$("#pq_nom").value=mot(P,"nom")||X.nom;
  Object.keys(CH).forEach(c=>{ const m=mot(P,CH[c]); $$("#pq_"+c).value=m==="non"?"":m||X[c]||mot(P,CH[c]+"Mq"); });
  V.nee=mot(P,"nee")!=="non"; if(!V.nee) $$("#pq_nee").value=X.nee; $$(".pqE").textContent="";
  V.tout=["prenom","nom","dn","dd","nee"].some(c=>{ const x=$$("#pq_"+c).value; return X[c]&&norm(x)!==norm(X[c]); });   // une correction gardée se voit toujours
  if(!W.open){ if(W.showModal) W.showModal(); else W.setAttribute("open",""); } W.scrollTop=0;
  montrer(); police().then(()=>{ if(W.open&&D) montrer(); },()=>{});
  if(!X.dn&&!$$("#pq_dn").value&&mot(P,"ne")!=="non"&&matchMedia("(hover:hover)").matches) $$("#pq_dn").focus(); else $$(".pqGo").focus({preventScroll:true}); }

 async function imprimer(){ if(occupe) return; const v=lu(), d=frais(); if(faute(v)) return montrer(); occupe=true; montrer(); $$(".pqGo").textContent="Préparation…"; $$(".pqE").textContent="";
  const nom=[v.prenom,v.nom].filter(Boolean).join(" "), titre="Plaquette – "+nom, w=window.PFPRINT?PFPRINT.ouvrir(titre):null;      // tout de suite, dans le clic : sinon le navigateur bloque l'onglet
  try{ const b=await pdf(v); if(!w||!PFPRINT.pdf(w,b,titre)) PFPRINT.telecharger(b,titre+".pdf"); }
  catch(e){ console.warn("plaquette",e); if(window.PFPRINT) PFPRINT.fermer(w); $$(".pqE").textContent="La plaquette n'a pas pu être préparée : vérifiez la connexion et réessayez."; occupe=false; $$(".pqGo").textContent="Imprimer"; montrer(); return; }
  try{ await noter(d,v); }catch(e){ console.warn("plaquette : journal",e); $$(".pqE").textContent="La plaquette s'ouvre, mais ce n'est pas noté dans le dossier : vérifiez la connexion."; }finally{ occupe=false; $$(".pqGo").textContent="Imprimer"; if(D.k===d.k) montrer(); } }

 /* ---------- la ligne au Journal : préparée, et ce qui a été changé ---------- */
 async function noter(d,v){ if(!DEMO&&CONN!=="ok") return; const X=dossierDit(d), s=x=>T(x).replace(/[;=]/g," "), P=ligne(d); if(norm(X.nee)===norm(X.nom)) X.nee="";
  const f={Libelle:"Plaquette préparée",Etat:"Fait",Par:(()=>{ try{ return window.PFQUI&&PFQUI.get()||localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } })(),Quand:new Date().toISOString(),
   Motif:[v.prenom&&v.prenom!==X.prenom&&"prenom="+s(v.prenom),v.nom!==X.nom&&"nom="+s(v.nom),...Object.keys(CH).map(c=>v[c]===X[c]||c==="nee"&&!X.nee&&!v.nee?"":!v[c]?CH[c]+"=non":CH[c]+(X[c]?"":"Mq")+"="+s(v[c]))].filter(Boolean).join(";").slice(0,250)};
  if(P&&P._id){ await scJournal(f,P._id); Object.assign(P,f); }
  else { const g={Title:(TEST?"SUPPRIMER TEST ":"")+nomDe(d),DossierID:d.id||0,Etape:"PLQ",Origine:"Appli",...f}, id=await scJournal(g); g._id=id; if(PLUS.jou&&!PLUS.jou.some(x=>x._id===id)) PLUS.jou.unshift(g); }
  peindre(); }

 function tuile(d){ const s=$("sPlq"); if(s) s.textContent=ligne(d)?"✓ Préparée":""; }
 { const t=$("tPlq"); t.addEventListener("click",e=>{ e.preventDefault(); if(CUR) ouvrir(CUR); }); t.addEventListener("keydown",e=>{ if(e.key===" "){ e.preventDefault(); t.click(); } }); }
 window.addEventListener("hashchange",()=>{ if(W&&W.open) W.close(); });
 window.PFPLAQUE={tuile,ouvrir,_pdf:pdf};
 if(CUR) tuile(CUR);
})();
