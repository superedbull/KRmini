// Exercise both views of the generated Iksan map without a browser or network.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv.slice(2).find(arg=>!arg.startsWith('--'))||__dirname+'/../dist/maps/iksan.js','utf8')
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
const location={hash:'',search:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}

// Inject checks inside the generated IIFE so the public map needs no test API.
// Run on the generated Iksan engine. Capture the mesh stream at the same
// places city() submits Palbong terrain, roads, the board and building bases.
const audit={foot:[]}
function rewrite(source,marker,patch){
 assert.equal(source.split(marker).length,2,'missing or duplicate '+marker)
 return source.replace(marker,patch)
}
let source=engine.slice(0,end)
source=rewrite(source,'palSurface84();palStreets84()',
 'audit.start=ptr;palSurface84();audit.roads=ptr;palStreets84()')
source=rewrite(source,'// Two guard rooms, separate from the residential stock.',
 'audit.guards=ptr\n // Two guard rooms, separate from the residential stock.')
source=rewrite(source,'const slab=boardDepth()', 'audit.edge=edge\n const slab=boardDepth()')
source=rewrite(source,'function foot(base){','function foot(base){\n  audit.foot.push(base)')
const check=`
 resize()
 city()
 return {D,relief,altitude,roofs,retiredParts,palWing84,buf,ptr,gl:!!gl,
         green:swatch('8cab7d'),src:typeof heights13==='undefined'?null:heights13?.wing,
         layers:palYard84.layers.concat(typeof palLanes87!=='undefined'&&neighborhoods87?palLanes87:[])}
})()`
let state
try{state=eval(source+check)}catch(err){console.error(err.stack.slice(0,800));process.exit(1)}
const {D,relief,altitude,roofs,retiredParts,palWing84,buf,ptr,gl,src,layers}=state
assert.equal(relief.n,1665)
assert.equal(relief.m,1529)
assert.equal(relief.X.at(-1),2458.14)
const {top,bottom,east,north,south,mesh13:g}=palWing84
assert.deepEqual([top,bottom,east],[314,417,3160])
const side=(audit.roads-audit.start)/27,roads=(audit.guards-audit.roads)/27
assert(Number.isInteger(side)&&Number.isInteger(roads)&&roads>0)
const counts={gl,side,roads,triangles:ptr/27,capacity:buf.length/27}
if(!src){
 assert(!g)
 assert.equal(side,206)
 for(let z of [north,north+.57,(north+south)/2,south])assert.equal(altitude(east,z),altitude(D.w,z))
 console.log('Palbong: legacy fallback preserved',counts)
 process.exit(0)
}
const {X,Z,Y,n,m}=g
const close=(x,y,eps=1e-5)=>assert(Math.abs(x-y)<eps,'expected '+y+', got '+x)
assert.equal(X.length,142);assert.equal(Z.length,104)
assert.equal(side,141*103*2)
assert.equal(X[0],D.w);assert.equal(X.at(-1),east)
assert.equal(n*m,src.length)
assert(relief.low<=g.low&&relief.high>=g.high)
let varied=0
for(let j=0;j<m;j++){
 assert.equal(Z[j],relief.Z[top+j])
 for(let i=0;i<n;i++){
  const h=Y[j*n+i]
  close(X[i],D.w+(east-D.w)*i/141)
  if(i)assert.equal(h,src[j*n+i])
  else close(h,altitude(D.w,Z[j]))
  close(h,altitude(X[i],Z[j]))
  if(i&&Math.abs(h-Y[j*n])>.01)varied++
 }
 if(j+1<m){
  const z=(Z[j]+Z[j+1])*.5
  close(altitude(D.w,z),altitude(D.w+1e-8,z))
 }
}
assert(varied>0,'wing was extruded from the original edge')
for(const x of X)for(const z of [north,south])
 assert(audit.edge.some(([u,y,v])=>u===x&&v===z&&y===altitude(x,z)),'missing perimeter row')
