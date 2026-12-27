"""Écrit data/logique.csv : énigmes originales, à quatre choix, lisibles à l'oral.

Les suites et les calculs sont engendrés ici, donc la bonne réponse est calculée et non recopiée.
"""
import csv, pathlib, random

rng = random.Random(7)
rows, seen = [], set()


def add(level, question, good, wrong):
    good = str(good)
    others = []
    for w in map(str, wrong):
        if w != good and w not in others:
            others.append(w)
    assert len(others) >= 3, (question, good, others)
    assert question not in seen and ';' not in question, question
    seen.add(question)
    rows.append(['Logique', level, question, good, *others[:3]])


def near(n, *likely):
    """Mauvaises réponses crédibles : erreurs probables d'abord, puis valeurs voisines."""
    spread = [n + d for d in rng.sample([-4, -3, -2, -1, 1, 2, 3, 4, 6], 9)]
    return [v for v in [*likely, *spread] if v > 0]


def series(level, terms, answer, *likely):
    add(level, f"Quel nombre vient après : {', '.join(map(str, terms))} ?", answer, near(answer, *likely))


# Pas constant
for start, step in [(3, 4), (5, 6), (2, 7), (11, 9), (4, 11), (8, 5), (7, 8), (1, 13)]:
    t = [start + step * i for i in range(4)]
    series(0, t, t[-1] + step, t[-1] + step + 2, t[-1] + step - 1)
for start, step in [(50, 6), (81, 9), (100, 12), (64, 7), (95, 15)]:
    t = [start - step * i for i in range(4)]
    series(0, t, t[-1] - step, t[-1] - step + 2, t[-1] - step - 1)
# Multiplication constante
for start, ratio in [(2, 3), (3, 2), (5, 2), (1, 4), (4, 3), (7, 2), (2, 5), (6, 2)]:
    t = [start * ratio ** i for i in range(4)]
    series(0 if ratio == 2 else 1, t, t[-1] * ratio, t[-1] + t[-1] - t[-2], t[-1] * (ratio + 1))
# Écarts qui grandissent
for start, first, grow in [(2, 1, 1), (1, 3, 2), (5, 2, 3), (4, 5, 1), (3, 4, 4), (10, 1, 2), (6, 3, 3), (1, 2, 5)]:
    t, gap = [start], first
    for _ in range(4):
        t.append(t[-1] + gap)
        gap += grow
    series(1, t, t[-1] + gap, t[-1] + gap - grow, t[-1] + gap + grow)
# Carrés et cubes
for base, shift in [(1, 0), (3, 0), (2, 1), (1, -1), (4, 2)]:
    f = lambda n: n * n + shift
    first = base + 1 if shift == -1 else base
    t = [f(first + i) for i in range(4)]
    series(1, t, f(first + 4), 2 * t[-1] - t[-2], f(first + 4) + 2)
for base in (1, 2):
    t = [(base + i) ** 3 for i in range(3)]
    series(2, t, (base + 3) ** 3, 2 * t[-1] - t[-2], (base + 3) ** 2)
# Chaque terme est la somme des deux précédents
for a, b in [(1, 2), (2, 5), (3, 4), (4, 7), (1, 6), (5, 8)]:
    t = [a, b]
    while len(t) < 5:
        t.append(t[-1] + t[-2])
    series(2, t, t[-1] + t[-2], 2 * t[-1], t[-1] + t[-3] + 1)
# Deux opérations en alternance
for start, k, m in [(3, 2, 1), (1, 3, 2), (4, 2, 3), (2, 2, 5), (5, 2, 2), (2, 3, 4)]:
    t = [start]
    for i in range(5):
        t.append(t[-1] + k if i % 2 == 0 else t[-1] * m if m > 1 else t[-1] * 2)
    nxt = t[-1] * (m if m > 1 else 2)
    series(2, t, nxt, t[-1] + k, t[-1] + t[-1] - t[-2])
# Deux suites entremêlées
for a, da, b, db in [(2, 2, 10, 10), (1, 3, 20, -2), (5, 5, 3, 1), (30, -3, 2, 4), (7, 1, 50, -5)]:
    t = [v for i in range(3) for v in (a + da * i, b + db * i)]
    series(2, t, a + da * 3, b + db * 3, t[-1] + da)

