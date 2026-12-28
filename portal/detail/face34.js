// Close reaction only. The caller still draws glasses, helmets and hair.
function expression34(g,at,r,shade,hair,id,mood,amount,side){
 const {oval,pt}=g,C=cloth33,a=clamp(amount,0,1),gaze=clamp(side,-1,1)
 const wow=mood==='wow',clap=mood==='clap',photo=mood==='photo'
 const tilt=id%2?1:-1,smile=a*(clap?1:wow?.12:photo?.27:.67)
 const center=at(0,0,0)
 // at() turns and pitches the gaze. The head itself is a fixed 12-gon
 // loft in body coordinates. Project each feature onto its three pairs of
 // sloped rings (|y| = 0, .414, .806, .995) before adding the relief.
 function onFace(z,h,lift){
  const x=.108*sqrt(max(.001,1-(z/.098)**2-(h/.144)**2))
  const p=at(x*r,h*r,z*r),u=p[0]-center[0],v=p[1]-center[1],w=p[2]-center[2]
  const X=abs(u)/.108,H=abs(v)/.144,Z=abs(w)/.098
  const rim=max(X+.2679492*Z,Z+.2679492*X,.7320508*(X+Z))
  const k=r*min(1/(rim+.21672251*H),1.24650545/(rim+.81214629*H),2.69024746/(rim+2.60338949*H))+lift
  return pt([center[0]+u*k,center[1]+v*k,center[2]+w*k])
 }
 // Explicit outward winding on the lower half of the face as well.
 function strip(z,radius,n,color,depth,bounds){
  let lo,hi
  for(let j=0;j<=n;j++){
   const t=2*j/n-1,d=z+radius*t,[l,h]=bounds(t)
   const lower=onFace(d,l,depth),upper=onFace(d,h,depth)
   if(j)quad(lo,hi,upper,lower,color,1,1)
   lo=lower;hi=upper
  }
 }
 for(const s of [-1,1]){
  oval(at(-.003,-.011,s*.095*r),.024,.033,.015,shade,6)
  const z=.04*s,w=.015+.003*a
  const opening=.009+a*(wow?.003:photo?(s===tilt?-.0045:-.001):clap?-.0017:-.001)
  const line=t=>.009+.0016*s*t+.0023*smile*t*t
  const lid=t=>line(t)+opening*(1-.89*t*t)
  const lower=t=>line(t)-opening*(.83-.74*t*t)
  const gazeShift=.004*a*gaze,iris=w-(w-.0074)*a
  strip(z,w,6,C[18],.012,t=>[lower(t),lid(t)])
  // The iris stays inside the lids, including a photographer's squint.
  strip(z+gazeShift,iris,6,C[2],.022,t=>{
   const u=(t*iris+gazeShift)/w
   const half=opening*(1-.68*t*t)
   return [max(lower(u),line(u)-half),min(lid(u),line(u)+half)]
  })
  strip(z,w,6,C[1],.031,t=>{
   const y=lid(t)
   return [y-.0013,y+.0019-.001*t*t]
  })
  const up=a*(wow?.012:photo?-.0023:clap?.006:s===tilt?.009:.003)
  strip(z,.021,4,hair,.024,t=>{
   const y=.031+up+.004*(1-t*t)+s*t*(.001-a*(wow?.005:photo?-.0016:.002))
   return [y-.0034+.0016*s*t,y+.0026-.001*t*t]
  })
 }
 oval(at(.106*r,-.013,0),.018,.021,.014,shade,6)
 // Lift the corners independently of the jaw. A parted smile reveals
 // only a thin upper edge of teeth. Surprise lowers the centre instead.
 const width=.025+a*(clap?.007:wow?-.004:photo?0:.004)
 const opening=a*(wow?.015:clap?.010:photo?.001:.004)
 const mid=t=>-.051+smile*.010*t*t+a*.0018*tilt*t-(wow?.0034*a:0)*(1-t*t)
 const gap=t=>opening*(1-.99*t*t)*(wow?1+.54*t*t:1)
 strip(0,width,8,C[12],.016,t=>[mid(t)-.0045-gap(t),mid(t)+.004+.53*gap(t)])
 if(opening>.0005){
  strip(0,width*.95,8,C[2],.026,t=>{
   const u=t*.95
   return [mid(u)-gap(u),mid(u)+.51*gap(u)]
  })
  if(clap||wow)strip(0,width*.77,6,C[18],.035,t=>{
   const u=t*.77,h=mid(u)+.50*gap(u)
   return [h-gap(u)*(clap?.48:.14),h]
  })
 }
}
