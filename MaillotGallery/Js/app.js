// MaillotGallery : page d'accueil. Charge data.json, affiche les cartes et gère recherche et filtres.
// Dépend de js/commun.js (outils partagés), exercices/s12/debounce.js et exercices/s13/combobox.js.
//
// Les 4 états de l'interface (atelier e3-3) : Chargement, Succès, Vide, Erreur.
// Pas de framework : DOM pur et asynchrone. Aucune donnée n'est stockée dans le navigateur
// (ni localStorage ni cookies), donc le site marche aussi en navigation privée.

const conteneur = document.getElementById("liste-cartes");
const compteur = document.getElementById("compteur");
const champRecherche = document.getElementById("recherche");
const selectClub = document.getElementById("filtre-club");
const selectSaison = document.getElementById("filtre-saison");
const puces = Array.prototype.slice.call(document.querySelectorAll(".puce"));

let maillots = [];
let premierAffichage = true;

/* ---------- Affichage des cartes (état Succès) ---------- */

function creerCarte(m) {
  const club = m.club || m.titre;
  const typeTexte = libelleType(m);
  const saison = m.saison ? "Saison " + m.saison : m.commune;
  const detail = m.sponsor && m.sponsor !== "Aucun"
    ? "Sponsor : " + m.sponsor
    : (m.equipementier ? "Équipementier : " + m.equipementier : m.commune);
  const badge = m.estOuvert === false ? '<span class="badge">Fiche en préparation</span>' : "";

  return '<article class="carte" style="view-transition-name: carte-' + m.id + '">' +
    '<a class="carte-lien" href="detail.html?id=' + m.id + '">' +
      '<div class="photo-cadre">' +
        '<span class="tag">' + typeTexte + '</span>' + badge +
        '<div class="photo">' + htmlPhoto(m) + '</div>' +
      '</div>' +
      '<div class="infos">' +
        '<h3>' + echapper(club) + '</h3>' +
        '<p class="saison">' + echapper(saison) + '</p>' +
        '<p class="detail">' + echapper(detail) + '</p>' +
      '</div>' +
    '</a>' +
  '</article>';
}

function afficherMaillots(liste) {
  conteneur.setAttribute("aria-busy", "false");
  compteur.textContent = liste.length + (liste.length > 1 ? " maillots" : " maillot");
  if (liste.length === 0) {
    conteneur.innerHTML =
      "<div class='etat-vide' role='status'>" +
        "<p>Aucun maillot ne correspond à votre recherche.</p>" +
        "<button class='bouton' type='button' id='reinit'>Réinitialiser les filtres</button>" +
      "</div>";
    document.getElementById("reinit").addEventListener("click", reinitialiser);
    return;
  }
  const html = liste.map(creerCarte).join("");
  const sansMouvement = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // S13-AV2 : transition de vue native (les cartes glissent vers leur nouvelle place)
  if (premierAffichage === false && document.startViewTransition && !sansMouvement) {
    conteneur.classList.remove("entree");
    document.startViewTransition(function () { conteneur.innerHTML = html; });
    return;
  }

  // Premier affichage (ou navigateur sans l'API) : fondu des cartes, pas de « claquement »
  conteneur.innerHTML = html;
  conteneur.classList.add("entree");
  premierAffichage = false;
}

/* ---------- Filtres et recherche ---------- */

function filtreActif(nom) {
  return puces.some(function (p) {
    return p.dataset.filtre === nom && p.getAttribute("aria-pressed") === "true";
  });
}

function appliquerFiltres() {
  const domicile = filtreActif("domicile");
  const exterieur = filtreActif("exterieur");
  const recent = filtreActif("recent");
  const requete = normaliser(champRecherche.value.trim());

  const liste = maillots.filter(function (m) {
    const okType = (!domicile && !exterieur) || (domicile && m.type === "domicile") || (exterieur && m.type === "exterieur");
    const okAnnee = !recent || Number(m.annee) >= 2010;
    const okClub = !selectClub.value || m.club === selectClub.value;
    const okSaison = !selectSaison.value || m.saison === selectSaison.value;
    const texte = normaliser([m.titre, m.club, m.commune, m.saison, m.sponsor, m.equipementier, (m.tags || []).join(" ")].join(" "));
    const okTexte = !requete || texte.indexOf(requete) !== -1;
    return okType && okAnnee && okClub && okSaison && okTexte;
  });
  afficherMaillots(liste);
}

