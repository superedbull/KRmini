"""Keep the source ledger unchanged, publish the six reviewed corrections."""
from pathlib import Path
import csv, json, math
here=Path(__file__).resolve().parent
source=here/'transit25/iksan'
dest=here.parent/'dist/audit'
routes=json.loads((here.parent/'detail/transit25/routes25.json').read_text())
def read(name):
    with open(source/name,encoding='utf-8-sig') as f:return list(csv.reader(f))
def write(name,rows):
    with open(dest/name,'w',encoding='utf-8-sig',newline='')as f:csv.writer(f).writerows(rows)
gaps=read('gaps25.csv')
bus=read('bus25.csv')
done={}
for row in gaps[1:]:
    if row[3:5]!=['우석병원','시외 · 고속버스터미널']:continue
    assert row[0] in ('10','13','17','20','20-2','77')
    entry,=[b for b in bus if b[3]==row[1]]
    assert int(row[2])+1==int(entry[4]) and int(entry[5])-int(entry[6])==1
    entry[6]=entry[5]
    metres=0
    for r in routes:
        if r['id']!=row[1]:continue
        pts=list(zip(r['a'][::2],r['a'][1::2]))
        metres+=sum(math.dist(a,b)for a,b in zip(pts,pts[1:]))
    entry[8]=str(round(metres+1164.57))
    entry[9]='지도 내 전 정류장 경유'
    col=bus[0].index(row[5])
    assert entry[col]=='1'
    entry[col]='0'
    done[row[1]]=row
assert len(done)==6
write('gaps27.csv',[row for row in gaps if row[1] not in done or row!=done[row[1]]])
write('bus27.csv',bus)
