# Quiz Time

Deux jeux de questions en français, dans une seule page HTML, sans serveur ni connexion :

- **La Chaîne brisée** : quiz chronométré à élimination.
- **Les Six Phares** : jeu de plateau à six catégories.

Seul contre des IA, ou à plusieurs. Des « soirées à thème » (années 80, Star Wars, James Bond, gastronomie…) ont leurs propres catégories.

**Jouer : https://nmarchand73.github.io/quiz_time/**

## Construire

`index.html` est généré à partir de `src/` et `data/` :

```bash
python3 -I src/build.py
```

## Fiabilité des questions

Une partie des questions ajoutées (thèmes, logique, actualité) a été rédigée avec une IA et n'est vérifiée qu'en partie. Des erreurs sont possibles : signalez-les.

## Crédits et licences

- `data/openquizzdb.json` : questions complémentaires d'[OpenQuizzDB](https://www.openquizzdb.org/) (CC BY-SA 4.0), reprises de la copie [Zeuh/OpenQuizzDB](https://github.com/Zeuh/OpenQuizzDB).
- `data/wikidata.json` : questions générées à partir de [Wikidata](https://www.wikidata.org/) (données CC0), non relues une à une.
- `data/bank.fr.json`, et les questions qui en sont reprises dans `banques/` et `index.html` : [OpenQuizzDB](https://www.openquizzdb.org/), licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr), via la sélection préparée par le projet [tiedenwerk](https://github.com/svenger87/tiedenwerk) ; modifiées ici (balises HTML et questions susceptibles d'être périmées retirées, reclassement), partagées sous la même licence.
- [three.js](https://threejs.org/) (licence MIT), inclus dans `src/fx.bundle.js`. Copyright © 2010-2026 three.js authors.
- Police [Alegreya](https://github.com/google/fonts/tree/main/ofl/alegreya) (licence SIL OFL 1.1, voir `src/polices/OFL.txt`), intégrée à `index.html`.

Projet personnel, sans lien avec une émission de télévision, un éditeur de jeux ou les ayants droit des univers cités en thèmes.
