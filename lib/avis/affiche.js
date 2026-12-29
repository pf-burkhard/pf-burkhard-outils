/* L'avis de décès de l'agence, le même partout : vitrine, chambre funéraire, Facebook, site.
   Base : le modèle Word de l'appli (makeDocx), mesuré en points sur une page A4 de 595,3 x 841,9. Mots, cadre, feuillages, police, couleurs et tailles n'ont pas changé.
   Choix de l'agence (24/12/2026) :
     - garder la ligne de l'affiche d'origine, et la même affiche partout ;
     - les localités, entre « AVIS DE DÉCÈS » et le nom ;
     - sur le papier seulement, le QR code « 4D » : un médaillon posé sur le bas du cadre, un brin du feuillage au centre du QR code ;
     - sans photo : la colombe si la cérémonie religieuse est à l'église, sinon l'arbre de vie.
     - le logo et les deux agences sur toutes les versions, où que la feuille soit posée (28/12/2026 : jamais d'avis sans la signature).

   await AFFICHE.prete()                                          une fois, charge la police
   AFFICHE.affiche({ A, d, photo, hommageUrl })                   texte SVG, page A4
     A : avis(d), les lignes de l'appli, sans aucun changement    photo : adresse de l'image (data: ou blob:), "" sans photo
     hommageUrl : adresse de l'espace hommage ; vide = pas de QR code (Facebook, site)
   await AFFICHE.jpg(svg, 1240)   l'image, pour le mail et le site       await AFFICHE.pdf(svg)   la page A4 à imprimer
   await AFFICHE.toile(svg, 1240) la même image, en canvas               AFFICHE.lignes({ … })     où est chaque ligne, pour la corriger au clic
   await AFFICHE.facebook(svg)    la même, aux dimensions de Facebook    AFFICHE.complet(svg)      le SVG avec sa police
   À charger avant : qrcode-generator, localites.js, matiere.js */
