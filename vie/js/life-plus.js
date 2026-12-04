// Extensions de vie : vacances, investissements internationaux, startups par secteur, direction d'entreprise,
// réseaux sociaux, conférences et panels, voiture, assurance, animaux, loisirs. Chargé après actions.js.
(function () {
  const LS = window.LS;
  const st = (k, v) => { LS.S.stats[k] = LS.clamp(LS.S.stats[k] + v); };
  const age = () => LS.age(LS.S);
  const here = () => LS.here(LS.S);
  const col = () => LS.col(LS.S);
  const choose = spec => LS.ui.choose(spec);
  const adult = () => age() >= 18 || 'Réservé aux majeurs (18 ans)';
  const fmtN = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + ' M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace('.0', '') + ' k' : String(Math.round(n));
  LS.fmtN = fmtN;

  // ===================== Migration des anciennes sauvegardes =====================
  LS.migrate = function (s) {
    s.social = s.social && typeof s.social === 'object' ? s.social : {};
    Object.keys(s.social).forEach(k => { if (!LS.PLATFORMS[k]) delete s.social[k]; else s.social[k] = Math.max(0, Math.min(5e9, +s.social[k] || 0)); });
    s.socialLast = s.socialLast && typeof s.socialLast === 'object' ? s.socialLast : {};
    s.portfolio = Array.isArray(s.portfolio) ? s.portfolio.filter(p => p && LS.INVEST[p.kind] && (p.kind === 'crypto' || p.kind === 'or' || LS.COUNTRIES[p.cc])) : [];
    s.portfolio.forEach(p => { ['value', 'cost', 'mu', 'sigma', 'yld'].forEach(k => { p[k] = isFinite(+p[k]) ? +p[k] : 0; }); p.name = String(p.name || '').slice(0, 80); });
    s.accounts = Array.isArray(s.accounts) ? s.accounts.filter(a => a && LS.ACCOUNTS[a.type] && LS.COUNTRIES[a.cc]).map(a => ({ type: a.type, cc: a.cc })) : null;
    if (!s.accounts) { s.accounts = []; if (LS.age(s) >= 18 && LS.canLive(s, s.residence.country)) s.accounts.push({ type: 'courant', cc: s.residence.country }); }
    s.network = isFinite(+s.network) ? Math.max(0, Math.min(100, +s.network)) : 0;
    s.apPenalty = Math.max(0, Math.min(12, +s.apPenalty || 0));
    s.hobbies = Array.isArray(s.hobbies) ? s.hobbies.filter(h => LS.HOBBIES[h]) : [];
    s.biz.forEach(b => {
      b.extra = Math.max(0, Math.floor(+b.extra || 0));
      if (b.ceo && typeof b.ceo === 'object') { b.ceo = { name: String(b.ceo.name || 'DG').slice(0, 30), skill: Math.max(0, Math.min(100, +b.ceo.skill || 50)), salary: Math.max(0, +b.ceo.salary || 0) }; } else b.ceo = null;
      if (b.sector && !LS.SECTORS[b.sector]) b.sector = 'saas';
      if (LS.BUSINESSES[b.type].startup && !b.sector) b.sector = 'saas';
    });
    return s;
  };

  // ===================== Données =====================
  LS.SECTORS = {
    saas: { name: 'Logiciel / SaaS pour entreprises', short: 'Soft', fit: .15, growth: 1.0, mult: 10 },
    fintech: { name: 'Fintech (paiement, mobile money, crédit)', short: 'Pay', fit: .12, growth: 1.25, mult: 12, reg: 'agrément de la banque centrale', af: .08 },
    social: { name: 'Réseau social / application communautaire', short: 'Connect', fit: .06, growth: 1.7, mult: 15, users: true },
    ecommerce: { name: 'E-commerce / marketplace', short: 'Shop', fit: .14, growth: 1.0, mult: 5 },
    edtech: { name: 'Edtech (éducation en ligne)', short: 'Learn', fit: .12, growth: .9, mult: 7, af: .03 },
    healthtech: { name: 'Healthtech (santé numérique)', short: 'Care', fit: .10, growth: .9, mult: 9, reg: 'autorisation sanitaire' },
    agritech: { name: 'Agritech', short: 'Agro', fit: .12, growth: .8, mult: 6, af: .06 },
    mobilite: { name: 'Mobilité, VTC, livraison', short: 'Go', fit: .10, growth: 1.2, mult: 6 },
    ia: { name: 'Intelligence artificielle', short: 'AI', fit: .10, growth: 1.6, mult: 20, edu: 5 },
    gaming: { name: 'Jeux vidéo', short: 'Play', fit: .08, growth: 1.3, mult: 8 },
    cleantech: { name: 'Énergie solaire / cleantech', short: 'Sun', fit: .12, growth: .9, mult: 8, af: .05 },
    logistique: { name: 'Logistique / e-logistique', short: 'Move', fit: .13, growth: .9, mult: 6 },
    proptech: { name: 'Proptech (immobilier numérique)', short: 'Home', fit: .11, growth: .8, mult: 7 },
    media: { name: 'Média, streaming, création de contenu', short: 'Media', fit: .09, growth: 1.1, mult: 6 }
  };

  LS.PLATFORMS = {
    linkedin: { name: 'LinkedIn', icon: '💼', age: 16, stat: 'intel', pay: 0, viral: .01, tip: 'Visibilité professionnelle : aide à trouver un emploi, attirer des investisseurs et des chasseurs de têtes.' },
    facebook: { name: 'Facebook', icon: '📘', age: 13, stat: 'charisme', pay: .8, viral: .02, tip: 'Très utile en politique et pour un commerce local.' },
    instagram: { name: 'Instagram', icon: '📸', age: 13, stat: 'apparence', pay: 2.5, viral: .03, tip: 'Mode, voyages, partenariats avec des marques.' },
    tiktok: { name: 'TikTok', icon: '🎶', age: 13, stat: 'charisme', pay: 1.2, viral: .07, tip: 'Le plus viral : idéal pour la musique et l’humour.' },
    x: { name: 'X (Twitter)', icon: '✖️', age: 13, stat: 'intel', pay: .4, viral: .03, tip: 'Débat public : politique, journalisme, tech.' },
    youtube: { name: 'YouTube', icon: '▶️', age: 13, stat: 'intel', pay: 3.5, viral: .03, tip: 'Le mieux rémunéré par abonné, mais demande plus de travail.' }
  };

  LS.HOBBIES = {
    cuisine: { name: 'Cuisine', icon: '🍳', fx: { bonheur: 3, charisme: .5 } }, jeux: { name: 'Jeux vidéo', icon: '🎮', fx: { bonheur: 4, intel: .3 } },
    jardin: { name: 'Jardinage', icon: '🌱', fx: { bonheur: 3, sante: .5 } }, peinture: { name: 'Peinture / dessin', icon: '🎨', fx: { bonheur: 3, intel: .3 } },
    photo: { name: 'Photographie', icon: '📷', fx: { bonheur: 3 }, social: 'instagram' }, echecs: { name: 'Échecs', icon: '♟️', fx: { intel: 1, bonheur: 1 } },
    danse: { name: 'Danse', icon: '💃', fx: { forme: 2, charisme: 1, bonheur: 2 }, social: 'tiktok' }, lecture: { name: 'Club de lecture', icon: '📖', fx: { intel: 1, charisme: .5 } },
    peche: { name: 'Pêche', icon: '🎣', fx: { bonheur: 4 } }, rando: { name: 'Randonnée', icon: '🥾', fx: { forme: 2, bonheur: 2 } }
  };

  const EXCHANGES = {
    US: 'S&P 500 (Wall Street)', FR: 'CAC 40 (Euronext Paris)', DE: 'DAX (Francfort)', GB: 'FTSE 100 (Londres)', JP: 'Nikkei 225 (Tokyo)',
    CN: 'CSI 300 (Shanghai / Shenzhen)', HK: 'Hang Seng (Hong Kong)', IN: 'Nifty 50 (Mumbai)', BR: 'Ibovespa (São Paulo)', ZA: 'JSE Top 40 (Johannesburg)',
    NG: 'NGX All-Share (Lagos)', KE: 'NSE 20 (Nairobi)', EG: 'EGX 30 (Le Caire)', MA: 'MASI (Bourse de Casablanca)', SA: 'Tadawul (Riyad)',
    AE: 'DFM (Dubaï)', KR: 'KOSPI (Séoul)', CA: 'S&P/TSX (Toronto)', AU: 'ASX 200 (Sydney)', CH: 'SMI (Zurich)', NL: 'AEX (Amsterdam)',
    ES: 'IBEX 35 (Madrid)', IT: 'FTSE MIB (Milan)', SG: 'STI (Singapour)', TW: 'TAIEX (Taipei)', MX: 'IPC (Mexico)', AR: 'Merval (Buenos Aires)',
    TR: 'BIST 100 (Istanbul)', GH: 'GSE (Accra)', TN: 'Tunindex (Tunis)', ID: 'IDX (Jakarta)', VN: 'VN-Index (Hô Chi Minh-Ville)', PL: 'WIG20 (Varsovie)',
    SE: 'OMX Stockholm 30', IL: 'TA-35 (Tel Aviv)', CL: 'IPSA (Santiago)', CO: 'COLCAP (Bogota)', PH: 'PSEi (Manille)', TH: 'SET (Bangkok)', MY: 'KLCI (Kuala Lumpur)'
  };
  const BRVM = ['CI', 'BJ', 'SN', 'TG', 'BF', 'ML', 'NE', 'GW'];
  const NO_FOREIGN_PROPERTY = ['TH', 'ID', 'PH', 'VN', 'CN', 'CH', 'KP', 'LA', 'MM', 'CU', 'IR'];
  const SANCTIONED = ['RU', 'BY', 'IR', 'KP', 'SY', 'CU', 'VE', 'AF', 'MM'];
  const rich = c => c.salary > 2500;
  const exchangeOf = cc => {
    if (BRVM.includes(cc)) return 'BRVM Composite (Bourse régionale, Abidjan)';
    if (EXCHANGES[cc]) return EXCHANGES[cc];
    const c = LS.C(cc);
    return c.pop > 8 || c.salary > 1500 ? `Bourse de ${c.name}` : null;
  };
  const bondYield = cc => { const c = LS.C(cc); return rich(c) ? .035 : LS.clamp(.06 + (60 - c.demo) / 500 + (c.salary < 300 ? .03 : 0), .04, .2); };

  LS.INVEST = {
    bourse: { name: 'Actions (indice boursier du pays)', icon: '📈', avail: cc => !!exchangeOf(cc) && !SANCTIONED.includes(cc),
      make: cc => { const c = LS.C(cc); return { name: exchangeOf(cc), mu: rich(c) ? .0058 : .0085, sigma: rich(c) ? .042 : .06 + (c.demo < 30 ? .02 : 0), yld: .02 }; } },
    obligations: { name: 'Obligations d’État', icon: '🏛️', avail: cc => !SANCTIONED.includes(cc),
      make: cc => { const y = bondYield(cc); return { name: `Obligations du Trésor — ${LS.C(cc).name} (${(y * 100).toFixed(1)} %/an)`, mu: -(y - .04) * .6 / 12, sigma: .006 + (y > .08 ? .01 : 0), yld: y }; } },
    immo: { name: 'Appartement locatif', icon: '🏢', unit: cc => LS.C(cc).col * 110, avail: cc => !SANCTIONED.includes(cc),
      make: cc => { const c = LS.C(cc); return { name: `Appartement à ${LS.pick(c.cities)}`, mu: .003, sigma: .012, yld: LS.region(cc) === 'AF' ? .09 : rich(c) ? .045 : .065 }; } },
    terrain: { name: 'Terrain / foncier', icon: '🗺️', unit: cc => LS.C(cc).col * 35, avail: cc => LS.C(cc).salary < 2500 && !SANCTIONED.includes(cc),
      make: cc => ({ name: `Terrain près de ${LS.pick(LS.C(cc).cities)}`, mu: .009, sigma: .02, yld: 0 }) },
    angel: { name: 'Business angel (startups locales)', icon: '👼', avail: () => true,
      make: cc => ({ name: `Startups de ${LS.C(cc).name} (portefeuille angel)`, mu: 0, sigma: 0, yld: 0 }) },
    or: { name: 'Or physique', icon: '🥇', global: true, avail: () => true, make: () => ({ name: 'Or', mu: .004, sigma: .03, yld: 0 }) },
    crypto: { name: 'Cryptomonnaies (Bitcoin…)', icon: '₿', global: true, avail: () => true, make: () => ({ name: 'Bitcoin & cryptos', mu: .015, sigma: .15, yld: 0 }) }
  };

  LS.CONFERENCES = [
    { id: 'meetup', name: 'Meetup / afterwork professionnel', lvl: 0, ap: 1, ticket: 0, local: true, net: 2 },
    { id: 'salon', name: 'Salon de l’emploi / forum professionnel', lvl: 0, ap: 2, ticket: 0, local: true, net: 3, job: true },
    { id: 'tedx', name: 'TEDx de votre ville', lvl: 5, ap: 1, ticket: 30, local: true, net: 3 },
    { id: 'conf', name: 'Grande conférence nationale de votre secteur', lvl: 15, ap: 2, ticket: 150, local: true, net: 5 },
    { id: 'ats', name: 'Africa Tech Summit', cc: 'KE', city: 'Nairobi', lvl: 20, ap: 3, ticket: 600, net: 7, investor: .25 },
    { id: 'vivatech', name: 'VivaTech', cc: 'FR', city: 'Paris', lvl: 20, ap: 3, ticket: 900, net: 8, investor: .3 },
    { id: 'websummit', name: 'Web Summit', cc: 'PT', city: 'Lisbonne', lvl: 20, ap: 3, ticket: 1000, net: 8, investor: .3 },
    { id: 'gitex', name: 'GITEX Global', cc: 'AE', city: 'Dubaï', lvl: 25, ap: 3, ticket: 800, net: 8, investor: .25 },
    { id: 'slush', name: 'Slush', cc: 'FI', city: 'Helsinki', lvl: 25, ap: 3, ticket: 700, net: 7, investor: .35 },
    { id: 'mwc', name: 'Mobile World Congress', cc: 'ES', city: 'Barcelone', lvl: 30, ap: 3, ticket: 1200, net: 8, investor: .2 },
    { id: 'ces', name: 'CES', cc: 'US', city: 'Las Vegas', lvl: 30, ap: 3, ticket: 1500, net: 9, investor: .3 },
    { id: 'acf', name: 'Africa CEO Forum', cc: 'CI', city: 'Abidjan', lvl: 45, ap: 3, ticket: 4000, net: 12, investor: .35 },
    { id: 'cop', name: 'COP31 (conférence climat de l’ONU)', cc: 'TR', city: 'Antalya', lvl: 50, ap: 3, ticket: 0, net: 10, pol: true },
    { id: 'ua', name: 'Sommet de l’Union africaine', cc: 'ET', city: 'Addis-Abeba', lvl: 70, ap: 3, ticket: 0, net: 12, pol: true, office: 3 },
    { id: 'onu', name: 'Assemblée générale de l’ONU', cc: 'US', city: 'New York', lvl: 75, ap: 3, ticket: 0, net: 15, pol: true, office: 3 },
    { id: 'davos', name: 'Forum économique mondial (Davos)', cc: 'CH', city: 'Davos', lvl: 85, ap: 4, ticket: 30000, net: 20, investor: .5, invite: true }
  ];

  // Niveau professionnel (0-100) : réseau, notoriété, poste, entreprises, mandat
  LS.proLevel = function (s = LS.S) {
    const job = s.job ? (s.job.rank + 1) * (LS.CAREERS[s.job.career].special ? 12 : 9) : 0;
    const biz = s.biz.reduce((a, b) => a + LS.bizValue(b), 0);
    const bizScore = biz > 0 ? Math.max(0, Math.log10(biz) - 3) * 14 : 0;
    const social = Math.max(0, Math.log10(1 + (s.social.linkedin || 0)) - 2) * 8;
    return Math.round(LS.clamp(s.network * .5 + s.fame * .5 + Math.max(job, bizScore) * .7 + social));
  };
  LS.totalFollowers = (s = LS.S) => Object.values(s.social || {}).reduce((a, b) => a + b, 0);

  // Bonus utilisés par actions.js
  LS.jobBonus = s => Math.min(.15, (s.social.linkedin || 0) / 20000 + s.network / 800) + (s.flags.salonUntil >= s.t ? .1 : 0);
  LS.polBonus = s => Math.min(.12, ((s.social.x || 0) + (s.social.facebook || 0)) / 400000 + s.network / 1000);
  LS.musicBonus = s => Math.min(20, Math.log10(1 + (s.social.tiktok || 0) + (s.social.instagram || 0) + (s.social.youtube || 0)) * 3);
  LS.fundBonus = s => Math.min(.25, s.network / 400 + (s.social.linkedin || 0) / 100000 + (s.flags.investorUntil >= s.t ? .2 : 0));
  LS.medFactor = () => (LS.S.flags.insurance ? .25 : 1);

  // ===================== Tour mensuel =====================
  LS.tickPlus = function (s, c) {
    let inc = 0, exp = 0;
    // Portefeuille
    for (let i = s.portfolio.length - 1; i >= 0; i--) {
      const p = s.portfolio[i];
      if (p.kind === 'angel') {
        if (s.t >= p.exitAt) {
          const r = Math.random();
          const mult = r < .65 ? 0 : r < .93 ? LS.rnd(1, 3) : LS.rnd(8, 40);
          const v = p.value * mult;
          s.money += v;
          LS.log(mult === 0 ? `👼 Les startups de votre portefeuille angel (${LS.C(p.cc).name}) ont échoué : investissement perdu.` : `👼 Sortie de vos investissements angel (${LS.C(p.cc).name}) : ${LS.fmt(v)} (×${mult.toFixed(1)}).`, mult > 5 ? 'big' : mult ? 'good' : 'bad');
          if (mult > 5) { s.network = LS.clamp(s.network + 10); s.fame += 5; }
          s.portfolio.splice(i, 1);
        }
        continue;
      }
      p.value *= 1 + p.mu + LS.rnd(-p.sigma, p.sigma) * 1.7;
      let income = p.value * p.yld / 12;
      if (p.kind === 'immo') {
        if (here() !== p.cc) income *= .88; // agence de gestion
        if (Math.random() < .01) { income = 0; LS.log(`🏢 Locataire mauvais payeur (${p.name}) : pas de loyer ce mois-ci.`, 'bad'); }
      }
      if (p.kind === 'terrain' && LS.region(p.cc) === 'AF' && Math.random() < .003) {
        p.value *= .3; LS.log(`⚖️ Litige foncier sur « ${p.name} » : plusieurs familles revendiquent le terrain. Sa valeur s’effondre.`, 'bad');
      }
      if (p.kind === 'obligations' && LS.C(p.cc).demo < 30 && Math.random() < .0015) {
        p.value *= .5; LS.log(`🏛️ ${LS.C(p.cc).name} fait défaut sur sa dette : vos obligations perdent la moitié de leur valeur.`, 'bad');
      }
      inc += income;
    }
    // Réseaux sociaux
    let socialInc = 0;
    Object.keys(s.social).forEach(k => {
      const P = LS.PLATFORMS[k];
      const active = (s.socialLast[k] || -99) >= s.t - 2;
      s.social[k] = Math.max(0, s.social[k] * (active ? 1.004 : .992));
      const threshold = k === 'tiktok' ? 10000 : k === 'youtube' ? 1000 : 5000;
      if (s.social[k] >= threshold && P.pay) socialInc += s.social[k] / 1000 * P.pay * LS.clamp(c.salary / 3000, .25, 1.5) * (active ? 1 : .3);
    });
    inc += socialInc;
    s.lastSocialIncome = socialInc;
    const tf = LS.totalFollowers(s);
    if (tf > 100) { const target = Math.max(0, (Math.log10(tf) - 2) * 11.5); if (s.fame < target) s.fame += (target - s.fame) * .08; }
    // Banque : frais de tenue de compte, vol d'argent liquide si aucun compte
    s.accounts.forEach(a => { exp += LS.ACCOUNTS[a.type].fee * LS.C(a.cc).col; });
    if (!LS.hasBank(s) && LS.age(s) >= 18 && s.money > c.col * 2 && Math.random() < .007) {
      const lost = s.money * LS.rnd(.2, .5); s.money -= lost;
      LS.log(`🦹 On vous a volé ${LS.fmt(lost)} en liquide (cambriolage). Sans compte bancaire, votre argent n’est pas protégé.`, 'bad');
    }
    s.fame = LS.clamp(s.fame);
    // Réseau professionnel : s'érode doucement
    s.network = LS.clamp(s.network - .15);
    // Dépenses de vie supplémentaires
    if (s.flags.insurance) exp += c.col * (LS.here(s) === 'US' ? .22 : .05);
    if (s.flags.car) exp += c.col * ({ occasion: .06, neuve: .1, luxe: .3 }[s.flags.car] || .06);
    if (s.flags.pet) exp += c.col * .04;
    return { inc, exp };
  };

  // ===================== Entreprises : secteur, équipe, directeur général =====================
  const origCreateBiz = LS.createBiz;
  LS.createBiz = function (type, sector) {
    origCreateBiz(type);
    const s = LS.S, b = s.biz[s.biz.length - 1];
    b.extra = 0; b.ceo = null;
    if (sector) {
      const sec = LS.SECTORS[sector];
      b.sector = sector;
      const oldName = b.name;
      b.name = LS.pick([`${sec.short}${LS.pick(['ly', 'ify', 'Hub', 'Lab', 'Box', 'Wave', 'Nest'])}`, `${s.name}${sec.short}`, `${LS.pick(['Kora', 'Nova', 'Zuri', 'Baobab', 'Teranga', 'Ubuntu', 'Sahel', 'Atlas'])} ${sec.short}`]);
      const af = LS.region(here()) === 'AF' ? (sec.af || 0) : 0;
      b.fit = LS.chance(sec.fit + af + s.skills.gestion / 400 + s.stats.intel / 600 + (sec.edu && s.edu.level >= sec.edu ? .05 : 0));
      if (sec.users) b.users = 50;
      if (s.log[0] && s.log[0].text.includes(oldName)) s.log[0].text = s.log[0].text.replace(oldName, b.name);
      LS.log(`🚀 Secteur : ${sec.name}. Nom de la startup : « ${b.name} ».`, 'good');
    }
  };

  LS.pickSector = function (type) {
    const s = LS.S;
    choose({ title: 'Dans quel domaine ?', text: 'Chaque secteur a son potentiel de croissance, ses risques et parfois une réglementation (fintech, santé). Les secteurs adaptés au marché africain y ont plus de chances de trouver leur marché.',
      options: Object.entries(LS.SECTORS).map(([k, v]) => ({ label: `${v.name}${v.reg ? ' — ⚖️ ' + v.reg + ' nécessaire' : ''}${v.edu && s.edu.level < v.edu ? ' — un diplôme bac+3 aide beaucoup' : ''}`, run: () => LS.createBiz(type, k) })) });
  };

  LS.tickBiz = function (b) {
    const s = LS.S, t = LS.BUSINESSES[b.type];
    const sec = b.sector ? LS.SECTORS[b.sector] : null;
    const ceo = b.ceo;
    if (ceo) b.managedAt = s.t;
    const managed = b.managedAt >= s.t - 2;
    const lead = ceo ? (ceo.skill - 45) / 2500 : (s.skills.gestion - 30) / 3000;
    const team = b.extra ? Math.log2(1 + b.extra) * .007 : 0;
    const cap = t.startup ? Infinity : b.capital * t.rev * 6 * (1 + b.extra * .25);
    let drift = (managed ? .015 : -.025) + lead + team + (b.absent && !ceo ? -.03 : 0) + (b.boost || 0);
    if (b.revenue > cap) drift -= .03;
    b.boost = (b.boost || 0) * .6;
    b.revenue = Math.max(b.capital * .005, b.revenue * (1 + drift + LS.rnd(-t.vol, t.vol)));
    b.age++;
    const payroll = (b.extra || 0) * LS.C(b.country).salary * .9 + (ceo ? ceo.salary : 0);
    let profit;
    if (t.startup) {
      const g = sec ? sec.growth : 1;
      b.margin = Math.min(.25, b.margin + (b.fit ? .03 : .005));
      if (b.fit) b.revenue *= 1 + .04 * g;
      if (sec && sec.users) { b.users = Math.max(10, (b.users || 50) * (1 + (b.fit ? .08 * g : .01) + (b.boost || 0) + LS.rnd(-.05, .05))); if (b.users > 1e6) s.fame = LS.clamp(s.fame + .3); }
      b.valuation = Math.max(b.revenue * 12 * (b.fit ? (sec ? sec.mult : 12) : 3) + (b.users || 0) * (b.fit ? 15 : 2), b.valuation * .97);
      profit = b.revenue * b.margin - payroll;
      if (profit < 0) { const fromCash = Math.min(b.cash, -profit); b.cash -= fromCash; profit += fromCash; }
      if (sec && sec.reg && !b.licensed && b.revenue > b.capital * .3 && Math.random() < .02) {
        const fine = b.revenue * 3;
        LS.log(`⚖️ Le régulateur sanctionne « ${b.name} » : activité sans ${sec.reg}. Amende de ${LS.fmt(fine, b.country)}.`, 'bad');
        profit -= fine;
      }
      return profit * b.share;
    }
    b.margin = t.margin + ((ceo ? ceo.skill : s.skills.gestion) - 40) / 1000;
    return (b.revenue * b.margin - payroll) * b.share;
  };

  LS.bizExtraInfo = b => {
    const parts = [];
    if (b.sector) parts.push(LS.SECTORS[b.sector].name);
    if (b.users) parts.push(`${fmtN(b.users)} utilisateurs`);
    if (b.extra) parts.push(`${b.extra} employé(s) recrutés`);
    parts.push(b.ceo ? `DG : ${b.ceo.name} (compétence ${Math.round(b.ceo.skill)}) — vous êtes fondateur & président` : 'Vous dirigez vous-même');
    if (b.licensed) parts.push('✔ agréée');
    return ' · ' + parts.join(' · ');
  };

  const origBizActions = LS.bizActions;
  LS.bizActions = function (b, i) {
    const s = LS.S, c = LS.C(b.country), sec = b.sector && LS.SECTORS[b.sector];
    const acts = origBizActions(b, i);
    const more = [
      { icon: '👥', label: `Recruter des employés (${LS.fmt(c.salary * .9, b.country)}/mois chacun)`, ap: 1, run: () => {
        choose({ title: `Recrutement — ${b.name}`, text: `Équipe recrutée actuelle : ${b.extra}. Plus d’employés = plus de capacité et de croissance, mais une masse salariale plus lourde.`,
          options: [1, 3, 10, 50].map(n => ({ label: `Embaucher ${n} personne(s)`, run: () => { b.extra += n; b.boost += .01 * Math.log2(1 + n); LS.log(`👥 « ${b.name} » embauche ${n} personne(s). Équipe : ${b.extra}.`); } }))
            .concat(b.extra ? [{ label: `Licencier ${Math.ceil(b.extra / 2)} personne(s)`, run: () => { const n = Math.ceil(b.extra / 2); b.extra -= n; st('karma', -2); LS.log(`📉 « ${b.name} » se sépare de ${n} employé(s).`); } }] : []) });
      } },
      b.ceo
        ? { icon: '🪑', label: `Reprendre la direction (renvoyer ${b.ceo.name})`, ap: 1, run: () => { LS.log(`🪑 Vous reprenez la direction de « ${b.name} ». ${b.ceo.name} quitte l’entreprise.`); b.ceo = null; b.managedAt = s.t; } }
        : { icon: '🧑‍💼', label: 'Recruter un directeur général (rester fondateur)', ap: 2, run: () => {
          const cands = [0, 1, 2].map(() => { const skill = LS.ri(35, 92); return { name: `${LS.randomName(LS.chance(.5) ? 'f' : 'm')} ${LS.pick(['A.', 'B.', 'D.', 'K.', 'M.', 'O.', 'S.', 'T.'])}`, skill, salary: c.salary * (1.5 + skill / 18) }; });
          choose({ title: 'Choisir un directeur général', text: 'Le DG gère l’entreprise au quotidien : vous n’avez plus besoin d’y consacrer du temps ni d’être dans le pays. Un DG compétent coûte cher.',
            options: cands.map(k => ({ label: `${k.name} — compétence ${k.skill}/100 — ${LS.fmt(k.salary, b.country)}/mois`, run: () => { b.ceo = k; b.absent = false; LS.log(`🧑‍💼 ${k.name} devient directeur·rice général·e de « ${b.name} ». Vous restez fondateur et président du conseil.`, 'good'); } })) });
        } }
    ];
    if (sec && sec.reg && !b.licensed) more.push({ icon: '📜', label: `Obtenir l’${sec.reg} (${LS.fmt(b.capital * .6, b.country)})`, ap: 2, cond: () => s.money >= b.capital * .6 || 'Pas assez d’argent', run: () => {
      s.money -= b.capital * .6;
      if (LS.chance(.6 + s.stats.intel / 400)) { b.licensed = true; b.boost += .03; LS.log(`📜 « ${b.name} » obtient l’${sec.reg}.`, 'good'); } else LS.log('📜 Dossier refusé, il faudra le compléter.', 'bad');
    } });
    if (LS.BUSINESSES[b.type].startup && b.stage >= 3 && !b.ipo) more.push({ icon: '🔔', label: 'Introduction en bourse (IPO)', ap: 4, cond: () => b.valuation > 3e8 || 'Valorisation de 300 M$ requise', run: () => {
      const sold = b.share * .2, cash = b.valuation * sold;
      b.share -= sold; b.ipo = true; s.money += cash; s.fame = LS.clamp(s.fame + 20); s.network = LS.clamp(s.network + 15);
      LS.log(`🔔 « ${b.name} » entre en bourse ! Vous vendez une partie de vos actions pour ${LS.fmt(cash, b.country)}.`, 'big');
    } });
    if (sec && sec.users) more.push({ icon: '📲', label: 'Campagne d’acquisition d’utilisateurs', ap: 1, cond: () => s.money >= b.capital * .1 || 'Pas assez d’argent', run: () => { s.money -= b.capital * .1; b.users *= LS.rnd(1.1, 1.5); b.boost += .02; } });
    const sellIdx = acts.findIndex(a => a.icon === '🤝');
    acts.splice(sellIdx < 0 ? acts.length : sellIdx, 0, ...more);
    return acts;
  };

  // ===================== Actions =====================
  LS.CATS.splice(5, 0, ['social', '📱 Réseaux & événements']);

  const travelTo = (cc, fn) => {
    const s = LS.S;
    if (LS.countryLocked(cc)) return LS.paywall(`${LS.C(cc).name} fait partie des pays Premium.`);
    if (cc !== here() && !LS.canEnter(s, cc)) {
      return choose({ title: `🛂 Visa requis pour ${LS.C(cc).name}`, text: 'Votre passeport ne permet pas d’y entrer librement. Demandez d’abord un visa touriste.',
        options: [{ label: 'Faire la demande de visa', run: () => LS.visaMenu(cc) }, { label: 'Annuler', run: () => { } }] });
    }
    fn();
  };
  const countryPick = (title, text, onPick, extra, filter, withHere) => choose({ title, text,
    options: Object.entries(LS.COUNTRIES).filter(([cc]) => (withHere || cc !== here()) && (!filter || filter(cc))).sort((a, b) => (b[0] === here()) - (a[0] === here()) || a[1].name.localeCompare(b[1].name))
      .map(([cc, c]) => ({ label: `${LS.flag(cc)} ${c.name}${cc === here() ? ' (ici)' : ''}${LS.countryLocked(cc) ? ' — ' + LS.premiumNote : extra ? ' — ' + extra(cc) : ''}`, run: () => onPick(cc) })) });

  const vacation = (cc, style) => {
    const s = LS.S, c = LS.C(cc);
    const k = { routard: .35, confort: .8, luxe: 2.5 }[style];
    const cost = (LS.flightCost(here(), cc) * (style === 'luxe' ? 3 : 1) + c.col * k) * (1 + LS.fxRate(cc));
    if (s.money < cost) return LS.log(`💸 Ce séjour coûte ${LS.fmt(cost)} : pas assez d’argent.`, 'bad');
    LS.pay(cost);
    st('bonheur', { routard: 10, confort: 14, luxe: 20 }[style]); st('sante', 2); st('intel', .5);
    s.culture[cc] = Math.max(s.culture[cc] || 0, 20);
    c.langs.forEach(l => { s.langs[l] = Math.min(100, (s.langs[l] || 0) + 1); });
    if (!s.visited.includes(cc)) s.visited.push(cc);
    if (s.social.instagram !== undefined) s.social.instagram += LS.ri(5, 40) * (style === 'luxe' ? 3 : 1);
    LS.log(`🏝️ Vacances ${style === 'luxe' ? 'de luxe ' : style === 'routard' ? 'en routard ' : ''}en ${c.name} (${LS.fmt(cost)}). ${c.culture}`, 'good');
    const r = Math.random();
    if (r < .08 && !s.family.partner && age() >= 18) LS.tryDate(true);
    else if (r < .14) { st('sante', -5); LS.log('🤢 Une intoxication alimentaire gâche deux jours du séjour.'); }
    else if (r < .2) { s.network = LS.clamp(s.network + 4); LS.log('🤝 Vous sympathisez avec un entrepreneur local : votre réseau s’agrandit.', 'good'); }
  };

  const conferenceGo = (cf, speaker) => {
    const s = LS.S, abroad = !!cf.cc && cf.cc !== here();
    const go = () => {
      const fee = speaker ? 0 : cf.ticket;
      const cost = abroad && !speaker ? LS.flightCost(here(), cf.cc) + LS.C(cf.cc).col * .3 + fee : fee + (cf.local ? col() * .02 : 0);
      if (s.money < cost) return LS.log(`💸 Participation : ${LS.fmt(cost)}. Pas assez d’argent.`, 'bad');
      LS.pay(cost);
      s.network = LS.clamp(s.network + cf.net * (speaker ? 1.5 : 1));
      if (cf.cc && !s.visited.includes(cf.cc)) s.visited.push(cf.cc);
      if (s.social.linkedin !== undefined) s.social.linkedin += LS.ri(10, 60) * (speaker ? 5 : 1);
      let msg = `🎤 ${speaker ? 'Vous intervenez comme panéliste' : 'Vous participez'} à ${cf.name}${cf.city ? ' (' + cf.city + ')' : ''}.`;
      if (speaker) {
        const honor = Math.round(s.fame * s.fame * 3 + 200);
        s.fame = LS.clamp(s.fame + 3); s.money += honor; st('charisme', 2);
        msg += ` Honoraires : ${LS.fmt(honor)}.`;
      }
      if (cf.job) { s.flags.salonUntil = s.t + 2; msg += ' Vos chances de décrocher un emploi augmentent pendant 2 mois.'; }
      if (cf.investor && Math.random() < cf.investor) { s.flags.investorUntil = s.t + 6; msg += ' 💰 Vous rencontrez des investisseurs intéressés : levées de fonds facilitées pendant 6 mois.'; }
      if (abroad && s.edu.level >= 5 && Math.random() < .12) { s.offer = { country: cf.cc, career: s.job && !LS.CAREERS[s.job.career].special ? s.job.career : 'admin', until: s.t + 6 }; msg += ` 📩 Un recruteur vous propose un poste en ${LS.C(cf.cc).name} !`; }
      if (Math.random() < .1) { s.skills.gestion += 3; msg += ' 🧭 Un mentor accepte de vous accompagner.'; }
      LS.log(msg, 'good');
    };
    if (abroad && !speaker) travelTo(cf.cc, go); else go();
  };

  LS.ACTIONS.push(
    // ---------- Vacances & voyages ----------
    { cat: 'voyage', icon: '🏝️', label: 'Partir en vacances à l’étranger', ap: 3, cond: () => age() >= 14 || 'Trop jeune pour voyager seul(e)', run: () => {
      countryPick('Où partir en vacances ?', 'Si un visa est nécessaire, le jeu vous propose de le demander.', cc => travelTo(cc, () => choose({ title: `Séjour en ${LS.C(cc).name}`, text: 'Quel style de voyage ?',
        options: ['routard', 'confort', 'luxe'].map(sty => ({ label: { routard: '🎒 Routard (auberges, bus)', confort: '🏨 Confort (hôtel, visites)', luxe: '🥂 Luxe (palace, classe affaires)' }[sty], run: () => vacation(cc, sty) })) })),
      cc => LS.canEnter(LS.S, cc) ? 'sans visa ✓' : 'visa requis');
    } },
    { cat: 'voyage', icon: '🌴', label: 'Vacances dans mon pays', ap: 2, cond: () => age() >= 10 || 'Trop jeune', run: s => {
      const cost = col() * .4; if (s.money < cost && age() >= 18) return LS.log(`💸 Il faut ${LS.fmt(cost)}.`, 'bad');
      if (age() >= 18) LS.pay(cost); st('bonheur', 9); st('sante', 2);
      LS.log(`🌴 Quelques jours de vacances à ${LS.pick(LS.hereC().cities.filter(x => x !== s.residence.city).concat(['la plage', 'la campagne']))}.`, 'good');
    } },
    { cat: 'voyage', icon: '🛳️', label: 'Croisière ou safari', ap: 4, cond: adult, run: s => {
      choose({ title: 'Voyage d’exception', options: [
        { label: `🛳️ Croisière en Méditerranée (${LS.fmt(2500)})`, run: () => travelTo('IT', () => { if (s.money < 2500) return LS.log('💸 Pas assez d’argent.', 'bad'); LS.pay(2500); st('bonheur', 22); LS.log('🛳️ Croisière inoubliable : Barcelone, Marseille, Rome, Santorin.', 'big'); }) },
        { label: `🦁 Safari au Kenya (${LS.fmt(2000)})`, run: () => travelTo('KE', () => { if (s.money < 2000) return LS.log('💸 Pas assez d’argent.', 'bad'); LS.pay(2000); st('bonheur', 20); LS.log('🦁 Safari dans le Masai Mara : les Big Five en vrai !', 'big'); }) },
        { label: `🐘 Safari au Botswana (${LS.fmt(3500)})`, run: () => travelTo('BW', () => { if (s.money < 3500) return LS.log('💸 Pas assez d’argent.', 'bad'); LS.pay(3500); st('bonheur', 22); LS.log('🐘 Delta de l’Okavango en pirogue : magique.', 'big'); }) },
        { label: `🗻 Circuit au Japon (${LS.fmt(4000)})`, run: () => travelTo('JP', () => { if (s.money < 4000) return LS.log('💸 Pas assez d’argent.', 'bad'); LS.pay(4000); st('bonheur', 20); st('intel', 1); LS.log('🗻 Tokyo, Kyoto, le mont Fuji : un autre monde.', 'big'); }) }
      ] });
    } },
    { cat: 'voyage', icon: '🕌', label: 'Voyage spirituel / pèlerinage', ap: 3, cond: adult, run: s => {
      const go = (cc, cost, txt) => travelTo(cc, () => { if (s.money < cost) return LS.log('💸 Pas assez d’argent.', 'bad'); LS.pay(cost); st('bonheur', 12); st('karma', 6); LS.log(txt, 'good'); if (!s.visited.includes(cc)) s.visited.push(cc); });
      choose({ title: 'Voyage spirituel', options: [
        { label: `🕋 Hajj / Omra à La Mecque (${LS.fmt(5000)})`, run: () => go('SA', 5000, '🕋 Pèlerinage accompli à La Mecque. Vous rentrez transformé(e).') },
        { label: `✝️ Jérusalem (${LS.fmt(2500)})`, run: () => go('IL', 2500, '✝️ Pèlerinage en Terre sainte.') },
        { label: `⛪ Lourdes (${LS.fmt(1500)})`, run: () => go('FR', 1500, '⛪ Pèlerinage à Lourdes.') },
        { label: `🐍 Fête du vodoun à Ouidah, 10 janvier (${LS.fmt(600)})`, run: () => go('BJ', 600, '🐍 Fête nationale du vodoun à Ouidah : tambours, Egungun et Zangbeto.') },
        { label: `🕉️ Varanasi, sur le Gange (${LS.fmt(1500)})`, run: () => go('IN', 1500, '🕉️ Cérémonie de l’aarti au bord du Gange à Varanasi.') }
      ] });
    } },
    { cat: 'voyage', icon: '🏡', label: 'Rendre visite à la famille au pays', ap: 3, cond: s => s.family.country === here() ? false : s.family.parents.some(p => p.alive) || false, run: s => {
      const cc = s.family.country;
      travelTo(cc, () => {
        const cost = LS.flightCost(here(), cc) + LS.C(cc).col * .5;
        if (s.money < cost) return LS.log(`💸 Le voyage coûte ${LS.fmt(cost)}.`, 'bad');
        LS.pay(cost); st('bonheur', 15); s.family.parents.forEach(p => p.rel = LS.clamp(p.rel + 15));
        LS.log(`🏡 Retour au pays (${LS.C(cc).name}) : retrouvailles émouvantes, valises pleines de cadeaux.`, 'big');
      });
    } },
    { cat: 'voyage', icon: '📋', label: 'Mes droits de séjour et nationalités', ap: 0, run: () => LS.adminSummary() },

    // ---------- Investissements ----------
    { cat: 'finances', icon: '🌍', label: 'Investir dans un pays (bourse, obligations, immobilier, terrain…)', ap: 1, cond: adult, run: s => {
      choose({ title: 'Type d’investissement', text: `Liquidités : ${LS.fmt(s.money)}. Rendements et risques réalistes : plus c’est rentable, plus c’est risqué.`,
        options: Object.entries(LS.INVEST).filter(([, v]) => !v.bank).map(([k, v]) => ({ label: `${v.icon} ${v.name}`, run: () => {
          if (v.global) return LS.investAmount(k, null);
          countryPick(v.name, k === 'immo' ? 'Certains pays interdisent aux étrangers d’acheter un logement.' : k === 'obligations' ? 'Rendement plus élevé dans les pays émergents, mais risque de change et de défaut.' : '',
            cc => LS.investAmount(k, cc), cc => k === 'obligations' ? `${(bondYield(cc) * 100).toFixed(1)} %/an` : k === 'bourse' ? exchangeOf(cc) : k === 'immo' && NO_FOREIGN_PROPERTY.includes(cc) ? 'interdit aux étrangers' : '', cc => v.avail(cc), true);
        } })) });
    } },

    // ---------- Réseaux sociaux ----------
    { cat: 'social', icon: '➕', label: 'Créer un compte sur un réseau social', ap: 0, cond: s => age() < 13 ? 'À partir de 13 ans' : Object.keys(LS.PLATFORMS).some(p => s.social[p] === undefined) || false, run: s => {
      choose({ title: 'Quel réseau ?', options: Object.entries(LS.PLATFORMS).filter(([k]) => s.social[k] === undefined).map(([k, P]) => ({
        label: `${P.icon} ${P.name} — ${P.tip}`, disabled: age() < P.age, run: () => { s.social[k] = LS.ri(5, 60); s.socialLast[k] = s.t; LS.log(`${P.icon} Compte ${P.name} créé.`); } })) });
    } },
    { cat: 'social', icon: '✍️', label: 'Publier du contenu', ap: 1, cond: s => Object.keys(s.social).length > 0 || false, run: s => LS.socialPost(1) },
    { cat: 'social', icon: '🎬', label: 'Tourner une vidéo / faire un live', ap: 2, cond: s => ['tiktok', 'youtube', 'instagram', 'facebook'].some(k => s.social[k] !== undefined) || false, run: () => LS.socialPost(3, ['tiktok', 'youtube', 'instagram', 'facebook']) },
    { cat: 'social', icon: '🚀', label: 'Sponsoriser ses publications', ap: 1, cond: s => !Object.keys(s.social).length ? false : s.money > col() * .2 || 'Pas assez d’argent', run: s => {
      choose({ title: 'Publicité', options: Object.keys(s.social).map(k => ({ label: `${LS.PLATFORMS[k].icon} ${LS.PLATFORMS[k].name} — budget ${LS.fmt(col() * .2)}`, run: () => {
        LS.pay(col() * .2); const g = Math.round(col() * .2 / LS.rnd(.05, .3)); s.social[k] += g; s.socialLast[k] = s.t; LS.log(`🚀 +${fmtN(g)} abonnés ${LS.PLATFORMS[k].name}.`);
      } })) });
    } },
    { cat: 'social', icon: '🤳', label: 'Collaboration avec un influenceur', ap: 2, cond: s => !Object.keys(s.social).length ? false : LS.totalFollowers(s) < 5000 ? '5 k abonnés requis' : true, run: s => {
      const k = LS.pick(Object.keys(s.social)); const g = Math.round(s.social[k] * LS.rnd(.1, .5) + 500); s.social[k] += g; s.socialLast[k] = s.t; s.fame = LS.clamp(s.fame + 1);
      LS.log(`🤳 Collaboration réussie : +${fmtN(g)} abonnés ${LS.PLATFORMS[k].name}.`, 'good');
    } },

    // ---------- Réseau, conférences, panels ----------
    { cat: 'social', icon: '🤝', label: 'Réseauter (LinkedIn, cafés, anciens élèves)', ap: 1, cond: () => age() >= 16 || 'À partir de 16 ans', run: s => {
      s.network = LS.clamp(s.network + LS.rnd(1, 3) * (1 + s.stats.charisme / 100)); if (s.social.linkedin !== undefined) { s.social.linkedin += LS.ri(5, 30); s.socialLast.linkedin = s.t; }
    } },
    { cat: 'social', icon: '🎟️', label: 'Assister à une conférence / un salon', ap: 2, cond: () => age() >= 16 || 'À partir de 16 ans', run: s => {
      const lvl = LS.proLevel(s);
      choose({ title: 'Événements professionnels', text: `Votre niveau professionnel : ${lvl}/100 (réseau, notoriété, poste, entreprises). Les grands événements exigent un certain niveau.`,
        options: LS.CONFERENCES.filter(cf => !cf.invite).map(cf => {
          const why = lvl < cf.lvl ? `niveau ${cf.lvl} requis` : cf.office && !(s.job && s.job.career === 'politique' && s.job.rank >= cf.office) ? 'réservé aux ministres et chefs d’État' : '';
          return { label: `${cf.name}${cf.city ? ' — ' + cf.city + ' ' + LS.flag(cf.cc) : ''}${cf.ticket ? ' — billet ' + LS.fmtUSD(cf.ticket) : ''}${why ? ' — ' + why : ''}`, disabled: !!why, run: () => conferenceGo(cf, false) };
        }) });
    } },
    { cat: 'social', icon: '🎙️', label: 'Intervenir comme speaker / panéliste', ap: 3, cond: s => age() < 18 ? 'Réservé aux majeurs' : LS.proLevel(s) < 25 ? 'Niveau professionnel 25 requis' : true, run: s => {
      const lvl = LS.proLevel(s);
      choose({ title: 'Prendre la parole', text: `Il faut un niveau supérieur d’environ 15 points à celui de l’événement. Votre niveau : ${lvl}.`,
        options: LS.CONFERENCES.filter(cf => cf.id !== 'salon').map(cf => {
          const ok = lvl >= cf.lvl + 15 && (!cf.office || (s.job && s.job.career === 'politique' && s.job.rank >= cf.office));
          return { label: `${cf.name}${cf.city ? ' — ' + cf.city : ''}${ok ? '' : ' — niveau ' + (cf.lvl + 15) + ' requis'}`, disabled: !ok, run: () => conferenceGo(cf, true) };
        }) });
    } },

    // ---------- Vie quotidienne ----------
    { cat: 'perso', icon: '🎨', label: 'Pratiquer un loisir', ap: 1, run: s => {
      choose({ title: 'Quel loisir ?', options: Object.entries(LS.HOBBIES).map(([k, h]) => ({ label: `${h.icon} ${h.name}`, run: () => {
        Object.entries(h.fx).forEach(([st2, v]) => st(st2, v));
        if (!s.hobbies.includes(k)) s.hobbies.push(k);
        if (h.social && s.social[h.social] !== undefined) { s.social[h.social] += LS.ri(3, 25); s.socialLast[h.social] = s.t; }
      } })) });
    } },
    { cat: 'finances', icon: '🚗', label: 'Acheter une voiture', ap: 1, cond: s => s.flags.car ? false : age() < 18 ? 'Réservé aux majeurs' : !s.flags.permis ? 'Permis de conduire requis' : true, run: s => {
      choose({ title: 'Quelle voiture ?', options: [['occasion', 'Voiture d’occasion', 6], ['neuve', 'Voiture neuve', 20], ['luxe', 'Voiture de luxe', 80]].map(([k, n, m]) => ({
        label: `${n} — ${LS.fmt(col() * m)}`, disabled: s.money < col() * m, run: () => { LS.pay(col() * m); s.flags.car = k; s.flags.carValue = col() * m; st('bonheur', k === 'luxe' ? 12 : 6); if (k === 'luxe') st('charisme', 3); LS.log(`🚗 Vous achetez une ${n.toLowerCase()} (entretien et assurance chaque mois).`, 'good'); } })) });
    } },
    { cat: 'finances', icon: '🔑', label: 'Vendre ma voiture', ap: 0, cond: s => !!s.flags.car || false, run: s => { const v = (s.flags.carValue || 0) * .5; s.money += v; s.flags.car = null; s.flags.carValue = 0; LS.log(`🔑 Voiture vendue ${LS.fmt(v)}.`); } },
    { cat: 'finances', icon: '🩺', label: 'Souscrire une assurance santé', ap: 0, cond: s => s.flags.insurance ? false : age() >= 18 || false, run: s => { s.flags.insurance = 1; LS.log(`🩺 Assurance santé souscrite (${LS.fmt(col() * (here() === 'US' ? .22 : .05))}/mois) : vos frais médicaux sont remboursés à 75 %.`, 'good'); } },
    { cat: 'finances', icon: '✂️', label: 'Résilier l’assurance santé', ap: 0, cond: s => !!s.flags.insurance || false, run: s => { s.flags.insurance = 0; LS.log('✂️ Assurance santé résiliée.'); } },
    { cat: 'famille', icon: '🐶', label: 'Adopter un animal de compagnie', ap: 1, cond: s => s.flags.pet ? false : age() >= 8 || false, run: s => {
      choose({ title: 'Quel animal ?', options: ['🐶 Chien', '🐱 Chat', '🦜 Perroquet', '🐠 Poissons'].map(n => ({ label: n, run: () => { s.flags.pet = n; st('bonheur', 8); LS.log(`${n.split(' ')[0]} Vous adoptez un compagnon : ${n.split(' ')[1].toLowerCase()} !`, 'good'); } })) });
    } },
    { cat: 'famille', icon: '🦴', label: 'Jouer avec mon animal', ap: 1, cond: s => !!s.flags.pet || false, run: () => { st('bonheur', 3); st('forme', 1); } }
  );

  // ===================== Banque =====================
  LS.ACCOUNTS = {
    mobile: { name: 'Mobile money', icon: '📲', fee: 0, fx: .03, send: .015, tip: 'Sans papiers ni frais de tenue : ouvert à partir de 15 ans. Disponible en Afrique.' },
    courant: { name: 'Compte courant (banque locale)', icon: '🏦', fee: .004, fx: .025, send: .05, tip: 'Carte bancaire, crédit, livret d’épargne. Exige un titre de séjour.' },
    neo: { name: 'Néobanque multidevises', icon: '💳', fee: 0, fx: .005, send: .01, tip: 'Carte internationale : change presque gratuit en voyage et virements à l’étranger bon marché.' },
    prive: { name: 'Banque privée', icon: '🔐', fee: .02, fx: .003, send: .002, tip: 'Gestion de fortune (Suisse, Singapour, Luxembourg, Dubaï) : dépôt minimum de 500 000 $.' }
  };
  const PRIVATE_BANKING = ['CH', 'SG', 'LU', 'AE', 'MC'];
  LS.hasBank = (s = LS.S) => s.accounts.length > 0;
  LS.fxRate = cc => {
    const s = LS.S;
    if (!cc || LS.C(cc).cur === LS.hereC().cur) return 0;
    return s.accounts.length ? Math.min(...s.accounts.map(a => LS.ACCOUNTS[a.type].fx)) : .06;
  };
  const savingsRate = cc => { const c = LS.C(cc); return rich(c) ? .025 : LS.clamp(bondYield(cc) - .03, .02, .14); };
  LS.INVEST.epargne = { name: 'Livret d’épargne', icon: '🐷', bank: true, avail: cc => LS.S.accounts.some(a => a.cc === cc && a.type !== 'mobile'),
    make: cc => { const y = savingsRate(cc); return { name: `Livret d’épargne — ${LS.C(cc).name} (${(y * 100).toFixed(1)} %/an)`, mu: rich(LS.C(cc)) ? 0 : -(y - .03) * .7 / 12, sigma: .002, yld: y }; } };

  // Conversion lors d'un déménagement dans un pays d'une autre devise
  const origMove = LS.move;
  LS.move = function (cc, city, silent) {
    const s = LS.S, from = here();
    const fx = LS.C(cc) && LS.C(cc).cur !== LS.C(from).cur && s.money > 0 ? LS.fxRate(cc) * .5 : 0;
    const r = origMove.apply(this, arguments);
    if (r !== false && here() === cc && fx) { const fee = s.money * fx; s.money -= fee; if (fee > 1) LS.log(`💱 Conversion de votre argent en ${LS.C(cc).cur} : ${LS.fmt(fee)} de frais de change.`); }
    return r;
  };

  LS.ACTIONS.push(
    { cat: 'finances', icon: '🏦', label: 'Ouvrir un compte bancaire', ap: 1, cond: () => age() >= 15 || 'À partir de 15 ans', run: s => {
      const cc = here(), opts = [];
      const has = t => s.accounts.some(a => a.type === t && (t === 'neo' || a.cc === cc));
      if (LS.region(cc) === 'AF' && !has('mobile')) opts.push({ type: 'mobile', cc, ok: true });
      if (!has('courant')) opts.push({ type: 'courant', cc, ok: age() < 18 ? 'à partir de 18 ans' : LS.canLive(s, cc) ? true : 'titre de séjour ou nationalité requis' });
      if (!has('neo')) opts.push({ type: 'neo', cc, ok: age() < 18 ? 'à partir de 18 ans' : LS.isLegal(s, cc) ? true : 'séjour légal requis' });
      PRIVATE_BANKING.filter(p => !s.accounts.some(a => a.type === 'prive' && a.cc === p)).forEach(p => opts.push({ type: 'prive', cc: p, ok: s.money >= 5e5 ? true : 'dépôt minimum 500 000 $' }));
      if (!opts.length) return LS.log('🏦 Vous avez déjà tous les comptes possibles ici.');
      choose({ title: 'Ouvrir un compte', text: `Comptes actuels : ${s.accounts.length ? s.accounts.map(a => LS.ACCOUNTS[a.type].name + ' (' + LS.C(a.cc).name + ')').join(', ') : 'aucun — tout votre argent est en liquide'}.`,
        options: opts.map(o => { const A = LS.ACCOUNTS[o.type]; return { label: `${A.icon} ${A.name}${o.type === 'prive' ? ' — ' + LS.flag(o.cc) + ' ' + LS.C(o.cc).name : ''} — ${o.ok === true ? A.tip : o.ok}`, disabled: o.ok !== true, run: () => {
          s.accounts.push({ type: o.type, cc: o.cc });
          LS.log(`${A.icon} ${A.name} ouvert${o.type === 'neo' ? '' : ' (' + LS.C(o.cc).name + ')'}. Votre argent est en sécurité.`, 'good');
        } }; }) });
    } },
    { cat: 'finances', icon: '🐷', label: 'Placer sur un livret d’épargne', ap: 0, cond: s => !s.accounts.some(a => a.type !== 'mobile' && a.type !== 'neo') ? false : s.money > 0 || 'Pas de liquidités', run: s => {
      const ccs = [...new Set(s.accounts.filter(a => a.type === 'courant' || a.type === 'prive').map(a => a.cc))];
      choose({ title: 'Livret d’épargne', text: 'Sans risque, retrait à tout moment, sans frais. Dans les pays à forte inflation, le taux élevé est en partie mangé par la baisse de la monnaie.',
        options: ccs.map(cc => ({ label: `${LS.flag(cc)} ${LS.C(cc).name} — ${(savingsRate(cc) * 100).toFixed(1)} %/an`, run: () => LS.investAmount('epargne', cc) })) });
    } },
    { cat: 'famille', icon: '💸', label: 'Envoyer de l’argent à la famille', ap: 0, cond: s => !s.family.parents.some(p => p.alive) ? false : age() < 18 ? 'Réservé aux majeurs' : s.money > 0 || 'Pas de liquidités', run: s => {
      const rate = s.family.country === here() ? 0 : s.accounts.length ? Math.min(...s.accounts.map(a => LS.ACCOUNTS[a.type].send)) : .08;
      choose({ title: 'Soutenir la famille', text: s.family.country === here() ? 'Vos parents vivent dans le même pays.' : `Transfert vers ${LS.C(s.family.country).name} : frais de ${(rate * 100).toFixed(1)} %${s.accounts.length ? '' : ' (agence de transfert, faute de compte)'}.`,
        options: [.05, .1, .25].map(f => ({ label: `Envoyer ${LS.fmt(s.money * f)}`, run: () => {
          const sent = s.money * f; s.money -= sent;
          s.family.parents.forEach(p => { if (p.alive) p.rel = LS.clamp(p.rel + 4 + f * 30); });
          st('karma', 2 + f * 10); st('bonheur', 3);
          LS.log(`💸 Vous envoyez ${LS.fmt(sent * (1 - rate))} à votre famille${rate ? ' (frais : ' + LS.fmt(sent * rate) + ')' : ''}.`, 'good');
        } })) });
    } }
  );

  // Montant d'un investissement
  LS.investAmount = function (kind, cc) {
    const s = LS.S, v = LS.INVEST[kind];
    if (cc && LS.countryLocked(cc)) return LS.paywall();
    if (kind === 'immo' && NO_FOREIGN_PROPERTY.includes(cc) && !LS.isCitizen(s, cc)) return LS.log(`🚫 ${LS.C(cc).name} interdit (ou limite fortement) l’achat de logements par les étrangers.`, 'bad');
    const make = amount => {
      if (s.money < amount) return LS.log('💸 Pas assez de liquidités.', 'bad');
      s.money -= amount;
      const m = v.make(cc);
      const item = { kind, cc: cc || 'XX', name: m.name, value: amount, cost: amount, mu: m.mu, sigma: m.sigma, yld: m.yld, since: s.t };
      if (kind === 'angel') item.exitAt = s.t + LS.ri(24, 84);
      s.portfolio.push(item);
      LS.log(`${v.icon} Investissement : ${m.name} — ${LS.fmt(amount)}.`, 'good');
      if (kind === 'angel') s.network = LS.clamp(s.network + 3);
    };
    if (v.unit) {
      const unit = v.unit(cc);
      return choose({ title: v.name + (cc ? ' — ' + LS.C(cc).name : ''), text: `Prix d’un bien : ${LS.fmt(unit, cc)} (≈ ${LS.fmtUSD(unit)}).`,
        options: [1, 2, 5].map(n => ({ label: `Acheter ${n} bien(s) — ${LS.fmt(unit * n)}`, disabled: s.money < unit * n, run: () => make(unit * n) })) });
    }
    const opts = [.1, .25, .5, 1].map(f => ({ label: `${Math.round(f * 100)} % de vos liquidités — ${LS.fmt(Math.max(0, s.money) * f)}`, disabled: s.money <= 0, run: () => make(s.money * f) }));
    choose({ title: v.name + (cc ? ' — ' + LS.C(cc).name : ''), text: kind === 'angel' ? 'Vous misez sur plusieurs jeunes startups. La plupart échouent, mais une pépite peut tout rembourser. Résultat dans 2 à 7 ans.' : '', options: opts });
  };

  LS.sellInvestment = function (i) {
    const s = LS.S, p = s.portfolio[i];
    const fee = { immo: .06, terrain: .1, angel: .5, epargne: 0 }[p.kind] ?? .01;
    const v = p.value * (1 - fee);
    s.money += v; s.portfolio.splice(i, 1);
    LS.log(`💱 Vente : ${p.name} — ${LS.fmt(v)} (${v >= p.cost ? '+' : ''}${LS.fmt(v - p.cost)}).`, v >= p.cost ? 'good' : 'bad');
  };

  // Publication sur les réseaux
  LS.socialPost = function (power, only) {
    const s = LS.S;
    const keys = Object.keys(s.social).filter(k => !only || only.includes(k));
    choose({ title: power > 1 ? 'Vidéo / live' : 'Publier', options: keys.map(k => ({ label: `${LS.PLATFORMS[k].icon} ${LS.PLATFORMS[k].name} (${fmtN(s.social[k])} abonnés)`, run: () => {
      const P = LS.PLATFORMS[k];
      let topic = 1;
      if (['tiktok', 'youtube', 'instagram'].includes(k) && s.music.genre) topic += s.skills.musique / 40;
      if (['instagram', 'tiktok'].includes(k) && s.sport.disc) topic += s.skills.sport / 50;
      if (['x', 'facebook'].includes(k) && s.politics.party) topic += s.politics.capital / 50;
      if (k === 'linkedin') topic += (s.job ? s.job.rank * .3 : 0) + s.biz.length * .5 + s.edu.level / 8;
      let gain = LS.rnd(3, 20) * power * (1 + s.stats[P.stat] / 50) * topic * (1 + Math.sqrt(s.social[k]) / 60);
      const viral = Math.random() < P.viral * (power > 1 ? 1.6 : 1);
      if (viral) gain *= LS.rnd(30, 300);
      s.social[k] += gain; s.socialLast[k] = s.t;
      s.fame = LS.clamp(s.fame + (viral ? 3 : .1));
      if (k === 'linkedin') s.network = LS.clamp(s.network + .5);
      if (viral) LS.log(`🔥 Votre publication ${P.name} devient virale : +${fmtN(gain)} abonnés !`, 'big');
      else if (gain > 50) LS.log(`${P.icon} +${fmtN(gain)} abonnés ${P.name}.`);
      if (Math.random() < .015 && s.social[k] > 2000) LS.queueEvent('badBuzz');
    } })) });
  };

  // ===================== Démarches de nationalité : récapitulatif =====================
  LS.adminSummary = function () {
    const s = LS.S;
    const lines = [];
    lines.push(`Nationalité(s) : ${s.citizenships.map(x => LS.flag(x) + ' ' + LS.C(x).name).join(', ')}`);
    const noDual = s.citizenships.filter(x => LS.NO_DUAL.includes(x));
    if (noDual.length) lines.push(`⚠️ ${noDual.map(x => LS.C(x).name).join(', ')} n’accepte(nt) pas la double nationalité : en acquérir une autre vous la ferait perdre.`);
    const ccs = new Set([...Object.keys(s.legal).filter(k => s.legal[k] > 0), LS.here(s), ...s.pr]);
    ccs.forEach(cc => {
      if (LS.isCitizen(s, cc) || !LS.C(cc)) return;
      const c = LS.C(cc), m = s.legal[cc] || 0;
      const prNeed = cc === 'CA' || cc === 'AU' || cc === 'NZ' ? 24 : 60;
      const natLang = LS.natLang(cc);
      lines.push(`\n${LS.flag(cc)} ${c.name} — séjour légal : ${Math.floor(m / 12)} an(s) ${m % 12} mois`);
      lines.push(s.pr.includes(cc) ? '   ✔ Résident permanent' : `   Résidence permanente : ${m >= prNeed ? '✔ durée atteinte, faites la demande' : `${prNeed - m} mois restants`}${cc === 'CA' ? ' (ou Entrée express directement)' : ''}`);
      lines.push(c.nat >= 30 ? '   Naturalisation quasi impossible dans ce pays' : `   Naturalisation : ${c.nat} ans de résidence (${Math.max(0, c.nat * 12 - m)} mois restants), langue ${natLang}/100 (vous : ${Math.round(LS.bestLocalLang(s, cc))})${LS.NO_DUAL.includes(cc) ? ' — exige de renoncer à vos autres nationalités' : ''}`);
    });
    if (s.family.married && s.family.partner && !LS.isCitizen(s, s.family.partner.country)) lines.push(`\n💍 Mariage avec un·e ressortissant·e de ${LS.C(s.family.partner.country).name} : naturalisation possible après 3 ans de mariage et 2 ans de résidence là-bas.`);
    lines.push('\n💡 Autres voies : Entrée express (Canada), visas à points (Australie, Nouvelle-Zélande), golden visas, citoyenneté par investissement (Caraïbes, Turquie, Vanuatu…) — dans « Demander un visa / titre de séjour ».');
    choose({ title: '📋 Mes droits et démarches', text: lines.join('\n'), options: [{ label: 'Faire une démarche', run: () => LS.ACTIONS.find(a => a.label.startsWith('Demander un visa')).run(s) }, { label: 'Fermer', run: () => { } }] });
  };

  // Niveau de langue exigé pour la naturalisation
  LS.natLang = cc => ({ CA: 40, US: 50, AU: 50, NZ: 50, FR: 65, DE: 55, GB: 60, BE: 55, CH: 60, NL: 55, IT: 55, ES: 55, PT: 50, IE: 50, SE: 0, NO: 50, DK: 65 }[cc] ?? 50);

  // Naturalisation avec règles de double nationalité
  LS.naturalize = function (cc, how) {
    const s = LS.S, c = LS.C(cc);
    const lost = [];
    if (LS.NO_DUAL.includes(cc)) lost.push(...s.citizenships);
    s.citizenships.forEach(x => { if (LS.NO_DUAL.includes(x) && !lost.includes(x)) lost.push(x); });
    s.citizenships = s.citizenships.filter(x => !lost.includes(x));
    s.citizenships.push(cc);
    s.pr = s.pr.filter(x => x !== cc);
    LS.log(`🎉 Vous devenez citoyen(ne) de ${c.name}${how ? ' (' + how + ')' : ''} ! Nouveau passeport ${LS.flag(cc)}.`, 'big');
    if (lost.length) LS.log(`⚠️ Vous perdez la nationalité : ${lost.map(x => LS.C(x).name).join(', ')} (pas de double nationalité).`, 'warn');
    s.stats.bonheur = LS.clamp(s.stats.bonheur + 10);
  };
  LS.dualWarning = cc => {
    const s = LS.S;
    const lose = LS.NO_DUAL.includes(cc) ? s.citizenships.slice() : s.citizenships.filter(x => LS.NO_DUAL.includes(x));
    return lose.length ? ` ⚠️ vous perdrez : ${lose.map(x => LS.C(x).name).join(', ')}` : '';
  };

  // Score « Entrée express » (Canada) simplifié, sur ~600
  LS.expressScore = function (s = LS.S) {
    const a = LS.age(s);
    const ageP = a < 18 ? 0 : a <= 29 ? 110 : Math.max(0, 110 - (a - 29) * 6);
    const eduP = [0, 0, 0, 30, 90, 120, 135, 150][s.edu.level] || 0;
    const fr = s.langs.fr || 0, en = s.langs.en || 0;
    const lang = Math.max(fr, en);
    const langP = lang >= 80 ? 136 : lang >= 70 ? 116 : lang >= 60 ? 90 : lang >= 50 ? 60 : 0;
    const bilP = fr >= 60 && en >= 50 ? 50 : 0;
    const workP = Math.min(80, Math.floor(s.workMonths / 12) * 20);
    const caP = Math.min(80, Math.floor((s.legal.CA || 0) / 12) * 30);
    const offerP = s.offer && s.offer.country === 'CA' ? 50 : 0;
    return ageP + eduP + langP + bilP + workP + caP + offerP;
  };
  LS.pointsScore = function (s = LS.S) { // Australie / Nouvelle-Zélande (sur ~120)
    const a = LS.age(s);
    const ageP = a >= 25 && a <= 32 ? 30 : a >= 18 && a <= 39 ? 25 : a <= 44 ? 15 : 0;
    const en = s.langs.en || 0;
    const engP = en >= 80 ? 20 : en >= 65 ? 10 : 0;
    const eduP = s.edu.level >= 7 ? 20 : s.edu.level >= 5 ? 15 : s.edu.level >= 4 ? 10 : 0;
    const workP = s.workMonths >= 96 ? 15 : s.workMonths >= 60 ? 10 : s.workMonths >= 36 ? 5 : 0;
    return ageP + engP + eduP + workP;
  };

  // ===================== Évènements supplémentaires =====================
  Object.assign(LS.EVENTS, {
    badBuzz: { title: 'Bad buzz', text: () => 'Une de vos publications est sortie de son contexte : les commentaires s’enflamment.',
      options: () => [
        { label: 'Présenter des excuses sincères', run: () => { const s = LS.S; s.fame = LS.clamp(s.fame - 2); st('karma', 3); LS.log('🙏 Vos excuses calment la polémique.'); } },
        { label: 'Contre-attaquer', run: () => { const s = LS.S; if (Math.random() < .4) { s.fame = LS.clamp(s.fame + 5); LS.log('🔥 La polémique vous fait connaître encore plus.'); } else { Object.keys(s.social).forEach(k => s.social[k] *= .85); st('bonheur', -10); LS.log('💥 Vous perdez des milliers d’abonnés et un partenaire commercial.', 'bad'); } } },
        { label: 'Faire une pause des réseaux', run: () => { st('bonheur', 3); } }
      ] },
    brandDeal: { cond: s => ((s.social.instagram || 0) + (s.social.tiktok || 0) + (s.social.youtube || 0)) > 20000, w: 2, title: 'Partenariat commercial',
      text: () => 'Une marque vous propose un contrat pour promouvoir ses produits.',
      options: () => { const s = LS.S, fee = (LS.totalFollowers(s) / 1000) * LS.rnd(8, 25); return [
        { label: `Accepter (${LS.fmt(fee)})`, run: () => { s.money += fee; LS.log(`🤑 Partenariat signé : ${LS.fmt(fee)}.`, 'good'); } },
        { label: 'Refuser (la marque ne vous ressemble pas)', run: () => st('karma', 2) }]; } },
    cyberharcelement: { cond: s => LS.totalFollowers(s) > 5000, w: .8, run: s => { st('bonheur', -8); LS.log('😔 Vague de commentaires haineux sur vos réseaux. Pensez à vous protéger.', 'bad'); } },
    invitation: { cond: s => age() >= 20 && LS.proLevel(s) >= 35, w: 1.6, title: 'Invitation à intervenir',
      text: () => { const s = LS.S, lvl = LS.proLevel(s); const ok = LS.CONFERENCES.filter(cf => cf.lvl <= lvl - 10 && cf.id !== 'salon' && (!cf.office || (s.job && s.job.career === 'politique' && s.job.rank >= cf.office))); s.flags.inviteConf = (LS.pick(ok.slice(-4)) || LS.CONFERENCES[3]).id; const cf = LS.CONFERENCES.find(x => x.id === s.flags.inviteConf); return `Les organisateurs de ${cf.name}${cf.city ? ' (' + cf.city + ')' : ''} vous invitent comme panéliste. Voyage et hôtel pris en charge.`; },
      options: () => [
        { label: 'Accepter (3 PA le mois prochain)', run: () => { const s = LS.S; const cf = LS.CONFERENCES.find(x => x.id === s.flags.inviteConf); s.apPenalty += 3; if (cf.cc && !s.visited.includes(cf.cc)) s.visited.push(cf.cc); conferenceGo(Object.assign({}, cf, { cc: null, local: false, ticket: 0 }), true); } },
        { label: 'Décliner poliment', run: () => { } }
      ] },
    davos: { cond: s => LS.proLevel(s) >= 85 && !s.flags.davos, w: 1, title: 'Invitation à Davos', text: () => 'Le Forum économique mondial vous invite à Davos parmi les dirigeants de la planète.',
      options: () => [{ label: 'Accepter', run: () => { const s = LS.S; s.flags.davos = 1; s.apPenalty += 4; s.network = LS.clamp(s.network + 20); s.fame = LS.clamp(s.fame + 8); s.flags.investorUntil = s.t + 12; LS.log('🏔️ Davos : vous échangez avec des chefs d’État, des PDG et des prix Nobel.', 'big'); } }, { label: 'Décliner', run: () => { } }] },
    ceoQuits: { cond: s => s.biz.some(b => b.ceo && b.ceo.skill > 70), w: .5, run: s => { const b = s.biz.find(x => x.ceo && x.ceo.skill > 70); LS.log(`👋 ${b.ceo.name}, DG de « ${b.name} », est débauché·e par un concurrent. Il faut recruter quelqu’un d’autre.`, 'bad'); b.ceo = null; } },
    ceoFraud: { cond: s => s.biz.some(b => b.ceo && b.ceo.skill < 55), w: .4, run: s => { const b = s.biz.find(x => x.ceo && x.ceo.skill < 55); const loss = b.revenue * 4; s.money -= loss; LS.log(`🕵️ Détournement de fonds chez « ${b.name} » : votre DG ${b.ceo.name} a disparu avec ${LS.fmt(loss, b.country)}.`, 'bad'); b.ceo = null; b.revenue *= .7; } }
  });
})();
