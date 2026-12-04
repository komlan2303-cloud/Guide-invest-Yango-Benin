// Moteur du jeu : état, temps, statut légal, finances, santé, vieillissement, mort.
(function () {
  const LS = window.LS;
  const R = Math.random;

  // ---------- utilitaires ----------
  LS.rnd = (a, b) => a + R() * (b - a);
  LS.ri = (a, b) => Math.floor(LS.rnd(a, b + 1));
  LS.chance = p => R() < p;
  LS.pick = arr => arr[Math.floor(R() * arr.length)];
  LS.clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  LS.MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  LS.flag = cc => cc.toUpperCase().replace(/./g, ch => String.fromCodePoint(127397 + ch.charCodeAt(0)));
  LS.C = cc => LS.COUNTRIES[cc];

  const FIRST = {
    m: ['Kossi', 'Koffi', 'Mamadou', 'Chinedu', 'Kwame', 'Yao', 'Lucas', 'Hugo', 'Liam', 'Noah', 'Mehdi', 'Youssef', 'Diego', 'Mateo', 'Hiroshi', 'Wei', 'Arjun', 'Ivan', 'Emre', 'Jean', 'Sèna', 'Ifèdé'],
    f: ['Afi', 'Akossiwa', 'Aïcha', 'Ngozi', 'Ama', 'Fatou', 'Emma', 'Léa', 'Olivia', 'Sofia', 'Yasmine', 'Salma', 'Lucía', 'Valentina', 'Yuki', 'Mei', 'Priya', 'Anastasia', 'Elif', 'Marie', 'Mahoutin', 'Grâce']
  };
  LS.randomName = g => LS.pick(FIRST[g === 'f' ? 'f' : 'm']);

  LS.region = cc => {
    const rc = LS.COUNTRIES[cc];
    if (rc && rc.region) return rc.region;
    if (LS.AFRICA.includes(cc)) return 'AF';
    if (['FR', 'BE', 'CH', 'DE', 'NL', 'ES', 'IT', 'PT', 'GB', 'RU', 'TR'].includes(cc)) return 'EU';
    if (['US', 'CA', 'MX', 'BR'].includes(cc)) return 'AM';
    if (cc === 'AU') return 'OC';
    return 'AS';
  };
  LS.flightCost = (a, b) => (a === b ? 20 : LS.region(a) === LS.region(b) ? 250 : 850);

  // ---------- état ----------
  LS.S = null;
  const START_YEAR = 2026;

  LS.newGame = function ({ name, gender, country, wealth, city }) {
    const c = LS.C(country);
    const st = () => LS.ri(30, 75);
    const s = {
      v: 1, name, gender, birthCountry: country, citizenships: [country], t: 0, alive: true,
      residence: { country, city: city || LS.pick(c.cities) },
      stats: { sante: LS.ri(70, 95), bonheur: LS.ri(60, 85), intel: st(), apparence: st(), forme: LS.ri(40, 70), charisme: st(), karma: 50 },
      fame: 0,
      skills: { musique: 0, sport: 0, gestion: 0, politique: 0, militaire: 0 },
      talent: { musique: LS.ri(20, 90), sport: LS.ri(20, 90) },
      langs: {}, native: c.langs.slice(0, 2),
      money: 0, invest: 0, loan: 0, wealth,
      family: {
        country,
        parents: [
          { role: 'Mère', name: LS.randomName('f'), age: LS.ri(19, 38), alive: true, rel: LS.ri(60, 95) },
          { role: 'Père', name: LS.randomName('m'), age: LS.ri(21, 45), alive: true, rel: LS.ri(50, 90) }
        ],
        siblings: LS.ri(0, c.salary < 600 ? 5 : 2), partner: null, married: false, children: [], exPartners: 0
      },
      edu: { level: 0, diplomas: [], cur: null, lastGrade: null, field: null },
      job: null, offer: null, admission: null, workMonths: 0, pension: 0,
      biz: [],
      politics: { party: null, ruling: false, capital: 0, lastRun: -999, termStart: 0 },
      music: { genre: null, songs: 0, hits: 0 },
      sport: { disc: null },
      visas: {}, pr: [], legal: {}, culture: {}, visited: [country],
      housing: 'parents', flags: {}, cooldown: {},
      ap: 0, apMax: 0,
      log: [], died: null
    };
    s.culture[country] = 100;
    if (LS.migrate) LS.migrate(s);
    LS.S = s;
    LS.log(`👶 ${name} naît à ${s.residence.city} (${c.name}) dans une famille ${LS.WEALTH[wealth].toLowerCase()}.`, 'big');
    LS.log(`🌍 ${c.culture}`, 'info');
    LS.computeAP(true);
    return s;
  };

  LS.WEALTH = ['Très pauvre', 'Modeste', 'Classe moyenne', 'Aisée', 'Très riche'];

  LS.age = (s = LS.S) => Math.floor(s.t / 12);
  LS.dateStr = (s = LS.S) => `${LS.MONTHS[s.t % 12]} ${START_YEAR + Math.floor(s.t / 12)}`;
  LS.year = (s = LS.S) => START_YEAR + Math.floor(s.t / 12);
  LS.here = (s = LS.S) => s.residence.country;
  LS.hereC = (s = LS.S) => LS.C(s.residence.country);

  LS.log = function (text, type = '') {
    const s = LS.S;
    s.log.unshift({ d: `${LS.age(s)} ans · ${LS.dateStr(s)}`, text, type });
    if (s.log.length > 300) s.log.length = 300;
  };

  // ---------- argent ----------
  LS.toLocal = (usd, cc) => usd * LS.C(cc || LS.here()).rate;
  LS.fmt = function (usd, cc) {
    cc = cc || LS.here();
    const c = LS.C(cc);
    try {
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: c.cur, maximumFractionDigits: 0 }).format(usd * c.rate);
    } catch (e) { return Math.round(usd * c.rate).toLocaleString('fr-FR') + ' ' + c.cur; }
  };
  LS.fmtUSD = usd => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(usd);
  LS.col = (s = LS.S) => LS.hereC(s).col;
  LS.pay = function (usd) { LS.S.money -= usd; };
  LS.netWorth = s => s.money + s.invest - s.loan + s.biz.reduce((a, b) => a + LS.bizValue(b), 0) + (s.flags.houseValue || 0);

  // ---------- statut légal ----------
  LS.isCitizen = (s, cc) => s.citizenships.includes(cc);
  LS.blocOf = cc => LS.C(cc).bloc;
  LS.freeMovement = (s, cc) => {
    const b = LS.blocOf(cc);
    return !!b && ['UE', 'CEDEAO', 'EAC', 'CCG', 'MERCOSUR', 'AES', 'CEMAC'].includes(b) && s.citizenships.some(x => LS.blocOf(x) === b);
  };
  LS.visaValid = (s, cc, type) => {
    const v = s.visas[cc];
    return v && v.until > s.t && (!type || v.type === type);
  };
  LS.canLive = (s, cc) => LS.isCitizen(s, cc) || s.pr.includes(cc) || LS.freeMovement(s, cc) ||
    (LS.visaValid(s, cc) && ['etudiant', 'travail', 'famille', 'investisseur'].includes(s.visas[cc].type));
  LS.canWork = (s, cc) => LS.isCitizen(s, cc) || s.pr.includes(cc) || LS.freeMovement(s, cc) ||
    (LS.visaValid(s, cc) && ['travail', 'famille', 'investisseur'].includes(s.visas[cc].type));
  LS.canStudyWork = (s, cc) => LS.canWork(s, cc) || LS.visaValid(s, cc, 'etudiant');
  LS.isLegal = (s, cc) => LS.canLive(s, cc) || LS.visaValid(s, cc, 'touriste');
  LS.canEnter = (s, cc) => {
    if (LS.canLive(s, cc) || LS.visaValid(s, cc)) return true;
    const best = Math.max(...s.citizenships.map(x => LS.C(x).passport));
    if (best >= 85 && LS.C(cc).strict <= 85) return true;
    // Libre circulation africaine partielle (Bénin, Rwanda, Ghana, Kenya, Sénégal : pas de visa pour les Africains)
    if (['BJ', 'RW', 'GH', 'KE', 'SN'].includes(cc) && s.citizenships.some(x => LS.AFRICA.includes(x))) return true;
    return false;
  };
  LS.legalLabel = (s = LS.S) => {
    const cc = LS.here(s);
    if (LS.isCitizen(s, cc)) return ['Citoyen', 'ok'];
    if (s.pr.includes(cc)) return ['Résident permanent', 'ok'];
    if (LS.freeMovement(s, cc)) return [`Libre circulation (${LS.blocOf(cc)})`, 'ok'];
    const v = s.visas[cc];
    if (v && v.until > s.t) {
      const names = { touriste: 'Visa touriste', etudiant: 'Titre de séjour étudiant', travail: 'Permis de travail', famille: 'Titre « vie privée et familiale »' };
      return [`${names[v.type]} (${v.until - s.t} mois)`, v.until - s.t < 4 ? 'warn' : 'ok'];
    }
    return ['Sans-papiers', 'bad'];
  };

  LS.langLevel = (s, l) => Math.round(s.langs[l] || 0);
  LS.bestLocalLang = (s, cc) => Math.max(0, ...LS.C(cc).langs.map(l => s.langs[l] || 0));
  LS.langList = arr => arr.map(l => LS.LANGS[l]).join(', ');

  // ---------- points d'action ----------
  LS.computeAP = function (reset) {
    const s = LS.S, a = LS.age(s);
    let ap;
    if (a < 6) ap = 0;
    else if (a < 12) ap = 4;
    else if (a < 18) ap = 6;
    else if (a < 70) ap = 12;
    else ap = 8;
    if (a >= 18 && s.edu.cur && !LS.PROGRAMS[s.edu.cur.prog].auto) ap -= 4;
    if (s.job) ap -= s.job.parttime ? 2 : 5;
    if (s.stats.sante < 30) ap -= 2;
    s.apMax = Math.max(a < 6 ? 0 : 2, ap);
    if (reset) { s.ap = Math.max(a < 6 ? 0 : 1, s.apMax - (s.apPenalty || 0)); s.apPenalty = 0; }
    else s.ap = Math.min(s.ap, s.apMax);
  };

  // ---------- emploi ----------
  LS.career = id => LS.CAREERS[id];
  LS.jobTitle = (s = LS.S) => {
    if (!s.job) return null;
    const c = LS.career(s.job.career);
    let t = c.ranks[s.job.rank][0];
    if (t === '__LEADER__') t = LS.C(s.job.country).leader;
    return t;
  };
  LS.rankSalary = (careerId, rank, cc) => LS.career(careerId).ranks[rank][1] * LS.C(cc).salary;

  LS.startJob = function (careerId, rank = 0, opts = {}) {
    const s = LS.S;
    const cc = opts.country || LS.here();
    if (s.job) LS.log(`🚪 Vous quittez votre poste de ${LS.jobTitle(s)}.`);
    const base = LS.rankSalary(careerId, rank, cc) * (opts.informal ? .65 : 1) * LS.rnd(.9, 1.12);
    s.job = { career: careerId, rank, country: cc, salary: base, perf: 50, months: 0, informal: !!opts.informal, parttime: !!opts.parttime, lastRaise: s.t };
    LS.log(`💼 Nouveau poste : ${LS.jobTitle(s)} (${LS.C(cc).name}) — ${LS.fmt(base, cc)} brut/mois${opts.informal ? ' (au noir)' : ''}.`, 'good');
    LS.computeAP();
  };
  LS.quitJob = function (reason) {
    const s = LS.S;
    if (!s.job) return;
    LS.log(reason || `🚪 Vous quittez votre poste de ${LS.jobTitle(s)}.`);
    s.job = null;
  };

  // ---------- entreprises ----------
  LS.bizValue = b => {
    const t = LS.BUSINESSES[b.type];
    const profit = b.revenue * b.margin * 12;
    if (t.startup) return Math.max(b.valuation || 0, 0) * b.share;
    return Math.max(0, profit * 4 + b.capital * .3) * b.share;
  };

  // ---------- santé & mort ----------
  function mortality(s) {
    const a = s.t / 12;
    const le = LS.hereC(s).lifeExp;
    const eff = a + (80 - le) * .45;
    let q = .0005 * Math.exp(.09 * (eff - 30)); // probabilité annuelle (Gompertz)
    q *= LS.clamp(1 + (55 - s.stats.sante) / 25, .3, 6);
    return Math.min(.95, q / 12);
  }

  LS.die = function (cause) {
    const s = LS.S;
    s.alive = false;
    s.died = { age: LS.age(s), cause, date: LS.dateStr(s), country: LS.here(s) };
    LS.log(`🕯️ ${s.name} meurt à ${LS.age(s)} ans (${cause}).`, 'bad');
  };

  // ---------- tour mensuel ----------
  LS.nextMonth = function () {
    const s = LS.S;
    if (!s.alive) return;
    s.t++;
    const a = LS.age(s);
    const cc = LS.here(s), c = LS.C(cc);
    const birthday = s.t % 12 === 0;

    // Famille vieillit
    if (birthday) {
      s.family.parents.forEach(p => {
        if (!p.alive) return;
        p.age++;
        const q = .0005 * Math.exp(.09 * (p.age + (80 - LS.C(s.family.country).lifeExp) * .45 - 30));
        if (LS.chance(q)) { p.alive = false; LS.log(`🖤 Votre ${p.role.toLowerCase()}, ${p.name}, est décédé(e) à ${p.age} ans.`, 'bad'); s.stats.bonheur -= 25; }
      });
      s.family.children.forEach(k => k.age++);
      if (s.family.partner) s.family.partner.age++;
      LS.log(`🎂 Vous avez ${a} ans.`, 'muted');
      // Langues maternelles chez l'enfant
      if (a <= 6) s.native.forEach((l, i) => { s.langs[l] = Math.min(i === 0 ? 100 : 75, (s.langs[l] || 0) + (i === 0 ? 17 : 12)); });
      if (a === 18) LS.adulthood();
    }

    // ----- Finances -----
    let income = 0, expense = 0;
    if (s.job) {
      const net = s.job.salary * (1 - (s.job.informal ? 0 : c.tax));
      income += net;
      s.job.months++; s.workMonths++;
      s.job.perf = LS.clamp(s.job.perf + (50 - s.job.perf) * .04 + LS.rnd(-2, 2));
      if (s.job.career === 'musique' || s.job.career === 'sport') s.job.salary = LS.rankSalary(s.job.career, s.job.rank, cc) * (.5 + s.fame / 60) * (s.job.career === 'sport' ? LS.SPORTS[s.sport.disc || 'football'].pay * (LS.leagueMult ? LS.leagueMult(s) : 1) : (LS.labelMult ? LS.labelMult(s) : 1));
    }
    if (s.pension && !s.job) income += s.pension;
    // argent de poche / aide des parents
    const parentsAlive = s.family.parents.some(p => p.alive);
    if (a >= 12 && a < 26 && parentsAlive && (a < 18 || s.edu.cur)) income += [0, .02, .1, .35, 1.2][s.wealth] * LS.C(s.family.country).col;
    // dépenses
    if (a >= 18 || s.housing !== 'parents') {
      let k = LS.HOUSING[s.housing].k;
      if (s.housing === 'parents' && (cc !== s.family.country || !parentsAlive)) { s.housing = 'coloc'; k = LS.HOUSING.coloc.k; LS.log('🏠 Vous ne pouvez plus vivre chez vos parents : vous passez en colocation.'); }
      expense += c.col * k;
      if (s.family.married && s.family.partner) expense += c.col * .2;
    }
    expense += s.family.children.filter(k => k.age < 18 && k.withYou !== false).length * c.col * .3;
    if (s.edu.cur && !LS.PROGRAMS[s.edu.cur.prog].auto) {
      if (s.edu.cur.schol) income += s.edu.cur.schol.stipend;
      else expense += s.edu.cur.tuition / 12;
    } else if (s.edu.cur && a < 18) expense += 0; // école payée par les parents
    // business
    s.biz.forEach(b => { const p = LS.tickBiz(b); income += p > 0 ? p * (1 - c.tax * .6) : p; });
    if (LS.tickPlus) { const x = LS.tickPlus(s, c); income += x.inc * (1 - c.tax * .4); expense += x.exp; }
    // emprunt
    if (s.loan > 0) { const pay = Math.min(s.loan, s.loan * .03 + s.loan * .012); expense += pay; s.loan = Math.max(0, s.loan - (pay - s.loan * .012)); }
    // placements
    if (s.invest > 0) s.invest *= 1 + LS.rnd(-.04, .052);
    s.money += income - expense;
    s.lastIncome = income; s.lastExpense = expense;
    if (s.money < 0 && a < 18 && parentsAlive) s.money = 0; // les parents couvrent les petites dépenses
    if (s.money < 0) {
      s.money *= 1.01; // agios / dettes informelles
      s.stats.bonheur -= 2;
      if (s.money < -3 * c.col && a >= 18) {
        const cheap = s.family.country === cc && parentsAlive ? 'parents' : 'coloc';
        if (s.housing === 'proprio') { s.money += s.flags.houseValue * .8; s.flags.houseValue = 0; LS.log('🏚️ La banque saisit votre maison.', 'bad'); }
        if (s.housing !== cheap) { s.housing = cheap; LS.log(`🏚️ Endetté(e), vous devez quitter votre logement : ${LS.HOUSING[cheap].name.toLowerCase()}.`, 'bad'); }
        if (s.invest > 0) { s.money += s.invest; s.invest = 0; LS.log('💱 Vos placements sont liquidés pour couvrir vos dettes.'); }
        s.stats.bonheur -= 2;
      }
      // Effacement partiel des dettes informelles (famille, amis, arrangements)
      if (s.money < -24 * c.col) { s.money = -24 * c.col; }
    }

    // ----- Études -----
    if (s.edu.cur) LS.tickEdu();
    else if (a === 6 && s.edu.level === 0) LS.enroll('primaire', null, cc);

    // ----- Emploi : départ forcé si plus de droit de travail -----
    if (s.job && !s.job.informal && s.job.country === cc && !LS.canWork(s, cc) && !(LS.visaValid(s, cc, 'etudiant') && s.job.parttime)) {
      LS.quitJob('⛔ Sans autorisation de travail valide, votre employeur doit mettre fin à votre contrat.');
    }
    if (s.job && s.job.perf < 15 && LS.chance(.25) && !['politique', 'musique', 'sport'].includes(s.job.career)) {
      LS.quitJob(`📉 Vous êtes licencié(e) de votre poste de ${LS.jobTitle(s)} pour performances insuffisantes.`);
      s.stats.bonheur -= 12;
    }
    if (s.job && s.job.career === 'politique') LS.tickMandate();

    // ----- Séjour -----
    if (LS.canLive(s, cc) || LS.visaValid(s, cc, 'touriste')) s.legal[cc] = (s.legal[cc] || 0) + 1;
    Object.keys(s.visas).forEach(k => {
      const v = s.visas[k];
      if (v.until === s.t && k === cc && !LS.canLive(s, cc)) LS.log(`⚠️ Votre ${v.type === 'touriste' ? 'visa touriste' : 'titre de séjour'} pour ${LS.C(k).name} a expiré. Vous êtes désormais en situation irrégulière !`, 'bad');
      if (v.until === s.t + 3 && k === cc && v.type !== 'touriste') LS.log(`⏳ Votre titre de séjour expire dans 3 mois. Pensez à le renouveler (onglet Voyage & visas).`, 'warn');
    });
    // Langue et adaptation culturelle
    if (a >= 6) {
      c.langs.forEach((l, i) => { if ((s.langs[l] || 0) < 85) s.langs[l] = (s.langs[l] || 0) + (i === 0 ? .9 : .3) * (a < 18 ? 1.5 : 1); });
      if (s.edu.cur && a >= 11 && !(s.langs.en >= 70)) s.langs.en = (s.langs.en || 0) + .25;
    }
    s.culture[cc] = Math.min(100, (s.culture[cc] || 0) + 1.5 + LS.bestLocalLang(s, cc) / 60);

    // ----- Santé, forme, bonheur -----
    const st = s.stats;
    const healthTarget = LS.clamp(95 - Math.max(0, a - 35) * 1.1 * (80 / c.lifeExp) + (st.forme - 50) * .25);
    st.sante += (healthTarget - st.sante) * .04 + LS.rnd(-.6, .4);
    if (a > 25) st.forme -= .25 + Math.max(0, a - 50) * .01;
    if (a > 30) st.apparence -= .04;
    let target = 52;
    if (s.family.partner) target += 6 + (s.family.partner.rel - 50) / 10;
    if (s.family.children.length) target += 3;
    if (s.job) target += 3;
    if (!s.job && a >= 22 && !s.edu.cur && !s.pension && a < 60) target -= 8;
    if (s.money > c.col * 12) target += 5;
    if (s.money < 0) target -= 10;
    target += LS.HOUSING[s.housing].k > .3 ? LS.HOUSING[s.housing].happy : 0;
    target -= (100 - s.culture[cc]) / 6;
    if (!LS.isLegal(s, cc)) target -= 15;
    if (st.sante < 40) target -= 10;
    st.bonheur += (target - st.bonheur) * .08 + LS.rnd(-1.5, 1.5);
    for (const k of Object.keys(st)) st[k] = LS.clamp(st[k]);
    s.fame = LS.clamp(s.fame - (s.fame > 20 ? .25 : .05));

    // Sans-papiers : contrôles
    if (!LS.isLegal(s, cc) && a >= 18 && LS.chance(.035)) LS.deport();

    // Sport : déclin avec l'âge
    if (s.job && s.job.career === 'sport') {
      if (a >= 31) s.skills.sport -= .4;
      if (a >= 34 && LS.chance(.03 * (a - 33))) { LS.quitJob(`🏁 À ${a} ans, vous annoncez la fin de votre carrière sportive. Merci pour tout !`); s.fame += 5; }
    }
    if (s.job && s.job.career === 'musique') LS.musicRank();

    // ----- Évènements -----
    LS.rollEvents();

    // ----- Mort -----
    if (s.alive) {
      if (st.sante <= 0) LS.die('maladie');
      else if (LS.chance(mortality(s))) LS.die(a > 70 ? 'vieillesse' : LS.pick(['crise cardiaque', 'maladie', 'accident']));
    }
    LS.computeAP(true);
    LS.save();
  };

  LS.adulthood = function () {
    const s = LS.S;
    const c = LS.C(s.family.country);
    const gift = [0, 1, 3, 12, 60][s.wealth] * c.col;
    s.money += gift;
    LS.log(`🎉 Majorité ! ${gift > 0 ? `Vos parents vous donnent ${LS.fmt(gift, s.family.country)} pour démarrer dans la vie.` : 'Votre famille n’a pas les moyens de vous aider financièrement.'}`, 'big');
  };

  LS.deport = function () {
    const s = LS.S;
    const cc = LS.here(s);
    const home = s.citizenships[0];
    LS.log(`🚓 Contrôle d'identité : sans titre de séjour valide, vous êtes arrêté(e) et expulsé(e) de ${LS.C(cc).name} vers ${LS.C(home).name}.`, 'bad');
    s.residence = { country: home, city: LS.pick(LS.C(home).cities) };
    if (s.job && s.job.country !== home) s.job = null;
    if (s.edu.cur && s.edu.cur.country !== home) { s.edu.cur = null; LS.log('🎓 Vos études à l’étranger sont interrompues.', 'bad'); }
    s.biz = s.biz.filter(b => b.country === home || (LS.log(`🏚️ Vous perdez votre entreprise « ${b.name} ».`, 'bad'), false));
    s.stats.bonheur -= 25; s.money *= .7;
    s.flags.deported = (s.flags.deported || 0) + 1;
    if (s.housing === 'proprio') s.housing = 'coloc';
  };

  // ---------- études ----------
  LS.enroll = function (prog, field, cc, schol) {
    const s = LS.S;
    const p = LS.PROGRAMS[prog];
    const c = LS.C(cc);
    const local = LS.isCitizen(s, cc) || s.pr.includes(cc) || LS.freeMovement(s, cc);
    s.edu.cur = {
      prog, field, country: cc, months: 0, total: p.years * 12,
      grade: s.edu.cur ? s.edu.cur.grade : LS.clamp(9 + s.stats.intel / 12 + LS.rnd(-1, 1), 0, 20),
      tuition: p.auto ? 0 : c.tuition[local ? 0 : 1] * LS.rnd(.85, 1.2), schol: schol || null
    };
    if (!p.auto) LS.log(`🎓 Inscription : ${p.name}${field ? ' en ' + LS.FIELDS[field] : ''} (${c.name})${schol ? ' — boursier : ' + schol.name : ''}.`, 'good');
    LS.computeAP();
  };

  LS.tickEdu = function () {
    const s = LS.S;
    const e = s.edu.cur;
    if (e.country !== LS.here(s)) { LS.log('🎓 Vous ne vivez plus dans le pays de vos études : vous êtes radié(e).', 'bad'); s.edu.cur = null; return; }
    e.months++;
    const base = 7 + s.stats.intel / 11;
    e.grade = LS.clamp(e.grade + (base - e.grade) * .05 + LS.rnd(-.3, .3), 0, 20);
    // Barrière de la langue d'enseignement
    const teachLvl = Math.max(...LS.C(e.country).teach.map(l => s.langs[l] || 0));
    if (teachLvl < 50 && !LS.PROGRAMS[e.prog].auto) e.grade -= (50 - teachLvl) / 100;
    if (e.months % 12 === 0) {
      const g = e.grade + LS.rnd(-1.2, 1.2);
      const p = LS.PROGRAMS[e.prog];
      if (g >= 10) {
        if (e.months >= e.total) return LS.graduate(g);
        if (!p.auto || LS.age(s) >= 11) LS.log(`📗 Année validée (${p.name}) avec ${g.toFixed(1)}/20.`, 'good');
      } else {
        e.months -= 12;
        e.repeats = (e.repeats || 0) + 1;
        LS.log(`📕 Année non validée (${g.toFixed(1)}/20) : vous redoublez.`, 'bad');
        s.stats.bonheur -= 8;
        if (e.repeats >= 3 && !p.auto) { LS.log('🎓 Trop de redoublements : vous êtes exclu(e) du cursus.', 'bad'); s.edu.cur = null; }
      }
    }
  };

  LS.graduate = function (g) {
    const s = LS.S;
    const e = s.edu.cur;
    const p = LS.PROGRAMS[e.prog];
    const mention = g >= 16 ? 'Très bien' : g >= 14 ? 'Bien' : g >= 12 ? 'Assez bien' : 'Passable';
    s.edu.level = Math.max(s.edu.level, p.level);
    s.edu.lastGrade = g;
    if (e.field) s.edu.field = e.field;
    s.edu.diplomas.push({ name: p.level === 1 ? LS.EDU[1] : p.level === 2 ? 'Brevet' : p.level === 3 ? 'Baccalauréat' : p.name, field: e.field, country: e.country, mention, grade: +g.toFixed(1), year: LS.year(s) });
    LS.log(`🎓 Diplôme obtenu : ${p.level === 3 ? 'Baccalauréat' : p.name}${e.field ? ' en ' + LS.FIELDS[e.field] : ''} (${LS.C(e.country).name}) — mention ${mention} (${g.toFixed(1)}/20).`, 'big');
    s.stats.bonheur += 10;
    s.edu.cur = null;
    const next = { primaire: 'college', college: 'lycee' }[e.prog];
    if (next) {
      if (e.prog === 'primaire' && s.wealth === 0 && LS.C(s.family.country).salary < 600 && LS.chance(.35)) {
        LS.queueEvent('schoolFees');
        return;
      }
      LS.enroll(next, null, e.country);
      s.edu.cur.grade = g;
    }
    if (e.prog === 'officier' && LS.isCitizen(s, e.country)) {
      LS.startJob('armee', 4, { country: e.country });
    }
    LS.computeAP();
  };

  // ---------- mandat politique ----------
  LS.tickMandate = function () {
    const s = LS.S, j = s.job;
    j.term = (j.term || 0) + 1;
    s.politics.capital = LS.clamp(s.politics.capital + .15);
    if (j.term % 60 === 0 && j.rank !== 3) {
      const p = LS.clamp(.25 + j.perf / 150 + s.fame / 300 + (s.politics.ruling ? .1 : 0), .05, .9);
      if (LS.chance(p)) { LS.log(`🗳️ Réélu(e) ! Vous conservez votre mandat de ${LS.jobTitle(s)}.`, 'good'); s.fame += 3; }
      else { LS.quitJob(`🗳️ Battu(e) aux élections, vous perdez votre mandat de ${LS.jobTitle(s)}.`); s.stats.bonheur -= 15; }
    }
    if (j.rank === 3 && LS.chance(.012)) { LS.quitJob('🔄 Remaniement ministériel : vous n’êtes pas reconduit(e) au gouvernement.'); }
  };

  // ---------- musique ----------
  LS.musicRank = function () {
    const s = LS.S, j = s.job;
    const th = [0, 40, 65, 85];
    let r = 0;
    th.forEach((v, i) => { if (s.fame >= v && i <= LS.rankCap('musique')) r = i; });
    if (r > j.rank) { j.rank = r; LS.log(`🌟 Votre notoriété explose : vous êtes désormais « ${LS.jobTitle(s)} » !`, 'big'); }
  };

  // La sauvegarde (emplacements, stockage natif, validation) est gérée dans premium.js
})();
