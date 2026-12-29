/* 29/12/2026 (l'agence : « essayer de simplifier la chose encore », avis mortuaire payant) : LA FEUILLE DE LA FAMILLE jointe à l'avis.
   Dans les faits, l'équipe scanne souvent la feuille écrite par la famille et la transfère au journal, qui la recopie. Ici, la même chose sans quitter l'avis :
   une photo prise au téléphone, un fichier, ou un scan reçu de l'imprimante. Le reste de l'avis (dates, lieux, communes) est déjà écrit par la page.
   - Chaque page devient une image légère (2 000 points de haut), 3 pages au plus : le mail reste sous la limite de Microsoft.
   - AVANT DE LA JOINDRE, elle s'ouvre en grand (PF - Réglementation, 29/12) : on glisse sur ce que le journal doit recopier, et sur ce qu'il faut cacher
     (téléphone, adresse, prix, remarque). L'image coupée REMPLACE l'originale : ce qui est enlevé n'est plus dedans.
   - DONNÉES DES FAMILLES : la feuille ne vit que dans cette page ouverte. Jamais écrite sur l'appareil, ni dans la saisie partagée, ni au dossier. Elle
     disparaît une fois l'avis parti, la page quittée, fermée ou rechargée, un autre défunt ouvert, ou après 30 minutes sans y toucher.
     d.mFeuille n'est qu'un numéro au hasard : une feuille ne peut pas se retrouver sur l'avis d'un autre défunt.
     PFFEUILLEAVIS.pages(d) → [image, …]   vide si la feuille n'est plus là
     PFFEUILLEAVIS.html(d) → la case à l'écran · PFFEUILLEAVIS.brancher(boîte) · PFFEUILLEAVIS.pieces(d) → pièces jointes du mail · PFFEUILLEAVIS.vider()
   Utilise d, up, cap, clean, save, renderStep, toast et necEnvoi de la page Nécro & avis. */
