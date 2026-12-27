import base64, csv, json, re, pathlib, unicodedata

root = pathlib.Path(__file__).resolve().parent.parent
# La banque d'origine contient des octets Windows-1252 lus comme des caractères de contrôle (’ œ Œ € affichés en carré).
CP1252 = {c: bytes([c]).decode('cp1252', 'ignore') for c in range(0x80, 0xA0)}
bank = json.loads((root / 'data/bank.fr.json').read_text(encoding='utf-8'))
clean = lambda s: re.sub(r'</?[a-z]*>|</', '', s).strip()
bank['qs'] = [[*q[:2], *(t.translate(CP1252) for t in q[2:])] for q in bank['qs']]
bank['qs'] = [r[:2] + [clean(s) for s in r[2:]] for r in bank['qs']]
# Questions formulées « à ce jour » : elles peuvent être périmées (banque datée de 2022).
dated = re.compile(r"actuel|aujourd'hui|à ce jour|de nos jours|en ce moment|dernier record|détient le record|jusqu'à présent", re.I)
bank['qs'] = [r for r in bank['qs'] if not dated.search(r[2])]
# Technologie, IA et aéronautique, au format du fichier d'import (réparties dans les thèmes existants).
with (root / 'data/moderne.csv').open(encoding='utf-8', newline='') as src:
    rows = list(csv.reader(src, delimiter=';'))[1:]
assert all(len(r) == 7 and r[1] in ('0', '1', '2') and len(set(r[3:])) == 4 for r in rows), 'moderne.csv'
assert len({r[2].lower() for r in rows}) == len(rows), 'question en double dans moderne.csv'
known = {r[2].lower() for r in bank['qs']}
print('  moderne.csv :', len(rows), 'questions, déjà présentes dans la banque :', [r[2] for r in rows if r[2].lower() in known])
bank['qs'] += [[bank['cats'].index(r[0]), int(r[1]), *r[2:]] for r in rows if r[2].lower() not in known]
# Énigmes de logique (voir src/logique.py) : nouveau thème, ajouté en dernier pour ne pas décaler les autres.
with (root / 'data/logique.csv').open(encoding='utf-8', newline='') as src:
    rows = list(csv.reader(src, delimiter=';'))[1:]
assert all(len(r) == 7 and r[1] in ('0', '1', '2') and len(set(r[3:])) == 4 for r in rows), 'logique.csv'
bank['cats'].append('Logique')
bank['qs'] += [[bank['cats'].index(r[0]), int(r[1]), *r[2:]] for r in rows]
# Complément OpenQuizzDB (CC BY-SA 4.0) : questions absentes de la sélection d'origine, au format du fichier d'import.
extra = json.loads((root / 'data/openquizzdb.json').read_text(encoding='utf-8'))
assert all(len(r) == 7 and r[1] in (0, 1, 2) and len(set(r[3:])) == 4 for r in extra), 'openquizzdb.json'
bank['qs'] += [[bank['cats'].index(r[0]), *r[1:]] for r in extra]
# Soirées à thème (data/speciales.txt) : « =Nom » puis « niveau|question|réponse|fausse|fausse|fausse ».
packs, pack = [], None
for line in (root / 'data/speciales.txt').read_text(encoding='utf-8').splitlines():
    if line.startswith('='):
        pack = line[1:]
        packs.append(pack)
        bank['cats'].append(pack)
    elif line:
        level, *rest = line.split('|')
        assert level in ('0', '1', '2') and len(rest) == 5 and len(set(rest[1:])) == 4, f'speciales.txt : {line}'
        bank['qs'].append([bank['cats'].index(pack), int(level), *rest])
bank['packs'] = packs
# Enrichissement : « thème|sous-catégorie|niveau|question|réponse|fausse|fausse|fausse ».
added_sub = {}
for line in (root / 'data/ajouts.txt').read_text(encoding='utf-8').splitlines():
    theme, sub, level, *rest = line.split('|')
    assert level in ('0', '1', '2') and len(rest) == 5 and len(set(rest[1:])) == 4, f'ajouts.txt : {line}'
    bank['qs'].append([bank['cats'].index(theme), int(level), *rest])
    if sub != '-':
        added_sub.setdefault(theme, {})[rest[0]] = int(sub)
# Les thèmes reçoivent aussi, en copie, les questions de la banque qui les concernent.
# Décennies : une année de la période citée dans l'énoncé (pas une fourchette, qui déborde souvent).
span = re.compile(r'\b(1[89]|20)\d\d\s*(à|-|et)\s*(1[89]|20)\d\d\b|\bdepuis (1[89]|20)\d\d\b')
def about(pattern, full=True, cat=None, decade=False):
    rx = re.compile(pattern, re.I)
    return lambda q: ((cat is None or bank['cats'][q[0]] == cat) and bool(rx.search(' '.join(q[2:4]) if full else q[2]))
                      and not (decade and span.search(q[2])))
