/* Contrôle de « Une correction prévient tous » (lib/correction.js) : qui a encore l'ancienne information, et qui n'est jamais dérangé pour rien.
   Lancer : node controle/correction.js   (noms inventés, rien n'est lu ni écrit) */
process.env.TZ = "Europe/Paris";
global.window = {}; global.document = { currentScript: null };
require("../lib/nom-cherche.js"); global.PFNOM = window.PFNOM;
require("../lib/heure-partout.js"); global.PFHEURE = window.PFHEURE;
require("../lib/correction.js");
const K = window.PFCORR, fautes = [], now = Date.parse("2027-01-05T10:00:00+01:00"), q = (j, h) => new Date(`2027-01-${String(j).padStart(2, "0")}T${h || "09:00"}:00+01:00`).toISOString();
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };
const L = (Etape, Libelle, Quand, Motif, Etat) => ({ Title: "Jeanne MODÈLE", Etape, Libelle, Quand, Motif: Motif || "", Etat: Etat || "Fait" });
const SBR = t => L("N2", "Bon envoyé au crématorium de Sarrebruck", t), NOM = (t, a) => L("N0", "Nom corrigé", t, "Avant : " + (a || "Jeanne DUPONT"), "Info");
const HEURE = (t, type, a, b, e) => L("N0", "Heure changée : x", t, `type=${type};avant=${a};apres=${b};page=Planning`, e || "Info");
const CH = (t, c, a, b) => L("N0", "Corrigé : x", t, `champ=${c};avant=${a};apres=${b}`, "Info");
const MAI = (t, ou, dem) => L("MAI", "Demandé à la mairie", t, `ou=${ou};dem=${dem}`), COR = (t, d, c) => L("COR", "Correction envoyée", t, `dest=${d};champs=${c}`);
const qui = (jou, o) => K.calculer({ nom: "Jeanne MODÈLE", jou, now, ...o }).R.map(r => r.qui + " : " + r.e.map(x => x.c).join("+") + (r.t ? "" : " ?"));
const cre = { plan: [{ type: "Crémation", quand: new Date(q(8, "14:00")), avecH: true, lieu: "Sarrebruck" }] };

