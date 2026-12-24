/* Aucun vrai nom dans ce dépôt public (23/12/2026). Lancer : node controle/aucun-nom.js
   Ce contrôle ne connaît PAS les vrais noms : il refuse tout ce qui ressemble à une personne et n'est pas dans les exemples inventés.
     1. « Prénom NOM » ou « NOM Prénom » dont le NOM n'est pas inventé   2. un prénom courant écrit seul (les saints des églises passent)
     3. « M. / Mme NOM »   4. une adresse mail nominative de l'agence   5. un portable qui n'est pas un exemple
     6. une page qui se sert de l'équipe sans charger lib/equipe.js
   Il regarde tout le texte (code, commentaires, noms de fichiers), pas les images ni l'intérieur des PDF et Word : à relire à l'œil.
   Les personnes viennent de lib/equipe.js. En exemple : un prénom de INVENTES_P + un NOM de INVENTES_N. Dans un commentaire : « l'agence ».
   Un mot technique en majuscules pris à tort pour un nom : l'ajouter à MOTS. */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const E = s => new Set(s.trim().split(/\s+/));
const INVENTES_N = E("EXEMPLE MODÈLE MODELE DÉMO DEMO ESSAI SPÉCIMEN SPECIMEN TEST ARCHIVE CONTROLE NOM DUPONT DURAND MARTIN MOREAU LAMBERT MULLER");
const INVENTES_P = E("Alex Sam Camille Luc Alix Sacha Rose Hugo Marc Jean Jeanne Marie Paul Anne Louis Lucie Henri Claire Odile Odette Émile Hélène Julien Roger Simone Simon Yvette Yves Gilbert Agnès Alice André Rémi Léa Léo Prénom");
/* mots en majuscules qui suivent ou précèdent un mot à majuscule sans être un nom de personne */
const MOTS = E("AVA AGIRA AUJOURD'HUI APRÈS CONSEIL EPR MAI MAIL MOT PORT PRISE REL DU DE SBR SCAN ABS CHRIST ZAMAK DETAIL PUIS UNE URNE COPIE MÊMES TOUT EHPAD SOS LANTZ FORBACH NÉE NON OUI");
/* 200 prénoms courants en France, liste générale */
const COURANTS = E(`Adam Adèle Adrien Alain Albert Alexandre Alexis Alfred Aline Amandine Amélie Anaïs Andrée Angélique Annie Anthony Antoine Antonio Arnaud Arthur Audrey Aurélie Aurélien
 Baptiste Béatrice Benjamin Benoît Bernadette Bernard Brigitte Bruno Carole Caroline Catherine Cécile Cédric Céline Chantal Charles Charlotte Chloé Christelle Christian Christiane Christine Christophe Clément Colette Corinne
 Daniel Danielle David Delphine Denis Denise Didier Dominique Dylan Édith Élodie Emma Emmanuel Enzo Éric Estelle Eugène Eva Fabien Fabienne Fabrice Fernand Florence Florian Francis Franck François Françoise Frédéric
 Gabriel Gaëlle Geneviève Georges Gérard Germaine Ginette Guillaume Guy Hervé Hugues Isabelle Jacqueline Jacques Jérémy Jérôme une remplaçante Joël Joëlle Jonathan Joseph Josette Josiane Julie Juliette Justine
 Karine Kevin Laetitia Laura Laurence Laurent Liliane Lionel Loïc Lucas Lucien Lucienne Ludovic Lydie Madeleine Manon Marcel Marcelle Marguerite Martine Mathieu Maurice Maxime Mélanie Michel Michèle Micheline Mickaël Monique Morgane Muriel
 Nadine Nathalie Nathan Nicolas Nicole Noémie Océane Olivier Pascal Pascale Patrice Patricia Patrick Paulette Philippe Pierre Quentin Raymond Raymonde Régine Rémy René Renée Richard Robert Roland Romain
 Sabrina Samuel Sandra Sandrine Sébastien Serge Séverine Solange Sophie Stéphane Stéphanie Suzanne Sylvain Sylvie Théo Thérèse Thibault Thierry Thomas Valérie Vanessa Véronique Victor Vincent Virginie Viviane Xavier Yann Yolande Yvonne`);
