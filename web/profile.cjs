// CPU-side regression and culling checks. This is not a GPU frame-rate measurement.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0]
const ctx=new Proxy({measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,getImageData:()=>({data:new Uint8Array(64)})},{get:(x,n)=>x[n]||(()=>{})})
function element(){return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after(){}},classList:{toggle(){},add(){},remove(){}},setAttribute(n,v){this[n]=v},remove(){},after(){},getContext(k){return k==='2d'?ctx:null},append(){},blur(){},replaceChildren(){},addEventListener(){},insertAdjacentHTML(){}}}
const nodes={drawer:{...element(),hidden:true}},document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),body:element()},window=element(),location={hash:'',search:''}
const Option=function(){},Path2D=function(){},innerWidth=1366,innerHeight=896,devicePixelRatio=1,requestAnimationFrame=()=>{}
const check=String.raw`
 {resize()
 let start=performance.now()
 city()
 let cityMs=performance.now()-start
 if(process.argv.includes('--pan')){
 const oldBuffer=buf,oldPtr=ptr
 indexEstates()
 buf=new Float32Array(27*62000);ptr=0
 const samples=[]
 for(const [x,z,k] of [western?[-4444,1659,13]:[-1330,540,13],[-1380,1990,2.8],[-2760,3870,6.4],[-370,365,5.8],[-920,650,1.2]]){
 const results=[]
 for(let j=-4;j<27;j++){
  cam={x:x+2*j,z,a:.6+j*.009,e:.8,k,lift:0,px:0,py:0}
  limit();prepareCamera()
  let last=performance.now(),t=[],mark=()=>{const now=performance.now();t.push(now-last);last=now}
  pavement();mark();exteriorDetail();mark();prepareStill(viewStamp());mark();moving();mark();labels();mark()
  if(j>=0)results.push(t)
 }
 const cost=results.map(t=>t.reduce((n,v)=>n+v,0)).sort((a,b)=>a-b)
 samples.push([x,k,...results[0].map((_,j)=>+(results.reduce((a,t)=>a+t[j],0)/results.length).toFixed(2)),+cost[13].toFixed(2),+cost[25].toFixed(2)])
 }
 console.log('x scale ground detail still moving hud median p95',samples)
buf=oldBuffer;ptr=oldPtr;}
 const {list,packed}=partitionCity(buf,ptr)
 const timing=[],batches=[]
 for(let j=0;j<240;j++){
  cam={x:-357.65,z:379.1,a:j*Math.PI/120,e:1.13,k:calcScale(166),lift:0,px:0,py:0}
  limit();prepareCamera()
  let t=performance.now()
  let ranges=visibleBatches(list,view)
  timing.push(performance.now()-t);batches.push(ranges.reduce((n,r)=>n+r[1],0)/3)
 }
 timing.sort((a,b)=>a-b);batches.sort((a,b)=>a-b)
 console.log(JSON.stringify({triangles:packed.length/27,cityMs:Math.round(cityMs),frames:timing.length,cullMedianUs:Math.round(timing[120]*1000),cull95Us:Math.round(timing[228]*1000),visibleTrianglesMedian:batches[120],visibleTrianglesMax:batches.at(-1)}))}
`
try{eval(code.slice(0,code.lastIndexOf('})();'))+check+'\n})();')}catch(e){console.error(e.stack.slice(0,850));process.exitCode=1}
