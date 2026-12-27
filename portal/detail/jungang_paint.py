"""R2241. June 2025 street-level materials, estimated fixture positions.
Naver panorama ni2QwyQe5kUOleE5z80TXQ, headings 16 and -164.
Use after jungang. No new scene geometry or render-loop callbacks.
"""

def transform(engine):
    start='function* streetPasses81(g,x,z,size,overview,density){'
    layer=" if(typeof gunikEntryPaint79==='function')gunikEntryPaint79(g,near,line,density)"
    if engine.count(start)!=1 or engine.count(layer)!=1 or 'const jungang13=' not in engine:
        raise ValueError('Check Jungang alley material order')
    return (engine.replace(start,SCRIPT+start)
            .replace(layer,' if(alley13&&!overview&&density>1&&near(alley13.road))alley13.paint(g,density,off48)\n'+layer))


SCRIPT="""
// Keep the existing junctions and the portal apron clear. Station is always
// measured along the whole road, including spans outside the current tile.
const alley13=(()=>{
 if(!jungang13)return null
 const road=paintedRoads52.find(r=>r.id===2241)
 if(!road||road.w!==3.3||road.a.join()!==alignment8.paths[2241].after.join())throw Error('Check R2241 surface')
 const a=road.a,half=road.w/2-.02,spans=[]
 const channels=[
  [-1,4.3,16.7],[-1,17.9,38.4],[-1,39.5,57.9],[-1,60.3,71.7],[-1,72.5,89.8],
  [1,4.8,11.3],[1,13.5,29.4],[1,30.1,49.7],[1,51.8,67.2],[1,70.5,88.9]
 ]
 const covers=[[12.8,.43,.62],[31.5,-.74,.56],[51.3,-.28,.67],[76.9,.68,.59]]
 let s=0,pattern
 for(let i=2;i<a.length;i+=2){
  const x=a[i-2],z=a[i-1],u=a[i],v=a[i+1],len=hypot(u-x,v-z)
  // Overlap the shallow bends inside the rounded 1.65 m road envelope.
  const lo=i===2?3.65:s-.105,hi=s+len-(i===a.length-2?8.76:-.105)
  if(hi>lo)spans.push({x,z,u,v,s,lo,hi,angle:Math.atan2(v-z,u-x)})
  s+=len
 }
 function blocks(g){
  // One ~0.5 MiB tile. Stagger the joints and keep contrast low at a distance.
  const tile=canvasOf(768,180),pen=tile.getContext('2d')
  // Rasterise on first close approach. Copy small weathered block stamps
  // instead of issuing thousands of individual canvas paint operations.
  const image=pen.createImageData(768,180)
  const colors=[0xa1978b,0x9c9489,0x9b9085,0xa29b90,0x958d83,0xa4998e,0x988f83]
  const stamps=colors.map((tone,n)=>Array.from({length:10},(_,v)=>{
   const row=new Uint8ClampedArray(48)
   for(let u=0;u<12;u++){
    const h=hashUnit(133*n+u*29+v*67),edge=u===11||v===9
    const d=edge?-25:v===0&&u!==0?13:u===10?-11:h<.043?-16:0
    const noise=d+(h-.5)*11
    row.set([(tone>>16)+noise,((tone>>8)&255)+noise,(tone&255)+noise,255],4*u)
   }
   return row
  }))
  for(let row=0;row<18;row++)for(let j=0;j<64+(row%2);j++){
   const x=j*12-(row%2)*6,stamp=stamps[floor(hashUnit((j%64+1)*233+row*517)*stamps.length)]
   for(let i=0;i<10;i++){
    const line=stamp[i],start=((row*10+i)*768+max(0,x))*4
    image.data.set(x<0?line.subarray(24):x>756?line.subarray(0,24):line,start)
   }
  }
  pen.putImageData(image,0,0)
  return g.createPattern(tile,'repeat')
 }
 function paint(g,density,off){
  const amount=(lo,hi)=>smooth(clamp((density-lo)/(hi-lo),0,1))
  const base=amount(1,3.8),detail=amount(12,29),iron=amount(2.1,6.8)
  for(const p of spans){
   if(off(p.x,p.z,p.u,p.v,half+.14))continue
   const {s,lo,hi}=p,w=hi-lo
   g.save();g.translate(p.x,p.z);g.rotate(p.angle);g.translate(-s,0)
   const rect=(x,y,l,d,color)=>{g.fillStyle=color;g.fillRect(x,y,l,d)}
   g.globalAlpha=base
   rect(lo,-half,w,2*half,'#9d9489')
   if(detail){
    if(!pattern)pattern=blocks(g)
    g.save();g.globalAlpha=detail;g.scale(.015,.015)
    g.fillStyle=pattern;g.fillRect(lo/.015,-half/.015,w/.015,2*half/.015)
    g.restore()
   }
   // Slight patches of repaired paving break up the long run. No lane stripe.
   for(const [start,end,y,h,c] of repairs){
    const x=max(lo,start),l=min(hi,end)-x
    if(l>0)rect(x,y,l,h,c)
   }
   if(iron){
    for(const [side,start,end] of channels){
     const x=max(lo,start),l=min(hi,end)-x
     if(l<=0)continue
     const y=side*(half-.115)
     g.globalAlpha=iron
     rect(x,y-.115,l,.23,'#777975')
     rect(x,y-.078,l,.156,'#a6a59e')
     if(detail){
      g.globalAlpha=detail
      rect(x,y-.057,l,.092,'#737570')
      rect(x,y+.052,l,.023,'#c6c3b9')
     }
    }
    for(const [x,y,d] of covers)if(x>=lo&&x<hi){
     g.globalAlpha=iron
     const u=x-d/2,v=y-d/2
     rect(u,v,d,d,'#62645f')
     rect(u+.041,v+.041,d-.082,d-.082,'#858781')
     if(detail){
      g.globalAlpha=detail
      rect(u+.052,v+.052,d-.104,.029,'#b2b3ac')
      rect(u+d-.074,v+.066,.022,d-.121,'#5c5d59')
      for(let j=1;j<=5;j++)rect(u+.085,v+d*j/7+.037,d-.17,.021,'#71736e')
      for(const sign of [-1,1])rect(x+sign*d*.28-.022,y-.052,.044,.104,'#454b48')
     }
    }
   }
   g.restore()
  }
 }
 const repairs=[[7.9,9.15,-1.35,.75,'#e6d4b915'],[21.2,23.2,.3,.9,'#45362715'],
  [44.8,46.95,-1.2,1.8,'#ccc1b333'],[64.15,65.8,-.45,1.5,'#59483a15'],[84.7,85.6,-1.2,.75,'#d9cebc28']]
 return {road,spans,paint}
})()
"""
