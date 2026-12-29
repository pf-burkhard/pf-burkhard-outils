/* 29/12/2026 : ce que l'appli dirait à l'espace hommage pour une crémation (lib/hommages.js, PFHOM.deroule). Noms inventés, rien ne part.
   Il garde trois choses : ce qui se tape au dossier suffit, rien de privé ne s'y glisse, et tout dort tant que le site n'est pas ouvert. */
const fs = require("fs"), path = require("path"), vm = require("vm"), R = path.join(__dirname, "..", "lib");
const faux = { getElementById: () => null, addEventListener() {}, createElement: () => ({ style: {} }), head: { appendChild() {} } };
const w = { document: faux, location: { search: "", hash: "", href: "https://exemple.test/" }, localStorage: { getItem: () => null, setItem() {} }, addEventListener() {}, console, setTimeout, clearTimeout, setInterval() {}, URL, URLSearchParams, Date };
w.window = w; vm.createContext(w); for (const f of ["envoi.js", "hommages.js"]) vm.runInContext(fs.readFileSync(path.join(R, f), "utf8"), w);
let ko = 0; const ok = (n, c, v) => { if (!c) ko++; console.log((c ? "✅ " : "❌ ") + n + (c ? "" : " : " + JSON.stringify(v))); };
const base = { Title: "Alix EXEMPLE", Modified: "2026-12-29T10:00:00Z", Repos: "Behren", MEBDate: "30/12/2026", MEBHeure: "9h", Ceremonie: "Non", Obseques: "Crémation", Crema: "Saint-Avold", CremaLe: "31/12/2026", CremaA: "10h" };
const L = x => w.PFHOM.deroule({ ...base, ...x }), un = (x, q) => (L(x) || []).find(e => e.quoi === q);
ok("site fermé, réponse sur les cendres attendue : tout dort", !w.PFSITE.ouvert() && w.PFHOM.CENDRES === false);
let c = un({}, "cremation"), a = un({}, "arrivee"); ok("jour, heure et lieu de la crémation, repris du dossier", c.date === "2026-12-31" && c.heure === "10:00" && /Saint-Avold/.test(c.lieu) && a.heure === "09:20", [c, a]);
ok("famille absente au recueillement : pas d'arrivée", !un({ Notes: "Recueil de la famille : Non" }, "arrivee"));
/* le 29/12, « Départ pour le crématorium », « Après la crémation » et « Gravure et travaux » collés par « · » partaient avec le lieu de mise en bière */
let t = JSON.stringify(L({ Notes: "Lieu de mise en bière : Chambre funéraire de Forbach · Départ pour le crématorium : transfert, le 30/12/2026, départ 8h30, famille présente : Oui · Après la crémation : Dispersion | chez Sacha · Gravure et travaux : Non" }));
ok("aucune note privée ne se glisse dans un lieu", !/[Dd]épart|présente|Sacha|Gravure/.test(t) && un({ Notes: "Lieu de mise en bière : Chambre funéraire de Forbach · Gravure et travaux : Non" }, "biere").lieu === "Chambre funéraire de Forbach", t);
const cendres = n => (un({ Notes: "Après la crémation : " + n }, "sepulture") || {}).lieu || "";
ok("lieu des cendres : éteint", !cendres("Columbarium | Columbarium de Forbach")); w.PFHOM.CENDRES = true;
for (const [n, v] of [["Columbarium | Columbarium de Forbach, famille EXEMPLE | 12/01/2027", "Columbarium de Forbach"], ["Dispersion | Jardin du souvenir · Forbach", "Jardin du souvenir, Forbach"], ["Dans une tombe | Caveau famille EXEMPLE", ""], ["Dispersion | chez sa fille, 3 rue des Lilas", ""], ["Dispersion en pleine nature | Cimetière de Forbach", ""], ["Pas encore décidé", ""]]) ok("allumé : « " + n + " » → " + (v || "rien"), cendres(n) === v, cendres(n));
if (ko) { console.log(ko + " défaut(s)"); process.exit(1); } console.log("Tout est vert.");
