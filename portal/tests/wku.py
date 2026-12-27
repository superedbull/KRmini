"""Check the generated WKU Museum triangle soup against painted road surfaces.

Run python3 -B tests/wku.py [mesh.json]. Without a file, run wku.cjs first.
No screenshot, browser, network, or stored reference render is required.
"""
import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit'))
from screen import (C,D,I,P,fn,read,free,paint,valid,coords,poly,pairs,ring,
                    number,area,length,touch,buffer,inter,diff,merge)

geodist=fn('GEOSDistance',[P,P,P],I)
hull=fn('GEOSConvexHull',[P])

def distance(a,b):
    d=D()
    assert geodist(a,b,C.byref(d))
    return d.value

def size(a):
    return number(area,a)

def footprint(b):
    p=pairs(b[8])
    assert len(p)==b[13] and len(b[9])%3==0
    boundary=read('POLYGON ('+ring(p)+')')
    assert valid(boundary)
    facets=[poly([p[j] for j in b[9][i:i+3]]) for i in range(0,len(b[9]),3)]
    assert abs(sum(map(size,facets))-size(boundary))<1e-6
    fill=merge(facets)
    assert size(diff(boundary,fill))<1e-6 and size(diff(fill,boundary))<1e-6
    free(fill)
    return boundary

def project(triangle):
    # Keep projected lines too. Vertical facade triangles have zero XZ area.
    projected=read('LINESTRING('+coords([(x,z)for x,y,z in triangle])+')')
    shape=hull(projected)
    free(projected)
    return shape

def check(data):
    old=footprint(data['raw'])
    body=footprint(data['body'])
    portico=diff(old,body)
    assert valid(portico) and size(portico)>0 and size(diff(body,old))<1e-7
    roads={r['id']:paint(r) for r in data['roads']}
    grades={r['id']:max(r['grade']) for r in data['roads'] if r.get('grade')}
    assert set(grades)=={1852,2046,2047}
    assert all(not touch(body,surface) for surface,line in roads.values())
    vertices=data['columns']
    assert len(vertices)==4
    # Detect actual support faces close to each nominal axis. A separated
    # shaft, a missing plinth or a blocked drive must all fail independently.
    posts=[[] for _ in vertices]
    clearance={k:math.inf for k in grades}
    covered={k:[] for k in grades}
    for triangle in data['mesh']:
        lo,hi=min(t[1] for t in triangle),max(t[1] for t in triangle)
        face=project(triangle)
        for key,(surface,line) in roads.items():
            if not touch(face,surface):continue
            assert key in grades,('unexpected overhang',key,triangle)
            # The tallest modeled vehicle body is just under 3 m.
            assert lo-grades[key]>3,('blocked passage',key,triangle)
            clearance[key]=min(clearance[key],lo-grades[key])
            if size(face)>0:
                covered[key].append(inter(face,surface))
        for i,(x,z,y) in enumerate(vertices):
            r=max(math.hypot(X-x,Z-z) for X,_,Z in triangle)
            if r<1.5 and hi>lo:
                posts[i].append((lo,hi,r))
        free(face)
    for key,facets in covered.items():
        road,axis=roads[key]
        crossing=inter(portico,axis)
        assert number(length,crossing)>0 and facets,('missing canopy',key)
        roof=merge(facets)
        # The mesh is float32. Its boundary can miss the double-precision
        # survey edge by fractions of a millimetre.
        assert size(diff(inter(portico,road),buffer(roof,.002,8,1,1,5)))<1e-6
        print('R%d under roof %.2f m, sampled headroom at least %.2f m' %
              (key,number(length,crossing),clearance[key]))
    underside=clearance[1852]+grades[1852]
    piers=[]
    for i,((x,z,ground),faces) in enumerate(zip(vertices,posts)):
        assert faces,('missing column',i)
        top=ground
        for lo,hi,r in sorted(faces):
            assert lo<=top+.001,('floating shaft',i,top,lo)
            top=max(top,hi)
        assert top>=underside-.001,('does not reach roof',i)
        radius=max(r for lo,hi,r in faces)
        # Circumscribe the actual shaft, including its widest base or capital.
        disc=buffer(read('POINT(%s %s)'%(x,z)),radius/math.cos(math.pi/128),32,1,1,5)
        assert size(diff(disc,portico))<1e-7
        assert not any(touch(disc,p) for p in piers)
        assert not any(touch(disc,road) for road,line in roads.values())
        piers.append(disc)
    for key in [1852,2046,2047,2041]:
        road=roads[key][0]
        print('R%d clear of wall %.3f m, nearest column %.3f m' %
              (key,distance(body,road),min(distance(p,road)for p in piers)))

if __name__=='__main__':
    if len(sys.argv)>1:
        check(json.loads(Path(sys.argv[1]).read_text()))
    else:
        with tempfile.TemporaryDirectory() as tmp:
            output=Path(tmp)/'museum.json'
            subprocess.run(['node',Path(__file__).with_suffix('.cjs'),output],check=True)
            check(json.loads(output.read_text()))
