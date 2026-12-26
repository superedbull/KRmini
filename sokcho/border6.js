// Signals come from ST.points. Short approach markings are not through lanes.
const border6Street=(()=>{
 const {cross,shop}=ST.border6
 const bounds={x:-525,z:-4110,u:-360,v:-3960}
 const angle=Math.atan2(26.15,25.57),c=Math.cos(angle),s=Math.sin(angle)
 const pos=(u,v)=>[cross[0]+u*c-v*s,cross[1]+u*s+v*c]
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  g.save();g.lineCap='butt'
  const white='#f8f6ea'
  // Additional turn lanes end at the stop bars. Keep the perpendicular
  // crossing and the signalised side streets unobstructed.
  for(const side of [-1,1]){
   const path=[...pos(side*11,0),...pos(side*47,0)]
   stroke(path,0,18.28,roadAsphalt)
   for(const sign of [-1,1])stroke(path,sign*8.91,.14,white)
   for(const v of [-5.95,-2.95,4.48])stroke(path,v,.14,white,[3,4])
   stroke(path,0,.16,'#edb541')
   g.save();g.translate(...cross);g.rotate(angle+(side<0?Math.PI:0))
   g.fillStyle=white;g.fillRect(11,-8.9,.42,8.9)
   for(const y of [-7.43,-4.45,-1.49]){
    g.fillRect(17,y-.14,3.05,.28)
    if(y< -2){
     g.beginPath();g.moveTo(15.6,y);g.lineTo(17.53,y-.55);g.lineTo(17.53,y+.55);g.fill()
    }
    if(y!==-4.45){
     const d=y< -6?-1:1
     g.beginPath();g.moveTo(19,y);g.lineTo(17.42,y+d*.65);g.lineTo(17.8,y+d*.93)
     g.lineTo(16.06,y+d*.96);g.lineTo(16.98,y);g.lineTo(17.08,y+d*.4);g.fill()
    }
   }
   g.restore()
  }
  stroke([...pos(13,-10.56),...pos(34,-10.56)],0,1.8,'#b67765')
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const dark=swatch('3a4347')
  for(let i=-73;i<=-14;i+=2.5){
   const u=cross[0]+i*.724,v=cross[1]+i*.689,y=altitude(u,v)
   box(u,y,v,.11,1.05,.11,dark)
   if(i< -16)for(const h of [.41,.85])stroke3([u,y+h,v],[u+1.81,altitude(u+1.81,v+1.72)+h,v+1.72],.046,dark,5)
  }
  const b=D.buildings[shop],base=roofs[shop]-b[4]
  const e=sectionOf([0,1,2,3].map(i=>[b[8][2*i],0,b[8][2*i+1]]),0)
  surface(e,0,base+.22,13.8,3,swatch('3e5965'),.17)
  for(let i=-6;i<=6;i+=2)surface(e,i,base+.2,.12,3.1,dark,.25)
  surface(e,0,base+3.17,14,1.28,swatch('66518f'),.25)
  surface(e,0,base+3.2,13.95,.23,swatch('93c45c'),.27)
  board(e,-3,base+3.39,2.18,1,.31,{siteText:'CU',ink:'#67419a'})
  const [x,z]=pos(-12,-16),y=altitude(x,z)
  box(x,y,z,.3,5.1,.3,dark)
  box(x,y+3.5,z,3.4,2.7,.24,swatch('a52a39'),angle+Math.PI/2)
  for(const dir of [-1,1]){
   const face={x,z,dx:-s*dir,dz:c*dir}
   board(face,0,y+3.94,3.1,1.72,.14,{siteText:'바다정원',ink:'#b72735'})
  }
  for(let i=17;i<34;i+=5){
   const [u,v]=pos(i,-9.95)
   box(u,altitude(u,v),v,1.3,.55,.6,swatch('795539'),angle)
   box(u,altitude(u,v)+.55,v,1.23,.27,.58,swatch('789641'),angle)
  }
 }
 return {bounds,draw,build}
})()
