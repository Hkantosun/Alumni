"""Küçük boy için sade favicon (32 birimlik ızgara): python3 favicon.py <public klasörü>"""
import sys, math
from PIL import Image, ImageDraw
pub = sys.argv[1]; S = 32                       # 32 px per unit, downscaled afterwards
G, W, Y = '#17453b', '#ffffff', '#d9b866'
im = Image.new('RGBA', (32 * S, 32 * S)); d = ImageDraw.Draw(im)
r = lambda x0, y0, x1, y1, c: d.rectangle((x0 * S, y0 * S, x1 * S - 1, y1 * S - 1), fill=c)
d.rounded_rectangle((0, 0, 32 * S - 1, 32 * S - 1), 7 * S, fill=G)
# cap
d.polygon([(x * S, y * S) for x, y in ((16, 2), (29, 7.5), (16, 13), (3, 7.5))], fill=W)
r(26, 8, 28, 14, Y)
# gate: middle block, two towers with battlements, horseshoe arch
r(10, 14, 22, 27, W); r(4, 18, 10, 27, W); r(22, 18, 28, 27, W)
for x in (4, 8, 22, 26): r(x, 16, x + 2, 18, W)
d.polygon([(x * S, y * S) for x, y in ((16, 14), (10, 11.4), (10, 14), (22, 14), (22, 11.4))], fill=G)
d.ellipse((11.6 * S, 16.4 * S, 20.4 * S, 25.2 * S), fill=G); d.rectangle((12.2 * S, 22 * S, 19.8 * S, 27 * S), fill=G)
r(4, 28, 28, 30, Y)
im.resize((192, 192), Image.LANCZOS).save(f'{pub}/favicon.png', optimize=True)
sizes = [im.resize((n, n), Image.BOX if n in (16, 32) else Image.LANCZOS) for n in (48, 32, 16)]
sizes[0].save(f'{pub}/favicon.ico', sizes=[(48, 48), (32, 32), (16, 16)], append_images=sizes[1:])
