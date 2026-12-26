// Run in a trusted KRmini checkout only, Node 18+. No dependencies or network.
// node tests/ng-guard.cjs web --before      # original PR a0c88d9
// node tests/ng-guard.cjs web               # current guarded renderer
// Focused geometry, GL command-state and frame scheduling tests, not a GPU benchmark.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const root=process.argv[2]||'web',before=process.argv.includes('--before')
const read=f=>fs.readFileSync(path.join(root,f+'.js'),'utf8')
const eng=read('engine'),frame=read('frame')
function part(s,a,b){
 const i=s.indexOf(a),j=s.indexOf(b,i)
 assert(i>=0&&j>i,'Missing PR #9 code boundary: '+a)
 return s.slice(i,j)
}
function test(name,code){
 const result=vm.runInNewContext('const {max,min,abs,round,ceil,floor,sin,cos,hypot,PI}=Math;\n'+code,{}, {filename:name+'.cjs',timeout:3000})
 return JSON.parse(JSON.stringify(result))
}
const eye=test('visibility',part(eng,'function project(','function makeGL()')+part(frame,'const _fPlanes=','let stillFrame=')+`
const width=1920,heightPx=1080,eye={x:0,y:1.6,z:0,a:0,e:-.46,zoom:1}
let yaw,pitch,centerX,centerZ,co,si,cp,sp,sx,sy,scale,focal,view
const gridAround=t=>t,retiredParts=new Set(),roofs=[30]
const wall=['yes','',9,-24,30,9,0,0,[5,-20,13,-20,13,-28,5,-28],[],8,8,0,4]
const D={buildings:[wall]}
prepareCamera()
buildEyeHiZ(view)
let n=0,rejected=0
for(let h=1;h<=5;h++)for(let x=42;x<68;x++)for(let y=22;y<88;y+=2){
 // Even the leftmost ray passes to the right of the wall for z=-20 to -28.
 if((x-h)*20/(60+h)<13.5)continue
 let inside=true
 for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1]){
  const [sx,sy]=project(x+i*h,y+j*h,-60+k*h)
  if(sx<=0||sx>=width||sy<=0||sy>=heightPx)inside=false
 }
 if(inside){n++;if(isOccludedHiZ(x,y,-60,h,h,h,view))rejected++}
}
const cell={x:43,y:26,z:-60,w:1,h:1,depth:1,tier:1,start:0,count:3,first:0,end:1}
const behind={...cell,z:60,start:3,first:1,end:2}
const rows=[cell,behind]
const ranges=visibleCityBatches({list:rows,sectors:rows},view).b1
;({ready:eyeHiZReady,n,rejected,ranges})
`)
function inst(useExt){
 return test('instances',part(eng,' const miFirsts=',' const starts=')+part(eng,' function drawInstRuns(',' const treeInst=')+`
const offsets=[0,16],G={
 bindVertexArray(){},bindBuffer(){},
 vertexAttribPointer(loc,n,type,norm,stride,off){offsets[loc-3]=off},
 drawArraysInstanced(mode,start,verts,count){instances+=count}
}
let instances=0,stale=0,calls=0,maxEnd=0,unsigned=miBaseInst instanceof Uint32Array
const multiInst=${useExt}&&{
 multiDrawArraysInstancedBaseInstanceWEBGL(mode,f,a,c,b,ic,d,base,e,n){
  calls++
  if(offsets[0]!==0||offsets[1]!==16)stale++
  for(let i=0;i<n;i++){
   instances+=ic[d+i]
   maxEnd=Math.max(maxEnd,offsets[0]+(base[e+i]+ic[d+i])*24)
  }
 }
}
for(const runs of [[[1,3],[200,10]],Array.from({length:513},(_,i)=>[2*i,1]),[[800,10],[1092,8]]])
 drawInstRuns('vao','vbo',6,runs,3,4)
;({unsigned,stale,calls,instances,maxEnd,capacity:1100*24})
`)
}
const shadow=test('shadow',part(eng,' const uploadFrameUBO=',' return L=>{\n  frameCounter++')+`
const frameUBO=new Float32Array(64),frameUBOBuf={},view=new Float32Array(16)
let eye=null,centerX=0,centerZ=0,scale=12,move={},mapKey='',frameHeavyUsed=false,stillRevision=0,dirty=false
let si=0,cp=1,co=1,sp=0,res=4096,season=0,simTime=0,width=1920,heightPx=1080
const patchMap={},treeInstances=[],fbo={},meshShadowVAO={},shadow={}
const G=new Proxy({},{get(){return ()=>{}}}),getCityRanges=()=>({}),drawBatchList=()=>{},drawRailPosts=()=>{}
const isInteracting=()=>!!move,requestAnimationFrame=f=>f()
const sun=[.6,.8,0]
function step(X,active=true,dir=sun,paint=false){
 centerX=X;move=active?{}:null;patchMap.paintedThisFrame=paint;dirty=false
 const L={sun:dir,day:1,dusk:0},fog=[1,1,1]
 let [x,y,z]=L.sun,r=hypot(x,z)
 `+part(eng,'  const rawSpan=eye?', '  G.viewport(0,0,world.width,world.height)\n  const texBytes=')+`
 return {drawn:didShadow,valid:frameUBO[31]===1&&frameUBO.every(Number.isFinite),dirty,rev:stillRevision}
}
const first=step(0),atRest=step(0,false),near=step(80),settled=step(80,false)
const distant=step(1200,true,sun,true),otherSun=step(1200,true,[0,.8,.6])
const refreshed=step(1200,false,[0,.8,.6])
light=undefined;frameUBO.fill(0)
const recreated=step(1200,false,[0,.8,.6])
;({first,atRest,near,settled,distant,otherSun,refreshed,recreated})
`)
const dirty=test('dirty',part(read('controls'),'function render(){','function fly(')+part(read('pavement'),'function pavement(){','function drawStreetMap(')+`
const gl=null,cam={},width=1920,heightPx=1080,dpr=1,focal=1000,scale=4,stillMesh=[]
const eye={x:0,y:1.6,z:0,zoom:1},centerX=0,centerZ=0,lc=null,minutes=720
let dirty=true,frameHeavyUsed=false,skyKey='',stillFrame='',frames=0,painted=0
const noop=()=>{},limit=noop,prepareCamera=noop,daylight=noop,viewStamp=noop,baseMap=noop
const prepareStill=noop,exteriorDetail=noop,moving=noop,renderer=noop,labels=noop,seasonalWeather=noop
const patchMap={count:4,layers:Array.from({length:4},()=>({x:5000,z:5000,w:1,h:1,canvas:{}}))}
const clamp=(x,a,b)=>max(a,min(b,x)),altitude=()=>0
function paintSheet(p,x,z,w,h){Object.assign(p,{x,z,w,h});painted++}
while(dirty&&frames<10){render();frames++}
;({frames,painted,dirty})
`)
const ext=inst(true),fallback=inst(false)
console.log(JSON.stringify({before,eye,ext,fallback,shadow,dirty},null,2))
assert.equal(eye.n,1682)
assert.equal(eye.rejected,before?436:0)
assert.deepEqual(eye.ranges,before?[]:[[0,3]])
assert.equal(ext.stale,before?1:0)
assert.equal(ext.unsigned,!before)
assert.equal(ext.maxEnd,ext.capacity+(before?24576:0))
assert.equal(ext.calls,2);assert.equal(fallback.calls,0)
assert.equal(ext.instances,544);assert.equal(fallback.instances,544)
assert.equal(shadow.first.drawn,!before);assert.equal(shadow.first.valid,!before)
assert(shadow.atRest.valid&&!shadow.near.drawn&&shadow.near.dirty)
assert(shadow.settled.drawn&&shadow.settled.valid)
assert.equal(shadow.settled.rev-shadow.near.rev,before?0:1)
assert.equal(shadow.distant.drawn,!before);assert.equal(shadow.otherSun.drawn,!before)
assert(shadow.refreshed.valid);assert.equal(shadow.recreated.valid,!before)
assert.equal(dirty.painted,before?1:4);assert.equal(dirty.frames,dirty.painted)
assert(!dirty.dirty)
