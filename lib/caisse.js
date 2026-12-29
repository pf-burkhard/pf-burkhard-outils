/* 24/12/2026 — Le suivi du mois (l'agence : « un tableau de suivi, toute l'espèce qui est rentrée… un suivi en béton »).
   Se charge après lib/remise.js et ne fait que LIRE les lignes de la liste « Encaissements » : rien n'est écrit ici.
   Trois tableaux pour un mois et une agence (ou les deux), les mêmes à l'écran et sur la feuille A4 de la comptable :
     1. Remises en banque : date, numéro, total, et le détail famille par famille ;
     2. Espèces : en caisse au début + reçu − remis à la banque = en caisse à la fin, puis chaque somme et sa date de remise ;
     3. Chèques pas encore remis.
   Une ligne retirée reste écrite avec son motif et ne compte pas. Une ligne d'avant les remises (sans numéro ni « [À déposer] »)
   est dite à part : la compter fausserait la caisse. */
(function(){
 if(window.PFCAISSE||!window.PFREMISE) return;
 var E=PFENC, O=E.outils, R=PFREMISE, esc=E.esc, eur=E.eur, CENT=function(n){ return Math.round((+n||0)*100); };
 var MOIS="janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(" ");
 var somme=function(l){ return l.reduce(function(s,k){ return s+CENT(k.e.montant); },0)/100; };
 var jj=function(iso){ return iso?iso.split("-").reverse().join("/"):""; };
 var nomMois=function(ym){ var p=ym.split("-"); return MOIS[+p[1]-1]+" "+p[0]; };
 var decale=function(ym,n){ var p=ym.split("-"), d=new Date(+p[0],+p[1]-1+n,1,12); return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2); };
 var motif=function(e){ return ((/\[Annulé le[^\]]*· ([^·\]]+)\]/.exec(e.note||"")||[])[1]||"").trim().toLowerCase(); };
 var parRecu=function(a,b){ return a.e.date<b.e.date?-1:a.e.date>b.e.date?1:0; };
 /* suivie par une remise : elle attend, elle y est, ou elle est à la banque */
 var suivie=function(e){ return E.aDeposer(e)||!!e.numRemise||!!e.deposeLe; };

 /* ym : « 2026-12 » ; agence : "" pour les deux */
 function mois(L,ym,agence){ var T=[], deb=ym+"-01", fin=ym+"-31";
  (L||[]).forEach(function(x){ x.enc.forEach(function(e){ var ag=e.agence||x.agence||""; if((e.type==="Acompte"||e.suivi)&&(!agence||!ag||ag===agence)&&/^(Espèces|Chèque)$/.test(e.mode)) T.push({x:x,e:e,agence:ag}); }); });
  T.sort(parRecu);
  var esp=T.filter(function(k){ return k.e.mode==="Espèces"&&k.e.date<=fin; }), vrai=esp.filter(function(k){ return !k.e.annule&&suivie(k.e); });
  var avant=vrai.filter(function(k){ return k.e.date<deb&&(!k.e.deposeLe||k.e.deposeLe>=deb); }), recu=vrai.filter(function(k){ return k.e.date>=deb; });
  var remis=vrai.filter(function(k){ return k.e.deposeLe>=deb&&k.e.deposeLe<=fin; }), reste=vrai.filter(function(k){ return !k.e.deposeLe||k.e.deposeLe>fin; });
  return {ym:ym,agence:agence||"",fini:fin<E.jIso(0),
   remises:R.remises(L).filter(function(r){ return r.deposeLe>=deb&&r.deposeLe<=fin&&(!agence||r.agence===agence); }).reverse(),
   especes:{debut:somme(avant),recu:somme(recu),remis:somme(remis),fin:somme(reste),lignes:esp.filter(function(k){ return k.e.annule?k.e.date>=deb:suivie(k.e)&&(avant.indexOf(k)>=0||k.e.date>=deb); })},
   cheques:T.filter(function(k){ return k.e.mode==="Chèque"&&!k.e.annule&&k.e.date<=fin&&(k.e.etat==="garde"||(suivie(k.e)&&(!k.e.deposeLe||k.e.deposeLe>fin))); }),
   hors:T.filter(function(k){ return !k.e.annule&&k.e.date>=deb&&k.e.date<=fin&&k.e.etat==="depose"&&!suivie(k.e); }).length}; }

 /* où en est une somme, à la fin du mois affiché */
 function ou(k,m){ var e=k.e, fin=m.ym+"-31"; if(e.annule) return "Retiré"+(motif(e)?" : "+motif(e):"");
  if(e.deposeLe&&e.deposeLe<=fin) return jj(e.deposeLe); if(m.fini&&e.deposeLe) return "Après le mois"; if(e.etat==="garde") return "Au coffre"; if(e.numRemise&&e.confie) return E.chez(e.confie); return e.numRemise?"Remise prête":e.mode==="Espèces"?"En caisse":"À déposer"; }
 var num=function(e,m){ return !e.annule&&e.numRemise&&(!e.deposeLe||e.deposeLe<=m.ym+"-31")?e.numRemise:""; };
 var cel=function(t,v,c){ return '<td'+(c?' class="'+c+'"':"")+' data-t="'+t+'">'+v+'</td>'; };

 /* le même contenu pour l'écran et le papier ; lien(remise) : adresse à toucher, seulement à l'écran */
 function html(m,lien){ var s=m.especes, h="";
  var tuile=function(n,t,c){ return '<div'+(c?' class="'+c+'"':"")+'><b>'+n+'</b><span>'+t+'</span></div>'; };
  h+='<section><h2>Espèces</h2><div class="csC">'+tuile(eur(s.debut),"En caisse au début")+tuile("+ "+eur(s.recu),"Reçu")+tuile("− "+eur(s.remis),"Remis à la banque")+tuile("= "+eur(s.fin),m.fini?"En caisse à la fin":"En caisse aujourd'hui","r")+'</div>'
   +(s.lignes.length?'<table class="csT"><thead><tr><th>Reçu le</th><th>Obsèques de</th><th>Remis le</th><th>Remise</th><th class="m">Montant</th></tr></thead><tbody>'
    +s.lignes.map(function(k){ return '<tr'+(k.e.annule?' class="non"':"")+'>'+cel("Reçu le",jj(k.e.date))+cel("Obsèques de",esc(k.x.nom),"n")+cel(/^\d/.test(ou(k,m))?"Remis le":"Où",esc(ou(k,m)))+cel("Remise",esc(num(k.e,m)))+cel("Montant",eur(k.e.montant),"m")+'</tr>'; }).join("")+'</tbody></table>':'<p class="csV">Aucune espèce ce mois-ci.</p>')+'</section>';
  h+='<section><h2>Remises en banque</h2>'+(m.remises.length?m.remises.map(function(r){ var t=lien?'<a href="'+esc(lien(r))+'">Remise '+esc(r.num)+'</a>':'Remise '+esc(r.num);
    return '<table class="csT csR"><thead><tr><th colspan="3">'+t+' · déposée le '+jj(r.deposeLe)+(r.nAva<r.n?' <i>À noter dans AVA</i>':"")+'</th><th class="m">'+eur(r.total)+'</th></tr></thead><tbody>'
     +r.lignes.map(function(k){ var e=k.e; return '<tr>'+cel("Obsèques de",esc(k.x.nom),"n")+cel("Moyen",e.mode==="Chèque"?"Chèque "+esc([e.num?"n° "+e.num:"",e.banque].filter(Boolean).join(" · ")):"Espèces")+cel("Reçu le",(e.etat==="rejete"?"Revenu impayé · ":"")+"reçu le "+jj(e.date))+cel("Montant",eur(e.montant),"m")+'</tr>'; }).join("")+'</tbody></table>'; }).join("")
    +'<p class="csS"><span>Total remis à la banque</span><b>'+eur(m.remises.reduce(function(t,r){ return t+CENT(r.total); },0)/100)+'</b></p>':'<p class="csV">Aucune remise ce mois-ci.</p>')+'</section>';
  if(m.cheques.length) h+='<section><h2>Chèques pas encore remis</h2><table class="csT"><thead><tr><th>Reçu le</th><th>Obsèques de</th><th>Chèque</th><th>Où</th><th class="m">Montant</th></tr></thead><tbody>'
    +m.cheques.map(function(k){ var e=k.e; return '<tr>'+cel("Reçu le",jj(e.date))+cel("Obsèques de",esc(k.x.nom),"n")+cel("Chèque",esc([e.num?"n° "+e.num:"",e.banque].filter(Boolean).join(" · ")))+cel("Où",esc(ou(k,m)))+cel("Montant",eur(e.montant),"m")+'</tr>'; }).join("")
    +'</tbody></table><p class="csS"><span>Total</span><b>'+eur(somme(m.cheques))+'</b></p></section>';
  if(m.hors) h+='<p class="csV">'+(m.hors>1?m.hors+" paiements notés avant les remises ne sont pas comptés ici.":"1 paiement noté avant les remises n'est pas compté ici.")+'</p>';
  return h; }
 function feuille(m){ return '<div class="cs pap"><div class="csH"><div><b>Pompes Funèbres BURKHARD</b><br>'+(m.agence?"Agence de "+(m.agence==="Behren"?"Behren-lès-Forbach":m.agence):"Agences de Behren-lès-Forbach et Forbach")+'</div><div>Imprimé le '+jj(E.jIso(0))+'</div></div><h1>Suivi des encaissements, '+nomMois(m.ym)+'</h1>'+html(m)+'</div>'; }

 var CSS=".cs h2{margin:26px 2px 10px;font-size:20px}.cs section:first-of-type h2{margin-top:0}.csC{display:grid;grid-template-columns:repeat(4,1fr);background:#fff;border-radius:20px;margin:0 0 12px;box-shadow:0 1px 2px rgba(0,0,0,.04)}.csC div{padding:16px 18px;border-left:1px solid #f0f0f2}.csC div:first-child{border-left:0}.csC b{display:block;font-size:25px;line-height:1.2;letter-spacing:-.3px;white-space:nowrap}.csC span{font-size:14px;color:#6e6e73}"
  +".csT{width:100%;border-collapse:separate;border-spacing:0;background:#fff;border-radius:20px;overflow:hidden;margin:0 0 12px;font-size:16px;box-shadow:0 1px 2px rgba(0,0,0,.04)}.csT th{text-align:left;font-size:13.5px;font-weight:600;color:#6e6e73;padding:12px 18px 8px}.csT td{padding:12px 18px;border-top:1px solid #f0f0f2;vertical-align:baseline}.csT .n{font-weight:700}.csT .m{text-align:right;font-weight:700;white-space:nowrap}.csT .non td{color:#6e6e73}.csT .non .m{text-decoration:line-through;font-weight:400}"
  +".csR th{font-size:17px;font-weight:700;color:#1d1d1f;padding:14px 18px}.csR th a{display:inline-flex;align-items:center;min-height:44px;margin:-10px 0;text-decoration:none}.csR th i{font-style:normal;font-size:13px;color:#8a4b00;background:#fff4e5;border-radius:99px;padding:3px 10px;margin-left:8px;white-space:nowrap}"
  +".csS{display:flex;align-items:baseline;justify-content:space-between;margin:4px 18px 0;font-weight:700}.csS b{font-size:20px}.csV{margin:4px 2px;color:#6e6e73}"
  +"@media screen and (max-width:700px){.csC{grid-template-columns:1fr}.csC div{display:flex;flex-direction:row-reverse;justify-content:space-between;align-items:baseline;border-left:0;border-top:1px solid #f0f0f2;padding:11px 16px}.csC div:first-child{border-top:0}.csC b{font-size:18px}.csC span{font-size:16px}.csC .r b,.csC .r span{font-size:20px;font-weight:700;color:#1d1d1f}"
  +".csT:not(.csR) thead{display:none}.csT tbody tr{display:grid;grid-template-columns:1fr auto;gap:1px 12px;padding:12px 16px;border-top:1px solid #f0f0f2}.csT:not(.csR) tbody tr:first-child{border-top:0}.csT td{padding:0;border:0;grid-column:1;font-size:15px;color:#6e6e73}.csT td.n{order:-2;font-size:17px;color:#1d1d1f}.csT td.m{order:-1;grid-column:2;font-size:17px;color:#1d1d1f}.csT:not(.csR) td[data-t='Reçu le']::before{content:'Reçu le '}.csT td[data-t='Remis le']::before{content:'Remis le '}.csT td[data-t='Remise']:not(:empty)::before{content:'Remise '}.csT td:empty{display:none}.csR thead tr{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:12px 16px}.csR th{padding:0}.csR th i{display:table;margin:4px 0 0}.csR th a{margin:0}}"
  /* le papier : noir et blanc, sans aplat */
  +".pap{color:#000;font:10.5pt/1.35 Arial,sans-serif}.pap .csH{display:flex;justify-content:space-between}.pap h1{font-size:20pt!important;margin:6mm 0 5mm;letter-spacing:0;color:#000}.pap h2{font-size:14pt!important;margin:7mm 0 2mm!important;color:#000;break-after:avoid}.pap .csC{border:1pt solid #000;border-radius:2mm;box-shadow:none;margin:0 0 3mm}.pap .csC div{border-color:#000;padding:2.5mm 3mm}.pap .csC b{font-size:14pt}.pap .csC span{font-size:9.5pt;color:#000}"
  +".pap .csT{border-collapse:collapse;border-radius:0;box-shadow:none;font-size:10.5pt;margin:0 0 4mm;overflow:visible}.pap .csT th{color:#000;font-size:9.5pt;font-weight:400;padding:1mm 2mm 1mm 0;border-bottom:1pt solid #000}.pap .csT td{padding:1.8mm 2mm 1.8mm 0;border-top:0;border-bottom:.5pt solid #777;color:#000!important}.pap .csT .m{padding-right:0;text-align:right}.pap .csR{break-inside:avoid}.pap .csR th{font-size:11.5pt;font-weight:700;padding-top:2mm}.pap .csR th i{color:#000;background:none;border:.6pt solid #000;font-size:9pt;font-weight:400;padding:.3mm 2mm}.pap tr{break-inside:avoid}.pap .csS{margin:0;font-size:12pt;break-inside:avoid}.pap .csS b{font-size:14pt}.pap .csV{color:#000}";
 function style(){ if(document.getElementById("csCss")) return; var s=document.createElement("style"); s.id="csCss"; s.textContent=CSS; document.head.appendChild(s); }

 window.PFCAISSE={mois:mois,html:html,feuille:feuille,nomMois:nomMois,decale:decale,style:style};
})();
