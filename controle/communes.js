/* Les fautes de commune vues sur les fiches, et celles qu'on entend : la bonne proposée en premier (lib/commune.js). Aucun nom de personne ici. */
"use strict";
const fs=require("fs"), path=require("path"), R=path.join(__dirname,"..");
global.window={}; global.document={addEventListener(){},currentScript:null}; global.location={href:"https://exemple.invalid/"};
for(const f of ["necro/communes-fr.js","lib/cimetieres.js","lib/commune.js"]) (0,eval)(fs.readFileSync(path.join(R,f),"utf8"));
const C=global.window.PFCOMMUNE; let ko=0; const dire=(ok,t)=>{ if(!ok){ ko++; console.log("❌ "+t); } };
/* finies de taper, avec une faute */
const F={gaubivin:"Gaubiving",frebach:"Forbach",forbac:"Forbach",sarguemine:"Sarreguemines",sareguemine:"Sarreguemines","stiring wendl":"Stiring-Wendel","styring wendel":"Stiring-Wendel",folklin:"Folkling",folclin:"Folkling",farebersvillers:"Farébersviller",farebeswiller:"Farébersviller",hombourghaut:"Hombourg-Haut","st avol":"Saint-Avold","saint avolt":"Saint-Avold",creusval:"Creutzwald",cocherene:"Cocheren",morsbac:"Morsbach",spicherenn:"Spicheren",oting:"Œting",cheneck:"Schœneck",teding:"Théding","petite roselle":"Petite-Rosselle",sarebruck:"Sarrebruck",grosbliderstrof:"Grosbliederstroff","freming merlebach":"Freyming-Merlebach","behren les forback":"Behren-lès-Forbach",tentelin:"Tenteling",bousbac:"Bousbach",kerbac:"Kerbach",etzlin:"Etzling",fremingue:"Freyming-Merlebach",cadenbron:"Cadenbronn"};
for(const k in F){ const L=C.chercher(k,{large:true}); dire(L[0]===F[k],k+" → "+JSON.stringify(L)+" au lieu de "+F[k]); }
/* les premières lettres, même mal écrites */
const D={behr:"Behren-lès-Forbach",forb:"Forbach",sarregu:"Sarreguemines",fareb:"Farébersviller",styri:"Stiring-Wendel",gaub:"Gaubiving",freymi:"Freyming-Merlebach"};
for(const k in D){ const L=C.chercher(k,{large:true}); dire(L.includes(D[k]),k+" (début) → "+JSON.stringify(L)+" sans "+D[k]); }
/* justes aux accents près */
const J={morsbach:"Morsbach","behren les forbach":"Behren-lès-Forbach","ST AVOLD":"Saint-Avold",oeting:"Œting",schoeneck:"Schœneck",nancy:"Nancy"};
for(const k in J) dire(C.juste(k)===J[k],k+" → "+C.juste(k)+" au lieu de "+J[k]);
/* un nom court de l'agence reste tel quel */
for(const k of ["Behren","Stiring"]) dire(C.juste(k)==="",k+" ne doit pas changer");
/* ce qui ne ressemble à rien ne propose rien */
for(const k of ["xyzqwk","zzzzzzz","constantine","istanbul"]) dire(!C.chercher(k,{large:true}).length,k+" ne doit rien proposer");
/* loin d'ici, avec une faute */
dire(C.chercher("strasbourgg",{large:true})[0]==="Strasbourg","strasbourgg");
/* pas de bruit autour d'une faute claire */
dire(C.chercher("sarguemine",{large:true}).length===1,"sarguemine : une seule proposition attendue");
const t=Date.now(); for(let i=0;i<20;i++) C.chercher("sarguemine",{large:true}); const ms=(Date.now()-t)/20; dire(ms<60,"trop lent : "+ms+" ms");
console.log(ko?ko+" faute(s) mal comprises":"✅ Communes : toutes les fautes connues trouvent la bonne ("+Math.round(ms)+" ms)."); process.exit(ko?1:0);
