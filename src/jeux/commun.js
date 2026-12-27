/* ================= Socle des autres jeux : joueurs, thèmes, questions, réponses, chrono ================= */
// Chaque jeu s'inscrit dans JEUX. Tout son état tient dans G (enregistrable tel quel) et G.phase dit quoi afficher.
const JEUX = {};
const JEU_KEY = id => `jeu-${id}-partie`;

prefs.jeux ||= {};
const optionsDe = id => prefs.jeux[id] = { ...JEUX[id].defauts, ...prefs.jeux[id] };
if (!prefs.humans?.length) prefs.humans = prefs.names.filter(n => !isBot(n)).slice(0, 4);
if (!prefs.humans.length) prefs.humans = ['Joueur 1'];

function faireIA(n, pris) {
  const libres = shuffle(BOT_NAMES.filter(x => !pris.some(p => p.toLowerCase() === x.toLowerCase())));
  return libres.slice(0, n).map(name => ({ name, bot: { level: Math.floor(Math.random() * BOT_LEVELS.length) } }));
}
const estIA = p => !!p.bot;
const joueur = name => G.players.find(p => p.name === name);
const toi = p => humans().length === 1 && !p.bot;

/* ---------- Thèmes : catégories de la banque, soirées à thème et images ---------- */
// Le même choix que dans la Chaîne : catégories cochées, ou soirées à thème.
const selection = () => prefs.themeMode ? chosenPacks() : BANK.cats.filter(c => !isPack(c) && !prefs.off.includes(c));
const themesBanque = () => selection().filter(c => c !== 'Mots croisés' && nbParTheme(c) >= 60);
const themesImages = () => prefs.themeMode ? [] : Object.keys(IMAGE_THEMES);
// n thèmes de la sélection ; on recommence la liste quand elle est plus courte.
const themesTires = n => { const t = shuffle(themesBanque()); return Array.from({ length: n }, (_, i) => t[i % t.length]); };
let comptes = null;
function nbParTheme(c) {
  if (!comptes) { comptes = {}; for (const q of BANK.qs) if (q.length >= 7) comptes[BANK.cats[q[0]]] = (comptes[BANK.cats[q[0]]] || 0) + 1; }
  return comptes[c] || 0;
}
const estImage = t => Object.hasOwn(IMAGE_THEMES, t);
const PICTO_IMAGE = { 'Drapeaux du monde': 'M5 3v18M5 4h13l-3 4.500L18 13H5', 'Animaux': 'M7 10a2 2.500 0 1 0 .01 0M17 10a2 2.500 0 1 0 .01 0M10.500 5a2 2.500 0 1 0 .01 0M13.500 5a2 2.500 0 1 0 .01 0M12 13c-4 0-6 6-3 7 1.500.500 2-.5 3-.5s1.500 1 3 .500c3-1 1-7-3-7z',
  'Fruits et légumes': PICTO.pomme, 'Objets du quotidien': PICTO.ampoule, 'Sports et jeux': PICTO.ballon, 'Transports': PICTO.voiture };
const couleurTheme = t => estImage(t) ? '#8be9c1' : isPack(t) ? packColor(t) : FAMILIES[familyOf(t)]?.color || '#cbd5e8';
const traceTheme = t => estImage(t) ? PICTO_IMAGE[t] : isPack(t) ? packIcon(t) : ICONS[familyOf(t)] || ICONS[6];
const pictoTheme = t => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${traceTheme(t)}"/></svg>`;
const tuileTheme = (t, attrs = '') => `<button class="th" style="--c:${couleurTheme(t)}" ${attrs}>${pictoTheme(t)}<span>${esc(t)}<em class="nb">${estImage(t) ? IMAGE_THEMES[t].length + ' images' : countLabel(t)}</em></span></button>`;
function choisirTheme(titre, done, images = true, exclus = []) {
  const bloc = (nom, list) => list.length ? `<h4>${nom}</h4><div class="themes-grid">${list.filter(t => !exclus.includes(t)).map(t => tuileTheme(t, `data-th="${esc(t)}"`)).join('')}</div>` : '';
  modal(`<h2>${titre}</h2>${images && themesImages().length ? bloc('En images', themesImages()) : ''}${bloc('Grandes catégories', themesBanque().filter(c => !isPack(c)))}${bloc('Soirées à thème', themesBanque().filter(isPack))}
    <div class="row"><button data-close>Fermer</button></div>`);
  dlg.classList.add('themes');
  dlg.scrollTop = 0;
  const avant = dlg.onclose;
  dlg.onclose = () => { dlg.classList.remove('themes'); dlg.onclose = null; avant?.(); };
  dlg.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { dlg.close(); done(b.dataset.th); });
}

