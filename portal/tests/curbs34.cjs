#!/usr/bin/env node
// node tests/curbs34.cjs dist/maps/iksan.js [--write]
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
 resize();buildCity14();indexEstates();buildStreetMap();filter()
 const rows=[],taken=new Map(),fixtures=new Map()
 const add=(m,x,z,r)=>{
  const key=floor(x/6)*4096+floor(z/6)
  if(!m.has(key))m.set(key,[])
  m.get(key).push([x,z,r*r])
 }
 function busy(m,x,z){
  const h=floor(x/6)*4096+floor(z/6)
  for(const k of [h-4096,h,h+4096])for(let j=k-1;j<=k+1;j++)
   for(const [u,v,r] of m.get(j)||[])if((u-x)**2+(v-z)**2<r)return true
  return false
 }
 for(const [x,z] of TREES)add(fixtures,x,z,1.05)
 for(const [x,,z] of facadeTrees)add(fixtures,x,z,.86)
 for(const [x,z] of F.parking)add(fixtures,x,z,3.1)
 for(const p of stopIndex29.values())add(fixtures,p.x,p.z,5.8)
 for(const p of outings){
  for(let t=0;t<24;t+=.8){const {x,z}=outing34(p,t);add(fixtures,x,z,1.34)}
  if(p.index%7===0){const [x,z]=p.at(p.p.w*.28,.88);add(fixtures,x,z,.9)}
 }
 function good(x,z){
  return laneDistance34(x,z)>.92&&!hitsLot(x,z,.79)&&!busy(fixtures,x,z)&&!busy(taken,x,z)&&
    !submerged(x,z)&&!onRamp(x,z)&&inIksan(x,z)&&abs(walkHeight(x,z,altitude(x,z))-altitude(x,z))<.11
 }
 const segment=(r,x,z,u,v,side,priority)=>{
  const len=hypot(u-x,v-z),n=ceil(len*2),dx=(u-x)/n,dz=(v-z)/n
  if(len<5.4||!good(x,z)||!good(u,v))return false
  let y=altitude(x,z)
  for(let i=1;i<=n;i++){
   const a=x+i*dx,b=z+i*dz,h=altitude(a,b)
   if(!good(a,b)||abs(y-h)>.115)return false
   y=h
  }
  for(let i=0;i<=n;i++)add(taken,x+i*dx,z+i*dz,1.1)
  rows.push([r.id,x,z,u,v,side,priority])
  return true
 }
 for(const r of routes){
  if(r.walk||r.w<10.9||r.len<245||r.one||!r.name||r.name.includes('지하'))continue
  const mw=r===mainRoad,rounder=v=>round(v*100)/100
  for(const side of [-1,1]){
   const point=(s,w)=>{
    const [x,z,a]=along(r,s),d=(r.w*.5+w)*side
    return [rounder(x-sin(a)*d),rounder(z+cos(a)*d)]
   }
   for(let s=4;s<r.len-10;){
    const seed=round(r.id*103173+side*23081+s*5)
    const [x,z]=point(s,2)
    const active=mw||gridAround(outings,x,z,46,46).some(o=>(o.p.x-x)**2+(o.p.z-z)**2<46**2)
    if(!active&&hashUnit(seed)>.25){s+=10;continue}
    let ok=false
    for(const n of [mw?14:18,10,6]){
     if(s+n>r.len-3)continue
     for(const off of [2.13,1.39,2.77]){
      const [x,z]=point(s,off),[u,v]=point(s+n,off)
      if(abs(hypot(x-u,z-v)-n)>.56||!segment(r,x,z,u,v,side,mw?2:active?1:0))continue
      ok=true;s+=n+(mw?2.5:active?6:13);break
     }
     if(ok)break
    }
    if(!ok)s+=1.5
   }
  }
 }
 const path=__dirname+'/../detail/curbs34.json'
 if(process.argv.includes('--write'))fs.writeFileSync(path,JSON.stringify(rows)+'\n')
 else assert.deepEqual(JSON.parse(fs.readFileSync(path)),rows)
 console.log('paths',rows.length,'corridors',new Set(rows.map(r=>r[0])).size,'by priority',[0,1,2].map(n=>rows.filter(r=>r[6]===n).length))
 console.log('launch',rows.flatMap((r,i)=>r[0]===1&&r[1]>150&&r[1]<270?[[i,...r]]:[]))
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,950));process.exitCode=1}
