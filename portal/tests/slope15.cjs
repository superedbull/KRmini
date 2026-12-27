#!/usr/bin/env node
'use strict'
// node tests/slope15.cjs [candidate.js] [--cpu]
// Compare the real terrain with and without the local road fit. No external
// data services. Projection is in local metres. 15% is a review threshold.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const file=process.argv.slice(2).find(s=>!s.startsWith('--'))||require('node:path').join(__dirname,'../dist/maps/iksan.js')
const source=fs.readFileSync(file,'utf8'),end=source.lastIndexOf('})();')
const targets=[2162,2153,1614,1625,1743,1583,560]
const protectedIds=[1376,2510,1835,2086,1417,1728,2773,2816,2774,2688,2707,2815,3044,2818,2807,2874,2799,2819,1563,1904,3315,1635,2073,1603,1566]
const anchor='if(!source&&heights13.count>0){'
assert(end>0&&source.split(anchor).length===2,'Iksan slope fit hook unavailable')
const variant=process.argv.includes('--off')?'off':process.argv.includes('--on')?'on':null
if(!variant){
 const exec=require('node:child_process').execFileSync
 const run=m=>JSON.parse(exec(process.execPath,[__filename,file,m,...(process.argv.includes('--cpu')?['--cpu']:[])],{encoding:'utf8',maxBuffer:4194304}))
 const before=run('--off'),after=run('--on')
 assert.equal(before.layout,after.layout,'road geometry or width changed')
 assert.equal(before.protected,after.protected,'protected corridor changed')
 assert.deepEqual(before.structures,after.structures,'bridge, portal or underground geometry changed')
 assert.ok(after.structures.cover>0&&after.structures.decks>=12&&after.structures.railHead>0)
 assert.equal(before.changes.nodes,0)
 assert.ok(after.changes.nodes>0&&after.changes.max<=.361,'excessive grid displacement')
 const warnings=[]
 for(const key of Object.keys(before.roads)){
  const p=before.roads[key],q=after.roads[key]
  assert.ok(q,'missing road '+key)
  if(targets.includes(+key)){
   assert.ok(q.grade<.15&&q.grade<p.grade,'grade R'+key)
   assert.ok(q.jerk<=p.jerk+.001,'crest discontinuity R'+key)
   assert.ok(q.cross<.1,'crossfall R'+key)
   console.log('R'+key,[p.grade,q.grade,p.jerk,q.jerk].map(n=>+n.toFixed(5)))
  }else{
   assert.ok(q.grade<=Math.max(p.grade+.0001,.15),'new steep segment R'+key)
   assert.ok(q.cross<=Math.max(p.cross+.0001,.10),'new steep shoulder R'+key)
  }
  if(q.grade>.15)warnings.push(+key)
 }
 for(const key of [...targets,...protectedIds,2076])assert(after.roads[key],'missing control R'+key)
 let count=0,largest=0,worst=null
 for(const [id,p] of Object.entries(before.lots)){
  const q=after.lots[id]
  assert.equal(p.length,q.length,'footprint B'+id)
  const delta=Math.max(...p.map((v,j)=>Math.abs(v-q[j])))
  if(delta>.001)count++
  if(delta>largest){largest=delta;worst=id}
 }
 assert.ok(count>0&&largest<.301,'building contact change near B'+worst)
 console.log('Nearby building ground changes >1 mm, max (m)',{count,largest,worst})
 for(const [label,a] of Object.entries(before.markError)){
  const b=after.markError[label]
  assert.ok(Math.abs(b)<=Math.abs(a)+.005,'spot-height fit regressed '+label)
 }
 console.log('Grid nodes, maximum displacement (m)',after.changes)
 console.log('Remaining 5 m review candidates',warnings)
 console.log('Bridge and underpass profile',after.structures)
 console.log('PASS road slope, local fit, protected terrain, bridges and ramps')
 process.exit(0)
}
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

let changes={nodes:0,max:0}
function observe15(a,b){
 for(let k=0;k<a.length;k++)if(a[k]!==b[k]){
  changes.nodes++;changes.max=Math.max(changes.max,Math.abs(a[k]-b[k]))
 }
}
const engine=source.slice(0,end).replace(anchor,'const oldTerrain15=Y.slice();'+(variant==='on'?anchor:'if(false){'))
 .replace(' const limit13=(i,j)=>',' observe15(oldTerrain15,Y); const limit13=(i,j)=>')
try{eval(engine+'\n('+check15.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1100));process.exitCode=1}

