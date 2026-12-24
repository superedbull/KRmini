from pathlib import Path
import json, numpy as np, shapely as sh
read=lambda k:json.loads(Path('data/'+k+'.json').read_text('utf8'))
D=read('district')
houses=[sh.Polygon(np.array(b[8][:2*b[13]]).reshape(-1,2)).buffer(0) for b in D['buildings']]
index=sh.STRtree(houses)
def coords(a):return np.array(a).reshape(-1,2)
def trim(lines,w):
 out=[]
 for a in lines:
  l=sh.LineString(coords(a))
  for k in index.query(l,predicate='dwithin',distance=w):
   l=l.difference(houses[k].buffer(w,quad_segs=12))
  for t in sh.get_parts(l):
   if t.length<6:continue
   assert not len(index.query(t,predicate='dwithin',distance=w-.1))
   out.append(np.round(t.coords,2).ravel().tolist())
 return out
lanes=trim([
 [-1366,513,-1334,513,-1257,510,-1240,508,-1136,504,-1112,503],
 [-1340,568,-1255,564,-1234,562,-1137,558,-1108,557],
 [-1311,620,-1245,615,-1190,613,-1124,610,-1104,609],
 [-1266,472,-1241,507,-1237,518,-1245,532,-1244,552,-1239,573,-1246,600,-1254,629],
 [-1182,615,-1176,621,-1176,641,-1170,654],
 [-526,454,-507,487,-431,486,-386,484],
 [-517,534,-497,539,-432,537,-369,536],
 [-494,590,-453,589,-424,589,-355,586],
 [-482,641,-412,640,-344,637],
 [-512,474,-512,549,-502,587,-484,627,-482,643],
 [-452,456,-437,488,-433,537,-427,574,-421,594,-412,632],
 [-1183,411,-1180,431,-1176,439,-1138,437,-1133,433,-1134,408],
 [-1116,414,-1126,414,-1126,445,-1114,445],
 [-139,759,-159,771,-141,806,-121,853,-115,879,-106,893,-96,913],
 [-116,882,-98,873,-80,884]
 ],2.62)
paths=trim([
 [-266,700,-238,692,-222,687,-209,696,-198,696,-191,689,-192,680,-202,672,-213,674,-223,686,-215,704,-208,722,-202,749,-193,779],
 [-254,583,-246,611,-242,633,-247,646,-253,658,-244,669,-230,667,-218,657,-208,636],
 [-233,662,-221,688,-206,706,-181,702,-165,690],
 [-238,752,-215,745,-193,740,-169,733,-162,727],
 [-195,693,-181,717,-180,744,-161,765],
 [44,-6,67,-14,87,-30,99,-38,117,-35,130,-40],
 [50,-48,72,-43,99,-38,110,-15,103,13,111,38,134,54],
 [98,-80,96,-55,99,-38,78,-24,74,4,65,31,62,62],
 [76,4,99,11,131,3],
 [70,49,103,40,121,41,143,38],
 [114,-25,121,-10,121,4,130,21,136,51]
 ],1.78)
F=read('fronts')
side=sh.STRtree([sh.LineString(coords(r)) for r in lanes+paths])
def clean(a):return [r for r in a if len(side.query(sh.Point(*r[:2]),predicate='dwithin',distance=3.7))==0]
out=dict(lanes=lanes,paths=paths,clearBays=[i for i,r in enumerate(F['bays']) if not clean([r])],clearCars=[i for i,r in enumerate(F['parking']) if not clean([r])],clearTrees=[i for i,r in enumerate(read('trees')) if not clean([r])])
print({k:len(v) for k,v in out.items()})
Path('data/observations.json').write_text(json.dumps(out,separators=(',',':')))
