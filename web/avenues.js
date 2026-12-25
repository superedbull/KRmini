// Street index in local metres, +x east, +z south. Never alter source geometry.
// A frontage is a viewing association, not a cadastral address or a photograph.
const facadeRows=[],streetGroups=new Map(),roadSurvey=new Map()
const roadByBuilding=new Array(D.buildings.length)
function collectFrontages(){
 const grid=new Map(),segments=[],roadGroup=new Map(),nearby=new Map()
 const cell=72
 const key=(i,j)=>i*4096+j
 function group(name){
  if(!streetGroups.has(name))streetGroups.set(name,[])
  return streetGroups.get(name)
 }
 function addSegment(x,z,u,v,r){
  const dx=u-x,dz=v-z,L=hypot(dx,dz)
  if(L<.04)return
  const s={x,z,dx:dx/L,dz:dz/L,L,r}
  segments.push(s)
  const link=roadSurvey.get(r.id)
  if(!link.mid||link.mid.L<s.L)link.mid=s
  if(r.name){
   const m=roadGroup.get(r.name)||{x,z,u:x,v:z,mid:s}
   m.x=min(x,u,m.x);m.z=min(z,v,m.z);m.u=max(x,u,m.u);m.v=max(z,v,m.v)
   if(s.L>m.mid.L)m.mid=s
   roadGroup.set(r.name,m)
  }
  for(let i=floor(min(x,u)/cell);i<=floor(max(x,u)/cell);i++)for(let j=floor(min(z,v)/cell);j<=floor(max(z,v)/cell);j++){
   const k=key(i,j)
   if(!grid.has(k))grid.set(k,[])
   grid.get(k).push(s)
  }
 }
 for(const r of fineRoads){
  if(r.k==='construction'||r.k==='proposed')continue
  roadSurvey.set(r.id,{name:r.name,kind:r.k,stops:0})
  for(let j=2;j<r.a.length;j+=2)addSegment(r.a[j-2],r.a[j-1],r.a[j],r.a[j+1],r)
 }
 // Apartment drives and footpaths that were drawn separately from OSM.
 for(const [arrays,k,w] of [[F.lanes,'service',5.32],[D.paths5,'path',3.48]]){
  for(const a of arrays){
   if(!a||a.length<4||typeof a[0]!=='number')continue
   const r={name:'',id:-1-roadSurvey.size,k,w,trail:k==='path'}
   roadSurvey.set(r.id,{name:'',kind:k,stops:0})
   for(let j=2;j<a.length;j+=2)addSegment(a[j-2],a[j-1],a[j],a[j+1],r)
  }
 }
 const townCells=new Map()
 for(let i=0;i<D.buildings.length;i++){
  const b=D.buildings[i]
  if(retiredParts.has(i)||!b[14])continue
  const k=key(floor(b[2]/cell),floor(b[3]/cell))
  if(!townCells.has(k))townCells.set(k,[])
  townCells.get(k).push(b)
 }
 function localArea(x,z){
  let match='익산',best=Infinity
  const i=floor(x/cell),j=floor(z/cell)
  for(let m=i-2;m<=i+2;m++)for(let n=j-2;n<=j+2;n++){
   const bin=townCells.get(key(m,n))
   if(bin)for(const b of bin){
    const d=(b[2]-x)**2+(b[3]-z)**2
    if(d<best){best=d;match=b[14].split(' ')[0]}
   }
  }
  return match
 }
 const roadTitle=(b,r)=>r.name||((b[14]||'익산').split(' ')[0]+(r.trail?' 산책로':' 이면도로'))
 function bestEdge(b,s,prefer){
  let jBest=0,minimum=Infinity,dist=Infinity
  const a=b[8]
  for(let j=0;j<b[13];j++){
   const m=(j+1)%b[13],x=a[2*j],z=a[2*j+1],dx=a[2*m]-x,dz=a[2*m+1]-z,l=hypot(dx,dz)
   if(l<.12)continue
   const X=x+dx*.5,Z=z+dz*.5,t=clamp((X-s.x)*s.dx+(Z-s.z)*s.dz,0,s.L)
   const u=s.x+t*s.dx-X,v=s.z+t*s.dz-Z,d=hypot(u,v)
   const facing=(u*dz-v*dx)/(l*max(.01,d))
   const score=d-7*facing-min(18,l)*.31+(l<2.5?7:0)-(j===prefer?10:0)
   if(score<minimum){minimum=score;jBest=j;dist=d}
  }
  return [jBest,dist]
 }
 for(let i=0;i<D.buildings.length;i++){
  if(retiredParts.has(i))continue
  const b=D.buildings[i],x=b[2],z=b[3],lot=b[14]||'',prev=streetFronts.get(i)
  const shops=F.shops[i],known=prev?.address||S[shops?.[0]?.[2]]?.[5]||''
  const addr=known.split(' ')[0],radius=min(70,max(3,b[10]*.55))
  nearby.clear()
  function consider(s){
   const t=clamp((x-s.x)*s.dx+(z-s.z)*s.dz,0,s.L)
   const u=s.x+t*s.dx,v=s.z+t*s.dz,dx=x-u,dz=z-v
   const d=Math.sqrt(dx*dx+dz*dz),r=s.r,exact=addr&&addr===r.name&&d<radius+55
   const cost=d-min(12,r.w*.5)+(r.trail?6:0)-(exact?22:0)
   const old=nearby.get(r.name)
   if(!old||old.cost>cost)nearby.set(r.name,{s,u,v,d,exact,cost})
  }
  const cx=floor(x/cell),cz=floor(z/cell)
  for(let ring=0;ring<6;ring++){
   for(let m=-ring;m<=ring;m++)for(let n=-ring;n<=ring;n++){
    if(max(abs(m),abs(n))!==ring)continue
    const rows=grid.get(key(cx+m,cz+n))
    if(rows)for(let s of rows)consider(s)
   }
   if(ring>=1&&nearby.size&&[...nearby.values()].some(o=>o.d<ring*cell-32))break
  }
  if(!nearby.size)for(const s of segments)consider(s)
  const options=[...nearby.values()].sort((a,b)=>a.cost-b.cost)
  const sides=new Set(),walls=new Set()
  for(const o of options){
   const {s,u,v,d,exact}=o,r=s.r,main=sides.size===0
   if(!main&&(!r.name||d>radius+r.w*.5+12))continue
   const [j,dist]=bestEdge(b,s,exact?shops?.[0]?.[0]:-1)
   if(!main&&(dist>r.w*.5+15||walls.has(j)))continue
   const name=roadTitle(b,r),extent=roadGroup.get(r.name)
   const east=extent?extent.u-extent.x>=extent.v-extent.z:abs(s.dx)>=abs(s.dz)
   const along=(east?s.dx:-s.dz)<0?-1:1
   const side=((z-v)*s.dx-(x-u)*s.dz)*along<0?'왼쪽':'오른쪽'
   const position=r.name?(east?u:-v):r.id*10000+(east?u:-v)
   const address=exact?known:lot
   const record={street:name,address,source:exact?'address':'proximity',edges:new Set([j]),side,position,
    observed:exact?observedStreet.get(known):null,road:r.id,gap:round(dist*10)/10,review:dist>r.w*.5+30}
   group(name).push([i,record]);roadSurvey.get(r.id).stops++
   if(main)roadByBuilding[i]=record
   sides.add(name);walls.add(j)
   if(sides.size>=3)break
  }
  for(const k of shops||[])if(k[0]<b[13])walls.add(k[0])
  if((i===11572&&typeof riverArea!=='undefined'&&riverArea)||civicIds.has(i)||known==='배산로3길 42'||!walls.size||b[0]==='apartments'||schoolWings.has(i)||healthIds.has(i)||
     [681,2466,3553,6142,6158,6342,7188,7306,7334,11487,11504,11505,sbBusong,11492,11518,sparkID,sparkID+1,dtShop].includes(i)
     ||b[1]==='포레나 익산부송 상가')continue
  for(const j of walls){
   if(prev?.edges.has(j))continue
   const a=b[8],k=(j+1)%b[13],dx=a[2*k]-a[2*j],dz=a[2*k+1]-a[2*j+1],l=hypot(dx,dz)
   if(l<1.9||b[4]<2.1)continue
   const e={x:a[j*2]+dx*.5,z:a[2*j+1]+dz*.5,dx:dx/l,dz:dz/l,l,a:Math.atan2(dz,dx),reach:min(.23,CLEAR.frontage?.[i]?.[j]??.21)}
   facadeRows.push({e,i,j,seed:hashText(lot+' '+b[1]+i)})
  }
 }
 // Roads without a matched building get a viewpoint, never a fictitious address.
 for(const q of roadSurvey.values()){
  const s=q.mid
  if(q.stops||!s)continue
  const r=s.r,x=s.x+s.dx*s.L*.5,z=s.z+s.dz*s.L*.5
  const name=r.name||localArea(x,z)+(r.trail?' 산책로':' 이면도로')
  const g=roadGroup.get(r.name),east=g?g.u-g.x>=g.v-g.z:abs(s.dx)>=abs(s.dz)
  const position=r.name?(east?x:-z):r.id*10000+(east?x:-z)
  group(name).push([-1,{street:name,address:'',x,z,road:r.id,side:'',position,source:'road',edges:new Set()}])
 }
 const collator=new Intl.Collator('ko',{numeric:true})
 for(const name of [...streetGroups.keys()].sort(collator.compare))if(!avenueNames.includes(name))avenueNames.push(name)
 for(const rows of streetGroups.values())rows.sort((a,b)=>a[1].position-b[1].position||a[0]-b[0])
 return avenueNames.map(n=>streetGroups.get(n)||[])
}

