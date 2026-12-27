"""Test campus additions against the same GEOS surfaces as audit/screen.py.
Run from portal: python3 -B tests/koat.py scene.json
Positive-area contact against a road or a visible source wall fails. Contacts
among new wings are reported separately so deliberate joints can be checked.
"""
import sys, json, math
from pathlib import Path
sys.dont_write_bytecode=True
sys.path[:0]=[str(Path.cwd()/'audit'),str(Path.cwd())]
from detail.koat_campus import footprints
from screen import read,pairs,ring,poly,merge,paint,number,bounds,touch,inter,area,valid,free,represent,xy,fn,P,I,D,C

distance=fn('GEOSDistance',[P,P,P],I)
def distance_m(a,b):
    x=D()
    if not distance(a,b,C.byref(x)):raise ValueError('GEOSDistance')
    return x.value

def bbox(g):
    return tuple(number(f,g) for f in bounds)

def near(a,b,pad=0):
    return a[0]<=b[2]+pad and a[2]>=b[0]-pad and a[1]<=b[3]+pad and a[3]>=b[1]-pad

def check(scene,new,holds):
    skips=set(scene['hidden'])
    for i,x,z in holds:
        if scene['buildings'][i][2:4]!=[x,z]:raise ValueError(f'stale hold B{i}')
        skips.add(i)
    if not new:raise ValueError('No new footprints')
    shapes={};bb={}
    for key,a in new.items():
        if len(a)<6 or len(a)%2 or not all(math.isfinite(i) for i in a):raise ValueError(f'invalid footprint {key}')
        shp=read('POLYGON ('+ring(pairs(a))+')')
        if not valid(shp) or number(area,shp)<1e-8:raise ValueError(f'invalid ring {key}')
        shapes[key]=shp
        bb[key]=bbox(shp)
    seen={'roads':0,'walls':0,'wings':0}
    nearstats={'roads':(float('inf'),''),'walls':(float('inf'),'')}
    def compare(first,second,body,kind):
        firstpoly=shapes[first]
        bound=bbox(body)
        if not near(bb[first],bound,30):return
        if not touch(firstpoly,body):
            if kind in nearstats:
                nearstats[kind]=min(nearstats[kind],(distance_m(firstpoly,body),f'{first}/{second}'))
            return
        overlap=inter(firstpoly,body)
        sqm=number(area,overlap)
        if sqm>(1e-4 if kind=='wings' else 1e-8):
            mark=represent(overlap);x,z=xy(mark);free(mark)
            if kind=='wings' and {first,second} in ({'lobby','north'},{'lobby','south'}):
                free(overlap)
                return
            print(f'{kind}: {first} / {second}: {sqm:.5f} m2 near ({x:.2f},{z:.2f})')
            seen[kind]+=1
        if kind in nearstats:nearstats[kind]=min(nearstats[kind],(0.,f'{first}/{second}'))
        free(overlap)
    newlist=list(shapes)
    for i,first in enumerate(newlist):
        for second in newlist[:i]:
            compare(first,second,shapes[second],'wings')
    x=min(a[0] for a in bb.values());z=min(a[1] for a in bb.values());u=max(a[2] for a in bb.values());v=max(a[3] for a in bb.values())
    site=(x,z,u,v)
    nroads=nwalls=0
    for group in ('roads','extras','supplement'):
        for road in scene[group]:
            # Conservative envelope including the full radius of any end
            # cap or variable-width profile. Distant polygons need no GEOS buffer.
            if road.get('profile'):
                raw=road['profile'];xs,zs,widths=raw[::3],raw[1::3],raw[2::3]
                if not any(min(a,b)>=.02 and math.hypot(x-X,z-Z)>=.001 for a,b,x,X,z,Z in zip(widths,widths[1:],xs,xs[1:],zs,zs[1:])):continue
                radius=max(widths)/2
            else:
                raw=road.get('poly') or road['a']
                xs,zs=raw[::2],raw[1::2]
                radius=0 if road.get('poly') else road['w']/2
            nroads+=1
            if not near(site,(min(xs),min(zs),max(xs),max(zs)),30+radius):continue
            body,line=paint(road)
            if not body:continue
            if near(site,bbox(body),30):
                id=road['id'];rid='R'+str(id) if isinstance(id,int) else str(id)
                for first in shapes: compare(first,rid,body,'roads')
            if line:free(line)
            free(body)
    for i,b in enumerate(scene['buildings']):
        if i in skips: continue
        nwalls+=1
        if i==2466 and scene.get('linkPiers'):parts=scene['linkPiers']
        elif b[0]=='apartments' and len(b)>17 and b[17]:parts=[a[2] for a in b[17] if a[0]==0] or [b[8][:2*b[13]]]
        else:parts=[b[8][:2*b[13]]]
        if not any(near(site,(min(a[::2]),min(a[1::2]),max(a[::2]),max(a[1::2])),30)for a in parts):continue
        wall=merge([poly(pairs(a)) for a in parts])
        for first in shapes:compare(first,'B'+str(i),wall,'walls')
        free(wall)
    for shp in shapes.values():free(shp)
    print('campus:',len(newlist),'polygons;',nroads,'surfaces;',nwalls,'visible walls; overlap counts',seen)
    for kind,(gap,pair) in nearstats.items():
        print('nearest',kind,pair,f'{gap:.3f} m' if math.isfinite(gap) else '>30 m')
    return int(any(seen.values()))

if __name__=='__main__':sys.exit(check(json.loads(Path(sys.argv[1]).read_text()),footprints(),json.loads(Path('audit/iksan.holds').read_text())))
