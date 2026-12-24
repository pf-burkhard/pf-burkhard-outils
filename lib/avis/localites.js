/* Localités de l'avis : une liste, ou du texte séparé par des virgules ; cinq au plus, sans doublon. */
const localitesDe = d => [...new Set((Array.isArray(d.localites) ? d.localites : String(d.localites || "").split(",")).map(x => String(x ?? "").replace(/\s+/g, " ").trim()).filter(Boolean))].slice(0, 5);
/* Celles que l'appli connaît déjà, sans rien demander : la commune de parution, puis le domicile. Jamais l'hôpital, l'église ni la naissance. cap : la fonction de l'appli qui met les majuscules. */
const localitesAuto = (d, cap = x => x) => localitesDe({ localites: [d.parCommune, d.domicile || (d.lieuOn && d.lieuType === "dom" ? d.lieuCommune : "")].map(x => cap(String(x || ""))) });