const AFFICHE = (() => {
  const W = 595.3, H = 841.9, CX = 297.65, LARG = 445;
  const BLEU = "#243B4A", BRUN = "#302820", NOIR = "#1b1b1b", BRONZE = "#8A6A34", TAUPE = "#7A6A5A"; /* TAUPE : les communes (l'agence, 29/12/2026) */
  const POLICE = '"Affiche PFB","Times New Roman","Liberation Serif",Tinos,serif';
  const f = v => +(+v).toFixed(2);
  const net = s => String(s ?? "").replace(/'/g, "’");
  const ech = s => net(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  let ctx;
  const mesure = (s, z, gras = 1, espace = 0) => {
    ctx ||= document.createElement("canvas").getContext("2d");
    ctx.fontKerning = "none";
    ctx.font = `${gras ? "bold " : ""}100px ${POLICE}`;
    return ctx.measureText(net(s)).width * z / 100 + espace * net(s).length;
  };
  const txt = (y, s, z, o = {}) => `<text x="${f(o.x ?? CX)}" y="${f(y)}" font-size="${f(z)}" font-weight="${o.maigre ? 400 : 700}" text-anchor="middle" fill="${o.c || BLEU}"${o.l ? ` letter-spacing="${o.l}"` : ""}>${ech(s)}</text>`;
  /* comme avisTaille() dans l'appli : une ligne trop large est réduite pour tenir entre les feuillages */
  const taille = (L, z, gras) => {
    const l = Math.max(...L.map(s => mesure(s, z, gras)));
    return l <= LARG ? z : Math.max(8, Math.floor(2 * z * LARG / l) / 2);
  };

  /* ---- Localités : une ligne si elle tient, sinon deux. Rien d'autre ne bouge.
     29/12/2026 (l'agence : « le monter… que ça fasse plus aéré ») : le titre 8 mm plus haut, les localités à mi-chemin entre le titre et le nom. ---- */
  function localites(L) {
    if (!L.length) return "";
    const T = L.map(x => x.toLocaleUpperCase("fr-FR")), o = { c: TAUPE, l: 1 }, large = (s, z) => mesure(s, z, 1, 1), tout = T.join(" · ");
    if (large(tout, 12) <= LARG || T.length < 2) return txt(94, tout, Math.min(14, 14 * LARG / large(tout, 14)), o);
    let mieux = null;
    for (let i = 1; i < T.length; i++) {
      const p = [T.slice(0, i).join(" · "), T.slice(i).join(" · ")], w = Math.max(...p.map(s => large(s, 10.5)));
      if (!mieux || w < mieux.w) mieux = { w, p };
    }
    const z = Math.min(10.5, 10.5 * LARG / mieux.w);
    return txt(87, mieux.p[0], z, o) + txt(101, mieux.p[1], z, o);
  }

  /* ---- Sans photo : la même règle que l'espace hommage (espace-hommage/motif/publie/regle.js). Le lieu doit COMMENCER par « église ». ---- */
  const simple = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'").toLowerCase().trim();
  const EGLISE = /^(?:(?:en|a|dans|au|aux)\s+)?(?:(?:l'|la|le)\s*)?(?:eglise|basilique|cathedrale|collegiale|abbatiale)\b/;
  const aLEglise = d => d.ceremType === "rel" && EGLISE.test(simple(d.cerLieu));
  const image = (d, photo) => photo ? `<image href="${ech(photo)}" x="228.1" y="211.8" width="139.2" height="217.7" preserveAspectRatio="xMidYMid slice"/>`
    /* photo annoncée, pas encore déposée : une case vide à l'écran, jamais la colombe */
    : d.photo === "1" ? `<rect x="228.1" y="211.8" width="139.2" height="217.7" fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="5 4"/>` + txt(324, "photo à déposer", 12, { maigre: 1, c: "#6b7280" })
    : `<image href="${aLEglise(d) ? COLOMBE : ARBRE}" x="188.8" y="211.8" width="217.7" height="217.7"/>`;

  /* ---- QR code « Le brin » : points ronds, repères arrondis, un brin du feuillage au centre ----
     Le brin cache quelques carrés : d'où le niveau Q, qui supporte qu'un quart du dessin manque.
     L'adresse courte du site (/h/code) part en majuscules : moins de carrés, donc plus facile à lire. 47 signes au plus pour rester à 29 carrés de côté.
     Toute autre adresse part telle quelle, car ses minuscules comptent. */
  const COURTE = /^https:\/\/[a-z0-9.-]+(\/h\/[a-z0-9]+)?\/?$/i;
  const VIDE = 4.3; /* rayon laissé au brin, en carrés */
  function feuille(x, y, angle, L, trait) {
    const c = Math.cos(angle), s = Math.sin(angle), p = (u, v) => `${f(x + (u * c - v * s) * L)} ${f(y + (u * s + v * c) * L)}`;
    return `<path d="M${p(0, 0)}C${p(.16, -.3)} ${p(.6, -.34)} ${p(1, 0)}C${p(.68, .2)} ${p(.28, .24)} ${p(0, 0)}Z" fill="#fff" stroke-width="${trait}"/><path d="M${p(.12, -.01)}Q${p(.4, -.07)} ${p(.72, -.03)}" stroke-width="${f(trait * .6)}"/>`;
  }
  const brin = (cx, cy) => `<g fill="none" stroke="${BRONZE}" stroke-linejoin="round" stroke-linecap="round"><path d="M${f(cx - .5)} ${f(cy + 4)}C${f(cx + .5)} ${f(cy + 2)} ${f(cx + .1)} ${f(cy + .4)} ${f(cx + .1)} ${f(cy - 1.6)}" stroke-width=".4"/>`
    + [[.1, -1.4, -1.45, 2.9], [.15, .3, -.62, 3.1], [.12, .5, -2.45, 3.1], [.1, 2.3, -.5, 2.7], [.05, 2.4, -2.6, 2.7]].map(([x, y, a, L]) => feuille(cx + x, cy + y, a, L, .36)).join("") + "</g>";
  function qr(x, y, cote, adresse) {
    const q = qrcode(0, "Q");
    const court = COURTE.test(adresse);
    q.addData(court ? adresse.toUpperCase() : adresse, court ? "Alphanumeric" : "Byte");
    q.make();
    const n = q.getModuleCount(), milieu = (n - 1) / 2, r = .53;
    const repere = (i, j) => (i < 7 && (j < 7 || j >= n - 7)) || (i >= n - 7 && j < 7);
    let points = "";
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (!q.isDark(i, j) || repere(i, j) || Math.hypot(i - milieu, j - milieu) < VIDE) continue;
      points += `M${f(j + .5 - r)} ${i + .5}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0z`;
    }
    const reperes = [[0, 0], [n - 7, 0], [0, n - 7]].map(([a, b]) => `<rect x="${a + .5}" y="${b + .5}" width="6" height="6" rx="1.7" fill="none" stroke="${BLEU}" stroke-width="1"/><rect x="${a + 2}" y="${b + 2}" width="3" height="3" rx=".9" fill="${BLEU}"/>`).join("");
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${(cote / n).toFixed(5)})"><path d="${points}" fill="${BLEU}"/>${reperes}${brin(n / 2, n / 2 + .1)}</g>`;
  }

  /* ---- Bas de l'affiche ---- */
  const logo = (x, y, w) => `<image href="${LOGO}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w / 3)}"/>`;
  /* sans QR code : celui d'aujourd'hui, avec les adresses */
  function basOrigine() {
    const adresse = (x, L) => L.map((s, i) => txt(779.55 + 12 * i, s, 10, { x, c: BRUN })).join("");
    return logo(211.2, 759.1, 172.9) + adresse(112.07, ["BEHREN-LÈS-FORBACH", "15 rue d'Etzling · 57460", "03 87 87 00 21"]) + adresse(483.38, ["FORBACH", "35 rue Sainte-Croix · 57600", "03 87 88 29 64"]);
  }
  /* avec QR code : le médaillon, dont le bas s'arrête au niveau du cadre (6,7 mm du bord de la feuille, à l'abri de la marge des imprimantes) */
  function medaillon(url) {
    const y = 770.4, r = 51.6, cote = 57, arc = 43.7, agence = (y, nom, tel) => txt(y, nom, 11.5, { x: 483, c: BRUN }) + txt(y + 13, tel, 11.5, { x: 483, c: BRUN, maigre: 1 });
    return `<circle cx="${CX}" cy="${y}" r="${r}" fill="#fff" stroke="${NOIR}" stroke-width="1.7"/><path id="tour" d="M${f(CX - arc)} ${y}a${arc} ${arc} 0 0 1 ${2 * arc} 0" fill="none"/><text font-size="8.6" font-weight="700" fill="${BRUN}" letter-spacing=".6" text-anchor="middle"><textPath href="#tour" startOffset="50%">UN MOT POUR SA FAMILLE</textPath></text>`
      + qr(CX - cote / 2, y - cote / 2 + 3, cote, url) + logo(50, 748, 168) + agence(767, "Behren", "03 87 87 00 21") + agence(796, "Forbach", "03 87 88 29 64");
  }

  /* ---- Mise en page : où va chaque ligne ---- */
  function place({ A, hommageUrl = "" }) {
    const blocs = [];
    const met = (k, y, s, z, pas, o = {}) => {
      const L = String(s || "").split("\n").map(t => t.trim()).filter(Boolean);
      if (!L.length) return;
      blocs.push({ k, y, L, z: taille(L, z, !o.maigre), pas, o });
      return blocs.at(-1);
    };
    /* une ligne écrite sur deux lignes à la main : la suite descend d'autant */
    const pousse = b => b && b.L.length > 1 ? (b.L.length - 1) * b.pas : 0;

    /* le haut */
    const sous = A.sous || [];
    let p = pousse(met("nom", 145.2, A.nom, 28, 32));
    p += pousse(met("sous1", 173.2 + p, sous[0], 17, 19));
    met("sous2", (sous[0] ? 200.25 : 173.2) + p, sous[1], 15, 18);

    /* le bas */
    const haut = blocs.length, cer = A.cer || [];
    let q = pousse(met("deces", 494.1, A.deces, 15.5, 20, { maigre: 1 }));
    q += pousse(met("cer1", 549.55 + q, cer[0], 16.5, 22));
    q += pousse(met("cer2", 583.55 + q, cer[1], 16.5, 22));
    q += pousse(met("cer3", 605.55 + q, cer[2], 16.5, 22));
    q += pousse(met("suite", 639.45 + q, A.suite, 15, 21));
    let repose = A.repose || "";
    if (repose.split("\n").some(s => mesure(s, 11) > LARG)) repose = repose.replace(/ (?=repose )/, "\n");
    const lieu = met("repose", 699 + q, repose, 14, 21);

    /* la place du QR code : le bas remonte juste de ce qu'il faut, d'abord dans les deux grands blancs, puis d'un seul bloc */
    const B = blocs.slice(haut), limite = hommageUrl ? 704 : 752;
    let trop = Math.max(0, ...B.map(b => b.y + (b.L.length - 1) * b.pas - limite));
    if (trop && lieu) { const a = Math.min(trop, trop > 40 ? 22 : 14); lieu.y -= a; trop -= a; }
    if (trop > 34) { B.slice(1).forEach(b => { b.y -= 9; }); trop -= 9; }
    B.forEach(b => { b.y -= trop; });
    return blocs;
  }

  function affiche({ A, d = {}, photo = "", hommageUrl = "" }) {
    const lignes = place({ A, hommageUrl }).map(b => b.L.map((s, i) => txt(b.y + i * b.pas, s, b.z, b.o)).join("")).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${POLICE.replace(/"/g, "'")}" style="font-kerning:none"><rect width="${W}" height="${H}" fill="#fff"/><image href="${CADRE}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none"/>`
      + image(d, photo) + txt(55, "AVIS DE DÉCÈS", 23, { c: BRUN, l: 3.75 }) + localites(localitesDe(d)) + lignes + (hommageUrl ? medaillon(hommageUrl) : basOrigine()) + "</svg>";
  }
  /* Pour corriger une ligne en cliquant dessus : la même liste que LAY dans l'appli, en points d'une image de 1 240 x 1 754. */
  const lignes = o => place(o).map(b => ({ k: b.k, y: b.y * 1240 / W, s: b.z * 1240 / W, w: b.o.maigre ? "normal" : "bold", t: b.L.join("\n"), pas: b.pas / b.z }));

  /* ---- Sorties ---- */
  const prete = () => Promise.all(POLICES.map(async ([poids, src]) => document.fonts.add(await new FontFace("Affiche PFB", `url(${src})`, { weight: poids }).load())));
  const complet = svg => svg.replace(/(<svg[^>]*>)/, (_, a) => a + `<style>${POLICES.map(([poids, src]) => `@font-face{font-family:"Affiche PFB";font-weight:${poids};src:url(${src})}`).join("")}</style>`);
  const feuilleBlanche = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); return [c, x]; };
  const enJpg = (c, q) => new Promise(o => c.toBlob(o, "image/jpeg", q));
  const charge = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
  /* Les images sont posées une par une, puis le texte et le QR code par-dessus : Safari oublie parfois, au premier essai, les images rangées dans un SVG. */
  async function toile(svg, large = 1240) {
    const [c, x] = feuilleBlanche(large, Math.round(large * H / W)), kx = c.width / W, ky = c.height / H;
    const page = new DOMParser().parseFromString(svg, "image/svg+xml"), images = [...page.querySelectorAll("image")];
    for (const e of images) {
      const i = await charge(e.getAttribute("href")), [X, Y, w, h] = ["x", "y", "width", "height"].map(n => +e.getAttribute(n)), cadrage = e.getAttribute("preserveAspectRatio") || "";
      const m = (/slice/.test(cadrage) ? Math.max : Math.min)(w / i.naturalWidth, h / i.naturalHeight), [l, t] = cadrage === "none" ? [w, h] : [i.naturalWidth * m, i.naturalHeight * m];
      x.save(); x.beginPath(); x.rect(X * kx, Y * ky, w * kx, h * ky); x.clip();
      x.drawImage(i, (X + (w - l) / 2) * kx, (Y + (h - t) / 2) * ky, l * kx, t * ky); x.restore();
      e.remove();
    }
    page.querySelector("rect").remove(); /* le fond blanc, déjà peint */
    const u = URL.createObjectURL(new Blob([complet(new XMLSerializer().serializeToString(page))], { type: "image/svg+xml" }));
    try { x.drawImage(await charge(u), 0, 0, c.width, c.height); } finally { URL.revokeObjectURL(u); }
    return c;
  }
  const jpg = async (svg, large = 1240, q = .92) => enJpg(await toile(svg, large), q);
  /* Facebook coupe dans le fil les images plus hautes que 4 sur 5 : la même affiche, posée entière sur une feuille blanche de 1 440 x 1 800. */
  async function facebook(svg) {
    const i = await createImageBitmap(await jpg(svg, Math.round(1800 * W / H), .95)), [c, x] = feuilleBlanche(1440, 1800);
    x.drawImage(i, (1440 - i.width) / 2, 0);
    return enJpg(c, .92);
  }
  /* La page A4 à imprimer : un PDF d'une seule image, à 300 points par pouce. Même affiche sur toutes les imprimantes, rien à convertir. */
  async function pdf(svg) {
    const image = new Uint8Array(await (await jpg(svg, 2480, .92)).arrayBuffer()), h = Math.round(2480 * H / W), dessin = `q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
    const morceaux = [], debut = []; let ou = 0;
    const met = x => { const o = typeof x === "string" ? new TextEncoder().encode(x) : x; morceaux.push(o); ou += o.length; };
    const objet = (n, ...x) => { debut[n] = ou; met(`${n} 0 obj\n`); x.forEach(met); met("\nendobj\n"); };
    met("%PDF-1.4\n");
    objet(1, "<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>");
    objet(2, "<</Type/Pages/Kids[3 0 R]/Count 1>>");
    objet(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`);
    objet(4, `<</Type/XObject/Subtype/Image/Width 2480/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${image.length}>>\nstream\n`, image, "\nendstream");
    objet(5, `<</Length ${dessin.length}>>\nstream\n${dessin}\nendstream`);
    const table = ou;
    met(`xref\n0 6\n0000000000 65535 f \n${debut.slice(1).map(d => String(d).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${table}\n%%EOF`);
    return new Blob(morceaux, { type: "application/pdf" });
  }
  return { affiche, lignes, prete, toile, jpg, pdf, facebook, complet };
})();
