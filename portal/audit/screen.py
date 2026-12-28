"""Screen exported visible outlines against actual widths using libgeos_c.
python -B audit/screen.py iksan /tmp/iksan-map.json /tmp/iksan-contacts.csv /path/to/iksan-dongs.geojson
For Sokcho omit the last argument. Positive areas are 2-D candidates, not surveyed violations.
"""
import ctypes as C, ctypes.util, sys, json, csv, math
from collections import Counter,defaultdict
from pathlib import Path
g=C.CDLL(ctypes.util.find_library('geos_c'))
P,D,I=C.c_void_p,C.c_double,C.c_int
def fn(n,args,res=P):
    a=getattr(g,n)
    a.argtypes=args
    a.restype=res
    return a
fn('initGEOS',[P,P],None)(None,None)
wkt=fn('GEOSGeomFromWKT',[C.c_char_p])
def read(s):
    p=wkt(s.encode())
    if not p: raise ValueError(s[:200])
    return p
free=fn('GEOSGeom_destroy',[P],None)
valid=fn('GEOSisValid',[P],C.c_byte)
touch=fn('GEOSIntersects',[P,P],C.c_byte)
area=fn('GEOSArea',[P,P],I)
length=fn('GEOSLength',[P,P],I)
center=fn('GEOSGetCentroid',[P])
boundary=fn('GEOSBoundary',[P])
represent=fn('GEOSPointOnSurface',[P])
getx=fn('GEOSGeomGetX',[P,P],I)
gety=fn('GEOSGeomGetY',[P,P],I)
bounds=[fn('GEOSGeom_get'+k,[P,P],I) for k in ['XMin','YMin','XMax','YMax']]
inter=fn('GEOSIntersection',[P,P])
diff=fn('GEOSDifference',[P,P])
buffer=fn('GEOSBufferWithStyle',[P,D,I,I,I,D])
union=fn('GEOSUnion',[P,P])
cut=fn('GEOSClipByRect',[P,D,D,D,D])
typeid=fn('GEOSGeomTypeId',[P],I)
count=fn('GEOSGetNumGeometries',[P],I)
child=fn('GEOSGetGeometryN',[P,I])
outer=fn('GEOSGetExteriorRing',[P])
holes=fn('GEOSGetNumInteriorRings',[P],I)
inner=fn('GEOSGetInteriorRingN',[P,I])
cs=fn('GEOSGeom_getCoordSeq',[P])
csn=fn('GEOSCoordSeq_getSize',[P,P],I)
csx=fn('GEOSCoordSeq_getX',[P,I,P],I)
csy=fn('GEOSCoordSeq_getY',[P,I,P],I)
empty=fn('GEOSisEmpty',[P],C.c_byte)
def rings(p):
    if not p or empty(p):return []
    t=typeid(p)
    if t==3:return rings(outer(p))+[ring for j in range(holes(p)) for ring in rings(inner(p,j))]
    if t>3:return [ring for j in range(count(p)) for ring in rings(child(p,j))]
    if not t:return []
    seq=cs(p);n=I();v=D();a=[]
    csn(seq,C.byref(n))
    for j in range(n.value):
        for getter in [csx,csy]:
            assert getter(seq,j,C.byref(v))
            a.append(round(v.value,2))
    return [a]
def diagram(b,road,line):
    x,z,X,Z=[number(f,b) for f in bounds]
    pad=max(12,min(35,max(X-x,Z-z)*.43))
    layers=[rings(b)]
    for shape in [road,line]:
        if not shape:layers.append([]);continue
        clipped=cut(shape,x-pad,z-pad,X+pad,Z+pad)
        layers.append(rings(clipped))
        free(clipped)
    return layers
def number(f,p):
    a=D()
    if not p or not f(p,C.byref(a)): raise ValueError('GEOS result')
    return a.value
def xy(p):return number(getx,p),number(gety,p)
def pairs(a):
    return list(zip(a[::2],a[1::2]))
def coords(pts):return ','.join(f'{x} {y}' for x,y in pts)
def ring(pts):return '('+coords(pts+pts[:1])+')'
def poly(pts):
    p=read('POLYGON ('+ring(pts)+')')
    if not valid(p):
        q=buffer(p,0,8,1,1,5);free(p);p=q
    return p
def merge(parts):
    shape=parts[0]
    for p in parts[1:]:
        q=union(shape,p)
        assert q
        free(p);free(shape);shape=q
    return shape
def bucket(p):
    a,b,c,d=[math.floor(number(f,p)/45) for f in bounds]
    return ((x,y) for x in range(a,c+1) for y in range(b,d+1))
