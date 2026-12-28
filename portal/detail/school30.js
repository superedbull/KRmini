// Keep all paint, lines and posts on the original level facets. Distances
// are in local metres from the four existing edges, not a fresh survey.
const schoolAdjust30=new URLSearchParams(location.search).get('school30')!=='0'
if(schoolAdjust30){
 const margins=[
  // campus, original x, u-, u+, v-, v+, surface
  ['이리신동초등학교',-1657.97,0,7.5,8.2,0], // gym end and covered north strip
  ['익산한벌초등학교',759.95,2.5,0,1,0],     // Seonhwa-ro 69-gil and north building edge
  ['이리부천초등학교',-14.94,4.5,0,0,0],     // DXF A0023210 west access road
  ['이리영등중학교',-380.65,0,0,1,.7],      // campus boundary and opposite covered strip
  ['남성중·고등학교',-1697.02,0,0,0,.9],    // R386 approach
  ['원광보건고등학교',-3769.04,14,20,0,0],  // narrow court alongside west hall
  ['이리중학교',-3920.25,0,32,0,0,'turf']  // clear the southeast wing
 ]
 for(const [name,anchor,l,r,t,b,surface] of margins){
  const site=campusViews.find(v=>v.name===name)
  if(!site||site.field[0]!==anchor)throw Error('Check pitch '+name)
  const [x,z,w,h,a,kind]=site.field,c=Math.cos(a),s=Math.sin(a)
  const u=(l-r)/2,v=(t-b)/2
  site.field=[x+c*u-s*v,z+s*u+c*v,w-l-r,h-t-b,a,surface||kind]
 }
 // Existing ornamental trees, same radii, moved to the adjacent perimeter.
 for(const [x,z,x1,z1] of [
  [-1719.8,601.1,-1727.02,607.77],[-1723.9,605.7,-1722.97,612.19],
  [-1679.6,588,-1677.18,590.65],[-1239,1027,-1239,1031]
 ]){
  const node=TREES.find(t=>t[0]===x&&t[1]===z)
  if(!node)throw Error('Check school perimeter '+x)
  node[0]=x1;node[1]=z1
 }
}
