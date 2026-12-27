"""Iksan, Hanaro 3-gil. Integrate after the existing slope15 and road transforms."""
from pathlib import Path
import json

_GRADE = r"""
 // Refit the profile across the revised Hanaro 3-gil alignment. Keep the
 // longitudinal trend while attenuating isolated breaks in 5 m data.
 if(!source&&heights13.count>0&&hanaro17.paths[1614]&&hanaro17.paths[2076]){
  const work=[]
  for(const id of [1614,2076]){
   const a=hanaro17.paths[id].after
   const off=ceil(az.at(a[1]-2)),end=floor(az.at(a.at(-1)))
   for(let j=off,k=2;j<=end;j++){
    const z=Z[j]
    while(k<a.length-2&&a[k+1]<z)k+=2
    const c=a[k-2]+(z-a[k-1])*(a[k]-a[k-2])/(a[k+1]-a[k-1])
    const norm=clamp((z-3192)/17,0,1)*clamp((3597-z)/12,0,1)
    if(norm<=0)continue
    const t=ax.at(c),i=floor(t),center=j*n+i
    const h=mix(Y[center],Y[center+1],t-i)
    const s=mix(Y[center+n]+Y[center-n],Y[center+n+1]+Y[center-n+1],t-i)*.5
    const grade=(Y[center+n]-Y[center-n])/(Z[j+1]-Z[j-1])
    const rate=clamp(grade*(a[k]-a[k-2])/(a[k+1]-a[k-1]),-.018,.018)
    for(let l=ceil(ax.at(c-10));l<=ax.at(c+10);l++){
     const key=j*n+l,d=X[l]-c
     const reach=id===2076&&z>3480?7.25:10
     const weight=smooth(clamp((reach-abs(d))/5,0,1))*smooth(norm)
     let target=mix(h,s,.66)+d*rate
     if(id===2076){
      // Blend both approaches to a common crossfall across the T.
      const dx=X[l]+1201.9,dz=z-3460.43
      const b=smooth(clamp((13-abs(dz))/10,0,1))
      target=mix(target,17.006+.023*dx-.049*dz,b)
     }
     if(weight>0)work.push([key,weight*clamp(target-Y[key],-.32,.32)])
    }
   }
  }
  for(const [k,t]of work){Y[k]+=t;split[k]=1}
 }
"""
_PAINT = r"""
// Match the two footways to the surveyed road corridor. Local offset is
// positive on the west side of the north-to-south centreline.
const hanaroInk17=(()=>{
 const path=id=>alongRail(fineRoads.find(r=>r.id===id).a)
 const main=path(1614),tail=path(2076),west=path(1903),east=path(1625)
 const kerbs=[],zebras=[]
 const strip=(offset,width,color)=>{
  const a=[]
  for(const [p,start,end,w] of [[main,4.9,main.len,3.2],[tail,0,14,2.84]]){
   for(let j=0,n=ceil((end-start)/2);j<=n;j++){
    if(j===0&&p===tail)continue
    const [x,z,c,s]=railAt(p,start+(end-start)*j/n)
    const u=offset+Math.sign(offset)*w
    a.push(x-s*u,z+c*u)
   }
  }
  kerbs.push([a,width,color])
 }
 strip(1.14,2.28,'#c8c6bd')
 strip(-.91,1.82,'#c8c6bd')
 strip(1.14,1.74,'#a96759')
 for(const side of [1,-1])strip(.1*side,.20,'#ece4d3')
 const atZ=(path,z)=>{
  const segment=path.seg.find(p=>p.z+p.dz*p.l>=z)
  return segment.s+(z-segment.z)/segment.dz
 }
 // The north junction has three arms. Two more crossings are on the
 // downhill stretch, one at the Dongcheon-ro 1-gil approach.
 for(const [r,s]of [[west,west.len-8.4],[east,8.5],[main,8.5],
                    [main,atZ(main,3408.589)],[tail,atZ(tail,3456.7)]]){
  zebras.push(railAt(r,s))
 }
 return {kerbs,zebras,stop:railAt(tail,atZ(tail,3452.689))}
})()
function paintHanaro17(g){
 g.save()
 g.fillStyle='#f1ecdd'
 for(const [x,z,c,s]of hanaroInk17.zebras){
  g.save();g.translate(x,z);g.rotate(Math.atan2(s,c))
  for(let j=-2.5;j<3;j++)g.fillRect(-1.44,j*.83-.22,2.88,.44)
  g.restore()
 }
 const [x,z,c,s]=hanaroInk17.stop
 g.translate(x,z);g.rotate(Math.atan2(s,c))
 g.fillRect(-.19,.09,.38,2.55)
 g.restore()
}
"""

