// Naver August 2025. Keep cadastral data and the two original side streets.
// Stations south of the signed intersection transition to two lanes each way.
// Measured here from the map, not a survey of as-built paint or clearances.
const bridgeLink=[875.55,-94.46,876.06,-39.93]
const approachRoad=(()=>{
 const a=D.roads[1967],b=D.roads[1968]
 if(a[1]!=='설악금강대교로'||b[1]!==a[1]||[...a[2].slice(-2),...b[2].slice(0,2)].some((v,i)=>v!==bridgeLink[i]))throw Error('청호동 교차로 원선 재확인')
 // Blend to the adjoining envelope rather than widening the carriageway to
 // include the sidewalk in front of the crab restaurant at no. 58.
 const profile=[[-169,874.97,11.5],[-138,875.21,10.23],[-94.46,875.55,10.23],[-77,875.62,10.23],[-54,874.53,7.12],[-39.93,874.24,7.12],[38,874.17,7.12],[60,876.8,11.5]]
 function pos(z,t=0){
  let j=1
  while(j+1<profile.length&&profile[j][0]<z)j++
  const [l,x,w]=profile[j-1],[r,y,d]=profile[j],f=clamp((z-l)/(r-l),0,1)
  return mix(x,y,f)+t*mix(w,d,f)
 }
 function draw(g,stroke,density){
  g.save();g.lineCap='butt'
  const yellow='#ffc22d',white='#fffcef'
  function line(lo,hi,t,w,color,dash,offset=0){
   const p=[pos(lo,t)+offset,lo]
   for(const [z] of profile)if(z>lo&&z<hi)p.push(pos(z,t)+offset,z)
   stroke([...p,pos(hi,t)+offset,hi],0,w,color,dash)
  }
  // Remove stale wide shoulders from the previous profile. Keep both east turns open.
  for(const side of [-1,1]){
   for(const [lo,hi] of side<0?[[-169,60]]:[[-169,-98.55],[-90.32,-44.21],[-35.8,60]]){
    line(lo,hi,side,6.3,side===1?'#9d7467':'#c5bfb5',null,side*2)
    line(lo,hi,side,.32,'#d5d3cc')
   }
  }
  g.beginPath()
  for(const [z] of profile)g.lineTo(pos(z,-1),z)
  for(let i=profile.length-1;i>=0;i--)g.lineTo(pos(profile[i][0],1),profile[i][0])
  g.closePath();g.fillStyle=roadAsphalt;g.fill()
  if(density>.55){
   for(const side of [-1,1]){
    line(-169,-112,0,.15,yellow,null,side*.34)
    line(-77,60,0,.15,yellow,null,side*.42)
    // Blend out the extra lane and guide the adjacent dash into the
    // two-lane section at either end of the observed intersection.
    line(-169,-141,.5*side,.15,white,[3,5])
    for(const t of [1/3,2/3]){
     stroke([pos(-141,t<.5?.50*side:.97*side),-141,pos(-129,t*side),-129],0,.15,white,[3,5])
     line(-129,-102,t*side,.15,white,[3,5])
    }
    line(-78,-54,side*.50,.15,white,[3,5])
    line(-54,60,side*.50,.15,white,[3,5])
    line(-167,-99,side*.97,.16,white)
    line(-89,34,side*.96,.15,yellow,[3,4])
    line(-117,-59,side*.19,.46,'#e69cab')
    line(-115,-67,side*.81,.38,'#83bb85')
   }
   line(-112,-82,0,.45,white,[1.08,1.24])
   g.fillStyle=white
   for(let j=-9;j<=9;j++)g.fillRect(pos(-83)+j*1.04-.26,-85,.52,4.2)
   g.fillRect(pos(-79)+.42,-79,9.31,.46);g.fillRect(pos(-102)-9.98,-102,9.55,.46)
   for(let j=-3;j<=3;j++)g.fillRect(887.38,-94.46+j*1.06-.26,3.14,.52)
   for(const side of [-1,1])for(const lane of [.19,.77]){
    const z=side>0?-73:-108
    g.save();g.translate(pos(z,lane*side),z);g.scale(side,side)
    g.fillRect(-.121,-1.72,.242,3.64)
    g.beginPath();g.moveTo(0,-2.46);g.lineTo(-.47,-1.1);g.lineTo(.47,-1.1);g.fill()
    if(side>0&&lane>.5){g.beginPath();g.moveTo(0,-.5);g.lineTo(1.19,-1);g.lineTo(1.16,.01);g.fill()}
    g.restore()
   }
  }
  g.restore()
 }
 function fixtures(){
  const amber=swatch('f6b821'),dark=swatch('273035'),orange=swatch('e66326')
  // Green mesh fence between the ochre footway and the open yard.
  const mesh=swatch('458772')
  for(let j=0;j<14;j++){
   const z=-87+j*3,x=pos(z,1)+4.46,y=altitude(x,z)
   box(x,y-.17,z,.067,1.48,.067,mesh)
   if(!j)continue
   const u=pos(z-3,1)+4.46,v=altitude(u,z-3)
   for(const h of [.18,.7,1.23])stroke3([u,v+h,z-3],[x,y+h,z],.024,mesh)
   for(let k=1;k<6;k++)box(mix(u,x,k/6),mix(v,y,k/6)+.16,z-3+k*.5,.022,1.07,.022,mesh)
  }
  for(let z=-77;z<=38;z+=2){
   const x=pos(z),y=altitude(x,z),fence=z>=-55
   box(x,y-.08,z,.122,.91,.122,fence?dark:orange)
   for(const h of [.49,.70])box(x,y+h,z,.136,.086,.136,fence?amber:white)
   if(fence&&z<37)for(const h of [.31,.67]){
    const dx=pos(z+2)-x
    box(x+dx/2,y+h,z,.074,.075,2.06,dark,-Math.atan2(dx,2))
   }
  }
  for(const side of [-1,1]){
   const z=side===1?-100:-88,x=pos(z,side)+side*.52,y=altitude(x,z)
   box(x,y-.12,z,.19,6.02,.19,steel)
   box(x-4.27*side,y+5.68,z,8.59,.105,.105,steel)
   for(const u of [3.1,7.6]){
    box(x-side*u,y+5.29,z,1.41,.41,.29,black)
    for(let i=0;i<4;i++)box(x-side*u+(i-1.5)*.32,y+5.37,z+side*.153,.214,.23,.05,offLens)
   }
  }
 }
 return {bounds:extents([874,-169,877,60]),draw,fixtures,pos}
})()
