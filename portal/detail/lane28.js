// Reversible checks for footprints straddling A002 where the 1:5000
// B001 survey and the image both show a continuous carriageway.
const lane28Enabled=new URLSearchParams(location.search).get('lane28')!=='0'
const holdsLane28={31655:3588344270,31657:4167586739,31662:3422587788,32288:2747248979,32291:536154124}
// Keep the source vertices and stop chainage. Lateral corrections are
// shared by the paved road, buses and other traffic.
function laneShift28(id,z){
 if(id===1702)return -15.6*smooth(clamp(min((z-567.1)/66,(705.75-z)/47),0,1))
 if(id===2721)return -14.6*smooth(clamp(min((z-1448)/77,(1620-z)/59),0,1))
 if(id===2745){
  if(z<1826)return -8.2*smooth(clamp((z-1761)/65,0,1))
  if(z<1859)return -8.2*smooth((1859-z)/33)
  return 0
 }
 return 0
}
function paveLane28(r){
 if(!lane28Enabled)return r
 if(r.id===1702||r.id===2721||r.id===2745){
  const a=[],q=r.a
  for(let j=0;j<q.length;j+=2){
   const n=j?ceil(hypot(q[j]-q[j-2],q[j+1]-q[j-1])/2.5):1
   for(let i=1;i<=n;i++){
    const x=i===n?q[j]:mix(q[j-2],q[j],i/n),z=i===n?q[j+1]:mix(q[j-1],q[j+1],i/n)
    a.push(x+laneShift28(r.id,z),z)
   }
  }
  return {...r,...extents(a)}
 }
 if(r.id===2576){
  const a=r.a.slice()
  a[0]+=laneShift28(1702,a[3]);a[2]+=laneShift28(1702,a[3])
  return {...r,...extents(a)}
 }
 if(r.id===2300){
  const x=r.a[0]+laneShift28(1702,r.a[1]),z=r.a[1]
  return {...r,...extents([x,z,...r.a]),...(r.profile?{profile:[x,z,r.profile[2],...r.profile]}:{})}
 }
 if(r.id===3178){
  const a=r.a.slice()
  a.push(a.at(-2)+laneShift28(2745,a.at(-1)),a.at(-1))
  return {...r,...extents(a)}
 }
 return r
}
function linePoint25(r,s){
 const p=beforeLane28(r,s),id=p[2],z=p[1]
 if(!lane28Enabled)return p
 if(id===2721&&z>1450&&z<1610||id===2745&&z>1770&&z<1859){
  const blend=smooth(clamp(id===2721?min((z-1450)/63,(1610-z)/47):min((z-1770)/43,(1859-z)/12),0,1))
  let i=0,j=r.d.length-1
  while(i+1<j){const m=(i+j)>>1;if(r.d[m]>s)j=m;else i=m}
  const k=clamp((s-r.d[i])/max(.001,r.d[j]-r.d[i]),0,1)
  const x=mix(r.a[2*i],r.a[2*j],k),v=mix(r.a[2*i+1],r.a[2*j+1],k),d=hypot(p[0]-x,p[1]-v)
  if(d>1.7){const f=blend*(1-1.7/d);p[0]=mix(p[0],x,f);p[1]=mix(p[1],v,f)}
 }
 p[0]+=laneShift28(id,p[1])
 return p
}
function along(route,s,lateral=0,vehicle=false){
 const p=alongBeforeLane28(route,s,lateral,vehicle)
 if(lane28Enabled&&!route.walk&&(route.id===401||route.id===402||route.id===746)){
  const id=route.id===746?2721:1702,z=p[1],d=laneShift28(id,z)
  if(d){
   const dx=cos(p[2]),dz=sin(p[2])
   p[0]+=d
   p[2]=Math.atan2(dz,dx+laneShift28(id,z+dz)-d)
  }
 }
 return p
}
