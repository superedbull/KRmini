"""Run python3 -B tests/muwang4.py after staging the Iksan map."""
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
sys.dont_write_bytecode=True
from sindong import lot,projected,simple,C,D,distance
from screen import area,number,paint,poly,pairs,bucket,inter,touch,buffer,read,free

# Compare against the previous surfaces. R1396 also clears its western
# section in release 19. Old contacts elsewhere must not change in area.
targets={
    1388:[28549,28550,28551,28552,28553,28554,28576,28800,28801,29380,29381,29382,29383,29409],
    1390:[28449,28451,29446,29450,29463,29570,29573,29576,29577,29666,29668,29697,29698,
          29708,29709,29883,29884,29889,29890,29896,29898,29899],
    1389:[28552],1396:[28451,28532,28533,28810,28811,28898,29610,29611,29619,29661,29662,29674],
    1869:[29566,29568,29570,29590,29596,29598,29601,29604,29605],
}

def overlap(first,second):
    part=inter(first,second)
    value=number(area,part)
    free(part)
    return value

def check(data):
    walls={i:poly(pairs(a)) for i,a in data['walls']}
    cells={}
    for i,shape in walls.items():
        for key in bucket(shape):cells.setdefault(key,set()).add(i)
    streets={}
    retained=0
    for r in data['roads']:
        key=r['id']
        current,center=paint(r)
        assert simple(center)
        streets[key]=current
        old,prior=paint(dict(r,a=r['before']))
        full,axis=paint(dict(r,a=r['full']))
        assert simple(axis)
        cleared=[]
        for i,shape in walls.items():
            assert not touch(current,shape),('lot in edited section',key,i)
            if touch(full,shape):
                assert touch(old,shape) and key in (1389,1396),('new contact',key,i)
                assert abs(overlap(full,shape)-overlap(old,shape))<1e-6,(key,i)
                retained+=1
            elif touch(old,shape):
                cleared.append(i)
        assert sorted(cleared)==targets.get(key,[]),(key,cleared)
        for item in (center,old,prior,full,axis):free(item)
    assert set(streets)==set(targets)|{1399,1878,2288}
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
    for i,(x,z,r,*_) in enumerate(data['trees']):
        center=read(f'POINT({x} {z})')
        check_object('crown',i,buffer(center,2*r,48,1,1,5))
        free(center)
    for x,z,a,i in data['vehicles']:
        car=lot([x,z,a],2.225,.915)
        for key in bucket(car):
            for j in cells.get(key,()):
                assert not touch(car,walls[j]),('vehicle and building',i,j,x,z)
        free(car)
    for shape in [*walls.values(),*streets.values()]:free(shape)
    print('Muwang-ro 4-gil:',sum(map(len,targets.values())),'pairs cleared,',retained,
          'unaffected pairs,',len(data['prop']),'prop triangles, nearest object',f'{minimum:.3f} m')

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
                    for field in ('roads','vehicles','walls'):
                        assert data[field]==first[field],('different backend',field)
                first=data
