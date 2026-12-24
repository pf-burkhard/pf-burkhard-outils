/* 24/12/2026 (l'agence : « avant on pouvait sortir des BAT avec les tarifs exacts et avec le Républicain Lorrain, ça faisait plus pro ») :
   l'avis mortuaire COMME DANS LE JOURNAL, à montrer à la famille ou à imprimer, dans la page Nécro & avis.

   1. AVANT L'ENVOI : l'aperçu de l'agence. Une feuille A4 : l'avis mis en colonne comme dans le journal (lignes, filets, photo, signature, calculés par
      PFTARIF.page), la date de parution, la taille facturée, le prix hors taxe, la TVA et le total. Elle s'appelle « aperçu » et dit « prix estimé » :
      ce n'est pas un bon à tirer du journal, son logo n'y est pas.
   2. QUAND LE JOURNAL A RÉPONDU : son vrai bon à tirer (PDF reçu sur contact@) s'affiche à la place, et son montant devient le « prix ferme ».
      Il est cherché dans les mails du service Carnet arrivés depuis le décès, en LECTURE SEULE ; il n'est retenu que si le nom et le prénom du défunt sont dans le PDF,
      et le prix que si hors taxe + TVA = total. Avis corrigé ou renvoyé depuis : ce bon à tirer ne vaut plus, on revient à l'estimation et on attend le suivant.

     PFBAT.recu()     → {ttc, le, nom, b64} du bon à tirer qui vaut pour le texte à l'écran, ou null
     PFBAT.ancien()   → le bon à tirer reçu avant les derniers changements, ou null
     PFBAT.chercher() → regarde les mails si besoin ; l'événement « pftarif » redessine le prix s'il y a du nouveau
     PFBAT.ouvrir()   → la feuille en grand, avec « Imprimer »
   ?demo : aucun mail n'est lu ; quelques secondes après l'envoi simulé, un bon à tirer inventé arrive. */
