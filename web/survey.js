const dtShop=D.buildings.length
D.buildings[3553][1]='CGV 익산'
D.buildings.push(['retail','맥도날드 익산영등DT점',-1149,424,9.6,2,13,0,[-1162.26,414.35,-1136.26,413.65,-1135.74,433.65,-1161.74,434.35],[0,1,2,0,2,3],26,20,-.026,4,'영등동 747-8','음식점',''])
for(let i=0;i<S.length;i++)if(/맥도날드익산영등DT/.test(S[i][0]))D.links[i]=dtShop
const frontage53=[-2118.35,1900.46,-2128.1,1881.5,-2142.55,1847.75,-2166,1804,-2222.31,1724.85,-2407.2,1660.18]
for(let r of ST.routes)if(r[0]==='선화로53길'){r[4]=frontage53;r[2]=6.55}
for(let r of D.roads)if(r[1]==='선화로53길'){r[2]=frontage53;r[3]=2}
const global101=D.buildings.length
D.buildings.push(['apartments','오투그란데 글로벌카운티 101동',-2100.4,1867.6,47.8,16,9,0,[-2122.26,1867.3,-2112.47,1863.56,-2106.29,1863.94,-2084,1857.81,-2080.3,1871.35,-2104,1877.93,-2105.4,1873.81,-2118.68,1876.62],[0,1,2,2,3,4,2,4,6,4,5,6,0,2,6,0,6,7],41,13,-.27,8,'마동','공동주택',''])
for(let j of OBS.clearPoints.slice().reverse())ST.points.splice(j,1)
D.paths5.push(...OBS.paths)
F.lanes.push(...OBS.lanes)
for(let [a,idx] of [[F.parking,OBS.clearCars],[F.bays,OBS.clearBays],[TREES,OBS.clearTrees]])for(let i of [...idx].reverse())a.splice(i,1)
// Leave clearance at the west gable of Grand Town 101, where a generated crown cut through the wall.
for(const tree of TREES)if(Math.hypot(tree[0]+653.18,tree[1]-138.23)<.12)tree[2]=.99
// Use the centreline tags only on the portion they describe.
function widthOf(k,name,a,n,one){
 if(name==='하나로'&&k==='tertiary'&&!one)return 26.4
 if(name==='약촌로'&&k==='residential'&&a.at(-1)<395)return 12.8
 if(k==='residential'&&name==='부송1로'&&a.length>16)return 12.8
 if(name==='무왕로25길')return 7.2
 if(/path|footway|pedestrian|steps|cycleway/.test(k))return k==='cycleway'?2.55:k==='footway'?1.86:1.62
 return n>0?n*3.3:({secondary:one?10.8:19.8,tertiary:one?7.8:13.2,unclassified:5.45,tertiary_link:4.6,service:3.53,residential:5.68,living_street:4.02,stream:5,track:2.9}[k]||4)
}
function addConvenience(){
 const used=new Set(Object.values(F.shops).flatMap(r=>r?.map(v=>v[2])||[]))
 for(let id=0;id<S.length;id++){
  const t=S[id]
  if(t[4]!=='편의점'||used.has(id))continue
  const [x,z]=loc(t[9],t[10])
  let idx=-1,best=95
  D.buildings.forEach((b,i)=>{
   if(b[14]!==t[6]||b[4]<2.35||b[0]==='apartments'||!(/상가/.test(b[1])||/retail|commercial/.test(b[0])||i===D.links[id]&&b[0]==='yes'&&!b[1]))return
   let r=hypot(x-b[2],z-b[3])
   if(r<best){best=r;idx=i}
  })
  if(idx<0)continue
  let b=D.buildings[idx],a=b[8],face=Array.from({length:b[13]},(_,j)=>[a[j*2],0,a[j*2+1]]),side=-1,score=-Infinity
  for(let j=0;j<b[13];j++){
   let e=sectionOf(face,j)
   if(e.l<3)continue
   let k=0
   for(let r of routes)if(!r.walk){
    let [u,d]=nearestAlong(r,e.x,e.z)
    if(d>50)continue
    let [X,Z]=along(r,u)
    k=max(k,((X-e.x)*e.dz-(Z-e.z)*e.dx)/(d+.01)*60-d*.53)
   }
   k+=min(e.l,10)-hypot(x-e.x,z-e.z)*.14
   if(k>score){score=k;side=j}
  }
  if(side>=0){
   let slots=F.shops[idx]??=[]
   slots.push([side,1,id]);D.links[id]=idx
  }
 }
}

// Estimated superstructure above the access lane between the university wings.
// Only the two abutments occupy the ground plane.
const linkPiers=[[-2360.73,-407.7,-2358.24,-407.84,-2358.12,-405.6,-2360.61,-405.47],[-2359.99,-388.1,-2357.44,-388.23,-2357.31,-385.79,-2359.86,-385.66]]
// U-shaped Unam 101: set back the ends of its two return wings only.
for(let j of [0,1,4,5]){
 const b=D.buildings[9344]
 b[8][2*j]-=2.58;b[8][2*j+1]-=15.64
}
D.buildings[9344][3]-=3.5
// Keep local transforms separate from the source survey. Carry every section,
// facade edge, sign and roof fitting with its own building.
if(typeof SETBACKS!=='undefined')for(let [i,[u,v,w,d]] of Object.entries(SETBACKS)){
 let b=D.buildings[i],x=b[2],z=b[3],c=Math.cos(b[12]),s=Math.sin(b[12])
 function adjust(a){
  for(let k=0;k<a.length;k+=2){
   const X=a[k]-x,Z=a[k+1]-z,r=(c*X+s*Z)*w,t=(c*Z-s*X)*d
   a[k]=x+u+c*r-s*t;a[k+1]=z+v+s*r+c*t
  }
 }
 adjust(b[8]);for(const part of b[17]||[])adjust(part[2])
 b[2]+=u;b[3]+=v;b[10]*=w;b[11]*=d
}

// The three hospital parcels have several wings recorded under one address.
// Replace generic heights only on the unclassified structures.
for(const [i,name,h,f] of [
 [2311,'익산병원',28.2,7],[2312,'익산병원',25.2,6],[2313,'익산병원',31.6,8],
 [2443,'원광대학교병원 병동1관',39.8,10],[2460,'원광대학교병원 외래1관',19.6,4],
 [2461,'원광대학교병원 외래2관',21.5,5],[2466,'원광대학교병원 연결통로',8.6,2]
]){
 const b=D.buildings[i]
 b[0]='hospital';b[1]=name;b[4]=h;b[5]=f
}
for(const [id,name] of [[2460,'원광대학교병원'],[2313,'익산병원'],[2316,'익산시보건소']]){
 const b=D.buildings[id],p=D.labels.find(t=>t[0]===name)
 if(p)p.splice(1,2,b[2],b[3]);else D.labels.push([name,b[2],b[3],'hospital'])
}
