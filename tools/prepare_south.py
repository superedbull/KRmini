"""Build a private, review-only Iksan extension. Does not modify the public map.

Use a local OSM XML extract, Copernicus DSM E126 and E127 tiles and the
Jeonbuk store archive. Keep whole footprints and flag conflicts. The existing
map is read before legacy setbacks. Nothing here approves release or widths.
"""
import argparse, csv, io, json, math, re, subprocess, zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from collections import defaultdict, Counter
import numpy as np
import rasterio
from rasterio.windows import Window
import shapely as sh
from shapely.geometry import shape, Polygon, box, LineString, Point
from region import records, batches

root=Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser()
ap.add_argument('--web',type=Path,default=root/'web')
ap.add_argument('--dem',type=Path,required=True)
ap.add_argument('--shops',type=Path,required=True)
ap.add_argument('--osm',type=Path,required=True)
ap.add_argument('--out',type=Path,default=root/'build'/'south-review')
ap.add_argument('--west-base',type=Path,help='v23 yard-check.json to extend west of the southern release')
args=ap.parse_args()
if args.west_base and args.out.name=='south-review':
    ap.error('Use a separate build directory for the western extension')
dest=args.out.resolve()
if not dest.is_relative_to((root/'build').resolve()) or '.sites-checkout' in dest.parts:
    ap.error('Use a private directory under build, outside the site source.')
dest.mkdir(exist_ok=True,parents=True)
web=args.web
D=json.loads((web/'data/district.json').read_text(encoding='utf8'))
C=json.loads(subprocess.check_output(['node','geometry-input.cjs','--core','--raw'],cwd=web))
W,H=D['w'],D['h']
west,south,upper,east=-4240,5440,-620,-845
extra=sh.union_all([box(west,upper,-W,H),box(west,H,east,south)])
if args.west_base:
    prior=json.loads(args.west_base.read_text('utf8'))
    if len(prior['b'])!=31236:ap.error('Expected v23 base geometry')
    west,upper=-5810,-1420
    extra=sh.union_all([box(west,upper,-4240,south),box(-4240,upper,-W,-620)])
    widths_v23=dict(prior['width'])
    C['roads']=[[*r[:3],widths_v23.get(i,4)] for i,r in enumerate(prior['r'])]
    C['buildings']=[[None]*4+[b[8][:b[13]*2]] for i,b in enumerate(prior['b']) if i not in prior['hidden']]
def pt(lon,lat):
    return round((float(lon)-D['lon'])*D['dx'],2),round((D['lat']-float(lat))*D['dy'],2)
def project(a):
    return np.column_stack([(a[:,0]-D['lon'])*D['dx'],(D['lat']-a[:,1])*D['dy']])
def xy(a):return np.asarray(a).reshape(-1,2)
def parts(p,kind=Polygon):
    if p.is_empty:return
    if isinstance(p,kind):yield p
    elif hasattr(p,'geoms'):
        for e in p.geoms:yield from parts(e,kind)
def flat(coords):return [float(round(q,2)) for pair in coords for q in pair]

# Preserve the original DEM posts exactly and append posts from the same tiles.
x0,z0=D['start']
cols=math.ceil((x0-west)/D['step'][0])+5
n=D['n']+cols
m=math.ceil((south-z0)/D['step'][1])+6
left=round((D['lon']-127)*3600+x0/D['step'][0])-cols
top=round((36-D['lat'])*3600+z0/D['step'][1])
def tile(lon,x,size):
    with rasterio.open(args.dem/f'Copernicus_DSM_COG_10_N35_00_E{lon}_00_DEM.tif') as t:
        if t.crs.to_epsg()!=4326 or t.width!=3600 or t.height!=3600:
            raise ValueError('Expected 1 degree GLO-30 WGS84 tile')
        return t.read(1,window=Window(x,top,size,m))
