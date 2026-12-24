"""Build a scene from the southern review and preserve cadastral geometry."""
from pathlib import Path
from collections import defaultdict
import math, re, json, argparse, random, xml.etree.ElementTree as ET
import shapely as sh
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import substring

ROOT=Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser()
ap.add_argument('--web',type=Path,default=ROOT/'web')
ap.add_argument('--src',type=Path,default=ROOT/'build/south-review')
ap.add_argument('--osm',type=Path,default=ROOT/'build/iksan-south.osm')
ap.add_argument('--west-base',type=Path,help='v23 yard-check.json for the west release')
args=ap.parse_args()
def load(p):return json.loads(p.read_text('utf8'))
def save(p,d):p.write_text(json.dumps(d,ensure_ascii=False,allow_nan=False,separators=(',',':')),encoding='utf8')
def xy(a):return list(zip(a[::2],a[1::2]))
def flat(a):return [round(v,2) for p in a for v in p]
def poly(b):return Polygon(xy(b[8][:b[13]*2])).buffer(0)
def p2(x,z):return [round(x,2),round(z,2)]
data=args.web/'data'
base=load(data/'district.json')
s=load(args.src/('west.json' if args.west_base else 'south.json'))
audit=load(args.src/'audit.json')
old=base['buildings']
retired=set()
if args.west_base:
    prior=load(args.west_base)
    old=prior['b']
    assert len(old)==s['base']==31236
    retired=set(prior['hidden'])
    from west_sites import apply_west_sites
    # Keep the primary landmarks at their published v24 IDs.
    split=s['countyStart']
    county,extra=s['buildings'][split:],audit['buildings'][split:]
    del s['buildings'][split:],audit['buildings'][split:]
    yards=apply_west_sites(s,audit)
    s['siteCount']=len(s['buildings'])-split
    for row in s['shops']:
        if row[0]>=split:row[0]+=s['siteCount']
    # Old Osan-myeon records also persist inside the two redeveloped parcels.
    s['retiredLocal'].extend(k for k,b in enumerate(county,len(s['buildings']))
                             if b[14].startswith('송학리 ') and any(y.contains(Point(*b[2:4])) for y in yards))
    s['shops']=[r for r in s['shops'] if r[0] not in s['retiredLocal']]
    s['buildings'].extend(county)
    audit['buildings'].extend(extra)
orig=sh.STRtree([poly(b) if i not in retired else Polygon() for i,b in enumerate(old)])
storelinks=load(data/'fronts.json')['shops']
core=[];replace={};hidden=[];mapping={};audit_map=[]
# Match by lot AND coverage of the old clipped piece. Keep bookmarks intact.
# A negative shop index encodes an existing ID as -(id+1).
for n,b in enumerate(s['buildings']):
    match=[]
    if 'existing_overlap' in audit['buildings'][n]['flags']:
        g=poly(b)
        for k in orig.query(g):
            h=orig.geometries[k]
            if b[14]==old[k][14] and h.area and g.intersection(h).area/h.area>.95:
                match.append(int(k))
    if match:
        match.sort()
        assert not any(str(k) in storelinks or k in replace for k in match)
        k=match[0]
        if old[k][1] and not b[1]:b[1]=old[k][1]
        replace[k]=b
        hidden.extend(match[1:])
        mapping[n]=-1-k
        audit_map.append([n,match])
    else:
        mapping[n]=len(core)
        core.append(b)
for r in s['shops']:r[0]=mapping[r[0]]
if args.west_base:
    hidden.extend(s['base']+mapping[i] for i in s.pop('retiredLocal'))
    s['sitesStart']=mapping[s['sitesStart']]
    s['countyStart']=s['sitesStart']+s['siteCount']