// Remplit les listes « Club » et « Saison » à partir des données (valeurs uniques, triées)
function remplirListes() {
  selectClub.length = 1;   // garde seulement « Tous les clubs » (évite les doublons après « Réessayer »)
  selectSaison.length = 1;
  const clubs = [];
  const saisons = [];
  maillots.forEach(function (m) {
    if (m.club && clubs.indexOf(m.club) === -1) { clubs.push(m.club); }
    if (m.saison && saisons.indexOf(m.saison) === -1) { saisons.push(m.saison); }
  });
  clubs.sort(function (a, b) { return a.localeCompare(b, "fr"); });
  saisons.sort().reverse();
  clubs.forEach(function (c) { selectClub.add(new Option(c, c)); });
  saisons.forEach(function (s) { selectSaison.add(new Option(s, s)); });
}

function brancherFiltres() {
  selectClub.addEventListener("change", appliquerFiltres);
  selectSaison.addEventListener("change", appliquerFiltres);
  document.getElementById("reinit-filtres").addEventListener("click", reinitialiser);
  puces.forEach(function (p) {
    p.addEventListener("click", function () {
      p.setAttribute("aria-pressed", String(p.getAttribute("aria-pressed") !== "true"));
      appliquerFiltres();
    });
  });
  // Combobox accessible (S13-AV1) : suggestions de clubs pendant la saisie
  creerCombobox({
    champ: champRecherche,
    liste: document.getElementById("suggestions"),
    annonce: document.getElementById("annonce-recherche"),
    obtenirSuggestions: function (texte) {
      const requete = normaliser(texte);
      const clubs = [];
      maillots.forEach(function (m) {
        if (m.club && clubs.indexOf(m.club) === -1 && normaliser(m.club).indexOf(requete) !== -1) { clubs.push(m.club); }
      });
      return clubs.slice(0, 6);
    },
    surChoix: appliquerFiltres
  });

  // Anti-rebond (S12-AV1) : le filtre attend 300 ms après la dernière frappe
  champRecherche.addEventListener("input", debounce(appliquerFiltres, 300));
  champRecherche.form.addEventListener("submit", function (e) { e.preventDefault(); });
}

function reinitialiser() {
  puces.forEach(function (p) { p.setAttribute("aria-pressed", "false"); });
  champRecherche.value = "";
  selectClub.value = "";
  selectSaison.value = "";
  appliquerFiltres();
  champRecherche.focus();
}

/* ---------- Formulaire de contact (e3-4) ---------- */

function brancherFormulaire() {
  const formulaire = document.getElementById("form-contact");
  formulaire.addEventListener("submit", function (event) {
    event.preventDefault(); // pas de rechargement de la page

    const nom = document.getElementById("champ-nom").value.trim();
    const message = document.getElementById("champ-message").value.trim();
    if (nom.length === 0 || message.length === 0) {
      return; // les champs sont "required", le navigateur prévient déjà
    }
    document.getElementById("confirmation").hidden = false;
    formulaire.reset();
  });
}

/* ---------- Chargement avec les 4 états ---------- */

async function chargerMaillots() {
  // État 1 : Chargement (Loading)
  conteneur.setAttribute("aria-busy", "true");
  compteur.textContent = "";
  // Skeleton : des rectangles gris qui pulsent (le texte reste pour les lecteurs d'écran)
  premierAffichage = true;
  conteneur.classList.remove("entree");
  conteneur.innerHTML = "<p class='etat-chargement' role='status'>Chargement des données en cours...</p>" +
    "<div class='carte-squelette' aria-hidden='true'></div>".repeat(8);

  try {
    const reponse = await fetch(URL_DONNEES);
    if (!reponse.ok) {
      throw new Error("Erreur de chargement : code HTTP " + reponse.status);
    }
    const donnees = await reponse.json();

    // État 3 : Vide (Empty)
    if (!Array.isArray(donnees) || donnees.length === 0) {
      conteneur.setAttribute("aria-busy", "false");
      conteneur.innerHTML = "<p class='etat-vide' role='status'>Aucun maillot enregistré pour le moment.</p>";
      return;
    }

    // État 2 : Succès (Success)
    maillots = donnees;
    remplirListes();
    appliquerFiltres();
  } catch (erreur) {
    // État 4 : Erreur (Error)
    // Seule trace technique gardée en console : utile pour comprendre une panne (Live Server éteint, fichier absent)
    console.error("Détail technique :", erreur);
    conteneur.setAttribute("aria-busy", "false");
    conteneur.innerHTML =
      "<div class='etat-erreur' role='alert'>" +
        "<p>Impossible de charger les données.</p>" +
        "<p>Vérifiez votre connexion internet, puis réessayez.</p>" +
        "<button class='bouton' type='button' id='reessayer'>Réessayer</button>" +
      "</div>";
    document.getElementById("reessayer").addEventListener("click", chargerMaillots);
  }
}

// Lancement automatique au chargement du script
brancherFiltres();
brancherFormulaire();
chargerMaillots();
