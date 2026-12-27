"""Exercise the southern piece of Iksan-daero 31-gil with its existing through connection."""
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
sys.dont_write_bytecode=True
from sindong import C,P,fn,lot,projected,simple,paint,poly,pairs,read,free,touch,buffer

prepare=fn('GEOSPrepare',[P])
covers=fn('GEOSPreparedCovers',[P,P],C.c_byte)
unprepare=fn('GEOSPreparedGeom_destroy',[P],None)
union=fn('GEOSUnion',[P,P])

def check(data):
    walls={i:poly(pairs(a)) for i,a in data['walls']}
    r,=data['roads']
    surface,axis=paint(r)
    old,center=paint(dict(r,a=r['before'],w=r['priorWidth'],profile=None))
    main,middle=paint(dict(r,a=data['through'],w=5.68,profile=None))
    assert simple(axis)
    assert sorted(i for i,g in walls.items() if touch(g,old))==[34388,34887]
    assert not any(touch(g,surface) for g in walls.values())
    joined=union(surface,main)
    prep=prepare(joined)
    for x,z,a,i,k in data['vehicles']:
        car=lot([x,z,a],2.225,.915)
        assert covers(prep,car),('car outside R2658',i,x,z)
        free(car)
    for kind in ('prop','signs','parked','bays','trees'):
        for q in data[kind]:
            if kind in ('prop','signs'):g=projected([v[:2]for v in q])
            elif kind in ('parked','bays'):g=lot(q,*((2.8,1.3) if kind=='parked' else (1.335,2.52)))
            else:
                pt=read(f'POINT({q[0]} {q[1]})')
                g=buffer(pt,max(.25,q[2]*.2),32,1,1,5)
                free(pt)
            assert not touch(g,surface),(kind,q)
            free(g)
    unprepare(prep)
    for p in [*walls.values(),joined,main,middle,surface,axis,old,center]:free(p)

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
                    for key in ('walls','seed','through'):assert result[key]==base[key],key
                    break
                check(result)
                if base:
                    for key in ('walls','roads','vehicles','seed','grade','stationCount'):
                        assert result[key]==base[key],('CPU and GPU differ',key)
                base=result
