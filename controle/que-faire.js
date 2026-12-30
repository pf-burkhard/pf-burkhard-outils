/* Contrôle de lib/que-faire.js (30/12/2026) : la case de l'accueil comprend les mots du métier, et un nom de famille reste un nom.
   Pourquoi : « récap dupont », « supprimer dupont » ou « mise en bière dupont » ne proposaient que « ＋ Nouveau défunt », alors que Jean DUPONT existe. Un défunt « Récap DUPONT » aurait pu être créé.
   Noms inventés ; aucune page ouverte, rien n'est lu ni envoyé.   Lancer : node controle/que-faire.js */
const fs = require("fs"), vm = require("vm"), path = require("path"), LIB = path.resolve(__dirname, "..", "lib");
let ko = 0; const ok = (quoi, r, v) => { const bon = r === v; if (!bon) ko++; console.log((bon ? "✅ " : "❌ ") + quoi + (bon ? "" : " → « " + r + " » au lieu de « " + v + " »")); };
const w = { console, document: { createElement: () => ({}), head: { appendChild() {} } } }; w.window = w; vm.createContext(w);
for (const f of ["nom-cherche", "que-faire"]) vm.runInContext(fs.readFileSync(path.join(LIB, f + ".js"), "utf8"), w, { filename: f });
const Q = w.PFQUOI, DEF = [["7", "Jean EXEMPLE"], ["8", "Rose DÉMO"], ["9", "Alix DE SPÉCIMEN"]].map(([id, nom]) => ({ id, nom })), trouve = (q, d) => w.PFNOM.ok(q, d.nom);
/* ce que la case montre : « action (nom) → adresse », séparées par « + » ; « rien » = elle cherche un nom, comme avant */
const lu = t => { const R = Q.lire(t, DEF, trouve); if (!R) return "rien"; const D = R.D[0]; return R.L.map(a => { const n = D && (a.qui || a.opt); return a.t + (n ? " (" + D.nom + ")" : R.reste && !D ? " [" + R.reste + "]" : "") + (a.ext ? "" : " → " + a.u(n ? D.id : "", "", a.lieu ? R.reste : "")); }).join(" + "); };

/* les mots qui manquaient, avec un défunt connu */
ok("récap", lu("récap exemple"), "Récap pour la famille (Jean EXEMPLE) → info-dossier/#dos=7&recap=1");
ok("récap, l'autre sens, sans accent", lu("Exemple recap"), "Récap pour la famille (Jean EXEMPLE) → info-dossier/#dos=7&recap=1");
const DEUX = "Fiche de mission (Jean EXEMPLE) → missions/#dos=7&choix=1 + Planning (Jean EXEMPLE) → planning/#dos=7";
for (const t of ["mise en bière exemple", "transfert exemple", "cérémonie exemple", "inhumation de jean exemple", "enterrement exemple", "sortie de corps exemple", "convoi exemple"]) ok(t, lu(t), DEUX);
ok("changer l'heure : le Planning, plus les porteurs", lu("changer l'heure exemple"), "Planning (Jean EXEMPLE) → planning/#dos=7");
ok("les heures des porteurs, comme avant", lu("heures"), "Déclarer les porteurs → porteurs.html");
ok("préfecture", lu("préfecture exemple"), "Demande à la préfecture (Jean EXEMPLE) → dossier.html#dos=7&voir=laissez");
ok("laissez-passer", lu("laissez-passer exemple"), "Demande à la préfecture (Jean EXEMPLE) → dossier.html#dos=7&voir=laissez");
ok("dérogation", lu("dérogation exemple"), "Demande à la préfecture (Jean EXEMPLE) → dossier.html#dos=7&voir=laissez");
ok("scellés", lu("scellés exemple"), "Rendez-vous des scellés (Jean EXEMPLE) → dossier.html#dos=7&voir=scelles");
ok("scellés, sans nom : tous les défunts concernés", lu("scellés"), "Rendez-vous des scellés → dossier.html#sujet=scelles");
ok("chambre funéraire", lu("chambre funéraire exemple"), "Bon de la chambre funéraire (Jean EXEMPLE) → formulaires.html?g=cf#dos=7");
ok("MEB, comme l'équipe l'écrit", lu("meb exemple"), DEUX);
ok("chambre funéraire d'une ville : l'Annuaire d'abord", lu("chambre funéraire puttelange"), "Annuaire [chambre funéraire puttelange] → annuaire/#rech + Bon de la chambre funéraire [chambre funéraire puttelange] → formulaires.html?g=cf");
ok("photo", lu("photo exemple"), "Nécro et avis (Jean EXEMPLE) → necro/#dos=7");
/* le numéro : celui de la famille si le défunt est connu, sinon l'Annuaire */
ok("téléphone d'un défunt connu", lu("téléphone exemple"), "Numéro de la famille (Jean EXEMPLE) → dossier.html#dos=7");
ok("téléphone d'une ville, comme avant", lu("téléphone forbach"), "Annuaire [forbach] → annuaire/#rech");
ok("appeler la famille", lu("appeler la famille exemple"), "Numéro de la famille (Jean EXEMPLE) → dossier.html#dos=7");
ok("appeler la famille, défunt pas connu : comme avant", lu("appeler la famille durand"), "À faire aujourd'hui [durand] → afaire/"); ok("famille, défunt pas connu : un nom", lu("famille durand"), "rien");
ok("appels, sans nom, comme avant", lu("appels"), "À faire aujourd'hui → afaire/");

