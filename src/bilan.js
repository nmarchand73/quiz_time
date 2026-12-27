/* ---------- Bilan de la soirée, trophées et palmarès, communs aux deux jeux ---------- */
// G.log garde tout ce qui s'est passé ; il est enregistré avec la partie en cours.
const logEvent = e => { (G.log ||= []).push(e); };
// Le temps de réponse s'arrête au clic, pas à la fin de la correction.
const stampTime = q => { if (q && q.s === undefined && q.at) q.s = (Date.now() - q.at) / 1000; };
const logAnswer = (player, q, ok, more = {}) => {
  if (!q) return;
  logEvent({ p: player.name, ok, cat: q.cat, lv: q.level, text: q.text, good: q.good, s: q.s > 0 && q.s < 40 ? q.s : null, ...more });
  celebrate(player, ok, q);
};

const PALMARES_KEY = 'quiz-palmares';
const TROPHIES = {
  cerveau: ['🧠', 'Le cerveau', 'le meilleur taux de bonnes réponses'],
  foudre: ['⚡', 'La foudre', 'les bonnes réponses les plus rapides'],
  serie: ['🔥', "L'inarrêtable", 'la plus longue série'],
  expert: ['🎯', 'Le spécialiste', 'imbattable sur une catégorie'],
  banquier: ['💰', 'Le banquier', 'le plus gros montant mis à l\'abri'],
  brulee: ['💥', 'La tête brûlée', 'la plus grosse chaîne perdue'],
  cible: ['🎪', 'La cible', 'le plus de votes reçus'],
  gamelle: ['🙈', 'La gamelle', 'le plus de réponses ratées']
};

function playerStats(game, players) {
  const log = G.log || [];
  return players.map(player => {
    const mine = log.filter(e => e.p === player.name), answers = mine.filter(e => 'ok' in e);
    let run = 0, streak = 0;
    answers.forEach(a => { run = a.ok ? run + 1 : 0; streak = Math.max(streak, run); });
    const times = answers.filter(a => a.ok && a.s).map(a => a.s), cats = {};
    answers.forEach(a => { const c = cats[a.cat] ||= { n: 0, ok: 0 }; c.n++; c.ok += a.ok; });
    const rated = Object.entries(cats).filter(([, c]) => c.n >= 2).sort(([, a], [, b]) => b.ok / b.n - a.ok / a.n || b.ok - a.ok);
    const ok = answers.filter(a => a.ok).length, best = rated[0], worst = rated.at(-1);
    return {
      player, name: player.name, ok, n: answers.length, ko: answers.length - ok, rate: answers.length ? ok / answers.length : 0, streak,
      // Les IA « réfléchissent » à un rythme fixé : leur temps ne veut rien dire.
      time: !player.bot && G.cfg.mode === 'qcm' && times.length >= 3 ? times.reduce((a, b) => a + b, 0) / times.length : null,
      strong: best && best[1].ok ? [best[0], best[1]] : null,
      weak: worst && worst[1].ok < worst[1].n && worst[0] !== best?.[0] ? [worst[0], worst[1]] : null,
      expert: Math.max(0, ...rated.filter(([, c]) => c.ok === c.n).map(([, c]) => c.ok)),
      banked: mine.reduce((t, e) => t + (e.bank || 0), 0),
      lost: Math.max(0, ...mine.map(e => e.lost || 0)),
      votes: mine.reduce((t, e) => t + (e.votes || 0), 0),
      lit: game === 'board' ? player.lit.size : 0,
      trophies: []
    };
  });
}

function awardTrophies(stats) {
  const give = (key, value, min, detail) => {
    const list = stats.filter(s => value(s) !== null && value(s) >= min);
    if (!list.length) return;
    const top = list.reduce((a, b) => value(b) > value(a) || value(b) === value(a) && b.ok > a.ok ? b : a);
    top.trophies.push([key, detail(top)]);
  };
  give('cerveau', s => s.n >= 3 ? s.rate : null, .01, s => Math.round(s.rate * 100) + ' %');
  give('foudre', s => s.time === null ? null : 100 - s.time, 0, s => s.time.toFixed(1).replace('.', ',') + ' s');
  give('serie', s => s.streak, 3, s => s.streak + ' à la suite');
  give('expert', s => s.expert, 3, s => s.strong?.[0] || '');
  give('banquier', s => s.banked, 1, s => money(s.banked));
  give('brulee', s => s.lost, 1, s => money(s.lost));
  give('cible', s => s.votes, 1, s => s.votes + ' voix');
  give('gamelle', s => s.ko, 3, s => s.ko + ' ratées');
}

