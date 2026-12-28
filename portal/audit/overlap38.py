"""Screen rendered model outlines. This is a triage list, not photo evidence.
node audit/outlines38.cjs dist/maps/iksan.js | /usr/bin/python3 -B audit/overlap38.py OUTDIR
"""
import csv,json,math,sys
from collections import defaultdict,Counter
from pathlib import Path
from survey14 import ogr,polygon,line,model
data=json.load(sys.stdin)
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
def emit(name,rows):
    with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as stream:
        csv.writer(stream,lineterminator='\n').writerows(rows)
def shape(a):
    p=polygon(model(a))
    if not p.IsValid():p=p.MakeValid()
    return p
def cells(p,pad=0):
    x,u,z,v=p.GetEnvelope()
    for m in range(math.floor((x-pad)/32),math.floor((u+pad)/32)+1):
        for n in range(math.floor((z-pad)/32),math.floor((v+pad)/32)+1):
            yield m,n
def init(p):
    return p.GetGeometryName() in ('POLYGON','MULTIPOLYGON') and p.GetArea()>.05
def area(p):
    if p.GetDimension()<2:return 0
    return p.GetArea()
def keys(i):
    return ' '.join('road-%s-%s'%(k,n) for j,r,k,n in sites[i])
parts={i:(lot,h,held,shops) for i,lot,h,a,held,shops in data['parts']}
sites=defaultdict(list)
for i,j,r,k,n in data['sites']:sites[i].append((j,r,k,n))
assert set(parts)==set(sites)
polys={i:shape(a) for i,lot,h,a,held,shops in data['parts'] if not held}
invalid={i for i,p in polys.items() if not init(p)}
grid=defaultdict(list)
for i,p in polys.items():
    if i not in invalid:
        for c in cells(p):grid[c].append(i)
pairs=[['건물A','건물B','지번 일치','작은 도형 기준 비율','교차 면적 ㎡','높이 차이 m','점포수A','점포수B','탐색 원키A','탐색 원키B']]
for i,p in polys.items():
    if i in invalid:continue
    for j in sorted({j for c in cells(p) for j in grid[c] if j<i}):
        q=polys[j]
        if not p.Intersects(q):continue
        a=area(p.Intersection(q))
        ratio=a/min(p.GetArea(),q.GetArea())
        if a<3 or ratio<.8:continue
        l,h,_,s=parts[i];m,k,_,t=parts[j]
        pairs.append([i,j,int(bool(l and m==l)),round(ratio,5),round(a,2),round(abs(h-k),2),s,t,keys(i),keys(j)])
hits=[['도로 ID','도로명','건물','도로 폭 m','교차 면적 ㎡','포함 비율','중심선 교차','탐색 원키']]
groups=defaultdict(list)
for rid,name,w,a in data['roads']:
    if w>0 and len(a)>=4:groups[rid].append((name,w,model(a)))
assert len(groups)==2985 and len(groups[2658])==3
for rid,runs in groups.items():
    candidates=set()
    for name,w,points in runs:
        for a,b in zip(points,points[1:]):
            for c in cells(line([a,b]),w/2):candidates.update(grid[c])
    axes=[(line(points),w)for _,w,points in runs]
    bands={}
    for i in sorted(candidates):
        p=polys[i]
        joint=None
        centre=False
        widths=set()
        for k,(axis,w) in enumerate(axes):
            if axis.Distance(p)>=w/2:continue
            if k not in bands:bands[k]=axis.Buffer(w/2)
            section=bands[k].Intersection(p)
            if area(section)<=0:continue
            widths.add(w)
            joint=section if joint is None else joint.Union(section)
            centre|=axis.Intersects(p)
        if joint is None or area(joint)<1:continue
        a=area(joint)
        width='/'.join(map(str,sorted(widths)))
        hits.append([rid,name,i,width,round(a,2),round(a/p.GetArea(),5),int(centre),keys(i)])
emit('pairs38',pairs)
emit('pavement38',hits)
print('sites',len(data['sites']),'roads',len(groups),'total',len(parts),'active',len(polys),'excluded',sorted(invalid),'pairs',len(pairs)-1,'same',sum(p[2] for p in pairs[1:]),'overlaps',len(hits)-1,'centre',sum(p[6]for p in hits[1:]))
