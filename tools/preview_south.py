"""Build and test a private HTML preview. Requires tools/prepare_south.py output."""
import argparse
import json
import math
from pathlib import Path
import shutil
import subprocess
import tempfile
import sys

ROOT = Path(__file__).resolve().parents[1]


def validate(folder):
    from shapely.geometry import Polygon
    scene = json.loads((folder/'south.json').read_text('utf8'))
    report = json.loads((folder/'audit.json').read_text('utf8'))
    stats = report['stats']
    if not stats['review_only'] or stats['approved']:
        raise ValueError('Expected a preview dataset')
    if len(scene['buildings']) != stats['buildings'] or len(scene['roads']) != len(report['roads']):
        raise ValueError('Different runs mixed together')
    for b, record in zip(scene['buildings'], report['buildings'], strict=True):
        xy, indices, n = b[8], b[9], b[13]
        if len(xy)%2 or len(indices)%3 or n<3 or not all(map(math.isfinite, xy)):
            raise ValueError(record['source'])
        vertices=list(zip(xy[::2],xy[1::2]))
        if min(indices)<0 or max(indices)>=len(vertices):
            raise ValueError('Bad roof index')
        # Recheck after JSON serialization, not just at triangulation time.
        area=sum(Polygon([vertices[i] for i in indices[j:j+3]]).area
                 for j in range(0,len(indices),3))
        if abs(area-record['area_m2']) > max(1e-5,area*1e-7):
            raise ValueError('Roof area changed for '+record['source'])
    for i, edge, floor, *_ in scene['shops']:
        b=scene['buildings'][i]
        if not (0<=edge<b[13] and 1<=floor<=b[5]):
            raise ValueError('Shop does not have a valid building wall')
    print('Checked',stats['buildings'],'roofs and',len(scene['shops']),'storefront assignments')


def build(folder, artwork, osm):
    validate(folder)
    dest=folder/'Mini-Iksan-South-Review.html'
    # Stage only code and approved base map files. Do not copy private working files.
    with tempfile.TemporaryDirectory(dir=folder,prefix='preview-') as tmp:
        staging=Path(tmp)
        target=staging/'web'
        target.mkdir()
        for p in (ROOT/'web').iterdir():
            if p.is_file() and p.suffix in {'.js','.css','.html','.cjs'}:
                (target/p.name).write_text(p.read_text('utf8'),encoding='utf8',newline='\n')
        shutil.copytree(ROOT/'web'/'data',target/'data',ignore=shutil.ignore_patterns('south.json'))
        subprocess.run([sys.executable,'-X','utf8',str(ROOT/'tools/scene_south.py'),'--src',str(folder),'--osm',str(osm),'--web',str(target)],check=True)
        subprocess.run([sys.executable,'-X','utf8',str(ROOT/'tools/campuses.py'),str(target)],check=True)
        if artwork:
            if artwork.suffix.lower()!='.webp':
                raise ValueError('Supply an authorized WebP file')
            (target/'media').mkdir()
            shutil.copyfile(artwork,target/'media'/'billboard.webp')
        for args in [['build.cjs','../review.html'],['check-render.cjs'],['profile.cjs']]:
            subprocess.run(['node',*args],cwd=target,check=True)
        (staging/'review.html').replace(dest)
    print(dest)


if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--out',default=ROOT/'build'/'south-review',type=Path)
    ap.add_argument('--osm',default=ROOT/'build/iksan-south.osm',type=Path)
    ap.add_argument('--artwork',type=Path)
    args=ap.parse_args()
    folder=args.out.resolve()
    if not folder.is_relative_to((ROOT/'build').resolve()) or '.sites-checkout' in folder.parts:
        ap.error('Use an isolated preview folder under build')
    build(folder,args.artwork,args.osm)
