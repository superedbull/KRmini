"""Run with python3 -B tests/namjung20.py after staging the Iksan map."""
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
expected={2545:9,2547:6,2548:6,1694:17,2505:2,1533:4,1637:6,1515:4,2569:2,1431:6,1520:9,1634:6,1729:3,1391:8,1418:1,1987:1,1421:4,2266:6,2003:3}

def index(shapes):
    bins={}
    for key,s in shapes.items():
        for cell in bucket(s):bins.setdefault(cell,set()).add(key)
    return lambda p:set().union(*(bins.get(cell,()) for cell in bucket(p)))

def check(data):
    walls={i:poly(pairs(a)) for i,a in data['walls']}
    nearby=index(walls)
    clear={}
    roads={}
    for r in data['roads']:
        k=r['id']
        g,axis=paint(r)
        old,line=paint(dict(r,a=r['before'],w=r['priorWidth'],profile=None))
        assert simple(axis),('road crosses itself',k)
        retained={i for i in nearby(g) if touch(g,walls[i])}
        if k==1520:
            assert retained=={24361,24366,24368,24369,24370,24376},retained
            assert r['before'][-4:]==r['a'][-4:]
            assert r['profile'][-1]==r['profile'][-4]==r['priorWidth']
        else:assert not retained,('lot overlap',k,retained)
        count=sum(touch(old,shape) for shape in walls.values())-len(retained)
        if count:clear[k]=count
        roads[k]=g
        for p in (axis,old,line):free(p)
    assert clear==expected,clear
    # Crossings include all centreline intersections, including side streets
    # joining a longer segment between two control points.
    source={r['id']:r['before'] for r in data['roads']}
    target={r['id']:r['a'] for r in data['roads']}
    def crosses(a,b):
        x=read('LINESTRING('+','.join(f'{i} {j}'for i,j in pairs(a))+')')
        y=read('LINESTRING('+','.join(f'{i} {j}'for i,j in pairs(b))+')')
        result=touch(x,y)
        free(x);free(y)
        return result
    for k,j,a in data['contacts']:
        assert crosses(source[k],source.get(j,a))==crosses(target[k],a),('changed junction',k,j)
    near=index(roads)
    prep={i:prepare(p)for i,p in roads.items()}
    def unblocked(key,ref,g):
        for i in near(g):
            if not touch(roads[i],g):continue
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
    for visitor in (6946,5041,5480,6974,5650,4400):
        assert sum(q[2]==visitor for q in data['walkers'])==241,'missing shop walk'
    for x,z,a,v,r in data['vehicles']:
        car=lot([x,z,a],2.225,.915)
        assert covers(prep[r],car),('vehicle off road',v,r,x,z)
        assert all(not touch(car,walls[i]) for i in nearby(car)),('vehicle through wall',v,r,x,z)
        free(car)
    for p in prep.values():unprepare(p)
    for p in [*walls.values(),*roads.values()]:free(p)
    print('Namjung 20',sum(clear.values()),'pairs clear,',len(data['prop']),'object triangles inspected')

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
                    assert result['walls']==base['walls']
                    assert result['seed']==base['seed'],'unrelated procedural seeds changed'
                    break
                check(result)
                if base:
                    for key in ('walls','roads','vehicles','walkers','seed','grade','stationCount'):
                        assert result[key]==base[key],('CPU and GPU differ',key)
                base=result
