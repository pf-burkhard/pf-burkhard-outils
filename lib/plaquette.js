/* 28/12/2026 (l'agence : « quand on tape le dossier, qu'on n'ait pas besoin de refaire la plaquette, retourner chercher les informations ») :
   LA PLAQUETTE au nom du défunt (15 × 6,5 cm, imprimée à l'agence puis pressée), depuis la page d'un défunt (dossier.html).
   - Un toucher sur « Plaquette » : l'aperçu est déjà rempli par le dossier. On relit, on corrige, on imprime.
   - Ce qui manque au dossier (naissance, décès, nom de naissance) se tape ici UNE fois et part dans le dossier à l'impression :
     cases vides seulement, relues juste avant. « Annuler » le retire. Si le dossier dit autre chose, on le montre et on n'y touche pas.
     Sans Info de dossier encore : c'est gardé dans « Dossiers des outils » (lib/faits-defunt.js), que l'Info de dossier et la Nécro reprennent.
   - La feuille : un PDF A4 en taille réelle, traits de coupe aux 4 coins. PAS de miroir dans le PDF : il se règle dans l'imprimante.
   - Journal dossiers : UNE ligne par défunt, Etape PLQ, Motif « dates=completes|annees;prenom=…;nom=… » (les mots seulement s'ils
     diffèrent du dossier) : la même plaquette se ressort telle quelle.
   Se charge après le script de dossier.html et se sert de ses fonctions (sait, token, infoSauver, scJournal, peindre…).
   PFPLAQUE.tuile(d)   l'état sous la tuile (appelé par voir())   ·   PFPLAQUE.ouvrir(d) */
