"""Iksan street paint. Offsets in model metres follow the displayed axes.

The three roads have locally observed markings. Positions along a road,
colour and stripe dimensions approximate the visible runs, not a survey.
"""

def transform(engine):
    setup = 'function* streetPasses81(g,x,z,size,overview,density){'
    hook = " if(typeof baesanPaint90==='function')baesanPaint90(g,near,line,density)"
    assert engine.count(setup) == engine.count(hook) == 1
    return engine.replace(setup, PAINT + setup).replace(
        hook, hook + '\n paintIksan8(g,near,line,density)')


PAINT = r"""
// Cache only the three local runs. Build once after all axis corrections.
// The two north-south routes start at the north end, R3178 at the east end.
const iksanPaint8=fineRoads.filter(r=>r.id===1440||r.id===2912||r.id===3178).map(r=>{
 const {id,a,w}=r,step=(id===3178?a[0]<a.at(-2):a[1]>a.at(-1))?-2:2
 const runs=[],ink=[],symbols=[]
 let length=0
 for(let j=step>0?0:a.length-2;j+step>=0&&j+step<a.length;j+=step){
  const x=a[j],z=a[j+1],dx=a[j+step]-x,dz=a[j+step+1]-z,d=hypot(dx,dz)
  if(d<.001)continue
  runs.push({x,z,u:dx/d,v:dz/d,start:length,end:length+d})
  length+=d
 }
 const edge=w*.5-.28
 const yellow='#efbb4e'
 const point=(p,s,t)=>[p.x+(s-p.start)*p.u-t*p.v,p.z+(s-p.start)*p.v+t*p.u]
 function stripe(lo,hi,t,width,color){
  const path=[]
  for(const p of runs){
   if(p.end<=lo||p.start>=hi)continue
   path.push(...point(p,max(p.start,lo),t),...point(p,min(p.end,hi),t))
  }
  if(path.length)ink.push({path,width,color})
 }
 function symbol(s,diamond=false){
  const p=runs.find(p=>s>=p.start&&s<=p.end)
  if(!p||s<2||s>length-2)return
  const [x,z]=point(p,s,diamond?-w*.25:0)
  symbols.push({x,z,angle:Math.atan2(p.v,p.u),diamond})
 }
 if(id===1440){
  // Leave the bend unstriped; the red surface is at the southern mouth.
  stripe(length-13,length-4,0,w-.40,'#aa6459')
  stripe(14,length-44,0,.15,yellow)
  for(const t of [-edge,edge])stripe(14,length-44,t,.11,'#e4b75e')
  for(const s of [71,101,120])symbol(s)
 }else if(id===2912){
  for(const [lo,hi]of [[12,44],[50,82],[88,106],[112,134],[140,164]]){
   stripe(lo,hi,0,.13,'#d6b571')
  }
  symbol(114)
 }else{
  // From the east, the negative transverse offset is the southern lane.
  stripe(8,50,-w*.25,w*.5-.16,'#aa6459')
  stripe(8,length-9,0,.15,yellow)
  symbol(35,true);symbol(55);symbol(123)
 }
 return {r,edge,ink,symbols}
})
function paintIksan8(g,near,line,density){
 if(density<.48)return
 for(const {r,edge,ink,symbols}of iksanPaint8){
  if(!near(r))continue
  g.save();g.lineCap='butt';g.lineJoin='round'
  for(const {path,width,color}of ink)line(path,max(width,min(.25,.57/density)),color)
  for(const {x,z,angle,diamond}of symbols){
   if(diamond&&density<1.1)continue
   g.save();g.translate(x,z);g.rotate(angle)
   if(diamond){
    line([-1.84,0,0,-.61,1.84,0,0,.61,-1.84,0],.16,'#fff9e6')
   }else{
    g.fillStyle='#efb64b'
    g.fillRect(-1.42,-edge,2.84,edge*2)
    if(density>=1.2){
     g.beginPath();g.rect(-1.42,-edge,2.84,edge*2);g.clip()
     g.beginPath()
     for(let t=-edge-1;t<edge+1;t+=.91){g.moveTo(-1.5,t+.63);g.lineTo(1.5,t-.63)}
     g.strokeStyle='#fff8e4';g.lineWidth=.41;g.stroke()
    }
   }
   g.restore()
  }
  g.restore()
 }
}
"""
