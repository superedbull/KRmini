// R752 toward 조양로. Naver panorama 54BYECOmmcqX0TjTr3bvhg, bearing 81°.
// Beige and warm grey were visible on 105. Other elevations, window bays,
// inscription positions, roof finishes and the retaining wall height are estimates.
const harringtonStreet=(()=>{
 const {roads,parking}=D.harrington
 const lot='조양동 1582'
 estate(lot,'속초조양동효성해링턴플레이스','frame','e6dfcf 918b82 bdb3a5 726f68 929b97 403e3b','해링턴 플레이스')
 estatePlans.get(lot).newer=true
 const [x,z,X,Z]=D.roads[752][2],len=hypot(X-x,Z-z),c=(X-x)/len,s=(Z-z)/len
 const width=id=>roadWidths.get(D.roads[id][2])
 const half=width(752)*.5
 const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
 const bounds=extents([x,z,X,Z,...roads.flatMap(i=>D.roads[i][2]),...parking.flat()])
 function draw(g,stroke,density){
  g.save()
  // Preserve the perimeter roads and leave the entrances open. The short
  // service aisles inside the parcel don't need through-road lane markings.
  g.lineCap='round'
  for(const [index,id] of roads.entries()){
   const a=[...D.roads[id][2]]
   if(index===0||index===2){
    const f=3.9/hypot(a[2]-a[0],a[3]-a[1])
    a[0]+=f*(a[2]-a[0]);a[1]+=f*(a[3]-a[1])
   }
   stroke(a,0,width(id)+.05,roadAsphalt)
  }
  g.lineCap='butt'
  const line=(v,w,color)=>stroke([...at(1,v),...at(len-1,v)],0,w,color)
  line(0,2*half,'#a96155')
  line(half+1.17,2.3,'#b97f63')
  line(half+.1,.24,'#dfd7c6')
  if(density>.55){
   const hair=clamp(.65/density,.135,.41)
   line(0,hair,'#fac236')
   for(const sign of [-1,1])line(sign*(half-.31),hair,'#f3c349')
  }
  g.restore()
 }
 function fixtures(){
  const face=swatch('a59c8f'),stone=swatch('b9afa0'),cap=swatch('d1cabe')
  const point=(u,v,h)=>{
   const [p,q]=at(u,half+v)
   return [p,altitude(p,q)+h,q]
  }
  // Separate panels follow the terrain up to the corner. Keep the entrance
  // setback at both ends so the wall cannot extend across the driveway.
  let prev
  for(let j=0;j<=20;j++){
   const u=mix(6,len-5,j/20),h=1.45+1.45*sin(PI*j/20)
   const now=[point(u,2.44,-.3),point(u,2.44,h),point(u,2.87,h),point(u,2.87,-.3)]
   if(prev){
    quad(prev[0],now[0],now[1],prev[1],j%2?stone:face,1,-1)
    quad(prev[1],now[1],now[2],prev[2],cap)
    quad(prev[2],now[2],now[3],prev[3],face,1,-1)
   }
   if(j===0)quad(...now,stone,1,-1)
   if(j===20)quad(...now,stone,1,1)
   prev=now
  }
 }
 function sourceInfo(i){
  const b=D.buildings[i]
  return '<div class="facts"><b>'+esc(b[1])+'</b><p>청대로 210 · 조양동 1582<br>단지 651세대 · 사용승인 2019-08-12<br>'+
   '동별 최고 '+b[5]+'층 · '+(b[5]===29?'단지 최고 높이 ':'추정 높이 ')+b[4]+' m<br>'+
   '층수는 건축물대장 재제공 자료를 참고했습니다. 동별 외곽과 높이 차, 외벽과 지붕, 진입로와 주차 배치는 지도와 거리뷰를 바탕으로 추정했습니다.</p></div>'
 }
 return {bounds,draw,fixtures,sourceInfo}
})()
