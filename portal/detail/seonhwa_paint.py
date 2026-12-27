"""R2293/R2294 at Seonhwa-ro 9-gil. July 2026 street-view markings.
The symbol types and lanes follow the photographs. Dimensions are estimates.
"""


def transform(engine):
    setup = 'function* streetPasses81(g,x,z,size,overview,density){'
    hook = ' paintIksan8(g,near,line,density)\n'
    if engine.count(setup) != 1 or engine.count(hook) != 1:
        raise ValueError('Check Seonhwa-ro 9-gil paint anchors')
    # Both links are below the 5.8 m generic stripe threshold.
    return engine.replace(setup, PAINT + setup).replace(
        hook, hook + ' if(seonhwa12)paintSeonhwa12(g,near,line,density)\n')


PAINT = r"""
// Use the existing asphalt, shared by all levels of the ground texture.
// Positive s points east, positive t points into the south (eastbound) lane.
const seonhwa12=(()=>{
 const find=id=>fineRoads.find(r=>r.id===id)
 const west=find(2293),east=find(2294),alley=find(2011)
 if(![west,east].every(r=>r?.w===5.68&&!r.profile&&!r.one&&!r.trail)||alley?.w!==3.53)return
 const [x,z]=east.a
 if(hypot(x+3659.88,z-1318.11)>.05||west.a.at(-2)!==x||west.a.at(-1)!==z||
    !alley.a.some((v,i)=>i%2===0&&v===x&&alley.a[i+1]===z))return
 const markings=[]
 const white='#faf6e5'
 for(const road of [west,east]){
  const left=road===west,dir=left?-1:1
  const [u,v]=left?road.a.slice(-4):road.a.slice(2,4)
  const L=hypot(u-x,v-z),c=(u-x)*dir/L,s=(v-z)*dir/L
  if(abs(L-(left?138.8:92.66))>.1||c<.92||s<.27||s>.37)return
  function add(kind,color,width,local){
   const path=[]
   for(let i=0;i<local.length;i+=2){
    const a=local[i],b=local[i+1]
    path.push(x+a*c-b*s,z+a*s+b*c)
   }
   markings.push({road,kind,color,width,path})
  }
  // Stop short of the two neighbouring junctions and the zebra crossing.
  const start=left?-L+8:6.85,end=left?-2.95:L-19,edge=road.w/2-.28
  add('center',left?'#ccb16c':'#f0bc43',.15,[start,0,end,0])
  add('edge',white,.12,[start,edge,end,edge])
  add('edge',white,.12,[start,-edge,end,-edge])
  if(!left){
   for(let i=-2;i<=2;i++){
    const t=i*.97
    add('cross',white,0,[3,t-.245,6.4,t-.245,6.4,t+.245,3,t+.245])
   }
  }
  // The west approach stops eastbound traffic. On the east approach only
  // westbound traffic stops before the zebra. Both arrows point east.
  const stop=left?-3.3:7.5
  add('stop',white,.34,[stop,-dir*.16,stop,-dir*(edge-.16)])
  const a=left?-10:13,t=road.w/4
  add('arrow',white,0,[a+1.85,t,a+.32,t-.53,a+.55,t-.14,a-1.85,t-.14,
                      a-1.85,t+.14,a+.55,t+.14,a+.32,t+.53])
 }
 return {x,z,markings}
})()
function paintSeonhwa12(g,near,line,density){
 if(density<=.22)return
 g.save();g.lineCap='butt'
 for(const {road,kind,color,width,path} of seonhwa12.markings){
  if(!near(road))continue
  const stripe=kind==='edge'||kind==='center'
  g.globalAlpha=smooth(clamp(stripe?(density-.22)/.72:(density-.45)/.96,0,1))
  if(g.globalAlpha>0)line(path,stripe?max(width,min(.22,.55/density)):width,color,!width)
 }
 g.restore()
}
"""
