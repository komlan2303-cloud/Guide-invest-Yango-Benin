// Actions du joueur. cond(s) : true = possible, chaîne = raison du blocage (affichée), false = masquée.
(function () {
  const LS = window.LS;
  const st = (k, v) => { LS.S.stats[k] = LS.clamp(LS.S.stats[k] + v); };
  const age = () => LS.age(LS.S);
  const col = () => LS.col(LS.S);
  const here = () => LS.here(LS.S);
  const choose = (...a) => LS.ui.choose(...a);
  const broke = cost => LS.S.money < cost ? `Pas assez d’argent (${LS.fmt(cost)})` : true;
  const adult = () => age() >= 18 || 'Réservé aux majeurs (18 ans)';
  const pct = p => p < .2 ? 'très faibles' : p < .4 ? 'faibles' : p < .6 ? 'moyennes' : p < .8 ? 'bonnes' : 'excellentes';
  const countryOpts = (filter, run, extra) => Object.entries(LS.COUNTRIES).filter(([cc]) => !filter || filter(cc))
    .sort((a, b) => a[1].name.localeCompare(b[1].name))
    .map(([cc, c]) => LS.countryLocked(cc)
      ? { label: `${LS.flag(cc)} ${c.name} — ${LS.premiumNote}`, locked: true, run: () => LS.paywall(`${c.name} fait partie des pays Premium.`) }
      : { label: `${LS.flag(cc)} ${c.name}${extra ? ' — ' + extra(cc) : ''}`, run: () => run(cc) });

  // ======================= Fonctions de vie =======================
  LS.move = function (cc, city, silent) {
    const s = LS.S;
    const from = here();
    // Verrou central : aucun chemin du jeu ne peut mener dans un pays Premium sans l'achat
    if (from !== cc && LS.countryLocked(cc) && !LS.isCitizen(s, cc)) { LS.paywall(`${LS.C(cc).name} fait partie des pays Premium.`); return false; }
    if (from !== cc) {
      if (s.job && s.job.country !== cc) LS.quitJob(`🚪 Votre départ met fin à votre poste de ${LS.jobTitle(s)}.`);
      if (s.edu.cur && s.edu.cur.country !== cc && !LS.PROGRAMS[s.edu.cur.prog].auto) { LS.log('🎓 Vous abandonnez vos études en cours.', 'bad'); s.edu.cur = null; }
      s.biz.forEach(b => { if (b.country !== cc) b.absent = true; });
      if (s.housing === 'proprio') { s.money += (s.flags.houseValue || 0) * .9; s.flags.houseValue = 0; LS.log('🏡 Vous vendez votre maison avant de partir.'); }
      s.housing = s.family.country === cc && s.family.parents.some(p => p.alive) && age() < 30 ? 'parents' : 'coloc';
      if (s.culture[cc] === undefined) {
        const sameLang = LS.C(cc).langs.some(l => (s.langs[l] || 0) >= 60);
        s.culture[cc] = (sameLang ? 35 : 5) + (LS.region(cc) === LS.region(from) ? 20 : 0);
      }
      if (!s.visited.includes(cc)) s.visited.push(cc);
    }
    s.residence = { country: cc, city };
    if (!silent || from !== cc) LS.log(`✈️ Vous vous installez à ${city} (${LS.C(cc).name}). ${from !== cc ? LS.C(cc).culture : ''}`, 'big');
    LS.computeAP();
  };

  LS.tryDate = function (bonus) {
    const s = LS.S;
    const p = .2 + s.stats.apparence / 250 + s.stats.charisme / 250 + (bonus ? .15 : 0) + (s.fame > 40 ? .15 : 0);
    if (LS.chance(p)) {
      const g = s.gender === 'm' ? 'f' : 'm';
      s.family.partner = { name: LS.randomName(g), gender: g, age: Math.max(16, age() + LS.ri(-4, 5)), rel: LS.ri(50, 75), since: s.t, country: here() };
      LS.log(`💘 Vous sortez désormais avec ${s.family.partner.name} (${s.family.partner.age} ans).`, 'good');
      st('bonheur', 8);
    } else { LS.log('💔 Ça n’a pas collé cette fois.'); st('bonheur', -2); }
  };
  LS.breakUp = function () {
    const s = LS.S, p = s.family.partner;
    if (!p) return;
    if (s.family.married) { const half = Math.max(0, s.money) * .4; s.money -= half; LS.log(`💔 Divorce avec ${p.name}. Le partage des biens vous coûte ${LS.fmt(half)}.`, 'bad'); }
    else LS.log(`💔 Rupture avec ${p.name}.`, 'bad');
    s.family.partner = null; s.family.married = false; s.family.exPartners++;
    s.family.children.forEach(k => { if (k.age < 18 && LS.chance(.5)) k.withYou = false; });
    st('bonheur', -15);
  };
  LS.haveChild = function () {
    const s = LS.S;
    const g = LS.chance(.5) ? 'm' : 'f';
    const k = { name: LS.randomName(g), gender: g, age: 0 };
    s.family.children.push(k);
    LS.log(`👶 Naissance de votre enfant : ${k.name} !`, 'big');
    st('bonheur', 15);
  };

  LS.promote = function (auto) {
    const s = LS.S, j = s.job, c = LS.career(j.career);
    if (j.rank >= c.ranks.length - 1) return false;
    const nx = c.ranks[j.rank + 1];
    if (j.rank + 1 > LS.rankCap(j.career)) { if (!auto) LS.paywall(`Le grade de ${nx[0]} est réservé à la version Premium.`); return false; }
    if (j.career === 'armee' && j.rank === 3 && s.edu.level < 5) { LS.log('🎖️ Sans diplôme d’officier (licence ou école militaire), vous ne pouvez pas dépasser le grade d’adjudant.'); return false; }
    if (j.months < nx[2]) { if (!auto) LS.log(`⏳ Il faut au moins ${nx[2]} mois d’ancienneté dans le grade (vous : ${j.months}).`); return false; }
    j.salary *= nx[1] / c.ranks[j.rank][1];
    j.rank++; j.months = 0; j.perf = 50;
    LS.log(`📈 Promotion ! Vous devenez ${LS.jobTitle(s)} — ${LS.fmt(j.salary, j.country)}/mois.`, 'big');
    st('bonheur', 10);
    return true;
  };

  LS.deployment = function () {
    const s = LS.S;
    const r = Math.random();
    if (r < .015) return LS.die('mort au combat');
    if (r < .12) { st('sante', -30); st('bonheur', -15); LS.log('🩸 Blessé(e) en opération. Rapatriement sanitaire.', 'bad'); }
    else { s.job.perf += 20; s.skills.militaire += 8; s.money += s.job.salary * 2; s.fame += 2; LS.log('🎖️ Mission accomplie avec succès. Prime d’opération et médaille.', 'good'); if (LS.chance(.3)) LS.promote(true); }
  };

  // ======================= Entreprise =======================
  LS.tickBiz = function (b) {
    const s = LS.S, t = LS.BUSINESSES[b.type];
    const managed = b.managedAt >= s.t - 2;
    const drift = (managed ? .015 : -.025) + (s.skills.gestion - 30) / 3000 + (b.absent ? -.03 : 0) + (b.boost || 0);
    b.boost = (b.boost || 0) * .6;
    b.revenue = Math.max(b.capital * .005, b.revenue * (1 + drift + LS.rnd(-t.vol, t.vol)));
    b.age++;
    if (t.startup) {
      b.margin = Math.min(.25, b.margin + (b.fit ? .03 : .005));
      if (b.fit) b.revenue *= 1.04;
      b.valuation = Math.max(b.revenue * 12 * (b.fit ? 12 : 3), b.valuation * .97);
      let profit = b.revenue * b.margin;
      if (profit < 0) { const fromCash = Math.min(b.cash, -profit); b.cash -= fromCash; profit += fromCash; }
      return profit * b.share;
    }
    b.margin = t.margin + (s.skills.gestion - 40) / 1000;
    return b.revenue * b.margin * b.share;
  };
  LS.createBiz = function (type) {
    const s = LS.S, t = LS.BUSINESSES[type], c = LS.hereC();
    const cap = t.capital * c.salary;
    s.money -= cap;
    const b = { type, name: `${t.name.split(' ')[0]} ${s.name}`, country: here(), capital: cap, revenue: cap * t.rev * LS.rnd(.5, 1), margin: t.margin, share: 1, age: 0, managedAt: s.t, cash: 0, valuation: cap, fit: t.startup ? LS.chance(.12 + s.skills.gestion / 400 + s.stats.intel / 500) : false, stage: 0 };
    s.biz.push(b);
    LS.log(`🏢 Vous créez « ${b.name} » (${t.name}) avec un capital de ${LS.fmt(cap)}.`, 'big');
  };

  // ======================= Études : helpers =======================
  function nextPrograms(s) {
    return Object.entries(LS.PROGRAMS).filter(([, p]) => !p.auto && s.edu.level >= p.req && p.level > s.edu.level);
  }
  function progOptions(s, cc, onPick) {
    const opts = [];
    nextPrograms(s).forEach(([id, p]) => {
      if (p.citizen && !LS.isCitizen(s, cc)) return;
      (p.fields || [null]).forEach(f => {
        if (id === 'doctorat' && f === 'medecine' && s.edu.field !== 'medecine') return;
        if (id === 'master' && f === 'medecine' && s.edu.field !== 'medecine') return;
        opts.push({ label: `${p.name}${f ? ' — ' + LS.FIELDS[f] : ''} (${p.years} ans)`, run: () => onPick(id, f) });
      });
    });
    return opts;
  }

  // ======================= Liste des actions =======================
  LS.CATS = [
    ['perso', '🧍 Moi'], ['etudes', '🎓 Études'], ['travail', '💼 Travail'], ['vocations', '🌟 Armée · Politique · Arts · Sport'],
    ['entreprise', '🏢 Entreprendre'], ['voyage', '✈️ Voyage & visas'], ['finances', '💰 Argent & logement'], ['famille', '❤️ Famille & amour']
  ];

  LS.ACTIONS = [
    // ---------------- MOI ----------------
    { cat: 'perso', icon: '🏃', label: 'Faire du sport', ap: 1, run: () => { st('forme', 3); st('sante', 1); st('bonheur', 1); } },
    { cat: 'perso', icon: '📚', label: 'Lire, se cultiver', ap: 1, run: () => { st('intel', 1.5); } },
    { cat: 'perso', icon: '😴', label: 'Se reposer', ap: 1, run: () => { st('bonheur', 3); st('sante', 1); } },
    { cat: 'perso', icon: '🎉', label: 'Sortir avec des amis', ap: 1, cond: () => age() >= 10 || 'Trop jeune', run: s => { st('bonheur', 4); st('charisme', 1.5); LS.pay(col() * .03); } },
    { cat: 'perso', icon: '🙏', label: 'Prier / méditer', ap: 1, run: () => { st('bonheur', 2); st('karma', 1); } },
    { cat: 'perso', icon: '💅', label: 'Soigner son apparence', ap: 1, cond: () => age() >= 12 || 'Trop jeune', run: () => { st('apparence', 2); LS.pay(col() * .05); } },
    { cat: 'perso', icon: '🤲', label: 'Bénévolat', ap: 2, cond: () => age() >= 12 || 'Trop jeune', run: s => { st('karma', 4); st('bonheur', 2); s.skills.politique += 1; s.politics.capital = LS.clamp(s.politics.capital + 1); } },
    { cat: 'perso', icon: '🩺', label: 'Consulter un médecin', ap: 1, run: s => {
      const cost = col() * (here() === 'US' ? .4 : .1) * LS.medFactor(); LS.pay(cost);
      const gain = LS.ri(4, 12) * (LS.hereC().lifeExp / 80); st('sante', gain);
      LS.log(`🩺 Consultation (${LS.fmt(cost)}). Santé +${Math.round(gain)}.`);
    } },
    { cat: 'perso', icon: '🗣️', label: 'Apprendre une langue', ap: 2, cond: () => age() < 8 ? 'Trop jeune' : age() < 18 ? true : broke(col() * .05), run: s => {
      choose({ title: 'Quelle langue apprendre ?', text: `Cours du soir / application. Coût : ${LS.fmt(col() * .05)} par session.`,
        options: Object.entries(LS.LANGS).map(([l, n]) => ({ label: `${n} (niveau ${LS.langLevel(s, l)}/100)`, run: () => {
          if (age() >= 18) LS.pay(col() * .05);
          const g = LS.rnd(3, 6) * (1 + s.stats.intel / 150) * ((s.langs[l] || 0) > 70 ? .5 : 1);
          s.langs[l] = Math.min(100, (s.langs[l] || 0) + g); st('intel', .3);
          LS.log(`🗣️ ${n} : niveau ${LS.langLevel(s, l)}/100.`);
        } })) });
    } },
    { cat: 'perso', icon: '🚗', label: 'Passer le permis de conduire', ap: 2, cond: s => s.flags.permis ? false : age() < 18 ? 'Réservé aux majeurs' : broke(col() * .6), run: s => {
      LS.pay(col() * .6);
      if (LS.chance(.55 + s.stats.intel / 300)) { s.flags.permis = 1; LS.log('🚗 Permis de conduire obtenu !', 'good'); }
      else LS.log('🚗 Recalé(e) au permis… il faudra repasser.', 'bad');
    } },
    { cat: 'perso', icon: '🧺', label: 'Petit job / aider aux affaires familiales', ap: 2, cond: s => age() >= 12 && !s.job || false, run: s => {
      const m = LS.hereC().salary * LS.rnd(.06, .15); s.money += m; st('bonheur', -1); s.skills.gestion += .5; LS.log(`🧺 Vous gagnez ${LS.fmt(m)}.`);
    } },

    // ---------------- ÉTUDES ----------------
    { cat: 'etudes', icon: '✏️', label: 'Étudier sérieusement', ap: 1, cond: s => !!s.edu.cur || 'Vous n’êtes inscrit(e) nulle part', run: s => {
      const e = s.edu.cur; e.grade = LS.clamp(e.grade + LS.rnd(.1, .35) * (1 + s.stats.intel / 200) * (e.grade > 17 ? .15 : e.grade > 15 ? .4 : 1), 0, 20); st('intel', .4); st('bonheur', -.5);
    } },
    { cat: 'etudes', icon: '🏫', label: 'S’inscrire dans le supérieur (dans mon pays de résidence)', ap: 2,
      cond: s => s.edu.cur ? 'Déjà en cours d’études' : s.edu.level < 3 ? 'Il faut le baccalauréat' : !LS.canLive(s, here()) ? 'Pas de titre de séjour adapté' : true,
      run: s => {
        const cc = here(), c = LS.C(cc);
        const local = LS.isCitizen(s, cc) || s.pr.includes(cc) || LS.freeMovement(s, cc);
        const lang = Math.max(...c.teach.map(l => s.langs[l] || 0));
        choose({ title: `Études en ${c.name}`, text: `Frais annuels ≈ ${LS.fmt(c.tuition[local ? 0 : 1])}. Langues d’enseignement : ${LS.langList(c.teach)} (votre niveau : ${Math.round(lang)}).`,
          options: progOptions(s, cc, (id, f) => {
            if (id === 'officier' && s.stats.intel + s.stats.forme < 90 && LS.chance(.5)) return LS.log('🪖 Échec au concours d’entrée de l’école d’officiers.', 'bad');
            if ((s.edu.lastGrade || 10) < 10.5 && LS.PROGRAMS[id].level >= 6 && LS.chance(.5)) return LS.log('📭 Dossier refusé : résultats insuffisants pour ce master/doctorat.', 'bad');
            LS.enroll(id, f, cc);
          }) });
      } },
    { cat: 'etudes', icon: '🌍', label: 'Candidater dans une université étrangère', ap: 3,
      cond: s => s.edu.level < 3 && !(s.edu.cur && s.edu.cur.prog === 'lycee' && s.edu.cur.months >= 24) ? 'Il faut avoir (ou préparer) le bac' : s.admission ? 'Vous avez déjà une admission' : true,
      run: s => choose({ title: 'Pays de destination', text: 'L’admission dépend de vos notes et de votre niveau dans la langue d’enseignement.',
        options: countryOpts(cc => cc !== here(), cc => {
          const c = LS.C(cc);
          const lang = Math.max(...c.teach.map(l => s.langs[l] || 0));
          const prev = s.edu.cur && s.edu.cur.prog === 'lycee' ? { ...s, edu: { ...s.edu, level: 3 } } : s;
          choose({ title: `Candidature — ${c.name}`, text: `Langues d’enseignement : ${LS.langList(c.teach)} (vous : ${Math.round(lang)}/100). Frais étrangers ≈ ${LS.fmt(c.tuition[1], cc)}/an. Frais de dossier : ${LS.fmt(60)}.`,
            options: progOptions(prev, cc, (id, f) => {
              LS.pay(60);
              const grade = s.edu.cur ? s.edu.cur.grade : (s.edu.lastGrade || 10);
              const p = LS.clamp((grade - 9) / 7 - (lang < 50 ? .5 : 0) - (cc === 'US' || cc === 'GB' ? .15 : 0), .03, .92);
              if (LS.chance(p)) { s.admission = { country: cc, prog: id, field: f, until: s.t + 12 }; LS.log(`📬 Admis(e) en ${LS.PROGRAMS[id].name}${f ? ' — ' + LS.FIELDS[f] : ''} en ${c.name} ! Il faut maintenant un visa étudiant (sauf libre circulation) et partir avant 12 mois.`, 'big'); }
              else LS.log(`📭 Candidature refusée en ${c.name}${lang < 50 ? ' (niveau de langue insuffisant)' : ''}.`, 'bad');
            }) });
        }) }) },
    { cat: 'etudes', icon: '🏅', label: 'Demander une bourse d’études', ap: 2, cond: s => s.edu.level < 3 && !(s.edu.cur && s.edu.cur.prog === 'lycee') ? 'Il faut être au lycée ou bachelier' : (s.cooldown.bourse || -99) > s.t - 12 ? 'Une candidature par an' : true,
      run: s => {
        const grade = s.edu.cur ? s.edu.cur.grade : (s.edu.lastGrade || 10);
        const lvl = s.edu.cur && s.edu.cur.prog === 'lycee' ? 3 : s.edu.level;
        const target = lvl < 5 ? 'licence' : lvl < 6 ? 'master' : 'doctorat';
        const home = s.citizenships[0];
        const opts = LS.SCHOLARSHIPS.filter(b => b.levels.includes(target)).map(b => {
          const all = b.dest === 'home' ? [home] : [].concat(b.dest);
          const dests = all.filter(d => !LS.countryLocked(d));
          let why = dests.length ? '' : LS.premiumNote;
          if (b.notFrom && s.citizenships.some(c => b.notFrom.includes(LS.blocOf(c)))) why = 'réservée aux non-Européens';
          if (b.onlyBloc && !s.citizenships.some(c => LS.blocOf(c) === b.onlyBloc)) why = 'réservée aux citoyens de l’UE';
          if (b.onlyRegion === 'AF' && !s.citizenships.some(c => LS.AFRICA.includes(c))) why = 'réservée aux Africains';
          if (b.poor && s.wealth > 2) why = 'réservée aux milieux modestes';
          if (b.lang && (s.langs[b.lang[0]] || 0) < b.lang[1]) why = `${LS.LANGS[b.lang[0]]} ${b.lang[1]}/100 requis`;
          if (b.work && s.workMonths < b.work) why = `${b.work / 12} ans d’expérience requis`;
          return { label: `${b.name} → ${all.map(d => LS.flag(d) + (LS.countryLocked(d) ? '🔒' : '')).join(' ')} (moyenne ${b.grade}/20 conseillée)${why ? ' — ' + why : ''}`, disabled: !!why, run: () => {
            s.cooldown.bourse = s.t;
            const p = LS.clamp(.2 + (grade - b.grade) * .12 + s.stats.charisme / 500, .02, .85);
            const dest = LS.pick(dests);
            if (LS.chance(p)) {
              const field = s.edu.field && LS.PROGRAMS[target].fields.includes(s.edu.field) ? s.edu.field : LS.pick(LS.PROGRAMS[target].fields.filter(f => f !== 'medecine'));
              s.admission = { country: dest, prog: target, field, until: s.t + 12, schol: { name: b.name, stipend: LS.C(dest).col * (dest === home ? .5 : 1.05) } };
              if (dest !== here() && !LS.canLive(s, dest)) s.visas[dest] = { type: 'etudiant', until: s.t + LS.PROGRAMS[target].years * 12 + 8 };
              LS.log(`🏅 BOURSE OBTENUE : ${b.name} ! ${LS.PROGRAMS[target].name} en ${LS.FIELDS[field]} — ${LS.C(dest).name}. ${dest !== here() ? 'Visa étudiant délivré. Utilisez « Partir étudier ».' : 'Utilisez « Partir étudier » pour commencer.'}`, 'big');
            } else LS.log(`📭 Candidature à la ${b.name} non retenue.`, 'bad');
          } };
        });
        choose({ title: `Bourses pour un(e) ${target}`, text: `Votre moyenne actuelle : ${grade.toFixed(1)}/20. Une seule candidature par an.`, options: opts });
      } },
    { cat: 'etudes', icon: '🧳', label: 'Partir étudier (admission obtenue)', ap: 2, cond: s => !s.admission ? false : s.edu.level < LS.PROGRAMS[s.admission.prog].req ? 'Il faut d’abord obtenir le diplôme requis' : s.admission.country !== here() && !LS.canLive(s, s.admission.country) ? 'Il faut un visa étudiant' : true,
      run: s => {
        const a = s.admission, cc = a.country;
        if (cc !== here()) { const f = LS.flightCost(here(), cc); LS.pay(f); LS.move(cc, LS.C(cc).cities[0]); LS.log(`✈️ Billet d’avion : ${LS.fmt(f)}.`); }
        if (s.edu.cur) s.edu.cur = null;
        LS.enroll(a.prog, a.field, cc, a.schol);
        s.admission = null;
      } },
    { cat: 'etudes', icon: '🚪', label: 'Abandonner les études', ap: 0, cond: s => s.edu.cur && (age() >= 16 || 'Scolarité obligatoire'), run: s => { LS.log(`🚪 Vous abandonnez : ${LS.PROGRAMS[s.edu.cur.prog].name}.`); s.edu.cur = null; LS.computeAP(); } },

    // ---------------- TRAVAIL ----------------
    { cat: 'travail', icon: '🔎', label: 'Chercher un emploi ici', ap: 2, cond: s => s.job && !s.job.parttime ? 'Vous avez déjà un emploi' : age() < 16 ? 'Trop jeune' : true, run: s => {
      const cc = here(), c = LS.C(cc);
      const legal = LS.canWork(s, cc), student = LS.visaValid(s, cc, 'etudiant');
      const lang = LS.bestLocalLang(s, cc);
      const opts = Object.entries(LS.CAREERS).filter(([, k]) => !k.special).map(([id, k]) => {
        let why = '';
        if (s.edu.level < k.edu) why = `niveau ${LS.EDU[k.edu]} requis`;
        else if (k.fields && !(k.fields.includes(s.edu.field))) why = `filière : ${k.fields.map(f => LS.FIELDS[f]).join(' / ')}`;
        else if (k.citizen && !LS.isCitizen(s, cc)) why = 'réservé aux nationaux';
        else if (k.permis && !s.flags.permis) why = 'permis de conduire requis';
        else if (!legal && !student && !k.informal) why = 'autorisation de travail requise';
        else if (lang < (k.edu >= 5 ? 55 : 30) && !(c.langs.includes('en') && (s.langs.en || 0) >= 55)) why = `${LS.LANGS[c.langs[0]]} insuffisant`;
        else if (s.edu.cur && !LS.PROGRAMS[s.edu.cur.prog].auto && k.edu >= 4) why = 'incompatible avec vos études (temps partiel seulement)';
        const informal = !legal && !student;
        const statusChange = !legal && student && k.edu >= 4 && !(s.edu.cur && !LS.PROGRAMS[s.edu.cur.prog].auto);
        return { label: `${k.icon} ${k.name} — ${LS.fmt(k.ranks[0][1] * c.salary * (informal ? .65 : 1))}/mois${informal && !why ? ' (au noir)' : ''}${why ? ' — ' + why : ''}`, disabled: !!why, run: () => {
          const p = LS.clamp(.55 + LS.jobBonus(s) + s.stats.intel / 400 + s.stats.charisme / 400 + (s.edu.level - k.edu) * .05 - c.unemp / 60 - (s.culture[cc] < 40 ? .1 : 0), .05, .95);
          if (LS.chance(p) && statusChange) { s.offer = { country: cc, career: id, until: s.t + 6 }; LS.log(`📩 Un employeur veut vous embaucher comme ${k.ranks[0][0]} ! Demandez un « changement de statut » (visa de travail) dans l’onglet Voyage & visas, puis acceptez l’offre.`, 'big'); }
          else if (LS.chance(p)) LS.startJob(id, 0, { informal, parttime: student || (s.edu.cur && !LS.PROGRAMS[s.edu.cur.prog].auto) || age() < 18 });
          else LS.log(`📭 Aucune réponse positive pour « ${k.name} » ce mois-ci. Persévérez.`, 'bad');
        } };
      });
      choose({ title: `Offres d’emploi — ${s.residence.city}`, text: `Chômage local : ${c.unemp} %. Statut : ${LS.legalLabel(s)[0]}.`, options: opts });
    } },
    { cat: 'travail', icon: '🌐', label: 'Postuler à un emploi à l’étranger', ap: 3, cond: s => age() < 18 ? 'Réservé aux majeurs' : s.edu.level < 3 ? 'Il faut au moins le bac pour être recruté depuis l’étranger' : true, run: s => {
      choose({ title: 'Dans quel pays ?', text: 'L’employeur devra sponsoriser votre visa de travail si vous n’avez pas le droit d’y travailler.',
        options: countryOpts(cc => cc !== here(), cc => {
          const c = LS.C(cc);
          const opts = Object.entries(LS.CAREERS).filter(([, k]) => !k.special && !k.citizen && s.edu.level >= k.edu && (!k.fields || k.fields.includes(s.edu.field)) && k.edu >= 3).map(([id, k]) => ({
            label: `${k.icon} ${k.name} — ${LS.fmt(k.ranks[0][1] * c.salary, cc)}/mois`, run: () => {
              const lang = LS.bestLocalLang(s, cc) + (c.langs.includes('en') ? 0 : (s.langs.en || 0) * .3);
              const p = LS.clamp(.15 + (s.edu.level - 4) * .1 + s.stats.intel / 500 + (lang - 50) / 150 - c.strict / 400 + (s.workMonths > 24 ? .1 : 0), .02, .7);
              if (LS.chance(p)) { s.offer = { country: cc, career: id, until: s.t + 6 }; LS.log(`📩 Offre d’emploi reçue en ${c.name} : ${k.name} ! Demandez un visa de travail, puis « Accepter l’offre ». (valable 6 mois)`, 'big'); }
              else LS.log(`📭 Candidature refusée en ${c.name}.`, 'bad');
            } }));
          choose({ title: `Emplois qualifiés — ${c.name}`, text: opts.length ? '' : 'Aucun poste accessible avec votre profil.', options: opts });
        }) });
    } },
    { cat: 'travail', icon: '✅', label: 'Accepter l’offre d’emploi', ap: 1, cond: s => !s.offer || s.offer.until < s.t ? false : !LS.canWork(s, s.offer.country) ? 'Il faut un visa de travail' : true, run: s => {
      const o = s.offer; const f = LS.flightCost(here(), o.country); LS.pay(f);
      if (o.country !== here()) LS.move(o.country, LS.pick(LS.C(o.country).cities)); LS.startJob(o.career, 0); s.offer = null;
    } },
    { cat: 'travail', icon: '💪', label: 'Travailler dur', ap: 2, cond: s => !!s.job || 'Sans emploi', run: s => { s.job.perf = LS.clamp(s.job.perf + LS.ri(6, 11) + s.stats.intel / 50); st('bonheur', -1.5); st('sante', -.5); s.skills.gestion += .3; if (s.job.career === 'armee') { s.skills.militaire += 1; st('forme', 1); } } },
    { cat: 'travail', icon: '🤝', label: 'Réseauter avec les collègues', ap: 1, cond: s => !!s.job || 'Sans emploi', run: s => { s.job.perf = LS.clamp(s.job.perf + 3); st('charisme', 1); st('bonheur', 1); } },
    { cat: 'travail', icon: '📈', label: 'Demander une promotion', ap: 1, cond: s => !s.job ? 'Sans emploi' : ['musique', 'sport', 'politique'].includes(s.job.career) ? 'Progression liée à vos résultats' : s.job.rank >= LS.career(s.job.career).ranks.length - 1 ? 'Sommet atteint' : true, run: s => {
      const p = LS.clamp((s.job.perf - 55) / 40 + (s.job.career === 'armee' ? s.skills.militaire / 300 : 0), .02, .9);
      if (LS.chance(p)) { if (!LS.promote()) { } } else { LS.log('🙅 Promotion refusée. Améliorez vos performances.', 'bad'); s.job.perf -= 3; st('bonheur', -3); }
    } },
    { cat: 'travail', icon: '💵', label: 'Demander une augmentation', ap: 1, cond: s => !s.job ? 'Sans emploi' : ['musique', 'sport', 'politique'].includes(s.job.career) ? false : s.t - s.job.lastRaise < 12 ? 'Une demande par an' : true, run: s => {
      s.job.lastRaise = s.t;
      if (LS.chance((s.job.perf - 40) / 50)) { const r = LS.rnd(.04, .12); s.job.salary *= 1 + r; LS.log(`💵 Augmentation de ${Math.round(r * 100)} % accordée.`, 'good'); }
      else { LS.log('💵 Augmentation refusée.', 'bad'); }
    } },
    { cat: 'travail', icon: '🚪', label: 'Démissionner', ap: 0, cond: s => !!s.job, run: s => { LS.quitJob(); LS.computeAP(); } },
    { cat: 'travail', icon: '🏖️', label: 'Prendre sa retraite', ap: 0, cond: s => age() >= 60 ? (s.pension ? false : true) : (age() >= 55 && 'Possible à partir de 60 ans'), run: s => {
      const avg = s.job ? s.job.salary : LS.hereC().salary * .5;
      s.pension = avg * LS.clamp(s.workMonths / 480, .1, 1) * (LS.hereC().salary > 1000 ? .55 : .3);
      LS.quitJob('🏖️ Vous prenez votre retraite. Bien mérité !');
      LS.log(`🏖️ Pension mensuelle : ${LS.fmt(s.pension)}.`, 'good'); LS.computeAP();
    } },

    // ---------------- VOCATIONS ----------------
    { cat: 'vocations', icon: '🎖️', label: 'S’engager dans l’armée', ap: 2, cond: s => s.job && s.job.career === 'armee' ? false : age() < 18 || age() > 30 ? 'Engagement entre 18 et 30 ans' : !LS.isCitizen(s, here()) ? 'Réservé aux nationaux' : s.stats.forme < 35 ? 'Condition physique insuffisante' : true, run: s => {
      LS.startJob('armee', s.edu.level >= 5 ? 4 : 0);
      LS.log(s.edu.level >= 5 ? '🎖️ Grâce à votre diplôme, vous intégrez directement le corps des officiers.' : '🎖️ Vous commencez comme simple soldat après les classes.', 'good');
    } },
    { cat: 'vocations', icon: '🪖', label: 'Entraînement militaire', ap: 2, cond: s => s.job && s.job.career === 'armee' || false, run: s => { s.skills.militaire += 2; st('forme', 3); s.job.perf += 4; } },
    { cat: 'vocations', icon: '🗺️', label: 'Se porter volontaire pour une opération', ap: 3, cond: s => s.job && s.job.career === 'armee' || false, run: () => LS.deployment() },

    { cat: 'vocations', icon: '🗳️', label: 'Adhérer à un parti politique', ap: 1, cond: s => s.politics.party ? false : age() < 16 ? 'À partir de 16 ans' : !LS.isCitizen(s, here()) ? 'Réservé aux citoyens du pays' : true, run: s => {
      choose({ title: `Partis — ${LS.hereC().name}`, text: LS.hereC().demo < 30 ? '⚠️ Régime autoritaire : l’opposition est risquée.' : 'Choisissez votre famille politique.',
        options: LS.PARTIES.slice(0, 5).map((p, i) => ({ label: `${p}${i === 0 ? ' (parti au pouvoir)' : ''}`, run: () => { s.politics.party = p; s.politics.ruling = i === 0; s.politics.country = here(); LS.log(`🗳️ Vous adhérez à : ${p}.`, 'good'); } })) });
    } },
    { cat: 'vocations', icon: '📣', label: 'Militer sur le terrain', ap: 2, cond: s => s.politics.party || false, run: s => { s.skills.politique += 2; s.politics.capital = LS.clamp(s.politics.capital + LS.rnd(2, 4)); st('charisme', 1); } },
    { cat: 'vocations', icon: '🎙️', label: 'Organiser un meeting', ap: 3, cond: s => !s.politics.party ? false : s.politics.capital < 15 ? 'Capital politique ≥ 15 requis' : broke(LS.hereC().salary * .5), run: s => {
      LS.pay(LS.hereC().salary * .5);
      const sc = s.skills.politique / 2 + s.stats.charisme / 2 + LS.rnd(-20, 20);
      s.fame += sc > 50 ? 3 : 1; s.politics.capital = LS.clamp(s.politics.capital + (sc > 50 ? 5 : 2));
      LS.log(sc > 50 ? '🎙️ Meeting réussi, la foule scande votre nom !' : '🎙️ Meeting peu suivi.', sc > 50 ? 'good' : '');
    } },
    { cat: 'vocations', icon: '🏛️', label: 'Se présenter à une élection', ap: 4, cond: s => {
      if (!s.politics.party) return false;
      if (s.politics.country !== here()) return 'Il faut vivre dans votre pays';
      const r = s.job && s.job.career === 'politique' ? s.job.rank + 1 : 0;
      if (r >= 5) return false;
      if (r > LS.rankCap('politique')) return 'Sommet du pouvoir : ' + LS.premiumNote;
      const o = LS.OFFICES[r];
      if (r === 3) return 'Le poste de ministre se fait par nomination';
      if (s.t - s.politics.lastRun < 12) return 'Une candidature par an';
      if (age() < o.age) return `Âge minimum : ${o.age} ans`;
      if (s.politics.capital < o.capital) return `Capital politique ${o.capital} requis (vous : ${Math.round(s.politics.capital)})`;
      if (s.fame < o.fame) return `Notoriété ${o.fame} requise`;
      if (LS.hereC().demo < 12 && r === 4) return 'Pas d’élection libre au sommet dans ce pays';
      return true;
    }, run: s => {
      const r = s.job && s.job.career === 'politique' ? s.job.rank + 1 : 0;
      const o = LS.OFFICES[r], c = LS.hereC();
      const cost = o.cost * c.salary;
      choose({ title: `Élections ${o.label}`, text: `Coût de campagne : ${LS.fmt(cost)}. ${c.demo < 35 ? (s.politics.ruling ? 'Le parti au pouvoir a un net avantage…' : 'Les élections sont peu transparentes pour l’opposition.') : ''}`,
        options: [{ label: 'Lancer la campagne', disabled: s.money < cost, run: () => {
          s.politics.lastRun = s.t; LS.pay(cost);
          let p = .15 + LS.polBonus(s) + s.skills.politique / 300 + s.politics.capital / 300 + s.fame / 300 + s.stats.charisme / 400 + (s.stats.karma - 50) / 300;
          if (c.demo < 35) p += s.politics.ruling ? .25 : -.25;
          p = LS.clamp(p, .03, .9);
          if (LS.chance(p)) {
            const prevRank = r;
            LS.startJob('politique', r === 4 ? 4 : r, { country: here() });
            s.job.term = 0; s.fame += 5 + r * 5;
            if (prevRank === 4) LS.log(`🇺🇳 HISTORIQUE : vous devenez ${c.leader} !`, 'big');
            else LS.log(`🗳️ Victoire ! Vous êtes élu(e) ${LS.jobTitle(s)}.`, 'big');
          } else { LS.log('🗳️ Défaite électorale.', 'bad'); st('bonheur', -10); s.politics.capital = LS.clamp(s.politics.capital - 5); }
        } }, { label: 'Renoncer', run: () => { } }] });
    } },
    { cat: 'vocations', icon: '📜', label: 'Briguer un poste de ministre', ap: 2, cond: s => !(s.job && s.job.career === 'politique' && s.job.rank === 2) ? false : LS.rankCap('politique') < 3 ? LS.premiumNote : !s.politics.ruling ? 'Votre parti doit être au pouvoir' : s.politics.capital < 65 ? 'Capital politique 65 requis' : true, run: s => {
      if (LS.chance(.15 + s.politics.capital / 400 + s.fame / 400)) { LS.startJob('politique', 3); s.fame += 10; LS.log('📜 Nommé(e) ministre !', 'big'); }
      else LS.log('📜 Le Président choisit quelqu’un d’autre cette fois.', 'bad');
    } },

    { cat: 'vocations', icon: '🎸', label: 'Se lancer dans la musique', ap: 1, cond: s => s.music.genre ? false : age() >= 8 || 'Trop jeune', run: s => {
      choose({ title: 'Votre style musical', text: `Talent naturel estimé : ${s.talent.musique > 70 ? 'remarquable' : s.talent.musique > 45 ? 'correct' : 'modeste'}.`, options: LS.MUSIC_GENRES.map(g => ({ label: g, run: () => { s.music.genre = g; LS.log(`🎸 Vous vous lancez dans le ${g}.`, 'good'); } })) });
    } },
    { cat: 'vocations', icon: '🎹', label: 'Répéter / pratiquer', ap: 1, cond: s => s.music.genre || false, run: s => { s.skills.musique = Math.min(100, s.skills.musique + 1 + s.talent.musique / 50); st('bonheur', 1); } },
    { cat: 'vocations', icon: '✍️', label: 'Composer un titre', ap: 2, cond: s => s.music.genre || false, run: s => { s.music.songs++; s.skills.musique += .5; LS.log(`✍️ Nouveau titre composé (${s.music.songs} en stock).`); } },
    { cat: 'vocations', icon: '💿', label: 'Enregistrer et sortir un single', ap: 3, cond: s => !s.music.genre ? false : s.music.songs < 1 ? 'Composez d’abord un titre' : age() < 14 ? 'Trop jeune' : broke(col() * .6), run: s => {
      LS.pay(col() * .6); s.music.songs--;
      const sc = LS.musicBonus(s) + s.skills.musique * .5 + s.fame * .3 + s.talent.musique * .2 + LS.rnd(-10, 30);
      if (sc > 70) { s.music.hits++; s.fame += 10; s.money += LS.hereC().salary * 4; LS.log('🔥 TUBE ! Votre single cartonne dans les charts.', 'big'); }
      else if (sc > 45) { s.fame += 4; s.money += LS.hereC().salary * .5; LS.log('🎶 Le single est bien reçu.', 'good'); }
      else { s.fame += 1; LS.log('🎶 Le single passe inaperçu.'); }
    } },
    { cat: 'vocations', icon: '🎤', label: 'Donner un concert', ap: 2, cond: s => !s.music.genre ? false : s.skills.musique < 20 ? 'Niveau musical 20 requis' : true, run: s => {
      const m = LS.hereC().salary * (s.fame / 40 + .05) * LS.rnd(.6, 1.4); s.money += m; s.fame += 1.5; s.skills.musique += .5; LS.log(`🎤 Concert : ${LS.fmt(m)} de recettes.`);
    } },
    { cat: 'vocations', icon: '🌍', label: 'Tournée internationale', ap: 5, cond: s => !s.music.genre ? false : s.fame < 60 ? 'Notoriété 60 requise' : true, run: s => {
      const m = LS.hereC().salary * s.fame * .4 * LS.rnd(.7, 1.5); s.money += m; s.fame += 5; st('sante', -4); LS.log(`🌍 Tournée mondiale : ${LS.fmt(m)} de bénéfices.`, 'big');
    } },

    { cat: 'vocations', icon: '🏟️', label: 'Choisir un sport', ap: 1, cond: s => s.sport.disc ? false : age() >= 6 || 'Trop jeune', run: s => {
      choose({ title: 'Quel sport ?', text: `Talent physique estimé : ${s.talent.sport > 70 ? 'exceptionnel' : s.talent.sport > 45 ? 'bon' : 'moyen'}.`, options: Object.entries(LS.SPORTS).map(([id, sp]) => ({ label: sp.name, run: () => { s.sport.disc = id; LS.log(`🏟️ Vous vous inscrivez au club de ${sp.name.toLowerCase()} du quartier.`, 'good'); } })) });
    } },
    { cat: 'vocations', icon: '🏋️', label: 'S’entraîner dur', ap: 2, cond: s => s.sport.disc || false, run: s => {
      const youth = age() < 23 ? 1.4 : age() < 30 ? 1 : .4;
      s.skills.sport = Math.min(100, s.skills.sport + (1 + s.talent.sport / 40) * youth); st('forme', 3); st('sante', .5);
      if (s.job && s.job.career === 'sport') s.job.perf += 4;
    } },
    { cat: 'vocations', icon: '🥇', label: 'Compétition / match', ap: 2, cond: s => s.sport.disc || false, run: s => {
      const sc = s.skills.sport + s.stats.forme / 3 + LS.rnd(-25, 25);
      if (sc > 80) { s.fame += 3; LS.log('🥇 Victoire éclatante !', 'good'); if (s.job && s.job.career === 'sport') s.job.perf += 8; }
      else if (sc > 50) { s.fame += 1; LS.log('🥈 Belle performance.'); }
      else LS.log('😓 Défaite.');
      if (LS.chance(.04)) { st('sante', -15); LS.log('🤕 Blessure pendant la compétition.', 'bad'); }
      if (s.job && s.job.career === 'sport') {
        const th = [0, 55, 72, 88];
        th.forEach((v, i) => { if (s.skills.sport >= v && s.fame >= v * .6 && i > s.job.rank && i <= LS.rankCap('sport')) { s.job.rank = i; LS.log(`🏆 Vous passez au niveau : ${LS.jobTitle(s)} !`, 'big'); } });
      }
    } },

    // ---------------- ENTREPRENDRE ----------------
    { cat: 'entreprise', icon: '🏗️', label: 'Créer une entreprise', ap: 3, cond: s => age() < 18 ? 'Réservé aux majeurs' : !LS.canWork(s, here()) ? 'Autorisation de travail / résidence requise' : true, run: s => {
      const c = LS.hereC();
      choose({ title: `Créer une entreprise — ${c.name}`, text: `Votre trésorerie : ${LS.fmt(s.money)}. Vous pouvez emprunter dans « Argent & logement ».`,
        options: Object.entries(LS.BUSINESSES).map(([id, t]) => {
          const cap = t.capital * c.salary;
          let why = s.money < cap ? 'capital insuffisant' : '';
          if (t.edu && s.edu.level < t.edu) why = 'licence requise';
          if (t.field && s.edu.field !== t.field) why = 'diplôme de médecine requis';
          return { label: `${t.icon} ${t.name} — capital ${LS.fmt(cap)}${why ? ' — ' + why : ''}`, disabled: !!why, run: () => (t.startup ? LS.pickSector(id) : LS.createBiz(id)) };
        }) });
    } },
    { cat: 'entreprise', icon: '📘', label: 'Se former à la gestion', ap: 2, cond: () => age() >= 16 || 'Trop jeune', run: s => { s.skills.gestion += 2; st('intel', .5); LS.pay(col() * .05); } },
    // Les actions par entreprise sont générées dynamiquement par l'interface (LS.bizActions)

    // ---------------- VOYAGE & VISAS ----------------
    { cat: 'voyage', icon: '🛂', label: 'Demander un visa / titre de séjour', ap: 2, cond: adult, run: s => {
      choose({ title: 'Pour quel pays ?', options: countryOpts(cc => !LS.isCitizen(s, cc), cc => LS.visaMenu(cc), cc => LS.canLive(s, cc) ? 'droit de séjour ✓' : LS.canEnter(s, cc) ? 'entrée sans visa' : 'visa requis') });
    } },
    { cat: 'voyage', icon: '🧳', label: 'Voyager en touriste (2 semaines)', ap: 3, cond: () => age() >= 16 || 'Trop jeune', run: s => {
      choose({ title: 'Destination', options: countryOpts(cc => cc !== here(), cc => {
        if (!LS.canEnter(s, cc)) return LS.log(`🛂 Embarquement refusé : un visa est nécessaire pour ${LS.C(cc).name}.`, 'bad');
        const cost = LS.flightCost(here(), cc) + LS.C(cc).col * .6;
        if (s.money < cost) return LS.log(`💸 Ce voyage coûte ${LS.fmt(cost)} : vous n’avez pas les moyens.`, 'bad');
        LS.pay(cost);
        st('bonheur', 10); st('intel', 1); s.culture[cc] = Math.max(s.culture[cc] || 0, 15);
        if (!s.visited.includes(cc)) s.visited.push(cc);
        LS.log(`🧳 Voyage en ${LS.C(cc).name} (${LS.fmt(cost)}). ${LS.C(cc).culture}`, 'good');
      }, cc => LS.canEnter(s, cc) ? 'OK' : 'visa requis') });
    } },
    { cat: 'voyage', icon: '🏠', label: 'S’installer dans un autre pays', ap: 3, cond: s => age() < 18 ? 'Réservé aux majeurs' : true, run: s => {
      choose({ title: 'Où vous installer ?', text: 'Il faut un droit au séjour (nationalité, libre circulation, visa étudiant/travail, résidence permanente).',
        options: countryOpts(cc => cc !== here(), cc => {
          if (!LS.canLive(s, cc)) return LS.log(`🛂 Vous n’avez pas le droit de vous installer en ${LS.C(cc).name}. Demandez d’abord un visa.`, 'bad');
          choose({ title: 'Quelle ville ?', options: LS.C(cc).cities.map(city => ({ label: city, run: () => { const f = LS.flightCost(here(), cc) + LS.C(cc).col; if (s.money < f) return LS.log(`💸 Il faut au moins ${LS.fmt(f)} (billet + premier mois).`, 'bad'); LS.pay(LS.flightCost(here(), cc)); LS.move(cc, city); } })) });
        }, cc => LS.canLive(s, cc) ? '✓ autorisé' : '✗') });
    } },
    { cat: 'voyage', icon: '🏙️', label: 'Déménager dans une autre ville du pays', ap: 2, cond: adult, run: s => {
      choose({ title: 'Quelle ville ?', options: LS.hereC().cities.filter(c => c !== s.residence.city).map(city => ({ label: city, run: () => { LS.pay(col() * .3); LS.move(here(), city); } })) });
    } },
    { cat: 'voyage', icon: '🎰', label: 'Loterie de la Green Card (USA)', ap: 1, cond: s => age() < 18 ? 'Réservé aux majeurs' : LS.isCitizen(s, 'US') || s.pr.includes('US') ? false : s.citizenships.every(c => ['NG', 'IN', 'CN', 'MX', 'KR', 'CA', 'GB', 'BR'].includes(c)) ? 'Votre pays de naissance est exclu de la loterie DV' : s.edu.level < 3 ? 'Bac (ou 2 ans d’expérience) requis' : (s.cooldown.dv || -99) > s.t - 12 ? 'Une participation par an' : true, run: s => {
      s.cooldown.dv = s.t;
      if (LS.chance(.012)) { s.pr.push('US'); LS.log('🇺🇸 INCROYABLE : vous êtes tiré(e) au sort à la loterie de la Green Card ! Vous avez la résidence permanente aux États-Unis.', 'big'); }
      else LS.log('🎰 Pas sélectionné(e) à la loterie DV cette année.');
    } },
    { cat: 'voyage', icon: '🚣', label: 'Partir sans visa (voie irrégulière)', ap: 4, cond: s => age() < 18 ? 'Réservé aux majeurs' : true, run: s => {
      choose({ title: '⚠️ Voie irrégulière', text: 'Passeurs, désert, Méditerranée… Ce chemin coûte cher et tue chaque année des milliers de personnes. Vous arriveriez sans papiers.',
        options: countryOpts(cc => cc !== here() && !LS.canLive(s, cc) && ['FR', 'ES', 'IT', 'DE', 'BE', 'GB', 'US', 'CA'].includes(cc), cc => {
          const cost = LS.C(here()).salary * 25 + 1500;
          if (s.money < cost) return LS.log(`💸 Les passeurs demandent ${LS.fmt(cost)}. Vous n’avez pas assez.`, 'bad');
          LS.pay(cost);
          const r = Math.random();
          if (r < .04) return LS.die('naufrage pendant la traversée');
          if (r < .45) { st('sante', -15); st('bonheur', -20); LS.log('🚫 Intercepté(e) en route et renvoyé(e) au point de départ. Tout l’argent est perdu.', 'bad'); return; }
          st('sante', -10); st('bonheur', -10);
          LS.move(cc, LS.C(cc).cities[0]);
          LS.log('😰 Vous arrivez épuisé(e), sans papiers. Il faudra survivre avec des petits boulots non déclarés.', 'bad');
        }) });
    } },

    // ---------------- ARGENT & LOGEMENT ----------------
    { cat: 'finances', icon: '🏠', label: 'Changer de logement', ap: 1, cond: () => age() >= 17 || 'Vous vivez chez vos parents', run: s => {
      choose({ title: `Logement — ${s.residence.city}`, options: Object.entries(LS.HOUSING).filter(([id]) => id !== 'proprio').map(([id, h]) => ({
        label: `${h.name} — ${LS.fmt(col() * h.k)}/mois (charges de vie incluses)`, disabled: id === 'parents' && (s.family.country !== here() || !s.family.parents.some(p => p.alive)),
        run: () => { if (s.housing === 'proprio') { s.money += s.flags.houseValue * .9; s.flags.houseValue = 0; } s.housing = id; LS.log(`🏠 Nouveau logement : ${h.name}.`); } })) });
    } },
    { cat: 'finances', icon: '🏡', label: 'Acheter sa maison', ap: 2, cond: s => s.housing === 'proprio' ? false : age() < 18 ? 'Réservé aux majeurs' : true, run: s => {
      const price = col() * 110;
      choose({ title: 'Acheter un logement', text: `Prix d’une maison à ${s.residence.city} : ${LS.fmt(price)}. Apport de 20 % minimum (prêt bancaire pour le reste).`,
        options: [{ label: `Acheter (apport ${LS.fmt(price * .2)})`, disabled: s.money < price * .2, run: () => {
          const inc = s.job ? s.job.salary : 0;
          if (s.money >= price) { s.money -= price; }
          else if (inc * 120 >= price * .8 - s.money && LS.canWork(s, here())) { s.loan += price - s.money; s.money = 0; LS.log('🏦 Crédit immobilier accordé.'); }
          else return LS.log('🏦 La banque refuse le crédit : revenus insuffisants ou statut précaire.', 'bad');
          s.housing = 'proprio'; s.flags.houseValue = price; LS.log(`🏡 Vous êtes propriétaire à ${s.residence.city} !`, 'big'); st('bonheur', 10);
        } }, { label: 'Annuler', run: () => { } }] });
    } },
    { cat: 'finances', icon: '🏦', label: 'Emprunter à la banque', ap: 1, cond: s => age() < 18 ? 'Réservé aux majeurs' : !s.accounts.some(a => a.type === 'courant' || a.type === 'prive') ? 'Compte bancaire requis' : true, run: s => {
      const inc = s.job ? s.job.salary : 0;
      const max = Math.max(0, inc * 24 + s.biz.reduce((a, b) => a + b.revenue * b.margin * 12, 0) - s.loan);
      if (!LS.canWork(s, here()) || max < col()) return LS.log('🏦 La banque refuse : pas de revenus stables ou statut de séjour précaire. Essayez la microfinance ou la famille.', 'bad');
      choose({ title: 'Prêt bancaire', text: `Montant maximum : ${LS.fmt(max)}. Remboursement : ~4,2 % du capital restant par mois.`,
        options: [.25, .5, 1].map(f => ({ label: `Emprunter ${LS.fmt(max * f)}`, run: () => { s.loan += max * f; s.money += max * f; LS.log(`🏦 Prêt de ${LS.fmt(max * f)} accordé.`); } })) });
    } },
    { cat: 'finances', icon: '💳', label: 'Rembourser le prêt', ap: 0, cond: s => s.loan > 0 ? (s.money > 0 || 'Pas de liquidités') : false, run: s => { const m = Math.min(s.money, s.loan); s.money -= m; s.loan -= m; LS.log(`💳 Remboursement anticipé : ${LS.fmt(m)}.`); } },
    { cat: 'finances', icon: '📊', label: 'Investir en bourse (ETF)', ap: 1, cond: s => age() < 18 ? 'Réservé aux majeurs' : s.money <= 0 ? 'Pas de liquidités' : true, run: s => {
      choose({ title: 'Investir', text: `Placé : ${LS.fmt(s.invest)}. Rendement moyen ~7 %/an, mais volatil.`, options: [.1, .25, .5].map(f => ({ label: `Investir ${Math.round(f * 100)} % de vos liquidités (${LS.fmt(s.money * f)})`, run: () => { s.invest += s.money * f; s.money -= s.money * f; } })) });
    } },
    { cat: 'finances', icon: '💱', label: 'Retirer ses placements', ap: 0, cond: s => s.invest > 1 || false, run: s => { s.money += s.invest; LS.log(`💱 Vous récupérez ${LS.fmt(s.invest)}.`); s.invest = 0; } },
    { cat: 'finances', icon: '🎟️', label: 'Jouer au loto', ap: 0, cond: adult, run: s => { LS.pay(5); if (LS.chance(.0005)) { const m = LS.hereC().salary * 300; s.money += m; LS.log(`🎰 JACKPOT : ${LS.fmt(m)} !`, 'big'); } else LS.log('🎟️ Perdu.'); } },

    // ---------------- FAMILLE & AMOUR ----------------
    { cat: 'famille', icon: '👪', label: 'Passer du temps avec ses parents', ap: 1, cond: s => s.family.parents.some(p => p.alive) ? (s.family.country === here() || 'Vos parents vivent dans un autre pays') : false, run: s => { s.family.parents.forEach(p => p.rel = LS.clamp(p.rel + 5)); st('bonheur', 3); } },
    { cat: 'famille', icon: '📞', label: 'Appeler la famille au pays', ap: 0, cond: s => s.family.parents.some(p => p.alive) && s.family.country !== here() || false, run: s => { s.family.parents.forEach(p => p.rel = LS.clamp(p.rel + 2)); st('bonheur', 2); s.culture[here()] = Math.min(100, (s.culture[here()] || 0) + .5); } },
    { cat: 'famille', icon: '💘', label: 'Faire des rencontres', ap: 2, cond: s => s.family.partner ? false : age() >= 15 || 'Trop jeune', run: () => LS.tryDate() },
    { cat: 'famille', icon: '🌹', label: 'Sortie en amoureux', ap: 1, cond: s => !!s.family.partner || false, run: s => { s.family.partner.rel = LS.clamp(s.family.partner.rel + 6); st('bonheur', 3); LS.pay(col() * .04); } },
    { cat: 'famille', icon: '💍', label: 'Demander en mariage', ap: 2, cond: s => !s.family.partner || s.family.married ? false : s.family.partner.rel < 65 ? 'Relation pas assez solide' : age() < 18 ? 'Trop jeune' : true, run: s => {
      const p = s.family.partner;
      if (!LS.chance(p.rel / 100)) { p.rel -= 10; return LS.log(`💍 ${p.name} n’est pas prêt(e)…`, 'bad'); }
      const cost = col() * (LS.region(here()) === 'AF' ? 6 : 4);
      if (s.money < cost * .5) return LS.log(`💍 Il faut au moins ${LS.fmt(cost * .5)} pour organiser le mariage.`, 'bad');
      s.family.married = true; s.family.marriedAt = s.t; LS.pay(cost);
      LS.log(`💒 Mariage avec ${p.name} ! ${LS.region(here()) === 'AF' ? 'Dot, cérémonie traditionnelle et grande fête : ' : 'Cérémonie et fête : '}${LS.fmt(cost)}.`, 'big'); st('bonheur', 15);
      // Mariage avec un(e) étranger(ère) : titre de séjour familial
      if (!LS.isCitizen(s, here()) && p.country === here() && !LS.canLive(s, here())) { s.visas[here()] = { type: 'famille', until: s.t + 60 }; LS.log('📄 Votre mariage vous donne droit à un titre de séjour « vie privée et familiale ».', 'good'); }
    } },
    { cat: 'famille', icon: '👶', label: 'Essayer d’avoir un enfant', ap: 2, cond: s => !s.family.partner ? false : s.family.partner.rel < 50 ? 'Relation trop fragile' : (s.gender === 'f' ? age() : s.family.partner.age) > 45 ? 'Âge trop avancé' : true, run: s => { if (LS.chance(.35)) LS.haveChild(); else LS.log('🤞 Pas encore de grossesse ce mois-ci.'); } },
    { cat: 'famille', icon: '🧸', label: 'S’occuper de ses enfants', ap: 1, cond: s => s.family.children.some(k => k.age < 18) || false, run: () => { st('bonheur', 3); st('karma', 1); } },
    { cat: 'famille', icon: '💔', label: 'Rompre / divorcer', ap: 1, cond: s => !!s.family.partner || false, run: () => LS.breakUp() }
  ];

  // Menu des visas pour un pays
  LS.visaMenu = function (cc) {
    const s = LS.S, c = LS.C(cc);
    const passport = Math.max(...s.citizenships.map(x => LS.C(x).passport));
    const base = 0.4 * (passport - 50) - 0.5 * (c.strict - 50);
    const lang = LS.bestLocalLang(s, cc);
    const months = s.legal[cc] || 0;
    const types = [];
    const fee = k => Math.round(k * (c.salary > 1500 ? 1 : .5));
    const add = (label, p, cost, ok, onWin) => { if (ok === true && s.money < cost) ok = 'pas assez d’argent pour les frais'; types.push({ label: `${label} — frais ${LS.fmt(cost, cc)}${ok === true ? ` — chances ${pct(p)}` : ' — ' + ok}`, disabled: ok !== true, run: () => {
      LS.pay(cost);
      if (LS.chance(p)) onWin(); else { LS.log(`🛂 Demande refusée par ${c.name}. ${c.strict > 70 ? 'Ce pays est très sélectif.' : ''}`, 'bad'); s.stats.bonheur -= 4; }
    } }); };
    if (!LS.canEnter(s, cc)) add('Visa touriste (3 mois)', LS.clamp((60 + base + (s.money > c.col * 3 ? 15 : -25) + (s.job ? 10 : 0)) / 100, .05, .97), fee(120), true, () => { s.visas[cc] = { type: 'touriste', until: s.t + 3 }; LS.log(`🛂 Visa touriste accordé pour ${c.name} (3 mois).`, 'good'); });
    if (!LS.canLive(s, cc)) {
      const adm = s.admission && s.admission.country === cc;
      const money = s.money > c.tuition[1] + c.col * 6 || (adm && s.admission.schol);
      add('Visa étudiant', LS.clamp((65 + base + (money ? 20 : -30) + (lang >= 50 ? 5 : -5)) / 100, .05, .97), fee(200), adm ? true : 'admission dans une université du pays requise', () => {
        s.visas[cc] = { type: 'etudiant', until: s.t + LS.PROGRAMS[s.admission.prog].years * 12 + 8 }; LS.log(`🛂 Visa étudiant accordé pour ${c.name} !`, 'big');
      });
    }
    if (!LS.canWork(s, cc)) {
      const offer = s.offer && s.offer.country === cc && s.offer.until >= s.t;
      add(LS.visaValid(s, cc, 'etudiant') ? 'Changement de statut étudiant → salarié' : 'Visa de travail (sponsorisé)', LS.clamp((70 + base + (s.edu.level >= 6 ? 15 : s.edu.level >= 5 ? 8 : 0)) / 100, .05, .95), fee(500), offer ? true : 'offre d’emploi dans ce pays requise', () => {
        s.visas[cc] = { type: 'travail', until: s.t + 36 }; LS.log(`🛂 Permis de travail accordé pour ${c.name} (3 ans) !`, 'big');
      });
      add('Visa talent / carte bleue (sans offre)', LS.clamp((25 + base + (s.edu.level - 5) * 15 + (lang - 50) / 3 + (s.workMonths > 36 ? 10 : 0)) / 100, .02, .7), fee(800), s.edu.level >= 6 ? true : 'master requis', () => {
        s.visas[cc] = { type: 'travail', until: s.t + 24 }; LS.log(`🛂 Visa « talent » accordé pour ${c.name} (2 ans) !`, 'big');
      });
    }
    const v = s.visas[cc];
    if (v && v.until > s.t && v.type !== 'touriste' && here() === cc) {
      const canRenew = v.type === 'etudiant' ? !!s.edu.cur : v.type === 'travail' ? !!s.job : v.type === 'investisseur' ? true : !!s.family.married;
      add(`Renouveler le titre de séjour (${v.type})`, LS.clamp((80 + base / 2) / 100, .2, .97), fee(250), canRenew ? true : v.type === 'etudiant' ? 'il faut être inscrit(e)' : v.type === 'travail' ? 'il faut un emploi' : 'il faut être marié(e)', () => { v.until = s.t + 24; LS.log('🛂 Titre de séjour renouvelé pour 2 ans.', 'good'); });
    }
    if (!s.pr.includes(cc) && !LS.isCitizen(s, cc)) {
      const need = ['CA', 'AU', 'NZ'].includes(cc) ? 24 : 60;
      add('Résidence permanente / carte de résident 10 ans', LS.clamp((75 + base / 2 + (lang >= 50 ? 10 : -20) + (s.job ? 10 : -10) - (s.flags.casier ? 40 : 0)) / 100, .05, .95), fee(1000),
        months >= need && LS.canLive(s, cc) ? true : `${need} mois de séjour légal requis (vous : ${months})`, () => { s.pr.push(cc); s.flags['prAt_' + cc] = s.t; LS.log(`🪪 Résidence permanente obtenue en ${c.name} !`, 'big'); });
      if (cc === 'CA') {
        const sc = LS.expressScore(s);
        add(`🍁 Entrée express — résidence permanente depuis n’importe où (votre score : ${sc}/600, seuil ≈ 470)`, LS.clamp((sc - 400) / 150, .02, .95), fee(1100),
          LS.age(s) < 18 ? 'réservé aux majeurs' : s.edu.level < 4 ? 'diplôme post-secondaire requis' : s.workMonths < 12 ? '1 an d’expérience professionnelle requis' : Math.max(s.langs.fr || 0, s.langs.en || 0) < 50 ? 'français ou anglais niveau 50 requis' : true,
          () => { s.pr.push('CA'); s.flags.prAt_CA = s.t; LS.log('🍁 Invitation à présenter une demande reçue, dossier accepté : vous êtes résident(e) permanent(e) du Canada ! Vous pouvez vous y installer et travailler.', 'big'); });
      }
      if (cc === 'AU' || cc === 'NZ') {
        const sc = LS.pointsScore(s);
        add(`🦘 Visa de travailleur qualifié à points (votre score : ${sc}, seuil 65)`, LS.clamp((sc - 55) / 30, .02, .9), fee(3000), sc >= 65 ? true : `65 points requis (âge, anglais, diplômes, expérience)`,
          () => { s.pr.push(cc); s.flags['prAt_' + cc] = s.t; LS.log(`🛂 Résidence permanente accordée en ${c.name} grâce au système à points !`, 'big'); });
      }
      const g = LS.GOLDEN[cc];
      if (g && !LS.canLive(s, cc)) add(`💎 ${g.label} — investissement ${LS.fmtUSD(g.amount)}`, .9, fee(2000), s.money >= g.amount + fee(2000) ? true : `${LS.fmtUSD(g.amount)} de liquidités requis`, () => {
        s.money -= g.amount;
        s.portfolio.push({ kind: 'immo', cc, name: `Investissement ${g.label}`, value: g.amount, cost: g.amount, mu: .002, sigma: .01, yld: .03, since: s.t });
        if (g.pr) { s.pr.push(cc); s.flags['prAt_' + cc] = s.t; LS.log(`💎 ${g.label} accordé : résidence permanente en ${c.name} !`, 'big'); }
        else { s.visas[cc] = { type: 'investisseur', until: s.t + g.years * 12 }; LS.log(`💎 ${g.label} accordé en ${c.name} : vous pouvez y vivre et y travailler (${g.years} ans, renouvelable).`, 'big'); }
      });
    }
    if (!LS.isCitizen(s, cc)) {
      const need = c.nat * 12;
      const natLang = LS.natLang(cc);
      const warn = LS.dualWarning(cc);
      const ok = c.nat >= 30 ? 'naturalisation quasi impossible dans ce pays' : !s.pr.includes(cc) && !LS.freeMovement(s, cc) ? 'résidence permanente requise' : months < need ? `${c.nat} ans de résidence requis (vous : ${Math.floor(months / 12)} an(s))` : lang < natLang ? `${LS.langList(c.langs)} niveau ${natLang} requis (vous : ${Math.round(lang)})` : true;
      add('Naturalisation (nationalité)' + warn, LS.clamp((70 + (lang - natLang) / 2 + (s.stats.karma - 50) / 2 - (s.flags.casier ? 50 : 0)) / 100, .05, .95), fee(600), ok, () => LS.naturalize(cc, 'naturalisation'));
      const p = s.family.partner;
      if (s.family.married && p && p.country === cc) {
        const wed = s.t - (s.family.marriedAt || p.since);
        add('💍 Nationalité par mariage' + warn, LS.clamp((75 + (lang - 40) / 2 + (p.rel - 50) / 3) / 100, .1, .95), fee(500),
          wed < 36 ? `3 ans de mariage requis (vous : ${Math.floor(wed / 12)})` : months < 24 ? '2 ans de résidence dans le pays requis' : lang < 40 ? 'langue locale niveau 40 requise' : true, () => LS.naturalize(cc, 'par mariage'));
      }
      const cbi = LS.CBI[cc];
      if (cbi) add(`🏝️ Citoyenneté par investissement — ${cbi.label} : ${LS.fmtUSD(cbi.amount)}${warn}`, LS.clamp(.85 - (s.flags.casier ? .6 : 0), .05, .95), fee(15000),
        s.money >= cbi.amount + fee(15000) ? true : `${LS.fmtUSD(cbi.amount)} de liquidités requis`, () => { s.money -= cbi.amount; LS.naturalize(cc, 'citoyenneté par investissement'); });
    }
    LS.ui.choose({ title: `${LS.flag(cc)} ${c.name} — démarches`, text: `Votre meilleur passeport : ${passport}/100. Exigence de ${c.name} : ${c.strict}/100. Séjour légal cumulé : ${months} mois. Langue locale : ${Math.round(lang)}/100.`, options: types.length ? types : [{ label: 'Aucune démarche nécessaire', run: () => { } }] });
  };

  // Actions propres à chaque entreprise
  LS.bizActions = function (b, i) {
    const s = LS.S, t = LS.BUSINESSES[b.type];
    const acts = [
      { icon: '🧑‍💼', label: 'Gérer activement', ap: 2, cond: () => b.country === here() || 'Vous êtes à l’étranger', run: () => { b.managedAt = s.t; b.boost += .02; s.skills.gestion += 1; b.absent = false; } },
      { icon: '📣', label: `Campagne marketing (${LS.fmt(b.capital * .05, b.country)})`, ap: 1, cond: () => s.money >= b.capital * .05 || 'Pas assez d’argent', run: () => { s.money -= b.capital * .05; b.boost += LS.rnd(.02, .07); } },
      { icon: '📦', label: `Investir pour agrandir (${LS.fmt(b.capital * .5, b.country)})`, ap: 2, cond: () => s.money >= b.capital * .5 || 'Pas assez d’argent', run: () => { s.money -= b.capital * .5; b.capital *= 1.5; b.revenue *= LS.rnd(1.2, 1.5); LS.log(`📦 « ${b.name} » s’agrandit.`, 'good'); } }
    ];
    if (t.startup) acts.push({ icon: '💰', label: 'Lever des fonds', ap: 3, cond: () => b.stage >= 4 ? 'Déjà au stade maximal' : b.stage >= LS.FREE_STARTUP_STAGE && !LS.isPremium() ? 'Séries A à C : ' + LS.premiumNote : true, run: () => {
      const names = ['Pré-seed', 'Seed', 'Série A', 'Série B', 'Série C'];
      const p = LS.clamp((b.fit ? .45 : .08) + LS.fundBonus(s) + s.skills.gestion / 300 + s.stats.charisme / 400 - b.stage * .05, .03, .85);
      if (LS.chance(p)) {
        const amt = b.capital * Math.pow(4, b.stage + 1);
        const dil = LS.rnd(.12, .22);
        b.cash += amt; b.share *= 1 - dil; b.stage++; b.valuation = amt / dil; b.boost += .1; b.revenue *= 1.5;
        LS.log(`💰 Levée ${names[b.stage - 1]} : ${LS.fmt(amt, b.country)} pour ${Math.round(dil * 100)} %. Valorisation : ${LS.fmt(b.valuation, b.country)}.`, 'big');
        if (b.valuation > 1e9) { s.fame += 20; LS.log('🦄 Votre startup devient une LICORNE !', 'big'); }
      } else LS.log('💰 Les investisseurs passent leur tour.', 'bad');
    } });
    acts.push({ icon: '🤝', label: `Vendre l’entreprise (~${LS.fmt(LS.bizValue(b), b.country)})`, ap: 2, run: () => { const v = LS.bizValue(b) * LS.rnd(.8, 1.2); s.money += v; s.biz.splice(i, 1); LS.log(`🤝 Vous vendez « ${b.name} » pour ${LS.fmt(v, b.country)}.`, 'big'); } });
    acts.push({ icon: '🔒', label: 'Fermer', ap: 0, run: () => { s.biz.splice(i, 1); LS.log(`🔒 « ${b.name} » ferme ses portes.`); } });
    return acts;
  };
})();
