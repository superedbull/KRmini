// CPU-side checks for one region. Run after build.cjs. This does not measure GPU speed.
//   node sokcho/check.cjs [region] [--compare-cpu]
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const region=process.argv[2]||'sokcho'
const html=fs.readFileSync(path.join(__dirname,'..',region,'dist/index.html'),'utf8')
const code=html.split('<script>')[1].split('</script>')[0]
const visible=html.split('<script>')[0].replace(/<style>[\s\S]*?<\/style>/,'')
for(const word of ['익산','영등동','무왕로','원광'])assert(!visible.includes(word),'Iksan text left in the page: '+word)
const ctx=new Proxy({measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,getImageData:()=>({data:new Uint8Array(64)})},{get:(x,n)=>x[n]||(()=>{})})
function element(){return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after(){}},classList:{toggle(){},add(){},remove(){}},setAttribute(n,v){this[n]=v},remove(){},after(){},getContext(k){return k==='2d'?ctx:null},append(){},blur(){},replaceChildren(){},addEventListener(){},insertAdjacentHTML(){},focus(){}}}
const nodes={drawer:{...element(),hidden:true}},document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),body:element()},window=element(),location={hash:'',search:''},history={replaceState(){}}
const requested=[],Image=class{set src(v){requested.push(v)}}
const compareCPU=process.argv.includes("--compare-cpu")
const Option=function(){},Path2D=function(){},innerWidth=compareCPU?448:1366,innerHeight=compareCPU?312:896,devicePixelRatio=1,requestAnimationFrame=()=>{}
const check=String.raw`
 let devicePixelRatioNow=1
 resize();city();indexEstates();buildStreetMap()
 {
 // Terrain against surveyed summits and water levels.
 const summit=(lon,lat)=>{const [x,z]=loc(lon,lat);let h=0;for(let u=-60;u<=60;u+=10)for(let v=-60;v<=60;v+=10)h=max(h,altitude(x+u,z+v));return h}
 for(const [name,lon,lat,h,tol] of REGION.summits||[]){
  const own=summit(lon,lat);console.log('summit',name,'survey',h,'model',own.toFixed(1));assert(abs(own-h)<=tol,name+' '+own)
 }
 // Water is level: every named water point sits exactly on a stored water cell, and the sea is at 0 m.
 for(const [name,lon,lat] of REGION.water||[]){
  const [x,z]=loc(lon,lat),y=altitude(x,z),near=[-9,0,9].flatMap(u=>[-9,0,9].map(v=>altitude(x+u,z+v)))
  assert(near.every(v=>abs(v-y)<.001),name+' is not level');console.log('water',name,y.toFixed(1),'m')
 }
 if(REGION.sea)assert.equal(altitude(...loc(...REGION.sea)),0)
 assert(D.buildings.every((b,i)=>roofs[i]-altitude(b[2],b[3])>1.9))
 const wet=D.buildings.filter(b=>altitude(b[2],b[3])<.05);console.log('buildings standing on water level',wet.length);assert(wet.length<40)
 // The same height envelope drives road textures and route culling.
 for(const b of D.buildings){
  const x=b[2],z=b[3],[lo,hi]=relief.range(x,z,x,z),y=altitude(x,z)
  assert(y>=lo-1e-6&&y<=hi+1e-6)
 }
 assert(cityTiers.terrainEnd>0&&cityTiers.bldEnd>cityTiers.terrainEnd&&cityTiers.propEnd>cityTiers.bldEnd)
 const streetTrees=ST.points.filter(([kind])=>kind==='avenue'||kind==='tree').length
 assert.equal(treeInstances.length,TREES.length);assert.equal(facadeTrees.length,TREES.length+streetTrees)
 const b0=D.buildings[0]
 assert(overlapsBuilding(b0[2],b0[3],roofs[0]-b0[4],.4,.4,.3))
 assert(!overlapsBuilding(b0[2],b0[3],1e5,.4,.4,.3))
 for(const [id,w] of Object.entries(ASPHALT)){
  const [,,line,n,,raw]=D.roads[id]
  if((ST.seafood7&&+id===271)||ST.cheong7?.passage?.[id]||ST.terminal7?.passage?.[id]||ST.north8?.passage?.[id]||ST.campus9?.passage?.[id]||ST.estate9?.passage?.[id]||ST.harbor9?.passage?.[id]||ST.daepo9?.passage?.[id]||ST.center9?.passage?.[id]||ST.west10?.passage?.[id]||ST.east10?.passage?.[id]||ST.passes10?.passage?.[id]||ST.homes10?.passage?.[id]||ST.south8?.passage?.[id]){
   assert(n===0&&w>=2.2&&w<raw,'passage '+id)
  }else if((ST.fact7&&[ST.fact7.north,ST.fact7.south,1765].includes(+id))||
    (ST.seafood7&&[509,1994].includes(+id))||ST.exit7?.reserved?.[id]||ST.campus9?.reserved?.[id]||ST.estate9?.reserved?.[id]||ST.harbor9?.reserved?.[id]||ST.daepo9?.reserved?.[id]||ST.center9?.reserved?.[id]||ST.west10?.reserved?.[id]||ST.east10?.reserved?.[id]||ST.passes10?.reserved?.[id]||ST.homes10?.reserved?.[id]||ST.south8?.reserved?.[id]||ST.market8?.reserved?.[id]||ST.north8?.reserved?.[id]||ST.beach8?.reserved?.[id]||ST.expo7?.reserved?.[id]||ST.cheong7?.reserved?.[id]||ST.lake6?.reserved?.[id]||ST.joy6?.reserved?.[id]||ST.east6?.reserved?.[id]||ST.west6?.reserved?.[id]||ST.blocks6?.reserved?.[id]){
   assert(w>=n*3&&w<=raw&&n>=1,'width '+id+' '+[n,w,raw])
  }else if(ST.central5?.reserved[id]||ST.north6?.reserved?.[id]){
   assert(w<=raw&&w>=3.5*n&&n>=2)
  }else if(ST.abai5&&[2182,2184,2192].includes(+id)){
   assert(n<=1&&w>=2.9&&w<raw)
  }else if(ST.abai5&&[2202,754,2196,2189,2300,2301,2454].includes(+id)){
   assert(n>=1&&w>=3*n&&w<=raw)
  }else if([2171,2443,2449].includes(+id)&&ST.ureong){
   assert.equal(n,2);assert(w<raw&&w>=3*n)
  }else assert(w<raw&&w>=3.5*n&&n>=2&&raw>5*n,"Unexpected width "+[id,n,w,raw])
  assert.equal(roadWidths.get(line),sourceWidths?raw:w)
 }
 console.log('estimated road widths',Object.keys(ASPHALT).length)
 let checked=0
 for(const t of traffic)if(!t.walk)for(const a of t.path.a){
  const d=a.s+a.l*.5,[x,z]=along(t.path,d,t.shift,t)
  const w=typeof bridgeRoute!=='undefined'&&t.path===bridgeRoute?min(a.w,t.path.w):a.w
  assert(hypot(x-a.x-.5*a.l*a.dx,z-a.z-.5*a.l*a.dz)+(t.bus?1.30:1.02)<=w*.5+.001,t.path.name)
  checked++
 }
 assert(checked>0)
 if(ST.ureong){
  // Check active lane/vehicle combinations inside both review windows.
  const targets=new Map([D.cheongdaeRoad,...ST.court.links,2209,966,2171,2443,2449].map(id=>[id,0]))
  const tested=new Set()
  for(const t of traffic)if(!t.walk){
   const path=t.path,key=[path.id,t.sign,t.lane,+t.bus].join(',')
   if(tested.has(key))continue
   tested.add(key)
   path.a.forEach((a,j)=>{
    const road=abs(laneRefs[path.id][j])-1
    if(!targets.has(road))return
    const n=ceil(a.l/.5)
    for(let k=0;k<n;k++){
     const [x,z,angle,blocked]=along(path,a.s+a.l*(k+.5)/n,t.shift,t)
     if(!(x>=-1160&&x<=-515&&z>=395&&z<=944||x>=370&&x<=920&&z>=-2145&&z<=-1560))continue
     const lift=deckLift(path,x,z),y=altitude(x,z)+lift+(lift>0?.1:.018)
     assert(!blocked&&!trafficOverlap({...t,x,z,a:angle,y}),[road,key,x,z].join(' '))
     targets.set(road,targets.get(road)+1)
    }
   })
  }
  for(const [id,n] of targets)assert(n>0,'no traffic sampled on road '+id)
  console.log('street clearance samples',Array.from(targets.values()).reduce((a,b)=>a+b,0))
  for(const id of [ST.court.route,ST.ureong.route,66,194]){
   assert.equal(routes[id].a.length,laneRefs[id].length)
   for(const [k,a] of routes[id].a.entries()){
    const r=abs(laneRefs[id][k])-1
    assert(!retiredRoads.has(r)&&r>=0)
    const xy=D.roads[r][2]
    assert(xy.some((x,j)=>j%2===0&&hypot(x-a.x,xy[j+1]-a.z)<.61))
   }
  }
  assert(!traffic.some(t=>t.path.id===ST.court.merged))
  assert(!fineRoads.some(r=>retiredRoads.has(r.id)))
  assert(D.retiredBuildings.every(i=>!registry.some(row=>row.b===i)))
 }
 if(ST.quay5){
  assert.equal(deckLift(undefined,788,390),0)
  for(const [p,n] of [[ST.border6.cross,4],[ST.north6.cross,3],[ST.north6.stadium,5],[ST.north6.dongmyeong,4],[ST.west6.cross,4]]){
   assert.equal(crossings6.find(c=>c.x===p[0]&&c.z===p[1])?.arms.length,n,'6판 신호 교차로 '+p)
  }
  for(const i of D.retiredBuildings)assert(!D.links.includes(i),'숨은 점포 '+i)
  for(const [p,count] of [[ST.central5.north,3],[ST.central5.bank,4],[ST.central5.rodeo,4]]){
   assert.equal(crossings6.find(c=>c.x===p[0]&&c.z===p[1])?.arms.length,count,"central junction "+p)
  }
  for(const [x,z] of [[879.27,380.67],[881.2,500.38],[-854.05,227.47]]){
   assert.equal(crossings6.find(c=>c.x===x&&c.z===z)?.arms.length,4,"junction "+x)
  }
  for(const sign of ["대박문어유통","emart","뉴욕제과","부영2단지","bhc","원조춘천닭갈비","GOURMET PALACE","P₂","바다정원","CU"])assert(panels.some(p=>p.siteText===sign),sign)
  let parkingSamples=0
  for(const trip of visitorParking.trips){
   const [u,v]=trip.model.bay
   const parked=trip.at(trip.park)
   assert.equal(parked.phase,'park')
   assert(hypot(parked.x-u,parked.z-v)<.001)
   for(let k=0;k<trip.leave;k+=.04){
    const {x,z,a,raised}=trip.at(k),y=altitude(x,z)
    assert(!trafficOverlap({x,z,a,y}),'parking building '+[k,x,z])
    if(hypot(x-trip.model.gate[0],z-trip.model.gate[1])<2.55)assert(raised>.99,'barrier '+[k,x,z])
    if(trip.model.island){
     const [X,Z,hx,hz]=trip.model.island
     assert([0,PI/2,a,a+PI/2].some(q=>abs((X-x)*cos(q)+(Z-z)*sin(q))>hx*abs(cos(q))+hz*abs(sin(q))+2.24*abs(cos(a-q))+.97*abs(sin(a-q))),'booth '+[k,x,z])
    }
    for(const [X,Z,b] of F.parking){
     if(hypot(X-x,Z-z)>5)continue
     const extent=(a,q)=>abs(cos(a-q))*2.24+abs(sin(a-q))*.97
     assert([a,b,a+PI/2,b+PI/2].some(q=>abs((X-x)*cos(q)+(Z-z)*sin(q))>extent(a,q)+extent(b,q)),'parking car '+[k,x,z,X,Z])
    }
    parkingSamples++
   }
  }
  console.log('visitor parking clearance samples',parkingSamples)
  const areas=[ST.south5,ST.central5,ST.abai5,ST.west6,ST.north6,ST.border6,ST.joy6,ST.fact7,ST.expo7,ST.cheong7,ST.south8,ST.beach8,ST.campus9,ST.estate9,ST.harbor9,ST.daepo9,ST.center9].filter(o=>o?.refs)
  const targets=new Map([ST.south5.cheongdae,ST.south5.oncheon,ST.quay5.end,
   ST.abai5.portLink,2454,ST.abai5.west,...ST.central5.links,1062,1063,2414,2425,2344,ST.east6.shore,...ST.west6.links,...ST.north6.links,...ST.border6.links,...ST.joy6.links,
   ...ST.passes10.links,1717,1765,...ST.fact7.links,795,801,796,813,...(ST.south8?.links||[])].map(i=>[i,0]))
  for(const area of areas){
   for(const id of area.merged||[])assert(!traffic.some(t=>t.path.id===id))
   for(const [id,refs] of Object.entries(area.refs)){
    assert.equal(routes[id].a.length,refs.length)
    assert.deepEqual(laneRefs[id],refs)
   }
  }
  const active=new Set()
  for(const t of traffic)if(!t.walk){
   const path=t.path,key=[path.id,t.sign,t.lane,+t.bus].join(',')
   if(active.has(key))continue
   active.add(key)
   path.a.forEach((a,j)=>{
    const road=abs(laneRefs[path.id][j])-1
    if(!targets.has(road))return
    const count=ceil(a.l/.5)
    for(let k=0;k<count;k++){
     const [x,z,angle,blocked]=along(path,a.s+a.l*(k+.5)/count,t.shift,t)
     const lift=deckLift(path,x,z),y=altitude(x,z)+lift+(lift>0?.1:.018)
     assert(!blocked&&!trafficOverlap({...t,x,z,a:angle,y}),[road,key,x,z].join(' '))
     targets.set(road,targets.get(road)+1)
    }
   })
  }
  for(const [id,n] of targets)assert(n>0,'no new road samples on '+id)
  console.log('new street clearance samples',Array.from(targets.values()).reduce((a,b)=>a+b,0))
 }
 // Scene mesh.
 assert(buf.subarray(0,ptr).every(Number.isFinite))
 for(let j=0;j<ptr;j+=9)assert(abs(buf[j])<D.w+500&&abs(buf[j+2])<D.h+500,'geometry outside local map')
 const total=ptr/9,part=partitionCity(buf,ptr),{list,packed}=part;assert.equal(packed.length,ptr);assert.equal(list.reduce((n,g)=>n+g.count,0),total)
 console.log({buildings:D.buildings.length,triangles:total/3,trees:TREES.length,routes:routes.length,cars:traffic.length,estates:residentialLabels.length,signs:panels.length,signals:crossings6.length})
 if(REGION.id==='sokcho')assert(residentialLabels.length>60)
 assert.equal(ROOFS.index.length,D.buildings.length);assert.equal(ROOFS.form.length,D.buildings.length)
 assert(ROOFS.palette.length>0&&ROOFS.palette.every(c=>typeof c==='string'&&/^[0-9a-f]{6}$/i.test(c)),'invalid roof colour')
 assert(ROOFS.index.every(k=>Number.isInteger(k)&&k>=0&&k<ROOFS.palette.length),'invalid roof palette index')
 assert(ROOFS.form.every(f=>Number.isInteger(f)&&f>=0&&f<=3),'invalid roof form')
 const borrowed=ROOFS.estimated??0
 assert(Number.isInteger(borrowed)&&borrowed>=0&&borrowed<=D.buildings.length)
 if(borrowed)assert(html.includes('항공사진이 없는 건물 '+borrowed.toLocaleString('ko-KR')+'개'))
 console.log('roofs',{pitched:ROOFS.form.filter(Boolean).length,coloured:ROOFS.index.length,borrowed})
 assert(ROOFS.form.every((f,i)=>!f||D.buildings[i][5]<=2&&D.buildings[i][0]!=='apartments'))
 // Nothing from Iksan may be attached by building number or name.
 assert(!panels.some(p=>/익산/.test([p.venue,p.txt,p.style?.name].join())&&!/익산/.test(S[p.idStore]?.[0]||'')))
 assert.equal(D.buildings.filter(b=>b[14]&&/영등동|어양동|부송동|마동|신동/.test(b[14])).length,0)
 // Sokcho: bridges carry traffic above the harbour, and lane positions stay on the deck.
 if(typeof bridgeRoute!=='undefined'){
  // Daepho-dong 178-67 is beside a 39.2 m, four-lane source envelope.
  const id=D.roads.findIndex(r=>r[1]==='동해대로'&&r[5]===39.2&&r[2].includes(2017.43))
  if(id>=0){
   const b=D.buildings.find(b=>b[14]==='대포동 178-67')
   const [, ,line,n,,raw]=D.roads[id],{edge,nearby}=require('./audit.cjs')
   const points=a=>Array.from({length:a.length/2},(_,j)=>a.slice(j*2,j*2+2))
   const pts=points(b[8].slice(0,b[13]*2)),path=points(line)
   const lot={p:b.slice(2,4),rim:pts.map((p,j)=>edge(p,pts[(j+1)%pts.length]))}
   const {gap}=nearby(path.slice(1).map((p,j)=>edge(path[j],p)),lot)
   assert.equal(n,4);assert(gap<raw/2&&gap>=ASPHALT[id]/2+.299)
  }
  for(const x of [2290,2304,2330,2352])for(const z of [1535,1547,1558])assert(altitude(x,z)<resortDeck-3,'pool below terrain')
  for(const [,[x,y,z]] of arrivalPath){
   assert(walkHeight(x,z)>=y-.01&&y>=altitude(x,z),'resort driveway')
  }
  assert.equal(REGION.closeups.length,9)
  assert.equal(new Set(REGION.closeups.map(a=>a[0])).size,REGION.closeups.length)
  assert.equal(replacedByModel.size,19)
  // Panoramas, GIS records and rendering proxies are separate sources.
  assert.deepEqual(portShopIds,[18614,18625]);assert.deepEqual(northShopIds,[17832,17911])
  for(const i of portStreet.occluded)assert.equal(D.buildings[i][14],'대포동 421-1')
  for(const id of [...portShopIds,...northShopIds])assert(!portStreet.blocked.has(D.buildings[id]))
  for(const sign of ['속초대게촌','하롱베이','충청도','젓갈','진희회집','대흥 건어물 · 젓갈 총 직판장'])assert(panels.some(p=>p.siteText===sign),sign)
  for(const u of [-36,0,14,26,40])assert(portStreet.at(u).slice(0,3).every(Number.isFinite))
  assert(approachRoad.pos(-20,1)<882.93,'restaurant frontage')
  for(const layer of [portStreet,approachRoad])for(const density of [.49,1,5]){
   let strokes=0
   layer.draw(ctx,(a,o,w,col)=>{assert(a.length>=4&&a.every(Number.isFinite)&&w>0&&col);strokes++},density)
   assert(strokes>1)
  }
  let seaMask
  const testGL=new Proxy({texImage2D(t,l,f,w,h,b,fmt,tp,data){if(w===D.n&&h===D.m)seaMask=data}},{get:(o,k)=>o[k]||(()=>0)})
  seaField.bind(testGL,()=>0)
  assert.equal(seaMask.length,D.n*D.m*4)
  const seaAt=(x,z)=>seaMask[4*(round((x-D.start[0])/D.step[0])+round((z-D.start[1])/D.step[1])*D.n)]
  for(const p of [[690,282],[220,-256],[70,-2850],[2551,-395],[1200,-1300],[2111,2538]])assert.equal(seaAt(...p),0)
  for(const p of [[1726,526],[2878,-1700]])assert.equal(seaAt(...p),255)
  for(const b of [memorialOutline,expoTower,hakmu,4617,4234,5062,5048,7601,15548,15569,18042,18043,17832,17911,18614,18625,17906,17957,17378])assert(replacedByModel.has(b))
  assert.equal(D.links[4365],15569);assert.equal(D.links[5524],15548)
  assert(S.every((r,i)=>r[6]!=='대포동 995'||D.buildings[D.links[i]]?.[14]!=='대포동 641-4'))
  for(const sign of ['만석닭강정','STARBUCKS COFFEE','속초시청 중앙로183','씨크루즈']){
   const p=panels.find(q=>q.siteText===sign)
   assert(p&&[p.x,p.y,p.z,p.w,p.h].every(Number.isFinite),sign)
   drawBoard(p,canvasOf(512))
  }
  for(const [,category,name] of REGION.closeups){
   assert(category&&name)
   query.value=name;filter();assert(places.some(p=>p.name===name),name)
  }
  query.value='';filter()
  assert(bridgeSections.length>0)
  for(const b of fineRoads){
   if(ST.passes10&&b.id===1846&&!sourceWidths){
    const pieces=groundRoads.filter(t=>t.id===1846)
    assert.equal(pieces.length,2);assert(pieces.every(t=>t.u<=547||t.x>=671))
    assert(deckLift(routes[7],617,1203)>5&&deckLift(routes[13],617,1203)>5)
    assert.equal(deckLift(undefined,617,1203),0)
    continue
   }
   if(ST.expo7&&b.id===796&&!sourceWidths){
    const pieces=groundRoads.filter(t=>t.id===796)
    assert.equal(pieces.length,2)
    assert(pieces.every(t=>t.z>=237||t.v<=148))
    continue
   }
   if(ST.fact7&&b.id===668){
    const pieces=groundRoads.filter(t=>t.id===668)
    assert.deepEqual(pieces.map(t=>t.a),[b.a.slice(0,20),b.a.slice(22)])
    continue
   }
   if(!bridgeIds.has(b.id)||b.n!==4)assert(groundRoads.includes(b))
   else for(const t of groundRoads.filter(t=>t.id===b.id))assert(t.v<=bridgeBounds.z||t.z>=bridgeBounds.v)
  }
  for(const p of bridgeSections)assert(abs(walkHeight(p.x,p.z)-deckLevel(p.z)-.06)<.001)
  const mid=nearestAlong(bridgeRoute,...loc(128.5935,38.2045))[0],[bx,bz]=along(bridgeRoute,mid);assert(deckLift(bridgeRoute,bx,bz)>12)
  for(const t of traffic.filter(t=>t.path===bridgeRoute)){placeCar(t);assert(t.y>=deckLevel(t.z))}
 }
 ptr=0;buf=new Float32Array(27*60000)
 // Include the regional street, school, building and rooftop navigation paths.
 assert(roadByBuilding.filter(Boolean).length===D.buildings.length-retiredParts.size)
 assert(roadSurvey.size>=fineRoads.filter(r=>!['construction','proposed'].includes(r.k)).length)
 assert(!avenueNames.some(n=>n.includes('익산')))
 assert(facadeRows.length&&frontageRuns.length===avenueNames.length)
 const twoSides=frontageRuns.findIndex(run=>['왼쪽','오른쪽'].every(side=>run.some(([,r])=>r.side===side)))
 assert(twoSides>=0);assert(changeTrip('road-'+twoSides+'-0'))
 for(const side of ['왼쪽','오른쪽','']){$('sideFilter').onclick();assert.equal(sideFilter,side)}
 for(const [j] of campusViews.entries())assert(changeTrip('school-'+j))
 const apt=D.buildings.findIndex(b=>b[0]==='apartments')
 if(apt>=0)for(const roof of [false,true]){assert(visitBlock(apt,roof));assert.equal(activeTown,'');assert(view.every(Number.isFinite))}
 assert.equal($('estatePicker').hidden,!blocksByEstate.size)
 location.hash='#building-0';openingView();assert(view.every(Number.isFinite))
 assert(Object.values(regionalBenchmarks).every(([x,z,k])=>inside(x,z)&&k>0))
 console.log('routes checked',checked,'street groups',avenueNames.length,'walls',facadeRows.length,'schools',campusViews.length)
 if(REGION.id==='sokcho'){
  const life=oceanLife,N=360
  assert.equal(life.pods.length*3,15);assert.equal(life.breaks.length,5);assert.equal(seaFleet.length,10);assert.equal(guidedWalk.members.length,8)
  for(let n=0;n<N;n++){
   const k=n/N
   for(const [i] of life.pods.entries())for(let j=0;j<3;j++){
    const {x,z}=life.swim(TAU*k/.28,j,i)
    assert(boatWater(x,z,3)&&life.sea(x,z),'dolphin '+i+' '+x+' '+z)
   }
   for(const [i] of life.breaks.entries()){
    const {x,z}=life.surf(24*k,i)
    assert(boatWater(x,z,8)&&life.sea(x,z),'surfer '+i+' '+x+' '+z)
   }
   for(const track of seaFleet){
    const {x,z}=seaPose(track,k*abs(track[5]))
    assert(boatWater(x,z,track[7]*.6)&&life.sea(x,z),'boat '+track)
    for(const [X,Z] of [...life.pods,...life.breaks])assert(hypot(x-X,z-Z)>51,'boat near swimmers')
   }
   for(const [gap] of guidedWalk.members){
    const [x,z]=guidedWalk.position(guidedWalk.distance(k*105)-gap)
    const [edgeX]=entranceRoad.at(z,roadWidths.get(D.roads[2562][2])*.5)
    assert(x-edgeX>.33&&x-edgeX<2.18,'tourist outside sidewalk')
   }
  }
  for(const key of Object.keys(coastViews)){
   location.hash='#coast-'+key;openingView()
   const [x,z]=coastViews[key][5](simTime)
   assert(abs(cam.x-x)<.001&&abs(cam.z-z)<.001&&inside(x,z),key)
   const anim=['dolphins','surf','guide','cruise'].includes(key)||trackedParking.has(key)
   assert.equal(!!coastFocus,anim)
   motion=true;tick(.05);limit();prepareCamera()
   assert(view.every(Number.isFinite))
   if(["daegwang","soya","cheonghak","rodeo","abai","quay","emart",'joyroad','border','lake','lakeeast','carpark','gyodong','subok','cheonghak2','by53','by','dong','yeongrang','yrsea','marketpark','marketgate','marketbus','beach1','beach2','onjeong','mart','ssari','hutees','terminalrear','alley105','council','hallroof','yeongtower','yeongpark','searoof','rosetown','roseentry','rosegate','eastport','eastfish','daepobay','daepostay','daepogate','marketstreet','sangdomun','jungdomun','canoe','underpass','alleyhill','gyotwo','gyoone','center40','yr6','mugung','iparkgate','iparknorth','kccgate'].includes(key)){
    pavement();exteriorDetail();prepareStill(viewStamp());moving();labels()
    assert(architecturalMesh.every(Number.isFinite)&&stillMesh.every(Number.isFinite)&&buf.subarray(0,ptr).every(Number.isFinite),key)
   }
   if(anim){
    assert(hypot(cam.x-x,cam.z-z)>.001,key)
    const paused=[cam.x,cam.z,simTime]
    motion=false;tick(.05);assert.deepEqual([cam.x,cam.z,simTime],paused)
    motion=true;ptr=0;(trackedParking.has(key)?visitorParking:life).draw(simTime)
    assert(ptr>0&&ptr<=buf.length&&buf.subarray(0,ptr).every(Number.isFinite),key)
   }
   userMove();assert.equal(coastFocus,null)
  }
  console.log('coastal trajectories',N*(life.pods.length*3+life.breaks.length+seaFleet.length+guidedWalk.members.length),'presets',Object.keys(coastViews).length)
  ptr=0
 }
 // Each sight shows its own label, at desktop and phone size.
 // Numbered views are listed in order, and Sokcho has all eight.
 {const n=SIGHTS.filter(s=>s.n).map(s=>s.n);assert.deepEqual(n,[...n].sort((a,b)=>a-b));if(REGION.id==='sokcho')assert.deepEqual(n,[1,2,3,4,5,6,7,8])}
 assert(SIGHTS.length>=4,'too few sights')
 for(const s of SIGHTS)assert(inside(s.x,s.z),s.name)
 resetTowns('전체')
 for(const s of SIGHTS){query.value=s.name;filter();assert(places.includes(s),s.name)}
 query.value='';filter()
 let shown=0
 for(const [w,h] of [[1366,896],[390,844]]){
  width=w;heightPx=h;hudKey=''
  for(let i=0;i<SIGHTS.length;i++){
   visitSight(i);limit();prepareCamera();pavement();exteriorDetail();prepareStill(viewStamp());moving();labels()
   assert(visibleBatches(list,view).length>0)
   assert(visibleCityBatches(part,view).b3.length,'missing terrain')
   assert(architecturalMesh.every(Number.isFinite))
   assert(stillMesh.every(Number.isFinite)&&buf.subarray(0,ptr).every(Number.isFinite))
   if(typeBoxes.some(o=>o.sight&&o.i===i))shown++;else console.log('label hidden',w,SIGHTS[i].name,project(SIGHTS[i].x,SIGHTS[i].y,SIGHTS[i].z).map(round))
  }
  for(let i=0;i<SCENES.length;i++){visitScene(i);prepareCamera();baseMap(daylight());pavement();prepareStill(viewStamp());moving();labels();assert(buf.subarray(0,ptr).every(Number.isFinite))}
  exitMode()
 }
 assert.equal(shown,2*SIGHTS.length)
 // Tiles that arrive while the camera is still must appear.
 if(VWORLD_KEY){visitSight(0);cam.k=.2;limit();prepareCamera();pavement()
  const rev=patchMap.revision;refreshGround();assert(patchMap.revision>rev)
  cam.k=3;limit();prepareCamera();pavement();const r=patchMap.revision;pavement();assert.equal(patchMap.revision,r);refreshGround();pavement();assert(patchMap.revision>r)}
 // Large windows at every zoom must still draw tiles over the whole view.
 if(VWORLD_KEY)for(const [w,h,ratio] of [[2324,1571,1],[2560,1440,2],[3840,2160,1]]){
  width=w;heightPx=h;devicePixelRatioNow=ratio
  for(const k of [.2,.35,.5,.7,1,1.5,2.2,3.3,5,8,14]){
   const g=canvasOf(8).getContext('2d'),size=max(w,h)/k*1.5
   let drawn=0;g.drawImage=(...a)=>{if(a[0]!==groundImg)drawn++}
   for(const t of tiles.values())t.ready=true
   const before=requested.length;drawTiles(g,0,0,size,k*ratio,false)
   for(const t of tiles.values())t.ready=true
   drawTiles(g,0,0,size,k*ratio,false)
   assert(drawn>0&&requested.length-before<=TILES_PER_VIEW,'tiles at scale '+k+': '+drawn+' drawn, '+(requested.length-before)+' requested')
  }
 }
 width=1366;heightPx=896;hudKey=''
 // Every real peak is higher than the coast in the horizon data.
 for(const [name,lon,lat] of farPeaks){const h=ridgeHeight(...loc(lon,lat));console.log('ridge',name,round(h));assert(h>300,name)}
 for(const m of ['ride','tour','walk','drone']){enterMode(m);tick(.1);exitMode()}
 $('landToggle').onclick();labels();assert(!showLand&&hits.length===0);$('landToggle').onclick()
 for(const t of ['전체',...(REGION.towns||[]).map(t=>t[0])])resetTowns(t)
 if(REGION.id==='sokcho'){
  resetTowns('교동');assert.equal(activeTown,'교동')
  assert(visible.length>0&&visible.every(p=>S[p.i][2]==='교동'))
  resetTowns('전체');assert.equal(visible.length,S.length)
 }
 if(VWORLD_KEY){assert(requested.length>20&&requested.every(u=>/^https:\/\/api\.vworld\.kr\/req\/wmts\/1\.0\.0\/[\w-]+\/Base\/1[4-9]\/\d+\/\d+\.png$/.test(u)));console.log('V-World tiles requested',requested.length)}
 else assert.equal(requested.length,0,'offline build must not request map tiles')
 console.log('sight labels',shown,'/',2*SIGHTS.length)}
`
const scenario=compareCPU?require('./coverage/compare-cpu.cjs'):check
try{eval(code.slice(0,code.lastIndexOf('})();'))+scenario+'\n})();')}catch(e){console.error(e.stack.slice(0,900));process.exitCode=1}
