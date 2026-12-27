"""python3 -B tests/rail18.py: source registry, GPU and software projections."""
import json, hashlib
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from sindong import C, D, distance, simple, projected, lot
from screen import paint, poly, pairs, read, coords, area, inter, length, touch, valid, number, free

plan=json.loads((Path(__file__).resolve().parents[1]/'detail/rail18.json').read_text())
fixed=set(map(int,plan['lots']))
held=set(map(int,plan['hold']))
uncertain={12495,12496,13721,13756,13758,13759,13760}
resolved={12376,12388,12421,12422,12434,12444,12469,12484,12486}
def line(a):return read('LINESTRING('+coords(a)+')')
def gap(a,b):
    d=D()
    assert distance(a,b,C.byref(d))
    return d.value
def overlap(a,b,metric=area):
    p=inter(a,b)
    n=number(metric,p)
    free(p)
    return n

def inspect(g,raw):
    road,axis=paint(g['r'])
    assert simple(axis) and valid(road)
    walls={i:poly(pairs(a))for i,a in g['walls']}
    areas={i:number(area,walls[i])for i in fixed}
    hits={i:(overlap(p,road),overlap(p,axis,length))for i,p in walls.items()if touch(p,road)}
    assert set(hits)==(uncertain|held|(resolved if raw else set())),hits
    assert sum(v>.001 for _,v in hits.values())==(10 if raw else 5)
    print('R2273 registry pavement/axis',len(hits),sum(v>.001 for _,v in hits.values()))
    if not raw:
        assert held=={12524,13768}
        assert {i for i,(u,v) in hits.items()if i not in held and v>.001}=={12495,13721,13758,13760}
        for i in fixed:
            assert valid(walls[i]) and gap(walls[i],road)>.20,i
            assert not any(touch(q,walls[i]) for j,q in walls.items() if i!=j),i
        yard=poly(pairs(plan['yard']))
        assert valid(yard) and all(not touch(yard,q)for q in walls.values())
        cars=[lot(p,2.8,1.3)for p in g['parking']]
        assert len(cars)==3
        for i,q in enumerate(cars):
            assert gap(q,road)>2 and abs(overlap(yard,q)-number(area,q))<1e-7
            assert all(not touch(q,p)for p in cars[:i])
        walker=line(g['walkers'])
        assert gap(road,walker)>1 and all(not touch(p,walker)for p in walls.values())
        for a in g['paintLines']:
            q=line(a)
            assert abs(overlap(q,road,length)-number(length,q))<1e-6
            free(q)
        for x,z in g['humps']:
            q=read('POINT(%s %s)'%(x,z))
            assert gap(q,axis)<1e-5
            free(q)
        def clear(kind,geometries,bodies,tolerance):
            minimum=float('inf')
            for q in geometries:
                minimum=min(minimum,*(gap(q,p)for p in bodies))
                free(q)
            assert minimum>tolerance,(kind,minimum)
            return minimum
        rail=clear('rails',(line(pairs(a))for _,a in g['tracks']),[road,*cars],10)
        moving=clear('moving routes',(line(pairs(a))for a in g['travel']),cars,10)
        props=clear('static props and posts',(projected(t)for t in g['prop']),[road,*cars],.01)
        clear('trees',(read('POINT(%s %s)'%tuple(p[:2]))for p in g['trees']),[road,*cars],1)
        clear('signs',(line(a)for a in g['signs']),[road,*cars],.1)
        print('R2273 drawn pavement/axis',len(set(hits)-held),sum(v>.001 and i not in held for i,(u,v)in hits.items()),
              'rail/traffic/post clearances (m)',*[round(v,2)for v in (rail,moving,props)])
        for q in [*cars,walker,yard]:free(q)
    for q in [road,axis,*walls.values()]:free(q)
    return hits,areas

def compare(load):
    # Four 15th-edition retail footprints already differ in registry mode.
    shops=(12395,12396,12458,12499)
    def signatures(g):
        walls=dict(g['walls'])
        return [hashlib.sha256(str(walls[i]).encode()).hexdigest()[:16]for i in shops]
    source=load('source')
    assert signatures(source)==['bbf91724bf5362d5','e3624896c51eed29','fffcd231f29c0f3b','2c084ae9ee262e32']
    previous,before=inspect(source,True)
    reference=None
    for mode in ['gpu','cpu']:
        g=load(mode)
        active,after=inspect(g,False)
        assert all(k in previous and a<=previous[k][0]+1e-8 and abs(previous[k][1]-v)<1e-6 for k,(a,v) in active.items())
        for k in [12421,12422,12423,12434,12469]:
            assert abs(before[k]-after[k])<.01,(k,before[k],after[k])
        assert signatures(g)==['3df929885368e9df','d85d8241ed1fb02e','ba7f12b8dfde37a4','76f5f97686e49569']
        source_walls=dict(source['walls'])
        for i,a in g['walls']:
            if i not in fixed|set(shops):assert a==source_walls[i],i
        for k in ('seed','ground','travel','tracks','trees','bays'):assert g[k]==source[k],k
        g.pop('prop')
        if reference is not None:assert g==reference,'backend mismatch'
        reference=g

if __name__=='__main__':
    with TemporaryDirectory() as tmp:
        def load(mode):
            target=Path(tmp)/'rail.json'
            subprocess.run(['node',Path(__file__).with_suffix('.cjs'),mode,target],check=True)
            return json.loads(target.read_text())
        compare(load)