rules = {
    'Nos années 80': about(r'\b198\d\b|années (80|quatre-vingts?)\b', False, decade=True),
    'Nos années 90': about(r'\b199\d\b|années (90|quatre-vingt-dix)\b', False, decade=True),
    'Années 2000': about(r'\b200\d\b|années 2000\b', False, decade=True),
    'Années 2010-2026': about(r'\b(201\d|202[0-6])\b|années (2010|2020)\b', False, decade=True),
    'Star Wars': about(r'star wars|jedi|dark vador|skywalker|guerre des étoiles'),
    'James Bond': about(r'james bond|\b007\b'),
    'Cinéma en France': about(r'français|\bfrance\b|louis de funès|bourvil|gabin|depardieu|delon|belmondo|deneuve|bardot|truffaut|godard|besson|les césar|fernandel|coluche|pagnol|\btati\b', cat='Cinéma'),
    'Gastronomie en France': about(r'français|\bfrance\b|bretagne|breton|alsac|provence|provençal|normand|savoie|savoyard|\blyon|bourgogne|bourguignon|bordeaux|bordelais|auvergne|périgord|lorrain|champagne|\bjura\b|\bcorse\b|basque|niçois|marseille|toulouse|dijon', cat='Gastronomie'),
}
assert set(rules) <= set(packs), 'règle pour un thème inconnu'
news_rows = json.loads((root / 'data/actualite.json').read_text(encoding='utf-8'))
pool = [q for q in bank['qs'] if bank['cats'][q[0]] not in packs] + [[bank['cats'].index(t), *r] for t, rows in news_rows.items() for r in rows]
# Décennie 2010 : une question recopiée se range d'après sa catégorie d'origine (sinon tout finit dans la sixième).
DECADE = 'Années 2010-2026'
slot = {'Musique': 0, 'Cinéma': 1, 'Télévision': 1, 'Arts': 3, 'Littérature': 3, 'Bande dessinée': 3, 'Gastronomie': 3, 'Informatique': 4, 'Web': 4,
        'Sciences': 4, 'Sports': 5, 'Loisirs': 5}
copied_sub = {}
for name, match in rules.items():
    cat = bank['cats'].index(name)
    have = {q[2].lower() for q in bank['qs'] if q[0] == cat}
    for q in pool:
        if len(q) == 7 and q[2].lower() not in have and match(q) and not (name == 'Années 2000' and 'bitcoin en janvier 2018' in q[2]):
            have.add(q[2].lower())
            bank['qs'].append([cat, *q[1:]])
            if name == DECADE:
                copied_sub[q[2]] = slot.get(bank['cats'][q[0]], 2)
# Questions tirées de Wikidata (CC0), ajoutées après le tri pour ne pas être recopiées dans les soirées à thème.
wiki = json.loads((root / 'data/wikidata.json').read_text(encoding='utf-8'))
assert all(len(r) == 7 and r[1] in (0, 1, 2) and len(set(r[3:])) == 4 for r in wiki), 'wikidata.json'
bank['qs'] += [[bank['cats'].index(r[0]), *r[1:]] for r in wiki]
# Questions récentes (2022-2026), rangées par thème et ajoutées après le tri : [niveau, question, réponse, 3 fausses].
news = json.loads((root / 'data/actualite.json').read_text(encoding='utf-8'))
extra = [[bank['cats'].index(theme), *r] for theme, rows in news.items() for r in rows]
assert all(len(r) == 7 and r[1] in (0, 1, 2) and len(set(r[3:])) == 4 for r in extra)
bank['qs'] += extra
bank['recent'] = len(extra)  # les dernières de la liste
# Les six catégories de chaque thème (éditions du Trivial Pursuit, data/editions.json)
# et le rangement de chaque question (data/categories-themes.json, par énoncé).
bank['sub'] = json.loads((root / 'data/editions.json').read_text(encoding='utf-8'))
assert list(bank['sub']) == packs and all(len(v) == 6 for v in bank['sub'].values()), 'editions.json'
labels = json.loads((root / 'data/categories-themes.json').read_text(encoding='utf-8'))
labels = {name: {text.translate(CP1252): k for text, k in rows.items()} for name, rows in labels.items()}
labels[DECADE] = {**copied_sub, **labels.get(DECADE, {})}
for name, rows in added_sub.items():
    labels.setdefault(name, {}).update(rows)
