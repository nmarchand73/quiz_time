/* ================= Illustrations ================= */
const ICONS = [
  'M12 3a9 9 0 1 0 .1 0M3 12h18M12 3c4 4 4 14 0 18M12 3c-4 4-4 14 0 18',
  'M3 9l9-6 9 6zM5.500 11.500v6M9.800 11.500v6M14.200 11.500v6M18.500 11.500v6M3 21h18',
  'M4 10h16v10H4zM4 10l1.500-5 15 1.500-.5 3.500M9 5.500l2 4.500M15 6l2 4M10 13v4l4-2z',
  'M12 3a9 9 0 1 0 0 18c2.500 0 1.500-2 1.500-3s.5-2 2.500-2h2c2 0 3-1.500 3-3.500C21 7 17 3 12 3zM7.500 11.500h.01M10 7.500h.01M15 7.500h.01',
  'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.700 3h10.600a2 2 0 0 0 1.700-3l-5-9V3M7.500 15h9',
  'M8 4h8v6a4 4 0 0 1-8 0zM8 6H4.500c0 3 1.500 5 4 5M16 6h3.500c0 3-1.500 5-4 5M12 14v4M8.500 21h7M9.500 18h5',
  'M9 18h6M10 21h4M12 3a6 6 0 0 1 3.500 11c-.5.5-.5 1-.5 2H9c0-1 0-1.500-.5-2A6 6 0 0 1 12 3',
  // Logique : pièce de puzzle.
  'M5 8h4a2.500 2.500 0 1 1 5 0h4v4a2.500 2.500 0 1 1 0 5v3H5v-5a2.500 2.500 0 1 0 0-4z'
];
const HELM = 'M12 7a5 5 0 1 0 .1 0M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.500 3.500M15.500 15.500L19 19M19 5l-3.500 3.500M8.500 15.500L5 19';
const WIND = 'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7';
const icon = (d, x, y, size, color = '#06101f', width = 2.2) =>
  `<path d="${d}" transform="translate(${x - size/2} ${y - size/2}) scale(${size/24})" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

// Phare dessiné autour de l'origine (pied de la tour).
const tower = color => `
  <g class="beams"><path d="M0-42L-120-70v56z" fill="url(#beamL)"/><path d="M0-42L120-70v56z" fill="url(#beamR)"/></g>
  <path d="M-12 6L-7.500-34h15L12 6z" fill="#f4f7ff"/>
  <path d="M-10.800-5h21.600l1.200 11h-24zM-9.200-19h18.400l1 9h-20.400zM-7.900-31h15.800l.5 5h-16.800z" fill="${color}"/>
  <path d="M0-34h7.500L12 6H2z" fill="#000" opacity=".16"/>
  <path d="M-3 6v-9a3 3 0 0 1 6 0v9z" fill="#0b1830"/>
  <rect x="-11" y="-38" width="22" height="4.500" rx="1.500" fill="#1c2c4a"/>
  <rect class="lantern" x="-6.500" y="-49" width="13" height="11" fill="#2a3b5c"/>
  <path d="M-2.200-49v11M2.200-49v11" stroke="#1c2c4a" stroke-width="1.400"/>
  <path d="M-10-48L0-59l10 11z" fill="${color}"/><circle cy="-60" r="2" fill="#f4f7ff"/>
  <circle class="halo" cy="-43" r="17" fill="url(#halo)"/>`;

const DEFS = `<defs>
  <radialGradient id="deep" cx="50%" cy="46%" r="65%"><stop offset="0" stop-color="#1f7f8a"/><stop offset=".6" stop-color="#11525f"/><stop offset="1" stop-color="#0a3240"/></radialGradient>
  <radialGradient id="halo"><stop offset="0" stop-color="#fff7cf"/><stop offset=".35" stop-color="#ffd15c" stop-opacity=".85"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/></radialGradient>
  <linearGradient id="beamL" x1="1" x2="0"><stop offset="0" stop-color="#ffe7a3" stop-opacity=".75"/><stop offset="1" stop-color="#ffe7a3" stop-opacity="0"/></linearGradient>
  <linearGradient id="beamR" x1="0" x2="1"><stop offset="0" stop-color="#ffe7a3" stop-opacity=".75"/><stop offset="1" stop-color="#ffe7a3" stop-opacity="0"/></linearGradient>
</defs>`;

// Petite marine nocturne pour le menu, l'accueil et la victoire.
const scene = () => `<svg class="scene" viewBox="0 0 320 160" aria-hidden="true">${DEFS}
  <rect width="320" height="160" rx="16" fill="url(#deep)"/>
  ${[[24,22],[52,48],[88,16],[128,36],[196,20],[232,52],[296,70],[170,60],[40,80],[268,14]].map(([x,y],i) => `<circle class="star" style="animation-delay:-${i*.7}s" cx="${x}" cy="${y}" r="${1 + i%2*.6}" fill="#fff"/>`).join('')}
  <circle cx="264" cy="36" r="17" fill="#fff1c4"/><circle cx="256" cy="31" r="15" fill="#1a6a78"/>
  <path d="M0 112q20-9 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0V160H0z" fill="#0d4250"/>
  <path d="M112 132q18-24 46-22t48 22z" fill="#1d2f4f"/>
  <g class="lit" transform="translate(160 108) scale(1.25)">${tower('#ff5a67')}</g>
  <g class="bob"><path d="M52 122h36l-7 10H60z" fill="#e9eefc"/><path d="M70 92v28H52z" fill="#41e2ff"/><path d="M73 98v22h15z" fill="#ffb547"/></g>
  <path class="surf" d="M-40 138q20-9 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V160H-40z" fill="#11586a" opacity=".9"/>
  <path class="surf two" d="M-40 148q20-8 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V160H-40z" fill="#177082"/>
</svg>`;

const chainScene = () => `<svg class="scene" viewBox="0 0 320 160" aria-hidden="true">
  <rect width="320" height="160" rx="16" fill="#12070c"/>
  <path d="M40 0h26l44 140H-12zM254 0h26l52 140H210z" fill="#e9eefb" opacity=".1"/>
  <ellipse cx="160" cy="142" rx="140" ry="16" fill="none" stroke="#e9eefb" opacity=".35"/><ellipse cx="160" cy="142" rx="100" ry="10" fill="none" stroke="#e9eefb" opacity=".25"/>
  <g fill="none" stroke-width="13" stroke-linecap="round" transform="translate(160 68)">
    <rect x="-92" y="-22" width="86" height="46" rx="23" stroke="#e9eefb"/>
    <path d="M30-22H6a23 23 0 0 0 0 46h14M56-22h13a23 23 0 0 1 0 46H49" stroke="#ff2e4d"/>
    <path d="M32-40l5 12M52 42l-6-12M45-42v10" stroke="#ff2e4d" stroke-width="4"/></g>
  ${[60,110,160,210,260].map((x,i) => `<circle cx="${x}" cy="${122 + Math.abs(i-2)*3}" r="9" fill="hsl(${195+i*47} 80% 65%)"/><path d="M${x-9} ${134 + Math.abs(i-2)*3}h18l-4 14h-10z" fill="#3a1520"/>`).join('')}