s.update(buildings=core,replace=replace,hidden=hidden)
for k,v in replace.items():old[k]=v
buildings=[b for k,b in enumerate(old) if k not in hidden and k not in retired]+[b for j,b in enumerate(core) if s.get('base',0)+j not in hidden]
shapes=sh.STRtree([poly(b) for b in buildings])
rng=random.Random(524)
links=[LineString(xy(r[2])) for r in s['roads']]
widths=[r['check_width_m'] for r in audit['roads']]
beds=sh.STRtree([l.buffer(w/2) for l,w in zip(links,widths)])
trees=[];routes=[];greens=[];points=[];bays=[];cars=[]
if args.west_base:
    # Limit the extra land cover to the new extent. Keep water separate.
    from shapely.geometry import box
    land=sh.union_all([box(s['west'],s['upper'],-4240,s['south']),
                       box(-4240,s['upper'],-base['w'],-620)])
    osm=ET.parse(args.osm)
    nodes={n.get('id'):((float(n.get('lon'))-base['lon'])*base['dx'],
                         (base['lat']-float(n.get('lat')))*base['dy']) for n in osm.findall('node')}
    s['waters']=[]
    for way in osm.findall('way'):
        tags={t.get('k'):t.get('v') for t in way.findall('tag')}
        if not ('leisure' in tags or tags.get('natural') in ['water','wood'] or tags.get('landuse') in ['forest','grass']):continue
        coords=[nodes[n.get('ref')] for n in way.findall('nd')]
        if len(coords)<4 or coords[0]!=coords[-1]:continue
        for g in sh.get_parts(Polygon(coords).buffer(0).intersection(land)):
            if g.geom_type!='Polygon' or g.area<9 or g.interiors:continue
            (s['waters'] if tags.get('natural')=='water' else greens).append(flat(g.exterior.coords))
    s['observedGreenCount']=len(greens)
    greens.extend(flat(p.exterior.coords) for p in yards)
slots=set()
def free(tree,p,r):return not len(tree.query(p,predicate='dwithin',distance=r))
def plant(x,z):
    key=(round(x/4),round(z/4))
    if key in slots:return
    p=Point(x,z);r=round(rng.uniform(1.48,2.47),2)
    if not free(shapes,p,r+.38) or not free(beds,p,.81):return
    slots.add(key);trees.append([*p2(x,z),r])
# Record conflicts. Do not shift the road or shrink any building.
risk=defaultdict(list)
for idx,(line,w,row) in enumerate(zip(links,widths,s['roads'])):
    k,name,coords,n,one,bridge=row
    trail=k in ['footway','path','pedestrian','cycleway','steps']
    if not trail and not bridge:
        for j in shapes.query(line,predicate='dwithin',distance=w/2):
            distance=line.distance(shapes.geometries[j])
            risk[int(j)].append([idx,round(distance,3),round(w/2-distance,3)])
    if k in ['primary','secondary','tertiary'] or (trail and line.length>95):
        for a in range(9,int(line.length)-6,17 if not trail else 14):
            p=line.interpolate(a);q=line.interpolate(a+.1)
            phi=math.atan2(q.y-p.y,q.x-p.x)
            for sign in (-1,1):
                r=sign*(w/2+1.76)
                plant(p.x-math.sin(phi)*r,p.y+math.cos(phi)*r)
    if bridge or k in ('track','steps','service') or line.length<65:continue
    pad=1.05 if trail else max(2.72,w*.26+1.45)
    nearby=[shapes.geometries[j].buffer(pad) for j in shapes.query(line,predicate='dwithin',distance=pad+.1)]
    clear=line.difference(sh.union_all(nearby)) if nearby else line
    for piece in sh.get_parts(clear):
        if piece.length<85 or piece.geom_type!='LineString':continue
        safe=substring(piece,3,piece.length-3)
        routes.append([name or ('산책로' if trail else '이면도로'),int(trail),w,one,flat(safe.coords)])
