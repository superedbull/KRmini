"""Compare two trusted Iksan bundles at NGII spot heights on the displayed terrain.

python3 -B tests/spot21.py --previous path/to/v20/iksan.js --fit path/to/fit.npz
Optional positional argument: the updated bundle, default dist/maps/iksan.js.
This measures agreement with survey inputs, not independent vertical accuracy.
"""
import argparse
import base64
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import tempfile
import zlib

import numpy as np

from coverage21 import ROOT, PACKED_SHA, AXES_SHA, unpack

# Use the application's own map boundary and final surface, including grading,
# waterfront treatment, Palbong, building adjustments and triangle reduction.
PROBE = b"""
{
 const io = require('node:fs')
 const coords = JSON.parse(io.readFileSync('spots.json', 'utf8'))
 const heights = coords.map(([x,z]) => {
   if (!inIksan(x,z)) return null
   const h = altitude(x,z)
   if (!Number.isFinite(h)) throw Error('Invalid surface height')
   return h
 })
 io.writeFileSync('measure.json', JSON.stringify(heights))
}
"""


def measure(bundle, coords):
    before, end, after = bundle.rpartition(b'})();')
    assert end, 'Check the map closure'
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        engine = work / 'probe.js'
        engine.write_bytes(before + PROBE + end + after)
        (work / 'spots.json').write_text(json.dumps(coords.tolist(), allow_nan=False))
        subprocess.run(['node', ROOT / 'terrain/tools/axes.cjs', engine],
                       cwd=work, check=True, timeout=120)
        return np.array(json.loads((work / 'measure.json').read_bytes()), dtype=float)


def stats(error):
    a = np.abs(error)
    return dict(median=round(float(np.median(a)), 4), mean=round(float(a.mean()), 4),
                p95=round(float(np.percentile(a, 95)), 4), max=round(float(a.max()), 4),
                over5=int((a > 5).sum()))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--previous', type=Path, required=True)
    parser.add_argument('--fit', type=Path, required=True)
    parser.add_argument('candidate', nargs='?', type=Path, default=ROOT / 'dist/maps/iksan.js')
    args = parser.parse_args()
    with np.load(args.fit) as survey:
        points, held = survey['spots'], survey['held']
        x, z, area = survey['X'], survey['Z'], survey['area']
    axes = np.r_[x[:1665], z].astype('<f8')
    assert sha256(axes.tobytes()).hexdigest() == AXES_SHA
    assert np.allclose(x[1664:], np.linspace(2458.14, 3160, 142), rtol=0, atol=1e-8)
    assert np.isfinite(points).all() and held.shape == (len(points),)
    packed = zlib.decompress(base64.b64decode((ROOT / 'terrain/iksan13.b64').read_bytes()))
    previous = args.previous.read_bytes()
    assert sha256(packed).hexdigest() == PACKED_SHA and base64.b64encode(packed) in previous
    old = measure(previous, points[:, :2])
    new = measure(args.candidate.read_bytes(), points[:, :2])
    inside = np.isfinite(old)
    assert np.array_equal(inside, np.isfinite(new)), 'Displayed survey points changed'
    assert inside.sum() == 4520 and held[inside].sum() == 19, 'Check the survey edition'
    points, held, old, new = points[inside], held[inside], old[inside], new[inside]

    # Classify only by the nearest v20 grid site. Measurements use exact spot
    # coordinates, never nearest-site heights.
    i = np.searchsorted((x[:-1] + x[1:]) / 2, points[:, 0])
    j = np.searchsorted((z[:-1] + z[1:]) / 2, points[:, 1])
    assert np.all(area[j, i])
    alpha = unpack(packed)[1][j, i]
    edge = (alpha < 255) & ~held
    errors = np.column_stack([old, new]) - points[:, 2, None]
    groups = dict(all_displayed=np.ones(len(held), bool), held=held, fit_inputs=~held,
                  previously_mixed_or_missing=edge, missing=edge & (alpha == 0),
                  mixed=edge & (alpha > 0), full=(alpha == 255) & ~held)
    print('Absolute errors in metres, over5 counts errors > 5 m. Groups overlap.')
    for name, mask in groups.items():
        a, b = errors[mask].T
        print(name, json.dumps(dict(n=len(a), before=stats(a), after=stats(b),
                                   changed=int((a != b).sum()),
                                   improved=int((np.abs(a) > np.abs(b)).sum()),
                                   worsened_over_1m=int((np.abs(b)-np.abs(a) > 1).sum()))))
    left, right = np.abs(errors[edge]).T
    assert len(left) == 278, 'Review the comparison sample'
    assert np.median(right) < np.median(left) and right.mean() < left.mean()
    assert np.all(right <= left + 1), 'Large local worsening at the new edge'
    print('Largest residuals over 5 m in either version (x, z, survey, before, after), metres')
    for name in ('held', 'previously_mixed_or_missing', 'full'):
        peak = np.abs(errors).max(axis=1)
        ids = np.flatnonzero(groups[name] & (peak > 5))
        for k in ids[np.argsort(-peak[ids])[:5]]:
            print(name, np.round(np.r_[points[k], old[k], new[k]], 3).tolist())


if __name__ == '__main__':
    main()
