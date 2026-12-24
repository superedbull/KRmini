// Dongcheon-ro alongside Green Palace, and the low footings on Pyeongdong-ro
// 27-gil. Visual evidence and confidence in TERRAIN.md. Chainage in metres
// along the archived road, not absolute survey coordinates.
const raisedWalks=[]
function walkHeight(x,z){
 let h=altitude(x,z)
 if(x< -1850||x> -1760||z<3650||z>3780)return h
 for(const {a,b,c,l,r,t,u,det} of raisedWalks){
  if(x<l||x>r||z<t||z>u)continue
  const k=((x-a[0])*(c[2]-a[2])-(z-a[2])*(c[0]-a[0]))/det
  const f=((z-a[2])*(b[0]-a[0])-(x-a[0])*(b[2]-a[2]))/det
  if(k>=-1e-5&&f>=-1e-5&&k+f<=1.00001)h=max(h,a[1]+k*(b[1]-a[1])+f*(c[1]-a[1]))
 }
 return h
}
function terraceAxis(p){
 const line=[]
 let d=0
 for(let i=0;i<p.length;i+=2){
  const x=p[i],z=p[i+1]
  if(i)d+=hypot(x-p[i-2],z-p[i-1])
  const a=atan(i?i-2:i),b=atan(i+2<p.length?i:i-2)
  function atan(j){return Math.atan2(p[j+3]-p[j+1],p[j+2]-p[j])}
  const w=1+cos(a-b)
  line.push({x,z,d,xn:-(sin(a)+sin(b))/w,zn:(cos(a)+cos(b))/w})
 }
 return (s,n)=>{
  let j=1;while(j<line.length-1&&line[j].d<s)j++
  const a=line[j-1],b=line[j],q=(s-a.d)/(b.d-a.d)
  const x=mix(a.x+n*a.xn,b.x+n*b.xn,q),z=mix(a.z+n*a.zn,b.z+n*b.zn,q)
  return [x,altitude(x,z),z]
 }
}
const dongcheon=western&&D.roads[1376][1]==='동천로'?terraceAxis(D.roads[1376][2]):null
function buildTerraces(){
 raisedWalks.length=0
 if(!dongcheon)return
 for(let i=TREES.length-1;i>=0;i--){
  const [x,z]=TREES[i]
  if(x< -1850||x> -1750||z<3640||z>3780)continue
  const [s,d]=dongRelative(x,z)
  if(s>378&&s<484&&d>2.9&&d<9.9)TREES.splice(i,1)
 }
 const edgeLevel=(s,d)=>relief.bankSamples?dongcheon(s,d)[1]:bankGrade(s)+.012*d
 const concrete=swatch('c5c1b3'),cap=swatch('e2ded4'),walk=swatch('aaa79c'),edge=swatch('81817a')
 const joint=swatch('524f48'),ash=swatch('949b99'),ivory=swatch('dad7ba')
 const rock=['817564','706759','7e786c','736e64','726057','635f53','8e8678','8e7763'].map(swatch)
 function surface(a,b,c,d,col,use=true){
  quad(a,b,c,d,col)
  if(!use)return
  for(const [p,q,r]of [[a,b,c],[c,d,a]]){
   const det=(q[0]-p[0])*(r[2]-p[2])-(q[2]-p[2])*(r[0]-p[0])
   if(abs(det)<1e-8)continue
   raisedWalks.push({a:p,b:q,c:r,l:min(p[0],q[0],r[0]),r:max(p[0],q[0],r[0]),t:min(p[2],q[2],r[2]),u:max(p[2],q[2],r[2]),det})
  }
 }
 const up=([x,y,z],h)=>[x,y+h,z]
 function beam(a,b,r,m){
  const dx=b[0]-a[0],dz=b[2]-a[2],L=hypot(dx,dz)||1
  const strip=(p,k)=>[p[0]-dz/L*k,p[1],p[2]+dx/L*k]
  const base=[strip(a,-r),strip(b,-r),strip(b,r),strip(a,r)]
  const top=base.map(p=>up(p,2*r))
  join(base,top,m);quad(...top,m)
 }
 function fence(line,l,r,step,h,col,mesh){
  const N=ceil((r-l)/step)
  let prev
  for(let k=0;k<=N;k++){
   const p=line(mix(l,r,k/N))
   box(p[0],p[1]-.05,p[2],.09,h+.12,.09,col)
   if(prev){
    for(let y of [.1,h])beam(up(prev,y),up(p,y),.028,col)
    if(mesh)for(let y=.28;y<h-.1;y+=.18)quad(up(prev,y),up(p,y),up(p,y+.022),up(prev,y+.022),col)
    const bars=ceil(hypot(prev[0]-p[0],prev[2]-p[2])/(mesh ? .19 : .16))
    for(let j=1;j<bars;j++){
     const a=prev.map((v,i)=>mix(v,p[i],(j-.07)/bars)),b=prev.map((v,i)=>mix(v,p[i],(j+.07)/bars))
     quad(up(a,.1),up(b,.1),up(b,h),up(a,h),col)
    }
   }
   prev=p
  }
 }
 // Dark dressed stone base under the wire mesh. Rise toward the steps,
 // then feather the back into the existing ground without shifting tower 209.
 const wallOffset=s=>4.92+3.96*smooth(clamp((s-411)/16,0,1))
 const stoneHeight=s=>.68+1.94*smooth(clamp((s-395)/17,0,1))-.94*smooth(clamp((s-426)/7,0,1))
 function crest(s,u=0){
  const p=dongcheon(s,wallOffset(s)+u)
  p[1]=edgeLevel(s,wallOffset(s))+stoneHeight(s)
  return p
 }
 for(let s=380;s<434;s++){
  const a=crest(s),b=crest(s+1)
  quad(up(a,-stoneHeight(s)-.42),up(b,-stoneHeight(s+1)-.42),b,a,joint)
  beam(a,b,.093,cap)
  const back=k=>dongcheon(k,wallOffset(k)+clamp(1.16+(k-410)*.26,1.16,5))
  surface(a,b,up(back(s+1),-.14),up(back(s),-.14),swatch('788659'),false)
  for(let j=0;j<ceil(max(stoneHeight(s),stoneHeight(s+1))/.29);j++){
   const x=j%2?.38:.63
   for(let [f,t] of [[.012,x-.012],[x+.012,.988]]){
    const pt=(l,k)=>up(crest(s+l,-.032),-min(stoneHeight(s+l)+.063,.29*(j+k)))
    quad(pt(f,.03),pt(t,.03),pt(t,.97),pt(f,.97),rock[(s*31+j*7+round(f*11))%8])
   }
  }
 }
 for(let k of [380,434]){
  const a=crest(k),b=dongcheon(k,wallOffset(k)+(k===380?1.16:5))
  quad(up(a,-stoneHeight(k)-.1),a,b,up(b,-.28),joint)
 }
 fence(s=>up(crest(s),.14),380,434,2.6,1.13,ivory,true)
 // A separate, pale, ramped sidewalk along the road, not a road embankment.
 const rise=s=>.13+1.82*clamp((s-416)/21,0,1)*clamp((482-s)/29,0,1)
 const lip=(s,k=0)=>{const p=dongcheon(s,3.62+k);p[1]=edgeLevel(s,3.62)+rise(s);return p}
 for(let s=416;s<482;s++){
  const a=lip(s),b=lip(s+1),c=lip(s+1,2.2),d=lip(s,2.2)
  surface(a,b,c,d,walk)
  quad(up(a,-rise(s)-.24),up(b,-rise(s+1)-.24),b,a,s%4===0?swatch('b5b3a8'):concrete)
  quad(d,c,up(c,-rise(s+1)-.25),up(d,-rise(s)-.25),edge)
  beam(a,b,.066,cap)
  if(s%3===0)beam(up(a,-rise(s)),up(a,.008),.016,edge)
  if(s>=433)surface(d,c,up(dongcheon(s+1,9.1),-.05),up(dongcheon(s,9.1),-.05),swatch('8c9468'),false)
 }
 fence(s=>up(lip(s,.11),.05),416,482,2.1,.98,ash,false)
 // Side stair with a flat landing beside the upper path.
 const start=425,low=lip(419)[1],high=lip(435)[1],steps=max(8,round((high-low)/.16))
 const run=min(9.6,.34*steps)
 const stair=(s,u,h)=>{const p=dongcheon(s,u);p[1]=h;return p}
 for(let j=-1;j<=steps;j++){
  const a=j<0?418.8:start+run*j/steps,b=j===steps?435:start+run*(j+1)/steps
  const h=mix(low,high,clamp((j+1)/steps,0,1)),l=j<0?5.80:5.78,r=j<0?7:8.58
  const p=stair(a,l,h),q=stair(a,r,h),u=stair(b,r,h),v=stair(b,l,h)
  surface(p,q,u,v,j%2?concrete:walk)
  quad(up(p,-.31),p,q,up(q,-.31),edge)
  quad(up(q,-2.4),q,u,up(u,-2.4),edge);quad(up(p,-2.4),p,v,up(v,-2.4),edge)
  if(j>=0&&j<steps)beam(p,q,.016,cap)
 }
 // Tree-lined bank and dark timber rails on the water side. Breaks at
 // the crossing and driveway are kept free of vegetation and handrails.
 const timber=swatch('544338')
 for(let [l,r]of [[236,354],[378,588]]){
  const bank=s=>up(dongcheon(s,-6.74),.02)
  for(let s=l;s<r;s+=2){
   let a=bank(s),b=bank(s+2)
   box(a[0],a[1]-.15,a[2],.14,1.32,.14,timber)
   for(let h of [.36,.71,1.05])beam(up(a,h),up(b,h),.046,timber)
  }
  for(let s=l+3;s<r;s+=6.4){
   const [x,y,z]=dongcheon(s,-5.15)
   TREES.push([x,z,2.25+.63*hashUnit(round(s*127))])
  }
 }
 for(let s=392;s<455;s+=5.8){
  const [x,y,z]=crest(s,.61)
  const rad=1.39+.59*hashUnit(round(s*433))
  const bottom=min(y,altitude(x,z))-.55
  box(x,bottom,z,.21,y+2.52-bottom,.21,wood)
  crown(x,y+3.05,z,rad,leaves[floor(s)%leaves.length],s*.4,6)
  facadeTrees.push([x,y,z,rad,leaves[floor(s)%leaves.length],s*.04])
 }
 // Low roadside footing by 202/203, distinct from the wall at 209.
 const north=terraceAxis([-1786,3509,-1826,3509,-1898,3520])
 const foot=s=>up(north(s,-3.7),.29)
 for(let s=0;s<80;s++){
  const a=foot(s),b=foot(s+1)
  quad(up(a,-.68),a,b,up(b,-.68),edge);beam(a,b,.09,ash)
 }
 fence(foot,0,80,2.55,1.07,ivory,true)
}
