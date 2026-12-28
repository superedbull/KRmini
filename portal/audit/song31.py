"""Account for merged segments, intermediate visits, and the two short links."""
from pathlib import Path
import csv,json,collections
root=Path(__file__).resolve().parents[1]
out=root/'dist/audit'
def read(name):
    with (out/name).open(encoding='utf-8-sig') as f:return list(csv.reader(f))
def write(name,rows):
    with (out/name).open('w',encoding='utf-8-sig',newline='') as f:csv.writer(f).writerows(rows)
raw={r['id']:r for r in json.loads((root/'detail/transit25/stops25.json').read_text())}
pairs=json.loads((root/'audit/song31.json').read_text())
bus=read('bus30.csv')
routes={row[3]:row for row in bus[1:]}
gaps=read('gaps30.csv')
roster=read('roster30.csv')
docs=[['노선','ID','출발 순번','출발','도착','모형 거리(m)','출발 ID','도착 ID','종전 구분','정류장 순서 대조']]
assert len(pairs)==23 and len({r[0] for r in pairs})==9
assert sum(t[-1] for t in pairs)==13
extra=collections.Counter()
for no,key,i,a,b,length,sid,tid,join in pairs:
    assert raw[key]['no']==no and raw[key]['stops'][i-1:i+1]==[[sid,a],[tid,b]]
    line=routes[key]
    assert 155<length<460
    if join:
        assert int(line[7])>1
        line[7]=str(int(line[7])-1)
    else:
        assert int(line[5])>int(line[6])
        line[6]=str(int(line[6])+1)
        if line[6]==line[5]:line[9]="지도 내 전 정류장 경유"
    if sid=='ISB308000206' and tid=='ISB308000304':
        assert no in ['75','300']
        label='짧은 조각'
    else:
        label='연결 없음'
        gaps.remove([no,key,str(i),a,b,label])
    j=bus[0].index(label)
    assert int(line[j])>=1
    line[j]=str(int(line[j])-1)
    extra[key]+=length
    docs.append([no,key,i,a,b,length,sid,tid,label,'https://tagobus.com/route/35030/'+key])
for key,d in extra.items():
    line=routes[key]
    line[8]=str(round(int(line[8])+d))
for row in roster[1:]:
    row[9]=routes[row[6]][7]
assert len(gaps)==68 and sum(int(x[7])for x in bus[1:])==309
assert sum(int(x[6]) for x in bus[1:] if x[0])==4510
write('gaps31.csv',gaps)
write('bus31.csv',bus)
write('song31.csv',docs)
write('roster31.csv',roster)
stops=read('stops31.csv')[1:]
assert sum(int(x[10])for x in stops)==4537 and sum(int(x[11])for x in stops)==4228
print(len(extra),len(pairs),round(sum(extra.values())),len(gaps)-1,sum(int(b[7])for b in bus[1:]))
print(collections.Counter(x[9] for x in bus[1:]))
print('stop id',len(stops),'connected',sum(int(x[10])>0 for x in stops),'board',sum(int(x[11])>0 for x in stops))