/* ---------- Questions ---------- */
const lisibleSansChoix = text => !NEEDS_CHOICES.test(text) && !/\b(vrai ou faux|qui n'est pas|n'est pas un|sauf)\b/i.test(text);
const reservesJeux = new Map();
// theme : nom de catégorie, liste de catégories, ou null (culture générale). level : 0, 1, 2 ou null.
function tirer(theme, level, { libre = false, court = false } = {}) {
  if (typeof theme === 'string' && estImage(theme)) return tirerImage(theme);
  const cats = theme ? [theme].flat() : selection();
  const key = JSON.stringify([cats, level, libre, court]);
  let pool = reservesJeux.get(key);
  if (!pool?.length) {
    const ids = new Set(cats.map(c => BANK.cats.indexOf(c)));
    const ok = lv => BANK.qs.map((q, i) => i).filter(i => { const q = BANK.qs[i];
      return ids.has(q[0]) && q.length >= 7 && (lv === null || q[1] === lv) && (!libre || lisibleSansChoix(q[2]) && q[3].length <= 34) && (!court || q[2].length <= 115 && q[3].length <= 30); });
    let match = ok(level);
    if (!match.length) match = ok(null);
    const vues = new Set(read(SEEN_KEY, []));
    const neuves = match.filter(i => !vues.has(i));
    pool = shuffle(neuves.length ? neuves : match);
    reservesJeux.set(key, pool);
  }
  const i = pool.pop();
  if (i === undefined) return null;
  const vues = read(SEEN_KEY, []);
  if (!vues.includes(i)) { vues.push(i); write(SEEN_KEY, vues.slice(-12000)); }
  const q = BANK.qs[i];
  return { at: Date.now(), cat: catLabel(i), level: LEVELS[q[1]], text: q[2], good: q[3], choices: shuffle(q.slice(3, 7)) };
}
const DEMANDE_IMAGE = { 'Drapeaux du monde': 'Quel est ce pays ?', 'Animaux': 'Quel est cet animal ?', 'Fruits et légumes': 'Quel fruit ou légume ?', 'Objets du quotidien': 'Quel est cet objet ?', 'Sports et jeux': 'Quel sport ou quel jeu ?', 'Transports': 'Quel moyen de transport ?' };
function tirerImage(theme) {
  const list = IMAGE_THEMES[theme], vus = (G.vus ||= {})[theme] ||= [];
  let libres = list.map((x, i) => i).filter(i => !vus.includes(i));
  if (!libres.length) { vus.length = 0; libres = list.map((x, i) => i); }
  const i = libres[Math.floor(Math.random() * libres.length)];
  vus.push(i);
  const [img, names] = list[i], premier = x => x.split('|')[0];
  const autres = shuffle(list.filter((x, k) => k !== i)).slice(0, 3).map(x => premier(x[1]));
  return { at: Date.now(), cat: theme, level: LEVELS[0], text: DEMANDE_IMAGE[theme], img, good: premier(names), alt: names.split('|'), choices: shuffle([premier(names), ...autres]) };
}

/* ---------- Réponses écrites : tolérantes aux accents, articles et petites fautes ---------- */
const normer = s => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[’']/g, ' ')
  .replace(/[^a-z0-9 ]+/g, ' ').replace(/\b(le|la|les|l|un|une|des|du|de|d|the)\b/g, ' ').replace(/\s+/g, ' ').trim();
function ecart(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] !== b[j - 1])); prev = t; }
  }
  return row[b.length];
}
function reponseJuste(saisie, q) {
  const s = normer(saisie);
  if (!s) return false;
  const attendues = q.alt || [q.good.replace(/\s*\([^)]*\)/g, ''), q.good];
  return attendues.some(x => {
    const g = normer(x);
    if (s === g || s.replace(/ /g, '') === g.replace(/ /g, '')) return true;
    if (/\d/.test(g)) return false;
    if (ecart(s, g) <= (g.length >= 10 ? 2 : g.length >= 5 ? 1 : 0)) return true;
    // Un nom de personne : le nom de famille suffit.
    const mots = g.split(' ');
    return /^([A-ZÀ-Ü][\p{L}.'-]+\s){1,2}[A-ZÀ-Ü][\p{L}'-]+$/u.test(x) && mots.at(-1).length >= 4 && ecart(s, mots.at(-1)) <= (mots.at(-1).length >= 7 ? 1 : 0);
  });
}