bank['subOf'], unfiled = {}, 0
for i, q in enumerate(bank['qs']):
    name = bank['cats'][q[0]]
    if name in packs:
        k = labels.get(name, {}).get(q[2])
        unfiled += k is None
        bank['subOf'][i] = 5 if k is None else k
print('  questions à thème sans catégorie (rangées dans la sixième) :', unfiled)
for name in packs:
    mine = [bank['subOf'][i] for i, q in enumerate(bank['qs']) if bank['cats'][q[0]] == name]
    print(f'  {name} :', ', '.join(f'{c} {mine.count(k)}' for k, c in enumerate(bank['sub'][name])))
data = json.dumps(bank, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
template = pathlib.Path(__file__).with_name('template.html').read_text(encoding='utf-8')
here = pathlib.Path(__file__).parent
for mark, name in (('/*__PLATEAU_CSS__*/', 'plateau.css'), ('//__PLATEAU_JS__', 'plateau.js')):
    assert template.count(mark) == 1, mark
    text = (here / name).read_text(encoding='utf-8')
    if name == 'plateau.css':
        text += (here / 'univers.css').read_text(encoding='utf-8')
        # Police des Six Phares, intégrée pour rester jouable hors ligne (licence : polices/OFL.txt).
        font = base64.b64encode((here / 'polices/Alegreya.ttf').read_bytes()).decode()
        text = "@font-face{font-family:'Alegreya Phares';font-weight:400 900;src:url(data:font/ttf;base64," + font + ") format('truetype')}\n" + text
    else:
        text += (here / 'bilan.js').read_text(encoding='utf-8')
    template = template.replace(mark, text)
families = json.loads((root / 'data/familles.json').read_text(encoding='utf-8'))
# Thèmes fourre-tout : hors plateau, car leurs questions ne correspondent à aucune catégorie.
general = ['Culture générale', 'Vie quotidienne', 'Pays du monde']
assert sorted(general + [t for f in families for t in f['themes']]) == sorted(c for c in bank['cats'] if c not in packs), 'chaque thème classé une seule fois'
assert not any(0x80 <= ord(c) < 0xA0 for q in bank['qs'] for t in q[2:] for c in t), 'caractère mal encodé'
assert template.count('__FAMILIES__') == 1
template = template.replace('__FAMILIES__', json.dumps(families, ensure_ascii=False))
# Une banque par catégorie, au format du fichier d'import du jeu.
(root / 'banques').mkdir(exist_ok=True)
levels = ['Débutant', 'Confirmé', 'Expert']
slug = lambda name: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode().lower()).strip('-')
specials = [{'file': 'theme-' + slug(name), 'name': name, 'themes': [name]} for name in packs]
for f in families + [{'file': '7-culture-generale', 'name': 'Culture générale (hors plateau)', 'themes': general}] + specials:
    rows = sorted((bank['cats'][q[0]], q[1], q[2:]) for q in bank['qs'] if bank['cats'][q[0]] in f['themes'])
    with (root / 'banques' / (f['file'] + '.csv')).open('w', encoding='utf-8-sig', newline='') as out:
        w = csv.writer(out, delimiter=';')
        w.writerow(['theme', 'niveau', 'question', 'reponse', 'fausse1', 'fausse2', 'fausse3'])
        w.writerows([theme, levels[lv], *rest] for theme, lv, rest in rows)
    print(f"  {f['name']}: {len(rows)} ({', '.join(str(sum(r[1] == n for r in rows)) for n in range(3))})")
# Les autres jeux : un socle commun puis un fichier par jeu.
jeux = ''.join((here / 'jeux' / f'{n}.js').read_text(encoding='utf-8') for n in ('images', 'commun', 'damier', 'buzzer', 'midi', 'fauteuil', 'million'))
for mark, text in (('//__JEUX_JS__', jeux), ('/*__JEUX_CSS__*/', (here / 'jeux' / 'jeux.css').read_text(encoding='utf-8'))):
    assert template.count(mark) == 1, mark
    template = template.replace(mark, text)
page = template.replace('__BANK__', data)
# Décors 3D : three.js déjà assemblé (voir src/fx.src.js), ajouté en fin de page pour rester hors ligne.
fx = (here / 'fx.bundle.js').read_text(encoding='utf-8').replace('</script', '<\\/script')
end = page.rindex('</body>')
page = page[:end] + '<script>' + fx + '</script>\n' + page[end:]
(root / 'index.html').write_text(page, encoding='utf-8')
print(len(bank['qs']), (root / 'index.html').stat().st_size)
