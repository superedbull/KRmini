"""Sindong surface estimates from overhead views, drawn below all street passes.
Existing church and annex footprints, parked vehicles and tree rows stay in place.
"""

def transform(engine):
    start='function* streetPasses81(g,x,z,size,overview,density){'
    paint=' if(riverArea)grounds90(near,line,g,density)'
    plant=' cityTiers.propEnd=ptr'
    for anchor in (start,paint,plant):
        if engine.count(anchor)!=1:
            raise ValueError('Check Sindong ground hook '+anchor)
    return (engine.replace(start,SCRIPT+start)
            .replace(paint,paint+'\n if(sindong12.active())sindongPaint12(g,near,line,density)')
            .replace(plant,' if(sindong12.active())sindongTrees12()\n'+plant))


SCRIPT="""
// West parking area and small unpaved yard, surveyed separately from the
// broader park. Keep a buffer around occupied blocks and leave the aisles open.
const sindong12=(()=>{
 const active=()=>[28836,28837,28838,28843].every(i=>roadReviewHolds.has(i))
 const at=(u,v)=>[-2877.5482+(u-320)*.2416,152.3937+(v-418)*.2416]
 const paved=extents([[168,220],[249,226],[243,346],[187,420],[256,396],
   [319,552],[282,603],[130,596]].flatMap(([x,z])=>at(x,z)))
 const yard=extents([-2842.5,155.1,-2842.4,153.6,-2834.5,145.7,-2833.4,145.9,-2828.9,149.8,
  -2815.6,139,-2818.6,139.5,-2820.8,134.9,-2829,137,-2831.5,132.8,-2833.4,133.45,
  -2831.6,134.3,-2830.2,138.5,-2830.9,139.5,-2844.1,143.7,-2845.1,143.1,-2846.8,139.5,
  -2877.7,153,-2857.2,172.8,-2839.5,158.4])
 const park=[
  [-2845,3,-2831,-11,-2822,-5,-2809,-9,-2803,-15,-2792,-16,-2786,-14,-2775,-18,
   -2774,-27,-2713,-32,-2676,7,-2719,25,-2737,34,-2742,23,-2764,27,-2783,34,-2796,45,-2808,26,-2825,31,-2832,20],
  [-2842,47,-2834,42,-2823,54,-2809.5,79,-2813,120.8,-2833,120,-2839,104,
   -2833,99,-2837,89,-2845,90,-2846,73,-2853,64,-2859,62],
  [-2885,9,-2874,16,-2858,20,-2852,28,-2864,24,-2875,34,-2885,45,-2888,54]
 ].map(extents)
 const roads=paintedRoads52.filter(r=>r.u> -2950&&r.x< -2650&&r.v> -56&&r.z<225)
 function clear(x,z,w,h,margin){
  for(const {a,w:width} of roads){
   const m=margin+width/2
   for(let j=2;j<a.length;j+=2)
    if(clipSeg(a[j-2],a[j-1],a[j],a[j+1],x-m,x+w+m,z-m,z+h+m))return false
  }
  return true
 }
 const bays=[]
 function stall(u,v,w,h){
  const [x,z]=at(u,v)
  if(!clear(x,z,w,h,.48))return
  for(const a of [x-.14,x+w+.14])for(const b of [z-.14,z+h+.14])
   if(!withinRing(paved.a,a,b))return
  bays.push([x,z,w,h])
 }
 // Re-evaluate every row against the current rendered widths. Omit the
 // southern row wherever the turning loop leaves insufficient room.
 for(let i=0;i<14;i++)stall(176,230+11.5*i,4.98,11.5*.2416)
 for(let i=0;i<5;i++)stall(152+12*i,569,12*.2416,4.95)
 for(let i=0;i<4;i++)for(const v of [485,506])stall(188+12*i,v,12*.2416,21*.2416)
 for(let i=0;i<3;i++)for(const v of [511,532])stall(258+12*i,v,12*.2416,21*.2416)
 return {active,paved,yard,park,bays,clear,trees:[]}
})()
function sindongTrees12(){
 const {park,clear,trees}=sindong12
 if(trees.length)return
 for(const [n,b] of park.entries()){
  const cap=[36,15,4][n],start=trees.length,a=b.a
  for(let k=1;k<=cap*12&&trees.length-start<cap;k++){
   const seed=k+n*500,x=mix(b.x,b.u,hashUnit(seed*709)),z=mix(b.z,b.v,hashUnit(seed*643))
   const r=1.45+hashUnit(seed*349)*1.22,m=2*r+.32
   if(!withinRing(a,x,z)||hitsLot(x,z,m)||!clear(x-m,z-m,2*m,2*m,.32))continue
   let edge=false
   for(let i=0,j=a.length-2;i<a.length;j=i,i+=2)
    if(clipSeg(a[j],a[j+1],a[i],a[i+1],x-m,x+m,z-m,z+m)){edge=true;break}
   if(edge||trees.some(([u,v,t])=>(x-u)**2+(z-v)**2<1.15*(t+r)**2))continue
   trees.push([x,z,r])
  }
 }
 TREES.push(...trees)
}
function sindongPaint12(g,near,line,density){
 if(!near({x:-2925,z:-34,u:-2674,v:199}))return
 const {park,paved,yard,bays}=sindong12
 function patch(b,base,light,dark,radius,count){
  if(!near(b))return
  g.save();line(b.a,0,base,true);g.clip()
  for(let j=1;j<=count;j++){
   const x=mix(b.x,b.u,hashUnit(677*j)),z=mix(b.z,b.v,hashUnit(191*j))
   g.fillStyle=j%2?light:dark
   g.beginPath();g.arc(x,z,radius*(.28+.72*hashUnit(j*881)),0,TAU);g.fill()
  }
  if(density>1.15){
   for(let j=1;j<=count*4;j++){
    g.fillStyle=j%2?'#fffde018':'#25261e16'
    g.fillRect(mix(b.x,b.u,hashUnit(j*119)),mix(b.z,b.v,hashUnit(j*227)),.26,.19)
   }
  }
  g.restore()
 }
 for(const b of park)patch(b,'#93ac78','#dee99b21','#375b3c14',8,90)
 patch(yard,'#c7c5b9','#fcf7dc17','#827f6819',2.3,76)
 patch(paved,'#434849','#aeb4b40c','#1719180f',3.4,65)
 if(!near(paved)||density<.5)return
 g.save()
 g.lineWidth=clamp(.53/density,.105,.23)
 g.strokeStyle='#f5f4e3d9';g.lineJoin='round'
 g.beginPath()
 for(const [x,z,w,h] of bays)g.rect(x,z,w,h)
 g.stroke();g.restore()
}
"""
