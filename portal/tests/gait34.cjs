#!/usr/bin/env node
// node tests/gait34.cjs dist/maps/iksan.js [--cpu]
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
function verify(){
 const statuses={}
 for(const k of ['casual','suit','jacket','dress','kid','senior','run','team','shop','coffee']){
  const jog=k==='run'||k==='team'
  let count=0,wrong=0,minSep=1
  for(const id of [1,2,31])for(const blend of [0,.42,.8]){
   const size=height33(id,k),stride=stride33(k,jog)
   for(let j=0;j<480;j++){
    const d=(j/480-id*.374)*stride*size
    const pose=pose33(d,j/480,size,k,id,jog,blend)
    const [L,R]=pose.legs.map(l=>l.foot[0]),[l,r]=pose.arms.map(a=>a.hand[0])
    if(abs(R-L)<.001)continue
    // A held cup or bag is constrained. Measure the free arm about
    // its own resting position instead of the loaded hand.
    count++
    if(k==='coffee'||k==='shop'){
     const rest=pose33(d,j/480,size,k,id,jog,1)
     const advance=r-rest.arms[1].hand[0]
     if(abs(R-L)>.16&&advance*(R-L)>=0)wrong++
    }else if((R-L)*(r-l)>=0)wrong++
    if(abs(R-L)>.2&&k!=='coffee'&&k!=='shop')minSep=min(minSep,abs(l-r))
    if(typeof lead34==='function')assert.equal(Math.sign(lead34(L,R,stride)),Math.sign(R-L))
    assert((pose.arms[1].shoulder[0]-pose.arms[0].shoulder[0])*(R-L)<0||process.argv.includes('--baseline'))
   }
  }
  statuses[k]=[count,wrong,minSep.toFixed(4)]
 }
 console.log(statuses)
 if(process.argv.includes('--baseline'))return
 for(const [k,[count,wrong]] of Object.entries(statuses))assert.equal(wrong,0,k)
 if(gl){
  resize();eye=null;scale=2
  for(const run of [true,false])for(let j=0;j<120;j++){
   const d=j/120,kind=run?'run':'casual',stride=stride33(kind,run)
   movingPeople.length=0
   person(0,0,0,d*stride,cream,1,run,0,kind,0,0,j/120)
   const pose=pose33(d*stride,j/120,1,kind,0,run,0)
   assert(abs(pose.cycle-movingPeople[5])<1e-8,[j,dpr,pose.cycle,movingPeople[5]].join(","))
   const leg=.83*sin((run?.62:.38)*movingPeople[5])
   const arm=.54*sin(-(run?.75:.45)*movingPeople[5])
   assert(leg*arm<=0)
  }
 }
 for(const k of ['casual','senior','coffee','shop','phone','suit']){
  const o={index:72,phase:0,p:{txt:'',w:4.05,index:1,x:0,z:0},at:(x,z)=>[x,z],angle:0}
  o.trip34=trip34(o)
  const pace=streetPace34(72,0,k),{length,r}=o.trip34
  Object.assign(o.trip34,{pace,T:length/pace+r,period:length/pace+r+3.3,kind:k})
  const {T}=o.trip34
  for(let t=r;t<T-r-.05;t+=.05){
   const p=outing34(o,t),q=outing34(o,t+.05)
   assert(abs(q.x-p.x-.05*pace)<.00001)
   assert(abs(q.x-p.x-(q.distance-p.distance))<1e-6)
  }
 }
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,950));process.exitCode=1}
