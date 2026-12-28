// node tests/south23.cjs [dist/maps/iksan.js] [1|1.5|2]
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

// Inject checks inside the generated IIFE so the public map needs no test API.


// DXF 356040xx. Rows: spot index, local x,z, source height, matched line,
// sheet suffix-handle for F0027217, A0151111 and A0071211, horizontal
// distances to rail axis and bridge edge in the DXF, rounded to 0.1 m.
const targets23=[
 [1039,-4724.008,3032.966,16.34,559758531,"28-408B","28-370","28-161",0.0,2.7],
 [1312,-4352.367,2962.033,15.83,559758531,"28-409F","28-370","28-161",0.3,2.7],
 [1438,-4238.243,5244.154,25.36,238261143,"38-203A","38-273","38-132",0.2,4.4],
 [1457,-4219.352,5079.685,26.8,238261143,"38-2050","38-271","38-132",0.2,4.1],
 [1489,-4195.532,4852.888,25.67,238261143,"38-206C","38-273","38-132",0.0,4.4],
 [1509,-4175.693,4754.378,24.14,238261143,"38-207E","38-271","38-132",0.3,4.8],
 [1528,-4161.741,4654.232,22.27,585663257,"38-2092","38-273","38-132",0.2,4.3],
 [1550,-4137.87,3502.25,18.6,559758530,"28-4016","28-373","28-167",1.9,5.6],
 [1715,-3987.774,3574.288,19.54,559758530,"28-400B","28-373","28-167",0.1,3.0],
 [1827,-3861.181,3634.573,19.6,559758530,"28-3FFF","28-371","28-167",0.4,3.0],
 [1845,-3842.341,3456.766,15.77,238261154,"28-401F","28-36E","28-166",0.5,2.6],
 [1993,-3689.747,3663.833,14.75,1305134312,"28-3FF6","28-36F","28-166",0.2,2.8],
 [2030,-3655.509,3706.371,15.22,1305134313,"28-3FEE","28-36E","28-166",0.1,2.8],
 [2079,-3606.101,3787.769,17.94,559758530,"28-3FD7","28-371","28-167",0.1,3.1],
 [2128,-3553.985,3784.256,14.74,1305134313,"28-3FD9","28-36F","28-166",0.1,3.8],
 [2169,-3516.993,3854.118,16.97,559758530,"28-3FC9","28-373","28-167",0.0,3.1],
 [2253,-3435.871,3890.052,15.07,1305134313,"28-3FBF","28-36E","28-166",0.1,3.0],
 [2288,-3396.333,3938.048,16.53,559758530,"28-3FB3","28-371","28-167",0.1,3.4],
 [2417,-3279.79,4036.529,16.16,559758530,"28-3F9D","28-373","28-167",0.2,3.8],
 [2520,-3161.968,4113.005,14.21,1305134313,"39-2365","39-2D6","39-14A",0.0,3.2]
]
let current23=null
const inspect23=String.raw`
{
 // Inspect the very rail-head quads sent to the engine, before packing.
 const data23=new Map(targets23.map(r=>[r[4],[]]))
 const original23=quad

 quad=function(a,b,c,d,mat,...rest){
  if(mat===trackTop&&data23.has(current23))data23.get(current23).push([a,b,c,d])
  original23(a,b,c,d,mat,...rest)
 }
 resize();buildCity14()
 const diff23=[]
 for(const [index,x,z,h,id,spot,axis,edge] of targets23){
  const pairs=data23.get(id)
  assert(pairs.length>0&&pairs.length%2===0)
  let gap=Infinity,level,pt
  for(let j=0;j<pairs.length;j+=2){
   // The running lines on both sides share exactly the same two stations.
   const center=k=>[0,1,2].map(i=>(pairs[j][k][i]+pairs[j+1][k][i]+pairs[j][3-k][i]+pairs[j+1][3-k][i])/4)
   const a=center(0),b=center(1),u=b[0]-a[0],v=b[2]-a[2]
   const t=clamp(((x-a[0])*u+(z-a[2])*v)/(u*u+v*v),0,1)
   const X=a[0]+u*t,Z=a[2]+v*t,d=Math.hypot(x-X,z-Z)
   if(d>=gap)continue
   gap=d;level=mix(a[1],b[1],t)-.021;pt=[X,Z]
  }
  const error=Math.abs(level-(6.77+(h-6.77)*reliefFactor22))
  console.log(index,spot,id,+gap.toFixed(3),+level.toFixed(3),+error.toFixed(4))
  assert(gap<5.6&&error<.065,'survey rail fit '+index+' '+gap+' '+error)
  assert(level>altitude(...pt),'rail head below terrain '+index)
  diff23.push(error)
 }
 console.log('PASS rail deck profile',reliefFactor22,diff23.length,max(...diff23))
}
`
const anchor23='const track=alongRail(a),yard=service==='
assert.equal(engine.split(anchor23).length,2)
try{eval(engine.slice(0,end).replace(anchor23,'current23=id;'+anchor23)+inspect23+'\n})();')}catch(err){
 console.error(err.stack.slice(0,800)); process.exitCode=1
}
