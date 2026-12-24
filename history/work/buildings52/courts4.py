from pathlib import Path
exec(Path('../../buildings52/park4.py').read_text('utf8').split('def parts')[0])
idx=sp.STRtree(B+R+lots)
prior=sp.STRtree([Point(x,z) for x,z,*_ in fac['bays']])
cars=[];lanes=[];paint=[];placed=[]
for b,shape in zip(d['buildings'],B):
 if b[0]!='apartments' or b[14] not in ['부송동 1108','어양동 621','영등동 768-1'] or b[10]<25:continue
 u,v=shape.minimum_rotated_rectangle.centroid.coords[0];a=b[12]%math.pi
 if a>1.571:a-=math.pi
 if abs(a)>.6:continue
 def at(x,z):return [round(u+x*math.cos(a)-z*math.sin(a),2),round(v+x*math.sin(a)+z*math.cos(a),2)]
 w=b[10];off=b[11]*.5+5.5
 for side in [1,-1]:
  if b[14]=='영등동 768-1' and side==1 and v>582:continue
  if b[14]=='어양동 621' and side==1 and v>510:continue
  coords=[at(x,(off+5.8)*side) for x in [-w/2+1,w/2-1]]
  ln=LineString(coords)
  if not len(idx.query(ln.buffer(2.28),predicate='intersects')):lanes.append(coords[0]+coords[1])
  for k in range(1,int(w/2.65)-1):
   x=-w/2+2.65*(k+.5);z=off*side
   if abs(x)<3:continue
   q,r=at(x,z)
   if len(prior.query(Point(q,r),predicate='dwithin',distance=5)):continue
   rect=Polygon([at(x+p,z+e) for p,e in [(-1.24,-2.52),(1.24,-2.52),(1.24,2.52),(-1.24,2.52)]])
   if len(idx.query(rect,predicate='intersects')) or any(abs(o-q)<6 and abs(f-r)<6 and g.intersects(rect) for o,f,g in placed):continue
   paint.append([q,r,round(a,4)]);placed.append((q,r,rect))
   if rng.random()<.65:cars.append([q,r,round(a+math.pi/2*side,4),rng.randrange(15)])
# Keep a circulation aisle between rows.
laneShapes=[LineString(np.array(l).reshape(-1,2)).buffer(2.3) for l in lanes]
t=sp.STRtree(laneShapes)
cars=[a for a in cars if not len(t.query(Point(*a[:2]),predicate='dwithin',distance=2.4))]
paint=[a for a in paint if not len(t.query(Point(*a[:2]),predicate='dwithin',distance=2.4))]
fac['bays']+=paint;fac['parking']+=cars;fac['lanes']=lanes
print('extra',len(paint),len(cars),len(lanes),'total',len(fac['parking']))
trees=read('trees')
cover=sp.STRtree([Point(*a[:2]) for a in paint]+laneShapes)
trees=[a for a in trees if not len(cover.query(Point(*a[:2]),predicate='dwithin',distance=2.5))]
Path('data/trees.json').write_text(json.dumps(trees,separators=(',',':')))
Path('data/fronts.json').write_text(json.dumps(fac,separators=(',',':'),ensure_ascii=False),encoding='utf8')
