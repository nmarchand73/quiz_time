/* ================= Le Dernier Buzz : neuf points, quatre à la suite, face-à-face ================= */
(() => {
  const ID = 'buzzer', VITESSE = 48; // millisecondes par caractère lu
  const TOUCHES = ['p', 'a', 'q', 'm']; // joueur 1 : P, joueur 2 : A
  // Temps des IA, à l'échelle humaine : lire, se décider, buzzer, puis formuler la réponse.
  const reaction = p => 1300 - p.bot.level * 250 + Math.random() * 1700;
  const formuler = () => (G.cfg.reponse === 'choix' ? 1800 : 2800) + Math.random() * 1800;
  const enLice = () => G.players.filter(p => !p.out);
  const humain = list => list.some(p => !p.bot);

  /* ---------- Énigmes du face-à-face : des questions de la banque qui ont la même réponse ---------- */
  let cache = null;
  function enigmes() {
    if (cache) return cache;
    const groupes = new Map(), reponses = {};
    for (const q of BANK.qs) {
      if (q.length < 7 || BANK.cats[q[0]] === 'Mots croisés') continue;
      const [cat, lv, text, good] = q, g = normer(good);
      (reponses[cat] ||= new Set()).add(good);
      if (g.length < 3 || good.length > 28 || /^\d/.test(good) || /^(oui|non|vrai|faux|aucune?)$/.test(g) || text.length > 130 || !lisibleSansChoix(text) || normer(text).includes(g)) continue;
      const cle = cat + '|' + g;
      if (!groupes.has(cle)) groupes.set(cle, { cat, good, qs: new Map() });
      groupes.get(cle).qs.set(normer(text), [lv, text]);
    }
    return cache = { list: [...groupes.values()].filter(x => x.qs.size >= 4), reponses };
  }
  // Les thèmes assez fournis pour tenir une finale entière.
  const themesFinale = () => { const n = {};
    enigmes().list.forEach(x => n[x.cat] = (n[x.cat] || 0) + 1);
    const tous = Object.keys(n).filter(c => n[c] >= 12).sort((a, b) => n[b] - n[a]).map(c => BANK.cats[c]), choisis = tous.filter(c => selection().includes(c));
    // Les énigmes à indices n'existent que pour quelques thèmes : hors sélection, on les propose tous.
    return choisis.length ? choisis : tous; };
  function tirerEnigme() {
    const { reponses } = enigmes(), vues = G.vues ||= [];
    const list = enigmes().list.filter(x => !G.face.theme || BANK.cats[x.cat] === G.face.theme);
    let e;
    do e = list[Math.floor(Math.random() * list.length)]; while (vues.includes(e.good) && list.some(x => !vues.includes(x.good)));
    vues.push(e.good);
    // Du plus pointu au plus facile.
    const indices = shuffle([...e.qs.values()]).slice(0, 4).sort((a, b) => b[0] - a[0]);
    const autres = shuffle([...reponses[e.cat]].filter(x => x !== e.good && !/^\d/.test(x) && x.length <= 28)).slice(0, 3);
    return { at: Date.now(), cat: BANK.cats[e.cat], level: LEVELS[1], text: indices.map(i => i[1]).join(' · '), indices: indices.map(i => i[1]), good: e.good, choices: shuffle([e.good, ...autres]) };
  }

  /* ---------- Annonces ---------- */
  function annonce(eyebrow, titre, texte, suite, corps = '') {
    G.phase = 'annonce';
    G.annonce = { eyebrow, titre, texte, suite, corps };
    afficher();
    effet('manche');
  }
  const pupitres = (actif, champ = 'pts', sur) => `<div class="pupitres">${G.players.map(p => `<div class="pupitre ${p.out ? 'out' : ''} ${p.qualifie ? 'ok' : ''} ${actif === p.name ? 'on' : ''}">${avatar(p)}<span>${esc(p.name)}</span><b>${p[champ] ?? 0}${sur ? `<small>/${sur}</small>` : ''}</b></div>`).join('')}</div>`;

  /* ---------- Manche 1 (et départage) : au buzzer ---------- */
  function ouvrirBuzz(type, noms, cible, places) {
    G.m = { type, noms, cible, places, n: 0, pris: [] };
    G.players.forEach(p => { if (noms.includes(p.name)) { p.pts = 0; p.qualifie = false; } });
    G.phase = 'buzz';
    questionSuivante();
  }
  const candidats = () => G.m.noms.map(joueur).filter(p => !p.qualifie);
  function valeur() {
    if (G.m.type !== 'neuf') return 1;
    const q = G.m.pris.length, n = G.m.n;
    return q === 0 ? 1 + n % 3 : q === 1 ? 2 + n % 2 : 3;
  }
  function questionSuivante() {
    const val = valeur();
    G.m.n++;
    G.q = tirer(null, G.m.type === 'neuf' ? val - 1 : 1, { court: true, libre: G.cfg.reponse !== 'choix' });
    Object.assign(G, { val, exclus: [], lu: 0, etat: 'lecture', qui: null, dit: '' });
    plans();
    buzz();
  }
  // Ce que chaque IA compte faire sur cette question.
  function plans() {
    const duree = G.q.text.length * VITESSE;
    G.plan = {};
    candidats().filter(p => p.bot).forEach(p => {
      const sait = iaSait(p, G.q, -.08);
      if (!sait && Math.random() >= .08) return;
      // Il faut avoir lu l'essentiel : d'autant plus que la question est dure et l'IA modeste.
      const lu = sait ? .72 + Math.random() * .35 + LEVELS.indexOf(G.q.level) * .08 - p.bot.level * .06 : 1 + Math.random() * .3;
      G.plan[p.name] = { sait, t: Math.round(Math.min(duree + 5500, duree * lu + reaction(p))) };
    });
  }
  const libres = () => candidats().filter(p => !G.exclus.includes(p.name));
  function prendre(nom) {
    if (G.etat !== 'lecture' || G.paused || G.exclus.includes(nom)) return;
    G.etat = 'reponse'; G.qui = nom; G.reste = 12000;
    G.q.at = Date.now() - G.lu;
    flash('bank');
    buzz();
    effet('onde');
    const p = joueur(nom);
    if (p.bot) plusTard(formuler(), () => { const sait = G.plan[nom]?.sait; repondu(sait, sait ? G.q.good : G.q.choices.find(c => c !== G.q.good)); });
  }
  function repondu(juste, dit) {
    if (G.etat !== 'reponse') return;
    const p = joueur(G.qui), q = G.q;
    logAnswer(p, q, juste);
    q.s = undefined;
    if (!p.bot) learn(q.level, juste);
    flash(juste ? 'ok' : 'ko');
    if (!juste) {
      G.exclus.push(p.name); G.dit = dit; G.etat = 'lecture'; G.qui = null;
      G.note = `${p.name} : raté.`;
      if (!libres().length) return reveler(`Personne n'a trouvé.`);
      return buzz();
    }
    p.pts += G.val;
    if (p.pts >= G.m.cible) { p.qualifie = true; G.m.pris.push(p.name); }
    reveler(`${p.name} marque ${G.val} point${G.val > 1 ? 's' : ''}${p.qualifie ? ' et se qualifie !' : '.'}`);
  }
  function reveler(note) {
    G.etat = 'revele'; G.note = note;
    buzz();
    plusTard(2600, () => {
      if (G.m.pris.length < G.m.places) return questionSuivante();
      if (G.m.type === 'neuf') {
        enLice().forEach(p => { if (!p.qualifie) p.out = true; else p.rang = G.m.pris.indexOf(p.name); });
        const perdant = G.players.find(p => !p.qualifie);
        return annonce('Manche 2 · Quatre à la suite', `${perdant.name} s'arrête là`, 'Chacun son thème et 40 secondes : enchaînez jusqu\'à quatre bonnes réponses. Les deux meilleures séries passent.', 'quatre');
      }
      departageFini(G.m.pris);
    });
  }
  function buzz() {
    annuler();
    const q = G.q, texte = G.etat === 'lecture' ? q.text.slice(0, Math.ceil(G.lu / VITESSE)) : q.text;
    const qui = G.qui && joueur(G.qui), mode = G.cfg.reponse, buzzeurs = libres().filter(p => !p.bot);
    const zone = G.etat === 'revele' ? `<p class="answer"><small>Réponse</small>${esc(q.good)}</p>`
      : G.etat === 'reponse' ? (qui.bot ? `<p class="think">${esc(qui.name)} répond<i></i><i></i><i></i></p>` : `<p class="main-a">${esc(qui.name)}, à vous !</p>${zoneReponse(q, mode)}`)
      : `<div class="buzzers">${buzzeurs.map(p => `<button class="buzz" data-a="buzz" data-v="${esc(p.name)}" id="bz${G.players.indexOf(p)}">🔔 ${buzzeurs.length > 1 || humans().length > 1 ? esc(p.name) : 'Buzz !'}<kbd>${humans().length > 1 ? TOUCHES[humans().indexOf(p)].toUpperCase() : 'Espace'}</kbd></button>`).join('')}</div>`;
    const touches = G.etat === 'lecture' ? Object.fromEntries(buzzeurs.map(p => [humans().length > 1 ? TOUCHES[humans().indexOf(p)] : ' ', 'bz' + G.players.indexOf(p)]))
      : G.etat === 'reponse' && !qui.bot ? touchesReponse(q, mode) : {};
    vue('j-buzz', `${pupitres(G.qui, 'pts', G.m.cible)}${G.qui ? auTour(joueur(G.qui)) : ''}
      <section class="panel carte-q"><header class="qhead"><span>${G.m.type === 'neuf' ? `Pour ${G.val} point${G.val > 1 ? 's' : ''}` : 'Départage'}</span><small>${esc(q.cat)}</small></header>
      <p class="q lecture"><span id="lu">${esc(texte)}</span><span class="cache">${esc(q.text.slice(texte.length))}</span></p>
      <p class="note">${esc(G.note || '')}</p>${zone}</section>${pauseBas()}`,
      { buzz: prendre, pause: basculer(buzz) }, touches);
    G.note = G.etat === 'revele' ? G.note : '';
    if (G.paused) return app.querySelector('.carte-q').classList.add('masque');
    if (G.etat === 'reponse' && !qui.bot) brancher(q, mode, repondu);
    if (G.etat === 'lecture') chrono(dt => {
      G.lu += dt;
      const n = Math.ceil(G.lu / VITESSE), el = $('lu');
      if (el && el.textContent.length < q.text.length) { el.textContent = q.text.slice(0, n); el.nextElementSibling.textContent = q.text.slice(n); }
      const bot = Object.entries(G.plan).find(([nom, x]) => G.lu >= x.t && !G.exclus.includes(nom) && !joueur(nom).qualifie);
      if (bot) return prendre(bot[0]);
      if (G.lu > q.text.length * VITESSE + 6000) reveler('Le temps est écoulé.');
    });
    else if (G.etat === 'reponse' && !qui.bot) chrono(dt => { G.reste -= dt; if (G.reste <= 0) repondu(false, ''); });
    else if (G.etat === 'revele' && G.reprise) { G.reprise = false; reveler(G.note); }
  }

  const pauseBas = () => `<div class="row dock-jeu">${G.paused ? '<button class="cta" data-a="pause">▶ Reprendre</button>' : '<button class="small" data-a="pause" aria-label="Pause">❚❚</button>'}</div>`;
  const basculer = rendu => () => { G.paused = !G.paused; if (!G.paused) G.reprise = true; rendu(); };

  /* ---------- Manche 2 : quatre à la suite ---------- */
  function ouvrirQuatre() {
    const themes = themesTires(4);
    G.quatre = { ordre: [...G.m.pris], i: 0, themes, mystere: new Set(themes).size > 3 ? themes[3] : null };
    enLice().forEach(p => { p.qualifie = false; p.serie = 0; });
    choixTheme();
  }
  function choixTheme() {
    G.phase = 'theme';
    afficher();
  }
  function prendreTheme(t) {
    const Q = G.quatre;
    Q.themes.splice(Q.themes.indexOf(t), 1);
    Object.assign(Q, { theme: t, t: 40000, cur: 0, fini: false, q: null });
    G.phase = 'quatre';
    G.paused = false;
    questionQuatre();
  }
  function questionQuatre() {
    const Q = G.quatre;
    Q.q = tirer(Q.theme, null, { court: true, libre: G.cfg.reponse !== 'choix' });
    Q.dit = null;
    quatre();
  }
  function reponseQuatre(juste, dit) {
    const Q = G.quatre, p = joueur(Q.ordre[Q.i]);
    if (Q.dit !== null || Q.fini) return;
    Q.dit = dit ?? '';
    logAnswer(p, Q.q, juste);
    if (!p.bot && dit !== null) learn(Q.q.level, juste);
    flash(juste ? 'ok' : 'ko');
    Q.cur = juste ? Q.cur + 1 : 0;
    p.serie = Math.max(p.serie, Q.cur);
    quatre();
    if (p.serie >= 4) return finPassage();
    plusTard(juste ? 700 : 1300, questionQuatre);
  }
  function finPassage() {
    const Q = G.quatre;
    Q.fini = true;
    annuler();
    quatre();
    plusTard(2400, () => {
      if (++Q.i < Q.ordre.length) return choixTheme();
      const rang = Q.ordre.map(joueur).sort((a, b) => b.serie - a.serie);
      // Égalité pour la deuxième place : départage au buzzer.
      if (rang[1].serie === rang[2].serie) {
        const exaequo = rang.filter(p => p.serie === rang[1].serie), surs = rang.filter(p => p.serie > rang[1].serie);
        G.surs = surs.map(p => p.name);
        return annonce('Départage', 'Égalité !', `${exaequo.map(p => p.name).join(' et ')} se départagent au buzzer : premier à 2 points.`, 'departage', JSON.stringify(exaequo.map(p => p.name)));
      }
      ouvrirFace(rang.slice(0, 2).map(p => p.name));
    });
  }
  function departageFini(pris) {
    ouvrirFace([...G.surs, ...pris].slice(0, 2));
  }
  function quatre() {
    const Q = G.quatre, p = joueur(Q.ordre[Q.i]), q = Q.q, mode = G.cfg.reponse, attend = Q.dit === null && !Q.fini;
    vue('j-quatre', `${pupitres(p.name, 'serie', 4)}${auTour(p)}
      <div class="serie">${[4, 3, 2, 1].map(n => `<i class="${Q.cur >= n ? 'on' : p.serie >= n ? 'vu' : ''}">${n}</i>`).join('')}</div>
      <div class="ligne-chrono">${horloge(Q.t, 40000)}<div><b>${esc(p.name)}</b><small>${pictoTheme(Q.theme)} ${esc(Q.theme)}</small></div></div>
      <section class="panel carte-q">${Q.fini ? `<h2>Meilleure série : ${p.serie}</h2>` : `${enonce(q)}${p.bot ? (attend ? `<p class="think">${esc(p.name)} cherche<i></i><i></i><i></i></p>` : `<p class="answer"><small>Réponse</small>${esc(q.good)}</p>`) : zoneReponse(q, mode)}${!p.bot && !attend ? `<p class="answer petite">${esc(q.good)}</p>` : ''}`}</section>
      <div class="row dock-jeu">${Q.fini ? '' : `${p.bot || !attend ? '' : '<button data-a="passe" id="jpasse">Je passe<kbd>S</kbd></button>'}${G.paused ? '<button class="cta" data-a="pause">▶ Reprendre</button>' : '<button class="small" data-a="pause" aria-label="Pause">❚❚</button>'}`}</div>`,
      { passe: () => reponseQuatre(false, null), pause: () => { G.paused = !G.paused; G.paused ? quatre() : attend ? quatre() : questionQuatre(); } },
      { s: 'jpasse', ...(!p.bot && attend ? touchesReponse(q, mode) : {}) });
    if (G.paused) return app.querySelector('.carte-q').classList.add('masque');
    if (Q.fini) return;
    if (!p.bot && attend) brancher(q, mode, reponseQuatre);
    if (!p.bot && !attend) corriger(q, Q.dit);
    chrono(dt => {
      Q.t -= dt;
      majHorloge(app.querySelector('.ligne-chrono .clock'), Q.t, 40000);
      if (Q.t <= 0) finPassage();
    });
    if (p.bot && attend) {
      const sait = iaSait(p, q);
      plusTard(reflexion(q, sait, true), () => { if (G.quatre === Q && Q.q === q) reponseQuatre(sait, sait ? q.good : ''); });
    }
  }

  /* ---------- Manche 3 : face-à-face ---------- */
  const ZONES = [[8000, 4], [14000, 3], [18000, 2], [20000, 1]];
  const points = t => (ZONES.find(([fin]) => t < fin) || ZONES.at(-1))[1];
  function ouvrirFace(noms) {
    G.players.forEach(p => { p.out = !noms.includes(p.name); p.qualifie = false; p.pts = 0; });
    G.face = { noms, n: Math.floor(Math.random() * 2), premier: null, theme: null };
    G.phase = 'themeface';
    afficher();
  }
  function themeFinale(t) {
    const noms = G.face.noms;
    G.face.theme = t;
    annonce('Manche 3 · Face-à-face', `${noms[0]} contre ${noms[1]}`, `Thème : ${t}. Quatre indices pour une même réponse, en vingt secondes : 4, 3, 2 puis 1 point. La main change en cours de route. Premier à 12 points.`, 'face');
  }
  function enigmeSuivante() {
    const F = G.face;
    F.n++;
    Object.assign(F, { e: tirerEnigme(), premier: null, t: 0, rate: [], qui: null, etat: 'main', note: '', tient: null, depuis: 0 });
    G.phase = 'face';
    face();
  }
  const main = () => { const F = G.face;
    const autre = nom => F.noms.find(x => x !== nom);
    if (F.rate.length) return F.noms.find(n => !F.rate.includes(n));
    const p = points(F.t);
    return p === 4 || p === 2 ? F.premier : autre(F.premier);
  };
  function prendreLaMain(jePrends) {
    const F = G.face, choisit = F.noms[F.n % 2];
    F.premier = jePrends ? choisit : F.noms.find(x => x !== choisit);
    F.etat = 'indices';
    F.plan = {};
    F.noms.map(joueur).filter(p => p.bot).forEach(p => {
      const sait = iaSait(p, F.e);
      if (!sait && Math.random() >= .25) return;
      // Les meilleures trouvent avec moins d'indices (un nouveau toutes les 5 secondes).
      const indice = Math.max(0, Math.min(3, Math.round(2.4 - p.bot.level * .5 + (Math.random() - .5) * 2)));
      F.plan[p.name] = { sait, t: Math.min(19600, indice * 5000 + 2200 + Math.random() * 2500) };
    });
    G.paused = false;
    face();
  }
  function buzzFace(nom) {
    const F = G.face;
    if (F.etat !== 'indices' || G.paused || main() !== nom) return;
    F.etat = 'reponse'; F.qui = nom; F.reste = 15000; F.e.at = Date.now() - F.t;
    flash('bank');
    face();
    effet('onde');
    const p = joueur(nom);
    if (p.bot) plusTard(formuler(), () => { const s = F.plan[nom]?.sait; reponseFace(s, s ? F.e.good : F.e.choices.find(c => c !== F.e.good)); });
  }
  function reponseFace(juste, dit) {
    const F = G.face;
    if (F.etat !== 'reponse') return;
    const p = joueur(F.qui), val = points(F.t);
    logAnswer(p, F.e, juste);
    F.e.s = undefined;
    flash(juste ? 'ok' : 'ko');
    if (juste) { p.pts += val; return finEnigme(`${p.name} marque ${val} point${val > 1 ? 's' : ''} !`); }
    F.rate.push(p.name);
    F.note = `${p.name} : raté.`;
    delete F.plan[p.name];
    if (F.rate.length === 2) return finEnigme('Personne n\'a trouvé.');
    F.etat = 'indices'; F.qui = null;
    face();
  }
  function finEnigme(note) {
    const F = G.face;
    F.etat = 'revele'; F.note = note;
    face();
    const gagnant = F.noms.map(joueur).find(p => p.pts >= 12);
    plusTard(3200, () => gagnant ? victoire(gagnant, `${gagnant.pts} points au face-à-face.`) : enigmeSuivante());
  }
  function face() {
    annuler();
    const F = G.face, e = F.e, mode = G.cfg.reponse;
    if (F.etat === 'main') {
      const p = joueur(F.noms[F.n % 2]);
      vue('j-face', `${pupitres(p.name, 'pts', 12)}<section class="panel center"><p class="eyebrow">Énigme suivante</p><h2>${esc(p.name)}, la main ?</h2>
        <p class="sub">La prendre : répondre pendant les zones à 4 et 2 points. La laisser : zones à 3 et 1 point.</p>
        ${p.bot ? `<p class="think">${esc(p.name)} choisit<i></i><i></i><i></i></p>` : '<div class="row"><button class="cta" data-a="oui" id="joui">Je prends<kbd>O</kbd></button><button data-a="non" id="jnon">Je laisse<kbd>N</kbd></button></div>'}</section>`,
        { oui: () => prendreLaMain(true), non: () => prendreLaMain(false) }, p.bot ? {} : { o: 'joui', n: 'jnon' });
      if (p.bot) plusTard(1800, () => prendreLaMain(Math.random() < .7));
      return;
    }
    const tient = F.etat === 'indices' ? joueur(main()) : F.qui ? joueur(F.qui) : null;
    const vus = F.etat === 'revele' ? 4 : Math.min(4, 1 + Math.floor(F.t / 5000));
    vue('j-face', `${pupitres(tient?.name, 'pts', 12)}${tient ? auTour(tient) : ''}
      <section class="panel carte-q"><header class="qhead"><span>Trouvez la réponse commune</span><small>Thème : ${esc(e.cat)}</small></header>
      <ol class="indices">${e.indices.map((x, i) => `<li class="${i < vus ? 'on' : ''}">${i < vus ? esc(x) : '…'}</li>`).join('')}</ol>
      <p class="note">${esc(F.note)}</p>
      ${F.etat === 'revele' ? `<p class="answer"><small>Réponse</small>${esc(e.good)}</p>`
        : F.etat === 'reponse' ? (tient.bot ? `<p class="think">${esc(tient.name)} répond<i></i><i></i><i></i></p>` : `<p class="main-a">${esc(tient.name)}, à vous !</p>${zoneReponse(e, mode)}`)
        : `<p class="main-a">La main est à <b id="qui">${esc(tient.name)}</b></p><div class="buzzers">${F.noms.map(joueur).filter(p => !p.bot).map(p => `<button class="buzz" data-a="buzz" data-v="${esc(p.name)}" id="bz${G.players.indexOf(p)}" ${p.name === tient.name ? '' : 'disabled'}>🔔 ${humans().length > 1 ? esc(p.name) : 'Buzz !'}<kbd>${humans().length > 1 ? TOUCHES[humans().indexOf(p)].toUpperCase() : 'Espace'}</kbd></button>`).join('')}</div>`}
      </section>${pauseBas()}`,
      { buzz: buzzFace, pause: basculer(face) },
      F.etat === 'indices' ? Object.fromEntries(F.noms.map(joueur).filter(p => !p.bot).map(p => [humans().length > 1 ? TOUCHES[humans().indexOf(p)] : ' ', 'bz' + G.players.indexOf(p)]))
        : F.etat === 'reponse' && !tient.bot ? touchesReponse(e, mode) : {});
    if (G.paused) return app.querySelector('.carte-q').classList.add('masque');
    if (F.etat === 'reponse' && !tient.bot) { brancher(e, mode, reponseFace); chrono(dt => { F.reste -= dt; if (F.reste <= 0) reponseFace(false, ''); }); }
    if (F.etat === 'revele' && G.reprise) { G.reprise = false; finEnigme(F.note); }
    if (F.etat !== 'indices') return;
    chrono(dt => {
      const avant = [Math.floor(F.t / 5000), main()];
      F.t += dt;
      if (F.t >= 20000) return finEnigme('Le temps est écoulé.');
      // Une IA qui vient de recevoir la main ne buzze pas dans l'instant.
      if (F.tient !== main()) { F.tient = main(); F.depuis = F.t; }
      const bot = F.plan[main()];
      if (bot && F.t >= bot.t && F.t >= F.depuis + 1400) return buzzFace(main());
      if (Math.floor(F.t / 5000) !== avant[0] || main() !== avant[1]) face();
    });
  }

  function afficher() {
    annuler();
    if (G.phase === 'annonce') {
      const a = G.annonce, moi = humain(enLice());
      vue('j-annonce', `${pupitres(null, a.suite === 'face' ? 'pts' : 'pts')}<section class="panel center"><p class="eyebrow">${esc(a.eyebrow)}</p><h2>${esc(a.titre)}</h2><p class="sub">${esc(a.texte)}</p>
        <div class="row"><button class="cta" data-a="go" id="jgo">Continuer<kbd>Espace</kbd></button></div></section>`,
        { go: () => { a.suite === 'buzz' ? ouvrirBuzz('neuf', G.players.map(p => p.name), 9, 3) : a.suite === 'quatre' ? ouvrirQuatre() : a.suite === 'departage' ? ouvrirBuzz('departage', JSON.parse(a.corps), 2, 2 - G.surs.length) : enigmeSuivante(); } }, { ' ': 'jgo' });
      if (!moi) auto('[data-a=go]', 3500);
    } else if (G.phase === 'buzz') buzz();
    else if (G.phase === 'theme') {
      const Q = G.quatre, p = joueur(Q.ordre[Q.i]);
      vue('j-theme', `${pupitres(p.name, 'serie', 4)}<section class="panel center"><p class="eyebrow">Quatre à la suite</p><h2>${esc(p.name)}, votre thème</h2>
        <div class="themes-grid choix">${Q.themes.map(t => t === Q.mystere ? `<button class="th" style="--c:#ffd58f" data-a="prend" data-v="${esc(t)}"><span class="q-mark">?</span><span>Thème mystère</span></button>` : tuileTheme(t, `data-a="prend" data-v="${esc(t)}"`)).join('')}</div></section>`,
        { prend: prendreTheme });
      if (p.bot) { app.querySelectorAll('[data-a=prend]').forEach(b => b.disabled = true); plusTard(2200, () => prendreTheme(Q.themes[Math.floor(Math.random() * Q.themes.length)])); }
    } else if (G.phase === 'themeface') {
      const p = joueur(G.face.noms[0]);
      vue('j-themeface', `${pupitres(p.name, 'pts', 12)}<section class="panel center"><p class="eyebrow">La finale</p><h2>${esc(p.name)} choisit le thème</h2>
        <div class="themes-grid choix">${themesFinale().map(t => tuileTheme(t, `data-a="finale" data-v="${esc(t)}" ${p.bot ? 'disabled' : ''}`)).join('')}</div></section>`, { finale: themeFinale });
      effet('manche');
      if (p.bot) plusTard(2200, () => { const l = themesFinale(); themeFinale(l[Math.floor(Math.random() * l.length)]); });
    } else if (G.phase === 'quatre') quatre();
    else face();
  }

  JEUX[ID] = {
    nom: 'Le Dernier Buzz', reel: 'Questions pour un champion', marque: 'Le Dernier <b>Buzz</b>', couleur: '#ffd166', maxHumains: 4,
    atouts: ['Neuf points gagnants', 'Quatre à la suite', 'Face-à-face'],
    accroche: 'Buzzez, enchaînez quatre bonnes réponses, gagnez le face-à-face.',
    bouton: 'Prendre place au pupitre',
    embleme: '<circle cx="16" cy="16" r="15" fill="#141a3c"/><ellipse cx="16" cy="21" rx="10" ry="4.500" fill="#2b3670"/><path d="M8 20a8 8 0 0 1 16 0z" fill="#ffd166"/><path d="M16 5v4M7 8l3 3M25 8l-3 3" stroke="#ffe9ad" stroke-width="2.200" stroke-linecap="round"/>',
    scene: () => `<svg class="scene" viewBox="0 0 320 160" aria-hidden="true"><rect width="320" height="160" rx="16" fill="#0c1130"/>
      <path d="M160-10L40 160h240z" fill="#ffd166" opacity=".08"/>
      ${[58, 126, 194, 262].map((x, i) => `<g transform="translate(${x} 0)"><path d="M-28 160v-58h56v58z" fill="#1d2759"/><rect x="-28" y="98" width="56" height="7" rx="3" fill="#ffd166"/><path d="M-17 98a17 17 0 0 1 34 0z" fill="${['#ff6b81','#41e2ff','#ffd166','#35d68a'][i]}"/><text y="138" text-anchor="middle" font-size="22" font-weight="800" fill="#ffe9ad">${[9, 7, 8, 4][i]}</text></g>`).join('')}
      <g stroke="#ffe9ad" stroke-width="4" stroke-linecap="round"><path d="M160 30v14M132 40l9 10M188 40l-9 10"/></g></svg>`,
    regles: ['🔔 <b>Neuf points</b> : buzzez pendant la lecture. Questions à 1, 2 ou 3 points ; les 3 premiers à 9 passent.', '🔢 <b>Quatre à la suite</b> : un thème, 40 secondes. Une erreur remet la série à zéro. Les 2 meilleures séries passent.', '⚔️ <b>Face-à-face</b> : sur un thème choisi par le mieux classé, quatre indices pour une même réponse ; elle vaut 4, 3, 2 puis 1 point, et la main alterne. Premier à 12.', '⌨️ Au clavier : à plusieurs, joueur 1 buzze avec P, joueur 2 avec A (puis Q et M) ; Espace en solo.'],
    defauts: { reponse: 'choix' },
    options: [['reponse', 'Répondre', [['choix', '4 choix'], ['clavier', 'Au clavier']]]],
    places: () => '4 pupitres',
    lancer(noms) {
      G.players = shuffle([...noms.map(name => ({ name })), ...faireIA(4 - noms.length, noms)]).map(p => ({ ...p, out: false, pts: 0, serie: 0 }));
      annonce('Manche 1 · Neuf points gagnants', 'Aux buzzers !', 'Les trois premiers à 9 points se qualifient.', 'buzz');
    },
    reprendre() { if (['buzz', 'quatre', 'face'].includes(G.phase) && !(G.phase === 'face' && G.face.etat === 'main')) { G.paused = true; if (G.phase === 'buzz' && G.etat === 'reponse' && joueur(G.qui).bot) { G.etat = 'lecture'; G.qui = null; } if (G.phase === 'face' && G.face.etat === 'reponse' && joueur(G.face.qui).bot) { G.face.etat = 'indices'; G.face.qui = null; } if (G.phase === 'quatre' && (G.quatre.dit !== null || G.quatre.fini)) { G.quatre.dit = null; G.quatre.fini = false; G.quatre.q = tirer(G.quatre.theme, null, { court: true, libre: G.cfg.reponse !== 'choix' }); } } afficher(); },
    resume: s => s.face ? 'face-à-face' : s.quatre ? 'quatre à la suite' : 'neuf points gagnants'
  };
})();
