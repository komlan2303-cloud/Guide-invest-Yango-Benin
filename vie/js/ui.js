// Interface utilisateur
(function () {
  const LS = window.LS;
  const $ = sel => document.querySelector(sel);
  const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  let tab = 'perso';
  const modalQueue = [];

  LS.ui = {};

  // ---------- Modale de choix ----------
  LS.ui.choose = function (spec) { modalQueue.push(spec); if (modalQueue.length === 1) showModal(); };
  function showModal() {
    const spec = modalQueue[0];
    if (!spec) { $('#modal').classList.add('hidden'); return; }
    $('#modal-title').textContent = spec.title || '';
    $('#modal-text').textContent = spec.text || '';
    const box = $('#modal-options');
    box.innerHTML = '';
    spec.options.forEach(o => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.textContent = o.label;
      b.disabled = !!o.disabled;
      b.onclick = () => { modalQueue.shift(); o.run(); LS.save(); afterAction(); };
      box.appendChild(b);
    });
    $('#modal-close').classList.toggle('hidden', !!spec.forced);
    $('#modal').classList.remove('hidden');
  }
  function closeModal() { modalQueue.shift(); afterAction(); }

  function afterAction() {
    if (modalQueue.length) return showModal();
    $('#modal').classList.add('hidden');
    flushEvents();
    render();
  }
  function flushEvents() {
    while (LS.pending.length && !modalQueue.length) {
      const id = LS.pending.shift();
      const e = LS.EVENTS[id];
      if (!e) continue;
      LS.ui.choose({ title: e.title, text: e.text(LS.S), options: e.options(LS.S), forced: true });
    }
  }

  // ---------- Actions ----------
  function doAction(a) {
    const s = LS.S;
    if (s.ap < a.ap) return toast('Plus assez de points d’action ce mois-ci. Passez au mois suivant.');
    s.ap -= a.ap;
    a.run(s);
    LS.save();
    afterAction();
  }

  function advance(n) {
    const s = LS.S;
    for (let i = 0; i < n && s.alive; i++) {
      LS.nextMonth();
      if (LS.pending.length) break;
    }
    flushEvents();
    render();
  }

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2500);
  }

  // ---------- Rendu ----------
  const bar = (label, v, cls = '') => `<div class="stat"><span>${label}</span><div class="bar ${cls}"><i style="width:${LS.clamp(v)}%"></i></div><b>${Math.round(v)}</b></div>`;

  function render() {
    const s = LS.S;
    if (!s) return;
    if (!s.alive) return renderDeath();
    $('#start').classList.add('hidden');
    $('#end').classList.add('hidden');
    $('#game').classList.remove('hidden');
    const c = LS.hereC(), a = LS.age(s);
    const [legal, lcls] = LS.legalLabel(s);
    const avatar = a < 3 ? '👶' : a < 13 ? (s.gender === 'f' ? '👧' : '👦') : a < 60 ? (s.gender === 'f' ? '👩' : '👨') : (s.gender === 'f' ? '👵' : '👴');

    $('#top').innerHTML = `
      <div class="who"><span class="avatar">${avatar}</span><div><b>${esc(s.name)}</b><small>${a} ans · ${LS.dateStr(s)}</small></div></div>
      <div class="where">${LS.flag(LS.here(s))} ${esc(s.residence.city)}, ${c.name}<small class="badge ${lcls}">${legal}</small></div>
      <div class="money ${s.money < 0 ? 'neg' : ''}">${LS.fmt(s.money)}<small>${c.cur !== 'USD' ? '≈ ' + LS.fmtUSD(s.money) + ' · ' : ''}+${LS.fmt(s.lastIncome || 0)} / −${LS.fmt(s.lastExpense || 0)} par mois</small></div>
      <div class="ap"><small>Points d’action</small><div>${s.apMax ? Array.from({ length: s.apMax }, (_, i) => `<i class="${i < s.ap ? 'on' : ''}"></i>`).join('') : '<em>Bébé : le temps passe…</em>'}</div></div>`;

    const st = s.stats;
    const langs = Object.entries(s.langs).filter(([, v]) => v >= 5).sort((x, y) => y[1] - x[1]);
    const job = s.job ? `${LS.career(s.job.career).icon} <b>${LS.jobTitle(s)}</b>${s.job.informal ? ' (au noir)' : ''}${s.job.parttime ? ' (temps partiel)' : ''}<br><small>${LS.fmt(s.job.salary, s.job.country)}/mois brut · ${s.job.months} mois dans le grade</small>${bar('Performance', s.job.perf)}` : (s.pension ? `🏖️ Retraité(e) — ${LS.fmt(s.pension)}/mois` : '<small>Sans emploi</small>');
    const eduCur = s.edu.cur ? `<br>📖 En cours : <b>${LS.PROGRAMS[s.edu.cur.prog].name}</b>${s.edu.cur.field ? ' — ' + LS.FIELDS[s.edu.cur.field] : ''} (${LS.C(s.edu.cur.country).name}) · année ${Math.floor(s.edu.cur.months / 12) + 1}/${s.edu.cur.total / 12} · moyenne <b>${s.edu.cur.grade.toFixed(1)}/20</b>${s.edu.cur.schol ? '<br>🏅 ' + s.edu.cur.schol.name : ''}` : '';
    const fam = s.family;
    $('#side').innerHTML = `
      <section><h3>État</h3>
        ${bar('❤️ Santé', st.sante, st.sante < 30 ? 'red' : '')}${bar('😊 Bonheur', st.bonheur, st.bonheur < 30 ? 'red' : '')}
        ${bar('🧠 Intelligence', st.intel)}${bar('✨ Apparence', st.apparence)}${bar('💪 Forme', st.forme)}
        ${bar('🗣️ Charisme', st.charisme)}${bar('☯️ Karma', st.karma)}${bar('⭐ Notoriété', s.fame, 'gold')}
      </section>
      <section><h3>Travail</h3>${job}</section>
      <section><h3>Éducation</h3>🎓 ${LS.EDU[s.edu.level]}${s.edu.field ? ' — ' + LS.FIELDS[s.edu.field] : ''}${eduCur}
        ${s.admission ? `<br>📬 Admission : ${LS.PROGRAMS[s.admission.prog].name} en ${LS.C(s.admission.country).name}${s.admission.schol ? ' (boursier)' : ''}` : ''}
        ${s.offer && s.offer.until >= s.t ? `<br>📩 Offre d’emploi : ${LS.career(s.offer.career).name} en ${LS.C(s.offer.country).name}` : ''}</section>
      <section><h3>Compétences</h3>
        ${s.music.genre ? bar('🎵 Musique', s.skills.musique) : ''}${s.sport.disc ? bar('🏅 ' + LS.SPORTS[s.sport.disc].name, s.skills.sport) : ''}
        ${bar('📊 Gestion', s.skills.gestion)}${s.politics.party ? bar('🗳️ Politique', s.skills.politique) + bar('🏛️ Capital politique', s.politics.capital) : ''}
        ${s.job && s.job.career === 'armee' ? bar('🎖️ Militaire', s.skills.militaire) : ''}
        ${s.flags.permis ? '<small>🚗 Permis de conduire</small>' : ''}</section>
      <section><h3>Langues</h3>${langs.length ? langs.map(([l, v]) => bar(LS.LANGS[l], v)).join('') : '<small>Pas encore…</small>'}</section>
      <section><h3>Papiers</h3>🛂 Nationalité(s) : ${s.citizenships.map(x => LS.flag(x) + ' ' + LS.C(x).name).join(', ')}
        ${s.pr.length ? '<br>🪪 Résident permanent : ' + s.pr.map(x => LS.C(x).name).join(', ') : ''}
        ${Object.entries(s.visas).filter(([, v]) => v.until > s.t).map(([k, v]) => `<br>📄 ${LS.C(k).name} : ${v.type} (${v.until - s.t} mois)`).join('')}
        <br><small>Adaptation à ${c.name} : ${Math.round(s.culture[LS.here(s)] || 0)}/100</small></section>
      <section><h3>Famille</h3>
        ${fam.parents.map(p => `${p.alive ? '' : '🕯️ '}${p.role} : ${esc(p.name)} (${p.age} ans)${p.alive ? ' · relation ' + Math.round(p.rel) : ''}`).join('<br>')}
        <br>${fam.siblings} frère(s)/sœur(s) · Famille ${LS.WEALTH[s.wealth].toLowerCase()}
        ${fam.partner ? `<br>${fam.married ? '💍 Époux(se)' : '💘 Partenaire'} : ${esc(fam.partner.name)} (${fam.partner.age} ans) · relation ${Math.round(fam.partner.rel)}` : ''}
        ${fam.children.length ? '<br>👶 Enfants : ' + fam.children.map(k => `${esc(k.name)} (${k.age})`).join(', ') : ''}</section>
      <section><h3>Patrimoine</h3>Liquidités : ${LS.fmt(s.money)}<br>Placements : ${LS.fmt(s.invest)}<br>Dette : ${LS.fmt(s.loan)}
        ${s.flags.houseValue ? '<br>Maison : ' + LS.fmt(s.flags.houseValue) : ''}<br>Logement : ${LS.HOUSING[s.housing].name}
        <br><b>Valeur nette : ${LS.fmt(LS.netWorth(s))}</b></section>`;

    // Onglets
    $('#tabs').innerHTML = LS.CATS.map(([id, n]) => `<button data-tab="${id}" class="${id === tab ? 'on' : ''}">${n}</button>`).join('');
    $('#tabs').querySelectorAll('button').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });

    // Actions
    const box = $('#actions');
    box.innerHTML = '';
    if (a < 6) {
      box.innerHTML = `<p class="hint">Vous êtes encore tout(e) petit(e). Utilisez « Grandir d’un an » pour avancer jusqu’à l’âge de 6 ans, où commencent l’école et vos premiers choix.</p>`;
    } else {
      LS.ACTIONS.filter(x => x.cat === tab).forEach(x => {
        const ok = x.cond ? x.cond(s) : true;
        if (ok === false || ok === undefined || ok === null || ok === 0) return;
        box.appendChild(actionBtn(x, ok));
      });
      if (tab === 'entreprise') {
        s.biz.forEach((b, i) => {
          const t = LS.BUSINESSES[b.type];
          const d = document.createElement('div');
          d.className = 'biz';
          const profit = b.revenue * b.margin;
          d.innerHTML = `<h4>${t.icon} ${esc(b.name)} <small>${LS.C(b.country).name} · ${t.name}${t.startup ? ` · ${['Amorçage', 'Pré-seed', 'Seed', 'Série A', 'Série B', 'Série C'][b.stage]} · ${Math.round(b.share * 100)} % du capital` : ''}</small></h4>
            <small>CA : ${LS.fmt(b.revenue, b.country)}/mois · Résultat : <span class="${profit < 0 ? 'neg' : 'pos'}">${LS.fmt(profit, b.country)}</span>/mois${t.startup ? ' · Trésorerie levée : ' + LS.fmt(b.cash, b.country) : ''} · Valeur : ${LS.fmt(LS.bizValue(b), b.country)}${b.managedAt < s.t - 2 ? ' · ⚠️ négligée' : ''}</small>`;
          const row = document.createElement('div'); row.className = 'acts';
          LS.bizActions(b, i).forEach(x => row.appendChild(actionBtn(x, x.cond ? x.cond() : true)));
          d.appendChild(row);
          box.appendChild(d);
        });
      }
      if (!box.children.length) box.innerHTML = '<p class="hint">Rien de disponible ici pour le moment.</p>';
    }

    // Boutons de temps
    $('#time').innerHTML = a < 6
      ? `<button class="primary" id="grow">⏩ Grandir d’un an</button>`
      : `<button class="primary" id="next">▶ Mois suivant</button><button id="next6">⏩ +6 mois</button><button id="next12">⏭ +1 an</button>`;
    if ($('#grow')) $('#grow').onclick = () => advance(12);
    if ($('#next')) $('#next').onclick = () => advance(1);
    if ($('#next6')) $('#next6').onclick = () => advance(6);
    if ($('#next12')) $('#next12').onclick = () => advance(12);

    // Journal
    $('#log').innerHTML = s.log.slice(0, 80).map(l => `<div class="l ${l.type}"><small>${l.d}</small>${esc(l.text)}</div>`).join('');
  }

  function actionBtn(x, ok) {
    const b = document.createElement('button');
    b.className = 'act';
    const blocked = ok !== true;
    b.disabled = blocked;
    b.innerHTML = `<span class="ic">${x.icon}</span><span class="lb">${esc(x.label)}${blocked ? `<small>${esc(ok)}</small>` : ''}</span><span class="cost">${x.ap ? x.ap + ' PA' : '—'}</span>`;
    b.onclick = () => doAction(x);
    return b;
  }

  function renderDeath() {
    const s = LS.S;
    $('#game').classList.add('hidden');
    $('#end').classList.remove('hidden');
    const best = s.edu.diplomas.slice(-1)[0];
    const title = s.job ? LS.jobTitle(s) : s.pension ? 'Retraité(e)' : '—';
    $('#end-body').innerHTML = `
      <h2>🕯️ ${esc(s.name)} (${s.died.age} ans)</h2>
      <p>Né(e) en ${LS.C(s.birthCountry).name} · décédé(e) en ${LS.C(s.died.country).name}, ${s.died.date} — ${esc(s.died.cause)}.</p>
      <ul>
        <li>🎓 Plus haut diplôme : ${LS.EDU[s.edu.level]}${best ? ` (${best.name}, ${LS.C(best.country).name})` : ''}</li>
        <li>💼 Dernière situation : ${esc(title)}</li>
        <li>💰 Patrimoine final : ${LS.fmt(LS.netWorth(s))} (${LS.fmtUSD(LS.netWorth(s))})</li>
        <li>🛂 Nationalités : ${s.citizenships.map(x => LS.C(x).name).join(', ')}</li>
        <li>🌍 Pays visités : ${s.visited.map(x => LS.flag(x)).join(' ')}</li>
        <li>👨‍👩‍👧 Enfants : ${s.family.children.length}${s.family.married ? ' · marié(e)' : ''}</li>
        <li>⭐ Notoriété : ${Math.round(s.fame)} · ☯️ Karma : ${Math.round(s.stats.karma)}${s.music.hits ? ` · 🎶 ${s.music.hits} tube(s)` : ''}</li>
      </ul>`;
    $('#heir').classList.toggle('hidden', !s.family.children.length);
  }

  // ---------- Écran de départ ----------
  function setupStart() {
    const sel = $('#f-country');
    sel.innerHTML = '<option value="">🎲 Aléatoire (selon la population mondiale)</option>' + Object.entries(LS.COUNTRIES).sort((a, b) => a[1].name.localeCompare(b[1].name)).map(([cc, c]) => `<option value="${cc}">${LS.flag(cc)} ${c.name}</option>`).join('');
    $('#f-wealth').innerHTML = '<option value="">🎲 Aléatoire</option>' + LS.WEALTH.map((w, i) => `<option value="${i}">${w}</option>`).join('');
    $('#continue').classList.toggle('hidden', !LS.load() || !LS.S.alive);
    $('#continue').onclick = () => render();
    $('#start-form').onsubmit = e => {
      e.preventDefault();
      const g = $('#f-gender').value || (Math.random() < .5 ? 'm' : 'f');
      let cc = sel.value;
      if (!cc) {
        const list = Object.entries(LS.COUNTRIES), tot = list.reduce((a, [, c]) => a + c.pop, 0);
        let r = Math.random() * tot;
        for (const [k, c] of list) { r -= c.pop; if (r <= 0) { cc = k; break; } }
      }
      let w = $('#f-wealth').value;
      w = w === '' ? [0, 0, 1, 1, 1, 2, 2, 3, 4][Math.floor(Math.random() * 9)] : +w;
      LS.newGame({ name: $('#f-name').value.trim() || LS.randomName(g), gender: g, country: cc, wealth: w });
      LS.save();
      render();
    };
    $('#modal-close').onclick = closeModal;
    $('#restart').onclick = () => { LS.clearSave(); location.reload(); };
    $('#new-life').onclick = e => {
      const btn = e.currentTarget;
      if (btn.dataset.armed) { LS.clearSave(); location.reload(); return; }
      btn.dataset.armed = '1'; btn.textContent = 'Cliquez encore pour confirmer l’abandon de cette vie';
      setTimeout(() => { delete btn.dataset.armed; btn.textContent = 'Recommencer une nouvelle vie'; }, 4000);
    };
    $('#heir').onclick = () => {
      const p = LS.S, k = p.family.children[0];
      const inherit = Math.max(0, LS.netWorth(p)) * .7 / p.family.children.length;
      LS.newGame({ name: k.name, gender: k.gender, country: p.residence.country, wealth: Math.min(4, Math.max(0, Math.floor(Math.log10(Math.max(1, inherit / LS.C(p.residence.country).col)) * 1.5))) });
      const s = LS.S;
      s.t = k.age * 12; s.citizenships = [...new Set([...p.citizenships, p.residence.country])];
      s.langs = { ...p.langs }; Object.keys(s.langs).forEach(l => s.langs[l] = Math.min(s.langs[l], 70));
      LS.C(p.residence.country).langs.slice(0, 1).forEach(l => s.langs[l] = Math.max(s.langs[l] || 0, k.age >= 6 ? 100 : k.age * 15));
      s.money = inherit;
      s.family.parents = [{ role: p.gender === 'f' ? 'Mère' : 'Père', name: p.name, age: p.died.age, alive: false, rel: 80 }];
      if (p.family.partner) s.family.parents.push({ role: p.gender === 'f' ? 'Père' : 'Mère', name: p.family.partner.name, age: p.family.partner.age, alive: true, rel: 70 });
      s.family.siblings = p.family.children.length - 1;
      if (k.age >= 6 && k.age < 18) LS.enroll(k.age < 12 ? 'primaire' : k.age < 15 ? 'college' : 'lycee', null, p.residence.country);
      LS.log(`🧬 Vous reprenez la vie de ${k.name}, enfant de ${p.name}. Héritage : ${LS.fmt(inherit)}.`, 'big');
      LS.computeAP(); LS.save(); render();
    };
  }

  document.addEventListener('DOMContentLoaded', setupStart);
})();
