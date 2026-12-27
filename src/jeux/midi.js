/* ================= Les Douze Carillons : coup d'envoi, coup par coup, coup fatal, coup de maître ================= */
(() => {
  const ID = 'midi', COULEURS = ['vert', 'orange', 'rouge'];
  const enLice = () => G.players.filter(p => !p.out);
  const humainEnLice = () => enLice().some(p => !p.bot);

  /* ---------- Coup par coup : six bonnes propositions et une intruse ---------- */
  // Listes écrites à la main : [consigne, vraies, intruses]. Le reste est tiré de la banque.
  const LISTES = [
    ['Des planètes du système solaire', 'Mercure|Vénus|Mars|Jupiter|Saturne|Uranus|Neptune', 'Pluton|Titan|Europe|Sirius'],
    ['Des capitales d\'Europe', 'Oslo|Lisbonne|Vienne|Riga|Dublin|Sofia|Athènes|Varsovie', 'Zurich|Milan|Porto|Munich'],
    ['Des instruments à cordes', 'Violon|Harpe|Contrebasse|Banjo|Mandoline|Violoncelle|Ukulélé', 'Hautbois|Basson|Xylophone|Tuba'],
    ['Des fromages français', 'Reblochon|Roquefort|Comté|Maroilles|Cantal|Époisses|Munster|Beaufort', 'Gouda|Cheddar|Feta|Gorgonzola'],
    ['Des mammifères', 'Dauphin|Chauve-souris|Baleine|Ornithorynque|Hérisson|Phoque|Kangourou', 'Manchot|Requin|Salamandre|Thon'],
    ['Des départements bretons ou normands', 'Finistère|Morbihan|Calvados|Manche|Orne|Eure|Côtes-d\'Armor', 'Vendée|Mayenne|Sarthe|Somme'],
    ['Des sept merveilles du monde antique', 'Le phare d\'Alexandrie|Le colosse de Rhodes|Les jardins suspendus de Babylone|La pyramide de Khéops|Le mausolée d\'Halicarnasse|Le temple d\'Artémis à Éphèse|La statue de Zeus à Olympie', 'Le Colisée|Le Parthénon|La Grande Muraille|Stonehenge'],
    ['Des fleuves qui coulent en France', 'La Loire|La Garonne|Le Rhône|La Seine|La Dordogne|La Meuse|La Charente', 'Le Danube|Le Pô|L\'Èbre|La Tamise'],
    ['Des signes du zodiaque', 'Bélier|Taureau|Gémeaux|Balance|Sagittaire|Verseau|Lion', 'Dragon|Aigle|Dauphin|Cheval'],
    ['Des pièces du jeu d\'échecs', 'Le roi|La dame|La tour|Le fou|Le cavalier|Le pion', 'Le valet|Le chevalier servant|Le prince|L\'évêque noir'],
    ['Des os du corps humain', 'Fémur|Tibia|Humérus|Radius|Clavicule|Péroné|Sternum', 'Biceps|Tendon d\'Achille|Ménisque|Diaphragme'],
    ['Des pays traversés par l\'équateur', 'Brésil|Équateur|Colombie|Kenya|Gabon|Indonésie|Ouganda', 'Inde|Mexique|Égypte|Thaïlande'],
    ['Des cépages', 'Merlot|Syrah|Chardonnay|Gamay|Sauvignon|Grenache|Riesling', 'Muscadier|Sancerre|Chablis|Médoc'],
    ['Des langues officielles de l\'ONU', 'Anglais|Français|Espagnol|Arabe|Chinois|Russe', 'Allemand|Portugais|Japonais|Italien'],
    ['Des rois de France', 'Hugues Capet|Philippe Auguste|Louis IX|François Iᵉʳ|Henri IV|Louis XVI|Charles X', 'Napoléon III|Pépin d\'Aquitaine|Richard Cœur de Lion|Charles Quint'],
    ['Des peintres impressionnistes', 'Claude Monet|Auguste Renoir|Camille Pissarro|Alfred Sisley|Berthe Morisot|Edgar Degas', 'Pablo Picasso|Salvador Dalí|Rembrandt|Eugène Delacroix'],
    ['Des épices', 'Cannelle|Curcuma|Safran|Muscade|Cardamome|Girofle|Paprika', 'Ciboulette|Cerfeuil|Oseille|Persil'],
    ['Des îles de la Méditerranée', 'Corse|Sardaigne|Sicile|Crète|Chypre|Majorque|Malte', 'Madère|Islande|Ré|Jersey'],
    ['Des unités de mesure du Système international', 'Mètre|Kilogramme|Seconde|Ampère|Kelvin|Mole|Candela', 'Litre|Calorie|Cheval-vapeur|Degré Fahrenheit'],
    ['Des nains de Blanche-Neige (version Disney)', 'Prof|Grincheux|Joyeux|Dormeur|Timide|Atchoum|Simplet', 'Rêveur|Bougon|Gourmand|Farceur']
  ].map(([titre, vraies, fausses]) => ({ titre, vraies: vraies.split('|'), fausses: fausses.split('|') }));
  const MODELES = [
    [/^Dans quel pays (?:se trouve|se situe) (?:la ville (?:de |d'))?(.+?) \?$/i, r => `Ces lieux se trouvent dans ce pays : ${r}`],
    [/^Qui a écrit (« .+ ») \?$/, r => `Des œuvres de ${r}`],
    [/^Qui a réalisé (?:le film )?(« .+ ») \?$/, r => `Des films réalisés par ${r}`],
    [/^Qui a composé (« .+ ») \?$/, r => `Des œuvres composées par ${r}`],
    [/^Qui a peint (« .+ ») \?$/, r => `Des tableaux de ${r}`]
  ];
  let banque = null;
  function listesBanque() {
    if (banque) return banque;
    const parModele = MODELES.map(() => new Map());
    for (const q of BANK.qs) MODELES.forEach(([re], k) => {
      const m = q[2].match(re);
      if (!m || m[1].length > 46 || m[1].includes('ce site')) return;
      if (!parModele[k].has(q[3])) parModele[k].set(q[3], new Set());
      parModele[k].get(q[3]).add(m[1].replace(/^« (.+) »$/, '$1').replace(/^./, c => c.toUpperCase()));
    });
    return banque = parModele.flatMap((groupes, k) => [...groupes].filter(([, s]) => s.size >= 6).map(([rep, s]) => ({
      titre: MODELES[k][1](rep), vraies: [...s],
      fausses: [...groupes].filter(([r, x]) => r !== rep && !r.includes(rep) && !rep.includes(r)).flatMap(([, x]) => [...x]).filter(x => !s.has(x)) })));
  }
  function nouvelleListe() {
    const vues = G.listes ||= [];
    // Une fois sur deux une liste écrite, sinon une liste tirée de la banque.
    let source = Math.random() < .5 ? LISTES : listesBanque();
    if (!source.length) source = LISTES;
    let libres = source.filter(l => !vues.includes(l.titre));
    if (!libres.length) libres = source;
    const l = libres[Math.floor(Math.random() * libres.length)];
    vues.push(l.titre);
    const intruse = l.fausses[Math.floor(Math.random() * l.fausses.length)];
    G.liste = { titre: l.titre, intruse, choix: shuffle([...shuffle([...l.vraies]).slice(0, 6), intruse]), pris: [] };
  }

  /* ---------- Plateau ---------- */
  const candidats = actif => `<div class="midi-joueurs">${G.players.map(p => `<div class="mj ${p.out ? 'out' : COULEURS[p.etat]} ${actif === p.name ? 'on' : ''}">${avatar(p)}<span>${esc(p.name)}${p.name === G.maitre ? ' 👑' : ''}</span><b>${sum(p.cagnotte)}</b></div>`).join('')}</div>`;
  const MANCHES = { envoi: 'Le coup d\'envoi', coup: 'Le coup par coup', duel: 'Le duel', fatal: 'Le coup fatal', maitre: 'Le coup de maître' };
  const titre = t => `<p class="eyebrow">${t}</p>`;

  function annonce(t, h, texte, suite) { G.phase = 'annonce'; G.annonce = { t, h, texte, suite }; afficher(); effet(suite === 'envoi' ? 'cloches' : suite === 'maitre' || suite === 'fin' ? 'cloches' : 'chute'); }
  const suivantEnLice = nom => { const n = G.players.length; let i = G.players.findIndex(p => p.name === nom);
    do i = (i + 1) % n; while (G.players[i].out); return G.players[i].name; };

  /* ---------- Coup d'envoi ---------- */
  const AUTRE = 'L\'autre réponse';
  // Des réponses montrées et « l'autre » : la bonne est parfois celle qu'on ne voit pas.
  function masquer(q, montrees) {
    const tirees = shuffle([q.good, ...shuffle(q.choices.filter(c => c !== q.good)).slice(0, montrees)]);
    const cachee = tirees.pop();
    return { ...q, choices: [...shuffle(tirees), AUTRE], good: cachee === q.good ? AUTRE : q.good, vraie: q.good };
  }
  function questionEnvoi() {
    G.q = masquer(tirer(null, Math.random() < .6 ? 0 : 1, { court: true }), 1);
    G.dit = null; G.phase = 'envoi';
    afficher();
  }
  function reponseEnvoi(juste, dit) {
    if (G.dit !== null) return;
    const p = joueur(G.tour);
    G.dit = dit;
    logAnswer(p, G.q, juste);
    if (!p.bot) learn(G.q.level, juste);
    flash(juste ? 'ok' : 'ko');
    if (!juste) p.etat++;
    afficher();
    plusTard(juste ? 1500 : 2500, () => {
      if (p.etat >= 2) return ouvrirDuel(p.name);
      G.tour = suivantEnLice(p.name);
      questionEnvoi();
    });
  }

  /* ---------- Coup par coup ---------- */
  function choisirProposition(c) {
    const L = G.liste, p = joueur(G.tour);
    if (L.fini || L.pris.includes(c)) return;
    L.pris.push(c);
    const juste = c !== L.intruse;
    logAnswer(p, { at: Date.now(), cat: 'Coup par coup', level: LEVELS[1], text: L.titre, good: 'Intruse : ' + L.intruse }, juste);
    flash(juste ? 'ok' : 'ko');
    if (!juste) { p.etat++; L.fini = true; }
    else if (L.pris.length === 6) L.fini = true;
    L.attente = true;
    afficher();
    plusTard(juste && !L.fini ? 900 : 2600, () => {
      L.attente = false;
      if (p.etat >= 2) return ouvrirDuel(p.name);
      G.tour = suivantEnLice(p.name);
      if (L.fini) nouvelleListe();
      afficher();
    });
  }

  /* ---------- Duel ---------- */
  function ouvrirDuel(rouge) {
    const themes = G.themeReste ? [G.themeReste] : themesTires(2);
    G.duel = { rouge, adversaire: null, themes, theme: null, retour: G.manche };
    G.phase = 'duel'; G.dit = null;
    afficher();
    effet('duelCases');
  }
  function designer(nom) { G.duel.adversaire = nom; afficher(); }
  function themeDuel(t) {
    G.duel.theme = t;
    G.themeReste = G.duel.themes.find(x => x !== t) || null;
    G.q = tirer(t, Math.random() < .5 ? 0 : 1, { court: true });
    afficher();
  }
  function reponseDuel(juste, dit) {
    if (G.dit !== null) return;
    const D = G.duel, a = joueur(D.adversaire), r = joueur(D.rouge);
    G.dit = dit;
    logAnswer(a, G.q, juste);
    if (!a.bot) learn(G.q.level, juste);
    flash(juste ? 'ok' : 'ko');
    D.gagnant = (juste ? a : r).name; D.perdant = (juste ? r : a).name;
    afficher();
    plusTard(2800, reglerDuel);
  }
  const MISE = 3000;
  function payer(perdant, gagnant) { perdant.cagnotte -= MISE; gagnant.cagnotte += MISE; logEvent({ p: gagnant.name, bank: MISE }); }
  // Personne ne sort : le perdant verse 3 000 € et tout le monde repasse au vert.
  function reglerDuel() {
    const D = G.duel, gagnant = joueur(D.gagnant), perdant = joueur(D.perdant), premier = D.retour === 'envoi';
    payer(perdant, gagnant);
    G.players.forEach(p => p.etat = 0);
    G.tour = perdant.name;
    annonce('Fin du duel', `${gagnant.name} remporte le duel`, `${perdant.name} lui donne ${money(MISE)}. ${premier ? 'Tout le monde repasse au vert. Place au coup par coup : sept propositions, une seule est fausse.' : 'Place au coup fatal : deux face-à-face.'}`, premier ? 'coup' : 'fatal');
  }

  /* ---------- Coup fatal : deux face-à-face ---------- */
  const hasard = liste => liste[Math.floor(Math.random() * liste.length)];
  const extreme = (liste, sens) => { const v = Math[sens](...liste.map(p => p.cagnotte)); const ex = liste.filter(p => p.cagnotte === v); return ex.find(p => p.name === G.maitre) || hasard(ex); };
  // Le moins riche choisit son adversaire ; les deux autres s'affrontent ensuite.
  function ouvrirFatal() {
    G.manche = 'fatal'; G.face = 1; G.duo = [extreme(G.players, 'min').name];
    G.phase = 'choix';
    afficher();
  }
  function lancerFace(noms) {
    G.duo = noms;
    const duo = noms.map(joueur);
    duo.forEach(p => p.temps = G.cfg.fatal * 1000);
    G.tour = extreme(duo, 'max').name; G.paused = false;
    questionFatale();
  }
  const modeFatal = () => G.cfg.fatalRep || 'clavier';
  function questionFatale() {
    G.q = tirer(null, Math.random() < .5 ? 0 : 1, { court: true, libre: modeFatal() !== 'choix' });
    G.dit = null; G.phase = 'fatal';
    afficher();
  }
  function reponseFatale(juste, dit) {
    if (G.dit !== null) return;
    const p = joueur(G.tour);
    G.dit = dit;
    logAnswer(p, G.q, juste);
    if (!p.bot) learn(G.q.level, juste);
    flash(juste ? 'ok' : 'ko');
    afficher();
    plusTard(juste ? 700 : 1400, () => { if (juste) G.tour = G.duo.find(n => n !== p.name); questionFatale(); });
  }
  function finFatale(perdant) {
    annuler();
    const gagnant = joueur(G.duo.find(n => n !== perdant.name));
    payer(perdant, gagnant);
    const h = `${gagnant.name} remporte le face-à-face`, texte = `${perdant.name} lui donne ${money(MISE)}.`;
    if (G.face === 1) annonce('Temps écoulé', h, `${texte} Aux deux autres de s'affronter.`, 'fatal2');
    else annonce('Temps écoulé', h, `${texte} Place à la finale : le coup de maître, pour tous.`, 'maitre');
  }

  /* ---------- Coup de maître et étoile mystérieuse : tout le monde joue ---------- */
  const SOURCES_ETOILE = ['Animaux', 'Objets du quotidien', 'Transports', 'Fruits et légumes', 'Sports et jeux'];
  const imageEtoile = () => IMAGE_THEMES[G.coup.etoile.theme][G.coup.etoile.i];
  const grilleEtoile = () => { const e = G.coup.etoile;
    return `<div class="etoile"><div class="image">${imageEtoile()[0]}</div><div class="masques">${Array.from({ length: 25 }, (_, k) => `<i class="${e.vues.includes(k) ? 'vu' : ''}"></i>`).join('')}</div></div>`; };
  const peutProposer = () => G.players.filter(p => !p.bot && !G.coup.exclus.includes(p.name));
  const boutonsEtoile = () => peutProposer().map(p => `<button data-a="trouver" data-v="${esc(p.name)}">⭐ ${esc(p.name)} a trouvé l'étoile</button>`).join('');
  function ouvrirMaitre() {
    G.manche = 'maitre';
    const theme = hasard(SOURCES_ETOILE);
    G.coup = { n: 0, fini: false, propose: null, saisie: null, trouve: null, exclus: [], etoile: { theme, i: Math.floor(Math.random() * IMAGE_THEMES[theme].length), vues: [] } };
    G.tour = extreme(G.players, 'min').name;
    questionMaitre();
  }
  function questionMaitre() {
    G.q = masquer(tirer(null, Math.min(2, Math.floor(G.coup.n / 2)), {}), 2);
    G.dit = null; G.phase = 'maitre';
    afficher();
  }
  function reponseMaitre(juste, dit) {
    if (G.dit !== null) return;
    const p = joueur(G.tour), e = G.coup.etoile;
    G.dit = dit;
    logAnswer(p, G.q, juste);
    if (!p.bot) learn(G.q.level, juste);
    flash(juste ? 'ok' : 'ko');
    // Bonne réponse : un grand volet et 3 000 €. Sinon un petit volet seulement.
    e.vues.push(...shuffle(Array.from({ length: 25 }, (_, k) => k).filter(k => !e.vues.includes(k))).slice(0, juste ? 4 : 2));
    if (juste) p.cagnotte += MISE;
    afficher();
    plusTard(juste ? 1800 : 2800, suiteMaitre);
  }
  function suiteMaitre() {
    // Plus l'image est découverte, plus un candidat IA a de chances de la reconnaître.
    const vues = G.coup.etoile.vues.length;
    const malin = shuffle(G.players.filter(p => p.bot && !G.coup.exclus.includes(p.name))).find(p => Math.random() < Math.max(0, vues - 8) * .008 * (1 + p.bot.level));
    if (malin) return proposer(malin.name, imageEtoile()[1].split('|')[0]);
    if (++G.coup.n < 5) { G.tour = suivantEnLice(G.tour); return questionMaitre(); }
    G.coup.fini = true;
    afficher();
  }
  function proposer(nom, v) {
    const noms = imageEtoile()[1].split('|');
    const juste = reponseJuste(v, { good: noms[0], alt: noms });
    G.coup.propose = { nom, v, juste, image: noms[0] };
    G.coup.saisie = null;
    if (juste) { joueur(nom).cagnotte += 10000; G.coup.trouve = nom; G.coup.fini = true; G.coup.etoile.vues = Array.from({ length: 25 }, (_, k) => k); }
    else G.coup.exclus.push(nom);
    flash(juste ? 'ok' : 'ko');
    afficher();
    if (juste) effet('winChain');
  }
  function terminer() {
    const top = extreme(G.players, 'max').cagnotte, tete = G.players.filter(x => x.cagnotte === top);
    // À égalité, le Maître sortant garde son titre.
    const p = tete.find(x => x.name === G.maitre) || tete[0];
    G.classement = [...G.players].sort((a, b) => b.cagnotte - a.cagnotte).map(x => x.name);
    G.victoires = p.name === G.maitre ? (prefs.midiMaitre?.victoires || 0) + 1 : 1;
    G.maitre = p.name;
    prefs.midiMaitre = { name: p.name, bot: p.bot || null, cagnotte: p.cagnotte, victoires: G.victoires };
    keep();
    victoire(p, `Maître de midi (${G.victoires} victoire${G.victoires > 1 ? 's' : ''}) avec ${money(p.cagnotte)}.`, null, tete.length > 1 ? tete.map(x => x.name) : undefined);
  }

  /* ---------- Affichage ---------- */
  function afficher() {
    annuler();
    const ph = G.phase;
    if (ph === 'annonce') {
      const a = G.annonce;
      vue('j-annonce', `${candidats(null)}<section class="panel center">${titre(esc(a.t))}<h2>${esc(a.h)}</h2><p class="sub">${esc(a.texte)}</p><div class="row"><button class="cta" data-a="go" id="jgo">Continuer<kbd>Espace</kbd></button></div></section>`,
        { go: () => { if (a.suite === 'envoi') questionEnvoi(); else if (a.suite === 'coup') { G.manche = 'coup'; nouvelleListe(); G.phase = 'coup'; afficher(); } else if (a.suite === 'fatal') ouvrirFatal(); else if (a.suite === 'fatal2') { G.face = 2; lancerFace(G.players.filter(p => !G.duo.includes(p.name)).map(p => p.name)); } else ouvrirMaitre(); } }, { ' ': 'jgo' });
      if (!humainEnLice()) auto('[data-a=go]', 3000);
    } else if (ph === 'choix') {
      const p = joueur(G.duo[0]), cibles = G.players.filter(x => x !== p);
      vue('j-choix', `${candidats(p.name)}<section class="panel center">${titre(MANCHES.fatal)}<h2>${esc(p.name)}, qui affrontez-vous ?</h2><p class="sub">Vous avez la plus petite cagnotte : à vous de choisir. Le perdant donnera ${money(MISE)}.</p>
        <div class="pick">${cibles.map(x => `<button data-a="cible" data-v="${esc(x.name)}" ${p.bot ? 'disabled' : ''}>${avatar(x)}<b>${esc(x.name)}</b></button>`).join('')}</div></section>`, { cible: n => lancerFace([p.name, n]) });
      if (p.bot) plusTard(2000, () => lancerFace([p.name, hasard(cibles).name]));
    } else if (ph === 'maitre' && G.coup.saisie) {
      vue('j-maitre', `${candidats(G.coup.saisie)}${grilleEtoile()}<section class="panel center">${titre('L\'étoile mystérieuse')}<h2>${esc(G.coup.saisie)}, qu'est-ce que c'est ?</h2><p class="sub">Un seul essai. Une erreur, et vous ne pourrez plus proposer. (${esc(G.coup.etoile.theme)})</p>
        <form class="saisie" id="saisie"><input type="text" id="frappe" maxlength="40" placeholder="Votre proposition" aria-label="Votre proposition"><button class="cta">Proposer</button></form><div class="row"><button data-a="retour">Retour</button></div></section>`,
        { retour: () => { G.coup.saisie = null; afficher(); } });
      $('saisie').onsubmit = ev => { ev.preventDefault(); const v = $('frappe').value.trim(); if (v) proposer(G.coup.saisie, v); };
    } else if (ph === 'envoi' || ph === 'fatal' || ph === 'maitre' && !G.coup.fini) {
      const p = joueur(G.tour), q = G.q, attend = G.dit === null;
      const done = ph === 'envoi' ? reponseEnvoi : ph === 'fatal' ? reponseFatale : reponseMaitre;
      const mode = ph === 'fatal' ? modeFatal() : 'choix';
      const chronos = ph === 'fatal' ? `<div class="faceoff">${G.duo.map(joueur).map(x => `<div class="camp ${x.name === p.name ? 'on' : ''}">${avatar(x)}<b>${esc(x.name)}</b>${horloge(x.temps, G.cfg.fatal * 1000, 'mini')}</div>`).join('<span class="vs">VS</span>')}</div>` : candidats(p.name);
      vue('j-' + ph, `${chronos}${ph === 'maitre' ? grilleEtoile() : ''}
        <section class="panel carte-q"><header class="qhead"><span>${MANCHES[ph]}${ph === 'maitre' ? ` · ${G.coup.n + 1}/5` : ''}</span><small>${esc(q.cat)}</small></header>
        ${auTour(p)}${enonce(q)}${p.bot && attend ? (mode === 'choix' ? `<div class="choices n${q.choices.length}">${q.choices.map((c, i) => `<button disabled><b>${i + 1}</b>${esc(c)}</button>`).join('')}</div>` : `<p class="think">${esc(p.name)} cherche<i></i><i></i><i></i></p>`) : !attend && mode !== 'choix' ? `<p class="answer ${reponseJuste(G.dit, q) ? '' : 'rate'}"><small>${reponseJuste(G.dit, q) ? 'Exact' : 'La réponse'}</small>${esc(q.good)}</p>` : zoneReponse(q, mode)}</section>
        ${ph === 'fatal' ? `<div class="row dock-jeu">${mode === 'clavier' && attend && !p.bot && !G.paused ? '<button data-a="passer">Passer</button>' : ''}${G.paused ? '<button class="cta" data-a="pause">▶ Reprendre</button>' : '<button class="small" data-a="pause" aria-label="Pause">❚❚</button>'}</div>` : ''}`,
        { pause: () => { G.paused = !G.paused; afficher(); }, passer: () => reponseFatale(false, ''), trouver: n => { G.coup.saisie = n; afficher(); } }, !p.bot && attend ? touchesReponse(q, mode) : {});
      if (ph === 'maitre' && attend && peutProposer().length) app.querySelector('.jeu-scene').insertAdjacentHTML('beforeend', `<div class="row dock-jeu">${boutonsEtoile()}</div>`);
      if (!attend) corriger(q, G.dit);
      if (!attend && q.good === AUTRE) app.querySelector('.carte-q').insertAdjacentHTML('beforeend', `<p class="answer"><small>L'autre réponse était</small>${esc(q.vraie)}</p>`);
      if (G.paused) return app.querySelector('.carte-q').classList.add('masque');
      if (ph === 'fatal' && attend) chrono(dt => {
        p.temps -= dt;
        majHorloge(app.querySelector('.camp.on .clock'), p.temps, G.cfg.fatal * 1000);
        const s = Math.ceil(p.temps / 1000);
        if (s !== G.sec) { G.sec = s; enregistrerJeu(); }
        if (p.temps <= 0) finFatale(p);
      });
      if (!attend && G.reprise && ph === 'maitre') { G.reprise = false; return suiteMaitre(); }
      if (attend && !p.bot) brancher(q, mode, done);
      if (attend && p.bot) {
        const sait = iaSait(p, q, q.choices.length === 2 ? .2 : 0);
        plusTard(reflexion(q, sait) * (ph === 'fatal' ? .7 : 1), () => done(sait, sait ? q.good : q.choices.find(c => c !== q.good)));
      }
      // Reprise après correction : on enchaîne.
      if (!attend && G.reprise) { G.reprise = false; const dit = G.dit; G.dit = null; done(reponseJuste(dit, q), dit); }
    } else if (ph === 'maitre') {
      const P = G.coup.propose, encore = !G.coup.trouve && peutProposer().length;
      vue('j-maitre', `${candidats(G.coup.trouve)}${grilleEtoile()}<section class="panel center">${titre('L\'étoile mystérieuse')}<h2>${G.coup.trouve ? `${esc(G.coup.trouve)} a trouvé !` : 'Les cinq questions sont passées'}</h2>
        ${P ? `<p class="answer ${P.juste ? '' : 'rate'}"><small>${P.juste ? 'Trouvée ! +10 000 €' : `${esc(P.nom)} s'est trompé`}</small>${esc(P.juste ? P.image : P.v)}</p>` : ''}
        ${encore ? `<p class="sub">Dernière chance avant de compter les cagnottes.</p><div class="row">${boutonsEtoile()}</div>` : ''}
        <div class="row"><button class="cta" data-a="fin">Compter les cagnottes</button></div></section>`, { fin: terminer, trouver: n => { G.coup.saisie = n; afficher(); } });
    } else if (ph === 'coup') {
      const L = G.liste, p = joueur(G.tour), peut = !p.bot && !L.attente;
      vue('j-coup', `${candidats(p.name)}<section class="panel carte-q"><header class="qhead"><span>${MANCHES.coup}</span><small>Une seule est fausse</small></header>
        ${auTour(p, 'Choisissez une bonne proposition')}<p class="q">${esc(L.titre)}</p>
        <div class="props">${L.choix.map((c, i) => { const pris = L.pris.includes(c); return `<button id="s${i}" data-a="prop" data-v="${i}" class="${pris ? c === L.intruse ? 'bad' : 'good' : L.fini && c === L.intruse ? 'bad' : ''}" ${pris || !peut ? 'disabled' : ''}><b>${i + 1}</b>${esc(c)}</button>`; }).join('')}</div></section>`,
        { prop: i => choisirProposition(L.choix[Number(i)]) }, peut ? Object.fromEntries(L.choix.map((c, i) => [String(i + 1), 's' + i])) : {});
      if (L.attente && G.reprise) { G.reprise = false; L.attente = false; if (p.etat >= 2) return ouvrirDuel(p.name); G.tour = suivantEnLice(p.name); if (L.fini) nouvelleListe(); return afficher(); }
      if (p.bot && !L.attente) plusTard(1800 + Math.random() * 1800, () => {
        const libres = L.choix.filter(c => !L.pris.includes(c)), sures = libres.filter(c => c !== L.intruse);
        choisirProposition(Math.random() < BOT_LEVELS[p.bot.level][1] && sures.length ? sures[Math.floor(Math.random() * sures.length)] : libres[Math.floor(Math.random() * libres.length)]);
      });
    } else duel();
  }
  function duel() {
    const D = G.duel, r = joueur(D.rouge), a = D.adversaire && joueur(D.adversaire);
    if (!a) {
      const cibles = enLice().filter(p => p !== r);
      vue('j-duel', `${candidats(r.name)}<section class="panel center">${titre(MANCHES.duel)}<h2>${esc(r.name)} est au rouge</h2><p class="sub">Qui choisissez-vous d'affronter ?</p>
        <div class="pick">${cibles.map(p => `<button data-a="cible" data-v="${esc(p.name)}" ${r.bot ? 'disabled' : ''}>${avatar(p)}<b>${esc(p.name)}</b></button>`).join('')}</div></section>`, { cible: designer });
      if (r.bot) plusTard(2000, () => designer(cibles[Math.floor(Math.random() * cibles.length)].name));
    } else if (!D.theme) {
      vue('j-duel', `${candidats(a.name)}<section class="panel center">${titre(`${esc(r.name)} défie ${esc(a.name)}`)}<h2>${esc(a.name)}, ${D.themes.length > 1 ? 'choisissez un thème' : 'voici le thème restant'}</h2>
        <div class="themes-grid choix">${D.themes.map(t => tuileTheme(t, `data-a="theme" data-v="${esc(t)}" ${a.bot ? 'disabled' : ''}`)).join('')}</div>
        <p class="sub">Bonne réponse : ${esc(r.name)} vous donne ${money(MISE)}. Erreur : vous lui donnez ${money(MISE)}.</p></section>`, { theme: themeDuel });
      if (a.bot) plusTard(2000, () => themeDuel(D.themes[Math.floor(Math.random() * D.themes.length)]));
    } else {
      const q = G.q, attend = G.dit === null;
      vue('j-duel', `${candidats(a.name)}<section class="panel carte-q"><header class="qhead"><span>${MANCHES.duel}</span><small>${esc(D.theme)}</small></header>
        ${attend ? auTour(a) : `<p class="main-a">${esc(D.gagnant)} remporte ${money(MISE)}</p>`}${enonce(q)}${a.bot && attend ? `<div class="choices n4">${q.choices.map((c, i) => `<button disabled><b>${i + 1}</b>${esc(c)}</button>`).join('')}</div>` : zoneReponse(q, 'choix')}</section>`,
        {}, !a.bot && attend ? touchesReponse(q, 'choix') : {});
      if (!attend) { corriger(q, G.dit); if (G.reprise) { G.reprise = false; reglerDuel(); } return; }
      if (!a.bot) brancher(q, 'choix', reponseDuel);
      else { const sait = iaSait(a, q); plusTard(reflexion(q, sait), () => reponseDuel(sait, sait ? q.good : q.choices.find(c => c !== q.good))); }
    }
  }

  JEUX[ID] = {
    nom: 'Les Douze Carillons', reel: 'Les 12 Coups de midi', marque: 'Les Douze <b>Carillons</b>', couleur: '#ff9f43', maxHumains: 4,
    atouts: ['Le coup d\'envoi', 'Les duels', 'Le coup de maître'],
    accroche: 'Du vert au rouge, des duels, et le trône du Maître de midi.',
    bouton: 'Sonner les douze coups',
    embleme: '<circle cx="16" cy="16" r="15" fill="#2a1406"/><circle cx="16" cy="16" r="9" fill="none" stroke="#ff9f43" stroke-width="2.500"/><path d="M16 10v6l4 3" fill="none" stroke="#ffe0b8" stroke-width="2.500" stroke-linecap="round"/>',
    scene: () => `<svg class="scene" viewBox="0 0 320 160" aria-hidden="true"><rect width="320" height="160" rx="16" fill="#1c0d05"/>
      ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6 - Math.PI / 2; return `<circle cx="${(160 + 62 * Math.cos(a)).toFixed(1)}" cy="${(80 + 62 * Math.sin(a)).toFixed(1)}" r="7" fill="${['#35d68a','#ff9f43','#ff5a67'][i % 3]}"/>`; }).join('')}
      <circle cx="160" cy="80" r="44" fill="#3a1c0a" stroke="#ffb86b" stroke-width="3"/><path d="M160 80V46M160 80h-1V52" stroke="#ffe0b8" stroke-width="5" stroke-linecap="round"/><circle cx="160" cy="80" r="5" fill="#ffd166"/></svg>`,
    regles: ['🟢 Chacun est au vert. Une erreur : orange. Une deuxième : rouge.', '🔔 <b>Coup d\'envoi</b> : une réponse montrée, ou « l\'autre ». <b>Coup par coup</b> : sept propositions, une seule est fausse.', '⚔️ Au rouge, on défie un adversaire. Il choisit un thème : juste, vous lui donnez 3 000 € ; faux, il vous les donne. Personne n\'est éliminé.', '⏱️ <b>Coup fatal</b> : deux face-à-face, un chrono chacun, sans propositions. Le moins riche choisit son adversaire. Le perdant donne 3 000 €.', '👑 <b>Coup de maître</b> : tous jouent, cinq questions, 3 000 € par bonne réponse. Qui reconnaît l\'étoile gagne 10 000 €. Le plus riche est Maître de midi.'],
    defauts: { fatal: 60, fatalRep: 'clavier' },
    options: [['fatal', 'Chrono du coup fatal', [[30, '30 s'], [60, '60 s'], [90, '1 min 30']]], ['fatalRep', 'Répondre au coup fatal', [['clavier', 'Au clavier'], ['voix', 'À voix haute'], ['choix', '4 choix']]]],
    places: () => '4 candidats',
    panneau: () => prefs.midiMaitre ? `<section class="panel large"><h3>Le Maître de midi</h3><p class="sub">${esc(prefs.midiMaitre.name)} : ${prefs.midiMaitre.victoires} victoire${prefs.midiMaitre.victoires > 1 ? 's' : ''}, ${money(prefs.midiMaitre.cagnotte)}. Il commencera la partie et remet son titre en jeu.</p><div class="seg"><button data-a="oublier">Repartir sans Maître</button></div></section>` : '',
    actions: redessiner => ({ oublier: () => { delete prefs.midiMaitre; keep(); redessiner(); } }),
    lancer(noms) {
      const M = prefs.midiMaitre, gens = noms.map(name => ({ name }));
      if (M && !noms.includes(M.name) && M.bot && noms.length < 4) gens.push({ name: M.name, bot: M.bot });
      gens.push(...faireIA(4 - gens.length, gens.map(p => p.name)));
      G.maitre = M && gens.some(p => p.name === M.name) ? M.name : null;
      G.players = shuffle(gens).map(p => ({ ...p, out: false, etat: 0, cagnotte: 10000 }));
      G.manche = 'envoi';
      G.tour = G.maitre || G.players[0].name;
      annonce('Le coup d\'envoi', 'Quatre candidats', 'Chacun part avec 10 000 €. Une réponse montrée, ou « l\'autre ». Deux erreurs et vous êtes au rouge.', 'envoi');
    },
    reprendre() { if (G.phase === 'fatal') G.paused = true; G.reprise = G.dit !== null && G.phase !== 'annonce' || G.phase === 'coup' && G.liste.attente; if (G.phase === 'duel' && G.dit === null) G.reprise = false; afficher(); },
    resume: s => MANCHES[['annonce', 'choix'].includes(s.phase) ? s.manche : s.phase] || MANCHES[s.manche]
  };
})();
