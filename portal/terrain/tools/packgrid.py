"""Serialize the graded terrain field and blend weights for the fixed Iksan map."""
import base64
from pathlib import Path
import zlib

import numpy as np
from scipy.ndimage import maximum_filter


def pack(folder, archive, *, name='iksan13.b64'):
    with np.load(archive) as data:
        fit, weight, area = (data[k] for k in ('fit', 'weight', 'area'))
    rows, cols = 1529, 1665
    if fit.shape != (rows, cols + 141) or not np.isfinite(fit).all():
        raise ValueError('Check Iksan terrain grid dimensions and heights')

    # Palbong shares its first column with the main grid. Keep the same border
    # in both streams, including a strip of context for derivatives.
    east = np.s_[314:418, cols - 1:]
    opacity = np.rint(255 * weight).astype(np.uint8)
    opacity[~maximum_filter(area, size=13)] = 0
    if not np.all(opacity[east] > 0):
        raise ValueError('Missing Palbong seam coverage')
    op = np.concatenate((opacity[:, :cols].ravel(), opacity[east].ravel()))
    height = np.rint(fit * 50).astype(np.int32)
    if height.min() < -200 or height.max() >= 7500:
        raise ValueError('Height outside the v13 range')
    height[opacity == 0] = 0

    def differences(a):
        return np.diff(np.diff(a, axis=1, prepend=0), axis=0, prepend=0).ravel()

    delta = np.r_[differences(height[:, :cols]), differences(height[east])]
    code = (delta << 1) ^ (delta >> 31)
    literal = (code > 253) | (op != 255)
    # Values 0..253 encode signed residuals. 254 starts a run of missing cells,
    # 255 precedes a 16-bit literal residual and an explicit opacity byte.
    out = bytearray()
    i = 0
    while i < len(code):
        if not op[i]:
            j = i + 1
            while j < len(op) and not op[j] and j - i < 65535:
                j += 1
            out.extend((254, (j - i) & 255, (j - i) >> 8))
            i = j
        elif literal[i]:
            q = int(code[i])
            out.extend((255, q & 255, q >> 8, int(op[i])))
            i += 1
        else:
            out.append(int(code[i]))
            i += 1
    asset = base64.encodebytes(zlib.compress(out, 9))
    Path(folder, name).write_bytes(asset)
    print('Encoded bytes:', len(asset))


if __name__ == '__main__':
    pack('.', 'graded.npz')
