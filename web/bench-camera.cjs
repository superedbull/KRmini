// FHD CPU replay. Does not measure GPU/Canvas timing or delivered FPS.
// Usage: node bench-camera.cjs [dist/index.html] [steps]
const fs=require('node:fs'),assert=require('node:assert/strict')
const {performance}=require('node:perf_hooks')
const t0=performance.now(),base=process.cpuUsage(),steps=Number(process.argv[3]||72)
const page=fs.readFileSync(process.argv[2]||'dist/index.html','utf8')
const code=page.split('<script>')[1].split('</script>')[0]
const ctx=new Proxy({measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,getImageData:()=>({data:new Uint8Array(64)})},{get:(x,n)=>x[n]||(()=>{})})
function element(){return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after(){}},classList:{toggle(){},add(){},remove(){}},setAttribute(n,v){this[n]=v},remove(){},after(){},getContext(k){return k==='2d'?ctx:null},append(){},blur(){},replaceChildren(){},addEventListener(){},insertAdjacentHTML(){}}}
const nodes={drawer:{...element(),hidden:true}},document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),body:element()},window=element(),location={hash:'',search:''}
const Option=function(){},Path2D=function(){},innerWidth=1920,innerHeight=1080,devicePixelRatio=1,requestAnimationFrame=()=>{}
const check=String.raw`
{
 gl={};resize()
 const prep=performance.now()
 city();indexEstates();buildStreetMap()
 const cityDone=performance.now()
 const {list}=partitionCity(buf,ptr)
 buf=new Float32Array(27*62000);ptr=0
 const results=[],start=performance.now()
 for(let n=0;n<10;n++){
  eye=null
  const [x,z,k]=n===6?[-1301,2872,5.2]:n===7?[-756,325,5]:n===8?[-957,3773,3.45]:[-612,170,4.5]
  let time=[],patch=0,detail=0,panelsDrawn=0,MB=0,batch=0,vertices=0,phase=[0,0,0,0]
  for(let i=-1;i<steps;i++){
   const t=max(i,0)/steps,a=TAU*(n===1?t*4:n===2?sin(t*8*PI)*.33:n===9?t*3:t)
   cam={x:x+(n===5?480*t:0),z:z+(n===5?330*t:0),e:.76,a,k:k*(n===3?.41+1.4*t:n===4?1.81-1.4*t:1),px:0,py:0,lift:17}
   if(n===9)eye={x,y:altitude(x,z)+2.3,z,a,e:.04,agl:2.3,zoom:1}
   const old=patchMap.revision,prior=meshRevision
   const t1=performance.now()
   limit();prepareCamera();pavement()
   const t2=performance.now()
   exteriorDetail(i>=0)
   const t3=performance.now()
   const stamp=viewStamp()
   prepareStill(stamp)
   const t4=performance.now()
   simTime+=1/60;moving()
   const ranges=visibleBatches(list,view)
   if(typeof facadeRanges!=='undefined'&&facadeRanges.length&&architecturalMesh.length)visibleBatches(facadeRanges,view,true)
   const t5=performance.now()
   if(i>=0){
    phase[0]+=t2-t1;phase[1]+=t3-t2;phase[2]+=t4-t3;phase[3]+=t5-t4
    time.push(t5-t1)
    patch+=patchMap.revision-old;detail+=meshRevision-prior
    batch+=ranges.length;vertices+=architecturalMesh.length/9
    if(prior!==meshRevision)MB+=architecturalMesh.byteLength/1048576
    for(let p of patchMap.layers)if(p.dirty)MB+=p.W*p.H*4/1048576
    for(let p of artSlots)if(p?.dirty)panelsDrawn++
    assert(ranges.length&&Number.isFinite(t5-t1))
   }
   for(let p of patchMap.layers)p.dirty=false
   for(let p of artSlots)if(p)p.dirty=false
  }
  const end=performance.now()
  exteriorDetail()
  const settle=+(performance.now()-end).toFixed(2)
  time.sort((a,b)=>a-b)
  const f=v=>+v.toFixed(2)
  const row={n:n+1,settle,mean:f(time.reduce((u,v)=>u+v,0)/steps),p95:f(time[Math.ceil(steps*.95)-1]),max:f(time.at(-1)),slow:time.filter(t=>t>=50).length,patch,detail,panelsDrawn,MB:f(MB),batch:f(batch/steps),nearVertices:round(vertices/steps),phase:phase.map(t=>f(t/steps))}
  results.push(row)
 }
 const cpu=process.cpuUsage(base)
 console.log(JSON.stringify({steps,node:process.version,prepare:prep-t0,geometry:cityDone-prep,partition:start-cityDone,wall:performance.now()-t0,cpuMs:(cpu.user+cpu.system)/1000,rss:process.memoryUsage().rss,peakKiB:process.resourceUsage().maxRSS,results}))
}
`
try{eval(code.slice(0,code.lastIndexOf('})();'))+check+'\n})();')}catch(e){console.error(e.stack.slice(0,850));process.exitCode=1}
