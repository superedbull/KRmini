// node tests/crossings23.cjs [dist/maps/iksan.js] [1|1.5|2]
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../dist/maps/iksan.js'),'utf8')
const end=engine.lastIndexOf('})();')
assert(end>0)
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
    getContext:k=>k==='2d'?ctx:k==='webgl2'?{}:null,
    remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const location={hash:'',search:process.argv[3]?'?relief='+process.argv[3]:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}

const checks=String.raw`
{
 const path23=fineRoads.find(b=>b.id===3373)
 assert.equal(path23.a,crestWalk23)
 assert(marshWalks.has(path23.a)&&path23.trail)
 const ascent=alongRail(path23.a.slice(2,-4))
 assert(abs(ascent.len-469.644)<.02&&crestRing23.length===502)
 const samples=[]
 let grade23=0,cross23=0
 for(let k=0;k<=ascent.len*4;k++){
  const [x,z,dx,dz]=railAt(ascent,k*.25)
  assert(!submerged(x,z),'R3373 in water')
  assert(k===0||withinRing(crestRing23,x,z),'R3373 outside mapped edges at '+k)
  samples.push(altitude(x,z))
  if(k>=20)grade23=max(grade23,abs(samples[k]-samples[k-20])/5)
  cross23=max(cross23,abs(altitude(x-.93*dz,z+.93*dx)-altitude(x+.93*dz,z-.93*dx))/1.86)
 }
 assert(grade23<.123*reliefFactor22&&cross23<.051*reliefFactor22,'R3373 tread grade')
 console.log('R3373',ascent.len,grade23,cross23,min(...samples),max(...samples))
 const clear={},counts={},grade={}
 function save(k,g,x,z,...info){
  if(!clear[k]||g<clear[k][0])clear[k]=[g,x,z,...info].map(v=>Number(v.toFixed(3)))
  counts[k]=(counts[k]||0)+1
 }
 const low=[],high=[]
 for(const [id,fast,name,service,a] of RAIL.lines){
  for(const p of alongRail(a).seg){
   for(let i=0;i<=p.l;i+=.4){
    const x=p.x+i*p.dx,z=p.z+i*p.dz
    if(z>3150&&z<4200&&x> -4120&&x< -3650){
     const h=railHeight(x,z,id)
     if(honamLower23.has(id)){
      low.push([x,z,h,id])
      for(const f of [-1.94,0,1.94]){
       const X=x-p.dz*f,Z=z+p.dx*f,y=railDeckHeight78(X,Z)
       if(y!==null)save('mokcheon',y-railHeight(X,Z,id),X,Z,id)
      }
     }
     else if([238261154,559758530,867905274].includes(id)){
      high.push([x,z,h,id])
      const y=railDeckHeight78(x,z)
      if(y!==null)save('upper '+id,h-y,x,z,id)
     }
    }
   }
  }
 }
 for(const [x,z,h,id] of low)for(const [a,b,c,k] of high){
  if(abs(z-b)<3.9&&hypot(x-a,z-b)<3.9)save('rail '+k,c-h,x,z,id)
 }
 for(let id of [2845,1813,1965,1967,2112]){
  let d=railDeck78.decks.find(b=>b.id===id),D=d.rows
  let peak=0
  for(let i=1;i<D.length;i++){
   const g=abs((D[i].top-D[i-1].top)/(D[i].s-D[i-1].s))
   peak=max(peak,g)
  }
  grade[id]=peak
 }
 const road=fineRoads.find(r=>r.id===2896)
 const a=alongRail(road.a)
 for(let s=0;s<a.len;s+=.25){
   const [x,z,dx,dz]=railAt(a,s)
   if(x> -5560)continue
   for(let r=-6.6;r<=6.6;r+=.4){
    const X=x-dz*r,Z=z+dx*r,H=railDeckHeight78(X,Z)
    if(H!=null)save(X< -5620?'muwang':'side',H-altitude(X,Z),X,Z)
   }
 }
 const points=[[422,-5623.706,2604.253],[432,-5604.847,2609.62],[705,-5185.925,1702.387],[1630,-4064.513,3834.184],[1725,-3973.964,3756.186],[1781,-3916.983,-148.953],[2342,-3343.97,426.019]]

 // Compare the upper and lower surfaces at each mapped crossing. These
 // are differences in model reference height, not physical clearances.
 const limits={mokcheon:9.9,'rail 238261154':7.1,'rail 559758530':11,'rail 867905274':11,
  'upper 559758530':8.2,'upper 867905274':7.8,muwang:5.75,side:5.9}
 for(const [key,h] of Object.entries(limits)){
  assert(counts[key]>0&&clear[key][0]>=h,'deck separation '+key)
 }
 for(const id of [2845,1965])assert(grade[id]<.108*reliefFactor22,'ramp grade '+id)
 const expected={422:16.2,432:15.3,705:18.1,1630:15.65,1725:18.81,1781:17.05,2342:23.94}
 const decks=points.map(([id,x,z])=>[id,railDeckHeight78(x,z)])
 for(const [id,h] of decks){
  assert(Number.isFinite(h))
  if(reliefFactor22===1)assert(abs(h-expected[id])<1.27,'deck '+id)
  if([432,1630,1725].includes(id))assert(abs(h-(6.77+(expected[id]-6.77)*reliefFactor22))<.006,'surveyed road '+id)
 }
 const rail=[]
 for(const [index,x,z,key,H] of [[2124,-3559.978,-1411.331,407012652,19.49],
  [3194,-2163.828,4947.023,457642349,11.86],[1820,-3872.385,3329.71,238261154,17.29]]){
  const path=alongRail(RAIL.lines.find(q=>q[0]===key)[4])
  let d=Infinity,y
  for(const p of path.seg){
   const s=clamp((x-p.x)*p.dx+(z-p.z)*p.dz,0,p.l)
   const a=p.x+s*p.dx,b=p.z+s*p.dz,r=hypot(a-x,b-z)
   if(r<d){d=r;y=railHeight(a,b,key)}
  }
  rail.push([index,d,y])
  if(reliefFactor22===1)assert(abs(y-H)<(index===3194 ? .81 : .10),'line '+index+' '+d+' '+y)
 }
 console.log(JSON.stringify({clear,counts,grade,decks,rail,reliefFactor22}))
}
`
try{eval(engine.slice(0,end)+checks+'\n})();')}catch(e){console.error(e.stack.slice(0,640));process.exitCode=1}
