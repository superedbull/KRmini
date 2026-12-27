"""Run python3 -B tests/songman16.py after staging the Iksan map."""
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
sys.dont_write_bytecode=True
from sindong import lot,projected,simple,C,D,distance
from screen import area,number,paint,poly,pairs,bucket,inter,touch,buffer,read,free,diff


targets={1947: [27840, 27841, 27851, 27856], 1948: [27868, 27869, 27871], 1953: [27868], 2056: [27831, 27837, 27840], 1949: [27849, 27851, 27866, 27867, 27868], 1952: [27850, 27851], 1586: [27832, 27834], 1649: [27417, 27422, 27430, 27431, 27435], 1937: [27378, 27400, 27878], 1496: [], 1920: [], 1924: [], 9001: []}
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
        old,prior=paint(dict(r,a=r['before'],w=r['priorWidth'],profile=None)) if 'before' in r else (None,None)
        if key==1586:
            # The unchanged northern end cap abuts the Jungang underpass.
            # Any contact there must already exist in the source geometry.
            assert r['a'][-8:]==r['before'][-8:] and r['profile'][-1]==r['priorWidth']
            previous=buffer(old,.001,16,1,1,5)
            added=diff(current,previous)
            free(previous)
        cleared=[]
        for i,shape in walls.items():
            assert not touch(current,shape),('lot in edited section',key,i)
            if old and touch(old,shape):cleared.append(i)
        assert sorted(cleared)==targets[key],(key,cleared)
        resolved+=len(cleared)
        for item in (center,old,prior):
            if item:free(item)
    assert resolved
    minimum=float('inf')
    def check_object(kind,index,shape):
        nonlocal minimum
        for key,road in streets.items():
            d=D()
            assert distance(road,shape,C.byref(d))
            if d.value==0 and key==1586 and kind=='prop':
                assert all(-4090<x< -4067 and 2247<z<2275 for x,z in data[kind][index])
                assert not touch(added,shape)
                continue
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
        own=1586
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
    for shape in [added,*walls.values(),*streets.values(),*cars]:free(shape)
    print('Songman:',resolved,'pairs cleared,',len(data['prop']),'prop triangles, nearest object',f'{minimum:.3f} m')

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