(function () {
  "use strict";
  if (window.PFFEUILLEAVIS) return;
  var MAX = 3, COTE = 2000, POIDS = 6e5, REPOS = 30 * 6e4, ICI = (document.currentScript && document.currentScript.src) || location.href;
  var F = null, fin = 0;   /* la feuille en cours : {id, L}, dans cette page et nulle part ailleurs */
  var SC = { t: 0, L: [] };
  function pages(x) { return x && x.mFeuille && F && F.id === x.mFeuille ? F.L : []; }
  function vider() { F = null; clearTimeout(fin); }
  function tenir() { clearTimeout(fin); if (F) fin = setTimeout(function () { vider(); renderStep(); }, REPOS); }
  function poser(L) { vider(); if (L.length) { F = { id: "f" + Math.random().toString(36).slice(2, 10), L: L }; d.mFeuille = F.id; tenir(); } else delete d.mFeuille; save(); }
  addEventListener("pointerdown", tenir, true); addEventListener("keydown", tenir, true);
  addEventListener("pagehide", vider); addEventListener("pageshow", function (e) { if (e.persisted && d.mFeuille) renderStep(); });
  /* un canevas → une image légère */
  function legere(c) { var u = "", q = [0.8, 0.65, 0.5, 0.35]; for (var i = 0; i < q.length; i++) { u = c.toDataURL("image/jpeg", q[i]); if (u.length * 0.75 <= POIDS) break; } return u; }
  function toile(w, h) { var r = Math.min(1, COTE / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.round(w * r); c.height = Math.round(h * r); var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); return { c: c, x: x }; }
  async function pdf(b, place) {
    var J = await import(new URL("pdfjs/pdf.min.mjs", ICI).href); J.GlobalWorkerOptions.workerSrc = new URL("pdfjs/pdf.worker.min.mjs", ICI).href;
    var doc = await J.getDocument({ data: b, isEvalSupported: false }).promise, R = []; if (doc.numPages > place) throw new Error("trop");
    for (var p = 1; p <= doc.numPages; p++) { var pg = await doc.getPage(p), v = pg.getViewport({ scale: 1 }); v = pg.getViewport({ scale: COTE / Math.max(v.width, v.height) }); var t = toile(v.width, v.height); await pg.render({ canvasContext: t.x, viewport: v }).promise; R.push(legere(t.c)); }
    return R;
  }
  async function image(b) { var u = URL.createObjectURL(b), im = new Image(); im.src = u; try { await im.decode(); var t = toile(im.naturalWidth, im.naturalHeight); t.x.drawImage(im, 0, 0, t.c.width, t.c.height); return [legere(t.c)]; } finally { URL.revokeObjectURL(u); } }
  async function alleger(b) { return (await image(b))[0].split(",")[1]; }   /* la photo du défunt, quand elle est trop lourde pour un mail */
  async function lire(b, place) { var o = new Uint8Array(await b.arrayBuffer()); return o[0] === 0x25 && o[1] === 0x50 && o[2] === 0x44 && o[3] === 0x46 ? pdf(o, place) : image(b); }
  async function ajouter(Z) {
    var moi = d, L = pages(d).slice(), N = []; Z = [].slice.call(Z); if (!Z.length) return;
    try { for (var i = 0; i < Z.length; i++) { if (L.length + N.length >= MAX) throw new Error("trop"); N = N.concat(await lire(Z[i], MAX - L.length - N.length)); } }
    catch (e) { console.warn("feuille", e); toast(e.message === "trop" ? "⚠️ " + MAX + " pages au plus" : "⚠️ Ce fichier ne s'ouvre pas : prenez la feuille en photo", 6000); renderStep(); return; }
    if (d !== moi) return;   /* un autre défunt a été ouvert entre-temps */
    for (i = 0; i < N.length; i++) { var v = await cadrer(N[i], N.length > 1 ? "Page " + (i + 1) + " sur " + N.length : ""); if (v) L.push(v); }
    if (L.length !== pages(d).length) poser(L); renderStep();
  }
  /* la feuille en grand : un geste garde une partie, un geste cache un passage. Rend l'image refaite, ou rien si on ferme */
  async function cadrer(u, dit) {
    var im = new Image(); im.src = u; await im.decode(); var W = im.naturalWidth, H = im.naturalHeight, D = document.createElement("dialog"), O = [], mode = "g", t = null, calme = Date.now() + 400;
    D.className = "feR no-pf"; D.setAttribute("aria-labelledby", "feRT");
    D.innerHTML = '<div class="h"><h2 id="feRT">Que doit voir le journal ?' + (dit ? "<small>" + dit + "</small>" : "") + '</h2><button type="button" class="x no-pf" data-r="x" aria-label="Fermer sans joindre">✕</button></div><div class="s" role="group"><button type="button" class="no-pf" data-r="g">Garder</button><button type="button" class="no-pf" data-r="c">Cacher</button></div><p role="status"></p><div class="z"><canvas width="' + W + '" height="' + H + '"></canvas></div><div class="b"><button type="button" class="no-pf" data-r="u">Annuler le geste</button><button type="button" class="k no-pf" data-r="ok"></button></div>';
    var $ = function (q) { return D.querySelector(q); }, c = $("canvas"), x = c.getContext("2d"), garde = function (P) { return P.filter(function (o) { return o.m === "g"; }).pop() || { x: 0, y: 0, w: W, h: H }; };
    function cacher(x, P, dx, dy, r) { x.fillStyle = "#cfd4de"; P.forEach(function (o) { if (o.m === "c") x.fillRect((o.x - dx) * r, (o.y - dy) * r, o.w * r, o.h * r); }); }
    function dessiner() {
      var P = t && t.o ? O.concat(t.o) : O, g = garde(P); x.drawImage(im, 0, 0); cacher(x, P, 0, 0, 1);
      if (g.w < W || g.h < H) { x.fillStyle = "rgba(29,43,74,.62)"; x.fillRect(0, 0, W, g.y); x.fillRect(0, g.y + g.h, W, H); x.fillRect(0, g.y, g.x, g.h); x.fillRect(g.x + g.w, g.y, W, g.h); x.strokeStyle = "#0071e3"; x.lineWidth = Math.max(4, W / 160); x.strokeRect(g.x, g.y, g.w, g.h); }
      D.querySelectorAll(".s button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.r === mode)); });
      $("p").textContent = mode === "g" ? "Glissez sur la famille, de haut en bas." : "Glissez sur un téléphone, un prix…"; $('[data-r="u"]').hidden = !O.length; $('[data-r="ok"]').textContent = O.length ? "C'est bon" : "Tout est utile";
    }
    var ou = function (e) { var r = c.getBoundingClientRect(), b = function (v, m) { return Math.max(0, Math.min(m, v)); }; return { x: b((e.clientX - r.left) / r.width * W, W), y: b((e.clientY - r.top) / r.height * H, H) }; };
    c.onpointerdown = function (e) { if (t || e.button) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (y) {} t = { p: e.pointerId, a: ou(e) }; };
    c.onpointermove = function (e) { if (!t || t.p !== e.pointerId) return; var a = t.a, b = ou(e), o = { m: mode, x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
      if (mode === "g" && o.w < W / 4) { o.x = 0; o.w = W; }   /* un trait de haut en bas garde toute la largeur */
      if (mode === "c" && o.h < H / 40) { o.y = Math.max(0, o.y - H / 80); o.h = H / 40; }   /* un trait à plat cache toute la ligne d'écriture */
      t.o = (mode === "g" ? o.h > H / 25 : o.w > W / 30) ? o : null; dessiner(); };
    c.onpointerup = function (e) { if (!t || t.p !== e.pointerId) return; if (t.o) O.push(t.o); t = null; dessiner(); };
    c.onpointercancel = function () { t = null; dessiner(); };
    function refaire() { if (!O.length) return u; var g = garde(O), f = toile(g.w, g.h), r = f.c.width / g.w; f.x.drawImage(im, g.x, g.y, g.w, g.h, 0, 0, f.c.width, f.c.height); cacher(f.x, O, g.x, g.y, r); return legere(f.c); }
    return new Promise(function (ok) {
      var rend = null; D.onclose = function () { D.remove(); c.width = c.height = 0; ok(rend); };
      D.onclick = function (e) { var b = e.target.closest("[data-r]"), q = b && b.dataset.r; if (!q || Date.now() < calme) return; if (q === "x") D.close(); else if (q === "u") { O.pop(); dessiner(); } else if (q === "ok") { rend = refaire(); D.close(); } else { mode = q; dessiner(); } };
      document.body.appendChild(D); D.tabIndex = -1; D.showModal(); D.focus(); dessiner();
    });
  }

  /* ---------- les scans de l'imprimante, reçus depuis hier (ordinateur seulement) ---------- */
  var demo = function () { try { return !!(window.PFJOURNAL && PFJOURNAL.demo()); } catch (e) { return false; } };
  var grand = function () { return window.matchMedia("(min-width:981px)").matches; };
  var jeton = function () { return window.necEnvoi && necEnvoi.jetonLecture ? necEnvoi.jetonLecture(["Files.ReadWrite"]) : Promise.resolve(null); };
  function source() { return window.PFSCANS ? Promise.resolve() : new Promise(function (ok, ko) { var s = document.createElement("script"); s.src = new URL("scans-source.js", ICI).href; s.onload = ok; s.onerror = ko; document.head.appendChild(s); }); }
  function exemple() { return new Promise(function (ok) { var t = toile(1414, 2000), x = t.x; x.fillStyle = "#26355d"; x.font = "italic 62px Georgia,serif"; ["De la part de :", "Paul EXEMPLE, son époux", "Julien et Claire, ses enfants", "Léa et Hugo, ses petits-enfants", "ainsi que toute la famille"].forEach(function (l, i) { x.fillText(l, 150, 330 + i * 190); }); t.c.toBlob(ok, "image/jpeg", 0.9); }); }
  async function chercher() {
    if (!grand() || Date.now() - SC.t < 60000) return; SC.t = Date.now(); var L = [];
    if (demo()) L = [{ recu: new Date(Date.now() - 6e5).toISOString(), lire: exemple }];
    else try { var t = await jeton(); if (!t) return; await source();
      L = (await PFSCANS.lister(t, { grouper: true })).filter(function (s) { return Date.now() - Date.parse(s.recu) < 30 * 36e5; }).map(function (s) { return { recu: s.recu, lire: async function () { return new Blob([await PFSCANS.octets(s, await jeton())]); } }; }); } catch (e) { console.warn("scans", e); return; }   /* une aide en plus : sans réponse, il reste la photo et le fichier */
    SC.L = L.slice(0, 3); montrer();
  }
  function quand(j) { var x = new Date(j), h = x.getHours() + " h " + String(x.getMinutes()).padStart(2, "0"); return (x.toDateString() === new Date().toDateString() ? "" : "hier, ") + h; }
  function montrer() { var z = document.getElementById("feScans"); if (!z) return; z.textContent = ""; SC.L.forEach(function (s) { var b = document.createElement("button"); b.type = "button"; b.textContent = "🖨️ Scan de " + quand(s.recu);
    b.onclick = function () { b.disabled = true; b.textContent = "⏳ Le scan arrive…"; s.lire().then(function (x) { return ajouter([x]); }).catch(function (e) { console.warn("scan", e); toast("⚠️ Le scan n'a pas répondu : réessayez", 5000); montrer(); }); }; z.appendChild(b); }); }

  /* ---------- à l'écran ---------- */
  var choisir = function (t, cl) { return '<label class="' + cl + '" tabindex="0">' + t + '<input type="file" accept="image/*,application/pdf" multiple data-fe="1"></label>'; };
  /* au téléphone, le grand bouton ouvre tout de suite l'appareil photo ; une image déjà reçue se choisit dessous */
  var prendre = function (t) { return grand() ? choisir("📷 " + t + " la feuille de la famille", "btn feBtn") : '<label class="btn feBtn" tabindex="0">📷 Photographier la feuille<input type="file" accept="image/*" capture="environment" data-fe="p"></label><div class="feL">' + choisir("Choisir une image ou un PDF", "link") + "</div>"; };
  function html(x) {
    var L = pages(x), ici = !!x.mFeuille;
    if (!ici) return prendre("Joindre") + '<div class="sugg" id="feScans"></div>';
    if (!L.length && x._doneMort) return '<div class="feOk">✓ Feuille déjà envoyée au journal</div><div class="feL">' + choisir("Envoyer une autre feuille", "link") + '<button class="link" type="button" data-feoter="tout">Taper la famille</button></div>';
    if (!L.length) return '<div class="feKo">🔴 La feuille n\'est plus sur cet appareil</div>' + prendre("Reprendre") + '<div class="feL"><button class="link" type="button" data-feoter="tout">Taper la famille</button></div>';
    return '<div class="feP">' + L.map(function (u, i) { return '<div><img src="' + u + '" alt="Feuille de la famille, page ' + (i + 1) + '" data-fevoir="' + i + '"><button type="button" data-feoter="' + i + '" aria-label="Retirer la page ' + (i + 1) + '">✕</button></div>'; }).join("") + "</div>"
      + '<div class="feOk">✓ Jointe au mail : le journal la recopie</div><div class="feL">' + (L.length < MAX ? choisir("＋ Une page", "link") : "") + '<button class="link" type="button" data-feoter="tout">Taper à la place</button></div>';
  }
  function brancher(B) {
    if (F && F.id !== d.mFeuille) vider();   /* un autre défunt, ou la famille reprise du site */
    B.querySelectorAll("[data-fe]").forEach(function (i) { i.onchange = function () { var F = [].slice.call(i.files || []); if (!F.length) return; toast("⏳ La feuille arrive…", 1500); ajouter(F); }; i.parentNode.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); i.click(); } }; });
    B.querySelectorAll("[data-feoter]").forEach(function (b) { b.onclick = function () { var q = b.dataset.feoter; poser(q === "tout" ? [] : pages(d).filter(function (_, i) { return i !== +q; })); renderStep(); }; });
    B.querySelectorAll("[data-fevoir]").forEach(function (m) { m.onclick = async function () { var moi = d, i = +m.dataset.fevoir, L = pages(d).slice(), v = await cadrer(L[i], ""); if (!v || v === L[i] || d !== moi) return; L[i] = v; poser(L); renderStep(); }; });
    if (B.querySelector("#feScans")) { montrer(); chercher(); }
  }
  function pieces(x) { var q = "Feuille de la famille – " + (clean(up(x.nom)) + " " + clean(cap(x.prenom))).replace(/[\\/:*?"<>|#%]/g, " "); return pages(x).map(function (u, i, L) { return { Name: q + (L.length > 1 ? " – page " + (i + 1) : "") + ".jpg", ContentType: "image/jpeg", ContentBytes: u.split(",")[1] }; }); }

  var st = document.createElement("style"); st.textContent =
    ".feBtn{position:relative;display:flex!important;align-items:center;justify-content:center;min-height:52px;width:100%;box-sizing:border-box;margin:12px 0 0!important;font-size:17px!important;font-weight:650!important;color:#0071e3!important;cursor:pointer}label.link{cursor:pointer}[data-fe]{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}"
    + ".feP{display:flex;flex-wrap:wrap;gap:12px;margin:10px 0 0}.feP>div{position:relative}.feP img{display:block;height:170px;max-width:220px;object-fit:contain;background:#fff;border-radius:12px;border:1px solid #d2d2d7;cursor:pointer}.feP button{position:absolute;top:0;right:0;width:44px;height:44px;border:0;border-radius:0 12px 0 14px;background:rgba(255,255,255,.94);color:#1d1d1f;font-size:16px;cursor:pointer}"
    + ".feKo{margin:8px 0 0;color:#a3231a;font-weight:650}.feOk{margin:12px 0 0;color:#1a7f37;font-weight:650}.feL{display:flex;flex-wrap:wrap;gap:4px 20px}.feL .link{position:relative;display:inline-flex!important;align-items:center;min-height:44px;margin:0!important;font-size:16px!important;font-weight:600!important;color:#0071e3!important}#feScans:empty{display:none}#feScans{margin-top:10px}"
    + "dialog.feR{box-sizing:border-box;border:0;border-radius:24px;padding:18px 18px calc(18px + env(safe-area-inset-bottom));width:min(720px,calc(100vw - 16px));height:min(960px,calc(100dvh - 16px));max-width:none;max-height:none;background:#fff;color:#1d2b4a;font:17px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;overflow:hidden;outline:0}dialog.feR[open]{display:flex;flex-direction:column;gap:12px}dialog.feR::backdrop{background:rgba(29,43,74,.45)}"
    + ".feR .h{display:flex;align-items:center;justify-content:space-between;gap:10px}.feR h2{margin:0!important;font-size:22px!important;line-height:1.2;letter-spacing:-.01em}.feR small{display:block;font-size:15px;font-weight:500;color:#5f6677}.feR p{margin:0;color:#5f6677}.feR button{min-height:48px;margin:0;border:0;border-radius:14px;padding:0 16px;font:inherit;font-weight:650;background:#eef0f4;color:#1d2b4a;cursor:pointer}.feR .x{flex:none;width:48px;padding:0;border-radius:50%}"
    + ".feR .s{display:flex;gap:4px;padding:4px;border-radius:14px;background:#eef0f4}.feR .s button{flex:1;min-height:44px;border-radius:11px;background:none}.feR .s [aria-pressed=true]{background:#fff;color:#0071e3;box-shadow:0 1px 3px rgba(0,0,0,.15)}.feR .z{flex:1;min-height:0;position:relative}.feR canvas{position:absolute;inset:0;margin:auto;max-width:100%;max-height:100%;border:1px solid #d2d2d7;border-radius:8px;box-sizing:border-box;touch-action:none;cursor:crosshair}.feR .b{display:flex;gap:10px}.feR .k{flex:1;background:#0071e3!important;color:#fff!important}.feR [hidden]{display:none}";
  document.head.appendChild(st);
  window.PFFEUILLEAVIS = { pages: pages, html: html, brancher: brancher, pieces: pieces, vider: vider, ajouter: ajouter, alleger: alleger };
})();
