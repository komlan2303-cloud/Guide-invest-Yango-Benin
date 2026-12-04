// Version gratuite / Premium, sauvegardes multiples et validation des sauvegardes.
(function () {
  const LS = window.LS;

  // L'état Premium vit uniquement en mémoire : il est relu auprès du store à chaque lancement
  // et n'est jamais écrit dans une sauvegarde (modifier une sauvegarde ne débloque rien).
  let premium = false;
  LS.isPremium = () => premium || !!(window.APP_CONFIG && window.APP_CONFIG.premiumForAll);
  LS.setPremium = v => { premium = !!v; };

  LS.FREE_COUNTRIES = ['BJ', 'TG', 'CI', 'SN', 'NG', 'GH', 'MA', 'FR', 'CA', 'US'];
  LS.countryLocked = cc => !LS.isPremium() && !LS.FREE_COUNTRIES.includes(cc);
  LS.SLOTS = () => (LS.isPremium() ? 5 : 1);

  // Plus haut grade accessible sans Premium (index dans LS.CAREERS[x].ranks)
  const FREE_CAP = { politique: 2, musique: 2, sport: 2, armee: 8 };
  LS.rankCap = career => (LS.isPremium() || FREE_CAP[career] === undefined ? 99 : FREE_CAP[career]);
  LS.FREE_STARTUP_STAGE = 2; // au-delà de la levée Seed : Premium
  LS.premiumNote = '🔒 Premium';

  // ---------- Stockage ----------
  const store = (window.Native && window.Native.storage) || {
    async get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    async set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
    async remove(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };
  const key = i => `une-vie-slot-${i}`;
  LS.slot = 0;

  let pendingSave = null;
  LS.save = function () {
    if (!LS.S) return;
    // Regroupe les écritures (avance rapide de plusieurs mois)
    clearTimeout(pendingSave);
    const slot = LS.slot, data = JSON.stringify(LS.S);
    pendingSave = setTimeout(() => store.set(key(slot), data), 150);
  };
  LS.clearSave = (i = LS.slot) => store.remove(key(i));

  LS.loadSlot = async function (i) {
    const raw = await store.get(key(i));
    if (!raw) return null;
    try { return LS.sanitize(JSON.parse(raw)); } catch (e) { return null; }
  };
  LS.listSlots = async function () {
    const out = [];
    for (let i = 0; i < 5; i++) out.push(await LS.loadSlot(i));
    return out;
  };

  // ---------- Validation d'une sauvegarde ----------
  // Une sauvegarde corrompue ou modifiée ne doit ni planter le jeu ni injecter de contenu.
  const num = (v, a, b, d = a) => (typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : d);
  const str = (v, n = 40) => (typeof v === 'string' ? v.slice(0, n) : '');
  const cc = v => (typeof v === 'string' && LS.COUNTRIES[v] ? v : null);
  LS.sanitize = function (s) {
    if (!s || typeof s !== 'object' || s.v !== 1) return null;
    if (!cc(s.birthCountry) || !s.residence || !cc(s.residence.country)) return null;
    s.name = str(s.name, 24) || 'Anonyme';
    s.gender = s.gender === 'f' ? 'f' : 'm';
    s.t = Math.floor(num(s.t, 0, 12 * 130));
    s.alive = !!s.alive;
    s.citizenships = (Array.isArray(s.citizenships) ? s.citizenships : []).filter(cc);
    if (!s.citizenships.length) s.citizenships = [s.birthCountry];
    s.residence.city = str(s.residence.city) || LS.C(s.residence.country).cities[0];
    s.stats = s.stats || {};
    ['sante', 'bonheur', 'intel', 'apparence', 'forme', 'charisme', 'karma'].forEach(k => { s.stats[k] = num(s.stats[k], 0, 100, 50); });
    s.skills = s.skills || {};
    ['musique', 'sport', 'gestion', 'politique', 'militaire'].forEach(k => { s.skills[k] = num(s.skills[k], 0, 1000, 0); });
    s.fame = num(s.fame, 0, 100, 0);
    ['money', 'invest', 'loan'].forEach(k => { s[k] = num(s[k], -1e13, 1e13, 0); });
    s.wealth = Math.floor(num(s.wealth, 0, 4, 1));
    const langs = {};
    Object.entries(s.langs || {}).forEach(([l, v]) => { if (LS.LANGS[l]) langs[l] = num(v, 0, 100, 0); });
    s.langs = langs;
    s.pr = (Array.isArray(s.pr) ? s.pr : []).filter(cc);
    s.visited = (Array.isArray(s.visited) ? s.visited : []).filter(cc);
    const visas = {};
    Object.entries(s.visas || {}).forEach(([k, v]) => { if (cc(k) && v && ['touriste', 'etudiant', 'travail', 'famille', 'investisseur'].includes(v.type)) visas[k] = { type: v.type, until: num(v.until, 0, 1e5, 0) }; });
    s.visas = visas;
    if (s.job && (!LS.CAREERS[s.job.career] || !cc(s.job.country))) s.job = null;
    if (s.job) s.job.rank = Math.floor(num(s.job.rank, 0, LS.CAREERS[s.job.career].ranks.length - 1, 0));
    if (s.edu && s.edu.cur && !LS.PROGRAMS[s.edu.cur.prog]) s.edu.cur = null;
    s.biz = (Array.isArray(s.biz) ? s.biz : []).filter(b => b && LS.BUSINESSES[b.type] && cc(b.country));
    s.biz.forEach(b => { b.name = str(b.name, 60); });
    if (!LS.HOUSING[s.housing]) s.housing = 'coloc';
    s.log = (Array.isArray(s.log) ? s.log : []).slice(0, 300).map(l => ({ d: str(l && l.d), text: str(l && l.text, 400), type: str(l && l.type, 10) }));
    if (!s.family || !s.edu || !s.politics || !s.music || !s.sport) return null;
    s.legal = s.legal || {}; s.culture = s.culture || {}; s.flags = s.flags || {}; s.cooldown = s.cooldown || {};
    return LS.migrate ? LS.migrate(s) : s;
  };

  // ---------- Écran Premium ----------
  LS.paywall = async function (reason) {
    const P = window.Native && window.Native.purchases;
    const cfg = window.APP_CONFIG || {};
    const benefits = '✔ Tous les pays du monde (près de 200, au lieu de 10)\n✔ Sommet des carrières : chef de l’État, star internationale, champion mondial, général, startup licorne\n✔ Choisir son pays, son sexe et son milieu de naissance\n✔ Continuer avec son enfant après la mort (héritage)\n✔ 5 vies sauvegardées en parallèle\nAchat unique, sans abonnement.';
    const links = [{ label: 'Politique de confidentialité', href: cfg.privacyUrl }, { label: 'Conditions d’utilisation', href: cfg.termsUrl }].filter(l => l.href);
    if (!P || !P.available) {
      return LS.ui.choose({ title: '⭐ Une Vie Premium', text: (reason ? reason + '\n\n' : '') + benefits + '\n\nL’achat est disponible dans l’application Android et iOS.', links, options: [{ label: 'OK', run: () => { } }] });
    }
    let product = null;
    try { product = await P.getProduct(); } catch (e) { /* hors ligne */ }
    const opts = [];
    if (product) opts.push({ label: `Débloquer Premium — ${product.price}`, run: async () => {
      const r = await P.buy(product.pkg);
      if (r.ok) { premium = true; LS.ui.toast('⭐ Merci ! Premium débloqué.'); LS.ui.refresh(); }
      else if (!r.cancelled) LS.ui.toast('Achat non abouti : ' + (r.error || 'réessayez plus tard'));
    } });
    else opts.push({ label: 'Boutique indisponible (vérifiez votre connexion)', disabled: true, run: () => { } });
    opts.push({ label: 'Restaurer mes achats', run: async () => {
      try { premium = await P.restore(); } catch (e) { /* ignore */ }
      LS.ui.toast(premium ? '⭐ Premium restauré.' : 'Aucun achat Premium trouvé pour ce compte.');
      LS.ui.refresh();
    } });
    opts.push({ label: 'Plus tard', run: () => { } });
    LS.ui.choose({ title: '⭐ Une Vie Premium', text: (reason ? reason + '\n\n' : '') + benefits, links, options: opts });
  };

  LS.initPremium = async function () {
    const P = window.Native && window.Native.purchases;
    if (!P || !P.available) return;
    try {
      if (await P.init()) {
        premium = await P.isPremium();
        P.onChange(v => { premium = v; LS.ui.refresh(); });
      }
    } catch (e) { premium = false; }
  };
})();
