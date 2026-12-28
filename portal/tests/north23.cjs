#!/usr/bin/env node
'use strict'
// node tests/north23.cjs [candidate.js] [--cpu]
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

// Sample both sides of each road and its centre at no more than 20 cm.
// Capture the comparison from the same fitted mesh just before the patch.
const points23=[[-3554.528464,1011.889840],[612.785028,1290.048293]]
const ids23=[1047,1051,1065,1458,2257]
let old23,new23
function sample23(height,roads){
 const sample=points23.map(q=>height(...q))
 for(const id of ids23){
  const a=roads[id][2],half=({1047:5.4,1051:2.84,1065:5.4,1458:2.6,2257:2.84})[id]
  let count=0
  for(let i=2;i<a.length;i+=2){
   const x=a[i-2],z=a[i-1],u=a[i]-x,v=a[i+1]-z,d=Math.hypot(u,v)
   if(d<1e-5)continue
   const n=Math.ceil(d/.2)
   for(let j=0;j<=n;j++){
    const q=x+u*j/n,r=z+v*j/n
    if(!points23.some(([X,Z])=>Math.hypot(q-X,r-Z)<85))continue
    for(const delta of [-half,0,half])sample.push(height(q-v/d*delta,r+u/d*delta))
    count++
   }
  }
  assert(count>0,'R'+id+' profile no longer close to controls')
 }
 return sample
}
const instrumented=source.slice(0,end)
 .replace(' // North23 start.', ' old23=sample23(height,D.roads)\n // North23 start.')
 .replace(' // North23 end.', ' new23=sample23(height,D.roads)\n // North23 end.')
assert(end>0&&instrumented.includes('new23=sample23(height,D.roads)'))
try{
 eval(instrumented+'\n})();')
 const diff=Math.max(...new23.slice(2).map((h,i)=>Math.abs(h-old23[i+2])))
 assert(diff<.00001,'road elevation changed '+diff)
 assert(Math.abs(old23[0]-28.702)<.001&&Math.abs(old23[1]-34.265)<.001)
 assert(Math.abs(new23[0]-31.392)<.001&&Math.abs(new23[1]-35.263)<.001)
 console.log('PASS #3A43, #39DF, road points',new23.length-2,'max delta',diff)
}catch(e){console.error(e.stack.slice(0,900));process.exitCode=1}
