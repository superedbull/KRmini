"""Roof colour and roof form for every building, read from V-World aerial imagery.

    python sokcho/roofs.py [region]

Needs VWORLD_API_KEY and <region>/data/district.json. Tiles are cached in raw/aerial (ignored by Git);
only one palette index and one form code per building are saved.
"""
import colorsys, json, math, os, sys
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from pathlib import Path
import numpy as np, shapely as sh
from PIL import Image, ImageDraw
from scipy.cluster.vq import kmeans2
from shapely.geometry import Polygon

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import fetch

NAME = sys.argv[1] if len(sys.argv) > 1 else 'sokcho'
CACHE = HERE.parent / 'raw' / 'aerial'  # Shared by neighbouring regions.
ZOOM, COLOURS = 18, 72
D = json.loads((HERE.parent / NAME / 'data' / 'district.json').read_text(encoding='utf8'))
scale = 256 * 2 ** ZOOM


def pixel(x, z):
    lon, lat = D['lon'] + x / D['dx'], D['lat'] - z / D['dy']
    return (lon + 180) / 360 * scale, (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * scale


def download(tile):
    path = CACHE / f'{tile[0]}_{tile[1]}.jpeg'
    if not path.exists():
        path.write_bytes(fetch.get(f"https://api.vworld.kr/req/wmts/1.0.0/{os.environ['VWORLD_API_KEY']}/Satellite/{ZOOM}/{tile[1]}/{tile[0]}.jpeg"))


@lru_cache(maxsize=600)
def tile(i, j):
    path = CACHE / f'{i}_{j}.jpeg'
    if path.read_bytes()[:2] != b'\xff\xd8':
        raise LookupError('no imagery')  # The service answers with an error document north of about 38.3°N.
    return np.asarray(Image.open(path).convert('RGB'))


def crop(x0, y0, x1, y1):
    out = np.zeros((y1 - y0, x1 - x0, 3), np.uint8)
    for j in range(y0 // 256, (y1 - 1) // 256 + 1):
        for i in range(x0 // 256, (x1 - 1) // 256 + 1):
            a, b, c, d = max(x0, i * 256), max(y0, j * 256), min(x1, i * 256 + 256), min(y1, j * 256 + 256)
            out[b - y0:d - y0, a - x0:c - x0] = tile(i, j)[b - j * 256:d - j * 256, a - i * 256:c - i * 256]
    return out


def study(b):
    """Mean roof colour, and brightness contrast between the halves either side of each axis."""
    pts = np.array(b[8][:2 * b[13]]).reshape(-1, 2)
    poly = Polygon(pts)
    inner = poly.buffer(-.9)
    if inner.is_empty or inner.area < 6:
        inner = poly
    inner = max(sh.get_parts(inner), key=lambda g: g.area)
    px, py = pixel(*np.array(inner.exterior.coords).T)
    x0, y0, x1, y1 = int(px.min()), int(py.min()), int(px.max()) + 2, int(py.max()) + 2
    mask = Image.new('1', (x1 - x0, y1 - y0))
    ImageDraw.Draw(mask).polygon(list(zip(px - x0, py - y0)), fill=1)
    mask = np.asarray(mask)
    if mask.sum() < 4:
        return None
    try:
        image = crop(x0, y0, x1, y1).astype(float)
    except LookupError:
        return None
    rgb = image[mask]
    lum = rgb @ [.299, .587, .114]
    # Building frame: u along the long side, v across it.
    (ax, ay), (bx, by), (cx, cy) = list(poly.minimum_rotated_rectangle.exterior.coords)[:3]
    e1, e2 = np.array([bx - ax, by - ay]), np.array([cx - bx, cy - by])
    l1, l2 = np.hypot(*e1), np.hypot(*e2)
    if l1 < l2:
        e1, e2, l1, l2 = e2, e1, l2, l1
    centre = np.array([(ax + cx) / 2, (ay + cy) / 2])
    cu, cv = pixel(*centre)
    ex, ey = pixel(*(centre + e1 / l1))
    along = np.array([ex - cu, ey - cv]); along /= np.hypot(*along)
    yy, xx = np.nonzero(mask)
    u = (xx + x0 + .5 - cu) * along[0] + (yy + y0 + .5 - cv) * along[1]
    v = -(xx + x0 + .5 - cu) * along[1] + (yy + y0 + .5 - cv) * along[0]
    def contrast(t):
        a, c = lum[t > .6], lum[t < -.6]
        return abs(a.mean() - c.mean()) / (lum.mean() + 12) if len(a) > 3 and len(c) > 3 else 0
    # Shaded pixels and dark gaps pull the mean towards grey. Use the brighter two thirds.
    rgb = rgb[lum >= np.quantile(lum, .34)]
    return rgb.mean(0), contrast(v), contrast(u), l1, l2, poly.area / (l1 * l2)


def small(b, l1, l2, fill):
    """A low building with a near-rectangular outline, which can carry a simple pitched roof."""
    return b[0] in ('house', 'yes', 'retail') and b[5] <= 2 and 3.2 <= l2 <= 13 and l1 <= 30 and fill > .78


def vivid(rgb):
    """Aerial colours are hazy and already shaded. Restore saturation and lift them for the model's own lighting."""
    h, s, v = colorsys.rgb_to_hsv(*np.asarray(rgb) / 255)
    # Weakly coloured roofs are grey concrete, slate or asphalt under a colour cast: keep those neutral.
    s = min(1, s * 1.5) if s > .3 else s * (.35 + 2 * max(0, s - .18) * 5.4 / 2)
    return np.array(colorsys.hsv_to_rgb(h, s, min(1, v * 1.12 + .1))) * 255


def main():
    CACHE.mkdir(parents=True, exist_ok=True)
    (x0, y0), (x1, y1) = pixel(-D['w'], -D['h']), pixel(D['w'], D['h'])
    wanted = [(i, j) for i in range(int(x0) // 256, int(x1) // 256 + 1) for j in range(int(y0) // 256, int(y1) // 256 + 1)]
    with ThreadPoolExecutor(16) as pool:
        list(pool.map(download, wanted))
    print('aerial tiles', len(wanted), flush=True)
    order = sorted(range(len(D['buildings'])), key=lambda i: (round(D['buildings'][i][3] / 120), D['buildings'][i][2]))
    found = {i: study(D['buildings'][i]) for i in order}
    known = [i for i in order if found[i]]
    colour, form, count = {}, [0] * len(order), {'gable': 0, 'cross gable': 0, 'hip': 0}
    for i in known:
        b, (rgb, across, along, l1, l2, fill) = D['buildings'][i], found[i]
        colour[i] = vivid(rgb)
        h, s, v = colorsys.rgb_to_hsv(*rgb / 255)
        painted = s > .28 and (h < .11 or h > .93 or .52 < h < .72)  # orange, red or blue sheet and tile
        coated = s > .18 and .2 < h < .48  # green waterproof coating: a flat slab
        if not small(b, l1, l2, fill) or coated or not (painted or max(across, along) > .13):
            continue
        # The ridge separates a sunlit slope from a shaded one.
        form[i] = 3 if min(across, along) > .13 and l1 < l2 * 1.5 else 2 if along > across * 1.6 and along > .13 else 1
    unknown = [i for i in order if i not in colour]
    if unknown:
        # No imagery here. Borrow colour and form from a building of the same kind in a region that has imagery.
        rng, donors = np.random.default_rng(51210), {}
        if len(known) > 400:
            pool = [(D['buildings'][i], colour[i], form[i]) for i in known]
        else:
            other = HERE.parent / 'sokcho' / 'data'
            E, R = json.loads((other / 'district.json').read_text(encoding='utf8')), json.loads((other / 'roofs.json').read_text(encoding='utf8'))
            pool = [(b, np.array([int(R['palette'][k][j:j + 2], 16) for j in (0, 2, 4)]), f) for b, k, f in zip(E['buildings'], R['index'], R['form']) if k >= 0]
        for b, c, f in pool:
            donors.setdefault((b[0], min(b[5], 3)), []).append((c, f))
        for i in unknown:
            b = D['buildings'][i]
            pts = np.array(b[8][:2 * b[13]]).reshape(-1, 2)
            (ax, ay), (bx, by), (cx, cy) = list(Polygon(pts).minimum_rotated_rectangle.exterior.coords)[:3]
            l1, l2 = sorted((math.hypot(bx - ax, by - ay), math.hypot(cx - bx, cy - by)), reverse=True)
            options = donors.get((b[0], min(b[5], 3))) or donors[('yes', 1)]
            colour[i], f = options[rng.integers(len(options))]
            form[i] = f if small(b, l1, l2, Polygon(pts).area / (l1 * l2)) else 0
    for f in form:
        if f:
            count[('gable', 'cross gable', 'hip')[f - 1]] += 1
    palette, label = kmeans2(np.array([colour[i] for i in order], float), min(COLOURS, len(order) // 4), minit='++', seed=51210)
    index = [0] * len(order)
    for i, k in zip(order, label):
        index[i] = int(k)
    lift = np.clip(palette, 0, 255).round().astype(int)
    out = dict(palette=['%02x%02x%02x' % tuple(c) for c in lift], index=index, form=form, estimated=len(unknown))
    (HERE.parent / NAME / 'data' / 'roofs.json').write_text(json.dumps(out, separators=(',', ':')), encoding='utf8', newline='\n')
    print(NAME, 'buildings', len(order), 'read from imagery', len(known), 'borrowed', len(unknown), 'pitched', count)


if __name__ == '__main__':
    main()
