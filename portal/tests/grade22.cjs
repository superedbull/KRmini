#!/usr/bin/env node
'use strict'
// node tests/grade22.cjs [candidate.js] [--cpu]
const fs=require('node:fs'),assert=require('node:assert/strict')
const file=process.argv.slice(2).find(s=>!s.startsWith('--'))||require('node:path').join(__dirname,'../dist/maps/iksan.js')
const source=fs.readFileSync(file,'utf8'),end=source.lastIndexOf('})();')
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

// Run both measurements through the same production height interpolator.
// Only revert nodes changed by this adjustment, after all other fits.
let restore22,undoEntry22
function watch22(before,after,entry=false){
 const changed=[]
 for(let k=0;k<after.length;k++)if(after[k]!==before[k]){
  changed.push(k)
  assert(Math.abs(after[k]-before[k])<=.841)
 }
 assert(changed.length>0&&changed.length<900)
 const undo=()=>{for(const k of changed)after[k]=before[k]}
 if(entry){assert.equal(changed.length,3);undoEntry22=undo}
 else restore22=undo
}
const engine=source.slice(0,end)
 .replace(' // Grade22 start.', ' const old22=Y.slice()\n // Grade22 start.')
 .replace(' // Grade22 end.', ' watch22(old22,Y)\n // Grade22 end.')
 .replace(' // Entry22 start.', ' const priorEntry22=Y.slice()\n // Entry22 start.')
 .replace(' // Entry22 end.', ' watch22(priorEntry22,Y,true)\n // Entry22 end.')
assert(end>0&&engine.includes('watch22(old22,Y)'))
try{eval(engine+'\n('+check22.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,900));process.exitCode=1}

function check22(){
 const ties=[
  [-2054.985,3618.530,20],[-2003.196,3656.464,25],
  [-1927.609,3331.048,10],[-1917.717,3395.153,15],[-1909.866,3450.313,20],
  [-1363.64,3062.69,25.58],[-1305.44,3100.09,29.54],[-1258.71,3135.80,32.81],
  [-1370.11,3057.891,25],[-1297.532,3105.784,30]
 ]
 const ids=[1493,1626,1903,1566,1603,2073,2076,1614,1743,1625,1583]
 function sample(){
  const roads=ids.map(id=>{
   const r=fineRoads.find(r=>r.id===id),p=alongRail(r.a),y=[]
   let grade=0,cross=0
   for(let i=0;i<=Math.floor(4*p.len);i++){
    const [x,z,u,v]=railAt(p,i*.25),d=r.w/2
    y.push(altitude(x,z))
    if(i>=20)grade=Math.max(grade,Math.abs(y[i]-y[i-20])/5)
    cross=Math.max(cross,Math.abs(altitude(x-v*d,z+u*d)-altitude(x+v*d,z-u*d))/r.w)
   }
   return {grade,cross,y}
  })
  const lots=[]
  for(const b of D.buildings){
   if(!ties.some(([x,z])=>Math.hypot(b[2]-x,b[3]-z)<160))continue
   lots.push(altitude(b[2],b[3]))
   for(let j=0;j<2*b[13];j+=2)lots.push(altitude(b[8][j],b[8][j+1]))
  }
  return {roads,lots,h:ties.map(([x,z])=>altitude(x,z))}
 }
 if(source.includes('const entry22=')){
  ids.push(2340,2339,2338)
  ties.push([-2026.127,3536.042,20])
  const a=sample()
  undoEntry22()
  const b=sample()
  const r=a.roads.at(-3),s=b.roads.at(-3)
  assert(r.grade<.133&&r.grade<s.grade&&r.cross<=s.cross)
  assert.equal(r.y[0],s.y[0])
  assert.equal(r.y.at(-1),s.y.at(-1))
  assert.deepEqual(a.roads.slice(-2),b.roads.slice(-2))
  assert.deepEqual(a.lots,b.lots)
  assert(b.h.at(-1)<a.h.at(-1)&&a.h.at(-1)<20)
  console.log('R2340 grade',s.grade,r.grade,'contour',b.h.at(-1),a.h.at(-1))
  ids.splice(-3)
  ties.pop()
 }
 const after=sample()
 restore22()
 const before=sample(),a=before.h,b=after.h
 for(const [j,[,,h]] of ties.entries())assert(Math.abs(b[j]-h)<Math.abs(a[j]-h),'tie '+j)
 assert(b[1]-b[0]>4.8&&b[1]-b[0]<5)
 assert(b[4]-b[2]>9.3&&b[4]-b[2]<10)
 assert(b[6]>28.7&&b[6]<29.54)
 for(const [i,id] of ids.entries()){
  const p=before.roads[i],q=after.roads[i]
  if(i>=3)assert.deepEqual(p,q,'control R'+id)
  else{
   assert(q.grade<.11&&q.cross<.05,'grade or crossfall R'+id)
   console.log(id,'5m max',p.grade,q.grade)
  }
 }
 const max=Math.max(...before.lots.map((h,i)=>Math.abs(after.lots[i]-h)))
 assert(max>0&&max<.51,'footprint ground shift')
 console.log('PASS 35604029 ties',a.map(x=>x.toFixed(3)),b.map(x=>x.toFixed(3)),'max footprint delta',max)
}