/* ce qui marchait marche encore */
ok("mairie", lu("mairie exemple"), "Écrire à la mairie (Jean EXEMPLE) → mairie.html#dos=7");
ok("mairie d'une ville", lu("mairie forbach"), "Annuaire [mairie forbach] → annuaire/#rech + Écrire à la mairie [mairie forbach] → mairie.html");
ok("envoyer papier", lu("envoyer papier exemple"), "Envoyer un papier (Jean EXEMPLE) → dossier.html#dos=7&faire=papiers");
ok("urne", lu("urne exemple"), "Commander une urne (Jean EXEMPLE) → commander.html?c=u#dos=7");
ok("fiche", lu("fiche exemple"), "Fiche de mission (Jean EXEMPLE) → missions/#dos=7&choix=1");
ok("un nom inconnu est gardé pour « Nouveau défunt »", lu("récap modèle"), "Récap pour la famille [modèle] → info-dossier/#recap=1");

/* un nom reste un nom : jamais un mot du métier deviné à sa place */
for (const n of ["jean tran", "hans heuer", "paul bierle", "anna bier", "luc champion", "marie martin", "jean poli", "jean chambre", "jean passer", "paul corpus", "anna photis", "luc passera", "rose démo", "alix de spécimen"]) ok("nom : " + n, lu(n), "rien");

/* un verbe n'est pas un prénom */
const nom = t => { const r = Q.nom ? Q.nom(t) : "?"; return r === null ? "rien à retirer" : r; };
ok("supprimer", nom("supprimer exemple"), "exemple"); ok("ouvrir le dossier de…", nom("ouvrir le dossier de Jean EXEMPLE"), "Jean EXEMPLE"); ok("famille", nom("famille durand"), "durand"); ok("mail à la famille…", nom("mail à la famille durand"), "durand");
ok("un nom à particule reste entier", nom("alix de spécimen"), "rien à retirer"); ok("un nom tout court", nom("jean exemple"), "rien à retirer"); ok("un verbe seul", nom("supprimer"), "");
/* chaque action a une adresse, et aucune n'y met un nom */
ok("une adresse pour chaque action", Q.actions.filter(a => !/^(https:\/\/ava-online\.fr\/|[a-z-]+(\.html|\/))/.test(a.u("7", "?demo", ""))).map(a => a.t).join(), "");

console.log(ko ? "\n" + ko + " contrôle(s) en échec" : "\nTout est bon"); process.exit(ko ? 1 : 0);
