"""Interpolate clipped NGII contours and spot heights onto Iksan's model grid."""
import json
from pathlib import Path

import numpy as np
from osgeo import gdal, ogr, osr
from pyproj import Transformer
from scipy import ndimage as ndi
from scipy.interpolate import LinearNDInterpolator
from scipy.spatial import cKDTree


def resample(segment):
    """Measure along the projected contour, spacing controls at most 3.7 m apart."""
    height, _, points = segment
    p = np.asarray(points)
    arc = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    dist = np.linspace(0, arc[-1], 1 + int(np.ceil(arc[-1] / 3.7)))
    return np.column_stack([np.interp(dist, arc, p[:, 0]), np.interp(dist, arc, p[:, 1]),
                            np.full_like(dist, height)])


def domain_distance(lon, lat):
    """Distance inside the administrative union on a 5 m EPSG:5186 raster."""
    gdal.UseExceptions()
    boundary = ogr.CreateGeometryFromJson(Path('boundary.json').read_text())
    source = ogr.GetDriverByName('Memory').CreateDataSource('mask')
    srs = osr.SpatialReference()
    srs.ImportFromEPSG(5186)
    layer = source.CreateLayer('towns', srs, boundary.GetGeometryType())
    feature = ogr.Feature(layer.GetLayerDefn())
    feature.SetGeometry(boundary)
    layer.CreateFeature(feature)
    grid = gdal.GetDriverByName('MEM').Create('', 3400, 3400, 1, gdal.GDT_Byte)
    grid.SetGeoTransform((190000, 5, 0, 380000, 0, -5))
    gdal.RasterizeLayer(grid, [1], layer, burn_values=[1])
    dist = ndi.distance_transform_edt(grid.ReadAsArray()) * 5
    to_tm = Transformer.from_crs(4326, 5186, always_xy=True)
    x, y = to_tm.transform(*np.meshgrid(lon, lat))
    return ndi.map_coordinates(dist, [(380000 - y) / 5 - .5, (x - 190000) / 5 - .5], order=1)


def refine(fit, src, u, v):
    """Distribute bilinear residuals across nearby cells at descending scales."""
    cols = fit.shape[1]
    iv, iu = np.floor(v).astype(int), np.floor(u).astype(int)
    f, b = v - iv, u - iu
    idx = (iv * cols + iu)[:, None] + [0, 1, cols, cols + 1]
    frac = np.column_stack([(1-f)*(1-b), (1-f)*b, f*(1-b), f*b])

    def splat(q):
        values = (frac * q[:, None]).ravel()
        return np.bincount(idx.ravel(), values, fit.size).reshape(fit.shape)

    count = splat(np.ones(len(src)))
    fit = ndi.gaussian_filter(fit, 1.75)
    for radius, times in [(3.5, 2), (1.7, 2), (.84, 3)]:
        base = np.maximum(ndi.gaussian_filter(count, radius), .13 / (radius * radius))
        for _ in range(times):
            residual = src[:, 2] - (fit.ravel()[idx] * frac).sum(axis=1)
            correction = ndi.gaussian_filter(splat(np.clip(residual, -2., 2.)), radius) / base
            fit += correction * .85
            fit = ndi.gaussian_filter(fit, .62 if radius > 1 else .45)
    return fit


def main():
    data = json.loads(Path('axis.json').read_text())
    lon, lat, mx, mz = data['base']
    main_x = np.array(data['X'])
    wing = data['palWing84']
    x = np.r_[main_x, np.linspace(main_x[-1], wing['east'], 142)[1:]]
    z = np.array(data['Z'])
    to_geo = Transformer.from_crs(5186, 4326, always_xy=True)

    def model(p):
        a, b = to_geo.transform(p[:, 0], p[:, 1])
        return np.column_stack([(a - lon) * mx, (lat - b) * mz, p[:, 2]])

    spots = model(np.load('points.npy'))
    segments = json.loads(Path('contours.json').read_text())
    lines = model(np.vstack([resample(segment) for segment in segments]))
    # Flag possible deck heights only if both the closest contour and nearby
    # spot samples disagree with the measured point in the same direction.
    distance, near = cKDTree(lines[:, :2]).query(spots[:, :2])
    _, group = cKDTree(spots[:, :2]).query(spots[:, :2], 7)
    dc = spots[:, 2] - lines[near, 2]
    dn = spots[:, 2] - np.median(spots[group[:, 1:], 2], axis=1)
    held = (abs(dc) > 4 + .39 * distance) & (abs(dn) > 4) & (dn * dc > 0)
    controls = np.vstack([spots[~held], lines])
    _, first = np.unique(np.round(controls[:, :2], 2), axis=0, return_index=True)
    obs = controls[first]

    xx, zz = x[None, :], z[:, None]
    area = ((xx >= -data['w']) | (zz >= data['westTop']))
    area = area & ((zz <= data['h']) | (xx <= data['southRight']))
    area &= ((xx <= data['w']) | ((zz >= wing['north']) & (zz <= wing['south'])))
    interpolator = LinearNDInterpolator(obs[:, :2], obs[:, 2])
    fit = np.empty((len(z), len(x)))
    for j in range(0, len(z), 64):
        fit[j:j+64] = interpolator(xx, zz[j:j+64])

    # Fade unsupported areas into the base map over 90 m. Fill missing cells
    # temporarily so smoothing cannot propagate NaNs into the valid surface.
    dist = domain_distance(lon + x / mx, lat - z / mz)
    defined = np.isfinite(fit)
    edge = ndi.distance_transform_edt(defined) * 5
    t = np.clip((np.minimum(edge, dist) - 3) / 90, 0., 1.)
    weight = t * t * (3. - 2. * t)
    if not defined.all():
        rows, cols = ndi.distance_transform_edt(~defined, return_distances=False, return_indices=True)
        fit[~defined] = fit[rows[~defined], cols[~defined]]

    valid = (obs[:, 0] >= x[0]) & (obs[:, 0] < x[-1]) & (obs[:, 1] >= z[0]) & (obs[:, 1] < z[-1])
    src = obs[valid]
    fit = refine(fit, src, np.interp(src[:, 0], x, np.arange(len(x))),
                 np.interp(src[:, 1], z, np.arange(len(z))))
    # Anchor Baesan and Sudosan to their surveyed spots without overshooting.
    for q in [(-3714.06, 205.16), (-1136.08, 3243.05)]:
        cx, cz, peak = spots[np.linalg.norm(spots[:, :2] - q, axis=1).argmin()]
        u = np.interp([cx], x, np.arange(len(x)))
        v = np.interp([cz], z, np.arange(len(z)))
        delta = peak - ndi.map_coordinates(fit, [v, u], order=1, mode='nearest')[0]
        d = np.hypot(xx - cx, zz - cz)
        fit += delta * np.exp(-.5 * (d / 7.9)**2)
        fit[d < 70] = np.minimum(fit[d < 70], peak)
    print('Held spots:', held.sum(), 'Active grid cells:', area.sum())
    np.savez('fit.npz', fit=fit, weight=weight, area=area, held=held,
             spots=spots, lines=lines, X=x, Z=z)


if __name__ == '__main__':
    main()
