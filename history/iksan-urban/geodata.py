from pathlib import Path
from collections import Counter,defaultdict
import re,math,xml.etree.ElementTree as ET, json
import numpy as np, shapely as S, rasterio as rio
from shapely.geometry import box,Polygon,Point,LineString
from rasterio.windows import Window
from rasterio.transform import from_origin
D=Path.home()/'Downloads'
W=Path('../work')
data=json.loads((W/'stores.json').read_text(encoding='utf-8'))
xmin,ymin,xmax,ymax=126.95850,35.94250,127.01300,35.98150
lon0,lat0=(xmin+xmax)/2,(ymin+ymax)/2
k=math.pi*lat0/180
dx=111412.84*math.cos(k)-93.5*math.cos(3*k)+.118*math.cos(5*k)
dy=111132.92-559.82*math.cos(2*k)+1.175*math.cos(4*k)-.0023*math.cos(6*k)
def proj(x,y):return (round((float(x)-lon0)*dx,2), round((lat0-float(y))*dy,2))
w,h=proj(xmax,ymin)
clip=box(-w,-h,w,h)
# Neighbouring source COGs share a sample spacing of one arc second.
left,right=math.floor((xmin-127)*3600)-5,math.ceil((xmax-127)*3600)+6
top,bottom=math.floor((36-ymax)*3600)-5,math.ceil((36-ymin)*3600)+6
def read_tile(lon,offset,n):
 with rio.open(D/f'Copernicus_DSM_COG_10_N35_00_E{lon}_00_DEM.tif') as src:
  assert src.crs.to_epsg()==4326 and src.width==3600
  return src.read(1,window=Window(offset,top,n,bottom-top))
dem=np.hstack([read_tile(126,3600+left,-left),read_tile(127,0,right)])
assert np.isfinite(dem).all() and dem.min()>-20
print('BOX',w,h,dx,dy,'DEM',dem.shape,dem.min(),dem.max())
with rio.open(W/'Iksan-Surface.tif','w',driver='GTiff',dtype='float32',crs='EPSG:4326',transform=from_origin(127+(left-.5)/3600,36-(top-.5)/3600,1/3600,1/3600),height=len(dem),width=dem.shape[1],count=1,compress='deflate',predictor=3) as dst:
 dst.write(dem,1);dst.update_tags(AREA_OR_POINT="Point",ATTRIBUTION="produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.")
root=ET.parse(D/'map.osm').getroot()
nodes={a.get('id'):proj(a.get('lon'),a.get('lat')) for a in root.findall('node')}
p=[];rd=[];b=[];bp=[];labels=[];names=set()
def xyflat(obj):
 return [round(i,2) for p in obj.coords for i in p]
def split(g,kind):
 if g.is_empty:return
 if g.geom_type==kind:yield g
 elif g.geom_type.startswith('Multi') or g.geom_type=='GeometryCollection':
  for s in g.geoms:yield from split(s,kind)
def label(name,g,kind):
 if name and name not in names and len(name)<=30:
  c=g.representative_point();names.add(name);labels.append([name,round(c.x,1),round(c.y,1),kind])
def safe_int(n):
 try:return int(float(n))
 except:return 0
for a in root.findall('way'):
 t={i.get('k'):i.get('v') for i in a.findall('tag')}
 shape=[nodes[d.get('ref')] for d in a.findall('nd') if d.get('ref') in nodes]
 if len(shape)<2:continue
 name=t.get('name:ko',t.get('name',''))
 if t.get('highway') and t.get('area')!='yes' or 'waterway' in t:
  for l in split(LineString(shape).intersection(clip),'LineString'):
   if l.length<.3:continue
   kind=t.get('highway','stream')
   rd.append([kind,name,xyflat(l),safe_int(t.get('lanes',0)),int(t.get('oneway')=='yes'),t.get('bridge','')])
 if len(shape)<4 or shape[0]!=shape[-1]:continue
 g=Polygon(shape)
 if not g.is_valid:g=S.make_valid(g)
 if not g.is_valid:continue
 if g.is_empty or not g.intersects(clip):continue
 for part in split(g.intersection(clip),'Polygon'):
  if part.area<1:continue
  if t.get('building','no')!='no':
   if part.area<4:continue
   b.append((part,t,name));bp.append(part)
   continue
  kd=t.get('leisure') or t.get('natural') or t.get('landuse') or t.get('amenity') or t.get('surface')
  if kd and kd not in ['restaurant','cafe','pub','bank','clinic','fuel']:
   p.append([kd,name,xyflat(part.exterior)])
   if kd in ('school','park','stadium','university','garden','hospital','water','library','college','community_centre','kindergarten','sports_centre','townhall') or kd=='residential' and part.area>10000:
    label(name,part,kd)
