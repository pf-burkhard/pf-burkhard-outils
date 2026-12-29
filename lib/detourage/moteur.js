/* 29/12/2026 (l'agence : « mettre un fond neutre » derrière la photo de l'avis de décès) : le calcul, dans un fil à part pour ne pas figer la page.
   TOUT SE PASSE SUR LE POSTE : ce fichier lit seulement ses trois voisins (ort.wasm.min.js, ort-wasm-simd.wasm, modnet.onnx). La photo ne part nulle part.
   Le visage et les vêtements gardent leurs points d'origine ; seul ce qui est derrière la personne est remplacé, par une couleur unie.
   Sur le bord (cheveux), la part de l'ancien fond est retirée de la couleur : sans cela, un fond sombre laisse un trait noir.
   Reçoit { petit, l, h, grand, L, H, fond:[r,v,b] } (pixels RGBA) → rend { grand, part } ; part = place de la personne dans la photo, de 0 à 1.
   modnet.onnx est la version « demi-précision » (13 Mo) : la version réduite à 6,6 Mo, en ligne quelques heures le 29/12/2026, effaçait des morceaux de visage sur les portraits serrés. Ne pas y revenir.
   Outils libres : MODNet (Apache 2.0), ONNX Runtime Web 1.18.0 (MIT). 1.18 est la dernière version avec un moteur sans mémoire partagée : les suivantes échouent sur certains iPhone. */
"use strict";
importScripts("ort.wasm.min.js");
ort.env.wasm.numThreads=1; ort.env.wasm.proxy=false; ort.env.wasm.wasmPaths=self.location.href.replace(/[^/]*$/,"");
let S=null;
const seance=()=>{ if(!S){ S=ort.InferenceSession.create(self.location.href.replace(/[^/]*$/,"modnet.onnx"),{executionProviders:["wasm"]}); S.catch(()=>{ S=null; }); } return S; };
const borne=v=>v<0?0:v>1?1:v;

/* moyenne autour de chaque point (carré de côté 2r+1), en deux passages */
function flou(a,L,H,r){ const t=new Float32Array(a.length), o=new Float32Array(a.length), n=1/(2*r+1);
  for(let y=0;y<H;y++){ const d=y*L; let s=0; for(let i=-r;i<=r;i++) s+=a[d+Math.min(L-1,Math.max(0,i))]; for(let x=0;x<L;x++){ t[d+x]=s*n; s+=a[d+Math.min(L-1,x+r+1)]-a[d+Math.max(0,x-r)]; } }
  for(let x=0;x<L;x++){ let s=0; for(let i=-r;i<=r;i++) s+=t[Math.min(H-1,Math.max(0,i))*L+x]; for(let y=0;y<H;y++){ o[y*L+x]=s*n; s+=t[Math.min(H-1,y+r+1)*L+x]-t[Math.max(0,y-r)*L+x]; } }
  return o; }
/* le contour, du petit calcul à la taille de la photo */
function agrandir(m,l,h,L,H){ const o=new Float32Array(L*H); for(let y=0;y<H;y++){ const v=Math.max(0,Math.min(h-1,(y+.5)*h/H-.5)), y0=Math.floor(v), y1=Math.min(h-1,y0+1), fy=v-y0;
    for(let x=0;x<L;x++){ const u=Math.max(0,Math.min(l-1,(x+.5)*l/L-.5)), x0=Math.floor(u), x1=Math.min(l-1,x0+1), fx=u-x0; o[y*L+x]=(m[y0*l+x0]*(1-fx)+m[y0*l+x1]*fx)*(1-fy)+(m[y1*l+x0]*(1-fx)+m[y1*l+x1]*fx)*fy; } } return o; }

/* ce qui flotte à côté de la personne (un bout de fauteuil, une lampe) s'en va : on garde le plus grand morceau, et les autres s'ils font au moins un dixième de lui (un couple) */
function seul(m,l,h){ const n=l*h, no=new Int32Array(n), P=new Int32Array(n), T=[0]; for(let i=0;i<n;i++){ if(no[i]||m[i]<.1) continue; const k=T.length; let a=0,b=0; P[b++]=i; no[i]=k;
    while(a<b){ const p=P[a++], x=p%l; if(x&&!no[p-1]&&m[p-1]>=.1){ no[p-1]=k; P[b++]=p-1; } if(x<l-1&&!no[p+1]&&m[p+1]>=.1){ no[p+1]=k; P[b++]=p+1; } if(p>=l&&!no[p-l]&&m[p-l]>=.1){ no[p-l]=k; P[b++]=p-l; } if(p<n-l&&!no[p+l]&&m[p+l]>=.1){ no[p+l]=k; P[b++]=p+l; } } T.push(b); }
  const mini=Math.max(...T)/10; for(let i=0;i<n;i++) if(no[i]&&T[no[i]]<mini) m[i]=0; return m; }

async function calcul(q){ const s=await seance(), n=q.l*q.h, E=new Float32Array(3*n);
  for(let i=0;i<n;i++) for(let c=0;c<3;c++) E[c*n+i]=q.petit[i*4+c]/127.5-1;
  const r=await s.run({[s.inputNames[0]]:new ort.Tensor("float32",E,[1,3,q.h,q.l])}), m=r[s.outputNames[0]].data, net=new Float32Array(n); let part=0;
  for(let i=0;i<n;i++) net[i]=borne((m[i]-.04)/.92);   /* un voile presque invisible du fond disparaît, un visage presque plein devient plein */
  seul(net,q.l,q.h); for(let i=0;i<n;i++) part+=net[i];
  const N=q.L*q.H, A=agrandir(net,q.l,q.h,q.L,q.H), P=q.grand, ray=Math.max(4,Math.round(Math.max(q.L,q.H)/110)), dA=flou(A,q.L,q.H,ray);
  for(let c=0;c<3;c++){ const av=new Float32Array(N), ar=new Float32Array(N); for(let i=0;i<N;i++){ const v=P[i*4+c]; av[i]=v*A[i]; ar[i]=v*(1-A[i]); }
    const fa=flou(av,q.L,q.H,ray), fr=flou(ar,q.L,q.H,ray);
    for(let i=0;i<N;i++){ const a=A[i]; if(a>=.995) continue; if(a<=.005){ P[i*4+c]=q.fond[c]; continue; }
      const devant=fa[i]/(dA[i]+1e-4), derriere=fr[i]/(1-dA[i]+1e-4), f=devant+a*(P[i*4+c]-a*devant-(1-a)*derriere); P[i*4+c]=Math.max(0,Math.min(255,f))*a+q.fond[c]*(1-a); } }
  return {grand:P,part:part/n}; }

self.onmessage=async e=>{ try{ if(e.data.chauffer){ await seance(); return self.postMessage({n:e.data.n}); } const r=await calcul(e.data); self.postMessage({n:e.data.n,grand:r.grand,part:r.part},[r.grand.buffer]); }catch(x){ self.postMessage({n:e.data.n,erreur:String(x&&x.message||x)}); } };