def paint(r):
    if r.get('profile'):
        a=r['profile'];pts=list(zip(a[::3],a[1::3],a[2::3]));parts=[];lines=[]
        for j,((x,y,w),(u,v,h)) in enumerate(zip(pts,pts[1:])):
            d=math.hypot(u-x,v-y)
            if d<.001 or min(w,h)<.02:continue
            dx,dy=(y-v)/(2*d),(u-x)/(2*d)
            parts.append(poly([(x-dx*w,y-dy*w),(u-dx*h,v-dy*h),(u+dx*h,v+dy*h),(x+dx*w,y+dy*w)]))
            lines.append('('+coords([(x,y),(u,v)])+')')
            for X,Y,W in ([(x,y,w)] if not j or pts[j-1][2]<.02 else [])+[(u,v,h)]:
                pt=read(f'POINT({X} {Y})')
                parts.append(buffer(pt,W/2,48,1,1,5));free(pt)
        if not parts:return None,None
        return merge(parts),read('MULTILINESTRING('+','.join(lines)+')')
    line=read('LINESTRING('+coords(pairs(r['a']))+')') if r.get('a') else None
    pavement=poly(pairs(r['poly'])) if r.get('poly') else buffer(line,r['w']/2,48,2 if r.get('flat') else 1,1,5)
    return pavement,line
def layer(r,group):
    if r['k'] in ['upper_deck','footbridge','underground','ramp_cut','under_rail'] or r.get('bridge'):return '입체·교량 확인'
    if r.get('trail'):return '보행로'
    if r['k'] in ('drive','parking_aisle') or group=='extras':return '내부통로'
    return '차도'
