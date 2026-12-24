"""Ground surface for Sokcho, derived from the Copernicus GLO-30 surface model.

GLO-30 includes roofs. Cells under and beside buildings are replaced with a surface
interpolated from nearby open ground. Sea and lakes are flat.
"""
import numpy as np, rasterio, shapely as sh
from rasterio.features import rasterize
from scipy import ndimage
from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator, RegularGridInterpolator

STEP = 16
LAKE = .4  # Yeongnangho. The surface model gives 0.3–0.6 m over the open lake.


def window(path, west, south, east, north):
    with rasterio.open(path) as src:
        x, y = int((west - src.bounds.left) * 3600), int((src.bounds.top - north) * 3600)
        X, Y = int((east - src.bounds.left) * 3600), int((src.bounds.top - south) * 3600)
        z = src.read(1, window=((y, Y), (x, X))).astype(float)
        lon = src.transform.c + (np.arange(x, X) + .5) / 3600
        lat = src.transform.f - (np.arange(y, Y) + .5) / 3600
    return z, lon, lat


def coverage(shapes, lon, lat, zoom=6):
    """Fraction of every cell covered by the shapes."""
    from rasterio.transform import from_origin
    if not len(shapes):
        return np.zeros((len(lat), len(lon)))
    t = from_origin(lon[0] - .5 / 3600, lat[0] + .5 / 3600, 1 / 3600 / zoom, 1 / 3600 / zoom)
    fine = rasterize(list(shapes), (len(lat) * zoom, len(lon) * zoom), transform=t)
    return fine.reshape(len(lat), zoom, len(lon), zoom).mean((1, 3))


def bare(z, lon, lat, buildings, tall, water):
    """Remove structures. `tall` buildings also affect the neighbouring cells of the 30 m model."""
    built = coverage(buildings, lon, lat)
    high = ndimage.binary_dilation(coverage(tall, lon, lat) > .04, iterations=1)
    wet = coverage(water, lon, lat) > .5
    taken = ((built > .06) | high) & ~wet
    # In continuous blocks the lowest cells are streets and yards. Use them as ground too.
    low = ndimage.percentile_filter(np.where(wet, np.inf, z), 12, size=5)
    street = taken & (z <= low + .35) & ~(coverage(tall, lon, lat) > .1)
    known = (~taken | street) & ~wet
    # Without its canopy or roof a cell may not exceed the open ground interpolated around it.
    jj, ii = np.nonzero(known)
    points, values = np.c_[jj, ii], z[known]
    J, I = np.nonzero(taken & ~street)
    fill = LinearNDInterpolator(points, values)(J, I)
    miss = np.isnan(fill)
    fill[miss] = NearestNDInterpolator(points, values)(J[miss], I[miss])
    out = z.copy()
    out[J, I] = np.minimum(fill, z[J, I])
    soft = ndimage.gaussian_filter(out, .9)
    zone = ndimage.gaussian_filter(taken.astype(float), .8)
    return out * (1 - zone) + soft * zone, taken


def surface(z, lon, lat, D, sea, lake):
    """Resample to a STEP metre grid in local coordinates, with an exact shoreline."""
    n, m = int(np.ceil(2 * D['w'] / STEP)) + 3, int(np.ceil(2 * D['h'] / STEP)) + 3
    x, y = -D['w'] - STEP + STEP * np.arange(n), -D['h'] - STEP + STEP * np.arange(m)
    X, Y = np.meshgrid(x, y)
    look = RegularGridInterpolator((lat[::-1], lon), z[::-1], method='cubic')
    out = look(np.c_[(D['lat'] - Y / D['dy']).ravel(), (D['lon'] + X / D['dx']).ravel()]).reshape(X.shape)
    pts = sh.points(X, Y)
    sh.prepare(sea); sh.prepare(lake)
    out = np.maximum(out, .8)
    out[sh.contains_properly(sea, pts)] = 0
    out[sh.contains_properly(lake, pts)] = LAKE
    return out, (round(x[0], 2), round(y[0], 2)), (STEP, STEP), n, m


def skyline(path, D, west=128.38, south=38.02, east=128.66, north=38.36, block=6):
    """Coarse ridges outside the map, for the horizon in walking and drone views."""
    z, lon, lat = window(path, west, south, east, north)
    m, n = z.shape[0] // block, z.shape[1] // block
    ridge = z[:m * block, :n * block].reshape(m, block, n, block).max((1, 3))
    x, y = lon[:n * block].reshape(n, block).mean(1), lat[:m * block].reshape(m, block).mean(1)
    return dict(n=n, m=m, x=round((x[0] - D['lon']) * D['dx'], 1), z=round((D['lat'] - y[0]) * D['dy'], 1),
                dx=round((x[1] - x[0]) * D['dx'], 3), dz=round((y[0] - y[1]) * D['dy'], 3),
                h=np.maximum(ridge, 0).round().astype(int).ravel().tolist())
