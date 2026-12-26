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
const windows={joyang:[-1160,395,-515,944],dongmyeong:[370,-2145,920,-1560],
 daegwang:[-60,1030,425,1235],soya:[-960,145,-703,320],cheonghak:[-332,-1170,172,-638],
 abai:[674,-1160,920,-740],quay:[712,279,992,559],
 joyroad:[-147,752,122,947],border:[-515,-4107,-370,-3965],lake:[-79,-762,298,-581],west:[-605,-840,-320,-478],
 north:[90,-1795,380,-1425],yeongrang:[436,-2875,620,-2630],
 expo:[-480,-181,-226,286],fact:[790,2150,1100,2685],reservoir:[88,2567,880,3195],
 market:[182,-1200,349,-1023],onjeong:[330,980,690,1160],ssari:[-2290,821,-2140,1090],beach:[1370,373,1610,633],
 cityhall:[599,-1365,677,-1277],resort:[-714,-2103,-590,-2017],eastport:[1315,-1878,1466,-1695],
 daepobay:[2000,2088,2316,2276],rose:[325,1044,535,1178],
 sangdomun:[-2988,3245,-2808,3276],jungdomun:[-491,3432,-390,3467],canoe:[49,-2994,151,-2952],
 underpass:[572,1146,667,1226],iparkgate:[1200,174,1352,337],kccgate:[868,1025,904,1182]}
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
 // Courtyard paint can use a local canvas transform. Never mistake a
 // transformed decorative rectangle for a world-space asphalt polygon.
 translate(){},rotate(){},arc(){if(this.fillStyle===roadAsphalt)throw Error('Unmeasured asphalt disc')},
 fillRect(){if(this.fillStyle===roadAsphalt)throw Error('Unmeasured asphalt rectangle')},lineJoin:'round',lineCap:'butt',beginPath(){coords=[]},closePath(){},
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
// Collect all asphalt for the citywide review queue. A tiny viewport at
// (0,0) skips the independent football pitch outside the review areas.
roadPaint(recorder,b=>true,0,0,1,true,.55)
// Paint the vehicle strips of raised decks for this plan-only audit.
if(ST.passes10)paths.push({width:24.92,cap:'butt',coords:passes10Street.deckLine,road:1846})
if(ST.expo7)paths.push({width:7.2,cap:'butt',coords:expo7Street.deckLine,road:796})
if(ST.fact7)paths.push({width:22,cap:'butt',coords:D.roads[668][2].slice(18,24),road:668})
const ids=new Map(groundRoads.map(b=>[b.a.join(','),b.id]))
for(const p of paths){
 p.road=p.road??ids.get(p.coords.join(','))??null
 // Preserve the exact overlay order and 40 m input extent of the v3 audit.
 // The extra 120 m is useful only for nearest-surface distances.
 p.useInMask=near(extents(p.coords),40)
}
if(!paths.length||!cases.length||saved.length)throw Error('Empty or incomplete geometry probe')
const links=[[843,804],[2209,2343],[2209,2130],[908,909],
 [974,1846],[331,924],[1151,1152],[934,935],[1324,1538],[1538,1225],[935,936],[1152,1153],
 [1500,245],[815,1968]].map(([a,b])=>[a,b,D.roads[a][2],D.roads[b][2]])
const network=fineRoads.filter(r=>!r.trail).map(({id,k,name,a,n,w})=>({id,k,name,a,n,w}))
const linkPaths=ST.abai5?{port:D.roads[ST.abai5.portLink][2]}:{}
// Follow the intermediate T on R245. A shortest chord to the nearest
// point of R245 ends south of the photographed intersection.
linkPaths.quay=ST.quay5?D.roads[ST.quay5.across][2]:[772.91,376.15,879.27,380.67]
if(ST.central5)ST.central5.links.forEach(i=>linkPaths["central"+i]=D.roads[i][2])
else linkPaths.cheonghakApproach=[...D.roads[1323][2].slice(-2),-215.9,-955,-224.3,-980.31]
for(const area of ['lake6','west6','north6','border6','blocks6','joy6','fact7','expo7','market8','south8','north8','beach8','campus9','estate9','harbor9','daepo9','center9','passes10']){
 for(const i of ST[area]?.links||[])linkPaths[area+'-'+i]=D.roads[i][2]
}
if(ST.east6)for(const i of [1063,2414,2425,2344,ST.east6.shore])linkPaths['east6-'+i]=D.roads[i][2]
// The old nearest point on R139 lies inside the bend, not at the T.
// Track the photographed junction in addition to the historical candidate.
if(ST.fact7){
 const a=D.roads[ST.fact7.elbow][2],b=D.roads[ST.fact7.mouth][2]
 if(String(a.slice(-2))!==String(b.slice(0,2))||String(b.slice(-2))!==String(D.roads[139][2].slice(0,2)))throw Error('R1717–R139 fork moved')
 linkPaths.reservoirTurn=[...a,...b.slice(2)]
}
if(ST.terminal7)linkPaths.terminal7=D.roads[2228][2]
for(const i of ST.south8?.local||[])linkPaths['south8-local-'+i]=D.roads[i][2]
if(ST.exit7)linkPaths.exit7=D.roads[813][2]
if(ST.seafood7)for(const i of [509,271,1994])linkPaths['seafood7-'+i]=D.roads[i][2]
if(ST.lake6)linkPaths.lakeFront=D.roads[1062][2]
saveCoverage({windows,cases,paths,areas,links,network,linkPaths})
`
const run=new Function('saveCoverage',mock+'\n'+code.slice(0,close)+probe+'\n})();')
run(data=>fs.writeFileSync(out,JSON.stringify(data)))
