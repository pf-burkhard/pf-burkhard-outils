/* Contrôle du dos de la feuille de la famille (lib/retrouver.js) : chaque code à scanner ouvre bien le site officiel écrit à côté, jamais autre chose ni un nom ;
   le devant ne change pas ; sans le dos, la feuille reste une seule page.
   Lancer : node controle/retrouver.js   (défunts inventés, rien n'est lu ni envoyé) */
global.window = {};
require("../lib/feuille-famille.js"); require("../lib/retrouver.js");
const P = window.PFRETROUVER, F = window.PFFEUILLE, fautes = [];
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };

/* relire un code comme un téléphone : le masque, les carrés dans l'ordre, puis le texte (codes de taille 3 et 5, correction M) */
function relire(q) {
  const n = q.n, M = q.c.split(".").map(h => parseInt(h, 16).toString(2).padStart(n, "0").split("").map(Number));
  let f = 0; for (const [y, x] of [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]]) f = f * 2 + M[y][x];
  const m = ((f ^ 0x5412) >> 10) & 7, a = n - 7;
  const mq = [(y, x) => (y + x) % 2, y => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => ((y >> 1) + Math.floor(x / 3)) % 2, (y, x) => (y * x) % 2 + (y * x) % 3, (y, x) => ((y * x) % 2 + (y * x) % 3) % 2, (y, x) => ((y + x) % 2 + (y * x) % 3) % 2][m];
  const fixe = (y, x) => y < 9 && x < 9 || y < 9 && x >= n - 8 || y >= n - 8 && x < 9 || y === 6 || x === 6 || Math.abs(y - a) < 3 && Math.abs(x - a) < 3;
  let bits = "", haut = true;
  for (let c = n - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < n; i++) { const y = haut ? n - 1 - i : i; for (const x of [c, c - 1]) if (!fixe(y, x)) bits += M[y][x] ^ (mq(y, x) === 0 ? 1 : 0); } haut = !haut; }
  const oct = bits.match(/.{8}/g).map(b => parseInt(b, 2)), D = n === 29 ? oct.slice(0, 44) : [0, 1].flatMap(b => Array.from({ length: 43 }, (_, i) => oct[i * 2 + b]));
  const t = D.map(b => b.toString(2).padStart(8, "0")).join(""); if (t.slice(0, 4) !== "0100") return "illisible";
  return Array.from({ length: parseInt(t.slice(4, 12), 2) }, (_, i) => String.fromCharCode(parseInt(t.slice(12 + i * 8, 20 + i * 8), 2))).join("");
}
const page = P.page({ nom: "EXEMPLE", prenom: "Rose", nee: "MODÈLE", naiss: "02/04/1941", deces: "28/12/2026", F: true, base: "" });
const OFFICIEL = /^https:\/\/(www\.agira-vie\.fr|ciclade\.caissedesdepots\.fr|www\.service-public\.gouv\.fr)\//;
egal("chaque code ouvre l'adresse prévue", Object.keys(P.CODES).map(k => relire(P.CODES[k])), Object.keys(P.CODES).map(k => P.CODES[k].u));
egal("que des sites officiels, sans nom ni information après « ? » ou « # »", Object.values(P.CODES).every(q => OFFICIEL.test(q.u) && !/[?#]/.test(q.u)), true);
egal("les trois codes sont sur la page, chacun sur sa ligne", [["agira-vie.fr", "vie"], ["ciclade.fr", "comptes"], ["Par courrier", "liste"]].map(([w, k]) => page.split('<div class="r">').some(r => r.includes(">" + w + "<") && r.includes(P.CODES[k].u))), [true, true, true]);
egal("le nom, le nom de naissance et les dates sont déjà écrits", ["EXEMPLE", "MODÈLE", "Rose", "02/04/1941", "28/12/2026"].every(x => page.includes("<b>" + x + "</b>")), true);
egal("nom de naissance pas connu : une ligne à remplir, jamais une erreur", /Nom de naissance<\/small><u><\/u>/.test(P.page({ nom: "EXEMPLE", F: true })), true);
egal("un homme : son nom, sans « nom de naissance », « Né » et « Décédé »", (h => [/Nom de naissance/.test(h), /Née|Décédée/.test(h)])(P.page({ nom: "SPÉCIMEN", prenom: "Louis", naiss: "12/05/1940", deces: "28/12/2026" })), [false, false]);
egal("un nom écrit avec un chevron ne casse pas la page", /<script/.test(P.page({ nom: "<script>" })), false);

const o = { qui: "Madame Rose EXEMPLE", titre: "Récap", base: "", lignes: [["Cérémonie", "Église", "samedi 2 janvier", "14 h"]] }, un = F.html(o), deux = F.html({ ...o, dos: page });
const faces = h => (h.match(/<div class="f(?: dos)?">/g) || []).length, devant = h => h.slice(h.indexOf('<div class="f">'), h.indexOf('<div class="f dos">') < 0 ? h.indexOf("<script>") : h.indexOf('<div class="f dos">'));
egal("sans le dos : une page ; avec : deux", [faces(un), faces(deux)], [1, 2]);
egal("le devant est le même, avec ou sans dos", devant(un) === devant(deux), true);
egal("le mail : une phrase, deux liens officiels, aucun nom", (m => [(m.match(/<p/g) || []).length, (m.match(/href="([^"]+)"/g) || []).every(a => OFFICIEL.test(a.slice(6, -1))), /EXEMPLE/.test(m)])(P.mail()), [1, true, false]);
egal("jamais une offre ni un prix", /€|devis|offre|contactez|nos services|monument|fleurs/i.test(page + P.mail()), false);

console.log(fautes.length ? "\n❌ " + fautes.length + " faute(s)" : "\n✅ Tout est bon");
process.exit(fautes.length ? 1 : 0);
