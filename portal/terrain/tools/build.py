"""Rebuild an Iksan terrain asset offline from an independently supplied survey.

Run after building the trusted v13 map. Requires Python with GDAL/OGR (DXF and
GEOS), NumPy, SciPy, pyproj, Node.js and a C++17 compiler (g++). Work files and
the final iksan13.b64 stay in a private work folder outside the checkout.
"""
import argparse
import os
from pathlib import Path
import subprocess
import sys
import tempfile

from packgrid import pack
from scan import extract


TOOLS = Path(__file__).resolve().parent


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('zip', type=Path, help='Local NGII Iksan 1:5,000 DXF ZIP')
    parser.add_argument('--repo', type=Path, default=TOOLS.parents[1],
                        help='Checkout with generated dist/maps/iksan.js')
    parser.add_argument('--work', type=Path, help='Output directory (default: fresh temporary folder)')
    parser.add_argument('--fit-only', action='store_true', help='Stop after interpolating fit.npz')
    args = parser.parse_args()
    root = args.repo.resolve()
    engine = root / 'dist/maps/iksan.js'
    boundary = root / 'audit/iksan-dongs.geojson'
    archive = args.zip.resolve(strict=True)
    if not engine.is_file() or not boundary.is_file():
        parser.error('Run the repository build before extracting v13 map axes')
    work = args.work.resolve() if args.work else Path(tempfile.mkdtemp(prefix='iksan-terrain-'))
    if work.is_relative_to(root):
        parser.error('Choose a work folder outside the checkout to keep survey data private')
    work.mkdir(mode=0o700, parents=True, exist_ok=True)
    print('Local work directory:', work, flush=True)
    os.chdir(work)
    subprocess.run(['node', TOOLS / 'axes.cjs', engine], check=True)
    extract(archive, boundary)
    subprocess.run([sys.executable, '-B', TOOLS / 'surface.py'], check=True)
    if args.fit_only:
        return
    subprocess.run(['node', root / 'audit/geometry.cjs', 'iksan', 'scene13.json'], check=True)
    subprocess.run([sys.executable, '-B', TOOLS / 'grade.py'], check=True)
    pack('.', 'graded.npz')
    print('Terrain asset:', work / 'iksan13.b64')


if __name__ == '__main__':
    main()
