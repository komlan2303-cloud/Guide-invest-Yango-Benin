# 🌍 Une Vie — simulateur de vie

Jeu de simulation de vie, de la naissance à la mort, en français, pour **Android et iOS** (Capacitor) avec un achat **Premium à 1,99 $**.

- Jouer dans le navigateur (version gratuite) : ouvrir `index.html`.
- Compiler les applis mobiles : `npm install` puis `npm run android` ou `npm run ios` (Node.js 24 requis).
- **Publication sur les stores, achats intégrés et sécurité : voir [PUBLIER.md](PUBLIER.md).**

## Principes
- **Temps** : 1 tour = 1 mois. Chaque mois donne des **points d’action (PA)** : 4 (6-11 ans), 6 (12-17 ans), 12 (adulte), 8 (70 ans et plus).
  Un emploi à temps plein en consomme 5, des études supérieures 4, une mauvaise santé 2.
- **36 pays réels** : devise et taux de change, salaire moyen, coût de la vie, impôts, langues, espérance de vie,
  force du passeport, sévérité de l’immigration, niveau démocratique, frais universitaires, durée de naturalisation, villes et habitudes culturelles.
- **Langues et culture** : les langues s’apprennent (cours ou immersion). Sans la langue locale, certains emplois et études sont fermés.
  Un pays inconnu provoque un choc culturel qui diminue avec le temps.
- **Papiers** : visa touriste, étudiant, travail sponsorisé, changement de statut, visa talent, renouvellement,
  résidence permanente, naturalisation, loterie Green Card, libre circulation (UE, CEDEAO, EAC, CCG, Mercosur), statut de réfugié.
  Sans papiers : travail au noir uniquement, contrôles de police, risque d’expulsion.
- **Études** : primaire → collège → lycée (bac) → BTS, licence, master, doctorat, école d’officiers. Redoublements, mentions,
  candidatures à l’étranger, bourses réelles (Campus France, Eiffel, DAAD, Chevening, Fulbright, Mastercard Foundation, CSC, MEXT, GKS, Türkiye Burslari, Erasmus+…).
- **Carrières** : 17 métiers salariés avec échelons (VTC, BTP, tech, médecine, droit, finance, diplomatie, fonction publique…),
  armée (soldat → général), politique (conseiller municipal → chef de l’État, selon le régime du pays),
  musique (singles, concerts, labels, tournées), sport (recrutement, contrats à l’étranger, fin de carrière).
- **Entreprendre** : 12 types d’entreprises (boutique, maquis, flotte VTC, agro, import-export, BTP, école, clinique, immobilier, startup avec levées de fonds…).
- **Vie** : logement, prêts, bourse, achat immobilier, amour, mariage (dot), enfants, parents qui vieillissent, tontines, aide à la famille,
  maladies, accidents, corruption, coups d’État, retraite, mort, puis possibilité de continuer avec son enfant (héritage).

## Fichiers
- `js/data-countries.js` : pays, langues, bourses
- `js/data-careers.js` : diplômes, filières, métiers, entreprises, logements
- `js/game.js` : moteur (tour mensuel, finances, statut légal, santé, mort, sauvegarde)
- `js/events.js` : évènements aléatoires
- `js/actions.js` : actions du joueur
- `js/ui.js` : interface
- `js/premium.js` : version gratuite / Premium, emplacements de sauvegarde, validation des sauvegardes, écran d'achat
- `js/config.js` : clés publiques RevenueCat et liens légaux
- `src/native.js` : pont natif (stockage, achats vérifiés par RevenueCat), compilé par `scripts/build.mjs`
- `android/`, `ios/` : projets natifs Capacitor
- `legal/` : politique de confidentialité et conditions d'utilisation (à compléter)

Les chiffres sont des ordres de grandeur réalistes, simplifiés pour le jeu.
