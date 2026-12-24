"""Convert the Overpass XML described in LANDMARKS.md. Keep ODbL data separate."""
from pathlib import Path
import math, json, sys
import xml.etree.ElementTree as ET
from shapely.geometry import LineString, Polygon, box
root=Path(__file__).resolve().parent.parent
xml=ET.parse(sys.argv[1] if len(sys.argv)>1 else root/'build/rail.osm')
D=json.loads((root/'web/data/district.json').read_text(encoding='utf8'))
N={n.get('id'):((float(n.get('lon'))-D['lon'])*D['dx'],(D['lat']-float(n.get('lat')))*D['dy']) for n in xml.findall('node')}
ways={int(w.get('id')):([n.get('ref') for n in w.findall('nd')],{t.get('k'):t.get('v') for t in w.findall('tag')}) for w in xml.findall('way')}
route1=[407012655,406997678,857489821,844729629,857489822,407013545,407013547,407005592,406997654,406997670,406997648,406997669,640179890,406997657,636536739,406997646,406997655,238261143]
route2=[585663257,406997666,406997668,406997656,406997650,640179889,406997685,406997647,406997672,406997651,407013548,407013546,406997677,407012654]
# Follow the shared KTX and Honam segments by node ID, not by nearest endpoints.
def chain(seq):
    nodes=[]
    for key in seq:
        line=ways[key][0]
        if nodes:assert line[0]==nodes[-1],(key,line[0],nodes[-1])
        nodes.extend(line[1:] if nodes else line)
    return LineString([N[i] for i in nodes])
limit=box(-5810,-1420,-845,5440)
def pack(p):return [round(v,2) for point in p.coords for v in point]
runs=[chain(ids).intersection(limit) for ids in (route1,route2)]
assert runs[0].distance(runs[1])>3.5
for run in runs:assert run.is_simple and run.length>6800
lines=[];plats=[]
for key,(ids,tags) in ways.items():
    p=LineString([N[i] for i in ids])
    if tags.get('railway')=='platform':
        assert p.is_ring and Polygon(p).is_valid
        plats.append([min(map(int,tags['ref'].split(';'))),pack(p)[:-2]])
        continue
    if tags.get('railway')!='rail' or tags.get('tunnel')=='yes':continue
    it=p.intersection(limit)
    for q in getattr(it,'geoms',[it]):
        if q.length>1:
            lines.append([key,int(key in route1 or key in route2),tags.get('name',''),tags.get('service',''),pack(q)])
assert sorted(a for a,_ in plats)==[1,3,5,7,9]
out=dict(at=xml.find('meta').get('osm_base'),credit='© OpenStreetMap contributors (ODbL 1.0)',platforms=sorted(plats),lines=lines,trains=[pack(p) for p in runs])
print(len(lines),'segments, KTX lengths', [round(s.length) for s in runs])
(root/'web/data/rail.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