function ranked(game, stats, winners) {
  const outAt = name => (G.log || []).findIndex(e => e.out === name);
  return [...stats].sort((a, b) => winners.includes(b.name) - winners.includes(a.name)
    || (G.classement ? G.classement.indexOf(a.name) - G.classement.indexOf(b.name) : 0)
    || (game === 'chain' ? (outAt(b.name) < 0 ? 1e9 : outAt(b.name)) - (outAt(a.name) < 0 ? 1e9 : outAt(a.name)) : b.lit - a.lit)
    || b.rate - a.rate || b.ok - a.ok);
}

// Appelé une seule fois, à la victoire.
function closeGame(game, winner, exaequo) {
  const winners = exaequo || [winner];
  const stats = playerStats(game, G.players);
  awardTrophies(stats);
  const table = read(PALMARES_KEY, { players: {}, records: {} });
  const records = [];
  const record = (key, label, value, who, shown) => {
    if (value > (table.records[key]?.value || 0)) {
      if (table.records[key]) records.push(`${label} : ${who}, ${shown}`);
      table.records[key] = { label, value, who, shown };
    }
  };
  for (const s of stats) {
    if (s.player.bot) continue;
    const row = table.players[s.name] ||= { games: 0, wins: 0, ok: 0, n: 0, streak: 0, trophies: {} };
    row.games++; row.wins += winners.includes(s.name); row.ok += s.ok; row.n += s.n; row.streak = Math.max(row.streak, s.streak);
    s.trophies.forEach(([k]) => row.trophies[k] = (row.trophies[k] || 0) + 1);
    record('streak', 'Plus longue série', s.streak, s.name, s.streak + ' bonnes réponses');
    if (game === 'chain') record('bank', 'Plus gros montant mis à l\'abri', s.banked, s.name, money(s.banked));
    if (s.time !== null) record('speed', 'Réponses les plus rapides', 100 - s.time, s.name, s.time.toFixed(1).replace('.', ',') + ' s en moyenne');
  }
  if (game === 'chain') record('pot', 'Plus grosse cagnotte', G.total, winner, money(G.total));
  write(PALMARES_KEY, table);
  G.bilan = { game, winner, winners, records };
}