tree=S.STRtree(bp);match=defaultdict(list);links=[];gaps=[]
for i,row in enumerate(data):
 pos=Point(*proj(*row[9:11]));index=int(tree.nearest(pos));dst=bp[index].distance(pos)
 gaps.append(dst)
 if dst<=.15:
  match[index].append(i);links.append(index)
 else:links.append(-1)
print('match rates',np.percentile(gaps,[25,50,75,90,95,99,100]),'inside',sum(x>=0 for x in links))
building=[];report=Counter()
complexes=[(Polygon(np.array(shape).reshape(-1,2)),name) for kind,name,shape in p if kind=='residential' and name and re.search('아파트|타운|부영|빌|단지|오투|마을|꿈에그린|어양|데시앙|오페라|e편한|엘드',name)]
for i,(poly,t,name) in enumerate(b):
 c=poly.centroid
 mark=t['building'];floors=safe_int(t.get('building:levels',0))
 name=name or t.get('ref','')
 local=match[i]
 floorObs=max([0]+[safe_int(data[j][8]) for j in local if 0<safe_int(data[j][8])<60])
 if not name and local:name=Counter(data[j][7] for j in local if data[j][7]).most_common(1)[0][0] if any(data[j][7] for j in local) else ''
 if mark=='yes':
  if re.search('아파트|[0-9]{3}동$|아파트단지',name):mark='apartments'
  elif re.search('초등학교|중학교|고등학교|고교|대학교',name):mark='school'
  elif poly.area>310 and not local and any(g.contains(c) for g,nm in complexes):
   mark='apartments'
  elif poly.area>1250 and c.y>1050:mark='industrial'
  elif local:mark='retail'
 if floors and floors>0:
  source=1
 else:
  source=0
  # Explicit typology assumptions for unknown heights, not surveyed stories.
  if mark=='apartments':floors=15 if poly.area>280 else 5
  elif mark in ['school','university','hospital']:floors=4
  elif mark in ['industrial','warehouse','factory','barn','shed','roof','greenhouse','container','garage','garages','farm_auxiliary','service']:floors=1
  elif mark in ['retail','commercial','office']:floors=2 if poly.area<200 else 3 if poly.area<640 else 4
  elif poly.area<75:floors=1
  elif poly.area<165:floors=2
  elif poly.area>1500:floors=2
  else:floors=3
  if floorObs>floors:source=2;floors=floorObs
  if floorObs>0 and not source:source=3
 report[source]+=1
 level=3.05 if mark=='apartments' else 6 if mark in ('industrial','warehouse','factory') else 3.75 if mark in ('retail','commercial','hospital','office') else 3.25
 height=round(level*floors+.65,1)
 geom=S.orient_polygons(poly)
 verts=list(geom.exterior.coords)[:-1]
 idx={v:j for j,v in enumerate(verts)}
 tri=[]
 for face in S.get_parts(S.constrained_delaunay_triangles(geom)):
  for xy in list(face.exterior.coords)[:-1]:
   if xy not in idx:idx[xy]=len(verts);verts.append(xy)
   tri.append(idx[xy])
 if not tri:raise Exception('roof')
 rectangle=list(geom.minimum_rotated_rectangle.exterior.coords)
 x,y=rectangle[0];u,v=rectangle[1];a1=math.hypot(u-x,v-y);a2=poly.area/max(1,a1);angle=math.atan2(v-y,u-x)
 if a2>a1:a1,a2,angle=a2,a1,angle+math.pi*.5
 rc=partCenter=geom.representative_point()
 building.append([mark,name,round(rc.x,2),round(rc.y,2),height,floors,source,floorObs,[round(k,2) for pt in verts for k in pt],tri,round(a1,1),round(a2,1),round(angle,4),len(geom.exterior.coords)-1])
print('buildings',len(b),'heights',report,'roads',len(rd),'areas',len(p),'named',len(labels))
print('landmarks',[l for l in labels if l[3] in ('park','water','university')])
print('address',len(set((r[2],r[5] or r[6]) for r in data)))
print('OSM dates',max(x.get('timestamp','') for x in root.findall('way')))
MAP=dict(lon=lon0,lat=lat0,dx=dx,dy=dy,w=w,h=h,buildings=building,areas=p,roads=rd,labels=labels,links=links,step=[dx/3600,dy/3600],start=proj(127+left/3600,36-top/3600),n=dem.shape[1],m=dem.shape[0],dem=np.round(dem.ravel()*10).astype(int).tolist())
(W/'district.json').write_text(json.dumps(MAP,separators=(',',':'),ensure_ascii=False).replace('<',r'\u003c'),encoding='utf8')
