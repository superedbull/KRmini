// Exercise geometry and memory capacity using the exported city, without a DOM.
const {execFileSync}=require('node:child_process')
if(process.argv.length<4){
 for(const city of ['iksan','sokcho'])for(const mode of ['gpu','cpu'])
  execFileSync(process.execPath,[__filename,city,mode],{stdio:'inherit'})
 process.exit(0)
}
const code=require('node:fs').readFileSync(__dirname+'/../dist/maps/'+process.argv[2]+'.js','utf8')
const fs=require('node:fs'),assert=require('node:assert/strict')
const ctx=new Proxy({measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,getImageData:()=>({data:new Uint8Array(64)})},{get:(x,n)=>x[n]||(()=>{})})
function element(){return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after(){}},classList:{toggle(){},add(){},remove(){}},setAttribute(n,v){this[n]=v},remove(){},after(){},getContext(k){return k==='2d'?ctx:k==='webgl2'&&process.argv[3]==='gpu'?{}:null},append(){},blur(){},replaceChildren(){},addEventListener(){},insertAdjacentHTML(){}}}
const nodes={drawer:{...element(),hidden:true}},document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),body:element()},window=element(),location={hash:'',search:''}
const Option=function(){},Path2D=function(){},innerWidth=390,innerHeight=740,devicePixelRatio=2.625,requestAnimationFrame=()=>{}
window.cityUI={bind(){},select(){}}
const matchMedia=()=>({matches:true}),navigator={};document.addEventListener=()=>{}
window.matchMedia=matchMedia
const check=String.raw`
assert(!!gl===(process.argv[3]==="gpu"))
const initial=buf?.length/27
resize()
const start=performance.now()
city()
const n=ptr/27
console.log(process.argv[2],process.argv[3],JSON.stringify({n,initial,capacity:buf.length/27,delta:initial-n,trees:treeInstances.length,full:D.buildings.length,ms:Math.round(performance.now()-start)}))
assert.equal(initial,buf.length/27,'mesh grown during city()')
assert(n<initial&&n>0&&Number.isInteger(n))
const map = districtField(gl?1536:1024)
let roofsN=0,groveN=0
for(let k=0;k<map.data.length;k+=2){
 if(map.data[k+1]===255){roofsN++;assert(map.data[k]>0)}
 else if(map.data[k+1]>0)groveN++
}
assert(roofsN>15000&&groveN>400)
console.log('samples',roofsN,groveN, 'DPR',dpr,'mesh spare',initial-n)
for(const preset of focusSpots){
 assert(preset.length===10&&inIksan(preset[2],preset[3]))
 assert(preset.slice(2).every(Number.isFinite))
}
assert.equal(focusSpots.length,process.argv[2]==='iksan'?13:8)
assert.equal(roadReviewHolds.size,JSON.parse(fs.readFileSync(__dirname+'/../audit/'+process.argv[2]+'.holds')).length)
assert.equal(registry.some(x=>roadReviewHolds.has(x.b)),false)
`
try{eval(code.slice(0,code.lastIndexOf('})();'))+check+'\n})();')}catch(e){console.error(e.stack.slice(0,850));process.exitCode=1}
