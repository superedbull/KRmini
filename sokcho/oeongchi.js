// Oeongchi. The December GIS extract has two small footprints within the
// south wing but no polygon for the hotel on Daepo-dong 995. Preserve the
// source for audit. Use the public plan and photographs in observations.json
// for an approximate, separate scenic model, never for registry quantities.
// Plan anchors in local metres: port intersection ~2120/1713, pier ~2253/1757,
// approach ~2214/1622, driveway end ~2287/1568. North is decreasing Z.
const resortOverlap=[18042,18043]
for(const i of resortOverlap){
 const b=D.buildings[i]
 if(b?.[14]!=='대포동 641-4'||b[2]<2317||b[2]>2353||abs(b[3]-1618)>8)throw Error('외옹치 외곽 갱신 확인')
}
// Approximate arrival loop. Keep the roadway continuous from the last
// surveyed road segment to the court. Never add this sketch to the network.
const arrivalPath=(()=>{
 const road=D.roads[2602],a=road[2]
 if(road[5]!==15||a.at(-2)!==2287.39||a.at(-1)!==1568.68)throw Error('외옹치 진입도로 재확인')
 const points=[...a.slice(-10),2296,1569,2304,1573,2316,1585,2326,1590,2344,1592,2414,1592]
 const row=[],g=resortDeck
 for(let j=0;j<points.length;j+=2){
  const x=points[j],z=points[j+1]
  const i=max(0,j-2),k=min(j+2,points.length-2)
  const t=Math.atan2(points[k+1]-points[i+1],points[k]-points[i])
  const half=x<2290?7.5:5.25
  const top=g+.16- max(0,2288-x)*.105
  const cross=u=>{
   const X=x-sin(t)*u,Z=z+cos(t)*u
   return [X,max(altitude(X,Z)+.1,top),Z]
  }
  row.push([cross(-half),cross(0),cross(half)])
 }
 return row
})()
function drawArrival(){
 const asphalt=swatch('53585d')
 for(let j=1;j<arrivalPath.length;j++){
  const a=arrivalPath[j-1],b=arrivalPath[j]
  for(const i of [0,1])quad(a[i],b[i],b[i+1],a[i+1],asphalt)
  for(const i of [0,2]){
   const low=([x,y,z])=>[x,min(y-.2,altitude(x,z)-.55),z]
   quad(a[i],low(a[i]),low(b[i]),b[i],grey,.96,i===0?1:-1)
   stroke3(a[i],b[i],.11,stone,4)
  }
 }
}
function arrivalHeight(x,z,h){
 if(x<2220||x>2490||z<1555||z>1642)return h
 if(x>=2288.5&&x<=2489.5&&z>=1556.5&&z<=1641.5)h=max(h,resortDeck+.06)
 for(let j=1;j<arrivalPath.length;j++){
  const a=arrivalPath[j-1][1],b=arrivalPath[j][1],dx=b[0]-a[0],dz=b[2]-a[2]
  const t=clamp(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz),0,1)
  if(hypot(x-a[0]-dx*t,z-a[2]-dz*t)<5.1)h=max(h,mix(a[1],b[1],t))
 }
 return h
}
function drawOeongchi(){
 drawArrival()
 const pale=swatch('f7f3ed'),ash=swatch('bfb7ab'),plinth=swatch('af9c87'),panes=swatch('4e7790')
 const dark=swatch('374d61'),teal=swatch('49bdd5'),rail=swatch('aac5cb'),shadow=swatch('7691a7')
 // Use the approach elevation. Lower floors meet the hillside below the lobby.
 const g=resortDeck
 const slab=(x,z,w,d,y,h,m,cap=m)=>box(x,g+y,z,w,h,d,m,0,w,d,cap)
 slab(2389,1599,201,85,-24,23.7,plinth,ash)
 slab(2389,1599,201,85,-.3,.36,pale,ash)
 // Long south wing, shorter north return and sea-facing eastern connector.
 // One tall lobby and eight guest-room tiers. Keep the balcony frames
 // continuous and draw the recessed glass with planar strips.
 function wing(x,z,w,d,faces){
  const edge=rect(x,g,z,w,d)
  slab(x,z,w,d,0,33,pale)
  slab(x,z,w+.7,d+.7,33,.63,pale)
  slab(x,z,w-7,d-8,33.6,2.4,ash,pale)
  for(const side of faces){
   const e=sectionOf(edge,side),n=round((e.l-1.5)/4.25),spacing=(e.l-1.5)/n
   surface(e,0,g+.27,e.l-1.5,4.2,dark,.09)
   surface(e,0,g+4.65,e.l-.8,27.9,panes,.08)
   for(let j=0;j<=n;j++){
    const u=(j-n/2)*spacing
    surface(e,u,g+4.65,j%6===0?.49:.19,28,pale,.37)
    if(j<n)surface(e,u+spacing*.58,g+4.65,.1,28,dark,.125)
    if(j%2===0)surface(e,u,g+.24,.43,4.48,ash,.14)
   }
   for(let f=0;f<8;f++){
    const y=g+4.65+3.5*f
    surface(e,0,y+.31,e.l-1,.72,shadow,.13)
    surface(e,0,y+.99,e.l-1,.095,rail,.41)
    surface(e,0,y,e.l-.65,.32,pale,.47)
   }
   surface(e,0,g+32.36,e.l,.62,ash,.09)
  }
 }
 wing(2343,1617,100,21,[0,2,3])
 wing(2431,1628,76,21,[0,2,3])
 wing(2478,1596,20,85,[0,1,2,3])
 wing(2442,1565,52,20,[0,2,3])
 slab(2431,1614,76,8,.15,7,panes,pale)
 slab(2399,1616,12,21,0,28,dark)
 // Drive-through court, circular glazed pavilion and two pool decks.
 disk(2429,g+.2,1592,19,16,swatch('53585d'),32)
 disk(2429,g+.25,1592,13,10,stone,32)
 disk(2429,g+.32,1592,11,8,lawn,32)
 const roundHall=(x,z,w,d,y,h,m,cap)=>{
  const top=ring(x,g+y+h,z,w,d,36)
  join(ring(x,g+y,z,w,d,36),top,m);hull(top,cap)
 }
 roundHall(2370,1568,25,14,-13,19,panes,plinth)
 for(let j=0;j<32;j++){
  const a=j*TAU/32,x=2370+25*cos(a),z=1568+14*sin(a)
  stroke3([x,g-12,z],[x,g+6,z],.17,pale,4)
 }
 roundHall(2490,1597,30,31,-25,24.72,plinth,pale)
 disk(2490,g-.22,1597,28,29,teal,40)
 disk(2491,g-.16,1597,17,19,pale,32)
 slab(2320,1547,69,29,-26,23,plinth,pale)
 // Covered link between the outdoor pool and the circular pavilion.
 slab(2358,1547,8,6,-11,9,panes,pale)
 slab(2363,1552,6,13,-11,9,panes,pale)
 for(const [x,z,w,d] of [[2303,1544,14,7],[2330,1549,16,9],[2345,1542,6,5]]){
  disk(x,g-2.89,z,w,d,teal,24)
  for(let j=0;j<6;j++){
   const a=PI*j/6
   const u=x+cos(a)*(w+1.6),v=z+sin(a)*(d+1.4)
   box(u,g-3,v,.14,1.3,.14,plinth)
   spire(u,g-1.76,v,1.2,.81,pale)
  }
 }
 for(let j=0;j<4;j++){
  const x=2324+15*j,z=1637
  slab(x,z,14,17,-4,7.6,ash)
  const a=[x-7,g+3.62,z-9],b=[x+7,g+3.62,z-9],c=[x,g+7,z+9]
  tri(a,b,c,pale)
 }
}
