// Supplement, keyed to the pinned v21 south extract. Keep old IDs for deep links.
const newHomes=[],estateSites=[],estateIds=new Map(),estateVisits=new Map()
const estateBase=D.buildings.length
if(SOUTH){
 if(estateBase!==31206||D.buildings[20111][14]!=='동산동 1140')throw Error('남부 기준 데이터가 변경되었습니다. 단지 경계를 다시 검토해 주세요.')
 for(const id of [18679,18680]){
  const b=D.buildings[id],no=id===18679?202:203
  if(b[0]!=='yes'||b[5]!==1||b[14]!==('동산동 '+(no===202?'291-3':'293-1')))throw Error('동산동 외곽선 확인 필요')
  b[0]='apartments';b[1]='그린팰리스 '+no+'동';b[4]=44.15;b[5]=15
  b[14]='동산동 1139';b[15]='공동주택';b[16]=''
  newHomes.push(b)
 }
 // The store at Dongcheon-ro 1-gil 9 is on the east entrance lane.
 const entry=D.buildings.length
 D.buildings.push(['retail','동산여울휴먼시아 단지상가',-1665.74,3544.14,4.4,1,6,0,
  [-1671.74,3538.14,-1661.74,3537.14,-1660.74,3550.14,-1670.74,3551.14],[0,2,1,0,3,2],13,10,1.49,4,'동산동 1140','근린생활시설',''])
 for(const [,,j] of F.shops[20111]||[]){
  if(S[j][5]!=='동천로1길 9')throw Error('상가 위치 확인 필요')
  D.links[j]=entry
  ;(F.shops[entry]??=[]).push([1,1,j])
 }
 delete F.shops[20111]
 // Composite footprints, the existing 302 welfare suite within its tower,
 // and prior low-rise structures within redeveloped parcels. No coordinate shifts.
 const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a)
 for(const i of [18674,18675,18681,18692,18693,20123,20111,19690,20115,
  ...range(18239,18279),18281,18282,18330,18331,18332,18333,18362,18363,18364,18365,18370,
  ...range(18658,18662),18664,18665,18666,18669,17923,20702,...range(20704,20709),
  ...range(20735,20739),21556,21557]){
  if(D.buildings[i][5]>3||F.shops[i]?.length)throw Error('기존 건물 검토 필요 '+i)
  retiredParts.add(i)
 }
 D.buildings.push(...estateShapes);newHomes.push(...estateShapes)
 for(const b of newHomes){
  const id=D.buildings.indexOf(b)
  estateIds.set(b[14]+'/'+b[1].slice(-4,-1),id)
 }
 for(const [i,a] of estateYards.entries()){
  const [slug,no,angle,span]=[['green-palace',207,.46,390],['yeoul',303,-.34,305],['progress',101,-.22,352],['inhwa-happy',104,.48,371],['xi-park',105,-.43,525]][i]
  const xs=a.outline.filter((_,i)=>!(i%2)),zs=a.outline.filter((_,i)=>i%2)
  const bounds={x:Math.min(...xs),z:Math.min(...zs),u:Math.max(...xs),v:Math.max(...zs)}
  estateSites.push({...a,...bounds})
  estateVisits.set(slug,{id:estateIds.get(a.lot+'/'+no),angle,span,x:(bounds.x+bounds.u)*.5,z:(bounds.z+bounds.v)*.5})
 }
}
const oldFootprints=new Set([...retiredParts].map(i=>D.buildings[i]))
function estateGround(near,line){
 for(const p of estateSites)if(near(p)){
  line(p.outline,0,'#aec49a',true)
  for(const a of p.walks){line(a,3.1,'#a69781');line(a,2.7,'#e1ceb0')}
  for(const a of p.bays)line(a,8.6,'#858d8d')
  for(const a of p.lanes)line(a,7.3,'#e2d9c6')
  for(const a of p.lanes)line(a,5.8,'#828a8c')
  for(const a of p.beds){line(a,0,'#80a679',true);line(a.concat(a.slice(0,2)),1.1,'#d6c4aa')}
 }
}
function estateYardObjects(){
 if(!estateSites.length)return
 function distance(x,z,points,closed=false){
  let best=Infinity,inside=false
  for(let j=0,i=closed?points.length-2:0;j<points.length;i=j,j+=2){
   const X=points[i],Z=points[i+1],u=points[j]-X,v=points[j+1]-Z
   if(closed&&(Z>z)!==(Z+v>z)&&x<X+(z-Z)*u/v)inside=!inside
   const f=clamp(((x-X)*u+(z-Z)*v)/(u*u+v*v||1),0,1)
   best=min(best,(x-X-u*f)**2+(z-Z-v*f)**2)
  }
  return inside?-1:sqrt(best)
 }
 const plans=estateSites.map(p=>{
  const close=([x,z],m=0)=>x>=p.x-m&&x<=p.u+m&&z>=p.z-m&&z<=p.v+m
  const blocks=D.buildings.filter((b,i)=>!retiredParts.has(i)&&close([b[2],b[3]],b[10]+b[11])).map(b=>b[8].slice(0,b[13]*2))
  const roads=fineRoads.filter(r=>r.u>=p.x-20&&r.v>=p.z-20&&r.x<p.u+20&&r.z<p.v+20)
  return {p,close,blocks,roads}
 })
 const keep=([x,z])=>!plans.some(({p,close,blocks})=>close([x,z],4)&&(distance(x,z,p.outline,true)<0||blocks.some(b=>distance(x,z,b,true)<1.6)))
 for(const arr of [TREES,F.bays,F.parking]){
  let j=0
  for(let q of arr)if(keep(q))arr[j++]=q
  arr.length=j
 }
 for(const {p,blocks,roads} of plans){
  const free=(x,z,r)=>!blocks.some(b=>distance(x,z,b,true)<r)&&!roads.some(b=>distance(x,z,b.a)<b.w/2+r)&&!p.lanes.some(l=>distance(x,z,l)<2.7+r)
  const bays=[]
  for(const [x,z,u,v] of p.bays){
   const length=hypot(u-x,v-z),a=Math.atan2(v-z,u-x)
   for(let j=0;j<=length;j+=2.61){
    let X=x+j*cos(a),Z=z+j*sin(a)
    if(!free(X,Z,2.88)||bays.some(q=>hypot(q[0]-X,q[1]-Z)<2.52))continue
    bays.push([X,Z,a]);F.bays.push([X,Z,a])
    let seed=hashUnit(round(X*5147+Z*7553))
    if(seed<.67)F.parking.push([X,Z,a+(seed<.3?PI/2:-PI/2),[0,5,11,7,8,1,5,2][floor(11*seed)]])
   }
  }
  p.spaces=bays.length
  const trees=[]
  for(let j=1;j<=540;j++){
   const x=mix(p.x,p.u,hashUnit(j*17461)),z=mix(p.z,p.v,hashUnit(j*8423))
   if(distance(x,z,p.outline,true)>=0||!free(x,z,2.8)||p.walks.some(a=>distance(x,z,a)<2.2)||bays.some(q=>hypot(q[0]-x,q[1]-z)<4.2)||trees.some(q=>hypot(q[0]-x,q[1]-z)<5.6))continue
   trees.push([x,z,1.45+hashUnit(j*243)*1.36])
  }
  TREES.push(...trees)
  p.treeCount=trees.length
  for(const path of p.walks){
   // Keep walkers on unobstructed stretches. Turn back at either end.
   let chain=[]
   function finish(){
    if(chain.length>=12){
     const pts=chain.concat(chain.slice(1,-1).reverse()).flat(),l=pts.length/2
     let path={pts,l,n:p.name}
     parkPaths.push(path)
     for(let j=0;j<min(8,ceil(l/33));j++)walkers.push({path,j,seed:j+.8,phase:j*23,kind:['walk','dog','run','walk'][j%4],col:peopleColors[j],sign:1})
    }
    chain=[]
   }
   for(let i=2;i<path.length;i+=2){
    const dx=path[i]-path[i-2],dz=path[i+1]-path[i-1],n=ceil(hypot(dx,dz)/1.48)
    for(let j=0;j<n;j++){
     const x=path[i-2]+dx*j/n,z=path[i-1]+dz*j/n
     if(free(x,z,1.45)&&!bays.some(q=>hypot(q[0]-x,q[1]-z)<3.6))chain.push([x,z])
     else finish()
    }
   }
   finish()
  }
 }
}
// Module bands on the pale roofs in Inhwa. Dimensions are approximate.
// Break at the lift bay and keep every long strip inside the actual L wing.
function inHwaDeck(b,face,y,num){
 const side=num==='102'||num==='103'
 const a=.202,c=cos(a),s=sin(a)
 const along=face.map(p=>p[0]*c+p[2]*s),across=face.map(p=>p[2]*c-p[0]*s)
 const u=min(...along),v=max(...across)
 function bank(x,z,w,d,angle){
  let X=(u+x)*c-(v+z)*s,Z=(u+x)*s+(v+z)*c
  const pad=fitPenthouse(face,X,Z,w,d,angle)
  if(!pad)return
  const [i,j,l,h]=pad
  box(i,y+.36,j,l,.68,h,sill,angle,l,h,porcelain)
  box(i,y+1.04,j,l*.988,.21,h*.96,steel,angle,l*.988,h*.96,swatch('a2afae'))
  const n=ceil(l/1.3)
  for(let k=0;k<=n;k++){
   let a=(k/n-.5)*l
   box(i+a*cos(angle),y+1.249,j+a*sin(angle),.084,.068,h,frostTrim,angle)
  }
  for(let k=-1;k<=1;k++)box(i-k*sin(angle)*h*.29,y+1.25,j+k*cos(angle)*h*.29,l,.06,.065,frostTrim,angle)
 }
 if(side){
  bank(6,-7,10.8,9.3,a+PI/2)
  bank(19.6,-15.6,11,9.1,a+PI/2)
 }else{
  bank(8.4,-10,15.3,9.1,a)
  bank(25.9,-10,16.1,9.1,a)
 }
}
