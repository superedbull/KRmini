"""Map the 36th photo review to the original frontage register without counting unverified walls."""
from pathlib import Path
from collections import Counter
import csv,re,sys

root=Path(__file__).resolve().parents[1]
out=root/'dist/audit'
def read(path):
    with path.open(encoding='utf-8-sig') as f:return list(csv.reader(f))
def write(path,rows):
    with path.open('w',encoding='utf-8-sig',newline='') as f:csv.writer(f,lineterminator="\n").writerows(rows)
rows=read(Path(sys.argv[1]))[1:]
wall={(r[4],r[5]):r for r in rows}
keys={r[7]:r for r in rows if r[7]!='보류'}
assert len(wall)==len(rows)==39876 and len(keys)==39797
current=read(out/'front35.csv')
assert len(current)==176
for stem in ('east36','west36','madong36'):
    js=(root/'detail'/(stem+'.js')).read_text()
    items=re.findall(r"^(?:if\(madong36\))?frontage28\((\d+),'([^']+)',\[([0-9,]+)\],",js,re.M)
    used=set()
    for n,line in enumerate((root/'audit'/(stem+'.md')).read_text().splitlines(),1):
        key=re.search(r'road-(?:199|203|222|435|148|149)-\d+',line)
        if not key or not line.startswith('|'):continue
        key=key.group()
        r=keys[key]
        b,front=r[4:6]
        record,=[item for item in items if item[0]==b]
        aligned=front in record[2].split(',')
        assert b not in used and aligned,(key,b,front)
        used.add(b)
        for j in record[2].split(','):
            w=wall.get((b,j))
            target=[w[0],w[2],w[7]] if w else ['대장 외','','']
            current.append([36,stem+'.md',n,key,r[0],r[2],record[1],b,front,j,*target,'사진 대조 및 부분 반영' if aligned else '측면 대장과 다른 벽을 반영','부분 반영' if aligned else '대장면 미확인'])
    assert len(used)==len(items)
hits={(r[7],r[9]) for r in current[1:]}
assert len(hits)==len(current)-1==218 and len(set(r[7] for r in current[1:]))==165
assert len(hits&wall.keys())==162
assert ('11678','1') not in hits
summary=read(out/'front-sides35.csv')
summary[0][5]=summary[0][5].replace('27~35판','27~36판')
count=Counter((r[0],r[1],r[2]) for k,r in wall.items() if k in hits)
other=Counter((r[0],r[1],r[2]) for r in keys.values()
              if (r[4],r[5]) not in hits and r[7] in {f[3] for f in current[1:]})
for row in summary[1:]:
    row[6]=other[tuple(row[:3])]
    row[5]=count[tuple(row[:3])]
    row[7]=int(row[3])-row[5]
assert sum(r[5] for r in summary[1:])==162
write(out/'front36.csv',current)
write(out/'front-sides36.csv',summary)
print('Fronts 27–36',len(hits),sum(r[5] for r in summary[1:]),'matching records')
for row in summary[1:]:
    if row[5]:print(row)

# Original walking list used filtered positions. Crosswalk by immutable building
# and face, never just by a numeric position or the address printed in the UI.
if len(sys.argv)>2:
    import json
    live=json.loads(Path(sys.argv[2]).read_text())
    raw={(str(i),str(j)):f'road-{k}-{n}' for i,j,r,k,n in live['sites']}
    disabled={str(i) for i,_,_,_,flag,_ in live['parts'] if flag}
    assert set(wall)<=raw.keys()
    assert all(not r[12] or r[12]==raw[(r[7],r[9])] for r in current[1:])
    changes=[['건물 ID','벽면 ID','도로명 또는 묶음','측면','25판 대장 키','36판 탐색 원키','36판 표시']]
    for key,r in wall.items():
        if r[7]==raw[key] and r[4] not in disabled:continue
        changes.append([*key,r[0],r[2],r[7],raw[key],'표시 보류' if r[4] in disabled else '표시'])
    assert sum(r[4]!='보류' and r[4]!=r[5] for r in changes[1:])==2391
    write(out/'front-keys36.csv',changes)
    print('Updated and held',len(changes)-1)
