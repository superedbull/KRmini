"""Run python3 -B tests/bukil.py after staging the Iksan map."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import subprocess
import sys
sys.dont_write_bytecode=True
from sindong import projected,lot,paint,poly,pairs,C,D,distance,area,number,diff,free
from screen import merge

def check(data):
    walls={i:poly(pairs(a)) for i,a in data['walls']}
    outline=walls.pop(28824)
    roads={r['id']:paint(r) for r in data['roads']}
    assert {1864,1875}.issubset(roads)
    objects={f'R{i}':q for i,(q,_) in roads.items()}
    objects.update({f'B{i}':q for i,q in walls.items()})
    objects.update({f'patch{i}':poly(pairs(a)) for i,a in enumerate(data['patches'])})
    objects.update({f'car{i}':lot(p,2.8,1.3) for i,p in enumerate(data['parking'])})
    objects.update({f'bay{i}':lot(p,1.335,2.52) for i,p in enumerate(data['bays'])})
    base=data['base']
    floor=[]
    gaps={key:float('inf') for key in objects}
    tower=wing=canopy=False
    for t in data['triangles']:
        x,y,z=[sum(c)/3 for c in zip(*t)]
        tower|=x<-2876 and y>base+20
        wing|=z>132 and abs(y-base-8.04)<.01
        canopy|=x<-2870 and z>130 and 3<y-base<4.4
        shape=projected([(x,z) for x,y,z in t])
        for key,other in objects.items():
            d=D()
            assert distance(shape,other,C.byref(d))
            assert d.value>0,('Bukil encroachment',key,t)
            gaps[key]=min(gaps[key],d.value)
        # The upper roof, annex and ground-level forecourt still cover the source polygon.
        if number(area,shape)>1e-8:floor.append(shape)
        else:free(shape)
    assert tower and wing and canopy,(tower,wing,canopy)
    mass=merge(floor)
    missing=diff(outline,mass)
    assert number(area,missing)<.03,number(area,missing)
    road,key=min((gap,key)for key,gap in gaps.items()if key.startswith('R'))
    nearest=min((gap,key)for key,gap in gaps.items()if key.startswith('B'))
    print('Bukil clearances',key,round(road,3),'m,',nearest[1],round(nearest[0],3),'m, parking',round(gaps['patch0'],3),'m')
    for obj in [mass,missing,outline,*objects.values(),*(axis for body,axis in roads.values())]:free(obj)

if __name__=='__main__':
    if len(sys.argv)>1:
        check(json.loads(Path(sys.argv[1]).read_text()))
    else:
        probe=Path(__file__).with_suffix('.cjs')
        with TemporaryDirectory() as tmp:
            subprocess.run(['node',probe,'source'],check=True)
            first=None
            for mode in ['gpu','cpu']:
                path=Path(tmp)/'church.json'
                subprocess.run(['node',probe,mode,path],check=True)
                data=json.loads(path.read_text())
                check(data)
                faces=[sorted(triangle)for triangle in data['triangles']]
                if first is not None:assert faces==first,'Backend geometry mismatch'
                first=faces
