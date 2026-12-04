// Configuration publique de l'app. Ces clés RevenueCat sont des clés « publiques » de SDK :
// elles peuvent être embarquées sans risque (aucune clé secrète ne doit JAMAIS être mise ici).
window.APP_CONFIG = Object.freeze({
  revenueCatIosKey: 'REMPLACER_par_appl_xxxxxxxx',
  revenueCatAndroidKey: 'REMPLACER_par_goog_xxxxxxxx',
  entitlementId: 'premium',
  privacyUrl: 'https://komlan2303-cloud.github.io/Guide-invest-Yango-Benin/vie/legal/confidentialite.html',
  termsUrl: 'https://komlan2303-cloud.github.io/Guide-invest-Yango-Benin/vie/legal/conditions.html',
  debug: false,
  // ⚠️ Mode test : Premium offert à tout le monde. Mettre à false avant la publication sur les stores !
  premiumForAll: true
});
