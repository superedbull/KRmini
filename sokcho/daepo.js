// S-45a00664eaa54d98±. Naver panorama OJd6bjda0CxyAn46bkbXUg, May 2024.
// Keep the source line and lane count. The extent of each paint mark, the
// flowerpots, post pitch and pavement colours are approximations.
const entranceRoad=(()=>{
 const id=2562,b=fineRoads.find(b=>b.id===id)
 if(b?.name!=='동해대로'||b.n!==4||b.a.at(-1)!==3758.87)throw Error('동해대로 남단의 원선을 확인하세요')
 const pts=[2007.768,3694.821,...b.a.slice(-8)]
 function at(z,offset=0){
  let i=2
  while(i+2<pts.length&&pts[i+1]<z)i+=2
  const dx=(pts[i]-pts[i-2])/(pts[i+1]-pts[i-1])
  return [pts[i]+dx*(z-pts[i+1])+offset*hypot(1,dx),z,-Math.atan(dx)]
 }
 function paintRoad(g,stroke,density){
  g.lineCap='butt'
  for(const sign of [-1,1]){
   stroke(pts,sign*(b.w*.5+1.22),2.11,sign===1?'#c77f67':'#8f6758')
  }
  if(density<.55)return
  // Overpaint the generic centre mark and both white edges only on this section.
  stroke(pts,0,1.63,roadAsphalt)
  for(const sign of [-1,1]){
   stroke(pts,sign*.75,.155,'#ffc536')
   stroke(pts,sign*(b.w*.5-.3),clamp(.87/density,.18,.58),'#ffcc45')
  }
  if(density<1.25)return
  // The two northbound lanes have a white 60. This is an image observation,
  // not a live speed-limit feed.
  for(const fraction of [.125,.375]){
   const [x,z,a]=at(3717,b.w*fraction)
   g.save();g.translate(x,z);g.rotate(a);g.scale(1,1.86)
   g.fillStyle='#f7f5e9';g.font='bold 2.15px sans-serif';g.textAlign='center';g.textBaseline='middle'
   g.fillText('60',0,0);g.restore()
  }
 }
 const orange=paint('f35a23'),clay=paint('cf9a72'),flower=paint('ffda42')
 function fixtures(){
  for(let z=3697;z<3759;z+=4){
   const [x,v]=at(z),y=altitude(x,v)
   disk(x,y+.048,v,.17,.17,steel,8)
   join(ring(x,y+.04,v,.083,.083,7),ring(x,y+.86,v,.052,.052,7),orange)
   for(const h of [.56,.72])join(ring(x,y+h,v,.072,.072,7),ring(x,y+h+.065,v,.072,.072,7),white)
  }
  for(let z=3697;z<3735;z+=3.4){
   const [x,v]=at(z,-b.w*.5-.84),y=altitude(x,v)
   if(overlapsBuilding(x,v,y,0,.6,.6))continue
   join(ring(x,y-.14,v,.28,.28),ring(x,y+.6,v,.58,.58),clay)
   disk(x,y+.6,v,.59,.59,forest,10)
   for(let i=0;i<6;i++)spire(x+cos(i)*.32,y+.6,v+sin(i)*.32,.18,.18,i%2?flower:white,6)
  }
 }
 return {id,bounds:extents(pts),paintRoad,fixtures,at}
})()
