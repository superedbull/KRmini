"""Apply Ma-dong and Inhwa-dong as one checked overlay on the edition-15 map."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent
def transform(engine,plan=None):
 if plan is None:plan=json.loads((root/'iksan16.json').read_text())
 def once(a,b):
  nonlocal engine
  assert engine.count(a)==1,(a,engine.count(a));engine=engine.replace(a,b)
 src=json.dumps(plan,separators=(',',':'),ensure_ascii=False)
 key='const namjung14=new URLSearchParams'
 once(key,"""const madong16="""+src+"""
for(const [table,rows]of Object.entries(madong16))for(const [id,row]of Object.entries(rows)){
 if(alignment8[table][id])throw Error('Recheck Ma-dong road '+table+' '+id)
 alignment8[table][id]=row
}
"""+key)
 key="if(typeof SETBACKS!=='undefined')for(let [i,[u,v,w,d]] of Object.entries(SETBACKS)){"
 once(key,"""// On the south side of Seonhwa 1-ro 3-gil the source survey matches
// the paired roof outline. Discard only the old automatic offsets.
for(const [id,x,z,u,v] of [[102,-1525.81,2153.62,-2.9713,-6.2907],[103,-1533.54,2155.89,-2.7736,-5.8721]]){
 const b=D.buildings[id]
 if(b[14]!=='마동 54-3'||b[2]!==x||b[3]!==z||SETBACKS[id]?.join()!==[u,v,1,1].join())throw Error('Recheck Ma-dong B'+id)
 delete SETBACKS[id]
}
"""+key)
 once('route.id===176||route.id===564','madong16.guides[route.id]||route.id===176||route.id===564')
 once('if(pyeong15.paths[id]?.profile){\n   const profile=pyeong15.paths[id].profile','if(revised?.profile){\n   const profile=revised.profile')
 once('||pyeong15.paths[b.id]?.profile||','||alignment8.paths[b.id]?.profile||')
 # Remove default four-lane markings on the industrial access roads.
 key='  if(id===2747&&gunik12)continue'
 once(key,key+'\n  if(madong16.paths[id])continue')
 key=' paintJunctions(g,x,z,size,density)'
 once(key,key+"""
 // Unsignalised crossings on the west approaches to Mokcheon-ro 16-gil.
 if(density>.48)for(const b of segments)if(b.id===1526||b.id===1509){
  // R1509 has a 3.90 m tie into the existing eastern street. Place
  // the crossing on the long straight approach before that short tie.
  const a=b.a,i=b.id===1526?a.length-12:a.length-4
  const x=a[i],z=a[i+1],angle=Math.atan2(z-a[i-1],x-a[i-2])
  const d=b.id===1526?12.27:12.27-hypot(x-a[i+2],z-a[i+3])
  g.save();g.translate(x,z);g.rotate(angle);g.fillStyle='#eeeada'
  for(let j=-3;j<=3;j++)g.fillRect(-d,j-.27,3.54,.54)
  g.restore()
 }
""")
 # Keep both canopies of B17765 and B17766 entirely above the sidewalk.
 key='     if(r>0&&p.index===26661&&id===8491)r=.15'
 once(key,"""     if(r>0&&p.index===17765&&id===8485)r=-.41
     if(r>0&&p.index===17766&&id===7435)r=-.58
"""+key)
 # Preserve each planter by turning it around its own shop corner.
 key="   if(typeof gunikHit79==='function'&&gunikHit79(x,z,.45))continue"
 once(key,"""   if(p.index===17099&&id===7017){[x,z]=at(7.68,-.12);y=altitude(x,z)}
   if(p.index===17109&&id===4611){[x,z]=at(6.24,-.6);y=altitude(x,z)}
   if(p.index===17126&&id===5118){[x,z]=at(6.24,-.12);y=altitude(x,z)}
   if(p.index===17757&&id===5375){[x,z]=at(9.36,-.48);y=altitude(x,z)}
"""+key)
 key='// All six ends are west of the base raster'
 once(key,"""// Keep the parking row, cars and park trees clear of the renewed lanes.
for(const [list,x,z,dx,dz] of [
 [F.bays,-1721.98,2207.87,.53,-1.75],[F.parking,-1721.98,2207.87,.53,-1.75],
 [F.bays,-1724.49,2207.11,.53,-1.75],[F.parking,-1724.49,2207.11,.53,-1.75],
 [TREES,-1694.74,2210.43,-.21,-4.24],[TREES,-1702.4,2208.12,-.10,-1.95],
 [TREES,-1725.38,2201.2,-.48,-.48],[TREES,-3042.36,3851.17,-.12,2.88],
 [TREES,-3375.45,3695.99,0,-.24],[TREES,-3359.45,3701.73,0,-.48],
 [TREES,-1491.64,2132.73,-.06,-4.11],[TREES,-1514.52,2140.29,-1.66,-3.58]
]){
 const t=list.find(p=>p[0]===x&&p[1]===z)
 if(!t)throw Error('Recheck Ma-dong prop '+x+','+z)
 t[0]+=dx;t[1]+=dz
}

"""+key)
 return engine
