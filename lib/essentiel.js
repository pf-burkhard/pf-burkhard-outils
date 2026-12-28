/* 25/12/2026 (l'agence : « simplifiée le plus possible ») : UNE QUESTION À LA FOIS, partagé par le bon Keskastel et Écrire à la mairie.
   Ce qui est su tient en une ligne « ✓ … Modifier » ; seule la question en cours est ouverte ; les suivantes attendent en une ligne.
   Rien n'est retiré : toucher une ligne rouvre la carte entière, avec les mêmes cases. Aucune écriture, aucune donnée ici.
   PFESS.cartes([{el:carte, titre:"Le cimetière", ico:"🏛️", su:()=>"texte" (vide = pas encore répondu), garde:()=>true (rester ouverte),
                  passer:()=>true (facultatif : « Passer › » tant qu'il n'y a pas de réponse ; elle attend alors en une ligne), mi:()=>"texte de cette ligne",
                  libre:true (facultatif : jamais ouverte toute seule), clic:"button" (toucher ce choix la referme), ouvrir:()=>{…}}])
   PFESS.aller() : ouvre et montre la première question sans réponse. PFESS.maj() : à appeler si la page change ses réponses elle-même.
   PFESS.plus(boutons) : range des boutons de secours derrière « ⋯ ». */
