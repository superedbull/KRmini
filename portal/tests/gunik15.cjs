// Run with node tests/gunik15.cjs after assembling Iksan.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(__dirname+'/../dist/maps/iksan.js','utf8')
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
const checks = String.raw`
{
  resize()
  city()

  const surface=id=>paintedRoads52.find(r=>r.id===id)
  const roads=[2902,3180,2747,2974].map(surface)
  const gap=(x,z,road)=>{
    let best=Infinity
    for(let i=2;i<road.a.length;i+=2){
      const u=road.a[i-2],v=road.a[i-1],dx=road.a[i]-u,dz=road.a[i+1]-v
      const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1)
      best=min(best,hypot(x-u-t*dx,z-v-t*dz))
    }
    return best
  }
  for(const r of roads){
    const plan=alignment8.paths[r.id]
    assert.deepEqual(r.a,paveLane29({id:r.id,a:plan.after}).a)
    assert.equal(r.w,plan.w??plan.oldWidth)
    for(let i=2;i<r.a.length;i+=2)assert(hypot(r.a[i]-r.a[i-2],r.a[i+1]-r.a[i-1])>.01)
  }
  assert.equal(surface(2747).n,4)
  for(const [id,start,end] of [[2902,2747,2974],[3180,2721,2747],[2747,2980,2721]]){
    const {a}=surface(id)
    assert(gap(a[0],a[1],surface(start))<.001)
    assert(gap(a.at(-2),a.at(-1),surface(end))<.001)
  }
  for(const id of [31294,31303,31306,31309,31339,31579,31746,31747]){
    assert(!roadReviewHolds.has(id),'unexpected hold B'+id)
  }
  const shopLot=D.buildings[31303],face=shopLot[8].slice(16,20)
  const frontage=[(face[0]+face[2])/2,(face[1]+face[3])/2]
  for(const id of [8607,8696]){
    const shop=S[id]
    assert.equal(D.links[id],31303)
    assert.equal(shop[5],'군익로15길 29')
    assert(hypot((shop[9]-D.lon)*D.dx-frontage[0],(D.lat-shop[10])*D.dy-frontage[1])<.01,'frontage alignment')
  }
  assert(gunik12,'R2747 local paint disabled')
  assert.deepEqual(panels.filter(p=>p.index===31303).map(p=>p.idStore).sort(),[8607,8696])
  const {base,ink,walks,symbols,median}=gunik12
  assert.deepEqual([base.length,median.length,walks.length,symbols.length],[1,5,10,4])
  const red=base[0][0]
  let extent=0
  for(let i=2;i<red.length;i+=2)extent+=hypot(red[i]-red[i-2],red[i+1]-red[i-1])
  assert(abs(extent-176.3)<.01)
  for(const [i,[a,w]] of symbols.entries()){
    if(i%2===0)assert(w>0&&a[0]<a[4]&&a[4]<ink[0][0][0],'eastbound diamond after stop bar')
    else assert(w===0&&a[0]<a[6],'westbound arrow reversed')
  }
  const posts=median.flat()
  for(const run of median)for(let i=0;i<run.length;i++){
    const [x,z]=run[i]
    assert(gap(x,z,surface(2747))<.001)
    if(!i)continue
    const [u,v]=run[i-1]
    assert(hypot(x-u,z-v)<=2.61)
    for(let k=0;k<=20;k++)for(const r of roads){
      if(r.id!==2747)assert(gap(u+(x-u)*k/20,v+(z-v)*k/20,r)>r.w/2+.1,'rail blocks side road')
    }
  }
  assert.equal(ink.filter(([a,w])=>w===.62).length,4)
  for(const layer of [base,ink,walks,symbols])for(const [i,[a,w]] of layer.entries()){
    assert(a.every(Number.isFinite)&&(w>0||layer===symbols))
    for(let j=2;j<a.length;j+=2){
      const x=a[j-2],z=a[j-1],dx=a[j]-x,dz=a[j+1]-z,N=ceil(4*hypot(dx,dz))
      for(let n=0;n<=N;n++){
        const u=x+dx*n/N,v=z+dz*n/N
        if(layer===walks){
          const r=surface(i<4?3180:2902)
          assert(gap(u,v,r)+w/2<=r.w/2+.01,'crosswalk off branch')
          assert(gap(u,v,surface(2747))>6.6,'crosswalk on main road')
        }else assert(gap(u,v,surface(2747))+w/2<=6.61,'paint beyond road edge')
      }
    }
  }
  for(const density of [.25,1,3.5]){
    let depth=0,lines=0
    const g={save(){depth++},restore(){depth--},setLineDash(){}}
    paintGunik12(g,()=>{lines++},density)
    assert.equal(depth,0)
    assert.equal(lines,base.length+ink.length+walks.length+symbols.length)
  }
  // Inspect both directions even when the simulation spawns only one car.
  for(const [id,rid] of [[818,2902],[766,2747],[826,2974]]){
    const route=routes[id],road=surface(rid)
    assert(traffic.some(t=>t.path===route))
    for(const side of [-1.35,1.35]){
      let prev=null
      for(let i=0;i<=ceil(route.len*10);i++){
        const s=min(i/10,route.len),[x,z,a,stop]=along(route,s,side,true)
        const [cx,cz]=along(route,s)
        assert(!stop&&!vehicleClips(x,z,a,false,false),'V'+id+' blocked at '+s)
        assert(gap(cx,cz,road)<.001,'V'+id+' off axis at '+s)
        if(prev&&id!==826)assert(hypot(x-prev[0],z-prev[1])<.16,'V'+id+' jumped at '+s)
        prev=[x,z]
        for(const u of [-2.225,2.225])for(const v of [-.915,.915]){
          const d=gap(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),road)
          assert(d<road.w/2,'V'+id+' over edge at '+s)
          if(id===766)assert(d>.31,'V766 touched the center island')
        }
      }
    }
  }
  // Include roofed shop displays, lamps, parked cars and generated trees.
  // Overhead signal heads at the western intersection clear the roadway.
  function check(x,z,radius=0){
    if(x< -4700||x> -4200||z<1390||z>1780)return
    for(const r of roads)assert(gap(x,z,r)>r.w/2+radius,'fixture on R'+r.id+' at '+[x,z])
  }
  for(const [x,z,r] of TREES)check(x,z,r*2)
  for(const row of [...F.bays,...F.parking])check(row[0],row[1],3.1)
  const caps=new Set(),lower=new Set(),upper=new Set()
  for(let i=cityTiers.bldEnd;i<ptr;i+=9){
    const x=buf[i],y=buf[i+1],z=buf[i+2]
    if(x< -4700||x> -4200||z<1390||z>1780)continue
    const h=y-altitude(x,z)
    if(h>=5)continue
    const post=posts.findIndex(([u,v])=>hypot(x-u,z-v)<.09)
    if(post<0){check(x,z);continue}
    assert(h>-.08&&h<.9&&gap(x,z,surface(2747))<.1,'divider exceeded clearance')
    if(h>.8)caps.add(post)
    if(h>.24&&h<.42)lower.add(post)
    if(h>.55&&h<.69)upper.add(post)
  }
  for(const row of [caps,lower,upper])assert.equal(row.size,posts.length)
  console.log('Iksan Gunik-ro 15-gil roads, vehicles and street furniture passed',gl?'WebGL':'CPU')
}
`
try{eval(engine.slice(0,end)+checks+'\n})();')}catch(err){
  console.error(err.stack.slice(0,800))
  process.exitCode=1
}
