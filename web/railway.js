// KTX-Sancheon inspired ten-car miniature. All distances in metres, time in
// unscaled scene seconds. Rails, bogie pivots and cars share the same chainage.
const railOn=!!western, railLines=[], railRuns=[]
const ballast=swatch('797775'),iron=swatch('575654'),trackTop=swatch('c6c8c3'),tie=swatch('8c8071')
const ktxWhite=swatch('edf2f5'),ktxBlue=swatch('154987'),ktxMid=swatch('167bac'),ktxGlass=swatch('162d46'),ktxLower=swatch('627480')
const railRoof=swatch('3985aa 3985aa 3985aa d1dce1'),railCrown=swatch('216584 216584 216584 b2c8da')
const railAxis=.304,railU=cos(railAxis),railV=sin(railAxis)
function stationXY(u,v){return [-3570.5+railU*u-railV*v,2416.3+railV*u+railU*v]}
function alongRail(a){
 const seg=[];let len=0
 for(let j=2;j<a.length;j+=2){
  const x=a[j-2],z=a[j-1],dx=a[j]-x,dz=a[j+1]-z,l=hypot(dx,dz)
  if(!l)continue
  seg.push({x,z,s:len,dx:dx/l,dz:dz/l,l});len+=l
 }
 return {seg,len}
}
function railAt(r,s){
 const a=r.seg
 let i=0,b=a.length-1
 while(i<b){let j=(i+b+1)>>1;if(s<a[j].s)b=j-1;else i=j}
 const p=a[i],d=s-p.s
 return [p.x+d*p.dx,p.z+d*p.dz,p.dx,p.dz]
}
function railHeight(x,z){
 const r=clamp(min((z-2650)/260,(4080-z)/250),0,1),v=clamp((z-4250)/320,0,1)
 return altitude(x,z)+.25+smooth(r)*6.7+smooth(v)*6.4
}
function railGround(near,line,density){
 if(!railOn)return
 for(const q of railLines)if(near(q)){
  line(q.a,4.16,q.yard?'#847e72':'#77736b')
  if(density<.95)line(q.a,1.62,'#53565a')
 }
}
function setupRail(){
 if(!railOn)return
 for(const [id,fast,name,service,a] of RAIL.lines){
  const track=alongRail(a),yard=service==='yard'
  railLines.push({id,a,yard,...extents(a)})
  for(let p of track.seg){
   const n=ceil(p.l/10)
   const point=(s,v,h)=>{
    const x=p.x+p.dx*s-p.dz*v,z=p.z+p.dz*s+p.dx*v
    return [x,railHeight(x,z)+h,z]
   }
   for(let j=0;j<n;j++){
    const s=p.l*j/n,t=p.l*(j+1)/n
    function strip(u,v,h,m){quad(point(s,u,h),point(t,u,h),point(t,v,h),point(s,v,h),m)}
    const raised=railHeight(p.x+p.dx*s,p.z+p.dz*s)-altitude(p.x+p.dx*s,p.z+p.dz*s)>.36
    strip(-1.94,1.94,-.178,ballast)
    for(let side of [-1,1]){
     const d=side*.752
     strip(d-.10,d+.10,-.045,iron)
     strip(d-.044,d+.044,.021,trackTop)
     if(raised)quad(point(s,side*1.94,-.18),point(t,side*1.94,-.18),point(t,side*1.94,-1.12),point(s,side*1.94,-1.12),coolSlate)
    }
   }
   if((!yard||p.z>1750&&p.z<2950))for(let s=.35;s<p.l;s+=.72){
    quad(point(s-.102,-1.28,-.104),point(s+.102,-1.28,-.104),point(s+.102,1.28,-.104),point(s-.102,1.28,-.104),tie)
   }
  }
 }
 for(const [j,a] of RAIL.trains.entries()){
  const run=alongRail(a)
  // Keep multiple services at fixed phase offsets on each corridor.
  let s0=0
  for(const q of run.seg)if((q.z-2298)*(q.z+q.l*q.dz-2298)<=0)s0=q.s+(2298-q.z)/q.dz
  railRuns.push({...run,s0})
  if(!j){
   for(let s=12;s<run.len;s+=39){
    const [x,z,dx,dz]=railAt(run,s),y=railHeight(x,z)
    if(z>1940&&z<2640||abs(z-1900)<22)continue
    if(y-altitude(x,z)>2.4&&!([2970,3161,3745,4633,5293].some(v=>abs(z-v)<19))){
     box(x-2.3*dz,y-10,z+2.3*dx,2,8.89,2.7,sill,Math.atan2(dz,dx))
    }
    if(z<1800||z>2800){
     for(const d of [-3.2,7.9])box(x-d*dz,y-.2,z+d*dx,.23,7.5,.23,coolSlate)
     box(x-2.35*dz,y+7.2,z+2.35*dx,.21,.24,11.5,steel,Math.atan2(dz,dx))
    }
   }
  }
 }
 // The five platform ends and widths follow their individual OSM polygons.
 for(let [num,flat] of RAIL.platforms){
  const v=[]
  for(let i=0;i<flat.length;i+=2)v.push([flat[i],flat[i+1]])
  const p=v[0],q=v.at(-1),r=alongRail([(p[0]+v[1][0])/2,(p[1]+v[1][1])/2,(q[0]+v.at(-2)[0])/2,(q[1]+v.at(-2)[1])/2])
  const pts=(s,d,h)=>{let [x,z,dx,dz]=railAt(r,s);return [x-d*dz,railHeight(x,z)+h,z+d*dx]}
  const shell=(s,d,h,w,L,k,m)=>box(...pts(s,d,h),w,k,L,m,railAxis)
  const L=r.len,stop=num>6?L-5:L-83,start=num>=7?20:57
  for(let s=0;s<L;s+=6){
   const t=min(L,s+6),W=3.92
   for(const side of [-1,1]){
    const d=W*side
    quad(pts(s,d,-.4),pts(t,d,-.4),pts(t,d,.58),pts(s,d,.58),coolSlate)
    quad(pts(s,d*.835,.6),pts(t,d*.835,.6),pts(t,d*.72,.6),pts(s,d*.72,.6),swatch('e2b440'))
    quad(pts(s,d*.967,.592),pts(t,d*.967,.592),pts(t,d,.592),pts(s,d,.592),porcelain)
   }
   quad(pts(s,-W,.58),pts(s,W,.58),pts(t,W,.58),pts(t,-W,.58),sill)
  }
  for(let s=start;s<stop;s+=9){
   const t=min(stop,s+9)
   shell(s,0,.51,.38,.42,4.25,porcelain);shell(s,0,4.35,7.67,.24,.29,silverPaint)
   for(let side of [-1,1]){
    let d=3.88*side
    quad(pts(s,0,4.93),pts(t,0,4.93),pts(t,d,4.63),pts(s,d,4.63),num===1||num===9?railRoof:railCrown)
    quad(pts(s,d,4.63),pts(t,d,4.63),pts(t,d,4.42),pts(s,d,4.42),white)
   }
   shell(s,0,4.92,.33,t-s,.09,aluminium)
   if((s-start)%36===0){
    shell(s+3,0,1,1.26,3,.18,walnut)
    shell(s+3,0,.5,.42,2.6,.52,steel)
    let e={x:pts(s,0,0)[0],z:pts(s,0,0)[2],dx:railU,dz:railV}
    for(let k of [1,-1])board({...e,dx:e.dx*k,dz:e.dz*k},0,pts(s,0,3.55)[1],3.9,.64,.26,{index:12357,siteText:num+'   익산   '+(num+1),bg:'#1a4376',ink:'#ffffff'})
   }
  }
 }
 // Mohyeon pedestrian/road overpass observed north of the blue roofs.
 const bridge=alongRail(D.roads[1818][2])
 for(let s=0;s<bridge.len;s+=3){
  const [x,z,dx,dz]=railAt(bridge,s+1.5),a=Math.atan2(dz,dx)
  const y=altitude(x,z)+overpassRise(x,z)
  box(x,y-.8,z,3.04,.89,8.5,coolSlate,a,3.04,8.5,road)
  for(let d of [-4,4])box(x-dz*d,y,z+dx*d,3.06,1.12,.18,silverPaint,a)
  box(x,y+.11,z,2,.018,.11,gold,a)
 }
}
function overpassRise(x,z){
 if(!railOn||z<1840||z>1945)return 0
 const t=(x+3562.14)*.9475+(z-1865.12)*.32
 if(abs((x+3562.14)*.32-(z-1865.12)*.9475)>4.5)return 0
 return 7.6*smooth(clamp(min(t/42,(154.5-t)/26),0,1))
}
// s=0 at centre of the stop, constant acceleration with continuous velocity.
function ktxDistance(t){
 const u=max(0,abs(t)-5.5)
 return Math.sign(t)*(u<21?.5*u*u:21*(u-10.5))
}
let ktxEpoch=0,railFollowing=false
function followKTX(){
 if(eye||touring||move||!railOn){railFollowing=false;return}
 const r=railRuns[1],s=r.s0+ktxDistance(simTime-ktxEpoch-15)+86
 if(s>r.len-48){railFollowing=false;return}
 const [x,z]=railAt(r,s)
 cam.x=x;cam.z=z;cam.lift=railHeight(x,z)-altitude(x,z)+2.6
 dirty=true
}
function ktxPose(r,s){
 const [x,z]=railAt(r,s),[a,b]=railAt(r,s-7.2),[c,d]=railAt(r,s+7.2)
 const h0=railHeight(a,b),h1=railHeight(c,d)
 return [x,(h0+h1)*.5,z,Math.atan2(d-b,c-a),(h1-h0)/14.4]
}
function ktxCar(r,s,num){
 const [x,y,z,a,grade]=ktxPose(r,s),end=num===0||num===9
 if(!showObject(x,z,18))return
 const k=end&&num===9?-1:1,C=cos(a)*k,S=sin(a)*k,angle=a+(k<0?PI:0)
 const far=eye?hypot(x-eye.x,z-eye.z)>300:scale<1
 const detailed=eye?hypot(x-eye.x,z-eye.z)<160:scale>3.5
 const start=ptr
 const pt=(u,v,h)=>[x+C*u-S*v,y+h,z+S*u+C*v]
 const bar=(u,v,h,L,W,H,m)=>box(...pt(u,v,h),L,H,W,m,angle)
 const A=-9.84,B=end?2.57:9.84,M=(A+B)/2,W=B-A
 bar(M,0,.42,W,2.78,.69,ktxLower)
 bar(M,0,1.06,W,2.965,2.52,ktxWhite)
 bar(M,0,3.58,W,2.97,.19,ktxBlue)
 box(...pt(M,0,3.76),W,.25,2.97,ktxWhite,angle,W,2.1,silverPaint)
 bar(M,0,2.02,W+.014,2.982,.93,end?ktxBlue:ktxGlass)
 bar(M,0,1.10,W,2.99,.19,ktxMid)
 if(num!==9)bar(-9.95,0,.97,.34,2.46,2.41,black)
 if(!far){
  for(let u of [-7.06,7.06]){
   bar(u,0,.19,2.35,2.46,.63,tire)
   for(let d of [-.79,.79])bar(u+d,0,.05,.65,1.96,.47,black)
  }
  if(!end){
   for(let j=0;j<11;j++)bar(-8+j*1.6,0,2.03,.14,3.016,.95,steel)
   for(let i of [-1,1]){
    bar(i*9,0,1.1,1.21,3,2.46,ktxWhite)
    bar(i*9,0,2.05,.59,3.04,.94,ktxGlass)
   }
   bar(0,0,4.01,6,1.72,.14,grey)
  }else{
   bar(-6,0,4.01,3.1,1.95,.17,coolSlate)
   for(let u=-7;u< -2;u+=.34)bar(u,0,2,.12,3.02,1.16,steel)
   if(detailed){
    // Stroke lettering follows the body, including its slope and orientation.
    for(const side of [-1,1]){
     const at=(u,v)=>pt((-1.34+u+.19*v)*side,side*1.504,2.136+v)
     for(const [u,v,a,b] of [[0,0,0,.69],[0,.29,.62,.69],[.23,.42,.62,0],[.81,.69,1.56,.69],[1.18,0,1.18,.69],[1.7,0,2.42,.69],[1.7,.69,2.42,0]]){
      const k=.064/hypot(a-u,b-v),dx=(b-v)*k,dy=(u-a)*k
      quad(at(u+dx,v+dy),at(a+dx,b+dy),at(a-dx,b-dy),at(u-dx,v-dy),ktxWhite)
     }
    }
    stroke3(pt(-5.6,0,4.2),pt(-3.5,0,4.94),.067,steel)
    stroke3(pt(-3.5,0,4.94),pt(-5,0,5.84),.064,black)
    bar(-5,0,5.82,.094,1.92,.1,steel)
   }
  }
 }
 if(end){
  // Ring loft around the taper, with inset glass and paired marker lamps.
  let prev
  for(let [u,w,b,t] of [[2.54,1.485,.43,4.01],[4.05,1.464,.45,3.92],[5.65,1.38,.47,3.31],[7.12,1.28,.48,2.51],[8.91,.97,.56,1.87],[9.84,.69,.73,1.51],[10.04,.39,.89,1.39]]){
   const row=[[-.78,0],[-1,.19],[-1,.62],[-.79,.89],[-.5,1],[.5,1],[.79,.89],[1,.62],[1,.19],[.78,0]].map(([v,h])=>pt(u,w*v,b+(t-b)*h))
   if(prev)for(let j=0;j<10;j++){
    const m=(u<=7.12&&j>=3&&j<=5&&u>=5.65)?ktxGlass:j===1||j===7||u>=7.12&&j>1&&j<7?ktxBlue:j===0||j>=8?ktxLower:ktxWhite
    quad(prev[j],prev[(j+1)%10],row[(j+1)%10],row[j],m)
   }
   prev=row
  }
  hull(prev,ktxBlue)
  glow=1;for(let i of [-1,1])bar(9.65,i*.59,1.22,.29,.26,.19,num===0?lamp:tailLamp);glow=0
 }
 for(let j=start;j<ptr;j+=9)buf[j+1]+=grade*k*((buf[j]-x)*C+(buf[j+2]-z)*S)
}
function ktxTraffic(time){
 for(let j=0;j<railRuns.length;j++){
  const r=railRuns[j],t=time-ktxEpoch+(j?-15:2)
  // Multiple sets circulate, entering and leaving at the actual map boundary.
  const phase=t-50*floor(t/50)
  for(let step=-5;step<=5;step++){
   const s=r.s0+ktxDistance(phase+step*50)
   if(s< -101||s>r.len+101)continue
   const [x,z]=railAt(r,s)
   if(!eye&&!showObject(x,z,152))continue
   for(let n=0;n<10;n++){
    const u=s+(4.5-n)*19.96
    if(u>=1&&u<=r.len-1)ktxCar(r,u,n)
   }
  }
 }
}
