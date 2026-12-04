// S13-AV1 : composant Combobox accessible (WAI-ARIA 1.2, « editable combobox with list autocomplete »).
//
// Rôles et attributs utilisés :
//   - le champ de saisie : role="combobox", aria-autocomplete="list", aria-expanded, aria-controls,
//     aria-activedescendant (l'option « active » sans déplacer le focus clavier)
//   - la liste : role="listbox"
//   - chaque suggestion : role="option", un id unique et aria-selected
//   - une zone aria-live annonce le nombre de suggestions aux lecteurs d'écran
//
// Clavier : Flèche bas / haut = parcourir, Entrée = choisir, Échap = fermer (ou vider le champ si déjà fermé).
//
// Utilisation (voir app.js) :
//   creerCombobox({ champ, liste, annonce, obtenirSuggestions: function (texte) { return [...]; }, surChoix: function (texte) {} });

function creerCombobox(options) {
  const champ = options.champ;
  const liste = options.liste;
  const annonce = options.annonce;
  let suggestions = [];
  let actif = -1;

  champ.setAttribute("role", "combobox");
  champ.setAttribute("aria-autocomplete", "list");
  champ.setAttribute("aria-expanded", "false");
  champ.setAttribute("aria-controls", liste.id);
  liste.setAttribute("role", "listbox");

  function ouvert() {
    return !liste.hidden;
  }

  function fermer() {
    liste.hidden = true;
    champ.setAttribute("aria-expanded", "false");
    champ.removeAttribute("aria-activedescendant");
    actif = -1;
  }

  function activer(index) {
    const options = liste.querySelectorAll('[role="option"]');
    options.forEach(function (o) { o.setAttribute("aria-selected", "false"); });
    actif = index;
    if (index >= 0) {
      options[index].setAttribute("aria-selected", "true");
      champ.setAttribute("aria-activedescendant", options[index].id);
      options[index].scrollIntoView({ block: "nearest" });
    } else {
      champ.removeAttribute("aria-activedescendant");
    }
  }

  function choisir(index) {
    champ.value = suggestions[index];
    fermer();
    options.surChoix(suggestions[index]);
  }

  function afficher() {
    const texte = champ.value.trim();
    suggestions = texte ? options.obtenirSuggestions(texte) : [];
    if (suggestions.length === 0) {
      fermer();
      annonce.textContent = texte ? "Aucune suggestion." : "";
      return;
    }
    liste.innerHTML = suggestions.map(function (s, i) {
      return '<li role="option" id="' + liste.id + '-' + i + '" aria-selected="false">' + s + '</li>';
    }).join("");
    liste.hidden = false;
    champ.setAttribute("aria-expanded", "true");
    actif = -1;
    annonce.textContent = suggestions.length + (suggestions.length > 1 ? " suggestions disponibles." : " suggestion disponible.");
  }

  champ.addEventListener("input", afficher);

  champ.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!ouvert()) { afficher(); }
      if (suggestions.length) { activer((actif + 1) % suggestions.length); }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (ouvert() && suggestions.length) { activer(actif <= 0 ? suggestions.length - 1 : actif - 1); }
    } else if (e.key === "Enter" && ouvert() && actif >= 0) {
      e.preventDefault();
      choisir(actif);
    } else if (e.key === "Escape") {
      if (ouvert()) { fermer(); } else { champ.value = ""; champ.dispatchEvent(new Event("input", { bubbles: true })); }
    }
  });

  // mousedown (et non click) : le champ ne perd pas le focus avant le choix
  liste.addEventListener("mousedown", function (e) {
    const cible = e.target.closest('[role="option"]');
    if (!cible) { return; }
    e.preventDefault();
    choisir(Array.prototype.indexOf.call(liste.children, cible));
  });

  champ.addEventListener("blur", fermer);
}
