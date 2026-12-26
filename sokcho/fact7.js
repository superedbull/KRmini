// Ddeokbatjae-ro 1-gil remains at ground level, including beneath the
// Donghae Expressway. The motorway has no traffic route in this dataset.
const fact7Street=(()=>{
 const bounds={x:86,z:2489,u:1067,v:3210}
 function splitDeck(b){
  const a=b.a
  if(a[18]!==201.89||a[22]!==154.4)throw Error('동해고속도로 교량 재확인')
  return [a.slice(0,20),a.slice(22)].map(line=>({...b,...extents(line)}))
 }
 // Match the bridge marking offsets exactly on the two ground approaches.
 // Stroke the separate pieces only, never the gap over the lower street.
 function approach(a,stroke,hair){
  stroke(a,0,.7,'#d2d4c8')
  for(const s of [-1,1]){
   stroke(a,s*10.16,Math.max(hair,.18),'#f8f4e8')
   stroke(a,s*5.3,Math.max(hair,.15),'#f8f4e8',[3.4,3.4])
  }
 }
 function draw(g,stroke,density){
  if(density<=.55||sourceWidths)return
  const {j,fork,lower,elbow,south,dam}=ST.fact7
  const white='#fff9ea',gold='#efb745'
  g.save();g.lineCap='butt'
  // The lower road has paired yellow lines. The corner by the factory
  // loses its centre marking, with only a short broken guide.
  for(const id of [dam,lower]){
   const a=D.roads[id][2]
   for(const s of [-1,1])stroke(a,s*.17,.13,gold)
  }
  for(const id of [elbow,south]){
   const a=D.roads[id][2]
   stroke(a,0,.62,roadAsphalt)
  }
  stroke([882.25,2604.47,886.32,2608.41,890.65,2610.9,895.24,2611.98],0,.14,white,[1.1,2.3])
  // South-west approach, local +X faces the factory. Flush stripe
  // markings form the island visible from the reservoir, not a barrier.
  const a=Math.atan2(j[1]-fork[1],j[0]-fork[0])
  g.translate(...j);g.rotate(a);g.fillStyle=roadAsphalt
  g.fillRect(-32.9,-5.23,35.8,10.46)
  g.fillStyle=white
  for(let i=-5;i<=5;i++)g.fillRect(-9.17,i*.95-.239,3.74,.48)
  g.fillRect(-10.75,.97,.42,4.06)
  for(const s of [-1,1]){
   stroke([-31,0,-20,s*1.32,-9.8,s*1.55],0,.15,gold)
   stroke([-18,2.91,-15.12,2.91,-15.12,2.91+s*1.03],0,.21,white)
   stroke([-15.6,2.91+s*.62,-15.12,2.91+s*1.15,-14.64,2.91+s*.62],0,.19,white)
  }
  for(let i=0;i<5;i++){
   const u=-11.04-2.44*i,h=1.31-i*.073
   stroke([u,-h,u-1.85,0,u,h],0,.14,gold)
  }
  g.restore()
 }
 // The two cut ends and the middle knot are source points of R668.
 // Interpolate to the terrain at the abutments, clearing the lower road.
 function deck(){
  const asphalt=swatch('565d62'),green=swatch('276452'),pale=swatch('d2d4c8')
  const white=swatch('f8f4e8'),edge=swatch('858b87')
  const road=D.roads[668][2],count=56
  const line=t=>{
   const j=t<=.5?18:20,f=t<=.5?t*2:t*2-1
   const x=road[j]+f*(road[j+2]-road[j]),z=road[j+1]+f*(road[j+3]-road[j+1])
   return [x,z]
  }
  const sample=(t,u)=>{
   const [x,z]=line(t),[a,b]=line(t-.04),[c,d]=line(t+.04),l=Math.hypot(c-a,d-b)
   return [x+(b-d)/l*u,z+(c-a)/l*u]
  }
  const crown=Math.max(...[-11,0,11].map(u=>altitude(...sample(.5,u))))+10.4
  const station=t=>{
   const side=t<.5?0:1,r=1-Math.abs(2*t-1)
   return (u,h=0)=>{
    const [x,z]=sample(t,u)
    const y=altitude(...sample(side,u))*(1-r)+crown*r
    return [x,Math.max(y,altitude(x,z))+.09+h,z]
   }
  }
  for(let i=0;i<count;i++){
   const from=station(i/count),to=station((i+1)/count)
   const strip=(u,w,h,m)=>quad(from(u-w/2,h),from(u+w/2,h),to(u+w/2,h),to(u-w/2,h),m)
   for(const s of [-1,1]){
    const v=s*11
    strip(s*5.5,11,0,asphalt)
    strip(s*10.16,.18,.05,white)
    if(i%2===0)strip(s*5.3,.15,.05,white)
    quad(from(v,0),to(v,0),to(v,-1.53),from(v,-1.53),green,1,s)
    quad(from(v,0),to(v,0),to(v,.95),from(v,.95),pale,1,-s)
    strip(v,.38,.96,pale)
    if(i===21||i===35){
     const [x,y,z]=from(s*7)
     const low=altitude(x,z)-1
     // Bury each pier cap in the 1.52 m deck, including the uphill edge.
     box(x,low,z,2.24,y-low-.82,2.24,edge)
    }
   }
   quad(from(-11,-1.52),from(11,-1.52),to(11,-1.52),to(-11,-1.52),edge,.7,-1)
   strip(0,.7,.08,pale)
  }
 }
 function build(){
  deck()
  if(sourceWidths)return
  const grey=swatch('969995'),deep=swatch('53595b'),teal=swatch('286f79')
  const green=swatch('59935e'),red=swatch('a34039'),brown=swatch('765d4e')
  // Silver panel cladding and two low vents beside Bangchuk-gil.
  const i=18705,b=D.buildings[i],base=roofs[i]-b[4]
  const rim=Array.from({length:b[13]},(_,j)=>[b[8][j*2],base,b[8][2*j+1]])
  for(const j of [0,1]){
   const e=sectionOf(rim,j)
   surface(e,0,base+.19,e.l,9.12,grey,.21)
   for(let k=0;k<14;k++)surface(e,0,base+.47+k*.62,e.l,.035,deep,.23)
   if(j===0)for(const s of [-1,1])surface(e,s*2.65,base+2.12,1.81,1.08,deep,.27)
  }
  // Preserve the irregular roof outline on the far side of the street.
  const id=18781,r=D.buildings[id]
  for(let k=0;k<r[9].length;k+=3){
   const pts=r[9].slice(k,k+3).map(j=>[r[8][j*2],roofs[id]+.16,r[8][j*2+1]])
   tri(...pts,red)
  }
  // Fence beside the grey warehouse and the blue panel wall.
  for(let j=0;j<10;j++){
   const x=906+j*2.76,z=2600.6-j*1.49,h=altitude(x,z)
   box(x,h-.3,z,.11,1.8,.11,green)
   for(const y of [.47,1.14])box(x,h+y,z,3.2,.1,.1,green,-.495)
  }
  for(let j=0;j<4;j++){
   const x=894+j*3.08,z=2619.5,h=altitude(x,z)
   box(x,h-.28,z,3.03,1.61,1.31,grey)
  }
  // Reservoir parapet, followed by the brown stepped wall on the uphill
  // side beyond the bridge. Bases use the current terrain grid.
  const dam=D.roads[ST.fact7.dam][2]
  for(let i=0;i<8;i+=2){
   const dx=dam[i+2]-dam[i],dz=dam[i+3]-dam[i+1],l=Math.hypot(dx,dz)
   const start=i===0?29:0,n=Math.ceil((l-start)/3.35),step=(l-start)/n
   for(let k=0;k<n;k++){
    const t=(start+(k+.5)*step)/l
    const x=dam[i]+dx*t-5.4*dz/l,z=dam[i+1]+dz*t+5.4*dx/l,h=altitude(x,z)
    box(x,h-.31,z,.145,1.53,.145,deep)
    for(const y of [.61,1.05])box(x,h+y,z,step+.05,.088,.1,teal,Math.atan2(dz,dx))
   }
  }
  for(let j=0;j<16;j++){
   const x=196+j*2.86,z=3088.67-j*1.53,h=altitude(x,z)
   box(x,h-.66,z,3.37,4.74-.21*j,1.14,brown,-.49)
  }
 }
 return {bounds,splitDeck,approach,draw,build}
})()
