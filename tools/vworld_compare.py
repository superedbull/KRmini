"""Compare one response in memory against the pre-setback Iksan pilot.

No requests, source geometries, server IDs or returned strings in the report.
Distances use the scene's local metre approximation, not surveyed coordinates.
"""
import json
import math
from pathlib import Path

import numpy as np
import shapely as sh
from shapely.geometry import shape

SCENE=Path(__file__).resolve().parents[1]/'web'/'data'/'district.json'
CENTER=(-357.65,379.10)
ARMS={'west':(1130,'무왕로',-1,0),'east':(1130,'무왕로',1,0),
      'north':(0,'하나로',0,-1),'south':(0,'하나로',0,1)}
STATIONS=(33,45,60,80,100,120)

def pairs(a):
    return list(zip(a[::2],a[1::2]))

def positive(v,limit):
    try:
        n=float(v)
        if 0<n<=limit:return round(n,2)
    except (TypeError,ValueError):pass
    return None

def reference(city,key):
    idx,road,dx,dy=ARMS[key]
    row=city['roads'][idx]
    pts=pairs(row[2])
    mid=pts.index(CENTER)
    if row[1]!=road or mid==0 or mid==len(pts)-1:
        raise ValueError('Pilot changed')
    step=1 if (pts[mid+1][0]-CENTER[0])*dx+(pts[mid+1][1]-CENTER[1])*dy>0 else -1
    line=sh.LineString(pts[mid::step])
    if line.length<max(STATIONS)+1:raise ValueError('Short arm')
    return line

def crossings(city,rows):
    # Perpendicular cuts reject a nearby connector which does not pass through
    # the sample. Keep parallel carriageways separate, including opposing ones.
    segments=[]
    for i,(g,p) in enumerate(rows):
        for part in sh.get_parts(g):
            if part.geom_type!='LineString':continue
            coords=list(part.coords)
            for a,b in zip(coords,coords[1:]):
                if math.dist(a,b)>.05:segments.append((i,a,b,p))
    result={}
    for key,(_,name,_,_) in ARMS.items():
        line=reference(city,key)
        samples=[]
        for m in STATIONS:
            x,y=line.interpolate(m).coords[0]
            u,v=line.interpolate(m-1).coords[0]
            a,b=line.interpolate(m+1).coords[0]
            length=math.hypot(a-u,b-v)
            tx,ty=(a-u)/length,(b-v)/length
            found={}
            for i,(u,v),(a,b),p in segments:
                dx,dy=a-u,b-v
                dot=tx*dx+ty*dy
                if abs(dot)<math.cos(math.radians(22))*math.hypot(dx,dy):continue
                t=((x-u)*tx+(y-v)*ty)/dot
                if not 0<=t<=1:continue
                offset=(v+t*dy-y)*tx-(u+t*dx-x)*ty
                if abs(offset)>24:continue
                angle=math.degrees(math.atan2(abs(ty*dx-tx*dy),abs(dot)))
                record={'offset_m':round(offset,1),'angle_deg':round(angle,1),
                        'name_match':any(str(p.get(k,'')).strip()==name for k in ('rdnm','name','rn','rd_nm')),
                        'lanes':positive(p.get('rdln'),30),'width_m':positive(p.get('rvwd'),150)}
                if i not in found or angle<found[i]['angle_deg']:found[i]=record
            hits=sorted(found.values(),key=lambda h:abs(h['offset_m']))
            samples.append({'m':m,'candidates':len(hits),'near':hits[:4]})
        result[key]=samples
    return result

def width_check(city,arms):
    """Test two hypotheses on perpendicular cuts only. No road edits or verified widths."""
    shapes=[]
    for b in city['buildings']:
        ring=b[8][:2*b[13]]
        if len(ring)<6:continue
        if any(max(ring[j::2])<k-230 or min(ring[j::2])>k+230 for j,k in enumerate(CENTER)):continue
        shapes.append(sh.Polygon(pairs(ring)).buffer(0))
    tree=sh.STRtree(shapes)
    overlaps=[set(),set()]
    tested=0
    for key,samples in arms.items():
        line=reference(city,key)
        for sample in samples:
            if sample['candidates']!=1:continue
            hit=sample['near'][0]
            if not hit['width_m']:continue
            m=sample['m']
            x,y=line.interpolate(m).coords[0]
            u,v=line.interpolate(m-1).coords[0]
            a,b=line.interpolate(m+1).coords[0]
            length=math.hypot(a-u,b-v)
            if length<.01:continue
            nx,ny=(v-b)/length,(a-u)/length
            half=hit['width_m']/2
            tested+=1
            for slot,offset in enumerate([0,hit['offset_m']]):
                cut=sh.LineString([(x+t*nx,y+t*ny) for t in (offset-half,offset+half)])
                overlaps[slot].update(tree.query(cut,predicate='intersects'))
    return {'tested':tested,'scene_center_hits':len(overlaps[0]),'source_center_hits':len(overlaps[1])}