// Le film de la partie : la cagnotte manche après manche, ou les phares allumés au fil des réponses.
function timeline(game, stats) {
  const log = G.log || [], W = 600, H = 150;
  if (game === 'chain') {
    const rounds = log.filter(e => e.round);
    if (!rounds.length) return '';
    const max = Math.max(1, ...rounds.map(r => r.pot)), w = W / rounds.length;
    return `<svg viewBox="0 -18 ${W} ${H + 36}" role="img" aria-label="Cagnotte après chaque manche">${rounds.map((r, i) => {
      const h = Math.max(3, r.pot / max * H), x = i * w + w * .18;
      return `<rect class="grow" x="${x}" y="${H - h}" width="${w * .64}" height="${h}" rx="6" style="animation-delay:${i * .12}s"/><text x="${x + w * .32}" y="${H - h - 6}">${money(r.pot)}</text><text class="axis" x="${x + w * .32}" y="${H + 14}">Manche ${r.round}</text>`;
    }).join('')}</svg>`;
  }
  const answers = log.filter(e => 'ok' in e);
  if (game !== 'board' || answers.length < 2) return '';
  const goal = G.cfg.goal, x = i => i / answers.length * (W - 20) + 10, y = v => H - v / goal * H;
  const lines = stats.map((s, k) => {
    let v = 0;
    const pts = [[x(0), y(0)]];
    answers.forEach((a, i) => { if (a.p === s.name && a.lit !== undefined) v = a.lit; pts.push([x(i + 1), y(v)]); });
    return `<polyline class="draw" pathLength="1" points="${pts.map(([a, b]) => a.toFixed(1) + ',' + (b + (k - stats.length / 2) * 1.6).toFixed(1)).join(' ')}" style="stroke:hsl(${hue(s.player)} 80% 55%)"/>`;
  }).join('');
  return `<svg viewBox="0 -10 ${W} ${H + 20}" role="img" aria-label="Phares allumés par chacun">${[...Array(goal + 1).keys()].map(v => `<line x1="10" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}"/>`).join('')}${lines}</svg>
    <p class="legend">${stats.map(s => `<span><i style="background:hsl(${hue(s.player)} 80% 55%)"></i>${esc(s.name)}</span>`).join('')}</p>`;
}

// La réponse dont on reparlera : la plus grosse chaîne perdue, sinon l'erreur sur la question la plus facile.
function painful() {
  const wrong = (G.log || []).filter(e => e.ok === false);
  const order = e => LEVELS.indexOf(e.lv);
  return wrong.sort((a, b) => (b.lost || 0) - (a.lost || 0) || order(a) - order(b))[0];
}

function showBilan() {
  const { game, winner, winners = [winner], records } = G.bilan, stats = playerStats(game, G.players);
  awardTrophies(stats);
  const list = ranked(game, stats, winners), bad = painful();
  const step = (s, rang, place = s && winners.includes(s.name) ? 1 : rang) => s ? `<div class="step p${place}">${avatar(s.player, 'xl')}<b>${esc(s.name)}</b><span>${place === 1 ? '👑' : place}</span></div>` : '';
  const card = (s, i) => `<article class="panel pcard" style="--d:${.3 + i * .12}s">
      <header>${avatar(s.player)}<b>${esc(s.name)}</b><strong>${s.n ? Math.round(s.rate * 100) + ' %' : '–'}</strong></header>
      <div class="bar"><i style="width:${Math.round(s.rate * 100)}%"></i></div>
      <p>${s.ok} bonne${s.ok > 1 ? 's' : ''} · ${s.ko} ratée${s.ko > 1 ? 's' : ''} · série de ${s.streak}${s.time !== null ? ` · ${s.time.toFixed(1).replace('.', ',')} s` : ''}${JEUX[game] ? '' : game === 'chain' ? ` · ${money(s.banked)}` : ` · ${s.lit}/${G.cfg.goal} phares`}</p>
      ${s.strong ? `<p class="up">▲ ${esc(s.strong[0])} <small>${s.strong[1].ok}/${s.strong[1].n}</small></p>` : ''}
      ${s.weak ? `<p class="down">▼ ${esc(s.weak[0])} <small>${s.weak[1].ok}/${s.weak[1].n}</small></p>` : ''}
      ${s.trophies.length ? `<ul class="cups">${s.trophies.map(([k, d]) => `<li title="${TROPHIES[k][2]}"><span>${TROPHIES[k][0]}</span><b>${TROPHIES[k][1]}</b><small>${esc(d)}</small></li>`).join('')}</ul>` : ''}
    </article>`;
  screen('bilan', `<div class="bilan">
    <section class="hero"><p class="eyebrow">${JEUX[game]?.nom || (game === 'chain' ? 'La Chaîne brisée' : 'Les Six Phares')}</p><h1>Le <span>bilan</span></h1></section>
    <div class="podium">${step(list[1], 2)}${step(list[0], 1)}${step(list[2], 3)}</div>
    ${records.length ? `<p class="records">🏅 Nouveau record ! ${records.map(esc).join(' · ')}</p>` : ''}
    <div class="pcards">${list.map(card).join('')}</div>
    ${(chart => chart && `<section class="panel film"><h3>${game === 'chain' ? 'La cagnotte, manche après manche' : 'La course aux phares'}</h3>${chart}</section>`)(timeline(game, list))}
    ${bad ? `<section class="panel trap"><h3>La question qui fait mal</h3><p>${esc(bad.text)}</p><b>${esc(bad.good)}</b><small>Ratée par ${esc(bad.p)}${bad.lost ? ` · ${money(bad.lost)} envolés` : ''}</small></section>` : ''}
    <div class="row"><button class="cta" data-a="again">Revanche</button><button data-a="palmares">🏆 Palmarès</button><button data-a="home">Choisir un jeu</button></div>
  </div>`, {
    again: () => JEUX[game] ? lancer(game) : game === 'chain' ? replay() : (plSetup(), plStart()),
    palmares: () => showPalmares(showBilan),
    home
  });
}

function showPalmares(back = home) {
  const table = read(PALMARES_KEY, { players: {}, records: {} });
  const rows = Object.entries(table.players).sort(([, a], [, b]) => b.wins - a.wins || b.ok - a.ok);
  screen('palmares', `<div class="bilan">
    <section class="hero"><p class="eyebrow">De soirée en soirée</p><h1>Le <span>palmarès</span></h1></section>
    ${rows.length ? `<div class="pcards">${rows.map(([name, r], i) => `<article class="panel pcard" style="--d:${i * .1}s">
        <header><b>${i === 0 && r.wins ? '👑 ' : ''}${esc(name)}</b><strong>${r.wins} 🏆</strong></header>
        <p>${r.games} partie${r.games > 1 ? 's' : ''} · ${r.n ? Math.round(r.ok / r.n * 100) : 0} % de bonnes réponses · série record ${r.streak}</p>
        <ul class="cups">${Object.entries(r.trophies).sort(([, a], [, b]) => b - a).map(([k, n]) => TROPHIES[k] ? `<li title="${TROPHIES[k][2]}"><span>${TROPHIES[k][0]}</span><b>${TROPHIES[k][1]}</b><small>×${n}</small></li>` : '').join('')}</ul>
      </article>`).join('')}</div>
      <section class="panel trap"><h3>Records</h3>${Object.values(table.records).map(r => `<p>${r.label} : <b>${esc(r.who)}</b> · ${esc(r.shown)}</p>`).join('') || '<p>Aucun pour le moment.</p>'}</section>`
    : '<p class="empty">Terminez une partie pour ouvrir le palmarès.</p>'}
    <div class="row"><button class="cta" data-a="back">Retour</button>${rows.length ? '<button data-a="wipe">Effacer le palmarès</button>' : ''}</div>
  </div>`, {
    back: () => back(),
    wipe: () => {
      modal(`<h2>Effacer le palmarès ?</h2><p class="sub">Victoires, trophées et records seront perdus.</p><div class="row"><button data-close>Garder</button><button class="ko" id="wipeok">Effacer</button></div>`);
      $('wipeok').onclick = () => { drop(PALMARES_KEY); dlg.close(); showPalmares(back); };
    }
  });
}

/* ---------- Pour le plaisir : séries, jokers, IA qui chambrent ---------- */
function pop(className, html, ms) {
  document.querySelector('.' + className)?.remove();
  const el = document.createElement('div');
  el.className = className;
  el.setAttribute('role', 'status');
  el.innerHTML = html;
  document.body.append(el);
  setTimeout(() => el.remove(), ms);
}

// Chaque personnage a sa voix : Camille la complicité, Paul le flegme, Manon les lettres, Théo le sport, Léa la science.
// Situations : serie (belle série interrompue), joker (raté malgré le 50/50), facile, difficile, rate, moi (sa propre erreur), bravo.
const VOICES = {
  Camille: {
    serie: ['{run} d\'affilée, {nom}… On commençait à s\'attacher.', 'Belle série. Elle nous manquera, à tous les deux.'],
    joker: ['Même à deux choix, elle résistait. Elle avait du caractère.', 'Le 50/50 a fait sa part. Le hasard, moins.'],
    facile: ['Je fais comme si je n\'avais rien entendu, {nom}.', 'Celle-là, on la garde entre nous.'],
    difficile: ['Franchement, qui le savait ? Pas moi, en tout cas.', 'Question de traître. Tu t\'es bien battu contre elle.'],
    rate: ['Tu y étais presque. Enfin, dans le voisinage.', 'J\'aimais bien ton assurance, {nom}.'],
    moi: ['Bon. Vous n\'avez rien vu, d\'accord ?', 'J\'avais la bonne réponse. Je l\'ai juste gardée pour moi.'],
    bravo: ['{run} de suite ! Je commence à te regarder autrement.', 'Tu nous laisses quelques miettes, {nom} ?']
  },
  Paul: {
    serie: ['Toutes les bonnes choses, {nom}.', 'La série s\'achève. Sobrement.'],
    joker: ['Une chance sur deux. Tu as choisi l\'autre.', 'Les statistiques te présentent leurs excuses.'],
    facile: ['Audacieux.', 'Une réponse qui a le mérite d\'exister.'],
    difficile: ['Personne ne t\'en voudra. Moi, à peine.', '« {rep} ». Évidemment. Comme chacun sait.'],
    rate: ['Intéressant. Faux, mais intéressant.', 'On prend note.'],
    moi: ['Je testais votre attention.', 'C\'est une erreur. Je préfère dire « un choix ».'],
    bravo: ['{run}. Je ne dirai pas que c\'est suspect.', 'Continue, je fais semblant de ne pas compter.']
  },
  Manon: {
    serie: ['Rideau sur une série de {run}. C\'était beau.', 'Les plus belles histoires ont une fin, {nom}.'],
    joker: ['Deux portes, et tu as pris celle du placard.', 'Être ou ne pas être la bonne réponse…'],
    facile: ['Un instant de poésie : la réponse était ailleurs.', 'La mémoire a ses caprices, {nom}.'],
    difficile: ['Celle-ci méritait une thèse, pas trente secondes.', 'Perdre contre une telle question, c\'est presque élégant.'],
    rate: ['Jolie version. Ce n\'est pas celle de l\'histoire.', 'J\'aurais aimé que tu aies raison.'],
    moi: ['Je plaide la licence poétique.', 'Pardon. J\'ai suivi mon cœur, il connaît mal le sujet.'],
    bravo: ['{run} à la suite… Tu écris ta légende, {nom}.', 'Je n\'interromps pas un artiste au travail.']
  },
  Théo: {
    serie: ['Série de {run} arrêtée à un rien du record !', 'Beau parcours, {nom}. On repart à l\'échauffement.'],
    joker: ['Poteau ! Avec le 50/50 en plus.', 'Deux choix, et la barre transversale.'],
    facile: ['Faute de concentration, ça arrive aux plus grands.', 'On dira que le soleil te gênait.'],
    difficile: ['Là, c\'était le col hors catégorie.', 'Rien à dire, la question était mieux préparée que nous.'],
    rate: ['Joli geste, mais à côté du but.', 'Allez, la prochaine est pour toi.'],
    moi: ['Celle-là, je la rejoue à l\'entraînement.', 'Mon capitaine va me parler.'],
    bravo: ['{run} de suite, les tribunes se lèvent !', 'Quelqu\'un peut arrêter {nom} ?']
  },
  Léa: {
    serie: ['Fin de série à {run}. La courbe était prometteuse.', 'Statistiquement, ça devait arriver. Dommage quand même.'],
    joker: ['Probabilité : cinquante pour cent. Résultat : l\'autre moitié.', 'Protocole impeccable, conclusion discutable.'],
    facile: ['Résultat inattendu. Il faudra reproduire l\'expérience.', 'Je note une petite anomalie, {nom}.'],
    difficile: ['Aucune honte : « {rep} », ça ne s\'invente pas.', 'Celle-là sort du domaine du raisonnable.'],
    rate: ['Hypothèse réfutée.', 'Tu avais une théorie, et c\'est déjà beaucoup.'],
    moi: ['Erreur de mesure. La mienne.', 'Je retire ma publication.'],
    bravo: ['{run} sur {run}. J\'aimerais étudier ton cas.', 'Échantillon remarquable, {nom}.']
  }
};
// Les autres prénoms reprennent l'une de ces voix.
const voiceOf = name => VOICES[name] || Object.values(VOICES)[[...name].reduce((t, c) => t + c.charCodeAt(0), 0) % 5];
const oneOf = list => list[Math.floor(Math.random() * list.length)];

function streakOf(name, skipLast = 0) {
  const mine = G.log.filter(e => e.p === name && 'ok' in e);
  if (skipLast) mine.pop();
  let run = 0;
  while (run < mine.length && mine.at(-1 - run).ok) run++;
  return run;
}

// Une IA réagit à la situation, sans se répéter dans la même partie.
function react(player, situation, run, q, chance) {
  const others = G.players.filter(p => p.bot && !p.out && p !== player);
  const own = player.bot && (!others.length || Math.random() < .35);
  const bot = own ? player : others.length ? oneOf(others) : null;
  if (!bot || Math.random() > chance) return;
  const said = G.said ||= [];
  const all = voiceOf(bot.name)[own ? 'moi' : situation];
  const fresh = all.filter(l => !said.includes(l));
  if (!fresh.length) return;
  const line = oneOf(fresh);
  said.push(line);
  const text = line.replaceAll('{nom}', player.name).replaceAll('{run}', run).replaceAll('{rep}', q.good);
  pop('taunt', `${avatar(bot)}<p><b>${esc(bot.name)}</b>${esc(text)}</p>`, 4200);
}

// Appelé après chaque réponse enregistrée.
function celebrate(player, ok, q) {
  const run = streakOf(player.name, ok ? 0 : 1);
  if (!ok) {
    const situation = run >= 3 ? 'serie' : q.cut ? 'joker' : q.level === LEVELS[0] ? 'facile' : q.level === LEVELS[2] ? 'difficile' : 'rate';
    return react(player, situation, run, q, situation === 'rate' ? .35 : .75);
  }
  if (run < 3) return;
  pop('streak' + (run >= 6 ? ' hot' : ''), `<span>🔥</span><b>${run} à la suite !</b><small>${esc(player.name)}</small>`, 2200);
  if (run === 5 || run === 10) react(player, 'bravo', run, q, player.bot ? 0 : .8);
}

// Jokers : une fois chacun par joueur et par partie, avec réponses à choix.
const jokersOf = player => ((G.jokers ||= {})[player.name] ||= {});
function jokerBar(player, q) {
  if (player.bot || G.cfg.mode !== 'qcm') return '';
  const used = jokersOf(player);
  return `<div class="jokers"><button id="jhalf" data-a="jhalf" ${used.half || q.cut ? 'disabled' : ''}>✂️ 50/50<kbd>J</kbd></button><button id="jskip" data-a="jskip" ${used.skip ? 'disabled' : ''}>⏭️ Passer<kbd>S</kbd></button></div>`;
}
const jokerKeys = { j: 'jhalf', s: 'jskip' };
function halve(player, q) {
  jokersOf(player).half = true;
  q.cut = shuffle(q.choices.map((c, i) => i).filter(i => q.choices[i] !== q.good)).slice(0, 2);
}

// Règles en bref au lancement d'une partie, tant que la case n'est pas cochée (une par jeu).
const BRIEF = {
  chain: ['La Chaîne brisée', ['⛓️ Chaque bonne réponse fait monter la chaîne, une erreur la brise.', '💰 <b>Banque</b> met les gains à l\'abri, avant de découvrir sa question.', '🗳️ Après chaque manche, un vote élimine un joueur.', '⚔️ Les deux derniers se départagent en duel.']],
  board: ['Les Six Phares', ['🎲 Le plus fort au dé commence.', '🧭 Lancez le dé et choisissez votre cap.', '❓ La couleur de la case donne la catégorie. Juste : vous rejouez.', '🗼 Une bonne réponse sur un phare l\'allume.', '⚓ Tous les phares allumés, rentrez au port pour la question finale.']]
};
function briefRules(which) {
  if (prefs.skipRules?.[which]) return;
  const [title, lines] = BRIEF[which];
  modal(`<h2>${title}</h2><ul class="brief">${lines.map(l => `<li>${l}</li>`).join('')}${which === 'board' && G?.cfg.jokers ? '<li>✂️ Jokers « 50/50 » et « Passer » : une fois chacun.</li>' : ''}</ul>
    <label class="nomore"><input type="checkbox" id="nomore"> Ne plus afficher</label><div class="row"><button class="cta" data-close>C'est parti</button></div>`);
  const before = dlg.onclose;
  dlg.onclose = () => { if ($('nomore')?.checked) { (prefs.skipRules ||= {})[which] = true; keep(); } before?.(); };
}
