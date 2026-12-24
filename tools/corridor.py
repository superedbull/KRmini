"""Create a private, ordered two-sided street survey. No requests, images or auto-approval."""
import argparse
import json
import math
import subprocess
from pathlib import Path

from shapely import LineString, Point, Polygon, STRtree, line_merge, MultiLineString
from shapely.ops import substring

WEB = Path(__file__).resolve().parents[1] / 'web'
CLASSES = {'primary', 'secondary', 'tertiary', 'trunk'}

def pairs(v):
    return list(zip(v[::2], v[1::2]))

def plan(web, name='무왕로', step=35):
    if not 10 <= step <= 100:
        raise ValueError('Use a spacing of 10 to 100 metres')
    data = json.loads((web / 'data/district.json').read_text('utf8'))
    scene = json.loads(subprocess.check_output(['node', 'geometry-input.cjs', '--raw'], cwd=web))
    reviewed = {r['id'] for r in json.loads((web / 'data/verified-widths.json').read_text('utf8'))}
    roads = scene['roads']
    links = {i: LineString(pairs(r[2])) for i, r in enumerate(roads)
             if r[1] == name and r[0] in CLASSES and len(r[2]) >= 4}
    if not links:
        raise ValueError('No matching arterial in this scene')
    merged = line_merge(MultiLineString(list(links.values())))
    parts = [merged] if merged.geom_type == 'LineString' else list(merged.geoms)
    path = max(parts, key=lambda p: p.length)
    if path.coords[0] > path.coords[-1]:
        path = path.reverse()
    selected = {i: p for i,p in links.items() if path.covers(p)}
    if abs(sum(p.length for p in selected.values()) - path.length) > .01:
        raise ValueError('Overlaps or network splits require manual review')
    ranges={i:sorted(path.project(Point(p.coords[k])) for k in (0,-1)) for i,p in selected.items()}
    if any(abs(b-a-selected[i].length)>.01 for i,(a,b) in ranges.items()):
        raise ValueError('Ambiguous chainage')
    buildings = [Polygon(pairs(b[4])).buffer(0) for b in scene['buildings']]
    index = STRtree(buildings)
    def ll(p):
        return [round(data['lon']+p.x/data['dx'],7), round(data['lat']-p.y/data['dy'],7)]
    def side(p):
        d = path.project(p)
        a,b = (path.interpolate(max(0,d-2)),path.interpolate(min(path.length,d+2)))
        return 'left' if (b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x)<0 else 'right'
    frames = []
    candidates = set()
    for j in range(math.ceil(path.length/step)):
        start, end = j*step, min(path.length,(j+1)*step)
        span = substring(path,start,end)
        high = {i for i,(lo,hi) in ranges.items() if min(hi,end)-max(lo,start)>1e-7}
        if not high:
            raise ValueError('Missing segment')
        lon,lat = ll(span.interpolate(.5,normalized=True))
        frame = dict(start_m=start,end_m=round(end,2),wgs84=[lon,lat],
                     roadview=f'https://map.kakao.com/link/roadview/{lat},{lon}',
                     links=sorted(high),left=[],right=[],review='pending')
        for i in sorted(map(int,index.query(span,predicate='dwithin',distance=38))):
            candidates.add(i)
            frame[side(buildings[i].representative_point())].append(i)
        frames.append(frame)
    rows = []
    for i,line in selected.items():
        k,_,a,w,n,one=roads[i]
        rows.append(dict(id=i,road_type=k,tagged_lanes=n or None,one_way=bool(one),rendered_width_m=round(w,2),
                         width_evidence='approved' if i in reviewed else 'estimated',
                         key='|'.join(map(str,[k,name,len(a),*a[:2],*a[-2:]])),length_m=round(line.length,2)))
    summary = dict(street=name,local_length_m=round(path.length,2),stations=len(frames),candidate_buildings=len(candidates),
                   remaining_links=sorted(set(links)-set(selected)),selected_links=len(selected),
                   widths_approved=sum(i in reviewed for i in selected),direction=[ll(Point(path.coords[0])),ll(Point(path.coords[-1]))])
    return dict(summary=summary,links=rows,stations=frames)

if __name__ == '__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--road',default='무왕로')
    cli.add_argument('--step',type=int,default=35)
    cli.add_argument('--report',type=Path)
    args=cli.parse_args()
    result=plan(WEB,args.road,args.step)
    print(json.dumps(result['summary'],ensure_ascii=False))
    if args.report:
        args.report.parent.mkdir(exist_ok=True,parents=True)
        with args.report.open('x',encoding='utf8') as f:
            json.dump(result,f,ensure_ascii=False,indent=2)
