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
  if(p.lot==='인화동2가 109-2')inHwaBlockGround(near,line)
 }
}
// Inhwa Happy House (Mokcheon-ro 320, Inhwa-dong 2-ga 109-2) block paving & adjacent civic forecourt.
// Verified public layout: 4 towers (101-104) + east Mokcheon-ro entrance + adjacent Health Support Center (174-6) & Senior Welfare Center (227).
// Internal amenity pads, crosswalk markings, north buffer path, and civic forecourt parking layout are visual estimates (추정).
const inHwaExclusions=[
 [-2750.0,3894.5,7.2],[-2748.0,3908.5,4.2],[-2750.5,3922.0,3.6],
 [-2871.0,3881.5,5.6],[-2860.5,3883.0,4.0],[-2756.5,3947.2,6.4],
 [-2800.0,3880.5,3.8],[-2919.5,3891.0,3.8],[-2845.0,3833.0,4.2]
]
function inHwaBlockGround(near,line){
 // Smooth junction from east estate lane into Mokcheon-ro access road (road#589) + west pedestrian link to Mokcheon-ro 4-gil
 line([-2728.8,3917.8,-2746.8,3914.13],7.4,'#e2d9c6')
 line([-2728.8,3917.8,-2746.8,3914.13],5.9,'#828a8c')
 // West pedestrian link to Mokcheon-ro 4-gil (추정)
 line([-2933.5,3856.0,-2944.0,3851.0],3.2,'#a69781')
 line([-2933.5,3856.0,-2944.0,3851.0],2.7,'#e1ceb0')
 // Entrance crosswalk stripes across east entry lane (추정)
 for(let k=-2;k<=2;k++){
  const dx=k*0.95,cx=-2737.0+dx*.20,cz=3916.1+dx*.98
  line([cx-1.35,cz+0.27,cx+1.35,cz-0.27],.42,'#f6f3ea')
 }
 // Courtyard playground elastic rubber pad inside bed[0] (추정)
 line([-2876.0,3878.8,-2866.2,3876.8,-2865.0,3883.4,-2874.8,3885.4],0,'#d7b88d',true)
 line([-2876.0,3878.8,-2866.2,3876.8,-2865.0,3883.4,-2874.8,3885.4,-2876.0,3878.8],.45,'#c79e6c')
 // Central rest deck pad inside bed[0] (추정)
 line([-2863.6,3880.3,-2857.2,3879.0,-2856.1,3884.7,-2862.5,3886.0],0,'#c9b89c',true)
 // North buffer-green (bed[1]) walking path & rest pad (추정)
 line([-2904.0,3821.0,-2870.0,3828.5,-2845.0,3833.0,-2810.0,3840.5,-2778.5,3847.5],2.7,'#a69781')
 line([-2904.0,3821.0,-2870.0,3828.5,-2845.0,3833.0,-2810.0,3840.5,-2778.5,3847.5],2.2,'#e2d2b5')
 // Community / daycare facility forecourt pad (추정)
 line([-2756.5,3890.0,-2743.5,3887.4,-2741.8,3896.2,-2754.8,3898.8],0,'#cbc4b5',true)
 // Underground garage ramp entry throat at SE lane end (추정)
 line([-2762.5,3946.0,-2751.5,3948.2],5.4,'#6d7477')
 // East adjacent civic block (Mokcheon-ro 326 Health Support Center & 328 Senior Welfare Center): forecourt & access lane from Mokcheon-ro (추정)
 if(near({x:-2645,z:3830,u:-2582,v:3926})){
  line([-2637.0,3850.0,-2585.0,3850.0,-2585.0,3924.0,-2637.0,3924.0],0,'#b9c7a4',true)
  line([-2633.0,3855.0,-2590.0,3855.0,-2590.0,3882.0,-2633.0,3882.0],0,'#8c9294',true)
  line([-2618.3,3838.0,-2618.3,3858.0],7.2,'#e2d9c6')
  line([-2618.3,3838.0,-2618.3,3858.0],5.8,'#828a8c')
  line([-2632.0,3879.0,-2591.0,3879.0],3.0,'#ddd1bc')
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
   if(p.lot==='인화동2가 109-2'&&inHwaExclusions.some(([ex,ez,er])=>hypot(x-ex,z-ez)<er+1.8))continue
   trees.push([x,z,1.45+hashUnit(j*243)*1.36])
  }
  if(p.lot==='인화동2가 109-2'){
   // North buffer-green (bed[1]) trees & adjacent civic forecourt trees/parking (추정)
   const extraTrees=[
    [-2902,3815,1.7],[-2890,3818,1.8],[-2878,3820,1.6],[-2866,3823,1.9],
    [-2855,3825,1.7],[-2832,3829,1.8],[-2820,3831,1.6],[-2806,3834,1.9],
    [-2794,3837,1.7],[-2782,3840,1.6],[-2882,3836,1.6],[-2860,3841,1.7],
    [-2824,3848,1.6],[-2796,3852,1.5],
    [-2633,3886,1.6],[-2633,3904,1.7],[-2633,3918,1.6],[-2588,3884,1.6],[-2588,3906,1.7],[-2588,3920,1.5]
   ]
   for(const [tx,tz,tr] of extraTrees){
    if(inHwaExclusions.some(([ex,ez,er])=>hypot(tx-ex,tz-ez)<er+1.8))continue
    trees.push([tx,tz,tr])
   }
   // Forecourt parking bays for Health Support Center (174-6) & Senior Welfare Center (227) (추정)
   for(const [sx,sz,n,seed] of [[-2628,3862,6,4101],[-2609,3862,6,4127]]){
    for(let k=0;k<n;k++){
     const px=sx+k*2.75,pz=sz
     F.bays.push([px,pz,0])
     if(hashUnit(seed+k)>.35)F.parking.push([px,pz,PI/2,[0,5,1,7,8,2,11][(k+seed)%7]])
    }
   }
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
// 3D courtyard, entrance, community facility, and east civic block details for Inhwa Happy House (Mokcheon-ro 320).
// Static geometry is emitted into the main city mesh (0 extra draw calls) with verified clearance from towers, lanes, walks, and parking bays.
// Exact amenity dimensions and micro-positions are visual estimates (추정); building names/addresses follow public LH & Iksan records.
function inHwaBlockObjects(){
 if(!estateSites.some(p=>p.lot==='인화동2가 109-2'))return
 const A=-.202,cA=cos(A),sA=sin(A)
 const creamWall=swatch('f3f1e7'),warmBand=swatch('eac581'),slateTrim=swatch('8999a2'),roofDeck=swatch('d3d4ca'),glassTint=swatch('466270')
 const place=(ox,oz,u,v)=>[ox+u*cA-v*sA,oz+u*sA+v*cA]
 const bench=(x,z,ang)=>{
  const y=altitude(x,z)
  box(x,y+.46,z,1.9,.10,.52,wood,ang)
  box(x-sin(ang)*.24,y+.56,z+cos(ang)*.24,1.9,.38,.08,walnut,ang)
  for(const s of [-.74,.74])box(x+s*cos(ang),y-.05,z+s*sin(ang),.12,.52,.44,inkStone,ang)
 }
 const pergola=(cx,cz,w,d,ang)=>{
  const y=altitude(cx,cz),ca=cos(ang),sa=sin(ang)
  for(const u of [-w*.44,w*.44])for(const v of [-d*.42,d*.42]){
   box(cx+u*ca-v*sa,y-.1,cz+u*sa+v*ca,.18,2.65,.18,walnut,ang)
  }
  for(const v of [-d*.42,d*.42])box(cx-v*sa,y+2.52,cz+v*ca,w,.14,.18,walnut,ang)
  for(let k=-3;k<=3;k++){
   const u=k*(w*.13)
   box(cx+u*ca,y+2.64,cz+u*sa,.11,.10,d,wood,ang)
  }
 }
 // 1) East main entrance monument (문주) & guard post + barrier arm at Mokcheon-ro 320 (추정)
 {
  const gate=landmarkWall(-2748.0,3908.5,PI/2+A,5.6),gy=altitude(gate.x,gate.z)
  normalStrip(gate,0,gy-.2,5.6,2.15,1.05,slateTrim)
  normalStrip(gate,0,gy+1.82,5.8,.22,1.18,warmBand)
  const id104=estateIds.get('인화동2가 109-2/104')??0
  letter(id104,gate,0,gy+.55,4.8,.88,'익산인화행복주택',null,'#f9f5e6',1.12)
  // Guard post (경비실, 4.4x3.0x2.85m, 추정)
  const gx=-2750.5,gz=3922.0,gy2=altitude(gx,gz)
  box(gx,gy2-.1,gz,4.4,2.75,3.0,creamWall,A,4.4,3.0,roofDeck)
  box(gx,gy2+2.65,gz,4.9,.22,3.5,slateTrim,A,4.9,3.5,roofDeck)
  box(gx,gy2+1.2,gz,3.6,1.05,3.06,glassTint,A)
  // Barrier post & arm beside entry lane (추정)
  const bx=-2745.2,bz=3919.2,by=altitude(bx,bz)
  box(bx,by-.05,bz,.34,1.15,.34,warmBand,A)
  box(bx-.55,by+.96,bz-1.8,.09,.09,3.6,white,A)
 }
 // 2) Low-rise community & daycare facility (부대복리시설: 관리동·어린이집·경로당, 10.5x7.0x4.0m, 추정)
 {
  const fx=-2750.0,fz=3894.5,fy=altitude(fx,fz)
  box(fx,fy-.15,fz,10.5,3.9,7.0,creamWall,A,10.5,7.0,roofDeck)
  box(fx,fy-.15,fz,10.6,.75,7.1,swatch('8c8680'),A)
  box(fx,fy+3.75,fz,10.85,.32,7.35,warmBand,A,10.85,7.35,roofDeck)
  box(fx,fy+1.35,fz,8.4,1.75,7.08,glassTint,A)
  const fw=landmarkWall(fx+3.55*sA,fz-3.55*cA,PI+A,10.5)
  const id101=estateIds.get('인화동2가 109-2/101')??0
  letter(id101,fw,0,fy+3.0,6.4,.62,'어린이집 · 주민공동시설','#38657c','#fffdf5',.18)
 }
 // 3) Central courtyard (bed[0]) children's playground + timber pergola & 4 benches (추정)
 {
  const px=-2871.0,pz=3881.5,py=altitude(px,pz)
  // Play tower + gable roof + slide
  const [tx,tz]=place(px,pz,-1.4,0)
  for(const u of [-.95,.95])for(const v of [-.95,.95])box(tx+u*cA-v*sA,py-.05,tz+u*sA+v*cA,.14,2.85,.14,wood,A)
  box(tx,py+1.25,tz,2.1,.16,2.1,warmBand,A)
  box(tx,py+2.75,tz,2.45,.42,2.45,red,A,1.4,1.4,red)
  // Slide ramp
  const [sx,sz]=place(px,pz,1.45,0)
  box(sx,py+.55,sz,2.6,.14,.72,gold,A)
  box(sx+1.1*cA,py+.12,sz+1.1*sA,.35,.32,.76,steel,A)
  // Swing frame
  const [wx,wz]=place(px,pz,2.55,1.85)
  for(const u of [-1.25,1.25])box(wx+u*cA,py-.05,wz+u*sA,.12,2.35,.12,blue,A)
  box(wx,py+2.28,wz,2.7,.12,.12,blue,A)
  // Courtyard pergola & 4 benches
  pergola(-2860.5,3883.0,4.6,3.8,A)
  bench(...place(-2860.5,3883.0,-1.1,1.15),A)
  bench(...place(-2860.5,3883.0,1.1,-1.15),A+PI)
  bench(...place(-2871.0,3881.5,0,2.55),A)
  bench(...place(-2871.0,3881.5,0,-2.55),A+PI)
 }
 // 4) Underground garage ramp canopy at SE lane[1] tip (추정)
 {
  const rx=-2756.5,rz=3947.2,ry=altitude(rx,rz)
  for(const u of [-4.2,0,4.2])for(const v of [-2.05,2.05])box(rx+u*cA-v*sA,ry-.1,rz+u*sA+v*cA,.16,2.65,.16,steel,A)
  box(rx,ry+2.58,rz,9.2,.18,4.5,glassTint,A,9.2,4.5,swatch('a8bcc4'))
  for(const v of [-2.15,2.15])box(rx-v*sA,ry-.05,rz+v*cA,9.4,.95,.22,slateTrim,A)
 }
 // 5) Bicycle shelters x2 (추정)
 for(const [bx,bz] of [[-2800.0,3880.5],[-2919.5,3891.0]]){
  const by=altitude(bx,bz)
  for(const u of [-2.2,2.2])for(const v of [-.85,.85])box(bx+u*cA-v*sA,by-.05,bz+u*sA+v*cA,.10,2.2,.10,steel,A)
  box(bx,by+2.15,bz,5.2,.12,2.15,glassTint,A,5.2,2.15,slateTrim)
 }
 // 6) North buffer-green (bed[1]) rest pergola & 2 benches (추정)
 pergola(-2845.0,3833.0,5.2,4.0,A)
 bench(...place(-2845.0,3833.0,-1.2,1.25),A)
 bench(...place(-2845.0,3833.0,1.2,-1.25),A+PI)
 // 7) 8 courtyard pedestrian lamps (with night glow)
 for(const [lx,lz] of [[-2765.0,3895.0],[-2785.0,3896.5],[-2806.5,3897.0],[-2835.5,3886.0],[-2852.0,3888.5],[-2878.5,3888.0],[-2902.0,3888.0],[-2828.0,3928.5]]){
  const ly=altitude(lx,lz)
  box(lx,ly-.05,lz,.14,3.7,.14,inkStone,A)
  glow=.72;box(lx,ly+3.65,lz,.38,.28,.38,lamp,A);glow=0
 }
 // 8) Adjacent east public building signage (official names from Iksan GIS / public records)
 {
  const cWall=landmarkWall(-2619.7,3882.2,0,18),cy=altitude(cWall.x,cWall.z)
  letter(17924,cWall,0,cy+9.8,11.5,1.25,'익산시 남부건강생활지원센터','#2e5c6e','#ffffff',.28)
  const wWall=landmarkWall(-2601.7,3883.0,0,18),wy=altitude(wWall.x,wWall.z)
  letter(17986,wWall,0,wy+6.4,11.0,1.25,'남부권노인종합복지관','#4a5d4e','#ffffff',.28)
 }
}
