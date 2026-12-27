// Run node tests/jungang_paint.cjs with optional --cpu or --original.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(__dirname+'/../dist/maps/iksan.js','utf8')
const end=engine.lastIndexOf('})();')
const noop = ()=>{}
const ctx = new Proxy({
  measureText:t=>({width:String(t).length*12}),
  createLinearGradient:()=>({addColorStop:noop}),
  createRadialGradient:()=>({addColorStop:noop}),
  createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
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
  const gap=(x,z,road)=>{
    let best=Infinity
    for(let i=2;i<road.a.length;i+=2){
      const u=road.a[i-2],v=road.a[i-1],dx=road.a[i]-u,dz=road.a[i+1]-v
      const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1)
      best=min(best,hypot(x-u-t*dx,z-v-t*dz))
    }
    return best
  }

  assert.equal(!!alley13,!original)
  if(original){
    console.log('Jungang original paving unchanged')
    return
  }
  const {road,spans,paint}=alley13
  assert.equal(road,paintedRoads52.find(r=>r.id===2241))
  assert.equal(spans.length,road.a.length/2-1)
  const seed0=seed,patternToken='pattern'
  const textures=[]
  ctx.putImageData=image=>textures.push(image)
  ctx.createPattern=(tile,kind)=>{
    assert.equal(kind,'repeat')
    assert(tile.width<=768&&tile.height<=180)
    return patternToken
  }
  const all=()=>false
  function sample(density,off=all){
    const commands=[],stack=[]
    let state={x:0,z:0,a:0,f:1}
    const g={...ctx,globalAlpha:1,save(){stack.push({...state,alpha:this.globalAlpha})},
     restore(){assert(stack.length);state=stack.pop();this.globalAlpha=state.alpha},
     translate(x,z){state.x+=x*cos(state.a)-z*sin(state.a);state.z+=x*sin(state.a)+z*cos(state.a)},
     rotate(a){state.a+=a},
     scale(t,u){assert.equal(t,u);state.f*=t},
     fillRect(x,z,w,h){
      const {x:X,z:Z,a,f}=state
      assert(w>0&&h>0&&this.globalAlpha>=0&&this.globalAlpha<=1)
      for(const u of [x,x+w])for(const v of [z,z+h]){
        const U=X+(u*cos(a)-v*sin(a))*f,V=Z+(u*sin(a)+v*cos(a))*f
        assert(gap(U,V,road)<road.w/2,'paving outside alley')
        assert(gap(U,V,paintedRoads52.find(p=>p.id===1444))>2.84,'north crossing')
        assert(gunikEntry79.east.to(U,V)[1]>12.6,'underpass apron')
      }
      commands.push([this.fillStyle,x*f,z*f,w*f,h*f,this.globalAlpha,X,Z,a])
     }}
    paint(g,density,off)
    assert.equal(stack.length,0)
    assert.equal(g.globalAlpha,1)
    return commands
  }
  assert.deepEqual(sample(160,()=>true),[])
  const coarse=sample(1.5),mid=sample(8)
  assert(!coarse.some(t=>t[0]==='#62645f'))
  assert.equal(mid.filter(t=>t[0]==='#62645f').length,4)
  assert.equal(textures.length,0,'no texture until close')
  const full=sample(48),again=sample(48)
  assert.deepEqual(full,again)
  assert.equal(textures.length,1)
  const image=textures[0]
  assert(image.width*image.height*4<560000)
  assert(image.data.every((v,i)=>i%4!==3||v===255),'opaque texture')
  assert(new Set(image.data).size>12)
  const areas=full.filter(t=>t[0]===patternToken)
  assert.equal(areas.length,spans.length)
  for(let i=1;i<areas.length;i++)assert(areas[i][1]<=areas[i-1][1]+areas[i-1][3],'seam')
  const visible=sample(48,(x,z)=>x!==spans[2].x||z!==spans[2].z)
  assert.deepEqual(visible.filter(t=>t[0]===patternToken),[areas[2]],'tile changed phase')
  assert.equal(full.filter(t=>t[0]==='#62645f').length,4)
  assert(full.every(t=>t[3]>=0&&!(t[3]>3&&t[4]<.4&&abs(t[2])<.3)),'no centre line')
  assert(full.length<190,'unexpected extra drawing')
  assert.equal(seed,seed0)
  let calls=0
  alley13.paint=(...args)=>{calls++;paint(...args)}
  drawStreetMap(ctx,-3405,2389,36,true,24)
  drawStreetMap(ctx,-3405,2389,36,false,.78)
  drawStreetMap(ctx,70,30,36,false,24)
  assert.equal(calls,0,'wrong district or overview')
  drawStreetMap(ctx,-3405,2389,36,false,24)
  assert.equal(calls,1,'missing road surface pass')
  assert.equal(textures.length,1,'texture rebuild')
  console.log('Jungang R2241 paving passes',gl?'GPU':'CPU',full.length,'rectangles on a complete close sheet')
}
`
try{eval(engine.slice(0,end)+checks+'\n})();')}catch(err){
  console.error(err.stack.slice(0,800))
  process.exitCode=1
}