// Render only nearby details. Palette entries must be allocated before GPU upload.
const streetBrick=['a8654c','965744','784c40','ab7961','ba8973'].map(swatch)
const streetStone=['d9d3c8','d2c5ad','cbc7bb','d5d7d4','dfd9c7','c2b2a3','bdc6c6','cac9c6'].map(swatch)
const windowShade=['365363','354c55','446477','39576a','63808a','475d66','486773','61747c'].map(swatch)
const doorPaint=['485957','4a5c65','593d30','6c523c','475a65','385961'].map(swatch)
const coffeeInk=['29313d','ece8de','385077','a62e2f','222936','8b8c8b'].map(swatch)
function* frontageDetail(seen,centerX,centerZ,eye,scale,ranges){
 const candidates=[]
 for(const row of gridAround(facadeRows,centerX,centerZ,eye?250:335,eye?250:335)){
  const {i,e}=row,b=D.buildings[i]
  const direction=eye?(centerX-e.x)*e.dz-(centerZ-e.z)*e.dx:-e.dz*si-e.dx*co
  if(eye&&direction< -1.4)continue
  const d=hypot(e.x-centerX,e.z-centerZ)
  if(d>(eye?213:245)+e.l*.5)continue
  const k=seen(e.x,roofs[i]-b[4]*.5,e.z,hypot(e.l,b[4])*.56)
  if(k<3.0||e.l*k<7)continue
  candidates.push([row,d,k])
 }
 candidates.sort((a,b)=>a[1]-b[1])
 for(let [{e,i,j,seed},d,k] of candidates){
  if(ptr>27*60000)break
  yield
  const begin=ptr/9
  const b=D.buildings[i],f=b[5],step=b[4]/f,y=roofs[i],base=y-b[4],w=e.l
  const fine=k>7&&d<106,close=k>12&&d<72
  const shops=F.shops[i],commercial=!!shops||b[0]==='retail'||b[0]==='commercial'
  const workshop=b[0]==='industrial'||/공장|창고/.test(b[15]||'')
  const home=!commercial&&!workshop&&b[0]!=='school'
  const brickWall=home&&(seed%4===0||(+b[16]>0&&+b[16]<20010000&&seed%3))
  const skin=brickWall?streetBrick[seed%5]:streetStone[seed%8]
  const trim=doorPaint[(seed>>>4)%6],frame=home?frostTrim:aluminium
  const cols=clamp(round(w/(workshop?5:commercial?3.61:3.27)),1,14)
  const span=w/cols,start=(seed>>>6)%cols,divider=home?1:2
  const panel=(u,v,L,H,m,r)=>segmentPanel(e,u,v,L,H,m,r)
  const extrusion=(u,v,L,H,D,m,r)=>normalStrip(e,u,v,L,H,D,m,r)
  const trimReach=max(.02,min(.21,e.reach))
  for(let l=0;l<f;l++){
   if(shops?.some(s=>s[0]===j&&s[1]===l+1))continue
   const floorY=base+step*l
   panel(0,floorY,w,step,skin,.021)
   if(close&&brickWall){
    for(let z=.12;z<step;z+=.17)panel(0,floorY+z,w,.012,almond,.031)
   }else if(fine&&!brickWall){
    for(let z=.8;z<step-.2;z+=.8)panel(0,floorY+z,w,.018,sill,.033)
   }
   panel(0,floorY+.024,w,l===0?.29:.12,l===0?trim:sill,.043)
   for(let n=0;n<cols;n++){
    const entry=!l&&n===start,band=home&&l>0&&(seed+n)%4===2
    const u=(n+.5)*span-w*.5
    const a=entry?min(2.73,span*.8):span*(commercial?.9:workshop?.68:band?.82:.64)
    const rise=entry?.095:step*(band?.16:commercial?.19:workshop?.56:.30)
    const low=floorY+rise,h=entry?min(step*.83,2.91):step*(band?.67:commercial?.65:workshop?.25:.47)
    panel(u,low-.067,a+.13,h+.138,inkStone,.065)
    panel(u,low,a,h,windowShade[(seed+n*37+l*17)%8],.076)
    panel(u,low+h*.76,a,h*.235,windowShade[(seed+3+n*37+l*17)%8],.085)
    if(k>4.8){
     for(let m=1;m<=divider;m++)panel(u+a*(m/(divider+1)-.5),low,.067,h,frame,.096)
     panel(u,low+h*.74,a,.06,frame,.098)
    }
    if(fine){
     extrusion(u,low-.117,a+.22,.095,.11,frame,.072)
     for(const side of [-1,1])panel(u+side*a*.5,low,.077,h,frame,.107)
     if(entry){
      extrusion(u,low+h+.095,a+.47,.16,trimReach,trim,-.006)
      panel(u,low+.22,a,.23,trim,.11)
      panel(u+.096,low+.81,.055,.47,silverPaint,.123)
     }else if(band){
      extrusion(u,low+.91,a+.26,.07,.07,steel,.101)
      for(let x=-a/2;x<=a/2;x+=.245)panel(u+x,low,.036,.91,silverPaint,.149)
     }
     if(close&&!entry){
      panel(u+.24*a,low+.04,.25*a,h*.87,windowShade[(seed+l)%8],.088)
      panel(u,low+h-.12,a,.095,trim,.118)
     }
    }
   }
   if(fine&&commercial)for(let n=1;n<cols;n++)extrusion(n*span-w/2,floorY,.14,step,.138,frame,.004)
  }
  if(!shops?.some(s=>s[0]===j&&s[1]===f))panel(0,y-.29,w,.25,trim,.105)
  extrusion(0,y-.06,w,.18,.21,home?porcelain:trim,-.075)
  if(ranges&&ptr/9>begin){
   const R=w*.5+3
   // [OPT-05] 가로변 외벽 프러스텀 컬링 범위 기록(dx=0,dz=0으로 지붕 코니스 누락 방지, docs/ENGINE_OPTIMIZATION.md)
   ranges.push({start:begin,count:ptr/9-begin,x:e.x,z:e.z,y:base+b[4]*.5,h:b[4]*.5+4,
    w:abs(e.dx)*R+4,depth:abs(e.dz)*R+4,dx:0,dz:0})
  }
 }
}
// Baesan-ro 3-gil 42, May 2024. White side piers, blue glazing,
// louvres, a raised wordmark over the cafe and a crimson shop awning.
function flowerBuilding(i,face,y,h){
 const e=sectionOf([face[6],face[11]],0),w=e.l,H=h/4,base=y-h
 const [ink,wall,glass,red,dark,slat]=coffeeInk
 // The GIS wall has a projecting bay at vertex 7 and a recessed central door.
 // Set the screen at the front support plane and return the sides to the wall.
 const projection=max(0,...face.map(p=>(p[0]-e.x)*e.dz-(p[2]-e.z)*e.dx))
 if(projection>1.1||w<12||w>14)throw Error('배산로3길 점포 외벽 재확인')
 e.x+=projection*e.dz;e.z-=projection*e.dx
 normalStrip(e,0,base,w,h,projection+.07,wall,-projection-.055)
 const panel=(u,v,W,L,m,d)=>segmentPanel(e,u,v,W,L,m,d)
 const sign=(txt,u,dy,W,L,bg,color)=>board(e,u,base+dy,W,L,.286,{siteText:txt,index:i,bg,ink:color})
 for(let l=0;l<4;l++){
  const v=base+l*H
  panel(0,v,w,H,l?wall:dark,.048)
  panel(0,v+.14,w*.64,H-.32,glass,.08)
  for(let n=-2;n<=2;n++)panel(w*.16*n,v,.084,H,ink,.122)
  panel(0,v+H*.68,w*.64,.11,ink,.124)
  panel(0,v+H-.24,w,.24,dark,.116)
  panel(-.417*w,v,w*.163,H,ink,.083)
  for(let m=0;m<16;m++)normalStrip(e,-w*.417,v+m*H/16,.159*w,.069,.109,slat,.097)
 }
 normalStrip(e,0,base+H-.98,w,.17,.48,red,.024)
 panel(0,base+H-.98,w,.34,red,.255)
 sign('최 고 집',0,H-.61,w*.9,.59,'#24262b','#e6d598')
 sign('COFFEE FLOWER',.18,H*2-.69,w*.74,.73,'#232b38','#e6e2ce')
 sign('시엠 수학',.15,H*2+.08,w*.56,.63,'#293a62','#f1f4f9')
}
