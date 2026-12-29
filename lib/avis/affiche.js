/* L'avis de décès de l'agence, le même partout : vitrine, chambre funéraire, Facebook, site.
   Page A4 de 595,3 x 841,9 points. Cadre, feuillages, police, couleurs, logo et agences : ceux du modèle Word de l'appli (makeDocx).
   Choix de l'agence (29/12/2026, une image de trois versions) : « la rendre facile à lire ». En gras, seulement le nom, le jour et le lieu ; un filet fin entre les blocs ; les localités plus grandes.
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
  const W = 595.3, H = 841.9, CX = 297.65, LARG = 400;
  const BLEU = "#243B4A", BRUN = "#302820", NOIR = "#1b1b1b", BRONZE = "#8A6A34", TAUPE = "#7A6A5A", FILET = "#B9AC9C"; /* TAUPE : les communes (l'agence, 29/12/2026) */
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
  const taille = (L, z, gras, larg) => {
    const l = Math.max(...L.map(s => mesure(s, z, gras)));
    return l <= larg ? z : Math.max(8, Math.floor(2 * z * larg / l) / 2);
  };

  /* ---- Localités : une ligne si elle tient sans devenir petite, sinon deux ---- */
  function localites(L) {
    const T = L.map(x => x.toLocaleUpperCase("fr-FR")), large = s => mesure(s, 1, 1) + 1.4 * s.length / 21, ajuste = (P, max) => Math.min(max, Math.floor(2 * 400 / Math.max(...P.map(large))) / 2);
    let P = [T.join(" · ")], z = ajuste(P, 21);
    if (z < 15 && T.length > 1) {
      P = T.slice(1).map((_, i) => [T.slice(0, i + 1).join(" · "), T.slice(i + 1).join(" · ")]).sort((a, b) => Math.max(...a.map(large)) - Math.max(...b.map(large)))[0];
      z = ajuste(P, 17);
    }
    return { L: P, z };
  }

  /* ---- Sans photo : la même règle que l'espace hommage (espace-hommage/motif/publie/regle.js). Le lieu doit COMMENCER par « église ». ---- */
  const simple = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'").toLowerCase().trim();
  const EGLISE = /^(?:(?:en|a|dans|au|aux)\s+)?(?:(?:l'|la|le)\s*)?(?:eglise|basilique|cathedrale|collegiale|abbatiale)\b/;
  const aLEglise = d => d.ceremType === "rel" && EGLISE.test(simple(d.cerLieu));
  /* b : { y, h }, h = hauteur ; une photo est un portrait de 3 sur 4, la colombe et l'arbre sont carrés */
  const image = (d, photo, { y, h }) => { const w = h * .7525, place = `x="${f(CX - w / 2)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"`; return photo ? `<image href="${ech(photo)}" ${place} preserveAspectRatio="xMidYMid slice"/>`
    /* photo annoncée, pas encore déposée : une case vide à l'écran, jamais la colombe */
    : d.photo === "1" ? `<rect ${place} fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="5 4"/>` + txt(y + h / 2, "photo à déposer", 12, { maigre: 1, c: "#6b7280" })
    : `<image href="${aLEglise(d) ? COLOMBE : ARBRE}" x="${f(CX - h / 2)}" y="${f(y)}" width="${f(h)}" height="${f(h)}"/>`; };
  /* le filet entre deux blocs, un losange au milieu */
  const filet = y => [-105, 5].map(x => `<line x1="${f(CX + x)}" x2="${f(CX + x + 100)}" y1="${f(y)}" y2="${f(y)}" stroke="${FILET}" stroke-width=".9"/>`).join("") + `<path d="M${CX} ${f(y - 3.4)}l3.4 3.4l-3.4 3.4l-3.4 -3.4Z" fill="${TAUPE}"/>`;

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

  /* ---- Mise en page : une suite de blocs, du haut vers le bas ----
     e = le blanc avant le bloc ; s = 1 si ce blanc peut grandir. S'il reste de la place, la photo puis les blancs grandissent ; s'il en manque, ils se resserrent. */
  const HAUT = 37, BAS = 736, BAS_QR = 700, LETTRE = .69; /* LETTRE : hauteur d'une majuscule */
  function place({ A, d = {}, photo = "", hommageUrl = "" }) {
    const blocs = [], sous = A.sous || [], cer = A.cer || [], villes = localitesDe(d);
    const met = (k, e, t, z, o = {}) => {
      const L = (Array.isArray(t) ? t : String(t || "").split("\n")).map(x => x.trim()).filter(Boolean);
      if (!L.length) return;
      z = o.z || taille(L, z, !o.maigre, o.larg || LARG);
      const pas = z * LETTRE + (o.entre || 9);
      blocs.push({ k, e, s: o.s || 0, L, z, pas, o, h: z * LETTRE + (L.length - 1) * pas });
    };
    /* une phrase trop longue passe sur deux lignes, plutôt qu'une ligne minuscule ; une ligne coupée à la main reste telle quelle */
    const coupe = (t, z, gras, ou) => { t = String(t || ""); return /\n/.test(t) || taille([t], z, gras, LARG) > z * .88 ? t : t.replace(ou, "$1\n"); };
    const trait = e => blocs.push({ filet: 1, e, s: 1, h: .9 });
    met("titre", 0, "AVIS DE DÉCÈS", 21, { c: BRUN, l: 3.75 });
    if (villes.length) { const V = localites(villes); met("villes", 19, V.L, 21, { c: TAUPE, l: 1.4 * V.z / 21, z: V.z }); }
    met("nom", 25, A.nom, 31, { larg: 430, s: 1 });
    met("sous1", 10, sous[0], 17, { maigre: 1 });
    met("sous2", 8, sous[1], 16, { maigre: 1 });
    const portrait = photo || d.photo === "1", img = { img: 1, e: 17, s: 1, h: portrait ? 210 : 205 };
    blocs.push(img);
    met("deces", 20, coupe(A.deces, 16.5, 0, /(,) (?=à l.âge )/), 16.5, { maigre: 1, s: 1 });
    if (cer.some(Boolean) || A.suite) trait(17);
    met("cer1", 17, cer[0], 18, { maigre: 1, c: TAUPE, s: 1 });
    met("cer2", 12, cer[1], 25, { larg: 410 });
    met("cer3", 11, coupe(cer[2], 18, 1, /^(.*\S) (?=(?:de |d.)\S+$)/), 18);
    met("suite", 13, coupe(A.suite, 16.5, 0, /(\S) (?=au cimetière )/), 16.5, { maigre: 1 });
    if (A.repose) trait(18);
    met("repose", 17, String(A.repose || "").split("\n").map(t => coupe(t, 16.5, 0, /^(.*\S) (?=(?:de |d.)\S+$)/)).join("\n"), 16.5, { maigre: 1, s: 1 });

    let reste = (hommageUrl ? BAS_QR : BAS) - HAUT - blocs.reduce((n, b, i) => n + b.h + (i ? b.e : 0), 0);
    const change = Math.max(-70, Math.min(portrait ? 30 : 10, reste > 0 ? reste / 2 : reste)); img.h += change; reste -= change;
    const souples = blocs.filter(b => b.s).length, plus = Math.min(26, reste > 0 ? reste / souples : 0), serre = reste < 0 ? 1 + reste / blocs.reduce((n, b, i) => n + (i ? b.e : 0), 0) : 1;
    let y = HAUT;
    blocs.forEach((b, i) => { y += (i ? b.e * serre : 0) + b.s * plus; b.y = b.L ? y + b.z * LETTRE : y; y += b.h; }); /* b.y : la ligne d'écriture pour un texte, le haut sinon */
    return blocs;
  }

  function affiche({ A, d = {}, photo = "", hommageUrl = "" }) {
    const corps = place({ A, d, photo, hommageUrl }).map(b => b.filet ? filet(b.y) : b.img ? image(d, photo, b) : b.L.map((s, i) => txt(b.y + i * b.pas, s, b.z, b.o)).join("")).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${POLICE.replace(/"/g, "'")}" style="font-kerning:none"><rect width="${W}" height="${H}" fill="#fff"/><image href="${CADRE}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none"/>`
      + corps + (hommageUrl ? medaillon(hommageUrl) : basOrigine()) + "</svg>";
  }
  /* Pour corriger une ligne en cliquant dessus : la même liste que LAY dans l'appli, en points d'une image de 1 240 x 1 754. */
  const lignes = o => place(o).filter(b => b.L && !/^(titre|villes)$/.test(b.k)).map(b => ({ k: b.k, y: b.y * 1240 / W, s: b.z * 1240 / W, w: b.o.maigre ? "normal" : "bold", t: b.L.join("\n"), pas: b.pas / b.z }));

  /* La place de la photo sur l'affiche, de 0 à 1 : l'appli y pose la zone à toucher pour la cadrer. */
  const cadre = o => { const b = place(o).find(b => b.img), w = b && b.h * .7525; return b ? { left: (CX - w / 2) / W, top: b.y / H, width: w / W, height: b.h / H } : null; };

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
  return { affiche, lignes, cadre, prete, toile, jpg, pdf, facebook, complet };
})();
