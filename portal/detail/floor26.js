// Map roads use GIS IDs. railDeck78.approachIds instead holds traffic path IDs.
// Select only the mapped road AND its coincident deck triangle. This excludes
// the returning loop under Mokcheon (2022 / 2035), streets below 2848 etc.
function busFloor26(x,z,id){
 let deck=0,alternate=0
 switch(id){
  case 1965:case 2033:case 2034:deck=1965;break
  case 2112:case 2021:deck=2112;if(id===2112)alternate=1965;break
  case 1967:case 1968:deck=1967;if(id===1967)alternate=1965;break
  case 1378:case 1814:case 2137:deck=1814;break
  case 1719:case 1816:case 2120:deck=1816;break
  default:return null
 }
 const faces=railDeck78.grid.get(floor(x/16)*65536+floor(z/16))
 if(!faces)return null
 let fallback=null
 for(const f of faces){
  if(f.id!==deck&&f.id!==alternate)continue
  const u=((x-f.x)*f.vz-(z-f.z)*f.vx)/f.det
  if(u<-.000001||u>1.000001)continue
  const v=(f.ux*(z-f.z)-f.uz*(x-f.x))/f.det
  if(v<-.000001||u+v>1.000001)continue
  const y=f.h+u*f.u+v*f.v
  if(f.id===deck)return y
  fallback=y
 }
 return fallback
}
function placeBusFloor26(t,r,s,x,z,id){
 const h=busFloor26(x,z,id)
 if(h===null){
  t.y=altitude(x,z)+.034+overpassRise(x,z,id)
  t.slope=undefined
  return
 }
 t.y=h+.034
 // The wheelbase straddles a seam when entering a ramp. Sample along the
 // active bus path rather than looking up another vehicle's traffic ID.
 const at=q=>{
  const [x,z,id]=linePoint25(r,q)
  return busFloor26(x,z,id)??altitude(x,z)
 }
 t.slope=(at(s+3.2)-at(s-3.2))/6.4
}
// The imported 6.60 m links are drawn as 4.44 m single-lane ramps. The
// preceding clearI26 avoidance of lot 13953 remains in the open merge.
function linePoint25(r,s){
 const p=beforeDeck26(r,s)
 if(p[1]<3530||p[1]>3760||p[0]<-4000||p[0]>-3760)return p
 if(!r.ramps26){
  const spans=r.ramps26=[]
  for(let j=1;j<r.roads.length;j++){
   const src=r.roads[j-1],dst=r.roads[j]
   const east=src===2112&&dst===2021
   if(!east&&!(src===1968&&dst===1967))continue
   const deck=railDeck78.decks.find(d=>d.id===(east?2112:1967))
   if(!deck)continue
   // Connector lengths are those used to construct railDeck78.
   const from=east?r.d[j]+56-deck.length:r.d[j]-78
   spans.push([from,from+deck.length,east])
  }
 }
 for(const [from,to,east] of r.ramps26){
  const k=east?smooth(clamp((s-from+1)/10,0,1))*smooth(clamp((to+17-s)/17,0,1)):
   smooth(clamp((s-from+17)/17,0,1))*smooth(clamp((to+16-s)/16,0,1))
  if(k<=0)continue
  let lo=0,hi=r.d.length-1
  while(lo+1<hi){const m=(lo+hi)>>1;if(r.d[m]>s)hi=m;else lo=m}
  const t=clamp((s-r.d[lo])/max(.001,r.d[hi]-r.d[lo]),0,1)
  for(let n=0;n<2;n++)p[n]=mix(p[n],mix(r.a[lo*2+n],r.a[hi*2+n],t),k)
  break
 }
 return p
}
