/* ================= Thèmes en images : drapeaux dessinés et pictogrammes du système ================= */
// Aucune image à télécharger : les drapeaux sont tracés en SVG, le reste utilise les émojis de l'appareil.
const flagSvg = body => `<svg class="flagpic" viewBox="0 0 60 40" aria-hidden="true">${body}</svg>`;
const bandes = (colors, vertical) => colors.map((c, i) => vertical
  ? `<rect x="${i * 60 / colors.length}" width="${60 / colors.length + .2}" height="40" fill="${c}"/>`
  : `<rect y="${i * 40 / colors.length}" width="60" height="${40 / colors.length + .2}" fill="${c}"/>`).join('');
const V = (...c) => bandes(c, true), H = (...c) => bandes(c);
const star = (x, y, r, fill, turn = 0) => `<path fill="${fill}" d="M${[0,1,2,3,4,5,6,7,8,9].map(i => { const a = (i * 36 - 90 + turn) * Math.PI / 180, k = i % 2 ? r * .4 : r; return `${(x + k * Math.cos(a)).toFixed(2)} ${(y + k * Math.sin(a)).toFixed(2)}`; }).join('L')}z"/>`;
const disc = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const croix = (bg, c, inner) => `<rect width="60" height="40" fill="${bg}"/><path d="M15 0h10v40H15zM0 15h60v10H0z" fill="${c}"/>${inner ? `<path d="M17.500 0h5v40h-5zM0 17.500h60v5H0z" fill="${inner}"/>` : ''}`;
const fond = c => `<rect width="60" height="40" fill="${c}"/>`;
// Croissant ouvert vers la droite, sans disque de fond : il peut chevaucher deux couleurs.
const lune = (x, y, r, fill) => `<path fill="${fill}" d="M${x + r * .6} ${y - r * .8}A${r} ${r} 0 1 0 ${x + r * .6} ${y + r * .8}A${r * .82} ${r * .82} 0 1 1 ${x + r * .6} ${y - r * .8}z"/>`;

