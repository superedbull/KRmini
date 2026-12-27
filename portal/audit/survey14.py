"""NGII survey checks. Outputs only aggregated metrics, no survey coordinates."""
import argparse,json,math
from pathlib import Path
from statistics import median
from collections import Counter
from osgeo import gdal,ogr,osr
gdal.UseExceptions();ogr.UseExceptions();osr.UseExceptions()
gdal.SetConfigOption('DXF_INLINE_BLOCKS','FALSE')

def epsg(code):
 s=osr.SpatialReference();s.ImportFromEPSG(code);s.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER);return s

def point(x,y):
 p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(x,y);return p

def line(pairs):
 l=ogr.Geometry(ogr.wkbLineString)
 for x,y in pairs:l.AddPoint_2D(x,y)
 return l

def polygon(pairs):
 r=ogr.Geometry(ogr.wkbLinearRing)
 for x,y in pairs:r.AddPoint_2D(x,y)
 r.CloseRings()
 g=ogr.Geometry(ogr.wkbPolygon);g.AddGeometry(r)
 return g

def model(a):return list(zip(a[::2],a[1::2]))

def sheet(x,y):
 lon,col=divmod(x,40);lat,row=divmod(y,40);row=39-row
 return f'{lat:02}{lon%10}{4*(row//10)+col//10+1:02}{10*(row%10)+col%10+1:03}'

def read(archive,frame,rect):
 lon,lat,sx,sy=frame
 left,top,right,bottom=rect
 toLL=osr.CoordinateTransformation(epsg(5186),epsg(4326));toTM=osr.CoordinateTransformation(epsg(4326),epsg(5186))
 x0,x1=lon+left/sx,lon+right/sx
 y0,y1=lat-bottom/sy,lat-top/sy
 sheets=[sheet(i,j)for i in range(math.floor(x0*40),math.ceil(x1*40))for j in range(math.floor(y0*40),math.ceil(y1*40))]
 print('sheets',sheets)
 corners=[toTM.TransformPoint(x,y)for x in(x0,x1)for y in(y0,y1)]
 X,Y,_=zip(*corners)
 data=[]
 for key in sheets:
  ds=ogr.Open('/vsizip/'+str(Path(archive).resolve())+'/'+key+'.dxf')
  layer=ds.GetLayerByName('entities')
  layer.SetSpatialFilterRect(min(X),min(Y),max(X),max(Y))
  for f in layer:
   code=f['Layer'];g=f.GetGeometryRef()
   if not code.startswith(('A','B','C','D','E','G')) or g is None:continue
   if g.GetGeometryName()!='LINESTRING':continue
   g=g.Clone();g.Transform(toLL)
   pp=[((v[0]-lon)*sx,(lat-v[1])*sy) for v in g.GetPoints()]
   if code.startswith('B001'):
    if len(pp)<3:continue
    b=polygon(pp)
    if not b.IsValid():b=b.MakeValid()
    if b.GetArea()<.01:continue
    data.append((code,b))
   else:data.append((code,line(pp)))
 return data

def footprint_stats(path, width, geometries):
 surface=path.Buffer(width/2.0)
 hits=[]
 for code,outline in geometries:
  if not surface.Intersects(outline):continue
  size=surface.Intersection(outline).GetArea()
  if size>1.e-5:
   length=path.Intersection(outline).Length() if path.Intersects(outline) else 0.
   hits.append((code,size,length))
 return (len(hits), round(sum(h[1]for h in hits),3), round(sum(h[2]for h in hits),3))

def sections(path,layers,radius=10):
 n=math.ceil(path.Length())
 result=[]
 nearby=[a for code,a in layers if code=='A0013110' and path.Distance(a)<radius]
 axes=[a for code,a in layers if code in ('A0023210','A0023212') and path.Distance(a)<radius]
 for i in range(2,n-1,2):
  x,z=path.Value(i).GetPoint()[:2]
  u,v=path.Value(i+.1).GetPoint()[:2]
  d=math.hypot(u-x,v-z)
  if not d:continue
  tx,tz=(z-v)/d,(u-x)/d
  section=line([(x-tx*radius,z-tz*radius),(x+tx*radius,z+tz*radius)])
  offsets=[]
  for road in nearby:
   if not road.Intersects(section):continue
   inter=road.Intersection(section)
   pts=[inter]if inter.GetGeometryName()=='POINT' else list(inter)
   offsets.extend((a.GetX()-x)*tx+(a.GetY()-z)*tz for a in pts if a.GetGeometryName()=='POINT')
  distances=[min((s*k for k in offsets if k*s>0),default=1000)for s in [1,-1]]
  if max(distances)<radius:
   axis=min((a.Distance(point(x,z))for a in axes),default=1000)
   result.append((*distances,axis))
 return result

