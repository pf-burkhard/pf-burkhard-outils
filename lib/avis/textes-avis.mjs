/* Les textes de l'avis : le mail de l'appli, Facebook et WhatsApp. Une seule version, pour l'appli et pour le site.
   29/12/2026 (l'agence, sur le premier vrai mail reçu) : UN SEUL texte. Ce qui part sur WhatsApp est ce qui se publie sur Facebook.
   F = la fiche envoyée au site (civilite, prenom, nom, nomNaissance, localites, quand, ou, accord).
   Les localités sont sur l'affiche, pas dans le texte de Facebook (l'agence, 29/12/2026).
   quand et ou viennent du texte final de l'affiche, corrections à la main comprises : le texte ne dit jamais autre chose que l'image.
   L = { hommage, avis } : les adresses connues AVANT l'envoi. Vides tant que le vrai site n'est pas ouvert.
       hommage : adresseHommage(SITE, id), seulement si la famille veut l'espace hommage ; avis : la page de l'avis, seulement si elle accepte le site.
   Jamais le lien privé de la famille : ce mail est fait pour être transféré. Aucune dépendance. */

/* Le gras de Facebook, comme sur les avis déjà publiés sur la page (l'agence, 29/12/2026 : « il n'y a plus la bonne mise en forme Facebook »).
   Facebook ne garde pas le gras d'un mail : ce sont d'autres caractères, le gras suit donc la copie. Une lettre avec accent reste normale :
   posé sur une majuscule en gras, l'accent disparaît sur iPhone (« DECES »). */
const GRAS = { A: 0x1D400, a: 0x1D41A, 0: 0x1D7CE };
export const gras = t => String(t ?? "").normalize("NFC").replace(/[A-Za-z0-9]/g, c => String.fromCodePoint(/[A-Z]/.test(c) ? GRAS.A + c.charCodeAt(0) - 65 : /[a-z]/.test(c) ? GRAS.a + c.charCodeAt(0) - 97 : GRAS[0] + +c));

export function textesAvis(F, L = {}) {
  const nom = [F.civilite, F.prenom, F.nom].filter(Boolean).join(" "), ne = F.nomNaissance ? `${F.civilite === "Madame" ? "Née" : "Né"} ${gras(F.nomNaissance)}` : "";
  const site = !!(F.accord && F.accord.site), fb = !!(F.accord && F.accord.facebook), hommage = site && L.hommage || "", avis = site && !hommage && L.avis || "";
  const lien = hommage || avis, phrase = hommage ? "Laissez un mot à sa famille :" : avis ? "L'avis en ligne :" : "";
  const bas = lien ? [phrase, lien].join("\n") : "";
  const bloc = (...p) => p.map(x => x.filter(Boolean).join("\n")).filter(Boolean).join("\n\n");
  return {
    nom, lien, titreLien: hommage ? "Son espace hommage" : avis ? "Son avis en ligne" : "",
    facebook: fb ? bloc([`🕊️ ${gras("AVIS DE DÉCÈS")}`], [gras([F.prenom, F.nom].filter(Boolean).join(" ")), ne], ["Sincères condoléances à sa famille et à ses proches."], [bas]) : "",
  };
}
/* un message prêt, sans numéro : la personne choisit elle-même à qui l'envoyer, rien ne part tout seul. Un lien WhatsApp ne porte que du texte, jamais d'image.
   Forme longue : la courte (wa.me) change parfois les emojis en « ? » en route. */
export const lienWhatsApp = texte => "https://api.whatsapp.com/send?text=" + encodeURIComponent(texte);

const h = t => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\n/g, "<br>");
/* Ce qui suit « Voici l'avis de décès de … » dans le mail d'aujourd'hui. affiche : vrai si l'image jointe « cid:affiche » est prête.
   copier : l'adresse de la page copier/ de l'appli ; sans elle, pas de bouton « Copier ».
   Tableaux et styles dans les balises : Outlook et Gmail ne lisent que ça. */
export function suiteDuMail(F, L = {}, { affiche = true, correction = false, copier = "" } = {}) {
  const T = textesAvis(F, L), carte = (titre, dedans) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;margin:0 0 14px;background:#EFEBE3;border-radius:12px"><tr><td style="padding:14px"><div style="font-size:13pt;font-weight:bold;color:#1D1D1F;margin:0 0 6px">${titre}</div>${dedans}</td></tr></table>`;
  const texte = t => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FFFFFF;border-radius:8px"><tr><td style="padding:12px 14px;font-size:11.5pt;line-height:1.45;color:#1D1D1F">${h(t)}</td></tr></table>`;
  const S = [];
  if (correction) S.push(`<div style="max-width:492px;margin:0 0 14px;padding:12px 14px;background:#FFF4D6;border-radius:12px;font-size:12pt;color:#1D1D1F"><b>Avis corrigé.</b> ${T.lien ? "Le site suit tout seul, le lien ne change pas. " : ""}À remplacer aussi : ${T.facebook ? "Facebook, " : ""}la vitrine et le plexi.</div>`);
  /* adresse écrite sans « https:// » pour tenir sur une ligne de téléphone ; le lien, lui, est complet : un appui long le copie en entier */
  if (T.lien) S.push(carte(T.titreLien, `<a href="${h(T.lien)}" style="font-size:12pt;color:#0B57A4;word-break:break-all">${h(T.lien.replace(/^https:\/\//, ""))}</a>`));
  if (affiche) S.push(`<div style="margin:0 0 14px"><img src="cid:affiche" width="300" alt="Avis de décès de ${h(T.nom)}" style="display:block;width:300px;max-width:100%;height:auto;border:1px solid #D9D3C7"></div>`);
  /* deux boutons, sans le mot WhatsApp (l'agence, 29/12/2026). « Copier » ouvre la page copier/ : un mail ne sait pas copier tout seul. Le texte y va après #, jamais lu par un serveur. */
  const bouton = (nom, lien, fond, encre) => `<td width="48%" align="center" bgcolor="${fond}" style="border:1px solid #0B6E4F;border-radius:10px"><a href="${h(lien)}" style="display:block;padding:14px 6px;font-size:13pt;font-weight:bold;color:${encre};text-decoration:none">${nom}</a></td>`;
  if (T.facebook) S.push(carte("Texte à copier sur Facebook", texte(T.facebook) + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:10px 0 0"><tr>${copier ? bouton("Copier", copier + "#" + encodeURIComponent(T.facebook), "#FFFFFF", "#0B6E4F") + '<td width="4%" style="font-size:1px">&nbsp;</td>' : ""}${bouton("Envoyer", lienWhatsApp(T.facebook), "#0B6E4F", "#FFFFFF")}</tr></table>`));
  return S.join("");
}