const FLAGS = [
  ['France', V('#0055a4','#fff','#ef4135')], ['Italie', V('#009246','#fff','#ce2b37')], ['Belgique', V('#111','#fdda24','#ef3340')],
  ['Irlande', V('#169b62','#fff','#ff883e')], ['Roumanie', V('#002b7f','#fcd116','#ce1126')], ['Mali', V('#14b53a','#fcd116','#ce1126')],
  ['Guinée', V('#ce1126','#fcd116','#009460')], ["Côte d'Ivoire", V('#f77f00','#fff','#009e60')], ['Nigeria', V('#008751','#fff','#008751')],
  ['Pérou', V('#d91023','#fff','#d91023')], ['Allemagne', H('#111','#dd0000','#ffce00')], ['Pays-Bas', H('#ae1c28','#fff','#21468b')],
  ['Russie', H('#fff','#0039a6','#d52b1e')], ['Hongrie', H('#ce2939','#fff','#477050')], ['Bulgarie', H('#fff','#00966e','#d62612')],
  ['Autriche', H('#ed2939','#fff','#ed2939')], ['Lituanie', H('#fdb913','#006a44','#c1272d')], ['Estonie', H('#0072ce','#111','#fff')],
  ['Arménie', H('#d90012','#0033a0','#f2a800')], ['Sierra Leone', H('#1eb53a','#fff','#0072c6')], ['Gabon', H('#009e60','#fcd116','#3a75c4')],
  ['Yémen', H('#ce1126','#fff','#111')], ['Pologne', H('#fff','#dc143c')], ['Ukraine', H('#0057b7','#ffd700')],
  ['Colombie', H('#fcd116','#fcd116','#003893','#ce1126')], ['Thaïlande', H('#a51931','#f4f5f8','#2d2a4a','#2d2a4a','#f4f5f8','#a51931')], ['Maurice', H('#ea2839','#1a206d','#ffd500','#00a551')],
  ['Suède', croix('#006aa7','#fecc02')], ['Danemark', croix('#c8102e','#fff')], ['Finlande', croix('#fff','#002f6c')],
  ['Norvège', croix('#ba0c2f','#fff','#00205b')], ['Islande', croix('#02529c','#fff','#dc1e35')],
  ['Japon', fond('#fff') + disc(30, 20, 12, '#bc002d')], ['Bangladesh', fond('#006a4e') + disc(27, 20, 12, '#f42a41')],
  ['Suisse', `<rect x="10" width="40" height="40" fill="#da291c"/><path d="M26 8h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#fff"/>`],
  ['Grèce', H(...['#0d5eaf','#fff','#0d5eaf','#fff','#0d5eaf','#fff','#0d5eaf','#fff','#0d5eaf']) + `<rect width="22.200" height="22.200" fill="#0d5eaf"/><path d="M8.900 0h4.400v22.200H8.900zM0 8.900h22.200v4.400H0z" fill="#fff"/>`],
  ['Tchéquie', H('#fff','#d7141a') + '<path d="M0 0l30 20L0 40z" fill="#11457e"/>'],
  ['Chili', H('#fff','#d52b1e') + '<rect width="20" height="20" fill="#0039a6"/>' + star(10, 10, 6, '#fff')],
  ['Turquie', fond('#e30a17') + lune(22, 20, 10, '#fff') + star(36, 20, 5, '#fff', -90)],
  ['Viêt Nam|Vietnam', fond('#da251d') + star(30, 20, 12, '#ffff00')], ['Somalie', fond('#4189dd') + star(30, 20, 11, '#fff')],
  ['Maroc', fond('#c1272d') + '<path d="M30 11l5.300 16.300-13.900-10.100h17.200L24.700 27.300z" fill="none" stroke="#006233" stroke-width="1.600"/>'],
  ['Algérie', V('#006233','#fff') + lune(30, 20, 10, '#d21034') + star(35, 20, 5, '#d21034', -90)],
  ['Chine', fond('#de2910') + star(12, 11, 7, '#ffde00') + [[23,4],[27,8],[27,14],[23,18]].map(([x,y]) => star(x, y, 2.200, '#ffde00')).join('')],
  ['Sénégal', V('#00853f','#fdef42','#e31b23') + star(30, 20, 6, '#00853f')],
  ['Cameroun', V('#007a5e','#ce1126','#fcd116') + star(30, 20, 6, '#fcd116')],
  ['Ghana', H('#ce1126','#fcd116','#006b3f') + star(30, 20, 7, '#111')],
  ['Argentine', H('#74acdf','#fff','#74acdf') + disc(30, 20, 5, '#f6b40e')],
  ['Cuba', H('#002a8f','#fff','#002a8f','#fff','#002a8f') + '<path d="M0 0l30 20L0 40z" fill="#cf142b"/>' + star(10, 20, 6, '#fff')],
  ['Jamaïque', '<path d="M0 0l30 20L0 40zM60 0L30 20l30 20z" fill="#111"/><path d="M0 0h60L30 20zM0 40h60L30 20z" fill="#009b3a"/><path d="M0 0l60 40M60 0L0 40" stroke="#fed100" stroke-width="6"/>'],
  ['Royaume-Uni|Angleterre|Grande-Bretagne', fond('#012169') + '<path d="M0 0l60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0l60 40M60 0L0 40" stroke="#c8102e" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="13"/><path d="M30 0v40M0 20h60" stroke="#c8102e" stroke-width="8"/>'],
  ['États-Unis|USA|Etats Unis|Amérique', H(...Array.from({ length: 13 }, (_, i) => i % 2 ? '#fff' : '#b22234')) + '<rect width="26" height="21.500" fill="#3c3b6e"/>' + Array.from({ length: 20 }, (_, i) => star(3 + (i % 5) * 5, 3 + Math.floor(i / 5) * 5, 1.700, '#fff')).join('')],
  ['Brésil', fond('#009c3b') + '<path d="M30 4l26 16-26 16L4 20z" fill="#ffdf00"/>' + disc(30, 20, 9, '#002776') + '<path d="M21.500 18q9-3 17 4" stroke="#fff" stroke-width="1.600" fill="none"/>'],
  ['Canada', V('#d80621','#fff','#fff','#d80621') + '<path d="M30 8l2.500 5 3-1.500-1.500 8 4-3.500 1 2.500 4-.8-1.500 4.500 2 1-7 5.500 1 3-6-1v5h-3v-5l-6 1 1-3-7-5.500 2-1-1.500-4.500 4 .8 1-2.500 4 3.500-1.500-8 3 1.500z" fill="#d80621"/>'],
  ['Israël', fond('#fff') + '<path d="M0 5h60v5H0zM0 30h60v5H0z" fill="#0038b8"/><path d="M30 13l6 10.500H24zM30 27l-6-10.500h12z" fill="none" stroke="#0038b8" stroke-width="1.500"/>']
].map(([name, body]) => [flagSvg(body), name]);