/* ---------- Zone de réponse ---------- */
// mode : 'choix' (les propositions de q.choices), 'clavier' (réponse écrite), 'voix' (à voix haute).
function zoneReponse(q, mode) {
  if (mode === 'choix') return `<div class="choices n${q.choices.length}">${q.choices.map((c, i) => `<button id="r${i}"><b>${i + 1}</b>${esc(c)}</button>`).join('')}</div>`;
  if (mode === 'clavier') return `<form class="saisie" id="saisie" autocomplete="off"><input type="text" id="frappe" maxlength="60" placeholder="Votre réponse" aria-label="Votre réponse" autocapitalize="off" spellcheck="false"><button class="cta">Valider</button></form>`;
  return `<div class="voix"><button class="cta" id="voir">Voir la réponse<kbd>Espace</kbd></button></div>`;
}
const touchesReponse = (q, mode) => mode === 'choix' ? Object.fromEntries(q.choices.map((c, i) => [String(i + 1), 'r' + i])) : mode === 'voix' ? { ' ': 'voir' } : {};
// done(juste, ce qui a été répondu) ; appelé une seule fois.
function brancher(q, mode, done) {
  let fini = false;
  const finir = (juste, dit) => { if (fini) return; fini = true; stampTime(q); done(juste, dit); };
  if (mode === 'choix') q.choices.forEach((c, i) => { const b = $('r' + i); if (b) b.onclick = () => finir(c === q.good, c); });
  else if (mode === 'clavier') {
    $('saisie').onsubmit = e => { e.preventDefault(); const v = $('frappe').value.trim(); if (v) finir(reponseJuste(v, q), v); };
    setTimeout(() => $('frappe')?.focus(), 30);
  } else $('voir').onclick = () => {
    $('voir').parentElement.innerHTML = `<p class="answer"><small>Réponse</small>${esc(q.good)}</p><div class="row"><button class="ok" id="vrai">✓ J'avais bon<kbd>O</kbd></button><button class="ko" id="faux">✗ Faux<kbd>N</kbd></button></div>`;
    keys = { o: 'vrai', n: 'faux' };
    $('vrai').onclick = () => finir(true, q.good);
    $('faux').onclick = () => finir(false, '');
  };
  return finir;
}
// Colore les propositions une fois la réponse donnée.
function corriger(q, dit) {
  app.querySelectorAll('.choices button').forEach((b, i) => { b.disabled = true; if (q.choices[i] === q.good) b.classList.add('good'); else if (q.choices[i] === dit) b.classList.add('bad'); });
  app.querySelectorAll('.saisie input,.saisie button').forEach(e => e.disabled = true);
}
const enonce = q => `${q.img ? `<div class="image">${q.img}</div>` : ''}<p class="q">${esc(q.text)}</p>`;

/* ---------- Temps ---------- */
let jeton = 0;
const annuler = () => { jeton++; clearInterval(tick); };
// Action différée, abandonnée si la partie ou l'écran a changé, suspendue pendant une fenêtre ou la pause.
function plusTard(ms, fn) {
  const g = G, t = jeton;
  setTimeout(function f() { if (G !== g || t !== jeton) return; if (dlg.open || g.paused) return setTimeout(f, 300); fn(); }, ms);
}
function chrono(pas) {
  clearInterval(tick);
  const g = G;
  let last = Date.now();
  tick = setInterval(() => { const now = Date.now(), dt = now - last; last = now; if (G === g && !dlg.open && !g.paused) pas(dt); }, 100);
}
const horloge = (ms, total, cls = '') => `<div class="clock ${cls} ${ms <= 10000 ? 'low' : ''}" style="--p:${Math.max(0, ms / total * 100)}"><span>${Math.ceil(Math.max(0, ms) / 1000)}</span></div>`;
function majHorloge(el, ms, total) {
  if (!el) return;
  el.style.setProperty('--p', Math.max(0, ms / total * 100));
  el.firstElementChild.textContent = Math.ceil(Math.max(0, ms) / 1000);
  el.classList.toggle('low', ms <= 10000);
}
// Temps de réaction d'une IA, comme un humain : lire puis chercher.
// Le même temps « humain » que dans la Chaîne (lire, puis chercher) ; on se presse quand le chrono tourne.
const reflexion = (q, sait, presse = false) => {
  const choix = q.choices || [], t = thinkTime({ ...q, choices: choix }, sait ? choix.indexOf(q.good) : -1);
  return presse ? Math.round(Math.max(2500, t * .62)) : t;
};
const iaSait = (p, q, bonus = 0) => botKnows(p.bot, q) || Math.random() < bonus;
const hote = (texte) => host(esc(texte));
const dire = (...phrases) => phrases[Math.floor(Math.random() * phrases.length)];