function check15(){
 const hash=a=>crypto.createHash('sha256').update(JSON.stringify(a)).digest('hex')
 const rows={},frozen={},structure=[]
 for(const r of paintedRoads52){
  const pinned=protectedIds.includes(r.id)
  if(!pinned&&(r.trail||D.roads[r.id]?.[5]||railDeck78.ids.has(r.id)||r.profile||
    /^(stream|construction|proposed|track|path|steps|footway|pedestrian|cycleway)$/.test(r.k)))continue
  const p=alongRail(r.a),d=r.w/2,values=[],freeze=[]
  let grade=0,jerk=0,cross=0,count=0
  // Measure exactly 5 m every 25 cm, including across centreline bends.
  for(let i=0;i<=Math.floor(p.len*4);i++){
   const [x,z,u,v]=railAt(p,i*.25)
   const y=altitude(x,z),l=altitude(x-v*d,z+u*d),b=altitude(x+v*d,z-u*d)
   if(pinned||r.id===2076&&i>=28)freeze.push(y,l,b)
   if(!inIksan(x,z)||onRamp(x,z)){count=0;continue}
   values[i]=y;count++
   if(count>20)grade=Math.max(grade,Math.abs(y-values[i-20])/5)
   if(count>16)jerk=Math.max(jerk,Math.abs(y-2*values[i-8]+values[i-16]))
   cross=Math.max(cross,Math.abs(l-b)/r.w)
  }
  rows[r.id]={grade,jerk,cross}
  if(pinned||r.id===2076)frozen[r.id]=hash(freeze)
 }
 for(const r of railDeck78.decks){
  for(const t of r.rows)for(const d of [-r.half,0,r.half]){
   const [x,y,z]=t.pt(d)
   structure.push(r.id,x,z,y,altitude(x,z),railDeckHeight78(x,z))
  }
 }
 let cover=Infinity,railHead=Infinity
 for(let i=0;i<=Math.floor(passageEnd*2);i++){
  const s=i/2,a=crossAt(s)
  for(const d of [-10.18,-5,0,5,10.18]){
   const [x,y,z]=a.p(d),h=altitude(x,z)
   if(s>eastMouth&&s<westMouth)cover=Math.min(cover,h-y-5.32)
   structure.push(x,y,z,h)
  }
 }
 for(const [from,to] of railUnder78.holes)for(let u=from;u<=to;u+=.25){
  const [x,z]=railUnder78.xy(u,0)
  const left=altitude(...railUnder78.xy(u,-4.08)),right=altitude(...railUnder78.xy(u,4.08))
  railHead=Math.min(railHead,(left+right)*.5+3.18-altitude(x,z))
  structure.push(x,z,left,right,altitude(x,z))
 }
 for(const x of [-3256,-3210,-3170,-3130,-3107]){
  const z=inHwa78.section(0,x)
  structure.push(x,z,altitude(x,z),railHeight(x,z))
 }
 // Recheck centre and all perimeter vertices within the seven local fits.
 const lots={},areas=[[-3816,320,146],[-3809,343,144],[-3473,250,149],[-1200,3404,172],
    [-1121,3146,149],[-2091,3592,149],[-1978,3479,149],[677,-128,149]]
 for(const [i,b] of D.buildings.entries()){
  if(retiredParts.has(i)||roadReviewHolds.has(i))continue
  if(!areas.some(([x,z,d])=>Math.hypot(b[2]-x,b[3]-z)<d))continue
  const values=[altitude(b[2],b[3])]
  for(let j=0;j<b[13]*2;j+=2)values.push(altitude(b[8][j],b[8][j+1]))
  lots[i]=values
 }
 const marks=[[35604018, "3ADB", 47.25, -3837.256, 279.421], [35604018, "3ADD", 33.86, -3802.691, 352.286], [35604018, "3AE0", 28.39, -3812.254, 407.912], [35604018, "3AEE", 21.32, -3541.237, 288.547], [35604018, "3B10", 12.18, -3443.291, 187.387], [35604018, "3B30", 14.4, -3474.219, 185.946], [35604018, "3B3E", 12.97, -3426.081, 268.373], [35604018, "3B3F", 13.17, -3421.311, 303.421], [35604020, "3B28", 16.39, 698.12, -126.669], [35604028, "3FF2", 12.35, -3858.465, 3697.464], [35604028, "4116", 10.24, -3482.107, 2447.083], [35604028, "4122", 12.93, -3521.217, 2402.744], [35604028, "412A", 14.79, -4045.182, 2370.788], [35604028, "4130", 11.02, -3813.821, 2340.899], [35604028, "4140", 8.13, -3816.591, 2259.604], [35604028, "420F", 20.2, -3379.202, 1642.603], [35604029, "5FA2", 26.77, -1111.257, 3136.428], [35604029, "604F", 22.27, -1203.527, 3418.607], [35604029, "6052", 22.5, -1157.813, 3083.582], [35604029, "605D", 17.27, -1233.65, 3436.561]]
 const markError={}
 for(const [sheet,handle,h,x,z]of marks)markError[sheet+'#'+handle]=altitude(x,z)-h
 console.log(JSON.stringify({changes,layout:hash(paintedRoads52.map(r=>[r.id,r.a,r.w])),
   protected:hash(frozen),lots,roads:rows,markError,structures:{decks:railDeck78.decks.length,
   cover,railHead,hash:hash(structure)}}))
}
