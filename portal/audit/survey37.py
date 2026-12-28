"""Compare the v36 duplicate candidates with B001 outlines from the supplied DXF.
Usage: node audit/outlines36.cjs <36 engine> | /usr/bin/python3 -B audit/survey37.py <zip> <out.csv>
"""
from pathlib import Path
import csv,json,sys
from survey14 import read,polygon,model

def compare(data, lookup):
    frame=[126.98575,35.962,90206.89173438167,110958.27313606197]
    db={i:(lot,h,polygon(model(a))) for i,lot,h,a,held,s in data['parts'] if not held}
    with (Path(__file__).resolve().parents[1]/'dist/audit/pairs36.csv').open(encoding='utf-8-sig') as f:
        pairs=[tuple(map(int,r[:2])) for r in list(csv.reader(f))[1:]]
    hidden={4159:4158,10050:10049,19903:19902,26540:26541,35878:35877}
    assert len(pairs)==26
    yield ['건물 A','건물 B','지번 A','지번 B','높이 차이 m','A에 닿은 B001 개수','A 면적 ㎡',
           'A와 B001 교차 합 ㎡','B 면적 ㎡','B와 같은 B001 교차 합 ㎡','표시 보류 ID','유지한 외곽 ID']
    for i,j in pairs:
        lot,h,a=db[i]
        lot2,h2,b=db[j]
        x,z=a.Centroid().GetX(),a.Centroid().GetY()
        shapes=lookup(i,(x-65,z-65,x+65,z+65),frame)
        layers=[r for k,r in shapes if k.startswith('B001') and r.Intersects(a) and r.Intersection(a).GetArea()>.01]
        def area(obj):
            return round(obj.GetArea(),1),round(sum(obj.Intersection(r).GetArea() for r in layers),1)
        skip=next((n for n in (i,j) if n in hidden),'')
        if skip:
            assert db[skip][:2]==db[hidden[skip]][:2]
            assert len(layers)==1
        yield [i,j,lot,lot2,round(abs(h-h2),2),len(layers),*area(a),*area(b),skip,hidden.get(skip,'')]

if __name__=='__main__':
    with open(sys.argv[2],'w',encoding='utf-8-sig',newline='') as f:
        csv.writer(f,lineterminator='\n').writerows(compare(json.load(sys.stdin),lambda i,bounds,frame:read(sys.argv[1],frame,bounds)))
