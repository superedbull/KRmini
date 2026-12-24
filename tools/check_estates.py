"""Check the supplementary sites against the scene, including older buildings.

Run 'node build.cjs' from web first. The test does not need map credentials.
"""
from pathlib import Path
import json
import subprocess
import shapely as sh
from shapely.geometry import Polygon, LineString

web=Path(__file__).resolve().parents[1]/'web'
if not (web/'data/south.json').is_file():
    raise SystemExit('Import the south extract before running the supplementary checks.')
subprocess.run(['node','check-render.cjs','--geometry'],cwd=web,check=True)
scene=json.loads((web/'yard-check.json').read_text('utf8'))
hidden=set(scene['hidden'])
points=lambda a:list(zip(a[::2],a[1::2]))
blocks=[Polygon(points(row[8][:row[13]*2])).buffer(0) if i not in hidden else Polygon()
        for i,row in enumerate(scene['b'])]
tree=sh.STRtree(blocks)
roads=[LineString(points(row[2])) for row in scene['r']]
street=sh.STRtree(roads)
width=dict(scene['width'])
checks=[18679,18680]+list(range(31206,len(blocks)))
assert len(checks)==32
for i in checks:
    block=blocks[i]
    assert not block.is_empty and block.is_valid,i
    for j in tree.query(block,predicate='intersects'):
        if i!=j:
            assert blocks[j].intersection(block).area<.02,('building',i,j)
    for j in street.query(block.buffer(max(width.values()))):
        assert block.distance(roads[j])>=width.get(j,0)*.5,('road',i,j)
for name in ('bays','parking','trees'):
    idx=sh.STRtree(sh.points([r[:2] for r in scene[name]]))
    for i in checks:
        assert not len(idx.query(blocks[i],predicate='intersects')),(i,name)
for area in scene['areas']:
    for kind,radius in [('walks',1.35),('lanes',2.9)]:
        for path in area[kind]:
            strip=LineString(points(path)).buffer(radius)
            hits=list(tree.query(strip,predicate='intersects'))
            assert not hits,(area['name'],kind,hits)
    assert any(w[0]==area['name'] for w in scene['walk']),area['name']
print('Checked',len(checks)-1,'residences, one shop and',len(scene['areas']),'grounds')
