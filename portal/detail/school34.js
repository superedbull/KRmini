// The DXF accessory outlines include strips and tiny objects. Avoid all
// of them without modifying the original campus polygons or the DEM.
const schoolAdjust34=schoolAdjust33&&new URLSearchParams(location.search).get('school34')!=='0'
if(schoolAdjust34){
 for(const [i,name,l,r,t,b,material] of [
  [1,'익산지원중학교',0,0,0,5.4],
  [8,'이리부송초등학교',0,3.7,0,0],
  [9,'익산부천중학교',0,26,5.3,0],
  [11,'익산한벌초등학교',1,5.8,8.3,1.6],
  [12,'익산부송중학교',0,10.2,0,0],
  [14,'이리백제초등학교',0,0,0,5.1,'sand'],
  [21,'원광중학교',14.5,0,0,8.3],
  [22,'팔봉초등학교',3.8,6,5.5,0],
  [26,'익산어양초등학교',0,0,7.6,1.5],
  [28,'이리고등학교',0,3.5,14,0,'turf'],
  [29,'이리남창초등학교',0,0,0,0,'courtyard'],
  [33,'이리동북초등학교',4.3,0,0,3.6,'turf']
 ]){
  const site=campusViews[i]
  if(site?.name!==name)throw Error('Check field '+name)
  const [x,z,w,h,a,kind]=site.field,u=(l-r)/2,v=(t-b)/2,c=Math.cos(a),s=Math.sin(a)
  site.field=[x+u*c-v*s,z+u*s+v*c,w-l-r,h-t-b,a,material||kind]
 }
}
