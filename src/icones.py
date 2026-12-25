"""Dessine les icônes de l'écran d'accueil (un phare) : python3 -I src/icones.py"""
import math, pathlib, struct, zlib

out = pathlib.Path(__file__).resolve().parent.parent / 'icons'
out.mkdir(exist_ok=True)

def colour(x, y):  # x, y entre 0 et 1
    def band(top, bottom, half_top, half_bottom):
        return top <= y < bottom and abs(x - .5) <= half_top + (half_bottom - half_top) * (y - top) / (bottom - top)
    if y > .80 + .018 * math.sin(x * 22):
        return (14, 107, 116) if y < .87 + .014 * math.sin(x * 17 + 2) else (9, 66, 82)
    if band(.38, .82, .085, .15):
        return (196, 62, 48) if int((y - .38) / .11) % 2 else (246, 236, 214)
    if band(.355, .38, .13, .13):
        return (233, 188, 92)
    if band(.265, .355, .075, .075):
        return (255, 226, 140)
    if band(.185, .265, .01, .11):
        return (196, 62, 48)
    glow = max(0, 1 - math.hypot(x - .5, y - .31) / .55)
    beam = .5 if abs(y - .31) < abs(x - .5) * .2 and abs(x - .5) > .09 else 0
    light = min(1, glow * glow * .55 + beam * (1 - abs(x - .5) * 1.5))
    night = (10, 24, 48)
    return tuple(int(n + (g - n) * light) for n, g in zip(night, (255, 214, 130)))

def png(size):
    rows = bytearray()
    for j in range(size):
        rows.append(0)
        for i in range(size):
            px = [colour((i + a) / size, (j + b) / size) for a in (.25, .75) for b in (.25, .75)]
            rows += bytes(sum(c) // 4 for c in zip(*px))
    def chunk(kind, data):
        return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))
    head = struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)
    (out / f'icone-{size}.png').write_bytes(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', head) + chunk(b'IDAT', zlib.compress(rows, 9)) + chunk(b'IEND', b''))

for size in (180, 192, 512):
    png(size)