(function () {
  if (window.PFESS) return;
  var L = [], main = null, esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function css() {
    if (document.getElementById("esCss")) return; var s = document.createElement("style"); s.id = "esCss";
    s.textContent = ".esH>.esF{display:none!important}"
      + "button.esL{display:flex!important;align-items:center;justify-content:flex-start!important;gap:14px;width:100%;box-sizing:border-box;min-height:64px!important;margin:0 0 12px!important;padding:12px 20px!important;border:0!important;border-radius:18px!important;background:#fff!important;box-shadow:0 1px 2px rgba(0,0,0,.04)!important;font:600 18px/1.35 inherit;font-family:inherit!important;font-size:18px!important;font-weight:600!important;color:#1f2f4d!important;text-align:left!important;cursor:pointer}"
      + "button.esL[hidden],button.esOk[hidden]{display:none!important}button.esL:hover{background:#f5f9ff!important}button.esL:focus-visible{outline:3px solid rgba(0,113,227,.4)!important;outline-offset:2px}"
      + "button.esL i{font-style:normal;flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:16px;font-weight:800;background:#e4f8ea;color:#187a33}"
      + "button.esL b{font-weight:600;flex:1;min-width:0;overflow-wrap:anywhere}button.esL em{font-style:normal;color:#0071e3;font-size:16px;flex:none}"
      + "button.esL.att{background:transparent!important;box-shadow:none!important;color:#6e6e73!important;min-height:52px!important}button.esL.att i{background:#ececf0;color:#6e6e73}"
      + "button.esL.lib{color:#0071e3!important}button.esL.lib i{background:#e8f1fd;color:#0071e3}"
      + "button.esOk{display:flex;margin:14px 0 0 auto;min-height:48px;padding:10px 22px;border:1.5px solid #cfe3fb;border-radius:12px;background:#fff;color:#0071e3;font:inherit;font-weight:700;cursor:pointer}"
      + ".esP{position:relative;margin-left:auto}.esP>summary{list-style:none;cursor:pointer;width:48px;height:48px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:24px;font-weight:800;color:#0071e3;box-shadow:0 1px 3px rgba(0,0,0,.08)}.esP>summary::-webkit-details-marker{display:none}"
      + ".esP>div{position:absolute;right:0;top:56px;z-index:20;min-width:250px;display:grid;gap:2px;padding:8px;background:#fff;border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.16)}.esP>div>button{width:100%;justify-content:flex-start!important;min-height:50px!important;padding:8px 14px!important;border:0!important;background:none!important;box-shadow:none!important;color:#1f2f4d!important;font-size:16.5px!important;font-weight:600!important;text-align:left}"
      + ".esP>div>button:hover{background:#f5f9ff!important}@media print{.esP,button.esL,button.esOk{display:none!important}}";
    document.head.appendChild(s);
  }
  function chez(c) { return c.el.parentNode === c.maison; }          // la carte est prêtée à la fenêtre du mail : on n'y touche pas
  function maj() {
    var cur = null;
    L.forEach(function (c) { c.off = c.el.hidden; c.v = c.off ? "·" : String(c.su() || ""); if (c.v) c.passe = false; if (!cur && !c.v && !c.libre && !c.passe) cur = c; });
    L.forEach(function (c) {
      if (!chez(c)) return; if (c.off) { c.l.hidden = true; c.s = ""; return; }
      var ouvert = c === main || c === cur || !!(c.garde && c.garde());
      var mi = c.passe && c.mi && c.mi() || "", et = ouvert ? "" : c.v ? "ok" : c.libre ? "lib" : "att", s = et + "|" + c.v + "|" + (c.passe ? 1 : 0) + mi;
      if (c.s !== s) {
        c.s = s; c.el.classList.toggle("esF", !ouvert); c.l.hidden = ouvert;
        c.l.className = "esL " + et; c.l.setAttribute("aria-expanded", "false");
        c.l.innerHTML = "<i>" + (et === "ok" ? "✓" : et === "lib" ? "＋" : c.n) + "</i><b>" + esc(c.v || mi || c.titre) + "</b>" + (et === "ok" ? "<em>Modifier</em>" : c.passe ? "<em>Compléter</em>" : "");
      }
      var pa = !c.v && !!c.passer && c.passer(), ok = pa ? ouvert : c === main && !!c.v; if (c.ok.hidden === ok) c.ok.hidden = !ok; var t = pa ? "Passer ›" : "C'est bon"; if (c.ok.textContent !== t) c.ok.textContent = t;
    });
  }
  function ouvrir(c, doux) { main = c; if (c.ouvrir) c.ouvrir(); maj(); var r = c.el.getBoundingClientRect(); if (doux || r.top < 70 || r.top > innerHeight * .6) c.el.scrollIntoView({ block: "center", behavior: "smooth" }); }
  function cartes(T) {
    css();
    T.forEach(function (c) {
      c.n = T.filter(function (x) { return !x.libre; }).indexOf(c) + 1; c.maison = c.el.parentNode; c.maison.classList.add("esH");
      c.l = document.createElement("button"); c.l.type = "button"; c.l.setAttribute("data-garde", ""); c.l.className = "esL"; c.maison.insertBefore(c.l, c.el);
      c.l.addEventListener("click", function (e) { e.stopPropagation(); ouvrir(c); var f = c.el.querySelector("input:not([type=hidden]):not([type=file]),textarea,button"); if (f && matchMedia("(pointer:fine)").matches) try { f.focus({ preventScroll: true }); } catch (x) {} });
      c.ok = document.createElement("button"); c.ok.type = "button"; c.ok.setAttribute("data-garde", ""); c.ok.className = "esOk"; c.ok.textContent = "C'est bon"; c.ok.hidden = true; c.el.appendChild(c.ok);
      c.ok.addEventListener("click", function (e) { e.stopPropagation(); if (!c.v) c.passe = true; main = null; maj(); });
      L.push(c);
    });
    document.addEventListener("focusin", function (e) { var c = L.find(function (x) { return x.el.contains(e.target); }); if (c && chez(c) && c !== main && !e.target.matches("button")) { main = c; maj(); } });
    document.addEventListener("click", function (e) {
      if (!e.isTrusted || e.target.closest(".esOk")) return;   /* un choix posé par le dossier n'est pas un geste */
      var c = L.find(function (x) { return x.el.contains(e.target); }); if (!c || !chez(c)) return; var t = c.clic && e.target.closest(c.clic);
      setTimeout(function () { main = c.clic && t && c.su() ? null : c; maj(); }, 0);
    }, true);
    document.addEventListener("input", function () { setTimeout(maj, 0); });
    setInterval(maj, 500); maj();
  }
  function aller() { var c = L.find(function (x) { return !x.v && !x.libre; }); if (c) ouvrir(c, true); return !!c; }
  function plus(B, dans) {
    css(); var d = document.createElement("details"); d.className = "esP"; d.setAttribute("data-garde", ""); d.innerHTML = '<summary aria-label="Autres boutons">⋯</summary><div></div>';
    B.filter(Boolean).forEach(function (b) { d.lastChild.appendChild(b); }); dans.appendChild(d);
    document.addEventListener("click", function (e) { if (d.open && !(e.target.closest && e.target.closest(".esP>summary"))) d.open = false; }); return d;
  }
  window.PFESS = { cartes: cartes, aller: aller, maj: maj, plus: plus };
})();
