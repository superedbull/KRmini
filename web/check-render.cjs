// CPU-side regression and culling checks. This is not a GPU frame-rate measurement.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0].replace('const infillWest=western',process.argv.includes('--baseline')?'const infillWest=false':'const infillWest=western')
const ctx=new Proxy({measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,getImageData:()=>({data:new Uint8Array(64)})},{get:(x,n)=>x[n]||(()=>{})})
function element(){return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after(){}},classList:{toggle(){},add(){},remove(){}},setAttribute(n,v){this[n]=v},remove(){},after(){},getContext(k){return k==='2d'?ctx:null},append(){},blur(){},replaceChildren(){},addEventListener(){},insertAdjacentHTML(){}}}
const nodes={drawer:{...element(),hidden:true}},document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),body:element()},window=element(),location={hash:'',search:''}
const Option=function(){},Path2D=function(){},innerWidth=1366,innerHeight=896,devicePixelRatio=1,requestAnimationFrame=()=>{}
const check=String.raw`
 resize();city();indexEstates()
 {
  const J=crossings6.find(t=>t.arms[0].sampled)
  assert(J&&J.arms.length===4)
  assert(!TREES.some(([x,z])=>hypot(x-J.x,z-J.z)<29))
  const guided=routes.filter(q=>q.pilot)
  assert.equal(guided.length,2)
  for(const q of guided)for(const dir of [-1,1]){
   const mid=q.pilot.mid,{spec,w}=q.pilot.arms[dir<0?0:1]
   for(const lat of (q===mainRoad?[1.62,4.92,7.9,8.22]:[6.864])){
    const lateral=-dir*lat
    assert.equal(followPocket(q,mid+dir*98,lateral),lateral)
    assert.equal(followPocket(q,mid-dir*35,lateral),lateral)
    let last=lateral
    for(let u=0;u<=98;u++){
     const cur=followPocket(q,mid+dir*u,lateral)
     assert(abs(cur-last)<.32)
     if(u>=22&&u<82){
      const edges=spec.lanes.map((_,k)=>laneField(spec,q.w/2,w,k,u))
      assert(edges.slice(1).some((v,k)=>edges[k]+1.28<=dir*cur&&dir*cur<=v-1.28))
     }
     last=cur
    }
   }
  }
  const legends=[]
  ctx.fillText=t=>legends.push(t)
  for(let b of J.arms){
   let spec=b.survey, at=approachAt(J,b),d=hypot(spec.node[0]-J.x,spec.node[1]-J.z)
   assert(hypot(...at(d).slice(0,2).map((v,k)=>v-spec.node[k]))<.01)
   assert(abs(b.stopAt-d-6.04)<.001)
   assert.equal(spec.lanes.length,b.name==='무왕로'?4:5)
   const half=b.w/2,incoming=spec.lanes.reduce((n,t)=>n+t[0],0)
   for(let u=25;u<=approachEnd;u+=1){
    let pos=spec.lanes.map((_,j)=>laneField(spec,half,incoming,j,u))
    assert(pos.slice(1).every((v,k)=>v-pos[k]>2.8))
    assert(pos.at(-1)<=.00001)
    if(u===approachEnd)assert(abs(pos.at(-1))<.001)
   }
   assert(spec.lanes.every(t=>t[0]>=2.5&&t[0]<=3.8))
  }
  for(let zoom of [.5,2,8,23])pilotPaint(ctx,J,clamp(.72/zoom,.138,.39))
  assert(legends.includes('50'))
  assert(legends.includes('영등')&&legends.includes('중학교')&&!legends.includes('어린이보호'))
  assert.equal(panels.filter(p=>p.venue==='keepRight').length,8)
  for(let key of ['speed50','muwang-guide'])assert.equal(panels.filter(p=>p.venue===key).length,1)
  for(let p of panels)if(p.venue)drawBoard(p,canvasOf(512))
  assert(legends.includes('무왕로')&&legends.includes('Muwang-ro'))
  const ads=panels.filter(p=>p.venue==='brand/martPoster')
  assert.equal(ads.length,1)
  const ad=ads[0]
  assert.equal(ad.index,6158)
  assert(ad.dz>.01&&ad.dx<-.99)
  let rect
  const oldDraw=ctx.drawImage
  martPoster={naturalWidth:1190,naturalHeight:1322}
  ctx.drawImage=(img,x,y,w,h)=>{rect=[x,y,w,h]}
  drawBoard(ad,canvasOf(1024))
  const [x,y,w,h]=rect
  assert(x>=0&&y>=0&&x+w<=1&&y+h<=1)
  assert(abs(ad.w*w/(ad.h*h)-1190/1322)<.00001)
  ctx.drawImage=oldDraw;martPoster=null
  visitStreet(55);prepareCamera()
  assert(eye&&mode==='drone'&&abs(hypot(eye.x-ad.x,eye.z-ad.z)-20)<.01)
  const [px,py]=project(ad.x,ad.y,ad.z)
  assert(abs(px-width/2)<width*.12&&abs(py-heightPx/2)<heightPx*.14)
  addBoards()
  const tile=artSlots.slice(0,4).find(v=>v?.id===ad.id)
  assert(tile&&posterBounds&&posterBounds.left<px&&posterBounds.right>px)
  tile.dirty=false;stillFrame='static-camera'
  let copies=0;ctx.drawImage=()=>copies++
  installMartArt({naturalWidth:1190,naturalHeight:1322})
  assert.equal(copies,1);assert(tile.dirty&&!stillFrame)
  ctx.drawImage=oldDraw;martPoster=null
  for(let j of [26,53,54]){visitStreet(j);prepareCamera();assert(Number.isFinite(cam.k))}
 }
 {let count=0,numbered=0,ref={},signs=0
 const surveyRows=frontageRuns.flat(),onRoad=new Set(surveyRows.map(([,s])=>s.road))
 const buildings=new Set(surveyRows.map(([i])=>i).filter(i=>i>=0))
 assert.equal(buildings.size,D.buildings.length-retiredParts.size)
 assert([...buildings].every(i=>!retiredParts.has(i)&&roadByBuilding[i]))
 assert([...roadSurvey].every(([k,r])=>!r.mid||onRoad.has(k)))
 assert(surveyRows.every(([i,s])=>Number.isFinite(s.position)&&(i<0?Number.isFinite(s.x+s.z):[...s.edges].every(j=>j>=0&&j<D.buildings[i][13]))))
 if(western){
  for(const [lot,count] of [['모현동1가 883',12],['송학동 908',10],['송학동 330',8]]){
   const rows=D.buildings.filter(b=>b[14]===lot&&b[0]==='apartments')
   assert.equal(rows.length,count)
   assert(rows.every(b=>styleFor(b).num&&roofStudy(b,styleFor(b))))
  }
  assert.equal(D.buildings[mohCafe][14],'모현동1가 320')
  assert.equal(D.buildings[27089][14],'모현동2가 289')
  assert.equal(railRuns.length,2)
  assert.equal(RAIL.platforms.length,5)
  assert(railRuns.every(r=>r.len>6800&&r.s0>2000))
  assert(panels.some(p=>p.index===cinemaId&&p.venue==='brand/cinema'))
  assert(panels.some(p=>p.index===raumId&&p.siteText==='RAUM'))
  assert(ktxDistance(-4)===0)
  assert.equal(ktxDistance(4),0)
  for(const track of railRuns){
   for(let s=10;s<track.len-10;s+=8){
    let [x,y,z,a,h]=ktxPose(track,s)
    assert([x,y,z,a,h].every(Number.isFinite))
    assert(abs(h)<.2)
   }
  }
  assert(panels.some(p=>p.index===12357&&p.siteText==='익 산 역'))
  assert(panels.some(p=>p.index===19438&&p.siteText==='emart'))
  for(let i of [19247,29444,mohCafe])assert(panels.some(p=>p.index===i&&p.venue==='brand/siren'))
  const cafe=panels.find(p=>p.siteText==='COFFEE FLOWER')
  assert(cafe)
  const front=D.buildings[cafe.index][8]
  for(let j=0;j<front.length;j+=2){
   const gap=(cafe.x-front[j])*cafe.dz-(cafe.z-front[j+1])*cafe.dx
   assert(gap>.24,'Store lettering intersects the facade')
  }
 }
 console.log('Network',onRoad.size,'links',surveyRows.filter(([i])=>i<0).length,'road-only views',surveyRows.filter(([,r])=>r.review).length,'remote matches')
 if(process.argv.includes('--streets')){
  fs.writeFileSync('frontage-check.json',JSON.stringify(frontageRuns.map((run,id)=>({name:avenueNames[id],id,stops:run.map(([i,r])=>[i,r.road,r.side,r.source,r.gap,!!r.observed,!!r.review,[...r.edges]])}))))
 }
 const audit=[], seen=new Set()
 assert(showLand)
 for(let [i,b] of D.buildings.entries()){
  if(b[0]!=='apartments')continue
  const s=styleFor(b),k=apartmentEvidence(b).kind
  ref[k]=(ref[k]||0)+1;count++
  const t=roofStudy(b,s),key=[b[14],s.name,s.num].join('/')
  if(s.num&&seen.has(key))throw Error('Duplicate building '+key)
  seen.add(key)
  const orig=roofOrigins.get(b),shift=orig?hypot(orig[0]-b[2],orig[1]-b[3]):0
  audit.push({id:i,legacyOffsetM:round(100*shift)/100,lot:b[14],complex:s.name,block:s.num||null,floors:b[5],facade:k,
   roof:t?{method:t.form==='tint'?'aerial-colour':'aerial-reference',shape:t.form,groups:t.groups,material:t.ink,
    fitted:roofBuilt.get(b)??null}:s.profile==='global'?{method:'prior-reference'}:null,
   review:[...(shift>.01?['legacy-offset']:[]),...(!s.num?['block']:[]),...(k!=='individual'?['facade']:[]),...(!t&&s.profile!=='global'?['roof',roofReview(b)]:[]),
    ...(t?.form==='tint'?['roof-layout']:[]),...(t?.groups&&t.form!=='golden'&&t.groups!==(roofBuilt.get(b)||0)?['roof-fit']:[])]})
  const boards=panels.filter(p=>p.apt&&p.index===i)
  if(s.num){
   numbered++
   assert(b[1].includes(s.num)&&boards.some(p=>p.style.num===s.num),i+' '+b[1])
  }
  for(let p of boards){drawBoard(p,canvasOf(512));signs++}
 }
 assert.equal(D.buildings.slice(0,coreCount).filter(b=>b[0]==='apartments').length,415)
 assert(count>=415&&numbered>=399)
 assert.equal(D.buildings.length,coreCount+2+(riverArea?riverSource.buildings.length:0)+(western?.buildings.length||0)+(western?3:0)+(infillWest?infillWest.buildings.length:0)+(SOUTH?.buildings.length||0)+(SOUTH?estateShapes.length+1:0))
 assert.equal(styleFor(D.buildings[6053]).num,'501')
 assert(panels.some(p=>p.apt&&p.index===6053&&p.style.num==='501'))
 assert.equal(D.buildings[sparkID][5],6);assert.equal(D.buildings[sparkID+1][5],14)
 if(SOUTH)assert.deepEqual(D.buildings.filter(b=>b[0]==='apartments'&&b[14]==='마동 137-1').map(b=>styleFor(b).num).sort(),Array.from({length:10},(_,k)=>String(201+k)))
 assert.deepEqual(globalTowers.map(b=>b[5]),[16,20,20])
 assert.equal(residentialLabels.find(g=>g.name.includes('글로벌카운티')).list.length,3)
 const bad=buf.subarray(0,ptr).findIndex(n=>!Number.isFinite(n))
 if(bad>=0)console.log('First bad vertex',bad,Array.from(buf.slice(bad-bad%9,bad-bad%9+9)))
 assert.equal(bad,-1)
 const total=ptr/9,{list,packed}=partitionCity(buf,ptr)
 assert.equal(packed.length,ptr)
 assert.equal(list.reduce((n,g)=>n+g.count,0),total)
 const countMethod=method=>audit.filter(r=>r.roof?.method===method).length
 const applied=countMethod('aerial-reference')+countMethod('aerial-colour')
 console.log('Roof layout',countMethod('aerial-reference'),'colour only',countMethod('aerial-colour'),'fit review',audit.filter(r=>r.review.includes('roof-fit')).length)
 if(SOUTH)assert.equal(applied,roofLedger.size+aerialRoofs.size)
 if(SOUTH){
  assert.equal(estateIds.size,31)
  for(const [i,p] of estateSites.entries()){
   const rows=audit.filter(r=>r.lot===p.lot)
   assert.equal(rows.length,[10,3,5,4,9][i])
   assert(rows.every(r=>r.roof&&r.block&&!retiredParts.has(r.id)))
   assert(p.spaces>0,p.name+' parking')
  }
  console.log('New yards',estateSites.map(p=>[p.spaces,p.treeCount]))
  if(process.argv.includes('--field')){
   const streams=D.roads.filter(r=>r[0]==='stream').map(r=>[5,r[2]])
   fs.mkdirSync('../build',{recursive:true})
   fs.writeFileSync('../build/field-input.json',JSON.stringify({
    frame:[D.lon,D.lat,D.dx,D.dy],lots:D.buildings.map((b,i)=>retiredParts.has(i)?null:b[8].slice(0,b[13]*2)),
    roads:fineRoads.map(r=>[r.id,r.name,r.k,r.a,r.w,r.profile||null,D.roads[r.id][2]]),
    lakes:waterLots,banks:[...channels,...streams],trees:TREES,bays:F.bays,
    south:{marsh,channels,walks:riverSource.lines,held:riverSource.heldParts}
   }))
  }
  if(process.argv.includes('--geometry'))fs.writeFileSync(process.argv.includes('--baseline')?'../build/before29.json':'yard-check.json',JSON.stringify({b:D.buildings,r:D.roads,hidden:[...retiredParts],areas:estateSites,parking:F.parking,trees:TREES,bays:F.bays,walk:parkPaths.map(p=>[p.n,p.l]),width:fineRoads.map(r=>[r.id,r.w])}))
  for(const {id} of estateVisits.values())assert(visitBlock(id,true))
  for(const [key,n] of [['동산동 1139/210',3],['동산동 1139/209',13],['마동 434/103',36],['인화동2가 109-2/102',20]])assert.equal(D.buildings[estateIds.get(key)][5],n)
 }
 for(const r of audit){
  if(r.roof?.shape==='ridge')assert(['동신','그린팰리스'].includes(r.complex))
  if(r.roof?.method==='aerial-colour')assert.equal(r.roof.groups,null)
  assert(!r.review.includes('roof-fit'),r.id+' roof equipment did not fit')
  const v=aerialBlockView(r.id)
  assert([v.x,v.z,v.k,v.lift,v.a,v.e].every(Number.isFinite)&&v.k>0)
 }
 if(SOUTH)assert.equal(audit.filter(r=>r.roof?.shape==='ridge').length,20)
 assert(visitBlock(6053,true));assert.equal(cam.e,1.31)
 assert(visitBlock(6053));assert.notEqual(cam.e,1.31)
 assert(!visitBlock(-1,true))
 if(process.argv.includes('--audit'))fs.writeFileSync('apartment-check.json',JSON.stringify(audit,null,2))
 console.log({count,numbered,ref,signs,labels:residentialLabels.length,cityTriangles:total/3})
 ptr=0;buf=new Float32Array(27*60000)
 let n=0
 if(SOUTH)assert.equal(campusViews.length,campusPlans.length)
 console.log('Schools',campusViews.length,'routes',frontageRuns.length,'indexed',roadByBuilding.filter(Boolean).length,'facades',facadeRows.length)
 for(let [w,h] of [[1366,896],[390,844]]){
  width=w;heightPx=h
  if(western){
   for(const key of ['#building-29440','#building-'+cinemaId,'#building-'+raumId,'#ktx-north','#ktx','#raum','#lotte-cinema']){
    location.hash=key;openingView();assert(Number.isFinite(cam.a)&&inside(cam.x,cam.z),key)
    if(key.startsWith('#building-'))assert.equal(cam.x,D.buildings[+key.slice(10)][2])
    if(key.startsWith('#ktx')){ptr=0;ktxTraffic(simTime);assert(ptr>0,key)}
   }
   location.hash=''
   if(infillWest){
    if(riverArea){
     const A=riverSource.buildings.filter(b=>b[1].startsWith('익산풍경채어바니티 ')&&b[0]==='apartments')
     assert.deepEqual(A.map(b=>styleFor(b).num),Array.from({length:12},(_,k)=>String(101+k)))
     assert.equal(residentialLabels.find(r=>r.name==='익산풍경채어바니티').list.length,12)
     for(let [key,[town,name,x,z]] of riverTrips){
      location.hash='#'+key;openingView();prepareCamera()
      assert(inIksan(x,z)&&Number.isFinite(cam.k)&&visibleBatches(list,view).length,key)
     }
     assert(!facadeRows.some(p=>p.i===11572))
     assert.equal(panels.filter(p=>p.index===11572&&p.gung).length,3)
     assert.deepEqual([D.buildings[11572][5],D.buildings[11568][5]],[3,4])
     assert.equal(fineRoads.find(r=>r.id===3299).profile[2],17)
     for(const id of [20267,30715])assert(panels.some(p=>p.index===id&&p.siteText))
     for(const id of [riverIDs.gs,riverIDs.cu,18181])assert(panels.some(p=>p.index===id&&p.brand),id)
     for(const [id] of naverCenters)assert(panels.some(p=>p.index===id&&p.siteText===D.buildings[id][1]))
    }
    const blocks=D.buildings.slice(35610,35610+infillWest.buildings.length).filter(b=>b[0]==='apartments')
    assert.equal(blocks.length,76)
    assert.equal(new Set(blocks.map(b=>b[14])).size,10)
    assert(blocks.every(b=>styleFor(b).num&&styleFor(b).name))
    for(const key of ['#tunnel','#tunnel-west','#baesan-lh','#baesan-o2','#jangsin','#ezium','#baesan-wide','#gaon','#ubless','#youngman','#youngman-gate','#dongcheon-grade','#dongcheon-wall']){
     location.hash=key;openingView();prepareCamera()
     assert(visibleBatches(list,view).length&&Number.isFinite(cam.x),key)
     if(key==='#youngman-gate'){
      assert(mode==='drone'&&eye.agl>5&&facingFacade(eye))
      assert(!facingFacade(null)&&!facingFacade({...eye,a:eye.a+PI}))
      assert(!facingFacade({...eye,x:eye.x+18})&&!facingFacade({...eye,agl:30}))
      const [u,v]=ymAt(37.5,-56)
      const [x,y]=project(u,roofs[ym.id]-15,v)
      assert(x>w*.25&&x<w*.75&&y>h*.3&&y<h*.8)
     }else if(key==='#dongcheon-wall'){
      assert.equal(mode,'drone')
      assert(facingFacade(eye))
      const [u,Y,v]=dongcheon(441,4.8)
      assert(walkHeight(u,v)>Y+1.1)
      const [x,y,z]=dongcheon(441,0)
      assert.equal(walkHeight(x,z),y)
     }else assert(!eye,key)
     labels();prepareStill(viewStamp());exteriorDetail()
     assert(stillMesh.every(Number.isFinite)&&architecturalMesh.every(Number.isFinite),key)
     if(key==='#baesan-wide'){
      const names=typeBoxes.map(o=>o.name)
      console.log('Baesan',w,names)
      assert(names.includes('익산더샵')&&names.includes('배산휴먼시아 5단지'))
     }
    }
    const elem=schoolWings.get(35586)
    assert(elem.name==='영만초등학교'&&elem.field[4]>PI/2)
    assert(hitsLot(...ymAt(61,-50),.3)&&hitsLot(...ymAt(12,-35),.3))
    assert(!hitsLot(...ymAt(69,-18),.4)&&!hitsLot(...ymAt(46,-74),.4))
    assert(panels.some(p=>p.index===35586&&p.siteText===elem.name))
    ptr=0;football(elem.field,true);assert(buf.subarray(0,ptr).every(Number.isFinite))
    location.hash='#tunnel-drive';openingView()
    assert.equal(mode,'passage')
    for(const s of [6,24,eastMouth+5,135,288,395,westMouth-6,westMouth+24,passageEnd-7]){
     eye.chain=s;tick(0);prepareCamera()
     assert.equal(onRamp(eye.x,eye.z),s<eastMouth||s>westMouth)
     assert(visibleBatches(list,view).length&&view.every(Number.isFinite))
     if(s>eastMouth&&s<westMouth)assert(eye.y<altitude(eye.x,eye.z)-3.7)
     ptr=0;tunnelCars(simTime+s/12.8);assert(ptr&&buf.subarray(0,ptr).every(Number.isFinite))
    }
    tick(1);assert(!eye&&mode==='');location.hash=''
   }
   for(let j=70;j<=84;j++){
    visitStreet(j);limit();prepareCamera()
    assert(inside(cam.x,cam.z)&&visibleBatches(list,view).length)
    prepareStill(viewStamp());exteriorDetail();labels()
    assert(stillMesh.every(Number.isFinite)&&architecturalMesh.every(Number.isFinite))
    if(j===84){
     const x0=cam.x,z0=cam.z
     simTime+=3;followKTX();prepareCamera();ptr=0;ktxTraffic(simTime)
     assert(hypot(cam.x-x0,cam.z-z0)>25&&ptr>0)
     userMove();assert(!railFollowing);simTime-=3
    }
    if(j===74){
     for(let t of [0,8,13,22,27,37,45,57]){
      ptr=0;ktxTraffic(t+ktxEpoch)
      assert(buf.subarray(0,ptr).every(Number.isFinite))
      if(t<23)assert(ptr>0,'missing KTX at '+t)
     }
    }
   }
  }
  for(let j of [...(western?[63,64,65,66,67,68,69]:[]),...(SOUTH?[56,57,58]:[]),59,60,61,62]){
   visitStreet(j);limit();prepareCamera()
   const [town,,x,z]=walks[j]
   assert(inside(x,z)&&hypot(cam.x-x,cam.z-z)<1,[x,z,cam.x,cam.z].join(','))
   if(j===69)assert(eye&&mode==='drone'&&eye.zoom>0)
   if(j>=63)assert(D.buildings.some(b=>b[14].startsWith(town)&&hypot(b[2]-x,b[3]-z)<120))
   if(j<59)assert(SOUTH.buildings.some(b=>b[14].startsWith(town)&&hypot(b[2]-x,b[3]-z)<120))
   const ranges=visibleBatches(list,view)
   assert(ranges.length&&ranges.every(([i,n])=>i>=0&&i+n<=total))
   prepareStill(viewStamp());exteriorDetail();labels()
   assert(stillMesh.every(Number.isFinite)&&architecturalMesh.every(Number.isFinite))
   console.log(town,w,ranges.length,'visible batches')
  }
  for(let k=0;k<campusViews.length;k++){
   assert(changeTrip('school-'+k));assert([cam.x,cam.z,cam.k].every(Number.isFinite))
   assert(panels.some(p=>p.siteText===campusViews[k].name))
   if(k===0){moving();assert(buf.subarray(0,ptr).every(Number.isFinite))}
  }
  for(const [j,run] of frontageRuns.entries())if(run.length){
   assert(changeTrip('road-'+j+'-0'));assert([cam.x,cam.z,cam.k].every(Number.isFinite))
  }
  drawStreetMap(ctx,-980,200,9000,false,1.4)
  for(let i of [11435,11469,11451,5981,7430,7076,6799,global101,global101+1,global101+2]){
   assert(visitBlock(i));limit();prepareCamera()
   let ranges=visibleBatches(list,view),shown=ranges.reduce((n,r)=>n+r[1],0)
   assert(shown>0&&shown<total);assert(ranges.every(([i,n])=>i>=0&&i+n<=total))
   exteriorDetail();prepareStill(viewStamp());let r=stillRevision
   prepareStill(viewStamp());assert.equal(r,stillRevision)
   moving();labels()
   const pool=stillPool
   prepareStill(viewStamp()+'-rebuild')
   assert.equal(pool,stillPool)
   assert(stillMesh.every(Number.isFinite))
   assert(architecturalMesh.every(Number.isFinite)&&stillMesh.every(Number.isFinite))
   assert(buf.subarray(0,ptr).every(Number.isFinite))
   let b=D.buildings[i],matched=typeBoxes.find(o=>o.apt&&o.name===styleFor(b).name)
   if(!matched)console.log('check label',w,b[1],project(b[2],roofs[i]+1.6,b[3]))
   else n++
   if(w===1366)console.log(i,round(shown/total*1000)/10+'% static triangles',architecturalMesh.length/27+' near')
   $('landToggle').onclick();labels();assert(!showLand&&hits.length===0);$('landToggle').onclick()
  }
 }
 // Rotating from a close-up to an overview must not rebuild an empty layer.
 scale=1;eye=null;exteriorDetail()
 let farRev=meshRevision
 for(let a=0;a<12;a++){yaw+=.1;exteriorDetail()}
 assert.equal(farRev,meshRevision);assert.equal(architecturalMesh.length,0)
 console.log('Target estate labels shown',n,'/20')
 assert.equal(n,20)}
`
try{eval(code.slice(0,code.lastIndexOf('})();'))+check+'\n})();')}catch(e){console.error(e.stack.slice(0,850));process.exitCode=1}
