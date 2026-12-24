/* 24/12/2026 (carte « Oui, les deux » de l'agence) : le guide « Après les obsèques » à toucher, en plus du livret joint au mail.
   Une page pour la FAMILLE : sans connexion, sans lib/ (rien de l'équipe ici). Ses réponses restent sur son téléphone (localStorage),
   les mots de ses lettres s'effacent à la fermeture (sessionStorage) : l'agence ne reçoit rien, aucun envoi, aucune mesure d'audience.
   24/12, avis de PF - Réglementation (loi du 31/12/1971 art. 54 et 66-1 ; CGCT L. 2223-33 ; loi du 06/01/1978 art. 82) :
   les 6 réponses trient des démarches et calculent une date, elles n'écrivent RIEN dans une lettre (même modèle pour tous) ; jamais « vous avez droit à » ;
   logo une seule fois, aucune offre ; rien chargé d'un autre site ; « Effacer mes réponses » ; les phrases de LOI se gardent mot pour mot.
   Les textes et les chiffres : etapes.js. Ils sont repris du livret : corriger l'un, c'est corriger l'autre. */
{
const T=document.getElementById('tel'),CLE='pfguide_apres',VIDE=()=>({ou:'accueil',q:0,r:{vie:[],plus:[],toit:[],aussi:[]},fait:[],non:[],tout:false,ouv:['debut']});
const lis=()=>{try{const x=JSON.parse(localStorage.getItem(CLE));return x&&x.r?{...VIDE(),...x}:VIDE()}catch{return VIDE()}};
let S=lis(),feuille=null,mots={};
try{mots=JSON.parse(sessionStorage.getItem(CLE))||{}}catch{}
const LOI={avant:"Vos réponses servent seulement à afficher les démarches qui peuvent vous concerner. Elles restent sur ce téléphone : l'agence ne les reçoit pas. Vous pouvez les effacer à tout moment avec le bouton « Effacer mes réponses ». Si vous partagez ce téléphone, pensez à les effacer.",
 liste:"Voici les démarches qui peuvent vous concerner. Cette liste est une information générale et peut être incomplète.",
 lettre:"Modèle général, identique pour tous. Relisez-le, complétez-le et envoyez-le vous-même. Il ne remplace pas l'avis d'un notaire, d'un avocat ou de l'organisme concerné.",
 montant:"Montants et délais donnés à titre indicatif, vérifiés le 23 décembre 2026 sur les sites officiels (service-public.gouv.fr, impots.gouv.fr, ameli.fr et ceux des organismes cités). Ils peuvent changer et dépendent de votre situation. Seul l'organisme concerné peut confirmer vos droits.",
 ip:"Le site est hébergé par GitHub, qui garde l'adresse internet (IP) des visiteurs pour la sécurité."};
const garde=()=>{try{localStorage.setItem(CLE,JSON.stringify(S))}catch{}};
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${DESSINS[n]}</svg>`;

/* Les dates : comptées depuis le décès, en heure locale. */
const jour=t=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(t||'');return m?new Date(+m[1],m[2]-1,+m[3]):null};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const aujourdhui=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
function limite(e){const d=jour(S.r.date);if(!d||!e.d||e.de)return null;if(e.d.j)return new Date(d.getFullYear(),d.getMonth(),d.getDate()+e.d.j);
 const f=new Date(d.getFullYear(),d.getMonth()+e.d.m+1,0).getDate();return new Date(d.getFullYear(),d.getMonth()+e.d.m,Math.min(d.getDate(),f))}
const long=d=>d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}).replace(/^1 /,'1er ');
function delai(e){if(!e.d)return'';const l=limite(e);if(l)return l<aujourdhui()?`La date du ${long(l)} est passée, renseignez-vous`:`Avant le ${long(l)}`;return`Dans les ${e.d.j?e.d.j+' jours':e.d.m===1?'30 jours':e.d.m===24?'2 ans':e.d.m+' mois'}${e.de?' après la '+e.de:''}`}

const miennes=()=>ETAPES.filter(e=>(!e.si||e.si(S.r))&&!S.non.includes(e.id));
const reste=()=>miennes().filter(e=>!S.fait.includes(e.id));
const rang=e=>PERIODES.findIndex(p=>p[0]===e.q);
const prochaine=()=>reste().sort((x,y)=>rang(x)-rang(y))[0];

/* La branche du livret : une feuille se colore à chaque démarche faite. */
function branche(n,k,h=120){n=Math.max(6,n);const w=360,p=t=>[14+t*(w-28),h/2-h*.16*Math.sin(t*3.3-.35)];let s='M'+Array.from({length:41},(_,i)=>p(i/40).map(v=>v.toFixed(1)).join(' ')).join('L'),L='';
 for(let i=0;i<n;i++){const t=(Math.floor(i/2)+1)/(Math.ceil(n/2)+.5),[x,y]=p(t),[x2,y2]=p(t+.01),b=Math.atan2(y2-y,x2-x)+(i%2?.85:-.75),l=h*.37*(1-.6*Math.abs(t-.45))*Math.min(1,9/Math.ceil(n/2)+.25),P=(u,v)=>`${(x+u*Math.cos(b)-v*Math.sin(b)).toFixed(1)} ${(y+u*Math.sin(b)+v*Math.cos(b)).toFixed(1)}`;
  L+=`<path class="f${i<k?' on':''}" d="M${P(0,0)}Q${P(l*.45,l*.24)} ${P(l,0)}Q${P(l*.45,-l*.24)} ${P(0,0)}Z"/>`}
 return`<svg class="branche" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${s}"/>${L}</svg>`}

const VUES={
 accueil:()=>`<div class="vue acc"><img class="logo" src="logo.png" alt="Pompes Funèbres BURKHARD">${branche(16,0,150)}<h2>Après<br>les obsèques</h2><p>Six questions, puis les démarches qui peuvent vous concerner.</p><button type="button" class="plein" data-a="debut">Commencer</button><button type="button" class="lien" data-a="toutlire">Tout lire sans répondre</button><p class="garde">${LOI.avant}</p></div>`,
 question(){const Q=QUESTIONS[S.q],v=S.r[Q.id],date=Q.id==='date';return`<div class="vue q"><button type="button" class="retour" data-a="retour" aria-label="Revenir"><svg class="i" style="stroke:currentColor" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="avance"><i style="width:${(S.q+1)/QUESTIONS.length*100}%"></i></div><h2>${Q.t}</h2>${Q.s?`<p class="s">${Q.s}</p>`:''}${date?`<label for="ledate">Date</label><input type="date" id="ledate" max="${iso(aujourdhui())}" value="${esc(v)}">`:`<div class="choix">${Q.r.map(([k,t])=>`<button type="button" data-c="${k}" aria-pressed="${Q.un?v===k:v.includes(k)}">${t}</button>`).join('')}</div>`}${Q.un?'':`<div class="bas"><button type="button" class="plein" data-a="suite">${date?(v?'Voir mes démarches':'Passer'):v.length?'Continuer':'Rien de tout cela'}</button></div>`}</div>`},
 liste(){const M=miennes(),F=M.filter(e=>S.fait.includes(e.id)).length,p=prochaine(),L=S.tout?ETAPES:M;
  return`<div class="vue liste"><div class="tete"><button type="button" data-a="reponses">Mes réponses</button><button type="button" data-a="efface">Effacer mes réponses</button></div>${branche(M.length,F,92)}<h2>${!p?'Tout est fait':F?`${F} sur ${M.length}, une à la fois`:'Une chose à la fois'}</h2><p class="gris">${p?LOI.liste:'Prenez soin de vous.'}</p>${p?`<div class="une"><small>${delai(p)||'Pour commencer'}</small><h3>${p.t}</h3><button type="button" class="plein" data-e="${p.id}">Voir comment faire</button></div>`:''}
  <div class="tri"><button type="button" data-a="miennes" aria-pressed="${!S.tout}">Pour vous</button><button type="button" data-a="toutes" aria-pressed="${S.tout}">Tout le guide</button></div>
  ${PERIODES.map(([k,t])=>{const X=L.filter(e=>e.q===k);return X.length?`<details data-p="${k}"${S.ouv.includes(k)?' open':''}><summary>${t}<span>${X.length}</span></summary>${X.map(ligne).join('')}</details>`:''}).join('')}
  <div class="nums"><p><b>Un appel inattendu ?</b> Jamais de code ni de virement au téléphone. Raccrochez.</p><p><b>Parler de votre deuil</b> : Empreintes, <a href="tel:0142380808">01 42 38 08 08</a></p><p><b>Trop lourd ?</b> <a href="tel:3114">3114</a>, jour et nuit, gratuit.</p></div>
  <p class="petit">${LOI.montant}</p><p class="petit">${LOI.ip}</p></div>`}
};
const coche='<i class="c"><svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></i>';
function ligne(e){const f=S.fait.includes(e.id);return`<button type="button" class="li${f?' fait':''}" data-e="${e.id}">${f?coche:ic(e.ic)}<span>${e.t}${!f&&e.d?`<small>${delai(e)}</small>`:''}</span></button>`}

/* La feuille d'une démarche, puis sa lettre */
function fiche(e){const f=S.fait.includes(e.id),mienne=miennes().includes(e);return`<div class="haut">${ic(e.ic)}<button type="button" class="x" data-a="ferme">Fermer</button></div><h2>${e.t}</h2>${e.d?`<p class="delai">${delai(e)}</p>`:''}<div class="t">${e.x(S.r).filter(Boolean).map(p=>`<p>${p}</p>`).join('')}</div>${(e.n||[]).map(([t,n])=>`<div class="num"><span>${t}</span><a href="tel:${n.replace(/ /g,'')}">${n}</a></div>`).join('')}${e.w?`<div class="num"><span>Site officiel</span><a href="https://www.${e.w}" target="_blank" rel="noopener">${e.w}</a></div>`:''}${e.d||/\d/.test(e.x(S.r).join(''))?`<p class="petit">${LOI.montant}</p>`:''}${e.l?`<button type="button" class="plein clair" data-a="lettre">Voir un modèle de lettre</button>`:''}<button type="button" class="plein" data-a="${f?'refaire':'fait'}">${f?'Remettre à faire':'C’est fait'}</button>${!f&&mienne?'<button type="button" class="lien" data-a="non">Pas pour moi</button>':''}`}
const CH=[['nom','Nom et prénom du défunt'],['ref','Numéro de contrat ou de dossier'],['jour','Date du décès'],['moi','Votre nom et votre adresse']];
function texte(k){const L=LETTRES[k];return`Madame, Monsieur,\n\nJe vous informe du décès de ${mots.nom||'…'}, survenu le ${mots.jour||'…'}.\n\n${L[1]}${L[2]&&mots.ref?`\nRéférence : ${mots.ref}.`:''}\n\n${k==='aide'?'':'Vous trouverez avec cette lettre une copie de l’acte de décès.\n\n'}Je vous prie d’agréer, Madame, Monsieur, mes salutations distinguées.\n\n${mots.moi||'…'}`}
function lettre(e){const L=LETTRES[e.l];return`<div class="haut">${ic('plume')}<button type="button" class="x" data-a="fiche">Retour</button></div><h2>${L[0]}</h2>${CH.filter(c=>c[0]!=='ref'||L[2]).map(([k,t])=>`<label for="m-${k}">${t}</label><input id="m-${k}" data-m="${k}" autocomplete="off" value="${esc(mots[k])}">`).join('')}<div class="papier" id="papier">${esc(texte(e.l))}</div><button type="button" class="plein" data-a="copie">Copier la lettre</button><p class="petit" style="margin-top:12px">${LOI.lettre}</p><p class="petit" style="margin-top:8px">Ces mots restent sur ce téléphone et s’effacent quand vous fermez la page. Pour un contrat important, préférez la lettre recommandée.</p>`}
function ouvre(html){let v=T.querySelector('.voile');if(!v){v=document.createElement('div');v.className='voile';v.innerHTML='<div class="feuille" role="dialog" aria-modal="true"></div>';T.append(v)}v.firstChild.innerHTML=html;v.firstChild.scrollTop=0;v.querySelector('.x').focus({preventScroll:true})}
function ferme(){T.querySelector('.voile')?.remove();const id=feuille?.id;feuille=null;T.querySelector(`[data-e="${id}"]`)?.focus({preventScroll:true})}
let tempo;function dit(t,annule){T.querySelector('.dit')?.remove();const d=document.createElement('div');d.className='dit';d.setAttribute('role','status');d.innerHTML=`<span>${t}</span>`;if(annule){const b=document.createElement('button');b.type='button';b.textContent='Annuler';b.onclick=()=>{annule();garde();d.remove();dessine(1)};d.append(b)}T.append(d);clearTimeout(tempo);tempo=setTimeout(()=>d.remove(),annule?8000:3000)}

function dessine(memeEndroit){const y=memeEndroit?T.querySelector('.vue')?.scrollTop:0,d=T.querySelector('.dit');T.innerHTML=VUES[S.ou]();if(d&&memeEndroit)T.append(d);T.querySelector('.vue').scrollTop=y||0;
 T.querySelectorAll('details').forEach(x=>x.addEventListener('toggle',()=>{const k=x.dataset.p;S.ouv=S.ouv.filter(o=>o!==k);if(x.open)S.ouv.push(k);garde()}))}
const va=(ou,q)=>{S.ou=ou;if(q!=null)S.q=q;garde();dessine()};
const ote=(l,x)=>{const i=l.indexOf(x);if(i>=0)l.splice(i,1)};
const suite=()=>S.q+1<QUESTIONS.length?va('question',S.q+1):va('liste');
const ACTES={
 debut:()=>va('question',0),toutlire(){S.tout=true;S.ouv=PERIODES.map(p=>p[0]);va('liste')},
 retour:()=>S.q?va('question',S.q-1):va('accueil'),suite,
 reponses(){S.tout=false;va('question',0)},
 efface(){const avant=S,ecrits=mots;S=VIDE();mots={};try{localStorage.removeItem(CLE);sessionStorage.removeItem(CLE)}catch{}dessine();dit('Réponses effacées',()=>{S=avant;mots=ecrits;try{sessionStorage.setItem(CLE,JSON.stringify(mots))}catch{}})},
 miennes(){S.tout=false;garde();dessine(1)},toutes(){S.tout=true;garde();dessine(1)},
 ferme,fiche:()=>ouvre(fiche(feuille)),lettre:()=>ouvre(lettre(feuille)),
 fait(){const e=feuille;S.fait.push(e.id);garde();ferme();dessine(1);dit('C’est noté',()=>ote(S.fait,e.id))},
 refaire(){ote(S.fait,feuille.id);garde();ferme();dessine(1)},
 non(){const e=feuille;S.non.push(e.id);garde();ferme();dessine(1);dit('Retiré de votre liste',()=>ote(S.non,e.id))},
 copie(){const t=texte(feuille.l);(navigator.clipboard?.writeText(t)??Promise.reject()).then(()=>dit('Lettre copiée'),()=>{const r=document.createRange();r.selectNodeContents(document.getElementById('papier'));const s=getSelection();s.removeAllRanges();s.addRange(r);dit('Le texte est sélectionné : copiez-le')})}
};
T.addEventListener('click',ev=>{if(ev.detail>1&&!ev.target.closest('a,input'))return ev.preventDefault(); /* double toucher : le deuxième tombait sur l'écran suivant */
 if(ev.target.classList.contains('voile'))return ferme();const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.a)return ACTES[b.dataset.a]();
 if(b.dataset.e){feuille=ETAPES.find(e=>e.id===b.dataset.e);return ouvre(fiche(feuille))}
 if(b.dataset.c){const Q=QUESTIONS[S.q],k=b.dataset.c;if(Q.un){S.r[Q.id]=k;garde();return suite()}const l=S.r[Q.id];l.includes(k)?ote(l,k):l.push(k);garde();dessine(1)}});
T.addEventListener('input',ev=>{const m=ev.target.dataset.m;if(m){mots[m]=ev.target.value;try{sessionStorage.setItem(CLE,JSON.stringify(mots))}catch{}document.getElementById('papier').textContent=texte(feuille.l)}
 else if(ev.target.id==='ledate'){const v=ev.target.value,d=jour(v);S.r.date=d&&d<=aujourdhui()&&d.getFullYear()>2000?v:'';garde();T.querySelector('[data-a=suite]').textContent=S.r.date?'Voir mes démarches':'Passer'}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&feuille)ferme()});

dessine();
}
