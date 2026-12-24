// CPU-side regression and culling checks. This is not a GPU frame-rate measurement.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0]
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
 assert(showLand)
 for(let [i,b] of D.buildings.entries()){
  if(b[0]!=='apartments')continue
  const s=styleFor(b),k=apartmentEvidence(b).kind
  ref[k]=(ref[k]||0)+1;count++
  const boards=panels.filter(p=>p.apt&&p.index===i)
  if(s.num){
   numbered++
   assert(b[1].includes(s.num)&&boards.some(p=>p.style.num===s.num),i+' '+b[1])
  }
  for(let p of boards){drawBoard(p,canvasOf(512));signs++}
 }
 assert.equal(count,415);assert.equal(numbered,399)
 assert.deepEqual(globalTowers.map(b=>b[5]),[16,20,20])
 assert.equal(residentialLabels.find(g=>g.name.includes('글로벌카운티')).list.length,3)
 assert(buf.subarray(0,ptr).every(Number.isFinite))
 const total=ptr/9,{list,packed}=partitionCity(buf,ptr)
 assert.equal(packed.length,ptr)
 assert.equal(list.reduce((n,g)=>n+g.count,0),total)
 console.log({count,numbered,ref,signs,labels:residentialLabels.length,cityTriangles:total/3})
 ptr=0;buf=new Float32Array(27*60000)
 let n=0
 for(let [w,h] of [[1366,896],[390,844]]){
  width=w;heightPx=h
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
