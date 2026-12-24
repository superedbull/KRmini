// CPU-side regression and culling checks. This is not a GPU frame-rate measurement.
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0]
const ctx=new Proxy({measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,getImageData:()=>({data:new Uint8Array(64)})},{get:(x,n)=>x[n]||(()=>{})})
function element(){return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after(){}},classList:{toggle(){},add(){},remove(){}},setAttribute(n,v){this[n]=v},remove(){},after(){},getContext(k){return k==='2d'?ctx:null},append(){},blur(){},replaceChildren(){},addEventListener(){},insertAdjacentHTML(){}}}
const nodes={drawer:{...element(),hidden:true}},document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),body:element()},window=element(),location={hash:'',search:''}
const Option=function(){},Path2D=function(){},innerWidth=1366,innerHeight=896,devicePixelRatio=1,requestAnimationFrame=()=>{}
const check=String.raw`
 resize();city();indexEstates()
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
 assert.equal(count,413);assert.equal(numbered,397)
 assert(buf.subarray(0,ptr).every(Number.isFinite))
 const total=ptr/9,{list,packed}=partitionCity(buf,ptr)
 assert.equal(packed.length,ptr)
 assert.equal(list.reduce((n,g)=>n+g.count,0),total)
 console.log({count,numbered,ref,signs,labels:residentialLabels.length,cityTriangles:total/3})
 ptr=0;buf=new Float32Array(27*60000)
 let n=0
 for(let [w,h] of [[1366,896],[390,844]]){
  width=w;heightPx=h
  for(let i of [11435,11469,11451,5981,7430,7076,6799]){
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
 console.log('Target estate labels shown',n,'/14')
 assert.equal(n,14)}
`
try{eval(code.slice(0,code.lastIndexOf('})();'))+check+'\n})();')}catch(e){console.error(e.stack.slice(0,850));process.exitCode=1}
