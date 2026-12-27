"""Pyeongdong-ro 2-gil and the farm test track. Geometry follows the aerial
trace. White edge paint, entrance fence and pavement follow the July 2026
street view. Dimensions and colours are estimates in model metres.
"""


def transform(engine):
    setup = 'function* streetPasses81(g,x,z,size,overview,density){'
    layer = ' paintIksan8(g,near,line,density)\n'
    props = ' cityTiers.propEnd=ptr'
    for key in (setup, layer, props):
        if engine.count(key) != 1:
            raise ValueError('Check Pyeongdong-ro hook ' + key)
    return engine.replace(setup, CODE + setup).replace(
        layer, layer + ' if(pyeongdong13)paintPyeongdong13(g,near,line,density)\n'
    ).replace(props, ' if(pyeongdong13)farmFence13()\n' + props)


CODE = r"""
// Model z runs southwards. R2931 runs north, so negative offsets are west.
const pyeongdong13=(()=>{
 const find=id=>fineRoads.find(r=>r.id===id)
 const road=find(2931),circle=find(2956),north=find(2958),access=find(2953),south=find(2936)
 if(!road||road.w!==3.53||road.profile||road.one||road.a.length!==24||
    !circle||circle.a.length!==98||north?.a.length!==6||!access||!south)return
 const {a,w}=road,half=w/2,entrance=6
 if(access.a.at(-2)!==a[12]||access.a.at(-1)!==a[13]||
    south.a[2]!==a[10]||south.a[3]!==a[11]||
    hypot(circle.a[72]+5566.4768,circle.a[73]-2941.2818)>.02)return
 const drive=[...circle.a.slice(72,74),-5450.8229,2945.1374,...north.a.slice(2,4)]
 const yard={...extents(circle.a.concat(drive)),circle:circle.a,drive,w:3.53}
 const lengths=[0],runs=[]
 for(let i=2;i<a.length;i+=2){
  const u=a[i]-a[i-2],v=a[i+1]-a[i-1],len=hypot(u,v)
  if(len<.5||v>=0)return
  runs.push({x:a[i-2],z:a[i-1],c:u/len,s:v/len})
  lengths.push(lengths.at(-1)+len)
 }
 const gate=lengths[entrance],cross=lengths[5]
 function shifted(lo,hi,t){
  const out=[]
  for(const [i,r] of runs.entries()){
   if(lengths[i+1]<=lo||lengths[i]>=hi)continue
   function add(d){
    out.push(r.x+(d-lengths[i])*r.c-t*r.s,r.z+(d-lengths[i])*r.s+t*r.c)
   }
   if(!out.length)add(lo)
   else{
    const p=runs[i-1],f=t/(1+p.c*r.c+p.s*r.s)
    out.push(r.x-(p.s+r.s)*f,r.z+(p.c+r.c)*f)
   }
   if(hi<=lengths[i+1])add(hi)
  }
  return out
 }
 // Both edges break at the southern junction. At the farm gate only
 // the west edge breaks. No centre line, speed marks or zebra crossing.
 const white=[]
 for(const side of [-1,1]){
  const t=side*(half-.17),end=lengths.at(-1)-3
  white.push(shifted(.7,cross-2.8,t))
  if(side>0)white.push(shifted(cross+2.8,end,t))
  else white.push(shifted(cross+2.8,gate-3.1,t),shifted(gate+3.1,end,t))
 }
 const walks=[],fence=[]
 for(const [lo,hi] of [[gate-32,gate-4],[gate+4,gate+18]]){
  walks.push(shifted(lo,hi,-half-.8))
  fence.push(shifted(lo,hi,-half-1.69))
 }
 return {road,yard,white,walks,fence}
})()
function paintPyeongdong13(g,near,line,density){
 const {road,yard,white,walks}=pyeongdong13
 if(near(yard)){
  g.save()
  g.lineCap='round';g.lineJoin='round'
  // The large western disk is fully paved. The short infield spur joins
  // the north side of the track, separately from the outer farm lane.
  line(yard.circle,0,'#c3c4bc',true)
  line(yard.circle,yard.w+.18,'#c3c4bc')
  line(yard.drive,yard.w+.32,'#c7c6b9')
  line(yard.drive,yard.w,'#9c9f9a')
  g.restore()
 }
 if(!near(road))return
 g.save();g.lineCap='butt';g.lineJoin='round'
 for(const path of walks){
  line(path,1.58,'#898d81')
  line(path,1.5,'#d2c8b2')
 }
 if(density>.24){
  g.globalAlpha=smooth(clamp((density-.24)/.83,0,1))
  for(const path of white)line(path,max(.105,min(.21,.54/density)),'#faf9ef')
 }
 g.restore()
}
// Grade the green fence panel by panel. Leave an eight-metre gate open.
function farmFence13(){
 for(const path of pyeongdong13.fence){
  let prev
  for(let i=2;i<path.length;i+=2){
   const x=path[i-2],z=path[i-1],u=path[i]-x,v=path[i+1]-z
   const count=ceil(hypot(u,v)/2.4)
   for(let j=prev?1:0;j<=count;j++){
    const X=x+u*j/count,Z=z+v*j/count,Y=altitude(X,Z)
    const gate=i===path.length-2&&j===count&&path===pyeongdong13.fence[0]||
               i===2&&j===0&&path===pyeongdong13.fence[1]
    const w=gate?.19:.081
    box(X,Y-.09,Z,w,gate?1.58:1.39,w,darkpine)
    const pt=[X,Y,Z]
    if(prev){
     const at=(t,h)=>[mix(prev[0],X,t),mix(prev[1],Y,t)+h,mix(prev[2],Z,t)]
     for(const h of [.13,.65,1.21])
      quad(at(0,h),at(1,h),at(1,h+.055),at(0,h+.055),pine)
     for(let k=1;k<10;k++){
      const t=k/10
      quad(at(t-.006,.13),at(t+.006,.13),at(t+.006,1.23),at(t-.006,1.23),pine)
     }
    }
    prev=pt
   }
  }
 }
}
"""
