"""Read-only spatial join to the provincial SHP. No coordinate or height is modified."""
import argparse
import json
import subprocess
from pathlib import Path
from collections import Counter

import numpy as np
import shapely as sh
from shapely.geometry import shape
from region import batches, records
from verify_jeonbuk import ROOT, select, verify

def measure(web):
    city=json.loads((web/'data/district.json').read_text('utf8'))
    def read(*args):
        return json.loads(subprocess.check_output(['node','geometry-input.cjs',*args],cwd=web))
    raw=read('--raw')['buildings']
    scene=read()
    drawn=scene['buildings']
    levels=scene.get('levels',[b[5] for b in city['buildings']])
    def project(pts):
        return np.column_stack(((pts[:,0]-city['lon'])*city['dx'],(city['lat']-pts[:,1])*city['dy']))
    bbox=sh.box(-city['w']-5,-city['h']-5,city['w']+5,city['h']+5)
    geoms=[];attrs=[]
    area=next(a for a in select(ROOT,'52140') if a['code'].endswith('urban'))
    verify(ROOT,area)
    for f in batches(records(ROOT/area['file'],b'52140',set(),False)):
        if not f['geometry']:continue
        p=sh.transform(shape(f['geometry']),project)
        if p.intersects(bbox):
            geoms.append(p);attrs.append((f['id'],f['properties']))
    tree=sh.STRtree(geoms)
    def polygon(b):
        return sh.Polygon(np.reshape(b[4],(-1,2))).buffer(0)
    output=[];local=[]
    for i,(old,new) in enumerate(zip(raw,drawn,strict=True)):
        p=polygon(old);q=polygon(new)
        if p.is_empty or p.area<.01:continue
        drift=round(p.centroid.distance(q.centroid),3)
        rec={'id':i,'legacy_shift_m':drift,'legacy_area_ratio':round(q.area/p.area,4)}
        hits=tree.query(p,predicate='intersects')
        if len(hits):
            areas=sh.area(sh.intersection(p,tree.geometries[hits]))
            scores=areas/np.maximum(p.area+sh.area(tree.geometries[hits])-areas,.0001)
            j=hits[np.argmax(scores)]
            uid,a=attrs[j];ref=geoms[j]
            rec.update(source=uid,iou=round(float(max(scores)),4),centroid_m=round(p.centroid.distance(ref.centroid),3))
            if max(scores)>=.8:
                rec.update(height_delta_m=round(new[5]-a['height_m'],2) if a['height_m'] else None,
                           floor_delta=levels[i]-a['floors'] if a['floors'] and i<len(levels) else None)
        rec['review']=[k for k,v in {
            'no_strong_match':rec.get('iou',0)<.8,'legacy_transform':drift>.01 or abs(rec['legacy_area_ratio']-1)>.001,
            'height':abs(rec.get('height_delta_m') or 0)>1,'floors':bool(rec.get('floor_delta'))}.items() if v]
        output.append(rec)
        if p.distance(sh.Point(-357.65,379.1))<65:local.append(rec)
    summary={'buildings':len(output),'source_features':len(geoms),'iou_at_least_080':sum(t.get('iou',0)>=.8 for t in output),
        'height_comparable':sum(t.get('height_delta_m') is not None for t in output),
        'floors_comparable':sum(t.get('floor_delta') is not None for t in output),
        'review_by_reason':dict(Counter(k for t in output for k in t['review'])),
        'pilot_count':len(local),'pilot_matches':sum(t.get('iou',0)>=.8 for t in local),
        'pilot_legacy_changes':[t['id'] for t in local if 'legacy_transform' in t['review']]}
    return {'summary':summary,'pilot':local,'details':output}

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--web',type=Path,default=Path(__file__).resolve().parents[1]/'web')
    ap.add_argument('--report',type=Path)
    a=ap.parse_args();result=measure(a.web)
    print(json.dumps(result['summary']))
    if a.report:
        a.report.parent.mkdir(parents=True,exist_ok=True)
        with a.report.open('x',encoding='utf8') as f:json.dump(result,f,separators=(',',':'))
