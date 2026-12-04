// Carrières de vocation approfondies : politique (parti, mandats, gouverner un pays), musique (label, albums,
// streaming, festivals, récompenses) et sport (formation, clubs, transferts, sélection nationale, blessures).
// Chargé après life-plus.js, avant ui.js.
(function () {
  const LS = window.LS;
  const st = (k, v) => { LS.S.stats[k] = LS.clamp(LS.S.stats[k] + v); };
  const age = () => LS.age(LS.S);
  const here = () => LS.here(LS.S);
  const hc = () => LS.hereC();
  const col = () => LS.col(LS.S);
  const choose = spec => LS.ui.choose(spec);
  const pct = p => `${Math.round(p * 100)} %`;
  const job = (s, k) => s.job && s.job.career === k;
  const pol = s => s.politics;
  const nat = (s, k, v) => { const n = s.politics.nation; if (n) n[k] = LS.clamp(n[k] + v); };

  // ===================== Onglets =====================
  const vi = LS.CATS.findIndex(c => c[0] === 'vocations');
  LS.CATS[vi] = ['vocations', '🎖️ Armée'];
  LS.CATS.splice(vi + 1, 0, ['politique', '🏛️ Politique'], ['musique', '🎤 Musique'], ['sport', '🏅 Sport']);
  const POL = /parti politique|Militer|meeting|élection|ministre/, MUS = /musique|Répéter|Composer|single|concert|Tournée/i, SPO = /sport|S’entraîner dur|Compétition/;
  LS.ACTIONS.forEach(a => {
    if (a.cat !== 'vocations') return;
    if (POL.test(a.label)) a.cat = 'politique'; else if (MUS.test(a.label)) a.cat = 'musique'; else if (SPO.test(a.label)) a.cat = 'sport';
  });
  const find = label => LS.ACTIONS.find(a => a.label === label);

  // ===================== Migration =====================
  const origMigrate = LS.migrate;
  LS.migrate = function (s) {
    origMigrate(s);
    const p = s.politics, num = (v, d, lo = 0, hi = 100) => (isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : d);
    p.approval = num(p.approval, 50); p.prank = num(p.prank, 0, 0, 3); p.own = !!p.own; p.terms = num(p.terms, 0, 0, 20);
    p.laws = num(p.laws, 0, 0, 999); p.projects = num(p.projects, 0, 0, 999); p.coalition = !!p.coalition; p.constChanged = !!p.constChanged;
    p.ministry = LS.MINISTRIES && LS.MINISTRIES[p.ministry] ? p.ministry : null;
    if (p.nation && typeof p.nation === 'object') { const n = {}; NATION_KEYS.forEach(k => { n[k] = num(p.nation[k], 50); }); p.nation = n; } else p.nation = null;
    const m = s.music;
    m.fans = num(m.fans, 0, 0, 5e9); m.albums = num(m.albums, 0, 0, 999); m.awards = num(m.awards, 0, 0, 999); m.lastRelease = num(m.lastRelease, -99, -999, 1e5);
    m.label = ['inde', 'major'].includes(m.label) ? m.label : null; m.manager = !!m.manager; m.distrib = !!m.distrib;
    m.band = m.band ? String(m.band).slice(0, 40) : null; m.instruments = Array.isArray(m.instruments) ? m.instruments.filter(i => INSTRUMENTS[i]) : [];
    m.lastTV = num(m.lastTV, -99, -999, 1e5);
    const sp = s.sport;
    sp.club = sp.club ? String(sp.club).slice(0, 50) : null; sp.league = LEAGUES[sp.league] ? sp.league : null;
    sp.agent = !!sp.agent; sp.staff = !!sp.staff; sp.academy = !!sp.academy;
    sp.injury = num(sp.injury, 0, 0, 24); sp.titles = num(sp.titles, 0, 0, 999); sp.caps = num(sp.caps, 0, 0, 999); sp.sponsor = num(sp.sponsor, 0, 0, 1e8);
    sp.medals = Array.isArray(sp.medals) ? sp.medals.filter(x => typeof x === 'string').map(x => x.slice(0, 60)).slice(-30) : [];
    sp.lastIntl = num(sp.lastIntl, -99, -999, 1e5);
    return s;
  };

  // =====================================================================
  //                               POLITIQUE
  // =====================================================================
  const NATION_KEYS = ['eco', 'social', 'secu', 'liberte', 'integrite', 'inter'];
  const NATION_NAMES = { eco: '📈 Économie', social: '🏥 Social', secu: '🛡️ Sécurité', liberte: '🗽 Libertés', integrite: '🧼 Intégrité', inter: '🌐 Image internationale' };
  const PARTY_RANKS = ['Militant(e)', 'Responsable local', 'Secrétaire général(e)', 'Président(e) du parti'];
  LS.MINISTRIES = {
    eco: { name: 'Économie et Finances', k: 'eco' }, sante: { name: 'Santé', k: 'social' }, edu: { name: 'Éducation nationale', k: 'social' },
    interieur: { name: 'Intérieur et Sécurité', k: 'secu' }, defense: { name: 'Défense', k: 'secu' }, ae: { name: 'Affaires étrangères', k: 'inter' },
    justice: { name: 'Justice', k: 'integrite' }, numerique: { name: 'Numérique et Innovation', k: 'eco' }, agri: { name: 'Agriculture', k: 'eco' },
    jeunesse: { name: 'Jeunesse et Sports', k: 'social' }
  };
  const IDEOLOGIES = [['Parti', 'du Renouveau'], ['Mouvement', 'pour la Justice sociale'], ['Union', 'des Forces du Progrès'], ['Alliance', 'citoyenne'], ['Rassemblement', 'pour la Démocratie'], ['Front', 'écologiste et solidaire'], ['Parti', 'libéral'], ['Convergence', 'patriotique']];

  const initNation = (s, cc) => {
    const c = LS.C(cc);
    s.politics.nation = {
      eco: LS.clamp(25 + Math.log10(c.salary) * 15 - c.unemp), social: LS.clamp(c.lifeExp - 25), secu: LS.clamp(40 + c.demo / 3),
      liberte: LS.clamp(c.demo), integrite: LS.clamp(c.demo * .75 + 10), inter: 50
    };
  };
  const nationScore = n => (n.eco * 1.3 + n.social * 1.2 + n.secu + n.liberte * .5 + n.integrite * .7 + n.inter * .3) / 5;

  LS.tickPolitics = function (s) {
    const p = s.politics;
    if (!p.party && !job(s, 'politique')) return;
    if (job(s, 'politique') && s.job.rank === 4 && p.nation) {
      const target = nationScore(p.nation);
      p.approval = LS.clamp(p.approval + (target - p.approval) * .04 + LS.rnd(-1.2, 1));
      NATION_KEYS.forEach(k => { p.nation[k] = LS.clamp(p.nation[k] + LS.rnd(-.6, .5)); });
    } else if (job(s, 'politique')) {
      p.approval = LS.clamp(p.approval + (s.job.perf - p.approval) * .03 + LS.rnd(-1, 1));
    } else p.approval = LS.clamp(p.approval + (45 + s.fame / 4 - p.approval) * .02);
  };

  // Mandat : réélection, limite de mandats, remaniement
  LS.tickMandate = function () {
    const s = LS.S, j = s.job, p = s.politics, c = LS.C(j.country);
    j.term = (j.term || 0) + 1;
    p.capital = LS.clamp(p.capital + .15);
    if (j.rank === 3) {
      if (LS.chance(p.approval < 35 ? .03 : .008)) { LS.quitJob('🔄 Remaniement ministériel : vous quittez le gouvernement.'); p.ministry = null; }
      return;
    }
    if (j.term % 60 !== 0) return;
    if (j.rank === 4) {
      p.terms++;
      if (c.demo >= 40 && p.terms >= 2 && !p.constChanged) return LS.leavePower('🏁 Après deux mandats, vous quittez le pouvoir comme le prévoit la Constitution.');
      const win = c.demo < 25 ? .92 : LS.clamp(.15 + p.approval / 90 + (p.coalition ? .05 : 0), .05, .95);
      if (LS.chance(win)) { LS.log(`🗳️ Réélu(e) ${LS.jobTitle(s)} avec ${Math.round(50 + p.approval / 4 + (c.demo < 25 ? 30 : 0))} % des voix !`, 'big'); s.fame = LS.clamp(s.fame + 3); }
      else LS.leavePower('🗳️ Battu(e) à la présidentielle. Vous reconnaissez votre défaite et passez le pouvoir.');
      return;
    }
    const win = LS.clamp(.2 + p.approval / 110 + j.perf / 400 + (p.ruling ? .05 : 0), .05, .92);
    if (LS.chance(win)) { LS.log(`🗳️ Réélu(e) ! Vous conservez votre mandat de ${LS.jobTitle(s)}.`, 'good'); s.fame = LS.clamp(s.fame + 2); }
    else { LS.quitJob(`🗳️ Battu(e) aux élections, vous perdez votre mandat de ${LS.jobTitle(s)}.`); st('bonheur', -15); }
  };

  LS.leavePower = function (msg) {
    const s = LS.S, p = s.politics, n = p.nation;
    LS.quitJob(msg);
    if (n) {
      const sc = Math.round(nationScore(n));
      LS.log(`📜 Bilan de votre présidence : ${NATION_KEYS.map(k => NATION_NAMES[k] + ' ' + Math.round(n[k])).join(' · ')}. Note globale : ${sc}/100${sc >= 60 ? ' — l’histoire retiendra un grand dirigeant.' : sc < 40 ? ' — un bilan sévèrement jugé.' : '.'}`, sc >= 60 ? 'big' : '');
      if (sc >= 60) { s.fame = LS.clamp(s.fame + 10); st('karma', 5); }
    }
    p.nation = null; p.terms = 0; p.constChanged = false;
  };

  // Probabilité d'élection
  const electionChance = (s, r, extra = 0) => {
    const c = hc(), p = s.politics;
    let x = .12 + LS.polBonus(s) + s.skills.politique / 300 + p.capital / 300 + s.fame / 300 + s.stats.charisme / 400 + (s.stats.karma - 50) / 300 + (p.approval - 50) / 200 + extra;
    if (s.edu.field === 'politique' || s.edu.field === 'droit') x += .03;
    if (c.demo < 35) x += p.ruling ? .25 : -.25;
    if (r === 4 && p.coalition) x += .08;
    if (r === 4 && p.own && p.prank === 3 && s.fame < 60) x -= .05;
    return LS.clamp(x, .03, .92);
  };

  // Élection : campagne avec stratégie et débat
  const el = find('Se présenter à une élection');
  if (el) {
    const oldCond = el.cond;
    el.cond = s => {
      const r0 = oldCond(s);
      if (r0 !== true) return r0;
      const r = job(s, 'politique') ? s.job.rank + 1 : 0;
      if (r === 4 && s.politics.prank < 2 && !s.politics.own) return 'Investiture du parti : soyez secrétaire général(e) ou président(e) du parti';
      return true;
    };
    el.run = s => {
      const r = job(s, 'politique') ? s.job.rank + 1 : 0;
      const o = LS.OFFICES[r], c = hc(), base = o.cost * c.salary;
      const fol = LS.totalFollowers(s);
      const plans = [
        { n: '🚪 Campagne de terrain (porte-à-porte, marchés, quartiers)', k: .6, b: .05, ap: 2 },
        { n: '📺 Campagne médiatique (affiches, radio, télévision)', k: 1.6, b: .1 },
        { n: `📱 Campagne numérique (${LS.fmtN(fol)} abonnés)`, k: .5, b: Math.min(.14, Math.log10(1 + fol) / 45) },
        { n: '🚁 Campagne de grande ampleur (meetings géants, caravanes)', k: 3.5, b: .16, ap: 1 }
      ];
      choose({ title: `Élections ${o.label} — ${c.name}`, text: `Sondage : ${Math.round(s.politics.approval)} % d’opinions favorables. ${c.demo < 35 ? (s.politics.ruling ? 'Le parti au pouvoir a un net avantage…' : 'Les élections sont peu transparentes pour l’opposition.') : ''}\nChoisissez votre stratégie de campagne :`,
        options: plans.map(pl => {
          const cost = base * pl.k, ch = electionChance(s, r, pl.b);
          return { label: `${pl.n} — ${LS.fmt(cost)} — chances ≈ ${pct(ch)}`, disabled: s.money < cost, run: () => {
            LS.pay(cost); s.politics.lastRun = s.t; if (pl.ap) s.apPenalty += pl.ap;
            if (r >= 2) {
              choose({ title: '📺 Débat télévisé', text: 'Face à votre principal adversaire, quelle attitude ?', options: [
                { label: 'Présenter un programme précis et chiffré', run: () => vote(s, r, pl.b + (LS.chance(.4 + s.stats.intel / 200) ? .06 : -.03)) },
                { label: 'Attaquer le bilan de l’adversaire', run: () => vote(s, r, pl.b + (LS.chance(.35 + s.stats.charisme / 200) ? .08 : -.06)) },
                { label: 'Rester calme et rassembleur', run: () => vote(s, r, pl.b + .02) }
              ] });
            } else vote(s, r, pl.b);
          } };
        }).concat([{ label: 'Renoncer', run: () => { } }]) });
    };
  }
  function vote(s, r, bonus) {
    const c = hc(), ch = electionChance(s, r, bonus);
    if (LS.chance(ch)) {
      LS.startJob('politique', r === 4 ? 4 : r, { country: here() });
      s.job.term = 0; s.fame = LS.clamp(s.fame + 5 + r * 5); s.politics.approval = LS.clamp(s.politics.approval + 4);
      if (r === 4) { initNation(s, here()); s.politics.terms = 0; s.politics.ruling = true; LS.log(`🇺🇳 HISTORIQUE : vous êtes élu(e) ${c.leader} avec ${Math.round(50 + ch * 20)} % des voix !`, 'big'); }
      else LS.log(`🗳️ Victoire ! Vous êtes élu(e) ${LS.jobTitle(s)} avec ${Math.round(45 + ch * 25)} % des voix.`, 'big');
    } else { LS.log(`🗳️ Défaite électorale (${Math.round(20 + ch * 40)} % des voix).`, 'bad'); st('bonheur', -10); s.politics.capital = LS.clamp(s.politics.capital - 5); }
  }

  // Nomination ministérielle : choix du portefeuille
  const mn = find('Briguer un poste de ministre');
  if (mn) mn.run = s => {
    if (!LS.chance(.15 + s.politics.capital / 400 + s.fame / 400 + (s.edu.level >= 6 ? .05 : 0))) return LS.log('📜 Le chef de l’État choisit quelqu’un d’autre cette fois.', 'bad');
    const offers = LS.shuffle(Object.keys(LS.MINISTRIES)).slice(0, 3);
    choose({ title: '📜 Proposition d’entrer au gouvernement', text: 'Le chef de l’État vous propose un portefeuille. Lequel choisissez-vous ?',
      options: offers.map(k => ({ label: `Ministre — ${LS.MINISTRIES[k].name}`, run: () => { LS.startJob('politique', 3); s.politics.ministry = k; s.fame = LS.clamp(s.fame + 10); LS.log(`📜 Nommé(e) ministre : ${LS.MINISTRIES[k].name} !`, 'big'); } })) });
  };
  LS.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const inParty = s => !!s.politics.party;
  const office = (s, ...ranks) => job(s, 'politique') && ranks.includes(s.job.rank);
  const P = (o) => Object.assign({ cat: 'politique' }, o);

  LS.ACTIONS.push(
    // ----- Engagement citoyen -----
    P({ icon: '✊', label: 'Engagement associatif / syndicat étudiant', ap: 2, cond: () => age() >= 14 || 'À partir de 14 ans', run: s => {
      s.skills.politique += 1.5; s.politics.capital = LS.clamp(s.politics.capital + 2); s.network = LS.clamp(s.network + 1); st('charisme', 1);
      LS.log(s.edu.cur && LS.PROGRAMS[s.edu.cur.prog].level >= 5 ? '✊ Vous vous investissez dans le syndicat étudiant : assemblées, tracts, négociations avec la fac.' : '✊ Vous animez une association de quartier.');
    } }),
    P({ icon: '📝', label: 'Manifester / lancer une pétition', ap: 1, cond: () => age() >= 14 || 'À partir de 14 ans', run: s => {
      s.politics.capital = LS.clamp(s.politics.capital + 1.5); s.fame = LS.clamp(s.fame + .5); st('karma', 1);
      if (hc().demo < 30 && LS.chance(.12)) { s.flags.casier = 1; st('bonheur', -10); LS.log('🚔 La manifestation est réprimée : garde à vue de 48 h, et un casier judiciaire.', 'bad'); }
      else LS.log('📝 Votre mobilisation fait parler d’elle.');
    } }),
    // ----- Vie du parti -----
    P({ icon: '🏳️', label: 'Créer mon propre parti', ap: 3, cond: s => s.politics.own ? false : age() < 21 ? 'À partir de 21 ans' : !LS.isCitizen(s, here()) ? 'Réservé aux citoyens' : s.politics.capital < 30 ? 'Capital politique 30 requis' : s.money < hc().salary * 3 ? `${LS.fmt(hc().salary * 3)} requis` : true, run: s => {
      const opts = LS.shuffle(IDEOLOGIES).slice(0, 4).map(([a, b]) => `${a} ${b}`);
      choose({ title: 'Fonder un parti', text: 'Vous en serez le/la président(e). Partir de zéro est difficile, mais vous êtes libre de votre ligne.',
        options: opts.map(n => ({ label: n, run: () => {
          LS.pay(hc().salary * 3);
          s.politics.party = n; s.politics.own = true; s.politics.prank = 3; s.politics.ruling = false; s.politics.country = here(); s.politics.capital = LS.clamp(s.politics.capital - 5);
          LS.log(`🏳️ Vous fondez « ${n} » et en prenez la présidence.`, 'big');
        } })) });
    } }),
    P({ icon: '🪜', label: 'Briguer un poste au congrès du parti', ap: 2, cond: s => !inParty(s) || s.politics.own || s.politics.prank >= 3 ? false : s.t - (s.flags.congress || -99) < 12 ? 'Un congrès par an' : s.politics.capital < [15, 35, 60][s.politics.prank] ? `Capital politique ${[15, 35, 60][s.politics.prank]} requis` : true, run: s => {
      s.flags.congress = s.t;
      const p = LS.clamp(.3 + s.politics.capital / 250 + s.skills.politique / 300 + s.stats.charisme / 400 - s.politics.prank * .08, .05, .85);
      if (LS.chance(p)) { s.politics.prank++; s.politics.capital = LS.clamp(s.politics.capital + 5); LS.log(`🪜 Congrès : vous devenez ${PARTY_RANKS[s.politics.prank].toLowerCase()} de « ${s.politics.party} ».`, 'big'); }
      else LS.log('🪜 Battu(e) au congrès du parti. Il faudra rassembler davantage.', 'bad');
    } }),
    P({ icon: '🔀', label: 'Changer de parti', ap: 1, cond: s => inParty(s) && !s.politics.own || false, run: s => {
      choose({ title: 'Transhumance politique', text: 'Vous perdrez vos responsabilités et une partie de votre crédibilité.',
        options: LS.PARTIES.slice(0, 5).filter(x => x !== s.politics.party).map((x, i) => ({ label: `${x}${x === LS.PARTIES[0] ? ' (au pouvoir)' : ''}`, run: () => {
          s.politics.party = x; s.politics.ruling = x === LS.PARTIES[0]; s.politics.prank = 0; s.politics.coalition = false;
          s.politics.capital = LS.clamp(s.politics.capital - 10); st('karma', -3); LS.log(`🔀 Vous rejoignez « ${x} ». Vos anciens camarades crient à la trahison.`);
        } })) });
    } }),
    P({ icon: '🤝', label: 'Négocier une alliance / coalition', ap: 2, cond: s => !inParty(s) || s.politics.prank < 2 ? false : s.politics.coalition ? false : true, run: s => {
      choose({ title: 'Alliance politique', options: [
        { label: 'Entrer dans la majorité présidentielle (postes au gouvernement)', disabled: s.politics.ruling, run: () => {
          if (LS.chance(.3 + s.politics.capital / 300)) { s.politics.ruling = true; s.politics.coalition = true; s.politics.capital = LS.clamp(s.politics.capital + 5); LS.log('🤝 Accord signé : votre parti rejoint la majorité.', 'good'); }
          else LS.log('🤝 Les négociations échouent : le pouvoir n’a pas besoin de vous.', 'bad');
        } },
        { label: 'Fédérer l’opposition derrière votre candidature', disabled: s.politics.ruling, run: () => {
          if (LS.chance(.2 + s.politics.capital / 250 + s.fame / 300)) { s.politics.coalition = true; s.politics.approval = LS.clamp(s.politics.approval + 6); LS.log('🤝 L’opposition s’unit derrière vous pour la présidentielle !', 'big'); }
          else LS.log('🤝 Les egos de l’opposition font échouer l’union.', 'bad');
        } }
      ] });
    } }),
    P({ icon: '📊', label: 'Commander un sondage', ap: 0, cond: s => inParty(s) || false, run: s => {
      const cost = hc().salary * .5;
      if (s.money < cost) return LS.log(`📊 Un sondage coûte ${LS.fmt(cost)}.`, 'bad');
      LS.pay(cost);
      const r = job(s, 'politique') ? Math.min(4, s.job.rank + 1) : 0;
      LS.log(`📊 Sondage : ${Math.round(s.politics.approval + LS.rnd(-3, 3))} % d’opinions favorables. Chances estimées à la prochaine élection (${LS.OFFICES[r].label}) : ${pct(electionChance(s, r))}.`);
    } }),
    P({ icon: '📺', label: 'Interview / débat à la télévision', ap: 2, cond: s => !inParty(s) && !job(s, 'politique') ? false : s.fame < 10 ? 'Notoriété 10 requise' : true, run: s => {
      const sc = s.stats.charisme * .5 + s.stats.intel * .3 + s.skills.politique * .3 + LS.rnd(-25, 25);
      if (sc > 55) { s.politics.approval = LS.clamp(s.politics.approval + 4); s.fame = LS.clamp(s.fame + 2); LS.log('📺 Excellente prestation : on parle de vous partout.', 'good'); }
      else if (sc > 35) LS.log('📺 Prestation correcte.');
      else { s.politics.approval = LS.clamp(s.politics.approval - 4); LS.log('📺 Une petite phrase malheureuse tourne en boucle sur les réseaux…', 'bad'); }
    } }),
    P({ icon: '📢', label: 'Organiser une manifestation de l’opposition', ap: 3, cond: s => !inParty(s) || s.politics.ruling ? false : s.politics.capital < 25 ? 'Capital politique 25 requis' : true, run: s => {
      const c = hc();
      if (c.demo < 30 && LS.chance(.25)) { s.flags.casier = 1; st('sante', -8); s.fame = LS.clamp(s.fame + 4); LS.log('🚔 La police disperse le cortège. Vous êtes arrêté(e) puis relâché(e) : vous devenez un symbole.', 'bad'); }
      else { s.politics.approval = LS.clamp(s.politics.approval + 4); s.politics.capital = LS.clamp(s.politics.capital + 4); s.fame = LS.clamp(s.fame + 2); LS.log(`📢 Des milliers de personnes défilent à ${s.residence.city}.`, 'good'); }
    } }),

    // ----- Élu local -----
    P({ icon: '🏗️', label: 'Lancer un projet local', ap: 2, cond: s => office(s, 0, 1) || false, run: s => {
      const projects = ['Réhabiliter une route', 'Construire un marché couvert', 'Ouvrir une école', 'Construire un centre de santé', 'Installer l’éclairage public solaire', 'Assainissement et caniveaux', 'Terrain de sport pour les jeunes', 'Forage et accès à l’eau potable'];
      choose({ title: 'Projet municipal', text: 'Financé par le budget de la commune. Succès selon votre sens de la gestion.', options: LS.shuffle(projects).slice(0, 4).map(n => ({ label: n, run: () => {
        if (LS.chance(.45 + s.skills.gestion / 250 + s.skills.politique / 400)) { s.politics.projects++; s.job.perf += 12; s.politics.approval = LS.clamp(s.politics.approval + LS.rnd(4, 9)); s.fame = LS.clamp(s.fame + 1); LS.log(`🏗️ « ${n} » : projet inauguré, les habitants sont ravis.`, 'good'); }
        else { s.politics.approval = LS.clamp(s.politics.approval - 5); LS.log(`🏗️ « ${n} » : l’entreprise a disparu avec l’avance, le chantier est à l’arrêt.`, 'bad'); }
      } })) });
    } }),
    P({ icon: '🚪', label: 'Tenir une permanence (écouter les habitants)', ap: 1, cond: s => office(s, 0, 1, 2) || false, run: s => { s.politics.approval = LS.clamp(s.politics.approval + 2); s.job.perf += 3; st('karma', 1); } }),
    // ----- Député -----
    P({ icon: '📜', label: 'Déposer une proposition de loi', ap: 3, cond: s => office(s, 2) || false, run: s => {
      const themes = ['Éducation gratuite jusqu’au bac', 'Couverture santé universelle', 'Lutte contre la corruption', 'Protection des données et du numérique', 'Égalité femmes-hommes', 'Soutien aux startups et aux PME', 'Protection de l’environnement', 'Baisse des impôts des ménages', 'Droits des travailleurs informels'];
      choose({ title: 'Proposition de loi', options: LS.shuffle(themes).slice(0, 4).map(n => ({ label: n, run: () => {
        const p = LS.clamp((s.politics.ruling ? .45 : .12) + s.politics.capital / 300 + s.skills.politique / 400, .05, .85);
        if (LS.chance(p)) { s.politics.laws++; s.job.perf += 15; s.fame = LS.clamp(s.fame + 3); s.politics.approval = LS.clamp(s.politics.approval + 3); LS.log(`📜 Votre loi « ${n} » est adoptée par l’Assemblée !`, 'big'); }
        else { s.job.perf += 3; LS.log(`📜 « ${n} » : proposition rejetée en séance.`); }
      } })) });
    } }),
    P({ icon: '❓', label: 'Interpeller le gouvernement (questions au gouvernement)', ap: 1, cond: s => office(s, 2) && !s.politics.ruling || false, run: s => { s.fame = LS.clamp(s.fame + 1.5); s.politics.capital = LS.clamp(s.politics.capital + 2); s.job.perf += 4; LS.log('❓ Votre question cinglante fait le buzz.'); } }),
    P({ icon: '📑', label: 'Travailler en commission parlementaire', ap: 2, cond: s => office(s, 2) || false, run: s => { s.job.perf += 7; s.skills.politique += 2; s.network = LS.clamp(s.network + 1); } }),
    // ----- Ministre -----
    P({ icon: '⚙️', label: 'Mener une réforme de mon ministère', ap: 3, cond: s => office(s, 3) || false, run: s => {
      const m = LS.MINISTRIES[s.politics.ministry || 'eco'];
      if (LS.chance(.4 + s.skills.gestion / 300 + s.skills.politique / 300 + (s.edu.level >= 6 ? .05 : 0))) { s.job.perf += 15; s.politics.approval = LS.clamp(s.politics.approval + 5); s.fame = LS.clamp(s.fame + 3); LS.log(`⚙️ Réforme réussie au ministère (${m.name}) : les résultats se font sentir.`, 'good'); }
      else { s.politics.approval = LS.clamp(s.politics.approval - 6); LS.log(`⚙️ Votre réforme (${m.name}) provoque une levée de boucliers.`, 'bad'); if (LS.chance(.4)) LS.queueEvent('greve'); }
    } }),
    P({ icon: '✈️', label: 'Représenter le pays à l’étranger', ap: 2, cond: s => office(s, 3) || false, run: s => { s.network = LS.clamp(s.network + 3); s.fame = LS.clamp(s.fame + 1); s.job.perf += 5; LS.log(`✈️ Mission officielle à ${LS.pick(['Paris', 'Bruxelles', 'Pékin', 'Washington', 'Addis-Abeba', 'Genève', 'Dubaï'])}.`); } }),

    // ----- Chef de l'État -----
    P({ icon: '🏛️', label: 'Gouverner : économie', ap: 2, cond: s => office(s, 4) || false, run: s => govern(s, [
      ['Baisser les impôts', { eco: 4, social: -2 }, 4], ['Grands travaux d’infrastructures (routes, ports, énergie)', { eco: 6, integrite: -2 }, 3],
      ['Attirer les investisseurs (zones économiques spéciales)', { eco: 5, inter: 2 }, 1], ['Plan d’austérité avec le FMI', { eco: 7, social: -5, inter: 3 }, -8],
      ['Soutenir l’agriculture et l’autosuffisance alimentaire', { eco: 3, social: 3 }, 4], ['Plan numérique et startups', { eco: 4, inter: 2 }, 2]]) }),
    P({ icon: '🏥', label: 'Gouverner : social', ap: 2, cond: s => office(s, 4) || false, run: s => govern(s, [
      ['Couverture santé universelle', { social: 7, eco: -2 }, 6], ['Éducation gratuite et construction d’écoles', { social: 6, eco: -1 }, 5],
      ['Augmenter les salaires des fonctionnaires', { eco: -4 }, 8], ['Programme pour l’emploi des jeunes', { social: 3, eco: 2 }, 5],
      ['Logements sociaux', { social: 4, eco: -1 }, 4], ['Électrification rurale', { social: 4, eco: 2 }, 5]]) }),
    P({ icon: '🛡️', label: 'Gouverner : sécurité et institutions', ap: 2, cond: s => office(s, 4) || false, run: s => govern(s, [
      ['Renforcer l’armée et la police', { secu: 7, liberte: -2, eco: -1 }, 2], ['Grande opération anticorruption', { integrite: 8 }, 5, () => { s.politics.capital = LS.clamp(s.politics.capital - 6); }],
      ['Garantir la liberté de la presse', { liberte: 7, integrite: 2 }, 1], ['Décentralisation (plus de pouvoir aux communes)', { liberte: 3, social: 2 }, 2],
      ['Réprimer l’opposition', { liberte: -14, secu: 3, inter: -7 }, -4, () => { st('karma', -15); }], ['Réconciliation nationale et amnistie', { secu: 3, liberte: 4 }, 4, () => st('karma', 4)]]) }),
    P({ icon: '🌐', label: 'Diplomatie : visite d’État', ap: 3, cond: s => office(s, 4) || false, run: s => {
      choose({ title: 'Visite d’État', options: LS.shuffle(Object.keys(LS.COUNTRIES).filter(cc => cc !== here() && LS.C(cc).salary > 1500)).slice(0, 6).map(cc => ({ label: `${LS.flag(cc)} ${LS.C(cc).name}`, run: () => {
        nat(s, 'inter', LS.rnd(2, 5)); nat(s, 'eco', LS.rnd(0, 3)); s.network = LS.clamp(s.network + 3);
        if (!s.visited.includes(cc)) s.visited.push(cc);
        LS.log(`🌐 Visite d’État en ${LS.C(cc).name} : accords de coopération et d’investissement signés.`, 'good');
      } })) });
    } }),
    P({ icon: '🎙️', label: 'Discours à la nation', ap: 1, cond: s => office(s, 4) || false, run: s => {
      if (s.t - (s.flags.speech || -99) < 6) return LS.log('🎙️ Trop de discours tuent le discours : l’effet est nul.');
      s.flags.speech = s.t;
      const g = (s.stats.charisme - 40) / 10 + LS.rnd(-2, 4); s.politics.approval = LS.clamp(s.politics.approval + g);
      LS.log(g > 0 ? '🎙️ Discours rassembleur, salué par la presse.' : '🎙️ Discours jugé déconnecté de la réalité.', g > 0 ? 'good' : 'bad');
    } }),
    P({ icon: '🔄', label: 'Remanier le gouvernement', ap: 2, cond: s => office(s, 4) || false, run: s => {
      choose({ title: 'Nouveau gouvernement', options: [
        { label: 'Ministres compétents et technocrates', run: () => { nat(s, 'eco', 3); nat(s, 'integrite', 2); s.politics.capital = LS.clamp(s.politics.capital - 4); LS.log('🔄 Un gouvernement de compétences : les partenaires saluent.'); } },
        { label: 'Ministres fidèles et alliés politiques', run: () => { s.politics.capital = LS.clamp(s.politics.capital + 6); nat(s, 'integrite', -2); LS.log('🔄 Vous récompensez vos fidèles.'); } },
        { label: 'Gouvernement d’union nationale (avec l’opposition)', run: () => { s.politics.approval = LS.clamp(s.politics.approval + 6); nat(s, 'secu', 2); LS.log('🔄 Gouvernement d’union nationale : apaisement général.', 'good'); } }
      ] });
    } }),
    P({ icon: '📕', label: 'Réviser la Constitution pour un nouveau mandat', ap: 3, cond: s => !office(s, 4) || s.politics.constChanged ? false : hc().demo < 40 ? false : s.politics.terms < 1 ? 'Possible à partir du 2e mandat' : true, run: s => {
      const c = hc();
      if (LS.chance(c.demo >= 70 ? .12 : .6)) { s.politics.constChanged = true; s.politics.approval = LS.clamp(s.politics.approval - 12); nat(s, 'liberte', -10); nat(s, 'inter', -6); st('karma', -10); LS.log('📕 La réforme constitutionnelle passe : vous pourrez vous représenter. La rue gronde…', 'warn'); LS.queueEvent('manifestations'); }
      else { s.politics.approval = LS.clamp(s.politics.approval - 8); LS.log('📕 Le Parlement et la Cour constitutionnelle rejettent votre projet.', 'bad'); }
    } }),
    P({ icon: '👋', label: 'Quitter volontairement le pouvoir', ap: 1, cond: s => office(s, 4) || false, run: s => { st('karma', 8); s.fame = LS.clamp(s.fame + 5); LS.leavePower('👋 Vous organisez une transition pacifique et quittez le pouvoir. Un exemple salué dans le monde entier.'); } })
  );

  function govern(s, list) {
    choose({ title: `Gouverner — ${hc().name}`, text: s.politics.nation ? NATION_KEYS.map(k => `${NATION_NAMES[k]} : ${Math.round(s.politics.nation[k])}`).join('\n') + `\nPopularité : ${Math.round(s.politics.approval)} %` : '',
      options: list.map(([n, fx, app, extra]) => ({ label: n, run: () => {
        const ok = LS.chance(.5 + s.skills.gestion / 250 + s.skills.politique / 300);
        const k = ok ? LS.rnd(.8, 1.3) : LS.rnd(.2, .5);
        Object.entries(fx).forEach(([key, v]) => nat(s, key, v > 0 ? v * k : v));
        s.politics.approval = LS.clamp(s.politics.approval + app * (app > 0 ? k : 1));
        if (extra) extra();
        s.skills.politique += 1;
        LS.log(`🏛️ ${n} : ${ok ? 'mise en œuvre réussie.' : 'mise en œuvre laborieuse, résultats décevants.'}`, ok ? 'good' : 'bad');
      } })) });
  }

  // =====================================================================
  //                                MUSIQUE
  // =====================================================================
  const INSTRUMENTS = { guitare: '🎸 Guitare', piano: '🎹 Piano', batterie: '🥁 Batterie', violon: '🎻 Violon', kora: '🪕 Kora', saxo: '🎷 Saxophone', mao: '🎛️ Beatmaking / MAO', chant: '🎙️ Technique vocale' };
  const M = o => Object.assign({ cat: 'musique' }, o);
  const hasMusic = s => !!s.music.genre;
  const release = (s, power, label) => {
    const m = s.music;
    const sc = LS.musicBonus(s) + s.skills.musique * .5 + s.fame * .3 + s.talent.musique * .2 + m.instruments.length * 1.5 + (m.label === 'major' ? 10 : m.label ? 4 : 0) + LS.rnd(-10, 30);
    const fans = Math.round(Math.pow(Math.max(0, sc), 2.2) * power * (m.label === 'major' ? 4 : 1) * LS.rnd(.6, 1.6));
    m.fans += fans; m.lastRelease = s.t;
    return { sc, fans };
  };
  const streamShare = m => (m.label === 'major' ? .2 : m.label === 'inde' ? .5 : m.distrib ? .9 : 0);

  const single = find('Enregistrer et sortir un single');
  if (single) single.run = s => {
    LS.pay(col() * .6); s.music.songs--;
    const { sc, fans } = release(s, 1);
    if (sc > 70) { s.music.hits++; s.fame = LS.clamp(s.fame + 10); s.money += hc().salary * 4; LS.log(`🔥 TUBE ! Votre single cartonne : +${LS.fmtN(fans)} fans.`, 'big'); }
    else if (sc > 45) { s.fame = LS.clamp(s.fame + 4); s.money += hc().salary * .5; LS.log(`🎶 Le single est bien reçu : +${LS.fmtN(fans)} fans.`, 'good'); }
    else { s.fame = LS.clamp(s.fame + 1); LS.log('🎶 Le single passe inaperçu.'); }
    if (!streamShare(s.music)) LS.log('💡 Sans label ni distribution numérique, vos titres ne rapportent rien en streaming.');
  };

  LS.ACTIONS.push(
    M({ icon: '🎼', label: 'Prendre des cours de musique / conservatoire', ap: 2, cond: () => age() >= 6 || 'Trop jeune', run: s => {
      const cost = col() * .08; if (age() >= 18) { if (s.money < cost) return LS.log(`💸 Les cours coûtent ${LS.fmt(cost)}.`, 'bad'); LS.pay(cost); }
      s.skills.musique = Math.min(100, s.skills.musique + 1.5 + s.talent.musique / 40); if (!s.music.genre) LS.log('🎼 Solfège, rythme, oreille : vous découvrez la musique. Choisissez un style pour vous lancer.');
    } }),
    M({ icon: '🎸', label: 'Apprendre un instrument', ap: 2, cond: s => age() < 6 ? 'Trop jeune' : Object.keys(INSTRUMENTS).some(i => !s.music.instruments.includes(i)) || false, run: s => {
      choose({ title: 'Quel instrument ?', options: Object.entries(INSTRUMENTS).filter(([k]) => !s.music.instruments.includes(k)).map(([k, n]) => ({ label: n, run: () => {
        if (LS.chance(.35 + s.talent.musique / 200)) { s.music.instruments.push(k); s.skills.musique = Math.min(100, s.skills.musique + 4); LS.log(`${n.split(' ')[0]} Vous maîtrisez maintenant : ${n.slice(n.indexOf(' ') + 1)}.`, 'good'); }
        else { s.skills.musique += 1; LS.log('🎵 Des heures de pratique… il faudra persévérer.'); }
      } })) });
    } }),
    M({ icon: '👥', label: 'Former un groupe', ap: 2, cond: s => !hasMusic(s) || s.music.band ? false : age() >= 12 || 'Trop jeune', run: s => {
      s.music.band = `${LS.pick(['Les', 'The', 'Team', 'Clan'])} ${LS.pick(['Griots', 'Lions', 'Étoiles', 'Vibes', 'Waves', 'Kings', 'Sankofa', 'Baobabs', 'Orchestra'])}`;
      LS.log(`👥 Vous formez le groupe « ${s.music.band} ». Les concerts rapporteront plus.`, 'good');
    } }),
    M({ icon: '☁️', label: 'Distribuer sa musique en streaming (indépendant)', ap: 1, cond: s => !hasMusic(s) || s.music.distrib || s.music.label ? false : age() >= 13 || 'Trop jeune', run: s => { s.music.distrib = true; LS.log('☁️ Vos titres sont sur toutes les plateformes de streaming : vous touchez 90 % des revenus.', 'good'); } }),
    M({ icon: '📝', label: 'Signer avec un label', ap: 2, cond: s => !hasMusic(s) || s.music.label ? false : s.fame < 15 || s.skills.musique < 35 ? 'Notoriété 15 et niveau musical 35 requis' : true, run: s => {
      const opts = [{ label: 'Label indépendant (50 % des revenus, liberté artistique)', run: () => sign(s, 'inde', LS.chance(.6 + s.fame / 200)) }];
      opts.push({ label: `Grande maison de disques (avance de ${LS.fmt(hc().salary * 8)}, 20 % des revenus, promotion massive)`, disabled: s.fame < 40, run: () => sign(s, 'major', LS.chance(.3 + s.fame / 150 + s.music.hits * .05)) });
      choose({ title: 'Signer un contrat', text: s.fame < 40 ? 'Les grandes maisons de disques ne signent qu’à partir de 40 de notoriété.' : '', options: opts });
    } }),
    M({ icon: '💽', label: 'Enregistrer un album', ap: 4, cond: s => !hasMusic(s) ? false : s.music.songs < 8 ? `8 titres requis (vous : ${s.music.songs})` : s.music.label ? true : s.money >= col() * 3 || `${LS.fmt(col() * 3)} requis`, run: s => {
      if (!s.music.label) LS.pay(col() * 3);
      s.music.songs -= 8; s.music.albums++;
      const { sc, fans } = release(s, 4);
      const cert = sc > 85 ? '💎 disque de diamant' : sc > 75 ? '💿 disque de platine' : sc > 60 ? '📀 disque d’or' : null;
      s.fame = LS.clamp(s.fame + (cert ? 12 : 4)); if (cert) { s.music.hits += 2; s.money += hc().salary * (sc > 75 ? 15 : 6); }
      LS.log(`💽 Album n°${s.music.albums} : ${cert ? cert + ' ! ' : ''}+${LS.fmtN(fans)} fans.`, cert ? 'big' : 'good');
    } }),
    M({ icon: '🎬', label: 'Tourner un clip vidéo', ap: 2, cond: s => !hasMusic(s) ? false : s.t - s.music.lastRelease > 6 ? 'Sortez d’abord un titre (moins de 6 mois)' : s.money >= col() * .8 || `${LS.fmt(col() * .8)} requis`, run: s => {
      LS.pay(col() * .8); const g = Math.round(Math.min(s.music.fans * LS.rnd(.05, .2), 200000 * (1 + s.fame / 20)) + 200); s.music.fans += g; s.fame = LS.clamp(s.fame + 2);
      if (s.social.youtube !== undefined) { s.social.youtube += g * .3; s.socialLast.youtube = s.t; }
      LS.log(`🎬 Le clip sort : +${LS.fmtN(g)} fans.`, 'good');
    } }),
    M({ icon: '🤝', label: 'Featuring avec un artiste connu', ap: 2, cond: s => !hasMusic(s) ? false : s.fame < 25 ? 'Notoriété 25 requise' : true, run: s => {
      choose({ title: 'Featuring', options: [
        { label: 'Une star nationale', run: () => feat(s, .55, 1, 'national') },
        { label: 'Une star du continent', disabled: s.fame < 45, run: () => feat(s, .35, 3, 'continental') },
        { label: 'Une superstar internationale', disabled: s.fame < 65, run: () => feat(s, .2, 8, 'mondial') }
      ] });
    } }),
    M({ icon: '🎟️', label: 'Jouer dans un festival', ap: 3, cond: s => !hasMusic(s) ? false : s.skills.musique < 30 ? 'Niveau musical 30 requis' : true, run: s => {
      const fests = [['Festival de votre ville', 0, null, 1], ['FEMUA (Abidjan)', 25, 'CI', 3], ['Festival panafricain de musique', 35, 'SN', 4], ['Afro Nation (Portugal)', 45, 'PT', 6], ['Festival d’été international (Europe)', 55, 'FR', 7], ['Grand festival en Californie', 70, 'US', 12]];
      choose({ title: 'Festivals', options: fests.map(([n, f, cc, k]) => ({ label: `${n}${cc ? ' ' + LS.flag(cc) : ''}${s.fame < f ? ' — notoriété ' + f + ' requise' : ''}`, disabled: s.fame < f, run: () => {
        const cash = hc().salary * k * (s.fame / 40 + .1); s.money += cash; s.music.fans += Math.round(500 * k * k * LS.rnd(.5, 1.5)); s.fame = LS.clamp(s.fame + k * .5);
        if (cc && !s.visited.includes(cc)) s.visited.push(cc);
        LS.log(`🎟️ ${n} : ${LS.fmt(cash)} de cachet et une foule en délire.`, 'good');
      } })) });
    } }),
    M({ icon: '🏟️', label: 'Concert dans un stade', ap: 4, cond: s => !hasMusic(s) ? false : s.fame < 70 ? 'Notoriété 70 requise' : true, run: s => {
      const full = LS.chance(.4 + s.fame / 200); const cash = hc().salary * s.fame * (full ? 1.2 : .3);
      s.money += cash; s.fame = LS.clamp(s.fame + (full ? 4 : -2)); st('sante', -2);
      LS.log(full ? `🏟️ STADE COMPLET ! ${LS.fmt(cash)} de recettes. Un moment historique.` : `🏟️ Stade à moitié vide… ${LS.fmt(cash)} de recettes.`, full ? 'big' : 'bad');
    } }),
    M({ icon: '📺', label: 'Participer à un concours de chant télévisé', ap: 3, cond: s => !hasMusic(s) ? false : age() < 16 || age() > 35 ? 'Entre 16 et 35 ans' : s.t - s.music.lastTV < 24 ? 'Une participation tous les 2 ans' : true, run: s => {
      s.music.lastTV = s.t;
      const sc = s.skills.musique * .6 + s.stats.charisme * .3 + s.stats.apparence * .2 + LS.rnd(-20, 25);
      if (sc > 75) { s.fame = LS.clamp(s.fame + 22); s.music.fans += 50000; s.money += hc().salary * 10; LS.log('🏆 VOUS GAGNEZ le télé-crochet ! Tout le pays connaît votre voix.', 'big'); LS.queueEvent('label'); }
      else if (sc > 55) { s.fame = LS.clamp(s.fame + 9); s.music.fans += 12000; LS.log('📺 Finaliste du télé-crochet : belle exposition.', 'good'); }
      else { s.fame = LS.clamp(s.fame + 2); LS.log('📺 Éliminé(e) aux auditions… mais l’extrait tourne sur les réseaux.'); }
    } }),
    M({ icon: '🧑‍💼', label: 'Engager un manager', ap: 1, cond: s => !hasMusic(s) || s.music.manager ? false : s.fame < 20 ? 'Notoriété 20 requise' : true, run: s => { s.music.manager = true; LS.log('🧑‍💼 Un manager gère désormais vos dates : concerts et cachets chaque mois (15 % de commission).', 'good'); } }),
    M({ icon: '🎧', label: 'Composer pour d’autres / jouer en studio', ap: 2, cond: s => !hasMusic(s) ? false : s.skills.musique < 40 ? 'Niveau musical 40 requis' : true, run: s => { const m = hc().salary * (s.skills.musique / 60) * LS.rnd(.5, 1.5); s.money += m; s.skills.musique += .5; LS.log(`🎧 Session studio / composition : ${LS.fmt(m)}.`); } })
  );
  function sign(s, type, ok) {
    if (!ok) return LS.log('📝 Le label passe son tour… pour l’instant.', 'bad');
    s.music.label = type; s.music.distrib = false;
    if (type === 'major') s.money += hc().salary * 8;
    if (!job(s, 'musique')) LS.startJob('musique', 0);
    LS.musicRank();
    LS.log(type === 'major' ? '📝 Contrat signé avec une grande maison de disques !' : '📝 Contrat signé avec un label indépendant.', 'big');
  }
  function feat(s, p, k, scope) {
    if (!LS.chance(p + s.fame / 300)) return LS.log('🤝 L’équipe de l’artiste ne donne pas suite.', 'bad');
    const g = Math.round(3000 * k * k * LS.rnd(.5, 1.8)); s.music.fans += g; s.fame = LS.clamp(s.fame + k * 1.5); s.music.lastRelease = s.t;
    LS.log(`🤝 Featuring avec une star ${scope === 'mondial' ? 'internationale' : scope === 'continental' ? 'du continent' : 'nationale'} : +${LS.fmtN(g)} fans !`, 'big');
  }

  // =====================================================================
  //                                 SPORT
  // =====================================================================
  const LEAGUES = {
    local: { name: 'Championnat national', cc: null, min: 0, mult: 1 },
    ma: { name: 'Botola Pro (Maroc)', cc: 'MA', min: 55, mult: 1.6, sp: ['football'] },
    za: { name: 'Premiership sud-africaine', cc: 'ZA', min: 55, mult: 1.5, sp: ['football'] },
    eg: { name: 'Championnat d’Égypte', cc: 'EG', min: 58, mult: 1.4, sp: ['football'] },
    fr: { name: 'Ligue 1 (France)', cc: 'FR', min: 70, mult: 1.6, sp: ['football', 'basket', 'handball'] },
    be: { name: 'Pro League (Belgique)', cc: 'BE', min: 64, mult: 1.3, sp: ['football'] },
    pt: { name: 'Liga Portugal', cc: 'PT', min: 66, mult: 1.3, sp: ['football'] },
    tr: { name: 'Süper Lig (Turquie)', cc: 'TR', min: 66, mult: 1.6, sp: ['football', 'basket'] },
    es: { name: 'LaLiga / Liga ACB (Espagne)', cc: 'ES', min: 78, mult: 2.2, sp: ['football', 'basket', 'handball'] },
    it: { name: 'Serie A (Italie)', cc: 'IT', min: 76, mult: 2, sp: ['football', 'basket'] },
    de: { name: 'Bundesliga (Allemagne)', cc: 'DE', min: 76, mult: 2, sp: ['football', 'handball'] },
    gb: { name: 'Premier League (Angleterre)', cc: 'GB', min: 82, mult: 3.2, sp: ['football'] },
    sa: { name: 'Saudi Pro League', cc: 'SA', min: 72, mult: 4, sp: ['football'] },
    us: { name: 'NBA / MLS (États-Unis)', cc: 'US', min: 80, mult: 3, sp: ['basket', 'football'] },
    circuit: { name: 'Circuit professionnel international', cc: null, min: 60, mult: 1.8, sp: ['tennis', 'athle', 'boxe', 'lutte'] }
  };
  LS.LEAGUES = LEAGUES;
  LS.leagueMult = s => (s.sport.league ? LEAGUES[s.sport.league].mult : 1) * (s.sport.agent ? 1.1 : 1);
  LS.labelMult = s => (s.music.label === 'major' ? 1.5 : 1);
  const S2 = o => Object.assign({ cat: 'sport' }, o);
  const hasSport = s => !!s.sport.disc;
  const injured = s => s.sport.injury > 0;
  const clubName = () => `${LS.pick(['AS', 'FC', 'Racing', 'Union sportive', 'Étoile', 'Olympique', 'Dynamo', 'Sporting'])} ${LS.pick(hc().cities)}`;

  // Entraînement et compétitions améliorés
  const train = find('S’entraîner dur');
  if (train) {
    train.cond = s => !hasSport(s) ? false : injured(s) ? `Blessé(e) : encore ${s.sport.injury} mois` : true;
    train.run = s => {
      const youth = age() < 23 ? 1.4 : age() < 30 ? 1 : .4;
      s.skills.sport = Math.min(100, s.skills.sport + (1 + s.talent.sport / 40) * youth * (s.sport.academy ? 1.4 : 1) * (s.sport.staff ? 1.15 : 1));
      st('forme', 3); st('sante', .5);
      if (job(s, 'sport')) s.job.perf += 4;
      if (LS.chance(s.sport.staff ? .01 : .025)) injure(s, 1, 3);
    };
  }
  const comp = find('Compétition / match');
  if (comp) {
    comp.cond = s => !hasSport(s) ? false : injured(s) ? `Blessé(e) : encore ${s.sport.injury} mois` : true;
    comp.run = s => {
      const sc = s.skills.sport + s.stats.forme / 3 + LS.rnd(-25, 25);
      if (sc > 80) { s.fame = LS.clamp(s.fame + 3); LS.log(`🥇 Victoire éclatante${s.sport.club ? ' avec ' + s.sport.club : ''} !`, 'good'); if (job(s, 'sport')) s.job.perf += 8; if (LS.chance(.15)) { s.sport.titles++; LS.log('🏆 Vous remportez le championnat / le tournoi !', 'big'); s.fame = LS.clamp(s.fame + 5); } }
      else if (sc > 50) { s.fame = LS.clamp(s.fame + 1); LS.log('🥈 Belle performance.'); }
      else LS.log('😓 Défaite.');
      if (LS.chance(s.sport.staff ? .025 : .05)) injure(s, 1, 8);
      if (job(s, 'sport')) {
        const th = [0, 55, 72, 88];
        th.forEach((v, i) => { if (s.skills.sport >= v && s.fame >= v * .6 && i > s.job.rank && i <= LS.rankCap('sport')) { s.job.rank = i; LS.log(`🏆 Vous passez au niveau : ${LS.jobTitle(s)} !`, 'big'); } });
        if (s.job.rank >= 2 && !s.sport.caps && LS.chance(.3)) LS.queueEvent('selection');
      }
    };
  }
  function injure(s, a, b) {
    s.sport.injury = LS.ri(a, b); st('sante', -s.sport.injury * 2);
    LS.log(`🤕 Blessure : ${s.sport.injury > 5 ? 'rupture des ligaments' : s.sport.injury > 2 ? 'déchirure musculaire' : 'entorse'} — ${s.sport.injury} mois d’arrêt.`, 'bad');
  }

  const intlName = s => {
    const y = LS.year(s), sp = s.sport.disc, reg = LS.region(here());
    if (y % 4 === 0) return 'Jeux olympiques';
    if (y % 4 === 2) return sp === 'football' ? 'Coupe du monde' : `Championnats du monde de ${LS.SPORTS[sp].name.toLowerCase()}`;
    const cont = { AF: sp === 'football' ? 'Coupe d’Afrique des nations' : 'Championnats d’Afrique', EU: sp === 'football' ? 'Euro' : 'Championnats d’Europe', AM: sp === 'football' ? 'Copa América / Gold Cup' : 'Championnats panaméricains', AS: sp === 'football' ? 'Coupe d’Asie' : 'Championnats d’Asie', OC: 'Championnats d’Océanie' };
    return cont[reg] || 'Championnat continental';
  };

  LS.ACTIONS.push(
    S2({ icon: '🏫', label: 'Intégrer un centre de formation / une académie', ap: 2, cond: s => !hasSport(s) || s.sport.academy ? false : age() < 8 || age() > 18 ? 'Entre 8 et 18 ans' : s.skills.sport < 20 ? 'Niveau sportif 20 requis' : true, run: s => {
      const p = LS.clamp(.3 + s.skills.sport / 100 + s.talent.sport / 300, .1, .9);
      if (LS.chance(p)) { s.sport.academy = true; LS.log(`🏫 Admis(e) au centre de formation de ${clubName()} : entraînements quotidiens, progrès accélérés.`, 'big'); }
      else LS.log('🏫 Pas retenu(e) aux tests d’entrée. Continuez à travailler !', 'bad');
    } }),
    S2({ icon: '📋', label: 'Passer un essai dans un club', ap: 2, cond: s => !hasSport(s) || job(s, 'sport') ? false : age() < 15 || age() > 32 ? 'Entre 15 et 32 ans' : s.skills.sport < 40 ? 'Niveau sportif 40 requis' : injured(s) ? 'Blessé(e)' : true, run: s => {
      const p = LS.clamp(.15 + (s.skills.sport - 40) / 60 + (s.sport.academy ? .15 : 0) + s.stats.forme / 400, .05, .9);
      if (LS.chance(p)) { s.sport.club = clubName(); s.sport.league = 'local'; LS.startJob('sport', s.skills.sport >= 65 ? 1 : 0); LS.log(`📋 Essai concluant : vous signez à ${s.sport.club} !`, 'big'); }
      else LS.log('📋 Essai non concluant. Le coach vous trouve « pas encore prêt(e) ».', 'bad');
    } }),
    S2({ icon: '🧑‍💼', label: 'Engager un agent', ap: 1, cond: s => !job(s, 'sport') || s.sport.agent ? false : s.fame < 10 ? 'Notoriété 10 requise' : true, run: s => { s.sport.agent = true; LS.log('🧑‍💼 Un agent vous représente : meilleurs contrats (+10 %) et accès aux grands clubs.', 'good'); } }),
    S2({ icon: '✈️', label: 'Demander un transfert', ap: 3, cond: s => !job(s, 'sport') ? false : injured(s) ? 'Blessé(e)' : true, run: s => {
      const sp = s.sport.disc;
      const opts = Object.entries(LEAGUES).filter(([k, l]) => k !== s.sport.league && k !== 'local' && (!l.sp || l.sp.includes(sp)));
      choose({ title: 'Mercato', text: `Votre niveau : ${Math.round(s.skills.sport)}/100${s.sport.agent ? ' — votre agent ouvre des portes' : ' — sans agent, les grands clubs vous ignorent souvent'}.`,
        options: opts.map(([k, l]) => {
          const need = l.min - (s.sport.agent ? 3 : 0);
          const locked = l.cc && LS.countryLocked(l.cc);
          return { label: `${l.cc ? LS.flag(l.cc) + ' ' : '🌍 '}${l.name} — salaire ×${l.mult}${s.skills.sport < need ? ' — niveau ' + l.min + ' requis' : ''}${locked ? ' — ' + LS.premiumNote : ''}`, disabled: s.skills.sport < need || locked, run: () => {
            if (!LS.chance(LS.clamp(.35 + (s.skills.sport - l.min) / 30 + s.fame / 300 + (s.sport.agent ? .15 : 0), .05, .9))) return LS.log(`✈️ Le transfert vers ${l.name} échoue au dernier moment.`, 'bad');
            const rank = s.job.rank;
            if (l.cc && l.cc !== here()) { if (!LS.canWork(s, l.cc)) s.visas[l.cc] = { type: 'travail', until: s.t + 48 }; LS.move(l.cc, LS.C(l.cc).cities[0], true); }
            s.sport.league = k; s.sport.club = l.cc ? `${LS.pick(['FC', 'Real', 'Athletic', 'Sporting', 'United', 'Olympique'])} ${LS.C(l.cc).cities[0]}` : null;
            LS.startJob('sport', rank, { country: here() });
            const fee = s.job.salary * LS.rnd(2, 6); s.money += fee * .1;
            s.fame = LS.clamp(s.fame + 4);
            LS.log(`✈️ TRANSFERT : vous rejoignez ${s.sport.club || l.name} (${l.name}) ! Prime à la signature : ${LS.fmt(fee * .1)}.`, 'big');
          } };
        }) });
    } }),
    S2({ icon: '🩹', label: 'Rééducation avec un kiné', ap: 1, cond: s => injured(s) || false, run: s => { const c = col() * .1; if (!job(s, 'sport')) LS.pay(c); s.sport.injury = Math.max(0, s.sport.injury - 2); st('sante', 3); LS.log(s.sport.injury ? `🩹 Rééducation : retour estimé dans ${s.sport.injury} mois.` : '🩹 Vous êtes rétabli(e) !', s.sport.injury ? '' : 'good'); } }),
    S2({ icon: '🥗', label: 'Préparateur physique & nutritionniste', ap: 1, cond: s => !hasSport(s) || s.sport.staff ? false : age() < 16 ? 'À partir de 16 ans' : true, run: s => { s.sport.staff = true; LS.log(`🥗 Staff personnel engagé (${LS.fmt(col() * .15)}/mois) : moins de blessures, progrès plus rapides, carrière plus longue.`, 'good'); } }),
    S2({ icon: '👟', label: 'Signer un contrat de sponsoring', ap: 1, cond: s => !hasSport(s) || s.sport.sponsor ? false : s.fame < 35 ? 'Notoriété 35 requise' : true, run: s => {
      const m = hc().salary * s.fame / 25; s.sport.sponsor = m; LS.log(`👟 Un équipementier vous sponsorise : ${LS.fmt(m)}/mois.`, 'big');
    } }),
    S2({ icon: '🌍', label: 'Disputer une grande compétition internationale', ap: 4, cond: s => !s.sport.caps ? false : injured(s) ? 'Blessé(e)' : s.t % 12 < 5 || s.t % 12 > 7 ? 'Les grandes compétitions ont lieu en été (juin à août)' : LS.year(s) === s.sport.lastIntl ? 'Déjà disputée cette année' : true, run: s => {
      s.sport.lastIntl = LS.year(s);
      const name = intlName(s), y = LS.year(s);
      const sc = s.skills.sport + s.stats.forme / 4 + LS.rnd(-25, 25) - (hc().salary < 800 ? 8 : 0);
      const r = sc > 95 ? 'or' : sc > 85 ? 'argent' : sc > 78 ? 'bronze' : null;
      s.sport.caps++;
      if (r) { const lbl = `${r === 'or' ? '🥇' : r === 'argent' ? '🥈' : '🥉'} ${name} ${y}`; s.sport.medals.push(lbl); s.fame = LS.clamp(s.fame + (r === 'or' ? 15 : 8)); s.money += hc().salary * (r === 'or' ? 12 : 5); LS.log(`${lbl} : ${r === 'or' ? 'VOUS ÊTES CHAMPION(NE) ! Tout le pays fait la fête.' : 'Médaille !'}`, 'big'); }
      else { s.fame = LS.clamp(s.fame + 2); LS.log(`🌍 ${name} ${y} : élimination avant le dernier carré.`); }
      if (LS.chance(.05)) injure(s, 1, 6);
    } }),
    S2({ icon: '🎓', label: 'Reconversion : devenir entraîneur', ap: 2, cond: s => !hasSport(s) || job(s, 'sport') ? false : age() < 28 ? 'À partir de 28 ans' : s.skills.sport < 50 ? 'Niveau sportif 50 requis' : true, run: s => {
      LS.startJob('enseignant', 0, { country: here() }); s.job.salary *= 1 + s.fame / 50; LS.log(`🎓 Diplôme d’entraîneur en poche : vous entraînez ${clubName()}.`, 'good');
    } }),
    S2({ icon: '🎤', label: 'Consultant sportif à la télévision', ap: 1, cond: s => !hasSport(s) || job(s, 'sport') ? false : s.fame < 30 ? 'Notoriété 30 requise' : true, run: s => { const m = hc().salary * s.fame / 40; s.money += m; LS.log(`🎤 Consultant pour un grand match : ${LS.fmt(m)}.`); } })
  );

  // =====================================================================
  //                        Tour mensuel & événements
  // =====================================================================
  const origTick = LS.tickPlus;
  LS.tickPlus = function (s, c) {
    const r = origTick(s, c);
    LS.tickPolitics(s);
    const m = s.music;
    if (m.fans > 0) {
      m.fans = Math.min(m.fans, 4e8);
      m.fans *= s.t - m.lastRelease < 12 ? 1.002 : .99;
      const share = streamShare(m);
      const streams = m.fans * 6;
      const inc = streams * .0035 * share;
      if (inc > 0) r.inc += inc;
      s.lastStreams = inc;
    }
    if (m.manager && hasMusic(s) && s.fame >= 20) r.inc += hc().salary * (s.fame / 60) * .85 * LS.rnd(.5, 1.3) * (m.band ? 1.2 : 1);
    const sp = s.sport;
    if (sp.injury > 0) { sp.injury--; if (job(s, 'sport')) s.job.perf -= 3; if (!sp.injury) LS.log('💪 Vous êtes de retour de blessure.', 'good'); }
    if (sp.staff) { r.exp += c.col * .15; if (job(s, 'sport') && LS.age(s) >= 31) s.skills.sport += .2; }
    if (sp.sponsor) { if (s.fame < 20 || !job(s, 'sport')) { if (LS.chance(.05)) { sp.sponsor = 0; LS.log('👟 Votre sponsor ne renouvelle pas le contrat.'); } } r.inc += sp.sponsor; }
    if (!job(s, 'sport') && sp.league) { sp.league = null; sp.club = null; }
    if (!job(s, 'musique') && m.label && !hasMusic(s)) m.label = null;
    return r;
  };

  if (LS.EVENTS.label) LS.EVENTS.label.options = () => [{ label: 'Signer !', run: () => sign(LS.S, 'inde', true) }, { label: 'Rester indépendant(e)', run: () => { } }];
  Object.assign(LS.EVENTS, {
    selection: { title: 'Convocation en sélection nationale', text: () => `Le sélectionneur de l’équipe nationale de ${hc().name} vous convoque !`,
      options: () => [{ label: 'Répondre présent avec fierté', run: () => { const s = LS.S; s.sport.caps = 1; s.fame = LS.clamp(s.fame + 6); LS.log('🇺🇳 Première sélection nationale : l’hymne, les larmes, la fierté.', 'big'); } }, { label: 'Décliner pour se concentrer sur son club', run: () => { } }] },
    dopage: { cond: s => job(s, 'sport') && s.job.rank >= 1, w: .7, title: 'Tentation', text: () => 'Un « préparateur » vous propose des produits pour améliorer vos performances.',
      options: () => [
        { label: 'Refuser', run: () => st('karma', 3) },
        { label: 'Accepter', run: () => { const s = LS.S; s.skills.sport = Math.min(100, s.skills.sport + 6); st('karma', -10); if (LS.chance(.35)) { LS.quitJob('🚫 Contrôle antidopage positif : 2 ans de suspension, contrat rompu.'); s.fame = LS.clamp(s.fame - 20); s.sport.sponsor = 0; } } }
      ] },
    offreClub: { cond: s => hasSport(s) && !job(s, 'sport') && s.skills.sport > 55 && age() < 30 && !injured(s), w: 1.2, title: 'Un club vous veut', text: () => 'Un recruteur vous a repéré(e) et vous propose un contrat professionnel.',
      options: () => [{ label: 'Signer', run: () => { const s = LS.S; s.sport.club = clubName(); s.sport.league = 'local'; LS.startJob('sport', s.skills.sport >= 65 ? 1 : 0); } }, { label: 'Refuser', run: () => { } }] },
    awards: { cond: s => hasMusic(s) && (s.music.hits >= 2 || s.music.albums >= 1) && s.fame >= 30, w: 1, title: 'Cérémonie de récompenses musicales', text: () => 'Vous êtes nommé(e) dans la catégorie « Meilleur artiste » !',
      options: () => [{ label: 'Assister à la cérémonie', run: () => { const s = LS.S; if (LS.chance(.25 + s.music.hits * .03 + s.fame / 400)) { s.music.awards++; s.fame = LS.clamp(s.fame + 6); LS.log(`🏆 Vous remportez le prix ! (${s.music.awards} récompense(s) au total)`, 'big'); } else LS.log('🏆 Le prix vous échappe cette fois.'); } }] },
    clash: { cond: s => hasMusic(s) && s.fame >= 30, w: .6, title: 'Clash', text: () => 'Un artiste rival vous attaque dans un morceau.',
      options: () => [{ label: 'Répondre par un titre clash', run: () => { const s = LS.S; if (LS.chance(.5 + s.skills.musique / 300)) { s.fame = LS.clamp(s.fame + 5); s.music.fans += Math.min(s.music.fans * .05, 500000); LS.log('🔥 Votre réponse humilie le rival : les fans adorent.', 'good'); } else { s.fame = LS.clamp(s.fame - 2); LS.log('🥶 Votre réponse tombe à plat.', 'bad'); } } }, { label: 'Ignorer avec classe', run: () => st('karma', 2) }] },
    manifestations: { cond: s => job(s, 'politique') && s.job.rank >= 3 && s.politics.approval < 35, w: 2, title: 'Manifestations', text: () => 'Des milliers de personnes descendent dans la rue contre le gouvernement.',
      options: () => [
        { label: 'Ouvrir le dialogue', run: () => { const s = LS.S; s.politics.approval = LS.clamp(s.politics.approval + 4); nat(s, 'liberte', 2); LS.log('🕊️ Le dialogue apaise la situation.'); } },
        { label: 'Faire des concessions', run: () => { const s = LS.S; s.politics.approval = LS.clamp(s.politics.approval + 8); nat(s, 'eco', -3); LS.log('🤝 Vos concessions calment la rue, mais coûtent cher.'); } },
        { label: 'Réprimer', run: () => { const s = LS.S; s.politics.approval = LS.clamp(s.politics.approval - 6); nat(s, 'liberte', -8); nat(s, 'inter', -5); st('karma', -12); LS.log('🚨 La répression fait des victimes. Condamnations internationales.', 'bad'); } }
      ] },
    greve: { cond: s => job(s, 'politique') && s.job.rank >= 3, w: .8, title: 'Grève générale', text: () => 'Les syndicats (enseignants, santé, transports) lancent une grève illimitée.',
      options: () => [
        { label: 'Négocier et augmenter les salaires', run: () => { const s = LS.S; s.politics.approval = LS.clamp(s.politics.approval + 5); nat(s, 'eco', -3); } },
        { label: 'Tenir bon', run: () => { const s = LS.S; s.politics.approval = LS.clamp(s.politics.approval - 5); nat(s, 'eco', -1); if (s.job) s.job.perf -= 5; } }
      ] },
    scandale: { cond: s => job(s, 'politique') && s.job.rank >= 1 && (s.stats.karma < 45 || LS.chance(.3)), w: .8, title: 'Scandale', text: () => 'Un journal d’investigation publie une enquête embarrassante sur votre entourage.',
      options: () => [
        { label: 'Démentir et porter plainte', run: () => { const s = LS.S; if (s.stats.karma >= 50 || LS.chance(.5)) { LS.log('📰 L’enquête fait pschitt.'); } else { s.politics.approval = LS.clamp(s.politics.approval - 12); LS.log('📰 De nouvelles révélations aggravent votre cas.', 'bad'); } } },
        { label: 'Reconnaître et s’excuser', run: () => { const s = LS.S; s.politics.approval = LS.clamp(s.politics.approval - 4); st('karma', 3); } },
        { label: 'Démissionner', run: () => { const s = LS.S; st('karma', 5); if (job(s, 'politique') && s.job.rank === 4) LS.leavePower('📰 Vous démissionnez de la présidence.'); else if (job(s, 'politique')) LS.quitJob('📰 Vous démissionnez pour vous défendre.'); } }
      ] },
    catastrophe: { cond: s => job(s, 'politique') && [1, 4].includes(s.job.rank), w: .6, title: 'Catastrophe naturelle', text: () => `${LS.pick(['Des inondations', 'Une sécheresse', 'Un glissement de terrain', 'Une épidémie'])} frappe ${LS.S.job && LS.S.job.rank === 1 ? 'votre commune' : 'le pays'}.`,
      options: () => [
        { label: 'Aller sur le terrain et coordonner les secours (2 PA)', run: () => { const s = LS.S; s.apPenalty += 2; s.politics.approval = LS.clamp(s.politics.approval + 7); if (s.job) s.job.perf += 8; nat(s, 'social', 2); LS.log('⛑️ Votre présence sur le terrain est saluée.', 'good'); } },
        { label: 'Déléguer aux services de l’État', run: () => { const s = LS.S; s.politics.approval = LS.clamp(s.politics.approval - 5); } }
      ] },
    censure: { cond: s => job(s, 'politique') && s.job.rank === 3 && s.politics.approval < 30, w: 1, run: s => { if (LS.chance(.5)) { LS.quitJob('🗳️ Motion de censure adoptée : le gouvernement tombe.'); s.politics.ministry = null; } else LS.log('🗳️ Le gouvernement survit de justesse à une motion de censure.'); } },
    putsch: { cond: s => job(s, 'politique') && s.job.rank === 4 && hc().demo < 50 && s.politics.nation && (s.politics.nation.secu < 40 || s.politics.approval < 25), w: 1.5, title: 'Tentative de coup d’État', text: () => 'Des militaires encerclent le palais présidentiel !',
      options: () => [
        { label: 'Résister avec la garde présidentielle', run: () => { const s = LS.S; if (!s.politics.nation) return; if (LS.chance(s.politics.nation.secu / 100 + .1)) { nat(s, 'secu', 5); LS.log('🛡️ Le putsch échoue. Vous restez au pouvoir.', 'big'); } else { LS.leavePower('🪖 Renversé(e) par un coup d’État.'); s.flags.casier = 1; LS.queueEvent('exil'); } } },
        { label: 'Négocier un départ en exil', run: () => { LS.leavePower('🪖 Vous négociez votre départ après un coup d’État.'); LS.queueEvent('exil'); } }
      ] }
  });

  // =====================================================================
  //                              Panneau latéral
  // =====================================================================
  LS.vocPanel = function (s, bar, esc) {
    let h = '';
    const p = s.politics;
    if (p.party || job(s, 'politique')) {
      h += `<section><h3>Politique</h3>${p.party ? `🏳️ ${esc(p.party)}${p.ruling ? ' (majorité)' : ' (opposition)'}<br><small>${PARTY_RANKS[p.prank]}${p.coalition ? ' · coalition' : ''}</small>` : ''}
        ${bar('📊 Popularité', p.approval, p.approval < 30 ? 'red' : '')}
        ${p.ministry && job(s, 'politique') && s.job.rank === 3 ? `<small>Ministère : ${LS.MINISTRIES[p.ministry].name}</small><br>` : ''}
        ${p.laws || p.projects ? `<small>${p.laws} loi(s) adoptée(s) · ${p.projects} projet(s) réalisé(s)</small>` : ''}
        ${p.nation && job(s, 'politique') && s.job.rank === 4 ? NATION_KEYS.map(k => bar(NATION_NAMES[k], p.nation[k], p.nation[k] < 30 ? 'red' : '')).join('') + `<small>Mandat ${p.terms + 1} · ${60 - (s.job.term % 60)} mois avant l’élection</small>` : ''}</section>`;
    }
    const m = s.music;
    if (m.genre) h += `<section><h3>Musique</h3>🎵 ${esc(m.genre)}${m.band ? ' · ' + esc(m.band) : ''}<br><small>${LS.fmtN(m.fans)} fans · ${m.songs} titre(s) en stock · ${m.hits} tube(s) · ${m.albums} album(s)${m.awards ? ' · 🏆 ' + m.awards : ''}<br>${m.label === 'major' ? 'Grande maison de disques' : m.label === 'inde' ? 'Label indépendant' : m.distrib ? 'Indépendant (streaming)' : 'Pas de distribution'}${s.lastStreams > 1 ? ' · streaming ' + LS.fmt(s.lastStreams) + '/mois' : ''}${m.manager ? ' · manager' : ''}${m.instruments.length ? '<br>' + m.instruments.map(i => INSTRUMENTS[i].split(' ')[0]).join(' ') : ''}</small></section>`;
    const sp = s.sport;
    if (sp.disc) h += `<section><h3>Sport</h3>🏅 ${LS.SPORTS[sp.disc].name}${sp.club ? ' · ' + esc(sp.club) : ''}<br><small>${sp.league ? LEAGUES[sp.league].name : sp.academy ? 'Centre de formation' : 'Amateur'}${sp.agent ? ' · agent' : ''}${sp.injury ? ' · 🤕 blessé(e) ' + sp.injury + ' mois' : ''}${sp.titles ? ' · 🏆 ' + sp.titles + ' titre(s)' : ''}${sp.caps ? ' · 🇺🇳 ' + sp.caps + ' sélection(s)' : ''}${sp.sponsor ? '<br>Sponsor : ' + LS.fmt(sp.sponsor) + '/mois' : ''}${sp.medals.length ? '<br>' + sp.medals.map(esc).join('<br>') : ''}</small></section>`;
    return h;
  };
})();
