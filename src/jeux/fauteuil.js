/* ================= Le Fauteuil : six candidats veulent la place du champion (duo, carré ou cash) ================= */
(() => {
  const ID = 'fauteuil';
  const MODES = { duo: ['Duo', 1, '2 propositions'], carre: ['Carré', 3, '4 propositions'], cash: ['Cash', 5, 'réponse libre'] };
  const champion = () => joueur(G.champion);
  const candidats = () => G.players.filter(p => p.name !== G.champion && !p.out);
  const plusieurs = () => humans().length > 1;
  const theme = () => themesTires(1)[0];

  /* ---------- Affichage commun ---------- */
  const rang = actif => `<div class="fauteuil-haut"><div class="trone ${actif === G.champion ? 'on' : ''}"><span>👑</span>${avatar(champion())}<b>${esc(G.champion)}</b><small>${sum(G.cagnotte)}</small></div>
    <div class="pupitres">${G.players.filter(p => p.name !== G.champion).map(p => `<div class="pupitre ${p.out ? 'out' : ''} ${actif === p.name ? 'on' : ''}">${avatar(p)}<span>${esc(p.name)}</span><b>${p.pts}</b></div>`).join('')}</div></div>`;
  const tete = (t, th) => `<header class="qhead"><span>${t}</span>${th ? `<small>${esc(th)}</small>` : ''}</header>`;
  const boutonsModes = () => `<div class="modes-rep">${Object.entries(MODES).map(([k, [n, pts, d]]) => `<button data-a="mode" data-v="${k}" id="m-${k}"><b>${n}</b><small>${d}</small><em>${pts} pt${pts > 1 ? 's' : ''}</em></button>`).join('')}</div>`;
  function annonce(t, h, texte, suite) { G.phase = 'annonce'; G.annonce = { t, h, texte, suite }; afficher(); effet(suite === 'themes' ? 'duelCases' : G.players.some(p => p.out) ? 'chute' : 'manche'); }

  function question(mode, th, level) {
    const q = tirer(th, level, { court: true, libre: mode === 'cash' });
    if (mode === 'duo') q.choices = shuffle([q.good, shuffle(q.choices.filter(c => c !== q.good))[0]]);
    return q;
  }
  const iaJuste = (p, q, mode) => iaSait(p, q, mode === 'duo' ? .22 : mode === 'carre' ? .06 : -.18);
  // Une IA prend d'autant plus de risques qu'elle est forte.
  const iaMode = p => { const r = Math.random() + (p.bot.level - 1) * .15; return r < .25 ? 'duo' : r < .75 ? 'carre' : 'cash'; };

  /* ---------- Question à un seul joueur ---------- */
  function poser(spec) {
    G.ask = { level: null, th: null, mode: null, ...spec, q: null, dit: null, juste: null, vu: !(plusieurs() && !joueur(spec.name).bot) };
    if (G.ask.mode) G.ask.q = spec.q || question(G.ask.mode, G.ask.th, G.ask.level);
    G.phase = 'poser';
    afficher();
  }
  function choisirMode(m) {
    const A = G.ask;
    if (A.mode) return;
    A.mode = m;
    A.q = question(m, A.th, A.level);
    afficher();
  }
  function repondre(juste, dit) {
    const A = G.ask, p = joueur(A.name);
    if (A.dit !== null) return;
    Object.assign(A, { dit: dit || '', juste });
    stampTime(A.q);
    if (!p.bot) learn(A.q.level, juste);
    if (!A.cache) flash(juste ? 'ok' : 'ko');
    afficher();
  }
  function valider() {
    const A = G.ask;
    logAnswer(joueur(A.name), A.q, A.juste);
    SUITES[A.suite](A);
  }
  function poserEcran() {
    const A = G.ask, p = joueur(A.name), q = A.q;
    if (!A.vu) {
      vue('j-passe', `<section class="panel center">${tete(esc(A.titre))}<p class="sub">Passez l'appareil à</p>${avatar(p, 'xl')}<h2>${esc(p.name)}</h2><div class="row"><button class="cta" data-a="go" id="jgo">C'est moi<kbd>Espace</kbd></button></div></section>`,
        { go: () => { A.vu = true; if (A.q) A.q.at = Date.now(); afficher(); } }, { ' ': 'jgo' });
      return;
    }
    if (!A.mode) {
      vue('j-poser', `${rang(p.name)}<section class="panel carte-q">${tete(esc(A.titre), A.th)}${auTour(p, 'Duo, carré ou cash ?')}${boutonsModes()}</section>`,
        { mode: choisirMode }, p.bot ? {} : { 1: 'm-duo', 2: 'm-carre', 3: 'm-cash' });
      if (p.bot) { app.querySelectorAll('[data-a=mode]').forEach(b => b.disabled = true); plusTard(2200 + Math.random() * 1800, () => choisirMode(iaMode(p))); }
      return;
    }
    const attend = A.dit === null, mode = A.mode === 'cash' ? 'clavier' : 'choix', [nom, pts] = MODES[A.mode];
    const corps = p.bot && attend ? (mode === 'choix' ? `<div class="choices n${q.choices.length}">${q.choices.map((c, i) => `<button disabled><b>${i + 1}</b>${esc(c)}</button>`).join('')}</div>` : `<p class="think">${esc(p.name)} cherche<i></i><i></i><i></i></p>`)
      : !attend && A.cache ? `<p class="answer neutre"><small>Réponse enregistrée</small>${esc(A.dit || '…')}</p>`
      : !attend && mode === 'clavier' ? `<p class="answer ${A.juste ? '' : 'rate'}"><small>${A.juste ? 'Exact' : esc(p.name) + ' : ' + esc(A.dit || '…')}</small>${esc(q.good)}</p>`
      : zoneReponse(q, mode);
    vue('j-poser', `${rang(p.name)}<section class="panel carte-q">${tete(`${esc(A.titre)} · ${nom}${A.enjeu ? ' ' + A.enjeu : ` ${pts} pt${pts > 1 ? 's' : ''}`}`, A.th || q.cat)}${auTour(p)}${enonce(q)}${corps}
      ${!attend && !A.cache ? `<div class="row">${!A.juste && mode === 'clavier' && !p.bot && A.dit ? '<button data-a="bon">Ma réponse était juste</button>' : ''}<button class="cta" data-a="suite" id="jsuite">Continuer<kbd>Espace</kbd></button></div>` : ''}</section>`,
      { bon: () => { A.juste = true; afficher(); }, suite: valider }, !attend && !A.cache ? { ' ': 'jsuite' } : !p.bot && attend ? touchesReponse(q, mode) : {});
    if (attend && !p.bot) brancher(q, mode, repondre);
    if (attend && p.bot) { const s = iaJuste(p, q, A.mode); plusTard(reflexion(q, s) + (A.mode === 'cash' ? 1500 : 0), () => repondre(s, s ? q.good : q.choices.find(c => c !== q.good))); }
    if (!attend) {
      if (A.cache) return plusTard(1100, valider);
      if (mode === 'choix') corriger(q, A.dit);
      if (p.bot || A.juste) auto('[data-a=suite]', p.bot ? 2200 : 3500);
    }
  }

  /* ---------- Questions communes : chacun répond en secret, puis on corrige ---------- */
  function commune() {
    const C = G.commune, m = C.modes[C.k];
    C.q = question(m, C.th, C.level);
    C.rep = {};
    C.attente = candidats().filter(p => !p.bot).map(p => p.name);
    communeSuivant();
  }
  function communeSuivant() {
    const C = G.commune, m = C.modes[C.k];
    if (C.attente.length) return poser({ name: C.attente[0], mode: m, th: C.th, q: C.q, titre: `${C.titre} · question ${C.k + 1}/${C.modes.length}`, cache: true, suite: 'commune' });
    candidats().filter(p => p.bot).forEach(p => { const juste = iaJuste(p, C.q, m); C.rep[p.name] = { juste, dit: juste ? C.q.good : C.q.choices.find(c => c !== C.q.good) }; });
    candidats().forEach(p => { if (C.rep[p.name]?.juste) p.pts += MODES[m][1]; });
    G.phase = 'resultat';
    afficher();
  }
  function apresCommune() {
    const C = G.commune;
    if (++C.k < C.modes.length) return commune();
    if (C.manche === 1) {
      G.perso = { list: [...candidats(), ...candidats()].map(p => p.name), i: 0 };
      return persoSuivant();
    }
    G.perso = { list: candidats().map(p => p.name), i: 0 };
    superSuivant();
  }
  function persoSuivant() {
    const P = G.perso;
    if (P.i >= P.list.length) return classement();
    poser({ name: P.list[P.i], titre: 'Questions individuelles', th: theme(), suite: 'perso' });
  }
  function superSuivant() {
    const P = G.perso;
    if (P.i >= P.list.length) return designerChallenger();
    poser({ name: P.list[P.i], mode: 'cash', th: G.commune.th, level: 1, titre: 'Super cash', enjeu: '±5 pts', suite: 'super' });
  }
  const SUITES = {
    commune(A) { G.commune.rep[A.name] = { juste: A.juste, dit: A.dit }; G.commune.attente.shift(); communeSuivant(); },
    perso(A) { if (A.juste) joueur(A.name).pts += MODES[A.mode][1]; G.perso.i++; persoSuivant(); },
    super(A) { joueur(A.name).pts += A.juste ? 5 : -5; G.perso.i++; superSuivant(); },
    defi(A) {
      const D = G.defi;
      D.rep[A.name].push({ mode: A.mode, juste: A.juste, text: A.q.text, good: A.q.good, dit: A.dit });
      if (D.rep[A.name].length < 6) return defiSuivant(A.name);
      if (A.name === D.challenger) { G.phase = 'correction'; return afficher(); }
      verdict();
    }
  };

  /* ---------- Fin de la première manche : quatre qualifiés ---------- */
  function classement() {
    const tri = candidats().sort((a, b) => b.pts - a.pts), seuil = tri[3].pts;
    const surs = tri.filter(p => p.pts > seuil), exaequo = tri.filter(p => p.pts === seuil);
    if (surs.length + exaequo.length === 4) return qualifier(tri.slice(0, 4).map(p => p.name));
    // Égalité : une année à deviner, au plus proche.
    const ids = BANK.qs.map((q, i) => i).filter(i => /^En quelle année/i.test(BANK.qs[i][2]) && /^(1[5-9]|20)\d\d$/.test(BANK.qs[i][3]));
    const q = BANK.qs[ids[Math.floor(Math.random() * ids.length)]];
    G.proche = { text: q[2], good: Number(q[3]), places: 4 - surs.length, surs: surs.map(p => p.name), noms: exaequo.map(p => p.name), rep: {}, attente: exaequo.filter(p => !p.bot).map(p => p.name), fini: false };
    G.phase = 'proche';
    afficher();
  }
  function proche(v) {
    const P = G.proche;
    P.rep[P.attente.shift()] = v;
    afficher();
  }
  function qualifier(noms) {
    G.players.forEach(p => { if (p.name !== G.champion) p.out = !noms.includes(p.name); });
    const sortis = G.players.filter(p => p.out);
    sortis.forEach(p => logEvent({ out: p.name }));
    const th = theme();
    G.players.forEach(p => p.pts = 0);
    G.commune = { manche: 2, k: 0, th, level: null, titre: 'La compétition', modes: G.cfg.format === 'court' ? ['duo', 'duo', 'carre', 'carre', 'cash'] : ['duo', 'duo', 'duo', 'carre', 'carre', 'carre', 'cash', 'cash'] };
    annonce('Manche 2 · La compétition', `${sortis.map(p => p.name).join(' et ')} ${sortis.length > 1 ? 'nous quittent' : 'nous quitte'}`, `Le thème : ${th}. Des duos, des carrés, des cash, puis un super cash à ±5 points. Le meilleur défie le champion.`, 'commune');
  }

  /* ---------- Fin de la compétition : le challenger ---------- */
  function designerChallenger() {
    const tri = candidats().sort((a, b) => b.pts - a.pts), top = tri.filter(p => p.pts === tri[0].pts);
    if (top.length === 1) return ouvrirDefi(top[0].name);
    G.egaux = top.map(p => p.name);
    G.phase = 'egalite';
    afficher();
  }
  function ouvrirDefi(nom) {
    candidats().forEach(p => { if (p.name !== nom) { p.out = true; logEvent({ out: p.name }); } });
    joueur(nom).pts = 0; champion().pts = 0;
    G.defi = { challenger: nom, themes: themesTires(4), th: {}, rep: { [nom]: [], [G.champion]: [] } };
    annonce('Manche 3 · Le défi', `${nom} défie ${G.champion}`, 'Le champion attribue un thème à son challenger, puis choisit le sien. Six questions chacun, duo, carré ou cash à chaque fois.', 'themes');
  }
  function donnerTheme(t) {
    const D = G.defi;
    D.th[D.th[D.challenger] ? G.champion : D.challenger] = t;
    D.themes.splice(D.themes.indexOf(t), 1);
    if (!D.th[G.champion]) return afficher();
    defiSuivant(D.challenger);
  }
  function defiSuivant(nom) {
    const D = G.defi, n = D.rep[nom].length;
    poser({ name: nom, th: D.th[nom], titre: `Le défi · ${n + 1}/6`, cache: nom === D.challenger, suite: 'defi' });
  }
  const score = nom => G.defi.rep[nom].reduce((t, r) => t + (r.juste ? MODES[r.mode][1] : 0), 0);
  function verdict() {
    const D = G.defi, sc = score(D.challenger), sp = score(G.champion);
    joueur(D.challenger).pts = sc; champion().pts = sp;
    if (sc <= sp) {
      const gain = sp === 30 ? sc * 200 : sc * 100;
      G.cagnotte += gain; G.tenues++;
      logEvent({ out: D.challenger, p: G.champion, bank: gain });
      return finir(champion(), `${sp} à ${sc} : ${G.champion} garde sa place et ajoute ${money(gain)}.`);
    }
    G.nego = { offre: null };
    G.phase = 'nego';
    afficher();
    effet('manche');
  }
  function offrir(part) { G.nego.offre = Math.round(G.cagnotte * part / 100) * 100; afficher(); }
  function trancher(accepte) {
    const D = G.defi, sc = score(D.challenger), ch = joueur(D.challenger), ancien = champion();
    if (accepte) {
      G.cagnotte -= G.nego.offre; G.tenues++;
      logEvent({ out: ch.name, p: ancien.name });
      return finir(ancien, `${ch.name} accepte la négo et repart avec ${money(sc * 100 + G.nego.offre)}. ${ancien.name} garde sa place.`);
    }
    logEvent({ out: ancien.name, p: ch.name, bank: sc * 100 });
    G.champion = ch.name; G.cagnotte = sc * 100; G.tenues = 1;
    finir(ch, `${ch.name} refuse la négo et prend la place de ${ancien.name}.`);
  }
  function finir(p, texte) {
    prefs.champion = { name: p.name, bot: p.bot || null, cagnotte: G.cagnotte, tenues: G.tenues };
    keep();
    victoire(p, texte);
  }

  /* ---------- Écrans ---------- */
  function afficher() {
    annuler();
    const ph = G.phase, humain = candidats().some(p => !p.bot) || !champion().bot;
    if (ph === 'poser') return poserEcran();
    if (ph === 'annonce') {
      const a = G.annonce;
      vue('j-annonce', `${rang(null)}<section class="panel center"><p class="eyebrow">${esc(a.t)}</p><h2>${esc(a.h)}</h2><p class="sub">${esc(a.texte)}</p><div class="row"><button class="cta" data-a="go" id="jgo">Continuer<kbd>Espace</kbd></button></div></section>`,
        { go: () => a.suite === 'commune' ? commune() : (G.phase = 'themes', afficher()) }, { ' ': 'jgo' });
      if (!humain) auto('[data-a=go]', 3000);
    } else if (ph === 'resultat') {
      const C = G.commune, pts = MODES[C.modes[C.k]][1];
      vue('j-resultat', `${rang(null)}<section class="panel carte-q">${tete(`${esc(C.titre)} · ${MODES[C.modes[C.k]][0]}`, C.th)}${enonce(C.q)}<p class="answer"><small>Réponse</small>${esc(C.q.good)}</p>
        <ul class="retours">${candidats().map(p => { const r = C.rep[p.name]; return `<li class="${r?.juste ? 'ok' : 'ko'}">${avatar(p)}<b>${esc(p.name)}</b><span>${esc(r?.dit || '…')}</span><em>${r?.juste ? '+' + pts : '0'}</em></li>`; }).join('')}</ul>
        <div class="row">${candidats().filter(p => !p.bot && C.modes[C.k] === 'cash' && C.rep[p.name] && !C.rep[p.name].juste).map(p => `<button data-a="bon" data-v="${esc(p.name)}">La réponse de ${esc(p.name)} était juste</button>`).join('')}<button class="cta" data-a="go" id="jgo">Continuer<kbd>Espace</kbd></button></div></section>`,
        { go: apresCommune, bon: nom => { C.rep[nom].juste = true; joueur(nom).pts += pts; afficher(); } }, { ' ': 'jgo' });
      if (!candidats().some(p => !p.bot)) auto('[data-a=go]', 2500);
    } else if (ph === 'proche') {
      const P = G.proche, qui = P.attente[0] && joueur(P.attente[0]);
      if (qui) {
        vue('j-proche', `${rang(qui.name)}<section class="panel center"><p class="eyebrow">Égalité · au plus proche</p><h2>${esc(qui.name)}</h2><p class="q">${esc(P.text)}</p>
          <form class="saisie" id="saisie"><input type="text" inputmode="numeric" id="frappe" maxlength="4" placeholder="Une année" aria-label="Une année"><button class="cta">Valider</button></form></section>`);
        $('saisie').onsubmit = e => { e.preventDefault(); const v = Number($('frappe').value.trim()); if (v > 0) proche(v); };
        setTimeout(() => $('frappe')?.focus(), 30);
        return;
      }
      P.noms.filter(n => joueur(n).bot).forEach(n => P.rep[n] ??= P.good + Math.round((Math.random() - .5) * (60 - joueur(n).bot.level * 20)));
      const tri = [...P.noms].sort((a, b) => Math.abs(P.rep[a] - P.good) - Math.abs(P.rep[b] - P.good)), pris = tri.slice(0, P.places);
      vue('j-proche', `${rang(null)}<section class="panel center"><p class="eyebrow">Égalité · au plus proche</p><p class="q">${esc(P.text)}</p><p class="answer"><small>Réponse</small>${P.good}</p>
        <ul class="retours">${tri.map(n => `<li class="${pris.includes(n) ? 'ok' : 'ko'}">${avatar(joueur(n))}<b>${esc(n)}</b><span>${P.rep[n]}</span><em>${pris.includes(n) ? 'qualifié' : ''}</em></li>`).join('')}</ul>
        <div class="row"><button class="cta" data-a="go" id="jgo">Continuer<kbd>Espace</kbd></button></div></section>`, { go: () => qualifier([...P.surs, ...pris]) }, { ' ': 'jgo' });
    } else if (ph === 'egalite') {
      const c = champion();
      vue('j-egalite', `${rang(c.name)}<section class="panel center"><p class="eyebrow">Égalité</p><h2>${esc(c.name)} choisit son challenger</h2>
        <div class="pick">${G.egaux.map(n => `<button data-a="pick" data-v="${esc(n)}" ${c.bot ? 'disabled' : ''}>${avatar(joueur(n))}<b>${esc(n)}</b></button>`).join('')}</div></section>`, { pick: ouvrirDefi });
      if (c.bot) plusTard(2200, () => ouvrirDefi(G.egaux[Math.floor(Math.random() * G.egaux.length)]));
    } else if (ph === 'themes') {
      const D = G.defi, c = champion(), pour = D.th[D.challenger] ? c.name : D.challenger;
      vue('j-themes', `${rang(c.name)}<section class="panel center"><p class="eyebrow">${esc(c.name)} choisit</p><h2>${pour === c.name ? 'Son propre thème' : `Le thème de ${esc(pour)}`}</h2>
        <div class="themes-grid choix">${D.themes.map(t => tuileTheme(t, `data-a="theme" data-v="${esc(t)}" ${c.bot ? 'disabled' : ''}`)).join('')}</div></section>`, { theme: donnerTheme });
      if (c.bot) plusTard(2000, () => donnerTheme(D.themes[Math.floor(Math.random() * D.themes.length)]));
    } else if (ph === 'correction') {
      const D = G.defi, nom = D.challenger, p = joueur(nom);
      joueur(nom).pts = score(nom);
      vue('j-correction', `${rang(nom)}<section class="panel carte-q">${tete('La correction', D.th[nom])}<h2>${esc(nom)} : ${score(nom)} points</h2>
        <ul class="retours longs">${D.rep[nom].map((r, i) => `<li class="${r.juste ? 'ok' : 'ko'}"><span>${esc(r.text)}<small>${esc(r.good)}${r.juste ? '' : ` · répondu : ${esc(r.dit || '…')}`}</small></span><em>${r.juste ? '+' + MODES[r.mode][1] : !p.bot && r.mode === 'cash' && r.dit ? `<button data-a="bon" data-v="${i}">J'avais bon</button>` : '0'}</em></li>`).join('')}</ul>
        <div class="row"><button class="cta" data-a="go" id="jgo">Au champion<kbd>Espace</kbd></button></div></section>`,
        { go: () => defiSuivant(G.champion), bon: i => { D.rep[nom][Number(i)].juste = true; afficher(); } }, { ' ': 'jgo' });
      if (p.bot && champion().bot) auto('[data-a=go]', 3000);
    } else {
      const D = G.defi, N = G.nego, c = champion(), ch = joueur(D.challenger), sc = score(ch.name);
      const corps = N.offre === null
        ? `<h2>${esc(c.name)}, combien offrez-vous ?</h2><p class="sub">${esc(ch.name)} a gagné, ${sc} à ${score(c.name)}. S'il accepte votre offre, vous gardez votre place.</p>
           <div class="row">${[0, 25, 50, 75, 100].map(x => `<button data-a="offre" data-v="${x}" ${c.bot ? 'disabled' : ''}>${money(Math.round(G.cagnotte * x / 100 / 100) * 100)}</button>`).join('')}</div>`
        : `<h2>${esc(ch.name)}, la négo ?</h2><p class="sub">${esc(c.name)} offre <b>${money(N.offre)}</b>. Accepter : partir avec ${money(sc * 100 + N.offre)}. Refuser : devenir champion avec ${money(sc * 100)}.</p>
           <div class="row"><button data-a="oui" ${ch.bot ? 'disabled' : ''}>J'accepte et je pars</button><button class="cta" data-a="non" ${ch.bot ? 'disabled' : ''}>Je prends la place</button></div>`;
      vue('j-nego', `${rang(N.offre === null ? c.name : ch.name)}<section class="panel center"><p class="eyebrow">La négo</p>${corps}</section>`,
        { offre: x => offrir(Number(x)), oui: () => trancher(true), non: () => trancher(false) });
      // Une offre de 0 à 100 % : l'argent offert est arrondi à la centaine.
      if (N.offre === null && c.bot) plusTard(2200, () => offrir([25, 50, 50, 75][Math.floor(Math.random() * 4)]));
      if (N.offre !== null && ch.bot) plusTard(2600, () => trancher(Math.random() < N.offre / (N.offre + sc * 250)));
    }
  }

  JEUX[ID] = {
    nom: 'Le Fauteuil', reel: 'Tout le monde veut prendre sa place', marque: 'Le <b>Fauteuil</b>', couleur: '#c792ff', maxHumains: 4,
    atouts: ['Duo', 'Carré', 'Cash'],
    accroche: 'Duo, carré ou cash : six candidats veulent la place du champion.',
    bouton: 'Défier le champion',
    embleme: '<circle cx="16" cy="16" r="15" fill="#1f1036"/><path d="M10 7h12v10H10zM7 15h3v9H7zM22 15h3v9h-3zM10 18h12v5H10z" fill="#c792ff"/><path d="M16 9l1.400 2.800 3 .4-2.200 2 .6 3-2.800-1.500-2.800 1.500.6-3-2.200-2 3-.4z" fill="#ffe27a"/>',
    scene: () => `<svg class="scene" viewBox="0 0 320 160" aria-hidden="true"><rect width="320" height="160" rx="16" fill="#180b2b"/>
      <ellipse cx="160" cy="146" rx="120" ry="12" fill="#c792ff" opacity=".18"/><path d="M160-20L104 150h112z" fill="#fff" opacity=".06"/>
      <g fill="#8a3fd6"><rect x="128" y="34" width="64" height="72" rx="16"/><rect x="112" y="92" width="96" height="34" rx="10"/><rect x="108" y="78" width="20" height="52" rx="9" fill="#a45cf0"/><rect x="192" y="78" width="20" height="52" rx="9" fill="#a45cf0"/></g>
      <path d="M124 130v14M196 130v14" stroke="#ffd166" stroke-width="7" stroke-linecap="round"/><path d="M160 44l6 13 14 1.500-10.500 9.500 3 14-12.500-7-12.500 7 3-14-10.500-9.500 14-1.500z" fill="#ffd166"/></svg>`,
    regles: ['🎯 <b>Duo</b> (2 propositions) 1 point, <b>Carré</b> (4) 3 points, <b>Cash</b> (réponse libre) 5 points.', '1️⃣ Trois questions pour tous, puis deux chacun. Les 4 meilleurs restent.', '2️⃣ La compétition sur un thème, puis un super cash à ±5. Le meilleur devient challenger.', '3️⃣ Le défi : six questions chacun. Pour prendre le fauteuil, il faut faire <b>mieux</b> que le champion.', '🤝 Si le challenger l\'emporte, le champion peut négocier sa place.'],
    defauts: { format: 'complet' },
    options: [['format', 'Durée', [['complet', 'Comme à l\'écran'], ['court', 'Raccourcie']]]],
    places: () => '1 champion et 6 candidats',
    panneau: () => prefs.champion ? `<section class="panel large"><h3>Dans le fauteuil</h3><p class="sub">${esc(prefs.champion.name)} : ${prefs.champion.tenues} fois champion, ${money(prefs.champion.cagnotte)}.</p><div class="seg"><button data-a="vider">Changer de champion</button></div></section>` : '',
    actions: redessiner => ({ vider: () => { delete prefs.champion; keep(); redessiner(); } }),
    lancer(noms) {
      const C = prefs.champion;
      const tenu = C && (C.bot || noms.includes(C.name)) && !(C.bot && noms.includes(C.name));
      const chef = tenu ? { name: C.name, ...(C.bot ? { bot: C.bot } : {}) } : faireIA(1, noms)[0];
      const autres = noms.filter(n => n !== chef.name).map(name => ({ name }));
      G.champion = chef.name;
      G.cagnotte = tenu ? C.cagnotte : 0; G.tenues = tenu ? C.tenues : 0;
      G.players = [chef, ...shuffle([...autres, ...faireIA(6 - autres.length, [...noms, chef.name])])].map(p => ({ ...p, out: false, pts: 0 }));
      G.commune = { manche: 1, k: 0, th: null, level: null, titre: 'Les qualifications', modes: ['duo', 'carre', 'cash'] };
      annonce('Manche 1 · Les qualifications', `${chef.name} occupe le fauteuil`, 'Trois questions pour tous (un duo, un carré, un cash), puis deux questions chacun. Quatre candidats restent.', 'commune');
    },
    reprendre() { if (G.phase === 'poser' && !joueur(G.ask.name).bot && plusieurs() && G.ask.dit === null) G.ask.vu = false; afficher(); },
    resume: s => s.defi ? 'le défi' : s.commune?.manche === 2 ? 'la compétition' : 'les qualifications'
  };
})();
