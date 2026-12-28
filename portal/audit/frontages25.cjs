#!/usr/bin/env node
// node audit/frontages25.cjs [dist/maps/iksan.js] [--cpu] [--check] [--records]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/iksan.js','utf8')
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
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&!cpu?{}:null,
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
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
const data=eval(engine.slice(0,end)+`
 resize();if(typeof buildCity14==="function")buildCity14();else city()
 return {D,F,streetGroups,facadeRows,roadSurvey,retiredParts,roadReviewHolds,frontageRuns,avenueNames}
})()`)
const {D,F,streetGroups,facadeRows,roadSurvey,retiredParts,roadReviewHolds,frontageRuns,avenueNames}=data
// Read the model's own indexed sides and UI filter. A single active building
// can front several roads. A road viewpoint is never counted as a wall.
const route=new Map(),keys=new Set(),facets=new Set(),seenBuildings=new Set()
const ids=new Map(),axis=new Map(),counts=[],details=[]
const key=(i,j)=>i+'/'+j
for(const {i,j} of facadeRows){
 const k=key(i,j)
 assert(!facets.has(k));facets.add(k)
}
for(const [id,q] of roadSurvey){
 assert(q.mid)
 if(!q.name)continue
 const a=q.mid.r.a
 const b=axis.get(q.name)||[Infinity,Infinity,-Infinity,-Infinity]
 for(let i=2;i<a.length;i+=2){
  if(Math.hypot(a[i-2]-a[i],a[i-1]-a[i+1])<.04)continue
  b[0]=Math.min(b[0],a[i-2],a[i]);b[1]=Math.min(b[1],a[i-1],a[i+1])
  b[2]=Math.max(b[2],a[i-2],a[i]);b[3]=Math.max(b[3],a[i-1],a[i+1])
 }
 axis.set(q.name,b)
}
frontageRuns.forEach((group,g)=>group.forEach(([i,r],n)=>{
 assert.equal(r.street,avenueNames[g])
 route.set(r,'road-'+g+'-'+n)
}))
function blank(){
 return {all:0,shop:0,base:0,apt:0,open:0,openShop:0,openBase:0,openApt:0,hold:0,address:0,near:0,far:0,facade:0,observed:0}
}
const total=blank(),sides={'왼쪽':blank(),'오른쪽':blank()}
let views=0,empty=0,both=0,heldBldgs=new Set()
const csv=[['도로명 또는 묶음','구분','기준 방향','측면','전체 전면','상가','일반','아파트','탐색 가능','가능 상가','가능 일반','가능 아파트','탐색 보류','주소 일치','근접 대응','거리 재검토','자동 상세 동일면','기존 관찰 메모','25차 일괄 실사','측면 연결 도로 ID','건물 미연결 시점 ID (양면 공통)']]
const idList=arr=>[...new Set(arr)].sort((a,b)=>a-b).join(' ')
for(const name of [...streetGroups.keys()].sort(new Intl.Collator('ko',{numeric:true}).compare)){
 const rows=streetGroups.get(name),b=axis.get(name)
 const direction=b?(b[2]-b[0]>=b[3]-b[1]?'동향':'북향'):'선분별 동향·북향'
 const vacant=rows.filter(([i])=>i<0).map(([i,r])=>{
  assert(r.source==='road'&&!r.side&&r.edges.size===0&&route.has(r))
  assert.equal(roadSurvey.get(r.road).stops,0)
  ids.set(r.road,0);return r.road
 })
 views+=vacant.length
 let present=0
 for(const side of Object.keys(sides)){
  const part=rows.filter(([i,r])=>i>=0&&r.side===side)
  const stats=blank()
  if(part.length)present++
  for(const [i,r] of part){
   const q=roadSurvey.get(r.road)
   assert.equal(q.name||'',b?name:'')
   ids.set(r.road,(ids.get(r.road)||0)+1)
   assert(!retiredParts.has(i));seenBuildings.add(i)
   const x=D.buildings[i]
   const type=x[0]==='apartments'?'apt':F.shops[i]||x[0]==='retail'||x[0]==='commercial'?'shop':'base'
   const mask=!route.has(r)
   if(!process.argv.includes("--sokcho"))assert.equal(mask,roadReviewHolds.has(i))
   assert.equal(r.edges.size,1)
   const j=[...r.edges][0],k=key(i,j)
   assert(!keys.has(k));keys.add(k)
   stats.all++;stats[type]++
   if(mask){stats.hold++;heldBldgs.add(i)}
   else{stats.open++;stats['open'+type[0].toUpperCase()+type.slice(1)]++}
   assert(['address','proximity'].includes(r.source))
   stats[r.source==='address'?'address':'near']++
   if(r.review)stats.far++
   if(facets.has(k))stats.facade++
   if(r.observed)stats.observed++
   if(process.argv.includes('--records'))details.push([name,direction,side,r.road,i,j,({shop:'상가',base:'일반',apt:'아파트'})[type],route.get(r)||'보류',r.source,r.gap,+!!r.review,+facets.has(k),+!!r.observed,'미검수'])
  }
  assert.equal(stats.all,stats.open+stats.hold)
  assert.equal(stats.all,stats.shop+stats.base+stats.apt)
  for(const k in total){total[k]+=stats[k];sides[side][k]+=stats[k]}
  counts.push(stats)
  csv.push([name,b?'도로명':'지역 묶음',direction,side,...Object.values(stats),stats.all?'미검수':'전면 미연결',idList(part.map(([i,r])=>r.road)),idList(vacant)])
 }
 if(!present)empty++
 if(present===2)both++
}
assert.equal(ids.size,roadSurvey.size)
for(const [id,q] of roadSurvey)assert.equal(ids.get(id),q.stops)
assert.equal(total.open+views,route.size)
assert.equal(seenBuildings.size,D.buildings.length-retiredParts.size)
assert.equal(keys.size,total.all)
assert.equal(total.all+views,[...streetGroups.values()].reduce((n,g)=>n+g.length,0))
assert.equal(counts.length,2*streetGroups.size)
function write(name,rows){
 const result='\ufeff'+rows.map(a=>a.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n'
 const path=__dirname+'/'+(process.argv.includes("--sokcho")?"sokcho-":"")+name
 if(process.argv.includes('--check'))assert(fs.readFileSync(path,'utf8')===result,'Out of date '+name)
 else fs.writeFileSync(path,result)
}
write('road-sides25.csv',csv)
if(details.length)write('road-records25.csv',[['도로명 또는 묶음','기준 방향','측면','도로 ID','건물 ID','벽면 ID','구분','탐색 키','대응','거리 m','거리 재검토','자동 상세 동일면','기존 관찰 메모','25차 일괄 실사'],...details])
console.log(JSON.stringify({groups:streetGroups.size,named:axis.size,both,empty,nonempty:counts.filter(r=>r.all).length,roads:ids.size,views,buildings:seenBuildings.size,heldBuildings:heldBldgs.size,auto:facets.size,autoExtra:facets.size-total.facade,sides,total}))
