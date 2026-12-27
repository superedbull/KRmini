"""Songman Welfare Hall and Gunik-ro 14-gil with the south car park.
Map, aerial and survey alignment are approximations. Keep the registration of
each source road and the footpath where the smaller lane leaves Baesan-ro.
"""
import json
from pathlib import Path

def transform(engine):
    def replace(a,b):
        nonlocal engine
        if engine.count(a)!=1:raise ValueError('Review Songman anchor '+a[:65])
        engine=engine.replace(a,b,1)
    plan=json.loads(Path(__file__).with_suffix('.json').read_text())
    if plan['guides'].keys()!=plan['routes'].keys():raise ValueError('Check Songman guides')
    key='const hakProfile15={}'
    replace(key,key+"""
const songman16=new URLSearchParams(location.search).get('songman16')!=='0'
const songmanPlan16="""+json.dumps(plan,separators=(',',':'),ensure_ascii=False)+"""
if(songman16){
 for(const key of ['paths','routes','guides'])for(const [id,p] of Object.entries(songmanPlan16[key])){
  if(alignment8[key][id])throw Error('Duplicate Songman correction '+id)
  alignment8[key][id]=p
  if(!p.span)continue
  if(p.span.length*2!==p.after.length)throw Error('Check Songman R'+id)
  hakProfile15[id]=p.span.flatMap((w,j)=>[p.after[j*2],p.after[j*2+1],w])
 }
}
""")
    key="const gates52=typeof gateRoadPaint52"
    replace(key,"""// Retain the northeastern leg of the fork. Do not re-index the source roads.
if(songman16){
 const {id,name,a,w}=songmanPlan16.branch
 if(fineRoads.some(r=>r.id===id))throw Error('Check Gohyeon-ro 5-gil branch')
 const walk=fineRoads.find(r=>r.id===2056)
 walk.trail=true;walk.k='footway'
 fineRoads.splice(fineRoads.findIndex(r=>r.w>w),0,{id,name,k:'service',w,...extents(a),n:0,one:0,trail:false})
}
"""+key)
    replace('const tag=D.roads[road.id][5]', 'const tag=D.roads[road.id]?.[5]')
    key='route.id===193)&&!route.pilot)'
    replace(key,'route.id===193||songman16&&(route.id===499||route.id===330||route.id===511))&&!route.pilot)')
    key='  if(id===1938&&hakgon15)continue'
    replace(key,key+'\n  if(songman16&&(id===1586||id===1496))continue')
    key='function* streetPasses81(g,x,z,size,overview,density){'
    replace(key,GROUND+'\n'+key)
    key=' if(gunik12&&near(gunik12.road))paintGunik12(g,line,density)'
    replace(key,key+'\n if(songman16&&near({x:-4200,z:2480,u:-4130,v:2627}))paintSongman16(g,line,density)')
    key=' cityTiers.propEnd=ptr'
    replace(key,' if(songman16)songmanObjects16()\n'+key)
    return engine

GROUND="""
// R1586 runs north, R1496 west and R1920 south from their common crossing.
function songmanAt16(id,s,d=0){
 const {after:a}=songmanPlan16.paths[id],dir=s<0?-2:2
 let len=abs(s)
 for(let i=id===1496?4:0;i+dir>=0&&i+dir<a.length;i+=dir){
  const u=a[i],v=a[i+1],x=a[i+dir]-u,z=a[i+dir+1]-v,l=hypot(x,z)
  if(len>l){len-=l;continue}
  const c=x/l*(dir/2),t=z/l*(dir/2)
  return [u+x*len/l-t*d,v+z*len/l+c*d,Math.atan2(t,c)]
 }
 throw Error('Check Songman station '+s)
}
const songmanPark16=songman16?[
 [16,3.16,0],[23,3.16,5],[31,3.16,1],[51,3.32,8],[59,3.32,6],
 [14,-3.1,5],[22,-3.1,1],[43,-3.32,7],[51,-3.32,0]
].map(([s,d,col])=>{
 const [x,z,a]=songmanAt16(1586,s,d)
 return [x,z,a+(d<0?PI:0),col]
}):[]
function paintSongman16(g,line,density){
 const point=(id,s,d)=>songmanAt16(id,s,d).slice(0,2)
 g.save();g.lineCap='butt'
 // The west pavement only follows the wide southern section.
 const stripe=(lo,hi,d,w,m)=>{
  const pts=[]
  for(let s=lo;s<=hi;s++)pts.push(...point(1586,s,d))
  line(pts,w,m)
 }
 stripe(8,65,-4.96,.83,'#c7c4b9')
 stripe(8,65,-4.52,.14,'#e6e2da')
 for(const d of [-1,1]){
  const verge=[]
  for(const [s,k] of [[5,2.23],[12.2,2.23],[12.2,3.76],[5,3.76]])verge.push(...point(1920,s,d*k))
  line(verge,0,'#83975a',true)
 }
 stripe(9,69,0,max(.14,.33/density),'#efb937')
 stripe(77,97,0,max(.14,.33/density),'#efb937')
 if(density>.75){
  for(const [id,s,n] of [[1586,6.41,9],[1496,-7.15,7],[1496,7.15,7]]){
   const [x,z,a]=songmanAt16(id,s)
   g.save();g.translate(x,z);g.rotate(a);g.fillStyle='#f0ede4'
   for(let j=0;j<n;j++)g.fillRect(-1.37,(j-(n-1)/2)*.937-.246,2.74,.492)
   g.restore()
  }
  const [x,z,a]=songmanAt16(1920,6.68)
  g.save();g.translate(x,z);g.rotate(a)
  g.beginPath();g.rect(-1.31,-1.89,2.62,3.78);g.clip()
  g.fillStyle='#efecde';g.fillRect(-1.31,-1.89,2.62,3.78)
  g.beginPath()
  for(let i=-4;i<=4;i++){g.moveTo(-1.36,i*1.19-1.36);g.lineTo(1.36,i*1.19+1.36)}
  g.lineWidth=.44;g.strokeStyle='#e2af46';g.stroke();g.restore()
 }
 g.restore()
}
function songmanObjects16(){
 const tree=TREES.find(([x,z,r])=>x===-4184.5&&z===2608.37&&r===1.55)
 if(tree){tree[0]=-4187.21;tree[1]=2607.6}
 else if(!TREES.some(([x,z])=>x===-4187.21&&z===2607.6))throw Error('Check Songman parking entrance tree')
 F.parking.push(...songmanPark16.filter(p=>!F.parking.includes(p)))
 const concrete=swatch('afafa6'),cap=swatch('dddace')
 for(const d of [-1,1])for(const s of [6.23,8.63,11.03]){
  const [x,z,a]=songmanAt16(1920,s,2.46*d),y=altitude(x,z)
  box(x,y-.28,z,2.41,1.19,.25,concrete,a)
  box(x,y+.91,z,2.41,.092,.32,cap,a)
 }
}
"""
