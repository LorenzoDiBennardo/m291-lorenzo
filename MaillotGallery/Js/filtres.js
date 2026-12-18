// MaillotGallery : page Filtres (écran 3 du brief).
// Choix : club, saison, type (domicile / extérieur) et saisons récentes. « Appliquer » renvoie vers la
// page d'accueil avec les choix dans l'adresse (index.html?club=...&saison=...), que app.js relit.
// Dépend de js/commun.js. Aucune donnée n'est stockée dans le navigateur.

const zoneFiltres = document.getElementById("contenu-filtres");
const pageFiltres = document.getElementById("filtres");

// Valeurs uniques d'un champ de data.json, triées (liste Club ou Saison)
function valeursUniques(donnees, champ) {
  const valeurs = [];
  donnees.forEach(function (m) {
    if (m[champ] && valeurs.indexOf(m[champ]) === -1) { valeurs.push(m[champ]); }
  });
  return valeurs;
}

function options(valeurs, choisie) {
  return valeurs.map(function (v) {
    return '<option value="' + echapper(v) + '"' + (v === choisie ? " selected" : "") + ">" + echapper(v) + "</option>";
  }).join("");
}

function afficherFormulaire(donnees) {
  const params = new URLSearchParams(window.location.search);   // filtres déjà actifs sur l'accueil
  const clubs = valeursUniques(donnees, "club").sort(function (a, b) { return a.localeCompare(b, "fr"); });
  const saisons = valeursUniques(donnees, "saison").sort().reverse();
  const type = params.get("type");

  zoneFiltres.innerHTML =
    '<form id="form-filtres" class="form-filtres animation-entree">' +
      '<input type="hidden" name="q" value="' + echapper(params.get("q") || "") + '">' +
      '<label for="club">Club</label>' +
      '<select id="club" name="club"><option value="">Tous les clubs</option>' + options(clubs, params.get("club")) + "</select>" +
      '<label for="saison">Saison</label>' +
      '<select id="saison" name="saison"><option value="">Toutes les saisons</option>' + options(saisons, params.get("saison")) + "</select>" +
      '<fieldset><legend>Type de maillot</legend>' +
        '<label class="choix"><input type="radio" name="type" value="" ' + (!type ? "checked" : "") + '> Tous</label>' +
        '<label class="choix"><input type="radio" name="type" value="domicile" ' + (type === "domicile" ? "checked" : "") + '> Domicile</label>' +
        '<label class="choix"><input type="radio" name="type" value="exterieur" ' + (type === "exterieur" ? "checked" : "") + '> Extérieur</label>' +
      "</fieldset>" +
      '<label class="choix"><input type="checkbox" name="recent" value="1" ' + (params.get("recent") === "1" ? "checked" : "") + '> Seulement les saisons 2010 et après</label>' +
      '<div class="actions-filtres">' +
        '<button class="bouton bouton-primaire" type="submit">Appliquer les filtres</button>' +
        '<button class="bouton" type="button" id="reinit-form">Réinitialiser</button>' +
      "</div>" +
    "</form>";
  pageFiltres.setAttribute("aria-busy", "false");

  const formulaire = document.getElementById("form-filtres");

  // Appliquer : on garde seulement les champs remplis et on renvoie vers la collection
  formulaire.addEventListener("submit", function (event) {
    event.preventDefault();
    const choix = new URLSearchParams();
    new FormData(formulaire).forEach(function (valeur, nom) {
      if (valeur) { choix.set(nom, valeur); }
    });
    const texte = choix.toString();
    window.location.href = "index.html" + (texte ? "?" + texte : "") + "#collection";
  });

  // Réinitialiser : vide tous les champs (sans quitter la page)
  document.getElementById("reinit-form").addEventListener("click", function () {
    formulaire.reset();
    document.getElementById("club").value = "";
    document.getElementById("saison").value = "";
    formulaire.querySelector('input[name="type"][value=""]').checked = true;   // « Tous »
    formulaire.elements.recent.checked = false;
    formulaire.elements.q.value = "";
  });
}

async function chargerFiltres() {
  pageFiltres.setAttribute("aria-busy", "true");
  zoneFiltres.innerHTML = "<p class='etat-chargement' role='status'>Chargement des filtres en cours...</p>";
  try {
    const reponse = await fetch(URL_DONNEES);
    if (!reponse.ok) {
      throw new Error("Erreur de chargement : code HTTP " + reponse.status);
    }
    const donnees = await reponse.json();
    if (!Array.isArray(donnees) || donnees.length === 0) {
      pageFiltres.setAttribute("aria-busy", "false");
      zoneFiltres.innerHTML = "<p class='etat-vide' role='status'>Aucun filtre disponible pour le moment.</p>";
      return;
    }
    afficherFormulaire(donnees);
  } catch (erreur) {
    console.error("Détail technique :", erreur);
    pageFiltres.setAttribute("aria-busy", "false");
    zoneFiltres.innerHTML =
      "<div class='etat-erreur' role='alert'>" +
        "<p>Impossible de charger les filtres.</p>" +
        "<p>Vérifiez votre connexion internet, puis réessayez.</p>" +
        "<button class='bouton' type='button' id='reessayer'>Réessayer</button>" +
      "</div>";
    document.getElementById("reessayer").addEventListener("click", chargerFiltres);
  }
}

chargerFiltres();
