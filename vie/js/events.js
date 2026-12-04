// Évènements aléatoires de la vie. Chaque évènement : cond(s), w (poids), title, text(s), options(s) -> [{label, run}]
// ou run(s) pour un évènement sans choix.
(function () {
  const LS = window.LS;
  LS.pending = [];

  const st = (k, v) => { LS.S.stats[k] = LS.clamp(LS.S.stats[k] + v); };
  const age = () => LS.age(LS.S);
  const col = () => LS.col(LS.S);

  LS.EVENTS = {
    // ----- Enfance -----
    schoolFees: { title: 'Frais de scolarité', text: () => 'Vos parents n’ont plus les moyens de payer le collège. Ils vous proposent d’aider aux champs et au marché.',
      options: () => [
        { label: 'Supplier de continuer (un oncle aide un peu)', run: () => { LS.enroll('college', null, LS.here()); LS.log('🙏 Un oncle accepte de payer votre scolarité.', 'good'); } },
        { label: 'Arrêter l’école pour aider la famille', run: () => { st('bonheur', -10); LS.S.money += col() * 2; LS.log('🧺 Vous quittez l’école pour aider votre famille.', 'bad'); } }
      ] },
    triche: { cond: s => s.edu.cur && age() >= 10 && age() < 25, w: 3, title: 'Tentation', text: () => 'Un camarade vous propose les réponses de l’examen.',
      options: () => [
        { label: 'Accepter', run: () => { if (LS.chance(.25)) { LS.S.edu.cur.grade -= 3; st('karma', -10); LS.log('🚨 Pris(e) en train de tricher : zéro et conseil de discipline.', 'bad'); } else { LS.S.edu.cur.grade += 1.5; st('karma', -5); LS.log('🤫 Personne n’a rien vu…'); } } },
        { label: 'Refuser', run: () => { st('karma', 5); LS.log('😇 Vous refusez de tricher.'); } }
      ] },
    harcelement: { cond: s => age() >= 8 && age() < 17, w: 2, title: 'Cour de récré', text: () => 'Un groupe d’élèves se moque de vous tous les jours.',
      options: () => [
        { label: 'En parler à un adulte', run: () => { st('bonheur', 2); LS.log('🗣️ Un professeur intervient, la situation s’améliore.'); } },
        { label: 'Se battre', run: () => { if (LS.chance(.5)) { st('charisme', 4); LS.log('👊 Ils ne vous embêteront plus.'); } else { st('sante', -8); LS.log('🤕 Vous prenez une sacrée raclée.', 'bad'); } } },
        { label: 'Ignorer', run: () => { st('bonheur', -6); } }
      ] },
    talentMusique: { cond: s => age() >= 7 && age() < 16 && s.talent.musique > 70 && !s.flags.talentM, w: 2, run: s => { s.flags.talentM = 1; LS.log('🎵 Votre professeur remarque que vous avez une oreille musicale exceptionnelle.', 'good'); } },
    talentSport: { cond: s => age() >= 7 && age() < 16 && s.talent.sport > 70 && !s.flags.talentS, w: 2, run: s => { s.flags.talentS = 1; LS.log('⚽ Vous êtes le/la plus rapide de l’école : on parle de vous comme d’un futur champion.', 'good'); } },

    // ----- Santé -----
    paludisme: { cond: s => LS.hereC().tropical, w: 2.5, run: s => { st('sante', -LS.ri(6, 18)); LS.pay(col() * .1); LS.log('🦟 Crise de paludisme. Quelques jours au lit et des frais de pharmacie.', 'bad'); } },
    grippe: { cond: () => true, w: 3, run: () => { st('sante', -5); LS.log('🤧 Une mauvaise grippe vous cloue au lit.'); } },
    accident: { cond: () => age() >= 16, w: 1.2, title: 'Accident de la route', text: () => 'Vous êtes victime d’un accident de la circulation.',
      options: () => [
        { label: 'Aller à la clinique privée', run: () => { LS.pay(col() * (LS.here() === 'US' ? 3 : 1) * LS.medFactor()); st('sante', -8); LS.log('🚑 Soigné(e) rapidement, mais la facture est salée.'); } },
        { label: 'Hôpital public', run: () => { st('sante', -LS.ri(10, 30)); LS.pay(col() * .2); LS.log('🏥 Longue attente à l’hôpital public, la convalescence est difficile.', 'bad'); } }
      ] },
    maladieGrave: { cond: () => age() >= 45, w: 1.5, title: 'Diagnostic inquiétant', text: () => 'Le médecin vous annonce une maladie chronique (diabète / hypertension).',
      options: () => [
        { label: 'Suivre un traitement sérieux', run: () => { LS.pay(col() * .8 * LS.medFactor()); st('sante', -5); LS.S.flags.treated = 1; LS.log('💊 Traitement commencé, la maladie est sous contrôle.'); } },
        { label: 'Ignorer', run: () => { st('sante', -20); LS.log('⚠️ Votre santé se dégrade sérieusement.', 'bad'); } }
      ] },

    // ----- Argent -----
    heritage: { cond: () => age() >= 18, w: .5, run: () => { const m = col() * LS.ri(3, 30); LS.S.money += m; LS.log(`💰 Un parent éloigné vous laisse un héritage de ${LS.fmt(m)}.`, 'good'); } },
    tontine: { cond: s => age() >= 18 && LS.region(LS.here()) === 'AF', w: 2, title: 'Tontine', text: () => 'Des collègues vous proposent de rejoindre une tontine (épargne collective).',
      options: () => [
        { label: 'Participer', run: () => { if (LS.chance(.85)) { LS.S.money += col() * 2; LS.log('🤝 C’est votre tour : vous touchez la cagnotte de la tontine.', 'good'); } else { LS.pay(col() * 2); LS.log('😠 La trésorière de la tontine a disparu avec l’argent.', 'bad'); } } },
        { label: 'Refuser', run: () => { } }
      ] },
    arnaque: { cond: s => age() >= 18 && s.money > col() * 2, w: 1.5, title: 'Opportunité en or ?', text: () => 'Un inconnu vous promet de doubler votre argent en 1 mois grâce à la crypto.',
      options: () => [
        { label: 'Investir', run: () => { const m = LS.S.money * .3; LS.pay(m); LS.log(`💸 C’était une arnaque : vous perdez ${LS.fmt(m)}.`, 'bad'); st('bonheur', -10); } },
        { label: 'Refuser poliment', run: () => { st('intel', 1); } }
      ] },
    crise: { cond: s => age() >= 18 && (s.job || s.biz.length), w: 1, run: s => { s.biz.forEach(b => b.revenue *= .8); if (s.job) s.job.perf -= 10; s.invest *= .8; LS.log('📉 Crise économique dans le pays : chiffres d’affaires et placements en baisse.', 'bad'); } },
    famille: { cond: s => age() >= 20 && s.money > col() && LS.region(s.family.country) === 'AF', w: 2.5, title: 'La famille', text: () => 'La famille au pays a besoin d’aide pour des frais d’hôpital et de scolarité.',
      options: () => [
        { label: 'Envoyer de l’argent', run: () => { LS.pay(Math.min(LS.S.money * .2, col() * 2)); st('karma', 6); st('bonheur', 3); LS.S.family.parents.forEach(p => p.rel = LS.clamp(p.rel + 8)); LS.log('💸 Vous envoyez de l’argent à la famille. Les bénédictions pleuvent.'); } },
        { label: 'Dire que vous ne pouvez pas', run: () => { LS.S.family.parents.forEach(p => p.rel = LS.clamp(p.rel - 10)); st('karma', -3); } }
      ] },

    // ----- Vie à l'étranger -----
    malDuPays: { cond: s => !LS.isCitizen(s, LS.here()) && s.culture[LS.here()] < 70, w: 3, run: () => { st('bonheur', -6); LS.log('🥲 Le mal du pays vous frappe : la famille, la cuisine et les habitudes vous manquent.'); } },
    discrimination: { cond: s => !LS.isCitizen(s, LS.here()) && age() >= 18, w: 1.5, title: 'Discrimination', text: () => 'Un propriétaire refuse de vous louer un appartement à cause de votre origine.',
      options: () => [
        { label: 'Porter plainte', run: () => { if (LS.chance(.3)) { LS.S.money += col(); LS.log('⚖️ Vous obtenez gain de cause et une indemnisation.', 'good'); } else LS.log('⚖️ La plainte est classée sans suite.'); st('bonheur', -3); } },
        { label: 'Passer à autre chose', run: () => { st('bonheur', -5); } }
      ] },
    malentendu: { cond: s => s.culture[LS.here()] < 50 && age() >= 12, w: 2, run: s => { st('charisme', -2); LS.log(`😳 Malentendu culturel : vous ne maîtrisez pas encore les codes locaux (${LS.hereC().name}). Avec le temps, ça ira mieux.`); } },
    controle: { cond: s => !LS.isLegal(s, LS.here()) && age() >= 18, w: 3, title: 'Contrôle de police', text: () => 'Des policiers contrôlent les papiers dans votre quartier.',
      options: () => [
        { label: 'Fuir discrètement', run: () => { if (LS.chance(.6)) LS.log('🏃 Vous parvenez à éviter le contrôle.'); else LS.deport(); } },
        { label: 'Présenter vos papiers périmés', run: () => { if (LS.chance(.3)) LS.log('😮‍💨 Simple avertissement : régularisez vite votre situation !', 'warn'); else LS.deport(); } }
      ] },
    regularisation: { cond: s => !LS.isLegal(s, LS.here()) && (s.legal[LS.here()] || 0) > 36 && s.job, w: .8, run: s => { s.visas[LS.here()] = { type: 'travail', until: s.t + 24 }; LS.log('📄 Grâce à votre ancienneté et votre emploi, vous obtenez une régularisation exceptionnelle (titre de séjour de 2 ans).', 'big'); } },

    // ----- Amour & social -----
    coupDeFoudre: { cond: s => age() >= 16 && age() < 60 && !s.family.partner, w: 2.5, title: 'Coup de foudre', text: () => `Vous rencontrez quelqu’un de charmant à une fête.`,
      options: () => [
        { label: 'Proposer un rendez-vous', run: () => LS.tryDate(true) },
        { label: 'Rester discret(e)', run: () => { } }
      ] },
    dispute: { cond: s => s.family.partner, w: 2, title: 'Dispute', text: () => `Grosse dispute avec ${LS.S.family.partner.name} au sujet de l’argent et du temps passé ensemble.`,
      options: () => [
        { label: 'S’excuser', run: () => { LS.S.family.partner.rel = LS.clamp(LS.S.family.partner.rel + 5); } },
        { label: 'Tenir bon', run: () => { const p = LS.S.family.partner; p.rel = LS.clamp(p.rel - 12); if (p.rel < 20) LS.breakUp(); } }
      ] },
    bebe: { cond: s => s.family.partner && s.family.partner.rel > 60 && age() >= 20 && age() < 45 && s.family.children.length < 6, w: .8, title: 'Surprise !', text: () => 'Un bébé est en route sans l’avoir prévu.',
      options: () => [{ label: 'Accueillir l’enfant avec joie', run: () => LS.haveChild() }] },
    corruption: { cond: s => s.job && ['politique', 'fonction', 'armee', 'droit'].includes(s.job.career) && s.job.rank >= 1, w: 2, title: 'Enveloppe', text: () => 'Un homme d’affaires vous propose une grosse enveloppe pour faciliter un marché public.',
      options: () => [
        { label: 'Accepter', run: () => { const s = LS.S; s.money += LS.hereC().salary * LS.ri(5, 30); st('karma', -15); if (LS.chance(.2 + LS.hereC().demo / 300)) { LS.quitJob('📰 Scandale de corruption ! Vous êtes démis(e) de vos fonctions.'); s.fame += 10; s.politics.capital = LS.clamp(s.politics.capital - 40); st('bonheur', -20); s.flags.casier = 1; } else LS.log('🤑 Personne ne saura rien… pour l’instant.'); } },
        { label: 'Refuser et dénoncer', run: () => { st('karma', 10); LS.S.politics.capital += 5; LS.S.fame += 2; LS.log('🧼 Vous refusez. Votre réputation d’intégrité grandit.', 'good'); } }
      ] },
    arrestation: { cond: s => s.politics.party && !s.politics.ruling && LS.hereC().demo < 30 && s.fame > 25, w: 2, title: 'Opposant gênant', text: () => 'Le régime voit d’un mauvais œil votre influence. On vous « conseille » de vous calmer.',
      options: () => [
        { label: 'Continuer le combat', run: () => { if (LS.chance(.4)) { LS.S.flags.prison = (LS.S.flags.prison || 0) + 1; LS.quitJob(); st('bonheur', -30); st('sante', -10); LS.S.fame += 15; LS.S.money *= .5; LS.log('⛓️ Arrêté(e) pour « trouble à l’ordre public ». Vous passez plusieurs mois en prison. Votre popularité grimpe.', 'bad'); } else { LS.S.fame += 5; LS.log('✊ Vous tenez bon. Le peuple vous soutient.'); } } },
        { label: 'S’exiler', run: () => { LS.queueEvent('exil'); } },
        { label: 'Rejoindre la majorité', run: () => { LS.S.politics.ruling = true; st('karma', -10); LS.S.politics.capital += 10; LS.log('🔄 Vous ralliez le parti au pouvoir.'); } }
      ] },
    exil: { title: 'Exil', text: () => 'En tant qu’opposant(e) menacé(e), vous pouvez demander l’asile politique en France ou au Canada.',
      options: () => ['FR', 'CA'].map(cc => ({ label: `Demander l’asile (${LS.C(cc).name})`, run: () => { const s = LS.S; LS.quitJob(); s.visas[cc] = { type: 'famille', until: s.t + 120 }; LS.move(cc, LS.C(cc).cities[0], true); LS.log(`🛂 Le statut de réfugié vous est accordé en ${LS.C(cc).name}.`, 'big'); } })) },
    coup: { cond: s => LS.hereC().demo < 30 && age() >= 18, w: .25, run: s => { LS.log(`🪖 Coup d’État en ${LS.hereC().name} ! Couvre-feu, frontières fermées et économie à l’arrêt.`, 'bad'); s.biz.forEach(b => b.revenue *= .7); if (s.job && s.job.career === 'politique') LS.quitJob('🪖 Le gouvernement est renversé : votre mandat prend fin.'); st('bonheur', -10); } },

    // ----- Opportunités -----
    recruteur: { cond: s => s.sport.disc && age() >= 15 && age() <= 26 && s.skills.sport >= 45 && (!s.job || s.job.career !== 'sport'), w: 3, title: 'Un recruteur vous a repéré !', text: () => `Un club de ${LS.SPORTS[LS.S.sport.disc].name.toLowerCase()} vous propose un contrat.`,
      options: () => {
        const s = LS.S, abroad = s.skills.sport >= 70 ? LS.pick(['FR', 'ES', 'GB', 'DE', 'IT', 'US', 'TR', 'SA'].filter(x => !LS.countryLocked(x))) : null;
        const o = [{ label: `Signer au club local (${LS.hereC().name})`, run: () => LS.startJob('sport', s.skills.sport >= 65 ? 1 : 0) }];
        if (abroad) o.push({ label: `Signer dans un grand club en ${LS.C(abroad).name} (visa de travail fourni)`, run: () => { s.visas[abroad] = { type: 'travail', until: s.t + 48 }; LS.move(abroad, LS.C(abroad).cities[0], true); LS.startJob('sport', 1); } });
        o.push({ label: 'Refuser', run: () => { } });
        return o;
      } },
    label: { cond: s => s.music.genre && s.fame >= 15 && s.skills.musique >= 35 && (!s.job || s.job.career !== 'musique'), w: 3, title: 'Proposition de label', text: () => 'Un label vous propose un contrat d’artiste.',
      options: () => [{ label: 'Signer !', run: () => LS.startJob('musique', 0) }, { label: 'Rester indépendant(e)', run: () => { } }] },
    chasseur: { cond: s => s.job && s.edu.level >= 5 && s.job.perf > 60 && age() < 50, w: 1.5, title: 'Chasseur de têtes', text: () => { const s = LS.S; s.flags.hunt = LS.pick(['FR', 'CA', 'DE', 'GB', 'US', 'AE', 'NL', 'CH'].filter(x => !LS.countryLocked(x))); return `Un cabinet vous propose un poste équivalent au vôtre en ${LS.C(s.flags.hunt).name}, visa de travail sponsorisé.`; },
      options: () => { const s = LS.S, cc = s.flags.hunt; return [
        { label: `Accepter (${LS.fmt(LS.rankSalary(s.job.career, s.job.rank, cc), cc)}/mois)`, run: () => { const r = s.job.rank, cr = s.job.career; if (!LS.canWork(s, cc)) s.visas[cc] = { type: 'travail', until: s.t + 36 }; LS.move(cc, LS.C(cc).cities[0], true); LS.startJob(cr, r); } },
        { label: 'Refuser', run: () => { } }]; } },
    loto: { cond: () => age() >= 18, w: .05, run: s => { const m = LS.hereC().salary * 400; s.money += m; LS.log(`🎰 INCROYABLE : vous gagnez ${LS.fmt(m)} à la loterie !`, 'big'); } },
    promoSpontanee: { cond: s => s.job && s.job.perf > 85 && !LS.CAREERS[s.job.career].special, w: 2, run: () => LS.promote(true) },
    viral: { cond: s => s.music.genre && s.music.songs > 0, w: 1, run: s => { s.fame += LS.ri(5, 15); s.money += LS.hereC().salary * 2; LS.log('📱 Un de vos titres devient viral sur TikTok !', 'big'); } },
    guerre: { cond: s => s.job && s.job.career === 'armee', w: 1.5, title: 'Ordre de mission', text: () => 'Votre unité est déployée en opération extérieure (6 mois).',
      options: () => [{ label: 'Obéir', run: () => LS.deployment() }] },
    deces: { cond: s => s.family.partner && s.family.partner.age > 70, w: .6, run: s => { LS.log(`🖤 ${s.family.partner.name}, l’amour de votre vie, s’éteint.`, 'bad'); s.family.partner = null; s.family.married = false; st('bonheur', -30); } }
  };

  LS.queueEvent = function (id) { LS.pending.push(id); };

  LS.rollEvents = function () {
    const s = LS.S;
    if (LS.age(s) < 5 || !LS.chance(.28)) return;
    const pool = Object.entries(LS.EVENTS).filter(([id, e]) => e.w && (!e.cond || e.cond(s)));
    const tot = pool.reduce((a, [, e]) => a + e.w, 0);
    let r = Math.random() * tot;
    for (const [id, e] of pool) {
      r -= e.w;
      if (r <= 0) {
        if (e.run && !e.options) e.run(s); else LS.queueEvent(id);
        return;
      }
    }
  };
})();
