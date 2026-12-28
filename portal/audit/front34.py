"""Project the 27–33 photo records and the 34 corrections onto the original frontage key space."""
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
current=read(out/'front33.csv')
assert len(current)==103
for stem in ('shop34','central34'):
    js=(root/'detail'/(stem+'.js')).read_text()
    items=re.findall(r"^frontage28\((\d+),'([^']+)',\[([0-9,]+)\],",js,re.M)
    used=set()
    for n,line in enumerate((root/'audit'/(stem+'.md')).read_text().splitlines(),1):
        key=re.search(r'road-(?:322|419|434|435|9)-\d+',line)
        if not key or not line.startswith('|'):continue
        key=key.group()
        r=keys[key]
        b,front=r[4:6]
        record,=[item for item in items if item[0]==b]
        aligned=front in record[2].split(',')
        assert b not in used and (aligned or (b,front,key)==('24319','16','road-322-382'))
        used.add(b)
        for j in record[2].split(','):
            w=wall.get((b,j))
            target=[w[0],w[2],w[7]] if w else ['대장 외','','']
            current.append([34,stem+'.md',n,key,r[0],r[2],record[1],b,front,j,*target,('남쪽 끝과 꺾인 벽 일부' if b=='24319' else '사진 대조 및 부분 반영'),'부분 반영' if aligned else '대장면 미확인'])
    assert len(used)==len(items)
hits={(r[7],r[9]) for r in current[1:]}
assert len(hits)==len(current)-1==133 and len(set(r[7] for r in current[1:]))==102
assert len(hits&wall.keys())==99
assert ('11678','1') not in hits
summary=read(out/'front-sides33.csv')
summary[0][5]=summary[0][5].replace('33','34')
count=Counter((r[0],r[1],r[2]) for k,r in wall.items() if k in hits)
other=Counter((r[0],r[1],r[2]) for r in keys.values()
              if (r[4],r[5]) not in hits and r[7] in {f[3] for f in current[1:]})
for row in summary[1:]:
    row[6]=other[tuple(row[:3])]
    row[5]=count[tuple(row[:3])]
    row[7]=int(row[3])-row[5]
assert sum(r[5] for r in summary[1:])==99
write(out/'front34.csv',current)
write(out/'front-sides34.csv',summary)
print('Fronts 27–34',len(hits),sum(r[5] for r in summary[1:]),'matching records')
other=Counter((r[0],r[1],r[2]) for r in keys.values()
              if (r[4],r[5]) not in hits and r[7] in {f[3] for f in current[1:]})
for row in summary[1:]:
    row[6]=other[tuple(row[:3])]
    if row[5]:print(row)
