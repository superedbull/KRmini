"""Project the 27–31 photo records and the 32 corrections onto the original frontage key space."""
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
old=read(out/'front31.csv')
assert len(old)==74
# Retain historical attribution in front31. The rear face is no longer a
# match. Only count surfaces actually used by the renderer in this release.
current=[r for r in old if r[7:10]!=['11678','1','1']]
assert len(current)==73
for stem in ('shop32','central32','corner32'):
    js=(root/'detail'/(stem+'.js')).read_text()
    items=re.findall(r"^frontage28\((\d+),'([^']+)',\[([0-9,]+)\],",js,re.M)
    used=set()
    for n,line in enumerate((root/'audit'/(stem+'.md')).read_text().splitlines(),1):
        key=re.search(r'road-(?:322|419)-\d+',line)
        if not key or not line.startswith('|'):continue
        key=key.group()
        r=keys[key]
        b,front=r[4:6]
        if key=='road-322-224':
            assert b=='11678' and stem=='corner32'
            continue
        record,=[item for item in items if item[0]==b]
        assert b not in used and front in record[2].split(',')
        used.add(b)
        for j in record[2].split(','):
            w=wall.get((b,j))
            target=[w[0],w[2],w[7]] if w else ['대장 외','','']
            current.append([32,stem+'.md',n,key,r[0],r[2],record[1],b,front,j,*target,'사진 대조 및 부분 반영','부분 반영'])
    assert len(used)==len(items)
hits={(r[7],r[9]) for r in current[1:]}
assert len(hits)==len(current)-1==88 and len(set(r[7] for r in current[1:]))==67
assert len(hits&wall.keys())==65
assert ('11678','1') not in hits
summary=read(out/'front-sides31.csv')
summary[0][5]=summary[0][5].replace('31','32')
count=Counter((r[0],r[1],r[2]) for k,r in wall.items() if k in hits)
for row in summary[1:]:
    row[5]=count[tuple(row[:3])]
    row[7]=int(row[3])-row[5]
assert sum(r[5] for r in summary[1:])==65
write(out/'front32.csv',current)
write(out/'front-sides32.csv',summary)
print('Fronts 27–32',len(hits),sum(r[5] for r in summary[1:]),'matching records')
for row in summary[1:]:
    if row[5]:print(row)
