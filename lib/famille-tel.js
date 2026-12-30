/* 28/12/2026 (l'agence : « je viens de noter le numéro de la famille une fois, pourquoi je dois le renoter ? ») :
   le téléphone de la famille, tapé une fois, revient sur toutes les pages. L'Info de dossier et la liste « Dossiers » restent la source ;
   ici, seulement ce qui vient d'être tapé sur CE poste et n'y est pas encore (fiche pas encore enregistrée, Info de dossier en brouillon).
   PFTELFAM.lire(nom) → le numéro ou "" · PFTELFAM.garder(nom,numero) : un numéro complet est gardé, vide = oublié, un numéro en cours de frappe ne change rien.
   Jamais envoyé, jamais dans l'adresse d'une page. 30/12/2026 (avis réglementation) : il quitte le poste dès qu'il est enregistré dans un dossier (la page qui l'enregistre appelle garder(nom,""),
   la lecture de « Dossiers » fait le reste) ; sans dossier, il est effacé 7 jours après la dernière saisie (avant : 20, comme les brouillons), ou tout de suite avec « Effacer ».
   Aucune liste, aucune suggestion d'anciens numéros. Deux dossiers à ce nom : rien n'est gardé, il irait au mauvais.
   30/12/2026 (« un téléphone se tape une seule fois ») : tapé sur une fiche de mission, le numéro est rangé dans la liste « Dossiers » ; l'accueil, « Appels et relances », Suivis et la
   page du défunt ne lisaient que l'Info de dossier et disaient « à chercher dans AVA ». Ce qui suit sert SEULEMENT quand l'Info de dossier n'a pas de numéro :
   PFTELFAM.dossiers({jeton}) : la liste « Dossiers », lue une fois et gardée 5 minutes sur la page (rejet si illisible) · PFTELFAM.recu(lignes,{jeton}) : la page l'a déjà lue.
   PFTELFAM.trouver(nom,lignes) → {n,qui}, null, ou {doute:1} : deux dossiers à ce nom avec deux numéros, on n'en montre aucun (contrôle : controle/famille-tel.js).
   PFTELFAM.de(nom) → la même chose dans la liste lue. Jamais ce qui est seulement sur ce poste : une page le prendrait pour le numéro du dossier.
   PFTELFAM.montrer(nom,numéro) → le numéro à toucher ; sur ce poste seulement : « Le noter dans le dossier » s'il en a un, et « Effacer » ; inconnu : « numéro à chercher dans AVA · Le noter ».
   Trouvé dans AVA, il se note là, une fois, et revient partout : le nom du dossier et le numéro se voient avant d'enregistrer. PFTELFAM.oublier(nom) = « Effacer », avec « Annuler ».
   Noter relit juste avant et n'écrit que dans une case vide (Info de dossier et « Dossiers », jamais un nouveau dossier, jamais un autre) ; « Annuler » la vide. Après : événement « pftel ».
   Ces numéros restent sur les écrans qui les montraient déjà : jamais sur le Planning, les porteurs ou une feuille affichée. */