def transform(engine):
    def once(a,b):
        nonlocal engine
        if engine.count(a)!=1:
            raise ValueError('Check Hanaro 3-gil anchor '+a[:80])
        engine=engine.replace(a,b,1)
    plan=json.loads(Path(__file__).with_name('iksan17.json').read_text())
    payload=json.dumps(plan,separators=(',',':'),ensure_ascii=False)
    key='const namjung14=new URLSearchParams'
    once(key,'const hanaro17='+payload+"""
for(const [id,signature]of [[1614,1955864030],[2076,502873330]]){
 let stamp=7
 for(const c of JSON.stringify(hanaro17.paths[id].after))stamp=(stamp*31+c.charCodeAt(0))>>>0
 if(stamp!==signature)throw Error('Recheck Hanaro grade R'+id)
}
for(const [table,rows]of Object.entries(hanaro17))for(const [id,row]of Object.entries(rows)){
 if(alignment8[table][id])throw Error('Duplicate Hanaro '+table+' '+id)
 alignment8[table][id]=row
}
"""+key)
    once('route.id===176||route.id===564','hanaro17.guides[route.id]||route.id===176||route.id===564')
    key=' // Smooth isolated grade breaks'
    once(key,_GRADE+key)
    once('[1614,2523782614,-1199.63195,3403.51247,.14654,.98920,42,24.39303,-.13064]',
         '[1614,1955864030,-1205.025,3403.5,.09518,.99546,44,24.3185,-.1350]')
    once('   const path=D.roads[id]?.[2]\n   if(!path||CLEAR.roads[id]||alignment8.paths[id])continue',
         '''   const path=id===1614?hanaro17.paths[id].after:D.roads[id]?.[2]
   if(!path||CLEAR.roads[id]||alignment8.paths[id]&&alignment8.paths[id]!==hanaro17.paths[id])continue''')
    once('const f=smooth(clamp((r+5-abs(s))/12,0,1))*smooth(clamp((width-d)/5,0,1))',
         '''const fade=id===1614&&s<0?22:12
     const f=smooth(clamp((r+5-abs(s))/fade,0,1))*smooth(clamp((width-d)/5,0,1))''')
    key='function* streetPasses81(g,x,z,size,overview,density){'
    once(key,_PAINT+key)
    key='  if(b.plain74)continue'
    once(key,"""  if(b.id===1614){
   g.save();g.lineCap='butt'
   for(const [a,w,c]of hanaroInk17.kerbs)line(a,w,c)
   g.restore()
   continue
  }
"""+key)
    key='  if(id===2747&&gunik12)continue'
    once(key,key+'\n  if(id===1614||id===2076)continue')
    key="street(b.a,b.w,b.profile,0,b.id===1701&&seonhwa10?"
    once(key,"street(b.a,b.w,b.profile,0,b.id===1614?'#545657':b.id===1701&&seonhwa10?")
    key=' paintJunctions(g,x,z,size,density)'
    once(key,key+'\n if(density>.48&&near({x:-1220,z:3170,u:-1180,v:3462}))paintHanaro17(g)')
    return engine
