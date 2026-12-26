// Replay the GL command stream of a trusted local build. No GPU timing.
// node tests/ng-render.cjs sokcho [--multi] [--shaders=/tmp/shaders.json]
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const multi=process.argv.includes('--multi'),region=process.argv[2]||'sokcho'
assert.match(region,/^[a-z]+$/)
const html=fs.readFileSync(path.join(__dirname,'..',region,'dist/index.html'),'utf8')
const code=html.split('<script>')[1].split('</script>')[0]
const layers=[],programs=[],buffers={},counters={draws:0,instances:0,multi:0,ubo:0}
let vao={},current
function draw(mode,first,count,instances=1,base=0){
 if(!count||!instances)return
 assert(current&&count>0&&first>=0&&instances>0&&base>=0)
 counters.draws++
 if(instances>1)counters.instances+=instances
 for(const [index,attr] of Object.entries(vao??{})){
  if(!attr.enabled)continue
  const {b,dim,stride,offset,divisor}=attr
  const last=divisor?base+Math.floor((instances-1)/divisor):first+count-1
  const end=offset+last*(stride||dim*4)+dim*4
  assert(end<=b.size,'program '+current.id+' attribute '+index+' needs '+end+' bytes, capacity '+b.size)
 }
}
const ext={
 multiDrawArraysInstancedBaseInstanceWEBGL(m,a,o,b,p,c,q,d,r,n){
  counters.multi++;assert(d instanceof Uint32Array)
  for(let i=0;i<n;i++)draw(m,a[o+i],b[p+i],c[q+i],d[r+i])
 },
 multiDrawArraysWEBGL(m,a,o,b,p,n){
  counters.multi++
  for(let i=0;i<n;i++)draw(m,a[o+i],b[p+i])
 }
}
function attribute(i){return vao[i]??={}}
const stub=new Proxy({
 isContextLost:()=>false,getError:()=>0,NO_ERROR:0,
 getParameter:p=>p==='MAX_TEXTURE_SIZE'?8192:0,
 getExtension:n=>multi&&n.startsWith('WEBGL_multi_draw')?ext:null,
 checkFramebufferStatus:()=>'FRAMEBUFFER_COMPLETE',
 createShader:type=>({type}),shaderSource:(s,src)=>{s.source=src;layers.push(s)},
 createProgram(){const o={id:programs.length,shaders:[]};programs.push(o);return o},
 attachShader:(prog,s)=>prog.shaders.push(layers.indexOf(s)),
 useProgram:p=>{current=p},getProgramParameter:()=>true,
 getUniformBlockIndex:p=>p.shaders.some(i=>layers[i].source.includes('uniform FrameGlobals'))?0:'INVALID_INDEX',
 getUniformLocation:(p,name)=>({p,name}),
 bindBuffer:(k,b)=>{buffers[k]=b},
 bufferData:(k,v)=>{buffers[k].size=typeof v==='number'?v:v.byteLength},
 bufferSubData(k,offset,v,start=0,n=v.length-start){
  assert(start>=0&&start+n<=v.length)
  assert(offset>=0&&offset+n*v.BYTES_PER_ELEMENT<=buffers[k].size)
  if(k==='UNIFORM_BUFFER'){
   assert(n===64&&v.every(Number.isFinite))
   counters.ubo++
  }
 },
 bindVertexArray:v=>{vao=v},
 vertexAttribPointer:(i,dim,type,norm,stride,offset)=>Object.assign(attribute(i),{b:buffers.ARRAY_BUFFER,dim,stride,offset}),
 enableVertexAttribArray:i=>{attribute(i).enabled=true},
 disableVertexAttribArray:i=>{attribute(i).enabled=false},
 vertexAttribDivisor:(i,d)=>{attribute(i).divisor=d},
 drawArrays:draw,drawArraysInstanced:draw
},{get:(o,k)=>o[k]??(/^[A-Z_0-9]+$/.test(k)?k:k.startsWith('create')?()=>({}):()=>{})})
const ctx=new Proxy({measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,getImageData:()=>({data:new Uint8Array(64)})},{get:(x,n)=>x[n]||(()=>{})})
function element(){return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after(){}},classList:{toggle(){},add(){},remove(){}},setAttribute(n,v){this[n]=v},remove(){},after(){},getContext(k){return k==='2d'?ctx:stub},append(){},blur(){},replaceChildren(){},addEventListener(){},insertAdjacentHTML(){},focus(){}}}
const nodes={drawer:{...element(),hidden:true}},document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),body:element()},window=element(),location={hash:'',search:'?fps'},history={replaceState(){}}
const Image=class{},Option=function(){},Path2D=function(){},innerWidth=1280,innerHeight=720,devicePixelRatio=1,requestAnimationFrame=()=>{}
const probe=`
let devicePixelRatioNow=1
resize();city();indexEstates();buildStreetMap();filter()
assert(gl===stub)
renderer=makeGL()
buf=new Float32Array(27*62000);ptr=0
for(const k of (typeof coastViews==='undefined'?['home']:['gyodong','border','yeongrang','lake','dolphins','surf','guide','waves','expohotel','expobridge','expojunction','fact','factbridge','clinic','gongbang','terminalalley','marketpark','marketgate','marketbus','beach1','beach2','onjeong','mart','ssari','hutees','terminalrear','alley105','parking','council','hallroof','yeongtower','yeongpark','searoof','rosetown','roseentry','rosegate','eastport','eastfish','daepobay','daepostay','daepogate','marketstreet'])){
 if(k!=='home')assert(visitCoast(k))
 for(let i=0;i<6;i++){
  if(i===1)interactUntil=Infinity
  if(i===3)interactUntil=0
  if(i===4)eye={x:cam.x,y:altitude(cam.x,cam.z)+2.3,z:cam.z,a:cam.a,e:.04,agl:2.3,zoom:1}
  cam.a+=.18;tick(.03);render()
  // Every car offered for selection must have passed the current position check.
  if(typeof trafficOverlap==='function')for(const [,,t] of carHits)assert(!trafficOverlap(t),'car inside building')
 }
 eye=null
}
showPerformance(500);showPerformance(550);showPerformance(750)
assert(frameStats.el.textContent.includes('WebGL2'))
`
try{
 eval(code.slice(0,code.lastIndexOf('})();'))+probe+'\n})();')
 assert(counters.draws>0&&counters.instances>0&&counters.ubo>0&&!!counters.multi===multi)
 console.log({region,shaders:layers.length,programs:programs.length,...counters})
 const dest=process.argv.find(s=>s.startsWith('--shaders='))
 if(dest)fs.writeFileSync(dest.slice(10),JSON.stringify({layers,programs}))
}catch(e){console.error(e.stack.slice(0,1000));process.exitCode=1}
