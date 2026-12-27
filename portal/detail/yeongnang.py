"""Generate season-aware canopy geometry from the Sokcho shoreline and road network."""
from math import hypot, floor
from pathlib import Path
import json, random
from collections import defaultdict
def _grove(engine):
    # The 16 m terrain grid cannot resolve strips of dry land between a
    # footpath and the water. Use the matching native, 4096 px ground mask.
    from PIL import Image
    raw=engine.split('\n',4)
    decode=json.JSONDecoder().raw_decode
    data=decode(raw[2].split(',D=',1)[1])[0]
    widths=decode(raw[3].split('ASPHALT=',1)[1])[0]
    parked=decode(raw[2].split(',F=',1)[1])[0]['parking']
    lake=Image.open(Path(__file__).resolve().parents[1]/'dist/maps/sokcho.webp')
    assert data['lon']==128.585 and data['lat']==38.195
    px=lake.load()
    w,h=data['w'],data['h']
    sx,sz=lake.width/(2*w),lake.height/(2*h)
    def land(x,z):
        i,j=int((x+w)*sx),int((z+h)*sz)
        for y in range(j-2,j+3):
            for u in range(i-2,i+3):
                r,g,b=px[u,y][:3]
                if b-r>22 and b+10>g:return False
        return True
    # Spatially index exact road segments, building envelopes, parked cars,
    # the six rocks of Beombawi and already chosen planting positions.
    cells=defaultdict(list)
    def insert(x,z,X,Z,kind,info,extra):
        if x>600 or X< -1760 or Z< -3220 or z> -1730:return
        for i in range(floor((x-extra)/32),floor((X+extra)/32)+1):
            for k in range(floor((z-extra)/32),floor((Z+extra)/32)+1):
                cells[i,k].append((kind,info))
    def keep(x,z,r):insert(x,z,x,z,2,(x,z,r),r+6)
    for j,b in enumerate(data['buildings']):
        if j in data['retiredBuildings']:continue
        p=b[8][:2*b[13]]
        if not p:continue
        box=(min(p[::2]),min(p[1::2]),max(p[::2]),max(p[1::2]))
        insert(*box,1,box,8)
    for x,z,*_ in parked:keep(x,z,2.5)
    keep(-805.91,-2166.72,22)
    roads=data['roads']
    for j,r in enumerate(roads):
        if j in data['retiredRoads']:continue
        half=widths.get(str(j),r[5])*.5
        p=r[2]
        for k in range(0,len(p)-2,2):
            x,z,X,Z=p[k:k+4]
            insert(min(x,X),min(z,Z),max(x,X),max(z,Z),0,
                   (x,z,X-x,Z-z,max(.0001,(X-x)**2+(Z-z)**2),half),half+8)
    def vacant(x,z,r):
        for kind,v in cells[floor(x/32),floor(z/32)]:
            if kind==1:
                a,b,c,d=v
                if a-r-1<x<c+r+1 and b-r-1<z<d+r+1:return False
            elif kind==2:
                a,b,w=v
                if (x-a)**2+(z-b)**2 < (w+r)**2:return False
            else:
                a,b,u,vv,L,w=v
                f=min(1,max(0,((x-a)*u+(z-b)*vv)/L))
                if (x-a-f*u)**2+(z-b-f*vv)**2 < (r+w+.32)**2:return False
        return True
    rng=random.Random(384215)
    # Source road IDs. On the east, the lagoon's outflow interrupts the walk.
    # Candidate offsets are on dry verges, never snapped to the carriageway.
    chosen=[]
    for j in [1241,1242,1243,1479,1655,1657,2720,1658,1069,1340,1070,1071,2165,2166,1604]:
        r=roads[j]
        assert r[1] in ('영랑호반길','번영로') and j not in data['retiredRoads']
        p=r[2]
        half=widths.get(str(j),r[5])*.5
        for side in [1,-1]:
            d=rng.uniform(1,5)
            for k in range(0,len(p)-2,2):
                x,z,X,Z=p[k:k+4]
                L=hypot(X-x,Z-z)
                if L<.001:continue
                u,v=(X-x)/L,(Z-z)/L
                while d<L:
                    a,b=x+d*u,z+d*v
                    d+=rng.uniform(7.1,9.4)
                    rad=round(rng.uniform(3.81,4.96),1)
                    for margin in [rng.uniform(1.2,2.8),3.8,6.6,.75,8.8]:
                        D=side*(half+rad+margin)
                        q,t=round(a-v*D,1),round(b+u*D,1)
                        if not land(q,t) or not vacant(q,t,rad):continue
                        chosen.append([q,t,rad,j])
                        keep(q,t,rad*.56)
                        break
                d-=L
    # The mapped road turns away from the water by the resort. Plant the
    # dry southern bank only where it continues around the Beombawi cove.
    for x in range(-821,-168,8):
        wet=0
        for z in range(-2420,-2175,2):
            if not land(x,z):
                wet+=1
                continue
            if wet<8:
                wet=0
                continue
            rad=round(rng.uniform(3.81,4.96),1)
            for off in (5,8,12,16):
                if land(x,z+off) and vacant(x,z+off,rad):
                    chosen.append([x,z+off,rad,0])
                    keep(x,z+off,rad*.56)
                    break
            break
    lake.close()
    return chosen

