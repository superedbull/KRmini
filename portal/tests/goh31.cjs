#!/usr/bin/env node
// node tests/goh31.cjs dist/maps/iksan.js [--cpu]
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
    get childElementCount(){return this.children.length},dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},
    classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&!cpu?{}:null,
    remove:noop,after:noop,children:[],append(n){this.children.push(n)},blur:noop,replaceChildren(){this.children=[]},showModal(){this.open=true},close(){this.open=false},
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const history={replaceState(o,s,v){location.hash=v.startsWith("#")?v:""}},location={hash:'',search:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
const paint31=[]
const anchor='function street(a,w,profile,extra,col){'
assert.equal(engine.split(anchor).length,2)
const observed=engine.slice(0,end).replace(anchor,anchor+
 "\n if(profile&&extra===0&&col==='#626c72'&&a===gohAxis82.lines[1889])paint31.push(profile.slice())")
function verify(){
 const road=paintedRoads52.find(r=>r.id===1889),p=road.profile
 assert(gohAxis82&&p&&p.length>=36)
 assert.equal(road.goh82,true)
 let lo=Infinity,hi=0,bad=0,trafficCount=0
 // Determine signed offset and actual spare paved width by interpolating
 // the widths in streetPasses81(), not by assuming r.w is uniform.
 function offset(x,z){
  let j=0
  while(j<p.length-6&&z<p[j+4])j+=3
  const dx=p[j+3]-p[j],dz=p[j+4]-p[j+1],t=(z-p[j+1])/dz
  const d=(x-mix(p[j],p[j+3],t))/hypot(1,dx/dz)
  return [d,mix(p[j+2],p[j+5],t)*.5-abs(d)]
 }
 for(let z=1918;z<=2289;z++){
  let j=0
  while(j<p.length-6&&z<p[j+4])j+=3
  const t=(z-p[j+1])/(p[j+4]-p[j+1]),w=mix(p[j+2],p[j+5],t)
  lo=min(w,lo);hi=max(w,hi)
 }
 assert(lo>12&&hi<=13.61)
 for(const id of ['ISB308000206','ISB308001110']){
  const q=stopIndex29.get(id),[d,left]=offset(q.x,q.z)
  console.log('pole',id,d,-left)
  assert(left<-.46)
 }
 const traffic481=routes.find(q=>q.id===481)
 let worst=0
 for(let k=0;k<traffic481.len;k+=.5)for(const d of [-1,1]){
  const [x,z]=along(traffic481,k,d*1.35,true)
  if(z<1918||z>2289)continue
  const [side,left]=offset(x,z)
  if(side*d<1.05||left<1)bad++
  worst=max(worst,abs(side*d-1.35))
  trafficCount++
 }
 console.log({trafficCount,worst,bad,lo,hi})
 assert(trafficCount>1400)
 assert.equal(bad,0)
 resize();buildCity14();prepareLines25()
 // Observe actual color pass at a stop and in a district view.
 for(const [x,z,size,overview,density]of [[-3872,2023,110,false,4],[-3908,2102,520,true,.84]]){
  paint31.length=0
  const run=streetPasses81(ctx,x,z,size,overview,density)
  while(!run.next().done){}
  assert.equal(paint31.length,1)
  assert.deepEqual(paint31[0],p)
 }
 let wall=0,wallSpot=null
 for(let z=1918;z<=2289;z+=.25){
  let j=0
  while(j<p.length-6&&z<p[j+4])j+=3
  const f=(z-p[j+1])/(p[j+4]-p[j+1]),h=mix(p[j+2],p[j+5],f)/2
  const x=mix(p[j],p[j+3],f),k=hypot(1,(p[j+3]-p[j])/(p[j+4]-p[j+1]))
  for(let direction of [-1,1]){
   const X=x+direction*h*k
   if(hitsLot(X,z,.025)){wall++;wallSpot=[X,z]}
  }
 }
 console.log({wall,wallSpot})
 assert.equal(wall,0)
 const old=gohAxis82.lines[1889]
 let oldOff=0,oldCount=0

 let samples=0,off=0,overlap=0,low=99,spot=null,inside=0
 for(const r of [...byNumber25.values()].flat())if(r.song31?.north){
  const {start,end}=r.song31
  for(let s=start;s<=end;s+=.5){
   const [x,z,id]=linePoint25(r,s)
   if(id!==1889||z<1918||z>2276)continue
   const a=linePoint25(r,s-4.7),b=linePoint25(r,s+4.7),angle=Math.atan2(b[1]-a[1],b[0]-a[0])
   const c=cos(angle),v=sin(angle)
   for(const u of [-5.16,0,5.16])for(const k of [-1.25,1.25]){
    const X=x+c*u-v*k,Z=z+v*u+c*k
    const [side,left]=offset(X,Z)
    samples++
    if(Z>=1958.41){
     let j=0;while(j<8&&Z<old[j+3])j+=2
     const m=(old[j+2]-old[j])/(old[j+3]-old[j+1])
     const d=(X-old[j]-(Z-old[j+1])*m)/hypot(1,m)
     oldCount++
     if(abs(d)>5.68/2)oldOff++
    }
    if(left<low){low=left;spot={X,Z,no:r.no,side}}
    if(left<0)off++
    if(hitsLot(X,Z,.025))overlap++
    if(side*(r.song31.east?1:-1)<0)inside++
   }
  }
 }
 console.log({samples,off,overlap,inside,low,spot,oldCount,oldOff})
 if(typeof songGeometry31==='function'){assert(samples>16000&&oldOff>0);assert.equal(off+overlap+inside,0)}
}
try{eval(observed+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
