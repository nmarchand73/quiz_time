# Quiz Time

Deux jeux de questions en français, dans une seule page HTML, sans serveur ni connexion :

- **La Chaîne brisée** : quiz chronométré à élimination.
- **Les Six Phares** : jeu de plateau à six catégories.

Seul contre des IA (des adversaires IA complètent la table), ou à plusieurs autour du même écran. 18 835 questions.

**Jouer : https://nmarchand73.github.io/quiz_time/**

## En jeu

- Règles rappelées au démarrage de chaque partie (case « Ne plus afficher »).
- La Chaîne brisée suit les règles de l'émission : neuf candidats, neuf paliers jusqu'à 1 000, tour à deux de 1 min 30 comptant triple, duel en 5 questions puis mort subite, aucun joker, une pique de la présentation à chaque vote.
- Aux Six Phares, jokers « 50/50 » et « Passer », une fois chacun par partie.
- Effets de série, et adversaires IA qui réagissent selon leur caractère.
- Bilan de fin de partie avec trophées, et palmarès conservé d'une partie à l'autre.
- Partie en cours sauvegardée dans le navigateur.

## Soirées à thème

17 thèmes, chacun avec ses six catégories. Aux Six Phares, on en choisit un et les couleurs du plateau suivent ses catégories ; dans la Chaîne brisée, on peut en combiner plusieurs.

| Thème | Catégories |
|---|---|
| Nos années 80 | Actualités, Divertissement, La vie des années 80, Célébrités, En musique, C'est du sport |
| Nos années 90 | Actualités, Divertissements, La vie des années 90, Célébrités, En musique, C'est du sport |
| Années 2000 | Géographie, Divertissements, Histoire, Art et littérature, Science et technologie, Sports et loisirs |
| Décennie 2010-2020 | Playlist, Accro des écrans, Bulletin d'infos, #Culture, Le tour du web, Jeux et sports |
| Star Wars | Technologie, Scènes et personnages, Histoire, Divers, Lieux et décors, Droïdes et créatures |
| Cinéma en France | Avant 1960, Années 60 et 70, Années 80, Années 90, Années 2000, Surprises |
| James Bond | Acteurs et personnages, Films, Véhicules, Armes et gadgets, Lieux, Les coulisses |
| Gastronomie en France | Géographie, Divertissements, Histoire, Arts et littérature, Sciences et nature, Surprises |
| Histoire de France | Préhistoire et Antiquité, Moyen Âge, De la Renaissance aux Lumières, XIXe siècle, XXe siècle, Surprises |
| Vins | Géographie des vins, Les crus, Histoire du vin, Arts et vins, Sciences et vin, Accords gourmets |
| Disney | Héros et héroïnes, Il était une fois, Les méchants, La ronde des personnages, Décors et accessoires, Le monde magique de Disney |
| Science-Fiction | Romans et auteurs, Films cultes, Séries télé, BD, mangas et jeux vidéo, Mondes et créatures, Temps X |
| Thrillers | Romans et auteurs, Films à suspense, Séries policières, Détectives et enquêteurs, Criminels de fiction, Indices et police scientifique |
| Culture geek | Informatique, Internet, Langages et logiciels, Intelligence artificielle, Jeux vidéo, Univers cultes |
| BD | École franco-belge, Héros et personnages, Auteurs et dessinateurs, Mangas, Comics, BD à l'écran |
| Séries TV | Avant les années 80, Années 80, Années 90, Années 2000, Années 2010-2020, 4e Dimension |
| Dessins animés | Grands classiques, Années 70-80, Des années 90 à nos jours, Animation japonaise, Cinéma d'animation, Voix et génériques |

## Jouer hors connexion

- **En ligne** : ouvrir la page une fois avec du réseau, attendre quelques secondes, puis elle se rouvre sans connexion. Sur iPhone ou iPad : Safari, « Partager », « Sur l'écran d'accueil » ; ouvrir une première fois cette icône avec du réseau. Sur Android : menu de Chrome, « Ajouter à l'écran d'accueil ».
- **Sur ordinateur** : enregistrer `index.html` et l'ouvrir d'un double-clic suffit.

Les mises à jour arrivent à la première ouverture avec du réseau (`sw.js`).

## Construire

`index.html` est généré à partir de `src/` et `data/` :

```bash
python3 -I src/build.py
```

- `data/speciales.txt` : questions des thèmes (`=Nom du thème`, puis `niveau|question|bonne|fausse|fausse|fausse`).
- `data/editions.json` : les six catégories de chaque thème.
- `data/categories-themes.json` : la catégorie de chaque question à thème.
- `banques/` : les banques en CSV, produites par la construction.

## Fiabilité des questions

Une partie des questions ajoutées (thèmes, logique, actualité) a été rédigée avec une IA et n'est vérifiée qu'en partie. Des erreurs sont possibles : signalez-les.

## Crédits et licences

- `data/openquizzdb.json` : questions complémentaires d'[OpenQuizzDB](https://www.openquizzdb.org/) (CC BY-SA 4.0), reprises de la copie [Zeuh/OpenQuizzDB](https://github.com/Zeuh/OpenQuizzDB).
- `data/wikidata.json` : questions générées à partir de [Wikidata](https://www.wikidata.org/) (données CC0), non relues une à une.
- `data/bank.fr.json`, et les questions qui en sont reprises dans `banques/` et `index.html` : [OpenQuizzDB](https://www.openquizzdb.org/), licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr), via la sélection préparée par le projet [tiedenwerk](https://github.com/svenger87/tiedenwerk) ; modifiées ici (balises HTML et questions susceptibles d'être périmées retirées, reclassement), partagées sous la même licence.
- [three.js](https://threejs.org/) (licence MIT), inclus dans `src/fx.bundle.js`. Copyright © 2010-2026 three.js authors.
- Police [Alegreya](https://github.com/google/fonts/tree/main/ofl/alegreya) (licence SIL OFL 1.1, voir `src/polices/OFL.txt`), intégrée à `index.html`.

Projet personnel, sans lien avec une émission de télévision, un éditeur de jeux ou les ayants droit des univers cités en thèmes.