def describe(rows):
 if not rows:return '-'
 return dict(n=len(rows),width=round(median(a+b for a,b,_ in rows),2),
             center=round(median(c for a,b,c in rows),2),
             half=round(median(min(a,b) for a,b,_ in rows),2))

def inspect(archive,scene,plan):
 roads={q['id']:q for q in scene['roads']}
 pts=[p for values in plan['paths'].values() for branch in ('before','after') for p in model(values[branch])]
 x,z=zip(*pts)
 rect=min(x)-24,min(z)-24,max(x)+24,max(z)+24
 data=read(archive,scene['frame'],rect)
 bld=[(k,b)for k,b in data if k.startswith('B001')]
 hidden=set(scene['hidden'])
 structures=[]
 for i,b in enumerate(scene['buildings']):
  if i in hidden or not b[13]:continue
  if not(rect[0]-40<b[2]<rect[2]+40 and rect[1]-40<b[3]<rect[3]+40):continue
  g=polygon(model(b[8][:2*b[13]]))
  structures.append((str(i),g if g.IsValid()else g.MakeValid()))
 for key,p in plan['paths'].items():
  old=line(model(p['before']));new=line(model(p['after']))
  w=p.get('w',p['oldWidth'])
  nearby=Counter(k for k,g in data if g.Distance(new)<8)
  print('R'+key,'layers',dict(sorted(nearby.items())))
  print(' survey footprints',footprint_stats(old,p['oldWidth'],bld),'->',footprint_stats(new,w,bld))
  print(' model footprints ',footprint_stats(old,p['oldWidth'],structures),'->',footprint_stats(new,w,structures))
  print(' road edges',describe(sections(old,data)),'->',describe(sections(new,data)))
  if key in ('1417','1728'):
   links=[]
   for rid,r in roads.items():
    if rid==int(key):continue
    polyline=plan['paths'].get(str(rid),{}).get('after',r['a'])
    if new.Intersects(line(model(polyline))):links.append(rid)
   print('  connected roads',sorted(links))
  if key=='1417':
   for j,rid in [(2,1391),(4,1799)]:
    cross=new.Intersection(line(model(roads[rid]['a'])))
    print('junction with R'+str(rid),'separation',round(point(*p['before'][j:j+2]).Distance(cross),2) if not cross.IsEmpty()else 'MISSING')
  if key=='1728':
   start=point(*p['before'][:2]);end=point(*p['after'][-2:])
   a=[g for k,g in data if k=='A0013117' and start.Distance(g)<1]
   print('  thin path longest',round(max(g.Length() for g in a),2),'new endpoint gap',round(min(g.Distance(end)for g in a),2))
   print('  endpoint-to-Dongseo center',round(end.Distance(line(model(roads[2126]['a']))),2))
   print('  distance to southern B0014111 from start',round(min(g.Distance(start)for k,g in bld if k=='B0014111' and g.Intersects(old)),2))
   axis=model(roads[2126]['a'])
   print('  R2126 road edges',describe(sections(line(axis),data,16)))
   def at(s,t):
    x,z=axis[2]
    u,v=axis[1] if s<0 else axis[3]
    dx=u-x; dz=v-z; length=math.hypot(dx,dz)*(-1 if s<0 else 1)
    return x+(s*dx-t*dz)/length,z+(s*dz+t*dx)/length
   for label,s,a,b in [('parking',6,-9.07,-6.67),('walk',22,-11.74,-6.67)]:
    poly=polygon([at(i,t) for t,seq in [(a,[-s,0,s]),(b,[s,0,-s])] for i in seq])
    print(' ',label,'clearance',round(min(g.Distance(poly) for _,g in bld),3))

if __name__=='__main__':
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('zip')
 parser.add_argument('scene')
 parser.add_argument('plans',nargs='+')
 args=parser.parse_args()
 scene=json.loads(Path(args.scene).read_text())
 for plan in args.plans:
  print('Plan',Path(plan).name)
  inspect(args.zip,scene,json.loads(Path(plan).read_text()))