egal("le crématorium a l'ancien nom", qui([SBR(q(3)), NOM(q(4))]), ["Crématorium de Sarrebruck : nom"]);
egal("corrigé avant tout envoi : rien", qui([NOM(q(3)), SBR(q(4))]), []);
egal("rien n'est parti : rien", qui([NOM(q(3))]), []);
egal("le bon renvoyé depuis : rien", qui([SBR(q(3)), NOM(q(4)), SBR(q(4, "11:00"))]), []);
egal("correction envoyée : rien", qui([SBR(q(3)), NOM(q(4)), COR(q(4, "10:00"), "crema|Sarrebruck", "nom")]), []);
egal("correction annulée : la ligne revient", qui([SBR(q(3)), NOM(q(4)), { ...COR(q(4, "10:00"), "crema|Sarrebruck", "nom"), Etat: "Annulé" }]), ["Crématorium de Sarrebruck : nom"]);
egal("corrigé deux fois : l'ancien d'alors, le nom d'aujourd'hui", K.calculer({ nom: "Jeanne MODÈLE", now, jou: [SBR(q(3)), NOM(q(4), "Jeanne DURAND"), NOM(q(4, "12:00"), "Jeanne DUPONT")] }).R[0].e, [{ c: "nom", avant: "Jeanne DURAND", apres: "Jeanne MODÈLE" }]);
egal("nouvelle correction après un premier mail : à refaire", qui([SBR(q(3)), HEURE(q(4), "Crémation", q(8, "10:00"), q(8, "11:00")), COR(q(4, "10:00"), "crema|Sarrebruck", "cre"), HEURE(q(4, "15:00"), "Crémation", q(8, "11:00"), q(8, "14:00"))]), ["Crématorium de Sarrebruck : cre"]);
egal("l'heure revenue comme avant : rien", qui([SBR(q(3)), HEURE(q(4), "Crémation", q(8, "10:00"), q(8, "11:00")), HEURE(q(4, "15:00"), "Crémation", q(8, "11:00"), q(8, "10:00"))]), []);
egal("changement d'heure annulé : rien", qui([SBR(q(3)), HEURE(q(4), "Crémation", q(8, "10:00"), q(8, "11:00"), "Annulé")]), []);
egal("étape passée : rien", qui([SBR(q(2)), HEURE(q(3), "Crémation", q(4, "10:00"), q(4, "11:00"))]), []);
egal("chacun seulement ce qui le concerne", qui([SBR(q(2)), MAI(q(2), "Forbach", "acte de décès"), MAI(q(2), "Behren", "fermeture du cercueil"), HEURE(q(3), "Mise en bière", q(7, "10:00"), q(7, "11:00")), CH(q(3), "naiss", "12/03/1938", "13/03/1938")]), ["Crématorium de Sarrebruck : naiss", "Mairie de Forbach : naiss", "Mairie de Behren : naiss+meb"]);
/* 29/12 : les envois ajoutés depuis */
const CREM = HEURE(q(4), "Crémation", q(8, "14:00"), q(8, "10:30")), INH = HEURE(q(4), "Inhumation", q(8, "10:00"), q(8, "11:00"));
egal("dossier de crémation envoyé : le crématorium du Planning", qui([L("OBS", "Obsèques : dossier de crémation envoyé", q(3), "pour=crema;a=accueil@exemple.fr"), CREM], cre), ["Crématorium de Sarrebruck : cre"]);
egal("l'adresse notée à l'envoi est reprise", K.calculer({ nom: "Jeanne MODÈLE", now, ...cre, jou: [L("OBS", "Obsèques : papiers envoyés au crématorium", q(3), "pour=crema;a=accueil@exemple.fr"), CREM] }).R[0].a, "accueil@exemple.fr");
egal("journal : nécrologie, avis payant, correction du bon", ["Nécrologie envoyée au Républicain Lorrain", "Avis mortuaire envoyé à Libra Memoria", "Avis de décès envoyé (contact@ et marketing)"].map(l => qui([L("NECRO", l, q(3)), INH])[0]), Array(3).fill("L'avis et la nécrologie : inh"));
egal("relecture par la famille : pas le journal", qui([L("NECRO", "Nécrologie envoyée à la famille pour relecture", q(3)), INH]), []);
egal("rectification envoyée au journal : rien", qui([L("NECRO", "Nécrologie envoyée au Républicain Lorrain", q(3)), INH, L("NECRO", "Rectification de nécrologie envoyée au Républicain Lorrain", q(4, "11:00"))]), []);
egal("marbrier prévenu, puis l'heure change", qui([L("OBS", "Obsèques : marbrier prévenu", q(3)), INH]), ["Le marbrier : inh"]);
egal("papiers envoyés à la mairie", qui([L("MAI", "Papiers envoyés à la mairie (Forbach) : acte", q(3), "ou=Forbach;pour=inhumation;pieces=acte de décès"), INH]), ["Mairie de Forbach : inh"]);
egal("préfecture", qui([L("MAIL", "Laissez-passer demandé à la préfecture", q(3), "pour=prefecture;a=bureau@exemple.fr"), INH]), ["Préfecture : inh"]);
egal("scellés prévus, puis la mise en bière change", qui([L("OBS", "Obsèques : scellés prévus", q(3), "rdv=x;par=police;meb=x"), HEURE(q(4), "Mise en bière", q(7, "10:00"), q(7, "11:00"))]), ["Les scellés (police) : meb"]);
egal("notaire : jamais dérangé pour une heure", qui([L("MAIL", "Papiers envoyés : notaire", q(3), "pour=notaire;a=etude@exemple.fr"), INH]), []);
egal("fleuriste prévenue à la main, puis ça change encore", qui([SBR(q(3)), INH, COR(q(4, "10:00"), "autre|fleurs@exemple.fr", "inh"), HEURE(q(4, "15:00"), "Inhumation", q(8, "11:00"), q(8, "14:00"))]), ["fleurs@exemple.fr : inh"]);
egal("une autre demande à la mairie ne corrige pas la première", qui([MAI(q(2), "Forbach", "acte de décès"), NOM(q(3)), MAI(q(4), "Forbach", "inhumation")]), ["Mairie de Forbach : nom"]);
egal("la ligne du flux = la même mairie", qui([MAI(q(2, "09:00"), "Forbach", "inhumation"), L("E11", "Demande à la mairie : inhumation", q(2, "09:04")), NOM(q(3))]), ["Mairie de Forbach : nom"]);
egal("marbrier et graveur", qui([L("N4", "Bon envoyé à la marbrerie de Keskastel", q(2)), L("N5", "Bon gravure envoyé à JS Gravure", q(2)), CH(q(3), "cim", "Forbach", "Behren")]), ["Marbrerie de Keskastel : cim", "JS Gravure : cim"]);
egal("la famille, l'avis et PRESTIM : à la fin, avec un lien", K.calculer({ nom: "Jeanne MODÈLE", now, jou: [L("N0", "Récap envoyé à la famille", q(2)), L("NEC", "Avis de décès envoyé", q(2)), L("PORT", "Déclaration des porteurs envoyée à PRESTIM", q(2)), SBR(q(2)), HEURE(q(3), "Crémation", q(8, "10:00"), q(8, "11:00"))] }).R.map(r => r.s + (r.lien ? " lien" : "")), ["crema", "famille lien", "journal lien", "prestim lien"]);
egal("autre crématorium : l'ancien annule", K.calculer({ nom: "Jeanne MODÈLE", now, jou: [SBR(q(2)), CH(q(3), "crema", "Sarrebruck", "Saint-Avold")] }).R.map(r => r.qui + r.stop), ["Crématorium de Sarrebrucktrue"]);
egal("heure prise au crématorium sans trace écrite : dit, jamais affirmé", qui([NOM(q(3))], cre), ["Crématorium de Sarrebruck : nom ?"]);
egal("bon envoyé après la correction : pas de doute", qui([NOM(q(3)), SBR(q(4))], cre), []);
const M = (id, a, n, t, s, b) => ({ mails: [{ id, from: { emailAddress: { address: "contact@pf-burkhard.fr" } }, toRecipients: [{ emailAddress: { address: a, name: n } }], sentDateTime: t, subject: s, bodyPreview: b || "" }] });
{ const r = K.calculer({ nom: "Jeanne MODÈLE", now, jou: [SBR(q(3)), NOM(q(4))], mails: [M("1", "rdv@crematorium.example", "Crématorium de Sarrebruck", q(3, "09:02"), "DUPONT Jeanne")] }).R; egal("le mail parti donne la vraie adresse, sans doubler", r.map(x => x.a), ["rdv@crematorium.example"]); }
egal("parti d'Outlook, à l'ancien nom", qui([NOM(q(4))], { mails: [M("2", "chambre@funeraire.example", "Chambre funéraire", q(3), "Admission", "Jeanne DUPONT arrive demain")] }), ["Chambre funéraire : nom"]);
egal("les corrections d'avant la mise en service : rien", qui([SBR("2026-12-20T09:00:00Z"), NOM("2026-12-21T09:00:00Z")]), []);
{ const r = K.calculer({ nom: "Jeanne MODÈLE", now, jou: [MAI(q(2), "Forbach", "fermeture du cercueil"), NOM(q(3))] }).R[0], m = K.mail(r, { nom: "Jeanne MODÈLE" }); egal("mairie : une autorisation à refaire, pas une simple correction", [r.aut, /Autorisation à corriger/.test(m.objet), /autorisation est déjà signée/.test(m.pied.join())], [true, true, true]); }
egal("accueil : une ligne par défunt", K.lignes([SBR(q(3)), NOM(q(4)), { ...SBR(q(3)), Title: "Louis DÉMO" }], now).map(l => l.nom), ["Jeanne MODÈLE"]);
if (fautes.length) { console.error("\n❌ " + fautes.length + " à revoir."); process.exit(1); }
console.log("\n✅ Une correction prévient tous : tout est juste.");