dem=np.rint(np.column_stack([tile(126,3600+left,-left),tile(127,0,n+left)])*10).astype(int)
if dem.shape!=(m,n) or dem.min()<=-500 or dem.max()>40000:
    raise ValueError('Unexpected DEM coverage or voids')
dem[:D['m'],cols:]=np.array(D['dem']).reshape(-1,D['n'])
world=dict(west=west,south=south,upper=upper,east=east,cols=cols,m=m,
           dem=np.concatenate([dem[:D['m'],:cols].ravel(),dem[D['m']:].ravel()]).tolist())

if args.west_base:
    prev=json.loads((web/'data/south.json').read_text(encoding='utf8'))
    assert prev['m']==m and prev['west']==-4240 and prev['upper']==-620
    cols-=prev['cols']
    world.update(cols=cols,dem=dem[:,:cols].ravel().tolist(),base=len(prior['b']))
osm=ET.parse(args.osm).getroot()
if args.west_base:
    world['osmDate']=osm.find('meta').get('osm_base')
if osm.findtext('remark'):raise ValueError('OSM returned a warning')
nodes={n.get('id'):pt(n.get('lon'),n.get('lat')) for n in osm.findall('node')}
widths=dict(secondary=19.8,tertiary=13.2,unclassified=5.45,tertiary_link=4.6,service=3.53,residential=5.68,living_street=4.02,track=2.9)
roads=[];beds=[];roadMeta=[];roadEvidence=[]
for k,name,a,w,*_ in C['roads']:
    if k not in ['stream','steps','cycleway','footway','pedestrian','path']:
        beds.append(LineString(xy(a)).buffer(w/2+.21))
for a in C['lanes']:beds.append(LineString(xy(a)).buffer(2.87))
for way in osm.findall('way'):
    t={j.get('k'):j.get('v') for j in way.findall('tag')};k=t.get('highway','')
    if not k or k in ('construction','proposed','platform','corridor','elevator') or t.get('area')=='yes' or t.get('tunnel')=='yes':continue
    a=[nodes[j.get('ref')] for j in way.findall('nd')]
    if len(a)<2:continue
    if t.get('oneway')=='-1':a.reverse()
    one=int(t.get('oneway') in ('yes','true','1','-1') or t.get('junction')=='roundabout' and t.get('oneway')!='no')
    lanes=int(t['lanes']) if t.get('lanes','').isdigit() else 0
    tagged=lanes
    if k in ('primary','trunk') and not lanes:lanes=2 if one else 4
    name=t.get('name:ko',t.get('name',''))
    trail=k in ('footway','path','steps','pedestrian','cycleway')
    w=lanes*3.3 if lanes else (10.8 if one and k=='secondary' else 7.8 if one and k=='tertiary' else widths.get(k,4))
    if name=='하나로' and k=='tertiary' and not one:w=26.4
    if name=='무왕로25길':w=7.2
    width=re.fullmatch(r'([0-9]+(?:[.][0-9]+)?)\s*m?',t.get('width','').strip())
    measured=float(width[1]) if width and 1.5<=float(width[1])<=70 else None
    if measured is not None:w=measured
    for p in parts(LineString(a).intersection(extra),LineString):
        if p.length<.9:continue
        line=flat(p.coords);q=LineString(xy(line))
        roads.append([k,name,line,lanes,one,int(t.get('bridge')=='yes')])
        roadEvidence.append(dict(way=way.get('id'),name=name,lanes_tag=tagged or None,
                                 width_tag_m=measured,check_width_m=w,
                                 width_basis='osm_tag' if measured else 'estimate',approved=False))
        if not trail:
            beds.append(q.buffer(w/2+.25))
            roadMeta.append((q,w,name,one))
world['roads']=roads
bt=sh.STRtree(beds)
# Candidate footprints are never cut against road buffers, municipal limits or other buildings.
audit=[];towns=defaultdict(Counter);hold=Counter();skipped=[]
def town_key(name):
    if name.startswith('인화동'):return '인화동'
    return name
