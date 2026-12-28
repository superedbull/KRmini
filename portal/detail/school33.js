// Only shrink along existing field axes. Neither the campus outline nor
// the level terrain mesh changes. See audit/school33.md for image checks.
const schoolAdjust33=schoolAdjust30&&new URLSearchParams(location.search).get('school33')!=='0'
if(schoolAdjust33){
 for(const [name,anchor,l,r,t,b] of [
  ['이일여자고등학교',-3302,3.5,0,8,0],
  ['익산궁동초등학교',752.43,4.5,13,4,10.5],
  ['익산초등학교',-540.87,27.5,0,7.5,7]
 ]){
  const site=campusViews.find(v=>v.name===name)
  if(!site||site.field[0]!==anchor)throw Error('Check school33 '+name)
  const [x,z,w,h,a,kind]=site.field,u=(l-r)/2,v=(t-b)/2,c=Math.cos(a),s=Math.sin(a)
  site.field=[x+u*c-v*s,z+u*s+v*c,w-l-r,h-t-b,a,kind]
 }
 // Keep the level surface as a reference for terrain and building faces.
 // The south-eastern running track is outside this campus polygon.
 const yard=campusViews.find(v=>v.name==='이리여자고등학교')
 if(!yard||yard.field[0]!==-3124.99)throw Error('Check school33 courtyard')
 yard.field=[...yard.field.slice(0,5),'courtyard']
}
