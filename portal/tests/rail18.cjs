// Runs inside the compiled engine using the public rendering and collision paths.
const fs=require('node:fs'),assert=require('node:assert/strict')
const railMode=process.argv[2],restoreLots=railMode==='source',plan=require('../detail/rail18.json')
const engine = fs.readFileSync(__dirname+'/../dist/maps/iksan.js','utf8')
const end = engine.lastIndexOf('})();')
assert(end > 0)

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
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&railMode!=='cpu'?{}:null,
    remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const location={hash:'',search:restoreLots?'?footprints=1':''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}

try{eval(engine.slice(0,end)+'\n('+verifyRail18.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1100));process.exitCode=1}
function verifyRail18(){
 resize();buildCity14()
 assert.equal(originalRail18,restoreLots)
 const roads=new Map(paintedRoads52.map(r=>[r.id,r])),r=roads.get(2273)
 assert.deepEqual(D.roads[2273][2],plan.path.before)
 assert.deepEqual(r.a,restoreLots?plan.path.before:plan.path.after)
 if(!restoreLots)assert.deepEqual(r.profile,plan.path.profile)
 for(const [i,digest]of [[2272,2813014641],[2274,2786146022],[2567,128511327],[1900,734885174]]){
  const q=roads.get(i);assert.equal(hashText(JSON.stringify([q.a,q.w,q.profile])),digest,'changed R'+i)
 }
 for(const id of [2272,2274,2567,1900,1633,2118]){
  const q=roads.get(id)
  assert(r.a.some((x,j)=>j%2===0&&q.a.some((v,k)=>k%2===0&&v===x&&q.a[k+1]===r.a[j+1])),'lost junction R'+id)
 }
 assert(railUnder78&&railUnder78.holes.length===2)
 const tracks=RAIL.lines.map(([id,fast,name,service,a])=>[id,a])
 assert.equal(hashText(JSON.stringify(tracks)),959076832)
 const elevations=[]
 for(let x=-4150;x<=-3460;x+=2)for(let z=2080;z<=3120;z+=2)elevations.push(round(altitude(x,z)*1e5))
 const ground=hashText(JSON.stringify(elevations))
 // v24 includes the level rail profile and trimmed school mesh at Iri Middle School.
 assert.equal(ground,2316990977,'railway and tunnel heights changed')
 const near=(x,z)=>x> -3850&&x< -3460&&z>2560&&z<3070
 const visible=new Set(registry.map(p=>p.b))
 for(const [key,h]of Object.entries(plan.hold)){
  const i=+key,b=D.buildings[i]
  assert.equal(hashText(JSON.stringify(b)),h)
  assert.equal(roadReviewHolds.has(i),!restoreLots)
  assert.equal(visible.has(i),restoreLots,'building search B'+key)
 }
 for(const [key,rec]of Object.entries(plan.lots)){
  const id=+key,b=D.buildings[id],src=restoreLots?b:railSource18[id]
  assert.equal(hashText(JSON.stringify(src)),rec[0])
  assert.deepEqual(b.slice(4,8),src.slice(4,8))
  assert.deepEqual(b.slice(14),src.slice(14))
  assert.deepEqual(b[8],restoreLots?src[8]:rec[6])
  assert.equal(b[9].length,3*(b[13]-2))
  assert(b[9].every(n=>n>=0&&n<b[13]))
  assert.equal(roofs[id],altitude(b[2],b[3])+b[4])
  assert(visible.has(id))
  if(!restoreLots)assert(sourceInfo(id).includes('추정'))
 }
 const store=panels.filter(t=>t.idStore===6640)
 assert.equal(D.links[6640],12421);assert.equal(store.length,1)
 assert.deepEqual(F.shops[12421],[[2,1,6640]])
 if(!restoreLots)assert(store[0].dz>.85,'shop must face the eastern foot alley')
 const path=alongRail(r.a),heights=[]
 let grade=0
 for(let j=0;j<=floor(path.len*4);j++){
  const [x,z]=railAt(path,j/4);heights.push(altitude(x,z))
  if(j>=20)grade=max(grade,abs(heights[j]-heights[j-20])/5)
 }
 assert(grade<.15,'R2273 grade '+grade)
 const walls=D.buildings.flatMap((b,i)=>!retiredParts.has(i)&&near(b[2],b[3])?[[i,b[8].slice(0,b[13]*2)]]:[])
 const prop=[]
 const travel=ST.routes.map(([name,a,b,c,p])=>p)
 const paintLines=[],humps=[]
 let segment=[],pivot,style
 ctx.beginPath=()=>{segment=[]}
 ctx.moveTo=(x,z)=>segment.push([x,z]);ctx.lineTo=ctx.moveTo
 ctx.stroke=()=>{if(ctx.strokeStyle==='#e2b750'&&ctx.lineWidth===.14)paintLines.push(segment)}
 ctx.translate=(x,z)=>pivot=[x,z]
 ctx.fillRect=(x,z,w,d)=>{if(ctx.fillStyle==='#e4bc53'&&w===2.5&&d===4.56)humps.push(pivot)}
 drawStreetMap(ctx,-3672,2721,128,false,12)
 assert.equal(paintLines.length,restoreLots?0:9)
 assert.equal(humps.length,restoreLots?0:2)
 assert(paintLines.flat(2).every(Number.isFinite))
 assert(humps.flat().every(Number.isFinite))

 for(let j=cityTiers.bldEnd;j<ptr;j+=cpuBase14?19:27){
  const t=[0,9,cpuBase14?14:18].map(k=>[buf[j+k],buf[j+k+2]])
  if(t.some(p=>near(...p)))prop.push(t)
 }
 const walkers=[]
 for(const {p,at,index}of outings){
  if(index!==6640)continue
  for(let j=0;j<=240;j++){
   const t=j/10,t1=t%12,dir=t<12?1:-1
   const progress=clamp(t1/8.7,0,1),stop=smooth(clamp((t1-8.35)/.5,0,1))*smooth(clamp((12-t1)/.43,0,1))
   walkers.push(at((progress-.5)*clamp(p.w*.84,3.4,8.3)*dir,patronOffset13(p,index,t,stop)))
  }
 }
 assert.equal(walkers.length,241)
 const signs=panels.filter(t=>near(t.x,t.z)).map(({x,z,dx,dz,w})=>[-.5,.5].map(f=>[x+f*dx*w,z+f*dz*w]))
 const trees=TREES.filter(p=>near(...p)),parking=F.parking.filter(p=>near(...p)),bays=F.bays.filter(p=>near(...p))
 assert.deepEqual(parking,restoreLots?[]:plan.parking)
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({ground,seed,walls,r:{a:r.a,w:r.w,profile:r.profile},tracks,prop,travel,paintLines,humps,walkers,signs,trees,parking,bays}))
 console.log('R2273',railMode,'5 m grade',grade.toFixed(4),'ground',ground,'triangles',prop.length)
}
