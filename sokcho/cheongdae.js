// Cheongdae-ro, between roads 843 and 804 only. Positive offsets run west.
// No underpass was visible here. Fixtures use the same ground as the traffic.
const cheongdaeStreet=(()=>{
 const r=D.roads[D.cheongdaeRoad],line=r[2],south=D.roads[804][2]
 const [x,z,X,Z]=line,len=hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len
 const w=roadWidths.get(line),endWidth=roadWidths.get(south)
 const angle=Math.atan2(dz,dx),endAngle=Math.atan2(south[3]-Z,south[2]-X)
 const blendAt=s=>smooth(clamp((s-len+37)/37,0,1))
 const half=s=>mix(w,endWidth,blendAt(s))*.5
 function at(s,d=0){
  const a=mix(angle,endAngle,blendAt(s))
  return [x+s*dx-sin(a)*d,z+s*dz+cos(a)*d]
 }
 function lane(s,lateral,roadWidth){return lateral*2*half(s)/roadWidth}
 // Match both the downstream width and its tangent, including on outer lanes.
 function pose(s,lateral,roadWidth){
  const [u,v]=at(s,lane(s,lateral,roadWidth))
  return [u,v,mix(angle,endAngle,blendAt(s)),false]
 }
 // The optional reserve-width comparison fills the whole strip with road.
 if(sourceWidths)ST.points=ST.points.filter(p=>p[5]!=='cheongdae')
 function draw(g,stroke,density){
  if(sourceWidths)return
  g.save();g.lineCap='butt';g.lineJoin='round'
  const amber='#f5b92c',white='#f6f5e9',paint=clamp(.71/density,.145,.4)
  const path=(start,end,d)=>{
   const a=[]
   for(let s=start;s<end;s+=3)a.push(...at(s,d(s)))
   a.push(...at(end,d(end)))
   return a
  }
  const strip=(start,end,d,W,c,dash)=>stroke(path(start,end,d),0,W,c,dash)
  // Leave the junction painter's stop line, arrows and zebra stripes intact.
  // Only the last 37 m widen to meet the adjoining 804 lane positions.
  const edges=[path(42,len,s=>-half(s)),path(42,len,half)]
  g.beginPath()
  for(let j=0;j<edges[0].length;j+=2)g.lineTo(edges[0][j],edges[0][j+1])
  for(let j=edges[1].length-2;j>=0;j-=2)g.lineTo(edges[1][j],edges[1][j+1])
  g.closePath();g.fillStyle=roadAsphalt;g.fill()
  for(const side of [-1,1]){
   // Pavement, shrub bed inside the footway, kerb. Narrow the verge at 804.
   const edge=s=>side*half(s)
   strip(18,len,s=>edge(s)+side*1.2,2.32,side<0?'#b87969':'#c2bcb2')
   strip(18,len-24,s=>edge(s)+side*3.27,2.07,side<0?'#b87969':'#c2bcb2')
   strip(33,len-38,s=>edge(s)+side*1.23,1.31,'#70804b')
   strip(18,len,s=>edge(s)+side*.16,.31,'#d8d5cd')
   if(density<=.55)continue
   strip(18,42,s=>edge(s)-side*.31,.65,roadAsphalt)
   strip(18,len,s=>edge(s)-side*.3,paint,amber)
   if(density>.9)for(const f of [1/3,2/3])strip(42,len,s=>edge(s)*f,paint,white,[3,5])
  }
  if(density>.55){
   strip(26,42,()=>0,.72,roadAsphalt)
   strip(34,len-7,()=>0,.61,'#a6a9a7')
   for(const side of [-1,1])strip(26,len,s=>side*.55*min(1,(s-26)/8,(len-s)/7),paint,amber)
  }
  g.restore()
 }
 function fixtures(){
  const silver=swatch('c2c8cb'),post=swatch('7b878b'),stone=swatch('a29e91'),cap=swatch('c3c0b5')
  const hedge=swatch('627e3e 4f6f35 897337 82937b')
  const point=(s,d,h)=>{
   const [u,v]=at(s,d)
   return [u,altitude(u,v)+h,v]
  }
  // Taper off before the north crossing. Join each rail segment at its
  // own elevation instead of using horizontal beams on the uphill grade.
  const n=ceil((len-7-34)/3.6)
  let last
  for(let j=0;j<=n;j++){
   const s=mix(34,len-7,j/n),[u,y,v]=point(s,0,0)
   box(u,y-.08,v,.13,.93,.16,post,angle)
   if(last){
    for(const side of [-1,1]){
     const d=side*.14
     quad(point(last,d,.4),point(s,d,.4),point(s,d,.77),point(last,d,.77),silver,1,side)
    }
    quad(point(last,-.14,.77),point(s,-.14,.77),point(s,.14,.77),point(last,.14,.77),silver)
   }
   last=s
  }
  if(sourceWidths)return
  // Estimated heights for the roadside retaining wall and its coping.
  for(let s=31;s<135;s+=4){
   const a=point(s,16.5,-.23),b=point(s+4,16.5,-.23)
   const c=point(s+4,16.5,1.48),d=point(s,16.5,1.48)
   quad(a,b,c,d,stone,1,-1)
   const f=point(s+4,16.89,1.48),g=point(s,16.89,1.48)
   quad(d,c,f,g,cap)
   quad(point(s,16.89,-.23),point(s+4,16.89,-.23),f,g,stone,1,1)
   if(s===31)quad(a,d,g,point(s,16.89,-.23),stone,1,-1)
   if(s===131)quad(b,c,f,point(s+4,16.89,-.23),stone,1,1)
  }
  for(const side of [-1,1])for(let s=34;s<len-39;s+=2.45){
   const [u,y,v]=point(s,side*12.91,-.18)
   box(u,y,v,2.49,.81+.08*sin(s),1.07,hedge,angle,2.42,.78)
  }
 }
 return {bounds:extents(line),draw,fixtures,at,lane,pose}
})()
