/* 30/12/2026 (l'agence : « il y a Ciclade, il y a l'AGIRA, toutes ces choses-là, il faut essayer d'agir ») : le dos de la feuille de la famille.
   Le devant (lib/feuille-famille.js) ne change pas. Au dos, ce que la famille peut retrouver, gratuitement, quand elle sera prête :
   un contrat obsèques (nous le cherchons pour elle : lib/contrat.js), une assurance vie, un compte oublié, la liste de ses comptes.
   Le nom et les dates à recopier sont déjà écrits ; chaque recherche a son code à scanner. Un code ne contient que l'adresse du site officiel, jamais un nom.
   C'est une information : ni offre, ni conseil sur l'héritage, ni demande faite à la place de la famille.
   Relu sur les sites officiels le 30/12/2026, à relire chaque année :
   - assurance vie : agira-vie.fr transmet sous 15 jours, l'assureur a ensuite 1 mois et n'écrit qu'à la personne désignée (C. assur. L. 132-9-2) ;
   - compte oublié : ciclade.fr (Caisse des Dépôts), comptes sans nouvelles depuis 10 ans, ou 3 ans après un décès (CMF L. 312-19 et L. 312-20) ; aucun frais, elle n'appelle jamais les familles ;
   - liste des comptes : un héritier, par courrier, gratuit (service-public.gouv.fr, fiche F2233 « Ficoba ») ;
   - aide pour remplir en ligne : France services, gratuit (france-services.gouv.fr).
   PFRETROUVER.page({nom, prenom, nee, naiss, deces, F, base}) → le dos, à mettre après le devant · PFRETROUVER.CSS · PFRETROUVER.mail() → une phrase pour le mail. Rien n'est lu ni envoyé. */
