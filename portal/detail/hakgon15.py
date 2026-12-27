"""Hakgon-ro 12-gil and adjoining lanes. Surveyed road widths are approximated
with tapered spans. July 2026 observations at 9yUH7tfd1bkspHOZ2HRpDg inform
markings and parallel parking. The parked vehicles are illustrative.
"""
from pathlib import Path
import json,re

def transform(engine):
    def replace(a,b):
        nonlocal engine
        if engine.count(a)!=1:raise ValueError('Hakgon anchor '+a[:80])
        engine=engine.replace(a,b)
    plan=json.loads(Path(__file__).with_suffix('.json').read_text())
    if plan['routes'].keys()!=plan['guides'].keys():raise ValueError('Missing Hakgon traffic guide')
    key=re.search(r'^const alignment8=.*$',engine,re.M)[0]
    replace(key,key+"""
const hakgon15=new URLSearchParams(location.search).get('hakgon15')!=='0'
const hakProfile15={}
if(hakgon15){
 const patch="""+json.dumps(plan,ensure_ascii=False,separators=(',',':'))+"""
 for(const key of ['paths','routes','guides'])for(const [id,p] of Object.entries(patch[key])){
  if(alignment8[key][id])throw Error('Duplicate Hakgon correction '+id)
  alignment8[key][id]=p
  if(p.span){
   if(p.span.length*2!==p.after.length)throw Error('Check tapered section R'+id)
   hakProfile15[id]=p.span.flatMap((w,j)=>[p.after[2*j],p.after[2*j+1],w])
  }
 }
}""")
    key='id,profile:id===1376?dongProfile14:CLEAR.widths[id],k,w,name,n,one,trail:'
    replace(key,key.replace('CLEAR.widths[id]','hakProfile15[id]||CLEAR.widths[id]'))
    key='id===1376?dongProfile14[1.5*a+2]:w'
    replace(key,key.replace(':w',':hakProfile15[id]?.[1.5*a+2]??w'))
    key='if(id===2747&&gunik12)continue'
    replace(key,key+'\n  if(id===1938&&hakgon15)continue')
    key='function* streetPasses81(g,x,z,size,overview,density){'
    replace(key,GROUND+'\n'+key)
    key=' if(gunik12&&near(gunik12.road))paintGunik12(g,line,density)'
    replace(key,key+'\n if(hakgon15&&density>.56&&near({x:-4075,z:2620,u:-3930,v:2744}))paintHakgon15(g,line,density)')
    # Keep the planter at the north end of B27743's open apron.
    key="let [x,z]=jungang13&&p.index===12603"
    replace(key,"let [x,z]=hakgon15&&p.index===27743&&id===5010?at(-9.6,.37):jungang13&&p.index===12603")
    key="function patronOffset13(p,index,t,stop){"
    replace(key,key+"""
 if(hakgon15&&p.index===27688&&index===4423)return .46+.05*sin(t)-.055*stop
 if(hakgon15&&p.index===27725&&index===6158)return 1.361+.034*sin(t)-.037*stop""")
    key=' cityTiers.propEnd=ptr'
    replace(key,' if(hakgon15)F.parking.push(...hakCars15)\n'+key)
    return engine

GROUND="""
// The offset is positive on the west side of the southbound approach.
// Station zero is the junction, for both Hakgon-ro 12-gil and Gohyeon-ro.
function hakAt15(id,dist,offset=0){
 const {after:a,span,w}=alignment8.paths[id],origin=id===1658?a.length-6:a.length-4
 const step=dist<0?-2:2
 let d=abs(dist)
 for(let j=origin;j+step>=0&&j+step<a.length;j+=step){
  const dx=a[j+step]-a[j],dz=a[j+step+1]-a[j+1],l=hypot(dx,dz)
  if(d>l){d-=l;continue}
  const sign=step*.5,t=d/l
  const breadth=span?mix(span[j/2],span[(j+step)/2],t):w
  return [a[j]+t*dx-offset*sign*dz/l,a[j+1]+t*dz+offset*sign*dx/l,
    Math.atan2(sign*dz,sign*dx),breadth]
 }
 throw Error('Check Hakgon station '+dist)
}
const hakCars15=hakgon15?[
 [1658,12,1.31,1],[1658,20,1.31,0],[1658,41,1.31,5],[1658,49,1.31,8],
 [1938,22,-1.73,7],[1938,29,-1.73,0],[1938,-14,-1.73,1],[1938,-21,-1.73,6]
].map(([id,s,d,k])=>{
 const [x,z,a]=hakAt15(id,s,d)
 return [x,z,a+(id===1938?PI:0),k]
}):[]
function paintHakgon15(g,line,density){
 g.save();g.lineCap='butt'
 // The two white edge stripes stop before both major junctions.
 for(const side of [-1,1]){
  const xy=[]
  for(let s=4.8;s<=76;s+=2){
   const [, , ,w]=hakAt15(1658,s)
   xy.push(...hakAt15(1658,s,side*(w/2-.18)).slice(0,2))
  }
  line(xy,max(.116,.31/density),'#edece3')
 }
 for(const s of [10,40,-58]){
  const [x,z,a,w]=hakAt15(1938,s)
  g.save();g.translate(x,z);g.rotate(a)
  const half=w/2-.24
  g.beginPath();g.rect(-1.54,-half,3.08,2*half);g.clip()
  g.fillStyle='#e7e6d9';g.fillRect(-1.54,-half,3.08,2*half)
  g.beginPath()
  for(let j=-6;j<=6;j+=1.5){
   g.moveTo(-1.6,j-1.6);g.lineTo(1.6,j+1.6)
  }
  g.lineWidth=.56;g.strokeStyle='#e5b247';g.stroke()
  g.restore()
 }
 g.restore()
}
"""