</svg>`;

/* ================= Menu des jeux ================= */
function home() {
  clearInterval(tick); G = null; setGame('home');
  const auto = soloDefault(), n = prefs.names.length, human = prefs.names.some(x => !isBot(x)), quick = [];
  if (auto || human && n >= 3) quick.push('<button data-a="qchain">▶ La Chaîne brisée</button>');
  if (auto || human && n >= 1 && n <= 6) quick.push('<button data-a="qboard">▶ Les Six Phares</button>');
  const saved = savedGames();
  screen('home', `
  <section class="hero"><p class="eyebrow">Soirée quiz</p><h1>Quel <span>jeu</span> ?</h1></section>
  ${saved.length ? `<div class="quick resume"><small>Partie en cours</small><div>${saved.map(([a, t, d]) => `<button data-a="${a}">⏵ Reprendre ${t}<span>${esc(d)}</span></button>`).join('')}</div></div>` : ''}
  ${quick.length ? `<div class="quick">${auto && !prefs.duo ? '' : `<small>Nouvelle partie avec les mêmes joueurs (${esc(prefs.names.join(', '))})</small>`}<div>${quick.join('')}</div></div>` : ''}
  <div class="games">
    <button class="g-chain" data-a="chain">${chainScene()}<b>La Chaîne brisée<small class="inspire">Inspiré de « Le Maillon faible »</small></b><span>Remplissez la cagnotte, votez, éliminez. Un seul l'emporte.</span><em>Jouer</em></button>
    <button class="g-board" data-a="board">${scene()}<b>Les Six Phares<small class="inspire">Inspiré de « Trivial Pursuit »</small></b><span>Lancez le dé, parcourez la roue, allumez les six phares.</span><em>Jouer</em></button>
    ${Object.entries(JEUX).map(([id, j]) => `<button class="g-jeu g-${id}" style="--j:${j.couleur}" data-a="j-${id}">${j.scene()}<b>${j.nom}<small class="inspire">Inspiré de « ${j.reel} »</small></b><span>${j.accroche}</span><em>Jouer</em></button>`).join('')}
  </div>
  ${read(PALMARES_KEY, null) ? '<div class="quick"><div><button data-a="palmares">🏆 Palmarès</button></div></div>' : ''}
  <p class="count-qs">${BANK.qs.length.toLocaleString('fr-FR')} questions</p>`,
  { chain: () => setup(), board: () => plSetup(), palmares: () => showPalmares(), qchain: replay, qboard: () => { plSetup(); plStart(); }, rchain: resumeChain, rboard: resumeBoard,
    ...Object.fromEntries(Object.keys(JEUX).flatMap(id => [['j-' + id, () => preparer(id)], ['r-' + id, () => reprendreJeu(id)]])) });
}

const EMBLEMS = {
  home: '<circle cx="16" cy="16" r="15" fill="#2b2f5c"/><path d="M11.5 12a4.500 4.500 0 1 1 6.500 4c-1.500.8-2 1.500-2 3" fill="none" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="24.500" r="2" fill="#ffd166"/>',
  chain: '<circle cx="16" cy="16" r="15" fill="#1c0a10"/><g fill="none" stroke-width="3.200" stroke-linecap="round"><rect x="5" y="11" width="13" height="10" rx="5" stroke="#e9eefb"/><path d="M20 11h-2a5 5 0 0 0 0 10h2M24 11a5 5 0 0 1 0 10" stroke="#ff2e4d"/></g>',
  board: '<circle cx="16" cy="16" r="15" fill="#0f5663"/><circle cx="16" cy="16" r="14" fill="none" stroke="#d9a441" stroke-width="1.500"/><path d="M14 13L4 9v7zM18 13l10-4v7z" fill="#ffe7a3" opacity=".8"/><path d="M13 27l1.500-14h3L19 27z" fill="#fbf3dd"/><path d="M13.700 20h4.600l.4 3.500h-5.400z" fill="#e0573f"/><rect x="13.500" y="9.500" width="5" height="3.500" fill="#ffd166"/><path d="M12.500 9.500L16 5.500l3.500 4z" fill="#e0573f"/>'
};

function setGame(name) {
  game = name;
  document.body.classList.toggle('archipel', name === 'board');
  document.body.classList.toggle('chaine', name === 'chain');
  document.body.classList.toggle('menu', name === 'home');
  document.body.classList.toggle('jeu', !!JEUX[name]);
  Object.keys(JEUX).forEach(id => document.body.classList.toggle('jeu-' + id, name === id));
  const [brand, title] = JEUX[name] ? [JEUX[name].marque, JEUX[name].nom] : { home: ['Jeux de <b>questions</b>', 'Jeux de questions'], chain: ['La Chaîne <b>brisée</b>', 'La Chaîne brisée — le quiz à élimination'], board: ['Les Six <b>Phares</b>', 'Les Six Phares — le jeu de plateau'] }[name];
  const emblem = JEUX[name]?.embleme || EMBLEMS[name];
  document.querySelector('.brand').innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${emblem}</svg><span>${brand}</span>`;
  let fav = document.querySelector('link[rel=icon]');
  if (!fav) document.head.append(fav = Object.assign(document.createElement('link'), { rel: 'icon' }));
  fav.href = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${emblem}</svg>`);
  document.title = title;
  $('help').hidden = name === 'home';
}

/* ================= Les Six Phares ================= */
// Les six catégories sont définies dans data/familles.json.
const FAMILIES = __FAMILIES__;
// Les thèmes inconnus (questions importées) rejoignent « Sports et loisirs ».
// Les thèmes fourre-tout (famille 6) ne sont posés que dans La Chaîne brisée.
const GENERAL = ['Culture générale', 'Vie quotidienne', 'Pays du monde'];
// Les soirées à thème sont des banques à part : jamais mêlées aux catégories ordinaires.
const isPack = cat => BANK.packs.includes(cat);
// Les noms d'un thème sont donnés dans l'ordre des couleurs du jeu original (bleu, rose, jaune,
// violet, vert, orange) ; la roue suit l'ordre des familles (bleu, jaune, rose, violet, vert, orange).
const SUB_OF_SLOT = [0,2,1,3,4,5];
const catLabel = i => { const name = BANK.cats[BANK.qs[i][0]]; return isPack(name) ? `${name} · ${BANK.sub[name][BANK.subOf[i]]}` : name; };
// Aux Six Phares, une soirée porte sur un seul thème, comme une édition : ses six catégories sont les six couleurs.
// Dans la Chaîne, on peut en cumuler plusieurs.
const chosenPacks = () => !prefs.themeMode ? [] : BANK.packs.filter(n => game === 'board' ? n === (prefs.boardPack || (prefs.packs || [])[0]) : (prefs.packs || []).includes(n));
// Pictos des catégories à thème (traits, dans un carré de 24).
const PICTO = {
  blason: 'M4 3h16v9c0 5-4 8-8 9-4-1-8-4-8-9zM12 7l1.400 3 3.100.4-2.300 2.100.6 3.100-2.800-1.600-2.800 1.600.6-3.100-2.300-2.100 3.100-.4z',
  ampoule: 'M9 18h6M10 21h4M8 14.500A6 6 0 1 1 16 14.500c-1 .9-1 2-1 3.500H9c0-1.500 0-2.600-1-3.500z',
  micro: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM6 11a6 6 0 0 0 12 0M12 17v4M8 21h8',
  guitare: 'M14 10l6-6M18 3l3 3M13 9c-2-1-4 0-4.500 2-2 0-5 1-5 4.500S6 21 9 20s3-3 3.500-4.500c2-.5 3.500-2.500 2.500-4.500zM8.500 15a1 1 0 1 0 .01 0',
  lyre: 'M7 3c-3 5-3 11 2 13h6c5-2 5-8 2-13M9 16l-1 5h8l-1-5M10 6v10M14 6v10M8 6h8',
  marteau: 'M13 4l7 7-3 3-7-7zM11.500 8.500L3 17l4 4 8.500-8.500M13 4c-3-2-6-1-8 1l5 2',
  scie: 'M3 8h14l4 4v4l-2-2-2 2-2-2-2 2-2-2-2 2-2-2-2 2-2-2zM3 8v6',
  eclair: 'M13 2L4 14h7l-1 8 9-12h-7z',
  goutte: 'M12 3c4 5 7 8 7 12a7 7 0 0 1-14 0c0-4 3-7 7-12zM9 15a3 3 0 0 0 3 3',
  rouleau: 'M4 4h14v6H4zM18 6h3v7h-9v3M10.500 16h3v6h-3z',
  briques: 'M3 5h18v14H3zM3 9.500h18M3 14.500h18M9 5v4.500M15 9.500v5M9 14.500V19',
  journal: 'M4 5h13v14H5a1 1 0 0 1-1-1zM17 9h3v8.500a1.500 1.500 0 0 1-3 0M7 8h7M7 12h7M7 15.500h4',
  tele: 'M3 7h18v12H3zM8 3l4 4 4-4M8 22h8',
  mode: 'M8 4L3 7l2 5 2-1v9h10v-9l2 1 2-5-5-3c-.5 2-2 3-4 3S8.500 6 8 4z',
  etoile: 'M12 3l2.700 5.800 6.300.7-4.700 4.300 1.300 6.200L12 16.800 6.400 20l1.300-6.200L3 9.500l6.300-.7z',
  note: 'M9 18V5l11-2v13M9 18a3 2.500 0 1 1-6 0 3 2.500 0 0 1 6 0M20 16a3 2.500 0 1 1-6 0 3 2.500 0 0 1 6 0',
  coupe: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1.500 4.500 3.500 5M17 6h3c0 3-1.500 4.500-3.500 5M12 14v4M8 21h8M9.500 18h5',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M3 12h18M12 3c-6 5-6 13 0 18M12 3c6 5 6 13 0 18',
  sablier: 'M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9',
  palette: 'M12 3a9 9 0 1 0 0 18c2 0 1.500-2.500 2.500-3.500s6.500 1 6.500-4.500S17 3 12 3zM7.500 12h.01M9 7.500h.01M14 7h.01M17.500 10h.01',
  livre: 'M12 6c-2-2-6-2-9-1v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v14',
  atome: 'M12 12h.01M3 12c0-2.200 4-4 9-4s9 1.800 9 4-4 4-9 4-9-1.800-9-4M7.500 4.200c1.900-1.100 5.400 1.500 8 5.800s3.200 8.700 1.300 9.800-5.400-1.500-8-5.800-3.200-8.700-1.300-9.800',
  feuille: 'M5 19C4 9 11 4 20 4c0 10-6 16-15 15zM5 19c3-5 6-8 10-10',
  ballon: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 8l4 3-1.500 4.500h-5L8 11zM12 8V3.500M16 11l4.500-1.500M14.500 15.500l2.500 4M9.500 15.500L7 19.500M8 11L3.500 9.500',
  casque: 'M4 17v-5a8 8 0 0 1 16 0v5M4 14h3v6H4zM17 14h3v6h-3z',
  ecrans: 'M14 15H3V5h15v3M6 19h6M9 15v4M15 10h6v11h-6zM18 18h.01',
  porteVoix: 'M3 10v4h3l9 5V5l-9 5zM18 9a4 4 0 0 1 0 6M7 14l1.500 6h3L10 15.500',
  diese: 'M10 3L8 21M17 3l-2 18M4 8.500h17M3 15.500h17',
  ondes: 'M3 9a13 13 0 0 1 18 0M6 12.500a9 9 0 0 1 12 0M9 16a4.500 4.500 0 0 1 6 0M12 19.500h.01',
  manette: 'M7 8h10a5 5 0 0 1 4.500 7c-.8 3-3 3-5 0h-9c-2 3-4.200 3-5 0A5 5 0 0 1 7 8zM8 10.500v3M6.500 12h3M15.500 11h.01M17.500 13h.01',
  vaisseau: 'M12 2l2 9 8 6v2l-8-3-1 5h-2l-1-5-8 3v-2l8-6z',
  masque: 'M4 4h16v8a8 8 0 0 1-16 0zM8 9h2M14 9h2M8.500 14c2 2 5 2 7 0',
  sabre: 'M4 20l5-5M7.500 13.500l3 3M10 14l10-10',
  eclats: 'M12 3v18M3 12h18M6 6l12 12M18 6L6 18',
  planete: 'M12 6a6 6 0 1 0 0 12 6 6 0 1 0 0-12M6.500 14.500C3 16 1.500 17 2.500 18s5.500 0 11-3 9-6.500 8-8-3-1-4.500-.5',
  droide: 'M7 10a5 5 0 0 1 10 0v9H7zM7 12h10M12 8h.01M10 15.500h4M7 16l-3 5M17 16l3 5',
  projecteur: 'M8 4a3.500 3.500 0 1 0 .01 0M16 6a2.500 2.500 0 1 0 .01 0M3 12h13v9H3zM16 15l5-3v9l-5-3',
  vinyle: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6M12 12h.01',
  cassette: 'M3 6h18v12H3zM8 9a2 2 0 1 0 .01 0M16 9a2 2 0 1 0 .01 0M7 18l2-3h6l2 3',
  clap: 'M4 10h16v10H4zM4 10l1.500-5 15 1.500-.5 3.500M9 5.500l2 4.500M15 6l2 4',
  lunettes: 'M3 8h18v8h-6l-2-3h-2l-2 3H3zM3 8l2-4M21 8l-2-4',
  cadeau: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 7 6 7 4.500S10 2 12 7c2-5 5-4 5-2.500S15 7 12 7',
  noeud: 'M3 7l8 3.500v3L3 17zM21 7l-8 3.500v3l8 3.500zM11 9.500h2v5h-2z',
  bobine: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 6.500a1.500 1.500 0 1 0 .01 0M12 14.500a1.500 1.500 0 1 0 .01 0M8 10.500a1.500 1.500 0 1 0 .01 0M16 10.500a1.500 1.500 0 1 0 .01 0',
  voiture: 'M5 17H3v-5l3-1 2-4h8l3 4 2 1v4h-2M9.500 17h5M7 15a2 2 0 1 0 .01 0M17 15a2 2 0 1 0 .01 0M6 11h13M12 7v4',
  montre: 'M12 6a6 6 0 1 0 0 12 6 6 0 1 0 0-12M9 7l1-5h4l1 5M9 17l1 5h4l1-5M12 9v3l2 2',
  repere: 'M12 22s7-7 7-12.500a7 7 0 0 0-14 0C5 15 12 22 12 22zM12 7a2.500 2.500 0 1 0 .01 0',
  rideaux: 'M3 3h18M4 3v18c4-2 6-9 6-18M20 3v18c-4-2-6-9-6-18',
  soucoupe: 'M2 13c0-2 4.500-4 10-4s10 2 10 4-4.500 4-10 4-10-2-10-4zM7 9.500C7 6 9 4 12 4s5 2 5 5.500M7 20l1-3M17 20l-1-3M12 17v4',
  loupe: 'M10.500 4a6.500 6.500 0 1 0 .01 0M15.500 15.500L21 21',
  empreinte: 'M5 11a7 7 0 0 1 14 0v3M8 20c1-3 1-6 1-9a3 3 0 0 1 6 0c0 4 0 7-1 10M12 11c0 4 0 7-2 10M5 15v2M18 17l-1 3',
  loup: 'M3 8c4-2 14-2 18 0 0 5-2 8-5 8-2 0-3-2-4-2s-2 2-4 2c-3 0-5-3-5-8zM7 11h2M15 11h2',
  puce: 'M7 7h10v10H7zM10 10h4v4h-4zM9 7V3M15 7V3M9 21v-4M15 21v-4M7 9H3M7 15H3M21 9h-4M21 15h-4',
  engrenage: 'M12 8.500a3.500 3.500 0 1 0 .01 0M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  bulle: 'M3 4h18v12H11l-5 5v-5H3zM7 8.500h10M7 12h7',
  cape: 'M8 3h8l4 17-8-4-8 4zM9 3a3 3 0 0 0 6 0',
  plume: 'M20 3C12 4 7 9 6 17l-2 4 4-2c8-1 11-7 12-16zM6 17l8-8',
  torii: 'M3 5c6 2 12 2 18 0M5 10h14M7 6v15M17 6v15M12 6v4',
  antenne: 'M7 3l5 6 5-6M4 9h16v12H4zM8 13h5v4H8zM16.500 13h.01M16.500 17h.01',
  tablette: 'M7 3h10v18H7zM11 18h2M10.500 9l4 2.500-4 2.500z',
  spirale: 'M12 12a1.500 1.500 0 1 1 1.500 1.500c-2 .5-4-1-4-3a4.500 4.500 0 0 1 4.500-4.500c3.500 0 5.500 2.500 5.500 6a7.500 7.500 0 0 1-7.500 7.500c-5 0-8.500-3.500-8.500-8.500',
  toon: 'M4 6h16v13H4zM8 2l4 4 4-4M9 12h.01M15 12h.01M9 15c2 2 4 2 6 0',
  grotte: 'M3 20c0-9 4-15 9-15s9 6 9 15zM9 20c0-4 1-6 3-6s3 2 3 6',
  chateau: 'M4 21V8h3v3h3V8h4v3h3V8h3v13zM10 21v-4a2 2 0 0 1 4 0v4M5.500 8V4',
  bougie: 'M9 10h6v11H9zM12 10V8M12 8c-2-1-2-3 0-6 2 3 2 5 0 6M6 21h12',
  hautForme: 'M7 4h10v13H7zM3 17h18v3H3zM7 13h10',
  fusee: 'M12 2c4 3 5 8 4 13H8C7 10 8 5 12 2zM12 8.500a1.500 1.500 0 1 0 .01 0M8 13l-3 5h4M16 13l3 5h-4M10.500 18l1.500 4 1.500-4',
  raisin: 'M8 8a2.200 2.200 0 1 0 .01 0M13 8a2.200 2.200 0 1 0 .01 0M10.500 12.500a2.200 2.200 0 1 0 .01 0M15.500 12.500a2.200 2.200 0 1 0 .01 0M13 17a2.200 2.200 0 1 0 .01 0M12 8V3c2 0 4 0 5 2',
  bouteille: 'M10 2h4v6c2 1 3 2.500 3 4.500V22H7v-9.500C7 10.500 8 9 10 8zM7 14h10M7 18h10',
  tonneau: 'M6 3h12c3 6 3 12 0 18H6C3 15 3 9 6 3zM4.500 8h15M4.500 16h15M12 3v18',
  verreArt: 'M7 3h10c0 6-2 9-5 9S7 9 7 3zM12 12v8M8 21h8M7.500 7h9',
  fiole: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9',
  assiette: 'M12 5a7 7 0 1 0 0 14 7 7 0 1 0 0-14M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6M2 4v5a1.500 1.500 0 0 0 3 0V4M3.500 4v16M21 4c-2 1-2.500 4-2 8h2v8',
  couronne: 'M3 18L4 7l5 4 3-7 3 7 5-4 1 11zM4 21h16',
  grimoire: 'M5 3h13v18H7a2 2 0 0 1-2-2zM5 19a2 2 0 0 1 2-2h11M11.500 7l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1z',
  pomme: 'M12 8c-3-3-8-1-8 4s4 10 8 8c4 2 8-3 8-8s-5-7-8-4zM12 8c0-3 1-5 4-5',
  ronde: 'M12 3a2.500 2.500 0 1 0 .01 0M5 14a2.500 2.500 0 1 0 .01 0M19 14a2.500 2.500 0 1 0 .01 0M7 13l3-5M17 13l-3-5M8 17h8',
  clef: 'M7 8a4 4 0 1 0 .01 0M10 11l10 10M17 18l2-2M14 15l2-2',
  palais: 'M3 21V11l3-3 3 3v3l3-8 3 8v-3l3-3 3 3v10zM12 6V2l3 1-3 1M10.500 21v-3a1.500 1.500 0 0 1 3 0v3'
};
const PICTO_OF = {
  'Logos et emblèmes': 'blason', 'Slogans et publicités': 'porteVoix', 'Mode et luxe': 'mode', 'Alimentation et boissons': 'assiette', 'Auto, tech et objets': 'voiture', 'Origines et fondateurs': 'ampoule',
  'Chanson française': 'micro', 'Pop et rock internationaux': 'guitare', 'Classique et opéra': 'lyre', 'Jazz, blues et rap': 'casque', 'Instruments et solfège': 'note', 'Musiques de films et de scène': 'clap',
  'Outils': 'marteau', 'Bois et matériaux': 'scie', 'Électricité': 'eclair', 'Plomberie et chauffage': 'goutte', 'Peinture et décoration': 'rouleau', 'Maçonnerie et isolation': 'briques',
  'Actualités': 'journal', 'Divertissement': 'tele', 'Divertissements': 'tele', 'La vie des années 80': 'mode', 'La vie des années 90': 'mode',
  'Célébrités': 'etoile', 'En musique': 'note', "C'est du sport": 'coupe',
  'Géographie': 'globe', 'Histoire': 'sablier', 'Art et littérature': 'palette', 'Arts et littérature': 'livre',
  'Science et technologie': 'atome', 'Sciences et nature': 'feuille', 'Sports et loisirs': 'ballon',
  'Playlist': 'casque', 'Accro des écrans': 'ecrans', "Bulletin d'infos": 'porteVoix', '#Culture': 'diese', 'Le tour du web': 'ondes', 'Jeux et sports': 'manette',
  'Technologie': 'vaisseau', 'Scènes et personnages': 'masque', 'Star Wars/Histoire': 'sabre', 'Divers': 'eclats', 'Lieux et décors': 'planete', 'Droïdes et créatures': 'droide',
  'Avant 1960': 'projecteur', 'Années 60 et 70': 'vinyle', 'Années 80': 'cassette', 'Années 90': 'clap', 'Années 2000': 'lunettes', 'Surprises': 'cadeau',
  'Acteurs et personnages': 'noeud', 'Films': 'bobine', 'Véhicules': 'voiture', 'Armes et gadgets': 'montre', 'Lieux': 'repere', 'Les coulisses': 'rideaux',
  'Préhistoire et Antiquité': 'grotte', 'Moyen Âge': 'chateau', 'De la Renaissance aux Lumières': 'bougie', 'XIXe siècle': 'hautForme', 'XXe siècle': 'fusee',
  'Géographie des vins': 'raisin', 'Les crus': 'bouteille', 'Histoire du vin': 'tonneau', 'Arts et vins': 'verreArt', 'Sciences et vin': 'fiole', 'Accords gourmets': 'assiette',
  'Héros et héroïnes': 'couronne', 'Il était une fois': 'grimoire', 'Les méchants': 'pomme', 'La ronde des personnages': 'ronde', 'Décors et accessoires': 'clef', 'Le monde magique de Disney': 'palais',
  'Romans et auteurs': 'livre', 'Films cultes': 'clap', 'Séries télé': 'tele', 'BD, mangas et jeux vidéo': 'manette', 'Mondes et créatures': 'soucoupe', 'Temps X': 'sablier',
  'Informatique': 'puce', 'Internet': 'ondes', 'Langages et logiciels': 'engrenage', 'Intelligence artificielle': 'droide', 'Jeux vidéo': 'manette', 'Univers cultes': 'eclats',
  'Grands classiques': 'etoile', 'Années 70-80': 'tele', 'Des années 90 à nos jours': 'tablette', 'Animation japonaise': 'torii', "Cinéma d'animation": 'bobine', 'Voix et génériques': 'note',
  'Avant les années 80': 'antenne', 'Années 2010-2026': 'tablette', '4e Dimension': 'spirale',
  'École franco-belge': 'bulle', 'Héros et personnages': 'masque', 'Auteurs et dessinateurs': 'plume', 'Mangas': 'torii', 'Comics': 'cape', "BD à l'écran": 'clap',
  'Films à suspense': 'bobine', 'Séries policières': 'tele', 'Détectives et enquêteurs': 'loupe', 'Criminels de fiction': 'loup', 'Indices et police scientifique': 'empreinte'
};
const pictoOf = (pack, cat) => PICTO[PICTO_OF[`${pack}/${cat}`] || PICTO_OF[cat]] || packIcon(pack);
// La légende des couleurs d'un thème, dans l'ordre des cases de la roue.
const colorKey = (pack, lit) => `<ul class="key">${[0,1,2,3,4,5].map(k => `<li class="${lit?.has(k) ? 'lit' : ''}" style="--c:${FAMILIES[k].color}"><svg viewBox="0 0 24 24"><path d="${pictoOf(pack, BANK.sub[pack][SUB_OF_SLOT[k]])}"/></svg>${BANK.sub[pack][SUB_OF_SLOT[k]]}</li>`).join('')}</ul>`;
function activeCats() {
  const packs = chosenPacks();
  return new Set(BANK.cats.map((c,i) => (prefs.themeMode ? packs.includes(c) : !isPack(c) && !prefs.off.includes(c)) ? i : -1).filter(i => i >= 0));
}
const PACK_STYLE = {
  'Les marques': ['#2dd4bf', 'M3 12V4h8l10 10-7 7zM7.500 8.500h.01'],
  'Chanson et musiques': ['#ff8fab', 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM6 11a6 6 0 0 0 12 0M12 17v4M8 21h8'],
  'Bricolage': ['#d9a066', 'M14 6a4.500 4.500 0 0 1 6-1l-3 3 1 2 2 1 3-3a5 5 0 0 1-7 6L8 22l-4-4 8-8a5 5 0 0 1 2-4z'],
  'Nos années 80': ['#ff5fa2', 'M3 8h18v10H3zM7 13a1.500 1.500 0 1 0 .1 0M17 13a1.500 1.500 0 1 0 .1 0M8 8l9-4'],
  'Nos années 90': ['#7ddc5a', 'M5 3h12l3 3v15H5zM8 3v6h8V3M8 21v-6h9v6'],
  'Années 2000': ['#5bc8ff', 'M8 3h8v18H8zM10 6h4M12 17.500h.1'],
  'Années 2010-2026': ['#b58bff', 'M4 4h16v13H9l-5 4zM8 9h8M8 13h5'],
  'Star Wars': ['#ffd54a', 'M12 2l2.500 7.500L22 12l-7.500 2.500L12 22l-2.500-7.500L2 12l7.500-2.500z'],
  'Cinéma en France': ['#ff7a59', 'M4 10h16v10H4zM4 10l1.500-5 15 1.500-.5 3.500M9 5.500l2 4.500M15 6l2 4'],
  'Gastronomie en France': ['#ffb347', 'M7 3v8M4.500 3v5a2.500 2.500 0 0 0 5 0V3M7 11v10M17 3c-2 1-3 4-3 8h3zM17 11v10'],
  'James Bond': ['#c9d3e6', 'M12 4a8 8 0 1 0 .1 0M12 1v6M12 17v6M1 12h6M17 12h6'],
  'Histoire de France': ['#6f9bff', 'M3 18L4 7l5 4 3-7 3 7 5-4 1 11zM4 21h16'],
  'Vins': ['#c0486e', 'M7 3h10c0 6-2 9-5 9S7 9 7 3zM12 12v8M8 21h8M7.500 7h9'],
  'Science-Fiction': ['#8cf27a', 'M2 13c0-2 4.500-4 10-4s10 2 10 4-4.500 4-10 4-10-2-10-4zM7 9.500C7 6 9 4 12 4s5 2 5 5.500M7 20l1-3M17 20l-1-3M12 17v4'],
  'Thrillers': ['#ff5d5d', 'M10.500 4a6.500 6.500 0 1 0 .01 0M15.500 15.500L21 21'],
  'Culture geek': ['#7aa2ff', 'M7 7h10v10H7zM10 10h4v4h-4zM9 7V3M15 7V3M9 21v-4M15 21v-4M7 9H3M7 15H3M21 9h-4M21 15h-4'],
  'BD': ['#ffa04d', 'M3 4h18v12H11l-5 5v-5H3zM7 8.500h10M7 12h7'],
  'Séries TV': ['#e879f9', 'M7 3l5 6 5-6M4 9h16v12H4zM8 13h5v4H8zM16.500 13h.01M16.500 17h.01'],
  'Dessins animés': ['#ffe14d', 'M4 6h16v13H4zM8 2l4 4 4-4M9 12h.01M15 12h.01M9 15c2 2 4 2 6 0'],
  'Disney': ['#4fd6d0', 'M3 21V11l3-3 3 3v3l3-8 3 8v-3l3-3 3 3v10zM12 6V2l3 1-3 1M10.500 21v-3a1.500 1.500 0 0 1 3 0v3']
};
const packColor = n => PACK_STYLE[n]?.[0] || '#cbd5e8';
const packIcon = n => PACK_STYLE[n]?.[1] || ICONS[6];
const familyOf = cat => { if (isPack(cat)) return 8; if (GENERAL.includes(cat)) return 6; const k = FAMILIES.findIndex(f => f.themes.includes(cat)); return k < 0 ? 5 : k; };

/* Plateau en roue : 42 cases sur le pourtour (dont 6 phares et 12 « relancez »), 6 rayons de 5 cases, un port central. */
const HQ = [0,5,1,2,4,3];
const SEA = (() => {
  const nodes = [], edges = [];
  const at = (deg, r) => [300 + r * Math.cos(deg * Math.PI / 180), 300 + r * Math.sin(deg * Math.PI / 180)];
  const add = (deg, r, extra) => { const [x, y] = at(deg, r); return nodes.push({ x, y, next: [], ...extra }) - 1; };
  const link = (a, b) => { nodes[a].next.push(b); nodes[b].next.push(a); edges.push([a, b]); };
  // Couleurs relevées sur le plateau original. HQ : les phares, dans le sens des aiguilles d'une montre
  // (bleu, orange, jaune, rose, vert, violet) ; les autres cases se comptent à partir de leur phare.
  const color = (p, step) => HQ[(p + step) % 6];
  for (let k = 0; k < 6; k++) {
    const top = -90 + 60 * k;
    add(top, 262, { fam: HQ[k], light: true, a0: top - 6, a1: top + 6 });
    [3, null, 2, 5, null, 4].forEach((step, i) => {
      const deg = top + 10 + 8 * i;
      add(deg, 262, { a0: deg - 4, a1: deg + 4, ...(step === null ? { wind: true } : { fam: color(k, step) }) });
    });
  }
  for (let i = 0; i < 42; i++) link(i, (i + 1) % 42);
  const ends = [0,1,2,3,4,5].map(k => [3, 4, 2, 1, 5].reduce((prev, step, i) => {
    const id = add(-90 + 60 * k, 231 - 33.8 * (i + .5), { fam: color(k, step), spoke: k, r: 231 - 33.8 * (i + .5) });
    link(prev, id);
    return id;
  }, 7 * k));
  const hub = add(0, 0, { hub: true });
  ends.forEach(id => link(id, hub));
  return { nodes, edges, hub, lights: [0,1,2,3,4,5].map(k => 7 * k) };
})();

// Nombre de pas entre deux cases (pour le cap des IA).
function steps(from, to) {
  const seen = new Map([[from, 0]]), queue = [from];
  while (queue.length) {
    const n = queue.shift();
    if (n === to) break;
    SEA.nodes[n].next.forEach(m => { if (!seen.has(m)) { seen.set(m, seen.get(n) + 1); queue.push(m); } });
  }
  return seen.get(to);
}

// Toutes les arrivées possibles en exactement `steps` pas, sans demi-tour immédiat : arrivée → chemin.
function reachable(from, steps) {
  const out = new Map();
  const walk = (node, path, left) => {
    if (!left) { if (!out.has(node)) out.set(node, path); return; }
    SEA.nodes[node].next.forEach(n => { if (n !== path.at(-2)) walk(n, [...path, n], left - 1); });
  };
  walk(from, [from], steps);
  return out;
}

function plDraw(fam) {
  const lit = G.cur.lit.size;
  // La question finale reste de niveau moyen en mode progressif.
  const level = pickLevel(G.cfg.level, lit >= G.cfg.goal ? .5 : lit / G.cfg.goal);
  const key = fam + '/' + level;
  if (!G.pools[key]?.length) {
    const inFamily = i => G.packs ? BANK.cats[BANK.qs[i][0]] === famAt(fam).pack && (G.packs.length > 1 || BANK.subOf[i] === SUB_OF_SLOT[fam])
      : familyOf(BANK.cats[BANK.qs[i][0]]) === G.slots[fam];
    const all = BANK.qs.map((q,i) => i).filter(inFamily);
    const tries = [[G.cfg.cats, level], [G.cfg.cats, null], [null, level], [null, null]];
    let match = [];
    for (const [cats, lv] of tries) {
      match = all.filter(i => accepts(i, cats) && (lv === null || BANK.qs[i][1] === lv));
      if (match.length) break;
    }
    // Les énigmes sont nombreuses : sur la roue, elles ne dépassent pas une question sur cinq de leur case.
    const logic = match.filter(i => BANK.cats[BANK.qs[i][0]] === 'Logique');
    if (logic.length && logic.length < match.length) {
      const rest = match.filter(i => !logic.includes(i));
      match = rest.concat(shuffle(logic).slice(0, Math.ceil(rest.length / 4)));
    }
    let fresh = match.filter(i => !G.seen.has(i));
    if (!fresh.length) { match.forEach(i => G.seen.delete(i)); fresh = match; }
    G.pools[key] = shuffle(fresh);
  }
  const i = G.pools[key].pop();
  if (i === undefined) return null;
  G.seen.add(i); write(SEEN_KEY, [...G.seen]);
  const q = BANK.qs[i];
  return { at: Date.now(), cat: catLabel(i), level: LEVELS[q[1]], text: q[2], good: q[3], choices: shuffle(q.slice(3)) };
}

/* ---------- Choix des catégories, commun aux deux jeux ---------- */
// Dans la Chaîne, la logique a sa propre tuile ; sur la roue à six couleurs, elle est rangée en Sciences.
const groupOf = c => game !== 'board' && c === 'Logique' ? 7 : familyOf(c);
const themesOf = k => BANK.cats.filter(c => groupOf(c) === k);
// Choix des soirées à thème : une grande fenêtre, les thèmes regroupés par famille.
const PACK_GROUPS = [
  ['Les époques', ['Nos années 80', 'Nos années 90', 'Années 2000', 'Années 2010-2026']],
  ['Les écrans', ['Cinéma en France', 'Séries TV', 'Disney', 'Dessins animés', 'Star Wars', 'James Bond']],
  ['L\'imaginaire', ['Science-Fiction', 'Thrillers', 'BD', 'Culture geek']],
  ['Savoirs et plaisirs', ['Histoire de France', 'Gastronomie en France', 'Vins']],
  ['La vie de tous les jours', ['Chanson et musiques', 'Les marques', 'Bricolage']]
];
// Effectifs par thème, recomptés seulement quand la banque change (questions importées).
let tally = null, tallyOf = 0;
function packCount(name) {
  if (!tally || tallyOf !== BANK.qs.length) { tally = {}; tallyOf = BANK.qs.length; for (const q of BANK.qs) tally[BANK.cats[q[0]]] = (tally[BANK.cats[q[0]]] || 0) + 1; }
  return tally[name] || 0;
}
const countLabel = name => packCount(name).toLocaleString('fr-FR') + ' questions';
const packTile = (name, detail) => `<svg viewBox="0 0 24 24"><path d="${packIcon(name)}"/></svg><span><b>${name}</b><em class="nb">${countLabel(name)}</em>${detail ? `<small>${BANK.sub[name].join(' · ')}</small>` : ''}</span>`;
function pickThemes(redraw) {
  const board = game === 'board', on = new Set(chosenPacks());
  const listed = PACK_GROUPS.flatMap(g => g[1]), others = BANK.packs.filter(n => !listed.includes(n));
  const groups = [...PACK_GROUPS, ...(others.length ? [['Autres', others]] : [])];
  modal(`<h2>${board ? 'Le thème de la soirée' : 'Les thèmes de la soirée'}</h2>
    ${board ? '' : '<div class="seg allpacks"><button data-all="1">Tout sélectionner</button><button data-all="">Tout désélectionner</button></div>'}
    ${groups.map(([title, names]) => `<h4>${title}</h4><div class="banks">${names.filter(n => BANK.packs.includes(n)).map(n => `<button style="--c:${packColor(n)}" aria-pressed="${on.has(n)}" data-t="${BANK.packs.indexOf(n)}">${packTile(n, true)}</button>`).join('')}</div>`).join('')}
    <div class="row"><button class="cta" data-close>${board ? 'Fermer' : 'Valider'}</button></div>`);
  dlg.classList.add('themes');
  dlg.scrollTop = 0;
  const done = dlg.onclose;
  dlg.onclose = () => { dlg.classList.remove('themes'); dlg.onclose = null; done?.(); redraw(); };
  dlg.querySelectorAll('[data-all]').forEach(a => a.onclick = () => {
    on.clear();
    if (a.dataset.all) BANK.packs.forEach(n => on.add(n));
    dlg.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', on.has(BANK.packs[b.dataset.t])));
    prefs.packs = [...on]; keep();
  });
  dlg.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
    const name = BANK.packs[b.dataset.t];
    if (board) { prefs.boardPack = name; keep(); return dlg.close(); }
    on.has(name) ? on.delete(name) : on.add(name);
    b.setAttribute('aria-pressed', on.has(name));
    prefs.packs = [...on]; keep();
  });
}

function catPanel(open) {
  const count = k => BANK.qs.reduce((n, q) => n + (groupOf(BANK.cats[q[0]]) === k && !prefs.off.includes(BANK.cats[q[0]])), 0);
  const board = game === 'board';
  const themes = BANK.cats.map((c,i) => [c,i]).filter(([c]) => !isPack(c) && (!board || !GENERAL.includes(c)));
  const active = themes.filter(([c]) => !prefs.off.includes(c)).length;
  const groups = [...FAMILIES, ...(board ? [] : [{ name: 'Culture générale', color: '#cbd5e8' }, { name: 'Logique', color: '#4fd1c5' }])];
  const tabs = `<div class="seg modes"><button aria-pressed="${!prefs.themeMode}" data-a="mode2" data-v="cats">Catégories</button><button aria-pressed="${!!prefs.themeMode}" data-a="mode2" data-v="packs">Soirée à thème</button></div>`;
  if (prefs.themeMode) {
    const on = chosenPacks();
    return `<section class="panel"><h3>2 · Les catégories</h3>${tabs}
    <button class="pickth" data-a="themes">${on.length ? (board ? 'Changer de thème' : 'Modifier la sélection') : board ? 'Choisir le thème' : 'Choisir les thèmes'}<small>${BANK.packs.length} soirées au choix</small></button>
    ${board ? '' : `<div class="seg" style="margin-top:8px"><button data-a="packsall" data-v="1" aria-pressed="${on.length === BANK.packs.length}">Tout sélectionner</button><button data-a="packsall" data-v="" ${on.length ? '' : 'disabled'}>Tout désélectionner</button></div>`}
    <div class="banks chosen">${on.map(name => `<button style="--c:${packColor(name)}" aria-pressed="true" data-a="themes">${packTile(name)}</button>`).join('')}</div>${board ? on.length ? colorKey(on[0]) : '' : ''}</section>`;
  }
  return `<section class="panel"><h3>2 · Les catégories</h3>${tabs}
    <div class="banks">${groups.map((f,k) => {
      const themes = themesOf(k), on = themes.filter(c => !prefs.off.includes(c)).length;
      const partial = on > 0 && themes.some(c => prefs.off.includes(c) && c !== 'Mots croisés');
      return `<button style="--c:${f.color}" aria-pressed="${on>0}" data-a="fam" data-v="${k}"><svg viewBox="0 0 24 24"><path d="${ICONS[k]}"/></svg><span><b>${f.name}</b><small>${on ? count(k).toLocaleString('fr-FR') + ' questions' + (partial ? ' · en partie' : '') : 'écartée'}</small></span></button>`;
    }).join('')}</div>
    <div class="seg" style="margin-top:10px"><button data-a="cats" data-v="all">Tout</button><button data-a="cats" data-v="none">Rien</button></div>
    <details style="margin-top:12px" ${open?'open':''}><summary>Thème par thème (${active}/${themes.length})</summary>
      <div class="seg" style="margin-top:12px">${themes.map(([c,i])=>`<button class="chip" aria-pressed="${!prefs.off.includes(c)}" data-a="cat" data-v="${i}">${esc(c)} <em class="nb">${packCount(c).toLocaleString('fr-FR')}</em></button>`).join('')}</div></details>
  </section>`;
}
const catActions = redraw => ({
  mode2: v => { prefs.themeMode = v === 'packs'; keep(); redraw(); },
  themes: () => pickThemes(redraw),
  packsall: v => { prefs.packs = v ? [...BANK.packs] : []; keep(); redraw(); },
  fam: k => {
    const themes = themesOf(Number(k)), on = themes.some(c => !prefs.off.includes(c));
    prefs.off = prefs.off.filter(c => !themes.includes(c));
    // Les mots croisés, peu jouables à l'oral, restent à cocher à part.
    prefs.off.push(...(on ? themes : themes.filter(c => c === 'Mots croisés')));
    keep(); redraw();
  },
  cat: i => { const c = BANK.cats[i], k = prefs.off.indexOf(c); k < 0 ? prefs.off.push(c) : prefs.off.splice(k,1); keep(); redraw(); },
  cats: v => { prefs.off = v === 'all' ? [] : [...BANK.cats]; keep(); redraw(); }
});

/* ---------- Accueil du plateau ---------- */
function plSetup(error = '') {
  clearInterval(tick); G = null; setGame('board');
  if (soloDefault()) lineup(6);
  const names = prefs.names;
  // Le plateau accepte six équipages : on retire d'abord des IA en trop.
  for (let i = names.length - 1; i >= 0 && names.length > 6; i--) if (isBot(names[i])) { delete prefs.bots[names[i]]; names.splice(i, 1); }
  const seg = (key, list) => `<div class="seg">${list.map(([v,l]) => `<button aria-pressed="${String(prefs[key])===String(v)}" data-a="set" data-v="${key}|${v}">${l}</button>`).join('')}</div>`;
  const themesOpen = !!app.querySelector('details')?.open;
  screen('pl-setup', `
  <button class="back" data-a="home">← Choisir un jeu</button>
  <section class="hero phares">${scene()}<h1>Les Six <span>Phares</span><small class="inspire">Inspiré de « Trivial Pursuit »</small></h1><p class="sub">Lancez le dé, choisissez votre cap, répondez juste et allumez les phares.</p><ul class="atouts"><li>Jusqu'à 6 équipages</li><li>6 catégories</li><li>6 phares à allumer</li></ul></section>
  <div class="setup trois">
    <section class="panel">
      <h3>1 · Les équipages <span class="sub">${names.length}/6</span></h3>
      <div class="seg" style="margin-bottom:10px"><button data-a="solo">Jouer seul contre 5 IA</button><button data-a="duo">2 joueurs + 4 IA</button><button data-a="bot" ${names.length>=6?'disabled':''}>+ Adversaire IA</button></div>
      <form class="addrow" id="add"><input type="text" id="name" maxlength="18" placeholder="Prénom" autocomplete="off" aria-label="Prénom d'un joueur"><button>Ajouter</button></form>
      ${names.length ? `<ul class="players">${names.map((n,i)=>`<li><div class="av" style="--h:${(195+i*47)%360}">${esc(initials(n))}</div>${playerName(n, i)}<button data-a="remove" data-v="${i}" aria-label="Retirer ${esc(n)}">✕</button></li>`).join('')}</ul>` : '<p class="empty">Ajoutez de 1 à 6 joueurs.</p>'}
    </section>
    ${catPanel(themesOpen)}
    <section class="panel reglages"><h3>3 · La partie</h3>
      <h4>Traversée</h4>${seg('goal', [[3,'Courte · 3 phares'],[6,'Complète · 6 phares']])}
      <h4>Qui pose les questions ?</h4>${names.some(isBot) ? '<p class="sub">L\'écran : 4 réponses au choix (adversaires IA).</p>' : seg('mode', [['oral','Un joueur'],['qcm','L\'écran, 4 choix']])}
      <h4>Difficulté</h4>${difficulty(names, seg)}
      ${names.some(isBot) || prefs.mode === 'qcm' ? `<h4>Jokers</h4>${seg('jokers', [[false,'Sans (officiel)'],[true,'50/50 et passer']])}` : ''}
      <h4>Questions</h4>${seg('source', [['all','Toutes'],['recent','Récentes'], ...(custom.length ? [['mine','Les miennes']] : [])])}
    </section>
    <div class="startbar"><p class="error" role="alert">${esc(error)}</p>
      <button class="cta" data-a="go" ${!names.length||names.length>6?'disabled':''}>Lever l'ancre</button></div>
  </div>`, {
    home,
    ...catActions(plSetup),
    set: v => { const [k, val] = v.split('|'); prefs[k] = k === 'goal' ? Number(val) : k === 'jokers' ? val === 'true' : val; keep(); plSetup(); },
    remove: i => { delete prefs.bots[names[Number(i)]]; names.splice(Number(i), 1); prefs.auto = false; keep(); plSetup(); },
    bot: () => { addBot(); prefs.auto = false; keep(); plSetup(); },
    solo: () => { lineup(6, false); plSetup(); },
    duo: () => { lineup(6, true); plSetup(); },
    go: plStart
  });
  if (names.length > 6) document.querySelector('.error').textContent = '6 joueurs au maximum sur ce plateau.';
  $('add').onsubmit = e => {
    e.preventDefault();
    const n = $('name').value.trim();
    if (!n) return;
    const msg = !seatFor(6) ? '6 joueurs au maximum.' : names.some(x=>x.toLowerCase()===n.toLowerCase()) ? 'Ce prénom est déjà pris.' : '';
    if (!msg) addPlayer(n, 6);
    plSetup(msg); $('name').focus();
  };
}

function plStart() {
  const names = prefs.names;
  if (!names.length || names.length > 6) return;
  if (names.every(isBot)) return plSetup('Ajoutez votre prénom pour jouer.');
  const withBots = names.some(isBot);
  const cats = activeCats();
  G = { cfg: { mode: withBots ? 'qcm' : prefs.mode, level: prefs.level, goal: prefs.goal, jokers: prefs.jokers, cats },
        players: names.map(name => ({ name, at: SEA.hub, lit: new Set(), bot: isBot(name) ? { level: prefs.bots[name] } : null })),
        turn: 0, seen: new Set(read(SEEN_KEY, [])), pools: {}, log: [] };
  const packs = chosenPacks();
  if (prefs.themeMode) {
    if (!packs.length) return plSetup('Choisissez au moins un thème.');
    G.packs = packs; G.slots = [0,1,2,3,4,5];
    plOpening();
    return briefRules('board');
  }
  const chosen = [0,1,2,3,4,5].filter(k => BANK.qs.some((q,i) => familyOf(BANK.cats[q[0]]) === k && accepts(i, cats)));
  if (!chosen.length) return plSetup('Choisissez au moins une catégorie.');
  G.slots = [0,1,2,3,4,5].map(k => chosen.includes(k) ? k : chosen[k % chosen.length]);
  plOpening();
  briefRules('board');
}

/* ---------- Déroulé d'un tour ---------- */
// phases : start, roll, rolling, move, sail, ask, told
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Règle officielle : chacun lance le dé, le plus fort commence ; les ex aequo relancent.
function plOpening() {
  const rolls = G.players.map(() => []);
  let tied = G.players.map((p, i) => i);
  while (tied.length > 1) {
    tied.forEach(i => rolls[i].push(1 + Math.floor(Math.random() * 6)));
    const best = Math.max(...tied.map(i => rolls[i].at(-1)));
    tied = tied.filter(i => rolls[i].at(-1) === best);
  }
  G.turn = tied[0];
  plNext(false);
  plUnfold();
  if (G.players.length < 2) return;
  Object.assign(G, { phase: 'start', rolls, note: '' });
  plView();
}

// Le plateau se compose à l'écran, une fois les règles refermées.
function plUnfold() {
  const party = G;
  const show = () => {
    if (G !== party) return;
    if (dlg.open) return setTimeout(show, 300);
    window.cine?.('wheel', { tiles: SEA.nodes.filter(n => !n.hub).map(n => ({
      x: (n.x - 300) / 262, y: (300 - n.y) / 262, color: n.wind ? '#f4ead0' : famAt(n.fam).color, wind: !!n.wind,
      spoke: n.spoke !== undefined, a: -Math.atan2(n.x - 300, 300 - n.y) })) });
  };
  setTimeout(show, 0);
}

function plNext(change = true) {
  if (change) G.turn++;
  G.run = 0; // bonnes réponses d'affilée du joueur en cours
  G.cur = G.players[G.turn % G.players.length];
  Object.assign(G, { phase: 'roll', dest: new Map(), q: null, picked: null, fam: null, note: change ? '' : 'Bon vent !' });
  plView();
  if (change) window.cine?.('gust', { colors: [0,1,2,3,4,5].map(k => famAt(k).color) });
}

function plAsk(fam, final = false) {
  G.q = plDraw(fam);
  if (!G.q) return plSetup('Aucune question disponible avec ces réglages.');
  Object.assign(G, { phase: 'ask', fam, final, picked: null, note: '' });
  plView();
}

function plAnswer(good) {
  const p = G.cur, node = SEA.nodes[p.at];
  if (G.cfg.mode === 'qcm' && !p.bot) learn(G.q.level, good);
  flash(good ? 'ok' : 'ko');
  let note = good ? 'Bonne réponse, vous rejouez.' : 'Raté. La réponse était : ' + G.q.good;
  let lit = false;
  if (good && G.final) { logAnswer(p, G.q, good, { lit: p.lit.size }); return plWin(p); }
  if (good && node.light && G.fam === node.fam && !p.lit.has(node.fam)) {
    p.lit.add(node.fam); lit = true;
    note = p.lit.size >= G.cfg.goal ? 'Tous vos phares brillent. Regagnez le port central, au compte exact.' : 'Le phare est à vous. Vous rejouez.';
  }
  logAnswer(p, G.q, good, { lit: p.lit.size });
  if (good) G.run = (G.run || 0) + 1;
  Object.assign(G, { phase: 'told', good, note });
  plView();
  if (lit) plCelebrate(node.fam);
}

// Au port : libre choix, ou question finale dont le thème est choisi par les adversaires.
function plPick() {
  const p = G.cur, others = G.players.filter(x => x !== p);
  const final = p.lit.size >= G.cfg.goal;
  const chooser = !final ? p : others.find(x => !x.bot) || others[0] || null;
  Object.assign(G, { phase: 'pick', final, chooser, note: '' });
  plView();
}

function plWin(p) {

  closeGame('board', p.name);
  screen('pl-win', `<section class="panel center victory">
      ${scene()}
      <p class="eyebrow">L'archipel est illuminé</p>${avatar(p,'xl')}
      <h2>${esc(p.name)} remporte la traversée</h2>
      <div class="bigLamps">${lamps(p)}</div>
      <p class="sub">${p.lit.size} phares allumés et la question finale réussie.</p>
      <div class="row"><button class="cta" data-a="bilan">📊 Le bilan de la soirée</button><button data-a="again">Rejouer</button><button data-a="settings">Changer les réglages</button><button data-a="home">Choisir un jeu</button></div>
    </section>`, { bilan: showBilan, again: () => { plSetup(); plStart(); }, settings: () => plSetup(), home });
  window.cine?.('winSea', { colors: [0,1,2,3,4,5].map(k => famAt(k).color) });
  confetti(110);
}

function confetti(n) {
  if (calm() || window.cine) return; // la 3D remplace les confettis plats
  for (let k = 0; k < n; k++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.cssText = `left:${Math.random()*100}vw;background:${FAMILIES[k%6].color};animation-duration:${2+Math.random()*2.5}s;animation-delay:${Math.random()}s`;
    c.onanimationend = () => c.remove();
    document.body.append(c);
  }
}

function plCelebrate(fam) {
  const host = document.querySelector('.map');
  if (!host) return;
  host.querySelector('.banner')?.remove();
  const el = document.createElement('div');
  el.className = 'banner';
  el.style.setProperty('--c', FAMILIES[fam].color);
  el.innerHTML = `<small>Phare allumé</small><b>${famAt(fam).name}</b>`;
  el.onanimationend = e => { if (e.target === el) el.remove(); };
  host.append(el);
  window.cine?.('light', { color: FAMILIES[fam].color, target: document.querySelector('#crew li.on') });
  confetti(40);
}

/* ---------- Affichage ---------- */
// En soirée à thème : avec un seul thème, la roue porte les six catégories de son édition ;
// avec plusieurs, les six couleurs portent les thèmes choisis, à tour de rôle.
const famAt = k => {
  if (!G.packs) return FAMILIES[G.slots[k]];
  const pack = G.packs[k % G.packs.length];
  return { ...FAMILIES[k], pack, name: G.packs.length > 1 ? pack : BANK.sub[pack][SUB_OF_SLOT[k]] };
};
const iconAt = k => !G.packs ? ICONS[G.slots[k]] : G.packs.length > 1 ? packIcon(famAt(k).pack) : pictoOf(famAt(k).pack, famAt(k).name);
const lamps = p => `<span class="lamps">${[0,1,2,3,4,5].map(k => [famAt(k), k]).map(([f,k]) => `<i class="${p.lit.has(k)?'lit':''}" style="--c:${f.color}" title="${f.name}"><svg viewBox="0 0 24 24"><path d="${iconAt(k)}"/></svg></i>`).join('')}</span>`;

// Le fond de carte est dessiné une seule fois par partie : les animations ne repartent pas à zéro.
function sector(a0, a1, r0, r1) {
  const p = (a, r) => `${(300 + r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(300 + r * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
  return `M${p(a0,r1)}A${r1} ${r1} 0 0 1 ${p(a1,r1)}L${p(a1,r0)}A${r0} ${r0} 0 0 0 ${p(a0,r0)}Z`;
}

function plBoard() {
  const N = SEA.nodes;
  const waves = [[22,30],[60,70],[540,45],[575,95],[25,540],[70,575],[545,560],[578,515],[215,165],[385,165],[140,300],[460,300],[215,440],[385,440]]
    .map(([x,y],i) => `<path class="wave" style="animation-delay:-${(i*.83)%6}s" d="M${x-12} ${y}q6-6 12 0t12 0"/>`).join('');
  const squares = N.map((n, id) => {
    if (n.hub) return '';
    const fill = n.wind ? '#f4e8c8' : famAt(n.fam).color;
    const shape = n.spoke === undefined
      ? `<path class="square" d="${sector(n.a0, n.a1, 231, 293)}" fill="${fill}"/>`
      : `<rect class="square" x="278" y="${(300 - n.r - 16.9).toFixed(1)}" width="44" height="33.8" fill="${fill}" transform="rotate(${n.spoke * 60} 300 300)"/>`;
    if (n.light) return shape;
    return shape + icon(n.wind ? WIND : iconAt(n.fam), n.x, n.y, n.wind ? 20 : 19, n.wind ? '#0e6b74' : '#fffaec', n.wind ? 2.6 : 2.1);
  }).join('');
  const port = `<g class="port"><circle cx="300" cy="300" r="62" fill="#e8d3a2"/><circle cx="300" cy="300" r="55" fill="#0a3240"/>
    ${[0,1,2,3,4,5].map(k => `<path d="${sector(-120 + 60*k, -60 + 60*k, 30, 55)}" fill="${famAt(HQ[k]).color}" opacity=".85" stroke="#06101f" stroke-width="2"/>`).join('')}
    <circle cx="300" cy="300" r="30" fill="#0a3240" stroke="#e8d3a2" stroke-width="2"/>
    <path d="M300 276l5 19 19 5-19 5-5 19-5-19-19-5 19-5z" fill="#ffd58f"/><circle cx="300" cy="300" r="4" fill="#fff"/></g>`;
  // Les phares du haut sont dessinés en premier pour que ceux du bas passent devant.
  const towers = SEA.lights.map((id, k) => [id, k]).sort((a,b) => N[a[0]].y - N[b[0]].y).map(([id, k]) => {
    const n = N[id];
    const f = famAt(n.fam);
    return `<g class="tower" id="L${k}" transform="translate(${n.x.toFixed(1)} ${(n.y-3).toFixed(1)}) scale(.8)" style="--d:-${k*1.3}s">${tower(f.color)}<circle cy="19" r="11" fill="${f.color}" stroke="#06101f" stroke-width="2"/>${icon(iconAt(n.fam), 0, 19, 14, '#fffaec')}</g>`;
  }).join('');
  const pions = G.players.map((p, i) => `<g class="ship" id="ship${i}"><circle class="here" r="24"/><g class="hullg" style="animation-delay:-${i*.6}s">
      <circle cy="4" r="20" fill="#020a18" opacity=".45"/>
      <circle r="20" fill="#fffaec" stroke="#14263f" stroke-width="2"/>
      <g class="parts"></g>
      <circle r="11.500" fill="hsl(${hue(p)} 85% 72%)" stroke="#14263f" stroke-width="1.500"/><text y="5">${esc(initials(p.name))}</text>
      ${p.bot ? '<g class="aimark" transform="translate(14 13)"><title>Joueur IA</title><circle r="7.500"/><path d="M0 -5C.6 -1.600 1.600 -.6 5 0C1.600 .6 .6 1.600 0 5C-.6 1.600 -1.600 .6 -5 0C-1.600 -.6 -.6 -1.600 0 -5Z"/></g>' : ''}
      <path class="pin" d="M-8 -34h16l-8 11z"/></g></g>`).join('');
  return `<svg id="chart" viewBox="-10 -24 620 630" role="img" aria-label="Plateau en roue">${DEFS}
    <rect x="-10" y="-24" width="620" height="630" rx="26" fill="url(#deep)"/>
    ${waves}<circle class="shore" cx="300" cy="300" r="297"/><circle class="shore" cx="300" cy="300" r="227"/>
    ${squares}${port}${towers}<g id="veil"></g><path id="trail" d=""/><g id="ships">${pions}</g><g id="spots"></g></svg>`;
}

function placeShips() {
  G.players.forEach((p, i) => {
    const n = SEA.nodes[p.at], same = G.players.filter(x => x.at === p.at), k = same.indexOf(p);
    let x = n.x, y = n.y;
    if (n.hub && same.length > 1) {
      const a = k / same.length * Math.PI * 2;
      x += Math.cos(a) * 36; y += Math.sin(a) * 36;
    } else if (n.light) { x += (k - (same.length - 1) / 2) * 20; y += 24; }
    else x += (k - (same.length - 1) / 2) * 13;
    const el = $('ship' + i);
    el.style.transform = `translate(${x}px,${y}px) scale(${p === G.cur ? 1.05 : .84})`;
    el.classList.toggle('me', p === G.cur);
    // Les parts gagnées remplissent le pion.
    el.querySelector('.parts').innerHTML = [0,1,2,3,4,5].map(s => {
      const a = (-120 + 60*s) * Math.PI / 180, b = a + Math.PI / 3;
      return `<path d="M0 0L${(17.5*Math.cos(a)).toFixed(2)} ${(17.5*Math.sin(a)).toFixed(2)}A17.500 17.500 0 0 1 ${(17.5*Math.cos(b)).toFixed(2)} ${(17.5*Math.sin(b)).toFixed(2)}Z" fill="${p.lit.has(s) ? famAt(s).color : '#d9cba4'}" stroke="#14263f" stroke-width="1"/>`;
    }).join('');
  });
  // Le pion du tour passe devant les autres.
  const me = $('ship' + G.players.indexOf(G.cur));
  if (me !== $('ships').lastElementChild) $('ships').append(me);
}

const DIE_PIPS = { 1:[4], 2:[0,8], 3:[0,4,8], 4:[0,2,6,8], 5:[0,2,4,6,8], 6:[0,2,3,5,6,8] };
const DIE_TURN = { 1:[0,0], 2:[-90,0], 3:[0,-90], 4:[0,90], 5:[90,0], 6:[0,180] };
const cube = () => `<div class="cube" id="cube">${[1,2,3,4,5,6].map(v => `<div class="face f${v}">${Array.from({length:9},(_,i) => `<i class="${DIE_PIPS[v].includes(i)?'on':''}"></i>`).join('')}</div>`).join('')}</div>`;

function plMount() {
  screen('pl-turn', `
    <ul class="crew" id="crew"></ul>
    <div class="sea">
      <section class="panel map">${plBoard()}</section>
      <div class="side">
        <section class="panel card" id="card" aria-live="polite"></section>
        <button class="dice" id="die" data-a="roll" aria-label="Lancer le dé">${cube()}</button>
        <div class="dock" id="dock"></div>
      </div>
    </div>`);
  G.spin = 0;
}

// Une case par catégorie différente, pour le choix au port.
const portSlots = () => [0,1,2,3,4,5].filter(k => [0,1,2,3,4,5].findIndex(j => famAt(j).name === famAt(k).name) === k);

function plView() {
  if (!$('chart') || lastView !== 'pl-turn') plMount();
  const p = G.cur, bot = p.bot, qcm = G.cfg.mode === 'qcm', q = G.q;
  const node = SEA.nodes[p.at];
  let body = '', dock = '', keymap = {};
  const famStyle = k => `style="--c:${famAt(k).color}"`;

  if (G.phase === 'start') {
    body = `<p class="eyebrow">Qui commence ?</p><ul class="draw">${G.players.map((x, i) => `<li class="${x === p ? 'first' : ''}"><span>${esc(x.name)}</span><b>${G.rolls[i].join(' → ')}</b></li>`).join('')}</ul><div class="q">${esc(p.name)} commence</div>`;
    dock = `<button class="askbtn" id="roll" data-a="begin">Commencer<kbd>Espace</kbd></button>`;
    keymap = { ' ':'roll' };
  } else if (G.phase === 'roll' || G.phase === 'rolling') {
    body = `<div class="q">${bot ? `${esc(p.name)} lance le dé…` : G.phase === 'rolling' ? 'Le dé roule…' : 'À la barre !'}</div>
      ${G.phase === 'roll' && !bot ? `<p class="sub">${p.lit.size >= G.cfg.goal ? 'Vos phares brillent : atteignez le port central au compte exact.' : 'Lancez le dé pour prendre le large.'}</p>` : ''}`;
    if (!bot && G.phase === 'roll') { dock = `<button class="askbtn" id="roll" data-a="roll">Lancer le dé<kbd>Espace</kbd></button>`; keymap[' '] = 'roll'; }
  } else if (G.phase === 'move' || G.phase === 'sail') {
    body = `<div class="q">${G.die} escale${G.die>1?'s':''}</div><p class="sub">${G.phase === 'sail' ? 'En mer…' : bot ? esc(p.name) + ' choisit son cap…' : 'Choisissez votre cap, ici ou sur la carte.'}</p>`;
    if (!bot && G.phase === 'move') {
      dock = [...G.dest.keys()].map((id,i) => {
        const n = SEA.nodes[id];
        keymap[String(i+1)] = 'd'+i;
        const name = n.wind ? 'Relancez le dé' : n.hub ? 'Port central' : (n.light ? '<i class="kind">Phare · </i>' : '') + famAt(n.fam).name;
        const prize = n.light && !p.lit.has(n.fam), goal = n.hub && p.lit.size >= G.cfg.goal;
        return `<button class="cap ${prize ? 'prize' : ''} ${goal ? 'prize final' : ''}" id="d${i}" data-a="move" data-v="${id}" data-to="${id}" style="--c:${n.wind || n.hub ? '#ffd58f' : famAt(n.fam).color}"><b>${i+1}</b><svg viewBox="0 0 24 24"><path d="${n.wind ? WIND : n.hub ? HELM : iconAt(n.fam)}"/></svg><span>${name}</span></button>`;
      }).join('');
    }
  } else if (G.phase === 'pick') {
    const c = G.chooser;
    body = G.final
      ? `<p class="eyebrow">Question finale de ${esc(p.name)}</p><div class="q">${!c ? 'La mer choisit le thème…' : c.bot ? `${esc(c.name)} choisit votre thème…` : 'Les adversaires choisissent le thème'}</div>`
      : `<p class="eyebrow">Port central</p><div class="q">${p.bot ? `${esc(p.name)} choisit sa catégorie…` : 'Choisissez votre catégorie'}</div>`;
    if (c && !c.bot) dock = portSlots().map((slot,i) => {
      keymap[String(i+1)] = 'd'+i;
      return `<button class="cap" id="d${i}" data-a="pick" data-v="${slot}" style="--c:${famAt(slot).color}"><b>${i+1}</b><svg viewBox="0 0 24 24"><path d="${iconAt(slot)}"/></svg><span>${famAt(slot).name}</span></button>`;
    }).join('');
  } else {
    const told = G.phase === 'told';
    body = `<header class="famhead" ${famStyle(G.fam)}><svg viewBox="0 0 24 24"><path d="${iconAt(G.fam)}"/></svg><div><b>${famAt(G.fam).name}</b><small>${esc(q.cat)} · ${q.level}${G.final ? ' · question finale' : node.light && G.fam === node.fam && !p.lit.has(G.fam) ? ' · pour le phare' : ''}</small></div></header><div class="q">${esc(q.text)}</div>`;
    if (qcm) {
      body += `<div class="choices">${q.choices.map((c,i) => `<button id="c${i}" data-a="choose" data-v="${i}" ${told||bot||q.cut?.includes(i)?'disabled':''} class="${told && c===q.good ? 'good' : told && i===G.picked ? 'bad' : q.cut?.includes(i) ? 'cut' : ''}"><b>${i+1}</b>${esc(c)}</button>`).join('')}</div>`;
      if (!told && !bot) { q.choices.forEach((_,i) => keymap[String(i+1)] = 'c'+i); if (G.cfg.jokers) { body += jokerBar(p, q); Object.assign(keymap, jokerKeys); } }
    } else if (!told) {
      body += `<div class="answer"><small>Réponse</small>${esc(q.good)}</div>`;
      dock = `<button class="ko" id="no" data-a="no">✕ Faux / passe<kbd>F</kbd></button><button class="ok" id="yes" data-a="yes">✓ Correct<kbd>C</kbd></button>`;
      keymap = { c:'yes', f:'no' };
    }
    if (told && !bot) { dock = `<button class="askbtn" id="roll" data-a="after">Continuer<kbd>Espace</kbd></button>`; keymap = { ' ':'roll' }; }
  }

  const act = {
    begin: () => { if (G.phase !== 'start') return; Object.assign(G, { phase: 'roll', note: 'Bon vent !' }); plView(); },
    roll: () => {
      if (G.phase !== 'roll') return;
      G.die = 1 + Math.floor(Math.random() * 6);
      G.phase = 'rolling'; G.note = ''; G.spin++;
      const [x, y] = DIE_TURN[G.die];
      $('cube').style.transform = `rotateX(${x + 720*G.spin}deg) rotateY(${y + 360*G.spin}deg)`;
      plView();
      plLater('rolling', calm() ? 0 : 950, () => { G.phase = 'move'; G.dest = reachable(p.at, G.die); plView(); });
    },
    move: v => {
      const path = G.dest.get(Number(v));
      if (G.phase !== 'move' || !path) return;
      G.phase = 'sail'; G.dest = new Map(); plView();
      const hop = i => {
        p.at = path[i]; placeShips();
        if (i < path.length - 1) return plLater('sail', calm() ? 0 : 260, () => hop(i+1));
        plLater('sail', calm() ? 0 : 450, () => {
          const n = SEA.nodes[p.at];
          if (n.wind) { Object.assign(G, { phase: 'roll', note: 'Case « relancez » : à vous le dé !' }); plView(); return window.cine?.('dice'); }
          if (n.hub) return plPick();
          plAsk(n.fam);
        });
      };
      hop(1);
    },
    pick: v => { if (G.phase === 'pick') plAsk(Number(v), G.final); },
    choose: v => { if (G.phase !== 'ask') return; G.picked = Number(v); stampTime(q); plAnswer(q.choices[G.picked] === q.good); },
    jhalf: () => { if (G.phase !== 'ask') return; halve(p, q); plView(); },
    jskip: () => { if (G.phase !== 'ask') return; jokersOf(p).skip = true; plAsk(G.fam, G.final); },
    yes: () => plAnswer(true),
    no: () => plAnswer(false),
    after: () => plNext(!G.good)
  };

  $('crew').innerHTML = G.players.map(x => `<li class="${x===p?'on':''}">${avatar(x)}<div><span>${esc(x.name)}</span>${lamps(x)}</div><b class="score">${x.lit.size}<i>/${G.cfg.goal}</i></b></li>`).join('');
  const progress = ['roll','rolling'].includes(G.phase) ? `<div class="progress">${G.packs?.length === 1 ? `<p class="eyebrow">${G.packs[0]}</p>${colorKey(G.packs[0], p.lit)}` : `<div class="bigLamps">${lamps(p)}</div>`}<small>${p.lit.size} phare${p.lit.size>1?'s':''} allumé${p.lit.size>1?'s':''} sur ${G.cfg.goal}</small></div>` : '';
  $('card').innerHTML = `<div class="who">${avatar(p)}<span>${esc(p.name)}</span></div>${body}${progress}${G.note ? `<p class="note ${/^Raté/.test(G.note)?'ko':/^Bonne/.test(G.note)?'ok':''}">${esc(G.note)}</p>` : ''}`;
  $('card').className = 'panel card ' + G.phase;
  $('dock').innerHTML = dock;
  $('die').hidden = !['roll','rolling','move','sail'].includes(G.phase);
  $('die').disabled = G.phase !== 'roll' || !!bot;

  // Les phares brillent pour le joueur dont c'est le tour.
  SEA.lights.forEach((id, k) => $('L'+k).classList.toggle('lit', p.lit.has(SEA.nodes[id].fam)));
  $('trail').setAttribute('d', '');
  // Escales : le reste du plateau s'assombrit et chaque destination devient une grosse pastille.
  const stops = G.phase === 'move' ? [...G.dest.keys()] : [];
  const size = n => n.hub ? 42 : n.light ? 30 : 25;
  const hole = (id, r) => `<circle cx="${SEA.nodes[id].x}" cy="${SEA.nodes[id].y}" r="${r}" fill="#000"/>`;
  $('veil').innerHTML = stops.length ? `<mask id="holes" maskUnits="userSpaceOnUse" x="-10" y="-24" width="620" height="630"><rect x="-10" y="-24" width="620" height="630" fill="#fff"/>${[p.at, ...stops].map(id => hole(id, size(SEA.nodes[id]) + 4)).join('')}</mask><rect x="-10" y="-24" width="620" height="630" rx="22" mask="url(#holes)"/>` : '';
  $('spots').innerHTML = stops.map((id,i) => {
    const n = SEA.nodes[id], r = size(n), bx = n.x + r*.8, by = n.y - r*.8;
    const fill = n.hub ? '#0a3240' : n.wind ? '#f4e8c8' : famAt(n.fam).color;
    const mark = n.hub ? HELM : n.wind ? WIND : iconAt(n.fam);
    return `<g class="spot" ${bot?'':`data-a="move" data-v="${id}" data-to="${id}"`}><circle class="halo" cx="${n.x}" cy="${n.y}" r="${r+5}"/><g class="lift"><circle class="ring" cx="${n.x}" cy="${n.y}" r="${r}" fill="${fill}"/>${icon(mark, n.x, n.y, r*1.15, n.wind ? '#0e6b74' : '#fffaec', 2.4)}</g><circle class="num" cx="${bx}" cy="${by}" r="14"/><text x="${bx}" y="${by}">${i+1}</text></g>`;
  }).join('');
  placeShips();

  keys = keymap;
  app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => act[b.dataset.a](b.dataset.v));
  // Survol ou sélection au clavier d'un cap : la route s'éclaire.
  app.querySelectorAll('[data-to]').forEach(b => {
    b.onmouseenter = b.onfocus = () => $('trail').setAttribute('d', G.dest.get(Number(b.dataset.to))?.map((id,i) => `${i?'L':'M'}${SEA.nodes[id].x} ${SEA.nodes[id].y}`).join('') || '');
    b.onmouseleave = b.onblur = () => $('trail').setAttribute('d', '');
  });
  plFit();
  if (window.innerWidth <= 860 && !bot && (G.phase === 'ask' || G.phase === 'told')) $('card').scrollIntoView({ block: 'start', behavior: 'smooth' });
  plBot(act);
  saveGame();
  if (G.phase === 'start') auto('#roll', 7000);
  // Après la correction, le tour passe tout seul.
  if (G.phase === 'told' && !bot) auto('#roll', 6000);
  // Une IA (ou le hasard en solitaire) choisit le thème au port.
  if (G.phase === 'pick' && (!G.chooser || G.chooser.bot)) {
    const left = portSlots();
    const slot = left[Math.floor(Math.random() * left.length)];
    plLater('pick', 2500, () => plAsk(slot, G.final));
  }
}

// Le texte de la question est grand ; il ne rétrécit que s'il ne tient pas.
function plFit() {
  const card = $('card');
  if (!card) return;
  card.style.removeProperty('--fit');
  if (G.phase !== 'ask' && G.phase !== 'told') return;
  const over = () => card.scrollHeight > card.clientHeight + 8 || document.documentElement.scrollHeight > innerHeight + 2;
  for (let k = .95; over() && k > .6; k -= .05) card.style.setProperty('--fit', k.toFixed(2));
}
addEventListener('resize', () => { if (game === 'board' && G) plFit(); });

// Action différée, annulée si la partie ou la phase a changé entre-temps.
function plLater(phase, ms, fn) {
  const party = G;
  setTimeout(() => { if (G === party && G.phase === phase) fn(); }, ms);
}

// Les IA jouent seules ; la moindre action périme le minuteur précédent.
function plBot(act) {
  const stamp = G.stamp = (G.stamp || 0) + 1, party = G, p = G.cur;
  if (!p.bot || !['roll','move','ask','told'].includes(G.phase)) return;
  const answer = G.phase === 'ask' ? botPick(p.bot, G.q) : null;
  const wait = G.phase === 'ask' ? thinkTime(G.q, answer) : G.phase === 'told' ? 4500 : (G.phase === 'roll' ? 1200 : 1900) + Math.random() * 1200;
  const play = () => {
    if (G !== party || G.stamp !== stamp) return;
    if (dlg.open) return setTimeout(play, 500);
    if (G.phase === 'move') {
      // Vers le phare manquant le plus proche, puis vers le port.
      const goals = p.lit.size >= G.cfg.goal ? [SEA.hub] : SEA.lights.filter(id => !p.lit.has(SEA.nodes[id].fam));
      const worth = id => (goals.includes(id) ? 100 : 0) - Math.min(...goals.map(g => steps(id, g))) * 2 + (SEA.nodes[id].wind ? 3 : 0) + Math.random() * 3;
      return act.move([...G.dest.keys()].reduce((best, id) => worth(id) > worth(best) ? id : best));
    }
    if (G.phase === 'ask') return act.choose(answer);
    act[G.phase === 'told' ? 'after' : G.phase]();
  };
  setTimeout(play, wait);
}
