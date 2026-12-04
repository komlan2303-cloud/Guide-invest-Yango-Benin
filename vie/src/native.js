// Pont vers les fonctions natives (bundlé par esbuild en dist/js/native.js).
// Expose window.Native : stockage persistant et achats intégrés vérifiés.
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { App } from '@capacitor/app';
import { Purchases, ENTITLEMENT_VERIFICATION_MODE, LOG_LEVEL } from '@revenuecat/purchases-capacitor';

const isNative = Capacitor.isNativePlatform();
const platform = Capacitor.getPlatform(); // 'ios' | 'android' | 'web'

// ---------- Stockage ----------
// Natif : UserDefaults (iOS) / SharedPreferences (Android), non purgé par le système contrairement au localStorage de la WebView.
const storage = {
  async get(key) {
    if (isNative) return (await Preferences.get({ key })).value;
    try { return localStorage.getItem(key); } catch { return null; }
  },
  async set(key, value) {
    if (isNative) return Preferences.set({ key, value });
    try { localStorage.setItem(key, value); } catch { /* quota ou stockage indisponible */ }
  },
  async remove(key) {
    if (isNative) return Preferences.remove({ key });
    try { localStorage.removeItem(key); } catch { /* ignore */ }
  }
};

// ---------- Achats ----------
// Le droit Premium n'est JAMAIS stocké par le jeu : il est relu à chaque lancement
// depuis RevenueCat, qui valide les reçus auprès d'Apple / Google côté serveur.
let configured = false;
const listeners = [];
const cfg = () => (window.APP_CONFIG || {});

function isPremiumFrom(info) {
  const ent = info && info.entitlements && info.entitlements.active && info.entitlements.active[cfg().entitlementId];
  if (!ent || !ent.isActive) return false;
  // Réponse signée par le serveur RevenueCat (« Trusted Entitlements ») : on refuse une réponse altérée.
  if (ent.verification === 'FAILED') return false;
  return true;
}

const purchases = {
  available: isNative,
  async init() {
    if (!isNative || configured) return false;
    const key = platform === 'ios' ? cfg().revenueCatIosKey : cfg().revenueCatAndroidKey;
    if (!key || key.startsWith('REMPLACER')) { console.warn('Clé RevenueCat manquante'); return false; }
    await Purchases.setLogLevel({ level: cfg().debug ? LOG_LEVEL.DEBUG : LOG_LEVEL.ERROR });
    await Purchases.configure({ apiKey: key, entitlementVerificationMode: ENTITLEMENT_VERIFICATION_MODE.INFORMATIONAL });
    configured = true;
    await Purchases.addCustomerInfoUpdateListener(info => listeners.forEach(fn => fn(isPremiumFrom(info))));
    return true;
  },
  onChange(fn) { listeners.push(fn); },
  async isPremium() {
    if (!configured) return false;
    const { customerInfo } = await Purchases.getCustomerInfo();
    return isPremiumFrom(customerInfo);
  },
  async getProduct() {
    if (!configured) return null;
    const { current } = await Purchases.getOfferings();
    const pkg = current && (current.lifetime || current.availablePackages[0]);
    return pkg ? { pkg, price: pkg.product.priceString } : null;
  },
  async buy(pkg) {
    try {
      const { customerInfo } = await Purchases.purchasePackage({ aPackage: pkg });
      return { ok: isPremiumFrom(customerInfo) };
    } catch (e) {
      if (e && (e.userCancelled || e.code === '1')) return { ok: false, cancelled: true };
      return { ok: false, error: (e && e.message) || 'Erreur inconnue' };
    }
  },
  async restore() {
    const { customerInfo } = await Purchases.restorePurchases();
    return isPremiumFrom(customerInfo);
  }
};

// Revérifier le Premium quand l'app revient au premier plan (remboursement, restauration sur un autre appareil…)
if (isNative) App.addListener('appStateChange', async ({ isActive }) => {
  if (isActive && configured) { const p = await purchases.isPremium(); listeners.forEach(fn => fn(p)); }
});

window.Native = Object.freeze({ isNative, platform, storage, purchases });
