"""Run python3 -B tests/hakgon15.py after staging the Iksan map."""
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
sys.dont_write_bytecode=True
from sindong import lot,projected,simple,C,D,distance
from screen import area,number,paint,poly,pairs,bucket,inter,touch,buffer,read,free


targets={1658: [27694, 27695, 27706, 27708, 27715, 27716, 27717, 27719, 27724], 1648: [27726, 27727, 27728, 27729, 27730, 27731], 1935: [27485, 27690], 1592: [27482], 1938: [27631, 27696, 27738, 27739, 27740]}
def check(data):
    walls={i:poly(pairs(a)) for i,a in data['walls']}
    cells={}
    for i,shape in walls.items():
        for key in bucket(shape):cells.setdefault(key,set()).add(i)
    streets={}
    resolved=0
    for r in data['roads']:
        key=r['id']
        current,center=paint(r)
        assert simple(center)
        streets[key]=current
        old,prior=paint(dict(r,a=r['before'],w=r['priorWidth'],profile=None))
        cleared=[]
        for i,shape in walls.items():
            assert not touch(current,shape),('lot in edited section',key,i)
            if touch(old,shape):cleared.append(i)
        assert sorted(cleared)==targets[key],(key,cleared)
        resolved+=len(cleared)
        for item in (center,old,prior):free(item)
    assert resolved
    minimum=float('inf')
    def check_object(kind,index,shape):
        nonlocal minimum
        for key,road in streets.items():
            d=D()
            assert distance(road,shape,C.byref(d))
            assert d.value>0,('street contact',kind,index,key)
            minimum=min(minimum,d.value)
        free(shape)
    for kind in ('signs','prop'):
        for i,tri in enumerate(data[kind]):check_object(kind,i,projected(tri))
    for kind,w,d in [('parked',2.8,1.3),('bays',1.335,2.52)]:
        for i,p in enumerate(data[kind]):check_object(kind,i,lot(p,w,d))

    # The tree-lined footpath sits below the mature crowns. Test the trunk
    # reserve and the actual emitted prop faces independently.
    for i,(x,z,r,*_) in enumerate(data['trees']):
        center=read(f'POINT({x} {z})')
        check_object('trunk',i,buffer(center,max(.25,.18*r),32,1,1,5))
        free(center)
    cars=[]
    for n,p in enumerate(data['parallel']):
        car=lot(p,2.23,1.01)
        assert not any(touch(car,x) for x in [*walls.values(),*cars])
        own=1658 if n<4 else 1938
        assert all(not touch(car,x) for i,x in streets.items() if i!=own)
        footprint=inter(car,streets[own])
        assert number(area,footprint)>9.
        free(footprint)
        cars.append(car)
    for x,z,a,i,walk in data['vehicles']:
        if walk:
            point=read(f'POINT({x} {z})')
            car=buffer(point,.3,32,1,1,5)
            free(point)
        else:car=lot([x,z,a],2.225,.915)
        assert not any(touch(car,q) for q in cars)
        if walk:assert not any(touch(car,q) for q in streets.values())
        for key in bucket(car):
            for j in cells.get(key,()):
                assert not touch(car,walls[j]),('traffic and building',i,j,x,z)
        free(car)
    for shape in [*walls.values(),*streets.values(),*cars]:free(shape)
    print('Hakgon:',resolved,'pairs cleared,',len(data['prop']),'prop triangles, nearest object',f'{minimum:.3f} m')

if __name__=='__main__':
    if len(sys.argv)>1:
        for src in sys.argv[1:]:check(json.loads(Path(src).read_text()))
    else:
        with TemporaryDirectory() as tmp:
            output=Path(tmp)/'geometry.json'
            probe=Path(__file__).with_suffix('.cjs')
            first=None
            for mode in ['gpu','cpu']:
                subprocess.run(['node',probe,mode,output],check=True)
                data=json.loads(output.read_text())
                check(data)
                if first is not None:
                    for field in ('roads','vehicles','walls','parallel'):
                        assert data[field]==first[field],('different backend',field)
                first=data
