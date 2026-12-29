/* Fiches de mission → Word (.docx), dans le navigateur, sans serveur.
   Le fichier produit = le modèle Word de PF BURKHARD (modeles/base.docx : styles, réglages, protection « formulaire »,
   repris tels quels des Word I01 / I02) + un document.xml écrit ici avec les MÊMES balises que ces Word :
   tableaux à largeur fixe, hauteurs exactes, zones de saisie (contrôles de contenu) et cases à cocher cliquables.
   Une fiche est décrite une seule fois dans fiche-mission.html : cette description sert à l'écran ET au Word. */
const FicheWord=(()=>{
"use strict";
const esc=s=>String(s??"").replace(/[^\x09\x0A\x0D\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,"").replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const RACINE='<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas" xmlns:mo="http://schemas.microsoft.com/office/mac/office/2008/main" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:mv="urn:schemas-microsoft-com:mac:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:wp14="http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:w10="urn:schemas-microsoft-com:office:word" xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml" xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup" xmlns:wpi="http://schemas.microsoft.com/office/word/2010/wordprocessingInk" xmlns:wne="http://schemas.microsoft.com/office/word/2006/wordml" xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" mc:Ignorable="w14 wp14"><w:body>';
const SECTION='<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="283" w:right="567" w:bottom="283" w:left="567" w:header="170" w:footer="170" w:gutter="0"/><w:cols w:space="720"/><w:docGrid w:linePitch="360"/></w:sectPr>';
const LARGEUR=10773;                                   // largeur des tableaux (twips), comme dans les Word
const RF='<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>';
const BORDS='<w:tcBorders><w:top w:val="single" w:sz="8" w:color="000000"/><w:left w:val="single" w:sz="8" w:color="000000"/><w:bottom w:val="single" w:sz="8" w:color="000000"/><w:right w:val="single" w:sz="8" w:color="000000"/></w:tcBorders>';
const MARGES='<w:tcMar><w:top w:w="15" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="15" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tcMar>';
const NB="\u00A0";
let seq=1000;                                           // numéro des zones (S1001, C1002… comme dans les Word)

const pPr=(o={})=>`<w:pPr>${o.tab?`<w:tabs><w:tab w:pos="${o.tab}" w:val="right"/></w:tabs>`:""}<w:spacing w:before="${o.avant||0}" w:after="0" w:line="240" w:lineRule="auto"/>${o.jc?`<w:jc w:val="${o.jc}"/>`:""}</w:pPr>`;
// b : true = gras, false = <w:b w:val="0"/>, undefined = rien ; txt null = run vide
const run=(txt,{b,col="000000",sz,sp=false})=>`<w:r><w:rPr>${RF}${b===true?"<w:b/>":b===false?'<w:b w:val="0"/>':""}<w:color w:val="${col}"/><w:sz w:val="${sz}"/></w:rPr>${txt===null?"":`<w:t${sp?' xml:space="preserve"':""}>${esc(txt)}</w:t>`}</w:r>`;
const tc=(w,span,dedans,o={})=>`<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${span>1?`<w:gridSpan w:val="${span}"/>`:""}${o.vm==="debut"?'<w:vMerge w:val="restart"/>':o.vm?"<w:vMerge/>":""}${BORDS}${o.fill?`<w:shd w:val="clear" w:color="auto" w:fill="${o.fill}"/>`:""}${MARGES}<w:vAlign w:val="center"/></w:tcPr>${dedans}</w:tc>`;
// taille réduite si le texte a dû être rétréci à l'écran pour tenir dans sa case
const taille=(sz,fs)=>fs&&fs<0.995?Math.max(10,Math.floor(sz*fs*0.98)):sz;
// nombre d'espaces insécables d'une zone vide (zone large, facile à cliquer, invisible à l'impression)
const blancs=(dispo,sz)=>Math.max(3,Math.floor(dispo/(sz*2.78))-2);

// le Word est une feuille : les téléphones y sortent avec leurs tirets (lib/tel-papier.js)
const tel=v=>window.PFTELP?PFTELP.papier(v):v;
// zone de saisie : texte brut ; vide = espaces insécables remplacés dès qu'on tape
function zone(val,{b=false,col="000000",sz,note=false,lig=false,n}){
  const id=++seq, rpr=`${RF}${b?"<w:b/>":""}<w:color w:val="${col}"/><w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>`;
  const txt=String(val??"").replace(/\u200B/g,"").replace(/\r/g,"");
  const vide=!txt.trim();
  const lignes=vide?(note?[NB.repeat(n),NB.repeat(n),NB.repeat(n)]:[NB.repeat(n)]):(note||lig?txt.replace(/\n+$/,"").split("\n"):[txt.replace(/\s*\n\s*/g," ").trim()]);
  return `<w:sdt><w:sdtPr><w:rPr>${rpr}</w:rPr><w:alias w:val="${note?"Note":"Saisie"}"/><w:tag w:val="${note?"N":"S"}${id}"/><w:id w:val="${id}"/><w:lock w:val="sdtLocked"/>${vide?"<w:showingPlcHdr/>":""}<w:text${note||lig?' w:multiLine="1"':""}/></w:sdtPr><w:sdtContent><w:r><w:rPr>${rpr}</w:rPr>${lignes.map(l=>`<w:t xml:space="preserve">${esc(l)}</w:t>`).join("<w:br/>")}</w:r></w:sdtContent></w:sdt>`;
}
// case à cocher cliquable
function coche(on,{col="000000",sz=24}={}){
  const id=++seq;
  return `<w:sdt><w:sdtPr><w:alias w:val="Case"/><w:tag w:val="C${id}"/><w:id w:val="${id}"/><w:lock w:val="sdtLocked"/><w14:checkbox><w14:checked w14:val="${on?1:0}"/><w14:checkedState w14:val="2612" w14:font="MS Gothic"/><w14:uncheckedState w14:val="2610" w14:font="MS Gothic"/></w14:checkbox></w:sdtPr><w:sdtContent><w:r><w:rPr><w:rFonts w:ascii="MS Gothic" w:eastAsia="MS Gothic" w:hAnsi="MS Gothic"/><w:color w:val="${col}"/><w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr><w:t>${on?"☒":"☐"}</w:t></w:r></w:sdtContent></w:sdt>`;
}
// une cellule de la description → sa cellule Word (w = largeur en twips)
function cellule(c,w){
  switch(c.t){
    case "T": return tc(w,c.span,`<w:p>${pPr()}${run(c.txt,{b:true,col:"FFFFFF",sz:taille(c.sz,c.fs)})}</w:p>`,{fill:c.fill});
    case "V": return tc(w,c.span,`${c.jour&&!c.lab?"":`<w:p>${pPr()}${run(c.lab,{b:true,col:c.lc,sz:c.ls})}</w:p>`}<w:p>${pPr()}${zone(tel(c.val),{b:c.b,col:c.col,sz:taille(c.vs,c.fs),n:blancs(w-140,c.vs),lig:c.lig>1})}</w:p>`,{fill:c.fill});
    case "C": return tc(w,c.span,`<w:p>${pPr({jc:c.jc})}${c.parts.map(p=>"x" in p?run(p.x,{b:false,sz:taille(p.sz,c.fs),sp:true}):coche(p.on,{col:p.col,sz:taille(p.sz,c.fs)})).join("")}</w:p>`);
    case "N": return tc(w,c.span,`<w:p>${pPr({avant:40})}${zone(tel(c.val),{sz:taille(28,c.fs),note:true,n:blancs(w-140,28)})}</w:p>`);
    case "PL": return tc(w,c.span,`<w:p>${pPr({jc:"center"})}${run(c.txt||null,{b:true,col:c.col,sz:24})}</w:p>`,{fill:c.fill,vm:c.vm});
    case "PN": return tc(w,c.span,`<w:p>${pPr({tab:w-284})}${zone(tel(c.val),{sz:taille(24,c.fs),n:blancs(w-750,24)})}<w:r><w:rPr>${RF}<w:b w:val="0"/><w:color w:val="000000"/><w:sz w:val="24"/></w:rPr><w:tab/></w:r>${coche(c.on,{col:c.col,sz:28})}</w:p>`);
  }
  throw new Error("cellule inconnue : "+c.t);
}
function tableau(t){
  const tot=t.cols.reduce((a,b)=>a+b,0);
  const lignes=t.rows.map(r=>{
    let i=0;
    const cs=r.cells.map(c=>{ const som=t.cols.slice(i,i+c.span).reduce((a,b)=>a+b,0); i+=c.span; return cellule(c,Math.floor(som*LARGEUR/tot)); });
    if(i!==t.cols.length) throw new Error("ligne incomplète ("+i+" colonnes sur "+t.cols.length+")");
    return `<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${r.h}" w:hRule="exact"/></w:trPr>${cs.join("")}</w:tr>`;
  });
  return `<w:tbl><w:tblPr><w:tblLook w:firstColumn="1" w:firstRow="1" w:lastColumn="0" w:lastRow="0" w:noHBand="0" w:noVBand="1" w:val="04A0"/><w:tblW w:w="${LARGEUR}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${t.cols.map(c=>`<w:gridCol w:w="${c}"/>`).join("")}</w:tblGrid>${lignes.join("")}</w:tbl>`;
}
const ciseaux=n=>`<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="220" w:lineRule="exact"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr>${RF}<w:b w:val="0"/><w:color w:val="888888"/><w:sz w:val="14"/></w:rPr><w:t>✂${" -".repeat(n)}</w:t></w:r></w:p>`;
// ligne de pli (fiche + retour sur la même feuille, 16/12/2026)
const pli=`<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="220" w:lineRule="exact"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr>${RF}<w:b/><w:color w:val="555555"/><w:sz w:val="15"/></w:rPr><w:t xml:space="preserve">${"- ".repeat(18)}PLIER ICI : le retour se replie derrière la mission${" -".repeat(18)}</w:t></w:r></w:p>`;
// dernier paragraphe (minuscule) d'une page ; il porte le saut de page quand une autre fiche suit
const fin=suite=>`<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:lineRule="exact" w:line="20"/>${suite?SECTION:""}</w:pPr><w:r><w:rPr>${RF}<w:b w:val="0"/><w:color w:val="000000"/><w:sz w:val="2"/></w:rPr></w:r></w:p>`;

// pages : [{tbls:[tableau…], demi:true si la fiche tient sur une demi-page}] → document.xml
function xml(pages){
  seq=1000;
  const corps=pages.map((p,i)=>p.tbls.map(tableau).join(p.plie?pli:ciseaux(55))+(p.demi&&!p.plie?ciseaux(56):"")+fin(i<pages.length-1)).join("");
  return RACINE+corps+SECTION+"</w:body></w:document>";
}

// ---------- zip : on recopie le modèle tel quel (sans le décompresser) et on y pose le nouveau document.xml
const TABLE=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=TABLE[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;};
function lireZip(buf){
  const u=new Uint8Array(buf), v=new DataView(u.buffer,u.byteOffset,u.byteLength);
  let e=u.length-22; while(e>=0&&v.getUint32(e,true)!==0x06054b50) e--;
  if(e<0) throw new Error("modèle Word illisible");
  const n=v.getUint16(e+10,true), out=[]; let p=v.getUint32(e+16,true);
  for(let i=0;i<n;i++){
    if(v.getUint32(p,true)!==0x02014b50) throw new Error("modèle Word illisible");
    const meth=v.getUint16(p+10,true), crc=v.getUint32(p+16,true), tc_=v.getUint32(p+20,true), tn=v.getUint32(p+24,true),
          ln=v.getUint16(p+28,true), le=v.getUint16(p+30,true), lc=v.getUint16(p+32,true), pos=v.getUint32(p+42,true);
    const nom=u.slice(p+46,p+46+ln), d=pos+30+v.getUint16(pos+26,true)+v.getUint16(pos+28,true);
    out.push({nom,utf8:v.getUint16(p+8,true)&0x0800,meth,crc,tc:tc_,tn,data:u.subarray(d,d+tc_)});
    p+=46+ln+le+lc;
  }
  return out;
}
function ecrireZip(entrees){
  const d=new Date(), heure=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1), jour=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
  const morceaux=[], centre=[]; let pos=0;
  for(const f of entrees){
    const h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true); h.setUint16(4,20,true); h.setUint16(6,f.utf8,true); h.setUint16(8,f.meth,true); h.setUint16(10,heure,true); h.setUint16(12,jour,true);
    h.setUint32(14,f.crc,true); h.setUint32(18,f.tc,true); h.setUint32(22,f.tn,true); h.setUint16(26,f.nom.length,true); h.setUint16(28,0,true);
    const c=new DataView(new ArrayBuffer(46));
    c.setUint32(0,0x02014b50,true); c.setUint16(4,20,true); c.setUint16(6,20,true); c.setUint16(8,f.utf8,true); c.setUint16(10,f.meth,true); c.setUint16(12,heure,true); c.setUint16(14,jour,true);
    c.setUint32(16,f.crc,true); c.setUint32(20,f.tc,true); c.setUint32(24,f.tn,true); c.setUint16(28,f.nom.length,true); c.setUint32(42,pos,true);
    morceaux.push(new Uint8Array(h.buffer),f.nom,f.data); centre.push(new Uint8Array(c.buffer),f.nom);
    pos+=30+f.nom.length+f.data.length;
  }
  const tailleCentre=centre.reduce((a,b)=>a+b.length,0), f=new DataView(new ArrayBuffer(22));
  f.setUint32(0,0x06054b50,true); f.setUint16(8,entrees.length,true); f.setUint16(10,entrees.length,true); f.setUint32(12,tailleCentre,true); f.setUint32(16,pos,true);
  const tout=[...morceaux,...centre,new Uint8Array(f.buffer)], out=new Uint8Array(tout.reduce((a,b)=>a+b.length,0));
  let o=0; for(const m of tout){ out.set(m,o); o+=m.length; }
  return out;
}
// base : ArrayBuffer de modeles/base.docx → Uint8Array du .docx rempli
function docx(pages,base){
  const DOC="word/document.xml", dec=new TextDecoder(), data=new TextEncoder().encode(xml(pages));
  const garde=lireZip(base).filter(f=>dec.decode(f.nom)!==DOC);
  if(!garde.length) throw new Error("modèle Word vide");
  return ecrireZip([...garde,{nom:new TextEncoder().encode(DOC),utf8:0,meth:0,crc:crc32(data),tc:data.length,tn:data.length,data}]);
}
function telecharger(u8,nom){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([u8],{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"}));
  a.download=nom; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
return {xml,docx,telecharger};
})();
if(typeof module!=="undefined") module.exports=FicheWord;