const emo = text => text.split(';').map(x => { const [pic, ...name] = x.trim().split(' '); return [`<span class="emopic">${pic}</span>`, name.join(' ')]; });
const IMAGE_THEMES = {
  'Drapeaux du monde': FLAGS,
  'Animaux': emo("🐘 Éléphant;🦒 Girafe;🦁 Lion;🐅 Tigre;🦓 Zèbre;🦏 Rhinocéros;🦛 Hippopotame;🐊 Crocodile|Alligator;🐢 Tortue;🐍 Serpent;🦎 Lézard;🐸 Grenouille;🐙 Pieuvre|Poulpe;🦑 Calamar|Calmar;🦐 Crevette;🦀 Crabe;🐬 Dauphin;🐳 Baleine;🦈 Requin;🦭 Phoque|Otarie;🐧 Manchot|Pingouin;🦉 Hibou|Chouette;🦅 Aigle;🦆 Canard;🦢 Cygne;🦩 Flamant rose|Flamant;🦚 Paon;🦜 Perroquet;🐓 Coq;🦃 Dinde|Dindon;🐝 Abeille;🐞 Coccinelle;🦋 Papillon;🐌 Escargot;🐜 Fourmi;🕷️ Araignée;🦂 Scorpion;🦟 Moustique;🐫 Chameau;🦙 Lama|Alpaga;🦘 Kangourou;🐨 Koala;🐼 Panda;🦥 Paresseux;🦦 Loutre;🦫 Castor;🦔 Hérisson;🐿️ Écureuil;🦇 Chauve-souris;🐺 Loup;🦊 Renard;🦝 Raton laveur;🐗 Sanglier;🦌 Cerf;🐴 Cheval;🐄 Vache;🐖 Cochon|Porc;🐑 Mouton;🐐 Chèvre;🦍 Gorille"),
  'Fruits et légumes': emo("🍎 Pomme;🍐 Poire;🍊 Orange|Mandarine|Clémentine;🍋 Citron;🍌 Banane;🍉 Pastèque;🍇 Raisin;🍓 Fraise;🫐 Myrtille;🍒 Cerise;🍑 Pêche|Abricot;🥭 Mangue;🍍 Ananas;🥥 Noix de coco|Coco;🥝 Kiwi;🍅 Tomate;🍆 Aubergine;🥑 Avocat;🥦 Brocoli;🥬 Salade|Laitue|Chou;🥒 Concombre|Cornichon;🌶️ Piment;🫑 Poivron;🌽 Maïs;🥕 Carotte;🫒 Olive;🧄 Ail;🧅 Oignon;🥔 Pomme de terre|Patate;🍠 Patate douce;🍄 Champignon;🥜 Cacahuète|Arachide;🌰 Châtaigne|Marron;🫚 Gingembre;🫛 Petit pois|Pois;🍈 Melon"),
  'Objets du quotidien': emo("⏰ Réveil;⌚ Montre;📱 Téléphone|Portable|Smartphone;💻 Ordinateur;⌨️ Clavier;🖨️ Imprimante;📷 Appareil photo;📺 Télévision|Télé;📻 Radio;🔦 Lampe torche|Lampe de poche|Torche;💡 Ampoule;🕯️ Bougie;🧯 Extincteur;🔑 Clé|Clef;🔒 Cadenas;🔨 Marteau;🪛 Tournevis;🪚 Scie;🔧 Clé à molette|Clé plate|Clé;🧲 Aimant;🪜 Échelle;🧰 Boîte à outils|Caisse à outils;✂️ Ciseaux;📎 Trombone;📌 Punaise;📏 Règle;✏️ Crayon;🖊️ Stylo;🖌️ Pinceau;📚 Livres;✉️ Enveloppe|Lettre;📦 Colis|Carton|Paquet;🎒 Sac à dos|Cartable;👓 Lunettes;☂️ Parapluie;👑 Couronne;💍 Bague;🧢 Casquette;🎩 Chapeau;🥾 Chaussure de randonnée|Chaussure;🧦 Chaussettes;🧤 Gants;🧣 Écharpe;🛏️ Lit;🛋️ Canapé;🪑 Chaise;🚪 Porte;🪞 Miroir;🪣 Seau;🧹 Balai;🧽 Éponge;🧺 Panier;🍴 Couverts|Fourchette et couteau;🥄 Cuillère;🫖 Théière;🧂 Sel|Salière"),
  'Sports et jeux': emo("⚽ Football|Foot;🏀 Basket|Basketball;🏈 Football américain;⚾ Baseball;🎾 Tennis;🏐 Volley|Volleyball;🏉 Rugby;🥏 Frisbee|Disque;🎱 Billard;🏓 Tennis de table|Ping-pong;🏸 Badminton;🏒 Hockey sur glace|Hockey;🥍 Crosse;🏏 Cricket;⛳ Golf;🏹 Tir à l'arc;🎣 Pêche;🥊 Boxe;🥋 Judo|Karaté|Arts martiaux;🛹 Skateboard|Skate;⛸️ Patinage;🎿 Ski;🏂 Snowboard|Surf des neiges;🤺 Escrime;🏇 Équitation|Course de chevaux;🏄 Surf;🏊 Natation;🚣 Aviron;🧗 Escalade;🚴 Cyclisme|Vélo;🎳 Bowling;🎯 Fléchettes;♟️ Échecs;🎲 Dés|Dé;🃏 Cartes|Joker;🤸 Gymnastique;🏋️ Haltérophilie|Musculation;🤿 Plongée;🥌 Curling;🛷 Luge"),
  'Transports': emo("🚗 Voiture;🚕 Taxi;🚌 Bus|Autobus|Car;🏎️ Formule 1|Voiture de course;🚓 Voiture de police;🚑 Ambulance;🚒 Camion de pompiers;🚚 Camion;🚜 Tracteur;🏍️ Moto;🛵 Scooter;🚲 Vélo|Bicyclette;🛴 Trottinette;🚂 Locomotive|Train;🚄 TGV|Train à grande vitesse;🚇 Métro;🚊 Tramway|Tram;🚠 Téléphérique|Télécabine;🚁 Hélicoptère;✈️ Avion;🚀 Fusée;🛸 Soucoupe volante|Ovni;⛵ Voilier|Bateau à voile;🚤 Hors-bord|Vedette;🛶 Canoë|Kayak|Pirogue;🚢 Paquebot|Navire|Bateau;🪂 Parachute;🛻 Pick-up;🛺 Tuk-tuk|Rickshaw;🎈 Montgolfière|Ballon")
};