# Suites de lettres
ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
for start, step, level in [(0, 2, 0), (1, 2, 0), (0, 3, 0), (25, -1, 0), (25, -2, 1), (2, 4, 1), (24, -3, 1),
                           (1, 4, 1), (0, 5, 1), (22, -4, 1), (3, 3, 0), (4, 5, 1)]:
    t = [ALPHA[start + step * i] for i in range(4)]
    n = start + step * 4
    add(level, f"Quelle lettre vient après : {', '.join(t)} ?", ALPHA[n],
        [ALPHA[(n + d) % 26] for d in (1, -1, 2, -2)])
for start in (0, 1, 2, 3):
    idx, gap = [start], 1
    for _ in range(3):
        idx.append(idx[-1] + gap)
        gap += 1
    n = idx[-1] + gap
    add(2, f"Quelle lettre vient après : {', '.join(ALPHA[i] for i in idx)} ?", ALPHA[n],
        [ALPHA[n - 1], ALPHA[n + 1], ALPHA[n - 2], ALPHA[n + 2]])

# Jours de la semaine
DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
for today, ahead, level in [(0, 10, 0), (2, 15, 0), (4, 9, 0), (1, 30, 1), (5, 45, 1), (3, 100, 2), (6, 60, 1),
                            (0, 365, 2), (2, 50, 1), (4, 200, 2)]:
    good = (today + ahead) % 7
    add(level, f"Nous sommes {DAYS[today]}. Quel jour serons-nous dans {ahead} jours ?", DAYS[good],
        [DAYS[(good + d) % 7] for d in (1, -1, 2)])