seen=[]
for node in ET.parse(args.osm).iter('node'):
    tags={v.get('k'):v.get('v')for v in node.findall('tag')}
    kind=tags.get('highway')
    if kind not in ('traffic_signals','crossing'):continue
    x=(float(node.get('lon'))-base['lon'])*base['dx'];z=(base['lat']-float(node.get('lat')))*base['dy']
    p=Point(x,z)
    options=[j for j in beds.query(p,predicate='intersects') if links[j].distance(p)<1]
    if not options or any(p.distance(q)<9 for q in seen):continue
    j=max(options,key=lambda j:widths[j]);l=links[j];a=l.project(p)
    u=l.interpolate(max(a-1,0));v=l.interpolate(a+1)
    points.append([kind,*p2(x,z),round(math.atan2(v.y-u.y,v.x-u.x),5),widths[j]])
    seen.append(p)
lots=defaultdict(list)
for b in core+list(replace.values()):
    if b[0]=='apartments' and '상가' not in b[1]:lots[b[14]].append(b)
occupied=[]
for lot,blocks in lots.items():
    garden=sh.union_all([poly(b).buffer(8,quad_segs=2) for b in blocks])
    for g in sh.get_parts(garden):greens.append(flat(g.exterior.coords))
    for b in blocks:
        x,z,w,angle=b[2],b[3],b[10],b[12]
        c,t=math.cos(angle),math.sin(angle)
        for sign in [-1,1]:
            v=sign*(b[11]/2+4.6)
            for u in range(-int(w/2),int(w/2),8):plant(x+c*u-t*v,z+t*u+c*v)
        for sign in [-1,1]:
            v=sign*(b[11]/2+10)
            row=[]
            for j in range(int(w/2.62)):
                u=(j+.5)*2.62-w*.5
                pt=Point(x+c*u-t*v,z+t*u+c*v)
                if abs(u)<3 or not free(shapes,pt,3.15) or not free(beds,pt,3.1):continue
                if any(abs(pt.x-a)<5 and abs(pt.y-d)<5 for a,d in occupied[-180:]):continue
                row.append([*p2(pt.x,pt.y),angle])
            if len(row)<4:continue
            bays.extend(row);occupied.extend(v[:2] for v in row)
            for a,d,theta in row:
                if rng.random()<.61:cars.append([a,d,round(theta+rng.choice([-1,1])*math.pi/2,5),rng.choice([0,1,5,7,8,11,13])])
            break
s.update(routes=routes,greens=greens,bays=bays,parking=cars,trees=trees,points=points)
numbered=defaultdict(list);review=[]
for j,b in enumerate(buildings):
    if b[0]!='apartments':continue
    match=re.search(r'([0-9]{1,4}|[가나다A-Z])동$|\s(\d{3})$',b[1])
    if not match or re.fullmatch(r'(주건축물|주)?제?\d+동',b[1]):
        review.append([b[14],b[1],b[2:4]])
    else:numbered[(b[14],match[1] or match[2])].append(b[2:4])
duplicates=[[k,v] for k,v in numbered.items() if len(v)>1]
assert not any(k[0]=='마동 137-1' for k,v in duplicates)
target=lambda b:b[14].startswith(('인화동','동산동','마동'))
stats=dict(merged=len(replace),aliases=hidden,new=len(core),new_apt=sum(b[0]=='apartments' for b in core),
           roads=len(links),routes=len(routes),trees=len(trees),parking=len(cars),bays=len(bays),points=len(points),
           road_candidates=len(risk),centrelines=sum(any(e[1]==0 for e in v) for v in risk.values()),
           south3_risk=sum(target(buildings[j]) for j in risk),south3_axes=sum(target(buildings[j]) and any(e[1]==0 for e in v)for j,v in risk.items()),
           duplicate_numbers=len(duplicates),unknown=len(review))
save(args.src/'scene-audit.json',dict(stats=stats,boundary=audit_map,review=review,duplicates=duplicates,
    road_checks=[[buildings[j][14],buildings[j][2:4],v]for j,v in risk.items()]))
if args.west_base:
    assert not any('<' in str(row) for row in s['shops']+s['buildings'])
    save(data/'west.json',s)
else:save(data/'south.json',s)
print(stats)
