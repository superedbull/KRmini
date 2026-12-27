// Run with node tests/jungang.cjs. Options --cpu and --original.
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
const original=process.argv.includes('--original')
const location={hash:'',search:original?'?jungang13=0':''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}

// Inject checks inside the generated IIFE so the public map needs no test API.
const checks = String.raw`
{
  resize()
  city()



  const road=id=>paintedRoads52.find(r=>r.id===id)
  const r=road(2241)
  assert.equal(jungang13,!original)
  assert.equal(r.w,3.3)
  assert.deepEqual(D.roads[2241][2],[-3400.1,2365.55,-3430.59,2459.62])
  assert.deepEqual(road(1480).a,D.roads[1480][2])
  assert(gunikEntry79&&routes[242].gunikEast79&&routes[552].gunikEast79)
  for(const i of [12578,12582,12588,12602,12603]){
    assert(!roadReviewHolds.has(i)&&registry.some(row=>row.b===i),'missing B'+i)
  }
  assert.deepEqual(panels.filter(p=>p.index===12582).map(p=>p.fl).sort(),[1,2])
  const apron=[]
  gunikEntryPaint79(ctx,box=>box.x===-3510,(a,w,c,f)=>apron.push({a,w,c,f}),4)
  const mouth=apron.find(t=>t.f&&t.c==='#969991').a
  assert(abs(mouth[4]-mouth[2]-3.3)<.01)
  if(original)assert.deepEqual(mouth,[-63.48,7.5,-63.25,12.6,-59.95,12.6,-60.18,7.5])
  else{
    const edges=apron.filter(t=>!t.f&&t.c==='#faf8ed').map(t=>t.a)
    const first=edges.find(a=>a[0]===-85&&a[1]===8.44)
    const last=edges.find(a=>a.at(-2)===-15.4&&a.at(-1)===11.29)
    assert(first.at(-2)<mouth[2]&&last[0]>mouth[4],'white edge blocks driveway')
    assert(last[0]-first.at(-2)<4.2)
  }
  const gap=(x,z,road)=>{
    let best=Infinity
    for(let i=2;i<road.a.length;i+=2){
      const u=road.a[i-2],v=road.a[i-1],dx=road.a[i]-u,dz=road.a[i+1]-v
      const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1)
      best=min(best,hypot(x-u-t*dx,z-v-t*dz))
    }
    return best
  }
  assert(gap(r.a[0],r.a[1],road(1444))<.001)
  assert(gap(r.a.at(-2),r.a.at(-1),road(1480))<.001)
  if(original)assert.deepEqual(r.a,D.roads[2241][2])
  else{
    assert.deepEqual(r.a,alignment8.paths[2241].after)
    const {x,z,a}=gunikEntry79.east
    for(let j=0;j<8;j+=2){
      const u=mouth[j],v=mouth[j+1]
      const d=gap(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),r)
      assert(abs(d-r.w/2)<.001,'curb cut not aligned')
    }
    // One continuous service lane including the existing underpass curb cut.
    for(let i=2;i<r.a.length;i+=2){
      const x=r.a[i-2],z=r.a[i-1],dx=r.a[i]-x,dz=r.a[i+1]-z,a=Math.atan2(dz,dx)
      const steps=ceil(10*hypot(dx,dz))
      assert(steps>0)
      for(let j=0;j<=steps;j++){
        const u=x+j*dx/steps,v=z+j*dz/steps
        assert(!hitsLot(u,v,r.w/2),'wall on R2241')
        assert(!vehicleClips(u,v,a,false,false),'sedan clearance on R2241')
      }
    }
    // All projected fixtures, including the east planter and restaurant awning.
    const near=(x,z)=>x> -3440&&x< -3380&&z>2350&&z<2470
    let props=0
    for(let i=cityTiers.bldEnd;i<ptr;i+=9){
      const x=buf[i],z=buf[i+2]
      if(!near(x,z))continue
      assert(gap(x,z,r)>r.w/2+.08,'fixture at '+x+','+z)
      props++
    }
    assert(props>0)
    for(const [x,y,z,k] of facadeTrees)if(near(x,z))assert(gap(x,z,r)>r.w/2+k)
    for(const [x,z] of [...F.parking,...F.bays])if(near(x,z))assert(gap(x,z,r)>r.w/2+3.1)
    const o=outings.find(o=>o.index===5146&&o.p.index===12602)
    assert(o,'restaurant patron missing')
    for(let i=0;i<=240;i++){
      const t=i/10,stop=smooth(clamp((t%12-8.35)/.5,0,1))*smooth(clamp((12-t%12)/.43,0,1))
      const d=patronOffset13(o.p,o.index,t,stop)
      for(const u of [-.42,0,.42]){
        const [x,z]=o.at(u*o.p.w,d)
        assert(gap(x,z,r)>r.w/2+.28,'patron in lane')
      }
    }
  }
  for(const id of [219,242,552]){
    const rt=routes[id],active=traffic.filter(t=>t.path===rt)
    assert(active.length>0)
    for(const shift of new Set(active.map(t=>t.shift))){
      let seen=0
      for(let j=0;j<rt.len*10;j++){
        const [x,z,a,blocked]=along(rt,j/10,shift,true)
        if(gap(x,z,r)>22)continue
        assert(!blocked&&!vehicleClips(x,z,a,false,false),'V'+id+' blocked at '+j/10)
        seen++
      }
      assert(seen>100,'missed approach V'+id)
    }
  }
  console.log('Iksan R2241 and adjoining streets passed',gl?'WebGL':'CPU',original?'original':'corrected')
}
`
try{eval(engine.slice(0,end)+checks+'\n})();')}catch(err){
  console.error(err.stack.slice(0,800))
  process.exitCode=1
}