def buildings(city,rows,extent):
    area=sh.box(*extent)
    local={}
    for i,b in enumerate(city['buildings']):
        xz=b[8][:2*b[13]]
        if len(xz)<6:continue
        if (min(xz[::2])>extent[2] or max(xz[::2])<extent[0] or
            min(xz[1::2])>extent[3] or max(xz[1::2])<extent[1]):continue
        poly=sh.Polygon(pairs(xz)).buffer(0)
        if not poly.is_empty and poly.intersects(area):local[i]=poly
    sources=[(g,p) for g,p in rows if g.area>.1 and g.intersects(area)]
    tree=sh.STRtree([g for g,_ in sources])
    matches=[]
    covered=set()
    for i,a in local.items():
        for j in tree.query(a,predicate='intersects'):
            b=sources[j][0]
            intersection=a.intersection(b).area
            if intersection>.01:
                covered.add(j)
                matches.append((intersection/(a.area+b.area-intersection),i,int(j)))
    hits={};taken=set()
    for score,i,j in sorted(matches,reverse=True):
        if score<.8 or i in hits or j in taken:continue
        taken.add(j)
        g,p=sources[j]
        levels=positive(p.get('gro_flo_co'),250)
        hits[i]={'scene_id':i,'iou':round(score,4),
                 'centroid_delta_m':round(g.centroid.distance(local[i].centroid),2),
                 'level_delta':city['buildings'][i][5]-levels if levels is not None else None}
    # Relative direction, range and floor count for triage only. No new footprints.
    unmatched=[]
    for j,(g,p) in enumerate(sources):
        if j in taken:continue
        c=g.centroid
        unmatched.append({'overlaps_existing':j in covered,'on_edge':not area.covers(g),
                          'radius_m':round(c.distance(sh.Point(CENTER))),
                          'sector':round(math.atan2(c.x-CENTER[0],CENTER[1]-c.y)*4/math.pi)%8,
                          'floors':positive(p.get('gro_flo_co'),250)})
    return {'scene_count':len(local),'source_count':len(sources),'matched':len(hits),
            'level_differences':[v for v in hits.values() if v['level_delta']],
            'matches':list(hits.values()),'check_scene_ids':sorted(set(local)-hits.keys()),
            'check_source':unmatched}

def compare(layer,features,bbox):
    city=json.loads(SCENE.read_text(encoding='utf8'))
    def project(p):
        return np.column_stack(((p[:,0]-city['lon'])*city['dx'],(city['lat']-p[:,1])*city['dy']))
    a,b,c,d=bbox
    lo,hi=project(np.array([[a,d],[c,b]]))
    area=sh.box(*lo,*hi)
    if not area.contains(sh.Point(CENTER)):return {'status':'outside_pilot'}
    rows=[]
    for f in features:
        if not f.get('geometry'):continue
        try:
            geom=sh.transform(shape(f['geometry']),project)
            if geom.is_empty or not np.isfinite(geom.bounds).all():continue
            if not geom.is_valid:geom=sh.make_valid(geom)
            if not geom.intersects(area):continue
            rows.append((geom,{k.lower():v for k,v in f['properties'].items()}))
        except (KeyError,TypeError,ValueError,sh.errors.GEOSException):continue
    if not rows:return {'status':'no_local_geometry'}
    if layer=='buildings':
        report=buildings(city,rows,area.bounds)
    else:
        report={'arms':crossings(city,rows)}
        if layer=='roads':report['width_check']=width_check(city,report['arms'])
    return {'status':'review_only','usable':len(rows),**report}
