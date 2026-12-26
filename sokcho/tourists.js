// Simulated walking party on the east pavement of Donghae-daero.
// The visitors and timings are illustrative. Distances are local metres.
// A thin closed loop keeps the last person following the guide through both turns.
const guidedWalk=(()=>{
 const road=D.roads[2562],line=road[2]
 if(road[1]!=='동해대로'||!line.includes(2017.43))throw Error('동해대로 산책 구간 좌표 재확인')
 const offset=widthOf(road[0],road[1],line)*.5+1.22
 const north=3697,south=3754,length=south-north,r=.48,arc=PI*r,lap=2*(length+arc)
 function roadX(z){
  let j=2
  while(j+2<line.length&&line[j+1]<z)j+=2
  return mix(line[j-2],line[j],(z-line[j-1])/(line[j+1]-line[j-1]))
 }
 // Smooth the normal across the centreline vertices to avoid jumps in position.
 function position(s){
  s=(s%lap+lap)%lap
  let z,side
  if(s<length){z=north+s;side=-r}
  else if(s<length+arc){const a=(s-length)/r;z=south+r*sin(a);side=-r*cos(a)}
  else if(s<2*length+arc){z=south-(s-length-arc);side=r}
  else{const a=(s-2*length-arc)/r;z=north-r*sin(a);side=r*cos(a)}
  const dx=(roadX(z+4)-roadX(z-2))/6
  return [roadX(z)+(offset+side)*hypot(1,dx),z]
 }
 const members=[
  [0,1.04,swatch('f7ac21'),kitA,0],
  [1.92,.98,busTeal,cream,nut],
  [3.35,1.01,kitB,0,steel],
  [4.65,.91,swatch('e45d89'),white,0],
  [6.14,1.06,swatch('5d5196'),gold,black],
  [7.47,.96,brick,0,0],
  [8.92,1,swatch('3d9373'),kitB,nut],
  [10.4,.93,cream,red,steel]
 ]
 const distance=t=>33.7+t*1.14+.23*sin(t*.65)
 return {members,distance,position,flag:swatch('fb1535')}
})()
function tourCenter(t){
 const {members,distance,position}=guidedWalk,s=distance(t)
 let x=0,z=0
 for(const [gap] of members){const [u,v]=position(s-gap);x+=u;z+=v}
 return [x/members.length,z/members.length]
}
function drawGuidedTour(t){
 if(!eye&&scale<.72)return
 const {members,distance,position,flag}=guidedWalk,s=distance(t)
 for(const [i,[gap,size,coat,cap,pack]] of members.entries()){
  const d=s-gap+.065*sin(.88*t+i*1.57),[x,z]=position(d)
  if(!showObject(x,z,i?2:4))continue
  const [x0,z0]=position(d-.1),[x1,z1]=position(d+.1)
  const a=Math.atan2(z1-z0,x1-x0),ca=cos(a),sa=sin(a)
  const phase=d*TAU/(1.3*size)+i*1.2,beat=sin(phase),lift=.032*abs(beat),y=altitude(x,z)+.044
  const pt=(u,h,v)=>[x+(u*ca-v*sa)*size,y+h*size,z+(u*sa+v*ca)*size]
  const detail=eye?hypot(eye.x-x,eye.z-z)<90:scale*dpr>5
  if(i){
   if(person(x,z,a,phase,coat,size)===false)continue
   if(!detail)continue
  }else{
   // One arm swings while the bent right arm holds the staff at a fixed grip.
   for(const side of [-1,1]){
    const bend=max(0,cos(phase)*side),swing=side*.32*beat
    const knee=pt(.05+.44*swing+.09*bend,.51+lift,.11*side)
    const foot=pt(swing,.11+.14*bend,.116*side)
    stroke3(pt(0,.9+lift,.108*side),knee,.092,trousers)
    stroke3(knee,foot,.08,trousers)
    stroke3(foot,pt(swing+.155,.074+.14*bend,.116*side),.073,nightBlue)
   }
   box(...pt(0,.83+lift,0),.31,.65,.405,coat,a,.34,.47)
   box(...pt(.068,1.44+lift,0),.256,.29,.26,skin,a)
   const elbow=pt(.18*beat,1.11+lift,-.25)
   stroke3(pt(.03,1.39+lift,-.2),elbow,.079,coat)
   stroke3(elbow,pt(.09+.27*beat,.9+lift,-.24),.065,skin)
   const arm=pt(.04,1.11+lift,.27),hand=pt(.29,1.29+lift,.32)
   stroke3(pt(.03,1.39+lift,.2),arm,.08,coat)
   stroke3(arm,hand,.068,skin)
   const staff=h=>[hand[0]+.041*h*beat,hand[1]+h,hand[2]+.025*h*sin(.9*t)]
   stroke3(staff(-.41),staff(1.75),detail?.024:.049,steel,5)
   stroke3(staff(1.75),staff(1.82),.047,gold,5)
   // Anchor the hoist to the hand-held pole. Wind keeps a world direction at turns.
   const wind=.29+.23*sin(.83*t),c=cos(wind),b=sin(wind),steps=detail?9:4
   function cloth(u,h){
    const p=staff(h),wave=.13*u*sin(8*u-5*t)
    return [p[0]+.94*u*c-b*wave,p[1]-.09*u+.054*u*cos(7*u-5*t),p[2]+.94*u*b+c*wave]
   }
   for(let j=0;j<steps;j++){
    const u=j/steps,v=(j+1)/steps
    const A=cloth(u,1.7),B=cloth(v,1.7),C=cloth(v,1.12),E=cloth(u,1.12)
    quad(A,B,C,E,flag,1,1);quad(E,C,B,A,flag,1,1)
   }
  }
  if(cap){
   box(...pt(.04,1.715+lift,0),.31*size,.096*size,.298*size,cap,a,.23*size,.24*size)
   box(...pt(.18,1.71+lift,0),.2*size,.029*size,.31*size,cap,a)
  }
  if(pack){
   box(...pt(-.185,1.01+lift,0),.17*size,.395*size,.316*size,pack,a,.14*size,.29*size)
   for(const v of [-.15,.15])stroke3(pt(-.19,1.33+lift,v),pt(.115,1.46+lift,v),.025,pack)
  }
 }
}
