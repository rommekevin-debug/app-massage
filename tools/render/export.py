"""Exporte les rendus de shoot.cjs vers l'application (public/figures et public/hands).

Usage, depuis tools/render :
    node shoot.cjs final '<jobs des corps>'   # voir README.md
    node shoot.cjs hands '<jobs des mains>'
    python3 export.py

Nécessite Pillow.
"""
import json
from pathlib import Path

from PIL import Image, ImageOps

HERE = Path(__file__).parent
APP = HERE.parent.parent / 'public'
FIG = APP / 'figures'
HANDS = APP / 'hands'
FIG.mkdir(exist_ok=True)
HANDS.mkdir(exist_ok=True)


def save(im, path, width):
    im.resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(path, 'WEBP', quality=82, method=6)


# Corps : 1000 px de large, net en gros plan sur téléphone pour un poids raisonnable.
for name, out in [('elle-back', 'elle-back'), ('lui-back', 'lui-back'), ('elle-face', 'elle-face'), ('lui-face', 'lui-face'), ('bebe-baby', 'bebe')]:
    save(Image.open(HERE / 'final' / f'{name}.png').convert('RGBA'), FIG / f'{out}.webp', 1000)

# Plantes : un seul pied est rendu ; on le recadre pour qu'il aille de y = 18 à y = 226 (sur 240),
# puis on l'assemble avec son reflet. Le facteur f sert aux repères de src/figures/warp.ts et à Hand.tsx.
for g in ['elle', 'lui']:
    im = Image.open(HERE / 'final' / f'{g}-soles.png').convert('RGBA')
    s = im.width / 100
    x0, y0, x1, y1 = [v / s for v in im.split()[3].point(lambda v: 255 if v > 20 else 0).getbbox()]
    f = 208 / (y1 - y0)
    cx = (x0 + x1) / 2
    left, top = cx - 50 / f, y0 - 18 / f
    one = im.crop((round(left * s), round(top * s), round((left + 100 / f) * s), round((top + 240 / f) * s))).resize((600, 1440), Image.LANCZOS)
    pair = Image.new('RGBA', (1200, 1440))
    pair.alpha_composite(ImageOps.mirror(one), (0, 0))
    pair.alpha_composite(one, (600, 0))
    save(pair, FIG / f'{g}-soles.webp', 1000)
    print(g, 'plantes : facteur', round(f, 3), 'centre', round(cx, 2), 'orteils', round(y0, 1))

# Mains : l'avant-bras s'efface en fondu après le poignet, puis l'image est recadrée.
# `box` (cadre de 200 unités) est à reporter dans SPRITES de src/player/Hand.tsx.
meta = json.loads((HERE / 'hands' / 'marks.json').read_text())
for n, m in meta.items():
    im = Image.open(HERE / 'hands' / f'{n}.png').convert('RGBA')
    s = im.width / 200
    wy = m['marks']['Wrist'][1]
    a = im.split()[3]
    px = a.load()
    y0, y1 = wy + 12, wy + 40
    for y in range(im.height):
        yu = y / s
        if yu <= y0:
            continue
        k = max(0.0, 1 - (yu - y0) / (y1 - y0))
        k = k * k * (3 - 2 * k)
        for x in range(im.width):
            if px[x, y]:
                px[x, y] = int(px[x, y] * k)
    im.putalpha(a)
    bb = a.point(lambda v: 255 if v > 8 else 0).getbbox()
    bb = (max(0, bb[0] - 4), max(0, bb[1] - 4), min(im.width, bb[2] + 4), min(im.height, bb[3] + 4))
    c = im.crop(bb)
    c.resize((round(c.width * 0.6), round(c.height * 0.6)), Image.LANCZOS).save(HANDS / f'{n}.webp', 'WEBP', quality=85, method=6)
    print(n, 'box', [round(v / s, 1) for v in (bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1])], 'repères', m['marks'])
