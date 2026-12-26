// Execute only a trusted, locally built Mini Sokcho HTML. This is not a sandbox.
// The supplied output file is temporary. No browser, requests or page startup.
'use strict'
const fs=require('node:fs')
const [, ,file,out]=process.argv
if(!file||!out)throw Error('Use python sokcho/coverage/cover.py')
const html=fs.readFileSync(file,'utf8')
const code=html.split('<script>')[1]?.split('</script>')[0]||''
const city=code.indexOf('function city(){')
const header='for(let i=0;i<D.buildings.length;i++){'
const start=code.indexOf(header,city),end=code.indexOf(' cityTiers.bldEnd=ptr',start)
const close=code.lastIndexOf('})();')
if(city<0||start<0||end<0||close<end||!code.slice(start,end).trimEnd().endsWith('}'))
 throw Error('Unsupported city() structure. Check the local HTML and the building loop.')

// DOM stubs for the data initializers, following sokcho/check.cjs.
const mock=String.raw`
const ctx=new Proxy({
 measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>ctx,
 createRadialGradient:()=>ctx,getImageData:()=>({data:new Uint8Array(64)})
},{get:(o,k)=>o[k]||(()=>{})})
function element(){return {
 dataset:{},style:{},value:'',hidden:false,firstElementChild:{after(){}},
 classList:{toggle(){},add(){},remove(){}},setAttribute(k,v){this[k]=v},
 getContext(k){return k==='2d'?ctx:null},append(){},remove(){},blur(){},
 replaceChildren(){},addEventListener(){},insertAdjacentHTML(){},focus(){}
}}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),body:element()}
const window=element(),location={hash:'',search:''},history={replaceState(){}}
const Image=class{set src(v){}},Option=function(){},Path2D=function(){}
const innerWidth=1366,innerHeight=896,devicePixelRatio=1,requestAnimationFrame=()=>{}
`
// Isolate each building's emitted triangles, including any "continue" branch.
const emit=code.slice(start+header.length,end).trimEnd().slice(0,-1)
const probe=String.raw`
if(REGION.id!=='sokcho'||sourceWidths)throw Error('Expected a Sokcho build in default display-width mode')
const windows={joyang:[-1160,395,-515,944],dongmyeong:[370,-2145,920,-1560]}
function near(b,pad=0){
 return Object.values(windows).some(([x,z,u,v])=>b.u>=x-pad&&b.v>=z-pad&&b.x<=u+pad&&b.z<=v+pad)
}
const cases=[]
function record(i){
 const b=D.buildings[i],lot=b[8],n=b[13]
 if(!ptr){cases.push({i,retired:(D.retiredBuildings||[]).includes(i),drawn:false,lot,n});return}
 let bad=0
 for(let j=0;j<ptr;j+=9)if(!Number.isFinite(buf[j]+buf[j+1]+buf[j+2]))throw Error('Nonfinite B'+i)
 for(let j=0;j<n;j++){
  const x=lot[2*j],z=lot[2*j+1],y=altitude(x,z)
  let lo=Infinity,hi=-Infinity
  for(let k=0;k<ptr;k+=9)if(abs(buf[k]-x)<.002&&abs(buf[k+2]-z)<.002){
   lo=min(lo,buf[k+1]);hi=max(hi,buf[k+1])
  }
  if(lo>y+.03||hi<y+.3)bad++
 }
 cases.push({i,drawn:true,lot,n,triangles:lot.length===2*n?null:b[9],bad,name:b[1],address:b[14]})
}
function probeBuildings(){
 for(let i=0;i<D.buildings.length;i++){
  if(!near(extents(D.buildings[i][8])))continue
  ptr=0
  try{
`+emit+String.raw`
  }finally{record(i)}
 }
}
probeBuildings()
const retiredBuildings=new Set(D.retiredBuildings||[]),removedRoads=new Set(D.retiredRoads||[])
for(const b of cases)if(b.drawn&&retiredBuildings.has(b.i))throw Error('Retired building still drawn B'+b.i)
for(const b of groundRoads)if(removedRoads.has(b.id))throw Error('Retired road still drawn R'+b.id)

// Replay the overview painter with no high-zoom paint, labels or shadows.
let coords=[]
const paths=[],areas=[],saved=[]
const recorder={
 lineJoin:'round',lineCap:'butt',beginPath(){coords=[]},closePath(){},
 save(){saved.push([this.lineJoin,this.lineCap,this.strokeStyle,this.lineWidth,this.fillStyle])},
 restore(){[this.lineJoin,this.lineCap,this.strokeStyle,this.lineWidth,this.fillStyle]=saved.pop()},
 moveTo(x,z){if(coords.length)throw Error('Multiple subpaths in roadPaint');coords.push(x,z)},
 lineTo(x,z){coords.push(x,z)},setLineDash(){},
 stroke(){
  if(this.strokeStyle!==roadAsphalt||coords.length<4)return
  if(this.lineJoin!=='round')throw Error('Unexpected road lineJoin')
  paths.push({width:this.lineWidth,cap:this.lineCap,coords:coords.slice()})
 },
 fill(){if(this.fillStyle===roadAsphalt&&coords.length>=6)areas.push(coords.slice())}
}
// The 160 m collar also captures roads just outside the windows. The tiny
// viewport at (0,0) skips the independent football pitch, outside both.
roadPaint(recorder,b=>near(b,160),0,0,1,true,.55)
const ids=new Map(groundRoads.map(b=>[b.a.join(','),b.id]))
for(const p of paths){
 p.road=ids.get(p.coords.join(','))??null
 // Preserve the exact overlay order and 40 m input extent of the v3 audit.
 // The extra 120 m is useful only for nearest-surface distances.
 p.useInMask=near(extents(p.coords),40)
}
if(!paths.length||!cases.length||saved.length)throw Error('Empty or incomplete geometry probe')
const links=[[843,804],[2209,2343],[2209,2130],[908,909]].map(([a,b])=>[a,b,D.roads[a][2],D.roads[b][2]])
saveCoverage({windows,cases,paths,areas,links})
`
const run=new Function('saveCoverage',mock+'\n'+code.slice(0,close)+probe+'\n})();')
run(data=>fs.writeFileSync(out,JSON.stringify(data)))
