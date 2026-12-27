"""Optional gray square pavers on the confirmed residential alley segments."""
def transform(engine):
    marker="  street(b.a,b.w,b.profile,0,b.id===1701&&seonhwa10?'#727879':b.w<6?'#979994':b.w<8?'#868b89':'#626c72')"
    if engine.count(marker)!=1:raise ValueError('Check pavement pass')
    return engine.replace(marker, """  // The offset alleys and the walking branch have square paving stones.
  // The two gaps in the R2274 profile keep the crossing clear.
  if((b.id===2272||b.id===2274)&&b.profile){
   const p=b.profile
   if(b.id===2272)street(b.a,b.w,p,0,'#979994')
   const start=b.id===2272?18:0
   street(b.a,b.w,start?p.slice(start):p,0,'#aaa99f')
   // Draw only on detailed tiles. Each span uses two strokes regardless of length.
   if(!overview&&density>=4){
    g.save();g.clip();g.lineCap='butt'
    for(let j=start+3;j<p.length;j+=3){
     const lo=p[j-1],hi=p[j+2],u=p[j-3],v=p[j-2],X=p[j],Z=p[j+1]
     if(!lo||!hi||off48(u,v,X,Z,4))continue
     const w=max(lo,hi)+.18,L=hypot(X-u,Z-v)
     g.save();g.translate(u,v);g.rotate(Math.atan2(Z-v,X-u))
     g.setLineDash([.044,.456])
     line([0,0,L,0],w,'#5759534a')
     line([L*.5,-w*.5,L*.5,w*.5],L,'#57595343')
     g.restore()
    }
    g.restore()
   }
   continue
  }
"""+marker)
