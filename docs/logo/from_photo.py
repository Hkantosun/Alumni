"""Kullanıcı görselinden yazısız logo üretir (favicon: favicon.py): python3 from_photo.py <görsel> <public klasörü>"""
import sys, numpy as np
from PIL import Image
src, pub = sys.argv[1:3]
im = Image.open(src).convert('RGB').crop((470, 105, 1030, 611))
im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
a = np.asarray(im).astype(float)
G, Y = np.array([23., 69., 59.]), np.array([189., 161., 94.])
gold = ((a[..., 0] - a[..., 2]) > 35) & (a[..., 0] > 110)
# blue tells gold from white, red tells green from white
alpha = np.where(gold, (250 - a[..., 2]) / (250 - 105), (250 - a[..., 0]) / (250 - 40))
alpha = np.clip((alpha - .3) / .4, 0, 1)
# gold edges fade to white, keep them gold
yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
from PIL import ImageFilter
near = np.asarray(Image.fromarray((gold * 255).astype('uint8')).filter(ImageFilter.MaxFilter(9))) > 0
green = a[..., 0] < 100
isgold = gold | (near & ~green & (a[..., 0] - a[..., 2] > 8))
def build(ink, acc):
    o = np.zeros(a.shape[:2] + (4,), 'uint8')
    o[..., :3] = np.where(isgold[..., None], acc, ink); o[..., 3] = alpha * 255
    r = Image.fromarray(o); return r.crop(r.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())
d = build(G, Y); l = build(np.array([255., 255, 255]), np.array([214., 184, 112]))
w = 640
for m, n in ((d, 'iu-ybs-logo'), (l, 'iu-ybs-logo-acik')):
    m.resize((w, round(m.height * w / m.width)), Image.LANCZOS).save(f'{pub}/images/{n}.png', optimize=True)
