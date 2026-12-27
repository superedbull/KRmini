// node tests/wku.cjs [mesh.json]  — no browser or network required.
// The two builders share model coordinates. The GPU stub does not draw frames.
const assert=require('node:assert/strict'), fs=require('node:fs')
const {execFileSync}=require('node:child_process')
if(process.argv[2]!=='--probe'){
  const run=mode=>JSON.parse(execFileSync(process.execPath,[__filename,'--probe',mode],
    {encoding:'utf8',maxBuffer:24*1024*1024,stdio:['ignore','pipe','inherit']}))
  const gpu=run('gpu'), cpu=run('cpu'), source=run('source')
  assert.deepEqual(source.body,gpu.raw,'?footprints=1 restores the full source entry')
  assert.deepEqual(gpu.body,cpu.body)
  assert.deepEqual(gpu.columns,cpu.columns)
  assert.deepEqual(gpu.roads.map(({grade,...r})=>r),source.roads)
  assert.deepEqual(gpu.roads,cpu.roads)
  assert.equal(gpu.seed,source.seed,'museum replacement changed downstream random draws')
  assert.equal(cpu.seed,gpu.seed)
  // CPU and GPU may use opposite winding. Compare positions, ignoring colors.
  const shape=mesh=>mesh.map(t=>t.map(p=>p.join(',')).sort().join('|')).sort()
  assert.deepEqual(shape(gpu.mesh),shape(cpu.mesh),'model differs between backends')
  if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(gpu))
  console.log('WKU Museum: both mesh builders, repeatability, source view, connected approaches and picking passed.')
  process.exit(0)
}

const mode=process.argv[3],source=mode==='source'
const engine=fs.readFileSync(process.env.WKU_MAP||__dirname+'/../dist/maps/iksan.js','utf8')
const end=engine.lastIndexOf('})();')
assert(end>0)
const noop=()=>{},ctx=new Proxy({
  measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,
  getImageData:()=>({data:new Uint8Array(64)})},{get:(o,k)=>o[k]||noop})
function element(){
  return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},
    classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&mode!=='cpu'?{}:null,remove:noop,after:noop,
    append:noop,blur:noop,replaceChildren:noop,addEventListener:noop,insertAdjacentHTML:noop}
}
const nodes={drawer:{...element(),hidden:true}},document={querySelectorAll:()=>[],createElement:element,
  getElementById:id=>nodes[id]??=element(),body:element(),addEventListener:noop}
const location={hash:'',search:source?'?footprints=1':''},Option=function(){},Path2D=function(){}
const innerWidth=390,innerHeight=740,devicePixelRatio=2.625,requestAnimationFrame=noop,navigator={}
const matchMedia=()=>({matches:true}),window={...element(),matchMedia,cityUI:{bind:noop,select:noop}}
const checks=String.raw`
{
 const id=28455,b=D.buildings[id],model=wku10,raw=model?.raw||b
 assert.equal(hashText(JSON.stringify(raw)),2727315922,'review B28455')
 assert.equal(!!model,!source)
 const original=museum10
 let mesh=null,begin,finish
 museum10=(...args)=>{
  assert.equal(args[0],b)
  assert.equal(mesh,null,'duplicate museum')
  begin=ptr
  const before=seed
  original(...args)
  assert.equal(seed,before)
  finish=ptr
  mesh=buf.slice(begin,finish)
 }
 resize();city()
 assert(!retiredParts.has(id)&&!roadReviewHolds.has(id))
 assert(registry.some(p=>p.b===id))
 assert.equal(roadByBuilding[id]?.road,1852)
 assert.equal(facadeRows.some(row=>row.i===id),source,'detached procedural facade')
 assert(hitsLot(b[2],b[3],.25))
 assert.equal(hitsLot(-2647.86,-477.75,.25),source,'entry blocked')
 const roads=paintedRoads52.filter(r=>r.u>=-2700&&r.x<=-2570&&r.v>=-550&&r.z<=-415)
   .map(({id,k,a,w,profile})=>({id,k,a,w,profile}))
 const road=id=>roads.find(r=>r.id===id)
 for(const id of [1852,2041,2046,2047]){
  const r=road(id)
  assert.deepEqual(r.a,D.roads[id][2],'R'+id+' must follow the original path')
  assert.equal(r.w,widthOf(...D.roads[id]))
  assert(!r.profile)
 }
 const drive=road(1852).a
 for(const id of [2041,2046,2047]){
  const p=road(id).a
  const shared=drive.filter((x,i)=>i%2===0&&p.some((u,j)=>j%2===0&&u===x&&p[j+1]===drive[i+1]))
  assert.equal(shared.length,id===2041?2:1,'R'+id+' disconnected')
 }
 if(source){
  assert.equal(mesh,null)
  return {body:b,seed,roads}
 }
 assert(begin>=cityTiers.terrainEnd&&finish<=cityTiers.bldEnd&&finish>begin)
 assert(mesh.every(Number.isFinite)&&mesh.length%27===0)
 assert.deepEqual(b[8],raw[8].slice(0,4).concat(raw[8].slice(8)))
 assert.equal(b[13]*2,b[8].length)
 assert.equal(model.columns.length,4)
 const columns=model.columns.map(([x,z])=>{
  assert(hitsLot(x,z,.01))
  return [x,z,altitude(x,z)]
 })
 // The drive should admit cars throughout. The two stairs should admit pedestrians.
 for(const id of [1852,2046,2047]){
  const r=road(id),a=r.a
  r.grade=[]
  for(let i=2;i<a.length;i+=2){
   const dx=a[i]-a[i-2],dz=a[i+1]-a[i-1],l=hypot(dx,dz),n=ceil(l/.5)
   assert(l>0)
   for(let j=0;j<=n;j++){
    const x=a[i-2]+dx*j/n,z=a[i-1]+dz*j/n
    assert(!hitsLot(x,z,r.w/2),'obstructed R'+id)
    assert(!vehicleClips(x,z,Math.atan2(dz,dx),false,id!==1852),'blocked route R'+id)
    for(const offset of [-r.w/2,0,r.w/2])r.grade.push(altitude(x+offset*dz/l,z-offset*dx/l))
   }
  }
 }
 // Repeat at the same position with both a district and a building camera.
 for(const span of [700,76]){
  cam={x:b[2],z:b[3],a:0,e:1.55,k:calcScale(span),px:0,py:0,lift:0}
  prepareCamera()
  assert.equal(buildingAt(...project(b[2],roofs[id],b[3])),id)
  const saved=ptr
  original(b,roofs[id])
  assert.deepEqual(buf.slice(saved,ptr),mesh,'geometry changed on a repeated draw')
  ptr=saved
 }
 const tris=[]
 for(let i=0;i<mesh.length;i+=27)tris.push([0,9,18].map(j=>Array.from(mesh.slice(i+j,i+j+3))))
 return {body:b,raw,seed,columns,mesh:tris,roads}
}
`
try{process.stdout.write(JSON.stringify(eval(engine.slice(0,end)+checks+'\n})();')))}
catch(e){console.error(e.stack.slice(0,1200));process.exitCode=1}
