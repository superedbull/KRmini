"""Read-only index of NGII SHP layers and features intersecting the pilot.
Extract locally first. Never infer a missing CRS or convert lane markings to road width.
"""
from collections import Counter
import argparse
from pathlib import Path
import json
import re

import numpy as np
from rasterio.crs import CRS
from rasterio.warp import transform
import shapefile
import shapely as sh
from shapely.geometry import shape

CENTER=(126.98575-357.65/90206.891734,35.962-379.10/110958.273136)

def inspect_layer(path,center=CENTER,radius=90):
    files={f.suffix.lower():f for f in path.parent.iterdir() if f.stem==path.stem}
    rule={'name':path.stem,'scope_m':radius}
    if not {'.prj','.dbf','.shx'}.issubset(files):
        return dict(rule,status='missing_projection_or_sidecars')
    try:
        crs=CRS.from_wkt(files['.prj'].read_text(encoding='utf-8-sig'))
    except Exception:return dict(rule,status='unreadable_projection')
    epsg=crs.to_epsg()
    if not epsg:return dict(rule,status='review_custom_crs')
    rule['epsg']=epsg
    lon,lat=center
    if not (124<=lon<=132 and 33<=lat<=39 and 0<radius<=2500):raise ValueError('Korean coordinates and radius required')
    x,y=transform(4326,5186,[lon],[lat])
    window=sh.Point(x[0],y[0]).buffer(radius)
    def project(points):
        return np.column_stack(transform(crs,5186,points[:,0],points[:,1]))
    # A padded source envelope avoids transforming unrelated features.
    theta=np.linspace(0,np.pi*2,65)
    u,v=transform(5186,crs,x[0]+(radius+1)*np.cos(theta),y[0]+(radius+1)*np.sin(theta))
    bbox=(min(u),min(v),max(u),max(v))
    enc=files['.cpg'].read_text('ascii',errors='replace').strip() if '.cpg' in files else 'cp949'
    enc={'949':'cp949','65001':'utf-8'}.get(enc,enc)
    count=bad=0;classes=Counter();length=0
    with shapefile.Reader(str(path),encoding=enc,encodingErrors='replace') as db:
        rule['rows']=len(db)
        for row in db.iterShapeRecords(bbox=bbox):
            try:
                p=sh.transform(shape(row.shape.__geo_interface__),project)
                if not p.is_valid or p.is_empty or not np.isfinite(p.bounds).all():
                    bad+=1;continue
                if not p.intersects(window):continue
                count+=1
                if 'LineString' in p.geom_type:length+=p.intersection(window).length
                for k,entry in row.record.as_dict().items():
                    if k.upper() in ('TYPE','KIND','LANENO','LANETYPE') and re.fullmatch('[A-Za-z0-9_-]{1,12}',str(entry)):
                        classes[k.upper()+'='+str(entry)]+=1
            except (ValueError,TypeError,IndexError):bad+=1
    return dict(rule,status='intersects' if count else 'no_match',features=count,invalid=bad,
                clipped_line_m=round(length,2),code_counts=dict(classes))

def inspect(root,center,radius):
    rows=[]
    for path in sorted(root.rglob('*')):
        if path.suffix.lower()!='.shp' or path.is_symlink():continue
        try:rows.append(inspect_layer(path,center,radius))
        except Exception:rows.append({'name':path.stem,'status':'review_unreadable_file'})
    if not rows:raise ValueError('No extracted SHP in this directory')
    return {'center_wgs84':center,'metric_epsg':5186,'layers':rows}

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('root',type=Path);cli.add_argument('--center',nargs=2,type=float,default=CENTER)
    cli.add_argument('--radius',type=float,default=90)
    args=cli.parse_args()
    print(json.dumps(inspect(args.root,args.center,args.radius),ensure_ascii=False,indent=2))
