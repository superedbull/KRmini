// Dongmyeong-dong. See north8.md for the limits of the photo checks.
const north8Street=(()=>{
 const bounds={x:130,z:-1938,u:680,v:-1690}
 const {bays}=ST.north8
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  const white='#f6f5e9'
  g.save()
  for(const [x,z,a] of bays){
   g.save();g.translate(x,z);g.rotate(a)
   g.fillStyle='#7d8181';g.fillRect(-2.5,-1.3,5,2.6)
   g.fillStyle=white
   g.fillRect(-2.48,-1.27,4.96,.11);g.fillRect(-2.48,1.16,4.96,.11)
   g.fillRect(-2.46,-1.27,.12,2.54);g.restore()
  }
  // Narrow pedestrian crossing at the fork inside the complex.
  g.save();g.translate(618.88,-1887.3);g.rotate(-.052)
  g.fillStyle=white
  for(let i=-3;i<=3;i++)g.fillRect(.75*i-.19,-.86,.38,1.72)
  g.restore()
  // Southern approach to the small intersection on Beonyeong-ro 105.
  g.translate(172.1,-1763.27);g.rotate(Math.atan2(25.82,-11.58))
  g.fillStyle='#a66559';g.fillRect(3.7,-2.55,8,2.45)
  g.fillStyle=white;g.fillRect(2.47,.1,.29,2.4)
  for(let i=-3;i<=3;i++)g.fillRect(-.97,i*.74-.175,1.94,.35)
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const white=swatch('e8e8df'),iron=swatch('353c42'),glass=swatch('537482')
  for(const [x,z,a] of bays){
   const u=x-1.72*Math.cos(a),v=z-1.72*Math.sin(a)
   box(u,altitude(u,v),v,.16,.12,1.65,iron,a)
  }
  function wall(id,j){
   const b=D.buildings[id],base=roofs[id]-b[4]
   const face=Array.from({length:b[13]},(_,k)=>[b[8][2*k],base,b[8][2*k+1]])
   return [sectionOf(face,j),base]
  }
  // Dark lower storeys with pale window frames facing the courtyard.
  for(const j of [11,12,14,16,17,25,26,27,31]){
   const [e,y]=wall(3705,j)
   surface(e,0,y,e.l,8.92,iron,.32)
   const n=Math.max(1,Math.round(e.l/3.5)),w=e.l/n
   for(let i=0;i<n;i++)for(let f=0;f<3;f++){
    const u=w*(i+.5-n/2),v=y+.74+2.97*f
    surface(e,u,v,w*.7,1.56,white,.35)
    surface(e,u,v+.09,w*.7-.16,1.38,glass,.37)
    surface(e,u,v,.08,1.54,white,.39)
   }
  }
  const [a,h]=wall(3705,17)
  board(a,0,h+2.43,1.95,.49,.42,{index:3705,siteText:'101',ink:'#f5f5ec'})
  // Road-facing café fronts only. The store register and its wall
  // assignments remain unchanged, even where the imagery is newer.
  for(const [id,j,title,ink] of [[1696,0,'SOHO CAFE','#363531'],[3650,5,'Bella Cucina','#293239']]){
   const [e,y]=wall(id,j),soho=id===1696,w=e.l
   surface(e,0,y,w,soho?4.8:5,soho?swatch('c47750'):white,.31)
   surface(e,0,y+.1,w-.56,2.53,iron,.33)
   for(let i=-1;i<=1;i++)surface(e,i*(w-.56)/3,y+.19,(w-.56)/3-.14,2.34,glass,.36)
   surface(e,0,y+2.66,w-.23,1.27,soho?swatch('bebbb0'):white,.35)
   board(e,0,y+2.81,w-.55,.91,.41,{index:id,siteText:title,ink})
   if(!soho)for(let i=0;i<28;i++)surface(e,(i-13.5)*(w-.52)/28,y+2.43,(w-.52)/28,.28,i%2?white:iron,.45)
  }
 }
 return {bounds,draw,build}
})()
