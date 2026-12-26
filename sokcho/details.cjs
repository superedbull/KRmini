// Optional surveyed features are kept outside regenerated data/. Input is WGS84.
// Add only dated observations with a source. Do not embed source URLs in the page.
const assert=require('node:assert/strict')
module.exports=function applyDetails(rows,d,f){
 function local([lon,lat]){
  assert(Number.isFinite(lon)&&Number.isFinite(lat),'expected [longitude, latitude]')
  const x=(lon-d.lon)*d.dx,z=(d.lat-lat)*d.dy
  assert(Math.abs(x)<=d.w&&Math.abs(z)<=d.h,'point outside region')
  return [x,z]
 }
 for(const {kind,source,date,points,width,angle,car} of rows){
  assert(new URL(source).protocol==='https:'&&/^\d{4}-\d\d-\d\d$/.test(date)&&
   new Date(date).toISOString().slice(0,10)===date,'source and observation date required')
  if(kind==='bay'){
   assert(points.length===1&&Number.isFinite(angle),'one centre and angle in degrees per bay')
   const pose=[...local(points[0]),angle*Math.PI/180]
   f.bays.push([pose[0],pose[1],pose[2]-Math.PI/2])
   if(car!=null){
    assert(Number.isInteger(car)&&car>=0&&car<14,'invalid car palette index')
    f.parking.push([...pose,car])
   }
  }else{
   assert((kind==='access'||kind==='foot')&&points.length>=2&&Number.isFinite(width)&&width>0,'line and positive width required')
   const coords=points.map(local)
   assert(coords.every(([x,z],i)=>!i||Math.hypot(x-coords[i-1][0],z-coords[i-1][1])>.01),'coincident points')
   const lines=kind==='access'?f.lanes:d.paths5,field=kind==='access'?'laneWidths':'footWidths'
   f[field]??=[]
   f[field][lines.length]=width
   lines.push(coords.flat())
  }
 }
}
