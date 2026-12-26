// EXPO상징탑. The register supplies the anchor and total height (73.4 m).
// The slatted spiral, coloured rings and cap follow public exterior photos.
// The slat count, dimensions, lighting and compass phase are visual estimates.
const expoFinish={
 core:swatch('efdbb5'),silver:swatch('c1c6ca'),recess:swatch('535d69'),
 pane:swatch('285578'),blue:swatch('285caa'),rose:swatch('ce658c'),rim:swatch('ecbc42')
}
function drawExpoTower(){
 if(expoTower<0)return
 const b=D.buildings[expoTower],x=b[2],z=b[3],g=altitude(x,z),h=b[4]
 const m=expoFinish,previousGlow=glow
 const level=(t,r,n=24)=>ring(x,g+h*t,z,r,r,n)
 const band=(t,r,u,s,c)=>join(level(t,r),level(u,s),c)
 // A warm cylindrical core is exposed below the sweep of the first louvres.
 glow=.45
 join(ring(x,g-1,z,3.48,3.48,20),level(.34,3.48,20),m.core)
 join(level(.34,3.48,20),level(.765,3.48,20),m.recess)
 glow=0
 band(.001,4.2,.057,4.2,m.pane)
 disk(x,g+h*.057,z,4.2,4.2,m.silver,24)
 // Offset the horizontal sections as they rise. At the foot the metal
 // wraps around only part of the core. Dark reveals separate the bands.
 const count=46
 function shell(t){
  const a=-PI*.55+t*TAU*1.08,offset=1.5+1.08*cos(t*TAU*1.5)
  const radius=3.67+offset,arc=.24+.76*smooth(min(1,t/.30))
  const y=g+h*(.058+.697*t)
  return Array.from({length:17},(_,j)=>{
   const angle=a+(j/8-1)*PI*arc
   return [x+offset*cos(a)+radius*cos(angle),y,z+offset*sin(a)+radius*sin(angle)]
  })
 }
 function strip(low,high,material){
  for(let j=0;j<16;j++)quad(low[j],high[j],high[j+1],low[j+1],material,1,1)
 }
 // Recessed cladding at the open end returns each edge to the core.
 let last=shell(0)
 for(let j=0;j<count;j++){
  const lip=shell((j+.73)/count),next=shell((j+1)/count)
  strip(last,lip,m.silver);strip(lip,next,m.recess)
  if(j/count<.30){
   const p=[x,last[0][1],z],q=[x,next[0][1],z]
   quad(p,q,next[0],last[0],m.recess,.85,1)
   quad(last[16],next[16],q,p,m.recess,.85,1)
  }
  last=next
 }
 // Two ledges, a glazed drum with mullions and an outboard yellow ring.
 band(.735,3.48,.755,6.75,m.recess)
 glow=.38
 band(.755,6.75,.766,6.75,m.rose)
 glow=0
 band(.766,6.75,.785,6.75,m.pane)
 band(.785,6.75,.796,8.42,m.recess)
 band(.796,8.42,.81,8.42,m.blue)
 glow=.27
 band(.81,8.42,.864,8.83,m.pane)
 glow=0
 const low=level(.81,8.47),high=level(.864,8.88),hoop=level(.864,9.83)
 for(let i=0;i<24;i++){
  stroke3(low[i],high[i],.084,m.silver)
  if(i%3===0)stroke3(high[i],hoop[i],.12,m.rim)
 }
 glow=.65
 band(.861,9.83,.867,9.83,m.rim)
 glow=0
 disk(x,g+h*.864,z,8.83,8.83,m.recess,24)
 // Successively smaller silver rings leave a narrow tip above the roof.
 for(let j=0;j<9;j++){
  const t=.864+j*.014,r=6.35-j*.61
  band(t,r,t+.009,r-.39,m.silver)
  band(t+.009,r-.39,t+.014,r-.61,m.recess)
 }
 spire(x,g+h*.99,z,.86,h*.01,m.silver,12)
 glow=previousGlow
}
