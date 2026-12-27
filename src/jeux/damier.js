/* ================= Le Grand Damier : un thème par joueur et par case, duels au chrono ================= */
(() => {
  const PENALITE = 3000, ID = 'damier';
  const tous = () => [...themesImages(), ...themesBanque()];
  const vivants = () => G.players.filter(p => !p.out);
  const casesDe = nom => G.cases.map((x, i) => x === nom ? i : -1).filter(i => i >= 0);
  const voisins = nom => {
    const n = G.n, out = new Set();
    for (const i of casesDe(nom)) {
      const x = i % n, y = Math.floor(i / n);
      for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) if (a >= 0 && b >= 0 && a < n && b < n && G.cases[b * n + a] !== nom) out.add(G.cases[b * n + a]);
    }
    return [...out];
  };

  /* ---------- Le sol ---------- */
  function sol(avecChoix) {
    const n = G.n, cibles = avecChoix ? voisins(G.actif) : [];
    return `<div class="damier" style="--n:${n}">${G.cases.map((nom, i) => {
      const p = joueur(nom), libre = cibles.includes(nom);
      return `<button class="case ${nom === G.actif ? 'actif' : ''} ${libre ? 'cible' : ''} ${p.bonus ? 'or' : ''}" style="--h:${hue(p)}" ${libre ? `data-a="viser" data-v="${esc(nom)}" aria-label="Défier ${esc(nom)}, thème ${esc(p.theme)}"` : 'disabled'}>
        ${pictoTheme(p.theme)}<b>${esc(n > 3 ? initials(nom) : nom)}</b>${n < 5 ? `<small>${esc(p.theme)}</small>` : ''}</button>`;
    }).join('')}</div>`;
  }
  const carte = (p, texte) => `<div class="fiche" style="--c:${couleurTheme(p.theme)}">${avatar(p)}<div><b>${esc(p.name)}</b><small>${pictoTheme(p.theme)} ${esc(p.theme)} · ${casesDe(p.name).length} case${casesDe(p.name).length > 1 ? 's' : ''}${p.bonus ? ' · ⭐ +5 s' : ''}</small></div><span>${texte || ''}</span></div>`;

  /* ---------- Déroulé ---------- */
  function tirage() {
    const libres = vivants().filter(p => p.name !== G.dernier);
    // Tant que des joueurs sont là, on tire de préférence quelqu'un qui n'a pas encore défié.
    const neufs = libres.filter(p => !p.joue);
    const list = neufs.length ? neufs : libres;
    G.actif = list[Math.floor(Math.random() * list.length)].name;
    joueur(G.actif).joue = true;
    G.phase = 'sol';
    afficher();
  }
  function viser(nom) {
    const a = joueur(G.actif), d = joueur(nom);
    const duree = G.cfg.duree * 1000;
    G.duel = { a: a.name, d: d.name, theme: d.theme, t: { [a.name]: duree + a.bonus * 1000, [d.name]: duree + d.bonus * 1000 }, total: duree, tour: a.name, q: null, essais: [] };
    a.bonus = d.bonus = 0;
    G.phase = 'annonce';
    afficher();
    effet('duelCases');
  }
  // Deux IA : le duel se règle tout seul, plus souvent en faveur de la plus forte.
  function arbitrer() {
    const { a, d, t } = G.duel, force = p => BOT_LEVELS[joueur(p).bot.level][1] + t[p] / 200000 + (p === d ? .06 : 0);
    finDuel(Math.random() < force(a) / (force(a) + force(d)) ? a : d);
  }
  function finDuel(gagnant) {
    annuler();
    const { a, d, theme } = G.duel, perdant = gagnant === a ? d : a, g = joueur(gagnant), p = joueur(perdant);
    // Le vainqueur garde le thème qui n'a pas été joué.
    if (gagnant === d) g.theme = p.theme;
    const prises = casesDe(perdant).length;
    G.cases = G.cases.map(x => x === perdant ? gagnant : x);
    p.out = true;
    logEvent({ out: perdant });
    g.serie++; p.serie = 0;
    const dore = g.serie % 3 === 0;
    if (dore) g.bonus = 5;
    G.resultat = { gagnant, perdant, prises, theme, dore };
    G.actif = gagnant;
    G.phase = 'apres';
    if (vivants().length === 1) return victoire(g, `Tout le damier est conquis : ${G.n * G.n} cases.`);
    afficher();
    effet('conquete');
  }

  /* ---------- Le duel ---------- */
  const main = () => joueur(G.duel.tour);
  function nouvelleQuestion() {
    const D = G.duel;
    D.q = tirer(D.theme, null, { court: true, libre: G.cfg.reponse !== 'choix' });
    D.essais = []; D.revele = false; D.ok = false;
    duel();
  }
  function passerLaMain() {
    const D = G.duel;
    D.tour = D.tour === D.a ? D.d : D.a;
    nouvelleQuestion();
  }
  function trouve(dit) {
    const D = G.duel;
    if (D.revele) return;
    D.revele = D.ok = true;
    logAnswer(main(), D.q, true);
    flash('ok');
    if (!main().bot) learn(D.q.level, true);
    duel(dit);
    plusTard(700, passerLaMain);
  }
  function passe() {
    const D = G.duel;
    if (D.revele) return;
    D.revele = true;
    D.t[D.tour] -= PENALITE;
    logAnswer(main(), D.q, false);
    flash('ko');
    duel();
    if (D.t[D.tour] <= 0) return finDuel(D.tour === D.a ? D.d : D.a);
    plusTard(1200, () => nouvelleQuestion());
  }
  function rate(i) {
    const D = G.duel;
    D.essais.push(i);
    D.t[D.tour] -= PENALITE;
    flash('ko');
    if (D.t[D.tour] <= 0) return finDuel(D.tour === D.a ? D.d : D.a);
    duel();
  }

  function duel(dit) {
    const D = G.duel, q = D.q, p = main(), mode = G.cfg.reponse;
    const cote = nom => `<div class="camp ${D.tour === nom ? 'on' : ''}">${avatar(joueur(nom))}<b>${esc(nom)}</b>${horloge(D.t[nom], D.total, 'mini')}</div>`;
    const zone = p.bot ? `<p class="think">${esc(p.name)} cherche<i></i><i></i><i></i></p>`
      : mode === 'voix' ? `<div class="row"><button class="ok" id="vrai">✓ Trouvé<kbd>Espace</kbd></button></div>`
      : zoneReponse(q, mode);
    vue('j-duel', `${auTour(p)}<div class="faceoff">${cote(D.a)}<span class="vs">${pictoTheme(D.theme)}<small>${esc(D.theme)}</small></span>${cote(D.d)}</div>
      <section class="panel carte-q">${enonce(q)}
        ${D.revele ? `<p class="answer ${D.ok ? '' : 'rate'}"><small>${D.ok ? 'Trouvé' : 'Passé · −3 s'}</small>${esc(q.good)}</p>` : zone}
      </section>
      <div class="row dock-jeu">${G.paused ? '<button class="cta" data-a="pause">▶ Reprendre</button>' : `${p.bot || D.revele ? '' : '<button data-a="passer">Passer (−3 s)<kbd>P</kbd></button>'}<button class="small" data-a="pause" aria-label="Pause">❚❚</button>`}</div>`,
      { passer: passe, pause: () => { G.paused = !G.paused; duel(); if (!G.paused && !D.revele && p.bot) jouerIA(); } },
      { p: 'jpasser', ...(p.bot || D.revele ? {} : mode === 'voix' ? { ' ': 'vrai' } : touchesReponse(q, mode)) });
    const bp = app.querySelector('[data-a=passer]');
    if (bp) bp.id = 'jpasser';
    if (!D.revele && !p.bot && !G.paused) {
      if (mode === 'voix') $('vrai').onclick = () => trouve(q.good);
      else if (mode === 'choix') q.choices.forEach((c, i) => {
        const b = $('r' + i);
        if (D.essais.includes(i)) { b.disabled = true; b.classList.add('bad'); }
        b.onclick = () => c === q.good ? trouve(c) : rate(i);
      });
      else {
        $('saisie').onsubmit = e => {
          e.preventDefault();
          const v = $('frappe').value;
          if (reponseJuste(v, q)) return trouve(v);
          $('frappe').value = ''; $('saisie').classList.remove('non'); void $('saisie').offsetWidth; $('saisie').classList.add('non');
        };
        setTimeout(() => $('frappe')?.focus(), 30);
      }
    }
    if (D.revele && mode === 'choix') corriger(q, dit);
    if (G.paused) app.querySelector('.carte-q').classList.add('masque');
    chrono(dt => {
      if (D.revele) return;
      D.t[D.tour] -= dt;
      majHorloge(app.querySelector('.camp.on .clock'), D.t[D.tour], D.total);
      const s = Math.ceil(D.t[D.tour] / 1000);
      if (s !== D.sec) { D.sec = s; enregistrerJeu(); }
      if (D.t[D.tour] <= 0) finDuel(D.tour === D.a ? D.d : D.a);
    });
    if (p.bot && !D.revele && !D.attend) jouerIA();
  }
  function jouerIA() {
    const D = G.duel, q = D.q, p = main(), sait = iaSait(p, q, q.img ? .08 : 0);
    D.attend = q.at;
    const delai = q.img ? Math.round(1900 + Math.random() * (sait ? 2400 : 4000)) : reflexion(q, sait, true); // une image se reconnaît vite, pas instantanément
    plusTard(delai, () => { if (G.duel !== D || D.q !== q || D.revele) return; D.attend = 0; sait ? trouve(q.good) : passe(); });
  }

  /* ---------- Écrans ---------- */
  function afficher() {
    annuler();
    const humainsVivants = vivants().some(p => !p.bot);
    if (G.phase === 'sol') {
      const a = joueur(G.actif), cibles = voisins(G.actif);
      vue('j-sol', `<header class="bandeau"><p class="eyebrow">${vivants().length} joueurs en lice</p><h2>${a.bot ? `${esc(a.name)} est désigné${''}` : `${esc(a.name)}, à vous de défier`}</h2>
        <p class="sub">${a.bot ? 'Qui va-t-il affronter ?' : 'Touchez une case voisine : le duel se joue sur son thème.'}</p></header>
        ${sol(!a.bot)}${carte(a)}`, { viser });
      if (a.bot) plusTard(humainsVivants ? 1800 : 700, () => viser(cibles[Math.floor(Math.random() * cibles.length)]));
    } else if (G.phase === 'annonce') {
      const D = G.duel, a = joueur(D.a), d = joueur(D.d), iaSeules = a.bot && d.bot;
      vue('j-annonce', `<section class="panel center"><p class="eyebrow">Duel</p><h2>${esc(a.name)} défie ${esc(d.name)}</h2>
        <div class="theme-duel" style="--c:${couleurTheme(D.theme)}">${pictoTheme(D.theme)}<b>${esc(D.theme)}</b></div>
        ${carte(a, `${Math.round(D.t[D.a] / 1000)} s`)}${carte(d, `${Math.round(D.t[D.d] / 1000)} s`)}
        <p class="sub">${iaSeules ? 'Les deux IA s\'affrontent…' : `${esc(a.name)} commence. Une bonne réponse passe la main, « Passer » coûte 3 secondes.`}</p>
        ${iaSeules ? '' : '<div class="row"><button class="cta" data-a="go">Lancer le duel<kbd>Espace</kbd></button></div>'}</section>`,
        { go: () => { G.phase = 'duel'; G.paused = false; nouvelleQuestion(); } }, { ' ': 'jgo' });
      const b = app.querySelector('[data-a=go]');
      if (b) b.id = 'jgo';
      if (iaSeules) plusTard(humainsVivants ? 2000 : 800, arbitrer);
    } else if (G.phase === 'duel') duel();
    else {
      const r = G.resultat, g = joueur(r.gagnant), humain = !g.bot;
      vue('j-apres', `<section class="panel center"><p class="eyebrow">Duel remporté</p>${avatar(g, 'xl')}<h2>${esc(g.name)} gagne ${r.prises} case${r.prises > 1 ? 's' : ''}</h2>
        <p class="sub">${esc(r.perdant)} quitte le damier.${r.dore ? ' ⭐ Trois victoires d\'affilée : +5 secondes pour son prochain duel.' : ''} Thème conservé : <b>${esc(g.theme)}</b>.</p></section>
        ${sol(false)}
        <div class="row">${humain ? '<button class="cta" data-a="encore">Continuer à défier</button><button data-a="rentrer">Retourner sur le damier</button>' : '<button class="cta" data-a="suite">Continuer</button>'}
        ${!humainsVivants ? '<button data-a="refaire">Nouvelle partie</button>' : ''}</div>`,
        { encore: () => { G.phase = 'sol'; afficher(); }, rentrer: () => { G.dernier = g.name; g.serie = 0; tirage(); },
          suite: () => { if (Math.random() < .45) { G.phase = 'sol'; return afficher(); } G.dernier = g.name; tirage(); }, refaire: () => lancer(ID) });
      if (!humain) auto('[data-a=suite]', humainsVivants ? 3000 : 1500);
    }
  }

  JEUX[ID] = {
    nom: 'Le Grand Damier', reel: 'The Floor', marque: 'Le Grand <b>Damier</b>', couleur: '#38e1a8', maxHumains: 4,
    atouts: ['Un thème par case', 'Duels au chrono', 'Questions en images'],
    accroche: 'Chacun sa case et son thème. Défiez vos voisins, prenez tout le sol.',
    bouton: 'Entrer sur le damier',
    embleme: '<circle cx="16" cy="16" r="15" fill="#08231c"/><g fill="#38e1a8"><rect x="7" y="7" width="8" height="8" rx="2"/><rect x="17" y="17" width="8" height="8" rx="2"/></g><g fill="#e9fff6" opacity=".35"><rect x="17" y="7" width="8" height="8" rx="2"/><rect x="7" y="17" width="8" height="8" rx="2"/></g>',
    scene: () => `<svg class="scene" viewBox="0 0 320 160" aria-hidden="true"><rect width="320" height="160" rx="16" fill="#061a16"/>
      <g transform="translate(160 86) scale(1 .62) rotate(45)">${Array.from({ length: 25 }, (_, i) => { const x = i % 5, y = Math.floor(i / 5), c = ['#38e1a8','#ffb547','#41e2ff','#ff6b81','#b58bff'][(x * 2 + y * 3) % 5];
        return `<rect x="${x * 34 - 85}" y="${y * 34 - 85}" width="31" height="31" rx="5" fill="${c}" opacity="${i === 12 ? 1 : .32}"/>`; }).join('')}</g>
      <path d="M160 18l7 16 17 1-13 11 5 17-16-10-16 10 5-17-13-11 17-1z" fill="#ffe27a"/></svg>`,
    regles: ['🟩 Chaque joueur a une case et un thème. Le damier désigne qui défie.', '⚔️ On défie une case voisine, sur <b>son</b> thème.', '⏱️ 45 secondes chacun : le chrono ne tourne que pour celui qui répond. Juste : la main passe.', '⏭️ « Passer » (ou une mauvaise proposition) coûte 3 secondes.', '🏁 Le vainqueur prend les cases et garde le thème non joué. Trois victoires d\'affilée : +5 secondes.', '👑 Le dernier sur le damier l\'emporte.'],
    defauts: { taille: 4, duree: 45, reponse: 'choix', themes: {} },
    options: [['taille', 'Taille du damier', [[3, '9 cases'], [4, '16 cases'], [5, '25 cases']]], ['duree', 'Temps par joueur', [[20, '20 s'], [30, '30 s'], [45, '45 s']]], ['reponse', 'Répondre', [['choix', '4 choix'], ['clavier', 'Au clavier'], ['voix', 'À voix haute']]]],
    places: o => `${o.taille * o.taille} sur le damier`,
    panneau: (o, noms) => `<h4>Les thèmes des joueurs</h4><div class="monthemes">${noms.map((n, i) => { const t = tous().includes(o.themes[n]) && o.themes[n]; return `<button data-a="theme" data-v="${i}" class="th" style="--c:${t ? couleurTheme(t) : '#93a6c6'}">${t ? pictoTheme(t) : '<span>🎲</span>'}<span><b>${esc(n)}</b><small>${esc(t || 'Au hasard')} · changer</small></span></button>`; }).join('')}</div>`,
    actions: redessiner => ({ theme: i => { const o = optionsDe(ID), nom = prefs.humans[Number(i)];
      choisirTheme(`Le thème de ${esc(nom)}`, t => { o.themes = { ...o.themes, [nom]: t }; keep(); redessiner(); }); } }),
    lancer(noms, o) {
      const total = o.taille * o.taille, libres = shuffle(tous());
      const gens = [...noms.map(name => ({ name })), ...faireIA(total - noms.length, noms)];
      const pris = new Set(noms.map(n => o.themes[n]).filter(Boolean));
      // Une bonne part de thèmes en images, les autres tirés de la banque.
      const images = shuffle(themesImages().filter(t => !pris.has(t))), autres = libres.filter(t => !estImage(t) && !pris.has(t));
      const sac = shuffle([...images.slice(0, Math.ceil(total / 3)), ...autres.slice(0, total)].slice(0, total));
      G.players = shuffle(gens.map(p => ({ ...p, out: false, bonus: 0, serie: 0, theme: (!p.bot && tous().includes(o.themes[p.name]) && o.themes[p.name]) || null })));
      G.players.forEach(p => p.theme ||= sac.pop() || autres.pop() || libres[Math.floor(Math.random() * libres.length)]);
      G.n = o.taille;
      G.cases = shuffle(G.players.map(p => p.name));
      tirage();
    },
    reprendre() { if (G.phase === 'duel') { G.paused = true; G.duel.attend = 0; } afficher(); },
    resume: s => `${s.players.filter(p => !p.out).length} joueurs en lice`
  };
})();
