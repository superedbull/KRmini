"""R2747 markings from the west junction. Distances follow the displayed road."""

def transform(engine):
    anchor = 'function* streetPasses81(g,x,z,size,overview,density){'
    lane = "  if(trail||w<5.8&&name!=='무왕로20길')continue"
    hook = ' paintJunctions(g,x,z,size,density)'
    street = 'function streets(){'
    for text in (anchor, lane, hook, street):
        if engine.count(text) != 1:
            raise ValueError('Recheck R2747 paint hook ' + text)
    # Keep existing blacktop and west junction arrows. Replace lane paint once.
    return engine.replace(anchor, PAINT + anchor).replace(
        lane, '  if(id===2747&&gunik12)continue\n' + lane).replace(
        hook, ' if(gunik12&&near(gunik12.road))paintGunik12(g,line,density)\n' + hook).replace(
        street, street + '\n gunikMedian12()')


PAINT = r"""
// Shared ground texture, with no raised duplicate pavement. Trace both alley
// crossings away from the boulevard. All positions are visual estimates.
const gunik12=(()=>{
 const find=id=>fineRoads.find(r=>r.id===id)
 const road=find(2747),north=find(2902),south=find(3180)
 if(road?.w!==13.2||road.n!==4||road.profile||road.one||!north||!south)return
 function trace({a},reverse){
  const points=[]
  for(let i=0;i<a.length;i+=2)points.push([a[i],a[i+1]])
  if(reverse)points.reverse()
  let d=0
  const spans=[]
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[X,Z]=points[i],dx=X-x,dz=Z-z,L=hypot(dx,dz)
   spans.push({x,z,c:dx/L,s:dz/L,start:d,end:d+L});d+=L
  }
  const point=(p,u,t)=>[p.x+p.c*(u-p.start)-p.s*t,p.z+p.s*(u-p.start)+p.c*t]
  const at=(u,t)=>point(spans.find(p=>p.end>=u),u,t)
  function path(lo,hi,t=0){
   const a=[...at(lo,t)]
   for(let i=1;i<spans.length;i++){
    const p=spans[i-1],q=spans[i]
    if(q.start<=lo||q.start>=hi)continue
    // Join the parallel offsets along their common angle bisector.
    const f=t/(1+p.c*q.c+p.s*q.s)
    a.push(q.x-(p.s+q.s)*f,q.z+(p.c+q.c)*f)
   }
   return a.concat(at(hi,t))
  }
  return {d,at,path}
 }
 const {path,d,at}=trace(road,true)
 if(abs(d-337.24)>.5||hypot(...at(78.76,0).map((v,i)=>v-south.a.at(i-2)))>.5||
    hypot(...at(132.25,0).map((v,i)=>v-north.a[i]))>.5)return
 const ink=[],median=[],walks=[],symbols=[],white='#f7f2df',gold='#edb745'
 // End just before the eastbound stop bar. The western intersection has
 // its own zebra stripes and arrows. Leave both visible on the approach.
 const base=[[path(13.9,190.2),road.w-.18,'#ab6559']]
 ink.push([[...at(190.5,.36),...at(190.5,6.26)],.39,white])
 for(const side of [-1,1]){
  for(const [a,b] of [[13.9,73.9],[92.74,104.8],[122.1,123.8],[190.5,211],[220,d-4]])
   ink.push([path(a,b,side*.155),.14,gold])
  const [left,right]=side<0?[127.25,141.25]:[74.76,85.76]
  for(const [a,b] of [[13.9,left],[right,211],[220,d-4]])
   ink.push([path(a,b,side*6.29),.14,gold])
  for(const [a,b] of [[14,190],[191,211],[220,d-4]])
   for(let u=a;u<b-.5;u+=8.1)ink.push([path(u,min(u+3.1,b),side*3.3),.15,white])
 }
 // The painted pedestrian refuge has no poles through it.
 for(const [a,b] of [[73.9,92.74],[104.8,122.1],[123.8,174],[174.4,190.2]]){
  const island=a===104.8
  ink.push([path(a,b),.62,gold],[path(a+.23,b-.23),.39,island?'#e1d6c3':'#7d776e'])
 }
 // Leave physical gaps where the two side road axes meet this road.
 for(const [a,b] of [[73.9,76.4],[81.3,92.74],[123.8,128.7],[136.1,174],[174.4,190.2]]){
  const n=ceil((b-a)/2.6)
  median.push(Array.from({length:n+1},(_,i)=>at(a+.24+i*(b-a-.48)/n,0)))
 }
 for(const [r,rev,u,n] of [[south,true,10.9,4],[north,false,12.3,6]]){
  const cross=trace(r,rev),step=(r.w-.42)/n
  for(let i=0;i<n;i++)walks.push([cross.path(u-1.42,u+1.42,(i+.5-n/2)*step),step*.58,i%2?white:gold])
 }
 for(const t of [1.65,4.95]){
  const shape=(s,lane,pts)=>pts.flatMap(([u,v])=>at(s+u,lane+v))
  symbols.push([shape(182.5,t,[[-2,0],[0,-.62],[2,0],[0,.62],[-2,0]]),.17,white])
  symbols.push([shape(119,-t,[[-2.25,0],[-.58,-.69],[-.92,-.17],[2.05,-.17],
    [2.05,.17],[-.92,.17],[-.58,.69]]),0,white,true])
 }
 return {road,base,ink,median,walks,symbols}
})()
function paintGunik12(g,line,density){
 const {base,ink,walks,symbols}=gunik12
 g.save();g.lineCap='butt';g.lineJoin='round'
 for(const args of base)line(...args)
 g.globalAlpha=smooth(clamp((density-.15)/.8,0,1))
 for(const args of ink)line(...args)
 for(const args of walks)line(...args)
 for(const args of symbols)line(...args)
 g.restore()
}
// Terrain-following twin rails on the central divider only.
function gunikMedian12(){
 if(!gunik12)return
 const dark=paint('383a3c'),gold=paint('f9c744')
 for(const run of gunik12.median){
  for(let i=0;i<run.length;i++){
   const [x,z]=run[i],y=altitude(x,z)
   box(x,y-.04,z,.12,.76,.12,dark)
   box(x,y+.72,z,.12,.135,.12,gold)
   if(!i)continue
   const [u,v]=run[i-1],dx=x-u,dz=z-v,f=.032/hypot(dx,dz),h=altitude(u,v)
   const row=t=>[[u+dz*f,h+t,v-dx*f],[x+dz*f,y+t,z-dx*f],
      [x-dz*f,y+t,z+dx*f],[u-dz*f,h+t,v+dx*f]]
   for(const lift of [.3,.6]){
    const hi=row(lift+.066)
    join(row(lift),hi,dark);quad(...hi,dark)
   }
  }
 }
}
"""
