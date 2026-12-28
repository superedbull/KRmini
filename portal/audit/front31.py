"""Join street-side records, actual wall IDs and per-building photo notes."""
import collections,csv,re,sys
from pathlib import Path

root=Path(__file__).resolve().parents[1]
def export(name,rows):
    with (root/'dist/audit'/name).open('w',encoding='utf-8-sig',newline='') as f:
        csv.writer(f).writerows(rows)
with Path(sys.argv[1]).open(encoding='utf-8-sig') as f:
    rows=list(csv.reader(f))[1:]
index={r[7]:r for r in rows if r[7]!='보류'}
wall={(r[4],r[5]):r for r in rows}
assert len(rows)==len(wall)==39876 and len(index)==39797
header=['판','근거 문서','근거 행','탐색 키','탐색 도로','탐색 측면','지번','건물 ID','탐색면 ID','반영면 ID','반영면 대장 도로','반영면 측면','반영면 대장 키','부분 반영 범위','탐색면 상태']
result=[header]
hits=set()
pending=set()
for v in range(27,32):
    for stem in ['shop','central']:
        if stem=='central' and v==27:continue
        doc=stem+str(v)
        module=(root/'detail'/(doc+'.js')).read_text()
        models=re.findall(r"^(?:iksanShop27|frontage28|hanging30)\((\d+),'([^']+)',(\[[0-9,]+\]|\d+),",module,re.M)
        byId={k:(lot,re.findall(r'\d+',js)) for k,lot,js in models}
        seen=set()
        for line,text in enumerate((root/'audit'/(doc+'.md')).read_text().splitlines(),1):
            m=re.search(r'road-(?:322|419)-\d+',text)
            if not m or (v!=27 and not text.startswith('|')):continue
            key=m.group()
            row=index[key]
            b,original=row[4:6]
            assert b in byId and b not in seen,(key,b,doc)
            seen.add(b)
            lot,faces=byId[b]
            state='부분 반영' if original in faces else '다른 면만 반영'
            if original not in faces:pending.add(key)
            for j in faces:
                assert (b,j) not in hits
                hits.add((b,j))
                w=wall.get((b,j))
                destination=[w[0],w[2],w[7]] if w else ['대장 외','','']
                label='출입구 방향 항공 추정' if b=='34848' else '사진 대조 및 부분 반영'
                result.append([v,doc+'.md',line,key,row[0],row[2],lot,b,original,j,*destination,label,state])
        assert seen==byId.keys(),(doc,byId.keys()-seen)
assert len({r[7] for r in result[1:]})==54 and len(hits)==73
export('front31.csv',result)
# Keep the other studies separate. A blank here does not erase their notes.
totals=collections.defaultdict(collections.Counter)
for r in rows:
    c=totals[(r[0],r[1],r[2])]
    c['all']+=1
    c['held']+=r[7]=='보류'
    c['partial']+=(r[4],r[5]) in hits
    c['other']+=r[7] in pending
summary=[['도로명 또는 묶음','기준 방향','측면','대장 전면','탐색 보류 포함 수','두 도로 27~31판 동일면 부분 대조','다른 면만 반영한 탐색 키','이 묶음에서 동일면 미대조']]
with (root/'audit/road-sides25.csv').open(encoding='utf-8-sig') as f:
    sides=[(r[0],r[2],r[3],int(r[4])) for r in list(csv.reader(f))[1:]]
assert len(sides)==954 and len(hits & wall.keys())==52
assert pending=={'road-322-22','road-322-671','road-419-208','road-419-354'}
for name,direction,side,n in sides:
    k=(name,direction,side)
    c=totals[k]
    assert c['all']==n
    summary.append([*k,c['all'],c['held'],c['partial'],c['other'],c['all']-c['partial']])
export('front-sides31.csv',summary)
print('27–31',len(hits),'on ledger',len(hits & wall.keys()),'other face only',sorted(pending))