/* ---------- Enregistrement et reprise ---------- */
function enregistrerJeu() {
  if (!G || !G.jeu) return;
  if (G.phase === 'fin') return drop(JEU_KEY(G.jeu));
  write(JEU_KEY(G.jeu), G);
}
function reprendreJeu(id) {
  const s = read(JEU_KEY(id), null);
  if (!s) return home();
  annuler(); setGame(id);
  G = s; G.paused = false; lastView = '';
  JEUX[id].reprendre();
}
const partiesDeJeux = () => Object.entries(JEUX).flatMap(([id, j]) => { const s = read(JEU_KEY(id), null); return s ? [['r-' + id, j.nom, j.resume(s)]] : []; });

/* ---------- Écran de préparation, commun ---------- */
const atouts = liste => `<ul class="atouts">${liste.map(a => `<li>${a}</li>`).join('')}</ul>`;
function preparer(id, erreur = '') {
  annuler(); G = null; setGame(id);
  const jeu = JEUX[id], o = optionsDe(id), noms = prefs.humans.slice(0, jeu.maxHumains);
  const seg = ([cle, titre, valeurs]) => `<h4>${titre}</h4><div class="seg">${valeurs.map(([v, l]) => `<button aria-pressed="${String(o[cle]) === String(v)}" data-a="opt" data-v="${cle}|${v}">${l}</button>`).join('')}</div>`;
  const extra = jeu.panneau?.(o, noms) || '';
  const ouvert = !!app.querySelector('details')?.open;
  screen('setup-' + id, `
  <button class="back" data-a="home">← Choisir un jeu</button>
  <section class="hero jeu-hero g-${id}">${jeu.scene()}<h1><span class="titre">${jeu.marque}</span><small class="inspire">Inspiré de « ${jeu.reel} »</small></h1><p class="sub">${jeu.accroche}</p>${atouts(jeu.atouts)}</section>
  <div class="setup trois">
    <section class="panel"><h3>1 · Les joueurs <span class="sub">${jeu.places(o)}</span></h3>
      <ul class="players">${noms.map((n, i) => `<li><div class="av" style="--h:${(195 + i * 47) % 360}">${esc(initials(n))}</div><input class="pname hname" data-i="${i}" value="${esc(n)}" maxlength="16" aria-label="Nom du joueur ${i + 1}" autocomplete="off" spellcheck="false">${noms.length > 1 ? `<button data-a="moins" data-v="${i}" aria-label="Retirer ${esc(n)}">✕</button>` : ''}</li>`).join('')}</ul>
      ${noms.length < jeu.maxHumains ? '<form class="addrow" id="ajout" style="margin-top:10px"><input type="text" id="nouveau" maxlength="16" placeholder="Ajouter un joueur" autocomplete="off" aria-label="Prénom à ajouter"><button>Ajouter</button></form>' : ''}
      ${jeu.sansIA ? '' : '<p class="sub" style="margin-top:8px">Les autres places sont tenues par des IA.</p>'}
    </section>
    ${catPanel(ouvert)}
    <section class="panel reglages"><h3>3 · La partie</h3>${jeu.options.map(seg).join('')}
      ${jeu.sansIA ? '' : `<h4>Force des IA</h4><div class="seg">${[['calm', 'Tranquilles'], ['adapt', 'À votre niveau'], ['strong', 'Redoutables']].map(([v, l]) => `<button aria-pressed="${prefs.ai === v}" data-a="ia" data-v="${v}">${l}</button>`).join('')}</div>`}
      ${extra}
    </section>
    <div class="startbar"><p class="error" role="alert">${esc(erreur)}</p><button class="cta" data-a="go">${jeu.bouton}</button></div>
  </div>`, {
    home,
    moins: i => { prefs.humans.splice(Number(i), 1); keep(); preparer(id); },
    opt: v => { const [cle, val] = v.split('|'); o[cle] = /^\d+$/.test(val) ? Number(val) : val; keep(); preparer(id); },
    ia: v => { prefs.ai = v; keep(); preparer(id); },
    go: () => themesBanque().length ? lancer(id) : preparer(id, prefs.themeMode ? 'Choisissez au moins un thème.' : 'Choisissez au moins une catégorie.'),
    ...catActions(() => preparer(id)),
    ...jeu.actions?.(() => preparer(id))
  });
  const form = $('ajout');
  if (form) form.onsubmit = e => {
    e.preventDefault();
    const n = $('nouveau').value.trim();
    if (!n) return;
    if (noms.some(x => x.toLowerCase() === n.toLowerCase())) return preparer(id, 'Ce prénom est déjà pris.');
    prefs.humans = [...noms, n]; keep(); preparer(id);
  };
}
document.addEventListener('change', e => {
  const champ = e.target.closest?.('.hname');
  if (!champ) return;
  const i = Number(champ.dataset.i), nom = champ.value.trim();
  if (!nom || prefs.humans.some((x, k) => k !== i && x.toLowerCase() === nom.toLowerCase())) { champ.value = prefs.humans[i]; return; }
  prefs.humans[i] = nom; keep();
  champ.closest('li').querySelector('.av').textContent = initials(nom);
});

