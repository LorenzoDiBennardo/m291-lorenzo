# Journal de bord : MaillotGallery (M291)

Lorenzo Di Bennardo, CPNV. Journal tenu au fil des ateliers. Pour chaque étape : ce que j'ai fait, ce qui a posé problème et ce que j'ai décidé.

Outil d'aide utilisé : Claude (claude.ai) pour produire les documents, le code et les tests, que j'ai ensuite relus, déposés dans le projet et validés avec Live Server. Cette mention est là par honnêteté sur l'usage de l'IA.

## Phase 1 et 2 : idée et conception

Atelier : pitch, user flow, persona, brief
- Idée : une vitrine de maillots de foot pour fans et collectionneurs, pas une boutique.
- Décision importante : au départ je partais sur une application de vente. J'ai recentré sur une vitrine (voir, comparer, lire des anecdotes), sans panier ni paiement.
- Persona : Alessio, 24 ans, étudiant et fan de foot, qui consulte surtout sur téléphone.

Atelier : wireframes et trois pistes de design (e2-5)
- Trois wireframes mobiles (liste, détail, filtres) et trois directions graphiques (éditoriale, chaleureuse, moderne).
- Piste retenue : la piste C (moderne) avec une palette blanc, noir et bleu électrique (règle 60-30-10).
- Problème : les puces de filtre débordaient de l'écran sur les maquettes. Solution : retirer une puce contradictoire et réduire les marges.

Atelier : critique des designs (e2-6) et tests utilisateurs (e2-7)
- Critique des pistes avec la grille de roast, puis fiche d'observation avec le test des 5 secondes.
- Constat : une personne a pris le site pour une boutique. Changement prévu : ajouter « Vitrine de maillots de foot » sous le titre et clarifier la puce « Saisons 2010 et après ».
- Note d'honnêteté : les observations de l'atelier e2-7 sont simulées pour l'exercice (c'est écrit dans observation.md).

## Phase 3 : développement

Atelier : page d'accueil (e3-1)
- Page en HTML et CSS, mobile first, avec variables CSS, police Archivo et vraies photos de maillots.
- Problème : le dessin de secours (SVG) restait visible derrière les photos. Solution : la photo est placée avant le dessin, et le dessin est masqué en CSS dès que la photo existe.

Atelier : base de données JSON (e3-2) et schéma (S10-AV1, S10-AV2)
- data.json avec 32 fiches, un schéma JSON qui refuse les clés inconnues, et un échantillon avec coordonnées GPS et horaires.
- Contrôles faits en plus du schéma : id uniques de 1 à 32, titres tous différents, une image par fiche.

Atelier : fetch et rendu dynamique (e3-3)
- js/app.js charge data.json et pilote les 4 états : chargement, succès, vide, erreur.
- Problème : en ouvrant index.html directement (adresse file://), fetch échoue et la page affiche l'erreur. Solution : utiliser Live Server (adresse en http://127.0.0.1).
- Problème : les 24 maillots sans photo auraient fait des erreurs 404 en console. Solution : une liste PHOTOS_PRESENTES, pour ne demander que les photos qui existent.

Atelier : recherche et formulaire (e3-4) et anti-rebond (S12-AV1)
- Recherche instantanée avec .filter() sans toucher au tableau d'origine, formulaire de contact avec preventDefault().
- Anti-rebond de 300 ms : taper 8 lettres vite ne relance le filtre qu'une seule fois.

Atelier : animations (s13 et e3-5, s13-av1, s13-av2)
- Trois micro-interactions : élévation des cartes au survol, fondu des cartes après le chargement, retour visuel au clic et à l'envoi du formulaire. En bonus, un skeleton à la place du texte « Chargement ».
- prefers-reduced-motion respecté (testé avec l'émulation de Chrome DevTools).
- Combobox accessible (WAI-ARIA 1.2) pour les suggestions de la recherche, et transitions de vue natives au filtrage.

Photos et corrections des fiches
- 23 photos ajoutées. En les posant, j'ai vu que 4 maillots étaient en réalité des maillots extérieurs : Ajax 1994/95, Suisse 2021, Manchester United 2007/08 et France 2018. J'ai corrigé le type, le titre et les tags pour que le filtre Extérieur soit juste.

## Publication sur GitHub Pages

- Problème : Git avait gardé des noms de dossiers avec des majuscules (Js, Fonts du site, S12, S13) alors que le code utilise js, fonts, s12 et s13. Windows ne fait pas la différence, mais GitHub Pages si : le site publié aurait perdu ses cartes et sa police.
- Solution : renommer les dossiers en minuscules, sans espace, avec Git (en deux étapes, car Windows ignore un changement de casse seul).

## Finition du MVP

Ce qui manquait par rapport au brief
- L'écran 2 (détail d'un maillot) n'existait pas : les cartes ne menaient nulle part. Ajout de detail.html et js/detail.js (grande photo, club, saison, type, sponsor, équipementier, anecdote, retour à la liste, maillot précédent et suivant).
- L'écran 3 du brief (les filtres) n'existait pas non plus comme page : je m'en suis rendu compte en voyant que le site n'avait que 2 pages au lieu des 3 écrans prévus. Ajout de filtres.html et js/filtres.js (club, saison, type, saisons récentes, Appliquer et Réinitialiser).
- Les choix de la page Filtres reviennent sur l'accueil dans l'adresse (index.html?club=...), que app.js relit. L'accueil affiche un rappel des filtres actifs avec un bouton pour tout réinitialiser, et la page Filtres s'ouvre déjà remplie avec l'état actuel.
- Bug trouvé en test : le bouton Réinitialiser de la page Filtres ne remettait pas « Tous » sur le type de maillot. Corrigé.

Solidité
- Cas de panne gérés sur les deux pages : chargement, aucun résultat, erreur réseau avec bouton Réessayer, identifiant de fiche inconnu.
- Le texte d'erreur a été rendu compréhensible pour une personne qui visite (plus de mention de Live Server à l'écran, le détail technique reste en console).
- Un favicon a été ajouté pour éviter une erreur 404 en console.

UX et accessibilité
- Contrôle automatique axe-core : zéro violation, contrastes compris.
- Problème trouvé en test : en ajoutant le lien Contact, l'en-tête dépassait de l'écran sur téléphone (414 px de large pour un écran de 390). Solution : l'en-tête peut passer à la ligne.
- Le formulaire de contact affiche maintenant clairement qu'il est une démonstration (il n'envoie rien).

Tests de fin
- Console sans erreur, aucune requête en 404, pas de débordement de 320 à 1440 px.
- Navigation privée : le site n'utilise ni localStorage ni cookies, donc aucun changement de comportement.

Nettoyage
- Code regroupé et commenté : les outils communs sont dans js/commun.js (plus de doublon entre les pages).
- Aucun code de test ni console.log dans le projet. Seule la trace console.error des erreurs de chargement est gardée, volontairement.
- Ancien script.js supprimé, remplacé par js/app.js.

## Ce qui reste à améliorer (si le projet continue)

- Envoyer réellement le formulaire de contact (il faudrait un serveur ou un service).
- Charger les histoires de la page d'accueil depuis data.json.
- Ajouter une comparaison côte à côte de deux maillots.