(function(){
 "use strict";
 if(window.PFPLAQUE) return;
 const L=150, H=65, MARGE=9, NOIR="#111";                                     // la plaquette, en millimètres
 const MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 const T=v=>String(v??"").replace(/\s+/g," ").trim(), CH={dn:["Naissance","date de naissance"],dd:["Deces","date de décès"],nee:["NeeNom","nom de naissance"]};
 let D=null, V=null, W=null, MIS={}, occupe=false;                            // le défunt, ses valeurs à l'ouverture, la fenêtre, ce qui a été ajouté d'ici

 /* ---------- l'écriture : la même sur tous les postes (sinon l'aperçu et l'impression changeraient d'un ordinateur à l'autre) ---------- */
 const LAT="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122", EXT="U+0100-0130,U+0132-0151,U+0154-02BA,U+02BD-02C5,U+02C7-02CC,U+1E00-1E9F,U+1EF2-1EFF";
 let POL=null;
 function police(){ if(POL) return POL;
  const L2=[]; [["400","normal"],["400","italic"],["700","normal"]].forEach(([w,s])=>[["latin",LAT],["latin-ext",EXT]].forEach(([n,u])=>{
   const f=new FontFace("PlaquetteBask",`url("lib/police/baskerville-${n}-${w}-${s}.woff2") format("woff2")`,{weight:w,style:s,unicodeRange:u}); document.fonts.add(f); L2.push(f.load()); }));
  return POL=Promise.all(L2).catch(e=>{ POL=null; throw e; }); }
 const FAM='PlaquetteBask,"Times New Roman",serif';

 /* ---------- les dates : JJ/MM/AAAA à l'écran et dans le dossier ---------- */
 const pad=n=>String(n).padStart(2,"0");
 function jour(v){ v=T(v); const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(v), n=m?[0,m[3],m[2],m[1]]:/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(v); if(!n) return null;
  const x=new Date(+n[3],+n[2]-1,+n[1],12); return x.getDate()===+n[1]&&x.getMonth()===+n[2]-1&&+n[3]>1850?x:null; }
 const fr=x=>x?pad(x.getDate())+"/"+pad(x.getMonth()+1)+"/"+x.getFullYear():"";
 const ecrit=(x,an)=>an?String(x.getFullYear()):(x.getDate()===1?"1er":x.getDate())+" "+MOIS[x.getMonth()]+" "+x.getFullYear();
 const premier=(...l)=>{ for(const v of l){ const x=jour(v); if(x) return fr(x); } return ""; };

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
  const a=jour(v.dn), b=jour(v.dd), t=a&&b?ecrit(a,v.an)+" – "+ecrit(b,v.an):b?(v.an?"":"Décès le ")+ecrit(b,v.an):"";
  if(t) ajout(t,v.an?9.5:7.4,"400",6.2);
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
#pPlq .pqG{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:20px;align-items:start}#pPlq label,#pPlq .pqL{display:block;font-size:15px;font-weight:700;margin:0 0 6px 2px}
#pPlq input{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:18px;font-weight:600;color:#1d1d1f;background:#fff;border:1.5px solid #d2d2d7;border-radius:14px;padding:10px 14px;min-height:50px}
#pPlq input:focus{outline:3px solid rgba(0,113,227,.25);border-color:#0071e3}#pPlq input::placeholder{color:#a1a1a6;font-weight:500}#pPlq .pqV input{border-color:#e08a00;background:#fffaf2}
#pPlq .pqN{display:block;margin:6px 2px 0;font-size:14px;line-height:1.35;color:#6e6e73}#pPlq .pqN:empty{display:none}#pPlq .pqN.or{color:#9a5b00}#pPlq .pqN.ok{color:#187a33}#pPlq .pqN button{font:inherit;font-weight:600;color:#0071e3;background:none;border:0;padding:4px 6px;cursor:pointer;min-height:0!important}
#pPlq .pqS{display:flex;background:#ececf0;border-radius:14px;padding:4px;min-height:50px;box-sizing:border-box}#pPlq .pqS button{flex:1;font:inherit;font-size:16px;font-weight:600;border:0;border-radius:11px;background:none;color:#515154;cursor:pointer;padding:6px}#pPlq .pqS button[aria-pressed=true]{background:#fff;color:#1d1d1f;box-shadow:0 1px 4px rgba(0,0,0,.16)}
#pPlq .pqGo{display:block;width:100%;margin-top:22px;min-height:56px;font:inherit;font-size:19px;font-weight:700;color:#fff;background:#0071e3;border:0;border-radius:16px;cursor:pointer}#pPlq .pqGo:disabled{background:#c7c7cc;cursor:default}
#pPlq .pqI{margin:10px 0 0;text-align:center;font-size:14px;color:#6e6e73}#pPlq .pqE{margin:12px 0 0;text-align:center;color:#b3261e;font-weight:600;font-size:15px}#pPlq .pqE:empty{display:none}
@media(max-width:700px){#pPlq{padding:20px 16px 22px;border-radius:22px}#pPlq h2{font-size:24px}#pPlq .pqF{top:14px;right:12px}#pPlq .pqA{padding:14px;border-radius:16px}#pPlq .pqG{grid-template-columns:1fr 1fr;gap:12px 10px}#pPlq .pqD{grid-column:1/-1}#pPlq .pqNee{grid-column:1/-1}}`;
  document.head.appendChild(st);
  W=document.createElement("dialog"); W.id="pPlq"; W.className="no-pf"; W.setAttribute("aria-labelledby","pqT");
  const c=(k,l,a)=>`<div class="pq_${k}${k==="nee"?" pqNee":""}"><label for="pq_${k}">${l}</label><input id="pq_${k}" autocomplete="off" spellcheck="false"${a||""}><span class="pqN" id="pqn_${k}" role="status"></span></div>`;
  W.innerHTML=`<button type="button" class="pqF">Fermer</button><h2 id="pqT">Plaquette</h2><div class="pqA"><canvas role="img"></canvas></div>
<div class="pqG">${c("prenom","Prénom")}${c("nom","NOM",' autocapitalize="characters"')}${c("nee","Nom de naissance",' autocapitalize="characters"')}${c("dn","Né(e) le",' inputmode="numeric" placeholder="12/05/1940"')}${c("dd","Décédé(e) le",' inputmode="numeric" placeholder="20/12/2026"')}<div class="pqD"><span class="pqL" id="pqDl">Dates</span><div class="pqS" role="group" aria-labelledby="pqDl"><button type="button" data-an="">Complètes</button><button type="button" data-an="1">Années</button></div></div></div>
<p class="pqE" role="alert"></p><button type="button" class="pqGo">Imprimer</button><p class="pqI">15 × 6,5 cm · imprimante « EPSON plaque » · taille réelle · miroir réglé dans l'imprimante</p>`;
  document.body.appendChild(W);
  $$(".pqF").onclick=()=>W.close(); W.addEventListener("click",e=>{ if(e.target===W) W.close(); });
  /* une année tapée à 2 chiffres (« 41 ») ne donne jamais une naissance dans le futur */
  if(window.PFMASK){ PFMASK.date($$("#pq_dn"),v=>{ const x=jour(v); return x&&x>new Date()?v.slice(0,6)+(x.getFullYear()-100):v; }); PFMASK.date($$("#pq_dd")); }
  W.querySelectorAll("input").forEach(i=>i.addEventListener("input",()=>{ $$(".pqE").textContent=""; montrer(); }));
  $$(".pqS").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; V.an=!!b.dataset.an; montrer(); };
  W.addEventListener("click",e=>{ const b=e.target.closest("[data-pqx]"); if(b) retirer(b.dataset.pqx); });
  $$(".pqGo").onclick=imprimer; }

 const frais=()=>{ D=DOS.find(x=>x.k===D.k)||D; return D; };                   // une relecture de l'agence refait les dossiers : toujours le dernier
 const lu=()=>({prenom:T($$("#pq_prenom").value),nom:T($$("#pq_nom").value).toUpperCase(),nee:T($$("#pq_nee").value).toUpperCase(),dn:T($$("#pq_dn").value),dd:T($$("#pq_dd").value),an:V.an,homme:V.homme});
 /* ce qui empêche d'imprimer (un nom ou un décès absent, une date impossible) */
 function faute(v){ const a=jour(v.dn), b=jour(v.dd), auj=new Date(); auj.setHours(23,59,0,0);
  if(!v.nom) return ["nom","Le nom manque."]; if(v.dn&&!a) return ["dn","Date à revoir."]; if(v.dd&&!b) return ["dd","Date à revoir."]; if(!b) return ["dd","À compléter."];
  if(b>auj) return ["dd","Cette date est dans le futur."]; if(a&&a>b) return ["dn","La naissance est après le décès."]; return null; }
 function montrer(){ const v=lu(), X=dossierDit(frais()), f=faute(v), e=$$("canvas"), k=Math.min(3,window.devicePixelRatio||1);
  e.width=560*k*1.5; e.height=Math.round(e.width*H/L); const c=e.getContext("2d"); c.setTransform(e.width/L,0,0,e.height/H,0,0); dessiner(c,v);
  e.setAttribute("aria-label","Plaquette : "+[v.prenom,v.nom,v.nee&&(v.homme?"né ":"née ")+v.nee,v.dn,v.dd].filter(Boolean).join(", "));
  W.querySelectorAll(".pqS button").forEach(b=>b.setAttribute("aria-pressed",String(!!b.dataset.an===!!v.an)));
  Object.keys(CH).concat("nom").forEach(c=>{ const n=$$("#pqn_"+c), i=$$("#pq_"+c), tape=document.activeElement===i&&v[c]&&f&&f[0]===c&&v[c].length<10; let t="", cl="";
   if(MIS[c]&&MIS[c].v===v[c]&&MIS[c].dit){ n.className="pqN "+(MIS[c].ko?"or":"ok"); n.innerHTML=esc(MIS[c].dit)+(MIS[c].ko?"":` <button type="button" data-pqx="${c}">Annuler</button>`); i.parentElement.classList.remove("pqV"); return; }
   if(f&&f[0]===c&&!tape){ t=f[1]; cl="or"; }
   else if(c==="dn"&&!v.dn){ t=X.dn?"Pas écrite sur la plaquette.":"Manque au dossier : tapée ici, elle y sera ajoutée."; cl="or"; }
   else if(c!=="nom"&&v[c]&&X[c]&&norm(v[c])!==norm(X[c])&&!(MIS[c]&&MIS[c].v===X[c])&&!tape){ t="Le dossier dit "+X[c]+". Il n'est pas modifié."; cl="or"; }
   n.className="pqN "+cl; n.textContent=t; i.parentElement.classList.toggle("pqV",!v[c]&&c!=="nee"&&!(c==="dn"&&X.dn)); });
  $$(".pqGo").disabled=occupe||!!f; }

 function ouvrir(d){ fenetre(); D=d; MIS={}; const X=dossierDit(d), P=ligne(d), civ=civDe(d); V={homme:civ==="Monsieur",an:mot(P,"dates")==="annees"};
  if(norm(X.nee)===norm(X.nom)) X.nee="";
  $$("#pq_prenom").value=mot(P,"prenom")||X.prenom; $$("#pq_nom").value=mot(P,"nom")||X.nom; $$("#pq_nee").value=mot(P,"nee")==="non"?"":X.nee; $$("#pq_dn").value=mot(P,"naissance")==="non"?"":X.dn; $$("#pq_dd").value=X.dd;
  $$(".pq_nee").hidden=V.homme&&!X.nee; $$(".pqD").style.gridColumn=""; $$(".pqE").textContent=""; $$(".pqGo").textContent="Imprimer";
  if(!W.open){ if(W.showModal) W.showModal(); else W.setAttribute("open",""); } W.scrollTop=0;
  montrer(); police().then(()=>{ if(W.open&&D) montrer(); },()=>{});
  if(!X.dn&&!mot(P,"naissance")&&matchMedia("(hover:hover)").matches) $$("#pq_dn").focus(); else $$(".pqGo").focus({preventScroll:true}); }

 async function imprimer(){ if(occupe) return; const v=lu(), d=frais(); if(faute(v)) return montrer(); occupe=true; montrer(); $$(".pqGo").textContent="Préparation…"; $$(".pqE").textContent="";
  const nom=[v.prenom,v.nom].filter(Boolean).join(" "), titre="Plaquette – "+nom, w=window.PFPRINT?PFPRINT.ouvrir(titre):null;      // tout de suite, dans le clic : sinon le navigateur bloque l'onglet
  try{ const b=await pdf(v); if(!w||!PFPRINT.pdf(w,b,titre)) PFPRINT.telecharger(b,titre+".pdf"); }
  catch(e){ console.warn("plaquette",e); if(window.PFPRINT) PFPRINT.fermer(w); $$(".pqE").textContent="La plaquette n'a pas pu être préparée : vérifiez la connexion et réessayez."; occupe=false; $$(".pqGo").textContent="Imprimer"; montrer(); return; }
  try{ await garder(d,v); }finally{ occupe=false; $$(".pqGo").textContent="Imprimer"; if(D.k===d.k) montrer(); } }

 /* ---------- ce qui repart dans le dossier ---------- */
 async function garder(d,v){ const X=dossierDit(d), F={};
  Object.keys(CH).forEach(c=>{ const nous=MIS[c]&&!MIS[c].ko&&MIS[c].v===X[c]; if(v[c]&&(!X[c]||nous&&v[c]!==X[c])) F[c]=v[c]; });
  const L2=Object.keys(F); let ok=[];
  if(L2.length){ try{ if(!DEMO&&CONN!=="ok") throw new Error("pas relié"); const deja=await ecrire(d,F,X); ok=L2.filter(c=>!deja[c]); ok.forEach(c=>{ MIS[c]={v:v[c],dit:"✓ Ajouté au dossier"}; });
     Object.keys(deja).forEach(c=>{ MIS[c]={v:v[c],ko:1,dit:"Le dossier dit maintenant "+deja[c]+". Il n'est pas modifié."}; }); if(typeof peindre==="function") peindre(); }
   catch(e){ console.warn("plaquette : dossier",e); L2.forEach(c=>{ MIS[c]={v:v[c],ko:1,dit:"Pas gardé dans le dossier : touchez de nouveau « Imprimer »."}; }); } }
  try{ await noter(d,v,ok); }catch(e){ console.warn("plaquette : journal",e); } }

 async function noter(d,v,ok){ const X=dossierDit(d), s=x=>T(x).replace(/[;=]/g," "), P=ligne(d);
  const f={Libelle:"Plaquette préparée"+(ok.length?" · "+ok.map(c=>CH[c][1]).join(", ")+" au dossier":""),Etat:"Fait",Par:(()=>{ try{ return window.PFQUI&&PFQUI.get()||localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } })(),Quand:new Date().toISOString(),
   Motif:["dates="+(v.an?"annees":"completes"),v.prenom!==X.prenom&&"prenom="+s(v.prenom),v.nom!==X.nom&&"nom="+s(v.nom),X.nee&&!v.nee&&norm(X.nee)!==norm(X.nom)&&"nee=non",!v.dn&&"naissance=non"].filter(Boolean).join(";").slice(0,250)};
  if(!DEMO&&CONN!=="ok") return;
  if(P&&P._id){ await scJournal(f,P._id); Object.assign(P,f); }
  else { const g={Title:(TEST?"SUPPRIMER TEST ":"")+nomDe(d),DossierID:d.id||0,Etape:"PLQ",Origine:"Appli",...f}, id=await scJournal(g); g._id=id; if(PLUS.jou&&!PLUS.jou.some(x=>x._id===id)) PLUS.jou.unshift(g); }
  if(typeof peindre==="function") peindre(); }

 const G1="https://graph.microsoft.com/v1.0/sites/"+SITE+"/lists/";
 async function champs(u,t){ const r=await fetch(u+"?$expand=fields",{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error("lecture "+r.status); return (await r.json()).fields||{}; }
 async function poser(u,t,f){ const r=await fetch(u+"/fields",{method:"PATCH",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(f)}); if(!r.ok) throw new Error("écriture "+r.status); }
 const pareil=(c,a,b)=>c==="nee"?norm(a)===norm(b):fr(jour(a))===fr(jour(b))&&!!jour(a);
 /* F = {dn, dd, nee} à poser ; avant = ce que le dossier montrait. Rend ce qu'un autre poste a écrit entre-temps (laissé tel quel). Une valeur vide retire. */
 async function ecrire(d,F,avant){ const deja={}, C=Object.keys(F), libre=(c,v)=>!T(v)||pareil(c,v,avant[c])||pareil(c,v,F[c]);
  if(d.infId){ const I={}; C.forEach(c=>{ I[CH[c][0]]=F[c]; });
   if(DEMO) demoTenir("info",d.infId,I); else { const t=await token(["Sites.ReadWrite.All"],true), u=G1+"InfoDossier/items/"+d.infId, f=await champs(u,t); C.forEach(c=>{ const col=CH[c][0]; if(!libre(c,f[col])){ deja[c]=T(f[col]); delete I[col]; d.inf[col]=f[col]; } }); if(Object.keys(I).length) await poser(u,t,I); }
   Object.assign(d.inf,I); }
  else { const faits={}, plus={}, av={}; C.forEach(c=>{ faits[CH[c][0]]=F[c]; av[CH[c][0]]=avant[c]; plus[c]={col:CH[c][0],v:c==="nee"?F[c]:F[c]?iso(jour(F[c])):""}; });
   if(!DEMO&&!TEST){ const r=await PFFAITS.attendre(nomDe(d),faits,{prenom:d.prenom||"",nom:d.nom||""},"Dossier",{jeton:s=>token(s,true),plus,avant:av}); if(!r) throw new Error("dossiers des outils"); C.forEach(c=>{ const x=r.deja[CH[c][0]]; if(x){ deja[c]=faits[CH[c][0]]=x; delete plus[c]; } }); }
   if(!d.reg){ d.reg={prenom:d.prenom||"",nom:d.nom||"",outils:["Dossier"]}; COMMUN.reg.push(d.reg); } d.reg.faits=Object.assign({},d.reg.faits,faits); Object.keys(plus).forEach(c=>{ d.reg[c]=plus[c].v; }); }
  /* le décès et le nom de naissance sont aussi dans la liste « Dossiers » (accueil, titres) */
  const K={}; if("dd" in F&&!deja.dd) K.DateDeces=F.dd?iso(jour(F.dd))+"T12:00:00Z":null; if("nee" in F&&!deja.nee) K.NomNaissance=F.nee;
  const it=d.id&&COMMUN.dos.find(x=>+x.id===+d.id); if(it&&Object.keys(K).length){
   if(!DEMO){ const t=await token(["Sites.ReadWrite.All"],true), u=G1+"Dossiers/items/"+d.id, f=await champs(u,t); if("DateDeces" in K&&!libre("dd",f.DateDeces)) delete K.DateDeces; if("NomNaissance" in K&&!libre("nee",f.NomNaissance)) delete K.NomNaissance; if(Object.keys(K).length) await poser(u,t,K); }
   Object.assign(it.fields,K); }
  if("DateDeces" in K) d.dd=F.dd?iso(jour(F.dd)):""; if("NomNaissance" in K) d.nee=F.nee; return deja; }
 const iso=x=>x?x.getFullYear()+"-"+pad(x.getMonth()+1)+"-"+pad(x.getDate()):"";

 async function retirer(c){ const m=MIS[c], d=frais(); if(!m||occupe) return; occupe=true; m.dit="Un instant…"; m.ko=1; montrer();
  try{ await ecrire(d,{[c]:""},dossierDit(d)); delete MIS[c]; $$("#pq_"+c).value=""; const P=ligne(d); if(P&&P._id){ const f={Libelle:"Plaquette préparée"}; await scJournal(f,P._id); Object.assign(P,f); } peindre(); }
  catch(e){ console.warn("plaquette : retrait",e); MIS[c]={v:m.v,dit:"Pas retiré : réessayez."}; }
  occupe=false; montrer(); }

 function tuile(d){ const s=$("sPlq"); if(s) s.textContent=ligne(d)?"✓ Préparée":""; }
 { const t=$("tPlq"); t.addEventListener("click",e=>{ e.preventDefault(); if(CUR) ouvrir(CUR); }); t.addEventListener("keydown",e=>{ if(e.key===" "){ e.preventDefault(); t.click(); } }); }
 window.addEventListener("hashchange",()=>{ if(W&&W.open) W.close(); });
 window.PFPLAQUE={tuile,ouvrir,_pdf:pdf};
 if(CUR) tuile(CUR);
})();
