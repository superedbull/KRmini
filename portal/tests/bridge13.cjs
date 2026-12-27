// Exercise both views of the generated Iksan map without a browser or network.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv.slice(2).find(arg=>!arg.startsWith('--'))||__dirname+'/../dist/maps/iksan.js','utf8')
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

// Inject checks inside the generated IIFE so the public map needs no test API.
const checks=`
{
 const bridge=railDeck78.decks.find(d=>d.id===1816)
 const {rows,half,edge,length,firstOpen,lastOpen}=bridge
 // Preserve the two road joins, flat geometry, the vehicle path, and both
 // side-street junctions. The bounds here are for the visual model only.
 assert.equal(rows.length,44)
 assert.deepEqual([half,edge,firstOpen,lastOpen],[9.9,12,116,176])
 assert(abs(length-231.45518791918653)<1e-6)
 const west=rows[0],east=rows.at(-1)
 const link=id=>fineRoads.find(v=>v.id===id)
 assert.deepEqual(link(1816).a,[-3485.73,1607.43,-3367.1,1645.06])
 assert.deepEqual(link(1719).a.slice(-2),link(1816).a.slice(0,2))
 assert.deepEqual(link(2120).a.slice(-2),link(1816).a.slice(-2))
 for(const [id,p] of [[1719,west],[2120,east]]){
  const leg=alongRail(link(id).a)
  const [x,z]=railAt(leg,leg.len-(id===1719?44:63))
  assert(hypot(x-p.x,z-p.z)<.0001)
  assert(p.top-altitude(x,z)>=.0449&&p.top-altitude(x,z)<=(id===1719?.08:.0451))
 }
 assert.deepEqual(ST.routes[586][4],[-3240.07,1689.46,-3285.09,1673.56,-3297.25,1669.33,-3364.27,1646.04])
 assert(railDeck78.approachIds.has(586))
 if(engine.includes('shallow bump between'))for(let d=-edge;d<=edge;d+=.1){
  const [x,y,z]=west.pt(d)
  assert(y>altitude(x,z),'west curb below terrain')
 }
 for(const [x,z] of [[-3550.04,1587.85],[-3297.25,1669.33],[-3285.09,1673.56]])assert.equal(railDeckHeight78(x,z),null)
 let minClear=Infinity,railCap=Infinity,train=Infinity,grade=0,step=0,street=Infinity
 // Sample both track rails and edges of the ballast as well as the centre.
 const rails=[]
 for(const [id,fast,name,service,path] of RAIL.lines){
   const run=alongRail(path)
   let minGap=Infinity,sample=0,pt
   for(const seg of run.seg){
    if(min(seg.x,seg.x+seg.l*seg.dx)>-3310||max(seg.x,seg.x+seg.l*seg.dx)<-3520||
       min(seg.z,seg.z+seg.l*seg.dz)>1700||max(seg.z,seg.z+seg.l*seg.dz)<1570)continue
    const n=ceil(seg.l/.22)
    for(let j=0;j<=n;j++){
     const t=seg.l*j/n
     for(const d of [-1.94,-.752,0,.752,1.94]){
      const x=seg.x+seg.dx*t-seg.dz*d,z=seg.z+seg.dz*t+seg.dx*d
      const y=railDeckHeight78(x,z)
      if(y===null)continue
      const gap=y-railHeight(x,z)
      sample++
      if(gap<minGap){minGap=gap;pt=[x,z,d]}
     }
    }
   }
   if(sample){
    rails.push([id,sample,minGap,pt])
    railCap=min(railCap,minGap)
   }
 }
 // Use the tilted 20 m train body, extending even the pantograph top
 // across the complete envelope. The slab underside is 0.72 m below grade.
 let envelopes=0
 for(const line of RAIL.trains){
  const run=alongRail(line)
  for(const seg of run.seg){
   if(min(seg.x,seg.x+seg.l*seg.dx)>-3310||max(seg.x,seg.x+seg.l*seg.dx)<-3520||
      min(seg.z,seg.z+seg.l*seg.dz)>1720||max(seg.z,seg.z+seg.l*seg.dz)<1550)continue
   const n=ceil(seg.l/.22)
   for(let j=0;j<=n;j++){
    const [x,y,z,a,dy]=ktxPose(run,seg.s+seg.l*j/n)
    for(const d of [-1.51,0,1.51])for(const u of [-10,-5,0,5,10]){
     const X=x+cos(a)*u-sin(a)*d,Z=z+sin(a)*u+cos(a)*d,h=railDeckHeight78(X,Z)
     if(h===null)continue
     envelopes++
     train=min(train,h-.72-(y+dy*u+5.92))
    }
   }
  }
 }
 for(const [j,p]of rows.entries()){
  if(j>0){
   const r=rows[j-1]
   grade=max(grade,abs(p.top-r.top)/hypot(p.x-r.x,p.z-r.z))
  }
  for(const d of [-edge,-half,0,half,edge]){
   const [x,y,z]=p.pt(d),deck=railDeckHeight78(x,z)
   assert(deck!==null&&abs(deck-y)<.0001)
   if(p.s>=firstOpen&&p.s<=lastOpen)minClear=min(minClear,y-altitude(x,z))
   street=min(street,y-altitude(x,z))
  }
 }
 // A vehicle must pass continuously from the east street to the mesh.
 const path=routes[586]
 let poses=0
 for(const shift of [-7.1,-3.5,0,3.5,7.1]){
  let prev
  for(let s=0;s<path.len;s+=.2){
   const [x,z,a]=along(path,s,shift,true)
   const y=altitude(x,z)+overpassRise(x,z,586)
   if(prev)step=max(step,abs(y-prev))
   prev=y;poses++
  }
 }
 console.log(JSON.stringify({grade,minClear,railCap,train,street,rails:rails.length,envelopes,poses,step}))
 assert(rails.length===6&&envelopes>3000&&poses>3000,'incomplete crossing samples')
 assert(grade<.165&&minClear>7&&railCap>=8.16&&train>1.45,'Seonhwa-ro grade or rail clearance')
 assert(street>0&&step<.11,'Seonhwa-ro buried surface or vehicle step')
}
})()`
try{eval(engine.slice(0,end)+checks)}catch(e){console.error(e.stack.slice(0,500));process.exitCode=1}
