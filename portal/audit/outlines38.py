"""Cross-check the 25th road-facing wall register against the user-supplied DXF.
Pass the DXF zip, outlines38.cjs export, road-records25.csv and an output CSV.
Only summary measurements are written. Do not equate a shape match with a photo.
"""
from collections import defaultdict,Counter
from pathlib import Path
import sys,csv,json,math,zipfile
from survey14 import sheet,ogr,osr,epsg,point,polygon,model

LON,LAT,X,Z=126.98575,35.962,90206.89173438167,110958.27313606197

def shape(ps):
    p=polygon(ps)
    return p if p.IsValid() else p.MakeValid()

def cells(g):
    x,u,z,v=g.GetEnvelope()
    for i in range(math.floor(x/40),math.floor(u/40)+1):
        for j in range(math.floor(z/40),math.floor(v/40)+1):
            yield i,j

def load(archive,table):
    lon=[p for a in table.values() for p in a[::2]]
    lat=[p for a in table.values() for p in a[1::2]]
    x0,x1=LON+(min(lon)-100)/X,LON+(max(lon)+100)/X
    y0,y1=LAT-(max(lat)+100)/Z,LAT-(min(lat)-100)/Z
    files={sheet(i,j)+'.dxf' for i in range(math.floor(x0*40),math.ceil(x1*40))
                              for j in range(math.floor(y0*40),math.ceil(y1*40))}
    with zipfile.ZipFile(archive) as zf:
        assert files<=set(zf.namelist()),files-set(zf.namelist())
    toLL=osr.CoordinateTransformation(epsg(5186),epsg(4326))
    grid=defaultdict(list)
    for name in sorted(files):
        ds=ogr.Open('/vsizip/'+str(Path(archive).resolve())+'/'+name)
        layer=ds.GetLayerByName('entities')
        layer.SetAttributeFilter("Layer LIKE 'B001%'")
        n=0
        for f in layer:
            g=f.GetGeometryRef()
            if g is None or g.GetGeometryName()!='LINESTRING' or g.GetPointCount()<3:continue
            g=g.Clone()
            g.Transform(toLL)
            x,u,y,v=g.GetEnvelope()
            if x>x1 or u<x0 or y>y1 or v<y0:continue
            poly=shape([((a-LON)*X,(LAT-b)*Z) for a,b,*_ in g.GetPoints()])
            if poly.GetArea()<.01:continue
            n+=1
            for k in cells(poly):grid[k].append(poly)
        print(name,n,flush=True)
    return grid

def compare(modelData,records,archive):
    table={i:a for i,lot,h,a,held,stores in modelData['parts']}
    held={i for i,lot,h,a,skip,stores in modelData['parts'] if skip}
    keys={(i,j):f'road-{run}-{step}' for i,j,road,run,step in modelData['sites']}
    assert len(records)==len(set((r[4],r[5])for r in records))==39876
    assert set(int(r[4])for r in records)==set(table)
    grid=load(archive,table)
    stats=Counter()
    yield ['건물 ID','벽면 ID','도로 ID','탐색 원키','표시','최대 IoU %','벽 3점 중 1m 이내 수','최대 이격 m']
    cache={}
    for r in records:
        i,j=int(r[4]),int(r[5])
        ps=model(table[i])
        if i not in cache:
            g=shape(ps)
            nearby={id(v):v for k in cells(g) for v in grid.get(k,())}
            best=None
            ratio=0
            for b in nearby.values():
                if not g.Intersects(b):continue
                intersection=g.Intersection(b)
                if intersection.GetDimension()<2:continue
                shared=intersection.GetArea()
                score=shared/(g.GetArea()+b.GetArea()-shared)
                if score>ratio:
                    best=b
                    ratio=score
            cache[i]=(ratio,best.Boundary() if best else None)
        ratio,boundary=cache[i]
        x,z=ps[j]
        u,v=ps[(j+1)%len(ps)]
        values=[point(x+(u-x)*t,z+(v-z)*t).Distance(boundary)for t in (.1,.5,.9)] if boundary is not None else []
        hits=sum(d<=1 for d in values)
        stats[hits if values else 'no common area']+=1
        yield [i,j,r[3],keys[i,j],int(i not in held),round(ratio*100,2),
               hits if values else '',round(max(values),2) if values else '']
    print(stats,len(cache),sum(r>=.8 for r,b in cache.values()),sum(b is None for r,b in cache.values()))

if __name__=='__main__':
    archive,outline,wallfile,target=sys.argv[1:]
    with open(outline) as f:data=json.load(f)
    with open(wallfile,encoding='utf-8-sig') as f:records=list(csv.reader(f))[1:]
    with open(target,'w',encoding='utf-8-sig',newline='') as f:
        csv.writer(f,lineterminator='\n').writerows(compare(data,records,archive))
