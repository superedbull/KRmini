"""Prepare a local district from Jeonbuk. A legal name never substitutes for an administrative polygon."""
import argparse
from collections import Counter
import csv
import json
from pathlib import Path
import tempfile

from shapely.geometry import shape
from shapely import prepare
from verify_jeonbuk import ROOT, select, verify
from region import records, batches

def lookup(name, city):
    with (ROOT/'regions.csv').open(encoding='utf-8-sig') as f:
        candidates = [(r[0],r[1]) for r in list(csv.reader(f))[1:]
                      if r[0].startswith(city) and name in (r[0], r[1], r[1].split()[-1])]
    if len(candidates)!=1:
        raise ValueError(f'Need one legal name or code. Matches: {candidates[:8]}')
    return candidates[0]

def boundary(path,field,name):
    payload=json.loads(path.read_text('utf-8-sig'))
    if 'crs' in payload or payload.get('type')!='FeatureCollection':
        raise ValueError('Expected RFC 7946 GeoJSON (longitude, latitude)')
    candidates=[row for row in payload['features'] if str(row['properties'].get(field,''))==name]
    if len(candidates)!=1:
        raise ValueError('Need exactly one selected administrative district')
    area=shape(candidates[0]['geometry'])
    a,b,c,d=area.bounds
    if (area.geom_type not in ('Polygon','MultiPolygon') or not area.is_valid or
        not (124<=a<c<=132 and 33<=b<d<=39)):
        raise ValueError('Check boundary and geographic coordinates')
    prepare(area)
    return area

def make(name,city,output,admin=None,field='name'):
    if len(city)!=5 or not city.isascii() or not city.isdigit():
        raise ValueError('5-digit city code required')
    if admin:
        area=boundary(admin,field,name)
        code=city
    else:
        code,name=lookup(name,city)
        area=None
    if output.exists():
        raise FileExistsError('Choose an unused output directory')
    output.parent.mkdir(parents=True,exist_ok=True)
    stats=Counter()
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        work=Path(temp)/'region'
        work.mkdir()
        with (work/'buildings.geojson').open('w',encoding='utf8') as dst:
            dst.write('{"type":"FeatureCollection","features":[')
            for source in select(ROOT,city):
                verify(ROOT,source)
                for f in batches(records(ROOT/source['file'],code.encode(),set(),False)):
                    if not f['geometry']:
                        stats['no_geometry_in_source_scope']+=1
                        continue
                    if area is not None:
                        polygon=shape(f['geometry'])
                        if not area.intersects(polygon):continue
                        if not area.covers(polygon):
                            stats['boundary_review']+=1
                            f['properties']['crosses_boundary']=True
                    p=f['properties']
                    if p['height_m']:stats['recorded_height']+=1
                    elif p['floors']:stats['floor_only']+=1
                    else:stats['needs_height']+=1
                    if stats['buildings']:dst.write(',\n')
                    json.dump(f,dst,ensure_ascii=False,allow_nan=False,separators=(',',':'))
                    stats['buildings']+=1
            dst.write(']}\n')
        if not stats['buildings']:raise ValueError('No buildings in the selected district')
        result=dict(name=name,scope_code=code,selector='administrative_polygon' if admin else 'legal_code',
                    source=json.loads((ROOT/'index.json').read_text('utf-8-sig'))['source'],
                    crs='OGC:CRS84',counts=dict(stats),publishable=False,
                    pending=['road_geometry','width_evidence','storefront_match','parking_and_paths',
                             'greenery','height_review','mesh_generation','overlap_audit','rights_review'])
        (work/'job.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
        work.rename(output)
    return stats

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('name')
    cli.add_argument('--city',required=True)
    cli.add_argument('--out',required=True,type=Path)
    cli.add_argument('--admin',type=Path,help='Local RFC 7946 FeatureCollection')
    cli.add_argument('--field',default='name')
    a=cli.parse_args()
    print(dict(make(a.name,a.city,a.out,a.admin,a.field)))
