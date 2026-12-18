# MaillotGallery

Une vitrine de maillots de football. On parcourt une collection de 32 maillots (clubs et équipes nationales), on filtre, on cherche, et on ouvre une fiche avec l'anecdote du maillot. Ce n'est pas une boutique : pas de panier, pas de paiement, pas de compte.

Projet du module M291 (Développer des interfaces utilisateurs) au CPNV, par Lorenzo Di Bennardo.

Site en ligne : https://lorenzodibennardo.github.io/m291-lorenzo/MaillotGallery/

## Ce que fait le site

- Page d'accueil (écran 1) : une grille de maillots (photo, club, saison, sponsor), avec un maillot à la une.
- Recherche instantanée avec suggestions de clubs (combobox accessible au clavier et aux lecteurs d'écran).
- Filtres rapides sur l'accueil : Domicile, Extérieur, Saisons 2010 et après.
- Page Filtres (filtres.html, l'écran 3 du brief) : Club, Saison, Type, Saisons récentes, avec « Appliquer les filtres » et « Réinitialiser ». Les choix reviennent sur l'accueil dans l'adresse (index.html?club=Liverpool&type=domicile), avec un rappel des filtres actifs et un bouton pour tout réinitialiser.
- Page de détail (detail.html?id=3, l'écran 2 du brief) : grande photo, club, ville, saison, type, sponsor, équipementier, anecdote, et liens vers le maillot précédent et suivant.
- Formulaire de contact de démonstration : le message n'est pas envoyé, le site n'a pas de serveur.
- Les états de l'interface sont tous gérés : chargement (avec skeleton), succès, aucun résultat, erreur avec bouton Réessayer, fiche introuvable.

## Structure du projet

```
MaillotGallery/
├── index.html          page d'accueil
├── detail.html         page de détail d'un maillot (écran 2)
├── filtres.html        page des filtres (écran 3)
├── style.css           tous les styles (mobile first)
├── data.json           la base : 32 fiches de maillots
├── js/
│   ├── commun.js       outils partagés (liste des photos, dessin de secours, échappement du HTML)
│   ├── app.js          page d'accueil : fetch, cartes, recherche, filtres, formulaire
│   ├── detail.js       page de détail
│   └── filtres.js      page des filtres
├── exercices/
│   ├── s12/debounce.js     anti-rebond de la recherche (atelier S12-AV1)
│   └── s13/combobox.js     combobox accessible WAI-ARIA (atelier S13-AV1)
├── data/               schéma JSON, échantillon avancé, documentation des données
├── images/             une photo par maillot
├── fonts/              police Archivo (fichiers woff2)
├── Design/, Design-propositions/, Design-wireframes/   maquettes et critiques (phase 2)
└── brief.md            le brief du projet
```

## Lancer le projet

Le site a besoin d'un petit serveur, car la page charge data.json avec fetch (le navigateur le bloque quand on ouvre le fichier directement).

1. Ouvrir le dossier dans VS Code.
2. Installer l'extension Live Server (Ritwick Dey).
3. Clic droit sur index.html, puis Open with Live Server.

Sans extension : dans un terminal, python -m http.server 5500, puis ouvrir http://localhost:5500.

## Les données

Chaque maillot est une fiche de data.json (id, titre, commune, description, prixMoyen, estOuvert, tags, image, club, saison, annee, type, sponsor, equipementier). Le schéma data/schema.json valide le fichier, et data/README.md explique le modèle. Pour ajouter un maillot :

1. Ajouter la fiche dans data.json avec un id unique.
2. Mettre la photo dans images/ (nom du type club-saison.jpg).
3. Ajouter son chemin dans la liste PHOTOS_PRESENTES de js/commun.js. Sans cette ligne, la carte affiche un dessin de maillot coloré à la place de la photo.

## Choix de conception

- HTML, CSS et JavaScript simples, sans framework (ni Bootstrap, ni React).
- Palette 60-30-10 : blanc, noir et un bleu d'action (#1e40ff). Texte noir sur blanc, bordures épaisses et ombres franches.
- Mobile first : la grille passe de 2 colonnes à 3 (768 px) puis 4 (1100 px).
- Mouvement discret : élévation des cartes au survol, fondu à l'affichage, skeleton pendant le chargement, transitions de vue au filtrage. Tout est coupé si la personne a demandé « réduire les animations » (prefers-reduced-motion).
- Accessibilité : lien d'évitement, titres hiérarchisés, focus visible, zones cliquables d'au moins 48 px, textes alternatifs, annonces pour lecteurs d'écran.
- Aucune donnée n'est stockée dans le navigateur (pas de localStorage ni de cookies), donc le site marche aussi en navigation privée.

## Tests réalisés

Contrôles faits avec un navigateur automatisé (Chromium) puis à la main :

- Console propre (aucune erreur, aucune requête en 404) sur la page d'accueil et la page de détail.
- Aucun débordement horizontal de 320 à 1440 px.
- Audit d'accessibilité automatique (axe-core) : zéro violation, contrastes compris.
- Navigation privée : aucune donnée stockée, le site fonctionne normalement.
- Les états Chargement, Vide, Erreur et Fiche introuvable ont été simulés (réponse lente, data.json vide, fichier absent, identifiant inconnu).
- Recherche, filtres, réinitialisation, formulaire et navigation entre les fiches testés.

## Limites connues

- Le formulaire de contact est une démonstration : il ne contient pas d'envoi réel.
- Les histoires de la page d'accueil sont écrites dans le HTML, elles ne viennent pas de data.json.
- Les fiches marquées « en préparation » (estOuvert à false) sont affichées avec un badge.
- Les prix de data.json sont indicatifs et ne sont pas affichés sur le site (vitrine, sans achat).