(function () {
  "use strict";
  if (window.PFBAT) return;
  var MM = 72 / 25.4, R = null, CLE = "", LU = 0, COURS = false, BLOC = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif";
  var N = function (v) { return String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim(); };
  var demo = function () { try { return !!(window.PFJOURNAL && PFJOURNAL.demo()); } catch (e) { return false; } };
  var qui = function () { return N(d.nom) && N(d.prenom) && d.dod ? N(d.nom) + "|" + N(d.prenom) + "|" + d.dod : ""; };

  /* ---------- le vrai bon à tirer, dans les mails ---------- */
  function octets(b) { var s = atob(b), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  /* le montant : les trois derniers prix de la première page sont hors taxe, TVA, total ; sinon on ne devine pas */
  function montant(t) {
    var A = (t.match(/\d[\d\s\u00a0\u202f.]*,\d{2}(?=\s*€)/g) || []).map(function (x) { return Number(x.replace(/[^\d,]/g, "").replace(",", ".")); }), n = A.length;
    return n > 2 && A[n - 1] > 0 && Math.abs(A[n - 3] + A[n - 2] - A[n - 1]) < 0.02 ? A[n - 1] : 0;
  }
  async function lire(b64) {
    var J = await import("../lib/pdfjs/pdf.min.mjs"); if (!J.GlobalWorkerOptions.workerSrc) J.GlobalWorkerOptions.workerSrc = new URL("../lib/pdfjs/pdf.worker.min.mjs", location.href).href;
    var D = await J.getDocument({ data: octets(b64), isEvalSupported: false }).promise, T = [];
    try { for (var i = 1; i <= Math.min(D.numPages, 4); i++) T.push((await (await D.getPage(i)).getTextContent()).items.map(function (x) { return x.str; }).join(" ")); } finally { D.destroy(); }
    return { tout: " " + N(T.join(" ")) + " ", ttc: montant(T[0] || "") };
  }
  async function chercher() {
    var k = qui(), attend = d._doneMort && Date.now() - d._doneMort < 2 * 864e5 && !recu();
    if (k !== CLE) { CLE = k; LU = 0; R = null; return; }   /* nom en train d'être tapé : on attend le prochain passage */
    if (!k || COURS || !window.necEnvoi) return;
    if (demo()) { if (attend && !R) { COURS = true; setTimeout(function () { COURS = false; var T = PFTARIF.avis(PFMORT.imprime(d), d.mPhoto === "1"); if (T && d._doneMort && k === qui()) pose({ ttc: T.ttc, le: Date.now(), demo: true }); }, Math.max(300, 6000 - (Date.now() - d._doneMort))); } return; }
    if (Date.now() - LU < (attend ? 60e3 : 15 * 60e3)) return;
    COURS = true;
    try {
      var j = await necEnvoi.jetonLecture(["Mail.ReadWrite"]); if (!j) return;
      LU = Date.now();
      var G = async function (u) { var r = await fetch("https://graph.microsoft.com/v1.0/me/messages" + u, { headers: { Authorization: "Bearer " + j } }); if (!r.ok) throw new Error("mails " + r.status); return r.json(); };
      var F = "receivedDateTime ge " + d.dod + "T00:00:00Z and from/emailAddress/address eq '" + PFMORT.MAIL + "' and hasAttachments eq true";
      var L = (await G("?$filter=" + encodeURIComponent(F) + "&$orderby=receivedDateTime%20desc&$top=50&$select=id,subject,receivedDateTime")).value || [], nom = k.split("|")[0], prenom = k.split("|")[1];
      L = L.filter(function (m) { return (" " + N(m.subject) + " ").indexOf(" " + nom + " ") >= 0; }).slice(0, 5);
      for (var m of L) {
        var P = ((await G("/" + m.id + "/attachments?$select=id,name,contentType")).value || []).filter(function (a) { return /\.pdf$/i.test(a.name) || a.contentType === "application/pdf"; });
        for (var a of P) {
          var o = await G("/" + m.id + "/attachments/" + a.id), x = await lire(o.contentBytes).catch(function (e) { console.warn("bon à tirer illisible", e); });
          if (x && k === qui() && x.tout.indexOf(" " + nom + " ") >= 0 && x.tout.indexOf(" " + prenom + " ") >= 0) { pose({ ttc: x.ttc, le: Date.parse(m.receivedDateTime), nom: a.name, b64: o.contentBytes }); return; }
        }
      }
    } catch (e) { console.warn("bon à tirer", e); }
    finally { COURS = false; }
  }
  function pose(r) {
    var neuf = !R || R.le !== r.le; R = r; if (!neuf) return;
    try { document.dispatchEvent(new CustomEvent("pftarif")); } catch (e) {}
    if (recu() && d._doneMort) toast("🗞️ Bon à tirer reçu" + (r.ttc ? " : " + PFTARIF.euros(r.ttc) + " TTC" : "") + ". Relisez-le", 8000);
  }
  /* il vaut pour ce qui est à l'écran : arrivé après le dernier envoi, et rien n'a changé dans l'avis depuis */
  function recu() { return R && CLE === qui() && !(d._doneMort > R.le) && !(d._mTx && d._mTx !== PFMORT.empreinte(d)) ? R : null; }
  function ancien() { return R && CLE === qui() && !recu() ? R : null; }

  /* ---------- l'avis, dessiné comme dans le journal ---------- */
  function dessin(P) {
    var S = "Georgia,'Noto Serif','Times New Roman',serif", G = "Bahnschrift,'DIN Alternate',Inter,'Segoe UI',Arial,sans-serif", x = function (n) { return Math.round(n * 100) / 100; }, h = x(P.h);
    var ph = P.photo ? (function (l, H) { var X = x((P.l - l) / 2), Y = x(P.photo.y + (P.photo.h - H) / 2 - 3.5); return photoURL ? '<image href="' + photoURL + '" x="' + X + '" y="' + Y + '" width="' + l + '" height="' + H + '" preserveAspectRatio="xMidYMid slice"/>'
      : '<rect x="' + X + '" y="' + Y + '" width="' + l + '" height="' + H + '" fill="none" stroke="#999" stroke-width=".5" stroke-dasharray="2 2"/><text x="' + x(P.l / 2) + '" y="' + x(Y + H / 2) + '" text-anchor="middle" font-size="8" fill="#666" font-family="' + G + '">photo</text>'; })(65, 83) : "";
    return '<svg class="batV" viewBox="-.5 -.5 ' + x(P.l + 1) + " " + x(P.h + 1) + '" role="img" aria-label="' + esc(P.mots.map(function (m) { return m.t; }).join(" ")) + '"><rect width="' + P.l + '" height="' + h + '" fill="#fff" stroke="#000" stroke-width=".7"/>' + ph
      + P.mots.map(function (m) { return '<text x="' + x(m.x) + '" y="' + x(m.y) + '" font-size="' + m.c + '" textLength="' + x(m.l) + '" lengthAdjust="spacingAndGlyphs" font-family="' + (m.g ? G + '" font-weight="700' : S) + (m.i ? '" font-style="italic' : "") + '">' + esc(m.t) + "</text>"; }).join("")
      + (P.trait ? '<path d="M14 ' + x(P.trait) + "H" + x(P.l - 14) + '" stroke="#000" stroke-width=".6"/>' : "") + "</svg>";
  }
  var cm = function (pt) { return (Math.round(pt / MM) / 10).toLocaleString("fr-FR"); };

  /* ---------- la feuille A4 ---------- */
  function feuille() {
    var B = PFMORT.imprime(d), ph = d.mPhoto === "1", P = PFTARIF.page(B, ph), T = PFTARIF.avis(B, ph), E = PFTARIF.euros, a = PFMORT.agence(d), r = recu(), ferme = r && r.demo;
    var nom = [d.sexe === "F" ? "Madame" : d.sexe === "M" ? "Monsieur" : "", cap(d.prenom), up(d.nom)].filter(Boolean).join(" "), lg = function (t, v, c) { return "<div" + (c ? ' class="' + c + '"' : "") + "><dt>" + t + "</dt><dd>" + v + "</dd></div>"; };
    return '<div class="bat"><div class="batH"><div><b>Pompes Funèbres <wbr>BURKHARD</b>' + (a ? "<span>" + a.adr + "</span><span>" + a.tel + "</span>" : "") + "</div><span>" + fdNoDay(today()) + "</span></div>"
      + '<div class="batA">' + (ferme ? "Bon à tirer du journal (exemple)" : "Aperçu de l'avis mortuaire") + '</div><div class="batN">' + esc(nom) + '</div><div class="batC" style="--v:' + Math.round(Math.min(86, 190 * P.l / P.h) * 10) / 10 + 'mm"><figure>' + dessin(P) + "<figcaption>Dans le journal : " + cm(P.l) + " cm de large, " + cm(P.h) + " cm de haut</figcaption></figure><dl>"
      + lg("Journal", "Le Républicain Lorrain") + lg("Parution", d.mDate ? fdLong(d.mDate) : "à choisir") + lg("Sur internet", "libramemoria.com") + lg("Photo", ph ? "avec photo" : "sans photo") + lg("Taille facturée", "2 colonnes, " + P.facture + " mm")
      + (T ? lg("Prix hors taxe", E(T.ht)) + lg("TVA 20 %", E(Math.round((T.ttc - T.ht) * 100) / 100)) + lg(ferme ? "Prix ferme TTC" : "Prix estimé TTC", (ferme ? "" : "≈ ") + E(T.ttc), "batT") : lg("Prix", "sur le bon à tirer du journal"))
      + '</dl></div><div class="batM">' + (ferme ? "Exemple. En vrai, le bon à tirer envoyé par le journal s'affiche ici, tel quel." : "Aperçu préparé par les Pompes Funèbres BURKHARD : le journal peut ajuster la mise en page." + (T ? " Prix estimé au tarif " + PFTARIF.annee() + (PFTARIF.etat() === "exemple" ? " (inventé, pour l'exemple)" : "") + ". Le prix ferme est celui du bon à tirer du journal." : "")) + "</div></div>";
  }
  var CSS = ".bat{box-sizing:border-box;width:100%;max-width:210mm;margin:0 auto;background:#fff;color:#000;padding:15mm 16mm 12mm;display:flex;flex-direction:column;" + BLOC + ";font-size:12.5pt;line-height:1.35}.bat *{box-sizing:border-box}"
    + ".batH{display:flex;justify-content:space-between;gap:16px;padding-bottom:4mm;border-bottom:1.5px solid #000}.batH b{display:block;font-size:14pt}.batH span{display:block;font-size:11pt}.batA{margin:8mm 0 0;font-size:24pt;line-height:1.15;letter-spacing:-.01em;font-weight:700}.batN{margin:1.5mm 0 0;font-size:15pt}"
    + ".batC{display:grid;grid-template-columns:var(--v) 1fr;gap:10mm;align-items:start;margin-top:8mm}.batC figure{margin:0;text-align:center}.batV{display:block;width:100%;height:auto}.batC figcaption{margin-top:2.5mm;font-size:10pt}"
    + ".batC dl{margin:0}.batC dl div{padding:2.6mm 0;border-bottom:1px solid #bbb}.batC dt{font-size:10.5pt;color:#444}.batC dd{margin:.4mm 0 0;font-size:13pt;font-weight:600}.batC .batT{border-bottom:0;padding-top:4mm}.batC .batT dt{font-size:12pt;color:#000}.batC .batT dd{font-size:24pt;font-weight:700;letter-spacing:-.01em;white-space:nowrap}.batM{margin:auto 0 0;padding-top:6mm;font-size:10pt;color:#333}";
  var ECRAN = "dialog.batD{box-sizing:border-box;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0 0 40px;border:0;background:#f5f5f7;overflow:auto}dialog.batD::backdrop{background:#f5f5f7}.batB{position:sticky;top:0;z-index:2;background:#f5f5f7;padding:calc(12px + env(safe-area-inset-top)) 16px 12px;" + BLOC + "}.batB div{display:flex;align-items:center;gap:10px;max-width:210mm;margin:0 auto}.batB b{flex:1;font-size:19px;color:#1d1d1f}.batB button{min-height:46px;padding:0 20px;border:0;border-radius:12px;background:#fff;color:#0071e3;font:650 17px/1 inherit;font-family:inherit;cursor:pointer}.batB .go{background:#0071e3;color:#fff}"
    + ".batZ .bat{min-height:297mm;border-radius:6px;box-shadow:0 1px 8px rgba(0,0,0,.12)}.batZ .pfjD,.batZ>div:not(.bat){max-width:210mm;margin:0 auto}@media(max-width:820px){.batZ{padding:0 12px}.batZ .bat{min-height:0;padding:22px 18px;border-radius:16px;font-size:16px}.batZ .batH b{font-size:17px}.batZ .batH span{font-size:14px}.batZ .batA{font-size:26px;margin-top:20px}.batN{font-size:18px}.batC{grid-template-columns:1fr;gap:18px;margin-top:18px}.batC figcaption{font-size:14px}.batH{display:block}.batH>span{margin-top:6px}.batC dl div{display:flex;justify-content:space-between;align-items:baseline;gap:14px;padding:11px 0}.batC dt{font-size:16px}.batC dd{font-size:17px;text-align:right;margin:0}.batC .batT{flex-wrap:wrap}.batC .batT dt{font-size:17px}.batC .batT dd{font-size:28px}.batM{font-size:14px;padding-top:14px}.batB b{font-size:18px}.batB button{padding:0 16px}}";

  function imprimer() {
    var r = recu(), nom = up(d.nom) + " " + cap(d.prenom);
    if (r && r.b64) { if (!PFPRINT.pdf(PFPRINT.ouvrir("Bon à tirer – " + nom), octets(r.b64), "Bon à tirer – " + nom)) toast("⚠️ Autorisez les fenêtres pour imprimer", 8000); return; }
    var w = window.open("", "_blank"); if (!w) { toast("⚠️ Autorisez les fenêtres pour imprimer", 8000); return; }
    w.document.write('<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Aperçu avis mortuaire – ' + esc(nom) + "</title><style>@page{size:A4 portrait;margin:0}html,body{margin:0;background:#fff}" + CSS + ".bat{width:210mm;height:296mm;overflow:hidden}</style>" + feuille()); w.document.close();
    var im = w.document.querySelector("image"), go = function () { setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 350); }, i = new Image(); if (!im) return go(); i.onload = i.onerror = go; i.src = photoURL;
  }
  function ouvrir() {
    var st = document.getElementById("batCss"); if (!st) { st = document.createElement("style"); st.id = "batCss"; st.textContent = CSS + ECRAN; document.head.appendChild(st); }
    var D = document.createElement("dialog"), r = recu(), vrai = r && r.b64; D.className = "batD"; D.setAttribute("aria-label", vrai ? "Bon à tirer du journal" : "Aperçu de l'avis mortuaire");
    D.innerHTML = '<div class="batB"><div><b>' + (vrai ? "Bon à tirer" : "Aperçu") + '</b><button type="button" class="go" data-b="p">🖨️ Imprimer</button><button type="button" data-b="x">Fermer</button></div></div><div class="batZ"></div>';
    var Z = D.querySelector(".batZ"); if (!vrai) Z.innerHTML = feuille(); else { Z.textContent = "Ouverture…"; PFJOINT.apercu([{ Name: r.nom, ContentBytes: r.b64 }]).then(function (x) { Z.replaceChildren(x); }); }
    D.onclick = function (e) { var b = e.target.closest("[data-b]"); if (!b) return; if (b.dataset.b === "x") D.close(); else imprimer(); };
    D.addEventListener("keydown", function (e) { e.stopPropagation(); }); D.onclose = function () { D.remove(); }; document.body.appendChild(D); D.showModal();
  }
  setInterval(function () { if (typeof d !== "undefined" && typeof MODE !== "undefined" && MODE === "mort" && !document.hidden) chercher(); }, 1500);

  window.PFBAT = { recu: recu, ancien: ancien, chercher: chercher, ouvrir: ouvrir, feuille: feuille, montant: montant };
})();