function lancer(id) {
  annuler(); setGame(id);
  if (!themesBanque().length) return preparer(id, 'Choisissez au moins une catégorie.');
  const jeu = JEUX[id], o = optionsDe(id), noms = prefs.humans.slice(0, jeu.maxHumains);
  G = { jeu: id, cfg: { ...o, mode: 'qcm' }, players: [], log: [], phase: 'debut' };
  lastView = '';
  jeu.lancer(noms, o);
  effet('manche');
  regles(id, true);
}

function regles(id, auLancement) {
  const jeu = JEUX[id];
  if (auLancement && prefs.skipRules?.[id]) return;
  modal(`<h2>${jeu.nom}</h2><ul class="brief">${jeu.regles.map(l => `<li>${l}</li>`).join('')}</ul>
    ${auLancement ? '<label class="nomore"><input type="checkbox" id="nomore"> Ne plus afficher</label>' : ''}<div class="row"><button class="cta" data-close>${auLancement ? "C'est parti" : 'Compris'}</button></div>`);
  const avant = dlg.onclose;
  dlg.onclose = () => { if ($('nomore')?.checked) { (prefs.skipRules ||= {})[id] = true; keep(); } dlg.onclose = null; avant?.(); };
}

/* ---------- Affichage commun ---------- */
const vue = (nom, html, actions, touches) => screen(nom, `<div class="jeu-scene">${html}</div>`, actions, touches);
// Une transition 3D marque les grands moments.
const effet = nom => setTimeout(() => window.cine?.(nom));
// Qui joue : le même bandeau dans les cinq jeux, lisible d'un coup d'œil.
const auTour = (p, detail = '') => `<div class="au-tour ${p.bot ? 'ia' : ''}">${avatar(p)}<span><small>${p.bot ? 'Au tour de' : 'À vous de jouer'}</small><b>${esc(p.name)}</b></span>${detail ? `<em>${detail}</em>` : ''}</div>`;

function victoire(gagnant, texte, titre, exaequo) {
  annuler();
  G.phase = 'fin';
  drop(JEU_KEY(G.jeu));
  closeGame(G.jeu, gagnant.name, exaequo);
  vue('win', `<section class="panel center sacre"><p class="eyebrow">${JEUX[G.jeu].nom}</p>${exaequo ? exaequo.map(n => avatar(joueur(n), 'xl')).join('') : avatar(gagnant, 'xl')}<h2>${esc(titre || (exaequo ? `Égalité : ${exaequo.join(' et ')}` : `${gagnant.name} l'emporte !`))}</h2>
    <p class="sub">${texte}</p><div class="row"><button class="cta" data-a="bilan">Voir le bilan</button><button data-a="encore">Rejouer</button><button data-a="home">Choisir un jeu</button></div></section>`,
    { bilan: showBilan, encore: () => lancer(G.jeu), home });
  effet('couronne');
}
