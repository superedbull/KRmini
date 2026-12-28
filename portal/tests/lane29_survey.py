"""Pass the original NGII DXF zip and exported Iksan v28 and v29 scenes."""
from pathlib import Path
import sys,json
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit'))
import survey14 as survey

archive, previous, current=sys.argv[1:]
before,after=[json.loads(Path(p).read_text()) for p in [previous,current]]
assert before['frame']==after['frame']
layers=survey.read(archive,before['frame'],(-4740,1590,-4600,1750))
walls=[g for k,g in layers if k.startswith('B001')]
axes=[g for k,g in layers if k in ('A0023210','A0023212')]
def lot(scene,i):
 b=scene['buildings'][i]
 return survey.polygon(survey.model(b[8][:2*b[13]]))

for i in [31578,31584,31587,31586]:
 raw=lot(before,i)
 current=lot(after,i)
 axis=min(axes,key=lambda g:g.Distance(raw.Centroid()))
 assert axis.Distance(raw)<.5
 cut=raw.Intersection(axis.Buffer(6.6))
 assert not any(cut.Intersects(g) for g in walls)
 if i==31586:
  assert abs(cut.GetArea()-raw.GetArea())<1e-4 and raw.Equals(current)
  assert min(raw.Distance(g)for g in walls)>7.6
 else:
  assert raw.Difference(cut).SymDifference(current).GetArea()<1e-4
  assert current.IsValid() and current.GetArea()>16
  assert abs(raw.Intersection(current).GetArea()-current.GetArea())<1e-4
 print(f'B{i} original {raw.GetArea():.3f} m2, roadway {cut.GetArea():.3f} m2, retained {raw.GetArea()-cut.GetArea():.3f} m2')