seen=sh.STRtree([Polygon(xy(b[4])).buffer(0) for b in C['buildings']])
buildings=[];features=[];counts=Counter();bylot=defaultdict(list)
def localParts(src):
    for feature in batches(records(src,b'52140',set(),False)):
        if not feature['geometry']:continue
        props=feature['properties']
        area=town_key(props['region'].split()[-1])
        for k,poly in enumerate(parts(sh.transform(shape(feature['geometry']),project))):
            towns[area]['in_source']+=1
            if not extra.intersects(poly):
                if box(-W,-H,W,H).intersects(poly):towns[area]['core_extent']+=1
                else:towns[area]['out_of_bounds']+=1
                continue
            towns[area]['in_window']+=1
            yield feature['id']+'#'+str(k),props,poly
src=next((root/'jeonbuk').glob('*52140_urban*'))
def sources():
    yield from localParts(src)
    if args.west_base:
        world['countyStart']=len(buildings)
        county=next((root/'jeonbuk').glob('*52140_county*'))
        yield from localParts(county)
for uid,props,p in sources():
    town=props['region'].split()[-1];lot=town+' '+props['lot']
    area=town_key(town)
    def defer(reason):
        skipped.append([uid,area,reason])
        towns[area][reason]+=1
    if p.area<.1 or not p.is_valid:
        defer('degenerate');continue
    existing=[int(i) for i in seen.query(p,predicate='intersects')
              if p.intersection(seen.geometries[i]).area>.02]
    if any(p.intersection(seen.geometries[i]).area/p.union(seen.geometries[i]).area>=.94 for i in existing):
        defer('duplicate_core');continue
    flags=[]
    if existing:flags.append('existing_overlap')
    if not extra.covers(p):flags.append('edge')
    if bt.query(p,predicate='intersects').size:flags.append('road_buffer')
    usage=props['usage'];label=' '.join(dict.fromkeys(j for j in [props['name'],props['block']] if j and j!='명칭없음'))
    f=min(80,int(props['floors'] or 1))
    h=props['height_m']
    if not h or h<2.1 or h>280 or h<1.8*f:h=None
    raw_h=round(h or (3.03 if '주택' in usage else 3.75)*f+.64,2)
    p=sh.orient_polygons(p)
    pts=list(p.exterior.coords)[:-1];sides=len(pts)
    for ring in p.interiors:pts.extend(list(ring.coords)[:-1])
    index={v:i for i,v in enumerate(pts)}
    triangles=sh.constrained_delaunay_triangles(p)
    tri=[index[v] for t in triangles.geoms for v in list(t.exterior.coords)[:3]]
    if not tri or abs(sum(t.area for t in triangles.geoms)-p.area)>max(1e-5,p.area*1e-7):
        defer('mesh_invalid');continue
    if p.interiors:flags.append('courtyard')
    corners=np.array(p.minimum_rotated_rectangle.exterior.coords)
    seg=np.diff(corners,axis=0);lengths=np.linalg.norm(seg,axis=1)
    dx,dz=seg[np.argmax(lengths)];ang=math.atan2(dz,dx)
    if min(lengths)<1.4:flags.append('narrow')
    if '공동주택' in usage and f>=5:
        typ='apartments'
        label=re.sub(r'제?(\d{3,4})동.*$',r'\1동',label)
    elif '교육' in usage:typ='school'
    elif '종교' in usage:typ='place_of_worship'
    elif '의료' in usage:typ='hospital'
    elif '생활' in usage or '판매' in usage or '업무' in usage:typ='retail'
    else:typ='yes'
    rec=[typ,label,round(p.centroid.x,2),round(p.centroid.y,2),raw_h,f,9 if h else 6,int(props['floors'] or 0),[v for pair in pts for v in pair],tri,round(max(lengths),2),round(min(lengths),2),round(ang,5),sides,lot,usage,props['approved']]
    audit.append(dict(source=uid,town=area,flags=flags,area_m2=p.area,
                      floors_source=bool(props['floors']),height_source=bool(h)))
    towns[area]['modeled']+=1
    bylot[lot].append(len(buildings));buildings.append(rec);features.append(p);counts[town]+=1
