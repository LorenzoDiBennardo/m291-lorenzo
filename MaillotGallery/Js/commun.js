// MaillotGallery : fonctions partagées par la page d'accueil (app.js) et la page de détail (detail.js).
// Ce fichier doit être chargé AVANT app.js et detail.js.

// Adresse du fichier de données, relative à la page qui le charge
const URL_DONNEES = "./data.json";

// Photos réellement présentes dans le dossier images/.
// Quand tu ajoutes une photo, ajoute son nom ici : sinon la carte affiche un dessin de secours
// (et le navigateur ne cherche pas un fichier qui n'existe pas, donc pas d'erreur 404 en console).
const PHOTOS_PRESENTES = new Set([
  "images/ac-milan-2002-03.jpg",
  "images/ajax-1994-95.jpg",
  "images/allemagne-2014.jpg",
  "images/argentine-1986.jpg",
  "images/argentine-2022.jpg",
  "images/arsenal-2003-04.jpg",
  "images/bayern-munich-2012-13.jpg",
  "images/borussia-dortmund-2012-13.jpg",
  "images/bresil-1970.jpg",
  "images/bresil-2002.jpg",
  "images/chelsea-2011-12.jpg",
  "images/espagne-2010.jpg",
  "images/fc-barcelone-2008-09.jpg",
  "images/france-2018.jpg",
  "images/fc-barcelone-2014-15.jpg",
  "images/france-1998.jpg",
  "images/inter-milan-2009-10.jpg",
  "images/italie-2006.jpg",
  "images/juventus-2017-18.jpg",
  "images/liverpool-2004-05.jpg",
  "images/liverpool-2018-19.jpg",
  "images/manchester-city-2011-12.jpg",
  "images/manchester-united-1995-96.jpg",
  "images/manchester-united-1998-99.jpg",
  "images/manchester-united-2007-08.jpg",
  "images/pays-bas-1988.jpg",
  "images/portugal-2016.jpg",
  "images/psg-2010-11.jpg",
  "images/real-madrid-2001-02.jpg",
  "images/real-madrid-2023-24.jpg",
  "images/suisse-2021.jpg",
  "images/suisse-2022.jpg"
]);

/* ---------- Outils ---------- */

function echapper(texte) {
  return String(texte)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normaliser(texte) {
  return String(texte).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

// Couleurs du dessin de secours, déduites du premier tag (la couleur du maillot).
const COULEURS = {
  "blanc": { base: "#ffffff", trim: "#222222" },
  "rouge": { base: "#d32f2f", trim: "#ffffff" },
  "bleu": { base: "#1e4fa3", trim: "#ffffff" },
  "bleu-marine": { base: "#00235a", trim: "#e30613" },
  "bleu-ciel": { base: "#6cabdd", trim: "#ffffff" },
  "jaune": { base: "#f7d117", trim: "#1a1a1a" },
  "orange": { base: "#f28c28", trim: "#1a1a1a" },
  "noir": { base: "#1a1a1a", trim: "#d32f2f" },
  "gris": { base: "#9aa0a6", trim: "#1a1a1a" },
  "blaugrana": { base: "#a50044", trim: "#f2c200", rayures: "#004d98" },
  "rayures": { base: "#ffffff", trim: "#111111", rayures: "#111111" },
  "ciel-et-blanc": { base: "#ffffff", trim: "#111111", rayures: "#75aadb" },
  "bleu-et-noir": { base: "#0a3a82", trim: "#111111", rayures: "#111111" },
  "rouge-et-noir": { base: "#d32f2f", trim: "#111111", rayures: "#111111" },
  "blanc-et-rouge": { base: "#ffffff", trim: "#d32f2f" }
};
const COULEUR_DEFAUT = { base: "#e5e5e5", trim: "#222222" };
const CONTOUR_MAILLOT = "M62 18 L22 42 L6 86 L40 100 L46 84 L46 186 L154 186 L154 84 L160 100 L194 86 L178 42 L138 18 Q100 46 62 18 Z";

function dessinMaillot(m) {
  const c = COULEURS[(m.tags && m.tags[0]) || ""] || COULEUR_DEFAUT;
  let rayures = "";
  if (c.rayures) {
    [24, 68, 112, 156].forEach(function (x) {
      rayures += '<rect x="' + x + '" y="0" width="22" height="200" fill="' + c.rayures + '"/>';
    });
  }
  const id = "d" + m.id;
  return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
    '<defs><clipPath id="' + id + '"><path d="' + CONTOUR_MAILLOT + '"/></clipPath></defs>' +
    '<g clip-path="url(#' + id + ')"><rect width="200" height="200" fill="' + c.base + '"/>' + rayures +
    '<path d="M6 86 L40 100" stroke="' + c.trim + '" stroke-width="8"/>' +
    '<path d="M194 86 L160 100" stroke="' + c.trim + '" stroke-width="8"/>' +
    '<path d="M62 18 Q100 46 138 18" fill="none" stroke="' + c.trim + '" stroke-width="8" stroke-linecap="round"/></g>' +
    '<path d="' + CONTOUR_MAILLOT + '" fill="none" stroke="#000" stroke-width="4" stroke-linejoin="round"/></svg>';
}


// Libellé du type de maillot
function libelleType(m) {
  return m.type === "exterieur" ? "Extérieur" : "Domicile";
}

// Texte alternatif d'une photo de maillot
function texteAlternatif(m) {
  const club = m.club || m.titre;
  return "Maillot " + libelleType(m).toLowerCase() + " de " + club + (m.saison ? ", saison " + m.saison : "");
}

// Photo du maillot (si le fichier existe) par-dessus le dessin de secours.
// Le dessin est masqué en CSS dès que l'image est là (img ~ svg), et l'image se retire si elle ne charge pas.
function htmlPhoto(m) {
  const img = m.image && PHOTOS_PRESENTES.has(m.image)
    ? '<img src="' + echapper(m.image) + '" alt="' + echapper(texteAlternatif(m)) + '" loading="lazy" onerror="this.remove()">'
    : "";
  return img + dessinMaillot(m);
}
