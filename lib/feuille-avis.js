/* 29/12/2026 (l'agence : « essayer de simplifier la chose encore », avis mortuaire payant) : LA FEUILLE DE LA FAMILLE jointe à l'avis.
   Dans les faits, l'équipe scanne souvent la feuille écrite par la famille et la transfère au journal, qui la recopie. Ici, la même chose sans quitter l'avis :
   une photo prise au téléphone, un fichier, ou un scan reçu de l'imprimante. Le reste de l'avis (dates, lieux, communes) est déjà écrit par la page.
   - Chaque page devient une image légère (2 000 points de haut), 3 pages au plus : le mail reste sous la limite de Microsoft.
   - DONNÉES DES FAMILLES : la feuille reste dans cet onglet (sessionStorage), jamais dans la saisie partagée ni au dossier. Elle disparaît une fois l'avis
     parti, ou l'onglet fermé. d.mFeuille n'est qu'un numéro au hasard : une feuille ne peut pas se retrouver sur l'avis d'un autre défunt.
     PFFEUILLEAVIS.pages(d) → [image, …]   vide si la feuille n'est plus dans cet onglet
     PFFEUILLEAVIS.html(d) → la case à l'écran · PFFEUILLEAVIS.brancher(boîte) · PFFEUILLEAVIS.pieces(d) → pièces jointes du mail · PFFEUILLEAVIS.vider()
   Utilise d, up, cap, clean, save, renderStep, toast et necEnvoi de la page Nécro & avis. */
