// node tests/hanaro_paint18.cjs [dist/maps/iksan.js] [--cpu] [--original]
const assert = require('node:assert/strict')
const fs = require('node:fs')
const src = process.argv.slice(2).find(a=>!a.startsWith('--')) || __dirname+'/../dist/maps/iksan.js'
const engine=fs.readFileSync(src,'utf8')
const end=engine.lastIndexOf('})();')
const noop = ()=>{}
const ctx = new Proxy({
  measureText:t=>({width:String(t).length*12}),
  createLinearGradient:()=>({addColorStop:noop}),
  createRadialGradient:()=>({addColorStop:noop}),
  getImageData:()=>({data:new Uint8Array(64)})
}, {get:(obj,key)=>obj[key] || noop})
function element(){
  return {
    dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},
    classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&!process.argv.includes('--cpu')?{}:null,
    remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const restore=process.argv.includes('--original')
const location={hash:'',search:restore?'?footprints=1':''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
assert(end>0)
const {streetPasses81,paintedRoads52,hanaroInk17}=eval(engine.slice(0,end)+
 '\n resize();city();return {streetPasses81,paintedRoads52,hanaroInk17}})()')
const road=id=>paintedRoads52.find(r=>r.id===id)
const ids=[1614,2076,1563], main=road(1614), down=road(2076), west=road(1563)
assert.deepEqual(ids.map(id=>road(id).w),[6.4,5.68,5.68])
assert.deepEqual(main.a.slice(-2),down.a.slice(0,2))
assert.deepEqual(down.a.slice(8,10),west.a.slice(0,2))
assert.deepEqual(down.a.slice(-6,-4),road(2454).a.slice(0,2))
assert.equal(hanaroInk17.kerbs.length,5)
assert.equal(hanaroInk17.zebras.length,5)

// Record the real street strokes once without clipping and once on a small
// tile. A gradient derived from the clipped path would move when panning.
function paint(overview,density){
 const strokes=[],bars=[],kerbs=[]
 let line=[]
 const g=new Proxy({
  createLinearGradient(...axis){return {axis,stops:[],addColorStop(t,color){this.stops.push([t,color])}}},
  beginPath(){line=[]},moveTo(x,z){line.push(x,z)},lineTo(x,z){line.push(x,z)},
  stroke(){
   const color=this.strokeStyle,w=this.lineWidth
   if(color?.stops)strokes.push({line,w,color})
   if(hanaroInk17.kerbs.some(([a])=>a[0]===line[0]&&a[1]===line[1]))kerbs.push([line,w,color])
  },
  fillRect(x,z,w,h){if(this.fillStyle==='#f1ecdd'&&(w===2.88||w===.38))bars.push([x,z,w,h])}
 },{get:(obj,key)=>obj[key]??ctx[key]})
 for(const _ of streetPasses81(g,-1201,3451,56,overview,density)){}
 assert.deepEqual(kerbs,hanaroInk17.kerbs)
 assert.equal(bars.filter(b=>b[2]===2.88&&b[3]===.44).length,density>.48?30:0)
 assert.equal(bars.filter(b=>b[2]===.38&&b[3]===2.55).length,density>.48?1:0)
 assert.equal(strokes.length,3)
 if(overview)for(const id of ids){
  const r=road(id)
  const hit=strokes.find(s=>s.line[0]===r.a[0]&&s.line[1]===r.a[1])
  assert(hit&&hit.w===r.w)
  assert.deepEqual(hit.line,r.a)
 }
 return strokes
}
const full=paint(true,.4),detail=paint(false,6)
const ramp=(r)=>full.find(s=>s.line[0]===r.a[0]&&s.line[1]===r.a[1]).color
const deep='#545657',local='#979994'
for(const r of [main,down,west]){
 const {axis,stops}=ramp(r)
 const near=detail.find(s=>s.color.axis.every((v,i)=>v===axis[i]))
 assert(near&&near.w===r.w)
 assert.deepEqual(near.color.stops,stops)
 assert.deepEqual(stops[0],[0,deep])
 assert.deepEqual(stops.at(-1),[1,local])
 const span=Math.hypot(axis[2]-axis[0],axis[3]-axis[1])
 for(let i=1;i<stops.length;i++){
  const [u,a]=stops[i-1],[v,b]=stops[i]
  assert(v>u)
  for(const j of [1,3,5]){
   const delta=parseInt(b.slice(j,j+2),16)-parseInt(a.slice(j,j+2),16)
   assert(delta>=0&&delta<=6*span*(v-u),'asphalt colour step exceeds 6 levels per metre')
  }
 }
}
// Entire round caps share a constant colour, including the side approach.
// Resolve to the original local grey before R2454, R1904 and the bridge.
function cover(r,[x,z],colour){
 const {axis:[a,b,c,d]}=ramp(r)
 const length=Math.hypot(c-a,d-b)
 const distance=((x-a)*(c-a)+(z-b)*(d-b))/length
 assert(colour===deep?distance<=-3.2:distance>=length+3.2,'R'+r.id+' cap at '+[x,z])
}
for(const r of [main,down])cover(r,down.a,deep)
for(const r of [down,west])cover(r,west.a,deep)
cover(main,main.a,local)
cover(west,[west.a[0]-22,west.a[1]],local)
for(const n of [6,4,2])cover(down,down.a.slice(-n),local)
console.log('Hanaro asphalt continuity OK · R1614/R2076/R1563 · 5 kerb strips, 30 stripes and stop line')
