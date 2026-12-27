"""Run with python3 -B tests/gyemun17.py after staging the Iksan map."""
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
sys.dont_write_bytecode=True
from sindong import lot,projected,simple
from screen import fn,P,C,area,number,paint,poly,pairs,bucket,touch,buffer,read,free

prepare=fn('GEOSPrepare',[P])
covers=fn('GEOSPreparedCovers',[P,P],C.c_byte)
unprepare=fn('GEOSPreparedGeom_destroy',[P],None)
expected={2735:20,2634:7,3228:6,3230:5,2700:5,3131:4,2672:4,3227:3,3229:1,3231:1,2834:1}

def index(shapes):
    bins={}
    for key,s in shapes.items():
        for cell in bucket(s):bins.setdefault(cell,set()).add(key)
    return lambda p:set().union(*(bins.get(cell,()) for cell in bucket(p)))

def check(data):
    walls={i:poly(pairs(a)) for i,a in data['walls']}
    nearby=index(walls)
    raw=poly(pairs(data['raw']))
    shed=walls[34196]
    assert abs(number(area,shed)-number(area,raw))<.001
    assert all(not touch(shed,walls[i])for i in nearby(shed)if i!=34196)
    oldwalls=walls|{34196:raw}
    clear={}
    roads={}
    for r in data['roads']:
        k=r['id']
        g,axis=paint(r)
        old,line=paint(dict(r,a=r['before'],w=r['priorWidth'],profile=None))
        assert simple(axis),('road crosses itself',k)
        for i in nearby(g):assert not touch(g,walls[i]),('lot overlap',k,i)
        count=sum(touch(old,shape) for shape in oldwalls.values())
        if count:clear[k]=count
        roads[k]=g
        for p in (axis,old,line):free(p)
    assert clear==expected,clear
    near=index(roads)
    prep={i:prepare(p)for i,p in roads.items()}
    def unblocked(key,ref,g):
        for i in near(g):
            if not touch(roads[i],g):continue
            # The two railway spans and the 2.9m height bar remain above
            # the original R2835 pavement. Check actual mesh elevations.
            if key in ('prop','signs') and i==2835:
                assert all(-3592<x< -3524 and h>2.86 for x,z,h in ref),ref
                continue
            raise AssertionError((key,i,ref))
    for key in ('prop','signs','trees','walkers','parked','bays'):
        for q in data[key]:
            if key in ('prop','signs'):g=projected([v[:2]for v in q])
            elif key in ('parked','bays'):g=lot(q,*((2.8,1.3) if key=='parked' else (1.335,2.52)))
            else:
                p=read(f'POINT({q[0]} {q[1]})')
                g=buffer(p,.3 if key=='walkers' else max(.25,q[2]*.2),32,1,1,5)
                free(p)
                if key=='walkers':assert all(not touch(g,walls[i])for i in nearby(g)),q
            unblocked(key,q,g)
            free(g)
    for x,z,a,v,r in data['vehicles']:
        car=lot([x,z,a],2.225,.915)
        assert covers(prep[r],car),('vehicle off road',v,r,x,z)
        assert all(not touch(car,walls[i]) for i in nearby(car)),('vehicle through wall',v,r,x,z)
        free(car)
    for p in prep.values():unprepare(p)
    for p in [raw,*walls.values(),*roads.values()]:free(p)
    print('Gyemun',sum(clear.values()),'pairs clear,',len(data['prop']),'object triangles inspected')

if __name__=='__main__':
    if len(sys.argv)>1:
        for src in sys.argv[1:]:check(json.loads(Path(src).read_text()))
    else:
        with TemporaryDirectory() as tmp:
            output=Path(tmp)/'geometry.json'
            base=None
            for mode in ('gpu','cpu','source'):
                subprocess.run(['node',Path(__file__).with_suffix('.cjs'),mode,output],check=True)
                result=json.loads(output.read_text())
                if mode=='source':
                    assert result['raw']==base['raw']
                    assert result['seed']==base['seed'],'unrelated procedural seeds changed'
                    break
                check(result)
                if base:
                    for key in ('walls','roads','vehicles','walkers','seed','grade','stationCount'):
                        assert result[key]==base[key],('CPU and GPU differ',key)
                base=result
