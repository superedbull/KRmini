// 법원사거리, Naver street view 2026-10, OTuOS8Vek4ZTUtwlTuEs2g.
// Four at-grade crossings. Paint lengths, tapers, wall and tree spacing
// are estimates. Use the same stations for markings and passing vehicles.
const courtStreet=(()=>{
 const {center:[x,z],at,links}=ST.court
 const [sx,sz]=D.roads[links[0]][2],[,,nx,nz]=D.roads[links[1]][2]
 const [wx,wz,ex,ez]=D.roads[2130][2].slice(6,10)
 const a=Math.atan2(sz-z,sx-x),east=Math.atan2(ez-wz,ex-wx)
 const L=hypot(sx-x,sz-z),N=hypot(nx-x,nz-z)
 const width=id=>roadWidths.get(D.roads[id][2])
 const sw=width(links[0]),nw=width(links[1]),ew=width(2130),end=width(2343)
 // u is distance south of Jangan-ro. v is positive towards the east.
 const point=(u,v=0)=>[x+cos(a)*u+sin(a)*v,z+sin(a)*u-cos(a)*v]
 const arms=[
  [a,sw,5,'수복로',0,L],[a+PI,nw,4,'법대로',0,N],
  [east,ew,4,'장안로',1,hypot(ex-x,ez-z)],[east+PI,ew,4,'장안로',1,hypot(wx-x,wz-z)]
 ].map(([a,w,n,name,group,length])=>{
  const cross=group?9.66:10.05
  // Only use the common signal and stop logic. Limit generic arm paint
  // to the crossing since this site has its own asymmetric approach.
  return {a,w,n,name,group,length,cross,l:7,one:0,incoming:true,straight:true,stopAt:cross+6.45}
 })
 function offset(u,v,toNorth,toSouth){
  if(u<16)return mix(toNorth,v,smooth(clamp(u/16,0,1)))
  if(u>L-24)return mix(v,toSouth,smooth(clamp((u-L+24)/24,0,1)))
  return v
 }
 function lateral(s,t,raw){
  const u=at-s
  if(u<0||u>L)return raw
  const lane=t.sign*((t.bus?1:t.lane%2)+.5)/4
  return offset(u,raw,nw*lane,end*lane)
 }
 // The 1.72 m stub at D941 has a slightly different bearing. Bending the
 // lane normal through each seam prevents the outer lanes from jumping.
 const [p,q,P,Q]=D.roads[941][2].slice(-4),[r,t,R,T]=D.roads[2209][2]
 const sAngle=Math.atan2(Q-q,P-p),nAngle=Math.atan2(T-t,R-r)
 const stub=hypot(sx-P,sz-Q)
 function pose(s,vehicle,raw,segment){
  const u=at-s,v=lateral(s,vehicle,raw),d=s-segment.s
  let angle=Math.atan2(segment.dz,segment.dx)
  if(u>L-8&&u<=L+stub)angle=mix(a-PI,sAngle,smooth((u-L+8)/(8+stub)))
  if(u<8-N&&u>=-N)angle=mix(a-PI,nAngle,smooth((8-N-u)/8))
  return [segment.x+d*segment.dx-sin(angle)*v,segment.z+d*segment.dz+cos(angle)*v,angle,false]
 }
 function draw(g,stroke,density){
  const yellow='#ffc22d',white='#fffcef',dash=[3,5]
  g.save();g.lineCap='butt'
  function mark(v,target,c,d,w=.15,start=16.44){
   const line=[]
   for(const u of [start,L-24,L-18,L-12,L-6,L])line.push(...point(u,offset(u,v,v,target)))
   stroke(line,0,w,c,d)
  }
  for(const side of [-1,1]){
   const edge=(gap,w,color)=>mark(side*(sw/2+gap),side*(end/2+gap),color,null,w,13)
   edge(1.52,2.77,side<0?'#b87462':'#c6c1b6')
   edge(.16,.22,'#e1dcd2')
   // Match the widening lanes all the way to the short D2343 stub.
   edge(-2,4,roadAsphalt)
  }
  // Cover previous markings, including centre lines beneath the zebras.
  for(const b of arms)stroke([x,z,x+cos(b.a)*b.length,z+sin(b.a)*b.length],0,b.w,roadAsphalt)
  if(density>.55){
   for(const b of arms){
    const {w,cross:d,length}=b
    g.save();g.translate(x,z);g.rotate(b.a)
    g.fillStyle=white
    for(let v=-w*.5+.54;v<w*.5-.2;v+=1.04)g.fillRect(d+.83,v-.25,3.82,.5)
    g.fillRect(d+5.81,-w*.5+.14,.46,w*(b.n===5?.6:.5)-.26)
    if(b.n===4)for(const side of [-1,1]){
     stroke([d+5.2,.15*side,length,.15*side],0,.15,yellow)
     stroke([d+6.36,w*.25*side,length,w*.25*side],0,.15,white,dash)
     stroke([d+4.92,(w*.5-.3)*side,length,(w*.5-.3)*side],0,.15,white)
    }
    g.restore()
   }
   for(const side of [-1,1]){
    mark(-1.75+.15*side,.15*side,yellow)
    mark((sw*.5-.3)*side,(end*.5-.3)*side,white)
    const v=3.5*side-1.75
    mark(v,end*.25*side,white,dash)
    const guide=[]
    for(let u=-8;u<=8;u+=2)guide.push(...point(u,offset(u,v,nw*.25*side,0)))
    stroke(guide,0,.14,white,[1,1.6])
   }
   mark(5.25,end*.5-.3,white,dash)
   for(const v of [0,3.5,7]){
    g.save();g.translate(...point(48,v));g.rotate(a-PI/2);g.scale(1,1.65)
    g.font='bold 1.9px sans-serif';g.textAlign='center';g.textBaseline='middle'
    g.fillStyle=white;g.fillText('50',0,0);g.restore()
   }
  }
  g.restore()
 }
 function fixtures(){
  // D2130 has no vertex at the crossing, so locateJunctions cannot infer it.
  if(!crossings6.some(r=>hypot(r.x-x,r.z-z)<3))
   crossings6.push({x,z,arms,phase:crossings6.length*7%32,mark:true})
  const concrete=swatch('a8a69e')
  let prev
  for(let i=0;i<=30;i++){
   const u=19+i*2.5,[X,Z]=point(u,11.34),Y=altitude(X,Z)
   const h=Y+.28+1.36*sin(PI*i/30)
   if(offset(u,sw/2,sw/2,end/2)>11||overlapsBuilding(X,Z,Y,a,1.4,.32)){prev=null;continue}
   box(X,h-.1,Z,.074,1.17,.074,steel,a)
   if(prev){
    const [p,q,r,k]=prev,y=min(Y,q)-.32
    box((X+p)/2,y,(Z+r)/2,2.52,(h+k)/2-y,.41,concrete,a)
    stroke3([p,k,r],[X,h,Z],.139,stone)
    for(const dh of [.28,.63,1.03])stroke3([p,k+dh,r],[X,h+dh,Z],.033,steel)
   }
   prev=[X,Y,Z,h]
  }
 }
 return {bounds:extents([wx,wz,ex,ez,nx,nz,sx,sz]),draw,fixtures,lateral,pose}
})()