world['buildings']=buildings
idx=sh.STRtree(features)
for i,p in enumerate(features):
    for j in idx.query(p,predicate='intersects'):
        if j<=i or p.intersection(features[j]).area<=.02:continue
        for k in (i,j):
            if 'mutual_overlap' not in audit[k]['flags']:audit[k]['flags'].append('mutual_overlap')
for row in audit:
    flags=row['flags']
    for label in flags:towns[row['town']][label]+=1
    hold.update(flags)
    if not flags:towns[row['town']]['no_flags']+=1
# Match a storefront only within the same parcel. Prefer the wall facing its road.
rt=sh.STRtree([r[0] for r in roadMeta]);stores=[];used=Counter()
with zipfile.ZipFile(args.shops) as z,z.open(next(name for name in z.namelist() if '_전북_' in name)) as f:
    for x in csv.DictReader(io.TextIOWrapper(f,encoding='utf-8-sig')):
        if x['시군구명']!='익산시':continue
        lot=x['지번주소'].split('익산시 ')[-1];address=x['도로명주소'].split('익산시 ')[-1]
        u,v=pt(x['경도'],x['위도']);p=Point(u,v)
        if not extra.contains(p):continue
        cand=[i for i in bylot[lot] if buildings[i][0] not in ('apartments','school')]
        if not cand:continue
        i=min(cand,key=lambda j:p.distance(features[j]));b=buildings[i]
        if p.distance(features[i])>50:continue
        edges=list(features[i].exterior.coords);opt=[]
        for j,(a,c) in enumerate(zip(edges,edges[1:])):
            dx,dz=c[0]-a[0],c[1]-a[1];l=math.hypot(dx,dz)
            if l<4:continue
            mid=Point((a[0]+c[0])/2,(a[1]+c[1])/2)
            k=rt.nearest(mid);road,w,name,_=roadMeta[k]
            r=road.interpolate(road.project(mid))
            side=(r.x-mid.x)*dz-(r.y-mid.y)*dx
            if side<0:continue
            opt.append((mid.distance(r)-min(21,l)*.5-(12 if name and address.startswith(name+' ') else 0),j,l))
        if not opt:continue
        _,j,l=min(opt)
        level=x['층정보']
        f1=int(level) if level.isdigit() and len(level)<3 else 1
        if f1<1 or f1>b[5] or used[i,j,f1]>=int(l//3.1):continue
        used[i,j,f1]+=1
        rec=[x['상호명'],x['지점명'],x['법정동명'],x['상권업종대분류명'],x['상권업종소분류명'],address,lot,x['건물명'],level,round(float(x['경도']),7),round(float(x['위도']),7),'','']
        stores.append([i,j,f1,rec])
world['shops']=stores
stats=dict(review_only=True,approved=False,buildings=len(buildings),shops=len(stores),
           roads=len(roads),roads_with_width=sum(bool(q['width_tag_m']) for q in roadEvidence),
           flagged=sum(bool(q['flags']) for q in audit),reasons=hold,towns=towns,
           deferred=len(skipped),triangles=sum(len(b[9])//3 for b in buildings))
for name,data in [('west.json' if args.west_base else 'south.json',world),('audit.json',dict(stats=stats,buildings=audit,roads=roadEvidence,skipped=skipped))]:
    (dest/name).write_text(json.dumps(data,ensure_ascii=False,allow_nan=False,separators=(',',':')).replace('<',r'\u003c'),encoding='utf8',newline='\n')
print({k:v for k,v in stats.items() if k!='towns'})
for name in (('모현동1가','모현동2가','송학동','신동') if args.west_base else ('마동','동산동','인화동')):print(name,dict(towns[name]))
