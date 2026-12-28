"""Join the actual timed legs to the public sequence IDs. No web requests."""
from pathlib import Path
from collections import Counter
import csv, json, sys

root=Path(__file__).resolve().parents[1]
out=root/'dist/audit'
def read(path):
    with path.open(encoding='utf-8-sig') as f:return list(csv.reader(f))
def verify(name,rows):
    path=out/(name+'36.csv')
    if '--write' in sys.argv:
        with path.open('w',encoding='utf-8-sig',newline='') as f:csv.writer(f,lineterminator="\n").writerows(rows)
    assert read(path)==[list(map(str,r)) for r in rows],name

raw={r['id']:r for r in json.loads((root/'detail/transit25/stops25.json').read_text())}
services=json.loads((root/'audit/sequence36.json').read_text())
before={key:runs for no,key,runs in json.loads((root/'audit/sequence35.json').read_text())}
changes=json.loads((root/'audit/legs36.json').read_text())
roster=read(out/'roster35.csv')
bus=read(out/'bus35.csv')
byid={r[3]:r for r in bus[1:]}
prior=read(out/'gaps35.csv')
previous={(r[1],int(r[2])):r for r in prior[1:]}
stops=read(root/'audit/stops36.csv')
inside={r[0]:r for r in stops[1:]}
assert len(raw)==224 and len(inside)==403 and len(previous)==30
gaps=prior[:1]
passed=set()
visits=Counter()
board=Counter()
for no,key,runs in services:
    r=byid[key]
    seq=raw[key]['stops']
    assert r[2]==raw[key]['no']==no
    onmap={i for i,(sid,_) in enumerate(seq,1) if sid in inside}
    seen=set()
    metres=0
    for i,j,length in runs:
        assert i<j and length>0
        metres+=length
        for k in range(i,j+1):
            seen.add(k)
            visits[seq[k-1][0]]+=1
            if k<j:
                assert (key,k) not in passed
                passed.add((key,k))
                board[seq[k-1][0]]+=1
    assert seen<=onmap and int(r[5])==len(onmap)
    r[6:10]=[len(seen),len(runs),round(metres),'지도 내 전 정류장 경유' if seen==onmap else '일부 경유']
    for i in sorted(onmap):
        if i+1 not in onmap:continue
        if (key,i) not in passed:
            entry=previous[(key,i)]
            assert entry[3:5]==[seq[i-1][1],seq[i][1]]
            gaps.append(entry)
        elif (key,i) in previous:
            col=bus[0].index(previous[key,i][-1])
            assert int(r[col])>0
            r[col]=int(r[col])-1

for key,row in inside.items():
    assert [visits[key],board[key]]==list(map(int,row[10:12]))
for row in roster[1:]:
    row[9]=byid[row[6]][7]
assert len(services)==158 and len(passed)==4273 and len(gaps)==23
assert sum(int(x[7]) for x in bus[1:])==265
assert sum(int(x[6]) for x in bus[1:] if x[0])==4515
sections=[['노선','노선 ID','출발 순번','출발','도착','출발 정류소 ID','도착 정류소 ID','변경','거리 증감(m)','노선 근거']]
def append(key,i,status,delta):
    a,b=raw[key]['stops'][i-1:i+1]
    assert (key,i) in passed
    sections.append([raw[key]['no'],key,i,a[1],b[1],a[0],b[0],status,delta,'https://tagobus.com/route/35030/'+key])
# Route lengths and leg lengths are recorded independently, to millimetres.
# Original GIS endpoints differ from stop chainages by up to 5 mm.
deltas=Counter()
merged=Counter()

events=set()
# 35th edition distances, before the two Busong Desian stops were aligned.
baseline={(key,i):length for no,key,i,start,end,length in json.loads((root/'audit/desian35.json').read_text())}
for no,key,pos,start,end,metres in changes:
    assert raw[key]['no']==no and metres>0
    a,b=raw[key]['stops'][pos-1:pos+1]
    assert (a[0],b[0])==(start,end)
    assert (key,pos) not in events
    events.add((key,pos))
    if (key,pos) in previous:
        assert previous[key,pos][3:5]==[a[1],b[1]]
        assert not any(i<=pos<j for i,j,_ in before[key])
        status='분리 구간 연결'
        delta=metres
    else:
        assert any(i<=pos<j for i,j,_ in before[key])
        status='정류장 접근 경로 수정'
        delta=round(metres-baseline[key,pos],3)
    append(key,pos,status,delta)
    deltas[key]+=delta
assert len(events)==22 and events-baseline.keys()==passed & previous.keys()
assert len(baseline)==14 and len(deltas)==7
for no,key,runs in services:
    old=before[key]
    if key not in deltas:
        assert runs==old
    else:
        change=sum(r[2]for r in runs)-sum(r[2]for r in old)
        assert abs(change-deltas[key])<.025,(no,change,deltas[key])
        merged[key]=len(old)-len(runs)
assert sum(merged.values())==12
print('covered stops',sum(n>0 for n in board.values()),'net length change',round(sum(deltas.values()),3))
assert sum(visits.values())==4538 and sum(n>0 for n in board.values())==380
for name,rows in [('bus',bus),('roster',roster),('sections',sections),('gaps',gaps),('stops',stops)]:
    verify(name,rows)
print('covered',len(visits),sum(n>0 for n in board.values()),len(passed),sum(visits.values()))
print('gaps',len(gaps)-1,len({r[0] for r in gaps[1:]}),Counter(r[-1] for r in gaps[1:]))
print('connected',sum(r[9]=='지도 내 전 정류장 경유' for r in bus[1:]),sum(r[7]==1 and r[9]=='지도 내 전 정류장 경유' for r in bus[1:]))
