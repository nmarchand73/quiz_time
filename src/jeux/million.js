/* ================= La Pyramide d'or : quinze questions, deux paliers, trois jokers ================= */
(() => {
  const ID = 'million';
  const GAINS = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 12000, 24000, 36000, 72000, 150000, 300000, 1000000];
  const PALIERS = [4, 9]; // 5e et 10e questions
  const LETTRES = 'ABCD';
  const AMIS = [['Camille', 'Les voyages et la géographie'], ['Dominique', 'L\'histoire et les lettres'], ['Claude', 'Les sciences et la télévision']];
  const PICTOS = { moitie: '<b>50:50</b>', ami: '<svg viewBox="0 0 24 24"><path d="M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/></svg>', public: '<svg viewBox="0 0 24 24"><path d="M5 20V11M10 20V4M15 20v-7M20 20V8"/></svg>' };
  const NOMS = { moitie: '50:50', ami: 'Appel à un ami', public: 'Avis du public' };

  const candidat = () => G.players[G.tour];
  const acquis = n => n ? GAINS[n - 1] : 0; // gain après n bonnes réponses
  const garanti = n => acquis([...PALIERS].reverse().map(i => i + 1).find(x => n >= x) || 0);

  function questionSuivante() {
    const n = G.n;
    G.q = tirer(null, n < 5 ? 0 : n < 10 ? 1 : 2, { court: true });
    Object.assign(G, { choix: null, etat: 'question', caches: [], aide: null });
    G.phase = 'question';
    afficher();
  }

  /* ---------- Jokers ---------- */
  const restants = () => [0, 1, 2, 3].filter(i => !G.caches.includes(i));
  function joker(nom) {
    if (G.etat !== 'question' || candidat().utilises.includes(nom)) return;
    if (nom === 'ami') { G.aide = { type: 'ami', ami: null }; return afficher(); }
    candidat().utilises.push(nom);
    const bon = G.q.choices.indexOf(G.q.good), niveau = LEVELS.indexOf(G.q.level);
    if (nom === 'moitie') {
      G.caches = shuffle([0, 1, 2, 3].filter(i => i !== bon)).slice(0, 2);
      if (G.aide?.type === 'public') G.aide = null;
    } else {
      // Le public se trompe d'autant plus que la question est difficile.
      const ouverts = restants(), part = Math.max(.12, Math.min(.92, [.72, .52, .34][niveau] + Math.random() * .24 - .1));
      const autres = ouverts.filter(i => i !== bon), poids = autres.map(() => .2 + Math.random()), total = poids.reduce((a, b) => a + b, 0);
      const votes = [0, 0, 0, 0];
      votes[bon] = Math.round((ouverts.length === 2 ? Math.min(.95, part + .18) : part) * 100);
      autres.forEach((i, k) => votes[i] = Math.round((100 - votes[bon]) * poids[k] / total));
      votes[autres.at(-1) ?? bon] += 100 - votes.reduce((a, b) => a + b, 0);
      G.aide = { type: 'public', votes };
    }
    flash('bank');
    afficher();
  }
  function appeler(i) {
    candidat().utilises.push('ami');
    const bon = G.q.choices.indexOf(G.q.good), niveau = LEVELS.indexOf(G.q.level);
    const sait = Math.random() < [.93, .72, .46][niveau], ouverts = restants();
    const dit = sait ? bon : ouverts[Math.floor(Math.random() * ouverts.length)];
    const surete = sait ? dire('J\'en suis certain', 'Je suis presque sûr', 'Sans hésiter') : dire('Je ne suis pas sûr du tout', 'Je dirais, mais à vérifier', 'C\'est une intuition');
    G.aide = { type: 'ami', ami: AMIS[i][0], dit, surete };
    flash('bank');
    afficher();
  }

  /* ---------- Réponse ---------- */
  function choisir(i) {
    if (G.etat !== 'question' && G.etat !== 'choisi' || G.caches.includes(i)) return;
    G.choix = i; G.etat = 'choisi';
    afficher();
  }
  function dernierMot() {
    if (G.etat !== 'choisi') return;
    G.etat = 'attente';
    afficher();
    plusTard(1400 + G.n * 90, reveler);
  }
  function reveler() {
    const p = candidat(), juste = G.q.choices[G.choix] === G.q.good;
    G.etat = 'revele'; G.juste = juste;
    logAnswer(p, G.q, juste);
    learn(G.q.level, juste);
    flash(juste ? 'ok' : 'ko');
    if (juste) G.n++;
    afficher();
    if (!juste) return effet('chute');
    if (PALIERS.includes(G.n - 1)) effet('manche');
  }
  function suite() {
    if (!G.juste) return finPassage(garanti(G.n), `Une erreur : retour au palier.`);
    if (G.n === 15) return finPassage(GAINS[14], 'Quinze sur quinze. Le million !');
    questionSuivante();
  }
  function arreter() {
    if (G.etat !== 'question' && G.etat !== 'choisi') return;
    modal(`<h2>Vous arrêtez là ?</h2><p>Vous repartez avec <b>${money(acquis(G.n))}</b>. La bonne réponse vous sera donnée.</p>
      <div class="row"><button data-close>Je continue</button><button class="cta" id="partir">Je repars avec ${money(acquis(G.n))}</button></div>`);
    $('partir').onclick = () => { dlg.close(); finPassage(acquis(G.n), `La réponse était : ${G.q.good}.`); };
  }
  function finPassage(gain, texte) {
    const p = candidat();
    p.gain = gain;
    p.bonnes = G.n;
    G.bilanPassage = texte;
    G.phase = 'passage';
    afficher();
    if (gain === 1000000) effet('couronne');
  }
  function apresPassage() {
    if (++G.tour < G.players.length) {
      G.n = 0;
      return questionSuivante();
    }
    // À gains égaux, le plus de bonnes réponses l'emporte ; au-delà, c'est une égalité.
    const tri = [...G.players].sort((a, b) => b.gain - a.gain || b.bonnes - a.bonnes), g = tri[0];
    const seul = G.players.length === 1;
    const tete = tri.filter(p => p.gain === g.gain && p.bonnes === g.bonnes).map(p => p.name);
    const departage = !seul && tete.length === 1 && tri[1].gain === g.gain;
    G.classement = tri.map(p => p.name);
    const detail = p => `${p.name} : ${money(p.gain)} (${p.bonnes} bonne${p.bonnes > 1 ? 's' : ''} réponse${p.bonnes > 1 ? 's' : ''})`;
    victoire(g, seul ? `Vous repartez avec ${money(g.gain)}.` : `${tri.map(detail).join(' · ')}${departage ? '. À gains égaux, les bonnes réponses départagent.' : ''}`,
      seul ? (g.gain ? `${money(g.gain)} !` : 'Repartir les mains vides') : null, tete.length > 1 ? tete : undefined);
  }

  /* ---------- Affichage ---------- */
  const pyramide = () => `<ol class="pyramide">${GAINS.map((v, i) => `<li class="${PALIERS.includes(i) || i === 14 ? 'palier' : ''} ${i === Math.min(G.n, 14) && G.phase === 'question' ? 'en-cours' : ''} ${i < G.n ? 'fait' : ''}"><i>${i + 1}</i><span>${sum(v)}</span></li>`).reverse().join('')}</ol>`;

  function afficher() {
    annuler();
    const p = candidat();
    if (G.phase === 'passage') {
      vue('j-passage', `<section class="panel center sacre-passage">${avatar(p, 'xl')}<p class="eyebrow">${esc(p.name)} repart avec</p><h2 class="gros-gain">${money(p.gain)}</h2><p class="sub">${esc(G.bilanPassage)}</p>
        <div class="row"><button class="cta" data-a="go" id="jgo">${G.tour + 1 < G.players.length ? `Au tour de ${esc(G.players[G.tour + 1].name)}` : 'Terminer'}<kbd>Espace</kbd></button></div></section>`,
        { go: apresPassage }, { ' ': 'jgo' });
      return;
    }
    const q = G.q, e = G.etat, a = G.aide, joue = e === 'question' || e === 'choisi';
    const classe = i => [G.caches.includes(i) ? 'cachee' : '', G.choix === i ? 'choisie' : '', e === 'revele' && q.choices[i] === q.good ? 'good' : '', e === 'revele' && G.choix === i && !G.juste ? 'bad' : '', e === 'attente' && G.choix === i ? 'attente' : ''].join(' ');
    const aide = !a ? '' : a.type === 'public' ? `<div class="sondage">${a.votes.map((v, i) => `<div class="${G.caches.includes(i) ? 'cachee' : ''}"><i style="height:${v}%"></i><b>${LETTRES[i]}</b><small>${v} %</small></div>`).join('')}</div>`
      : a.ami ? `<p class="ami">📞 <b>${esc(a.ami)}</b> : « ${esc(a.surete)} : réponse ${LETTRES[a.dit]}, ${esc(q.choices[a.dit])}. »</p>`
      : `<div class="ami choix-ami"><p>Qui appelez-vous ?</p>${AMIS.map(([n, s], i) => `<button data-a="appel" data-v="${i}"><b>${n}</b><small>${s}</small></button>`).join('')}</div>`;
    vue('j-question', `<div class="million">
      <div class="m-jeu">
        ${auTour(p, `${money(acquis(G.n))} en poche`)}
        <div class="jokers">${Object.keys(NOMS).map(k => `<button data-a="joker" data-v="${k}" class="${p.utilises.includes(k) ? 'use' : ''}" ${p.utilises.includes(k) || !joue ? 'disabled' : ''} aria-label="Joker ${NOMS[k]}" title="${NOMS[k]}">${PICTOS[k]}<small>${k === 'moitie' ? 'Moitié' : NOMS[k]}</small></button>`).join('')}</div>
        ${aide}
        <section class="panel carte-q"><header class="qhead"><span>Question ${Math.min(e === 'revele' && G.juste ? G.n : G.n + 1, 15)} · ${money(GAINS[Math.min(e === 'revele' && G.juste ? G.n - 1 : G.n, 14)])}</span><small>${esc(q.cat)}</small></header>
          <p class="q">${esc(q.text)}</p>
          <div class="losanges">${q.choices.map((c, i) => `<button id="r${i}" data-a="choix" data-v="${i}" class="${classe(i)}" ${G.caches.includes(i) || !joue ? 'disabled' : ''}><b>${LETTRES[i]}</b><span>${G.caches.includes(i) ? '' : esc(c)}</span></button>`).join('')}</div>
        </section>
        <div class="row dock-jeu">${e === 'revele' ? `<button class="cta" data-a="suite" id="jsuite">${G.juste ? 'Question suivante' : 'Continuer'}<kbd>Espace</kbd></button>`
          : e === 'attente' ? '<p class="think">Et la réponse est<i></i><i></i><i></i></p>'
          : `<button data-a="stop">Je m'arrête (${money(acquis(G.n))})</button>${e === 'choisi' ? '<button class="cta" data-a="mot" id="jmot">C\'est mon dernier mot<kbd>Espace</kbd></button>' : ''}`}</div>
      </div>
      ${pyramide()}
    </div>`,
      { joker, appel: i => appeler(Number(i)), choix: i => choisir(Number(i)), mot: dernierMot, stop: arreter, suite },
      e === 'revele' ? { ' ': 'jsuite' } : joue ? { 1: 'r0', 2: 'r1', 3: 'r2', 4: 'r3', a: 'r0', b: 'r1', c: 'r2', d: 'r3', ...(e === 'choisi' ? { ' ': 'jmot' } : {}) } : {});
    // Reprise pendant le suspense.
    if (e === 'attente' && G.reprise) { G.reprise = false; plusTard(900, reveler); }
  }

  JEUX[ID] = {
    nom: 'La Pyramide d\'or', reel: 'Qui veut gagner des millions ?', marque: 'La Pyramide <b>d\'or</b>', couleur: '#7f9cff', maxHumains: 4,
    atouts: ['15 questions', '3 jokers', '2 paliers assurés'],
    accroche: 'Quinze questions, trois jokers, un million au sommet.',
    bouton: 'Monter la pyramide', sansIA: true,
    embleme: '<circle cx="16" cy="16" r="15" fill="#0a1040"/><path d="M16 6l3 6h-6zM11 14h10l2.500 5H8.500zM7 21h18l2.500 5h-23z" fill="#ffd45c"/>',
    scene: () => `<svg class="scene" viewBox="0 0 320 160" aria-hidden="true"><rect width="320" height="160" rx="16" fill="#080d33"/><path d="M160-10L60 160h200z" fill="#7f9cff" opacity=".1"/>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${136 - i * 22}" y="${46 + i * 20}" width="${48 + i * 44}" height="16" rx="4" fill="#ffd45c" opacity="${1 - i * .15}"/>`).join('')}<path d="M160 14l12 14-12 16-12-16z" fill="#bfe4ff"/></svg>`,
    regles: ['❓ Quinze questions à quatre réponses, de plus en plus difficiles. Pas de chrono.', '🛟 Deux paliers garantis : la 5e question (1 000 €) et la 10e (24 000 €).', '🎁 Trois jokers, une fois chacun : 50:50, appel à un ami, avis du public.', '🗣️ Choisissez, puis confirmez : « C\'est mon dernier mot ».', '🚪 Vous pouvez vous arrêter avant de répondre et garder vos gains. Une erreur vous ramène au dernier palier.'],
    defauts: {},
    options: [],
    places: () => 'chacun son tour sur le siège',
    panneau: () => '<p class="sub">Chacun son tour : quinze questions de plus en plus dures, trois jokers, et le droit de s\'arrêter avant de répondre.</p>',
    lancer(noms) {
      G.players = noms.map(name => ({ name, utilises: [], gain: 0 }));
      G.tour = 0; G.n = 0;
      questionSuivante();
    },
    reprendre() { if (G.phase === 'question' && G.etat === 'attente') G.reprise = true; afficher(); },
    resume: s => `${s.players[s.tour].name} · question ${s.n + 1}/15`
  };
})();
