"""python3 -B tests/sindong.py runs the generated map in both mesh configurations."""
import json
import math
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit'))
from screen import C,D,I,P,fn,paint,poly,pairs,read,coords,free,touch,area,buffer,inter,diff,number,valid,ring

hull=fn('GEOSConvexHull',[P])
distance=fn('GEOSDistance',[P,P,P],I)
simple=fn('GEOSisSimple',[P],C.c_byte)

def projected(tri):
    # Vertical triangles may project to lines, which must still stay clear.
    raw=read('LINESTRING('+coords(tri)+')')
    shape=hull(raw)
    free(raw)
    return shape

def lot(p,w,d):
    x,z,a=p[:3]
    c,s=math.cos(a),math.sin(a)
    return poly([(x+u*c-v*s,z+u*s+v*c) for u,v in ((-w,-d),(w,-d),(w,d),(-w,d))])

def check_ground(data):
    nearby={r['id']:paint(r) for r in data['nearby']}
    walls={i:poly(pairs(a)) for i,a in data['walls']}
    land=data['ground']
    def outline(a):
        q=read('POLYGON ('+ring(pairs(a))+')')
        assert valid(q) and number(area,q)>0
        assert all(not touch(q,w) for w in walls.values()),'paint over building'
        return q
    def gap(shape):
        nearest=math.inf
        for r,(body,_) in nearby.items():
            result=D()
            assert distance(shape,body,C.byref(result))
            assert result.value>0,('overlap R'+str(r))
            nearest=min(nearest,result.value)
        return nearest
    def overlap(a,b,operation):
        part=operation(a,b)
        size=number(area,part)
        free(part)
        return size
    paved=outline(land['paved'])
    yard=outline(land['yard'])
    parks=[outline(a)for a in land['park']]
    for patch in [yard,*parks]:gap(patch)
    # The dark parking surface continues under the road. Stall markings must
    # remain entirely on it, clear of traffic including the painted line width.
    slots=[]
    nearest_slot=nearest_tree=math.inf
    for x,z,w,h in land['stalls']:
        shape=lot([x+w/2,z+h/2,0],w/2,h/2)
        assert overlap(shape,paved,diff)<1e-7
        assert all(overlap(shape,q,inter)<1e-7 for q in slots)
        nearest_slot=min(nearest_slot,gap(shape))
        slots.append(shape)
    assert slots and nearest_slot>.12
    for x,z,r in land['trees']:
        center=read('POINT(%s %s)'%(x,z))
        crown=buffer(center,2*r,24,1,1,5)
        assert any(overlap(crown,p,diff)<1e-7 for p in parks),'tree outside park'
        nearest_tree=min(nearest_tree,gap(crown))
        free(crown)
        free(center)
    assert math.isfinite(nearest_tree)
    print('Sindong ground:',len(slots),'stalls,',len(land['trees']),'trees, minimum road gaps',
          f'{nearest_slot:.3f} m / {nearest_tree:.3f} m')
    for q in [*slots,paved,yard,*parks,*walls.values()]:free(q)
    for surface,axis in nearby.values():free(surface);free(axis)

def check(data):
    check_ground(data)
    roads={r['id']:paint(r) for r in data['roads']}
    for key,(road,axis) in roads.items():
        assert simple(axis),('self-crossing',key)
    assert not touch(roads[1875][0],roads[1864][0]),'road across church'
    closest={}
    def compare(kind,index,shape):
        for key,(road,axis) in roads.items():
            gap=D()
            if not distance(road,shape,C.byref(gap)):
                raise ValueError((kind,index,key))
            assert gap.value>0,('road contact',kind,index,key)
            if kind not in closest or closest[kind][0]>gap.value:
                closest[kind]=(gap.value,index,key)
        free(shape)
    for i,a in data['walls']:compare('wall',i,poly(pairs(a)))
    for i,t in enumerate(data['prop']):compare('prop',i,projected(t))
    for i,p in enumerate(data['parked']):compare('parked',i,lot(p,2.8,1.3))
    for i,p in enumerate(data['bays']):compare('bay',i,lot(p,1.335,2.52))
    for surface,axis in roads.values():
        free(surface)
        free(axis)
    print('Checked',len(roads),'paths,',len(data['walls']),'walls,',len(data['prop']),'prop triangles')
    for kind,(gap,i,r) in closest.items():
        print('Nearest',kind,i,'to R'+str(r),f'{gap:.3f} m')

if __name__=='__main__':
    if len(sys.argv)>1:
        check(json.loads(Path(sys.argv[1]).read_text()))
    else:
        with TemporaryDirectory() as tmp:
            probe=Path(__file__).with_suffix('.cjs')
            subprocess.run(['node',probe,'source'],check=True)
            reference=None
            for mode in ['gpu','cpu']:
                output=Path(tmp)/'geometry.json'
                subprocess.run(['node',probe,mode,output],check=True)
                data=json.loads(output.read_text())
                check(data)
                if reference is not None:assert data['ground']==reference,'backend placement mismatch'
                reference=data['ground']
