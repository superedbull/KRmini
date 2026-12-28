"""Apply only independently matched stop pairs and retain the 28th ledger."""
from pathlib import Path
import csv,json,collections
root=Path(__file__).resolve().parents[1]
out=root/'dist/audit'
def read(name):
    with (out/name).open(encoding='utf-8-sig') as f:return list(csv.reader(f))
def write(name,rows):
    with (out/name).open('w',encoding='utf-8-sig',newline='') as f:csv.writer(f).writerows(rows)
raw={r['id']:r for r in json.loads((root/'detail/transit25/stops25.json').read_text())}
pairs=json.loads((root/'audit/gian30.json').read_text())
bus=read('bus28.csv')
routes={row[3]:row for row in bus[1:]}
gaps=read('gaps28.csv')
docs=[['노선','ID','출발 순번','출발','도착','모형 거리(m)','출발 ID','도착 ID','정류장 순서 대조']]
assert len(pairs)==32 and len({r[0] for r in pairs})==15
extra=collections.Counter()
for no,key,i,a,b,length,sid,tid in pairs:
    assert raw[key]['no']==no and raw[key]['stops'][i-1:i+1]==[[sid,a],[tid,b]]
    gaps.remove([no,key,str(i),a,b,'정류장 도로 이격'])
    line=routes[key]
    assert 120<length<370 and int(line[5])>int(line[6])
    line[6]=str(int(line[6])+1)
    if line[6]==line[5]:line[9]="지도 내 전 정류장 경유"
    j=bus[0].index('정류장 도로 이격')
    assert int(line[j])>=1
    line[j]=str(int(line[j])-1)
    extra[key]+=length
    docs.append([no,key,i,a,b,length,sid,tid,'https://tagobus.com/route/35030/'+key])
for key,d in extra.items():
    line=routes[key]
    line[8]=str(round(int(line[8])+d))
assert len(gaps)==89
write('gaps30.csv',gaps)
write('bus30.csv',bus)
write('gian30.csv',docs)
print(len(extra),len(pairs),round(sum(extra.values())),len(gaps)-1,sum(int(b[7])for b in bus[1:]))
