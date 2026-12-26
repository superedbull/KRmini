// See cheong7.md for the road-level references and coverage limits.
const cheong7Street=(()=>{
 const bounds={x:-300,z:-805,u:126,v:-625}
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  const white='#f6f3de'
  g.save()
  // The hump at the clinic runs across both lanes, clear of the driveway.
  g.translate(108.4,-758.98)
  g.rotate(Math.atan2(-38.24,10.02))
  g.fillStyle='#ddb65e'
  g.fillRect(13.3,-2.31,2.68,4.62)
  g.fillStyle=white
  for(let i=-2;i<=2;i++){
   const z=i*.87
   g.beginPath()
   g.moveTo(13.3,z-.54)
   g.lineTo(15.98,z+.15)
   g.lineTo(15.98,z+.54)
   g.lineTo(13.3,z-.15)
   g.closePath()
   g.fill()
  }
  g.restore()
  // Four faded transverse strips on Gyodong-ro 1-gil.
  g.save()
  g.translate(-259.96,-665.91)
  g.rotate(Math.atan2(23.9,-31.4))
  g.fillStyle='#a35f52'
  for(let d=22;d<=34;d+=4){
   g.fillRect(d,-4.12,1.02,3.97)
   g.fillRect(d,.15,1.02,3.97)
  }
  g.fillStyle=white
  g.fillRect(5.8,.14,.39,4.08)
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const orange=swatch('ce562a'),white=swatch('ece9db')
  for(const [x,z,angle] of [[108.4,-758.98,Math.atan2(-38.24,10.02)],[-259.96,-665.91,Math.atan2(23.9,-31.4)]]){
   for(let d=4;d<=12;d+=2){
    const u=x+d*Math.cos(angle),v=z+d*Math.sin(angle),y=altitude(u,v)
    box(u,y,v,.12,.8,.12,orange,0)
    box(u,y+.54,v,.125,.11,.125,white,0)
   }
  }
 }
 return {bounds,draw,build}
})()
