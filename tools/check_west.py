"""Validate the western release and export a local street-by-street review list.
Run after node check-render.cjs --geometry --streets (from web).
"""
import csv
import json
from pathlib import Path
from collections import Counter

import shapely as sh
from shapely.geometry import Polygon, LineString

root = Path(__file__).resolve().parents[1]
def load(name):
    return json.loads((root / 'web' / name).read_text(encoding='utf8'))

scene = load('yard-check.json')
roads = load('frontage-check.json')
west = load('data/west.json')
blocks = scene['b']
skip = set(scene['hidden'])
first = west['base'] + west['sitesStart']
end = west['base'] + len(west['buildings'])
assert [b[14] for b in blocks[end:end+3]] == ['모현동1가 320','모현동1가 876','모현동1가 20-11']
assert west['siteCount']==30 and first+30 == west['base']+west['countyStart'] <= len(blocks)
def coords(flat):
    return list(zip(flat[::2], flat[1::2]))

shapes = [Polygon(coords(b[8])[:b[13]]).buffer(0) if i not in skip else Polygon()
          for i,b in enumerate(blocks)]
tree = sh.STRtree(shapes)
links = sh.STRtree([LineString(coords(r[2])) for r in scene['r']])
widths = dict(scene['width'])
fail = []
for i in [*range(first,first+west['siteCount']),19247,*range(end,len(blocks))]:
    g = shapes[i]
    assert not g.is_empty and g.area > 20
    for j in tree.query(g):
        if j != i and g.intersection(shapes[j]).area > .02:
            fail.append((i,'building',int(j)))
    for j in links.query(g,predicate='dwithin',distance=35):
        distance = g.distance(links.geometries[j])
        if distance < widths.get(int(j),0)/2:
            fail.append((i,'road',int(j),round(distance,2)))
assert not fail, fail
print('Restored 30 towers and checked 4 landmark footprints, no intersecting footprints or road width buffers')
covered = set()
observations = set()
links_seen = set()
towns = Counter()
for i,b in enumerate(blocks):
    if i not in skip:
        towns[b[14].split(' ')[0]] += 1
out = root / 'build'
out.mkdir(exist_ok=True)
with (out/'road-review.csv').open('w',encoding='utf-8-sig',newline='') as f:
    rows = csv.writer(f)
    rows.writerow(['도로','화면','건물ID','도로ID','방향','연결근거','외벽거리m','상가관찰표','거리재검토','모서리'])
    for group in roads:
        for step,(i,k,side,source,d,seen,review,edges) in enumerate(group['stops']):
            if i >= 0:
                covered.add(i)
                if seen:observations.add(i)
            links_seen.add(k)
            name=group['name']
            if name.startswith(('=', '+', '-', '@')):name="'"+name
            rows.writerow([name,f"#road-{group['id']}-{step}",i,k,side,source,d,seen,review,edges])
assert covered == set(range(len(blocks))) - skip
print('Covered',len(covered),'buildings on',len(links_seen),'links in',len(roads),'groups')
print('Named',sum(not r['name'].endswith((' 산책로',' 이면도로')) for r in roads))
print('Target towns',[(t,towns[t]) for t in ('모현동1가','모현동2가','송학동','신동')])
print('Matched to street colour register only',len(observations))