for(const z of Z)assert(audit.edge.some(([u,y,v])=>u===east&&v===z&&y===altitude(east,z)))
for(let i=2;i<140;i+=11)for(let j=2;j<102;j+=13){
 const [lo,hi]=relief.range(X[i]-.1,Z[j]-.3,X[i+1]+.04,Z[j+1]+.3)
 for(const idx of [j*n+i,j*n+i+1,j*n+i+n,j*n+i+n+1])assert(lo<=Y[idx]&&hi>=Y[idx])
}
function size([x,z],[a,b],[u,v]){return Math.abs((a-x)*(v-z)-(b-z)*(u-x))/2}
function crop(input,z,sign){
 let out=[],a=input.at(-1)
 for(const b of input){
  const l=sign*(a[1]-z),r=sign*(b[1]-z)
  if((l<0)!==(r<0))out.push([a[0]+(b[0]-a[0])*(l/(l-r)),z])
  if(r>=0)out.push(b)
  a=b
 }
 return out
}
let expected=0
for(const [,polys] of layers)for(const [pts,faces] of polys){
 const p=i=>pts.slice(faces[i]*2,faces[i]*2+2)
 for(let i=0;i<faces.length;i+=3){
  const ring=crop(crop([p(i),p(i+1),p(i+2)],north,1),south,-1)
  for(let k=2;k<ring.length;k++)expected+=size(ring[0],ring[k-1],ring[k])
 }
}
function verify(start,end,lift){
 let area=0,worst=0
 for(let k=start;k<end;k+=27){
  const x=buf[k],z=buf[k+2],u=buf[k+9],v=buf[k+11],a=buf[k+18],b=buf[k+20]
  const y=(buf[k+1]+buf[k+10]+buf[k+19])/3
  const target=altitude((x+u+a)/3,(z+v+b)/3)+lift
  worst=Math.max(worst,Math.abs(y-target))
  area+=size([x,z],[u,v],[a,b])
 }
 assert(worst<.004,'detached surface '+worst)
 return {area,worst}
}
const terrain=verify(audit.start,audit.roads,0),lanes=verify(audit.roads,audit.guards,.047)
close(terrain.area,(east-D.w)*(south-north),.25)
close(lanes.area,expected,Math.max(.3,expected*.00005))
// Use the actual projected triangle area. A steep bank under a garden
// counts as vegetation, not carriageway. Compare both before and after grading.
const pavement={area:0,over10:0,over20:0,maxGradient:0}
for(let i=audit.roads;i<audit.guards;i+=27){
 if(buf[i+6]===state.green)continue
 const area=size([buf[i],buf[i+2]],[buf[i+9],buf[i+11]],[buf[i+18],buf[i+20]])
 if(area<1e-7)continue
 const slope=Math.hypot(buf[i+3],buf[i+5])/Math.abs(buf[i+4])
 pavement.area+=area
 pavement.maxGradient=Math.max(pavement.maxGradient,slope)
 if(slope>.1)pavement.over10+=area
 if(slope>.2)pavement.over20+=area
}
close(pavement.area,21369.348,.8)
if(process.argv.includes('--graded'))assert(pavement.over20<.01,'recheck slopes on Palbong paving')
const lots=[]
for(const [id,b] of D.buildings.entries()){
 const x=b[2],z=b[3]
 if(x<=D.w||x>east||z<north||z>south||retiredParts.has(id))continue
 close(roofs[id],altitude(x,z)+b[4])
 lots.push(id)
}
assert(lots.length>=13&&audit.foot.length>=13)
for(const ring of audit.foot){
 let a=ring.at(-1)
 for(const b of ring){
  const steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])*2))
  for(let k=0;k<=steps;k++){
   const t=k/steps,base=(1-t)*a[1]+t*b[1]
   const floor=altitude((1-t)*a[0]+t*b[0],(1-t)*a[2]+t*b[2])
   assert(base<floor-.085,'floating wall')
  }
  a=b
 }
}
console.log('Palbong: input grid, seam, roads, foundations, perimeter and bounds passed',
 {...counts,terrain,lanes,pavement,lots:lots.length,foot:audit.foot.length,varied})
