"""Prepare a rights-reviewed metre DTM for the KRmini footprint.

Only one input vertical reference per job. This tool makes no geoid correction.
All file paths stay local. Run from the repository root.
"""
import argparse
import base64
import json
import math
from pathlib import Path

import numpy as np
import rasterio
from rasterio.transform import from_origin
from rasterio.warp import transform, reproject, Resampling, transform_bounds

ROOT = Path(__file__).resolve().parents[1]
NODATA = -32768


def load(folder, name):
    return json.loads((folder / (name + '.json')).read_text(encoding='utf8'))


def axis(bounds):
    """Same 8-cell tiles and clipped breaks as web/relief.js."""
    pieces = []
    start = 0
    bounds = sorted(set(bounds))
    for a, b in zip(bounds, bounds[1:]):
        count = 8 * math.ceil((b-a)/40)
        pieces.append((a, (b-a)/count, start, count))
        start += count
    return pieces, start+1


def layout(folder):
    d = load(folder, 'district')
    south = load(folder, 'south') if (folder / 'south.json').exists() else None
    west = load(folder, 'west') if (folder / 'west.json').exists() else None
    if west and not south:
        raise ValueError('west needs south')
    left = (west or south or dict(west=-d['w']))['west']
    bottom = south['south'] if south else d['h']
    top = (west or south or dict(upper=-d['h']))['upper']
    right = -530 if west and (folder.parent/'riverData.js').exists() else south['east'] if south else d['w']
    xs, n = axis([left, -d['w'], right, d['w']])
    zs, m = axis([-d['h'], top, d['h'], bottom])
    meta = {k:d[k] for k in ('dx', 'dy', 'lon', 'lat')}
    meta.update(schema=1, n=n, m=m, axes=[left,d['w'],-d['w'],right,-d['h'],bottom,top,d['h']])
    x = np.r_[np.concatenate([a+h*np.arange(length) for a,h,_,length in xs]), d['w']]
    z = np.r_[np.concatenate([a+h*np.arange(length) for a,h,_,length in zs]), bottom]
    # Build a mask for the actual L-shaped model, not the bounding rectangle.
    inside = ((x >= -d['w']) | (z[:,None] >= top)) & ((x <= right) | (z[:,None] <= d['h']))
    return meta, xs, zs, inside


def pixel_spacing(ds):
    if not ds.crs or ds.count != 1 or ds.dtypes[0].startswith('complex'):
        raise ValueError('A single georeferenced elevation band is required')
    if ds.units[0] and ds.units[0].lower() not in ('m','metre','meter','metres','meters'):
        raise ValueError('Convert vertical units to metres first')
    col, row = ds.width/2, ds.height/2
    xyz = [ds.transform * (col+i,row+j) for i,j in [(0,0),(1,0),(0,1)]]
    x,y = transform(ds.crs,'EPSG:5179',*zip(*xyz))
    step = max(math.hypot(x[j]-x[0],y[j]-y[0]) for j in (1,2))
    if not (0 < step <= 5.05):
        raise ValueError('Raster spacing exceeds 5 m. Do not upsample a coarse source.')
    return step


def rasterize(paths, folder, offset):
    meta, xs, zs, inside = layout(folder)
    out = np.full(inside.shape,np.nan,'float32')
    res = 0
    for path in paths:
        with rasterio.open(path) as ds:
            res = max(res,pixel_spacing(ds))
            bounds = transform_bounds(ds.crs,'EPSG:4326',*ds.bounds)
            for x,dx,i,n in xs:
                for z,dz,j,m in zs:
                    w = n + int(i+n == out.shape[1]-1)
                    h = m + int(j+m == out.shape[0]-1)
                    A = from_origin(meta['lon']+(x-.5*dx)/meta['dx'],
                                    meta['lat']-(z-.5*dz)/meta['dy'],
                                    dx/meta['dx'],dz/meta['dy'])
                    left,bottom,right,top = rasterio.transform.array_bounds(h,w,A)
                    if right<bounds[0] or top<bounds[1] or left>bounds[2] or bottom>bounds[3]:
                        continue
                    tile = np.empty((h,w),'float32')
                    reproject(rasterio.band(ds,1),tile,dst_crs='EPSG:4326',
                              dst_transform=A,dst_nodata=np.nan,resampling=Resampling.bilinear)
                    tile *= ds.scales[0]
                    tile += ds.offsets[0]+offset
                    old = out[j:j+h,i:i+w]
                    mask = np.isfinite(tile) & inside[j:j+h,i:i+w]
                    if np.any(mask & np.isfinite(old) & (np.abs(old-tile)>1)):
                        raise ValueError('DTM overlap differs by over 1 m. Check vertical datums.')
                    old[mask] = tile[mask]
    valid = np.isfinite(out)
    if not valid.any():
        raise ValueError('No valid heights inside map')
    # Never silently wrap invalid heights in the int16 payload.
    if np.max(np.abs(out[valid])) > 327.67:
        raise ValueError('Out of encodable range. Check NoData and elevation units.')
    # Blend only partial coverage boundaries. Do not taper the map perimeter.
    flags = valid | ~inside
    blend = np.zeros(out.shape,'uint8')
    for inc in [64,64,64,63]:
        blend[flags & valid] += inc
        q = np.pad(flags,1,mode='edge')
        flags = flags & q[1:-1,:-2] & q[1:-1,2:] & q[:-2,1:-1] & q[2:,1:-1]
    cm = np.full(out.shape,NODATA,'<i2')
    cm[valid] = np.rint(out[valid]*100)
    meta.update(res=res,valid=int(valid.sum()),scope=int(inside.sum()),
                minimum=float(out[valid].min()),maximum=float(out[valid].max()))
    return meta, cm, blend


def export(paths, folder, target, offset, source, license_note, vertical, approved):
    meta, cm, blend = rasterize(paths, folder, offset)
    print(json.dumps(meta,ensure_ascii=False))
    if not approved:
        if target:
            raise ValueError('Web export requires review of the source and public redistribution rights')
        return
    if not (target and source and license_note and vertical and math.isfinite(offset)):
        raise ValueError('Specify --out, --source, --license and --vertical')
    enc = lambda a: base64.b64encode(a.tobytes()).decode('ascii')
    meta.update(source=source,license=license_note,vertical=vertical,offset=offset,
                approved=True,cm=enc(cm),blend=enc(blend))
    tmp = target.with_suffix('.json.tmp')
    tmp.write_text(json.dumps(meta,separators=(',',':')),encoding='utf8')
    tmp.replace(target)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('raster', type=Path, nargs='+',help='GeoTIFF or IMG in metres, ground only')
    p.add_argument('--data', type=Path, default=ROOT/'web'/'data')
    p.add_argument('--out', type=Path)
    p.add_argument('--source', help='Non-secret attribution including source date')
    p.add_argument('--license', help='Reviewed licence and attribution')
    p.add_argument('--vertical', help='Verified reference of the harmonised heights')
    p.add_argument('--offset', type=float, default=0.,help='Only an independently established constant adjustment, metres')
    p.add_argument('--publish-reviewed',action='store_true',help='Source quality and public redistribution are confirmed')
    a = p.parse_args()
    export(a.raster, a.data, a.out, a.offset, a.source, a.license, a.vertical, a.publish_reviewed)