# Broad, low crowns stay in the static vegetation pass (including shadows)
# at every map scale. Existing close-range blossom sprites add flower detail.
_JS = r"""
const cherry97=['ffacc6 5e9947 c75631 c2d1d3','ffd4dc 7fab53 e69a28 d0d8dc',
                'ffbed2 568e44 ce5328 c4ced0','f29fbf 6f9e45 cd7328 b6c9ce'].map(paint)
function lakesideBloom97(){
 const P=POINTS
 for(let i=0;i<P.length;i+=3){
  const x=P[i]*.1,z=P[i+1]*.1,r=P[i+2]*.1,y=altitude(x,z)
  const seed=hashUnit(i*29+7183),a=seed*TAU,m=cherry97[floor(seed*4)]
  const h=y+1.36*r
  join(ring(x,y-.4,z,.18,.18,3,a),ring(x+.1,h,z,.086,.086,3,a),bark)
  const lo=ring(x,h,z,r,r*.95,5,a),hi=ring(x+.07*r,h+.46*r,z-.08*r,.73*r,.8*r,5,a+.4)
  const top=[x+.13*r,h+.70*r,z],base=[x,h-.51*r,z]
  glow=-720
  for(let k=0;k<5;k++){
   lo[k][1]+=(hashUnit(i*57+k)-.5)*r*.34
   hi[k][1]+=(hashUnit(i*63+k)-.5)*r*.22
  }
  for(let k=0;k<5;k++){
   const t=(k+1)%5
   quad(lo[k],hi[k],hi[t],lo[t],m,.93+hashUnit(i*19+k)*.12,1)
   tri(hi[k],top,hi[t],m,1.07,1)
   tri(lo[k],lo[t],base,m,.79,1)
  }
  glow=0
  const l=r*.79
  facadeTrees.push([x,h-1.83*l,z,l,m,seed*.374])
  for(let k=0;k<2;k++){
   const b=a+k*2.72,d=.32*r
   facadeTrees.push([x+cos(b)*r*.68,h+.28*r-1.83*d,z+sin(b)*r*.68,d,m,.374*hashUnit(i*43+k)])
  }
 }
}
"""


def transform(engine):
    points=_grove(engine)
    assert 600<len(points)<=1330, 'Check lake coverage and static mesh capacity'
    flat=[round(d*10) for x,z,r,_ in points for d in (x,z,r)]
    hook=' cityTiers.propEnd=ptr\n grove()'
    tree='function grove(forceStatic=false){'
    assert engine.count(hook)==1 and engine.count(tree)==1
    js=_JS.replace('POINTS',json.dumps(flat,separators=(',',':')))
    return engine.replace(hook,' cityTiers.propEnd=ptr\n lakesideBloom97()\n grove()').replace(tree,js+tree)
