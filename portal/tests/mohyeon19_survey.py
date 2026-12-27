"""Optional 1:5,000 survey check. Pass the NGII DXF archive and scene JSON."""
import math,json,sys
from pathlib import Path
from statistics import median
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'audit'))
import survey14 as source
import screen
archive,scene=sys.argv[1:]
model=json.loads(Path(scene).read_text())
plan=json.loads((root/'detail/mohyeon19.json').read_text())
roads={str(r['id']):r for r in model['roads']}
layers=source.read(archive,model['frame'],(-4470,380,-3190,1580))
walls=[g for k,g in layers if k.startswith('B001')]
outlines=[screen.read(g.ExportToWkt())for g in walls]
axes=[g for k,g in layers if k in ('A0023210','A0023212')]
total=[0,0]
areas=[0.,0.]
through=[0,0]
all_gaps=[[],[]]
for key,p in sorted(plan['paths'].items(),key=lambda p:int(p[0])):
    rendered=roads[key]
    assert rendered['a']==p['after'] and rendered['w']==p['w'] and rendered.get('profile')==p.get('profile')
    contacts=[];gaps=[];overlaps=[]
    for j,field in enumerate(['before','after']):
        a=p[field]
        r=rendered if j else dict(rendered,a=a,w=p['oldWidth'],profile=None)
        body,centre=screen.paint(r)
        cells={}
        for i,g in enumerate(outlines):
            if not screen.touch(body,g):continue
            part=screen.inter(body,g);size=screen.number(screen.area,part);screen.free(part)
            if size<=1e-8:continue
            cells[i]=size;areas[j]+=size
            if screen.touch(centre,g):through[j]+=1
        overlaps.append(cells)
        hits=len(cells)
        total[j]+=hits;contacts.append(hits)
        screen.free(body);screen.free(centre)
        line=source.line(source.model(a))
        nearby=[g for g in axes if g.Distance(line)<42]
        distances=[min(g.Distance(line.Value(s)) for g in nearby)for s in range(1,math.ceil(line.Length()))]
        all_gaps[j].extend(distances)
        gaps.append(round(median(distances),3))
    widths=source.describe(source.sections(line,layers))
    print('R'+key,'B001',*contacts,'median A002 offset',*gaps,'A001 section',widths)
    assert all(i in overlaps[0] and v<=overlaps[0][i]+1e-5 for i,v in overlaps[1].items())
assert total[0]>total[1] and through[1]<=through[0] and areas[1]<areas[0]
assert median(all_gaps[1])<median(all_gaps[0])
print('B001 contacts',total,'area',areas,'axis contacts',through,'A002 median',[round(median(a),3)for a in all_gaps])
for i in map(int,json.loads((root/'audit/iksan19-mohyeon.json').read_text())):
    b=model['buildings'][i]
    outline=source.polygon(source.model(b[8][:b[13]*2]))
    assert not any(g.Intersects(outline) for g in walls)
    if i==25416:  # 119-6 lies on the surveyed shoulder, 0.17m from A002.
        assert .1<min(g.Distance(outline)for g in axes)<.25
    else:
        assert any(g.Intersects(outline)for g in axes)
for g in outlines:screen.free(g)
print('PASS survey axes, road polygons and independent building outlines')
