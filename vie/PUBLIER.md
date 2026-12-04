# Publier « Une Vie » sur Android et iOS

Modèle : application **gratuite** + achat intégré unique **Premium à 1,99 $** (non-consommable, sans abonnement).

| Gratuit | Premium |
|---|---|
| 10 pays : Bénin, Togo, Côte d'Ivoire, Sénégal, Nigeria, Ghana, Maroc, France, Canada, États-Unis | Tous les pays du monde (197) |
| Carrières jusqu'à député, artiste confirmé, sportif pro, colonel ; startup jusqu'à la levée Seed | Chef de l'État, ministre, star internationale, star mondiale, général, séries A à C (licorne) |
| Naissance aléatoire | Choix du pays, du sexe et du milieu |
| 1 vie sauvegardée | 5 vies + continuer avec son enfant (héritage) |

> ⚠️ **Mode test actif** : dans `js/config.js`, `premiumForAll: true` offre le Premium à tout le monde. **Remettez `false` avant d'envoyer l'app sur les stores**, sinon personne n'aura besoin d'acheter.

---

## 1. Ce qu'il faut installer sur votre Mac

1. **Node.js 24** (https://nodejs.org) : Capacitor 9 refuse les versions plus anciennes.
2. **Xcode** (App Store du Mac).
3. **Android Studio** (https://developer.android.com/studio).
4. Dans un terminal, dans le dossier `vie/` :
   ```bash
   npm install
   npm run build
   ```

## 2. Créer les comptes (à votre nom ou celui de votre société)

1. **Google Play Console** : https://play.google.com/console (25 $, une fois).
   - Remplissez le **profil de paiement** (compte marchand) : il est **obligatoire pour vendre** un achat intégré.
2. **Apple Developer Program** : https://developer.apple.com/programs (99 $/an).
   - Dans App Store Connect → *Accords, taxes et banques* : signez l'accord **« Applications payantes »** et renseignez banque et fiscalité. Sans cela, l'achat ne fonctionnera pas.
3. **RevenueCat** : https://www.revenuecat.com (gratuit jusqu'à 2 500 $ de revenus mensuels).

## 3. Créer le produit Premium dans chaque store

Utilisez le **même identifiant** partout : `une_vie_premium`.

- **App Store Connect** → votre app → *Achats intégrés* → **Non-consommable** → ID `une_vie_premium`, prix 1,99 $ (Apple propose les prix équivalents par pays), nom et description en français, capture d'écran de l'écran Premium.
- **Google Play Console** → *Monétiser* → *Produits* → **Produits intégrés à l'application** (achat unique) → ID `une_vie_premium`, 1,99 $.
  ⚠️ Google n'autorise la création de produits qu'après avoir envoyé une première version de l'app (même en test interne) : faites l'étape 6 pour Android, puis revenez ici.

## 4. Configurer RevenueCat

1. Créez un projet « Une Vie », puis ajoutez deux apps :
   - **App Store** : identifiant `com.unevie.simulateur` + une **clé In-App Purchase** (App Store Connect → Utilisateurs et accès → Intégrations → *In-App Purchase*, fichier `.p8`).
   - **Play Store** : package `com.unevie.simulateur` + un **compte de service Google Cloud** avec accès à la Play Console (RevenueCat explique chaque clic dans son assistant).
   - Les fichiers `.p8` et `.json` de ces clés sont **secrets** : ils vont uniquement dans RevenueCat, **jamais** dans le code ni sur GitHub (le `.gitignore` les bloque déjà).
2. *Product catalog* → importez `une_vie_premium` depuis les deux stores.
3. *Entitlements* → créez **`premium`** et attachez-y les deux produits.
4. *Offerings* → l'offre **`default`** (cochée « current ») avec un paquet **Lifetime** contenant le produit.
5. *API keys* → copiez les **clés publiques de SDK** (`appl_…` et `goog_…`) dans `js/config.js` :
   ```js
   revenueCatIosKey: 'appl_…',
   revenueCatAndroidKey: 'goog_…',
   ```
   Ces deux clés-là sont publiques par conception : les embarquer est normal et sans danger.

> 💡 Vous pouvez changer l'identifiant d'app `com.unevie.simulateur` dans `capacitor.config.json` **avant** la première publication (ensuite c'est définitif). Prenez par exemple `com.votrenom.unevie`.

## 5. Pages légales

1. Complétez les mentions **« À COMPLÉTER »** dans `legal/confidentialite.html` et `legal/conditions.html` (nom de l'éditeur, e-mail de contact, date, droit applicable).
2. Mettez-les en ligne. Le plus simple : activer **GitHub Pages** sur ce dépôt (Settings → Pages → branche `main`). Les adresses prévues dans `js/config.js` sont :
   - `https://komlan2303-cloud.github.io/Guide-invest-Yango-Benin/vie/legal/confidentialite.html`
   - `https://komlan2303-cloud.github.io/Guide-invest-Yango-Benin/vie/legal/conditions.html`
3. Donnez l'URL de confidentialité aux deux stores (obligatoire).

## 6. Compiler et tester

### Android
```bash
npm run android        # compile, synchronise et ouvre Android Studio
```
- Android Studio → *Build → Generate Signed App Bundle* → créez une **clé d'upload** (`.jks`).
  **Sauvegardez ce fichier et son mot de passe hors de l'ordinateur** (coffre-fort de mots de passe) : sans eux, plus de mise à jour possible.
- Acceptez **Play App Signing** (Google garde la clé de signature finale).
- Envoyez le `.aab` en **test interne**, ajoutez votre adresse Gmail dans *Testeurs de licence* : vos achats de test seront gratuits.

### iOS
```bash
npm run ios            # compile, synchronise et ouvre Xcode
```
- Xcode → cible *App* → *Signing & Capabilities* → choisissez votre équipe, ajoutez la capacité **In-App Purchase**.
- Créez un **testeur Sandbox** (App Store Connect → Utilisateurs et accès → Sandbox) et testez sur un vrai iPhone.
- *Product → Archive → Distribute* → TestFlight, puis soumission.

### À vérifier avant de soumettre
- [ ] L'achat fonctionne, le Premium se débloque immédiatement.
- [ ] « Restaurer mes achats » fonctionne après réinstallation (exigé par Apple).
- [ ] Un remboursement de test retire le Premium au lancement suivant.
- [ ] Le prix affiché vient bien du store (jamais écrit en dur).

## 7. Fiches des stores

- **Icône** (1024×1024) et écran de démarrage : placez `icon.png` et `splash.png` dans un dossier `assets/` puis `npx @capacitor/assets generate`.
- **Captures d'écran** : téléphone (et iPad si vous le laissez activé).
- **Classification d'âge** : le jeu contient une loterie simulée, la mort, la maladie, l'immigration irrégulière, la corruption et des coups d'État. Répondez honnêtement aux questionnaires (en général **12+** chez Apple et **PEGI 12 / Teen** chez Google).
- **Confidentialité** (Apple *App Privacy* / Google *Sécurité des données*) :
  - Données collectées : **historique d'achat** et **identifiant de l'appareil / de l'utilisateur** (via RevenueCat), utilisés pour la **fonctionnalité de l'app**, **non liés à l'identité**, **pas de suivi publicitaire**.
  - Chiffrement en transit : oui. Pas de publicité, pas d'analyse d'audience.
- **Chiffrement (Apple)** : déjà déclaré dans l'app (`ITSAppUsesNonExemptEncryption = NO`), la question ne sera plus posée.

---

## Sécurité : ce qui est en place

**Achats**
- Le Premium n'est **jamais** stocké dans le jeu ni dans une sauvegarde. Il est redemandé à RevenueCat à chaque lancement et à chaque retour au premier plan. Ainsi, un remboursement le retire automatiquement.
- RevenueCat **valide chaque reçu côté serveur** auprès d'Apple et de Google. Les faux reçus et les achats rejoués sont refusés.
- **Trusted Entitlements** est activé : les réponses du serveur RevenueCat sont **signées**. Une réponse falsifiée (proxy, interception) est refusée par le jeu.
- Aucune clé secrète dans l'application : seules les clés publiques de SDK y figurent.
- En plus du verrou des menus, un verrou central empêche d'atteindre un pays Premium par n'importe quel chemin du jeu.

**Application**
- **CSP stricte** : seul le code embarqué dans l'app peut s'exécuter. Pas de script distant, pas d'`eval`, pas de requête réseau depuis la WebView.
- Les noms et textes sont **échappés** avant affichage, contre l'injection HTML.
- Chaque sauvegarde est **validée et nettoyée** au chargement : une sauvegarde corrompue ou piégée est ignorée au lieu de planter le jeu.
- Les sauvegardes sont stockées dans le **stockage natif** (UserDefaults / SharedPreferences) et non dans le stockage web, qu'iOS peut effacer.
- Le **code est minifié**. Sur Android, **R8** obscurcit et réduit le code, et l'app n'est pas débogable en production.
- Le **débogage de la WebView est désactivé** en production (Android et iOS).
- **Android** :
  - HTTPS obligatoire (aucun trafic en clair) ;
  - seules les autorités de certification du système sont acceptées ;
  - les données sont exclues des sauvegardes cloud et des transferts d'appareil ;
  - pas de journaux Capacitor.

**Limites honnêtes**
- Comme pour tout jeu hors ligne, un tricheur très motivé peut modifier l'application sur son propre téléphone (APK piraté, iPhone jailbreaké) pour se donner le Premium. Aucune app hors ligne ne peut l'empêcher à 100 %. Pour un achat à 1,99 $, c'est marginal : ces versions pirates ne passent pas par les stores et n'affectent pas les autres joueurs.
- Si un jour vous ajoutez du multijoueur, un classement ou des récompenses en argent, il faudra un serveur qui vérifie tout. On pourra alors ajouter **Play Integrity** (Android) et **App Attest** (iOS).

## Mettre à jour l'app plus tard
1. Modifiez le code dans `js/`, puis lancez `npm run sync`.
2. Augmentez la version : `versionCode` et `versionName` dans `android/app/build.gradle` ; *Version* et *Build* dans Xcode.
3. Recompilez, signez et envoyez la nouvelle version.