(function(){ if(window.PFRETROUVER) return;
 var esc=function(x){ return String(x==null?"":x).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
 /* les codes à scanner : une ligne de carrés par nombre ; l'adresse écrite à côté est celle que le code ouvre */
 var CODES={
  vie:{u:"https://www.agira-vie.fr/assurance-vie",n:29,c:"1fcde67f.10433441.174f6f5d.1747745d.1742f15d.1053ba41.1fd5557f.66900.12d734a0.58a81c9.18deda0e.19b5f736.8cf5bcb.9bb8ba0.18dacccf.16140d4a.5c48aa2.d35d4e9.12435c23.20c4d43.10d333f4.1e5f17.1fc01d52.1059671f.174219f3.175b8e5e.1746989d.10430f92.1fdc1972"},
  comptes:{u:"https://ciclade.caissedesdepots.fr/",n:29,c:"1fdda77f.10598c41.174b135d.1758685d.17424a5d.104d8741.1fd5557f.143f00.16e3bf4b.1e12c3f1.5c48026.a3634f1.4e790c.13ab7a47.1d7797f7.aa45492.5f647ba.733612e.1064e134.182fdb4.c6dfffc.17011f.1fd25b5a.105ef11a.174c39f6.1755b239.17559e25.104c316a.1fd75762"},
  liste:{u:"https://www.service-public.gouv.fr/particuliers/vosdroits/F2233",n:37,c:"1fd2038d7f.1041be3141.1740e8905d.175b510c5d.17592c2f5d.10571b1041.1fd555557f.1b73b100.117d1324f9.6958e521a.4dce67234.14213fa546.1df49991cf.1125f0af98.17c0e82a3c.133a5f42b4.76f0455cc.3a8538b92.8f4590b38.151288d676.10d72bf0ec.f8ffd2fb0.12f624fabc.50db3b1f6.bff7315ee.1ebb865b10.1c8ea2610.5063fa76d.1f4648c7f6.10f0af10.1fdc792950.1047ed651c.175ec655ff.174693916e.17425134c2.1046888656.1fdebac2af"}};
 function code(k){ var q=CODES[k], p=""; q.c.split(".").forEach(function(h,y){ var b=parseInt(h,16).toString(2); while(b.length<q.n) b="0"+b; b.replace(/1+/g,function(m,x){ p+="M"+x+" "+y+"h"+m.length+"v1h-"+m.length+"z"; return m; }); });
  return '<svg class="qr" viewBox="0 0 '+q.n+" "+q.n+'" shape-rendering="crispEdges" role="img" aria-label="Code à scanner : '+esc(q.u)+'"><path d="'+p+'"/></svg>'; }
 var D={contrat:'<path d="M7 3.500h7l4 4V20.500H7z"/><path d="M14 3.500v4h4M10 12h5M10 15.500h5"/>', vie:'<path d="M12 4v-1M3.500 13a8.500 8.500 0 0 1 17 0c-1.400-1.500-3.300-1.500-4.300 0-1.200-1.500-3.100-1.500-4.200 0-1.100-1.500-3-1.500-4.200 0-1-1.500-2.900-1.500-4.300 0z"/><path d="M12 13v5.500a1.900 1.900 0 0 0 3.800 0"/>',
  comptes:'<path d="M3.500 9.500 12 4.500l8.500 5z"/><path d="M6 12.500v5M10 12.500v5M14 12.500v5M18 12.500v5M3.500 20h17"/>', liste:'<path d="M9 6.500h11M9 12h11M9 17.500h11"/><circle cx="5" cy="6.500" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="5" cy="17.500" r="1"/>' };
 var ico=function(k){ return '<i><svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+D[k]+"</svg></i>"; };
 var CSS=".dos .lo{width:54mm!important}.dos .ti{margin:6mm 0 6mm}.dos .ti h1{font-size:27pt;line-height:1.15;margin:2.5mm 0 2mm}"
  +".rc{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm 7mm;border:.35mm solid #000;border-radius:3mm;padding:4mm 6mm 4.5mm}.rc small{display:block;font-size:10.5pt}.rc b{display:block;font-size:14pt;line-height:1.25;overflow-wrap:anywhere}.rc u{display:block;text-decoration:none;border-bottom:.3mm dotted #000;height:6.2mm}.rc>p{grid-column:1/-1;margin:0;font-size:12pt;font-weight:600}"
  +".rs{flex:1 1 auto;display:flex;flex-direction:column;margin-top:3mm}.r{flex:1 1 auto;display:flex;align-items:center;gap:5mm;border-bottom:.2mm solid #999;padding:3.6mm 0}.r .t{flex:1;min-width:0}.r .t>b{display:block;font-size:17pt;font-weight:600;line-height:1.2}.r .w{font-size:14pt;font-weight:700}.r p{margin:.6mm 0 0;font-size:12.5pt;line-height:1.32}.r .qr{flex:none;width:26mm;height:26mm;display:block}"
  +".fi{margin:4mm 0 0;font-size:12.5pt;line-height:1.35}.fi+.fi{margin-top:2.500mm}";
 /* o.nee : le nom de naissance d'une femme mariée ; pas connu, il reste une ligne à remplir au stylo, comme la commune de naissance */
 function page(o){ o=o||{}; var F=!!o.F, e=F?"e":"", C=[];
  var c=function(l,v){ C.push("<div><small>"+l+"</small>"+(v?"<b>"+esc(v)+"</b>":"<u></u>")+"</div>"); };
  if(F){ c("Nom de naissance",o.nee); c("Nom",o.nom); } else c("Nom",o.nom);
  c("Prénom",o.prenom); c("Né"+e+" le",o.naiss); c("À (commune)",""); c("Décédé"+e+" le",o.deces);
  var r=function(k,t,w,p){ return '<div class="r">'+ico(k)+'<div class="t"><b>'+t+"</b>"+(w?'<span class="w">'+w+"</span>":"")+"<p>"+p+"</p></div>"+(CODES[k]?code(k):"")+"</div>"; };
  return '<div class="f dos"><img class="lo" src="'+esc(o.base||"")+'logo-feuille.png" alt="Pompes Funèbres BURKHARD">'
   +'<div class="ti"><small>À garder pour plus tard</small><h1>Retrouver ses contrats<br>et ses comptes</h1><span>Rien ne presse. Ces recherches sont gratuites.</span></div>'
   +'<div class="rc"><p>À recopier</p>'+C.join("")+"</div>"
   +'<div class="rs">'
   +r("contrat","Un contrat obsèques ?","","Un doute\u00a0? <b>Dites-le-nous dès maintenant</b>\u00a0: nous le cherchons pour vous.")
   +r("vie","Une assurance vie ?","agira-vie.fr","Avec l’acte de décès et votre pièce d’identité. Si elle vous est destinée, l’assureur vous écrit sous 1 mois et demi.")
   +r("comptes","Un compte oublié ?","ciclade.fr","Les comptes sans nouvelles depuis 10 ans. La réponse s’affiche tout de suite. À refaire 3 ans après le décès.")
   +r("liste","La liste de ses comptes ?","Par courrier","Copie de l’acte de décès, votre pièce d’identité et la preuve que vous êtes héritier : Centre national de traitement FBFV, BP 31, 77421 Marne-la-Vallée Cedex 02. Ou par votre notaire.")
   +"</div>"
   +'<p class="fi"><b>Toujours gratuit.</b> On vous appelle pour vous faire payer, ou pour votre numéro de compte\u00a0? Raccrochez.</p>'
   +'<p class="fi"><b>Besoin d’aide en ligne ?</b> France services vous aide gratuitement. À Behren\u00a0: 5\u00a0boulevard Charlemagne, 03\u00a087\u00a088\u00a059\u00a058.</p></div>'; }
 /* le mail reste léger (l'agence, 21/12 : « trop chargé ») : une seule phrase, après la feuille */
 function mail(){ var a=function(k,t){ return '<a href="'+CODES[k].u+'" style="color:#0066cc">'+t+"</a>"; };
  return '<p style="margin:16px 0 0"><b>Quand vous serez prêts</b>\u00a0: une assurance vie ou un compte oublié se cherche gratuitement, sur '+a("vie","agira-vie.fr")+" et "+a("comptes","ciclade.fr")+".</p>"; }
 window.PFRETROUVER={page:page,CSS:CSS,mail:mail,CODES:CODES};
})();