(function(){ if(window.PFTELFAM) return;
 var J7=7*864e5;
 function cle(n){ return "pfb_tel:"+(window.PFNOM?PFNOM.cle(n):""); }   // la clé commune (lib/nom-cherche.js) ; sans elle, aucun numéro proposé plutôt que celui d'une autre famille
 function complet(t){ var n=String(t||"").replace(/\D/g,"").length; return n>=8&&n<=15; }
 function pris(k){ var x=null; try{ x=JSON.parse(localStorage.getItem(k)||"null"); }catch(e){} return x&&x.n&&Date.now()-x.t<J7?x:null; }
 /* rien à garder ici : un dossier à ce nom a déjà un numéro, ou deux dossiers ont ce nom */
 function range(k){ var n=0; (DOS||[]).forEach(function(f){ if(cle(f.Defunt||f.Title)===k) n+=numeros(f.FamilleTel).length?2:1; }); return n>1; }
 function lire(nom){ var k=cle(nom), x=k==="pfb_tel:"||range(k)?null:pris(k); return x?x.n:""; }
 /* le même numéro ne repart pas pour 7 jours : une fiche se garde à chaque case remplie, pas seulement à celle-ci */
 function garder(nom,t){ var k=cle(nom); t=S(t); if(k==="pfb_tel:") return; try{ if(!t||range(k)) localStorage.removeItem(k); else if(morceaux(t).every(complet)&&(pris(k)||{}).n!==t) localStorage.setItem(k,JSON.stringify({n:t,t:Date.now()})); }catch(e){} }
 function remettre(k,x){ try{ if(x) localStorage.setItem(k,JSON.stringify(x)); else localStorage.removeItem(k); }catch(e){} }   // « Annuler » : comme avant, à la même date
 /* à chaque page ouverte, et à chaque lecture de « Dossiers » : ce qui est passé, ou déjà dans un dossier, est effacé pour de bon */
 function menage(){ try{ var K=[], i, k; for(i=0;i<localStorage.length;i++){ k=localStorage.key(i); if(/^pfb_tel:/.test(k)) K.push(k); } K.forEach(function(k){ if(!pris(k)||range(k)) localStorage.removeItem(k); }); }catch(e){} }
 /* ---------- la liste « Dossiers » ---------- */
 var G="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/", KD="pfb_demo_tel", DEMO=/[?&]demo\b/.test(location.search), O=null, DOS=null, LU=0, EN=null, NOTE={}, OUV={}, OCC=false;
 var S=function(v){ return String(v==null?"":v).trim(); }, ch=function(t){ return S(t).replace(/\D/g,""); }, clef=function(n){ return window.PFNOM?PFNOM.cle(n):""; };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var morceaux=function(t){ return S(t).split(/\s*(?:[\/;,\n]|\bou\b|\bet\b)\s*/).filter(S); };
 var numeros=function(t){ var L=[]; morceaux(t).forEach(function(x){ var n=ch(x).length; if(n>15) L=L.concat(x.match(/0[1-9](?:[ .\u00A0-]?\d\d){4}/g)||[]); else if(n>7) L.push(x); }); return L; };   // deux numéros collés : deux touches
 var touche=function(n){ var m=S(n).replace(/\(0\)/g,"").match(/\+?\d[\d\s.\-()]*\d/); return m?m[0].replace(/[^\d+]/g,""):""; };   // « 06… après 18 h » : seulement le numéro
 /* un vrai numéro : rien que des chiffres, un portable en a dix. Écrit par deux, sans tirets : ils ne sortent que sur les feuilles (lib/tel-papier.js) */
 var bon=function(n){ return complet(n)&&/^\+?[\d\s.\-()]+$/.test(n)&&(!/^0[67]/.test(n)||ch(n).length===10); };
 var net=function(n){ n=S(n).replace(/[\s.\-]+/g," "); return /^0[1-9]\d{8}$/.test(ch(n))?ch(n).replace(/\d\d(?=\d)/g,"$& "):n; };
 var DL="Dossiers/items?$expand=fields($select=Title,Defunt,DateDeces,Famille,FamilleTel)&$top=999", IL="InfoDossier/items?$expand=fields($select=Title,FamilleTel,DossierID)&$top=999";
 async function tout(u,t){ var L=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error("Microsoft "+r.status); var j=await r.json();
   (j.value||[]).forEach(function(x){ L.push(Object.assign({_id:x.id,_cree:x.createdDateTime},x.fields)); }); u=j["@odata.nextLink"]; } return L; }
 function recu(L,o){ DOS=L; LU=Date.now(); if(o) O=o; menage(); return L; }
 function dossiers(o){ if(DEMO) return Promise.resolve(exemples()); if(o&&o.jeton) O=o; if(DOS&&Date.now()-LU<3e5) return Promise.resolve(DOS);
  return EN||(EN=O.jeton(["Sites.Read.All"]).then(function(t){ return tout(G+DL,t); }).then(function(L){ EN=null; return recu(L); },function(e){ EN=null; throw e; })); }
 function trouver(nom,L){ var k=clef(nom), X=k?(L||[]).filter(function(f){ return clef(f.Defunt||f.Title)===k; }):[], f=X[0]; if(!f) return null;
  if(!X.every(function(x){ return ch(x.FamilleTel)===ch(f.FamilleTel); })) return {n:"",qui:"",doute:1}; return numeros(f.FamilleTel).length?{n:S(f.FamilleTel),qui:S(f.Famille)}:null; }
 function de(nom){ var n=NOTE[clef(nom)]; return n?{n:n,qui:""}:trouver(nom,DEMO?exemples():DOS); }

 /* ---------- noter le numéro trouvé dans AVA ---------- */
 async function ecrire(x,v,t){ var r=await fetch(G+x[0]+"/items/"+x[1]._id+"/fields",{method:"PATCH",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({FamilleTel:v})}); if(!r.ok) throw new Error("Microsoft "+r.status); x[1].FamilleTel=v; }
 async function lignes(nom,t){ var k=clef(nom), R=await Promise.all([tout(G+IL,t),tout(G+DL,t)]), I=R[0].filter(function(f){ return clef(f.Title)===k; }), D=R[1].filter(function(f){ return clef(f.Defunt||f.Title)===k; }); recu(R[1]);
  /* DossierID : le dossier de cette Info. Un autre que celui de la liste = deux personnes du même nom */
  if(I.length>1||D.length>1||I[0]&&D[0]&&+I[0].DossierID&&+I[0].DossierID!==+D[0]._id) throw new Error("deux dossiers à ce nom, notez-le dans le bon dossier"); return [["InfoDossier",I[0]],["Dossiers",D[0]]].filter(function(x){ return x[1]; }); }
 async function noter(nom,v){ var k=clef(nom), N=morceaux(v), jt=function(){ return (window.PFTELFAM.jeton||O.jeton)(["Sites.ReadWrite.All"]); }; if(!k||!N.length||!N.every(bon)) throw new Error("vérifiez le numéro"); v=N.map(net).join(" / "); var c=cle(nom), av=pris(c);
  var fini=function(r){ NOTE[k]=r.n; return r; }, vide=function(){ delete NOTE[k]; };
  if(DEMO){ var M=memoire(); M[k]={Defunt:nom,FamilleTel:v}; ranger(M); return fini({n:v,annuler:function(){ delete M[k]; ranger(M); vide(); }}); }
  var A=await lignes(nom,await jt()), deja=A.map(function(x){ return S(x[1].FamilleTel); }).filter(Boolean)[0]; if(deja){ garder(nom,""); return fini({n:deja,deja:1}); }
  if(!A.length){ garder(nom,v); return {n:v,poste:1,annuler:function(){ remettre(c,av); }}; }
  var t=await jt(); for(var i=0;i<A.length;i++) await ecrire(A[i],v,t); garder(nom,"");
  return fini({n:v,annuler:async function(){ var t2=await jt(), B=await lignes(nom,t2); for(var j=0;j<B.length;j++) if(ch(B[j][1].FamilleTel)===ch(v)) await ecrire(B[j],"",t2); vide(); remettre(c,av); }}); }

 /* ---------- à l'écran ---------- */
 /* !important : le panneau de l'urne (#pfus) habille tous ses boutons et toutes ses cases */
 var CSS=".pftV{white-space:normal}.pftV button{white-space:nowrap;font:inherit!important;font-weight:600!important;color:#0062c4!important;background:none!important;border:0!important;padding:10px 6px!important;margin:-10px -6px!important;min-height:44px;cursor:pointer}.pftV a{display:inline!important;color:#0062c4;font-weight:600;text-decoration:none;white-space:nowrap}"
  +".pftV .c{display:flex;gap:8px;margin-top:8px}.pftV .c input{flex:1 1 auto!important;width:auto!important;min-width:0!important;max-width:240px!important;box-sizing:border-box;font-family:inherit;font-size:17px;font-weight:500;line-height:1.2;color:#1d1d1f;background:#fff;border:1.5px solid #d2d2d7;border-radius:12px;padding:0 12px!important;margin:0!important;height:48px;min-height:48px}"
  +".pftV .c button{margin:0!important;padding:0 18px!important;border-radius:12px;background:#e8f1fd!important;font-size:17px!important;min-height:48px}.pftV button:disabled{opacity:.5}.pftV .c+em{display:block;font-style:normal;font-size:15px;font-weight:600;color:#a85200;margin-top:4px;white-space:normal}.pftV .c+em:empty{display:none}";
 if(!document.getElementById("pftCss")){ var st=document.createElement("style"); st.id="pftCss"; st.textContent=CSS; (document.head||document.documentElement).appendChild(st); }
 function liens(t,cl){ var N=numeros(t); return (N.length?N:[S(t)]).map(function(n){ return '<a'+(cl?' class="'+cl+'"':"")+' href="tel:'+esc(touche(n))+'">'+esc(n)+"</a>"; }).join(" · "); }
 function montrer(nom,tel,maj){ if(S(tel)) return liens(tel); var x=de(nom), k=clef(nom), N=(maj?"N":"n")+"uméro ", ici=x?"":lire(nom), dos=window.PFNOM&&PFNOM.beau?PFNOM.beau(S(nom)):S(nom);
  return '<span class="pftV" data-telnom="'+esc(nom)+'"'+(maj?" data-maj":"")+'>'+(x&&x.n?liens(x.n):x?N+"à vérifier dans AVA : deux dossiers à ce nom"
   :OUV[k]==null&&ici?liens(ici)+((DEMO||O)&&(DOS||[]).some(function(f){ return clef(f.Defunt||f.Title)===k; })?' · <button type="button" data-telnote>Le noter dans le dossier</button>':", sur ce poste seulement")+' · <button type="button" data-teloubli>Effacer</button>'
   :!k||!DEMO&&!O?N+"à chercher dans AVA":OUV[k]==null?N+'à chercher dans AVA · <button type="button" data-telnote>Le noter</button>'
   :N+"pour le dossier <b>"+esc(dos)+'</b>\u00A0:<span class="c"><input type="tel" inputmode="tel" autocomplete="off" enterkeyhint="done" maxlength="60" aria-label="Téléphone de la famille, dossier '+esc(dos)+'" value="'+esc(OUV[k])+'"><button type="button" data-telok>Noter</button></span><em role="alert"></em>')+"</span>"; }
 function redire(k,saisir){ [].forEach.call(document.querySelectorAll(".pftV[data-telnom]"),function(x){ if(clef(x.dataset.telnom)!==k) return; var d=document.createElement("div"); d.innerHTML=montrer(x.dataset.telnom,"",x.dataset.maj!=null); x.replaceWith(d.firstChild); });
  if(saisir){ var c=document.querySelector("#pfpt .pftV input,#pfus .pftV input")||document.querySelector(".pftV input"); if(c) c.focus(); } }
 function change(k){ redire(k); try{ document.dispatchEvent(new CustomEvent("pftel")); }catch(e){} }
 var mots=function(e){ var m=S(e&&e.message||e); return window.PFLU?PFLU.dire(e):!m||/^Microsoft \d|fetch|network|load failed|_/i.test(m)?"Microsoft ne répond pas, réessayez":m; };   // jamais un code technique (Appels et Suivis ne chargent pas lib/etat-lecture.js)
 function dire(k,m,f){ if(window.PFPLUS&&f) PFPLUS.annulable(m,async function(){ await f(); change(k); }); else if(window.PFCONFIRME) PFCONFIRME.toast(m); }
 /* « Effacer » : le numéro qui n'est que sur ce poste ; « Annuler » le remet, sans repartir pour 7 jours */
 function oublier(nom){ var c=cle(nom), x=pris(c); garder(nom,""); change(clef(nom)); if(x) dire(clef(nom),"✓ Numéro effacé de ce poste",function(){ remettre(c,x); }); }
 async function valider(x){ var nom=x.dataset.telnom, k=clef(nom), c=x.querySelector("input"), b=x.querySelector("[data-telok]"), er=x.querySelector("em");
  if(OCC||!c) return; OCC=true; b.disabled=c.disabled=true; er.textContent="";
  try{ var r=await noter(nom,c.value); delete OUV[k]; change(k); dire(k,r.deja?"Il était déjà noté dans le dossier":r.poste?"✓ Gardé sur ce poste : ce défunt n'a pas encore de dossier":"✓ Numéro gardé dans le dossier",r.annuler); }
  catch(e){ console.warn("téléphone",e); b.disabled=c.disabled=false; er.textContent="Pas noté : "+mots(e); c.focus(); } OCC=false; }
 /* on cherche le numéro dans AVA, dans un autre onglet : au retour la page se relit et se redessine sous la case ouverte. La case garde ce qui est tapé, et la main. */
 var OEIL=window.MutationObserver?new MutationObserver(function(){ if(!TENU||TENU.isConnected) return; var k=TENU.k; TENU=null; OEIL.disconnect(); if(OUV[k]==null) return; [].some.call(document.querySelectorAll(".pftV input"),function(c){ if(clef(c.closest(".pftV").dataset.telnom)!==k) return false; if(c.value!==OUV[k]) c.value=OUV[k]; c.focus({preventScroll:true}); try{ c.setSelectionRange(c.value.length,c.value.length); }catch(e){} return true; }); }):null, TENU=null;
 document.addEventListener("focusin",function(e){ var x=e.target.closest&&e.target.closest(".pftV"); if(!OEIL) return; if(x&&e.target.tagName==="INPUT"){ TENU=e.target; TENU.k=clef(x.dataset.telnom); OEIL.observe(document.body,{childList:true,subtree:true}); } else { TENU=null; OEIL.disconnect(); } },true);
 /* avant la page : un toucher dans cette case ne ferme ni la boîte de Suivis ni la fenêtre */
 document.addEventListener("click",function(e){ var x=e.target.closest&&e.target.closest(".pftV"); if(!x||e.target.closest("a")) return; e.stopPropagation(); var k=clef(x.dataset.telnom);
  if(e.target.closest("[data-telnote]")){ OUV[k]=lire(x.dataset.telnom); redire(k,true); } else if(e.target.closest("[data-telok]")) valider(x); else if(e.target.closest("[data-teloubli]")) oublier(x.dataset.telnom); },true);
 document.addEventListener("input",function(e){ var x=e.target.closest&&e.target.closest(".pftV"); if(x) OUV[clef(x.dataset.telnom)]=e.target.value; },true);
 document.addEventListener("keydown",function(e){ var x=e.target.closest&&e.target.closest(".pftV"); if(!x||e.target.tagName!=="INPUT"||e.key!=="Enter"&&e.key!=="Escape") return; e.preventDefault(); e.stopImmediatePropagation();
  if(e.key==="Enter") return valider(x); var k=clef(x.dataset.telnom); delete OUV[k]; redire(k); },true);

 /* ---------- exemples (?demo) : gardé le temps de la visite ---------- */
 function memoire(){ try{ return JSON.parse(sessionStorage.getItem(KD)||"{}"); }catch(e){ return {}; } }
 function ranger(M){ try{ sessionStorage.setItem(KD,JSON.stringify(M)); }catch(e){} }
 function exemples(){ var M=memoire(); return [{Defunt:"Jeanne MOREAU",Famille:"Mme Claire MOREAU, fille",FamilleTel:"06 00 00 00 03"},{Defunt:"Rose DÉMO",Famille:"M. Luc DÉMO",FamilleTel:"06 00 00 00 04"}].concat(Object.keys(M).map(function(k){ return M[k]; })); }

 menage();
 window.PFTELFAM={lire:lire,garder:garder,oublier:oublier,complet:complet,numeros:numeros,dossiers:dossiers,recu:recu,trouver:trouver,de:de,noter:noter,montrer:montrer,liens:liens};
})();