# Petits problèmes
for n, each, more in [(3, 3, 9), (4, 4, 12), (5, 5, 100), (6, 6, 18), (7, 7, 21)]:
    add(1, f"Si {n} machines fabriquent {n} pièces en {n} minutes, combien de minutes faut-il à {more} machines pour fabriquer {more} pièces ?",
        n, [more, 1, n * 2, more // n * n + 1])
for total, diff in [(11, 10), (22, 20), (33, 30), (110, 100), (55, 50)]:
    small = (total - diff) / 2
    fmt = lambda v: f"{v:.2f}".replace('.', ',') + " €"
    cents = lambda v: fmt(v / 10)
    add(2, f"Un stylo et sa gomme coûtent {cents(total)} en tout. Le stylo coûte {cents(diff)} de plus que la gomme. Combien coûte la gomme ?",
        cents(small), [cents(total - diff), cents(small * 3), cents(small / 2), cents(diff / 2)])
for days in (10, 20, 30, 48, 60):
    add(2, f"Des nénuphars doublent leur surface chaque jour et couvrent tout l'étang en {days} jours. En combien de jours couvrent-ils la moitié ?",
        f"{days - 1} jours", [f"{days // 2} jours", f"{days - 2} jours", f"{days // 2 + 1} jours"])
for n in (5, 8, 10, 12, 20):
    add(0 if n <= 8 else 1, f"On coupe une corde en {n} morceaux, sans la replier. Combien de coups de ciseaux faut-il ?",
        n - 1, [n, n + 1, n // 2, n - 2])
for n in (5, 6, 8, 10):
    add(1, f"Dans une salle, {n} personnes se serrent la main, chacune une fois avec chacune des autres. Combien de poignées de main ?",
        n * (n - 1) // 2, [n * (n - 1), n * n, n * (n + 1) // 2, n - 1])
for legs, heads in [(26, 8), (32, 10), (40, 14), (22, 7), (50, 18)]:
    rabbits = legs // 2 - heads
    add(2, f"Des poules et des lapins totalisent {heads} têtes et {legs} pattes. Combien y a-t-il de lapins ?",
        rabbits, near(rabbits, heads - rabbits, heads // 2, legs // 4))

# Énigmes écrites à la main : niveau | question | réponse | trois fausses
HAND = """
0|Quel mot n'a pas sa place : pomme, poire, cerise, carotte ?|carotte|pomme|poire|cerise
0|Quel mot n'a pas sa place : violon, guitare, harpe, trompette ?|trompette|violon|guitare|harpe
0|Quel nombre n'a pas sa place : 4, 8, 12, 15 ?|15|4|8|12
0|Quelle forme n'a pas sa place : carré, rectangle, losange, cercle ?|cercle|carré|rectangle|losange
1|Quel nombre n'a pas sa place : 9, 16, 25, 30 ?|30|9|16|25
1|Quel nombre n'a pas sa place : 7, 11, 13, 15 ?|15|7|11|13
1|Quel mot n'a pas sa place : radar, kayak, été, lune ?|lune|radar|kayak|été
2|Quel nombre n'a pas sa place : 27, 64, 100, 125 ?|100|27|64|125
0|Main est à gant ce que pied est à quoi ?|chaussette|chapeau|écharpe|ceinture
0|Oiseau est à nid ce qu'abeille est à quoi ?|ruche|terrier|tanière|étable
0|Jour est à nuit ce que blanc est à quoi ?|noir|gris|clair|neige
1|Thermomètre est à température ce que baromètre est à quoi ?|pression|humidité|vitesse|altitude
1|Auteur est à roman ce que compositeur est à quoi ?|symphonie|orchestre|violon|concert
1|8 est à 64 ce que 5 est à quoi ?|25|40|10|125
2|12 est à 21 ce que 47 est à quoi ?|74|56|94|77
0|Léa est plus grande que Tom et Tom est plus grand que Zoé. Qui est le plus petit des trois ?|Zoé|Tom|Léa|On ne peut pas savoir
1|Paul court plus vite que Marc. Jean court moins vite que Marc. Qui arrive en tête des trois ?|Paul|Marc|Jean|On ne peut pas savoir
2|Anne est plus âgée que Bob. Chloé est plus âgée que Bob. Qui est l'aînée des trois ?|On ne peut pas savoir|Anne|Chloé|Bob
1|Tous les blips sont des blops et tous les blops sont des blups. Que peut-on affirmer ?|Tous les blips sont des blups|Tous les blups sont des blips|Aucun blup n'est un blip|Tous les blops sont des blips
2|Aucun chat n'est un poisson. Félix est un chat. Que peut-on affirmer ?|Félix n'est pas un poisson|Félix est un poisson|Aucun poisson ne nage|Tous les chats s'appellent Félix
2|S'il pleut, la route est mouillée. La route n'est pas mouillée. Que peut-on en déduire ?|Il ne pleut pas|Il pleut|Il va pleuvoir|Rien du tout
0|Dans une course, vous dépassez le deuxième. Quelle place occupez-vous ?|deuxième|première|troisième|dernière
0|Qu'est-ce qui pèse le plus lourd : un kilo de plumes ou un kilo de plomb ?|Ils pèsent le même poids|Le kilo de plomb|Le kilo de plumes|Cela dépend du volume
1|Le père de Luc a trois fils : Riri, Fifi et qui d'autre ?|Luc|Loulou|Picsou|On ne peut pas savoir
1|Le frère de ma mère a un fils. Qu'est-il pour moi ?|mon cousin|mon neveu|mon oncle|mon frère
1|La fille du frère de mon père est ma quoi ?|cousine|nièce|tante|sœur
2|Une femme regarde un portrait et dit : « Sa mère est la fille unique de ma mère. » Qui est sur le portrait ?|son enfant|elle-même|sa mère|sa sœur
2|Un homme a cinq filles et chaque fille a un frère. Combien a-t-il d'enfants au minimum ?|6|10|5|11
0|Combien de mois de l'année comptent au moins 28 jours ?|12|1|2|11
1|Un fermier a 17 moutons. Tous sauf 9 s'enfuient. Combien lui en reste-t-il ?|9|8|17|26
1|Vous avez 3 pommes et vous en prenez 2. Combien de pommes avez-vous entre les mains ?|2|1|3|5
1|Un escargot grimpe 3 m le jour et glisse de 2 m la nuit sur un mur de 10 m. Quel jour atteint-il le sommet ?|le 8e|le 10e|le 9e|le 7e
1|Une horloge sonne 6 coups en 5 secondes. En combien de secondes sonne-t-elle 12 coups ?|11|10|12|9
2|Il est 3 h 15. Quel angle forment les deux aiguilles d'une horloge ?|7,5 degrés|0 degré|15 degrés|5 degrés
1|Un livre a des pages numérotées de 1 à 100. Combien de fois le chiffre 9 est-il imprimé ?|20|10|11|19
1|Combien de carrés au total compte une grille de 2 cases sur 2 ?|5|4|6|8
2|Combien de carrés au total compte une grille de 3 cases sur 3 ?|14|9|10|13
2|Il y a 10 chaussettes noires et 10 blanches dans un tiroir. Combien en sortir à l'aveugle pour être sûr d'avoir une paire de même couleur ?|3|2|11|12
2|Dans un sac, 4 billes rouges, 4 vertes et 4 bleues. Combien en tirer à l'aveugle pour être sûr d'en avoir 2 de la même couleur ?|4|3|5|9
"""
for line in HAND.strip().splitlines():
    level, question, good, *wrong = line.split('|')
    add(int(level), question, good, wrong)

# ---------- Deuxième série : davantage de formats, tirés au sort avec une graine fixe ----------
import itertools

NAMES = ['Alice', 'Bruno', 'Clara', 'David', 'Emma', 'Farid', 'Gina', 'Hugo', 'Inès', 'Jules', 'Karim', 'Lola', 'Marius', 'Nina', 'Oscar', 'Paula']
FEMALE = {'Alice', 'Clara', 'Emma', 'Gina', 'Inès', 'Lola', 'Nina', 'Paula'}


def fill(target, make):
    """Ajoute des énigmes d'un même format jusqu'au nombre voulu, sans doublon."""
    start, tries = len(rows), 0
    while len(rows) - start < target:
        tries += 1
        assert tries < target * 200, make.__name__
        level, question, good, wrong = make()
        if question in seen or len({str(w) for w in wrong} - {str(good)}) < 3:
            continue
        add(level, question, good, wrong)


def seq_text(terms):
    return f"Quel nombre vient après : {', '.join(map(str, terms))} ?"


def arithmetic():
    a, k = rng.randint(2, 60), rng.choice([3, 4, 6, 7, 8, 9, 11, 12, 14, 15])
    sign = rng.choice([1, 1, -1])
    if sign < 0:
        a += k * 6
    t = [a + sign * k * i for i in range(4)]
    n = t[-1] + sign * k
    return 0, seq_text(t), n, near(n, n + 1, n - sign * 2)


def growing():
    a, gap, grow = rng.randint(1, 30), rng.randint(1, 9), rng.randint(1, 7)
    t = [a]
    for _ in range(4):
        t.append(t[-1] + gap)
        gap += grow
    n = t[-1] + gap
    return 1, seq_text(t), n, near(n, n - grow, n + grow)


def times_plus():
    a, m, k = rng.randint(1, 14), rng.choice([2, 2, 3]), rng.choice([-1, 1, 2, 3])
    t = [a + 1]
    for _ in range(3):
        t.append(t[-1] * m + k)
    n = t[-1] * m + k
    return 2, seq_text(t), n, near(n, t[-1] * m, n + m, t[-1] + (t[-1] - t[-2]))


def twin():
    a, da = rng.randint(1, 15), rng.randint(2, 6)
    b, db = rng.randint(30, 80), rng.choice([-5, -4, -3, 5, 10])
    t = [v for i in range(3) for v in (a + da * i, b + db * i)]
    n = a + da * 3
    return 2, seq_text(t), n, near(n, b + db * 3, t[-1] + da)


def missing():
    a, k = rng.randint(2, 40), rng.randint(3, 13)
    t = [a + k * i for i in range(5)]
    hole = rng.choice([1, 2, 3])
    good = t[hole]
    shown = ', '.join('…' if i == hole else str(v) for i, v in enumerate(t))
    return 0, f"Quel nombre manque : {shown} ?", good, near(good, good + 1, good - 1)


def domino():
    a, b = rng.randint(0, 6), rng.randint(0, 6)
    da, db = rng.choice([1, 2, -1, -2]), rng.choice([1, 2, -1, -2, 3])
    piece = lambda i: f"{(a + da * i) % 7}-{(b + db * i) % 7}"
    good = piece(4)
    x, y = map(int, good.split('-'))
    wrong = [f"{(x + 1) % 7}-{y}", f"{x}-{(y + 1) % 7}", f"{y}-{x}", f"{(x - 1) % 7}-{(y - 1) % 7}"]
    return 2, f"Dominos (après 6 on revient à 0). Quel domino vient après : {', '.join(piece(i) for i in range(4))} ?", good, wrong


def letter_number():
    start, step = rng.randint(0, 8), rng.choice([1, 2, 3])
    n0, dn = rng.randint(1, 9), rng.choice([1, 2, 3, 5])
    pair = lambda i: f"{ALPHA[start + step * i]}{n0 + dn * i}"
    l, n = start + step * 4, n0 + dn * 4
    return 1, f"Qu'est-ce qui vient après : {', '.join(pair(i) for i in range(4))} ?", pair(4), [
        f"{ALPHA[l + 1]}{n}", f"{ALPHA[l]}{n + 1}", f"{ALPHA[l - 1]}{n}", f"{ALPHA[l]}{n - 1}"]


WORDS = ['CHAT', 'LUNE', 'PONT', 'VENT', 'BLEU', 'ROSE', 'MAIN', 'PAIN', 'LOUP', 'NUIT', 'FEU', 'SEL', 'MUR', 'PORT',
         'CIEL', 'DENT', 'GARE', 'LIRE', 'MIDI', 'NOIR', 'OURS', 'PIED', 'SAC', 'TOIT', 'VIN', 'JOUR', 'CLE', 'BAL']


def shift(word, k):
    return ''.join(ALPHA[(ALPHA.index(c) + k) % 26] for c in word)


def cipher():
    model, word = rng.sample(WORDS, 2)
    k = rng.choice([1, 1, 2, -1, 3])
    good = shift(word, k)
    wrong = [shift(word, k + 1), shift(word, -k), shift(word, k)[::-1], shift(word, k - 1 if k != 1 else 3)]
    return (1 if abs(k) == 1 else 2), f"Si {model} s'écrit {shift(model, k)}, comment s'écrit {word} ?", good, wrong


def ranking():
    size = rng.choice([3, 3, 4])
    order = rng.sample(NAMES, size)  # du plus grand au plus petit
    trait, more, less, top, bottom = rng.choice([
        ('grand', 'plus grand', 'plus petit', 'le plus grand', 'le plus petit'),
        ('âgé', 'plus âgé', 'plus jeune', "l'aîné", 'le benjamin'),
        ('rapide', 'plus rapide', 'moins rapide', 'le plus rapide', 'le moins rapide'),
        ('riche', 'plus riche', 'moins riche', 'le plus riche', 'le moins riche')])
    def clue(x, adj, y):
        if x in FEMALE and adj.endswith(('grand', 'petit', 'âgé')):
            adj += 'e'
        return f"{x} est {adj} {'qu’' if y[0] in 'AEIOUH' else 'que '}{y}".replace('’', "'")

    clues = [clue(a, more, b) if rng.random() < .6 else clue(b, less, a) for a, b in zip(order, order[1:])]
    rng.shuffle(clues)
    ask_top = rng.random() < .5
    good = order[0] if ask_top else order[-1]
    wrong = [n for n in order if n != good]
    if size == 3:
        wrong.append('On ne peut pas savoir')
    return (0 if size == 3 else 2), f"{'. '.join(clues)}. Qui est {top if ask_top else bottom} ?", good, wrong


def compass():
    points = ['le nord', "l'est", 'le sud', "l'ouest"]
    turns = [('un quart de tour à droite', 1), ('un quart de tour à gauche', -1), ('un demi-tour', 2)]
    start = rng.randrange(4)
    moves = [rng.choice(turns) for _ in range(rng.choice([2, 3, 4]))]
    good = points[(start + sum(v for _, v in moves)) % 4]
    text = ', puis '.join(m for m, _ in moves)
    return len(moves) - 2, f"Vous regardez vers {points[start]}. Vous faites {text}. Vers où regardez-vous ?", good, [p for p in points if p != good]


def clock():
    h, m, add_m = rng.randint(1, 22), rng.choice([5, 10, 20, 25, 35, 40, 45, 50, 55]), rng.choice([25, 35, 45, 50, 75, 95, 130])
    fmt = lambda t: f"{t // 60 % 24} h {t % 60:02d}"
    start = h * 60 + m
    good = start + add_m
    return (0 if add_m < 60 else 1), f"Il est {fmt(start)}. Quelle heure sera-t-il dans {add_m} minutes ?", fmt(good), [
        fmt(good + 10), fmt(good - 10), fmt(good + 60), fmt(good - 60)]


def ages():
    child, mult, years = rng.randint(10, 14), rng.choice([3, 4]), rng.randint(3, 12)
    who = rng.choice(NAMES)
    good = child * mult + years
    return 1, f"{who} a {child} ans et sa mère a {mult} fois son âge. Quel âge aura sa mère dans {years} ans ?", good, near(
        good, child * mult, (child + years) * mult, child + years)


def price():
    n, unit, m = rng.randint(2, 6), rng.choice([2, 3, 4, 5, 6, 7, 8, 9]), rng.randint(7, 15)
    thing = rng.choice(['cahiers', 'croissants', 'billets', 'ampoules', 'badges', 'mangues'])
    good = m * unit
    return 0, f"{n} {thing} coûtent {n * unit} €. Combien coûtent {m} {thing} ?", f"{good} €", [
        f"{v} €" for v in near(good, m * n, good + unit, good - unit)]


def workers():
    n, days, m = rng.choice([(2, 12, 6), (3, 8, 4), (4, 9, 6), (5, 12, 10), (6, 10, 15), (8, 6, 4), (10, 6, 12),
                             (4, 15, 12), (6, 8, 4), (3, 20, 5), (9, 4, 6), (12, 5, 10), (5, 18, 15), (8, 9, 6)])
    good = n * days // m
    return 2, f"{n} ouvriers mettent {days} jours à faire un travail. Au même rythme, combien de jours mettraient {m} ouvriers ?", good, near(
        good, days, days * m // n, abs(days - (m - n)))


def percent():
    p, base = rng.choice([10, 20, 25, 50]), rng.choice([40, 60, 80, 120, 160, 200, 240, 300, 400])
    up = rng.random() < .5
    final = base * (100 + (p if up else -p)) // 100
    good = base
    return 2, f"Après une {'hausse' if up else 'baisse'} de {p} %, un article coûte {final} €. Quel était son prix de départ ?", f"{good} €", [
        f"{v} €" for v in (final * (100 - (p if up else -p)) // 100, final + (-p if up else p), good + 10, good - 10)]


def syllogism():
    a, b, c = rng.sample(['blips', 'glorfs', 'zoubs', 'kratons', 'mirlons', 'taflons', 'vorpes', 'snarks', 'plocs', 'drubs', 'gromms', 'tulmes'], 3)
    kind = rng.choice(['all', 'none', 'some'])
    if kind == 'all':
        return 1, f"Tous les {a} sont des {b}, et tous les {b} sont des {c}. Que peut-on affirmer ?", f"Tous les {a} sont des {c}", [
            f"Tous les {c} sont des {a}", f"Aucun {c[:-1]} n'est un {a[:-1]}", f"Tous les {b} sont des {a}"]
    if kind == 'none':
        return 2, f"Tous les {a} sont des {b}, et aucun {b[:-1]} n'est un {c[:-1]}. Que peut-on affirmer ?", f"Aucun {a[:-1]} n'est un {c[:-1]}", [
            f"Tous les {c} sont des {a}", f"Certains {a} sont des {c}", f"Tous les {b} sont des {a}"]
    return 2, f"Tous les {a} sont des {b}, et certains {c} sont des {a}. Que peut-on affirmer ?", f"Certains {c} sont des {b}", [
        f"Tous les {c} sont des {b}", f"Aucun {c[:-1]} n'est un {b[:-1]}", f"Tous les {b} sont des {a}"]


fill(62, arithmetic)
fill(97, growing)
fill(83, times_plus)
fill(55, twin)
fill(62, missing)
fill(76, domino)
fill(76, letter_number)
fill(110, cipher)
fill(124, ranking)
fill(69, compass)
fill(62, clock)
fill(33, ages)
fill(41, price)
fill(14, workers)
fill(25, percent)
fill(37, syllogism)

# Intrus et analogies : bonnes réponses choisies à la main
ODD = """
Mars|Vénus|Jupiter|Lune
Paris|Rome|Madrid|Milan
chêne|sapin|bouleau|tulipe
carré|triangle|losange|sphère
dauphin|baleine|orque|requin
aigle|faucon|buse|chauve-souris
fer|cuivre|zinc|verre
flûte|clarinette|hautbois|violoncelle
janvier|mars|juillet|avril
basket|handball|volley|judo
rubis|émeraude|saphir|ivoire
lion|tigre|léopard|hyène
oxygène|azote|hélium|eau
araignée|scorpion|tique|fourmi
Nil|Amazone|Danube|Sahara
"""
ODD_WHY = [0, 0, 1, 1, 1, 1, 1, 1, 2, 0, 1, 2, 1, 1, 0]
for level, line in zip(ODD_WHY, ODD.strip().splitlines()):
    items = line.split('|')
    good = items[-1]
    shown = items[:]
    rng.shuffle(shown)
    add(level, f"Quel mot n'a pas sa place : {', '.join(shown)} ?", good, items[:-1])

PAIRS = """
0|Poisson est à aquarium ce qu'oiseau est à quoi ?|volière|niche|clapier|vivier
0|Médecin est à hôpital ce qu'enseignant est à quoi ?|école|tribunal|usine|caserne
0|Pinceau est à peintre ce que scalpel est à qui ?|chirurgien|sculpteur|boulanger|jardinier
0|Heure est à montre ce que température est à quoi ?|thermomètre|boussole|balance|compas
1|Abeille est à essaim ce que loup est à quoi ?|meute|troupeau|banc|nuée
1|Poisson est à banc ce que mouton est à quoi ?|troupeau|meute|volée|harde
0|Chaud est à froid ce que haut est à quoi ?|bas|grand|loin|large
0|Clé est à serrure ce que mot de passe est à quoi ?|compte|clavier|écran|souris
1|Kilomètre est à distance ce qu'hectare est à quoi ?|surface|volume|masse|durée
1|Sculpteur est à marbre ce que potier est à quoi ?|argile|verre|bois|métal
1|Cheval est à poulain ce que cerf est à quoi ?|faon|marcassin|agneau|chevreau
1|Lion est à rugissement ce que corbeau est à quoi ?|croassement|hululement|bêlement|coassement
2|Géologue est à roches ce qu'entomologiste est à quoi ?|insectes|champignons|étoiles|fossiles
2|Claustrophobie est à espaces clos ce qu'arachnophobie est à quoi ?|araignées|serpents|hauteurs|foules
2|3 est à 27 ce que 4 est à quoi ?|64|16|48|81
1|6 est à 36 ce que 9 est à quoi ?|81|54|72|90
2|2 est à 5 ce que 6 est à quoi, si l'on double puis ajoute 1 ?|13|12|11|14
"""
for line in PAIRS.strip().splitlines():
    level, question, good, *wrong = line.split('|')
    add(int(level), question, good, wrong)

out = pathlib.Path(__file__).resolve().parent.parent / 'data/logique.csv'
with out.open('w', encoding='utf-8', newline='') as f:
    w = csv.writer(f, delimiter=';', lineterminator='\n')
    w.writerow(['theme', 'niveau', 'question', 'reponse', 'fausse1', 'fausse2', 'fausse3'])
    w.writerows(rows)
print(len(rows), 'énigmes', [sum(r[1] == n for r in rows) for n in range(3)])
