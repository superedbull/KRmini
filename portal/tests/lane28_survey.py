"""Read-only verification against the original 1:5000 DXF archive and scene."""
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'audit'))
import survey14 as ngii

archive, scene = sys.argv[1:]
data = json.loads(Path(scene).read_text())
layers = ngii.read(archive, data['frame'], (-4820,520,-4050,1940))
outlines = [g for k,g in layers if k.startswith('B001')]
axes = [g for k,g in layers if k in ('A0023210','A0023212')]
roads = {r['id']:r for r in data['roads']}

# Independently measure the overlap with an A002 corridor as wide as the
# existing four-lane model. No A001 sidewalk or parking allowance is added.
for i, road, address in [
    (31655,2721,'모현동1가 762-3'),
    (31657,2721,'모현동1가 762-4'),
    (31662,2721,'모현동1가 762-8'),
    (32288,2745,'송학동 283-15'),
    (32291,2745,'송학동 284-3'),
]:
    b = data['buildings'][i]
    assert b[14] == address and not b[1] and i not in data['custom']
    lot = ngii.polygon(ngii.model(b[8][:2*b[13]]))
    near = min(g.Distance(lot) for g in outlines)
    candidate = min(axes, key=lambda g:g.Distance(lot.Centroid()))
    assert candidate.Intersects(lot) and near > 5
    path = ngii.line(ngii.model(roads[road]['a']))
    width = roads[road]['w']
    assert width == 13.2 and path.Intersects(lot)
    survey, display = (100*lot.Intersection(line.Buffer(width/2)).GetArea()/lot.GetArea()
                       for line in (candidate,path))
    assert min(survey,display)>50
    print(f'B{i}  B001 gap {near:.2f}m  A002 {survey:.2f}%  R{road} {display:.2f}%')

# The southern junction is too narrow to move two buses between its walls.
def footprint(i):
    b=data['buildings'][i]
    return ngii.polygon(ngii.model(b[8][:2*b[13]]))
lot=footprint(31578)
axis=min(axes,key=lambda g:g.Distance(lot.Centroid()))
ratio=100*lot.Intersection(axis.Buffer(6.6)).GetArea()/lot.GetArea()
gap=lot.Distance(footprint(31589))
print(f'B31578 A002 {ratio:.2f}%  gap B31589 {gap:.2f}m')
assert ratio<50 and gap<6
