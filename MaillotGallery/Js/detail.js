// MaillotGallery : page de détail d'un maillot (écran 2 du brief).
// L'identifiant vient de l'adresse : detail.html?id=3. Les données viennent de data.json (js/commun.js).
// 4 états : Chargement, Succès, Fiche introuvable (id absent ou inconnu), Erreur de chargement.
// Dépend de js/commun.js. Aucune donnée n'est stockée dans le navigateur.

const zoneFiche = document.getElementById("contenu-fiche");
const pageFiche = document.getElementById("fiche");

// Remplace le contenu de la page et libère l'état « occupé » pour les lecteurs d'écran
function afficher(html) {
  zoneFiche.innerHTML = html;
  pageFiche.setAttribute("aria-busy", "false");
}

// Lien vers un autre maillot (précédent ou suivant), vide s'il n'y en a pas
function lienVoisin(m, sens) {
  if (!m) { return "<span></span>"; }
  const fleche = sens === "prec" ? "&larr; " : "";
  const flecheFin = sens === "suiv" ? " &rarr;" : "";
  return '<a class="voisin" href="detail.html?id=' + m.id + '">' + fleche +
    echapper(m.club + " " + (m.saison || "")) + flecheFin + "</a>";
}

function afficherFiche(m, precedent, suivant) {
  const club = m.club || m.titre;
  const sponsor = m.sponsor && m.sponsor !== "Aucun" ? m.sponsor : "Aucun sponsor";
  const lignes = [
    ["Club", club],
    ["Ville", m.commune],
    ["Saison", m.saison],
    ["Type", libelleType(m)],
    ["Sponsor", sponsor],
    ["Équipementier", m.equipementier]
  ].filter(function (l) { return l[1]; });

  const faits = lignes.map(function (l) {
    return "<div><dt>" + l[0] + "</dt><dd>" + echapper(l[1]) + "</dd></div>";
  }).join("");

  const tags = (m.tags || []).map(function (t) {
    return '<li class="mot-cle">' + echapper(t) + "</li>";
  }).join("");

  const preparation = m.estOuvert === false
    ? '<p class="avis-preparation">Cette fiche est en préparation : certaines informations peuvent évoluer.</p>'
    : "";

  document.title = club + (m.saison ? " " + m.saison : "") + " | MaillotGallery";

  afficher(
    '<article class="fiche animation-entree">' +
      '<div class="photo-cadre fiche-photo">' +
        '<span class="tag">' + libelleType(m) + "</span>" +
        '<div class="photo">' + htmlPhoto(m) + "</div>" +
      "</div>" +
      '<div class="fiche-texte">' +
        "<h1>" + echapper(club) + (m.saison ? ", saison " + echapper(m.saison) : "") + "</h1>" +
        preparation +
        '<h2 class="invisible">Informations</h2>' +
        '<dl class="faits">' + faits + "</dl>" +
        (m.description ? "<h2>L'anecdote</h2><p class='anecdote'>" + echapper(m.description) + "</p>" : "") +
        (tags ? '<ul class="mots-cles" aria-label="Mots-clés">' + tags + "</ul>" : "") +
        '<a class="bouton bouton-primaire" href="index.html#collection">Retour à la liste</a>' +
      "</div>" +
    "</article>" +
    '<nav class="voisins" aria-label="Autres maillots">' + lienVoisin(precedent, "prec") + lienVoisin(suivant, "suiv") + "</nav>"
  );
}

function afficherIntrouvable() {
  document.title = "Fiche introuvable | MaillotGallery";
  afficher(
    "<div class='etat-erreur' role='alert'>" +
      "<p>Ce maillot n'existe pas ou plus.</p>" +
      "<p>Retournez à la collection pour choisir un autre maillot.</p>" +
      "<a class='bouton' href='index.html#collection'>Voir la collection</a>" +
    "</div>"
  );
}

async function chargerFiche() {
  // État 1 : Chargement
  pageFiche.setAttribute("aria-busy", "true");
  zoneFiche.innerHTML = "<p class='etat-chargement' role='status'>Chargement de la fiche en cours...</p>";

  try {
    const reponse = await fetch(URL_DONNEES);
    if (!reponse.ok) {
      throw new Error("Erreur de chargement : code HTTP " + reponse.status);
    }
    const donnees = await reponse.json();

    // Lecture de l'identifiant dans l'adresse (ex. ?id=3). Un id absent ou invalide donne NaN.
    const id = Number(new URLSearchParams(window.location.search).get("id"));
    const position = donnees.findIndex(function (m) { return m.id === id; });

    // État 3 : fiche introuvable
    if (!Array.isArray(donnees) || position === -1) {
      afficherIntrouvable();
      return;
    }

    // État 2 : Succès
    afficherFiche(donnees[position], donnees[position - 1], donnees[position + 1]);
  } catch (erreur) {
    // État 4 : Erreur
    console.error("Détail technique :", erreur);
    afficher(
      "<div class='etat-erreur' role='alert'>" +
        "<p>Impossible de charger la fiche.</p>" +
        "<p>Vérifiez votre connexion internet, puis réessayez.</p>" +
        "<button class='bouton' type='button' id='reessayer'>Réessayer</button>" +
      "</div>"
    );
    document.getElementById("reessayer").addEventListener("click", chargerFiche);
  }
}

chargerFiche();