(function () {
  "use strict";
  if (window.PFFEUILLEAVIS) return;
  var CLE = "pfb_feuille_avis", MAX = 3, COTE = 2000, POIDS = 6e5, ICI = (document.currentScript && document.currentScript.src) || location.href;
  var MEM = null;   /* la mémoire de l'onglet refuse parfois une grosse image : la page la garde alors elle-même */
  var SC = { t: 0, L: [] };
  function lu() { if (MEM) return MEM; try { return JSON.parse(sessionStorage.getItem(CLE) || "null") || {}; } catch (e) { return {}; } }
  function pages(x) { var F = lu(); return x && x.mFeuille && F.id === x.mFeuille ? F.L || [] : []; }
  function vider() { MEM = null; try { sessionStorage.removeItem(CLE); } catch (e) {} }
  function poser(L) {
    vider(); if (!L.length) { delete d.mFeuille; save(); return; }
    var F = { id: "f" + Math.random().toString(36).slice(2, 10), L: L }; d.mFeuille = F.id;
    try { sessionStorage.setItem(CLE, JSON.stringify(F)); } catch (e) { MEM = F; } save();
  }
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
  async function ajouter(F) {
    var moi = d, L = pages(d).slice(); F = [].slice.call(F); if (!F.length) return;
    try { for (var i = 0; i < F.length; i++) { if (L.length >= MAX) throw new Error("trop"); L = L.concat(await lire(F[i], MAX - L.length)); } }
    catch (e) { console.warn("feuille", e); toast(e.message === "trop" ? "⚠️ " + MAX + " pages au plus" : "⚠️ Ce fichier ne s'ouvre pas : prenez la feuille en photo", 6000); renderStep(); return; }
    if (d !== moi) return;   /* un autre défunt a été ouvert entre-temps */
    poser(L); renderStep();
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
  function html(x) {
    var L = pages(x), ici = !!x.mFeuille;
    if (!ici) return choisir("📷 Joindre la feuille de la famille", "btn feBtn") + '<div class="sugg" id="feScans"></div>';
    if (!L.length && x._doneMort) return '<div class="feOk">✓ Feuille déjà envoyée au journal</div><div class="feL">' + choisir("Envoyer une autre feuille", "link") + '<button class="link" type="button" data-feoter="tout">Taper la famille</button></div>';
    if (!L.length) return '<div class="feKo">🔴 La feuille n\'est plus sur cet appareil</div>' + choisir("📷 Reprendre la feuille", "btn feBtn") + '<div class="feL"><button class="link" type="button" data-feoter="tout">Taper la famille</button></div>';
    return '<div class="feP">' + L.map(function (u, i) { return '<div><img src="' + u + '" alt="Feuille de la famille, page ' + (i + 1) + '" data-fevoir="' + i + '"><button type="button" data-feoter="' + i + '" aria-label="Retirer la page ' + (i + 1) + '">✕</button></div>'; }).join("") + "</div>"
      + '<div class="feOk">✓ Jointe au mail : le journal la recopie</div><div class="feL">' + (L.length < MAX ? choisir("＋ Une page", "link") : "") + '<button class="link" type="button" data-feoter="tout">Taper à la place</button></div>';
  }
  function brancher(B) {
    B.querySelectorAll("[data-fe]").forEach(function (i) { i.onchange = function () { var F = [].slice.call(i.files || []); if (!F.length) return; toast("⏳ La feuille arrive…", 1500); ajouter(F); }; i.parentNode.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); i.click(); } }; });
    B.querySelectorAll("[data-feoter]").forEach(function (b) { b.onclick = function () { var q = b.dataset.feoter; poser(q === "tout" ? [] : pages(d).filter(function (_, i) { return i !== +q; })); renderStep(); }; });
    B.querySelectorAll("[data-fevoir]").forEach(function (m) { m.onclick = function () { voir(m.src); }; });
    if (B.querySelector("#feScans")) { montrer(); chercher(); }
  }
  function voir(u) { var D = document.createElement("dialog"); D.className = "feV"; D.innerHTML = '<button type="button">Fermer</button><img alt="Feuille de la famille">'; D.lastChild.src = u; D.onclick = function (e) { if (e.target !== D.lastChild) D.close(); }; D.onclose = function () { D.remove(); }; document.body.appendChild(D); D.showModal(); }
  function pieces(x) { var q = "Feuille de la famille – " + (clean(up(x.nom)) + " " + clean(cap(x.prenom))).replace(/[\\/:*?"<>|#%]/g, " "); return pages(x).map(function (u, i, L) { return { Name: q + (L.length > 1 ? " – page " + (i + 1) : "") + ".jpg", ContentType: "image/jpeg", ContentBytes: u.split(",")[1] }; }); }

  var st = document.createElement("style"); st.textContent =
    ".feBtn{position:relative;display:flex!important;align-items:center;justify-content:center;min-height:52px;width:100%;box-sizing:border-box;margin:12px 0 0!important;font-size:17px!important;font-weight:650!important;color:#0071e3!important;cursor:pointer}label.link{cursor:pointer}[data-fe]{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}"
    + ".feP{display:flex;flex-wrap:wrap;gap:12px;margin:10px 0 0}.feP>div{position:relative}.feP img{display:block;height:170px;max-width:220px;object-fit:cover;object-position:top;border-radius:12px;border:1px solid #d2d2d7;cursor:zoom-in}.feP button{position:absolute;top:0;right:0;width:44px;height:44px;border:0;border-radius:0 12px 0 14px;background:rgba(255,255,255,.94);color:#1d1d1f;font-size:16px;cursor:pointer}"
    + ".feKo{margin:8px 0 0;color:#a3231a;font-weight:650}.feOk{margin:12px 0 0;color:#1a7f37;font-weight:650}.feL{display:flex;flex-wrap:wrap;gap:4px 20px}.feL .link{position:relative;display:inline-flex!important;align-items:center;min-height:44px;margin:0!important;font-size:16px!important;font-weight:600!important;color:#0071e3!important}#feScans:empty{display:none}#feScans{margin-top:10px}"
    + "dialog.feV{border:0;border-radius:18px;padding:12px;width:min(820px,calc(100vw - 20px));max-height:calc(100dvh - 20px);overflow:auto;background:#fff}dialog.feV::backdrop{background:rgba(0,0,0,.4)}.feV img{display:block;width:100%}.feV button{display:block;margin:0 0 10px auto;min-height:44px;padding:0 18px;border:0;border-radius:12px;background:#e8f1fd;color:#0071e3;font:650 16px -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;cursor:pointer}";
  document.head.appendChild(st);
  window.PFFEUILLEAVIS = { pages: pages, html: html, brancher: brancher, pieces: pieces, vider: vider, ajouter: ajouter, alleger: alleger };
})();
