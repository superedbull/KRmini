const fs = require('fs'), assert = require('assert').strict, vm=require('vm')
// Run with node tests/lens.cjs after assembling both city maps.
// Exercise the exported renderer without needing a GPU in CI.
function source(city) {
 const js = fs.readFileSync(__dirname+'/../dist/maps/'+city+'.js','utf8')
 const start=js.indexOf('function createStillTarget(')
 const end=js.indexOf('\n }',start)
 assert(start>=0 && end>start)
 return js.slice(start,end+3)
}
function run(city,src,samples,mode) {
 let drawFB=null, err=0, direct=0, off=0, blits=0, resolves=0, lens=0, fbchecks=0, stamp=null, resolved=null
 const G=new Proxy({
  SAMPLES:1,FRAMEBUFFER:2,READ_FRAMEBUFFER:3,DRAW_FRAMEBUFFER:4,FRAMEBUFFER_COMPLETE:5,NO_ERROR:0,TEXTURE0:33984,TEXTURE1:33985,
  getParameter(t){return t===1?samples:24}, getInternalformatParameter:()=>[4,2,0], getError(){let e=err;err=0;return e},
  createVertexArray:()=>({}), createTexture:()=>({}), createFramebuffer:()=>({}), createRenderbuffer:()=>({}), getUniformLocation:(p,name)=>name,
  checkFramebufferStatus(){fbchecks++; return mode==='incomplete'?999:5},
  bindFramebuffer(target,fb){if(target!==3)drawFB=fb},
  uniform3f(name,x){if(name==='studyLens'&&x>0)lens++},
  blitFramebuffer(){resolves++; if(mode==='resolve-error'&&resolves===1)err=1282; else resolved=stamp},
  drawArrays(){assert.equal(drawFB,null); blits++}
 },{get:(o,k)=>k in o?o[k]:/^[A-Z0-9_]+$/.test(k)?k:()=>{}})
 const context={...Object.fromEntries(Object.getOwnPropertyNames(Math).map(k=>[k,Math[k]])),G,program:()=>({}),param:()=>{},staticProg:{},world:{width:1080,height:2050},stillRevision:0,frameStats:{hits:0},eye:null,scale:2,dpr:2.625,centerX:city==='iksan'?-1045:1612,centerZ:city==='iksan'?342:516,pitch:.79,clamp:(n,x,y)=>Math.max(x,Math.min(n,y)),smooth:x=>x*x*(3-2*x),isInteracting:()=>false,gl:G}
 const draw = vm.runInNewContext(src+'\ncreateStillTarget()', context)
 assert.equal(typeof draw,'function')
 let steps=[],miss=0,changes=0,stale=0
 // stop, drag, stop, rotate, resize and return to portrait
 for(let [i,n] of [1,1,1,2,3,4,4,4,5,5,6,6,7,7].entries()){
   const advance=context.stillRevision!==n
   context.stillRevision=n
   if(i===10)Object.assign(context.world,{width:2010,height:1000})
   if(i===12)Object.assign(context.world,{width:1080,height:2050})
   const p=direct, b=blits, expected=[n,context.world.width,context.world.height].join()
   draw(()=>{if(drawFB===null)direct++;else{off++; stamp=expected; if(!samples)resolved=stamp}})
   assert.equal(drawFB,null)
   assert.equal(direct-p+blits-b,1,'must present one complete frame')
   if(blits>b && resolved!==expected)stale++
   steps.push(direct>p?'D':'B')
   if(advance){changes++; if(b===blits)miss++}
 }
 const report={mode,samples,steps:steps.join(''),miss,changes,blits,off,lens,direct,stale,fbchecks}
 if(mode==='incomplete'){assert.equal(blits,0);assert.equal(direct,steps.length);assert(fbchecks>0)}
 if(mode==='normal'){assert.equal(stale,0);assert.equal(lens,blits)}
 return report
}
for(const city of ['iksan','sokcho']) {
 const src=source(city)
 for(const samples of [4,0]){
  const r=run(city,src,samples,'normal')
  assert.equal(r.miss,0,city+' bypassed the lens on a changed view')
  assert.equal(r.off,r.changes,city+' redrew a reusable view')
  assert.equal(r.lens,14)
  console.log(city,'samples',samples,'lens frames',r.lens,'fresh renders',r.off)
 }
 for(const mode of ['incomplete','resolve-error']){
  const r=run(city,src,4,mode)
  assert.equal(r.stale,0)
  assert.equal(r.direct,14)
 }
}
// Emulate Android resize notifications, including a repeated viewport size.
for(const city of ['iksan','sokcho']){
 const js=fs.readFileSync(__dirname+'/../dist/maps/'+city+'.js','utf8')
 const fn=js.slice(js.indexOf('function resize(){'),js.indexOf('function render(){',js.indexOf('function resize(){')))
 let writes=0
 const canvas=()=>new Proxy({}, {set(o,key,value){writes++;o[key]=value;return true}})
 const env={back:canvas(),world:canvas(),overlay:canvas(),innerWidth:390,innerHeight:740,devicePixelRatio:2.625,
  gl:true,cam:{},overview:false,testMode:'',limit(){},prepareCamera(){},min:Math.min,max:Math.max,sqrt:Math.sqrt,round:Math.round}
 const profile=js.slice(js.indexOf('const compactGPU='),js.indexOf('function makeGL(){'))
 env.navigator={deviceMemory:8,hardwareConcurrency:8}
 env.matchMedia=()=>({matches:true})
 const resize=vm.runInNewContext(profile+fn+'\nresize',env)
 resize()
 assert.equal(writes,6)
 for(let i=0;i<10;i++)resize()
 assert.equal(writes,6,'same size cleared a canvas')
 env.innerHeight=613
 resize()
 assert.equal(writes,9,'only bitmap heights should change')
 assert.equal(env.world.height,Math.round(613*2.55))
 console.log(city,'unchanged resize notifications 10, redundant canvas writes 0')
}
