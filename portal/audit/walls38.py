"""Join scalar outline distances to the archived road register and photo evidence.
python3 -B audit/walls38.py road-records25.csv edges.csv
"""
from pathlib import Path
from collections import Counter
import csv,sys

root=Path(__file__).resolve().parents[1]
out=root/'dist/audit'
def rows(path):
    with open(path,encoding='utf-8-sig') as f:return list(csv.reader(f))[1:]
src,measure=sys.argv[1:]
catalog=rows(src)
edges=rows(measure)
assert len(catalog)==len(edges)==39876
photos={(r[7],r[9]):r[0] for r in rows(out/'front38.csv')}
hit=Counter()
for r in rows(out/'pavement38.csv'):
    hit[r[2]]=max(1+int(r[6]),hit[r[2]])
assert len(hit)>0
totals=Counter()
with (out/'walls38.csv').open('w',encoding='utf-8-sig',newline='')as f:
    write=csv.writer(f,lineterminator='\n').writerow
    write(['건물 ID','벽면 ID','도로 ID','탐색 원키','표시','최대 IoU %','벽 3점 중 1m 이내 수','최대 이격 m',
           '도로명 또는 묶음','기준 방향','측면','구분','사진 대조 판','건물 단위 차도 겹침 1=가장자리 2=중심선'])
    for r,e in zip(catalog,edges):
        assert r[4:6]==e[:2] and e[2]==r[3]
        version=photos.get(tuple(e[:2]),'')
        if version:totals['photo']+=1
        if version=='38':totals['new']+=1
        if e[4]=='0':totals['held']+=1
        if e[6]=='':totals['miss']+=1
        if e[6]=='3':totals['all']+=1
        record=[*e,*r[:3],r[6],version,hit[e[0]]]
        assert not any(c in str(s)for s in record for c in ',\n\r"')
        write(record)
assert totals==dict(photo=229,new=37,held=92,miss=4931,all=24695)
print(totals)
