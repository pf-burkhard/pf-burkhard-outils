/* Contrôle (27/12/2026) : un mail « personnel », « privé » ou « confidentiel » s'arrête à l'objet (lib/mails-prives.js). Exemples inventés, faux Microsoft.
   La règle à ne jamais casser : son texte et son expéditeur ne sont jamais demandés, et aucun autre mail ne manque.
   Lancer : node controle/mails-prives.js (aussi lancé par controle/mails-dossier.js) */
const fs = require("fs"), path = require("path");
global.window = global; new Function(fs.readFileSync(path.join(__dirname, "..", "lib", "mails-prives.js"), "utf8"))();
const T0 = Date.parse("2027-01-05T10:00:00Z"), h = n => new Date(T0 - n * 6e4).toISOString().replace(".000Z", "Z");
const DOSSIERS = { "": [{ id: "in", displayName: "Boîte de réception", childFolderCount: 1 }, { id: "pr", displayName: "PRIVÉ", childFolderCount: 1 }, { id: "pe", displayName: "Effets personnels", childFolderCount: 0 }], in: [{ id: "f1", displayName: "Personnel 2026", childFolderCount: 0 }], pr: [{ id: "f2", displayName: "Suite", childFolderCount: 0 }] };
const m = (id, s, t, dos) => ({ id, subject: s, receivedDateTime: h(t), parentFolderId: dos || "in", isRead: false, isDraft: false, webLink: "", bodyPreview: "texte " + id, from: "x" });
let BOITE = [m("a", "Obsèques", 0), m("b", "Privé : rendez-vous", 0), m("c", "Personnel", 5), m("d", "Photo", 5), m("e", "RE: CONFIDENTIEL", 6), m("f", "Fleurs", 9), m("g", "Rangé", 11, "f1"), m("h", "Rangé aussi", 12, "f2"), m("i", "Effets personnels", 13, "pe"), m("j", "Prive\u0301", 14), m("k", "Privation, impersonnel", 20)];
let LUS = [], PANNE = null;
const get = async u => { u = decodeURIComponent(u); if (PANNE && PANNE.test(u)) throw new Error("Microsoft 503"); let r = /mailFolders(?:\/(\w+)\/childFolders)?\?/.exec(u); if (r) return { value: DOSSIERS[r[1] || ""] || [] };
  const sel = /\$select=([^&]*)/.exec(u)[1].split(","), un = /messages\/(\w+)\?/.exec(u), vue = x => { if (sel.includes("bodyPreview") || sel.includes("from")) LUS.push(x.id); return Object.fromEntries(sel.map(k => [k, x[k]])); };
  if (un) return vue(BOITE.find(x => x.id === un[1])); const top = +/\$top=(\d+)/.exec(u)[1], sk = +(/skip=(\d+)/.exec(u) || [0, 0])[1], ge = /receivedDateTime ge (\S+?)(?= |&|$)/.exec(u), lt = /receivedDateTime lt (\S+?)(?= |&|$)/.exec(u);
  const L = BOITE.filter(x => (!ge || Date.parse(x.receivedDateTime) >= Date.parse(ge[1])) && (!lt || Date.parse(x.receivedDateTime) < Date.parse(lt[1])));
  return { value: L.slice(sk, sk + top).map(vue), ...(sk + top < L.length ? { "@odata.nextLink": u.replace(/&skip=\d+/, "") + "&skip=" + (sk + top) } : {}) }; };
const ids = L => L.map(x => x.id).sort().join(""), KO = [], ok = (n, a, b) => { if (a !== b) KO.push(n + " : « " + a + " » au lieu de « " + b + " »"); };
const O = { get, champ: "receivedDateTime", de: T0 - 864e5, sel: "id,subject,parentFolderId,receivedDateTime,bodyPreview,from" };
module.exports = (async () => {
  let L = await PFPRIVE.periode(O); ok("période, montrés", ids(L), "adfik"); ok("période, textes demandés", [...new Set(LUS)].sort().join(""), "adfik"); ok("période, objets", String(L.tetes.length), "11");
  LUS = []; L = await PFPRIVE.suite({ get, url: "https://graph.microsoft.com/v1.0/me/messages?$search=x&$top=100", sel: O.sel }); ok("recherche, montrés", ids(L), "adfik"); ok("recherche, textes demandés", LUS.sort().join(""), "adfik");
  ok("confidentiel", BOITE.filter(x => PFPRIVE.confidentiel(x.subject)).map(x => x.id).join(""), "e"); ok("personnel et confidentiel", String(PFPRIVE.confidentiel("Personnel et confidentiel")), "false");
  PANNE = /bodyPreview/; ok("panne", await PFPRIVE.periode(O).then(() => "rien dit", () => "dite"), "dite"); PANNE = null;
  /* une grosse boîte, avec un mail écarté tous les 7 : rien ne manque, rien de trop */
  BOITE = Array.from({ length: 900 }, (_, i) => m("n" + i, i % 7 ? "Dossier " + i : "Personnel " + i, i / 2)); LUS = []; L = await PFPRIVE.periode({ ...O, de: 0 }); ok("grosse boîte", String(new Set(L.map(x => x.id)).size), String(BOITE.filter((x, i) => i % 7).length)); ok("grosse boîte, écartés lus", String(LUS.filter(x => !(+x.slice(1) % 7)).length), "0");
  if (KO.length) { console.error("❌ Mails privés : " + KO.length + " erreur(s)\n" + KO.join("\n")); process.exit(1); } console.log("✅ Mails « personnel », « privé », « confidentiel » : seul l'objet est lu, rien d'autre ne manque."); })();