const PASSE = /^(lib\/(pdfjs|tesseract|police)\/|necro\/communes-fr\.js|controle\/aucun-nom\.js)/, MAILS = /^(contact|factures|rappels|prenom|nom|vous)$/i;
const maj = "[A-ZÀ-ÖØ-ÞŒ]", min = "[a-zà-öø-ÿœ]", bord = "(?<![A-Za-zÀ-ÿŒœ@])", fin = "(?![A-Za-zÀ-ÿŒœ])";
const PN = new RegExp(`${bord}(${maj}${min}+(?:-${maj}${min}+)?) (${maj}{2}[A-ZÀ-ÞŒ'’-]*)${fin}`, "g"), NP = new RegExp(`${bord}(${maj}{3}[A-ZÀ-ÞŒ'’-]*) (${maj}${min}{2,})${fin}`, "g");
/* lieux qui portent un prénom */
const LIEUX = /Marie-Madeleine|Robert-Pax|Bois Richard|Verrerie Sophie|Évangélique Baptiste|Jean Baptiste|Marie-Thérèse|Marie Thérèse/g;
const SEUL = new RegExp(`(Saintes? |Saintes?-|Saints? |Saints?-|St-|St |Saints ${maj}${min}+ et |rue |place )?${bord}(${maj}${min}{2,})${fin}`, "g");
const CIV = new RegExp(`${bord}(?:M\\.|Mme|Mlle|Monsieur|Madame) (${maj}[A-Za-zÀ-ÿŒœ'’-]+)`, "g");
const enTete = m => m.toLowerCase().replace(/(^|-)./g, x => x.toUpperCase());

function regarder(texte) {
  const F = [];
  texte.replace(/data:[\w/+.-]+;base64,[\w+/=]+/g, "").split("\n").forEach((l, i) => {
    const dire = (q, v) => F.push({ ligne: i + 1, quoi: q, vu: v });
    for (const m of l.matchAll(PN)) if (!INVENTES_N.has(m[2]) && !MOTS.has(m[2]) && !(m[2] === "BURKHARD" && /^(Funèbres|Suivi)$/.test(m[1])) && !(INVENTES_N.has(m[1].toUpperCase())) && (COURANTS.has(m[1]) || INVENTES_P.has(m[1]) || m[2] === "BURKHARD" || m[2].length > 3) && !/^(Étape|Etape|Dans|Les|Même|Puis|Tout|Frau|Prochain|Stock|Remettre|Facture|Mail|Parution)$/.test(m[1])) dire("Prénom NOM", m[0]);
    for (const m of l.matchAll(NP)) if (COURANTS.has(m[2]) || (INVENTES_P.has(m[2]) && !INVENTES_N.has(m[1]) && !MOTS.has(m[1]))) dire("NOM Prénom", m[0]);
    for (const m of l.replace(LIEUX, x => "_".repeat(x.length)).matchAll(SEUL)) if (!m[1] && COURANTS.has(m[2]) && !new RegExp("^ (" + [...INVENTES_N].join("|") + ")").test(l.slice(m.index + m[0].length)) && !/(Saints?|Saintes?)[ -][\wÀ-ÿ -]*$/.test(l.slice(Math.max(0, m.index - 30), m.index))) dire("prénom", m[2]);
    for (const m of l.matchAll(CIV)) if (!INVENTES_N.has(m[1].toUpperCase()) && !INVENTES_P.has(m[1]) && !MOTS.has(m[1].toUpperCase()) && !COURANTS.has(m[1]) && !/^(Nom|Mme|Mr|Madame|Monsieur|Mlle|Le|La|Xxxx)$/.test(m[1])) dire("civilité + nom", m[0]);
    for (const m of l.matchAll(/([\w.%+-]+)@pf-burkhard\.fr/gi)) if (!MAILS.test(m[1])) dire("adresse nominative", m[0]);
    for (const m of l.matchAll(/(?<!\d)0[67](?:[ .]?\d\d){4}(?!\d)/g)) if (!/^06 ?00 ?00 ?00|^06 ?12 ?34 ?56 ?78/.test(m[0])) dire("portable", m[0]);
  });
  return F;
}
module.exports = { regarder };
if (require.main === module) {
  let n = 0; const dit = (f, x) => { n++; if (n <= 60) console.log(`❌ ${f}:${x.ligne} · ${x.quoi} : ${x.vu}`); };
  for (const f of cp.execSync("git ls-files -co --exclude-standard", { cwd: ROOT }).toString().trim().split("\n")) {
    if (PASSE.test(f) || !fs.existsSync(path.join(ROOT, f))) continue;
    regarder(f.replace(/[_/.-]/g, " ")).forEach(x => dit(f, { ...x, ligne: 0 }));
    if (!/\.(html|js|css|md|yml|json|txt|csv|svg)$/i.test(f)) continue;
    const t = fs.readFileSync(path.join(ROOT, f), "utf8");
    regarder(t).forEach(x => dit(f, x));
    if (/\.html$/.test(f) && /src="(\.\.\/)?lib\//.test(t) && !/lib\/equipe\.js/.test(t)) dit(f, { ligne: 0, quoi: "équipe", vu: "lib/equipe.js n'est pas chargé en tête" });
  }
  if (n) { console.log(`\n${n} passage(s) à revoir : ce dépôt est public. Voir l'en-tête de controle/aucun-nom.js.`); process.exit(1); }
  console.log("✅ Aucun nom de personne dans le code public.");
}
