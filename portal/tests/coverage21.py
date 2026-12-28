"""Check the displayed Iksan grid and the packed height inputs against v20.

Run with python3 tests/coverage21.py [path/to/trusted/iksan.js].
Use --baseline to validate the unmodified v20 bundle instead of an update.
Counts refer to visible grid sites, excluding padding and the duplicate seam.
"""
import argparse
import base64
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import tempfile
import zlib

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
BOUNDS = {
    'westEdge': -5810, 'westTop': -1420, 'southEdge': 5440, 'southRight': -530,
    'w': 2458.14, 'h': 2163.69,
    'base': [126.98575, 35.962, 90206.89173438167, 110958.27313606197],
    'palWing84': {'top': 314, 'bottom': 417, 'east': 3160,
                  'north': -613.66975, 'south': -101.00298611111111},
}
AXES_SHA = '83ef68eb09d874cf26ababa87f9cebc3adae2bf9458b1973e1e836d662e9741e'
PACKED_SHA = '508ff8bfbc9367819e29335db21f6da71e6250b80221ba470d83280da2df0eba'

# Run inside the same JS closure as the map. Check the engine's geographic
# predicate in addition to comparing its numerical axes and shape parameters.
PROBE = b"""
{
 const {X,Z}=relief, {east}=palWing84
 const xx=[...X,...Array.from({length:141},(_,i)=>D.w+(east-D.w)*(i+1)/141)]
 const active=Buffer.alloc(xx.length*Z.length)
 let i=0
 for(const z of Z)for(const x of xx)active[i++]=+inIksan(x,z)
 require('node:fs').writeFileSync('display.bin',active)
 require('node:fs').writeFileSync('outline.json',JSON.stringify(perimeter))
}
"""


def displayed(bundle):
    before, end, after = bundle.rpartition(b'})();')
    assert end, 'Check the map closure'
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        engine = work / 'probe.js'
        engine.write_bytes(before + PROBE + end + after)
        subprocess.run(['node', ROOT / 'terrain/tools/axes.cjs', engine],
                       cwd=work, check=True, timeout=120)
        axes = json.loads((work / 'axis.json').read_bytes())
        outline = json.loads((work / 'outline.json').read_bytes())
        visible = np.fromfile(work / 'display.bin', np.uint8).reshape(1529, 1806)
    x, z = axes.pop('X'), axes.pop('Z')
    assert axes == BOUNDS, 'Iksan map georeference or limits changed'
    assert sha256(np.array(x + z, '<f8').tobytes()).hexdigest() == AXES_SHA
    w, h, wing = axes['w'], axes['h'], axes['palWing84']
    west, top = axes['westEdge'], axes['westTop']
    south, right = axes['southEdge'], axes['southRight']
    n, s, e = wing['north'], wing['south'], wing['east']
    assert outline == [[-w, -h], [w, -h], [w, n], [e, n], [e, s], [w, s],
                       [w, h], [right, h], [right, south], [west, south],
                       [west, top], [-w, top]], 'Rendered perimeter changed'
    xx = np.r_[x, np.linspace(w, e, 142)[1:]][None, :]
    zz = np.array(z)[:, None]
    mask = ((xx >= -w) | (zz >= top)) & ((zz <= h) | (xx <= right))
    mask &= (xx <= w) | ((zz >= n) & (zz <= s))
    assert np.array_equal(mask, visible) and mask.sum() == 2_064_705
    return mask


def unpack(data):
    """Read signed 2 cm residuals and alpha, resetting at every missing site."""
    main = 1529 * 1665
    count = main + 104 * 142
    raw = bytearray(4 * count)
    heights = memoryview(raw).cast('i')
    weights = bytearray(count)
    i = offset = skip = 0
    for width, end in [(1665, main), (142, count)]:
        north = [0] * width
        while i < end:
            west = northwest = 0
            for j in range(width):
                prev = north[j]
                if not skip:
                    code = data[offset]
                    offset += 1
                    alpha = 255
                    if code == 254:
                        skip = data[offset] | (data[offset + 1] << 8)
                        assert 0 < skip <= count - i
                        offset += 2
                    elif code == 255:
                        code = data[offset] | (data[offset + 1] << 8)
                        alpha = data[offset + 2]
                        assert alpha > 0
                        offset += 3
                if skip:
                    skip -= 1
                    west = 0
                else:
                    west += prev - northwest + ((code >> 1) ^ -(code & 1))
                    assert -200 <= west < 7500, 'Out-of-range elevation input'
                    heights[i], weights[i] = west, alpha
                north[j], northwest = west, prev
                i += 1
    assert skip == 0 and offset == len(data), 'Unexpected terrain stream length'

    def join(stream):
        grid = np.zeros((1529, 1806), dtype=stream.dtype)
        grid[:, :1665] = stream[:main].reshape(1529, 1665)
        wing = stream[main:].reshape(104, 142)
        assert np.array_equal(wing[:, 0], grid[314:418, 1664]), 'Palbong seam differs'
        grid[314:418, 1665:] = wing[:, 1:]
        return grid

    return join(np.asarray(heights)), join(np.frombuffer(weights, np.uint8))


def summary(weights):
    full = int(np.count_nonzero(weights == 255))
    used = int(np.count_nonzero(weights))
    return dict(full=full, blended=used-full, old_only=len(weights)-used,
                used=used, percent=round(100*used/len(weights), 6))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('map', nargs='?', type=Path, default=ROOT / 'dist/maps/iksan.js')
    parser.add_argument('--baseline', action='store_true')
    args = parser.parse_args()
    bundle = args.map.read_bytes()
    mask = displayed(bundle)
    baseline = zlib.decompress(base64.b64decode((ROOT / 'terrain/iksan13.b64').read_bytes()))
    assert sha256(baseline).hexdigest() == PACKED_SHA, 'Do not overwrite the reference surface'
    encoded = re.findall(rb"function importSurface13\(Y,X,Z\)\{[^}]*?const bytes=atob\('([A-Za-z0-9+/=]+)'\)", bundle)
    assert len(encoded) == 1, 'Expected one embedded Iksan terrain stream'
    current = base64.b64decode(encoded[0], validate=True)
    h0, a0 = unpack(baseline)
    h1, a1 = unpack(current)
    old, new = a0[mask], a1[mask]
    prior, actual = summary(old), summary(new)
    assert (prior['full'], prior['blended'], prior['used']) == (1_947_142, 22_528, 1_969_670)
    protected = mask & (a0 == 255)
    assert np.all(new >= old), 'Existing survey coverage was reduced'
    assert np.array_equal(h0[protected], h1[protected]), 'Previously full-weight heights changed'
    added = int(np.count_nonzero((old == 0) & (new > 0)))
    if args.baseline:
        assert baseline == current, 'The supplied bundle is not v20 terrain'
    else:
        baked = zlib.decompress(base64.b64decode((ROOT / 'terrain/iksan21.b64').read_bytes()))
        assert baked == current, 'Bundled heights differ from the saved 21st terrain'
        assert added == 95035 and np.all(new == 255), 'Incomplete v21 grid coverage'
    print(json.dumps(dict(displayed=len(old), baseline=prior, candidate=actual, added=added,
                          increased_weight=int(np.count_nonzero(new > old)),
                          preserved_full_heights=int(protected.sum())), indent=2))


if __name__ == '__main__':
    main()