def run(city,src,target,*scope):
    ik=city=='iksan'
    data=json.loads(Path(src).read_text())
    lon,lat,sx,sz=data['frame']
    admin=[]
    if ik:
        for item in json.loads(Path(scope[0]).read_text())['features']:
            shp=item['geometry'];coords=shp['coordinates']
            polygons=coords if shp['type']=='MultiPolygon' else [coords]
            q=merge([read('POLYGON('+','.join(ring([((x-lon)*sx,(lat-y)*sz) for x,y in line]) for line in face)+')') for face in polygons])
            admin.append((item['properties']['adm_nm'].split()[-1],q))
        assert len(admin)==14
    skip=set(data['hidden']);grid=defaultdict(list);walls={};zones={};scoped=Counter()
    for i,b in enumerate(data['buildings']):
        if i in skip:continue
        p=poly(pairs(b[8][:b[13]*2]))
        if ik:
            c=center(p); inside=[n for n,g in admin if touch(g,c)==1];free(c)
            if len(inside)!=1:free(p);continue
            zones[i]=inside[0]
        else:
            district=(b[14] or '').split(' ')[0] if len(b)>14 else ''
            zones[i]=district if district.endswith('동') else ''
        scoped[zones[i]]+=1
        parts=[]
        if ik and i==2466:parts=data['linkPiers']
        elif ik and i==34908 and data.get('gateBases'):parts=data['gateBases']
        elif b[0]=='apartments' and len(b)>17 and b[17]:parts=[a[2] for a in b[17] if a[0]==0]
        if parts:free(p);p=merge([poly(pairs(a)) for a in parts])
        walls[i]=p
        for cell in bucket(p):grid[cell].append(i)
    protected=set(data['protectedIds'])|set(data['custom'])
    hits=[];held=set();dup=Counter();checks=0
    if ik:
        # Map and aerial review of the rear gate and garden. Keep the
        # historical lot in the audit and in the opt-in original view.
        b=data['buildings'][32103]
        if (b[2:4]!=[-4780.32,2623.38] or b[14]!='송학동 224-157' or
            b[16]!='2010-01-28' or 32103 in protected or 32103 not in walls):
            raise ValueError('Recheck the Songhak-dong garden footprint')
        held.add(32103)
        # The former single-storey survey polygon is now in the middle
        # of the open intersection at Seonhwa-ro 3-gil, see iksan10.md.
        b=data['buildings'][26535]
        if ([b[j] for j in (0,1,2,3,5,7,14,15,16)] !=
            ['yes','',-4077.22,1072.19,1,0,'모현동1가 544-5','','2010-01-28'] or
            26535 in protected or 26535 not in walls):
            raise ValueError('Recheck the Mohyeon-dong junction footprint')
        held.add(26535)
        # The 2010 outlines at Seonhwa, Baesan and Bukil overlap open road
        # or parking areas. Preserve every shape in the report and original view.
        for key, (x,z,address) in json.loads(Path(__file__).with_name('iksan12-lots.json').read_text()).items():
            i=int(key)
            b=data['buildings'][i]
            if (i not in walls or i in protected or
                [b[j] for j in (0,1,2,3,5,7,14,15,16)] !=
                ['yes','',x,z,1,0,address,'','2010-01-28']):
                raise ValueError('Recheck road or parking footprint B'+key)
            held.add(i)
        # Cross-checked against the current campus layout. Keep all the old
        # survey shapes in this report, including the former greenhouses.
        historic = json.loads(Path(__file__).with_name('iksan-koat.json').read_text())
        for key, signature in historic.items():
            i=int(key)
            b=data['buildings'][i]
            if (i not in walls or i in data['custom'] or
                [b[j] for j in [0,1,2,3,5,7,14,15,16]]!=signature):
                raise ValueError('Recheck KOAT source B'+key)
            held.add(i)
        # Aerial review and intersections with the NGII road axes agree.
        # Retain these registry lots in the report and in the original view.
        for key, sig in json.loads(Path(__file__).with_name('iksan14-yucheon.json').read_text()).items():
            i=int(key)
            if (i not in walls or i in data['custom'] or
                [data['buildings'][i][j] for j in (0,1,2,3,5,7,8,13,14,15,16)]!=sig):
                raise ValueError('Recheck Yucheon road survey B'+key)
            held.add(i)
        # Trees and the revised road corridor supersede the former 2010
        # outlines. Keep both in this audit and in the original-lot view.
        for key, sig in json.loads(Path(__file__).with_name('iksan17-hanaro.json').read_text()).items():
            i=int(key)
            if (i not in walls or i in protected or
                [data['buildings'][i][j] for j in (0,1,2,3,5,7,8,13,14,15,16)]!=sig):
                raise ValueError('Recheck Hanaro 3-gil survey B'+key)
            held.add(i)
        # The mapped road and parking by the railway cross three older
        # outlines. Retain their full contact areas in the original audit.
        if any(r['id']==2010 and r.get('profile') for r in data['roads']):
            for key,sig in json.loads(Path(__file__).with_name('iksan18-mohyeon.json').read_text()).items():
                i=int(key)
                if (i not in walls or i in protected or
                    [data['buildings'][i][j] for j in (0,1,2,3,5,7,8,13,14,15,16)]!=sig):
                    raise ValueError('Recheck Seonhwa 27-gil survey B'+key)
                held.add(i)
        # Check the exact registered outlines against the v19 survey.
        # Keep them in the full contact report and in the original-lot view.
        if any(r['id']==2295 and r.get('profile') for r in data['roads']):
            for key,sig in json.loads(Path(__file__).with_name('iksan19-mohyeon.json').read_text()).items():
                i=int(key)
                if (i not in walls or i in protected or
                    [data['buildings'][i][j] for j in (0,1,2,3,5,7,8,13,14,15,16)]!=sig):
                    raise ValueError('Recheck Mohyeon v19 survey B'+key)
                held.add(i)
        # Former registry lots in the present railway-side road and parking
        # corridor. They remain in the overlap report and original-lot view.
        for key, sig in json.loads(Path(__file__).with_name('iksan18-rail.json').read_text()).items():
            i=int(key)
            if (i not in walls or i in data['custom'] or
                [data['buildings'][i][j] for j in (0,1,2,3,5,7,8,13,14,15,16)]!=sig):
                raise ValueError('Recheck Iksan rail-side lot B'+key)
            held.add(i)
        # The 2010 outlines straddle today's track #350. Keep all three
        # in the overlap report and in original registry mode.
        if any(r['id']==1675 and r.get('profile') for r in data['roads']):
            for key,sig in json.loads(Path(__file__).with_name('iksan20-pyeonghwa.json').read_text()).items():
                i=int(key)
                if (i not in walls or i in protected or
                    [data['buildings'][i][j] for j in (0,1,2,3,5,7,8,13,14,15,16)]!=sig):
                    raise ValueError('Recheck Pyeonghwa road B'+key)
                held.add(i)
    # A002 survey intersections independently verified against World Imagery.
    # The same five original polygons are preserved for the review overlay.
    seonhwa28={}
    if ik and any(r['id']==2721 and len(r['a'])>200 for r in data['roads']):
        seonhwa28={
            31655:('R2721',-4619.65,1540.95,85.662,'모현동1가 762-3'),
            31657:('R2721',-4628.54,1556.92,100.,'모현동1가 762-4'),
            31662:('R2721',-4626.62,1540.15,90.765,'모현동1가 762-8'),
            32288:('R2745',-4748.70,1849.63,95.819,'송학동 283-15'),
            32291:('R2745',-4751.16,1842.42,60.195,'송학동 284-3'),
            # Existing v27 hold. The relocated road still bisects this footprint.
            31629:('R2745',-4726.79,1806.67,75.192,'모현동1가 758-41'),
        }
    for group in ['roads','extras','supplement']:
        for r in data[group]:
            road=('R' if isinstance(r['id'],int) else '')+str(r['id'])
            dup[road]+=1
            if dup[road]>1:road+='.'+str(dup[road])
            body,line=paint(r)
            if body is None:continue
            checks+=1
            for i in sorted({i for cell in bucket(body) for i in grid.get(cell,())}):
                b=data['buildings'][i];p=walls[i]
                if not touch(body,p):continue
                part=inter(body,p)
                size=number(area,part)
                if size<=1.e-8:free(part);continue
                marker=represent(part);x,z=xy(marker);free(marker);free(part)
                cross=0
                if line and touch(line,p):
                    l=inter(line,p);e=boundary(p);a=diff(l,e)
                    cross=number(length,a)
                    free(a);free(l);free(e)
                kind=layer(r,group)
                entry=[zones[i],f'B{i}',b[1],b[14] if len(b)>14 else '',b[0],road,r.get('name',''),kind,r['k'],r['w'],round(size,6),round(size*100/number(area,p),3),round(cross,4),round(lon+x/sx,7),round(lat-z/sz,7)]
                if (i not in protected and kind=='차도' and cross>.001 and
                        abs(size-number(area,p))<1e-6 and r.get('k') not in ('local_paint','service','track')):
                    held.add(i)
                if i in seonhwa28 and road==seonhwa28[i][0]:
                    _,x0,z0,ratio,address=seonhwa28[i]
                    if (kind!='차도' or cross<.001 or i in data['custom'] or
                        b[0]!='yes' or b[1] or b[2:4]!=[x0,z0] or b[14]!=address or
                        abs(entry[11]-ratio)>.01 or (i in protected)!=(i in (31662,32291))):
                        raise ValueError('Recheck Seonhwa-ro footprint '+str(i))
                    held.add(i)
                # Two existing holds on Nonsan-gil no longer intersect the
                # centre line after the v26 shift. Most of each footprint
                # still occupies a traffic lane. Retain both in the review
                # view and require a new review if either polygon changes.
                if not ik and road=='R782' and i in (14467,14470):
                    x0,z0,part26={14467:(-177.63,975.55,83.059),
                                  14470:(-175.33,920,98.294)}[i]
                    if (i in protected or kind!='차도' or b[14]!='조양동 732-7' or
                        b[2:4]!=[x0,z0] or b[0]!='yes' or b[1] or b[5]!=1 or
                        abs(entry[11]-part26)>.01 or cross>.001):
                        raise ValueError('Recheck Nonsan-gil footprint '+str(i))
                    held.add(i)
                # R2368. Adjacent B16399/16408/16412/16417 are original
                # holds. Check road coverage, imagery notes and parcel.
                if not ik and road=='R2368' and i==16463:
                    if (i in protected or kind!='차도' or b[14]!='청호동 1207' or
                        b[2:4]!=[917.73,-401.98] or b[0]!='yes' or b[1] or b[5]!=1 or
                        abs(entry[11]-91.607)>.01 or abs(cross-3.9868)>.01):
                        raise ValueError('Recheck Cheongho-ro B16463')
                    held.add(i)
                hits.append(entry+[diagram(p,body,line)])
            free(body)
            if line:free(line)
    for p in walls.values():free(p)
    hits.sort(key=lambda r:(r[7]!='차도',not r[12],-r[10],r[1]))
    plots=[a.pop() for a in hits]
    for row in hits:row.append('표시 보류' if int(row[1][1:]) in held else '확인 필요')
    with open(target,'w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow('동,건물ID,이름,지번,건물유형,도로ID,도로명,분류,선형유형,기본폭m,겹침㎡,건물대비%,중심선관통m,경도,위도,처리'.split(','))
        for line in hits:w.writerow(["'"+s if isinstance(s,str) and s.startswith(('=','+','-','@')) else s for s in line])
    stats={'city':city,'buildings':len(walls),'surfaces':checks,'pairs':len(hits),'types':dict(Counter(a[7] for a in hits)),'through':dict(Counter(a[7] for a in hits if a[12]>0)),'apartment_road':sum(a[4]=='apartments' and a[7]=='차도' for a in hits)}
    stats['scoped']=dict(scoped)
    stats['held']=sorted(held)
    stats['reviewedPairs']=sum(r[-1]=='표시 보류' for r in hits)
    print(json.dumps(stats,ensure_ascii=False))
    assert all(b and r for b,r,l in plots)
    Path(target).with_suffix('.json').write_text(json.dumps({**stats,'rows':hits,'plots':plots},ensure_ascii=False,separators=(',',':')))
    # Source geometry stays in the repository. A guard on the exact model
    # centroid prevents applying an old index after a registry re-ordering.
    limits=[[i,*data['buildings'][i][2:4]] for i in sorted(held)]
    Path(target).with_suffix('.holds').write_text(json.dumps(limits,separators=(',',':')))
if __name__=='__main__':run(*sys.argv[1:])
