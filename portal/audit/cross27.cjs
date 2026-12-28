#!/usr/bin/env node
// node audit/cross27.cjs dist/maps/{iksan,sokcho}.js [--no-cross]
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
const sokcho=process.argv[2].includes('sokcho.js')
function verify(){
 resize();if(typeof buildCity14==='function')buildCity14();else city()
 prepareLines25()
 const skip=process.argv.includes("--no-cross")
 if(skip)crossing27=()=>1
 let hidden=0,n=0,stops=0,missing=0,brakes=0
 for(let j=0;j<1600;j++){
  simTime=j*.2;beginTraffic26()
  for(const t of busesNow26){n++;if(t.yield26)hidden++;if(t.stopped)stops++;if(t.rate26<1)brakes++;if(!Number.isFinite(t.x+t.y+t.z))missing++}
 }
 assert.equal(missing,0);console.log({skip,hidden,n,stops,missing,brakes})
}
eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')
