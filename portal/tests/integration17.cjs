#!/usr/bin/env node
'use strict'
// node tests/integration17.cjs [candidate.js] [--cpu]
// Verify all release 17 routes and both directions together. No external
// data services. Projection is in local metres.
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

const tables=['gyemun17','iksan17','east17','extra18'].map(name=>require('../detail/'+name+'.json'))
try{eval(source.slice(0,end)+'\n('+checkTraffic17.toString()+')()\n})();')}catch(e){console.error(e.stack.slice(0,1100));process.exitCode=1}
function checkTraffic17(){
 resize()
 buildCity14()
 const byId=new Map(paintedRoads52.map(r=>[r.id,r]))
 const seen=new Set(),seenPaths=new Set()
 let count=0,smallest=Infinity,worstMeeting=Infinity
 for(const t of tables){
  assert.deepEqual(Object.keys(t.routes),Object.keys(t.guides))
  for(const [key,p] of Object.entries(t.paths)){
   assert(!seenPaths.has(key),'duplicate R'+key)
   seenPaths.add(key)
   assert.deepEqual(D.roads[key][2],p.before)
   assert.deepEqual(byId.get(+key).a,p.after)
  }
  for(const [key,[coords,caps]]of Object.entries(t.guides)){
   assert(!seen.has(key),'duplicate V'+key)
   seen.add(key)
   const id=+key,r=routes[id],fleet=traffic.filter(t=>t.path.id===id)
   assert(fleet.length)
   assert.deepEqual(ST.routes[id],t.routes[id])
   assert.equal(r.a.length,caps.length)
   assert.equal(coords.length,2*caps.length+2)
   const c=t.routes[key][4]
   assert((coords.at(-2)-coords[0])*(c.at(-2)-c[0])+(coords.at(-1)-coords[1])*(c.at(-1)-c[1])>0,'reversed V'+key)
   // Equal-speed cars on the same loop meet at two repeatable
   // locations. Test both, including encounters beside the loop seam.
   for(const [j,u]of fleet.entries())for(const v of fleet.slice(j+1)){
    if(u.sign===v.sign)continue
    assert.equal(u.speed,v.speed)
    for(let n=0;n<2;n++){
     const center=((u.start+v.start+n*r.len)*.5)%r.len
     for(let k=-75;k<=75;k++){
      const d=.04*k
      if(center-abs(d)<0||center+abs(d)>r.len)continue
      const [x,z,a]=along(r,center+d,u.shift,true)
      const [y,w,b]=along(r,center-d,v.shift,true)
      // Separating axes for two 4.45 x 1.83 m footprints.
      const c=abs(cos(a-b)),s=abs(sin(a-b))
      const longitudinal=2.225*(1+c)+.915*s,transverse=.915*(1+c)+2.225*s
      function separation(t){
       return max(abs((x-y)*cos(t)+(z-w)*sin(t))-longitudinal,
                  abs((z-w)*cos(t)-(x-y)*sin(t))-transverse)
      }
      const gap=max(separation(a),separation(b))
      assert(gap>0,'opposing vehicles overlap V'+key+' at '+center)
      worstMeeting=min(worstMeeting,gap)
     }
    }
   }
   for(const [j,p]of r.a.entries()){
    assert(p.l>0)
    assert.deepEqual([p.x,p.z,p.bound],[coords[2*j],coords[2*j+1],caps[j]])
    assert(hypot(p.x+p.l*p.dx-coords[2*j+2],p.z+p.l*p.dz-coords[2*j+3])<.00001)
   }
   for(const v of fleet){
    assert(v.sign*v.shift>0&&v.speed>0&&!v.bus&&!v.walk)
    const q={...v}
    placeCar(q,true)
    const [x,z,a]=along(r,q.s,q.shift,true)
    assert(hypot(x-q.x,z-q.z)<.0001&&v.sign*cos(a-q.a)>.9999)
   }
   for(const shift of new Set(fleet.map(v=>v.shift))){
    let prior
    for(let j=0;j<=ceil(r.len*10);j++){
     const s=min(j*.1,r.len)
     const [x,z,a,held]=along(r,s,shift,true)
     assert(!held,'blocked V'+key)
     const [u,v]=along(r,s,0,true)
     assert(shift*((z-v)*cos(a)-(x-u)*sin(a))>=-1e-7,'wrong side V'+key)
     if(prior){
      const d=s-prior[0],dx=x-prior[1],dz=z-prior[2]
      if(d>1e-5){
       const travel=(dx*cos(a)+dz*sin(a))/d
       assert(travel>0&&hypot(dx,dz)<d*2,'backwards or jumping V'+key+' at '+s)
       smallest=min(smallest,travel)
      }
     }
     prior=[s,x,z]
     count++
    }
   }
  }
 }
 assert.equal(seen.size,18)
 assert.equal(seenPaths.size,27)
 console.log('PASS integrated road and lane directions',seenPaths.size,'roads',seen.size,'routes',count,'poses, minimum forward ratio',smallest.toFixed(3),'minimum meeting separation (m)',worstMeeting.toFixed(3))
}
